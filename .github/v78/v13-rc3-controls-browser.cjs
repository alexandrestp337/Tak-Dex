const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const baseline=process.env.TD_RC2_BASELINE==='1';
const evidence=process.env.TD_RC3_EVIDENCE;
const id='rc3-controls',game='Black 2';
const team={id,game,name:'RC3 team',pokemon:[{id:500,name:'emboar',level:46,types:['fire','fighting'],moves:[{name:'Flame Wheel'}]}],saveLink:{machineInventoryGame:game,machineInventory:['hm04','tm26','tm38','tm52','tm71','tm86','tm93']}};

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:360,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(10000);
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.addInitScript(team=>{
   localStorage.setItem('poketact-teams',JSON.stringify([team]));
   const mon=team.pokemon[0],plannedMoves=[{move:'flame-wheel',purpose:'keep'}];
   const plan={game:team.game,planVersion:1,deadline:'postgame',
    slots:[{id:mon.id,name:mon.name,types:mon.types,plannedMoves}]};
   localStorage.setItem('takdex-v74-playthrough-plans',JSON.stringify({[team.game+':'+team.id]:plan}));
  },team);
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
  const ownershipGeometry=(badge=owned)=>badge.evaluate(el=>{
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
   if(!baseline){
    await search.focus();
    assert.equal(await search.getAttribute('aria-expanded'),'false');
   }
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
    await page.evaluate(id=>new Promise(resolve=>setTimeout(()=>{
     td78NotifyTeamSaved([id]);
     window.dispatchEvent(new CustomEvent('td5:team-context',{detail:{game:'Black 2',teamId:id}}));
     resolve();
    },0)),id);
    await suggest.locator('[data-td68-machine]').first().waitFor();
    if(width===360&&!light){
     const flame=suggest.locator('[data-td68-select="flame-charge"]');
     await search.fill('Flame Charge');
     await flame.waitFor({state:'visible'});
     await page.evaluate(({id,mon})=>{
      current.pokemon[0]={id:3,name:'venusaur',level:46,types:['grass','poison'],moves:[]};
      td78NotifyTeamSaved([id]);
      window.restoreRC3Member=()=>{current.pokemon[0]=mon;td78NotifyTeamSaved([id]);};
     },{id,mon:team.pokemon[0]});
     await suggest.getByText(/^No matches/).waitFor();
     assert.equal(await search.getAttribute('aria-expanded'),'true');
     await page.evaluate(()=>window.restoreRC3Member());
     await flame.waitFor({state:'visible'});
    }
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
    if(width===360&&!light){
     await mode.selectOption('mon');
     assert.equal(await clear.isDisabled(),true);
     await page.locator('#td5MonInput').fill('Emboar');
     await page.locator('#td5MonResults [data-value="emboar"]').click();
     assert.equal(await clear.isEnabled(),true);
     await search.fill('Flame Charge');
     await suggest.locator('[data-td68-select="flame-charge"]').waitFor({state:'visible'});
     await search.press('ArrowDown');
     assert.equal(await page.evaluate(()=>document.activeElement.dataset.td68Select),'flame-charge');
     await page.keyboard.press('Escape');
     assert.equal(await search.getAttribute('aria-expanded'),'false');
     await search.fill('Flame');
     await suggest.locator('[data-td68-select="flame-charge"]').waitFor({state:'visible'});
     await page.locator('#td774CheckerHeading').click();
     assert.equal(await search.getAttribute('aria-expanded'),'false');
     assert.equal(await filter.isVisible(),true);
     await clear.click();
     assert.equal(await gameSelect.inputValue(),game);
    }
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
     current.saveLink.machineInventory=['hm04','tm26','tm38','tm52','tm71','tm86','tm93'];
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
  if(!baseline){
   await page.setViewportSize({width:360,height:850});
   await page.locator('#dexTab').click();
   await page.locator('#dexGame').selectOption(game);
   await page.locator('#dexInput').fill('Emboar');
   await page.locator('#dexInput').press('Enter');
   const advisor=page.locator('#td62SmartMoves');
   await advisor.locator('summary').first().click();
   const dexBadge=advisor.locator('summary [data-td78-machine]:visible').first();
   await dexBadge.waitFor();
   const dexGeometry=await ownershipGeometry(dexBadge);
   assert.ok(Math.abs(dexGeometry.number-dexGeometry.badge)<=2&&dexGeometry.inset<=20,JSON.stringify(dexGeometry));
   await dexBadge.locator('xpath=ancestor::summary').click();
   assert.ok(await dexBadge.isVisible());

   await page.evaluate(id=>td41OpenTeamPlan(id),id);
   const tile=page.locator('#td4Slots [data-td4-slot="0"]');
   await tile.waitFor();
   if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
   await page.locator('#td41MoveSlots [data-td78-open-move]:enabled').first().click();
   await page.locator('#td41MoveSlots .td78-editor-shell input:visible').fill('Strength');
   const planner=page.locator('.td79-move-choice:has([data-td45-pick="strength"])');
   const plannerBadge=planner.locator('summary [data-td78-machine="HM04"]:visible');
   await plannerBadge.waitFor();
   const plannerGeometry=await ownershipGeometry(plannerBadge);
   assert.ok(Math.abs(plannerGeometry.number-plannerGeometry.badge)<=2&&plannerGeometry.inset<=34,JSON.stringify(plannerGeometry));
   await plannerBadge.locator('xpath=ancestor::summary').click();
   await planner.getByRole('button',{name:/Castelia Sewers/}).waitFor();
   assert.equal(await planner.locator('[data-td78-machine]:visible').count(),1);
   console.log(JSON.stringify({dexGeometry,plannerGeometry}));
  }
  console.log(JSON.stringify(result));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
