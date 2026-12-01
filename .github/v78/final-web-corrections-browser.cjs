const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:18693/';
const baseline=process.env.TD_BASELINE==='1';
const game='Black 2';
const team={id:'fixture',name:'Strength fixture',game,pokemon:[{
 id:499,name:'pignite',types:['fire','fighting'],level:28,saveStats:{pid:193},moves:[{name:'Flame Wheel'}]
}]};
const plan={game,mode:'during',deadline:'badge-2',slots:[{
 id:499,name:'pignite',types:['fire','fighting'],originPid:193,confirmedCandidate:true,
 acquisitionRoute:{id:'499|owned|193',startId:499,startLevel:28},
 duringMoves:[{move:'flame-wheel',purpose:'keep'}],plannedMoves:[{move:'flame-wheel',purpose:'keep'}]
}]};
const geometry=locator=>locator.evaluate(el=>{
 const props=['fontFamily','fontSize','fontWeight','lineHeight','padding','margin','borderRadius',
  'borderBottomWidth','borderBottomColor','color','backgroundColor','backgroundImage'];
 const rect=node=>[node.getBoundingClientRect().width,node.getBoundingClientRect().height];
 const style=node=>props.map(prop=>getComputedStyle(node)[prop]);
 return {size:rect(el),gap:getComputedStyle(el).gap,margin:getComputedStyle(el).margin,
  buttons:[...el.children].map(button=>({size:rect(button),style:style(button)}))};
});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const cases=baseline?[[360,'dark','Owned']]:[[360,'dark','Owned'],[412,'light','Not owned'],[1280,'dark','Inventory unverified']];
  for(const [width,theme,ownership] of cases){
   const context=await browser.newContext({viewport:{width,height:900},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
   try{
    const page=await context.newPage();
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.addInitScript(({team,plan,theme,ownership})=>{
     if(ownership!=='Inventory unverified')team.saveLink={machineInventoryGame:team.game,machineInventory:ownership==='Owned'?['hm04']:[]};
     localStorage.setItem('poketact-teams',JSON.stringify([team]));
     localStorage.setItem('takdex-v74-playthrough-plans',JSON.stringify({[team.game+':'+team.id]:plan}));
     localStorage.setItem('poketact-light',String(theme==='light'));
    },{team,plan,theme,ownership});
    await page.goto(origin);
    const $=selector=>page.locator(selector).first();
    await $('#battleTab').click();
    const bar=$('#battlePage > div:has(#singleMode)');
    const battle=await geometry(bar);
    await $('#doubleMode').click();
    assert.equal(await $('#secondFoe').isVisible(),true);
    await $('#teamsTab').click();
    await $('#battleTab').click();
    assert.equal(await $('#secondFoe').isVisible(),true);
    if(!baseline)assert.equal(await $('#doubleMode').getAttribute('aria-selected'),'true');
    const double=await geometry(bar);
    await $('#singleMode').click();
    assert.equal(await $('#secondFoe').isVisible(),false);
    await $('#teamsTab').click();
    const planner=$('[data-td41-team-plan="fixture"]');
    if(!await planner.isVisible())await $('[data-td71-toggle="fixture"]').click();
    await planner.click();
    const plannerBar=$('#td77MoveViews');
    const during=$('#td77MoveViews [data-view="during"]');
    if(await during.getAttribute('aria-selected')!=='true')await during.click();
    const duringGeometry=await geometry(plannerBar);
    await $('#td77MoveViews [data-view="final"]').click();
    const finalGeometry=await geometry(plannerBar);
    await during.click();
    assert.equal(duringGeometry.gap,'0px');
    assert.deepEqual(duringGeometry.buttons.map(button=>button.size[1]),[42,42]);
    if(baseline)assert.notDeepEqual(battle,duringGeometry);
    else{
     assert.deepEqual(battle,duringGeometry);
     assert.deepEqual(double,finalGeometry);
    }
    const tile=$('#td4Slots [data-td4-slot="0"]');
    if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
    await $('#td41MoveSlots [data-td78-open-move]:enabled').click();
    await $('#td41MoveSlots .td78-editor-shell input:visible').fill('Strength');
    const choice=$('.td79-move-choice:has([data-td45-pick="strength"])');
    await choice.locator('summary').click();
    const routes=await choice.locator('.td773-move-route').allTextContents();
    const labels=await choice.locator('[data-td78-machine="HM04"]').allTextContents();
    const map=choice.getByRole('button',{name:/Castelia Sewers/});
    if(baseline){
     assert.equal(routes.length,2);
     assert.deepEqual(labels,['Owned','Owned']);
     assert.match(routes.join(' '),/Timing unverified/);
    }else{
     assert.equal(routes.length,1);
     assert.deepEqual(labels,[ownership]);
     assert.match(routes[0],/After badge 2/);
     assert.match(routes[0],/Hugh/);
     assert.doesNotMatch(routes[0],/Timing unverified/);
     assert.equal(await map.count(),1);
     if(ownership==='Owned'){
      await $('#td77MoveViews [data-view="final"]').click();
      await $('#td41MoveSlots [data-td78-open-move]:enabled').click();
      const input=$('#td41MoveSlots .td78-editor-shell input:visible');
      await input.fill('Flamethrower');
      const different=$('.td79-move-choice:has([data-td45-pick="flamethrower"])');
      await different.locator('summary').click();
      const alternatives=await different.locator('.td773-move-route').allTextContents();
      assert.ok(alternatives.some(route=>/Lv\. \d+|Level reached|Learn by leveling up/.test(route)));
      assert.equal(await different.locator('[data-td78-machine="TM35"]').count(),1);
      await input.fill('Strength');
      await choice.locator('summary').click();
      const destination=await map.getAttribute('data-td74-dex-map');
      assert.match(destination,/^Castelia (City|Sewers)$/);
      await map.click();
      await page.waitForFunction(()=>!document.querySelector('#mapsPage').hidden&&
       /^Castelia (City|Sewers)$/.test(document.querySelector('#mapsDetails h3')?.textContent));
      console.log('Castelia Sewers map destination:',await $('#mapsDetails h3').textContent());
     }
    }
    console.log(JSON.stringify({width,theme,battle,planner:duringGeometry,routes:routes.map(x=>x.replace(/\s+/g,' ').trim()),labels}));
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
