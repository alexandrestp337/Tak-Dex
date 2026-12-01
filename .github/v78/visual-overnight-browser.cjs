const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const cases=[[360,'dark'],[360,'light'],[412,'dark'],[412,'light'],[1280,'dark'],[1280,'light']];
const team={id:'overnight-test',game:'Black 2',name:'Visual test',pokemon:[null,null,null,null,null,null],saveLink:{progression:{badgeCount:0}}};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,theme] of cases.filter(([w,t])=>!process.env.TD_OVERNIGHT_CASE||[w,t].join(':')===process.env.TD_OVERNIGHT_CASE)){
   const context=await browser.newContext({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await context.addInitScript(({team,theme})=>{
     localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:1,revision:1,teams:{[team.id]:{revision:1,value:team}},plans:{},links:{}}));
     localStorage.setItem('poketact-light',String(theme==='light'));
    },{team,theme});
    const page=await context.newPage();page.setDefaultTimeout(14000);await page.goto(origin);
    const launch=page.locator('[data-td41-team-plan]');
    if(!await launch.isVisible())await page.locator('[data-td71-toggle]').click();
    const tile=page.locator('[data-td74-builder-slot="0"]');
    await tile.click();
    const builderSpacing=await page.evaluate(()=>{
     const rect=selector=>document.querySelector(selector).getBoundingClientRect();
     const tile=rect('[data-td74-builder-slot="0"]');
     const next=rect('[data-td74-builder-slot="3"]');
     const editor=rect('.td74-builder-inline');
     return [editor.top-tile.bottom,next.top-editor.bottom];
    });
    assert.ok(builderSpacing[0]>0&&Math.abs(builderSpacing[0]-builderSpacing[1])<=1,JSON.stringify(builderSpacing));
    await tile.click();
    await launch.click();
    const gymSection=page.locator('details:has(>#td77Gyms)');
    await gymSection.locator(':scope > summary').click();
    const gyms=gymSection.locator('.td-gym-disclosure');
    assert.equal(await gyms.count(),8);
    assert.equal(await gyms.locator('xpath=self::details[@open]').count(),8);
    await gyms.nth(1).locator('summary').click();
    await page.locator('#td77MoveViews [data-view=during]').click();
    assert.equal(await gyms.nth(1).getAttribute('open'),null);
    await page.evaluate(id=>{
     const team=teams.find(team=>team.id===id);
     team.saveLink={...team.saveLink,progression:{...team.saveLink?.progression,badgeCount:1}};
     window.dispatchEvent(new CustomEvent('td74:team-saved',{detail:{teamIds:[id]}}));
    },team.id);
    await page.waitForFunction(()=>!document.querySelector('.td-gym-disclosure').open);
    assert.equal(await gyms.nth(1).getAttribute('open'),null);
    assert.equal(await gyms.nth(2).getAttribute('open'),'');
    await page.locator('#td4Slots [data-td4-slot="0"]').click();
    const spacing=await page.evaluate(()=>{
     const bounds=selector=>document.querySelector(selector).getBoundingClientRect();
     const before=bounds('#td4Slots [data-td4-slot="0"]');
     const edit=bounds('#td4Edit');
     const after=bounds('#td4Slots [data-td4-slot="2"]');
     return [edit.top-before.bottom,after.top-edit.bottom];
    });
    assert.ok(spacing[0]>0&&Math.abs(spacing[0]-spacing[1])<=1,JSON.stringify(spacing));
    await page.evaluate(()=>takDexMapsV73.open('Black 2'));
    await page.locator('#mapsSearch').fill('Floccesy Ranch');
    await page.locator('#mapsSuggestions [data-map-result]').filter({hasText:'Floccesy Ranch'}).first().click();
    const label=page.locator('#td78MapFocusLabel');
    await label.waitFor();
    const scale=()=>label.evaluate(el=>el.transform.baseVal.getItem(1).matrix.a);
    assert.ok(Math.abs(await scale()-1)<.01);
    await page.locator('#mapsZoomOut').click();
    await page.locator('#mapsZoomOut').click();
    assert.ok(Math.abs(await scale()-1/(1.35**2))<.01);
    await page.locator('#mapsZoomIn').click();
    await page.locator('#mapsZoomIn').click();
    assert.ok(Math.abs(await scale()-1)<.01);
    await page.locator('#mapsFullscreen').click();
    await page.locator('#mapsZoomOut').click();
    assert.ok(Math.abs(await scale()-1/1.35)<.01);
    await page.locator('#mapsZoomIn').click();
    assert.ok(Math.abs(await scale()-1)<.01);
    const filter=page.locator('#td772MapFilter'),query=page.locator('#mapsSearch');
    await filter.click();
    await page.locator('#mapsCategory').selectOption('landmark');
    await query.fill('Floccesy');
    await query.press('Escape');
    await page.locator('#td76FullMapDetails > summary').click();
    await page.locator('#mapsZoomOut').click();
    const before=await page.locator('#td73MapLayer').getAttribute('transform');
    await page.locator('#backMaps').click();
    await page.evaluate(()=>takDexMapsV73.open());
    await page.waitForFunction(()=>document.body.classList.contains('td63-map-full-body'));
    assert.equal(await page.locator('#mapsCanvas svg').getAttribute('data-selection'),'floccesy-ranch');
    assert.equal(await page.locator('#td73MapLayer').getAttribute('transform'),before);
    assert.equal(await query.inputValue(),'Floccesy');
    assert.equal(await filter.getAttribute('aria-expanded'),'true');
    assert.equal(await page.locator('#mapsCategory').inputValue(),'landmark');
    assert.equal(await page.locator('#td76FullMapDetails').getAttribute('open'),'');
    await page.locator('#mapsFullscreen').click();
    assert.equal(await page.locator('#mapsFullscreen').getAttribute('aria-pressed'),'false');
    await page.locator('#mapsFullscreen').click();
    await page.evaluate(()=>takDexMapsV73.open('Scarlet'));
    await page.waitForFunction(()=>!document.body.classList.contains('td63-map-full-body'));
    assert.equal(await page.locator('#mapsGame').isVisible(),true);
    await page.evaluate(()=>takDexMoveV68.open('camouflage','dex','X','','froakie'));
    const effect=page.locator('#td68MoveResult .td68-effect');
    await effect.waitFor();
    const typography=await effect.evaluate(el=>{
     const css=getComputedStyle(el),p=getComputedStyle(el.querySelector('p'));
     return {ratio:parseFloat(p.lineHeight)/parseFloat(p.fontSize),width:el.clientWidth,scroll:el.scrollWidth,
      parent:el.parentElement.clientWidth-parseFloat(getComputedStyle(el.parentElement).paddingLeft)-parseFloat(getComputedStyle(el.parentElement).paddingRight)};
    });
    assert.ok(Math.abs(typography.ratio-1.32)<.02);
    assert.ok(Math.abs(typography.parent-typography.width)<2&&typography.scroll<=typography.width+1);
    const history=page.locator('#td68MoveResult .td68-history');
    assert.ok(await history.evaluate(el=>el.scrollWidth<=el.parentElement.clientWidth+1));
    const acquisition=page.locator('#td68MoveResult details.card');
    await acquisition.locator('summary').click();
    const egg=acquisition.locator('div:has(>p>b:text-is("X · Egg move"))');
    await egg.getByText(/learns it at Lv/).waitFor();
    assert.equal(await egg.locator('p').filter({hasText:'Use the Move Reminder if needed.'}).innerText(),'Use the Move Reminder if needed.');
    assert.equal(await acquisition.locator('details').count(),0);
    if(process.env.TD_OVERNIGHT_EVIDENCE)await acquisition.screenshot({
     path:process.env.TD_OVERNIGHT_EVIDENCE+'/'+width+'-'+theme+'-egg.png'
    });
    console.log(width,theme,'Gym, spacing, Maps and Move Checker passed');
   }finally{await context.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
