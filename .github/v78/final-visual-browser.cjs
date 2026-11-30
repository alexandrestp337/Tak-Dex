const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const cases=[[360,'dark'],[360,'light'],[412,'dark'],[412,'light'],[1280,'dark'],[1280,'light']];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  if(process.env.TD_FINAL_REFERENCE){
   const ref=await browser.newPage({viewport:{width:412,height:850}});
   await ref.route('**/*',r=>r.abort());
   await ref.setContent(await readFile(process.env.TD_FINAL_REFERENCE,'utf8'));
   assert.equal(await ref.locator('#stats .stat').count(),6);
   assert.equal(await ref.locator('#history button').count(),7);
   await ref.close();
  }
  for(const [width,theme] of cases){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.addInitScript(theme=>{
     localStorage.setItem('poketact-light',String(theme==='light'));
     localStorage.setItem('takdex-v74-recent',JSON.stringify([{name:'pignite',game:'Black 2'},{name:'froakie',game:'X'}]));
    },theme);
    await page.goto(origin);
    await page.locator('#dexTab').click();
    const history=page.getByRole('button',{name:'Recently viewed Pokémon'}),search=page.locator('#dexInput');
    assert.equal((await history.boundingBox()).height,(await search.boundingBox()).height);
    assert.equal((await history.boundingBox()).width,(await search.boundingBox()).height);
    await history.click();
    assert.equal(await history.getAttribute('aria-expanded'),'true');
    await page.locator('#td74RecentContents').getByRole('button',{name:/Froakie · X/}).click();
    assert.equal(await page.locator('#dexGame').inputValue(),'X');
    assert.equal(await history.getAttribute('aria-expanded'),'false');
    await page.locator('#moreTab').click();
    await page.locator('#td56OpenCompare').click();
    const gameH=(await page.locator('#td56Game').boundingBox()).height;
    assert.equal(await page.locator('.td56-arrow:visible').count(),0);
    assert.equal((await page.locator('#td56A').boundingBox()).height,gameH);
    await page.locator('#td56Game').selectOption('Black 2');
    await page.locator('#td56A').fill('pig');
    await page.locator('#td56SuggestionsA [data-name],#td56SuggestionsA button').first().waitFor();
    const suggest=await page.locator('#td56SuggestionsA').evaluate(el=>[getComputedStyle(el).borderTopColor,getComputedStyle(el).getPropertyValue('--accent').trim()]);
    assert.ok(suggest[0]&&suggest[1]);
    await page.locator('#moreTab').click();await page.locator('#openPlanner').click();
    await page.locator('#planGame').selectOption('Black 2');await page.locator('#planMode').selectOption('custom');
    await page.locator('#td4OpponentName').fill('Retain custom settings');
    await page.locator('#backPlanner').click();await page.locator('#openPlanner').click();
    assert.equal(await page.locator('#planMode').inputValue(),'custom');
    assert.equal(await page.locator('#td4OpponentName').inputValue(),'Retain custom settings');
    const render=await page.evaluate(()=>{
     const rows=[['reversal-mountain','walk',31,31,['spring']],['reversal-mountain','walk',31,31,['spring']],['reversal-mountain','walk',31,31,['summer']]];
     return takDexEncounterV55.format(rows,'Black 2',[],'skorupi');
    });
    assert.equal((render.match(/td77-acquisition-entry/g)||[]).length,2);
    await page.evaluate(()=>takDexMoveV68.open('earthquake','more','Black 2'));
    const effect=page.locator('#td68MoveResult .td68-effect p').first();
    await effect.waitFor();
    const typography=await effect.evaluate(el=>[parseFloat(getComputedStyle(el).lineHeight)/parseFloat(getComputedStyle(el).fontSize),el.scrollWidth,el.clientWidth]);
    assert.ok(Math.abs(typography[0]-1.32)<.02&&typography[1]<=typography[2]+1);
    assert.equal(await page.locator('#td68MoveResult .td68-history th').count(),6);
    await page.locator('#moreTab').click();await page.locator('#td70OpenAbout').click();
    assert.equal(await page.locator('.td70-about-card #td68OpenCoverage').count(),1);
    console.log(width,theme,'History, Compare, 6v6 return, encounter rendering and tools passed');
   }finally{await page.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
