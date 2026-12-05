const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18825/';
const evidence=process.env.TD_R2_EVIDENCE;
const baseOrder=['team','battle','dex','map','move','type','planner','more'];
const pages={team:'teamsPage',battle:'battlePage',dex:'dexPage',map:'mapsPage',move:'td68MovePage',type:'typeCheckerPage',planner:'td4TeamPlannerPage',more:'morePage'};
async function setup(browser,width,light,order){
 const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block',reducedMotion:'reduce'});
 page.setDefaultTimeout(10000);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.addInitScript(({light,order})=>{
  if(localStorage.getItem('takdex-v78-state-v1'))return;
  const pokemon=[{id:330,name:'Flygon',level:55,types:['ground','dragon'],moves:[{name:'Earth Power'},{name:'Crunch'}]},{id:553,name:'Krookodile',level:60,types:['ground','dark'],moves:[]},null,null,null,null];
  const teams=Object.fromEntries(['main','other'].map(id=>[id,{revision:1,value:{id,name:id,game:'Black 2',pokemon}}]));
  localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams,plans:{},links:{}}));
  localStorage.setItem('takdex-v71-active-team','main');
  localStorage.setItem('takdex-navigation-shortcuts',JSON.stringify(order));
  localStorage.setItem('poketact-light',String(light));
 },{order,light});
 await page.goto(origin);
 return {page,errors};
}
async function browserControls(browser,width,light){
 const {page,errors}=await setup(browser,width,light,baseOrder);
 try{
  const tab=page.locator('#battleTab'),history=page.getByRole('button',{name:'Recent opponents'}),panel=page.locator('#tdUxOpponentHistory');
  await tab.click();
  await history.click();
  assert.match(await panel.innerText(),/No recent opponents/);
  assert.equal((await history.boundingBox()).height,(await page.locator('#foeInput').boundingBox()).height);
  assert.equal(await history.getAttribute('aria-expanded'),'true');
  await history.click();
  await page.locator('#foeInput').fill('uncommitted text');
  assert.equal(await page.evaluate(()=>localStorage.getItem('takdex-v74-recent-opponents')),null);
  assert.equal(await page.evaluate(async()=>{await td74OpenBattleOpponent('zebstrika','Black 2');return foe?.id;}),523);
  assert.equal(await page.evaluate(async()=>{await td74OpenBattleOpponent('flygon','Black 2');return foe?.id;}),330);
  await history.click();
  await panel.getByRole('button',{name:'Zebstrika · Black 2'}).click();
  await page.waitForFunction(()=>foe?.id===523);
  assert.equal(await page.locator('#foeInput').inputValue(),'Zebstrika');
  assert.equal(await panel.isVisible(),false);
  await history.click();
  if(evidence&&width===412)await page.locator('#battleOpponents').screenshot({path:evidence+'/history-'+(light?'light':'dark')+'.jpg',quality:74});
  await page.evaluate(async()=>td74OpenBattleOpponent('espeon','Black 2'));
  const neutral=await page.locator('.td76-defense-type.td74-effect-neutral').evaluateAll(rows=>rows.length>0&&rows.every(el=>getComputedStyle(el).borderInlineStartWidth==='1px'));
  assert.equal(neutral,true);
  const clearOpponent=async(id)=>{
   const field=page.locator('#'+id);
   await field.fill('Drapion');
   await page.locator('[data-clear-opponent="'+id+'"]').scrollIntoViewIfNeeded();
   const prior=await page.evaluate(()=>[foe?.id,foe2?.id,scrollY,document.querySelector('#matchups').innerHTML]);
   await page.locator('[data-clear-opponent="'+id+'"]').click();
   assert.equal(await field.inputValue(),'');
   assert.deepEqual(await page.evaluate(()=>[foe?.id,foe2?.id,scrollY,document.querySelector('#matchups').innerHTML]),prior);
   await field.fill('Drapion');
   await page.locator('#'+(id==='foeInput'?'foeResults':'foeResults2')+' [data-value="drapion"]').click();
   await page.waitForFunction(id=>(id==='foeInput'?foe:foe2)?.id===452,id);
  };
  await clearOpponent('foeInput');
  await page.locator('#doubleMode').click();assert.equal(await history.isVisible(),false);
  await page.evaluate(async()=>{
   await td76ChooseQuickOpponent('espeon',1,'Black 2');
   await td76ChooseQuickOpponent('flygon',2,'Black 2');
   $('foeInput').value='Espeon';$('foeInput2').value='Flygon';
  });
  await clearOpponent('foeInput');await clearOpponent('foeInput2');
  await page.locator('#singleMode').click();await history.click();
  assert.equal(await panel.getByRole('button',{name:/Zebstrika/}).count(),1);
  await page.reload();
  await tab.click();await history.click();
  assert.equal(await panel.getByRole('button',{name:/Zebstrika/}).count(),1);
  await page.evaluate(()=>openTeam('other'));
  await tab.click();
  if(!await panel.isVisible())await history.click();
  assert.match(await panel.innerText(),/No recent opponents/);
  if(width===412){
   for(const [name,item] of [['Earthquake','TM26'],['Protect','TM17'],['Dragon Rage',null]]){
    await page.evaluate(name=>takDexMoveV68.open(name,'more','Black 2'),name);
    const section=page.locator('#td68MoveResult details').first();
    const heading=section.locator(':scope > summary');
    await heading.getByText(new RegExp('Where to get '+name,'i')).waitFor();
    await heading.click();
    await page.waitForFunction(()=>!document.querySelector('#td68MoveResult details')?.textContent.includes('Looking up acquisition'));
    const body=await section.innerText();
    if(item){
     assert.equal(await section.locator('[data-td13-machine-label]').count(),1);
     assert.match(body,new RegExp(item));
     assert.ok(await section.locator('[data-td74-machine-location]').isVisible());
    }else assert.equal(await section.locator('[data-td13-machine-label]').count(),0);
    if(name==='Earthquake'){
     assert.match(body,/Krookodile · LVL 54/);
     if(evidence)await section.screenshot({path:evidence+'/earthquake-'+(light?'light':'dark')+'.jpg',quality:74});
    }
   }
  }
  assert.deepEqual(errors,[]);
  console.log(width,light?'light':'dark','Single history, neutral borders and applicable acquisition checks passed');
 }finally{await page.close();}
}
async function gestures(browser,width,light,order){
 const {page,errors}=await setup(browser,width,light,order);
 const session=await page.context().newCDPSession(page);
 const dispatch=(type,point)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
 const measure=()=>page.locator('.main-tabs .td-ux-nav-primary').evaluate(row=>{
  const rect=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height];};
  return {row:rect(row),slots:[...row.children].map(btn=>[rect(btn),rect(btn.firstElementChild),rect(btn.lastElementChild)])};
 });
 try{
  const initial=await measure();
  const slotSizes=initial.slots.map(([btn,art])=>[btn[1],btn[2],btn[3],art[1],art[2],art[3]]);
  assert.ok(slotSizes.every(size=>JSON.stringify(size)===JSON.stringify(slotSizes[0])));
  for(const name of order.slice(4)){
   const start={x:Math.round(width/2),y:Math.round(initial.row[1]+15)};
   await dispatch('touchStart',start);
   await dispatch('touchMove',{...start,y:start.y-14});
   assert.deepEqual(await measure(),initial);
   await dispatch('touchMove',{...start,y:start.y-48});
   assert.deepEqual(await measure(),initial);
   await dispatch('touchEnd');
   const target=page.locator('.main-tabs [data-shortcut="'+name+'"]');
   await target.waitFor();
   assert.deepEqual(await measure(),initial);
   const b=await target.boundingBox();
   await dispatch('touchStart',{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)});
   await dispatch('touchEnd');
   await page.locator('#'+pages[name]).waitFor();
   assert.equal(await target.isVisible(),false);
   assert.deepEqual(await measure(),initial);
  }
  assert.deepEqual(errors,[]);
  console.log(width,light?'light':'dark',order[3],'primary frame invariant, rapid taps reached',order.slice(4).join(', '));
 }finally{await page.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const widths=process.env.TD_R2_FAST?[412]:[360,412];
  for(const width of widths)for(const light of [false,true])await browserControls(browser,width,light);
  const orders=[baseOrder,['move','type','map','planner','team','battle','dex','more'],['battle','dex','type','move','team','map','planner','more'],['battle','map','move','type','team','dex','planner','more']];
  for(const [i,order] of orders.entries())await gestures(browser,[360,412,360,412][i],i%2===1,order);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
