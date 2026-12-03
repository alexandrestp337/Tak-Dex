const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const baseline=process.env.TD_RC2_BASELINE==='1';
const evidence=process.env.TD_RC3_EVIDENCE;
const id='rc3-controls',game='Black 2';
const team={id,game,name:'RC3 team',pokemon:[{id:500,name:'emboar',level:46,types:['fire','fighting'],moves:[{name:'Strength'}]}],saveLink:{machineInventoryGame:game,machineInventory:['hm04']}};

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:360,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(10000);
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.addInitScript(team=>localStorage.setItem('poketact-teams',JSON.stringify([team])),team);
  await page.goto(origin);
  await page.evaluate(id=>{openTeam(id);takDexMoveV68.open('', 'more');},id);
  const search=page.locator('#td68MoveInput'),suggest=page.locator('#td68MoveSuggest');
  const all=page.locator('#td13AllMoveFilters'),by=page.locator('#td72MoveFilters'),toggle=page.locator('#td72MoveTypeToggle');
  const filter=page.locator('#td72MoveFilterPanel'),clear=filter.getByRole('button',{name:'Clear filters'});
  const gameSelect=page.locator('#td72MoveTypeGame'),mode=page.locator('#td5FilterMode');
  const screenshot=async(locator,name)=>{
   if(!evidence)return;
   fs.mkdirSync(evidence,{recursive:true});await locator.screenshot({path:evidence+'/'+name+'.png'});
  };
  const height=async(select)=>{
   const [a,b]=await Promise.all([select.boundingBox(),clear.boundingBox()]);
   return [a.y,b.y,a.height,b.height];
  };
  const owned=page.locator('#td68MoveResult summary [data-td78-machine]:visible');
  const ownershipGeometry=()=>owned.evaluate(el=>{
   const summary=el.closest('summary'),text=baseline=>baseline.firstChild.nodeType===Node.TEXT_NODE?baseline.firstChild:null;
   const label=summary.querySelector('[data-td13-machine-label]')||el.parentElement;
   const range=document.createRange();range.setStart(text(label),0);range.setEnd(text(label),4);
   const number=range.getBoundingClientRect(),mark=el.getBoundingClientRect(),box=summary.getBoundingClientRect();
   return {number:Math.round(number.top+number.height/2),badge:Math.round(mark.top+mark.height/2),
    inset:Math.round(box.right-mark.right),left:Math.round(mark.left-box.left)};
  });
  const result=[];
  for(const width of baseline?[360]:[360,412,1280])for(const light of baseline?[false]:[false,true]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   if(!await filter.isVisible())await all.click();
   const defaultHeight=await height(gameSelect);
   if(!baseline){
    assert.equal(await clear.isDisabled(),true);
    assert.equal(await all.evaluate(el=>el.classList.contains('selected')),false);
    await gameSelect.selectOption('White 2');
    assert.equal(await all.evaluate(el=>el.classList.contains('selected')),false);
    await gameSelect.selectOption('Black 2');
   }
   await mode.selectOption('team');
   const activeHeight=await height(gameSelect);
   if(evidence&&width===360&&!light)await screenshot(filter,'all-moves-controls');
   const panelTop=await filter.evaluate(el=>el.getBoundingClientRect().top+scrollY);
   await search.fill('');
   await search.click();
   await suggest.locator('[data-td68-machine]').first().waitFor();
   assert.equal(await suggest.locator('[data-td68-machine]').count(),101);
   const delta=await filter.evaluate(el=>el.getBoundingClientRect().top+scrollY)-panelTop;
   const topmost=await suggest.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(rect.left+10,rect.top+20));
   });
   if(!baseline){
    assert.equal(delta,0);
    assert.equal(topmost,true);
    await page.evaluate(id=>window.dispatchEvent(new CustomEvent('td74:team-saved',{detail:{teamIds:[id]}})),id);
    await suggest.locator('[data-td68-machine]').first().waitFor();
   }
   await all.click();
   if(!baseline)assert.equal(await suggest.isVisible(),false);
   await all.click();
   if(!baseline)assert.equal(await suggest.isVisible(),false);
   await clear.click();
   if(baseline)await gameSelect.selectOption(game);
   else{
    assert.equal(await gameSelect.inputValue(),game);
    assert.equal(await all.evaluate(el=>el.classList.contains('selected')),false);
    assert.equal(await clear.isDisabled(),true);
   }
   await search.fill('HM04');await search.press('Enter');await owned.waitFor();
   const collapsed=await ownershipGeometry();
   if(evidence&&width===360&&!light)await screenshot(owned.locator('xpath=ancestor::summary'),'hm04-collapsed');
   await owned.locator('xpath=ancestor::summary').click();
   const expanded=await ownershipGeometry();
   await page.locator('#td68MoveResult [data-td74-machine-location]').waitFor();
   assert.equal(await page.locator('#td68MoveResult .td66-section-body [data-td78-machine]:visible').count(),0);
   if(!baseline){
    for(const state of [collapsed,expanded]){
     assert.ok(Math.abs(state.number-state.badge)<=2,JSON.stringify(state));
     assert.ok(state.inset>=10&&state.inset<=32&&state.left>100,JSON.stringify(state));
    }
    await page.evaluate(id=>{
     current.saveLink.machineInventory=[];
     window.dispatchEvent(new CustomEvent('td78:machine-inventory',{detail:{teamId:id}}));
    },id);
    await owned.waitFor({state:'hidden'});
    await page.evaluate(id=>{
     delete current.saveLink.machineInventory;
     window.dispatchEvent(new CustomEvent('td78:machine-inventory',{detail:{teamId:id}}));
    },id);
    await owned.waitFor({state:'hidden'});
    await page.evaluate(id=>{
     current.saveLink.machineInventory=['hm04'];
     window.dispatchEvent(new CustomEvent('td78:machine-inventory',{detail:{teamId:id}}));
    },id);
    await owned.waitFor();
   }
   await toggle.click();await by.click();
   const typeDefault=await height(mode);
   await mode.selectOption('team');
   const typeActive=await height(mode);
   if(evidence&&width===360&&!light)await screenshot(filter,'by-type-controls');
   if(!baseline)for(const [a,b,c,d] of [defaultHeight,activeHeight,typeDefault,typeActive]){
    assert.ok(Math.abs(a-b)<1&&Math.abs(c-d)<1,JSON.stringify([a,b,c,d]));
   }
   result.push({width,light,defaultHeight,activeHeight,typeDefault,typeActive,delta,topmost,collapsed,expanded});
   if(!await clear.isDisabled())await clear.click();
   await toggle.click();
  }
  console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
