const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright-core');
const url=process.argv[2]||'http://127.0.0.1:8930/';
const evidence=process.argv[3];
const artworkFixture=process.argv[4];
const planKey='takdex-v74-playthrough-plans';
const stateKey='takdex-v78-state-v1';
const move=name=>({move:name,purpose:'keep'});
const teams=[
 {id:'hoenn-pair',name:'Legacy plan',game:'Black 2',pokemon:[
  {id:54,name:'psyduck',types:['water'],level:19,moves:[{name:'Water Gun'}]},
  {id:522,name:'blitzle',types:['electric'],level:20,moves:[{name:'Spark'}]}
 ],saveLink:{progression:{badgeCount:2}}},
 {id:'kalos-egg',name:'Kalos Egg',game:'X',pokemon:[{id:656,name:'froakie',types:['water'],level:12,moves:[{name:'Pound'}]}]},
];
const base={id:54,name:'psyduck',image:'blob:https://old-preview.invalid/psyduck',types:['water'],originName:'psyduck',
 originSlot:0,duringMoves:[move('water-gun')],plannedMoves:[move('water-gun')],duringManualSlots:[true],finalManualSlots:[true]};
const final={...base,id:55,name:'golduck',image:'blob:https://old-preview.invalid/golduck',plannedMoves:[move('surf')]};
const plans={
 'Black 2:hoenn-pair':{game:'Black 2',deadline:'pre-league',mode:'final',slots:[final,{
  id:523,name:'zebstrika',types:['electric'],originName:'blitzle',originSlot:1,
  duringTargetId:522,duringSpecies:'blitzle',duringMoves:[move('spark')],plannedMoves:[move('hyper-beam')],
  duringManualSlots:[true],finalManualSlots:[true]
 }],independentSlots:{0:{during:base}}},
 'X:kalos-egg':{game:'X',deadline:'pre-league',mode:'final',slots:[{
  id:656,name:'froakie',types:['water'],originName:'froakie',originSlot:0,
  plannedMoves:[move('camouflage')],finalManualSlots:[true]
 }]}
};
async function open(page,id){
 await page.locator('#teamsTab').click();
 const launch=page.locator('[data-td41-team-plan="'+id+'"]');
 if(!await launch.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
 await launch.click();
 await page.locator('#td4TeamPlannerPage').waitFor();
}
const tile=(page,i)=>page.locator('#td4Slots [data-td4-slot="'+i+'"]');
const snap=(page,name)=>evidence&&page.screenshot({path:path.join(evidence,name+'.png')});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,light] of [[360,false],[360,true],[412,false],[412,true]]){
   const context=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   try{
    const page=await context.newPage();
    if(artworkFixture)await page.route(/sprites\/pokemon\/(?:other\/official-artwork\/)?(54|55)\.png$/,route=>{
     const url=new URL(route.request().url()).pathname,name=url.split('/').at(-1);
     return route.fulfill({path:path.join(artworkFixture,url.includes('official-artwork')?'official':'sprite',name),contentType:'image/png'});
    });
    await page.addInitScript(({plans,teams,stateKey,planKey,light})=>{
     if(!localStorage.getItem(stateKey)){
      localStorage.setItem(planKey,JSON.stringify(plans));
      localStorage.setItem('poketact-teams',JSON.stringify(teams));
     }
     if(light)document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('light'),{once:true});
    },{plans,teams,stateKey,planKey,light});
    await page.goto(url);
    await open(page,'hoenn-pair');
    const active=tile(page,0);
    await active.locator('.td772-stage').last().waitFor();
    await page.waitForFunction(()=>[...document.querySelectorAll('#td4Slots [data-td4-slot="0"] .td772-stage img')]
     .filter(img=>/\/(54|55)\.png$/.test(img.src)&&img.complete&&img.naturalWidth>0).length===2);
    const artwork=()=>active.locator('.td772-stage img').evaluateAll(rows=>rows.map(img=>img.src));
    let images=await artwork();
    assert.equal(images.length,2);
    assert.match(images[0],/\/54\.png$/);
    assert.match(images[1],/\/55\.png$/);
    await active.locator('.td774-evolution-arrow small').filter({hasText:/Lv\. 33/}).waitFor();
    const modes=page.locator('#td77MoveViews');
    await modes.getByRole('tab',{name:'During game'}).tap();
    assert.deepEqual((await artwork()).map(src=>src.split('/').at(-1)),['54.png','55.png']);
    await snap(page,'legacy-plan-'+width+'-'+light);
    const position=await active.boundingBox(),session=await context.newCDPSession(page);
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:position.x+position.width/2,y:position.y+position.height/2}]});
    await page.waitForTimeout(650);
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await session.detach();
    const actions=page.locator('dialog[open]').filter({hasText:/Pokédex|Compare/});
    await actions.waitFor();
    await page.keyboard.press('Escape');
    await actions.waitFor({state:'hidden'});
    await tile(page,1).tap();
    const moveButton=page.locator('#td41MoveSlots [data-td78-open-move]').first();
    await moveButton.tap();
    const results=page.locator('.td78-move-results:visible');
    const moveName=results.locator('.td78-suggestion-name').first();
    await moveName.waitFor();
    const label=await moveName.innerText();
    const rect=await moveName.boundingBox();
    const touch=await context.newCDPSession(page);
    const point={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await page.waitForTimeout(650);
    assert.equal(await moveName.innerText(),label);
    assert.equal(await moveName.evaluate(button=>getComputedStyle(button).backgroundColor),'rgba(0, 0, 0, 0)');
    if(evidence)await results.screenshot({path:path.join(evidence,'move-held-'+width+'-'+light+'.png')});
    for(let n=1;n<=5;n++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,y:point.y-n*18}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await touch.detach();
    assert.ok(await results.isVisible());
    assert.ok(!await page.locator('#td68MovePage').isVisible());
    assert.equal(await moveName.innerText(),label);
    await moveName.tap();
    await page.locator('#td68MoveResult .td64-move-back').tap();
    await results.waitFor();
    await page.locator('#td41MoveSlots input[data-td45-move]:visible').fill('giga impact');
    const late=page.locator('.td79-move-choice').filter({hasText:/Giga Impact/});
    const lateRoute=late.locator('.td62-move-timing summary');
    await lateRoute.filter({hasText:/Zebstrika.*TM68/}).waitFor();
    assert.match(await lateRoute.getAttribute('class'),/td63-danger/);
    await lateRoute.tap();
    await late.getByText(/Evolve to Zebstrika/).waitFor();
    await snap(page,'later-form-'+width+'-'+light);
    await modes.getByRole('tab',{name:'Final'}).tap();
    const deadline=page.locator('#td72Deadline');
    if(evidence)await deadline.screenshot({path:path.join(evidence,'deadline-trigger-'+width+'-'+light+'.png')});
    if(process.env.TAKDEX_DEV73){
     const style=await deadline.evaluate(el=>{const css=getComputedStyle(el);return [el.offsetHeight,css.borderRadius,css.fontWeight,css.fontSize,css.backgroundColor];});
     assert.deepEqual(style,[44,'9px','400','14.4px',light?'rgb(246, 243, 243)':'rgb(12, 14, 18)']);
    }
    await deadline.tap();
    const deadlines=page.locator('#td72DeadlineDialog');
    await deadlines.waitFor();
    assert.equal(await deadlines.locator('[aria-pressed=true]').count(),1);
    await snap(page,'deadline-'+width+'-'+light);
    await deadlines.locator('[data-value="badge-4"]').tap();
    const finalMove=page.locator('#td41MoveSlots .td62-move-timing').filter({has:page.locator('summary').getByText('TM15',{exact:true})});
    await finalMove.locator('summary.td63-danger').waitFor();
    if(evidence)await finalMove.screenshot({path:path.join(evidence,'final-too-early-'+width+'-'+light+'.png')});
    await page.locator('#td72Deadline').tap();
    await deadlines.locator('[data-value="badge-4"]').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#td77Availability').inputValue(),'badge-6');
    await finalMove.locator('summary:not(.td63-danger)').waitFor();
    if(evidence)await finalMove.screenshot({path:path.join(evidence,'final-deadline-'+width+'-'+light+'.png')});
    await page.locator('#td4Back').tap();
    await open(page,'kalos-egg');
    await modes.getByRole('tab',{name:'Final'}).tap();
    await tile(page,0).tap();
    const egg=page.locator('#td41MoveSlots .td62-move-timing').filter({has:page.locator('summary').getByText('Egg move',{exact:true})});
    await egg.locator('summary').waitFor();
    assert.equal(await egg.getAttribute('open'),null);
    await egg.locator('summary').tap();
    await egg.getByText(/male Stunfisk.*new offspring/i).waitFor();
    assert.match(await egg.innerText(),/Route 7.*Day Care.*Route 14.*Surf/s);
    await snap(page,'egg-acq-'+width+'-'+light);
    const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).plans['Black 2:hoenn-pair'].value,stateKey);
    assert.equal(saved.slots[0].plannedMoves[0].move,'surf');
    assert.equal(saved.independentSlots[0].during.duringMoves[0].move,'water-gun');
    console.log(width,light?'light':'dark','migration artwork, contextual touch, later evolution and Egg acquisition passed');
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
