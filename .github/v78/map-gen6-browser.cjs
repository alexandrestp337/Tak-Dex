const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8940/';
const games=['X','Y','Omega Ruby','Alpha Sapphire'];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:820},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await context.newPage();
  await page.goto(origin);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  async function open(game,place){
   await page.evaluate(([game,place])=>takDexMapsV73.open(game,place),[game,place]);
   await page.locator('#mapsCanvas canvas[data-ready=true]').waitFor();
  }
  async function search(text,option){
   await page.locator('#mapsSearch').fill(text);
   await page.locator('#mapsSuggestions').getByRole('option',{name:option}).click();
  }
  async function encounter(game,place,label,species,pattern){
   await open(game,place);
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),label);
   const selector=`#td73-location-record [data-td63-map-mon="${species}"] + small`;
   await page.waitForFunction(([selector,source,flags])=>new RegExp(source,flags).test(
    document.querySelector(selector)?.textContent||''),[selector,pattern.source,pattern.flags],{timeout:8000})
    .catch(async error=>{throw new Error(game+' '+place+': '+await page.locator('#td73-location-record').textContent(),{cause:error});});
   return await page.locator(selector).textContent();
  }
  for(const game of games){
   const kalos=game.length===1;
   await open(game);
   const inventory=await page.evaluate(game=>{
    const {anchors}=takDexMapArtwork.forGame(game);
    const gyms=takDexAcquisitionV77.mapGyms(game);
    const services=takDexAcquisitionV77.mapServices(game);
    return {routes:new Set(anchors.filter(row=>row[1]==='route').map(row=>row[0].match(/^Route \d+/)?.[0]||row[0])).size,mapped:anchors.length,gyms,
     services:services.map(({name,place})=>[name,place,takDexMapsV73.hasLocation(place,game)])};
   },game);
   assert.equal(inventory.routes,kalos?22:34);
   assert.equal(inventory.gyms.length,8);
   assert.ok(inventory.services.every(row=>row[2]));
   for(const [name,trainer,badge] of inventory.gyms){
    assert.equal(await page.locator('#mapsCanvas').getByRole('button',{name,exact:true}).count(),1);
    await page.evaluate(name=>takDexMapsV73.openLocation(name),name);
    const details=await page.locator('#mapsDetails').textContent();
    assert.ok(details.includes(trainer)&&details.includes(badge));
   }
   const [name,leader]=inventory.gyms[kalos?1:6];
   await search(leader,new RegExp(name));
   await page.locator('#mapsDetails').getByRole('button',{name:'Open in 6v6 Battle'}).click();
   assert.equal(await page.locator('#planGame').inputValue(),game);
   assert.equal(await page.locator('#planTrainer').inputValue(),leader);
   if(kalos){
    await page.locator('#planMode').selectOption('story');
    assert.equal(await page.locator('#planTrainer option').count(),322);
    await page.locator('#planTrainer').selectOption('Xerosic · Lysandre Labs');
    const rival=page.locator('#planOpp > details').nth(1);
    assert.match(await rival.locator('summary').textContent(),/Malamar/);
    assert.match(await rival.locator('[data-field="move"]').first().inputValue(),/superpower/i);
    await page.locator('#planTrainer').selectOption('Shauna · Route 19 · Chespin starter');
    assert.match(await page.locator('#planOpp').textContent(),/Greninja/);
    await page.locator('#planTrainer').selectOption('Preschooler Oliver · Route 3');
    assert.match(await page.locator('#planOpp').textContent(),/Caterpie.*Azurill/s);
    assert.match(await page.locator('#planOpp > details').first().locator('[data-field="move"]').first().inputValue(),/tackle/i);
    await page.locator('#planTrainer').selectOption('Pokémon Ranger Melina · Route 14');
    assert.match(await page.locator('#planOpp > details').nth(1).locator('summary').textContent(),/Pyroar Female/);
    const model=await page.evaluate(()=>{
     const row=plannerOpp[1];
     return {name:row.name,id:row.id,form:row.trainerForm};
    });
    assert.deepEqual(model,{name:'pyroar-female',id:668,form:'pyroar-female'});
    await page.locator('#planTrainer').selectOption('Fisherman Finn · Route 16');
    assert.match(await page.locator('#planOpp').textContent(),/Basculin.*Basculin Blue Striped/s);
    await page.locator('#planTrainer').selectOption('Hex Maniac Josette · Route 19');
    assert.match(await page.locator('#planOpp').textContent(),/Pumpkaboo Small.*Pumpkaboo Large/s);
    await page.locator('#planTrainer').selectOption('Battle Girl Hedvig · Reflection Cave');
    assert.match(await page.locator('#planOpp').textContent(),/Throh.*Hawlucha/s);
    await page.locator('#planTrainer').selectOption('Psychic Paschal · Anistar Gym');
    assert.match(await page.locator('#planOpp').textContent(),/Exeggutor/);
   }else{
    await page.locator('#planMode').selectOption('story');
    assert.equal(await page.locator('#planTrainer option').count(),game==='Omega Ruby'?541:545);
    const admin=game==='Omega Ruby'?'Tabitha':'Shelly';
    await page.locator('#planTrainer').selectOption(admin+' · Weather Institute');
    assert.match(await page.locator('#planOpp > details').first().locator('summary').textContent(),
     game==='Omega Ruby'?/Camerupt/:/Sharpedo/);
    assert.doesNotMatch(await page.locator('#planTrainer').textContent(),game==='Omega Ruby'?/Shelly/:/Tabitha/);
    assert.equal(await page.locator('#planTrainer option').filter({hasText:'Collector Hector'}).count(),1);
    await page.locator('#planTrainer').selectOption('Collector Hector ('+game+') · Route 115');
    assert.match(await page.locator('#planOpp').textContent(),game==='Omega Ruby'?/Seviper/:/Zangoose/);
    await page.locator('#planTrainer').selectOption('Bug Catcher Kent · Route 119');
    assert.match(await page.locator('#planOpp').textContent(),/Dustox/);
    assert.match(await page.locator('#planOpp > details').first().locator('[data-field="move"]').first().inputValue(),/venoshock/i);
    await page.locator('#planTrainer').selectOption('Bug Catcher Lyle · Petalburg Woods');
    assert.match(await page.locator('#planOpp').textContent(),/Wurmple.*Wurmple.*Wurmple/s);
   }
   assert.match(await page.locator('#eliteNote').textContent(),/opponent abilities unverified/i);
   if(!kalos){
    await page.locator('#planTrainer').selectOption('Poké Fan Marissa · Sootopolis Gym');
    assert.match(await page.locator('#planOpp > details').first().locator('[data-field="item"]').inputValue(),/oran-berry/i);
   }
   await page.locator('#planTrainer').selectOption('Battle Chatelaine Nita · Super Single Battle');
   assert.match(await page.locator('#planOpp').textContent(),/Tornadus.*Thundurus.*Landorus/s);
   assert.match(await page.locator('#planOpp > details').nth(2).locator('[data-field="item"]').inputValue(),/choice-scarf/i);
   assert.equal(await page.locator('#planTrainer option').filter({hasText:'Battle Chatelaine Dana'}).count(),0);
   await page.locator('#backPlanner').getByText('Maps',{exact:false}).click();
   await page.locator('#mapsCanvas canvas[data-ready=true]').waitFor();
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),name);
   if(kalos){
    await search('Preschooler Oliver',/Preschooler Oliver.*Route 3/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Caterpie Lv. 2, Azurill Lv. 4/);
    await search('Hotel trades',/Hotel trades.*Geosenge Town/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Hiker trades Magikarp for Gyarados/);
    await search('Battle Girl Hedvig',/Battle Girl Hedvig.*Reflection Cave/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Throh Lv. 25, Hawlucha Lv. 26/);
    await search('Yuu & Ami',/Honeymooners Yuu & Ami.*Reflection Cave/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Double Battle.*Vespiquen Lv. 26.*Combee Lv. 26/s);
    await search('Psychic Paschal',/Psychic Paschal.*Anistar Gym/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Exeggutor Lv. 46/);
    if(game==='Y')await encounter(game,'Route 7','Route 7','psyduck',/Horde.*Lv 8/i);
   }else{
    await search('Youngster Calvin',/Youngster Calvin Route 102/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Zigzagoon Lv. 4/);
    await search('Gabby & Ty',/Interviewers Gabby & Ty.*After the Hall of Fame.*Route 118/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Double Battle.*Bring Surf.*interview.*Magnezone Lv. 51.*Exploud Lv. 51/s);
    await search('Steven’s Beldum',/Steven’s Beldum.*Mossdeep City/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Delta Episode.*Iron Plate/);
    await search('Bug Catcher Lyle',/Bug Catcher Lyle.*Petalburg Woods/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Wurmple Lv. 5, Wurmple Lv. 5, Wurmple Lv. 5/);
    await search('Poké Fan Marissa',/Poké Fan Marissa.*Sootopolis Gym/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Azumarill Lv. 43/);
   }

   await search('Battle Chatelaine Dana',/Battle Chatelaine Dana · Super Triple Battle/);
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),kalos?'Kiloude City':'Battle Resort');
   assert.match(await page.locator('#mapsDetails').textContent(),/Super Triple Battle.*49-win streak.*Regice Lv. 50/s);
   await search('Shiny Stone',new RegExp('Shiny Stone.*'+(kalos?'Route 12':'Route 121')));
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),kalos?'Route 12':'Route 121');
   assert.match(await page.locator('#mapsDetails').textContent(),kalos?/Skiddo.*three ledges/:/Devon Scope.*Cut/);
   await search('Move Reminder',/Move Reminder/);
   assert.match(await page.locator('#mapsDetails').textContent(),/One Heart Scale/);
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),kalos?'Dendemille Town':'Fallarbor Town');
   await search('Incense Shop',new RegExp('Incense Shop.*'+(kalos?'Coumarine City':'Slateport City')));
   assert.match(await page.locator('#mapsDetails').textContent(),/Incense Shop/i);
   assert.equal(await page.locator('#mapsDetails > h3').textContent(),kalos?'Coumarine City':'Slateport City');
   await search('Light Ball',new RegExp('Light Ball.*'+(kalos?'Santalune Forest':'Route 120')));
   assert.match(await page.locator('#mapsDetails').textContent(),kalos?/Wild Pikachu may hold one.*5%/:/southernmost long grass patch/);
   if(kalos){
    await search('Super Rod',/Super Rod/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Route 16');
    await open(game,'Tower of Mastery');
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Tower of Mastery');
   }else{
    await search('Good Rod',/Good Rod/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Route 118');
    assert.match(await page.locator('#mapsDetails').textContent(),/eastern shore/);
    await search('TM62',/TM62 · Acrobatics — Route 119/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Route 119');
    const result=await page.evaluate(game=>{
     const location=takDexAcquisitionV77.machineLocation(game,'tm97');
     const opposite=game==='Omega Ruby'?'Team Aqua Hideout':'Team Magma Hideout';
     return [location,takDexMapsV73.resolveLocation(location,game),takDexMapsV73.resolveLocation(opposite,game)];
    },game);
    assert.deepEqual(result,[game==='Omega Ruby'?'Team Magma Hideout':'Team Aqua Hideout','Lilycove Hideout',null]);
    await search('TM97',/TM97 · Dark Pulse — Lilycove Hideout/);
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Lilycove Hideout');
   }
   await page.evaluate(async game=>{
    await takDexMapArtwork.download(game);
    await takDexEncounterV55.refresh(game,()=>{});
   },game);
   assert.ok(await page.evaluate(async game=>(await takDexEncounterV55.cached(game,{storedOnly:true}))?.hasSource,game));
   if(kalos){
    await encounter(game,'Friend Safari','Kiloude City','riolu',/Fighting.*Slot 3/i);
    await search('TM07',/TM07 · Hail — Shalour City/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Reflection Cave after the Cliff Badge/);
    await search('Day Care',/Pokémon Day Care.*Route 7/);
    assert.match(await page.locator('#mapsDetails').textContent(),/compatible Pokémon.*Eggs/);
    const source=await page.evaluate(game=>takDexAcquisitionV77.hidden(game,'gulpin','gluttony'),game);
    assert.match(source,/Route 5.*Horde Encounter/);
    await search('Roaming Kalos',/^Roaming Kalos Landmark$/);
    assert.match(await page.locator('#mapsDetails').textContent(),/different routes.*final capture.*Sea Spirit/);
    assert.equal(await page.locator('#mapsCanvas [data-map-place="Roaming Kalos"]').count(),0);
   }else{
    const south=await encounter(game,'hoenn-route-104 · south-oras','Route 104 South','wingull',/South Oras/i);
    assert.doesNotMatch(south,/North Oras/i);
    await encounter(game,'Scorched Slab','Scorched Slab','golbat',/B3f/i);
    await encounter(game,'New Mauville','New Mauville','magnemite',/22–25/);
    await encounter(game,'New Mauville','New Mauville','voltorb',/Static.*Lv 20.*Poké Balls/i);
    await search('TM92',/TM92 · Trick Room — Route 110/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Trick House puzzle 2.*puzzle 3.*Flash/);
    await search('TM13',/TM13 · Ice Beam — Sea Mauville/);
    assert.match(await page.locator('#mapsDetails').textContent(),/Dive after the Mind Badge.*storage hold/);
    await search('Ice Rock',/Ice Rock.*Shoal Cave/);
    assert.match(await page.locator('#mapsDetails').textContent(),/level up Eevee nearby/);
    await open(game,'Battle Resort');
    const tutors=page.locator('#mapsDetails .td74-tutor-disclosure');
    assert.match(await tutors.locator('summary').textContent(),/60/);
    await tutors.locator('summary').click();
    assert.equal(await tutors.getByRole('button').count(),60);
    await tutors.getByRole('button',{name:'Worry Seed',exact:true}).click();
    const mapLink=page.locator('.td73-move-tutor [data-td78-move-map="Battle Resort"]');
    assert.match(await mapLink.locator('..').locator('..').textContent({timeout:8000}),/8 BP.*Delta Episode/);
    const acquisition=mapLink.locator('xpath=ancestor::details[1]');
    if(await acquisition.count()&&await acquisition.getAttribute('open')===null)await acquisition.locator('summary').click();
    await mapLink.click();
    assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Battle Resort');
    const snorunt=await encounter(game,'shoal-cave · ice-room','Shoal Cave','snorunt',/Ice Room.*31–34.*Low tide/i);
    assert.doesNotMatch(snorunt,/B3f/i);
    await encounter(game,'shoal-cave · high-tide','Shoal Cave','cubchoo',/High Tide.*Dexnav.*Cave of Origin/i);
    await encounter(game,'hoenn-safari-zone · area-3','Safari Zone','heracross',/Area 3.*Long Grass.*Acro Bike/i);
    await encounter(game,'hoenn-victory-road · 2f','Victory Road','barboach',/2F.*Good Rod.*Rain Badge/i);
    await encounter(game,'meteor-falls · backsmall-room','Meteor Falls','bagon',/37–40.*Waterfall/i);
    const source=await page.evaluate(async game=>{
     const pokemon=await takDexDB74.api('pokemon/cubchoo');
     const ability=historicalAbilities(pokemon,game).find(record=>record.is_hidden)?.ability?.name;
     return takDexAcquisitionV77.hidden(game,'cubchoo',ability);
    },game);
    assert.match(source,/Shoal Cave.*Search Level 10/);
    const wild=await page.evaluate(game=>['aron','abra','azumarill','pinsir'].map((name,i)=>
     takDexAcquisitionV77.hidden(game,name,['heavy-metal','magic-guard','sap-sipper','moxie'][i])),game);
    assert.match(wild[0],/Mach Bike.*Horde Encounter/);
    assert.match(wild[1],/Granite Cave.*Balance Badge/);
    assert.match(wild[2],/surfing.*Balance Badge/);
    assert.match(wild[3],/long grass.*DexNav/);
    await encounter(game,'Sealed Chamber','Route 134','horsea',/Dive on Route 134.*Mind Badge/i);
    await encounter(game,'Sea Mauville','Sea Mauville','wingull',/Surf.*Route 108/i);
    await search('Mirage Spot Cave',/^Mirage Spot Cave Landmark$/);
    await page.waitForFunction(()=>document.querySelector('#td73-location-record [data-td63-map-mon="onix"] + small')
     ?.textContent.includes('North Of Fortree City'));
    await search('Nameless Cavern',/^Nameless Cavern Landmark$/);
    assert.match(await page.locator('#mapsDetails').textContent(),/northeast of Sootopolis.*maximum friendship/);
    assert.equal(await page.locator('#mapsCanvas [data-map-place="Nameless Cavern"]').count(),0);
    await search('Soaring in the Sky',/^Soaring In The Sky Landmark$/i);
    await page.waitForFunction(()=>document.querySelector('#td73-location-record [data-td63-map-mon="murkrow"] + small')
     ?.textContent.match(/Lv 45.*Eon Flute.*moving flock/i));
    assert.equal(await page.locator('#mapsCanvas [data-map-place="Soaring in the Sky"]').count(),0);
   }
   console.log(JSON.stringify({game,mapped:inventory.mapped,routes:inventory.routes,gyms:inventory.gyms.length,services:inventory.services.length}));
  }
  for(const [game,name,requirement] of [
   ['X','Volcanion',/Past Mystery Gift.*70 example.*distribution has ended/is],
   ['Y','Xerneas',/Trade or transfer.*Pokémon X\./is],
   ['Omega Ruby','Bulbasaur',/Trade or transfer.*compatible game.*earlier game/is],
   ['X','Aerodactyl',/Ambrette Town.*Fossil Lab.*Lv 20.*Glittering Cave.*Rock Smash.*Old Amber/is],
   ['Alpha Sapphire','Cradily',/Rustboro City.*Devon Corporation.*Go-Goggles.*Lileep.*Level 40/is],
   ['Y','Aegislash',/Honedge.*Level 35.*Dusk Stone.*Terminus Cave.*B2F/is],
   ['Omega Ruby','Probopass',/Nosepass.*Level up inside New Mauville/is],
   ['Y','Furfrou',/Friseur Furfrou.*10 style points.*50 style points.*five days/is],
   ['Alpha Sapphire','Shellos',/search Routes 103 and 110.*East Sea Shellos/i],
   ['X','Giratina Origin',/Griseous Orb.*Terminus Cave/],
   ['Alpha Sapphire','Giratina Origin',/Griseous Orb.*underwater.*Route 130/]
  ]){
   await page.locator('#dexTab').click();
   await page.locator('#dexGame').selectOption(game);
   await page.locator('#dexInput').fill(name);
   await page.locator('#dexResults').getByRole('button',{name:new RegExp('^'+name+'$','i')}).first().click();
   const card=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:requirement});
   assert.match(await card.textContent({timeout:8000}),requirement);
  }
  for(const [game,note] of [
   ['Y',/Moss Rock on Route 20/],['Omega Ruby',/Moss Rock in Petalburg Woods/]
  ]){
   await page.locator('#dexTab').click();
   await page.locator('#dexGame').selectOption(game);
   await page.locator('#dexInput').fill('Eevee');
   await page.locator('#dexResults').getByRole('button',{name:/Eevee/i}).first().click();
   await page.waitForFunction(source=>new RegExp(source).test(document.querySelector('#dexResult')?.textContent||''),note.source,{timeout:12000});
  }
  for(const [game,place] of [['X','Coumarine City'],['Alpha Sapphire','Slateport City']]){
   await page.locator('#dexTab').click();
   await page.locator('#dexGame').selectOption(game);
   await page.locator('#dexInput').fill('Azurill');
   await page.locator('#dexResults').getByRole('button',{name:/^Azurill$/i}).click();
   const requirement=new RegExp('Breed a female Marill.*Sea Incense.*'+place,'i');
   const source=page.locator('#td56DexEncounters').filter({hasText:requirement});
   assert.match(await source.textContent({timeout:8000}),requirement);
  }
  await page.locator('#dexTab').click();
  await page.locator('#dexGame').selectOption('X');
  await page.locator('#dexInput').fill('Spritzee');
  await page.locator('#dexResults').getByRole('button',{name:/^Spritzee$/i}).click();
  const safariEgg=page.locator('#td56DexEncounters .td77-dex-acquisition').filter({hasText:/Egg move · Captivate/});
  assert.match(await safariEgg.textContent({timeout:8000}),/female Spritzee.*Postgame.*Fairy-type Friend Safari.*slot 2/is);
  for(const [game,pokemon,move,note] of [
   ['X','Goldeen','Sleep Talk',/Inkay · TM88 · Hotel Cyllage/],
   ['Omega Ruby','Treecko','Endeavor',/Aron · Move Tutor · Battle Resort.*16 BP.*Delta Episode/is],
   ['Alpha Sapphire','Torchic','Last Resort',/Minccino.*Mirage Spot Forest.*East Of Mossdeep City.*Eon Flute.*while it is active/is],
   ['Y','Bagon','Endure',/Chain breeding.*female Hoppip.*male Pachirisu.*female Ivysaur.*male Hoppip.*female Axew.*male Bulbasaur.*female Bagon.*male Axew/is]
  ]){
   await page.locator('#dexTab').click();
   await page.locator('#dexGame').selectOption(game);
   await page.locator('#dexInput').fill(pokemon);
   await page.locator('#dexResults').getByRole('button',{name:new RegExp('^'+pokemon+'$','i')}).click();
   const parent=page.locator('#td56DexEncounters .td77-dex-acquisition').filter({hasText:'Egg move · '+move});
   assert.match(await parent.textContent({timeout:8000}),note);
  }
  for(const [game,move,expected] of [
   ['X','luster-purge',/70\s*Power/],
   ['Y','ally-switch',/switches places.*Priority: 1/is],
   ['X','origin-pulse',/Introduced in Omega Ruby and Alpha Sapphire/],
   ['Omega Ruby','thousand-arrows',/Not obtainable in Generation VI/],
   ['Alpha Sapphire','diamond-storm',/50% chance.*Defense by one stage/]
  ]){
   await page.evaluate(([game,move])=>takDexMoveV68.open(move,'maps',game),[game,move]);
   const result=page.locator('#td68MoveResult').filter({hasText:expected});
   assert.match(await result.textContent({timeout:8000}),expected);
  }
  await page.evaluate(()=>takDexMoveV68.open('hydro-pump','maps','Y'));
  const hydro=page.locator('#td68MoveResult details').filter({hasText:/Rotom Wash · Form change/});
  assert.match(await hydro.textContent({timeout:8000}),/washing machine.*2F.*Lumiose City/s);
  await hydro.locator('summary').click();
  await hydro.locator('[data-td78-move-map="Lumiose City"]').first().click();
  assert.equal(await page.locator('#mapsDetails > h3').textContent(),'Lumiose City');
  await page.evaluate(()=>takDexMoveV68.open('flying-press','maps','Omega Ruby'));
  const costume=page.locator('#td68MoveResult details').filter({hasText:/Pikachu Libre · Costume move/});
  assert.match(await costume.textContent({timeout:8000}),/Slateport City.*Fallarbor Town.*Contest Hall green room.*Libre/s);
  await page.evaluate(()=>takDexMoveV68.open('volt-tackle','maps','Alpha Sapphire'));
  const volt=page.locator('#td68MoveResult').filter({hasText:/Light Ball Egg/});
  assert.match(await volt.textContent({timeout:8000}),/either parent the Light Ball.*Route 120.*Cosplay Pikachu cannot breed/is);
  await page.locator('#dexTab').click();
  await page.locator('#dexGame').selectOption('Omega Ruby');
  await page.locator('#dexInput').fill('Salamence');
  await page.locator('#dexResults').getByRole('button',{name:/^Salamence$/i}).click();
  await page.locator('#td77DexAbility').selectOption('moxie');
  assert.match(await page.locator('#td77HiddenAbility').textContent(),/Evolve Bagon at level 30.*Evolve Shelgon at level 50/);
  for(const [game,name,ability,note] of [
   ['X','Crobat','infiltrator',/Zubat at level 22.*Golbat.*high friendship/],
   ['Alpha Sapphire','Minccino','skill-link',/Mirage Spot Forest.*Eon Flute.*Search Level 10/]
  ]){
   await page.locator('#dexGame').selectOption(game);
   await page.locator('#dexInput').fill(name);
   await page.locator('#dexResults').getByRole('button',{name:new RegExp('^'+name+'$','i')}).click();
   await page.locator('#td77DexAbility').selectOption(ability);
   assert.match(await page.locator('#td77HiddenAbility').textContent(),note);
  }
  const metadata=await page.evaluate(async()=>{
   const [shuriken,recover]=await Promise.all(['water-shuriken','recover'].map(move=>api('move/'+move)));
   const legacy={name:'Water Shuriken',damageClass:'special'};
   td72MainlineCorrection(legacy,6);
   return [moveGenerationData(shuriken,6,'X').damageClass,moveGenerationData(shuriken,7,'Sun').damageClass,
    moveGenerationData(recover,6,'Alpha Sapphire').pp,legacy.damageClass];
  });
  assert.deepEqual(metadata,['physical','special',10,'physical']);
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  for(const game of games){
   if(game.length===1)await encounter(game,'Friend Safari','Kiloude City','riolu',/Fighting.*Slot 3/i);
   else{
    await encounter(game,'hoenn-safari-zone · area-4','Safari Zone','pinsir',/Area 4.*Mach Bike and Surf/i);
    await encounter(game,'New Mauville','New Mauville','magnemite',/22–25/);
    await encounter(game,'mirage-spot-forest · west-of-route-105','Mirage Spot Forest','graveler',/West Of Route 105.*33–36.*Eon Flute/is);
    await encounter(game,'shoal-cave · ice-room','Shoal Cave','snorunt',/Ice Room.*31–34.*Low tide/i);
   }
   const trade=await page.evaluate(async game=>{
    const id=game.length===1?109:1,name=id===109?'koffing':'bulbasaur';
    const pack=await takDexEncounterV55.get(game);
    return td62Progress.acquisition(game,{id,name},pack,[],null).source;
   },game);
   assert.equal(trade,game.length===1?'serebii-xy-transfer-catalog':'serebii-oras-transfer-catalog');
   const evolved=await page.evaluate(async game=>{
    const pack=await takDexEncounterV55.get(game),kalos=game.length===1;
    const id=kalos?409:346,name=kalos?'rampardos':'cradily';
    const path=td62Progress.acquisition(game,{id,name},pack,[],null).path;
    return [path?.stage,path?.level,path?.initial?.method];
   },game);
   assert.deepEqual(evolved,game.length===1?['Cranidos',30,'fossil']:['Lileep',40,'fossil']);
   const donor=await page.evaluate(async game=>{
    const species=game==='X'?'swirlix':game==='Y'?'spritzee':'pinsir';
    const move=game==='X'?'copycat':game==='Y'?'captivate':'close-combat';
    return (await takDexDB74.eggParentRoutes(game,species)).find(record=>record.move===move)?.parent;
   },game);
   assert.equal(donor,game.length===1?'skitty':'heracross');
   const history=await page.evaluate(async game=>{
    const [cryogonal,koffing,weezing]=await Promise.all(['cryogonal','koffing','weezing'].map(async name=>{
     try{return await takDexDB74.api('pokemon/'+name);}
     catch(error){throw new Error(name+': '+error.message,{cause:error});}
    }));
    const stats=Object.fromEntries(td76HistoricalStats(cryogonal,game).map(r=>[r.stat.name,r.base_stat]));
    const abilities=[koffing,weezing].map(mon=>historicalAbilities(mon,game).map(row=>row.ability.name));
    return [stats.hp,stats.attack,stats.defense,abilities];
   },game);
   assert.deepEqual(history,[70,50,30,[['levitate'],['levitate']]]);
   const family=await page.evaluate(async game=>(await takDexDB74.evolutionFamily(game,700)).map(row=>row.name),game);
   assert.equal(family[0],'eevee');
   assert.equal(family.length,9);
   assert.ok(family.includes('sylveon'));
   console.log(game+' offline map, encounters, Egg moves, evolutions and historical data passed');
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
