const {chromium}=require('playwright-core');
const {readFileSync,mkdirSync}=require('node:fs');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=process.env.TD_VISUAL_EVIDENCE||'/tmp/td-final-acceptance',origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
mkdirSync(root,{recursive:true});
const game='Black 2',id='visual-fixtures';
const mon=(id,name,types,moves)=>({id,name,types,level:57,moves:moves.map(name=>({name}))});
const team={id,game,name:'Owner reproductions',pokemon:[mon(499,'pignite',['fire','fighting'],['Flame Wheel','Agility','Rollout']),mon(328,'trapinch',['ground'],[]),mon(133,'eevee',['normal'],[]) ]};
const move=move=>({move,purpose:'keep'});
const legalFixtures=[['Sword','arcanine',59],['Sun','mudbray',749]];
const plan={game,mode:'final',editorSlot:0,deadline:'postgame',slots:[
{id:500,name:'emboar',types:['fire','fighting'],confirmedCandidate:true,duringTargetId:499,duringSpecies:'pignite',acquisitionRoute:{id:'499|owned|193',startId:499,startLevel:57},originPid:193,duringMoves:['flame-wheel','agility'].map(move),plannedMoves:['flare-blitz','outrage'].map(move)},
{id:25,name:'pikachu',types:['electric'],confirmedCandidate:true,plannedMoves:['thunderbolt'].map(move),acquisitionRoute:{id:'25|link trade||0|0',startId:25}}]};
team.pokemon[0].saveStats={pid:193};
const stage=process.env.STAGE||'after',width=+(process.env.WIDTH||412),theme=process.env.THEME||'dark';
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
if(process.env.TD_APPROVED_LAYOUTS&&width===412&&theme==='dark'){
 const page=await browser.newPage({viewport:{width,height:850}});
 for(const name of ['Move_Replacement_R2','Autocomplete_Standard_R3','Map_Details_R2']){
  await page.setContent(readFileSync(process.env.TD_APPROVED_LAYOUTS+'/Tak-Dex_'+name+'.html','utf8'));
  await page.screenshot({path:root+'/ref-'+name+'.jpg',quality:80});
 }
 await page.close();
}
const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
page.setDefaultTimeout(5500);
const baseline=new Map();
if(stage==='before'){
 for(const file of ['','index.html','app.js','v73-ui.js','v74-ux.js','maps.js','styles.css','sw.js']){
  baseline.set(file,execFileSync('git',['show','d439d6c:'+ (file||'index.html')],{cwd:__dirname,maxBuffer:2e6}));
 }
}
await page.route('**/*',r=>{
 const url=r.request().url();
 if(!url.startsWith(origin))return r.abort();
 const file=new URL(url).pathname.slice(1),body=baseline.get(file);
 if(!body)return r.continue();
 return r.fulfill({body,contentType:file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html'});
});
await page.addInitScript(({game,id,team,plan,theme,legalFixtures})=>{
 localStorage.setItem('poketact-light',String(theme==='light'));
 localStorage.setItem('takdex-v71-active-team',id);
 const teams={[id]:{revision:1,value:team},'tm-team':{revision:1,value:{...team,id:'tm-team',name:'Trapinch and Eevee',pokemon:team.pokemon.slice(1)}}},plans={[game+':'+id]:{revision:1,value:plan}};
 for(const [edition,species,speciesId] of legalFixtures){
  const fixture=speciesId===59?{id:59,name:species,types:['fire'],level:65,saveStats:{pid:590},moves:[{name:'Flame Wheel'},{name:'Agility'}]}:null;
  const slot={id:speciesId,name:species,types:[speciesId===59?'fire':'ground'],confirmedCandidate:true,
   acquisitionRoute:speciesId===59?{id:'59|owned|590',startId:59,startLevel:65}:{id:speciesId+'|link trade||0|0',startId:speciesId},
   ...(speciesId===59?{originPid:590,duringTargetId:59,duringSpecies:'arcanine',finalManualSlots:[true,true]}:{}),
   duringMoves:[],plannedMoves:speciesId===59?[{move:'flare-blitz',purpose:'keep'},{move:'outrage',purpose:'keep'}]:[]};
  teams[species]={revision:1,value:{id:species,game:edition,name:species,pokemon:[fixture,null,null,null,null,null]}};
  plans[edition+':'+species]={revision:1,value:{game:edition,mode:'final',editorSlot:0,deadline:'postgame',slots:[slot,null,null,null,null,null]}};
 }
 localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:1,revision:1,teams,plans,links:{}}));
},{game,id,team,plan,theme,legalFixtures});
await page.goto(origin);
const $=s=>page.locator(s).first();
const click=s=>$(s).click();
const shot=async(key,s,measure='button,input,summary,small')=>{
 const el=$(s);
 await el.waitFor();
 await el.evaluate(el=>el.scrollIntoView({block:'center'}));
 const geometry=await el.evaluate((el,m)=>[el,...el.querySelectorAll(m)].filter(x=>x.getClientRects().length).slice(0,40).map(x=>{
  const r=x.getBoundingClientRect(),c=getComputedStyle(x);
  return [x.id||x.className||x.tagName,(x.textContent||'').trim().replace(/\s+/g,' ').slice(0,100),r.x,r.y,r.width,r.height,c.borderTopColor,c.borderBottomWidth,c.borderRadius,c.padding,c.fontSize,c.textAlign];
 }),measure);
 const path=root+'/'+stage+'-'+width+'-'+theme+'-'+key+'.jpg';
 if(process.env.TD_GEOMETRY_ONLY){}
 else if(['191944','192051','192535'].includes(key))await page.screenshot({path,quality:78,timeout:8000});
 else await el.screenshot({path,quality:78,timeout:8000});
 console.log(key,JSON.stringify(geometry));
};
const more=async(s)=>{await click('#moreTab');await click(s)};
function pass(check){if(stage==='after')check();}
const checkPopup=async (key,selector)=>{
 const box=$(selector);
 await box.locator('button').first().waitFor();
 const data=await box.evaluate(el=>{
  const c=getComputedStyle(el),r=el.getBoundingClientRect();
  const palette=document.createElement('span');palette.style.color='var(--accent)';el.append(palette);
  const accent=getComputedStyle(palette).color;palette.remove();
  const rows=[...el.querySelectorAll(':scope > button')].map(row=>{
   const s=getComputedStyle(row),r=row.getBoundingClientRect();
   return {y:r.y,border:s.borderBottomWidth,radius:s.borderRadius,left:s.borderLeftWidth,right:s.borderRightWidth};
  }).sort((a,b)=>a.y-b.y);
  return {name:el.id||el.className,border:c.borderTopColor,accent,width:r.width,rows};
 });
 pass(()=>{
  assert.equal(data.border,data.accent,key);
  assert.ok(data.width<=width&&data.rows.length,key);
  data.rows.forEach((row,index)=>{
   assert.equal(row.radius,'0px',key);
   assert.equal(row.left,'0px',key);assert.equal(row.right,'0px',key);
   assert.equal(row.border,index===data.rows.length-1?'0px':'1px',key);
  });
 });
 console.log('popup',key,JSON.stringify(data));
 if(process.env.TD_POPUP_SHOTS&&width===412){
  const keyFile=key.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  await box.screenshot({path:root+'/'+stage+'-'+width+'-'+theme+'-popup-'+keyFile+'.jpg',quality:72});
 }
};
const typedPopup=async (name,input,box,query)=>{
 await $(input).fill(query);await checkPopup(name,box);await $(input).press('Escape');
};
const cases={
 builder:async()=>{await click('#teamsTab');if(!await $('[data-td74-builder-slot="0"]').isVisible())await click('[data-td71-toggle="'+id+'"]');await click('[data-td74-builder-slot="0"]');await page.locator('#moveFields input[value=Rollout]').waitFor();await shot('rollout','#moveFields .moveRow:has(input[value=Rollout])');
 const metric=await $('#moveFields .moveRow:has(input[value=Rollout]) .moveType').evaluate(el=>{
  const badge=el.querySelector('.pill').getBoundingClientRect();
  const range=document.createRange();range.setStart(el.querySelector('.move-stats').firstChild,0);range.setEnd(range.startContainer,6);
  const first=range.getBoundingClientRect();
  return {badge:badge.y,first:first.y,edge:el.getBoundingClientRect().right,scroll:el.scrollWidth,width:el.clientWidth};
 });
 pass(()=>{assert.ok(Math.abs(metric.badge-metric.first)<5,JSON.stringify(metric));assert.ok(metric.scroll<=metric.width);});
 await typedPopup('Builder species','#pokeInput','#pokeResults','pig');
 await typedPopup('Builder move','#moveFields [data-move-input="0"]','#moveFields [data-results="0"]','flame');
 const settings=$('#td77BuilderBattle');
 if(!await settings.evaluate(el=>el.open))await settings.locator('summary').click();
 await typedPopup('Builder held item','#td77BuilderItem','#td77BuilderItemHost .suggestions','Choice');},
 planner:async()=>{await click('#teamsTab');if(!await $('[data-td41-team-plan="'+id+'"]').isVisible())await click('[data-td71-toggle="'+id+'"]');await click('[data-td41-team-plan="'+id+'"]');const tile=$('#td4Slots [data-td4-slot="0"]');if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();await $('#td41MoveSlots').getByText('Flare Blitz',{exact:true}).waitFor();await shot('190729','#td41MoveSlots .td77-move-comparison');await shot('planner-header','#td4TeamPlannerPage > .bar');await click('#td41MoveSlots [data-td78-open-move]');await $('#td41MoveSlots .td78-move-results').getByText('Bulldoze',{exact:true}).first().waitFor();await $('#td41MoveSlots .td78-move-results').getByText('Bulldoze',{exact:true}).first().scrollIntoViewIfNeeded();await shot('191018','#td41MoveSlots .td78-move-results');await click('#td4Slots [data-td4-slot="1"]');await $('#td41MoveSlots').getByText('Thunderbolt',{exact:true}).waitFor();await click('#td41MoveSlots [data-td78-open-move]');await $('#td41MoveSlots input[data-td45-move]:visible').fill('Agility');await click('[data-td45-pick="agility"]');await shot('193315','#td78Confirmation');
 const actions=await page.locator('#td78Confirmation button').evaluateAll(bs=>bs.map(b=>[b.offsetHeight,b.offsetWidth,getComputedStyle(b).borderRadius,b.matches(':focus-visible')]));
 pass(()=>{assert.equal(actions[0][0],28);assert.equal(actions[0][1],actions[1][1]);assert.equal(actions[0][2],'6px');assert.equal(actions[0][3],false);});
 await click('#td78Confirmation button[value=cancel]');
 assert.ok(await page.locator('#td41MoveSlots .td78-move-results:visible').isVisible());
 await click('[data-td45-pick="agility"]');await click('#td78Confirmation button[value=accept]');
 await page.waitForFunction(()=>document.querySelector('#td41MoveSlots [data-td45-move]')?.value==='Agility');
 },
 opponent:async()=>{await more('#openPlanner');await $('#planGame').selectOption(game);await $('#planMode').selectOption('elite');await $('#planTrainer').selectOption('Marshal');await click('#td74EditorOpp>summary');await shot('collapsed','#planOpp');await click('#planOpp details:first-child>summary');const input=$('#planOpp input[data-field=name]');await input.scrollIntoViewIfNeeded();
 const state=()=>page.evaluate(()=>structuredClone(plannerOpp[0]));
 const original=await state();
 await input.fill('Gy');await $('#planOpp .td66-pokemon-options').getByText('Gyarados',{exact:true}).waitFor();await checkPopup('6v6 opponent species','#planOpp .td66-pokemon-options');await shot('191944','#planOpp .td66-pokemon-options');pass(()=>assert.ok(original.name!=='gy'));if(stage==='after')assert.deepEqual(await state(),original);await shot('192051','#td74EditorOpp');await input.press('Escape');console.log('escaped',await input.inputValue());if(stage==='after'){
 assert.deepEqual(await state(),original);
 await input.fill('xx-invalid');await input.blur();assert.deepEqual(await state(),original);
 }
 await input.fill('Gy');const pick=$('#planOpp .td66-pokemon-options [data-td66-pokemon="gyarados"]');
 if(width<500)await pick.tap();else await pick.click();console.log('selected',await input.inputValue());const pos=await page.evaluate(()=>scrollY);await click('#moreTab');await click('#openPlanner');console.log('return scroll',pos,await page.evaluate(()=>scrollY));
 if(stage==='after')assert.ok(Math.abs(pos-await page.evaluate(()=>scrollY))<=2);
 await typedPopup('6v6 opponent held item','#planOpp input[data-field=item]','#planOpp .td74-item-options','Choice');
 await typedPopup('6v6 opponent move','#planOpp input[data-field=move]','#planOpp .td65-move-options','hydro');
 await $('#planMode').selectOption('custom');await $('#td4OpponentName').fill('Owner preset');
 const slot=$('#planOpp details:first-child');
 if(!await slot.evaluate(el=>el.open))await slot.locator('summary').first().click();
 await input.fill('Gy');await pick.click();await click('#td4OpponentSave');
 const custom=await state(),customScroll=await page.evaluate(()=>scrollY);
 await click('#moreTab');await click('#openPlanner');
 assert.equal(await $('#planMode').inputValue(),'custom');
 assert.equal(await $('#td4OpponentName').inputValue(),'Owner preset');
 if(stage==='after'){assert.deepEqual(await state(),custom);assert.ok(Math.abs(customScroll-await page.evaluate(()=>scrollY))<=2);}
 },
 maps:async()=>{
  await page.evaluate(()=>takDexMapsV73.open('Black 2'));
  await $('#mapsCanvas svg[data-map-game="Black 2"]').waitFor();
  await shot('192249','#mapsDetails');
  const geometry=await page.locator('.td73-map-card,#mapsDetails,#mapsDirectory').evaluateAll(cards=>cards.map(el=>{
   const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height];
  }));
  pass(()=>{assert.ok(geometry.every(a=>a[0]===geometry[0][0]&&a[2]===geometry[0][2]));assert.equal(geometry[1][1]-geometry[0][1]-geometry[0][3],8);assert.equal(geometry[2][1]-geometry[1][1]-geometry[1][3],8);});
  await $('#mapsSearch').fill('Opel');
  await checkPopup('Maps regular','#mapsSuggestions');await shot('192353','#mapsSuggestions');
  await page.getByRole('option',{name:/^Opelucid City/}).click();
  await page.getByText('Move Tutor moves (1)',{exact:true}).click();
  await page.getByText('TM / HM (1)',{exact:true}).click();
  await shot('192438','#mapsDetails');
  const projected=()=>$('#td78MapFocusLabel').evaluate(el=>{
   const marker=document.querySelector('[data-map-place="Opelucid City"]');
   const matrix=marker?.getScreenCTM(),text=el.getScreenCTM(),bounds=el.ownerSVGElement.getBoundingClientRect();
   return {visibility:el.getAttribute('visibility'),marker:matrix?.e,label:text.e,left:bounds.left,right:bounds.right};
  });
  const pan=async key=>{
   const canvas=$('#mapsCanvas');await canvas.scrollIntoViewIfNeeded();
   const drag=async (from,to)=>{
    const box=await canvas.boundingBox();
    await page.mouse.move(box.x+box.width*from,box.y+box.height*.48);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*to,box.y+box.height*.48,{steps:12});
    await page.mouse.up();
   };
   const initial=await projected();
   await drag(.75,.15);
   const anchor=await projected();
   pass(()=>{
    assert.ok(Math.abs(anchor.marker-anchor.label)<1,JSON.stringify(anchor));
    assert.ok(anchor.marker<anchor.left||anchor.marker>anchor.right,JSON.stringify(anchor));
    assert.equal(anchor.visibility,'hidden');
   });
   console.log('map pan',key,JSON.stringify(anchor));await shot(key,'#mapsCanvas');
   await drag(.15,.75);
   const returned=await projected();
   pass(()=>{assert.equal(returned.visibility,'visible',JSON.stringify({initial,returned}));assert.ok(Math.abs(initial.marker-returned.marker)<2,JSON.stringify({initial,returned}));});
  };
  await pan('192535');
  await click('#mapsFullscreen');
  const full=$('#td76FullMapDetails');
  if(!await full.evaluate(el=>el.open))await full.locator(':scope > summary').click();
  await shot('192438-full','#td76FullMapDetails');
  const entries=await full.locator('.td-map-move-entry').evaluateAll(rows=>rows.map(row=>[getComputedStyle(row).borderRadius,getComputedStyle(row).padding,getComputedStyle(row).backgroundColor]));
  pass(()=>{assert.equal(entries.length,2);assert.deepEqual(entries[0],entries[1]);});
  await $('#mapsSearch').fill('Opel');
  await checkPopup('Maps fullscreen','#mapsSuggestions');await shot('192353-full','#mapsSuggestions');
  await $('#mapsSearch').press('Escape');
  await click('#mapsZoomIn');
  await pan('192535-full');
  await full.getByRole('button',{name:'Draco Meteor',exact:true}).click();
  await $('#td68MoveResult h2').getByText('Draco Meteor',{exact:false}).waitFor();
  await click('#td68MoveResult .td64-move-back');
  assert.equal(await $('#mapsFullscreen').getAttribute('aria-pressed'),'true');
  assert.equal(await $('#mapsCanvas svg').getAttribute('data-selection'),'opelucid-city');
 },

 move:async()=>{await more('#td68OpenMove');await shot('193621','#td68MovePage > .bar');
 const [byType,back]=await Promise.all([$('#td72MoveTypeToggle').boundingBox(),$('#td68MoveBack').boundingBox()]);
 pass(()=>{assert.equal(byType.height,32);assert.equal(byType.height,back.height);assert.ok(Math.abs(byType.y-back.y)<1);});
 await typedPopup('Move Checker all moves','#td68MoveInput','#td68MoveSuggest','rollout');
 await click('#td72MoveTypeToggle');await $('#td72MoveTypeGame').selectOption(game);await click('#td72MoveFilters');await $('#td5FilterMode').selectOption('mon');
 await typedPopup('Move Checker Pokémon filter','#td5MonInput','#td5MonResults','pig');
 await click('#td72MoveTypeToggle');await page.getByRole('tab',{name:'TM / HM'}).click();await $('#tmGame').selectOption(game);await $('#tmTeam').selectOption('tm-team');await $('#tmMoveSearch').fill('tm01');await checkPopup('TM/HM machine','#tmMoveResults');await $('#tmMoveResults').getByRole('button',{name:/Hone Claws/}).click();await page.getByText(/Flygon.*TM01/).first().waitFor();await shot('194103','#td74TMTeamBar .td74-mon-row');
 const aligned=await $('#td74TMTeamBar .td51-learn-method').evaluate(el=>getComputedStyle(el).textAlign);
 pass(()=>assert.equal(aligned,'center'));
 await typedPopup('TM/HM Pokémon','#tmPokemon','#tmPokemonResults','trap');},
 dex:async()=>{
  await click('#dexTab');await $('#dexGame').selectOption(game);
  await typedPopup('Pokédex','#dexInput','#dexResults','growlithe');
  await $('#dexInput').fill('growlithe');await $('#dexInput').press('Enter');
  await shot('193736','#dexResult .td66-pokemon-card');
  const ability=$('#td77DexAbility');
  assert.equal(await ability.inputValue(),'');
  await ability.selectOption('intimidate');await shot('dex-selected-ability','.td77-dex-ability');
  await $('#dexInput').fill('rotom');await $('#dexInput').press('Enter');
  await page.waitForFunction(()=>document.querySelector('#td77DexAbility')?.value==='levitate');
  await shot('dex-single-ability','.td77-dex-ability');
 },
 battle:async()=>{await click('#battleTab');await typedPopup('Battle opponent 1','#foeInput','#foeResults','Gy');await click('#doubleMode');await typedPopup('Battle opponent 2','#foeInput2','#foeResults2','Gy');},
 compare:async()=>{await more('#td56OpenCompare');await $('#td56Game').selectOption(game);await typedPopup('Compare Pokémon 1','#td56A','#td56SuggestionsA','Gy');await typedPopup('Compare Pokémon 2','#td56B','#td56SuggestionsB','Gy');await shot('compare-header','#td56ComparePage > .bar');},
 legal:async()=>{
 for(const [,species] of legalFixtures){
  await page.goto(origin);
  const panel='[data-td41-team-plan="'+species+'"]';
  if(!await $(panel).isVisible())await click('[data-td71-toggle="'+species+'"]');
  await click(panel);
  const tile=$('#td4Slots [data-td4-slot="0"]');
  if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
  if(species==='arcanine'){
   const paired=$('#td41MoveSlots');
   for(const move of ['Flame Wheel','Flare Blitz','Agility','Outrage'])await paired.getByText(move,{exact:true}).first().waitFor({timeout:10000}).catch(async err=>{console.log('paired fixture state',await paired.innerText());throw err;});
   await shot('190729-pairs','#td41MoveSlots');
   const settings=$('#td4Edit > .td42-settings');
   if(!await settings.evaluate(el=>el.open))await settings.locator('summary').click();
   await typedPopup('Planner candidate','#td4Search','#td4SearchResults','growl');
  }else{
   await click('#td41MoveSlots [data-td78-open-move]');
   const results=$('#td41MoveSlots .td78-move-results');
   for(const move of ['Body Slam','Bulldoze','Close Combat'])await results.getByText(move,{exact:true}).first().waitFor();
   await results.evaluate(el=>{el.scrollTop=[...el.querySelectorAll('.td79-move-choice')].find(row=>row.querySelector('[data-td45-pick="body-slam"]')).offsetTop-el.firstElementChild.offsetTop;});
   await shot('191018-three','#td41MoveSlots .td78-move-results');
  }
 }
},
 own:async()=>{
  await more('#openPlanner');await $('#planGame').selectOption(game);await $('#planTeam').selectOption('__custom__');
  await click('#td74EditorOwn > summary');await click('#planOwn details:first-child > summary');
  const name=$('#planOwn input[data-field=name]');
  await name.fill('pig');await checkPopup('6v6 player species','#planOwn .td66-pokemon-options');
  await page.locator('#planOwn [data-td66-pokemon="pignite"]').click();
  await typedPopup('6v6 player held item','#planOwn input[data-field=item]','#planOwn .td74-item-options','Choice');
  const move=$('#planOwn input[data-field=move]');
  await move.fill('flame');
  await checkPopup('6v6 player move','#planOwn .td65-move-options');
  await page.evaluate(()=>document.querySelector('#planAnalyze').click());
  if(stage==='after')assert.equal(await $('#planOwn .td65-move-options').isVisible(),true);
  await move.press('Escape');
 },
 headers:async()=>{
  await click('#teamsTab');
  if(!await $('[data-td74-builder-slot="0"]').isVisible())await click('[data-td71-toggle="'+id+'"]');
  await shot('header-team','#teamsPage > .bar');await shot('peer-team-actions','#teams .td72-team-actions');
  await click('[data-td74-builder-slot="0"]');
  await shot('header-builder','.td74-builder-heading-actions');
  await click('#dexTab');
  await shot('header-dex','#openTypeExplorer');
  await click('#openTypeExplorer');await shot('header-dex-type','#typeExplorerPage > .bar');
  await more('#openTypeChecker');await shot('header-type-checker','#typeCheckerPage > .bar');
  await more('#openPlanner');await shot('header-6v6','#plannerPage > .bar');
  await more('#openMaps');await shot('header-maps','#mapsPage > .bar');
  await more('#td70OpenAbout');
  const shape=el=>{const c=getComputedStyle(el);return [el.offsetHeight,c.padding,c.borderRadius,c.font];};
  const coverage=await $('#td68OpenCoverage').evaluate(shape);
  await click('#moreTab');
  const peer=await $('#td68OpenMove').evaluate(shape);
  pass(()=>assert.deepEqual(coverage,peer));
  await click('#td70OpenAbout');await click('#td68OpenCoverage');await shot('header-coverage','#td68CoveragePage > .bar');
 },
 about:async()=>{await more('#td70OpenAbout');await shot('194209','#td70AboutPage');await more('#td59OpenOffline');await shot('offline-header','#td59OfflinePage .bar');}
};
let failures=0;
for(const [name,run] of Object.entries(cases))if(!process.env.CASES||process.env.CASES.split(',').includes(name)){try{await page.goto(origin);await run()}catch(e){failures++;console.log('BLOCKED',name,String(e).slice(0,650));}}
await browser.close();
process.exitCode=failures?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
