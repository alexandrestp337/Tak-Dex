const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const baseline=process.argv.includes('--baseline');
const id='lifecycle-rc5',store='takdex-v78-state-v1',key='Black 2:'+id;
const move=(name='')=>({move:name,purpose:'keep'});
const wild='58|walk|Virbank Complex · Inner|11|13',trade='59|link trade||0|0';
const mon=(id,name,types,level,pid,moves)=>({id,name,types,level,saveStats:{pid},moves:moves.map(name=>({name}))});
const team={id,name:'Representative RC4 planner',game:'Black 2',pokemon:[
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
const action=(page,name)=>page.getByRole('button',{name,exact:true});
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
async function geometry(page,name){
 const shortcut=action(page,name),owned=page.locator('[data-td78-add-owned="2"]');
 await shortcut.waitFor();await owned.waitFor();
 const data=await page.evaluate(name=>{
  const button=[...document.querySelectorAll('#td4Edit button')].find(b=>b.textContent.trim()===name);
  const owned=document.querySelector('[data-td78-add-owned="2"]');
  const a=button.getBoundingClientRect(),b=owned.getBoundingClientRect();
  return {stack:button.parentNode===owned.parentNode&&button.nextElementSibling===owned,
   afterFilters:button.closest('.td77-candidate-search')?.contains(owned)&&
    Boolean(document.querySelector('#td77TypeOptions').compareDocumentPosition(button)&Node.DOCUMENT_POSITION_FOLLOWING),
   cardWidth:button.parentElement.getBoundingClientRect().width,a:[a.x,a.y,a.width,a.height],b:[b.x,b.y,b.width,b.height],
   style:[button,owned].map(x=>[getComputedStyle(x).backgroundColor,getComputedStyle(x).color,getComputedStyle(x).borderColor])};
 },name);
 if(baseline){assert.equal(data.stack,false);console.log('Baseline shortcut',name,data);return;}
 assert.equal(data.stack,true);assert.equal(data.afterFilters,true);
 assert.equal(data.a[0],data.b[0]);assert.equal(data.a[2],data.b[2]);assert.equal(data.a[2],data.cardWidth);
 assert.equal(data.a[3],data.b[3]);assert.ok(data.a[1]+data.a[3]<data.b[1]);
 assert.deepEqual(data.style[0],data.style[1]);
}
async function check(page,mode,expected,images,method=''){
 await view(page,mode);await edit(page,at);
 for(let attempt=0;attempt<2;attempt++){
  if(method)await activeRoute(page,method);
  const state=await read(page), ui=await snapshot(page);
  assert.deepEqual(stages(state),expected);
  assert.deepEqual(ui.art,images);
  if(!expected[mode==='during'?0:1]){
   assert.equal(ui.heading,'');assert.equal(ui.method,'');
   assert.equal(await page.locator('#td41MoveSlots .td41-move-row').count(),0);
  }
  if(!attempt)await reopen(page);
 }
}
async function verifyFinalOnly(page){
 const ui=await activeRoute(page,'Obtain Growlithe');
 assert.match(ui.method,/Virbank Complex/);
 const details=page.locator('#td4Edit .td774-route-details').filter({visible:true}).first();
 if(!await details.evaluate(d=>d.open))await details.locator('summary').click();
 assert.match(await details.innerText(),/Fire Stone/);
 const saved=await read(page);
 assert.deepEqual(stages(saved),[null,59]);
 assert.equal(saved.slots[2].acquisitionRoute.id,wild);
 assert.equal(saved.slots[2].plannedMoves.filter(m=>m.move).length,4);
 if(baseline){
  assert.deepEqual(ui.art,['Growlithe','Arcanine']);
  assert.equal(ui.heading,'Growlithe → Arcanine · Moveset progression');
  console.log('Baseline Final-only state',JSON.stringify({stages:stages(saved),ui}));
 }else{
  assert.deepEqual(ui.art,['Arcanine']);assert.equal(ui.heading,'Arcanine · Moveset progression');
  assert.equal(await page.locator('#td77SlotRoute .td78-route-picker').isVisible(),true);
 }
 return saved;
}
async function run(page){
 await open(page);await edit(page,at);await activeRoute(page,'Trade Arcanine');
 const initial=await read(page);
 const actual=()=>page.evaluate(([store,id])=>JSON.parse(localStorage.getItem(store)).teams[id].value.pokemon,[store,id]);
 const party=await actual();
 await view(page,'during');await remove(page);await waitPlan(page,p=>p.independentSlots[2].during===null);
 await view(page,'final');await remove(page);await waitPlan(page,p=>p.slots[2]===null);
 await check(page,'final',[null,null],[]);await check(page,'during',[null,null],[]);
 assert.deepEqual(await actual(),party);
 await view(page,'final');await preview(page,'arcanine');
 await route(page,wild);
 await page.locator('[data-td63-manual-select]').click();
 await waitPlan(page,p=>p.slots[2]?.id===59&&p.slots[2].acquisitionRoute?.startId===58);
 await verifyFinalOnly(page);await reopen(page);await verifyFinalOnly(page);
 await check(page,'during',[null,59],['Arcanine']);
 await geometry(page,'Use Arcanine');
 if(baseline)return;
 await view(page,'final');
 await page.locator('#td77Lock').click();await waitPlan(page,p=>p.slots[2].locked);
 const final=await verifyFinalOnly(page);
 await view(page,'during');
 await action(page,'Use Arcanine').click();await waitPlan(page,p=>p.independentSlots[2].during?.id===59);
 await check(page,'during',[59,59],['Arcanine'],'Obtain Growlithe');
 assert.equal((await read(page)).independentSlots[2].during.locked,false);
 await select(page,'growlithe');await waitPlan(page,p=>p.independentSlots[2].during?.id===58);
 await check(page,'during',[58,59],['Growlithe','Arcanine'],'Obtain Growlithe');
 assert.deepEqual(choices((await read(page)).slots[2]),choices(final.slots[2]));
 await check(page,'final',[58,59],['Growlithe','Arcanine'],'Obtain Growlithe');
 await view(page,'during');await remove(page);await waitPlan(page,p=>p.independentSlots[2].during===null);
 await check(page,'final',[null,59],['Arcanine'],'Obtain Growlithe');
 await page.locator('#td77Lock').click();await waitPlan(page,p=>p.slots[2].locked===false);
 const settings=page.locator('#td4Edit > .td42-settings').first();
 if(!await settings.evaluate(e=>e.open))await settings.locator(':scope > summary').click();
 await page.locator('#td4Search').fill('arca',{timeout:25000});
 await page.locator('#td4Search').clear();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'td4Search');
 await verifyFinalOnly(page);
 await check(page,'during',[null,59],['Arcanine']);
 await select(page,'growlithe');await waitPlan(page,p=>p.independentSlots[2].during?.id===58);
 await view(page,'final');await remove(page);await waitPlan(page,p=>p.slots[2]===null);
 await check(page,'during',[58,null],['Growlithe'],'Obtain Growlithe');
 await check(page,'final',[58,null],['Growlithe']);
 await geometry(page,'Keep Growlithe');
 await action(page,'Keep Growlithe').click();await waitPlan(page,p=>p.slots[2]?.id===58);
 await check(page,'final',[58,58],['Growlithe'],'Obtain Growlithe');
 await evolve(page,59);await waitPlan(page,p=>p.slots[2]?.id===59);
 await check(page,'final',[58,59],['Growlithe','Arcanine'],'Obtain Growlithe');
 assert.deepEqual(choices((await read(page)).slots[0]),choices(initial.slots[0]));
 assert.deepEqual(await actual(),party);
 assert.deepEqual(await art(page,0),['Pignite','Emboar']);
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,theme] of baseline?[[412,'dark']]:[[412,'dark'],[360,'light'],[412,'light'],[360,'dark']]){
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
    await run(page);
    console.log('Lifecycle sequence passed',width,theme);
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
