const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const baseline=process.argv.includes('--baseline');
const noCandidateOnly=process.argv.includes('--no-candidate-only');
const id='lifecycle-rc4',store='takdex-v78-state-v1',key='Black 2:'+id;
const move=(name='')=>({move:name,purpose:'keep'});
const wild='58|walk|Virbank Complex · Inner|11|13',trade='59|link trade||0|0';
const mon=(id,name,types,level,pid,moves)=>({id,name,types,level,saveStats:{pid},moves:moves.map(name=>({name}))});
const team={id,name:'Representative RC3 planner',game:'Black 2',pokemon:[
 mon(499,'pignite',['fire','fighting'],28,193,['Flame Wheel']),null,
 mon(522,'blitzle',['electric'],19,201,['Spark'])]};
const plan={game:team.game,mode:'final',deadline:'badge-4',editorSlot:2,slots:[
 {id:500,name:'emboar',types:['fire','fighting'],originPid:193,locked:true,confirmedCandidate:true,
  acquisitionRoute:{id:'499|owned|193',startId:499,startLevel:28},duringTargetId:499,duringSpecies:'pignite',
  duringMoves:[move('flame-wheel')],plannedMoves:[move('heat-crash')]},
 null,{id:59,name:'arcanine',types:['fire'],acquisitionRoute:{id:trade,startId:59},confirmedCandidate:true,
  plannedMoves:[move('flamethrower'),move(),move(),move()],finalManualSlots:[true,false,false,true]},
 null,null,null],independentSlots:{2:{during:{id:58,name:'growlithe',types:['fire'],confirmedCandidate:true,
  acquisitionRoute:{id:wild,startId:58},duringMoves:[move('flame-wheel'),move('bite'),move(),move()],
  duringManualSlots:[true,true,false,true]}}}};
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
async function route(page,id){
 const picker=page.locator('#td4Edit .td78-route-picker').filter({visible:true}).first();
 if(!await picker.evaluate(e=>e.open))await picker.locator('summary').click();
 await picker.locator('[data-route-id="'+id+'"]').click();
}

const at=2;
const stages=p=>[p.independentSlots?.[at]?.during?.id||null,p.slots[at]?.id||null];
const choices=p=>({id:p.id,locked:p.locked,originPid:p.originPid,fulfilledPid:p.fulfilledPid,route:p.acquisitionRoute,
 final:p.plannedMoves.map(m=>m.move),during:p.duringMoves.map(m=>m.move)});
