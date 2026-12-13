/* Tak-Dex V74 DEV3 — compact opponent-first battle dashboard, inline team editors. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,'-');
const art=p=>td71StoredArt(p)||(p?.name?'https://play.pokemonshowdown.com/sprites/gen5/'+encodeURIComponent(clean(p.name))+'.png':'');
let ownSelection=0,oppSelection=td13SelectedOpponent,last=null,analyzeTimer=null,updating=false,analysisError='',userChoseOwn=false,preserveSyncedMatchup=false;
const strip=$('td74TeamStrips'),focus=$('td74Focus');
if(!strip||!focus)return;
const orgOwn=$('planOwn'),orgOpp=$('planOpp'),oldEditors=$('td74PlannerEditors');
// Keep the original editor DOM and event handlers. Move, rather than clone, each editor
// to the team whose Pokémon it changes. No separate page-wide edit panel.
strip.innerHTML=`<section class="td74-team-strip own"><div class="td74-strip-heading"><strong>Your team</strong></div><div id="td74OwnChips" class="td74-mon-row"></div><details id="td74EditorOwn" class="td74-team-editor"><summary>✎ Edit levels &amp; held items</summary></details></section><section class="td74-team-strip opp"><div class="td74-strip-heading"><strong>Opponents</strong></div><div id="td74OppChips" class="td74-mon-row"></div><details id="td74EditorOpp" class="td74-team-editor"><summary>✎ Edit opponent Pokémon &amp; moves</summary></details></section>`;
$('td74EditorOwn').appendChild(orgOwn);$('td74EditorOpp').appendChild(orgOpp);
oldEditors.hidden=true;
function updateOwnEditorLabel(){
 const editor=$('td74EditorOwn');
 editor.hidden=$('planTeam').value!==TD74_CUSTOM_TEAM;
 editor.querySelector('summary').textContent='✎ Build custom team · Pokémon, moves & items';
}
$('planTeam').addEventListener('change',updateOwnEditorLabel);updateOwnEditorLabel();
// Returning to the same 6v6 view must not reload the trainer or its edits.

const roster=side=>side==='own'?plannerOwn:plannerOpp;
function loaded(side,index,transform=true){const src=roster(side)[index];if(!src?.name||!last)return null;
 const present=roster(side).slice(0,index+1).filter(x=>x?.name).length-1;
 const match=(side==='own'?last.own:last.opp)[present];
 if(src.saveStats?.egg)return null;
 if((!td73SamePokemon(match,src)&&match?.legacyForm!==(src.id||td73IdentityKey(src)))||last.game&&last.game!==$('planGame').value||match.sourceMoves!==undefined&&match.sourceMoves!==td73MoveSignature(src.moves))return null;
 if(match.dataMissing||!match.baseStats)return match;
 const battleStats=td74EntryStats(match.baseStats,match.legacyForm?{...src,saveStats:null}:src);
 const profile={...match,saveStats:match.legacyForm?null:src.saveStats,trainerProfile:src.trainerProfile,level:Number(src.level)||50,heldItem:src.item||'',statAdjustments:{...(src.statAdjustments||{})},battleStats,
  currentHP:last.gen===6&&src.saveStats?.level===Number(src.level)?src.saveStats.currentHP:battleStats.hp,
  friendship:src.saveStats?.friendship,ivs:src.saveStats?.ivs,selectedAbility:td2ResolveAbility(match,src.ability)||null};
 return transform?sixTransformation(side,index,src,profile)?.effective??profile:profile;
}
const gen6=window.takDexGen6Battle;
const transformationScenarios=new Map(), opponentIdentities=new WeakMap(), pendingForms=new Set();
const legacyBaseProfiles=new Map();
function quickLegacyBase(mon,game){
 if(!mon)return null;
 const key=game+':'+(mon.id||td73IdentityKey(mon));
 if(!gen6?.battleOnly(td73IdentityKey(mon),mon.id))return td33BaseBattleMon(mon);
 if(!legacyBaseProfiles.has(key)){
  legacyBaseProfiles.set(key,null);
  td76QuickOpponent(String(gen6.baseForForm(mon.id)||gen6.baseNameForForm(td73IdentityKey(mon))),game).then(base=>{
   legacyBaseProfiles.set(key,base);
   showBattle();
  }).catch(()=>legacyBaseProfiles.delete(key));
 }
 const base=legacyBaseProfiles.get(key);
 return base?{...base,moves:mon.moves,heldItem:mon.item??mon.heldItem??'',legacyForm:mon.id||td73IdentityKey(mon)}:null;
}
let nextOpponentIdentity=0;
function opponentIdentity(mon){
 if(!opponentIdentities.has(mon))opponentIdentities.set(mon,++nextOpponentIdentity);
 return opponentIdentities.get(mon);
}
function transformationScenario(key){
 if(!transformationScenarios.has(key))transformationScenarios.set(key,{});
 return transformationScenarios.get(key);
}
function formName(profile){
 const name=profile?.battleName||profile?.name||'';
 const match=/^(.+)-(mega|primal)(?:-([xy]))?$/.exec(name);
 return match?td41PokemonLabel(match[2]+'-'+match[1]+(match[3]?'-'+match[3]:'')):td41PokemonLabel(name);
}
function displayCombatant(mon,profile){
 if(profile?.legacyForm)return {...mon,id:profile.id,image:profile.image};
 if(!profile?.battleForm)return mon;
 return {...mon,id:profile.battleForm,image:profile.battleImage};
}
function memberKey(mon,index){
 return String(mon.saveStats?.identity||index)+':'+(mon.id||td73IdentityKey(mon));
}
function transformationRow(mon,profile,game,side,scenarioKey,key,refresh,{progress,known,staticPrimal=false}={}){
 if(gameGeneration(game)!==6||!mon||!gen6)return null;
 if(!profile?.id||profile.legacyForm)return {effective:profile??null};
 const eligibility={megaUnlocked:gen6.unlocked(game,progress),verifiedForm:known?.form,staticPrimal};
 const source={...profile,saveStats:mon.saveStats};
 const legal=gen6.eligible(source,game,eligibility);
 const options=side==='opp'&&!known?gen6.hypothetical(source,game):legal.filter(option=>option.kind==='mega');
 const automatic=legal.find(option=>option.kind==='primal')??(known&&legal.find(option=>option.form===known.form));
 const state=transformationScenario(scenarioKey);
 let selected=state.mega;
 if(selected?.memberKey===key&&!options.some(option=>option.form===selected.form)){
  delete state.mega;
  selected=null;
 }
 const active=selected?.memberKey===key?options.find(option=>option.form===selected.form):null;
 const option=automatic??active;
 const dataKey=game+':'+option?.form;
 if(option&&!td78Gen6Profiles.has(dataKey)&&!pendingForms.has(dataKey)){
  pendingForms.add(dataKey);
  td78LoadGen6Profile(option.form,game).then(refresh).catch(()=>{}).finally(()=>pendingForms.delete(dataKey));
 }
 return {mon,profile,side,scenarioKey,key,options,automatic,active,selected,
  effective:option?td78ProjectGen6(profile,option,game,{activationTurn:true}):profile,game,
  confirmed:option&&td78Gen6Profiles.has(dataKey)};
}
function quickTransformations(team){
 const key=quickBattleContextKey(team),game=team.game;
 const ownScenario=key+':own';
 const state=transformationScenarios.get(ownScenario);
 if(state?.mega&&!team.pokemon.some((mon,index)=>mon&&memberKey(mon,index)===state.mega.memberKey))delete state.mega;
 const own=team.pokemon.map((mon,index)=>transformationRow(mon,quickLegacyBase(mon,game),game,'own',ownScenario,
  mon?memberKey(mon,index):'',showBattle,{progress:team.saveLink?.progression}));
 const targets=doubleMode?[foe,foe2]:[foe];
 const opponents=targets.map((mon,index)=>transformationRow(mon,quickLegacyBase(mon,game),game,'opp',
  key+(doubleMode?':double:':':single:')+(doubleMode?targets.map(opponentIdentity).join(','):mon?opponentIdentity(mon):''),
  mon?opponentIdentity(mon)+':'+index:'',showBattle,{known:mon?.knownBattleForm,staticPrimal:mon?.staticPrimal===true}));
 return {own,opponents};
}
function sixTransformation(side,index,src,profile){
 const game=$('planGame').value,team=selectedTeam('planTeam');
 const key=side==='own'?team?.id||TD74_CUSTOM_TEAM:
  [$('planMode').value,$('planTrainer').value,$('planVersion').value,td13CustomOpponentId].join(':');
 return transformationRow(src,profile,game,side,JSON.stringify(['six',side,key,game]),memberKey(src,index),refresh,
  {progress:side==='own'?team?.saveLink?.progression:null,known:src.knownBattleForm,staticPrimal:src.staticPrimal===true});
}
const transformControls=new WeakMap();
const pendingTransformChoices=new Map();
function crystal(active,primal,id){
 const brush=primal?'#ff6377':'url(#'+id+')';
 return `<svg viewBox="0 0 24 24" aria-hidden="true">${primal?'':`<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${active?'#ffb0a2':'#f3c867'}"/><stop offset=".5" stop-color="${active?'#ff526b':'#c5a2ff'}"/><stop offset="1" stop-color="${active?'#b71938':'#6bc8e3'}"/></linearGradient></defs>`}<path d="M12 1 21 7 21 17 12 23 3 17 3 7Z" fill="none" stroke="${brush}" stroke-width="1.5"/><path d="M12 4 19 10 12 20 5 10Z" fill="${brush}"/><path d="M12 4 12 20 5 10Z" fill="${active?'#a91c3a':'#8765c0'}" opacity=".6"/><path d="M5 10H19L12 4Z" fill="#fff" opacity=".36"/></svg>`;
}
function formControl(row,name,mode,id){
 if(!row)return '';
 const {side,options=[],automatic,confirmed,active,selected}=row;
 if(automatic?.kind==='primal')return mode==='single'&&confirmed?
  `<span class="td78-transform-status" role="status" title="Automatic Primal Reversion">${crystal(true,true,id)}Primal active</span>`:'';
 if(!options.length&&!automatic)return '';
 if(automatic)return confirmed?`<span class="td78-transform-status" role="status" title="Verified trainer Mega Evolution">${crystal(true,false,id)}${escape(mode==='double'?formName(row.effective):'Mega active')}</span>`:'';
 const switching=selected&&selected.memberKey!==row.key;
 const title=active?'Return to normal-form analysis':side==='opp'?'Preview hypothetical opponent Mega Evolution':'Preview Mega Evolution';
 const label=mode==='double'?(active&&confirmed?formName(row.effective):name):active?'Mega active':switching?'Switch Mega':'Mega evolve';
 const caption=mode==='six'&&switching?`<small class="td78-transform-caption">${escape(selected.name)} selected</small>`:'';
 return `<button type="button" class="td774-secondary" data-td78-transform="${id}" aria-pressed="${!!active}" title="${escape(title)}" aria-label="${escape((side==='own'?'Your Pokémon: ':'Opponent: ')+label+(side==='opp'&&!active?' · Hypothetical':''))}">${crystal(!!active,false,id)}${escape(label)}</button>${caption}`;
}
function transformMarkup(own,opp,mode){
 const groups=[own,opp];
 const contents=groups.map((rows,side)=>rows.map((row,i)=>formControl(row,formName(row?.mon),mode,'td78-'+mode+'-'+side+'-'+i)).join(''));
 if(!contents.some(Boolean))return '';
 return `<div class="td78-transform-row${mode==='double'?' td78-transform-double':''}">${contents.map((content,side)=>
  `<div class="td78-transform-side">${mode==='double'?`<small>${side===0?'Your Mega':'Opponent Mega'}</small>`:''}${content}</div>`).join('')}</div>`;
}
function bindTransformations(host,own,opp,mode){
 const controls=new Map();
 [own,opp].forEach((rows,side)=>rows.forEach((row,i)=>{if(row)controls.set('td78-'+mode+'-'+side+'-'+i,row);}));
 transformControls.set(host,controls);
}
function chooseMegaOption(options){
 if(options.length===1)return Promise.resolve(options[0]);
 const dialog=document.createElement('dialog');
 dialog.id='td78Confirmation';
 dialog.setAttribute('aria-labelledby','td78ConfirmationTitle');
 dialog.innerHTML=`<form method="dialog"><h3 id="td78ConfirmationTitle">Choose Mega form</h3><div class="buttons">${options.map((option,i)=>
  `<button class="td774-secondary" value="${i}">${escape(td78ItemLabel(option.stone))}</button>`).join('')}<button class="td774-secondary" value="cancel">Cancel</button></div></form>`;
 document.body.append(dialog);
 return new Promise(resolve=>{
  dialog.addEventListener('close',()=>{const choice=options[dialog.returnValue];dialog.remove();resolve(choice);},{once:true});
  dialog.showModal();
 });
}
function switchTransformation(host,button){
 const row=transformControls.get(host)?.get(button.dataset.td78Transform);
 if(!row)return;
 const state=transformationScenario(row.scenarioKey);
 const token=Symbol();
 pendingTransformChoices.set(row.scenarioKey,token);
 const render=()=>host===focus?refresh():showBattle();
 if(row.active){
  delete state.mega;
  render();
  host.querySelector('[data-td78-transform="'+button.dataset.td78Transform+'"]')?.focus({preventScroll:true});
  return;
 }
 chooseMegaOption(row.options).then(async option=>{
  if(!option)return;
  const profile=await td78LoadGen6Profile(option.form,row.game);
  if(pendingTransformChoices.get(row.scenarioKey)!==token||!button.isConnected)return;
  const next=gen6.activate({},row.key,option);
  state.mega={...next.mega,name:formName(profile)};
  render();
  host.querySelector('[data-td78-transform="'+button.dataset.td78Transform+'"]')?.focus({preventScroll:true});
 }).catch(()=>td78Confirmation('Could not load Mega form','Check the offline reference or connection.',null))
  .finally(()=>{if(pendingTransformChoices.get(row.scenarioKey)===token)pendingTransformChoices.delete(row.scenarioKey);});
}
const outcomes=window.takDexBattleOutcomes;
function bestMove(a,d,gen){return outcomes.attacks(a,d,gen)[0]||null;}
function effectivenessClass(mult,incoming){
 if(!Number.isFinite(mult)||mult===1)return 'neutral';
 return (incoming?mult<1:mult>1)?'safe':'danger';
}
function rankedMatchups(){
 const defender=loaded('opp',oppSelection),gen=last?.gen||gameGeneration($('planGame').value);
 if(!defender)return [];
 return roster('own').map((_,i)=>({i,attack:bestMove(loaded('own',i),defender,gen)}))
  .filter(row=>row.attack).sort((a,b)=>outcomes.compareAttacks(a.attack,b.attack)||a.i-b.i);
}
function matchupRanks(){return new Map(rankedMatchups().map((row,i)=>[row.i,{rank:i+1,partial:row.attack.partial}]));}
function teamChip(p,i,rank,active,attrs,disabled=false,level=null,showLevel=true,partial=false,preferred=false){const name=p?.name?(p.nickname||td41PokemonLabel(p.name)):'Empty',best=rank===1||preferred,src=p?.name?art(p):'';return `<button type="button" class="td74-mon-chip ${active?'active':''} ${best?'td74-crowned':''}" ${attrs} ${disabled?'disabled':''} aria-pressed="${active}" aria-label="${escape(name)}" title="${escape(name)}${rank?' · matchup #'+rank+(partial?' · Modeled replies only':''):''}">${rank?`<span class="td74-corner-rank" aria-label="${(best?'Best matchup':'Rank '+rank)+(partial?' among modeled replies':'')}">${best?'👑':'#'+rank}</span>`:''}<span class="td74-mon-art">${src?`<img src="${escape(src)}" alt="" loading="eager" decoding="async" draggable="false">`:'+'}</span><span class="td74-mon-name">${escape(name)}${td71Shiny(p)?' <span aria-label="Shiny">✨</span>':''}</span>${showLevel||!p?.name?`<small>${p?.name?(level?'Lv '+level:'Lv —'):'Slot '+(i+1)}</small>`:''}</button>`;}
function renderChips(side){
 const rows=roster(side),chosen=side==='own'?ownSelection:oppSelection,ranks=side==='own'?matchupRanks():new Map();
 const host=$(side==='own'?'td74OwnChips':'td74OppChips');if(window.td3HoldActive?.()||host.contains(document.activeElement)&&document.activeElement.matches('[data-td2-level]'))return;const html=Array.from({length:6},(_,i)=>{
 const p=rows[i]||{};return teamChip(p,i,ranks.get(i)?.rank,i===chosen,`data-td74-side="${side}" data-td74-i="${i}"`,false,p.name?Number(p.level)||50:null,true,ranks.get(i)?.partial);
 }).join('');
 if(host.dataset.td62Markup!==html){host.dataset.td62Markup=html;host.innerHTML=html;}
}
function typeBadges(p){const raw=p?.types||[];return raw.length?`<span class="td75-types">${raw.map(pokemonPill).join('')}</span>`:'<span class="td75-type-unknown">Types unavailable</span>';}
function quickOrder(a,d,gen){
 const first=td2Speed(a,gen,'base'),second=td2Speed(d,gen,'base');
 if(!(first>0&&second>0))return null;
 return Math.abs(first-second)>=Math.max(5,Math.max(first,second)*.05)?Math.sign(first-second):0;
}
function potentialThreat(a,d,gen){
 const stats=d.baseStats||{}, physical=stats.attack, special=stats['special-attack'];
 const tendency=physical===special?'Balanced offense':physical>special?'Physical tendency':'Special tendency';
 return `<section class="td76-defense"><h4>Potential STAB</h4>${plannerPotentialStab(d,a,gen).map(({type,mult})=>{
  const tone=mult<1?'safe':mult>1?'danger':'neutral';
  return `<div class="td76-defense-type td74-effect-${tone}">${attackPill(type)} <strong>${mult+'× '+(mult===0?'Immune':mult>1?'Weak':mult<1?'Resists':'Neutral')}</strong></div>`;
 }).join('')}<div class="td76-defense-stats"><h5>Opponent base stats</h5><dl>
  ${Object.entries(STAT_NAMES).map(([key,label])=>`<div><dt>${label}</dt><dd>${escape(stats[key]??'—')}</dd></div>`).join('')}
 </dl>${physical&&special?`<small>${tendency}</small>`:''}</div></section>`;
}
function moveCard(m,a,d,gen,{incoming=false,battle=false,outcome=null,standardOrder=null,comparison=null,double=null}={}){
 m=td71ContextualMove(m,a,gen);
 const report=td72AbilityReport(m,d,gen,a), status=m.damageClass==='status';
 const historicalDelayed=gen<5&&['Future Sight','Doom Desire'].includes(m.name);
 const stab=status||historicalDelayed?1:td2Stab(m,a,gen);
 const multiplier=historicalDelayed?1:td2Combined(m,a,d,gen);
 const policy=battle?'base':'context';
 const attacker=battle?a:{...a,currentHP:outcomes.hp(a)},defender=battle?d:{...d,currentHP:outcomes.hp(d)};
 const power=td2Power(m,attacker,defender,gen,policy);
 const rolls=battle||status?null:outcomes.damageBounds(attacker,defender,m,gen,power);
 const modeledHit=Number.isFinite(outcome?.minimum);
 const boosted=outcome?.boost>0&&modeledHit;
 const high=modeledHit?outcome.maximum:rolls?.at(-1)??null;
 const low=modeledHit?outcome.minimum:rolls?.[0]??null;
 const mechanic=outcomes.forecastNote(m,a,d,gen);
 let label='';
 if(battle){
  const score=expectedPower(m,attacker,defender,gen,'min',policy),highScore=expectedPower(m,attacker,defender,gen,'max',policy);
  label=score===null?'—':Math.round(score)+(highScore>score?'–'+Math.round(highScore):'');
 }
 const hp=battle?null:estimatedHP(d);
 const percent=n=>Math.round(n*100/hp);
 const bound=n=>Math.min(100,percent(n));
 const order=comparison?outcomes.orderChance(a,d,m,comparison,gen):null;
 const notes=mechanic?[mechanic]:[];
 if(report.reason==='Air Balloon')notes.push('Air Balloon');
 if(!battle){
  if(!mechanic&&TD2_RECHARGE.has(m.name))notes.push('Recharge after hit');
  if(boosted)notes.push('Boost '+Math.round(outcome.boost*100)+'%');
  const hits=outcomes.hitCounts(m,a,d,gen);
  if(outcomes.isMultihit(m)||hits?.length===1&&hits[0][0]>1){
   notes.push(hits?(hits.length===1?hits[0][0]:hits[0][0]+'–'+hits.at(-1)[0])+' hits per use':'One hit modeled · total uncertain');
  }
  if(outcome){
   const knockout=outcome.verifiedThreat&&!outcome.partial?outcomes.koLabel(outcome):'';
   if(knockout)notes.push(knockout);
   if(outcome.sashStopped>0)notes.push('Focus Sash prevents a KO at full HP');
   if(outcome.sturdyStopped>0)notes.push('Sturdy prevents a KO at full HP');
   if(!knockout&&!outcome.partial&&!outcome.uncertain&&high>=outcomes.hp(d)&&!TD2_CHARGE.has(m.name)){
    if(!outcome.verifiedThreat)notes.push('OHKO damage · turn order unknown');
    else if(outcome.incomingPreemptiveKo>0)notes.push('OHKO damage · may be KO’d before attacking');
   }else if(!knockout&&outcome.verifiedThreat&&!outcome.partial&&!outcome.uncertain&&outcome.boost===0&&
    high<outcomes.hp(d)&&2*high>=outcomes.hp(d)&&!mechanic&&!TD2_RECHARGE.has(m.name)){
    notes.push('2HKO damage · survival or execution can prevent it');
   }
  }
  if(order!==null&&standardOrder!==null&&order!==standardOrder)notes.push(order===.5?'Speed tie':order?'Moves first':'Moves second');
  const ability=td2OffensiveModifier(m,attacker,gen,power?.min);
  if(ability!==1)notes.push(pretty(td2ActualAbility(a))+' ×'+ability);
 }
 if(!historicalDelayed&&report.possibleImmune.length)notes.push('Possible immunity: '+report.possibleImmune.map(pretty).join(' / '));
 if(battle&&power?.min!==power?.max&&power?.note)notes.push(power.note);
 const type=m.type?attackPill(m.type):'';
 const targeting=double?doubleSpreadNote(m,a,double.opponents,double.ally,gen):null;
 const reductions=historicalDelayed?[]:report.possibleReduced.map(ability=>{
  const reduction=Math.round(100*(1-td72AbilityMultiplier(m,ability,gen,report.base)));
  return pretty(ability)+': possible −'+reduction+'%';
 });
 return `<article class="td74-move-detail td76-move-card td74-effect-${effectivenessClass(status?null:historicalDelayed?1:report.effective,incoming)}" data-type-effect="${historicalDelayed?1:report.base??''}" data-move-type="${escape(m.type||'')}">
  <div class="td76-move-meta"><div class="td76-move-head"><button type="button" class="td76-move-link" data-td76-move="${escape(m.name)}">${escape(pretty(m.name))}</button>${type}</div>
   <small class="td76-move-category">${escape(pretty(m.damageClass||''))}</small>
   <div class="td76-move-summary"><span class="td76-move-effect">${status?'—':multiplier===null?'—':multiplier===0?'Immune':multiplier+'×'}</span>${td3Stab(stab>1)}</div>
   <small class="td76-move-metrics">PWR ${power?(power.min===power.max?power.min:power.min+'–'+power.max):'—'} · ACC ${escape(accuracyLabel(m))}</small>
   ${battle?`<small class="td76-move-score"><strong>${label}</strong> <span>Score</span></small>`:high===null?'':`<small class="td76-damage-text"><strong>${percent(low)}–${percent(high)}%</strong><span>${low}–${high} HP</span></small>`}
  </div>${high===null?'':`<div class="td76-damage-track ${incoming?'incoming':''}" style="--low:${bound(low)}%;--high:${bound(high)}%" aria-hidden="true"></div>`}
  ${notes.length||reductions.length||targeting?`<small class="td76-move-note">${notes.length?`<span>${notes.map(escape).join(' · ')}</span>`:''}${reductions.length?`<span class="td-v14-reduction">${reductions.map(escape).join(' · ')}</span>`:''}${targeting?`<span class="td76-spread-note${targeting.ally?' td76-spread-ally':''}">${escape(targeting.label)}</span>`:''}</small>`:''}
 </article>`;
}
function moveCards(a,d,gen,{incoming=false,battle=false,ranked=[],standardOrder=null,comparison=null,firstMove=null,double=null}={}){
 if(!a?.moves||!d)return [];
 let moves=a.moves.filter(m=>m?.name);
 if(battle){
  const score=m=>outcomes.forecastNote(m,a,d,gen)?-1:expectedPower(m,a,d,gen,'min','base')??-1;
  moves.sort((x,y)=>score(y)-score(x));
 }else{
  const preferred=new Set(ranked.map(row=>td73MoveKey(row.m)));
  const fallback=m=>m.remainingPP===0?-1:td2PerTurn(a,d,m,gen)??-1;
  const rest=moves.filter(m=>!preferred.has(td73MoveKey(m))).map(m=>({m,value:fallback(m)}));
  rest.sort((x,y)=>y.value-x.value);
  moves=[...ranked.map(row=>row.m),...rest.map(row=>row.m)];
 }
 if(firstMove){
  const first=moves.findIndex(m=>td73MoveKey(m)===td73MoveKey(firstMove));
  if(first>0)moves.unshift(moves.splice(first,1)[0]);
 }
 const seen=new Set();
 return moves.flatMap(m=>{
  const key=td73MoveKey(m);
  if(seen.has(key))return [];
  seen.add(key);
  const outcome=incoming?outcomes.against(a,d,m,comparison,gen):ranked.find(row=>row.m===m);
  return [moveCard(m,a,d,gen,{incoming,battle,outcome,standardOrder,comparison,double})];
 });
}
function duelCard(own,foe,a,d,gen,status,context='planner',transforms=''){
 const battle=context==='battle';
 const attacks=battle?[]:outcomes.attacks(a,d,gen);
 const best=attacks[0], threats=battle?[]:outcomes.threats(d,a,gen);
 const knownOrder=best?.n?.type&&!best.partial?outcomes.orderChance(a,d,best.m,best.n,gen):null;
 const ownSpeed=td2Speed(a,gen),opponentSpeed=td2Speed(d,gen);
 const speedOrder=ownSpeed&&opponentSpeed?Math.sign(ownSpeed-opponentSpeed):null;
 const first=battle?quickOrder(a?.originalForInitiative??a,d?.originalForInitiative??d,gen):knownOrder===null?speedOrder:Math.sign(knownOrder-.5);
 const indicator=first?(battle?'Should strike first':knownOrder===null?'Faster at equal priority':'Strikes first'):
  battle&&first===0?'Speed too close to call':first===0?'Speed tie':'Turn order uncertain';
 const orderSide=first||1;
 const orderClass=first>0?'player':first<0?'opponent':'neutral';
 const mon=(p,stats,side)=>{
  const profile=stats||p;
  const shiny=td71Shiny(p);
  const item=stats?.heldItem||p.item;
  return `<div class="td75-duel-mon td77-duel-mon td77-duel-side-${side} td73-poke-link" role="button" tabindex="0" data-td73-mon="${escape(p.name)}" data-td73-context="${context}">
   <img class="td77-duel-art" src="${escape(art(displayCombatant(p,profile)))}" alt="" draggable="false">
   <strong>${escape(profile.battleForm||profile.legacyForm?formName(profile):td41PokemonLabel(p.name))}</strong><div class="td77-duel-types">${typeBadges(profile)}</div>
   <div class="td77-duel-ability">${td3AbilityText(profile)}</div>
   ${battle?'':`<small class="td31-duel-level">Lv ${Number(stats?.level||p.level)||50}${shiny?' · ✨':''}</small>`}<small class="td77-duel-item">${escape(td78ItemLabel(item))}</small>
  </div>`;
 };
 const next=battle?quickOrder(a,d,gen):knownOrder===null?null:Math.sign((outcomes.orderChance(a,d,best.m,best.n,gen,2)??.5)-.5);
 const changed=Boolean((a?.originalForInitiative||d?.originalForInitiative)&&first&&next&&next!==first);
 const order=a&&d?`<div class="td77-turn-row"><small class="td76-turn-order ${orderClass}" data-side="${orderSide===1?'own':'opp'}" title="${battle?'Estimate at comparable levels and training':knownOrder===null?'Based on effective Speed':'For the modeled move pair'}">${indicator}</small>${changed?`<small class="td76-turn-order td78-mega-order ${next>0?'player':'opponent'}" data-side="${next>0?'own':'opp'}" title="Predicted order from the following turn">${battle?'Should strike first':'Strikes first'} · Mega</small>`:''}</div>`:'';

 const standardOrder=knownOrder??(speedOrder===null?null:(speedOrder+1)/2);
 const outgoing=moveCards(a,d,gen,{battle,ranked:attacks,standardOrder,comparison:best?.n?.type?best.n:null});
 const incoming=moveCards(d,a,gen,{incoming:true,ranked:threats,standardOrder:standardOrder===null?null:1-standardOrder,comparison:best?.m});
 const danger=best?.m&&outcomes.threat(d,a,gen,best.m);
 const warning=danger?.preemptiveKo>0?danger.m.name+(danger.preemptiveKo>=1-1e-10?' is predicted to KO before you attack':' can KO before you attack'):'';
 const opportunity=best?.beforeReplyKo>0?best.m.name+
  (best.beforeReplyKo>=1-1e-10?' will OHKO before the opponent attacks':' can OHKO before the opponent attacks'):'';
 const moves=battle?`<div class="td74-clash-columns td76-quick-grid"><section><h4>Your attacks</h4>${outgoing.join('')||'<small>No moves entered.</small>'}</section>${a&&d?potentialThreat(a,d,gen):''}</div>`:
 `<div class="td76-duel-grid"><h4>Your attacks</h4><h4>Incoming threats</h4>${Array.from({length:Math.max(1,outgoing.length,incoming.length)},(_,i)=>(outgoing[i]||`<div class="td76-empty-move">${i===0?'<small>No moves entered.</small>':''}</div>`)+(incoming[i]||`<div class="td76-empty-move">${i===0?'<small>No moves entered.</small>':''}</div>`)).join('')}</div>`;
 return `<article class="card td74-clash"><div class="td75-duel-title${battle?'':' td77-duel-six'}">${mon(own,a,'own')}<span class="td75-vs">vs</span>${mon(foe,d,'opp')}</div>${transforms}${order}${warning?`<aside class="td76-battle-warning"><span aria-hidden="true">⚠</span> ${escape(warning)}</aside>`:''}${opportunity?`<aside class="td76-battle-warning td76-battle-opportunity"><span aria-hidden="true">✓</span> ${escape(opportunity)}</aside>`:''}${status||''}${moves}</article>`;
}

function renderFocus(){if(window.td3HoldActive?.())return;const own=roster('own')[ownSelection]||{},foe=roster('opp')[oppSelection]||{};
 if(!own.name||!foe.name){focus.innerHTML='<div class="card"><h3>Select an opponent and a Pokémon</h3><p class="note">Select the opponent first to view your team rankings, then choose a matchup.</p></div>';return;}
 const baseA=loaded('own',ownSelection,false),baseD=loaded('opp',oppSelection,false);
 const transformationA=sixTransformation('own',ownSelection,own,baseA),transformationD=sixTransformation('opp',oppSelection,foe,baseD);
 const a=transformationA?.effective??baseA,d=transformationD?.effective??baseD,gen=last?.gen||gameGeneration($('planGame').value);
 const status=analysisError?`<p class="note td74-calc-error">${escape(analysisError)} <button type="button" data-td74-retry>Retry</button></p>`:updating?'<p class="note td74-calc-note">Recalculating…</p>':(!a||!d)?'<p class="note td74-calc-note">Matchup data not ready. Retry calculation if it does not load.</p>':'';
 const rows=[[transformationA],[transformationD]];
 focus.innerHTML=duelCard(own,foe,a,d,gen,status,'planner',transformMarkup(...rows,'six'));
 bindTransformations(focus,...rows,'six');
 restoreMoveDisclosures(focus);
}
let battleOwnIndex=null;
const singleSelections=new Map(),singleOpponents=new Map(),doubleSelections=new Map(),expandedMoves=new Set();
const battleStrip=$('td76BattleStrip');
window.td76RenderBattleStrip=function(team,ranked=[]){
 battleStrip.hidden=!team;
 if(!team)return;
 const rows=team.pokemon||[],ranks=new Map(ranked.map((row,i)=>[row.p,i+1]));
 battleStrip.innerHTML=`<div class="td74-strip-heading"><strong>My Team</strong></div><div class="td74-mon-row">${Array.from({length:6},(_,i)=>{
  const p=rows[i],pair=doubleSelections.get(quickBattleContextKey(team))?.pair||[];
  const active=doubleMode?pair.includes(i):i===battleOwnIndex;
  return teamChip(p,i,doubleMode?undefined:ranks.get(p),active,`data-td3-battle-slot="${i}"`,!p||Boolean(p.saveStats?.egg),null,false,false,doubleMode&&active&&ranked.includes(i));
 }).join('')}</div>`;
};
window.td3RenderSingleBattle=function(team,target,ranked,gen,transformations){
 const host=$('matchups');
 if(window.td3HoldActive?.())return;
 const key=quickBattleContextKey(team),rows=team.pokemon||[];
 const opponent=td73IdentityKey(target);
 if(opponent&&singleOpponents.get(key)!==opponent){
  singleSelections.delete(key);
  singleOpponents.set(key,opponent);
 }
 battleOwnIndex=singleSelections.get(key);
 if(!rows[battleOwnIndex]||rows[battleOwnIndex].saveStats?.egg){
  battleOwnIndex=ranked[0]?rows.indexOf(ranked[0].p):rows.findIndex(p=>p&&!p.saveStats?.egg);
 }
 window.td76RenderBattleStrip(team,ranked);
 const selected=rows[battleOwnIndex];
 const own=[transformations?.own[battleOwnIndex]],opp=[transformations?.opponents[0]];
 host.innerHTML=selected?duelCard(selected,target,own[0]?own[0].effective:td33BaseBattleMon(selected),opp[0]?opp[0].effective:td33BaseBattleMon(target),gen,'','battle',transformMarkup(own,opp,'single')):'<p>Add Pokémon to your team.</p>';
 bindTransformations(host,own,opp,'single');
 restoreMoveDisclosures(host);
};
battleStrip.addEventListener('click',e=>{
 const button=e.target.closest('[data-td3-battle-slot]');
 if(!button||button.disabled)return;
 const index=Number(button.dataset.td3BattleSlot),key=quickBattleContextKey();
 if(doubleMode){
  const currentPair=doubleSelections.get(key)?.pair||[];
  if(currentPair.includes(index))return;
  const anchor=doubleSelections.get(key)?.anchor;
  const keep=currentPair.includes(anchor)?anchor:currentPair[0];
  doubleSelections.set(key,{pair:Number.isInteger(keep)?[keep,index]:[index],anchor:index,manual:true});
 }else singleSelections.set(key,index);
 showBattle();
 battleStrip.querySelector(`[data-td3-battle-slot="${index}"]`)?.focus({preventScroll:true});
});
for(const [id,source] of [['matchups','battle'],['td74Focus','planner']]){
 $(id).addEventListener('click',event=>{
  const transformation=event.target.closest('[data-td78-transform]');
  if(transformation){switchTransformation($(id),transformation);return;}
  const pair=event.target.closest('[data-td-ux-pair]');
  if(pair){
   doubleSelections.set(quickBattleContextKey(),{pair:pair.dataset.tdUxPair.split(',').map(Number),manual:true});
   showBattle();return;
  }
  const button=event.target.closest('[data-td76-move]');
  if(button)window.takDexMoveV68.open(button.dataset.td76Move,source,source==='battle'?current?.game:$('planGame').value);
 });
}
function restoreMoveDisclosures(host){
 for(const row of host.querySelectorAll('details[data-td-ux-more]'))row.open=expandedMoves.has(row.dataset.tdUxMore);
}
$('matchups').addEventListener('toggle',event=>{
 const el=event.target;
 if(el.matches('[data-td-ux-assignment-more]')){reflectDoubleAssignment(el.closest('[data-td-ux-assignment]'),el.open);return;}
 if(!el.matches('details[data-td-ux-more]'))return;
 if(el.open)expandedMoves.add(el.dataset.tdUxMore);else expandedMoves.delete(el.dataset.tdUxMore);
},true);
function doubleIdentity(p){
 const name=td41PokemonLabel(p.name);
 return `<div><strong>${escape(name)}</strong><div>${typeBadges(p)}</div><button type="button" class="td-ux-combatant-art td73-poke-link" data-td73-mon="${escape(td73IdentityKey(p))}" data-td73-context="battle" aria-label="Open ${escape(name)} in Pokédex"><img src="${escape(art(displayCombatant(p,p)))}" alt=""></button></div>`;
}
function doubleSpreadNote(move,actor,opponents,ally,gen){
 if(!spreadTargets.has(move.target)||move.damageClass==='status'||!move.type||move.power===0)return null;
 const assess=target=>{
  const report=td72AbilityReport(move,target,gen,actor);
  return {affected:report.effective!==0,uncertain:report.effective===null||!target.types?.length||report.possibleImmune.length>0};
 };
 const affected=opponents.map(opponent=>({...assess(opponent),name:td41PokemonLabel(opponent.name)})).filter(target=>target.affected);
 const allyEffect=ally&&allyHitTargets.has(move.target)?assess(ally):null;
 const target=affected.length===2?'both opponents':affected[0]?.name;
 const verb=affected.some(row=>row.uncertain)?'May hit':'Hits';
 let label=target?verb+' '+target:'';
 if(allyEffect?.affected){
  if(allyEffect.uncertain)label=label?label+' · May hit ally':'May hit ally only';
  else label=label?label+' + ally':'Hits ally only';
 }
 return {label:label||'Both opponents immune',ally:!!allyEffect?.affected};
}
function doubleDefensiveStab(actors,opponents,gen){
 const columns=actors.map(actor=>{
  const effects=new Map();
  if(!actor.types?.length)return [];
  for(const opponent of opponents)for(const {type,mult,report,move} of plannerPotentialStab(opponent,actor,gen,true)){
   const possible=report.possibleImmune.length>0?0:report.possibleReduced.length?
    Math.min(...report.possibleReduced.map(ability=>mult*td72AbilityMultiplier(move,ability,gen,report.base))):null;
   if(mult===1&&possible===null)continue;
   const key=JSON.stringify([type,mult,possible]);
   if(!effects.has(key))effects.set(key,{type,mult,possible,names:new Set()});
   effects.get(key).names.add(td41PokemonLabel(opponent.name));
  }
  return [...effects.values()].sort((a,b)=>Number(b.mult>1)-Number(a.mult>1)||b.mult-a.mult||a.type.localeCompare(b.type));
 });
 if(columns.every(rows=>!rows.length))return '';
 const missing=opponents.some(mon=>!mon.types?.length);
 return `<section class="td76-double-defense"><h4>Potential STAB · Both opponents</h4><div class="td76-double-defense-grid">
 ${columns.map((rows,i)=>`<div class="td76-double-defense-col" aria-label="${escape(td41PokemonLabel(actors[i].name))}">${rows.length?rows.map(({type,mult,possible,names})=>{
  const visible=mult===1?possible:mult;
  const label=mult===1?'Possible '+effectText(possible):effectText(mult)+(possible===null?'':' · Possible '+effectText(possible));
  return `<div class="td76-defense-type td74-effect-${visible>1?'danger':'safe'}">${attackPill(type)} <strong>${escape(label)}</strong>
   ${rows.some(other=>other.type===type&&(other.mult!==mult||other.possible!==possible))?`<small>${escape([...names].join(' / '))}</small>`:''}</div>`;
 }).join(''):`<small>${missing||!actors[i].types?.length?'Types unavailable':'No non-neutral STAB'}</small>`}</div>`).join('')}
 </div></section>`;
}
function doubleAssignment(actors,opponents,assignment,gen,key,defense){
 const lists=actors.map((a,i)=>{
  const target=opponents[assignment[i]];
  const best=a.moves?.map(m=>moveValue(m,a,target,gen,actors[1-i])).filter(Boolean)
   .filter(move=>!move.spread).sort((x,y)=>y.value-x.value)[0];
  return moveCards(a,target,gen,{battle:true,firstMove:best?.move,double:{opponents,ally:actors[1-i]}});
 });
 const row=i=>`<div class="td-ux-move-row">${lists.map(list=>list[i]||'<div></div>').join('')}</div>`;
 const count=Math.max(...lists.map(list=>list.length));
 const open=expandedMoves.has(key);
 return `<article class="card td-ux-assignment" data-td-ux-assignment="${escape(key)}"><div class="td-ux-matchup-pair">${actors.map((a,i)=>`<div class="td-ux-double-identity">${doubleIdentity(a)}<small>VS</small>${doubleIdentity(opponents[assignment[i]])}</div>`).join('')}</div>
 ${defense}${count?row(0):''}${count>1?`<details data-td-ux-assignment-more ${open?'open':''}><summary><span class="td-ux-more-label">More moves</span><span class="td-ux-fewer-label">Fewer moves</span></summary>${Array.from({length:count-1},(_,i)=>row(i+1)).join('')}</details>`:''}</article>`;
}
function reflectDoubleAssignment(assignment,open){
 const key=assignment.dataset.tdUxAssignment;
 if(open)expandedMoves.add(key);else expandedMoves.delete(key);
 const details=assignment.querySelector('[data-td-ux-assignment-more]');
 if(details)details.open=open;
}
window.tdUxRenderDouble=function(team,opponents,gen,transformations){
 const key=quickBattleContextKey(team), mons=team.pokemon.map((p,i)=>{
  if(!p||p.saveStats?.egg)return null;
  const row=transformations?.own[i],profile=row?row.effective:td33BaseBattleMon(p);
  return profile?{...profile,shiny:td71Shiny(p)}:null;
 }),plans=[];
 for(let i=0;i<mons.length;i++)for(let j=i+1;j<mons.length;j++){
  if(!mons[i]||!mons[j])continue;
  const plan=pairPlan(mons[i],mons[j],opponents,gen);
  if(plan)plans.push({...plan,pair:[i,j]});
 }
 plans.sort((a,b)=>b.rank-a.rank);
 const selection=doubleSelections.get(key);
 let pair=selection?.pair;
 if(!selection?.manual||pair?.length!==2||pair.some(i=>!mons[i])){
  pair=plans[0]?.pair||mons.flatMap((p,i)=>p?[i]:[]).slice(0,2);
  doubleSelections.set(key,{pair});
 }
 window.td76RenderBattleStrip(team,plans[0]?.pair||[]);
 const host=$('matchups');
 if(pair.length!==2){host.innerHTML='<p>Add two Pokémon to compare a pair.</p>';return;}
 const samePair=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
 const recommended=plans.slice(0,3).map((plan,i)=>`<button type="button" class="td-ux-pair-choice ${i===0?'td74-crowned':''} ${samePair(pair,plan.pair)?'active':''}" data-td-ux-pair="${plan.pair}" aria-pressed="${samePair(pair,plan.pair)}" aria-label="Pair ${i+1}: ${escape(plan.actors.map(a=>a.name).join(' and '))}"><small>${i===0?'👑':'#'+(i+1)}</small>${plan.actors.map(a=>`<span><img src="${escape(art(a))}" alt=""><span>${escape(td41PokemonLabel(a.name))}</span></span>`).join('')}</button>`).join('');
 const actors=pair.map(i=>mons[i]),plan=pairPlan(...actors,opponents,gen);
 const assignmentScore=assignment=>actors.reduce((sum,a,i)=>{
  const choices=(a.moves||[]).map(m=>moveValue(m,a,opponents[assignment[i]],gen,actors[1-i])).filter(Boolean).filter(m=>!m.spread);
  return sum+Math.max(0,...choices.map(m=>m.value));
 },0);
 const assignments=[[0,1],[1,0]].sort((a,b)=>assignmentScore(b)-assignmentScore(a));
 const context=JSON.stringify([key,pair,opponents.map(p=>p.name)]);
 const defense=doubleDefensiveStab(actors,opponents,gen);
 // Distinct-target cards cannot show a recommendation to focus both single-target attacks on one foe.
 const affected=plan?.actions.map((action,i)=>action.targets.filter(target=>{
  const report=td72AbilityReport(action.move,opponents[target],gen,actors[i]);
  return report.effective>0&&!report.possibleImmune.length;
 }));
 const focusFire=affected?.length===2&&affected.every(targets=>targets.length===1&&targets[0]===affected[0][0]);
 const ownForms=pair.map(index=>transformations?.own[index]),opponentForms=transformations?.opponents??[];
 host.innerHTML=`${recommended?`<section class="card td-ux-recommended"><h4>Recommended pairs</h4><div>${recommended}</div></section>`:''}
 ${transformMarkup(ownForms,opponentForms,'double')}
 ${assignments.map(assignment=>doubleAssignment(actors,opponents,assignment,gen,context+'|'+assignment,defense)).join('')}
 ${focusFire?`<details class="td-ux-other-tactics" data-td-ux-more="${escape(context+'|tactics')}"><summary>Other target combinations</summary>
 <p class="note">The cards compare distinct targets. The selected pair also has these modeled actions:</p>
 ${plan.actions.map((action,i)=>`<p class="note">${escape(td41PokemonLabel(actors[i].name))} · <button type="button" class="td76-move-link" data-td76-move="${escape(action.move.name)}">${escape(pretty(action.move.name))}</button> → ${escape(affected[i].map(index=>td41PokemonLabel(opponents[index].name)).join(' + '))}${action.allyRisk>0?' · May hit ally':''}</p>`).join('')}</details>`:''}`;
 restoreMoveDisclosures(host);
 bindTransformations(host,ownForms,opponentForms,'double');
 for(const assignment of host.querySelectorAll('[data-td-ux-assignment]'))reflectDoubleAssignment(assignment,expandedMoves.has(assignment.dataset.tdUxAssignment));
};
window.td78QuickTransformations=quickTransformations;
function refresh(){updateOwnEditorLabel();renderChips('own');renderChips('opp');renderFocus();mountBattleStats();}
window.tdUxResumeSixAnalysis=()=>{updateOwnEditorLabel();if(!last||updating)scheduleAnalyze();};
window.tdUxReplaceSixOpponent=()=>{last=null;userChoseOwn=false;ownSelection=0;oppSelection=td13SelectedOpponent;scheduleAnalyze();};
function suggestedOwn(){return rankedMatchups()[0]?.i??ownSelection;}
function select(side,i){if(side==='own'){ownSelection=i;userChoseOwn=true;}else{oppSelection=i;td13RememberOpponent(i);userChoseOwn=false;ownSelection=suggestedOwn();}refresh();}
function commitLevel(side,i,value){const row=roster(side)[i];if(!row?.name)return;const n=tdDev1Level(value,row.level||50);row.level=n;const field=$(side==='own'?'planOwn':'planOpp').querySelector(`[data-td2-level="${side}:${i}"]`);if(field&&document.activeElement!==field)field.value=String(n);return n;}
strip.addEventListener('focusin',e=>{if(e.target.matches('[data-td2-level]'))e.target.select()});
strip.addEventListener('input',e=>{const input=e.target;if(!input.matches('[data-td2-level]')||!/^\d{1,3}$/.test(input.value)||+input.value<1||+input.value>100)return;const [side,i]=input.dataset.td2Level.split(':');commitLevel(side,+i,input.value);refresh();});
strip.addEventListener('focusout',e=>{const input=e.target;if(!input.matches('[data-td2-level]'))return;const [side,i]=input.dataset.td2Level.split(':');input.value=String(commitLevel(side,+i,input.value));if(side==='opp')td13RememberOpponent();setTimeout(()=>scheduleAnalyze(),180);});
strip.addEventListener('keydown',e=>{if(e.target.matches('[data-td2-level]')&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
strip.addEventListener('click',e=>{if(e.target.closest('.td3-header-level')&&!e.target.matches('input'))e.preventDefault();const step=e.target.closest('[data-td2-step]');if(step){e.preventDefault();e.stopPropagation();const [side,i,delta]=step.dataset.td2Step.split(':');const row=roster(side)[+i];const n=commitLevel(side,+i,tdDev1Level(row.level,50)+Number(delta));const field=step.parentElement.querySelector('input');if(field)field.value=String(n);if(side==='opp')td13RememberOpponent();scheduleAnalyze();return;}if(e.target.closest('.td3-header-level')){e.stopPropagation();return;}const b=e.target.closest('[data-td74-side]');if(b&&roster(b.dataset.td74Side)[Number(b.dataset.td74I)]?.name)select(b.dataset.td74Side,Number(b.dataset.td74I));});
focus.addEventListener('click',e=>{if(e.target.closest('[data-td74-retry]'))$('planAnalyze').click();});
function scheduleAnalyze(){clearTimeout(analyzeTimer);updating=true;analysisError='';refresh();
 if(!plannerOwn.some(p=>p?.name)||!plannerOpp.some(p=>p?.name)){updating=false;return;}
 analyzeTimer=setTimeout(()=>{if(!$('plannerPage').hidden)$('planAnalyze').click();},320);
}
window.addEventListener('td74:plan-results',e=>{last=e.detail;updating=false;analysisError='';
 if((!preserveSyncedMatchup&&!userChoseOwn||!plannerOwn[ownSelection]?.name)&&loaded('opp',oppSelection))ownSelection=suggestedOwn();
 preserveSyncedMatchup=false;
 for(const side of ['own','opp']){const rows=roster(side);let j=0;for(const r of rows){if(!r?.name)continue;const d=(side==='own'?last.own:last.opp)[j++];if(td73SamePokemon(d,r)&&d?.id&&!r.id)r.id=d.id;if(d&&!d.dataMissing&&td73SamePokemon(d,r)&&(side==='opp'||$('planTeam').value===TD74_CUSTOM_TEAM)){r.abilities=d.abilities;r.weight=d.weight;r.ability=td2ResolveAbility(d,r.ability);const sel=$(side==='own'?'planOwn':'planOpp').querySelector(`select[data-field="ability"][data-i="${rows.indexOf(r)}"]`);if(sel&&document.activeElement!==sel){sel.innerHTML=td2AbilityOptions(d,r.ability);td3UpdateAbilityDescription(sel,$('planGame').value);}}}}
 refresh();
});
window.addEventListener('td74:plan-error',e=>{updating=false;analysisError=e.detail?.message||'Battle data could not load.';refresh();});
window.addEventListener('td75:active-game',()=>{last=null;analysisError='';updating=false;userChoseOwn=false;ownSelection=0;oppSelection=td13SelectedOpponent;refresh();scheduleAnalyze();});
function syncPlannerTeam(){
 const t=selectedTeam('planTeam');
 if(!t||t.game!==$('planGame').value)return;
 const latest=td77PlannerTeamRows(t);
 if(td73PlannerSourceTeam===t.id&&JSON.stringify(latest)===JSON.stringify(plannerOwn))return;
 preserveSyncedMatchup=td73PlannerSourceTeam===t.id;
 td73PlannerSourceTeam=t.id;
 plannerOwn=latest;
 scheduleAnalyze();
}
window.addEventListener('td74:team-saved',()=>{syncPlannerTeam();if(!$('battlePage').hidden)showBattle();});
window.addEventListener('td76:save-synced',event=>{
 const {teamId}=event.detail;
 if(teamId===td73PlannerSourceTeam)preserveSyncedMatchup=true;
 if(teamId!==current?.id||!($('pokeDialog').open||td74InlineTeam===teamId))return;
 if(!draft||window.td77BuilderProfile.stale(current.pokemon[slotIndex])){
  const settings=[builder,...builder.querySelectorAll('details')];
  const expanded=settings.map(section=>section.open);
  editSlot(slotIndex);
  settings.forEach((section,i)=>{section.open=expanded[i];});
 }
});
for(const id of ['planOwn','planOpp']){const node=$(id),obs=new MutationObserver(()=>{refresh();scheduleAnalyze();});obs.observe(node,{childList:true,subtree:false});
 node.addEventListener('input',e=>{if(e.target.matches('[data-field="level"][data-plan]'))scheduleAnalyze();});
 node.addEventListener('change',e=>{if(e.target.closest('[data-plan]'))scheduleAnalyze();});}
for(const id of ['planTeam','planTrainer','planVersion','planMode','planGame'])$(id)?.addEventListener('change',()=>{last=null;userChoseOwn=false;ownSelection=0;oppSelection=td13SelectedOpponent;scheduleAnalyze();});
// Visible final battle stats, as on the in-game summary (no IV/EV editing grid).
const STAT_NAMES={'hp':'HP','attack':'Attack','defense':'Defense','special-attack':'Sp. Atk','special-defense':'Sp. Def','speed':'Speed'};
function renderStatEditor(host,entry,base){
 let pane=host.querySelector('.td74-battle-stats');
 if(!pane){
  pane=document.createElement('details');pane.className='td74-battle-stats';
  pane.innerHTML='<summary>Battle stats</summary>';
  host.appendChild(pane);
 }
 if(!pane.querySelector('.td74-stat-fields')){
  pane.insertAdjacentHTML('beforeend',`<div class="td74-stat-fields">${Object.entries(STAT_NAMES).map(([key,name])=>`<label class="td74-stat-field"><span class="td76-stat-name">${name}<small class="td76-base-stat"></small></span><span class="td3-header-level td76-stat-stepper"><button type="button" data-td76-stat-step="-1" aria-label="Decrease ${name}">−</button><input type="text" maxlength="3" inputmode="numeric" data-td74-stat="${key}" aria-label="${name} battle stat"><button type="button" data-td76-stat-step="1" aria-label="Increase ${name}">+</button></span></label>`).join('')}</div><div class="td75-stat-footer"><small data-td76-stat-source></small><button type="button" data-td74-stat-reset aria-label="Reset manual battle stat adjustments" title="Reset manual battle stat adjustments"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 1 3 7M3 5v7h7"/></svg></button></div>`);
 }
 const provenance=entry.saveStats&&!entry.saveStats.egg?(entry.level===entry.saveStats.level?'Imported from save':'Calculated from imported IVs, EVs and nature'):entry.trainerProfile?'Reconstructed trainer stats · '+entry.trainerProfile.iv+' IV · 0 EV assumed':entry.challengeOffset?'Challenge Mode stat level · estimated':'Estimated · 15 IV / 0 EV / neutral';
 pane.querySelector('[data-td76-stat-source]').textContent=provenance+(Object.values(entry.statAdjustments||{}).some(Boolean)?' · Manually adjusted':'');
 const values=td74EntryStats(base,entry);
 for(const field of pane.querySelectorAll('[data-td74-stat]')){
  const key=field.dataset.td74Stat;
  field.closest('label').querySelector('.td76-base-stat').textContent='Base '+(base[key]??'—');
  if(document.activeElement!==field)field.value=String(Math.round(values[key]));
 }
}
function bindStatEditor(host,record,refreshValues,changed=refreshValues,resetEntry){
 const commit=input=>{
  const {entry,base}=record(input)||{};
  if(!entry||!base||!/^\d{1,3}$/.test(input.value)||Number(input.value)<1)return;
  const key=input.dataset.td74Stat;
  entry.statAdjustments={...(entry.statAdjustments||{}),[key]:Number(input.value)-td74EntryStats(base,entry,{})[key]};
  changed();
 };
 host.addEventListener('focusin',e=>{if(e.target.matches('[data-td74-stat]'))e.target.select();});
 host.addEventListener('input',e=>{if(e.target.matches('[data-td74-stat]'))commit(e.target);});
 host.addEventListener('focusout',e=>{if(e.target.matches('[data-td74-stat]'))requestAnimationFrame(refreshValues);});
 host.addEventListener('click',async e=>{
  const reset=e.target.closest('[data-td74-stat-reset]');
  const step=e.target.closest('[data-td76-stat-step]');
  if(reset){
   const {entry}=record(reset)||{};if(!entry)return;
   reset.focus({preventScroll:true});
   if(!await td78Confirmation('Reset stats?','','Reset',true)||!reset.isConnected||record(reset)?.entry!==entry)return;
   if(resetEntry)void resetEntry(entry,reset);
   else{if(entry.saveStats&&!entry.saveStats.egg)entry.level=entry.saveStats.level;
    entry.statAdjustments={};changed();}
  }else if(step){
   const input=step.parentElement.querySelector('input');
   input.value=String(Math.max(1,Math.min(999,(Number(input.value)||1)+Number(step.dataset.td76StatStep))));
   commit(input);
  }
 });
}
function mountBattleStats(){
 for(const side of ['own','opp']){
  const host=$(side==='own'?'planOwn':'planOpp');
  for(const slot of host.querySelectorAll('details.td63-slot')){
   const i=Number(slot.dataset.i),entry=roster(side)[i];
   const base=loaded(side,i)?.baseStats||entry?.baseStats;
   if(entry?.name&&base)renderStatEditor(slot.querySelector('.td63-slot-fields'),entry,base);
  }
 }
}
for(const side of ['own','opp']){
 bindStatEditor($(side==='own'?'planOwn':'planOpp'),element=>{
  const slot=element.closest('.td63-slot');if(!slot)return;
  const i=Number(slot.dataset.i),entry=roster(side)[i];
  return {entry,base:loaded(side,i)?.baseStats||entry?.baseStats};
 },()=>{if(side==='opp')td13RememberOpponent();refresh();},refresh,(entry)=>{entry.statAdjustments={};if(side==='opp')td13RememberOpponent();scheduleAnalyze();});
}
const builder=$('td77BuilderBattle');
let draft=null,original=null;
const renderBuilderStats=()=>{if(draft)renderStatEditor(builder,draft,draft.baseStats);};
bindStatEditor(builder,()=>draft?{entry:draft,base:draft.baseStats}:null,renderBuilderStats,()=>{td74DraftDirty=true;renderBuilderStats();},async(entry,button)=>{
 if(!entry.saveStats||entry.saveStats.egg){
  entry.statAdjustments={};td74DraftDirty=true;renderBuilderStats();return;
 }
 const team=current,index=slotIndex;
 button.disabled=true;
 try{
  if(!await td71RestoreImportedStats(team,index,original)||draft!==entry)return;
  original=team.pokemon[index];
  entry.level=original.saveStats.level;entry.statAdjustments={};
  $('td77BuilderLevel').value=String(entry.level);
  renderBuilderStats();window.td77BuilderProfile.summary();
 }finally{button.disabled=false;}
});
td77ItemAutocomplete(builder,()=>current?.game,()=>draft?.item||'');
builder.addEventListener('change',e=>{
 if(draft&&e.target.dataset.field==='item'&&e.target.dataset.td31Commit==='1'){draft.item=e.target.value;td74DraftDirty=true;window.td77BuilderProfile.summary();}
});
function commitBuilderLevel(input){
 if(!draft||!/^\d{1,3}$/.test(input.value)||+input.value<1||+input.value>100)return;
 draft.level=+input.value;
 renderBuilderStats();window.td77BuilderProfile.summary();
}
builder.addEventListener('focusin',e=>{if(e.target.id==='td77BuilderLevel')e.target.select();});
builder.addEventListener('input',e=>{if(e.target.id==='td77BuilderLevel')commitBuilderLevel(e.target);});
builder.addEventListener('focusout',e=>{if(e.target.id==='td77BuilderLevel'&&draft)e.target.value=String(draft.level);});
builder.addEventListener('click',e=>{
 const step=e.target.closest('[data-builder-level-step]');
 if(!draft||!step)return;
 const field=$('td77BuilderLevel');
 field.value=String(Math.min(100,Math.max(1,draft.level+Number(step.dataset.builderLevelStep))));
 td74DraftDirty=true;commitBuilderLevel(field);
});
window.td77BuilderProfile={
 mount(mon,previous){
  original=previous;
  const same=td73SamePokemon(mon,previous);
  draft={baseStats:mon.baseStats,level:tdDev1Level(previous?.level,previous?.saveStats?.level||50),
   item:previous?.item??'',statAdjustments:same?{...previous.statAdjustments}:{},saveStats:same?previous.saveStats:undefined};
  $('td77BuilderLevelHost').innerHTML=`<label class="td77-builder-level">Level <span class="td3-header-level"><button type="button" data-builder-level-step="-1" aria-label="Decrease level">−</button><input id="td77BuilderLevel" inputmode="numeric" type="text" maxlength="3" value="${draft.level}"><button type="button" data-builder-level-step="1" aria-label="Increase level">+</button></span></label>`;
  $('td77BuilderItemHost').innerHTML=`<div class="td31-item-field"><label for="td77BuilderItem">Held item</label><div class="search battle-search td74-item-search"><input id="td77BuilderItem" data-field="item" role="combobox" aria-expanded="false" autocomplete="off" placeholder="Search held item…" value="${escape(td78ItemLabel(draft.item))}"><button type="button" class="battle-clear td74-item-clear" aria-label="Unequip held item" ${draft.item?'':'hidden'}>×</button><div class="suggestions td74-item-options" hidden></div></div></div>`;
  builder.hidden=false;renderBuilderStats();
 },
 clear(){
  draft=null;original=null;builder.open=false;builder.hidden=true;
  for(const section of builder.querySelectorAll('details'))section.open=false;
  $('td77BuilderLevelHost').replaceChildren();$('td77BuilderItemHost').replaceChildren();
 },
 summary(){
  if(!draft||!chosen)return;
  const ability=td2ResolveAbility(chosen,$('td2TeamAbility')?.value);
  const borrowed=td73SamePokemon(chosen,original);
  const shiny=borrowed&&td71Shiny(original);
  const source=td71StoredArt(borrowed?{...chosen,image:original.image||chosen.image,shiny}:chosen);
  $('pokePreview').innerHTML=`${source?`<img class="td77-builder-art" src="${escape(source)}" alt="">`:''}<div><div class="pills">${typeBadges(chosen)}</div><div class="td77-builder-summary"><strong>Lv ${draft.level}</strong>${shiny?'<span aria-label="Shiny">✨</span>':''}${ability?`<span>${escape(pretty(ability))}</span>`:''}${draft.item?`<span>${escape(td78ItemLabel(draft.item))}</span>`:''}</div></div>`;
 },
 stale(member){return !!draft&&member!==original&&(!td73SamePokemon(member,original)||!td78Store.same(member?.saveStats,original?.saveStats));},
 read(){return draft?{level:draft.level,item:draft.item,statAdjustments:draft.statAdjustments}:{};}
};
// Level +/- buttons do not emit an input/change event: refresh the estimates immediately.
for(const id of ['planOwn','planOpp']){
 $(id).addEventListener('click',e=>{if(e.target.closest('[data-td72-level-step]'))requestAnimationFrame(()=>{mountBattleStats();refresh();scheduleAnalyze();});});
 $(id).addEventListener('change',e=>{if(e.target.matches('input[data-field="level"]'))requestAnimationFrame(()=>{mountBattleStats();refresh();});});
}
function selectedGame(){const id=localStorage.getItem('takdex-v71-active-team');const selected=teams.find(t=>t.id===id);return selected?.game||td66SavedGame()||'';}
// Recently viewed Pokémon, captured from normal Pokédex navigation without altering navigation handlers.
const RECENT='takdex-v74-recent',OPPONENT_RECENT=RECENT+'-opponents';
function recent(key=RECENT){try{return JSON.parse(localStorage.getItem(key)||'[]').map(x=>typeof x==='string'?{name:clean(x),game:''}:x).filter(x=>x?.name).slice(0,key===RECENT?8:32)}catch{return []}}
function rememberRecent(key,record,match,limit){
 const next=[record,...recent(key).filter(x=>!match(x))].slice(0,limit);
 try{localStorage.setItem(key,JSON.stringify(next));}catch{/* The active selection remains usable. */}
}
function rememberPokemon(name,game){if(!name)return;const nameKey=clean(name);rememberRecent(RECENT,{name:nameKey,game},x=>clean(x.name)===nameKey,8);renderRecent();}
const historySearch=$('dexInput').closest('.search');
const historyFilter=document.createElement('div');historyFilter.className='td772-filter-line td74-history-search';
historySearch.before(historyFilter);historyFilter.append(historySearch);
const recentPanel=document.createElement('div');
recentPanel.id='td74RecentContents';recentPanel.hidden=true;
historyFilter.parentElement.after(recentPanel);
function makeHistoryButton(label,panel){
 const button=document.createElement('button');button.type='button';button.className='td772-filter-button';
 button.setAttribute('aria-label',label);button.setAttribute('aria-controls',panel.id);
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 1 9 9 9 9 0 0 1-6.4-2.6M3 12V4m0 8h8m1-5v5l4 2"/></svg>';
 return button;
}
const historyButton=makeHistoryButton('Recently viewed Pokémon',recentPanel);
historyFilter.append(historyButton);
function toggleRecent(open){recentPanel.hidden=!open;historyButton.setAttribute('aria-expanded',String(open));}
historyButton.onclick=()=>toggleRecent(recentPanel.hidden);
toggleRecent(false);
function renderRecent(){const row=$('td74RecentContents');row.innerHTML=recent().length?recent().map((n,i)=>`<button type="button" data-td74-recent="${i}">${escape(td41PokemonLabel(n.name))}${n.game?' · '+escape(n.game):''}</button>`).join(''):'<p class="note">No recently viewed Pokémon.</p>';}
renderRecent();let lastRecentHero=null;
new MutationObserver(()=>{const hero=$('dexResult').querySelector('[data-td71-quick-compare]');if(hero&&hero!==lastRecentHero){lastRecentHero=hero;rememberPokemon(hero.dataset.td71QuickCompare,$('dexGame').value);}}).observe($('dexResult'),{childList:true,subtree:true});
recentPanel.addEventListener('click',e=>{const b=e.target.closest('[data-td74-recent]');if(!b)return;const record=recent()[Number(b.dataset.td74Recent)];if(!record)return;toggleRecent(false);const g=record.game||$('dexGame').value||selectedGame();if(g&&[...$('dexGame').options].some(o=>o.value===g))$('dexGame').value=g;$('dexInput').value=pretty(record.name);td77SearchDex();});
const opponentSearch=$('foeInput').closest('.search');
const opponentControls=document.createElement('div');opponentControls.className='td-ux-opponent-controls';
opponentSearch.before(opponentControls);opponentControls.append(opponentSearch);
const opponentHistory=document.createElement('div');
opponentHistory.id='tdUxOpponentHistory';opponentHistory.className='td-ux-history-panel';opponentHistory.hidden=true;
opponentControls.after(opponentHistory);
const opponentHistoryButton=makeHistoryButton('Recent opponents',opponentHistory);
opponentControls.append(opponentHistoryButton);
const opponentEntries=()=>recent(OPPONENT_RECENT).filter(entry=>current?.id&&entry.team===current.id&&entry.game===current.game&&Number.isInteger(entry.id)&&td7PokemonAllowed(entry.name,entry.id,entry.game)).slice(0,8);
function renderOpponentHistory(){
 const rows=opponentEntries();
 opponentHistory.innerHTML=rows.length?rows.map((entry,i)=>`<button type="button" data-td-ux-opponent="${i}">${escape(td41PokemonLabel(entry.name))} · ${escape(entry.game)}</button>`).join(''):'<p class="note">No recent opponents for this team.</p>';
}
function setOpponentHistory(open){
 opponentHistory.hidden=!open;
 opponentHistoryButton.classList.toggle('selected',open);
 opponentHistoryButton.setAttribute('aria-expanded',String(open));
 if(open)renderOpponentHistory();
}
setOpponentHistory(false);
opponentHistoryButton.onclick=()=>setOpponentHistory(opponentHistory.hidden);
opponentHistory.onclick=event=>{
 const button=event.target.closest('[data-td-ux-opponent]');
 const entry=button&&opponentEntries()[Number(button.dataset.tdUxOpponent)];
 if(!entry)return;
 setOpponentHistory(false);
 $('foeInput').value=pretty(entry.name);$('foeResults').hidden=true;
 td76ChooseQuickOpponent(entry.name,1,entry.game);
};
window.tdUxUpdateOpponentHistory=()=>{
 opponentHistoryButton.hidden=doubleMode;
 if(doubleMode)setOpponentHistory(false);
 else if(!opponentHistory.hidden)renderOpponentHistory();
};
window.tdUxRememberOpponent=(pokemon,team)=>{
 if(!team||!pokemon.id)return;
 const record={name:td73IdentityKey(pokemon),id:pokemon.id,game:team.game,team:team.id};
 rememberRecent(OPPONENT_RECENT,record,x=>x.name===record.name&&x.team===record.team&&x.game===record.game,32);
};
// Save and restore search strings without forcefully triggering a new data fetch.
for(const id of ['dexInput']){
 const field=$(id);if(!field)continue;const key='takdex-v74-input-'+id;
 if(!field.value)try{field.value=sessionStorage.getItem(key)||''}catch{}
 field.addEventListener('input',()=>{try{sessionStorage.setItem(key,field.value)}catch{}});
}
// The Pokédex sections are directly reachable through a small horizontal jump bar.
const dex=$('dexResult'),jump=document.createElement('nav');jump.id='td74DexJump';jump.setAttribute('aria-label','Pokédex sections');dex.before(jump);
function renderDexJumps(){const headings=[...dex.querySelectorAll('h2,h3,h4')].filter(h=>h.offsetParent!==null&&!/^(Suggested attacking moves|Useful support & status moves)$/i.test(h.textContent.trim())).slice(0,12);
 const keys=['moves','evol','encounter','ability','machine'];const chosen=headings.filter(h=>keys.some(k=>h.textContent.toLowerCase().includes(k))&&!/base stats/i.test(h.textContent)).slice(0,5);
 jump.innerHTML=chosen.map((h,i)=>`<button type="button" data-td74-dex-jump="${i}">${escape(h.textContent.trim().slice(0,22))}</button>`).join('');jump._sections=chosen;
}
let jumpsScheduled=false;new MutationObserver(()=>{if(jumpsScheduled)return;jumpsScheduled=true;requestAnimationFrame(()=>{jumpsScheduled=false;renderDexJumps()})}).observe(dex,{subtree:true,childList:true});
jump.addEventListener('click',e=>{const b=e.target.closest('[data-td74-dex-jump]');if(b)jump._sections?.[Number(b.dataset.td74DexJump)]?.scrollIntoView({behavior:'smooth',block:'start'});});

