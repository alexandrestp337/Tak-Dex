const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8940/';
const games=['X','Y','Omega Ruby','Alpha Sapphire'];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:820},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await context.newPage();
  await page.goto(origin);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  async function open(game,place){
   await page.evaluate(([game,place])=>takDexMapsV73.open(game,place),[game,place]);
   await page.locator('#mapsCanvas canvas[data-ready=true]').waitFor();
  }
  async function search(text,option){
   await page.locator('#mapsSearch').fill(text);
   await page.locator('#mapsSuggestions').getByRole('option',{name:option}).click();
  }
  for(const game of games){
   const kalos=game.length===1;
   await open(game);
   const inventory=await page.evaluate(game=>{
    const {anchors}=takDexMapArtwork.forGame(game);
    const gyms=takDexAcquisitionV77.mapGyms(game);
    const services=takDexAcquisitionV77.mapServices(game);
    return {routes:new Set(anchors.filter(row=>row[1]==='route').map(row=>row[0].match(/^Route \d+/)?.[0]||row[0])).size,mapped:anchors.length,gyms,
     services:services.map(({name,place})=>[name,place,takDexMapsV73.hasLocation(place,game)])};
   },game);
   assert.equal(inventory.routes,kalos?22:34);
   assert.equal(inventory.gyms.length,8);
   assert.ok(inventory.services.every(row=>row[2]));
   for(const [name,trainer,badge] of inventory.gyms){
    assert.equal(await page.locator('#mapsCanvas').getByRole('button',{name,exact:true}).count(),1);
    await page.evaluate(name=>takDexMapsV73.openLocation(name),name);
    const details=await page.locator('#mapsDetails').textContent();
    assert.ok(details.includes(trainer)&&details.includes(badge));
   }
   const [name,leader]=inventory.gyms[kalos?1:6];
   await search(leader,new RegExp(name));
   await page.locator('#mapsDetails').getByRole('button',{name:'Open in 6v6 Battle'}).click();
   assert.equal(await page.locator('#planGame').inputValue(),game);
   assert.equal(await page.locator('#planTrainer').inputValue(),leader);
   await page.locator('#backPlanner').getByText('Maps',{exact:false}).click();
   await page.locator('#mapsCanvas canvas[data-ready=true]').waitFor();
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),name);

   await search('Move Reminder',/Move Reminder/);
   assert.match(await page.locator('#mapsDetails').textContent(),/One Heart Scale/);
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),kalos?'Dendemille Town':'Fallarbor Town');
   if(kalos){
    await search('Super Rod',/Super Rod/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Route 16');
    await open(game,'Tower of Mastery');
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Tower of Mastery');
   }else{
    await search('Good Rod',/Good Rod/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Route 118');
    assert.match(await page.locator('#mapsDetails').textContent(),/eastern shore/);
    await search('TM62',/TM62 · Acrobatics — Route 119/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Route 119');
    const result=await page.evaluate(game=>{
     const location=takDexAcquisitionV77.machineLocation(game,'tm97');
     const opposite=game==='Omega Ruby'?'Team Aqua Hideout':'Team Magma Hideout';
     return [location,takDexMapsV73.resolveLocation(location,game),takDexMapsV73.resolveLocation(opposite,game)];
    },game);
    assert.deepEqual(result,[game==='Omega Ruby'?'Team Magma Hideout':'Team Aqua Hideout','Lilycove Hideout',null]);
    await search('TM97',/TM97 · Dark Pulse — Lilycove Hideout/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Lilycove Hideout');
   }
   console.log(JSON.stringify({game,mapped:inventory.mapped,routes:inventory.routes,gyms:inventory.gyms.length,services:inventory.services.length}));
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
