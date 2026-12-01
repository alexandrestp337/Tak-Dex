const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const id='lifecycle-rc6',store='takdex-v78-state-v1',key='Black 2:'+id;
const move=(name='')=>({move:name,purpose:'keep'});
const wild='58|walk|Virbank Complex · Inner|11|13',trade='59|link trade||0|0';
const mon=(id,name,types,level,pid,moves)=>({id,name,types,level,saveStats:{pid},moves:moves.map(name=>({name}))});
const team={id,name:'Representative RC5 planner',game:'Black 2',pokemon:[
 mon(499,'pignite',['fire','fighting'],28,193,['Flame Wheel']),null,
 mon(522,'blitzle',['electric'],19,201,['Spark'])]};
const plan={game:team.game,mode:'final',deadline:'badge-4',editorSlot:2,slots:[
 {id:500,name:'emboar',types:['fire','fighting'],originPid:193,locked:true,confirmedCandidate:true,
  acquisitionRoute:{id:'499|owned|193',startId:499,startLevel:28},duringTargetId:499,duringSpecies:'pignite',
  duringMoves:[move('flame-wheel')],plannedMoves:[move(process.env.TD_VISUAL_BATCH2?'superpower':'heat-crash')]},
 null,{id:59,name:'arcanine',types:['fire'],acquisitionRoute:{id:trade,startId:59},confirmedCandidate:true,
  plannedMoves:[move('flamethrower'),move(),move(),move()],finalManualSlots:[true,false,false,true]},
 null,null,null],independentSlots:{2:{during:{id:58,name:'growlithe',types:['fire'],confirmedCandidate:true,
  acquisitionRoute:{id:wild,startId:58},duringMoves:[move('flame-wheel'),move('bite'),move(),move()],
  duringManualSlots:[true,true,false,true]}}}};
if(process.env.TD_VISUAL_BATCH2){
 plan.slots[1]={id:9,name:'blastoise',types:['water'],confirmedCandidate:true,
  duringTargetId:8,duringSpecies:'wartortle',duringMoves:[move('water-gun')],
  plannedMoves:[move('hydro-pump')],acquisitionRoute:{id:'8|link trade||0|0',startId:8}};
}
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
 final:p.plannedMoves.map(m=>m.move),during:p.duringMoves?.map(m=>m.move)});