refresh();

// All Pokédex encounter locations for Platinum link to the active Sinnoh map.
const dexRecords=$('dexResult');
function linkDexEncounters(){
 const region=dexRecords.querySelector('#td56DexEncounters .td66-section-body');
 if(!region)return;
 for(const bold of region.querySelectorAll('p > b:not([data-map-checked]), p > .td-b-acquisition-head > b:not([data-map-checked])')){
  bold.dataset.mapChecked='';
  if(bold.querySelector('button'))continue;
  const raw=bold.textContent.trim(),mapped=window.takDexMapsV73?.resolveLocation(raw,$('dexGame').value);
  if(mapped)bold.innerHTML=`<button type="button" class="td74-dex-map-link" data-td74-dex-map="${escape(mapped)}">${escape(raw)} <span aria-hidden="true">⌖</span></button>`;
 }
}
function linkDexActions(){const hero=dexRecords.querySelector('.td71-dex-hero'),name=hero?.querySelector('[data-td71-quick-compare]')?.dataset.td71QuickCompare||hero?.querySelector('h3')?.textContent.trim(),game=$('dexGame').value;
 if(!hero||!name||hero.querySelector('.td74-dex-actions'))return;
 const bar=document.createElement('div');bar.className='td74-dex-actions';
 const mapSupported=Boolean(window.takDexMapsV73?.inventory(game));
 bar.innerHTML=`<button type="button" data-td74-dex-battle="${escape(name)}"><img src="takdex-battle-nav.png" alt="" class="td74-mini-battle-icon td76-dex-icon"> Battle</button>`+`<button type="button" ${mapSupported?`data-td74-dex-map-search="${escape(name)}" data-td76-species-map`:'disabled title="Interactive map unavailable for this game" aria-label="Encounter map — unavailable for this game"'}><span class="td76-dex-icon" aria-hidden="true">⌖</span> Encounter map</button>`;
 hero.appendChild(bar);
}
const debouncedDex=new MutationObserver(()=>{linkDexEncounters();linkDexActions();});debouncedDex.observe(dexRecords,{childList:true,subtree:true});
// Capture early so Pokédex navigation wrappers cannot swallow a map or battle action.
document.addEventListener('click',e=>{
 const loc=e.target.closest('#dexResult [data-td74-dex-map],#dexResult [data-td74-dex-map-search],#dexResult [data-td74-dex-battle]');
 if(!loc)return;
 e.preventDefault();e.stopImmediatePropagation();
 const name=loc.dataset.td74DexMap||loc.dataset.td74TmMap;
 if(name){window.takDexMapsV73?.open(loc.dataset.td74TmGame||$('dexGame').value||'Platinum',name);return;}
 if(loc.hasAttribute('data-td74-dex-map-search')){
  if(loc.hasAttribute('data-td76-species-map')){
   window.takDexMapsV73?.openSpecies($('dexGame').value,loc.dataset.td74DexMapSearch);
   return;
  }
  window.takDexMapsV73?.open($('dexGame').value);const field=$('mapsSearch');field.value=loc.dataset.td74DexMapSearch;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();return;
 }
 const mon=loc.dataset.td74DexBattle;
 if(mon)window.td74OpenBattleOpponent?.(mon,$('dexGame').value);
},true);
// Direct cross-tool map navigation; capture early so panels cannot swallow the click.
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-td74-machine-location],[data-td74-tm-map]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 const chosenGame=b.dataset.td74MachineGame||b.dataset.td74TmGame||td66SavedGame()||'Platinum';
 const raw=b.dataset.td74MachineLocation||b.dataset.td74TmMap||'';
 // Resolve the location INSIDE the requested game, atomically. Never reuse
 // whatever region was rendered before this button was clicked.
 window.takDexMapsV73?.open(chosenGame,raw);
},true);
})();

