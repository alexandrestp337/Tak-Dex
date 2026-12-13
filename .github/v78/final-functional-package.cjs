const {openMore}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const {mkdirSync,readFileSync}=require('node:fs');
const {createServer}=require('node:http');
const {execFileSync}=require('node:child_process');
const {resolve,extname}=require('node:path');
const {chromium}=require('playwright-core');
const root=resolve(__dirname,'../..');
const evidence=process.env.TD_RELEASE_EVIDENCE;
const productionRoot=process.env.TD_RELEASE_PACKAGE_DIR?resolve(process.env.TD_RELEASE_PACKAGE_DIR):root;
const baseline=process.env.TD_UPGRADE_BASELINE||'0db535bd8b3c3945052489f75997e1d4987669d9';
const targetCache=readFileSync(resolve(root,'sw.js'),'utf8').match(/const NAME='([^']+)'/)[1];
const targetShell=readFileSync(resolve(root,'index.html'),'utf8');
const targetVersion=targetShell.match(/name="takdex-version" content="([^"]+)"/)[1];
const targetAsset=targetShell.match(/src="(app\.js\?v=[^"]+)"/)[1];
const changed=execFileSync('git',['diff','--name-only',baseline],{cwd:root,encoding:'utf8'}).trim().split('\n')
 .filter(file=>/^[^/]+\.(js|css|html|webmanifest)$/.test(file)&&
  execFileSync('git',['ls-tree',baseline,'--',file],{cwd:root}).length);
