const {openSix,openGameTeam}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const id='final-battle';
const team={id,game:'Black 2',name:'Regression Team',pokemon:[{id:499,name:'pignite',level:32,types:['fire','fighting'],ability:'Blaze',moves:[{name:'Flame Charge'},{name:'Arm Thrust'},{name:'Flame Wheel'}]},null,null,null,null,null]};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,theme] of [[360,'dark'],[412,'light'],[1280,'light']]){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.addInitScript(({id,team,theme})=>{
     localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:1,revision:1,teams:{[id]:{revision:1,value:team}},plans:{},links:{}}));
     localStorage.setItem('poketact-light',String(theme==='light'));
    },{id,team,theme});
    await page.goto(origin);page.setDefaultTimeout(14000);
    const tile=page.locator('[data-td74-builder-slot="0"]');
    if(!await tile.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
    await tile.click();
    const settings=page.locator('#td77BuilderBattle');
    await settings.locator(':scope > summary').click();
    assert.equal(await settings.locator('details').count(),0);
    await settings.locator('.td74-stat-field').first().waitFor();
    const positions=await settings.locator('.td74-stat-field').evaluateAll(xs=>xs.map(el=>[el.getBoundingClientRect().x,el.getBoundingClientRect().y]));
    assert.equal(new Set(positions.map(x=>x[0])).size,2);
    const statLabels=await settings.locator('.td76-stat-name').evaluateAll(labels=>labels.map(label=>{
     const range=document.createRange();
     range.selectNode(label.firstChild);
     const name=range.getBoundingClientRect(),base=label.querySelector('.td76-base-stat').getBoundingClientRect();
     return {nameRight:name.right,nameBottom:name.bottom,baseLeft:base.left,baseTop:base.top};
    }));
    for(const label of statLabels){
     assert.ok(label.baseLeft>=label.nameRight&&label.baseTop<label.nameBottom,JSON.stringify(label));
    }
    if(process.env.TD_VISUAL_EVIDENCE&&width===360)await settings.screenshot({path:process.env.TD_VISUAL_EVIDENCE+'/settings.png'});
    assert.equal(await settings.locator('#td2TeamAbility').isVisible(),true);
    const move=page.locator('#moveFields .td-vf-builder-search').first(),icon=move.getByRole('button',{name:'Move Checker'});
    assert.equal((await icon.boundingBox()).width,36);
    assert.equal((await move.locator('input').boundingBox()).height,36);
    assert.equal(await icon.locator('svg circle').count(),1);
    await openSix(page);
    await openGameTeam(page);await page.locator('#planGame').selectOption('Black 2');await page.locator('#planTeam').selectOption(id);await page.locator('#planMode').selectOption('gym');
    await page.locator('#planTrainer').selectOption('Clay');
    const pair=page.locator('#td74Focus .td76-duel-grid');
    await pair.locator('.td76-damage-track').first().waitFor();
    const rows=await pair.evaluate(el=>{
     const cards=[...el.children].slice(2);
     return cards.filter((c,i)=>i%2===0).flatMap((c,i)=>{
      const first=c.querySelector('.td76-damage-track'),second=cards[i*2+1]?.querySelector('.td76-damage-track');
      return first&&second?[[first.getBoundingClientRect().y,second.getBoundingClientRect().y,getComputedStyle(first).backgroundImage]]:[];
     });
    });
    assert.ok(rows.length);
    for(const [a,b,paint] of rows){
     assert.ok(Math.abs(a-b)<1,JSON.stringify(rows));
     assert.equal(paint.includes('rgb(38, 50, 58)'),theme==='dark');
    }
    if(process.env.TD_VISUAL_EVIDENCE&&width===360)await pair.screenshot({path:process.env.TD_VISUAL_EVIDENCE+'/paired-damage.png'});
    const focus=page.locator('#td74Focus .td75-duel-title .td73-poke-link').first();
    await focus.press('Shift+Enter');
    const dialog=page.locator('#td71CompareQuick');
    await dialog.waitFor();
    await dialog.getByRole('button',{name:'Close',exact:true}).click();
    const rank=page.locator('#td74OwnChips button:not(:disabled)').first();
    await rank.press('Shift+Enter');
    assert.equal(await dialog.isVisible(),false);
    await page.evaluate(()=>takDexMapsV73.open('Black 2','Opelucid City'));
    const [map,details]=await Promise.all([page.locator('.td73-map-card').boundingBox(),page.locator('#mapsDetails').boundingBox()]);
    assert.ok(Math.abs(map.x-details.x)<1&&Math.abs(map.width-details.width)<1,[map,details]);
    console.log(width,theme,'Builder settings, paired damage, scoped hold and Map bounds passed');
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
