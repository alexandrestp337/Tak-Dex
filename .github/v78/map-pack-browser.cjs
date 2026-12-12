const {openMore}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:412,height:820}});
 const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8940/';
 await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
 const page=await ctx.newPage();
 try{
  await page.goto(origin);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await openMore(page);
  await page.locator('#td59OpenOffline').click();
  await page.locator('#td59Game').selectOption('Red');
  await page.waitForFunction(()=>document.querySelector('#td59State').textContent.includes('12.0 MB'));
  await page.locator('#td59Download').click();
  await page.waitForFunction(async()=>(await takDexMapArtwork.status('Red')).complete);
  const download=page.locator('#td59Download').filter({hasText:'Cancel download'});
  if(await download.count())await download.click();
  await page.locator('[data-td59-remove=Red]').waitFor();
  await page.waitForFunction(()=>document.querySelector('#td59State').textContent.includes('Partial download'));
  await page.locator('[data-td59-remove=Red]').click();
  await page.locator('#td78Confirmation').getByRole('button',{name:'Remove',exact:true}).click();
  await page.locator('[data-td59-remove=Red]').waitFor({state:'detached'});
  assert.equal(await page.evaluate(async()=>(await takDexMapArtwork.status('Red')).complete),false);
  await page.locator('#td59Game').selectOption('X');
  await page.locator('#td59Back').click();
  await page.evaluate(()=>takDexMapsV73.open('X'));
  await page.locator('#mapsSearch').fill('earthquake');
  await page.locator('#mapsSuggestions').getByText('TM26 · Earthquake — Route 22',{exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#mapsCanvas svg').dataset.selection==='route-22');
  assert.match(await page.locator('#mapsDetails').textContent(),/Waterfall/);
  assert.equal(await page.evaluate(()=>takDexMapsV73.resolveLocation('Mirage Cave · north of Fallarbor Town','Omega Ruby')),null);
  console.log('PASS Offline Data size, explicit download, partial status, confirmation/removal, Kalos Earthquake search and unmatched regional reference');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