/* DEV7 UI consistency pass. Reuse existing clear semantics on stateful inputs. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const fields='input:not([type]),input[type=text],input[type=search],input[type=email]';
const stateful='.battle-clear,.td74-item-clear,.td65-clear,[data-clear],[data-plan-clear],[data-td44-clear]';
function decorate(input){
 if(input.closest('.td77-edit-move'))return;
 if(input.disabled||input.readOnly||input.inputMode==='numeric'||input.matches('[data-td2-level],[data-td74-stat],[name="_gotcha"]'))return;
 let shell=input.parentElement;
 if(!shell.matches('.search,.td74-map-search-wrap,.td7-input-shell')){
  if(!input.matches('#pokeNickname,#teamName,#editTeamName,#td4Temporary,#td4OpponentName')&&!input.hasAttribute('autocomplete'))return;
  const wrapper=document.createElement('div');input.before(wrapper);wrapper.append(input);shell=wrapper;
 }
 shell.classList.add('td7-input-shell');
 const row=shell.closest('.moveRow,.td65-move-slot,.td5-inline-goal');
 let button=shell.querySelector(':scope > .td7-circle-clear,:scope > .battle-clear,:scope > .td74-item-clear');
 if(!button&&row){button=row.querySelector(stateful);if(button){shell.append(button);row.classList.add('td7-inline-clear');}}
 if(!button){
  // The planner's X means reset to the actual move, not clear it. Existing
  // reset controls are preserved; do not insert a second conflicting action.
  button=document.createElement('button');button.type='button';button.className='battle-clear td7-generated-clear';button.textContent='×';button.setAttribute('aria-label','Clear '+(input.getAttribute('aria-label')||input.placeholder||'text'));
  button.addEventListener('pointerdown',e=>e.preventDefault());
  button.addEventListener('click',()=>{input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));input.focus();});
  shell.append(button);
 }
 button.classList.add('td7-circle-clear');
 shell.classList.toggle('td7-has-browse',!!shell.querySelector(':scope > [data-td7-visible-browse]'));
 if(button.classList.contains('td7-generated-clear')||button.matches('[data-clear],[data-plan-clear]'))button.hidden=!input.value;
 if(input.offsetHeight)shell.style.setProperty('--td7-clear-top',`${input.offsetTop+input.offsetHeight/2}px`);
}
let pending=false;function refresh(){pending=false;document.querySelectorAll(fields).forEach(decorate);}
function queue(){if(!pending){pending=true;requestAnimationFrame(refresh)}}
new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
document.addEventListener('input',e=>{if(e.target.matches(fields))decorate(e.target)});
document.addEventListener('focusin',e=>{if(e.target.matches(fields)){decorate(e.target);if(e.target.closest('.td7-input-shell')&&e.target.value)e.target.select();}});
document.addEventListener('click',queue);window.addEventListener('resize',queue);queue();
// Pokémon-only image fallbacks. Never modify branding, badges or map artwork.
const unavailableArt='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#737983" opacity=".3" stroke="#9298a2" stroke-width="2"/><path d="M8 32h48" stroke="#9298a2" stroke-width="2"/><circle cx="32" cy="32" r="7" fill="#9298a2"/></svg>');
document.addEventListener('error',e=>{
 const img=e.target;
 if(!(img instanceof HTMLImageElement))return;
 const failed=img.dataset.td60Original||img.src;
 if(!td71ArtParts(failed))return;
 const previous=img.dataset.td71Retry;
 const source=previous&&td71ArtSources(previous).includes(failed)?previous:failed;
 const variants=td71ArtSources(source);
 img.dataset.td71Retry=source;
 delete img.dataset.td60Original;
 img.hidden=false;img.style.visibility='';
 img.src=variants[variants.indexOf(failed)+1]||unavailableArt;
},true);
function retryArt(){
 for(const img of document.images){
  const source=img.dataset.td71Retry;
  if(!source)continue;
  delete img.dataset.td71Retry;
  if((img.dataset.td60Original||img.src)!==source){
   delete img.dataset.td60Original;
   img.src=source;
  }
 }
}
window.addEventListener('online',retryArt);window.addEventListener('pageshow',retryArt);
})();



/* DEV7 feedback: private recipient remains in Formspree account. No mailto. */
(function(){
 const button=document.getElementById('td7FeedbackOpen');if(!button)return;
 const dialog=document.createElement('dialog');dialog.id='td7FeedbackDialog';
 dialog.innerHTML=`<form id="td7FeedbackForm"><div class="bar"><h3>Send feedback</h3><button type="button" id="td7FeedbackClose" aria-label="Close feedback">×</button></div><label>Category<select name="category"><option>Bug report</option><option>Feature request</option><option>Suggestion</option><option>Other</option></select></label><label>Message<textarea name="message" required maxlength="4000" placeholder="What could Tak-Dex improve?"></textarea></label><label>Reply email (optional)<input type="email" name="email" autocomplete="email" maxlength="254" placeholder="Only if you want a reply"></label><label class="td7-honeypot" aria-hidden="true">Leave blank<input name="_gotcha" tabindex="-1" autocomplete="off"></label><p class="note">Your category, message, optional reply email and app version are sent through Formspree to the developer. Do not include passwords or other sensitive information.</p><button type="submit" id="td7FeedbackSubmit">Send feedback</button><p id="td7FeedbackStatus" role="status" aria-live="polite"></p></form>`;
 document.body.append(dialog);const form=dialog.querySelector('form'),send=dialog.querySelector('#td7FeedbackSubmit'),status=dialog.querySelector('#td7FeedbackStatus');let busy=false;
 const id=()=>String(window.TAKDEX_FEEDBACK_FORM_ID||'').trim();const configured=()=>/^[a-zA-Z0-9]{6,40}$/.test(id());
 button.onclick=()=>{dialog.showModal();send.disabled=busy||!configured();if(!configured())status.textContent='Feedback delivery is not configured yet.';};dialog.querySelector('#td7FeedbackClose').onclick=()=>{if(!busy)dialog.close()};
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!configured())return;if(!navigator.onLine){status.textContent='You are offline. Reconnect and try again.';return;}if(!form.reportValidity())return;const data=new FormData(form);if(!String(data.get('message')||'').trim()){status.textContent='Enter a message first.';return;}data.set('message',String(data.get('message')).trim());data.set('app_version',document.querySelector('meta[name="takdex-version"]')?.content||'Unknown');busy=true;send.disabled=true;status.textContent='Sending…';const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);try{const response=await fetch('https://formspree.io/f/'+encodeURIComponent(id()),{method:'POST',headers:{Accept:'application/json'},body:data,signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);form.reset();status.textContent='Feedback sent. Thank you!';}catch{status.textContent='Feedback could not be sent. Your message is still here; try again.';}finally{clearTimeout(timeout);busy=false;send.disabled=!configured();}});
})();

