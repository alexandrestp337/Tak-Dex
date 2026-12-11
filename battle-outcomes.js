/* Two-turn estimates for known, entered 1v1 moves. */
(function () {
 'use strict';
 function orderChance(a,d,m,n,gen,turn=1) {
  if(m.unresolved||n.unresolved)return null;
  if(gen===6&&turn===1){a=a.originalForInitiative??a;d=d.originalForInitiative??d;}
  const priority=(mon,move)=>{
   const ability=td2ActualAbility(mon);
   return Number(move.priority??0)+Number(gen>=5&&move.damageClass==='status'&&ability==='prankster'||
    gen===6&&move.type==='flying'&&ability==='gale-wings');
  };
  const difference=priority(a,m)-priority(d,n);
  if(difference)return Number(difference>0);
  const weather=gen===6?td72SevereWeather(a,d,gen):null;
  const own=td2Speed(weather?{...a,weather}:a,gen),opponent=td2Speed(weather?{...d,weather}:d,gen);
  if(own===null||opponent===null)return null;
  return own===opponent ? .5 : Number(own>opponent);
 }
 const conditionalUncertainty=(a,d,move,gen)=>['sleep','freeze','frozen'].includes(a.status)||
  (isMultihit(move)&&!hitCounts(move,a,d,gen))||Boolean(td72AbilityReport(move,d,gen,a).possibleReduced?.length);
 const charging=(move,mon,gen)=>TD2_CHARGE.has(move.name)&&td2Turns(move,mon,gen)>1;
 const chargeEffects=new Set(['Dig','Fly','Dive','Bounce','Shadow Force','Phantom Force','Sky Drop','Skull Bash','Meteor Beam','Electro Shot','Razor Wind','Sky Attack','Freeze Shock','Ice Burn']);
 const recoveryItems=new Set(['leftovers','black-sludge','berry','gold-berry','berry-juice','oran-berry','sitrus-berry','figy-berry','wiki-berry','mago-berry','aguav-berry','iapapa-berry','enigma-berry']);
 const recovers=mon=>recoveryItems.has(td73MoveKey(mon?.heldItem))||['poison-heal','rain-dish','ice-body','dry-skin'].includes(td2ActualAbility(mon));
 function forecastNote(move,mon,foe,gen){
  if(move.name==='Future Sight'||move.name==='Doom Desire')return 'Delayed damage · Hits on turn 3';
  if(charging(move,mon,gen))return 'Charges first';
  if(TD2_CHARGE.has(move.name)&&gen>=4&&td73MoveKey(mon?.heldItem)==='power-herb')return 'Power Herb skips the first charge';
  if(chargeEffects.has(move.name))return 'Two-turn move effects';
  if(TD2_RECHARGE.has(move.name)&&(gen===1||recovers(mon)||recovers(foe)))return 'Recharge after hit';
  return '';
 }
 const miss=[{damage:0,weight:1}];
 const fixedTwo=new Set(['Bonemerang','Double Hit','Double Kick','Dual Chop','Gear Grind','Twineedle']);
 const isMultihit=move=>fixedTwo.has(move.name)||(move.meta?.max_hits||0)>1;
 const bondExclusions=new Set(['Bide','Counter','Endeavor','Explosion','Final Gambit','Fly','Fling','Focus Punch','Future Sight',
  'Doom Desire','Mirror Coat','Metal Burst','Self Destruct','Rollout','Ice Ball','Uproar','Sky Drop','Struggle','Synchronoise']);
 const parentalBond=(move,actor,gen)=>gen===6&&td2ActualAbility(actor)==='parental-bond'&&
  ['physical','special'].includes(move.damageClass)&&!bondExclusions.has(move.name)&&!TD2_CHARGE.has(move.name)&&
  !isMultihit(move)&&!move.hitsMultipleTargets&&!td71CurrentHPDamage(move);
 function hitCounts(move,actor,target,gen){
  if(parentalBond(move,actor,gen))return [[2,1]];
  if(!isMultihit(move))return [[1,1]];
  // Gen V and VI: supported equal-power strikes share one accuracy check.
  if(![5,6].includes(gen)||td73MoveKey(target.heldItem)==='focus-band')return null;
  if(fixedTwo.has(move.name)||move.meta?.min_hits===2&&move.meta?.max_hits===2)return [[2,1]];
  if(move.meta?.min_hits===2&&move.meta?.max_hits===5)
   return td2ActualAbility(actor)==='skill-link'?[[5,1]]:[[2,.35],[3,.35],[4,.15],[5,.15]];
  return null;
 }
 function grouped(rolls){
  const counts=new Map();
  for(const damage of rolls)counts.set(damage,(counts.get(damage)||0)+1);
  return [...counts].map(([damage,count])=>[damage,count/rolls.length]);
 }
 function damageOptions(actor,target,move,gen,range){
  const rolls=td78DamageRolls(actor,target,move,gen,'min',range);
  const accuracy=td2Accuracy(move);
  if(!rolls?.at(-1)||!accuracy)return miss;
  const counts=hitCounts(move,actor,target,gen)||[[1,1]];
  let distribution=new Map(grouped(rolls)),hits=1;
  const bond=parentalBond(move,actor,gen);
  const child=bond&&move.name==='Power Up Punch'?{...actor,battleStats:{...actor.battleStats,attack:Math.floor(actor.battleStats.attack*1.5)}}:actor;
  const followup=counts.at(-1)[0]>1?grouped(td78DamageRolls(child,{
   ...target,currentHP:Math.min(target.currentHP,estimatedHP(target)-1)
  },move,gen,'min',range,{secondBondHit:bond})||rolls):null;
  const combined=new Map();
  for(const [total,probability] of counts){
   while(hits<total){
    const next=new Map();
    for(const [damage,weight] of distribution)for(const [more,fraction] of followup)
     next.set(damage+more,(next.get(damage+more)||0)+weight*fraction);
    distribution=next;hits++;
   }
   for(const [damage,weight] of distribution)combined.set(damage,(combined.get(damage)||0)+weight*accuracy*probability);
  }
  const options=[...combined].map(([damage,weight])=>({damage,hits:counts[0][0],weight}));
  if(accuracy<1)options.push({damage:0,weight:1-accuracy});
  return options;
 }
 function damageBounds(actor,target,move,gen,range){
  const rolls=td78DamageRolls(actor,target,move,gen,'min',range);
  if(!isMultihit(move)&&!parentalBond(move,actor,gen)||!td2Accuracy(move))return rolls?.length?[rolls[0],rolls.at(-1)]:null;
  const options=damageOptions(actor,target,move,gen,range).filter(option=>option.damage>0);
  return options.length?[Math.min(...options.map(row=>row.damage)),Math.max(...options.map(row=>row.damage))]:rolls?.length?[rolls[0],rolls.at(-1)]:null;
 }
 const hp=estimatedHP;
 const liveHP=(mon,gen)=>gen===6&&Number.isFinite(mon.currentHP)?Math.max(0,Math.min(mon.currentHP,hp(mon))):hp(mon);
 const startingHP=(mon,gen)=>({...mon,currentHP:liveHP(mon,gen)});
 function compare(a,d,m,n,gen,turns=2) {
  const mons=[a,d],moves=[m,n],maxHP=mons.map(hp),distributions=[new Map(),new Map()];
  const abilities=mons.map(td2ActualAbility),items=mons.map(mon=>td73MoveKey(mon.heldItem));
  const fixedOrder=orderChance(a,d,m,n,gen);
  if(fixedOrder===null)return null;
  const result={win:0,firstKo:0,incomingFirstKo:0,incomingPreemptiveKo:0,preemptiveKo:0,twoHitKo:0,survive:0,acts:0,progress:0,openingProgress:0,boost:0,sashStopped:0,sturdyStopped:0,damage:0,minimum:Infinity,maximum:0};
  function simulate(turn,state,weight) {
   if (!weight) return;
   if (turn>turns || state.hp.some(value=>value===0)) {
    result.win+=state.hp[0]>0&&state.hp[1]===0?weight:0;
    result.firstKo+=state.hp[1]===0&&turn===2?weight:0;
    result.incomingFirstKo+=state.hp[0]===0&&turn===2?weight:0;
    result.twoHitKo+=state.hp[1]===0&&state.landed===2?weight:0;
    result.survive+=state.hp[0]>0?weight:0;
    result.progress+=weight*(maxHP[1]-state.hp[1])/Math.max(1,maxHP[1]);
    return;
   }
   const first=turn===1?fixedOrder:orderChance(a,d,m,n,gen,turn)??fixedOrder;
   if (first) step(0,1,0,state,[false,false],[false,false],weight*first);
   if (first<1) step(1,0,0,state,[false,false],[false,false],weight*(1-first));
   function step(i,j,stepIndex,current,acted,hits,chance) {
    if (!chance) return;
    const next=(newState,newActed,newHits,newChance)=>stepIndex===0
     ? step(j,i,1,newState,newActed,newHits,newChance) : simulate(turn+1,newState,newChance);
    if (acted[i] || current.hp[i]===0 || current.hp[j]===0) return next(current,acted,hits,chance);
    const move=moves[i];
    if(move===idle)return next(current,acted,hits,chance);
    const mode=current.mode[i], nextMode=current.mode.slice();
    if(mode==='recharge'){
     nextMode[i]=null;
     const nextActed=acted.slice();
     nextActed[i]=true;
     return next({...current,mode:nextMode},nextActed,hits,chance);
    }
    const paralyzed=(gen===5||gen===6)&&mons[i].status==='paralysis';
    if(paralyzed){
     const skipped=acted.slice();
     skipped[i]=true;
     nextMode[i]=null;
     next({...current,mode:nextMode},skipped,hits,chance/4);
     chance*=.75;
    }
    const usedPP=current.usedPP.slice();
    if(mode!=='charged'&&(!Number.isFinite(move.remainingPP)||usedPP[i]<move.remainingPP))usedPP[i]++;
    if(mode!=='charged'&&charging(move,mons[i],gen)){
     nextMode[i]='charged';
     const nextActed=acted.slice();
     nextActed[i]=true;
     return next({...current,mode:nextMode,usedPP},nextActed,hits,chance);
    }
    nextMode[i]=null;
    const attacker={...mons[i],currentHP:current.hp[i],hitByTargetThisTurn:hits[i],damagedThisTurn:hits[i]};
    const defender={...mons[j],currentHP:current.hp[j],actedThisTurn:acted[j],damagedThisTurn:hits[j]};
    if(items[j]==='air-balloon'&&current.usedItems[j])defender.heldItem='';
    const context=td2Power(move,attacker,defender,gen);
    const base=td2Power(move,mons[i],mons[j],gen);
    const available=!(Number.isFinite(move.remainingPP)&&move.remainingPP<=current.usedPP[i])||mode==='charged';
    const canHit=available && (move.name!=='Fake Out'||turn===1) &&
     (move.name!=='Focus Punch'||!hits[i]) &&
     (move.name!=='Sucker Punch'||!acted[j]&&['physical','special'].includes(moves[j].damageClass));
    if (i===0 && turn===1 && canHit) {
     result.acts+=chance;
     if (context && base && context.min>base.min) result.boost+=chance;
    }
    const fullHP=current.hp[j]===maxHP[j]&&defender.currentHP===maxHP[j];
    const hpDamage=td71CurrentHPDamage(move);
    const key=JSON.stringify([context?.min,attacker.currentHP<=maxHP[i]/3,fullHP,defender.heldItem,
     hpDamage?defender.currentHP:null,hpDamage==='difference'?attacker.currentHP:null]);
    const cache=distributions[i];
    if(canHit&&!cache.has(key))cache.set(key,damageOptions(attacker,defender,move,gen,context));
    const outcomes=canHit?cache.get(key):miss;
    for (const outcome of outcomes) {
     if (i===0 && turn===1 && outcome.damage>0) {
      result.damage+=chance*outcome.weight*outcome.damage;
      result.minimum=Math.min(result.minimum,outcome.damage);
      result.maximum=Math.max(result.maximum,outcome.damage);
     }
     const remaining=current.hp.slice(), newActed=acted.slice(), newHits=hits.slice(), modes=nextMode.slice();
     const usedItems=current.usedItems.slice();
     if(gen>=5&&items[j]==='air-balloon'&&outcome.damage>0)usedItems[j]=true;
     const ability=abilities[j],attackerAbility=abilities[i];
     const sturdy=gen>=5&&ability==='sturdy'&&!['mold-breaker','turboblaze','teravolt'].includes(attackerAbility);
     const sash=gen>=4&&!usedItems[j]&&items[j]==='focus-sash';
     const wouldFaint=outcome.damage>=remaining[j];
     if(fullHP&&wouldFaint&&!(outcome.hits>1)&&(sturdy||sash)){
      if(i===0)result[sturdy?'sturdyStopped':'sashStopped']+=chance*outcome.weight;
      remaining[j]=1;
      if(!sturdy)usedItems[j]=true;
     }else remaining[j]=Math.max(0,remaining[j]-outcome.damage);
     let branchWeight=chance*outcome.weight;
     const landed=current.landed+Number(i===0&&outcome.damage>0);
     newActed[i]=true;
     newHits[j]=outcome.damage>0;
     if(move.name==='Fake Out'&&outcome.damage>0&&!acted[j]&&ability!=='inner-focus')newActed[j]=true;
     if(outcome.damage>0&&TD2_RECHARGE.has(move.name))modes[i]='recharge';
     if(gen>=2&&items[j]==='focus-band'&&remaining[j]===0){
      const saved=remaining.slice();
      saved[j]=1;
      const survive=gen===2?30/256:.1;
      if(i===0&&turn===1)result.openingProgress+=branchWeight*survive*(current.hp[j]-1)/maxHP[j];
      next({hp:saved,mode:modes,usedItems,landed,usedPP},newActed,newHits,branchWeight*survive);
      branchWeight*=1-survive;
     }
     if(i===0&&turn===1){
      result.openingProgress+=branchWeight*(current.hp[j]-remaining[j])/maxHP[j];
      if(!acted[j]&&remaining[j]===0)result.preemptiveKo+=branchWeight;
     }
     if(i===1&&turn===1&&!acted[j]&&remaining[j]===0)result.incomingPreemptiveKo+=branchWeight;
     next({hp:remaining,mode:modes,usedItems,landed,usedPP},newActed,newHits,branchWeight);
    }
   }
  }
  simulate(1,{hp:mons.map(mon=>liveHP(mon,gen)),mode:[null,null],usedItems:[false,false],landed:0,usedPP:[0,0]},1);
  for(const key of ['win','firstKo','incomingFirstKo','incomingPreemptiveKo','preemptiveKo','twoHitKo','survive','acts','progress','openingProgress','boost'])
   result[key]=Math.round(result[key]*1e12)/1e12;
  return result;
 }
 const idle={name:'No entered attack',priority:0};
 function candidates(a,d,g) {
  return (a?.moves||[]).filter(m=>m?.name&&!m.unresolved&&m.remainingPP!==0&&td2Accuracy(m)>0&&estimateDamage(a,d,m,g)>0);
 }
 function threats(a,d,g,reply) {
  if (!a || !d || a.dataMissing || d.dataMissing || !hp(a) || !hp(d)) return [];
  a=startingHP(a,g);d=startingHP(d,g);
  return candidates(a,d,g).map(m=>{
    const limit=forecastNote(m,a,d,g);
   if(limit&&!TD2_RECHARGE.has(m.name))return null;
   if(reply&&forecastNote(reply,d,a,g)&&!TD2_RECHARGE.has(reply.name))return null;
   const result=compare(a,d,m,reply||idle,g,limit?1:2);
   if(!result)return null;
   const uncertain=conditionalUncertainty(a,d,m,g);
   return {m,...result,uncertain,preemptiveKo:uncertain?0:result.preemptiveKo,firstKo:uncertain?0:result.firstKo};
  }).filter(Boolean).sort((x,y)=>(reply?y.preemptiveKo-x.preemptiveKo:0)||y.firstKo-x.firstKo||y.damage/td2Turns(y.m,a,g)-x.damage/td2Turns(x.m,a,g));
 }
 function threat(a,d,g,reply){
  return threats(a,d,g,reply)[0]||null;
 }
 function unsupportedReply(a,d,g){
  return (d.moves||[]).some(m=>m?.remainingPP!==0&&m?.name&&
   (m.unresolved||!m.damageClass||isMultihit(m)&&!hitCounts(m,d,a,g)||forecastNote(m,d,a,g)));
 }
 function attackScore(result) {
  return 5*result.win+result.survive+result.acts+result.progress;
 }
 function compareTactics(a,b){
  // A first-turn KO avoids another exchange. Count a turn-two win only once.
  const tempoDelta=(b.win-a.win)+(b.firstKo-a.firstKo);
  return Math.abs(tempoDelta)>1e-10?tempoDelta:b.score-a.score;
 }
 function compareAttacks(a,b){
  const tactical=compareTactics(a,b);
  // Compare first-turn HP actually removed only when the modeled tactics tie.
  return Math.abs(tactical)>1e-10?tactical:b.openingProgress-a.openingProgress;
 }
 function attacks(a,d,g) {
  if (!a || !d || a.dataMissing || d.dataMissing || !hp(a) || !hp(d)) return [];
  a=startingHP(a,g);d=startingHP(d,g);
  const supported=candidates(d,a,g).filter(n=>!forecastNote(n,d,a,g));
  const incomplete=unsupportedReply(a,d,g);
  if(!supported.length&&incomplete)return [];
  return candidates(a,d,g).filter(m=>!forecastNote(m,a,d,g)).map(m=>{
   const replies=supported.length?supported:[idle];
   const results=replies.flatMap(n=>{
    const result=compare(a,d,m,n,g);
    return result?[{n,...result,score:attackScore(result)}]:[];
   });
   if(!results.length)return null;
   const partial=incomplete||results.length!==replies.length;
   const worst=results.reduce((x,y)=>compareTactics(x,y)>=0?x:y);
   // Require a preemptive KO chance against every modeled damaging reply.
   let beforeReplyKo=!partial&&supported.length?Math.min(...results.map(result=>result.preemptiveKo)):0;
   if(beforeReplyKo>0){
    const bypass=['mold-breaker','turboblaze','teravolt'].includes(td2ActualAbility(a));
    const ability=td2ActualAbility(d);
    const possible=ability?[ability]:td2AllAbilities(d);
    if(!bypass&&((g>=7&&possible.includes('disguise'))||
      (g>=8&&m.damageClass==='physical'&&possible.includes('ice-face'))||
      (g>=5&&!ability&&possible.includes('sturdy'))))beforeReplyKo=0;
    const guards=['Protect','Detect','Endure','King’s Shield',"King's Shield",'Spiky Shield','Baneful Bunker','Obstruct','Silk Trap','Burning Bulwark'];
    if(conditionalUncertainty(a,d,m,g)||d.moves?.some(reply=>guards.includes(reply?.name)&&reply.remainingPP!==0&&orderChance(d,a,reply,m,g)>0))beforeReplyKo=0;
   }
   return {m,...worst,beforeReplyKo,partial,verifiedThreat:!!supported.length,uncertain:conditionalUncertainty(a,d,m,g)};
  }).filter(Boolean).sort(compareAttacks);
 }
 function koLabel({firstKo,twoHitKo,uncertain}){
  if(uncertain)return '';
  const label=(probability,kind)=>probability>=1-1e-10
   ? 'Guaranteed '+kind : kind+' chance: '+(probability>=.995?'>99':Math.max(.1,Math.round(probability*1000)/10))+'%';
  return firstKo>0?label(firstKo,'OHKO'):twoHitKo>0?label(twoHitKo,'2HKO'):'';
 }
 function against(a,d,move,reply,gen){
  if(!a||!d||a.dataMissing||d.dataMissing)return null;
  a=startingHP(a,gen);d=startingHP(d,gen);
  if(!reply||hp(a)<=0||hp(d)<=0||td2Accuracy(move)<=0||estimateDamage(a,d,move,gen)<=0)return null;
  const limit=forecastNote(move,a,d,gen),replyLimit=forecastNote(reply,d,a,gen);
  if((limit&&!TD2_RECHARGE.has(move.name))||(replyLimit&&!TD2_RECHARGE.has(reply.name)))return null;
  const firstOnly=Boolean(limit||replyLimit);
  const result=compare(a,d,move,reply,gen,firstOnly?1:2);
  return result?{...result,verifiedThreat:true,firstOnly,uncertain:conditionalUncertainty(a,d,move,gen)}:null;
 }
 window.takDexBattleOutcomes={attacks,compareAttacks,threat,threats,orderChance,hp,koLabel,against,forecastNote,damageBounds,hitCounts,isMultihit};
})();
