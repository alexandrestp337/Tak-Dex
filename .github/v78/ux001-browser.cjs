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
async function sharedMoveStyles(locator,light){
 const cards=await locator.evaluateAll(elements=>elements.map(element=>{
  const style=getComputedStyle(element),metrics=getComputedStyle(element.querySelector('.td76-move-metrics'));
  const tone=['safe','danger','neutral'].find(value=>element.classList.contains('td74-effect-'+value));
  return [tone,style.borderLeftWidth,style.borderLeftColor,metrics.fontSize,metrics.lineHeight,style.borderRadius];
 }));
 assert.ok(cards.length);
 for(const [tone,width,color] of cards){
  if(tone==='safe')assert.deepEqual([width,color],['3px',light?'rgb(22, 107, 68)':'rgb(87, 202, 146)']);
  if(tone==='danger')assert.deepEqual([width,color],['3px',light?'rgb(170, 23, 57)':'rgb(255, 113, 131)']);
  if(tone==='neutral')assert.equal(width,'1px');
 }
 assert.equal(new Set(cards.map(card=>card.slice(3).join('|'))).size,1);
 return cards[0].slice(3);
}
async function unsavedFocus(browser,width,light){
 const {page,errors}=await fixture(browser,width,light);
 try{
  const tile=page.locator(`[data-td74-builder-team="${id}"][data-td74-builder-slot="0"]`);
  if(!await tile.isVisible())await page.locator(`[data-td71-toggle="${id}"]`).tap();
  await tile.tap();
  const nickname=page.locator('#pokeNickname'),dialog=page.locator('#td71UnsavedPokemon');
  await nickname.fill('Draft name');
  await tile.tap();
  await dialog.waitFor();
  assert.equal(await dialog.evaluate(el=>document.activeElement===el),true);
  await dialog.getByRole('button',{name:'Cancel'}).tap();
  assert.equal(await nickname.inputValue(),'Draft name');
  await dialog.waitFor({state:'hidden'});
  await tile.press('Space');
  await dialog.waitFor();
  const keyboard=await dialog.locator('[value=cancel]').evaluate(el=>{
   const style=getComputedStyle(el);
   return [el===document.activeElement,el.matches(':focus-visible'),style.outlineOffset];
  });
  assert.deepEqual(keyboard,[true,true,'-2px']);
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  assert.equal(await nickname.inputValue(),'Draft name');
  await tile.tap();
  await dialog.getByRole('button',{name:'Discard'}).tap();
  await tile.and(page.locator('[aria-expanded="false"]')).waitFor();
  await tile.tap();
  assert.equal(await nickname.inputValue(),'');
  await nickname.fill('Saved name');
  await tile.tap();
  await dialog.getByRole('button',{name:'Save'}).tap();
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('takdex-v78-state-v1')).teams[id].value.pokemon[0].nickname==='Saved name',id);
  assert.deepEqual(errors,[]);
  console.log(width,light?'light':'dark','Unsaved dialog focus, Escape, Cancel, Discard, Save passed');
 }finally{await page.close();}
}
async function geometry(browser,width,light){
 const {page,errors}=await fixture(browser,width,light);
 try{
  const one=id=>page.locator('#'+id);
  const nav=page.locator('nav.main-tabs');
  assert.equal((await nav.boundingBox()).height,78);
  await dragNavigation(page,'up');
  const targets=await nav.locator('.td-ux-nav-row>button .td-ux-nav-icon').evaluateAll(async icons=>{
   return Promise.all(icons.map(async icon=>{
    const css=getComputedStyle(icon),box=icon.getBoundingClientRect();
    const img=new Image();img.src=css.maskImage.match(/url\("(.*)"\)/)[1];await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
    const data=ctx.getImageData(0,0,img.width,img.height).data;
    let left=img.width,right=0,top=img.height,bottom=0;
    for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++)if(data[(y*img.width+x)*4+3]>=128){
     left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const scale=css.maskSize==='contain'?1:parseFloat(css.maskSize)/100;
    const shift=Number(css.maskPosition.match(/- ([\d.]+)px/)?.[1]||0);
    return [icon.dataset.icon,(right-left)*box.width/img.width*scale,(bottom-top)*box.height/img.height,
     ((left+right+1)/2-img.width/2)*box.width/img.width*scale-shift];
   }));
  });
  assert.equal(targets.length,8);
  for(const [name,extentX,extentY,centerX] of targets){
   assert.ok(Math.abs(extentX-33.8)<.3&&Math.abs(extentY-33.8)<.3&&Math.abs(centerX)<.25,JSON.stringify({name,extentX,extentY,centerX}));
  }
  await dragNavigation(page,'down');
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
  async function openDropdown(field,menu,query){
   await one(field).fill(query);
   await one(menu).getByRole('option').first().waitFor();
   const bounds=await page.evaluate(({field,menu})=>{
    const input=$(field),result=$(menu),edge=result.getBoundingClientRect().bottom;
    return {gap:input.getBoundingClientRect().top-edge,firstGap:edge-result.querySelector('button').getBoundingClientRect().bottom};
   },{field,menu});
   assert.ok(Math.abs(bounds.gap)<.6&&bounds.firstGap>=0&&bounds.firstGap<5,JSON.stringify(bounds));
  }
  await openDropdown('foeInput','foeResults','dra');
  await one('foeInput').press('Escape');
  await one('foeInput').fill('Drapion draft');
  await one('foeInput').press('Escape');
  async function badgeRoundTrip(badge,keyboard=false){
   await badge.evaluate(el=>el.scrollIntoView({block:'center'}));
   if(keyboard)await badge.locator('xpath=ancestor::*[@role="button"][1]').evaluate(el=>el.focus({preventScroll:true}));
   const stamp=await badge.evaluate(el=>[scrollY,el.getBoundingClientRect().top,$('foeInput').value,$('foeInput2').value]);
   if(keyboard)await page.keyboard.press('Alt+ArrowDown');else await badge.click();
   assert.equal(await one('typeCheckGame').inputValue(),'Black 2');
   const heading=page.locator('[data-td-type-section="defense"] h3').first();
   const contextBack=page.locator('[data-td-type-back]');
   assert.equal(await one('backTypeChecker').innerText(),'← More');
   assert.equal(await contextBack.evaluate(el=>el===document.activeElement),true);
   await heading.waitFor();
   const bounds=await heading.boundingBox(),fixed=await nav.boundingBox();
   const offense=await page.locator('[data-td-type-section="offense"]>h3').first().boundingBox();
   assert.ok(offense.y>bounds.y+bounds.height);
   assert.equal(await heading.evaluate(el=>el.closest('.page')?.style.getPropertyValue('--td-type-return-space')||''),'');
   assert.ok(Math.abs(bounds.y-12)<1&&bounds.y+bounds.height<fixed.y,JSON.stringify({bounds,fixed}));
   const backBounds=await contextBack.boundingBox();
   if(process.env.TD_PLN2_EVIDENCE){
    const panel=contextBack.locator('..');
    await panel.screenshot({path:`${process.env.TD_PLN2_EVIDENCE}/type-back-${width}-${light?'light':'dark'}.jpg`,quality:72});
   }
   const headerBounds=await heading.locator('..').boundingBox();
   assert.ok(backBounds.x>=bounds.x+bounds.width&&backBounds.x+backBounds.width<=headerBounds.x+headerBounds.width+1);
   await contextBack.click();
   await badge.waitFor();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const after=await badge.evaluate(el=>[scrollY,el.getBoundingClientRect().top,$('foeInput').value,$('foeInput2').value]);
   assert.ok(Math.abs(after[0]-stamp[0])<=1&&Math.abs(after[1]-stamp[1])<=1,JSON.stringify({stamp,after}));
   assert.deepEqual(after.slice(2),stamp.slice(2));
  }
  const singleSearchGap=await gap();
  const single=one('matchups').locator('.td76-move-card').first();
  const singleStyles=await sharedMoveStyles(one('matchups').locator('.td76-move-card'),light);
  assert.equal(await single.locator('.td76-move-metrics').isVisible(),true);
  assert.equal(await single.locator('.td76-move-expand').count(),0);
  const title=await single.locator('.td76-move-head').boundingBox();
  const badge=await single.locator('.pill').boundingBox();
  assert.ok(badge.x+badge.width<=title.x+title.width+.1&&Math.abs(badge.y-title.y)<1);
  await single.evaluate(el=>el.scrollIntoView({block:'center'}));
  await evidence(page,'single',width,light);
  await badgeRoundTrip(single.locator('[data-td14-type-mode="offense"]'));
  await badgeRoundTrip(one('matchups').locator('.td77-duel-side-opp [data-td14-types]').first(),true);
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
  await page.setViewportSize({width,height:650});
  await openDropdown('foeInput','foeResults','dra');
  await openDropdown('foeInput2','foeResults2','hip');
  assert.equal(await one('foeResults').isVisible(),false);
  await one('foeInput2').press('Escape');
  await page.setViewportSize({width,height:850});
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
  await badgeRoundTrip(row.locator('[data-td14-type-mode="offense"]').first());
  const firstRows=await row.locator('.td76-move-card').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()));
  assert.equal(firstRows[0].y,firstRows[1].y);
  assert.equal(firstRows[0].height,firstRows[1].height);
  assert.equal(await row.locator('.td76-move-expand').count(),0);
  assert.equal(await row.locator('.td76-move-metrics:visible').count(),2);
  assert.deepEqual(await sharedMoveStyles(pair.locator('.td76-move-card:visible'),light),singleStyles);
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
  assert.deepEqual(await sharedMoveStyles(one('td74Focus').locator('.td76-move-card'),light),singleStyles);
  assert.equal(await one('td74Focus').locator('.td76-move-score strong').count(),0);
  await badgeRoundTrip(one('td74Focus').locator('.td76-move-card [data-td14-type-mode="offense"]').first());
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
  await one('battleTab').click();
  await one('singleMode').click();
  await one('foeInput').fill('Drapion');
  await one('foeResults').getByRole('option',{name:'Drapion',exact:true}).click();
  const contextual=one('matchups').locator('.td76-move-card [data-td14-type-mode="offense"]').first();
  await contextual.click();
  await page.locator('[data-td-type-back]').waitFor();
  await one('backTypeChecker').click();
  await one('openTypeChecker').click();
  await one('typeCheckGame').selectOption('Black 2');
  await page.locator('[data-tc-type="electric"]').click();
  await page.locator('[data-td-type-section="defense"] h3').first().waitFor();
  assert.equal(await page.locator('[data-td-type-back]').count(),0);
  await one('backTypeChecker').click();
  await one('morePage').waitFor();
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
  if(process.env.TD_UX_ONLY==='r2-focus'){for(const width of [360,412])for(const light of [false,true])await unsavedFocus(browser,width,light);return;}
  if(process.env.TD_UX_ONLY==='touch'){await touchRoute(browser);return;}
  if(process.env.TD_UX_ONLY!=='progress')for(const width of [360,412,1280])for(const light of [false,true])await geometry(browser,width,light);
  if(process.env.TD_UX_ONLY!=='geometry'){
   for(const width of [360,412])for(const light of [false,true])await unsavedFocus(browser,width,light);
   for(const args of masks)await progression(browser,...args);
   await routes(browser);
   await touchRoute(browser);
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