/* DEV7.1 — approved More ordering and shared disclosure/name fitting. */
(function(){
 const more=document.querySelector('#morePage>.tool-card');
 if(more){for(const id of ['td68OpenMove','openMaps','td56OpenCompare','openTypeChecker','td59OpenOffline','td70OpenAbout','td7FeedbackOpen']){const node=document.getElementById(id);if(node)more.append(node);}}
 const arrowOnly=/^[⌄⌃▾▴▼▲▶►◀‹›❯❮∨∧v^]$/;
 function disclose(el){if(el.classList.contains('td71-disclosure')&&el.querySelector(':scope>.td71-chevron'))return;el.classList.add('td71-disclosure');for(const child of el.children){if(child.matches('span,i,small')&&arrowOnly.test(child.textContent.trim())){child.classList.add('td71-legacy-arrow');child.setAttribute('aria-hidden','true');}}const icon=document.createElement('span');icon.className='td71-chevron';icon.setAttribute('aria-hidden','true');el.append(icon);}
 const nameSelector='#teams .td71-team-member>span,#td4TeamPlannerPage .td42-mon-pair strong,.td74-mon-chip .td74-mon-name';
 function fit(el){if(el.clientWidth<1)return;el.classList.add('td71-fit-name');if(el.dataset.td71Fit){el.style.removeProperty('font-size');delete el.dataset.td71Fit;}let px=parseFloat(getComputedStyle(el).fontSize);if(!Number.isFinite(px))return;let w=el.clientWidth;if(el.scrollWidth>w){const font=Math.max(10,Math.floor(px*w/el.scrollWidth*10)/10);el.style.setProperty('font-size',font+'px','important');el.dataset.td71Fit='1';}}
 let pending=false;function update(){pending=false;document.querySelectorAll('details>summary:not([data-inline-disclosure]),button[data-td71-toggle],button[data-td72-details]').forEach(disclose);document.querySelectorAll(nameSelector).forEach(fit);}
 function queue(){if(!pending){pending=true;requestAnimationFrame(update);}}
 new MutationObserver(queue).observe(document.body,{subtree:true,childList:true});window.addEventListener('resize',queue);document.addEventListener('toggle',queue,true);document.addEventListener('click',queue);document.fonts?.ready?.then(queue);queue();
})();

