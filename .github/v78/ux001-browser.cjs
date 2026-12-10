const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const {dragNavigation,openMore,openSix}=require('./battle-navigation-fixture.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const id='ux-fixture';
const destinations={team:'teamsPage',battle:'battlePage',dex:'dexPage',map:'mapsPage',move:'td68MovePage',type:'typeCheckerPage',planner:'td4TeamPlannerPage',more:'morePage'};
const defaults=['team','battle','dex','map','move','type','planner','more'];
const masks=[['Black 2',23,'Roxie'],['White 2',22,'Roxie'],['Black',21,'Lenora'],['White',20,'Lenora']];
const stats={hp:70,attack:90,defense:110,'special-attack':60,'special-defense':75,speed:95};
const team=(name,game)=>({id:name,name,game,pokemon:[{id:330,name:'Flygon',types:['ground','dragon'],level:61,baseStats:stats,ability:'levitate',moves:['Earth Power','Dragon Pulse','Crunch','Fly'].map(name=>({name}))},null,null,null,null,null]});

const sprites=new Map();
async function fixture(browser,width=412,light=false,order=null,game='Black 2'){
 const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
 page.setDefaultTimeout(9000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(origin))return route.continue();
  const trainerArt=/^https:\/\/play\.pokemonshowdown\.com\/sprites\/trainers\/[a-z0-9-]+\.png$/.test(url);
  if(!trainerArt&&(!process.env.TD_UX_EVIDENCE||!/^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/.*\.png$/.test(url)))return route.abort();
  try{
   if(!sprites.has(url))sprites.set(url,execFileSync('curl',['-fsSL','--max-time','7',url],{maxBuffer:1024*1024}));
   await route.fulfill({contentType:'image/png',body:sprites.get(url)});
  }catch{await route.abort();}
 });
 await page.addInitScript(({teams,id,light,order})=>{
  if(!localStorage.getItem('takdex-v78-state-v1')){
   localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams:Object.fromEntries(teams.map(value=>[value.id,{value,revision:1}])),plans:{},links:{}}));
   localStorage.setItem('takdex-v71-active-team',id);
   if(order)localStorage.setItem('takdex-navigation-shortcuts',JSON.stringify(order));
   localStorage.setItem('poketact-light',String(light));
  }
 },{id,light,order,teams:[team(id,game),team('other',game)]});
 await page.goto(origin);
 return {page,errors};
}
async function evidence(page,name,width,light){
 if(process.env.TD_UX_EVIDENCE&&width===412)await page.screenshot({path:process.env.TD_UX_EVIDENCE+'/after-'+name+(light?'-light':'-dark')+'.jpg',quality:58});
}
async function geometry(browser,width,light){
 const {page,errors}=await fixture(browser,width,light);
 try{
  const one=id=>page.locator('#'+id);
  const nav=page.locator('nav.main-tabs');
  assert.equal((await nav.boundingBox()).height,78);
  const battleIcon=one('battleTab').locator('.td-ux-nav-icon');
  assert.equal((await battleIcon.boundingBox()).width,40);
  assert.equal((await one('teamsTab').locator('.td-ux-nav-icon').boundingBox()).height,40);
  assert.equal((await one('dexTab').locator('.td-ux-nav-icon').boundingBox()).height,34);
  const masks=await nav.locator('[data-icon]').evaluateAll(els=>els.map(el=>getComputedStyle(el).maskImage));
  assert.equal(masks.length,8);
  assert.ok(masks.every(mask=>/-r7\.png/.test(mask)));
  const navBox=await nav.boundingBox();
  await page.mouse.click(navBox.width/2,navBox.y+3);
  assert.equal(await one('moreTab').isVisible(),false);
  await one('battleTab').click();
  const tabSizes=await one('battleModes').locator('button').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().width));
  assert.ok(Math.max(...tabSizes)-Math.min(...tabSizes)<.03);
  await page.evaluate(async({stats})=>{
   const moveNames=['earth-power','dragon-pulse','crunch','fly'];
   const moves=await Promise.all(moveNames.map(async name=>({...moveGenerationData(await api('move/'+name),5,'Black 2'),name:pretty(name)})));
   current.pokemon=[
    {...current.pokemon[0],moves},
    {...current.pokemon[0],name:'Zoroark',id:571,types:['dark'],moves:moves.slice(1)},
    {...current.pokemon[0],name:'Beartic',id:614,types:['ice'],moves:moves.slice(0,3)},
    {...current.pokemon[0],name:'Sawsbuck',id:586,types:['normal','grass'],moves:moves.slice(1)}
   ];
   foe={id:452,name:'Drapion',types:['poison','dark'],baseStats:stats};
   $('foeInput').value='Drapion draft';showBattle();
  },{stats});
  const gap=()=>page.evaluate(()=>document.querySelector('#battleOpponents').getBoundingClientRect().top-document.querySelector('#td76BattleStrip').getBoundingClientRect().bottom);
  const singleSearchGap=await gap();
  const single=one('matchups').locator('.td76-move-card').first();
  assert.equal(await single.locator('.td76-move-metrics').isVisible(),true);
  assert.equal(await single.locator('.td76-move-expand').count(),0);
  const title=await single.locator('.td76-move-head').boundingBox();
  const badge=await single.locator('.pill').boundingBox();
  assert.ok(badge.x+badge.width<=title.x+title.width+.1&&Math.abs(badge.y-title.y)<1);
  await single.evaluate(el=>el.scrollIntoView({block:'center'}));
  await evidence(page,'single',width,light);
  const beforeBadge=await page.evaluate(()=>scrollY);
  await single.locator('[data-td14-type-mode="offense"]').click();
  assert.equal(await one('typeCheckGame').inputValue(),'Black 2');
  assert.equal(await one('typeCheckGrid').locator('[aria-pressed="true"]').count(),1);
  assert.match(await page.locator(':focus').innerText(),/Offensive matchups/);
  await one('backTypeChecker').click();
  assert.equal(await one('matchups').isVisible(),true);
  await page.waitForFunction(position=>Math.abs(scrollY-position)<=1,beforeBadge);
  assert.match(await single.locator('.td76-move-metrics').innerText(),/PWR.*ACC/s);
  await evidence(page,'single-expanded',width,light);
  const remembered=await page.evaluate(()=>{window.scrollTo(0,185);return scrollY;});
  assert.ok(remembered>0);
  await one('moreTab').isVisible().then(visible=>assert.equal(visible,false));
  await openMore(page);
  assert.equal(await one('morePage').locator('#openPlanner').count(),0);
  await one('battleTab').click();
  await page.waitForFunction(position=>scrollY===position,remembered);
  assert.equal(await one('foeInput').inputValue(),'Drapion draft');
  assert.equal(await single.locator('.td76-move-metrics').isVisible(),true);
  await one('td76BattleStrip').locator('[data-td3-battle-slot="3"]').click();
  await page.evaluate(()=>showBattle());
  assert.equal(await one('td76BattleStrip').locator('.active').getAttribute('data-td3-battle-slot'),'3');
  await page.evaluate(async()=>td76ChooseQuickOpponent('swanna',1,'Black 2'));
  assert.equal(await one('td76BattleStrip').locator('.active.td74-crowned').count(),1);
  await page.evaluate(async()=>{await td76ChooseQuickOpponent('drapion',1,'Black 2');$('foeInput').value='Drapion draft';});
  assert.equal(await one('td76BattleStrip').locator('.active.td74-crowned').count(),1);
  await single.locator('.td76-move-link').click();
  await one('td68MovePage').waitFor();
  await one('td68MovePage').getByRole('button',{name:'← Back'}).click();
  assert.equal(await single.locator('.td76-move-metrics').isVisible(),true);
  assert.equal(await one('foeInput').evaluate(el=>el===document.activeElement),false);

  await one('doubleMode').click();
  assert.ok(Math.abs(await gap()-singleSearchGap)<1,[await gap(),singleSearchGap]);
  assert.equal(await one('foeInput').inputValue(),'');
  await page.evaluate(stats=>{
   foe={id:561,name:'Sigilyph',types:['psychic','flying'],baseStats:stats};
   foe2={id:450,name:'Hippowdon',types:['ground'],baseStats:stats};
   $('foeInput').value='Sigilyph';$('foeInput2').value='Hippowdon';showBattle();
  },stats);
  assert.equal(await page.locator('.td-ux-pair-choice').count(),3);
  assert.equal(await page.locator('.td-ux-assignment').count(),2);
  assert.equal(await one('td76BattleStrip').locator('[aria-pressed=true]').count(),2);
  const pair=page.locator('.td-ux-assignment').first();
  const row=pair.locator('.td-ux-move-row').first();
  const firstRows=await row.locator('.td76-move-card').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()));
  assert.equal(firstRows[0].y,firstRows[1].y);
  assert.equal(firstRows[0].height,firstRows[1].height);
  assert.equal(await row.locator('.td76-move-expand').count(),0);
  assert.equal(await row.locator('.td76-move-metrics:visible').count(),2);
  if(process.env.TD_UX_EVIDENCE&&width===412)await page.waitForFunction(()=>
   [...document.querySelectorAll('.td-ux-recommended img,.td-ux-combatant-art img')].every(img=>img.naturalWidth>0&&img.src.includes('/official-artwork/')));
  await pair.evaluate(el=>el.scrollIntoView({block:'center'}));await evidence(page,'double',width,light);
  await pair.locator('summary').click();
  assert.equal(await row.locator('.td76-move-metrics:visible').count(),2);
  assert.equal(await page.locator('.td-ux-assignment').nth(1).locator('.td76-move-metrics:visible').count(),2);
  await evidence(page,'double-expanded',width,light);
  assert.equal(await pair.locator('.td-ux-move-row:visible').count(),4);
  await row.locator('.td76-move-summary').last().click();
  assert.equal(await pair.locator('.td-ux-move-row:visible').count(),4);
  await pair.locator('summary').click();
  assert.equal(await pair.locator('.td-ux-move-row:visible').count(),1);
  await pair.locator('summary').click();
  await pair.locator('.td76-move-metrics:visible').first().waitFor();
  assert.equal(await pair.locator('.td-ux-move-row:visible').count(),4);
  assert.equal(await page.locator('.td-ux-combatant-art').count(),8);
  assert.equal(await page.locator('.td-ux-double-identity strong button').count(),0);
  assert.equal((await page.locator('.td-ux-pair-choice img').first().boundingBox()).height,47);
  assert.equal((await page.locator('.td-ux-combatant-art img').first().boundingBox()).height,43);
  const positions=await page.locator('.td-ux-double-identity').evaluateAll(els=>els.map(el=>{
   const a=el.children[0].getBoundingClientRect(),vs=el.children[1].getBoundingClientRect(),b=el.children[2].getBoundingClientRect();
   return [a.right,vs.left,vs.right,b.left];
  }));
  for(const [left,vsStart,vsEnd,right] of positions)assert.ok(left<=vsStart&&vsEnd<=right);
  await evidence(page,'double-more',width,light);
  await one('singleMode').click();
  assert.equal(await one('foeInput').inputValue(),'Drapion draft');
  await one('doubleMode').click();
  assert.equal(await one('foeInput2').inputValue(),'Hippowdon');
  assert.equal(await pair.locator('.td-ux-move-row:visible').count(),4);
  assert.equal(await row.locator('.td76-move-metrics:visible').count(),2);
  await one('td76BattleStrip').locator('[data-td3-battle-slot="2"]').click();
  await one('td76BattleStrip').locator('[data-td3-battle-slot="3"]').click();
  assert.deepEqual(await one('td76BattleStrip').locator('[aria-pressed=true]').evaluateAll(els=>els.map(el=>el.dataset.td3BattleSlot)),['2','3']);
  await one('singleMode').click();await one('doubleMode').click();
  assert.deepEqual(await one('td76BattleStrip').locator('[aria-pressed=true]').evaluateAll(els=>els.map(el=>el.dataset.td3BattleSlot)),['2','3']);

  await openSix(page);
  assert.equal(await one('battleGameTeam').evaluate(el=>el.open),false);
  await one('planMode').selectOption('elite');
  const league=one('td14LeagueTrainers');
  assert.equal(await league.locator('button').count(),5);
  await page.waitForFunction(()=>[...document.querySelectorAll('#td14LeagueTrainers img')].every(img=>img.naturalWidth>0));
  const widths=await league.locator('button').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().width));
  assert.ok(Math.max(...widths)-Math.min(...widths)<1);
  await league.getByRole('button',{name:'Iris'}).click();
  assert.equal(await one('planTrainer').inputValue(),'Iris');
  assert.equal(await league.locator('[aria-pressed="true"]').innerText(),'Iris');
  await one('planMode').selectOption('gym');await one('planTrainer').selectOption('Marlon');
  await one('td74OppChips').getByRole('button',{name:'Carracosta'}).click();
  await one('td74Focus').locator('.td76-move-card').first().waitFor();
  assert.equal(await one('td74Focus').locator('.td76-move-score strong').count(),0);
  await evidence(page,'six-setup',width,light);
  await one('td74Focus').scrollIntoViewIfNeeded();await evidence(page,'six',width,light);
  assert.equal(await one('td74Focus').locator('.td76-move-expand').count(),0);
  await evidence(page,'six-expanded',width,light);
  await one('singleMode').click();await openSix(page);
  assert.equal(await one('planTrainer').inputValue(),'Marlon');
  assert.ok(await one('td74Focus').locator('.td76-move-metrics:visible').count()>1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);

  await dragNavigation(page,'up');
  assert.equal(await one('moreTab').isVisible(),true);
  const indicator=await nav.evaluate(bar=>{
   const active=bar.querySelector('button.selected');
   return active.getBoundingClientRect().top+parseFloat(getComputedStyle(active,'::before').top)-bar.getBoundingClientRect().top;
  });
  assert.equal(indicator,69);
  await evidence(page,'nav-expanded',width,light);
  await dragNavigation(page,'down');
  assert.equal(await one('moreTab').isVisible(),false);
  await openMore(page);
  await one('customization').locator(':scope > summary').click();
  const theme=one('moreTheme');
  await theme.hover();
  const style=el=>{const s=getComputedStyle(el);return [el.offsetHeight,s.font,s.padding,s.backgroundColor,s.borderColor];};
  const before=await theme.evaluate(style);
  assert.deepEqual(before.slice(0,3),[44,'750 13.3333px / 16.6667px Arial','10px 16px']);
  assert.deepEqual(before.slice(3),light?['rgb(243, 238, 238)','rgb(217, 210, 212)']:['rgb(36, 38, 44)','rgb(53, 57, 66)']);
  await one('customization').evaluate(el=>el.scrollIntoView({block:'center'}));
  await evidence(page,'customization',width,light);
  await one('navigationSettings').locator(':scope > summary').click();
  const lock=one('navigationEditor').locator('.td-ux-nav-editor [data-shortcut=more]');
  assert.equal(await lock.isDisabled(),true);
  assert.equal((await lock.boundingBox()).height,74);
  await one('navigationSettings').evaluate(el=>el.scrollIntoView({block:'center'}));
  await evidence(page,'nav-settings',width,light);
  const maps=one('navigationEditor').locator('.td-ux-nav-editor [data-shortcut=map]');
  await maps.hover();await page.mouse.down();await page.waitForTimeout(500);await page.mouse.up();
  await one('navigationEditor').locator('.td-ux-nav-choices [data-shortcut=dex]').click();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('takdex-navigation-shortcuts')).slice(2,4)),['map','dex']);
  await page.reload();assert.equal(await nav.locator('.td-ux-nav-primary button').nth(2).getAttribute('data-shortcut'),'map');
  await openMore(page);await one('customization').locator(':scope > summary').click();await one('navigationSettings').locator(':scope > summary').click();
  assert.equal(await one('navigationEditor').getByRole('button',{name:'Reset shortcuts'}).count(),0);
  assert.equal(await nav.locator('.td-ux-nav-primary button').nth(2).getAttribute('data-shortcut'),'map');
  await theme.click();
  assert.equal(await page.evaluate(()=>document.body.classList.contains('light')),!light);
  assert.deepEqual(errors,[]);
  console.log(width,light?'light':'dark','geometry, paired rows, contextual return, customization and persistence passed');
 }finally{await page.close();}
}
async function progression(browser,game,version,next){
 const {page,errors}=await fixture(browser,412,false,null,game);
 try{
  const choose=selector=>page.locator(selector);
  await openSix(page);
  const sync=(sequence,mask,teamId=id,opts={})=>{
   const bytes=makeSave(version,sequence,35,{mask,difficulty:'Normal'},[{species:196,pid:196,ability:28,item:0,moves:[94]}]).toString('base64');
   return page.evaluate(({teamId,bytes,opts})=>takDexSaveSync.synchronize({teamId,...opts,bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))}),{teamId,bytes,opts});
  };
  assert.equal(await sync(20,0),'updated');
  await choose('#planMode').selectOption('gym');
  const before=await choose('#planTrainer').inputValue();
  assert.equal(await sync(21,1),'updated');
  assert.equal(await choose('#planTrainer').inputValue(),next);
  await choose('#planTrainer').selectOption(before);
  await sync(22,1);
  assert.equal(await choose('#planTrainer').inputValue(),before);
  await sync(18,0);
  assert.equal(await choose('#planTrainer').inputValue(),before);
  await sync(23,5);
  assert.equal(await choose('#planTrainer').inputValue(),before);
  await sync(20,0,'other');await sync(21,1,'other');
  assert.equal(await choose('#planTrainer').inputValue(),before);
  await sync(24,63); // the preceding out-of-order badge observation must not drive selection
  await sync(25,127);await sync(26,255);
  assert.equal(await choose('#planMode').inputValue(),'elite');
  assert.equal(await choose('#planVersion').inputValue(),'v1');
  assert.equal(await choose('#planTrainer').inputValue(),await choose('#planTrainer option').first().getAttribute('value'));
  assert.deepEqual(errors,[]);
  console.log(game,'raw verified badge advance, repeat/rollback, non-prefix/no cross-team and League passed');
 }finally{await page.close();}
}
async function touchRoute(browser){
 const {page,errors}=await fixture(browser);
 try{
  const session=await page.context().newCDPSession(page);
  const box=await page.locator('.main-tabs').boundingBox();
  const x=Math.round(box.width/2),y=Math.round(box.y+20);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let delta=10;delta<=50;delta+=10)
   await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-delta}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.locator('#moreTab').waitFor();
  assert.equal(await page.locator('#teamsPage').isVisible(),true);
  const more=await page.locator('#moreTab').boundingBox();
  const touchPoints=[{x:Math.round(more.x+more.width/2),y:Math.round(more.y+more.height/2)}];
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.locator('#morePage').waitFor();
  assert.equal(await page.locator('#moreTab').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('Chromium emulated touch opens the shortcut row by drag without navigating, then collapses after actual activation');
 }finally{await page.close();}
}
async function routes(browser){
 const orders=[defaults,['move','type','planner','map','team','battle','dex','more'],['team','battle','dex','move','map','type','planner','more']];
 const exercised=new Set();
 for(const order of orders){
  const {page,errors}=await fixture(browser,412,false,order);
  try{
   for(const [i,name] of order.entries()){
    if(name==='more')continue;
    const secondary=i>=4;
    if(exercised.has(name+secondary))continue;
    if(secondary)await dragNavigation(page,'up');
    await page.locator('.main-tabs [data-shortcut="'+name+'"]').click();
    await page.locator('#'+destinations[name]).waitFor();
    await page.waitForFunction(name=>document.querySelector('.main-tabs [data-shortcut="'+name+'"]').getAttribute('aria-current')==='page',name);
    assert.equal(await page.locator('.main-tabs .td-ux-nav-secondary').isVisible(),false);
    exercised.add(name+secondary);
   }
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 assert.equal(exercised.size,14);
 console.log('All seven real gameplay destinations worked from both rows');
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  if(process.env.TD_UX_ONLY==='touch'){await touchRoute(browser);return;}
  if(process.env.TD_UX_ONLY!=='progress')for(const width of [360,412,1280])for(const light of [false,true])await geometry(browser,width,light);
  if(process.env.TD_UX_ONLY!=='geometry'){
   for(const args of masks)await progression(browser,...args);
   await routes(browser);
   await touchRoute(browser);
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
