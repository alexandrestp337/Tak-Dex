const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {using}=require('./pln002-r2-browser.cjs');
const evidence=process.env.TD_GEN6_ACQUISITION_EVIDENCE;
const baseline=process.env.TD_GEN6_ACQUISITION_BASELINE==='1';
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of [360,412])for(const light of [false,true])await using(browser,'Y',{width,light,mapArtwork:true},async s=>{
   await s.find('lucario');
   const trigger=s.acquisitionControl(s.preview);
   await trigger.press('Enter');
   const dialog=s.page.locator('#td78AcquisitionDialog');
   const controls=dialog.locator('[data-td78-acquisition-stage]');
   assert.deepEqual(await controls.evaluateAll(els=>els.map(el=>Number(el.dataset.td78AcquisitionStage))),[447,448]);
   const text=await dialog.innerText();
   if(baseline)assert.match(text,/Postgame.*Postgame/s);
   else{
    assert.equal(text.match(/Postgame/g)?.length,1);
    assert.match(text,/Route 22.*Walk.*Lv\. 6–7\s+Start of game/);
    assert.match(text,/Route 22.*Yellow Flowers.*Lv\. 25–26\s+After badge 8 · Surf \+ Waterfall/);
    assert.match(text,/Friend Safari.*Fighting.*Lv\. 30\s+Postgame · Matching friend · Slot 3 unlocked/);
    assert.match(text,/Tower Of Mastery.*Gift.*Lv\. 32\s+After badge 3 · Korrina’s battle/i);
    assert.doesNotMatch(text,/upper path|Hall of Fame friend|earn the Iceberg Badge/);
   }
   const boxes=await controls.evaluateAll(els=>els.map(el=>{
    const group=el.parentElement,rect=el.getBoundingClientRect(),css=getComputedStyle(el);
    return [Math.floor(rect.width),group.clientWidth,css.borderColor,
     [...group.children].slice(1).every(child=>child.getBoundingClientRect().top>=rect.bottom)];
   }));
   assert.ok(boxes.every(([width,total,_,stacked])=>Math.abs(width-total)<=1&&stacked));
   assert.equal(boxes[0][2],light?'rgb(202, 37, 55)':'rgb(227, 51, 67)');
   if(evidence)await dialog.screenshot({path:`${evidence}/lucario-${width}-${light?'light':'dark'}-${baseline?'before':'after'}.jpg`,quality:72});
   if(baseline)return;
   if(width===412&&!light){
    const map=dialog.getByRole('button',{name:/Route 22/}).last();
    await map.click();
    await s.page.waitForFunction(()=>document.querySelector('#mapsPage [data-map-game="Y"]')?.dataset.selection);
    await s.page.locator('#backMaps').press('Enter');
    await trigger.waitFor();
    await trigger.press('Enter');
   }
   await controls.nth(1).press('Enter');
   await trigger.getByText('Lucario',{exact:false}).waitFor();
   await s.apply(0,448,448);
   const details=s.selected.locator('.td774-route-details');
   await s.show(details);
   assert.match(await details.innerText(),/Rumble Badge.*Korrina’s Mega Evolution battle/);
   await s.page.reload();await s.open();await s.openSlot();
   assert.equal((await s.read()).plan.slots[0].acquisitionStartId,448);
   console.log(width,light?'light':'dark','Lucario acquisition evidence, geometry and state passed');
  });
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