/* Battle modes and gameplay destinations share the existing screen entry points. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const battle=$('battlePage'),six=$('plannerPage'),tabs=$('battleModes');
const modeButtons=[$('singleMode'),$('doubleMode'),$('openPlanner')];
const scrolls=new Map();
let lastMode=0,renderedKey=null,restoreToken=0,pendingRestore=null;
function mode(){return !six.hidden?2:!battle.hidden?Number(doubleMode):null;}
function key(value){return value===2?'six:'+td13BattleContextKey():value+':'+quickBattleContextKey();}
window.tdUxRememberBattleView=()=>{
 if(mode()!==null&&renderedKey!==null&&pendingRestore?.context!==renderedKey)scrolls.set(renderedKey,window.scrollY);
};
function reflectBattle(){
 const value=mode();
 tabs.hidden=value===null;
 if(value===null){
  $('foeResults').hidden=true;$('foeResults2').hidden=true;
  return;
 }
 lastMode=value;
 renderedKey=key(value);
 modeButtons.forEach((button,index)=>button.setAttribute('aria-selected',String(index===value)));
}
function applyBattleScroll(){
 const request=pendingRestore;
 if(!request||mode()===null||request.context!==renderedKey)return;
 const maximum=document.documentElement.scrollHeight-window.innerHeight;
 window.scrollTo({top:request.top,behavior:'instant'});
 if(maximum>=request.top)pendingRestore=null;
}
window.tdUxRestoreBattleView=()=>{
 reflectBattle();
 if(mode()===null)return;
 const token=++restoreToken;
 pendingRestore={context:renderedKey,top:scrolls.get(renderedKey)??0};
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(token===restoreToken)applyBattleScroll();
 }));
};
window.addEventListener('td74:plan-results',()=>requestAnimationFrame(applyBattleScroll));
document.addEventListener('wheel',()=>{pendingRestore=null;},{passive:true});
document.addEventListener('touchmove',()=>{pendingRestore=null;},{passive:true});
const openSixHandler=$('openPlanner').onclick;
function openSix(){
 window.tdUxRememberBattleView();
 openSixHandler();
 window.tdUxResumeSixAnalysis?.();
 window.tdUxRestoreBattleView();
}
$('openPlanner').onclick=openSix;
window.tdUxEnterBattle=()=>{
 if(lastMode===2)openSix();
 else selectBattleMode(lastMode===1);
};
document.addEventListener('click',event=>{
 if(event.target.closest('button,a,[data-td73-mon]'))window.tdUxRememberBattleView();
},true);
const gameTeam=$('battleGameTeam');
function reflectGame(){const game=$('planGame').value;gameTeam.querySelector('summary').firstChild.textContent='Game & team'+(game?' · '+game:'');}
$('planGame').addEventListener('change',reflectGame);
window.addEventListener('td75:active-game',reflectGame);
if($('planGame').options.length)reflectGame();

// Only a validated same-source badge transition can replace a manual opponent.
function verifiedBadgePrefix(progress,gyms){
 if(!Array.isArray(progress?.badges)||!Number.isInteger(progress.badgeCount)||progress.badges.length!==progress.badgeCount||progress.badgeCount>gyms.length)return null;
 const unique=new Set(progress.badges);
 return unique.size===progress.badgeCount&&gyms.slice(0,progress.badgeCount).every(g=>unique.has(g.badge.replace(/ Badge$/,'')))?progress.badgeCount:null;
}
window.tdUxVerifiedBadgeAdvance=(game,transition)=>{
 if(!transition||!['Black','White','Black 2','White 2'].includes(game))return null;
 const gyms=window.takDexMapsV73?.gymBadges(game)||[];
 if(!gyms.length)return null;
 const before=verifiedBadgePrefix(transition.before,gyms),after=verifiedBadgePrefix(transition.after,gyms);
 return before!==null&&after!==null&&after>before?{gyms,after}:null;
};
window.addEventListener('td77:progression',event=>{
 const {teamId,badgeTransition}=event.detail||{};
 if($('planTeam').value!==teamId)return;
 const team=teams.find(t=>t.id===teamId),game=$('planGame').value;
 if(!team||team.game!==game)return;
 const step=window.tdUxVerifiedBadgeAdvance(game,badgeTransition);
 if(!step)return;
 const {gyms,after}=step;
 const category=after===gyms.length?'elite':'gym';
 const presets=trainerPresetSet(game,category);
 const leader=category==='elite'?Object.keys(presets||{})[0]:gyms[after].trainer.split(' / ').find(name=>presets?.[name]);
 if(!leader||!presets?.[leader]?.v1)return;
 const context=td13BattleContextKey();
 if(!context)return;
 td13VersionOverride=false;td13SelectedOpponent=0;
 $('planMode').value=category;
 syncPlanner();
 $('planTrainer').value=leader;
 $('planVersion').value=td13DefaultBattleVersion(presets[leader],false,category);
 loadPlannerRoster({force:true});td13RememberOpponent();
 window.tdUxReplaceSixOpponent?.();
});

const bar=document.querySelector('.main-tabs');
const labels={team:'Team',battle:'Battle',dex:'Pokédex',map:'Maps',move:'Move Checker',type:'Type Matchup',planner:'Team Planner',more:'More'};
const ids={team:'teamsTab',battle:'battleTab',dex:'dexTab',more:'moreTab'};
const defaultOrder=['team','battle','dex','map','move','type','planner','more'];
const preferences='takdex-navigation-shortcuts';
let order=[...defaultOrder],expanded=false,heldSlot=null;
try{
 const saved=JSON.parse(localStorage.getItem(preferences));
 if(Array.isArray(saved)&&saved.length===8&&saved[7]==='more'&&new Set(saved).size===8&&saved.every(name=>Object.hasOwn(labels,name)))order=saved;
}catch{/* Use the approved default shortcuts. */}
function setIcon(button,name){
 const icon=document.createElement('span');
 icon.className='td-ux-nav-icon';
 icon.dataset.icon=name;
 icon.style.setProperty('--shortcut-icon','url("'+('nav-icons/'+name+'-r7.png')+'")');
 icon.setAttribute('aria-hidden','true');
 const label=document.createElement('span');label.textContent=labels[name];
 button.replaceChildren(icon,label);
}
function buttonFor(name,original=false){
 const button=original&&$(ids[name])||document.createElement('button');
 button.type='button';button.dataset.shortcut=name;button.setAttribute('aria-label',labels[name]);
 setIcon(button,name);
 if(original){
  const art=button.firstElementChild;
  const frame=document.createElement('span');frame.className='td-ux-nav-art-frame';
  art.before(frame);frame.append(art);
 }
 return button;
}
const actions={
 map:()=>window.takDexMapsV73?.open(),
 move:()=>window.tdUxOpenMoveChecker?.(),
 type:()=>window.tdUxOpenTypeChecker?.(),
 planner:()=>window.tdUxOpenTeamPlanner?.()
};
const buttons=new Map(Object.keys(labels).map(name=>[name,buttonFor(name,true)]));
const hint=document.createElement('span');hint.className='td-ux-nav-hint';hint.setAttribute('aria-hidden','true');
function row(name){const div=document.createElement('div');div.className='td-ux-nav-row td-ux-nav-'+name;return div;}
const primary=row('primary'),secondary=row('secondary');
bar.classList.add('td-ux-nav');bar.replaceChildren(hint,secondary,primary);
function setExpanded(value){expanded=value;secondary.hidden=!value;bar.classList.toggle('td-ux-nav-expanded',value);}
function drawBar(){
 primary.replaceChildren(...order.slice(0,4).map(name=>buttons.get(name)));
 secondary.replaceChildren(...order.slice(4).map(name=>buttons.get(name)));
 setExpanded(expanded);
}
drawBar();
let gesture, suppressMouseClick=false;
bar.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0)return;
 suppressMouseClick=false;
 gesture={id:event.pointerId,type:event.pointerType,x:event.clientX,y:event.clientY,button:event.target.closest('button[data-shortcut]'),moved:false};
});
window.addEventListener('pointermove',event=>{
 if(gesture?.id===event.pointerId&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>12)gesture.moved=true;
});
window.addEventListener('pointerup',event=>{
 if(gesture?.id!==event.pointerId)return;
 const {x,y,type,button,moved}=gesture;
 gesture=null;
 const vertical=event.clientY-y,horizontal=event.clientX-x;
 if(Math.abs(vertical)>25&&Math.abs(vertical)>Math.abs(horizontal)){
  suppressMouseClick=true;setExpanded(vertical<0);return;
 }
 // Chromium can suppress the compatibility click immediately after a swipe.
 // Activate touch on release inside the same button; handle keyboard and mouse via click.
 if(type==='touch'&&!moved&&Math.hypot(horizontal,vertical)<=12&&button&&
    document.elementFromPoint(event.clientX,event.clientY)?.closest('button[data-shortcut]')===button)button.click();
});
window.addEventListener('pointercancel',event=>{if(gesture?.id===event.pointerId)gesture=null;});
// Touch shortcuts already activate on pointerup. Cancel only their native touch
// release so compatibility mouse events cannot hit the newly revealed page.
bar.addEventListener('touchend',event=>event.preventDefault(),{passive:false});
bar.addEventListener('click',event=>{
 if(event.isTrusted&&(event.pointerType==='touch'||event.detail&&suppressMouseClick)){
  event.preventDefault();event.stopImmediatePropagation();return;
 }
 const button=event.target.closest('button[data-shortcut]');
 if(!button)return;
 const name=button.dataset.shortcut;
 if(actions[name])actions[name]();
 setExpanded(false);
},true);
function reflectNavigation(){
 const page=[...document.querySelectorAll('main > section')].find(el=>!el.hidden)?.id;
 const names={teamsPage:'team',battlePage:'battle',plannerPage:'battle',dexPage:'dex',typeExplorerPage:'dex',morePage:'more',td4TeamPlannerPage:'planner',mapsPage:'map',td68MovePage:'move',typeCheckerPage:'type'};
 const destination=names[page]||'more';
 for(const [name,button] of buttons){
  button.classList.toggle('selected',name===destination);
  if(button.getAttribute('aria-current')!==(name===destination?'page':'false'))button.setAttribute('aria-current',name===destination?'page':'false');
 }
 // Keep the current destination visible to assistive technology even if its row is closed.
 bar.setAttribute('aria-label','Main navigation · '+labels[destination]);
 reflectBattle();reflectGame();
}
const pagesObserver=new MutationObserver(reflectNavigation);
for(const section of document.querySelectorAll('main > section'))pagesObserver.observe(section,{attributes:true,attributeFilter:['hidden']});
reflectNavigation();

