const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const cases=[[360,'dark'],[360,'light'],[412,'dark'],[412,'light'],[1280,'dark'],[1280,'light']];
const id='visual-goals';
const team={id,game:'Black 2',name:'A long team title for mobile geometry',pokemon:[null,null,null,null,null,null]};
async function geometry(page,selectors){
 return Promise.all(selectors.map(selector=>page.locator(selector).boundingBox()));
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,theme] of cases){
   const context=await browser.newContext({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500});
   try{
    await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await context.addInitScript(({id,team,theme})=>{
     if(localStorage.getItem('takdex-v78-state-v1'))return;
     localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:1,revision:1,teams:{[id]:{revision:1,value:team}},plans:{},links:{}}));
     localStorage.setItem('poketact-light',String(theme==='light'));
    },{id,team,theme});
    const page=await context.newPage();page.setDefaultTimeout(12000);await page.goto(origin);
    await page.locator('#addTeam').click();
    assert.equal(await page.locator('#newDialog button:focus').getAttribute('id'),'cancelNew');
    const widths=await page.locator('#newDialog .buttons button').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width));
    assert.ok(Math.max(...widths)-Math.min(...widths)<1);
    await page.locator('#cancelNew').click();
    const plan=page.locator('[data-td41-team-plan="'+id+'"]');
    if(!await plan.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
    await plan.click();
    const [title,reset,deadline]=await geometry(page,['#td41TeamTitle','#td4Seed','#td72Deadline']);
    assert.ok(title.x+title.width<=reset.x&&Math.abs(reset.y-title.y)<3);
    assert.equal(deadline.height,44);
    await page.locator('#td72DeadlineInfo').click();
    const help=page.locator('#td72DeadlineHelp');
    assert.ok(await help.isVisible());
    assert.match(await help.innerText(),/How deadlines work.+During game.+Final.+Changing the deadline never removes/s);
    assert.equal(await help.evaluate(el=>getComputedStyle(el).borderRadius),'6px');
    if(process.env.TD_GOAL_EVIDENCE)await page.screenshot({path:process.env.TD_GOAL_EVIDENCE+'/'+width+'-'+theme+'-deadline.png'});
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.getElementById('td72DeadlineInfo').getAttribute('aria-expanded')==='false');
    await page.locator('#td4Seed').click();
    const destructive=await page.locator('#td78Confirmation [value=accept]').evaluate(el=>{
     const css=getComputedStyle(el);return [css.backgroundColor,css.color,css.borderTopColor];
    });
    assert.equal(destructive[0],'rgba(0, 0, 0, 0)');assert.equal(destructive[1],destructive[2]);
    await page.locator('#td78Confirmation [value=cancel]').click();
    await page.evaluate(()=>takDexMapsV73.open('Black 2','Virbank Complex'));
    await page.locator('#mapsCanvas svg').waitFor();
    for(const full of [false,true]){
     if(full)await page.locator('#mapsFullscreen').click();
     const [input,filter,game]=await geometry(page,['#mapsSearch','#td772MapFilter','#mapsGame']);
     assert.equal(input.height,44);assert.equal(filter.height,44);assert.equal(filter.width,44);
     assert.ok(Math.abs(input.y-filter.y)<1);
     if(full)assert.equal(game,null);
     else assert.ok(game.y+game.height<=input.y&&Math.abs(game.width-(filter.x+filter.width-input.x))<1);
     assert.equal(await page.locator('#td772MapFilter').evaluate(el=>el.classList.contains('selected')),false);
     await page.locator('#td772MapFilter').click();
     const [landmark,clear]=await geometry(page,['#mapsCategory','#td772MapFilterPanel [data-td78-clear-filters]']);
     assert.ok(Math.abs(landmark.y-clear.y)<2);
     await page.locator('#mapsCategory').click();
     await page.locator('dialog[open] [data-value=route]').click();
     await page.locator('#td772MapFilter').click();
     assert.equal(await page.locator('#td772MapFilter').evaluate(el=>el.classList.contains('selected')),true);
     await page.locator('#td772MapFilter').click();
     await page.locator('#td772MapFilterPanel [data-td78-clear-filters]').click();
     assert.equal(await page.locator('#mapsCategory').inputValue(),'all');
     if(process.env.TD_GOAL_EVIDENCE)await page.screenshot({path:process.env.TD_GOAL_EVIDENCE+'/'+width+'-'+theme+'-'+Number(full)+'.png'});
     await page.locator('#td772MapFilter').click();
    }
    console.log('Goal Cycle 1 team, deadline and Maps controls',width,theme,'passed');
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