const action=(page,name)=>page.locator('#td41MoveSlots').getByRole('button',{name,exact:true});
async function stable(page){
 await page.waitForFunction(()=>document.querySelector('#td4Status')?.textContent===''&&document.querySelector('#td4Edit').hidden===false);
}
async function reopen(page){await page.reload();await open(page);await edit(page,at);await stable(page);}
async function snapshot(page){
 return page.evaluate(()=>{
  const editor=document.querySelector('#td4Edit'), heading=document.querySelector('#td72MoveHeading');
  const visible=n=>n.getClientRects().length>0;
  const routes=[...editor.querySelectorAll('.td78-route-picker')].filter(visible);
  return {heading:!heading.hidden?document.querySelector('#td72MoveTitle').textContent:'',
   method:routes[0]?.querySelector('summary').textContent.trim().replace(/\s+/g,' ')||'',
   routeCount:routes.length,details:[...editor.querySelectorAll('.td774-route-details')].filter(visible).length,
   evolution:visible(document.querySelector('#td77FinalForm')),art:[...document.querySelectorAll('#td4Slots [data-td4-slot="2"] .td772-stage strong')].map(x=>x.textContent)};
 });
}
async function activeRoute(page,method){
 await page.waitForFunction(method=>[...document.querySelectorAll('#td4Edit .td78-route-picker > summary')].some(n=>n.getClientRects().length&&n.textContent.includes(method)),method);
 const result=await snapshot(page);
 assert.equal(result.details,1);assert.equal(result.routeCount,1);
 assert.ok(result.method.includes(method),JSON.stringify(result));
 return result;
}
async function verifyReload(page,method){
 const before=await activeRoute(page,method), rows=stages(await read(page));
 await reopen(page);
 assert.deepEqual(await activeRoute(page,method),before);
 assert.deepEqual(stages(await read(page)),rows);
}
async function evolve(page,id){
 await page.locator('#td77FinalForm [data-td78-evolution]').click();
 await page.locator('dialog[open] [data-td78-form="'+id+'"]').click();
}
async function noCandidateReuse(page){
 // Both actual individuals are explicitly assigned to other logical slots.
 await view(page,'during');await edit(page,3);
 await page.locator('[data-td78-add-owned="2"]').click();
 await waitPlan(page,p=>p.independentSlots[3].during?.originPid===201);
 await view(page,'final');await edit(page,4);await select(page,'arcanine');
 await waitPlan(page,p=>p.slots[4]?.id===59);
 await view(page,'during');
 assert.equal(await page.locator('[data-td78-add-owned]').count(),0);
 await action(page,'Use Arcanine').click();await waitPlan(page,p=>p.independentSlots[4].during?.id===59);
 await page.reload();await open(page);await edit(page,4);
 assert.deepEqual(await art(page,4),['Arcanine']);
 assert.equal((await read(page)).independentSlots[3].during.originPid,201);
}
async function run(page){
 await open(page);await edit(page,at);
 await activeRoute(page,'Trade Arcanine');
 const initial=await read(page);
 assert.deepEqual(stages(initial),[58,59]);
 await route(page,wild);
 await waitPlan(page,p=>p.slots[2].acquisitionRoute.startId===58);
 const changed=await read(page);
 assert.deepEqual(changed.independentSlots[2].during,initial.independentSlots[2].during);
 assert.equal(changed.slots[2].plannedMoves[0].move,'flamethrower');
 assert.equal(changed.slots[2].plannedMoves[3].move,'');
 assert.equal(changed.slots[2].finalManualSlots[3],true);
 await view(page,'during');await verifyReload(page,'Obtain Growlithe');
 await view(page,'final');await verifyReload(page,'Obtain Growlithe');
 await view(page,'during');await remove(page);
 await waitPlan(page,p=>p.independentSlots?.[2]?.during===null);
 assert.equal((await read(page)).slots[2].acquisitionRoute.id,wild);
 await view(page,'final');await remove(page);
 await waitPlan(page,p=>p.slots[2]===null);
 for(const stage of ['final','during']){
  await view(page,stage);
  const immediately=await snapshot(page);
  await reopen(page);
  const later=await snapshot(page);
  assert.deepEqual(stages(await read(page)),[null,null]);
  assert.ok(await page.locator('[data-td78-add-owned="2"]').isVisible());
  if(baseline){assert.deepEqual(later.art,['Blitzle']);console.log(stage,JSON.stringify({immediately,later,stored:stages(await read(page))}));}
  else{assert.deepEqual(immediately.art,[]);assert.deepEqual(later.art,[]);assert.equal(later.heading,'');}
 }
 await select(page,'growlithe');
 await waitPlan(page,p=>p.independentSlots[2].during.id===58&&p.slots[2]===null);
 const added=(await read(page)).independentSlots[2].during;
 const moves=added.duringMoves.map(m=>m.move).filter(Boolean);
 assert.equal(new Set(moves).size,4);
 assert.ok(moves.every(m=>added.legalMoves.includes(m)));
 await verifyReload(page,'Obtain Growlithe');
 await view(page,'final');await action(page,'Keep Growlithe').click();
 await waitPlan(page,p=>p.slots[2]?.id===58);
 await evolve(page,59);
 await waitPlan(page,p=>p.slots[2]?.id===59);
 await verifyReload(page,'Obtain Growlithe');
 assert.deepEqual(await art(page,at),['Growlithe','Arcanine']);
 const settings=page.locator('#td4Edit > .td42-settings').first();
 if(!await settings.evaluate(e=>e.open))await settings.locator(':scope > summary').click();
 // The previous selected preview hides the primary controls until the search invalidates it.
 if(baseline)await page.locator('#td77SlotRoute').waitFor({state:'hidden'});
 await page.locator('#td4Search').fill('arca',{timeout:25000});
 if(baseline){
  const missing=await snapshot(page);
  assert.equal(missing.routeCount,0);assert.equal((await read(page)).slots[2].acquisitionRoute.id,wild);
  await reopen(page);
  console.log('Route missing on search invalidation, restored on reload',JSON.stringify({missing,loaded:await activeRoute(page,'Obtain Growlithe')}));
 }else{
  assert.equal(await page.evaluate(()=>document.activeElement.id),'td4Search');
  await verifyReload(page,'Obtain Growlithe');
 }
 if(!baseline){
  await page.locator('#td77Lock').click();
  await waitPlan(page,p=>p.slots[2].locked===true);
 }
 const final=(await read(page)).slots[2];
 await view(page,'during');await remove(page);await waitPlan(page,p=>p.independentSlots[2].during===null);
 await reopen(page);
 assert.deepEqual((await read(page)).slots[2],final);
 if(baseline){assert.equal(await action(page,'Use Arcanine').count(),0);console.log('RC3 lacks reciprocal action');await select(page,'arcanine');}
 else await action(page,'Use Arcanine').click();
 await waitPlan(page,p=>p.independentSlots[2].during?.id===59);
 assert.equal(Boolean((await read(page)).independentSlots[2].during.locked),false);
 await verifyReload(page,'Obtain Growlithe');
 assert.deepEqual((await read(page)).slots[2],final);
 await select(page,'growlithe');await waitPlan(page,p=>p.independentSlots[2].during?.id===58);
 await verifyReload(page,'Obtain Growlithe');
 assert.deepEqual((await read(page)).slots[2],final);
 await view(page,'final');
 if(!baseline){
  assert.equal(await page.locator('#td78RemovePlan').isDisabled(),true);
  await page.locator('#td77Lock').click();await waitPlan(page,p=>p.slots[2].locked===false);
 }
 await remove(page);await waitPlan(page,p=>p.slots[2]===null);await reopen(page);
 assert.deepEqual(stages(await read(page)),[58,null]);
 await action(page,'Keep Growlithe').click();await waitPlan(page,p=>p.slots[2]?.id===58);
 await evolve(page,59);await waitPlan(page,p=>p.slots[2]?.id===59);
 await verifyReload(page,'Obtain Growlithe');
 assert.deepEqual(choices((await read(page)).slots[0]),choices(initial.slots[0]));
 assert.equal(await page.evaluate(([store,id])=>JSON.parse(localStorage.getItem(store)).teams[id].value.pokemon[2].saveStats.pid,[store,id]),201);
 if(!baseline)await noCandidateReuse(page);
 console.log('Continuous persisted sequence passed',await page.evaluate(()=>innerWidth));
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,theme] of baseline||noCandidateOnly?[[412,'dark']]:[[412,'dark'],[360,'light']]){
   const context=await browser.newContext({viewport:{width,height:900},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   try{
    await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await context.addInitScript(({id,team,plan,store,key,theme})=>{
     if(localStorage.getItem(store))return;
     const row=value=>({revision:1,value});
     localStorage.setItem(store,JSON.stringify({schema:1,revision:1,teams:{[id]:row(team)},plans:{[key]:row(plan)},links:{}}));
     localStorage.setItem('poketact-light',String(theme==='light'));
    },{id,team,plan,store,key,theme});
    const page=await context.newPage();page.setDefaultTimeout(18000);await page.goto(origin);
    if(noCandidateOnly){await open(page);await noCandidateReuse(page);console.log('Explicit reuse with no eligible actual candidate passed.');}
    else await run(page);
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
