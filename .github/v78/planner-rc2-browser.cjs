const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const baseline=process.argv.includes('--baseline');
const id='planner-rc2';
const key='Black 2:'+id;
const move=(name='')=>({move:name,purpose:'keep'});
const plan={game:'Black 2',deadline:'badge-4',mode:'final',slots:[
 {id:59,name:'arcanine',types:['fire'],confirmedCandidate:true,duringSpecies:'growlithe',
  acquisitionRoute:{id:'58|walk|Virbank Complex · Inner|11|13',startId:58},
  duringMoves:[move('flame-wheel'),move('ember'),move(),move('take-down')],
  plannedMoves:[move(),move('flamethrower'),move(),move()],finalManualSlots:[false,true,false,true]},
 {id:500,name:'emboar',types:['fire','fighting'],confirmedCandidate:true,originPid:117,
  fulfilledPid:117,fulfilledStage:499,duringTargetId:499,duringSpecies:'pignite',
  acquisitionRoute:{id:'499|owned|117',startId:499,startLevel:18},locked:true},
 {id:55,name:'golduck',types:['water'],confirmedCandidate:true,originPid:129,duringTargetId:54,duringSpecies:'psyduck',
  acquisitionRoute:{id:'54|owned|129',startId:54,startLevel:13}}
]};
const pokemon=(id,name,pid,level,types)=>({id,name,level,types,moves:[],saveStats:{pid}});
const team={id,game:'Black 2',name:'Planner RC2',pokemon:[pokemon(499,'pignite',117,18,['fire','fighting']),pokemon(54,'psyduck',129,13,['water'])]};
const store='takdex-v78-state-v1';
const tile=(page,slot)=>page.locator('#td4Slots [data-td4-slot="'+slot+'"]');
const art=(page,slot)=>tile(page,slot).locator('.td772-stage strong').allTextContents();
const title=page=>page.locator('#td72MoveTitle').textContent();
const view=(page,name)=>page.locator('#td77MoveViews [data-view="'+name+'"]').tap();
const stored=page=>page.evaluate(([store,key])=>JSON.parse(localStorage.getItem(store)).plans[key].value,[store,key]);
async function open(page){
 const button=page.locator('[data-td41-team-plan="'+id+'"]');
 if(!await button.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').tap();
 await button.tap();
 await page.waitForFunction(()=>document.querySelector('#td4Status')?.textContent==='');
}
async function edit(page,slot){
 if(await tile(page,slot).getAttribute('aria-expanded')!=='true')await tile(page,slot).tap();
}
const rows=page=>page.locator('#td41MoveSlots .td41-move-row').evaluateAll(els=>els.map(el=>[
 el.dataset.td78DuringMove??el.dataset.td77ActualMove,el.dataset.td77PlannedMove,el.dataset.td78Continued||''
]));
async function candidate(page,{final,during,before}){
 const path=['Growlithe','Arcanine'];
 assert.deepEqual(final,path);assert.deepEqual(during,path);
 assert.equal(await title(page),'Pignite → Emboar · Moveset progression');
 assert.match(await tile(page,1).locator('.td774-evolution-arrow').innerText(),/Lv\. 36/);
 await edit(page,2);
 assert.equal(await title(page),'Psyduck → Golduck · Moveset progression');
 await edit(page,0);
 assert.equal(await title(page),'Growlithe → Arcanine · Moveset progression');
 assert.match(await tile(page,0).locator('.td774-evolution-arrow').innerText(),/Fire Stone/);
 assert.doesNotMatch(await tile(page,0).innerText(),/On team/);
 for(const [index,name] of path.entries()){
  await tile(page,0).press('Shift+Enter');
  const buttons=page.locator('dialog[open] [data-td77-action-dex]');
  assert.deepEqual(await buttons.allTextContents(),path.map(name=>'Pokédex · '+name));
  await buttons.nth(index).tap();
  await page.locator('#dexResult .td75-dex-back-row').getByText(name,{exact:true}).waitFor();
  await page.locator('#td73DexReturn').tap();
  assert.equal(await title(page),'Growlithe → Arcanine · Moveset progression');
 }
 await view(page,'final');
 assert.deepEqual(before,[['flame-wheel','flame-wheel','true'],['ember','flamethrower',''],
  ['','',''],['take-down','','']]);
 assert.deepEqual(await rows(page),before);
 const flame=page.locator('#td41MoveSlots [data-td78-continued]');
 assert.equal((await flame.innerText()).match(/Flame Wheel/g)?.length,1);
 assert.equal(await page.locator('#td41MoveSlots [data-td77-retained="true"]').count(),0);
 const initial=await stored(page);
 assert.equal(initial.slots[0].plannedMoves[0].move,'');
 assert.equal(initial.slots[0].plannedMoves[1].move,'flamethrower');
 assert.equal(initial.slots[0].acquisitionRoute.id,plan.slots[0].acquisitionRoute.id);
 await page.locator('#td77Lock').tap();
 assert.equal((await stored(page)).slots[0].locked,true);
 await view(page,'during');
 const change=page.locator('#td41MoveSlots [data-td77-planned-move="flame-wheel"]');
 await change.locator('[data-td78-open-move]').tap();
 await change.locator('input').fill('fire fang');
 await change.locator('[data-td45-pick="fire-fang"]').tap();
 const confirmation=page.locator('#td78Confirmation [value="accept"]');
 if(await confirmation.isVisible())await confirmation.tap();
 await page.waitForFunction(([store,key])=>(JSON.parse(localStorage.getItem(store)).plans[key].value.independentSlots?.[0]?.during?.duringMoves||[])[0]?.move==='fire-fang',[store,key]);
 await view(page,'final');
 assert.deepEqual((await rows(page))[0],['fire-fang','fire-fang','true']);
 async function deadline(value){
  await page.locator('#td72Deadline').tap();
  await page.locator('#td72DeadlineDialog [data-value="'+value+'"]').tap();
 }
 await deadline('start');
 assert.deepEqual((await rows(page))[0],['fire-fang','','']);
 assert.equal((await rows(page))[1][1],'flamethrower');
 await deadline('badge-4');
 assert.deepEqual((await rows(page))[0],['fire-fang','fire-fang','true']);
 await page.reload();await open(page);await edit(page,0);
 await page.locator('#td41MoveSlots [data-td78-continued="true"]').first().waitFor();
 assert.deepEqual((await rows(page))[0],['fire-fang','fire-fang','true']);
 assert.equal((await stored(page)).slots[0].locked,true);
 assert.equal(await page.locator('#td78Build').isVisible(),false);
 async function sync(seq,species,level){
  const data=makeSave(23,seq,level,{mask:15},[
   {species:499,pid:117,level:18,move:172,ability:66},
   {species:seq===46?55:54,pid:129,level:seq===46?33:13,move:55,ability:6},
   {species,pid:141,level,move:172,ability:22}
  ]);
  return page.evaluate(([teamId,data])=>takDexSaveSync.synchronize({teamId,bytes:new Uint8Array(data)}),[id,[...data]]);
 }
 assert.equal(await sync(45,58,23),'updated');
 assert.deepEqual(await art(page,0),path);
 assert.equal(await title(page),'Growlithe → Arcanine · Moveset progression');
 assert.equal(await page.locator('#td41MoveSlots [data-td78-during-move]').count(),0);
 const history=page.locator('#td77SlotRoute .td774-route-details');
 await history.locator(':scope > summary').tap();
 assert.equal(await history.locator('[data-td77-route]').count(),0);
 await history.locator('[data-td74-dex-map="Virbank Complex"]').tap();
 await page.locator('#mapsCanvas svg[data-map-game="Black 2"]').waitFor();
 await page.locator('#backMaps').tap();
 await page.locator('#td4TeamPlannerPage').waitFor();
 assert.equal(await title(page),'Growlithe → Arcanine · Moveset progression');
 assert.equal(await sync(46,59,31),'updated');
 for(const mode of ['during','final']){
  await view(page,mode);
  assert.deepEqual(await art(page,0),['Arcanine']);
  assert.equal(await title(page),'Arcanine · Moveset progression');
  assert.deepEqual(await art(page,2),['Golduck']);
 }
 assert.equal((await stored(page)).slots[0].acquisitionRoute.id,plan.slots[0].acquisitionRoute.id);
 console.log('Unowned progression, inherited and overridden moves, legacy storage, ownership, Pokédex navigation and release build visibility passed.');
}
async function run(browser,theme){
 const context=await browser.newContext({viewport:{width:412,height:880},isMobile:true,hasTouch:true,colorScheme:theme,serviceWorkers:'block'});
 try{
  await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await context.addInitScript(({team,plan,store,key,theme})=>{
   if(localStorage.getItem(store))return;
   const row=value=>({revision:1,value});
   localStorage.setItem(store,JSON.stringify({schema:1,revision:1,teams:{[team.id]:row(team)},plans:{[key]:row(plan)},links:{}}));
   localStorage.setItem('poketact-light',String(theme==='light'));
  },{team,plan,key,store,theme});
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(origin);await open(page);
  const final=await art(page,0);
  await edit(page,0);
  await page.waitForFunction(()=>document.querySelector('#td41MoveSlots [data-td45-move]:enabled'));
  const before=await rows(page);
  await view(page,'during');
  const during=await art(page,0);
  await edit(page,1);
  if(baseline){
   assert.deepEqual(final,['Arcanine']);assert.deepEqual(during,['Growlithe']);
   assert.equal(await title(page),'Pignite · Moveset progression');
   assert.ok(before.every(([from])=>!from));
   console.log(JSON.stringify({final,during,title:await title(page),rows:before}));
   return;
  }
  await candidate(page,{final,during,before});
 }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{for(const theme of baseline?['dark']:['dark','light'])await run(browser,theme);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
