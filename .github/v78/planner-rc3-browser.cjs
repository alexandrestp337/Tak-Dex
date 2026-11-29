const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const baseline=process.argv.includes('--baseline');
const id='lifecycle-rc3',store='takdex-v78-state-v1',key='Black 2:'+id;
const move=(name='')=>({move:name,purpose:'keep'});
const plan={game:'Black 2',deadline:'badge-4',mode:'final',slots:[
 {id:59,name:'arcanine',types:['fire'],confirmedCandidate:true,duringTargetId:58,duringSpecies:'growlithe',
  acquisitionRoute:{id:'58|walk|Virbank Complex · Inner|11|13',startId:58},
  duringMoves:[move('flame-wheel'),move('ember'),move('bite'),move()],duringManualSlots:[true,true,true,true],
  plannedMoves:[move(),move('flamethrower'),move(),move()],finalManualSlots:[false,true,false,true]},
 {id:54,name:'psyduck',types:['water'],locked:true,plannedMoves:[move('water-gun')]}
]};
plan.slots[5]={...plan.slots[0]};
plan.independentSlots={5:{during:{...plan.slots[0]}}};
const tile=(page,i)=>page.locator('#td4Slots [data-td4-slot="'+i+'"]');
const art=(page,i)=>tile(page,i).locator('.td772-stage strong').allTextContents();
const view=async(page,name)=>{const tab=page.locator('#td77MoveViews [data-view="'+name+'"]');if(await tab.getAttribute('aria-selected')!=='true')await tab.click();};
const read=page=>page.evaluate(([store,key])=>JSON.parse(localStorage.getItem(store)).plans[key].value,[store,key]);
const waitPlan=(page,fn)=>page.waitForFunction(({store,key,fn})=>Function('p','return ('+fn+')(p)')(JSON.parse(localStorage.getItem(store)).plans[key].value),{store,key,fn:fn.toString()});
async function open(page){
 const button=page.locator('[data-td41-team-plan="'+id+'"]');
 if(!await button.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
 await button.click();
 await page.waitForFunction(()=>document.querySelector('#td4Status')?.textContent==='');
}
async function edit(page,i){
 if(await tile(page,i).getAttribute('aria-expanded')!=='true')await tile(page,i).click();
}
async function confirm(page,action){
 await page.locator('#td78Confirmation').getByRole('button',{name:action,exact:true}).click();
}
async function remove(page){await page.locator('#td78RemovePlan').click();await confirm(page,'Remove');}
async function preview(page,name){
 const settings=page.locator('#td4Edit > .td42-settings').first();
 if(!await settings.evaluate(e=>e.open))await settings.locator(':scope > summary').click();
 await page.locator('#td4Search').fill(name,{timeout:25000});
 await page.locator('#td4SearchResults [data-value="'+name+'"]').click();
}
async function select(page,name){
 await preview(page,name);
 await page.locator('[data-td63-manual-select]').click();
}
async function reproduce(page){
 await view(page,'during');await edit(page,0);
 const before=await read(page);
 await remove(page);
 await waitPlan(page,p=>p.independentSlots?.[0]?.during===null);
 await page.reload();await open(page);
 const emptyArt=await art(page,0);
 await view(page,'final');await edit(page,0);
 const route=await page.locator('#td77SlotRoute').innerText();
 assert.deepEqual(emptyArt,['Growlithe','Arcanine']);
 assert.doesNotMatch(route,/Trade Arcanine/);
 await view(page,'during');await edit(page,0);
 await select(page,'arcanine');
 await waitPlan(page,p=>p.independentSlots?.[0]?.during?.duringTargetId===59);
 const after=await read(page);
 console.log(JSON.stringify({emptyArt,finalRoute:before.slots[0].acquisitionRoute.id,directArcanineOffered:route.includes('Trade Arcanine'),
  finalDuringTarget:after.slots[0].duringTargetId,earlierStage:after.independentSlots[0].during.id,
  earlierMoves:after.independentSlots[0].during.duringMoves.map(m=>m.move)}));
}
const named=(stage,key)=>stage[key].map(m=>m.move);
function four(stage,field){
 const moves=named(stage,field);
 assert.equal(moves.filter(Boolean).length,4,JSON.stringify(moves));
 assert.equal(new Set(moves).size,4);
 const legal=field==='plannedMoves'?stage.finalLearnset?.legalMoves||stage.legalMoves:stage.legalMoves;
 for(const name of moves)assert.ok(legal.includes(name),name+' must be in the edition learnset');
}
async function route(page,id){
 const picker=page.locator('#td4Edit .td78-route-picker').filter({visible:true}).first();
 if(!await picker.evaluate(e=>e.open))await picker.locator('summary').click();
 await picker.locator('[data-route-id="'+id+'"]').click();
}
async function matrix(page){
 await view(page,'during');await edit(page,5);
 await page.locator('#td41MoveSlots [data-td77-planned-move="flame-wheel"]').waitFor();
 assert.equal(await page.locator('#td72MoveTitle').textContent(),'Growlithe → Arcanine · Moveset progression');
 await page.locator('#td77Lock').click();
 await waitPlan(page,p=>p.independentSlots[5].during.id===58&&p.independentSlots[5].during.locked);
 assert.deepEqual(named((await read(page)).slots[5],'plannedMoves'),named(plan.slots[5],'plannedMoves'));
 await view(page,'during');await edit(page,0);
 const initial=await read(page);
 assert.equal(initial.slots[0].duringManualSlots[3],true);
 assert.equal(await page.locator('#td41MoveSlots [data-td77-planned-move=""]').count(),1);
 await page.locator('#td78RemovePlan').click();await confirm(page,'Cancel');
 assert.equal((await read(page)).slots[0].duringTargetId,58);
 await remove(page);
 await waitPlan(page,p=>p.independentSlots?.[0]?.during===null);
 await page.reload();await open(page);await edit(page,0);
 assert.deepEqual(await art(page,0),['Arcanine']);
 let state=await read(page);
 assert.equal(state.slots[0].acquisitionRoute.id,initial.slots[0].acquisitionRoute.id);
 assert.equal(state.slots[0].duringTargetId,undefined);
 assert.equal(state.slots[0].duringMoves,undefined);
 await view(page,'final');
 await route(page,'59|link trade||0|0');
 await waitPlan(page,p=>p.slots[0].acquisitionRoute.id==='59|link trade||0|0');
 assert.equal((await read(page)).slots[0].plannedMoves[1].move,'flamethrower');
 assert.equal((await read(page)).slots[0].plannedMoves[3].move,'');
 await view(page,'during');await edit(page,0);await select(page,'growlithe');
 await waitPlan(page,p=>p.independentSlots?.[0]?.during?.id===58);
 state=await read(page);
 four(state.independentSlots[0].during,'duringMoves');
 assert.equal(state.slots[0].acquisitionRoute.id,'59|link trade||0|0');
 await view(page,'final');
 await route(page,'58|walk|Virbank Complex · Inner|11|13');
 await waitPlan(page,p=>p.slots[0].acquisitionRoute.startId===58);
 assert.deepEqual(await art(page,0),['Growlithe','Arcanine']);
 await view(page,'during');
 await page.locator('#td77FinalForm [data-td78-evolution]').click();
 await page.locator('dialog[open] [data-td78-form="59"]').click();
 await waitPlan(page,p=>p.independentSlots?.[0]?.during?.id===59);
 assert.deepEqual(await art(page,0),['Arcanine']);
 const beforeReset=await read(page);
 four(beforeReset.independentSlots[0].during,'duringMoves');
 await page.locator('#td77Lock').click();
 await waitPlan(page,p=>p.independentSlots[0].during.locked);
 assert.equal(await page.locator('#td78RemovePlan').isDisabled(),true);
 await view(page,'final');assert.equal(await page.locator('#td77Lock').getAttribute('aria-pressed'),'false');
 await view(page,'during');await page.locator('#td77Lock').click();
 await page.locator('#td4Clear').click();await confirm(page,'Reset');
 await waitPlan(page,p=>p.independentSlots[0].during.duringManualSlots?.every(Boolean));
 state=await read(page);
 assert.deepEqual(named(state.independentSlots[0].during,'duringMoves'),['','','','']);
 assert.deepEqual(state.slots[0].plannedMoves,beforeReset.slots[0].plannedMoves);
 // Final-first leaves During empty. Choosing the same species in During is a separate operation.
 await view(page,'final');await edit(page,2);await select(page,'arcanine');
 await waitPlan(page,p=>p.slots[2]?.id===59&&p.independentSlots?.[2]?.during===null);
 const finalFirst=(await read(page)).slots[2];
 four(finalFirst,'plannedMoves');
 await page.evaluate(()=>{
  const editor=document.querySelector('#td4Edit');
  window.detachedPlannerEditor=false;
  new MutationObserver(records=>{
   if(records.some(record=>Array.from(record.removedNodes).includes(editor)))window.detachedPlannerEditor=true;
  }).observe(editor.parentNode,{childList:true});
 });
 await view(page,'during');await select(page,'arcanine');
 await waitPlan(page,p=>p.independentSlots?.[2]?.during?.id===59);
 assert.equal(await page.evaluate(()=>window.detachedPlannerEditor),false);
 assert.deepEqual((await read(page)).slots[2],finalFirst);
 // During-first keeps Final empty until using the existing Keep action.
 await edit(page,3);await select(page,'growlithe');
 await waitPlan(page,p=>p.slots[3]===null&&p.independentSlots?.[3]?.during?.id===58);
 const duringFirst=(await read(page)).independentSlots[3].during;
 four(duringFirst,'duringMoves');
 await view(page,'final');await page.locator('[data-td79-keep-during]').click();
 await waitPlan(page,p=>p.slots[3]?.id===58);
 assert.deepEqual((await read(page)).independentSlots[3].during.duringMoves,duringFirst.duringMoves);
 await remove(page);await waitPlan(page,p=>p.slots[3]===null&&p.independentSlots[3].during?.id===58);
 await page.reload();await open(page);await edit(page,3);
 await page.locator('[data-td79-keep-during]').waitFor();
 const persisted=await read(page);
 assert.deepEqual(persisted.independentSlots[3].during.duringMoves,duringFirst.duringMoves);
 assert.equal(persisted.slots[1].locked,true);
 assert.equal(persisted.slots[1].plannedMoves[0].move,'water-gun');
 assert.equal(await page.locator('#td78Build').isVisible(),false);
 await view(page,'during');await edit(page,4);await preview(page,'growlithe');
 await page.locator('[data-td77-plan-endpoint="arcanine"]').click();
 await waitPlan(page,p=>p.slots[4]?.id===59&&p.independentSlots?.[4]?.during?.id===58);
 const endpoint=await read(page);
 four(endpoint.independentSlots[4].during,'duringMoves');
 assert.equal(named(endpoint.slots[4],'plannedMoves').filter(Boolean).length,4);
 assert.equal(endpoint.slots[4].acquisitionRoute.startId,58);
 await page.locator('#td4Back').click();
 if(!await page.locator('[data-export-card="'+id+'"]').isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
 const download=page.waitForEvent('download');
 await page.locator('[data-export-card="'+id+'"]').click();
 const buffer=await readFile(await (await download).path());
 assert.deepEqual(JSON.parse(buffer).plan,endpoint);
 await page.locator('#addTeam').click();
 await page.locator('#importTeamFile').setInputFiles({name:'rc3-roundtrip.json',mimeType:'application/json',buffer});
 await page.locator('#newDialog').waitFor({state:'hidden'});
 const envelope=await page.evaluate(store=>JSON.parse(localStorage.getItem(store)),store);
 const imported=Object.keys(envelope.teams).find(teamId=>teamId!==id);
 assert.ok(imported);
 assert.deepEqual(envelope.plans['Black 2:'+imported].value,endpoint);
 assert.deepEqual(envelope.plans[key].value,endpoint);
 console.log('Lifecycle matrix passed removal, route changes, re-add, same species, independent reset and lock, both first-stage orders, evolution endpoint, reload and portable round-trip.');
}
async function crossTab(page){
 await open(page);await view(page,'during');await edit(page,4);
 const stale=await page.context().newPage();stale.setDefaultTimeout(12000);
 await stale.goto(origin);await open(stale);await edit(stale,4);
 await stale.locator('#td78RemovePlan').click();
 const surviving=(await read(page)).slots[4];
 await page.locator('#td77Lock').click();
 await waitPlan(page,p=>p.independentSlots[4].during.locked);
 await confirm(stale,'Remove');
 const warning=stale.locator('#td78WriteWarning');
 await warning.getByText('Download unsaved changes',{exact:true}).waitFor();
 assert.equal((await read(page)).independentSlots[4].during.locked,true);
 assert.deepEqual((await read(page)).slots[4],surviving);
 await stale.close();
 console.log('Cross-tab stale removal produced a recovery action and preserved the compatible Final and newly locked During plans.');
}
async function run(browser,width,theme){
 const context=await browser.newContext({viewport:{width,height:900},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
 try{
  await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await context.addInitScript(({id,plan,store,key,theme})=>{
   if(localStorage.getItem(store))return;
   const row=value=>({revision:1,value});
   localStorage.setItem(store,JSON.stringify({schema:1,revision:1,teams:{[id]:row({id,name:'RC3 lifecycle',game:'Black 2',pokemon:[]})},plans:{[key]:row(plan)},links:{}}));
   localStorage.setItem('poketact-light',String(theme==='light'));
  },{id,plan,store,key,theme});
  const page=await context.newPage();page.setDefaultTimeout(11000);
  await page.goto(origin);await open(page);
  if(baseline)await reproduce(page);else await matrix(page);
  if(!baseline&&width===412)await crossTab(page);
 }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{for(const [width,theme] of baseline?[[412,'dark']]:[[412,'dark'],[360,'light'],[1280,'dark']])await run(browser,width,theme);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
