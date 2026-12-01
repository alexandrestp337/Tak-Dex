const assert=require('node:assert/strict');
const {makeSave}=require('../v76/fixtures.cjs');
const {readFile}=require('node:fs/promises');
const {execFileSync}=require('node:child_process');
const {createServer}=require('node:http');
const {join,resolve,extname}=require('node:path');
const {chromium}=require('playwright-core');

const [beforeFile,afterFile]=process.argv.slice(2);
const baseline=process.argv.includes('--baseline');
const visual=process.argv.includes('--visual-upgrade');
const upgradeFrom=visual?'V78 Visual Goal Cycle 1':'V78 Planner Lifecycle RC5';
const upgradeTo=visual?'V78 Visual Refinement Overnight':'V78 Planner Lifecycle RC6';
let origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const store='takdex-v78-state-v1';
let oldPid,newPid;
const tile=page=>page.locator('#td4Slots [data-td4-slot="3"]');
const art=page=>tile(page).locator('.td772-stage strong').allTextContents();
const snapshot=(page,id)=>page.evaluate(([key,id])=>JSON.parse(localStorage.getItem(key)).plans['Black 2:'+id].value,[store,id]);
async function start(context,docs){
 const page=await context.newPage();
 page.setDefaultTimeout(10000);
 await page.goto(origin);
 for(const file of docs){
  await page.locator('#addTeam').tap();
  await page.locator('#importTeamFile').setInputFiles(file);
  await page.locator('#newDialog').waitFor({state:'hidden'});
  const dlg=page.locator('#td78Confirmation');
  if(await dlg.isVisible())await dlg.getByRole('button',{name:'OK'}).tap();
 }
 return page;
}
async function openPlanner(page,id){
 const open=page.locator('[data-td41-team-plan="'+id+'"]');
 if(!await open.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').tap();
 await open.tap();
 await page.waitForFunction(()=>document.querySelector('#td4Status')?.textContent==='');
 if(await tile(page).getAttribute('aria-expanded')!=='true')await tile(page).tap();
}
async function idWithPid(page,pid){
 return page.evaluate(([key,pid])=>Object.values(JSON.parse(localStorage.getItem(key)).teams)
  .find(row=>row.value?.pokemon.some(mon=>mon?.saveStats?.pid===pid)).value.id,[store,pid]);
}
const buttons=page=>page.locator('#td41MoveSlots [data-td78-reassign]');
const selected=page=>buttons(page).filter({hasText:'Pignite'}).first();
async function manual(page,button,choice){
 await button.tap();
 const dialog=page.locator('#td78Confirmation');
 await dialog.getByRole('button',{name:choice,exact:true}).tap();
 await dialog.waitFor({state:'detached'});
}
async function touchHold(page,el){
 await el.scrollIntoViewIfNeeded();
 const client=await page.context().newCDPSession(page);
 const {x,y,width,height}=await el.boundingBox();
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]});
 await page.locator('dialog[open] [data-td77-action-dex]').first().waitFor();
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await client.detach();
}
async function recover(page,id,prior){
 await selected(page).waitFor();
 const fields=['plannedMoves','duringMoves','finalManualSlots','duringManualSlots','finalAutoMoves','duringAutoMoves',
  'duringTargetId','duringSpecies','level','id','locked'];
 await manual(page,selected(page),'Cancel');
 assert.equal((await snapshot(page,id)).slots[3].fulfilledPid,oldPid);
 await manual(page,selected(page),'Use Pokémon');
 await page.waitForFunction(([store,id,pid])=>JSON.parse(localStorage.getItem(store)).plans['Black 2:'+id].value.slots[3].fulfilledPid===pid,[store,id,newPid]);
 const now=(await snapshot(page,id)).slots[3];
 for(const field of fields)assert.deepEqual(now[field],prior.slots[3][field],field);
 assert.equal(now.originPid,newPid);
 assert.match(now.acquisitionRoute.id,new RegExp(String(newPid)+'$'));
 assert.equal(now.fulfilledStage,499);
 assert.deepEqual(await art(page),['Pignite','Emboar']);
 assert.match(await tile(page).innerText(),/Lv\. 36/);
 for(const [mode,title] of [['during',/Pignite → Emboar · Moveset progression/],['final',/Pignite → Emboar · Moveset progression/]]){
  await page.locator('#td77MoveViews [data-view="'+mode+'"]').tap();
  assert.match(await page.locator('#td72MoveTitle').textContent(),title);
  assert.deepEqual(await art(page),['Pignite','Emboar']);
 }
 for(const [index,name] of [[0,'Pignite'],[1,'Emboar']]){
  await touchHold(page,tile(page));
  const options=page.locator('dialog[open] [data-td77-action-dex]');
  assert.deepEqual(await options.allTextContents(),visual?['Pignite','Emboar']:['Pokédex · Pignite','Pokédex · Emboar']);
  await options.nth(index).tap();
  await page.locator('#dexResult .td75-dex-back-row').getByText(name,{exact:true}).waitFor();
  await page.locator('#td73DexReturn').tap();
  await tile(page).waitFor();
 }
 assert.equal(await page.locator('#td41MoveSlots [data-td78-deadline-status="within"]').first().evaluate(el=>getComputedStyle(el).clipPath),'inset(50%)');
 await page.reload();
 await openPlanner(page,id);
 assert.equal((await snapshot(page,id)).slots[3].fulfilledPid,newPid);
 assert.deepEqual(await art(page),['Pignite','Emboar']);
 const record=(species,pid,level)=>({species,pid,level,move:172,item:0,ability:66});
 const sync=async(seq,species,level,extra=[],pid=newPid)=>page.evaluate(([teamId,data])=>takDexSaveSync.synchronize({
  teamId,bytes:new Uint8Array(data)
 }),[id,[...makeSave(23,seq,level,{mask:3},[...extra,record(species,pid,level)])]]);
 const stranger=record(498,117,8),duplicate=record(499,129,18),second=record(499,141,18);
 assert.equal(await sync(40,499,18,[stranger]),'updated');
 assert.equal((await snapshot(page,id)).slots[3].fulfilledPid,newPid);
 assert.deepEqual(await art(page),['Pignite','Emboar']);
 assert.equal(await sync(41,499,18,[duplicate,second]),'updated');
 await page.waitForFunction(()=>document.querySelectorAll('#td41MoveSlots [data-td78-reassign]').length===2);
 const pending=buttons(page).filter({hasText:'Party 1'});
 await manual(page,pending,'Cancel');
 assert.equal((await snapshot(page,id)).slots[3].fulfilledPid,newPid);
 await manual(page,pending,'Use Pokémon');
 await page.waitForFunction(([store,id,pid])=>JSON.parse(localStorage.getItem(store)).plans['Black 2:'+id].value.slots[3].fulfilledPid===pid,[store,id,129]);
 assert.equal(await sync(42,500,36,[record(499,newPid,18),second,second],129),'updated');
 await tile(page).getByText('Emboar',{exact:true}).waitFor();
 assert.deepEqual(await art(page),['Emboar']);
 assert.equal(await page.locator('#td41MoveSlots [data-td78-reassign="141"]').count(),0);
 assert.equal((await snapshot(page,id)).slots[3].fulfilledPid,129);
 assert.equal(await sync(41,499,18,[duplicate,second]),'stale');
 console.log('Confirmed reassignment preserves choices and both Pokédex returns, survives reload, save updates and an explicit second reassignment among duplicate species.');
}
async function importFlow(browser){
 const context=await browser.newContext({viewport:{width:412,height:900},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 try{
  await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const page=await start(context,[beforeFile,afterFile]);
  const oldTeam=await idWithPid(page,oldPid),newTeam=await idWithPid(page,newPid);
  await openPlanner(page,oldTeam);
  await tile(page).getByText('Tepig',{exact:true}).waitFor();
  assert.equal((await snapshot(page,oldTeam)).slots[3].fulfilledPid,oldPid);
  await page.locator('#td4Back').tap();
  await openPlanner(page,newTeam);
  const prior=await snapshot(page,newTeam);
  assert.equal(prior.slots[3].fulfilledPid,oldPid);
  await tile(page).getByText('Previously matched · Not in party',{exact:true}).waitFor();
  if(baseline){
   assert.equal(await page.getByRole('button',{name:/Use Pignite/}).filter({visible:true}).count(),0);
   console.log('Both original files imported. Evolved party retains the old PID and has no usable reassignment control in the existing Emboar slot.');
   return;
  }
  await recover(page,newTeam,prior);
 }finally{await context.close();}
}
async function persistedUpgrade(browser,before,after){
 const retained=structuredClone(after.plan);
 const stale=structuredClone(after.plan);
 const root=resolve(__dirname,'../..');
 const baselineAssets=new Map(['index.html','app.js','sw.js','styles.css','maps.js','dev1-import.js'].map(name=>
  [name,execFileSync('git',['show',(visual?'8eba949':'80914dc')+':'+name],{cwd:root})]));
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css',
  '.webmanifest':'application/manifest+json','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
 let release='baseline';
 const server=createServer(async(req,res)=>{
  try{
   const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
   let bytes=release==='baseline'&&baselineAssets.get(name)||await readFile(join(root,name));
   if(name==='index.html')bytes=bytes.toString().replace('<head>','<head><meta name="takdex-preview" content="owner">');
   res.writeHead(200,{'Content-Type':mime[extname(name)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const context=await browser.newContext({viewport:{width:412,height:900},isMobile:true,hasTouch:true,colorScheme:'light'});
 try{
  const id='persisted',other='claimed';
  const oldMon=before.team.pokemon.find(mon=>mon?.id===498);
  retained.slots[3].locked=stale.slots[3].locked=true;
  stale.slots[3].ownershipProfile={pid:oldMon.saveStats.pid,id:oldMon.id,level:oldMon.level,
   nature:oldMon.saveStats.nature,ivs:oldMon.saveStats.ivs,ability:oldMon.ability};
  // An independently planned slot already owns Pignite in During game only.
  retained.mode='final';
  retained.independentSlots={5:{during:{id:499,name:'pignite',types:['fire','fighting'],originPid:newPid}}};
  await context.addInitScript(({store,after,stale,retained,id,other})=>{
   if(localStorage.getItem(store))return;
   const row=value=>({revision:1,value});
   localStorage.setItem(store,JSON.stringify({schema:1,revision:1,teams:{
    [id]:row({...after.team,id}),[other]:row({...after.team,id:other,name:'Claimed elsewhere'})
   },plans:{['Black 2:'+id]:row(stale),['Black 2:'+other]:row(retained)},links:{}}));
   localStorage.setItem('poketact-light','true');
  },{store,after,stale,retained,id,other});
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(url);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await openPlanner(page,id);
  await tile(page).getByText('Previously matched · Not in party',{exact:true}).waitFor();
  assert.equal(await selected(page).count(),1);
  assert.equal(await page.locator('#td78Build').textContent(),upgradeFrom);
  const arcanineArt=page.locator('#td4Slots [data-td4-slot="2"] .td772-stage strong');
  assert.deepEqual(await arcanineArt.allTextContents(),['Growlithe','Arcanine']);
  const beforeUpgrade=await snapshot(page,id);
  if(visual)await page.evaluate(()=>takDexMapArtwork.download('Black 2'));
  else await page.evaluate(async()=>{
   const cache=await caches.open('takdex-map-artwork-v1');
   await cache.put(new URL('fixture-map.png',location.href),new Response('retained'));
  });
  const packEntries=await page.evaluate(async()=>{
   await takDexEncounterV55.refresh('Black 2');
   return Object.keys((await takDexEncounterV55.cached('Black 2')).entries).length;
  });
  assert.ok(packEntries>0);
  release='candidate';
  await page.evaluate(async()=>{
   const registration=await navigator.serviceWorker.ready;
   const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
   await registration.update();
   await changed;
  });
  await page.waitForFunction(async cacheName=>{
   const cached=await caches.open(cacheName);
   const page=await cached.match(new URL('index.html',location.href));
   return !!page;
  },visual?'takdex-v78.0.0-visual.5':'takdex-v78.0.0-functional.7');
  assert.equal(await page.locator('#td78Build').textContent(),upgradeFrom); // The old document stays truthful.
  await page.reload();
  await page.locator('#td78Build').waitFor();
  assert.equal(await page.locator('#td78Build').textContent(),upgradeTo);
  await openPlanner(page,id);
  await selected(page).waitFor();
  assert.deepEqual(await arcanineArt.allTextContents(),['Growlithe','Arcanine']);
  assert.deepEqual((await snapshot(page,id)).slots[2].plannedMoves,beforeUpgrade.slots[2].plannedMoves);
  assert.match(await selected(page).locator('..').textContent(),/matching IVs.*matching nature.*matching ability.*compatible level progression/);
  await recover(page,id,beforeUpgrade);
  assert.equal(await page.evaluate(async visual=>!!await (await caches.open('takdex-map-artwork-v1')).match(visual?takDexMapArtwork.urlFor(takDexMapArtwork.forPack('Black 2')):new URL('fixture-map.png',location.href)),visual),true);
  await page.locator('#td4Back').tap();
  await openPlanner(page,other);
  assert.equal(await selected(page).count(),0);
  assert.equal((await snapshot(page,other)).slots[3].fulfilledPid,oldPid);
  assert.equal((await snapshot(page,other)).independentSlots[5].during.originPid,newPid);
  await context.setOffline(true);
  await page.reload();
  await page.locator('#td78Build').waitFor();
  assert.equal(await page.locator('#td78Build').textContent(),upgradeTo);
  assert.equal((await snapshot(page,id)).slots[3].fulfilledPid,129);
  assert.equal(await page.evaluate(async()=>Object.keys((await takDexEncounterV55.cached('Black 2')).entries).length),packEntries);
  console.log('Upgraded existing '+(visual?'v63':'v59')+' storage. Confirmed the header, inactive-stage ownership protection, and offline retention of saved plans, artwork and the Black 2 encounter pack.');
 }finally{
  await context.close();
  await new Promise(done=>server.close(done));
 }
}
(async()=>{
 if(!beforeFile||!afterFile)throw Error('Pass both original exports, Tepig first and Pignite second.');
 const [before,after]=await Promise.all([beforeFile,afterFile].map(async file=>JSON.parse(await readFile(file))));
 oldPid=before.team.pokemon.find(mon=>mon?.id===498).saveStats.pid;
 newPid=after.team.pokemon.find(mon=>mon?.id===499).saveStats.pid;
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{if(!process.argv.includes('--upgrade-only'))await importFlow(browser);if(!baseline)await persistedUpgrade(browser,before,after);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
