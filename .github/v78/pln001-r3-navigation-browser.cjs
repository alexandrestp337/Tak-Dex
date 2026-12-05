const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18825/';
const probe=process.env.TD_NAV_BASELINE==='1', evidence=process.env.TD_NAV_EVIDENCE;
const baseline='8d87e4d4be04947a47eac3a2e9aa8f89021e93de';
const originals=probe?new Map(['app.js','styles.css'].map(file=>[file,execFileSync('git',['show',baseline+':'+file],{maxBuffer:2e6})])):new Map();
const routes={
 team:['teamsPage','#teamsPage h2'], battle:['battlePage','#battleModes button'],
 dex:['dexPage','#dexInput'], planner:['td4TeamPlannerPage','#td41TeamTitle'],
 move:['td68MovePage','#td68MoveInput'], type:['typeCheckerPage','.tc-type-button'],
 map:['mapsPage','#mapsGame'], more:['morePage','#customization'],
 six:['plannerPage','#planTrainer'], about:['td70AboutPage','#td70AboutPage h2'],
 explorer:['typeExplorerPage','#typeExplorerPage h2'],
 compare:['td56ComparePage','#td56A'], offline:['td59OfflinePage','#td59Game'],
 coverage:['td68CoveragePage','#td68CoveragePage h2'],
};
const orders=[
 ['team','battle','dex','planner','move','type','map','more'],
 ['type','team','dex','battle','map','move','planner','more'],
 ['planner','map','type','team','battle','dex','move','more'],
];
const positions=page=>page.locator('.main-tabs').evaluate(bar=>{
 const box=(e)=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height];};
 const row=bar.querySelector('.td-ux-nav-primary'),second=bar.querySelector('.td-ux-nav-secondary');
 const slots=[...row.children].map(b=>[box(b),box(b.firstElementChild),box(b.firstElementChild.firstElementChild),box(b.lastElementChild)]);
 const active=row.querySelector('.selected');
 const [x,y,width]=box(active), style=getComputedStyle(active,'::before');
 const indicator=[x+width/2-parseFloat(style.width)/2,y+parseFloat(style.top),parseFloat(style.width),parseFloat(style.height)];
 return {row:box(row),bottom:innerHeight-box(row)[1]-box(row)[3],slots,indicator,gap:box(active.firstElementChild.firstElementChild)[1]-indicator[1]-indicator[3],
  divider:second.hidden?null:box(second)[1]+box(second)[3]-1};
});
async function setup(browser,width,light,order){
 const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
 page.setDefaultTimeout(8000);
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(!url.startsWith(origin))return route.abort();
  const file=new URL(url).pathname.slice(1);
  return originals.has(file)?route.fulfill({body:originals.get(file),contentType:file.endsWith('.css')?'text/css':'application/javascript'}):route.continue();
 });
 await page.addInitScript(({order,light})=>{
  const team={id:'nav',name:'Navigation fixture',game:'Black 2',pokemon:[{id:330,name:'Flygon',types:['ground','dragon'],level:60,moves:[{name:'Crunch'}]},null,null,null,null,null]};
  localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams:{nav:{value:team,revision:1}},plans:{},links:{}}));
  localStorage.setItem('takdex-v71-active-team','nav');
  localStorage.setItem('takdex-navigation-shortcuts',JSON.stringify(order));
  localStorage.setItem('poketact-light',String(light));
  window.navEvents=[];
  for(const event of ['pointerdown','pointerup','click'])document.addEventListener(event,e=>{
   const button=e.target.closest('.main-tabs [data-shortcut]');
   if(button)window.navEvents.push([event,button.dataset.shortcut,e.pointerType,e.isTrusted]);
  },true);
 },{order,light});
 await page.goto(origin);
 const client=await page.context().newCDPSession(page);
 const nav=key=>page.locator('.main-tabs [data-shortcut="'+key+'"]');
 const shown=()=>page.evaluate(()=>[...document.querySelectorAll('main > section:not([hidden])')].map(x=>x.id));
 const touch=(type,p)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
 const drag=async(up,stages=async()=>{})=>{
  const row=page.locator(up?'.main-tabs .td-ux-nav-primary':'.main-tabs .td-ux-nav-secondary'),bounds=await row.boundingBox();
  const p={x:Math.round(bounds.x+bounds.width/2),y:Math.round(bounds.y+15)};
  await touch('touchStart',p);
  await touch('touchMove',{...p,y:p.y+(up?-16:16)});await stages('intermediate');
  await touch('touchMove',{...p,y:p.y+(up?-45:45)});await stages('before-release');
  await touch('touchEnd');await stages('released');
 };
 const target=async(key,input='touch')=>{
  const button=nav(key);
  if(!await button.isVisible())await drag(true);
  if(input==='mouse'){await button.click();return;}
  const rect=await button.boundingBox();
  await touch('touchStart',{x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2)});
  await touch('touchEnd');
 };
 const state=async(name)=>{
  assert.deepEqual(await shown(),[routes[name][0]]);
  assert.equal(await page.locator(routes[name][1]).first().isVisible(),true,name);
  const key=({six:'battle',about:'more',explorer:'dex',compare:'more',offline:'more',coverage:'more'})[name]||name;
  await nav(key).evaluate(button=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
  assert.equal(await nav(key).getAttribute('aria-current'),'page');
 };
 return {page, nav, shown, touch, target, drag, state};
}
async function geometry(browser,width,light,key){
 const {page,target,drag,nav}=await setup(browser,width,light,[...orders[0]]);
 try{
  await target(key,'mouse');
  const start=await positions(page),states={closed:start};
  if(evidence&&width===412&&key==='planner')await page.locator('.main-tabs').screenshot({path:evidence+'/'+(probe?'r2':'r3')+'-nav-closed-'+(light?'light':'dark')+'.jpg'});
  await drag(true,async name=>states['opening-'+name]=await positions(page));
  states.open=await positions(page);
  if(evidence&&width===412&&key==='planner')await page.locator('.main-tabs').screenshot({path:evidence+'/'+(probe?'r2':'r3')+'-nav-open-'+(light?'light':'dark')+'.jpg'});
  await drag(false,async name=>states['closing-'+name]=await positions(page));
  states.settled=await positions(page);
  console.log(JSON.stringify({geometry:{width,light,key,states}}));
  if(!probe)for(const {divider,...state} of Object.values(states)){const {divider:initial,...stable}=start;assert.deepEqual(state,stable);}
  assert.equal(await nav('move').isVisible(),false);
 }finally{await page.close();}
}
async function journeys(browser,order,index){
 const {page,nav,touch,drag,target,shown,state}=await setup(browser,index===0?412:360,index===1,order);
 let attempts=0,failures=0;
 try{
  for(const source of ['team','battle','dex','planner','type','map','more','six','about','explorer','compare','offline','coverage',...Array(5).fill('type')]){
   if(source==='six'){await target('battle');await page.locator('#openPlanner').click();}
   else if(['about','compare','offline','coverage'].includes(source)){
    await target('more');
    await page.locator(({compare:'#td56OpenCompare',offline:'#td59OpenOffline'})[source]||'#td70OpenAbout').click();
    if(source==='coverage')await page.locator('#td68OpenCoverage').click();
   }
   else if(source==='explorer'){await target('dex');await page.locator('#openTypeExplorer').click();}
   else await target(source,'mouse');
   await state(source);
   if(source==='type')await page.locator('.tc-type-button[data-tc-type="fire"]').click();
   const context=await page.evaluate(()=>({team:current?.id,game:current?.game,types:document.querySelectorAll('.tc-type-button[aria-pressed="true"]').length}));
   await drag(true);
   assert.deepEqual(await shown(),[routes[source][0]],'swipe alone must retain origin');
   if(attempts%3===1)await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const mark=await page.evaluate(()=>navEvents.length);
   await target('move',attempts%3===2?'mouse':'touch');
   attempts++;
   try{
    await state('move');
    assert.equal(await nav('move').isVisible(),false);
    assert.equal(await page.evaluate(mark=>navEvents.slice(mark).filter(([event,key,pointer,trusted])=>event==='click'&&key==='move'&&(!trusted||pointer==='mouse')).length,mark),1);
    await page.locator('#td68MoveInput').fill('Earthquake');
    await page.locator('#td68MoveInput').press('Enter');
    await page.locator('#td68MoveResult h2').filter({hasText:'Earthquake'}).waitFor();
    assert.deepEqual(await page.evaluate(()=>({team:current?.id,game:current?.game,types:document.querySelectorAll('.tc-type-button[aria-pressed="true"]').length})),context);
   }catch(error){
    failures++;
    console.log(JSON.stringify({source,order:index,shown:await shown(),events:await page.evaluate(mark=>navEvents.slice(mark),mark),error:error.message}));
    if(!probe)throw error;
   }
  }
  assert.equal((await page.evaluate(()=>JSON.parse(localStorage.getItem('takdex-navigation-shortcuts')))).join(),order.join());
  if(!probe){
   for(const name of ['type','map','planner','more']){
    await target(name);
    await state(name);
   }
   const handle=await page.locator('.td-ux-nav-hint').boundingBox();
   const before=await shown();
   await touch('touchStart',{x:Math.round(handle.x+handle.width/2),y:Math.round(handle.y+1)});
   await touch('touchEnd');
   assert.deepEqual(await shown(),before);
   assert.equal(await nav(order[4]).isVisible(),false);
  }
  console.log(JSON.stringify({order:index,attempts,failures,secondarySlot:order.indexOf('move')-3}));
 }finally{await page.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of [360,412,1280])for(const light of [false,true])await geometry(browser,width,light,width===360?'battle':'planner');
  for(const [i,order] of orders.entries())await journeys(browser,order,i);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