const editor=$('navigationEditor');
const description=document.createElement('small');
description.textContent='Hold a shortcut, then choose another to swap.';
const editorBar=document.createElement('div');
editorBar.className='td-ux-nav-editor';
const prompt=document.createElement('small');
prompt.setAttribute('role','status');
const choices=document.createElement('div');choices.className='td-ux-nav-choices';
editor.append(description,editorBar,prompt,choices);
function saveOrder(){
 try{localStorage.setItem(preferences,JSON.stringify(order));}catch{/* Keep the in-memory customization. */}
 heldSlot=null;drawBar();drawEditor();reflectNavigation();
}
function selectSlot(index){
 heldSlot=index;
 drawEditor();
 prompt.textContent='Swap '+labels[order[index]]+' with:';
}
function swap(index){
 if(heldSlot===null||index===7)return;
 [order[heldSlot],order[index]]=[order[index],order[heldSlot]];
 saveOrder();
}
function drawEditor(){
 const bottom=row('primary'),top=row('secondary');
 order.forEach((name,index)=>{
  const button=buttonFor(name);button.disabled=index===7;
  button.classList.toggle('selected',index===heldSlot);
  if(index===7){
   const lock=document.createElement('small');lock.className='td-ux-nav-lock';lock.textContent='◆';button.append(lock);
   button.setAttribute('aria-label','More, locked');
  }else{
   let press=null,position=null;
   const cancel=()=>{clearTimeout(press);position=null;};
   button.addEventListener('pointerdown',event=>{
    if(event.isPrimary&&event.button===0&&heldSlot===null){
     position={x:event.clientX,y:event.clientY};press=setTimeout(()=>selectSlot(index),450);
    }
   });
   button.addEventListener('pointermove',event=>{if(position&&Math.hypot(event.clientX-position.x,event.clientY-position.y)>8)cancel();});
   for(const type of ['pointerup','pointercancel','pointerleave'])button.addEventListener(type,cancel);
   button.addEventListener('contextmenu',event=>event.preventDefault());
   button.addEventListener('click',event=>{if(heldSlot!==null)swap(index);else if(event.detail===0)selectSlot(index);});
  }
  (index<4?bottom:top).append(button);
 });
 editorBar.replaceChildren(top,bottom);
 choices.replaceChildren();
 prompt.textContent='';
 if(heldSlot!==null){
  for(const [index,name] of order.entries()){
   if(index===7||index===heldSlot)continue;
   const choice=buttonFor(name);choice.onclick=()=>swap(index);choices.append(choice);
  }
 }
}
drawEditor();
})();
