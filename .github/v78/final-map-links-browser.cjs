const {openMore}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const theme of ['dark','light']){
  const page=await browser.newPage({viewport:{width:412,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  try{
  page.setDefaultTimeout(10000);
  await page.route('**/*',async route=>{
   const url=route.request().url();
   if(!url.startsWith(origin))return route.abort();
   if(url!==origin)return route.continue();
   const original=await route.fetch();
   const body=(await original.text()).replace('<head>','<head><meta name="takdex-map-artwork" content="enabled">');
   await route.fulfill({response:original,body});
  });
  await page.addInitScript(theme=>{
   const id='map-links',game='Black 2';
   const pokemon=[{id:499,name:'pignite',types:['fire','fighting'],level:31,moves:[{name:'Flame Wheel'}]},null,null,null,null,null];
   const team={id,game,name:'Map links',pokemon};
   localStorage.setItem('poketact-light',String(theme==='light'));
   localStorage.setItem('takdex-v71-active-team',id);
   localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:1,revision:1,teams:{[id]:{revision:1,value:team}},plans:{},links:{}}));
  },theme);
  const first=sel=>page.locator(sel).first();
  const click=sel=>first(sel).click();
  const verify=async(name,link,{underline=true}={})=>{
   const measure=await link.evaluate(el=>{
    const color=getComputedStyle(el),peer=document.createElement('span');peer.style.color='var(--text)';el.after(peer);
    const text=getComputedStyle(peer).color;peer.remove();
    return {color:color.color,text,decoration:color.textDecorationLine,label:el.innerText.trim()};
   });
   assert.equal(measure.color,measure.text,name);
   if(underline){assert.equal(measure.decoration,'underline',name);assert.match(measure.label,/⌖/,name);}
   console.log(JSON.stringify({theme,name,...measure}));
  };
  const map=async(name,link,opts)=>{
   await link.waitFor();
   await verify(name,link,opts);
   const source=await link.evaluate(el=>el.closest('main>section')?.id);
   await link.click();
   await first('#mapsPage').waitFor();
   await click('#backMaps');
   if(source)assert.equal(await first('#'+source).isVisible(),true,name);
  };
  const checker=async(move,game,sel,name,opts)=>{
   await openMore(page);
   await page.evaluate(([move,game])=>takDexMoveV68.open(move,'more',game),[move,game]);
   const link=first(sel);
   await link.waitFor({state:'attached'});
   const details=link.locator('xpath=ancestor::details[1]');
   if(!await details.evaluate(el=>el.open))await details.locator('summary').click();
   await map(name,link,opts);
  };
  await page.goto(origin);
  await openMore(page);
  await map('More Maps launcher',first('#openMaps'),{underline:false});
  const planner=first('[data-td41-team-plan="map-links"]');
  await click('#teamsTab');
  if(!await planner.isVisible())await click('[data-td71-toggle="map-links"]');
  await planner.click();
  const gyms=first('details:has(>#td77Gyms)');
  if(!await gyms.evaluate(el=>el.open))await gyms.locator(':scope > summary').click();
  for(const trainer of ['Roxie','Burgh','Elesa','Clay']){
   await first('#td77Gyms [data-td-pln-trainer]').selectOption(trainer);
   const link=first('#td77Gyms .td775-gym-header .td74-dex-map-link');
   await map('Gym readiness city · '+trainer,link);
  }
  const slot=first('#td4Slots [data-td4-slot="1"]');
  if(await slot.getAttribute('aria-expanded')!=='true')await slot.click();
  const search=first('#td4Search');
  if(!await search.isVisible())await click('#td4Edit > .td42-settings > summary');
  await search.fill('growlithe');await click('#td4SearchResults [data-value="growlithe"]');
  await map('Planner acquisition',first('#td63ManualCandidate [data-td74-dex-map]:visible'));
  await click('#dexTab');
  await first('#dexGame').selectOption('Black 2');
  await first('#dexInput').fill('growlithe');await first('#dexInput').press('Enter');
  await map('Pokédex Encounter Map button',first('[data-td74-dex-map-search]'),{underline:false});
  const encounters=first('#td56DexEncounters');
  if(!await encounters.evaluate(el=>el.open))await encounters.locator('summary').click();
  await map('Pokédex encounter location',first('#td56DexEncounters [data-td74-dex-map]:visible'));
  await click('#openTypeExplorer');await first('#typeExplorerGame').selectOption('Black 2');
  await click('[data-explore-type="electric"]');
  const byType=first('.td61-entry:has([data-td74-dex-map])');
  await byType.waitFor();
  const byTypeLink=byType.locator('[data-td74-dex-map]').first();
  if(!await byTypeLink.isVisible())await byType.locator('summary').first().click();
  await map('Pokédex By Type encounter location',byTypeLink);
  await checker('dragon-tail','Black 2','#td68MoveResult [data-td74-machine-location]','Move Checker machine');
  await checker('draco-meteor','Black 2','#td68MoveResult [data-td73-map-link]','Move Checker original tutor');
  await checker('worry-seed','Omega Ruby','#td68MoveResult .td73-move-tutor [data-td78-move-map]','Move Checker Gen VI tutor');
  await checker('hydro-pump','Y','#td68MoveResult [data-td78-move-map="Lumiose City"]','Move Checker form acquisition');
  await openMore(page);await click('#td68OpenMove');await click('#td13AllMoveFilters');
  await first('#td72MoveTypeGame').selectOption('Black 2');await first('#td68MoveInput').fill('tm82');
  await first('#td68MoveInput').press('Enter');
  const guide=first('#td68MoveResult details');
  if(!await guide.evaluate(el=>el.open))await guide.locator('summary').click();
  await map('Exact machine map action',first('#td68MoveResult [data-td74-machine-location]'));
  }finally{await page.close();}
 }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
