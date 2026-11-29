const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [game,width,light] of [['X',360,false],['Y',412,true]]){
   const page=await browser.newPage({viewport:{width,height:800},isMobile:true,hasTouch:true});
   if(light)await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('light'),{once:true}));
   await page.goto(process.argv[2]||'http://127.0.0.1:8937/');
   await page.locator('#dexTab').click();
   await page.locator('#dexGame').selectOption(game);
   await page.locator('#dexInput').fill('Riolu');
   await page.locator('#dexResults').getByRole('button',{name:/Riolu/i}).first().click();
   const section=page.locator('#td56DexEncounters');
   await section.locator(':scope > summary').click();
   const route22=section.locator('.td77-acquisition-entry').filter({hasText:/Route 22 · Yellow Flowers/i});
   await route22.filter({hasText:/Iceberg Badge/}).waitFor();
   assert.equal(await route22.count(),1);
   assert.match(await route22.innerText(),/Surf and Waterfall.*Iceberg Badge/s);
   assert.equal(await route22.locator('button').count(),0);
   const walking=section.locator('.td77-acquisition-entry').filter({hasText:/Route 22 · Walking/i});
   assert.equal(await walking.count(),1);
   assert.doesNotMatch(await walking.innerText(),/Iceberg Badge|Waterfall/);
   await page.locator('#dexInput').fill('Psyduck');
   await page.locator('#dexResults').getByRole('button',{name:/Psyduck/i}).first().click();
   const upper=section.locator('.td77-acquisition-entry').filter({hasText:/Route 22 · Surf(?:ing)?/i});
   await upper.filter({hasText:/above the waterfall.*Rumble Badge/i}).waitFor();
   assert.equal(await upper.count(),1);
   assert.doesNotMatch(await upper.innerText(),/Iceberg Badge/);
   const availability=await page.evaluate(async game=>{
    const pack=await takDexDB74.encounter(game);
    const surf=pack.entries[54].find(row=>row[0]==='kalos-route-22'&&row[1]==='surf');
    const candidate=td62Progress.acquisition(game,{id:54,name:'psyduck'},{...pack,entries:{54:[surf]}},[],null);
    return [candidate.rank,td62Progress.late(candidate,'badge-2'),td62Progress.late(candidate,'badge-3')];
   },game);
   assert.deepEqual(availability,[3,true,false]);
   await page.locator('#moreTab').click();
   await page.locator('#td68OpenMove').click();
   await page.locator('[data-move-catalog="machines"]').click();
   await page.locator('#tmGame').selectOption(game);
   await page.locator('#tmMoveSearch').fill('26');
   await page.locator('#tmMoveResults button').filter({hasText:'Earthquake'}).click();
   const source=page.locator('#td68MoveResult details.card');
   await source.getByText('Where to get Earthquake',{exact:true}).click();
   await source.getByText(/Route 22 · lower section · Surf, Waterfall and Strength · Iceberg Badge/).waitFor();
   assert.equal(await source.locator('[data-td74-machine-location]').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await page.context().setOffline(true);
   await page.reload();
   const result=await page.evaluate(game=>{
    const provider=takDexAcquisitionV77;
    return [provider.encounterRoute(game,['kalos-route-22','yellow-flowers',25,26,[]]).rank,provider.machineLocation(game,'tm26')];
   },game);
   assert.equal(result[0],8);
   assert.match(result[1],/Iceberg Badge/);
   console.log(game,width,light?'light':'dark','Route 22 walk, flowers and Surf, Planner rank, TM26 and offline reload passed');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