const action=(page,name)=>page.getByRole('button',{name,exact:true});
async function stable(page){
 await page.waitForFunction(()=>document.querySelector('#td4Status')?.textContent===''&&document.querySelector('#td4Edit').hidden===false);
}
async function reopen(page){await page.reload();await open(page);await edit(page,at);await stable(page);}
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
 assert.equal(data.stack,true);assert.equal(data.afterFilters,true);
 assert.equal(data.a[0],data.b[0]);assert.equal(data.a[2],data.b[2]);assert.equal(data.a[2],data.cardWidth);
 assert.equal(data.a[3],data.b[3]);assert.ok(data.a[1]+data.a[3]<data.b[1]);
 assert.deepEqual(data.style[0],data.style[1]);
}
async function run(page){
 const failures=[];
 const actual=()=>page.evaluate(([store,id])=>JSON.parse(localStorage.getItem(store)).teams[id].value.pokemon.map(mon=>
  mon&&{...mon,moves:mon.moves.map(move=>move.name)}),[store,id]);
 const settings=page.locator('#td4Edit > .td42-settings').first();
 async function check(step,mode,expected,artwork,method='Obtain Growlithe'){
  // Let the mounted editor finish its normal render without waiting for a route selector.
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  const saved=await read(page);
  assert.deepEqual(stages(saved),expected,step);
  assert.deepEqual(await art(page,at),artwork,step);
  const ui=await page.evaluate(()=>{
   const stage=document.querySelector('#td77SlotRoute');
   const visible=el=>el&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible';
   const picker=stage.querySelector('.td78-route-picker > summary');
   const details=stage.querySelector('.td774-route-details > summary');
   const other=document.querySelector('#td63ManualCandidate [data-td77-confirmed-route] .td78-route-picker > summary');
   return {active:document.querySelector('#td77MoveViews [aria-selected="true"]').dataset.view,
    title:document.querySelector('#td72MoveHeading').hidden?'':document.querySelector('#td72MoveTitle').textContent,
    method:visible(picker)?picker.textContent.replace(/\s+/g,' ').trim():'',
    details:visible(details)?details.textContent.trim():'',
    routeMoved:visible(other)?other.textContent.replace(/\s+/g,' ').trim():'',
    stageHidden:stage.hidden};
  });
  assert.equal(ui.active,mode,step);
  if(!expected[mode==='during'?0:1]){
   assert.equal(ui.title,'',step);
   assert.equal(ui.method,'',step);
   assert.equal(ui.details,'',step);
   return;
  }
  assert.equal(ui.title,artwork.join(' → ')+' · Moveset progression',step);
  if(!ui.method.includes(method)||(method==='Obtain Growlithe'&&!ui.method.includes('Virbank Complex'))||ui.details!=='Acquisition details'){
   failures.push({step,ui,route:(mode==='during'?saved.independentSlots[2].during:saved.slots[2]).acquisitionRoute?.id});
   return;
  }
  const picker=page.locator('#td77SlotRoute .td78-route-picker');
  if(!await picker.evaluate(e=>e.open))await picker.locator('summary').click();
  assert.ok(await picker.locator('[data-route-id]').first().isVisible(),step);
  await picker.locator('summary').click();
  const details=page.locator('#td77SlotRoute .td774-route-details');
  if(!await details.evaluate(e=>e.open))await details.locator('summary').click();
  if(method==='Obtain Growlithe'){
   assert.ok(await details.getByText(/Virbank Complex/).first().isVisible(),step);
   if(expected[mode==='during'?0:1]===59)assert.ok(await details.getByText(/Fire Stone/).first().isVisible(),step);
  }
  await details.locator('summary').click();
 }
 await open(page);await edit(page,at);
 const party=await actual(), neighbor=choices((await read(page)).slots[0]);
 await check('initial Final','final',[58,59],['Arcanine'],'Trade Arcanine');
 await view(page,'during');
 await remove(page);await waitPlan(page,p=>p.independentSlots[2].during===null);
 await check('remove During','during',[null,59],['Arcanine']);
 await view(page,'final');
 await remove(page);await waitPlan(page,p=>p.slots[2]===null);
 await check('clear both','final',[null,null],[]);
 await view(page,'during');await check('both empty During','during',[null,null],[]);
 await view(page,'final');await preview(page,'arcanine');await route(page,wild);
 await page.locator('[data-td63-manual-select]').click();
 await waitPlan(page,p=>p.slots[2]?.id===59&&p.slots[2].acquisitionRoute?.startId===58);
 await check('select Final-only Arcanine','final',[null,59],['Arcanine']);
 const final=choices((await read(page)).slots[2]);
 await view(page,'during');await check('During unassigned','during',[null,59],['Arcanine']);
 await geometry(page,'Use Arcanine');
 await action(page,'Use Arcanine').click();await waitPlan(page,p=>p.independentSlots[2].during?.id===59);
 await check('reuse Arcanine','during',[59,59],['Arcanine']);
 await select(page,'growlithe');await waitPlan(page,p=>p.independentSlots[2].during?.id===58);
 await check('choose During Growlithe','during',[58,59],['Growlithe','Arcanine']);
 await view(page,'final');
 await check('return to Final after During selection','final',[58,59],['Growlithe','Arcanine']);
 assert.deepEqual(choices((await read(page)).slots[2]),final);
 const search=page.locator('#td4Search');
 await search.fill('arca',{timeout:25000});await search.clear();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'td4Search');
 await check('clear candidate in mounted editor','final',[58,59],['Growlithe','Arcanine']);
 await reopen(page);await check('reload after Final-first sequence','final',[58,59],['Growlithe','Arcanine']);
 await remove(page);await waitPlan(page,p=>p.slots[2]===null);
 await check('remove Final','final',[58,null],['Growlithe']);
 await view(page,'during');await check('During-only Growlithe','during',[58,null],['Growlithe']);
 await view(page,'final');await check('Final unassigned','final',[58,null],['Growlithe']);
 await geometry(page,'Keep Growlithe');
 await action(page,'Keep Growlithe').click();await waitPlan(page,p=>p.slots[2]?.id===58);
 await check('keep Growlithe in Final','final',[58,58],['Growlithe']);
 await evolve(page,59);await waitPlan(page,p=>p.slots[2]?.id===59);
 await check('evolve Final Arcanine','final',[58,59],['Growlithe','Arcanine']);
 await view(page,'during');await check('return During after Final evolution','during',[58,59],['Growlithe','Arcanine']);
 await view(page,'final');await check('return Final after reverse sequence','final',[58,59],['Growlithe','Arcanine']);
 await reopen(page);await check('reload after During-first sequence','final',[58,59],['Growlithe','Arcanine']);
 assert.deepEqual(await actual(),party);
 assert.deepEqual(choices((await read(page)).slots[0]),neighbor);
 assert.deepEqual(await art(page,0),['Pignite','Emboar']);
 if(process.env.TD_VISUAL_BATCH1||process.env.TD_VISUAL_BATCH2){
  if(process.env.TD_VISUAL_BATCH2){
   const word=tile(page,0).getByText('Superpower',{exact:true});
   assert.ok(await word.evaluate(el=>{
    const range=document.createRange();range.selectNodeContents(el);
    const ink=range.getBoundingClientRect(),box=el.closest('.movechip').getBoundingClientRect();
    return range.getClientRects().length===1&&ink.left>=box.left-1&&ink.right<=box.right+1;
   }));
   await tile(page,at).click();
   assert.deepEqual(await art(page,1),['Wartortle','Blastoise']);
   const rows=await page.evaluate(()=>[0,1].map(i=>[...document.querySelectorAll('#td4Slots [data-td4-slot="'+i+'"] .td42-tile-moves>*')].map(e=>e.getBoundingClientRect().top)));
   assert.deepEqual(rows[0],rows[1]);
   await edit(page,at);
  }
  const pair=tile(page,0);
  await pair.scrollIntoViewIfNeeded();
  const box=await pair.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+20);
  await page.mouse.down();
  const dialog=page.getByRole('dialog').filter({hasText:'Open in Pokédex'});
  await dialog.waitFor();
  await page.mouse.up();
  const [a,b,c]=await Promise.all(['Pignite','Emboar','Cancel'].map(name=>
   dialog.getByRole('button',{name,exact:true}).boundingBox()));
  assert.ok(Math.abs(a.width-b.width)<1&&a.y===b.y);
  assert.ok(c.y>=a.y+a.height&&c.width>=a.width+b.width&&a.height<=42);
  await dialog.getByRole('button',{name:'Cancel'}).click();
  assert.equal(await dialog.count(),0);
  const layout=await page.locator('#td41MoveSlots .td77-move-comparison').evaluateAll(rows=>rows.map(row=>{
   const cards=[...row.querySelectorAll('.td77-planner-move-info')];
   return cards.map(card=>({height:card.offsetHeight,overflow:card.scrollWidth-card.clientWidth}));
  }));
  assert.ok(layout.length);
  for(const cards of layout.filter(cards=>cards.length===2)){
   assert.ok(Math.abs(cards[0].height-cards[1].height)<=1);
   assert.ok(cards.every(card=>card.overflow<=1));
  }
 }
 if(failures.length)console.log(JSON.stringify(failures,null,2));
 assert.equal(failures.length,0,'Acquisition controls must stay in the active editor above the moves');
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,theme] of (process.env.TD_VISUAL_BATCH2?[[360,'dark'],[360,'light'],[412,'dark'],[412,'light'],[1280,'dark'],[1280,'light']]:process.env.TD_VISUAL_BATCH1?[[360,'dark'],[360,'light'],[1280,'dark'],[1280,'light']]:[[412,'dark'],[360,'light'],[412,'light'],[360,'dark']]).filter(([w,t])=>!process.env.TD_RC6_CASE||process.env.TD_RC6_CASE===w+':'+t)){
   const context=await browser.newContext({viewport:{width,height:900},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
   try{
    await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await context.addInitScript(({id,team,plan,store,key,theme})=>{
     if(localStorage.getItem(store))return;
     const row=value=>({revision:1,value});
     localStorage.setItem(store,JSON.stringify({schema:1,revision:1,teams:{[id]:row(team)},plans:{[key]:row(plan)},links:{}}));
     localStorage.setItem('poketact-light',String(theme==='light'));
    },{id,team,plan,store,key,theme});
    const page=await context.newPage();page.setDefaultTimeout(18000);await page.goto(origin);
    if(process.env.TD_VISUAL_BATCH2){
     const teamAction=page.locator('[data-edit-card="'+id+'"]');
     const teamToggle=page.locator('[data-td71-toggle="'+id+'"]');
     await teamToggle.waitFor();
     if(!await teamAction.isVisible()&&await teamToggle.getAttribute('aria-expanded')!=='true')await teamToggle.click();
     await teamAction.waitFor();
     const actionHeight=await (await page.waitForFunction(id=>{
      const button=document.querySelector('[data-edit-card="'+id+'"]');
      return button?.getBoundingClientRect().height||false;
     },id)).jsonValue();
     await teamAction.click();
     const dialog=page.locator('#editTeamDialog');
     const top=await dialog.evaluate(d=>d.querySelector('h2,h3').getBoundingClientRect().top-d.getBoundingClientRect().top);
     assert.ok(top<=14);
     await page.locator('#cancelEditTeam').click();
     await page.locator('[data-td74-builder-team="'+id+'"][data-td74-builder-slot="0"]').click();
     const row=page.locator('#moveFields .moveRow').first();
     await row.locator('.td7-input-shell').waitFor();
     const [input,checker,clear]=await Promise.all(['input','.td74-builder-move-link','.td7-circle-clear'].map(sel=>row.locator(sel).boundingBox()));
     assert.equal(input.height,36);assert.equal(checker.height,36);assert.equal(checker.width,36);
     assert.ok(Math.abs(checker.y-input.y)<=1&&checker.x>=input.x+input.width);
     assert.equal(clear.width,26);assert.equal(clear.height,26);
     assert.ok(clear.x>=input.x&&clear.x+clear.width<=input.x+input.width);
     assert.equal((await page.locator('#savePoke').boundingBox()).height,actionHeight);
     await page.reload();
    }
    await run(page);
    console.log('Lifecycle sequence passed',width,theme);
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
