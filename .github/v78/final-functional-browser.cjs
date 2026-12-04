const {openMore,openSix,openGameTeam}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:18693/';
const key='takdex-v78-state-v1',game='Black 2';
const roster=[{species:157,form:0,pid:157,move:284,ability:66,item:0},{species:499,form:0,pid:499,move:34,ability:66,item:0}];
function fixture(sequence,machines,{trainer=31,version=23,damage=false,hp=120}={}){
 const bytes=makeSave(version,sequence,55,{trainer,mask:3,machines},roster.map(mon=>({...mon,level:55,currentHP:hp})));
 if(damage)bytes[(version>=22?0x26000:0x24000)+0x18a24]^=1;
 return bytes;
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const [width,theme] of [[360,'dark'],[412,'light'],[1280,'dark']]){
  const context=await browser.newContext({viewport:{width,height:860},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
  try{
  const page=await context.newPage();
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.addInitScript(({key,game,theme})=>{
   if(!localStorage.getItem(key))localStorage.setItem('poketact-teams',JSON.stringify([
    {id:'left',name:'Left',game,pokemon:[]},{id:'right',name:'Right',game,pokemon:[]},
    {id:'white',name:'White team',game:'White 2',pokemon:[]}
   ]));
   localStorage.setItem('poketact-light',String(theme==='light'));
  },{key,game,theme});
  const first=sel=>page.locator(sel).first(),click=sel=>first(sel).click();
  const team=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).teams.left.value,key);
  const bridge=(bytes,id='left')=>page.evaluate(async ({bytes,id})=>{
   try{return await takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),linked:true});}
   catch(e){return e.code;}
  },{bytes:bytes.toString('base64'),id});
  const imported=async bytes=>{
   await click('#teamsTab');
   const card=first('[data-td71-toggle="left"]');
   if(await card.getAttribute('aria-expanded')!=='true')await card.click();
   await first('[data-save-file="left"]').setInputFiles({name:'fixture.sav',mimeType:'application/octet-stream',buffer:bytes});
  };
  const guide='#td68MoveResult .td773-disclosure:has(>summary [data-td78-machine="tm82" i])';
  const checker=async (id,edition=game)=>{
   await openMore(page);await click('#td68OpenMove');
   if(!await first('#td72MoveFilterPanel').isVisible())await click('#td13AllMoveFilters');
   await first('#td72MoveTypeGame').selectOption(edition);
   await first('#td5FilterMode').selectOption('team');await first('#td5FilterTeam').selectOption(id);
   const query=first('#td68MoveInput');
   await query.fill('tm82');await query.press('Enter');
   return first(guide+' > summary [data-td78-machine]');
  };
  const label=async (tag,text)=>{
   await tag.waitFor({state:'attached'});
   const expected=text==='Owned'?'Owned':'';
   const until=async()=>{for(let i=0;i<40;i++){if(await tag.textContent()===expected)return;await page.waitForTimeout(50);}};
   await until();
   assert.equal(await tag.textContent(),expected);
   assert.equal(await tag.isVisible(),expected==='Owned');
  };
  await page.goto(origin);
  await imported(fixture(10,[[409,1],[618,1]]));
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.teams.left.value.saveLink?.machineInventory?.includes('tm82'),key);
  const firstSnapshot=await team();
  assert.equal(firstSnapshot.pokemon[0].saveStats.currentHP,120);
  const badge=await checker('left');
  await label(badge,'Owned');
  // Register automatic-source observation, then change only the pouch and sequence.
  assert.equal(await bridge(fixture(10,[[409,1],[618,1]])),'unchanged');
  if(width===360){
   // Approximate a v73 checkpoint for the identical bytes and sequence.
   await page.evaluate(()=>td78Store.commit(state=>{
    const row=td78Store.copy(td78Store.entry(state,'teams','left').value);
    const link=td78Store.copy(td78Store.entry(state,'links','left').value);
    for(const snapshot of [row.saveLink,row.nativeSaveCheckpoint,link.mark]){
     delete snapshot.machineInventory;
     delete snapshot.machineInventoryGame;
    }
    const saved=td78Store.replace(state,'teams','left',row);
    td78Store.replace(state,'links','left',{...link,publishedRevision:saved.revision});
   }));
   await page.reload();
   const migrated=await checker('left');
   await label(migrated,'Inventory unverified');
   assert.equal(await bridge(fixture(10,[[409,1],[618,1]])),'updated');
   await label(migrated,'Owned');
  }
  assert.equal(await bridge(fixture(11,[[328,1]])),'updated');
  await label(badge,'Not owned');
  const second=await team();
  assert.deepEqual(second.pokemon,firstSnapshot.pokemon);
  assert.deepEqual(second.saveLink.progression,firstSnapshot.saveLink.progression);
  assert.deepEqual(second.saveLink.machineInventory,['tm01']);
  assert.equal(await bridge(fixture(11,[[328,1]])),'unchanged');
  assert.equal(await bridge(fixture(9,[[409,1]])),'stale');
  assert.equal(await bridge(fixture(12,[[409,1]],{damage:true})),'updated');
  assert.deepEqual((await team()).saveLink.machineInventory,['tm01']);
  await label(badge,'Not owned');
  assert.equal(await bridge(fixture(13,[[409,1]],{trainer:99})),'TRAINER');
  assert.equal(await bridge(fixture(13,[[409,1]],{version:22})),'GAME');
  assert.equal(await bridge(fixture(13,[[409,1]])),'updated');
  await label(badge,'Owned');
  await label(await checker('right'),'Inventory unverified');
  await label(await checker('white','White 2'),'Inventory unverified');
  await page.reload();await label(await checker('left'),'Owned');
  await first(guide+' > summary').click();
  await click(guide+' [data-td74-machine-location]');
  await page.waitForFunction(()=>document.querySelector('#mapsDetails h3')?.textContent==='Opelucid City');
  await page.getByText('TM / HM (1)',{exact:true}).click();
  assert.equal(await page.locator('#mapsDetails [data-td78-machine]').count(),0);
  await page.getByText('Items, NPCs & services',{exact:true}).click();
  const dusk=page.locator('#mapsDetails .td-map-move-entry').filter({hasText:'Dusk Ball'}).first();
  await dusk.waitFor();assert.equal(await dusk.locator('strong').textContent(),'Dusk Ball');
  assert.deepEqual(await dusk.evaluate(el=>[getComputedStyle(el).borderRadius,getComputedStyle(el).padding]),
   await first('#mapsDetails .td-map-move-entry:has([data-td73-move-checker])').evaluate(el=>[getComputedStyle(el).borderRadius,getComputedStyle(el).padding]));
  if(width===412){
   await openSix(page);
   await openGameTeam(page);await first('#planGame').selectOption(game);await first('#planTeam').selectOption('left');
   await first('#planMode').selectOption('gym');await first('#planTrainer').selectOption('Clay');
   await first('#td74Focus .td76-move-card').waitFor();
   await click('#td74OwnChips [data-td74-i="0"]');
   const prediction=()=>page.evaluate(()=>({
    matchup:document.querySelector('#td74Focus').innerText,
    bars:[...document.querySelectorAll('#td74Focus .td76-damage-track')].map(el=>el.getAttribute('style')),
    ranking:document.querySelector('#td74OwnChips').innerText
   }));
   const expected=await prediction();
   assert.match(expected.matchup,/Eruption/);assert.ok(expected.bars.length>1);
   for(const [offset,hp] of [60,1,0].entries()){
    await page.evaluate(()=>{
     window.functionalForecastReady=false;
     window.addEventListener('td74:plan-results',()=>{window.functionalForecastReady=true;},{once:true});
    });
    assert.equal(await bridge(fixture(14+offset,[[409,1]],{hp})),'updated');
    await page.waitForFunction(()=>window.functionalForecastReady);
    assert.deepEqual(await prediction(),expected);
    assert.equal((await team()).pokemon[0].saveStats.currentHP,hp);
   }
   console.log('412 light actual 6v6 damage, bars, KO/turn-order labels and ranked strip invariant at 120/60/1/0 HP');
  }
  await imported(fixture(17,[[409,1]],{trainer:99,damage:true}));
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.teams.left.value.saveLink?.trainerKey===99,key);
  await label(await checker('left'),'Inventory unverified');
  assert.equal((await team()).saveLink.machineInventory,undefined);
  if(width===1280){
   // A different Checker team must stay selected in its Map and Move Checker links.
   assert.equal(await bridge(fixture(17,[[409,1]],{trainer:99}),'right'),'updated');
   await label(await checker('left'),'Inventory unverified');
   await label(await checker('right'),'Owned');
   if(await first(guide).getAttribute('open')===null)await first(guide+' > summary').click();
   await click(guide+' [data-td74-machine-location]');
   await page.getByText('TM / HM (1)',{exact:true}).click();
   assert.equal(await page.locator('#mapsDetails [data-td78-machine]').count(),0);
   await click('#mapsDetails [data-td73-move-checker="dragon-tail"]');
   await label(first('#td68MoveResult [data-td78-machine="tm82" i][data-machine-game="Black 2"]'),'Owned');
   await click('#teamsTab');
   const handle=first('[data-td71-toggle="right"]');
   if(await handle.getAttribute('aria-expanded')!=='true')await handle.click();
   await click('[data-edit-card="right"]');
   await first('#editTeamGame').selectOption('White 2');
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.teams.right.value.game==='White 2',key);
   await label(await checker('right','White 2'),'Inventory unverified');
  }
  console.log(width,theme,'normal import, automatic pouch-only update, checksums, stale/retry, trainer/game/team isolation, reload, Maps cards passed');
  }finally{await context.close();}
 }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
