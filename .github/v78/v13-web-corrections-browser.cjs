const {openMore}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const url=process.argv[2]||'http://127.0.0.1:18755/';

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:360,height:850},serviceWorkers:'block'});
  await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
  // The bundled database serves move records. Stub only the network type index.
  await page.route(/type\/dark/,route=>route.fulfill({headers:{'access-control-allow-origin':'*'},json:{
   id:17,name:'dark',moves:[{name:'bite'},{name:'throat-chop'}]
  }}));
  await page.addInitScript(()=>{
   localStorage.setItem('poketact-teams',JSON.stringify([{id:'b2',name:'Black 2 fixture',game:'Black 2',pokemon:[{id:500,name:'emboar'}]}]));
   localStorage.setItem('takdex-v71-active-team','b2');
  });
  await page.goto(url);
  await openMore(page);
  await page.locator('#td68OpenMove').click();
  const query=page.locator('#td68MoveInput'),suggest=page.locator('#td68MoveSuggest');
  const result=page.locator('#td68MoveResult'),filter=page.locator('#td13AllMoveFilters'),game=page.locator('#td72MoveTypeGame');
  for(const width of [360,412,1280])for(const light of [false,true]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   await query.fill('Throat Chop');
   await suggest.getByText(/^No matches/).waitFor();
   assert.equal(await suggest.locator('[data-td68-select="throat-chop"]').count(),0);
   await query.press('Enter');
   await result.getByText('Throat Chop is unavailable in Black 2.').waitFor();
   await filter.click();
   await game.selectOption('Sun');
   await query.fill('Throat');
   const valid=suggest.locator('[data-td68-select="throat-chop"]');
   await valid.click();
   await result.getByRole('heading',{name:/Throat Chop/}).waitFor();
   await game.selectOption('Black 2');
   await result.getByText('Throat Chop is unavailable in Black 2.').waitFor();
   assert.equal(await result.getByRole('heading',{name:/Throat Chop/}).count(),0);
   await query.fill('Strength');
   await suggest.locator('[data-td68-select="strength"]').click();
   await result.getByRole('heading',{level:2,name:/Strength/}).waitFor();
   await page.locator('#td5FilterMode').selectOption('team');
   await page.locator('#td72MoveFilterPanel [data-td78-clear-filters]').click();
   assert.equal(await game.inputValue(),'Black 2');
   await page.locator('#td78MoveSearchClear').click();
   await query.click();
   await suggest.locator('[data-td68-machine="hm04"]').waitFor();
   assert.equal(await suggest.locator('[data-td68-machine]').count(),101);
   await filter.click();
  }
  await page.locator('#td72MoveTypeToggle').click();
  await page.locator('[data-td72-move-type="dark"]').click();
  await page.locator('#td72MoveTypeResults [data-td72-type-move="bite"]').waitFor({timeout:9000}).catch(async error=>{console.error(await page.locator('#td72MoveTypeStatus').innerText());throw error;});
  assert.equal(await page.locator('[data-td72-type-move="throat-chop"]').count(),0);
  await game.selectOption('Sun');
  await page.locator('[data-td72-type-move="throat-chop"]').waitFor();
  await page.evaluate(()=>takDexMoveV68.open('throat-chop','team','Black 2'));
  await result.getByText('Black 2 · Not yet introduced').waitFor();
  await result.getByRole('heading',{name:'Changes between generations'}).waitFor();
  console.log('Implicit and explicit game, keyboard submission, stale details, legal move, filter clear, machine browse and By Type passed.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