const older=new Map(changed.map(file=>[file,execFileSync('git',['show',baseline+':'+file],{cwd:root,maxBuffer:3e6})]));
const media={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg'};
let upgrade=false,blockAsset=false,blocked=0;
const server=createServer((req,res)=>{
 const route=new URL(req.url,'http://localhost').pathname;
 const preview=route.startsWith('/preview/');
 const file=route.slice(preview?9:1)||'index.html';
 if(upgrade&&!preview&&blockAsset&&file==='app.js'){
  blocked++;
  res.writeHead(503,{'Content-Type':'text/plain','Cache-Control':'no-store'}).end('Injected unavailable asset');
  return;
 }
 const servedRoot=upgrade&&!preview?productionRoot:root;
 const path=resolve(servedRoot,file);
 if(!path.startsWith(servedRoot+'/')){res.writeHead(403).end();return;}
 try{
  const old=!upgrade&&!preview&&older.get(file);
  const body=old||readFileSync(path);
  res.writeHead(200,{'Content-Type':media[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(preview&&file==='index.html'?body.toString().replace('<head>','<head><meta name="takdex-preview" content="owner">'):body);
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const address='http://127.0.0.1:'+server.address().port;
 const priorVersion=older.get('index.html')?.toString().match(/name="takdex-version" content="([^"]+)"/)?.[1];
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const inspectShell=async(page,stage)=>{
   assert.equal(await page.locator('#td78Build,meta[name="takdex-preview"],meta[name="takdex-map-artwork"]').count(),0);
   const schema=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
   assert.equal(schema.softwareVersion,targetVersion);
   assert.equal(await page.locator('meta[name="takdex-version"]').getAttribute('content'),targetVersion);
   assert.equal(await page.locator('footer').innerText(),'Tak-Dex\nDeveloped by WHOASP');
   await openMore(page);
   await page.locator('#td70OpenAbout').click();
   await page.locator('#td70AboutPage').getByText('Web version: '+targetVersion,{exact:true}).waitFor();
   if(evidence){
    mkdirSync(evidence,{recursive:true});
    await page.screenshot({path:resolve(evidence,stage+'.png'),fullPage:true});
   }
  };
  const context=await browser.newContext({viewport:{width:412,height:850},isMobile:true,hasTouch:true});
  await context.route('**/*',r=>r.request().url().startsWith(address)?r.continue():r.abort());
  const page=await context.newPage();
  await page.goto(address);
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  const saved=await page.evaluate(async()=>{
   const team={id:'upgrade',name:'Preserved',game:'Black 2',pokemon:[{id:499,name:'pignite',level:30,moves:[]}]};
   const plan={game:'Black 2',mode:'final',slots:[{id:500,name:'emboar',plannedMoves:[{move:'flare-blitz',purpose:'keep'}]}]};
   await td78Store.commit(state=>{
    td78Store.replace(state,'teams',team.id,team);
    td78Store.replace(state,'plans','Black 2:'+team.id,plan);
   });
   localStorage.setItem('poketact-light','true');
   // Cache actual shipped artwork in the independent download store.
   const pack=await caches.open('takdex-map-artwork-v1');
   await pack.add('unova-black-2-v74.jpg');
   return {teams:td78Store.read().state.teams,plans:td78Store.read().state.plans,
    artwork:(await (await pack.match('unova-black-2-v74.jpg')).arrayBuffer()).byteLength};
  });
  assert.ok(saved.artwork>10000);
  upgrade=true;
  if(process.env.TD_UPGRADE_BASELINE){
   blockAsset=true;
   const rejection=await page.evaluate(async()=>{
    const registration=await navigator.serviceWorker.getRegistration(),worker=registration.active;
    const attempt=new Promise(resolve=>registration.addEventListener('updatefound',()=>{
     const installing=registration.installing;
     installing.addEventListener('statechange',()=>{
      if(installing.state==='redundant')resolve(registration.active===worker);
     });
    },{once:true}));
    await registration.update();
    return attempt;
   });
   assert.equal(rejection,true);
   assert.ok(blocked>0);
   assert.ok(!(await page.evaluate(()=>caches.keys())).includes(targetCache));
   await context.setOffline(true);await page.reload();
   assert.match(await page.locator('footer').innerText(),/Developed by WHOASP/);
   await context.setOffline(false);
   blockAsset=false;
   console.log('Failed worker installation retained the prior offline shell.');
  }
  await page.evaluate(async()=>{
   window.upgradeClaimed=false;
   navigator.serviceWorker.addEventListener('controllerchange',()=>{window.upgradeClaimed=true;},{once:true});
   const registration=await navigator.serviceWorker.getRegistration();
   await registration.update();
  });
  await page.waitForFunction(()=>window.upgradeClaimed);
  await page.waitForFunction(async name=>(await caches.keys()).includes(name)&&
   (await (await caches.open(name)).match('/index.html'))?.ok,targetCache);
  const shell=JSON.parse(readFileSync(resolve(root,'sw.js'),'utf8').match(/const SHELL=(\[[^\n]+\]);/)[1]);
  const missing=await page.evaluate(async ({name,files})=>{
   const cache=await caches.open(name);
   const entries=await Promise.all(files.map(async file=>[file,(await cache.match(file))?.ok]));
   return entries.filter(([,ok])=>!ok).map(([file])=>file);
  },{name:targetCache,files:shell});
  assert.deepEqual(missing,[]);
  const cachedApp=await page.evaluate(async ({name,asset})=>
   (await (await caches.open(name)).match(asset)).text(),{name:targetCache,asset:targetAsset});
  assert.equal(cachedApp,readFileSync(resolve(root,'app.js'),'utf8'));
  await page.waitForFunction(async asset=>{
   const request=await fetch('/index.html');
   return (await request.text()).includes(asset);
  },targetAsset);
  await context.setOffline(true);await page.reload();
  await inspectShell(page,'offline-upgraded');
  const readPersisted=()=>page.evaluate(async()=>{
   const state=td78Store.read().state,asset=await (await caches.open('takdex-map-artwork-v1')).match('unova-black-2-v74.jpg');
   return {teams:state.teams,plans:state.plans,artwork:(await asset.arrayBuffer()).byteLength,theme:localStorage.getItem('poketact-light')};
  });
  assert.deepEqual(await readPersisted(),{...saved,theme:'true'});
  await context.setOffline(false);
  if(priorVersion&&process.env.TD_UPGRADE_BASELINE){
   await page.evaluate(()=>takDexMapArtwork.download('X'));
   upgrade=false;
   await page.evaluate(async()=>{
    window.rollbackClaimed=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{window.rollbackClaimed=true;},{once:true});
    await (await navigator.serviceWorker.getRegistration()).update();
   });
   await page.waitForFunction(()=>window.rollbackClaimed);
   await context.setOffline(true);
   await page.reload();
   assert.equal(await page.locator('meta[name="takdex-version"]').getAttribute('content'),priorVersion);
   assert.deepEqual(await readPersisted(),{...saved,theme:'true'});
   const packKeys=await page.evaluate(async()=> (await (await caches.open('takdex-map-artwork-v1')).keys()).map(key=>new URL(key.url).pathname));
   assert.ok(packKeys.includes('/map-artwork/receipts/X')&&packKeys.includes('/map-artwork/Gen6_XY.jpg'));
   console.log('Rollback to the previous shell retained user data and both existing and newly downloaded map assets.');
   upgrade=true;
  }
  const fresh=await browser.newContext({viewport:{width:412,height:850},isMobile:true,hasTouch:true});
  await fresh.route('**/*',r=>r.request().url().startsWith(address)?r.continue():r.abort());
  const firstVisit=await fresh.newPage();
  await firstVisit.goto(address);
  await inspectShell(firstVisit,'fresh');
  await firstVisit.waitForFunction(()=>navigator.serviceWorker.controller);
  await firstVisit.reload();
  await inspectShell(firstVisit,'reloaded');
  assert.equal((await fresh.request.get(address+'/preview-build.json')).status(),404);
  assert.deepEqual(await firstVisit.locator('#mapsGame option').evaluateAll(options=>options.map(option=>option.value).filter(Boolean)),
   ['Red','Blue','Yellow','Gold','Silver','Crystal','Ruby','Sapphire','Emerald','FireRed','LeafGreen','Diamond','Pearl','Platinum','HeartGold','SoulSilver','Black','White','Black 2','White 2','X','Y','Omega Ruby','Alpha Sapphire']);
  const review=await browser.newContext({serviceWorkers:'block'});
  const owner=await review.newPage();await owner.goto(address+'/preview/');
  await owner.locator('#td78Build').waitFor();
  assert.equal(await owner.locator('#td78Build').innerText(),targetVersion);
  console.log('previous production → stable Web service-worker upgrade and offline reload retained team, plan, theme and downloaded artwork; isolated release shell omits preview header; owner shell retains it.');
 }finally{await browser.close();await new Promise(done=>server.close(done));}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
