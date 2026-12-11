const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const {openSix,openGameTeam}=require('./battle-navigation-fixture.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:820},isMobile:true,hasTouch:true});
  const origin=process.env.TD_MAP_URL||'http://127.0.0.1:18707/';
  const ownerShell=fs.readFileSync(require.resolve('../../index.html'),'utf8')
   .replace('<head>','<head><meta name="takdex-map-artwork" content="enabled">');
  await context.route('**/*',r=>r.request().url()===origin?r.fulfill({contentType:'text/html',body:ownerShell}):
   r.request().url().startsWith(origin)?r.continue():r.abort());
  const page=await context.newPage();
  await page.goto(origin);
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  const fixtures=[['X','ralts','misty-terrain','gardevoir','dratini','marvel-scale','Dragonair'],
   ['Y','ralts','misty-terrain','gardevoir','dratini','marvel-scale','Dragonair'],
   ['Omega Ruby','torchic','endure','vigoroth','pichu','lightning-rod','Pikachu'],
   ['Alpha Sapphire','torchic','crush-claw','sandslash','pichu','lightning-rod','Pikachu']];
  for(const offline of [false,true]){
   // The downloadable encounter pack is optional; cache the tested editions
   // while online before exercising their normal loader on offline reload.
   if(offline)await page.evaluate(async()=>{
    for(const game of ['X','Y','Omega Ruby','Alpha Sapphire'])await takDexEncounterV55.refresh(game);
   });
   await context.setOffline(offline);
   if(offline)await page.reload();
   for(const fixture of fixtures){
    const [game, , ,parent, , ,mother]=fixture;
    const result=await page.evaluate(async ([game,species,move, ,child,ability])=>({
     egg:(await takDexDB74.eggParentRoutes(game,species)).find(r=>r.move===move),
     friendship:(await takDexDB74.eggParentRoutes(game,game.length===1?'ralts':'girafarig'))
      .find(r=>r.move===(game.length===1?'synchronoise':'wish')),
     ha:takDexAcquisitionV77.hidden(game,child,ability),
     chateau:Object.values(takDexAcquisitionV77.routeTrainers(game)).filter(row=>row.condition.startsWith('Battle Chateau')).length,
     specialHA:game.length===1?takDexAcquisitionV77.hidden(game,'beldum','light-metal'):
      takDexAcquisitionV77.hidden(game,'wynaut','telepathy'),
     eventHA:takDexAcquisitionV77.hidden(game,'regice','ice-body'),
     externalHA:takDexAcquisitionV77.hidden(game,'lugia','multiscale'),
     underwaterHA:takDexAcquisitionV77.hidden(game,'chinchou','water-absorb'),
     trainer:Object.keys(takDexAcquisitionV77.routeTrainers(game)).filter(name=>name.startsWith('Essentia ·')).length,
     vendor:takDexAcquisitionV77.mapServices(game).find(row=>row.name==='Razor Claw'&&row.detail.includes('48 BP'))?.place,
     southern:takDexAcquisitionV77.mapServices(game).find(row=>row.place==='Southern Island'&&row.detail.includes('Multi Battle'))?.name,
     partner:takDexAcquisitionV77.mapServices(game).find(row=>
      row.place===(game.length===1?'Route 7':'Meteor Falls')&&row.detail.includes('Multi Battle'))?.name,
     cave:(await takDexEncounterV55.get(game)).entries[62]?.flatMap(raw=>{
      const data=takDexAcquisitionV77;
      const row=data.encounterDisplay(game,raw,'poliwrath');
      return row?.[0]==='kalos-victory-road · inside-4'?[data.conditionalEncounterNote(game,row,'poliwrath')]:[];
     })[0]
    }),fixture);
    assert.equal(result.egg.parent,parent);
    assert.equal(result.egg.method,'evolution');
    if(game.length===1)assert.match(result.friendship.access,/Chingling → Chimecho.*high friendship at night/);
    else assert.equal(result.friendship.chain[0].parent,'togetic');
    assert.ok(result.ha.includes('female '+mother)&&result.ha.includes('chance to inherit'));
    assert.ok(!result.ha.includes('Cosplay Pikachu'));
    assert.equal(result.trainer,game.length===1?8:0);
    assert.equal(result.chateau,game.length===1?83:0);
    assert.match(result.specialHA,game.length===1?/Ditto from Pokémon Village/:/Lax Incense from Slateport Market/);
    assert.match(result.eventHA,/Expired distribution.*March 4–October 31, 2016/);
    assert.match(result.externalHA,/External origin.*SoulSilver.*Pokémon Bank/);
    if(game.length!==1)assert.match(result.underwaterHA,/Route 107.*Dive.*Mind Badge.*DexNav.*Search Level 10/);
    assert.equal(result.vendor,game.length===1?'Kiloude City':'Battle Resort');
    assert.equal(result.southern,game==='Omega Ruby'?'Magma Admin Courtney & Team Magma Grunt':
     game==='Alpha Sapphire'?'Aqua Admin Matt & Team Aqua Grunt':undefined);
    assert.equal(result.partner,game.length===1?'Tierno & Trevor':
     game==='Omega Ruby'?'Tabitha & Team Magma Grunt':'Shelly & Team Aqua Grunt');
    if(game.length===1)assert.match(result.cave,/Inside 4.*Super Rod.*5%/);
    await openSix(page);
    await openGameTeam(page);
    const champion=game.length===1?'Diantha':'Steven';
    await page.locator('#planGame').selectOption(game);
    await page.locator('#planMode').selectOption('elite');
    await page.locator('#td14LeagueTrainers').getByRole('button',{name:champion,exact:true}).click();
    const ace=game.length===1?'Gardevoir':'Metagross';
    await page.locator('#td74OppChips').getByRole('button',{name:ace}).waitFor();
    assert.equal(await page.evaluate(()=>plannerOpp.at(-1).item),game.length===1?'gardevoirite':'metagrossite');
    assert.equal(await page.evaluate(()=>plannerOpp.at(-1).knownBattleForm?.form),game.length===1?10051:10076);
    await page.evaluate(([game,area])=>takDexMapsV73.open(game,area),[game,game.length===1?'Route 7':'Southern Island']);
    await page.waitForFunction(game=>document.querySelector('#mapsPage [data-map-game]')?.dataset.mapGame===game,game);
    await page.locator('#backMaps').press('Enter');
    assert.equal(await page.locator('#planTrainer').inputValue(),champion);
    console.log(game,offline?'offline':'online',parent,mother);
   }
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
