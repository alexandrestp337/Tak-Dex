const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const {openSix}=require('./battle-navigation-fixture.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18825/';
const id='r2-artwork';
const root='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const sprite=(id,shiny=false)=>root+'other/official-artwork/'+(shiny?'shiny/':'')+id+'.png';
const spark={id:209,name:'Spark',type:'electric',power:65,accuracy:100,damageClass:'physical'};
const team={id,name:'R2 artwork',game:'Black 2',pokemon:[
 {id:523,name:'Zebstrika',types:['electric'],baseStats:{attack:100,'special-attack':80,speed:116},level:35,moves:[spark],saveStats:{pid:9,shiny:true}},
 {id:10009,name:'Rotom Wash',canonicalName:'rotom-wash',types:['electric','water'],baseStats:{attack:65,'special-attack':105,speed:86},level:35,moves:[spark],shiny:false},
 null,null,null,null
]};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  const requests=[];
  await ctx.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin))return route.continue();
   if(url.startsWith(root))return route.fulfill({contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"><circle cx="15" cy="15" r="15" fill="'+(url.includes('shiny/')?'gold':'blue')+'"/></svg>'});
   requests.push(url);return route.abort();
  });
  const page=await ctx.newPage();page.setDefaultTimeout(8000);
  await page.goto(origin);
  await page.evaluate(team=>localStorage.setItem('poketact-teams',JSON.stringify([team])),team);
  await page.reload();
  await page.locator('[data-td71-toggle="'+id+'"]').tap();
  const image=async(locator,url)=>{
   await locator.waitFor({state:'visible'});
   assert.equal(await locator.evaluate(img=>img.dataset.td60Original||img.getAttribute('src')),url);
   await locator.evaluate(img=>img.decode());
  };
  const overview=page.locator('[data-td74-builder-slot="0"] img');
  const section=process.env.TD_R2_CASE;
  if(!section||section==='art'){
   await image(overview,sprite(523,true));
   await image(page.locator('[data-td74-builder-slot="1"] img'),sprite(10009));
  }
  const cdp=await ctx.newCDPSession(page);
  async function swipe(){
   const box=await page.locator('.main-tabs').boundingBox();
   const x=Math.round(box.x+box.width/2),y=Math.round(box.y+18);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-48}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  if(!section||section==='touch'){
   await page.evaluate(()=>{
    window.r2FeedbackOpens=0;
    window.r2Touches=[];
    window.r2Focus=[];
    const feedback=document.getElementById('td7FeedbackDialog'),show=feedback.showModal.bind(feedback);
    feedback.showModal=()=>{r2FeedbackOpens++;show();};
    document.addEventListener('touchend',event=>{if(event.cancelable&&event.target.closest('.main-tabs'))r2Touches.push(event.defaultPrevented);});
    document.addEventListener('focusin',event=>{if(event.target.id==='td78ComparisonSearch')r2Focus.push(event.target.id);});
   });
   for(let i=0;i<3;i++){
    await swipe();await page.locator('#moreTab').tap();
    await page.locator('#morePage').waitFor();
    assert.equal(await page.evaluate(()=>r2FeedbackOpens),0);
    assert.ok(!(await page.locator('#td7FeedbackDialog').isVisible()));
    await page.locator('#teamsTab').tap();
   }
   await swipe();await page.locator('.main-tabs [data-shortcut="move"]').tap();
   const panel=page.locator('#td68MovePage');
   await panel.getByRole('tab',{name:'Comparison'}).tap();
   const field=page.locator('#td78ComparisonSearch');
   await field.tap();await field.pressSequentially('Thunderb');
   await page.evaluate(()=>window.scrollTo({top:160,behavior:'instant'}));
   const y=await page.evaluate(()=>scrollY);
   assert.equal(await field.evaluate(el=>el===document.activeElement),true);
   await page.locator('#teamsTab').tap();
   await swipe();await page.locator('.main-tabs [data-shortcut="move"]').tap();
   await panel.getByRole('tab',{name:'Comparison',selected:true}).waitFor();
   await page.waitForFunction(y=>Math.abs(scrollY-y)<=1,y);
   assert.equal(await field.inputValue(),'Thunderb');
   assert.equal(await field.evaluate(el=>el===document.activeElement),false);
   assert.deepEqual(await page.evaluate(()=>r2Focus),['td78ComparisonSearch']);
   await field.tap();
   assert.equal(await field.evaluate(el=>el===document.activeElement),true);
   await swipe();await page.locator('#moreTab').tap();
   const feedback=page.locator('#td7FeedbackOpen');
   await feedback.tap();await page.locator('#td7FeedbackDialog').waitFor();
   assert.equal(await page.evaluate(()=>r2FeedbackOpens),1);
   assert.ok(!requests.some(url=>url.includes('formspree')));
   assert.equal(ctx.pages().length,1);
   await page.locator('#td7FeedbackClose').tap();
   const captured=await page.evaluate(()=>r2Touches);
   console.log('More and comparison touch flows, feedback only on intentional tap, nav touchend prevented:',captured);
   assert.ok(captured.length&&captured.every(Boolean),'Navigation touch release must cancel compatibility events');
  }
  if(section&&section!=='art')return;
  await page.locator('#teamsTab').tap();
  await page.locator('[data-td74-builder-slot="0"]').tap();
  await image(page.locator('#pokePreview img'),sprite(523,true));
  await page.locator('#battleTab').tap();
  const opponent={id:531,name:'Audino',types:['normal'],baseStats:{defense:86,'special-defense':86,speed:50}};
  await page.evaluate(opp=>{foe=opp;showBattle();},opponent);
  await image(page.locator('#td76BattleStrip [data-td3-battle-slot="0"] img'),sprite(523,true));
  await image(page.locator('#matchups .td77-duel-side-own img'),sprite(523,true));
  await image(page.locator('#matchups .td77-duel-side-opp img'),sprite(531));
  await page.locator('#doubleMode').tap();
  await page.evaluate(opp=>{foe=opp;foe2={...opp,id:510,name:'Liepard',types:['dark']};showBattle();},opponent);
  await image(page.locator('#td76BattleStrip [data-td3-battle-slot="0"] img'),sprite(523,true));
  await image(page.locator('.td-ux-pair-choice').first().locator('img').first(),sprite(523,true));
  await image(page.getByRole('button',{name:'Open Zebstrika in Pokédex'}).first().locator('img'),sprite(523,true));
  await openSix(page);
  await image(page.locator('#td74OwnChips [data-td74-i="0"] img'),sprite(523,true));
  await page.locator('#teamsTab').tap();
  await page.locator('[data-td41-team-plan="'+id+'"]').tap();
  await page.locator('#td4Seed').tap();
  await page.getByRole('dialog').getByRole('button',{name:'Reset',exact:true}).tap();
  await image(page.locator('#td4Slots [data-td4-slot="0"] img').first(),sprite(523,true));
  await swipe();await page.locator('.main-tabs [data-shortcut="move"]').tap();
  const comparison=page.locator('#td68MovePage').getByRole('tab',{name:'Comparison'});
  if(await comparison.getAttribute('aria-selected')!=='true')await comparison.tap();
  await image(page.locator('[data-td78-comparison-slot="0"] img'),sprite(523,true));
  await image(page.locator('[data-td78-comparison-slot="1"] img'),sprite(10009));
  console.log('Owned shiny and form-specific normal artwork match across Team, editor, Battle, 6v6, Planner and Comparison');
  for(const [sequence,pid,shiny] of [[7,523,false],[8,0x4000,true]]){
   const bytes=makeSave(23,sequence,35,{mask:4},[{species:523,form:0,pid,ability:78,moves:[209]}]).toString('base64');
   assert.equal(await page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({
    teamId:id,bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))
   }),{id,bytes}),'updated');
   await image(page.locator('[data-td78-comparison-slot="0"] img'),sprite(523,shiny));
  }
  console.log('Read-only save refresh updates Comparison from shiny to normal and back to shiny');
  await ctx.close();

  const offline=await browser.newContext({viewport:{width:360,height:800}});
  await offline.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const cached=await offline.newPage();
  await cached.goto(origin);
  await cached.evaluate(async ({team,shiny,normal,form})=>{
   localStorage.setItem('poketact-teams',JSON.stringify([team]));
   const cache=await caches.open('takdex-artwork-runtime-v74-dev71');
   const picture=new Response('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="navy"/></svg>',{headers:{'Content-Type':'image/svg+xml'}});
   for(const url of [shiny,normal,form])await cache.put(url,picture.clone());
   await navigator.serviceWorker.ready;
  },{team,shiny:sprite(523,true),normal:sprite(523),form:sprite(10009)});
  await cached.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await offline.setOffline(true);
  async function checkCached(expected){
   await cached.reload();
   const header=cached.locator('[data-td71-toggle="'+id+'"]');
   if(await header.getAttribute('aria-expanded')!=='true')await header.click();
   const image=cached.locator('[data-td74-builder-slot="0"] img');
   await cached.waitForFunction(url=>{
    const el=document.querySelector('[data-td74-builder-slot="0"] img');
    return el?.naturalWidth===20&&(el.dataset.td60Original||el.getAttribute('src'))===url;
   },expected);
   await image.evaluate(img=>img.decode());
  }
  await checkCached(sprite(523,true));
  await cached.evaluate(async url=>(await caches.open('takdex-artwork-runtime-v74-dev71')).delete(url),sprite(523,true));
  await checkCached(sprite(523));
  await cached.locator('#battleTab').click();
  const battleArt=cached.locator('#td76BattleStrip [data-td3-battle-slot="0"] img');
  await cached.waitForFunction(url=>{
   const img=document.querySelector('#td76BattleStrip [data-td3-battle-slot="0"] img');
   return img?.naturalWidth===20&&(img.dataset.td60Original||img.getAttribute('src'))===url;
  },sprite(523));
  await image(battleArt,sprite(523));
  console.log('Offline worker reload renders cached shiny artwork; a missing shiny falls back consistently to cached normal art');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
