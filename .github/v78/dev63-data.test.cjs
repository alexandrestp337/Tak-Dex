const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const vm=require('node:vm');

const root=path.resolve(__dirname,'../..'),context={};
vm.runInNewContext(fs.readFileSync(path.join(root,'acquisition-v77.js'),'utf8'),context);
const acquisition=context.takDexAcquisitionV77;
function pack(game){
 return require(path.join(root,'db74','e-'+game.toLowerCase().replaceAll(' ','-')+'.json'));
}

test('All visible X/Y and ORAS grouped encounters have a timing gate or a sourced note',()=>{
 const expected={
  X:[517,430,0],Y:[517,429,0],
  'Omega Ruby':[222,179,6],'Alpha Sapphire':[222,179,6]
 };
 for(const [game,sizes] of Object.entries(expected)){
  const data=pack(game),species=new Map(data.mons.map(row=>[row[0],row[1]]));
  let timed=0,conditional=0,filtered=0;
  for(const [id,rows] of Object.entries(data.entries)){
   const normalized=new Set();
   for(const raw of rows){
    const name=species.get(Number(id)),row=acquisition.encounterDisplay(game,raw,name);
    const key=JSON.stringify(row);
    if(!row||row!==raw&&normalized.has(key)){filtered++;continue;}
    if(row!==raw)normalized.add(key);
    if(acquisition.encounterRoute(game,row,name)){timed++;continue;}
    assert.ok(acquisition.conditionalEncounterNote(game,row,name),[game,name,row].join(' / '));
    conditional++;
   }
  }
  assert.deepEqual([timed,conditional,filtered],sizes);
 }
});

test('Egg parent asset validates and remains version scoped',()=>{
 const {bundleShape}=require(path.join(root,'offline-data.js'));
 const data=require(path.join(root,'db74','egg-parents-gen6.json'));
 assert.ok(bundleShape('egg-parents-gen6.json',data));
 assert.equal(bundleShape('egg-parents-gen6.json',{X:{}}),false);
 assert.equal(data.X.froakie.find(row=>row.move==='camouflage').parent,'stunfisk');
 assert.equal(data.Y.froakie.find(row=>row.move==='camouflage').parent,'skrelp');
 assert.equal(data.X.gible.some(row=>row.move==='sand-tomb'&&row.parent==='trapinch'),false);
 assert.equal(data['Omega Ruby'].ralts.some(row=>row.move==='confuse-ray'&&row.parent==='volbeat'),false);
 assert.equal(data.X.pidgey.find(row=>row.move==='air-cutter').parent,'farfetchd');
 assert.equal(data['Omega Ruby'].poochyena.find(row=>row.move==='covet').parent,'slakoth');
 assert.deepEqual(Object.values(data).map(game=>Object.values(game).flat().length),[2182,2158,1071,1054]);
 assert.equal(data.X.swirlix.find(row=>row.move==='copycat').parent,'skitty');
 assert.match(data.Y.swirlix[0].motherAccess,/Postgame.*Fairy-type Friend Safari.*slot 2/);
 assert.equal(data.Y.spritzee.find(row=>row.move==='captivate').parent,'skitty');
 assert.match(data.X.spritzee[0].motherAccess,/Postgame.*Fairy-type Friend Safari.*slot 2/);
 assert.match(data['Omega Ruby'].pinsir.find(row=>row.move==='close-combat').access,/Acro Bike.*long grass/);
 assert.equal(data['Alpha Sapphire'].pinsir.find(row=>row.move==='close-combat').parent,'heracross');
 assert.equal(Object.hasOwn(data['Omega Ruby'],'lotad'),false);
 assert.equal(Object.hasOwn(data['Alpha Sapphire'],'seedot'),false);
 assert.equal(data.X.bulbasaur[0].mother,'ivysaur');
 assert.equal(data.X.bulbasaur[0].motherPlace,'Friend Safari');
 assert.equal(data['Omega Ruby'].pichu[0].mother,'pikachu');
});

test('Incense Egg moves record the evolved female, compatible donor and regional shop',()=>{
 const data=require(path.join(root,'db74','egg-parents-gen6.json'));
 const {bundleShape}=require(path.join(root,'offline-data.js'));
 const kalos=data.X.azurill.find(row=>row.move==='body-slam');
 const hoenn=data['Omega Ruby'].azurill.find(row=>row.move==='body-slam');
 assert.deepEqual([kalos.mother,kalos.parent,kalos.incense,kalos.incensePlace],['marill','lapras','Sea Incense','Coumarine City']);
 assert.deepEqual([hoenn.mother,hoenn.parent,hoenn.incensePlace],['marill','jigglypuff','Slateport City']);
 assert.equal(data['Alpha Sapphire'].chingling[0].incense,'Pure Incense');
 assert.equal(data.Y.bonsly[0].incense,'Rock Incense');
 const invalid={...data,X:{azurill:[{...kalos,mother:'',motherMin:-1}]}};
 assert.equal(bundleShape('egg-parents-gen6.json',invalid),false);
});


test('Supplemental ORAS rows are valid, source-scoped and usable',()=>{
 const {bundleShape}=require(path.join(root,'offline-data.js'));
 const data=require(path.join(root,'db74','oras-encounter-additions.json'));
 assert.ok(bundleShape('oras-encounter-additions.json',data));
 for(const [game,entries] of Object.entries(data)){
  const raw=pack(game),members=new Set(raw.mons.map(row=>String(row[0])));
  const rows=Object.values(entries).flat();
  assert.equal(rows.length,925);
  for(const [id,group] of Object.entries(entries)){
   assert.ok(members.has(id));
   assert.equal(new Set(group.map(row=>JSON.stringify(row))).size,group.length);
   for(const row of group){
    if(!row[0].startsWith('mirage-spot-'))assert.ok(!(raw.entries[id]||[]).some(p=>p[0]===row[0]&&p[1]===row[1]&&!p[4]?.length));
    assert.ok(acquisition.encounterRoute(game,row)||acquisition.conditionalEncounterNote(game,row));
   }
  }
  assert.deepEqual(entries[441].filter(row=>row[0].startsWith('hoenn-route-104')).map(row=>[row[0],row[2]]),
   [['hoenn-route-104 · north-oras',7],['hoenn-route-104 · south-oras',5]]);
  const relicanth=entries[369].find(row=>row[0]==='hoenn-route-128 · underwater');
  assert.deepEqual(relicanth,['hoenn-route-128 · underwater','seaweed',35,35,[]]);
  assert.match(acquisition.encounterRoute(game,relicanth).note,/Dive.*Mind Badge/);
  assert.ok(entries[game==='Omega Ruby'?690:692].some(row=>row[0]==='hoenn-route-105'&&row[1]==='dexnav'));
 }
});

test('ORAS fixed encounters and wild flocks use their exact levels and story gates',()=>{
 const data=require(path.join(root,'db74','oras-encounter-additions.json'));
 const levels={198:45,276:40,278:40,279:40,333:40,425:45,628:45};
 for(const game of ['Omega Ruby','Alpha Sapphire']){
  for(const [id,level] of Object.entries(levels)){
   const flock=data[game][id].find(row=>row[1]==='soaring');
   assert.deepEqual(flock,['soaring-in-the-sky','soaring',level,level,[]]);
   assert.equal(acquisition.encounterRoute(game,flock).rank,7);
   assert.match(acquisition.conditionalEncounterNote(game,flock),/Eon Flute.*moving flock/);
  }
  const voltorb=acquisition.encounterDisplay(game,['new-mauville','static',25,25,[]],'voltorb');
  assert.equal(voltorb[2],20);
  assert.equal(voltorb[3],20);
  assert.match(acquisition.hidden(game,'kecleon','protean'),/Mossdeep Space Center.*Delta Episode.*astronaut.*Protean/);
 }
});


test('Fossil and in-game trade conditions stay edition specific',()=>{
 const get=(game,species)=>acquisition.specialAcquisition(game,species);
 assert.match(get('X','omanyte').detail,/found in Y.*Trade/);
 assert.match(get('Y','omanyte').detail,/Hall of Fame.*Glittering Cave/);
 assert.match(get('Omega Ruby','kabuto').detail,/Cave of Origin.*Mirage spots/);
 assert.match(get('Alpha Sapphire','kabuto').detail,/found in Omega Ruby/);
 assert.match(get('Omega Ruby','amaura').detail,/held item from X or Y/);
 assert.match(get('X','froakie').detail,/Shauna.*if you chose Chespin/);
 assert.match(get('Alpha Sapphire','makuhita').detail,/Trade Slakoth.*Petalburg Woods/);
 assert.equal(get('Emerald','kabuto'),null);
});

test('Gen VI local evolution catalog preserves branching and special requirements',()=>{
 const {bundleShape}=require(path.join(root,'offline-data.js'));
 const routes=require(path.join(root,'db74','gen6-evolutions.json'));
 assert.ok(bundleShape('gen6-evolutions.json',routes));
 assert.equal(Object.keys(routes).length,355);
 assert.deepEqual(routes[350],[349,['Trade while holding a Prism Scale.','Level up with Beauty at least 170.']]);
 assert.match(routes[292][1][0],/free party slot.*regular Poké Ball/);
 assert.deepEqual(routes[470],[133,['moss-rock']]);
 assert.deepEqual(routes[471],[133,['ice-rock']]);
 assert.match(routes[675][1][0],/Level 32.*Dark-type Pokémon in the party/);
 assert.match(routes[700][1][0],/Fairy-type move.*two hearts/);
 assert.match(routes[706][1][0],/Level 50.*rain in the overworld/);
 assert.equal(bundleShape('gen6-evolutions.json',{350:routes[350]}),false);
});
test('Gen VI Mythical distributions and Phione breeding are distinguished from native encounters',()=>{
 const find=acquisition.specialAcquisition;
 for(const game of ['X','Y','Omega Ruby','Alpha Sapphire']){
  for(const [name,level] of [['mew',100],['diancie',50],['hoopa',50],['volcanion',70]]){
   const gift=find(game,name);
   assert.equal(gift.method,'Past Mystery Gift');
   assert.equal(gift.levels,'Lv '+level+' example');
   assert.match(gift.detail,/historical distribution.*distribution has ended.*Trade/);
  }
  assert.match(find(game,'phione').detail,/Manaphy.*Ditto.*cannot evolve/);
 }
 assert.match(find('X','deoxys-normal').detail,/Trade.*Omega Ruby or Alpha Sapphire/);
 assert.equal(find('Omega Ruby','deoxys-normal'),null);
 assert.equal(find('Platinum','manaphy'),null);
});
test('Every supported Gen VI Mega form has a sourced acquisition requirement',()=>{
 const {pokemon}=require(path.join(root,'db74','index.json'));
 for(const [game,[maximum,count]] of Object.entries({X:[10063,30],Y:[10063,30],'Omega Ruby':[10090,48],'Alpha Sapphire':[10090,48]})){
  const forms=Object.entries(pokemon).filter(([name,id])=>name.includes('-mega')&&id<=maximum);
  assert.equal(forms.length,count);
  for(const [form] of forms){
   const source=acquisition.formAcquisition(game,form);
   assert.equal(source?.method,'Battle form',game+' / '+form);
   assert.ok(!source.requirement.startsWith('Use the stone'),game+' / '+form);
  }
 }
 const note=(game,form)=>acquisition.formAcquisition(game,form).requirement;
 assert.match(note('Y','charizard-mega-x'),/Trade.*from X/);
 assert.match(note('X','aggron-mega'),/Trade.*from Y/);
 assert.match(note('Y','aggron-mega'),/Cyllage Gym.*8:00 and 8:59 PM/);
 assert.match(note('Omega Ruby','latios-mega'),/story-gift.*Southern Island/);
 assert.match(note('Alpha Sapphire','latios-mega'),/Littleroot Town.*Delta Episode/);
 assert.match(note('Omega Ruby','deoxys-speed'),/Delta Episode.*Professor Cozmo/);
 assert.match(note('Y','rotom-wash'),/Sycamore.*Lumiose City/);
});

test('Every shipped Gen VI legacy form has a reviewed acquisition status',()=>{
 const {pokemon}=require(path.join(root,'db74','index.json'));
 for(const [game,maximum] of Object.entries({X:10063,Y:10063,'Omega Ruby':10090,'Alpha Sapphire':10090})){
  const forms=Object.entries(pokemon).filter(([,id])=>id>10000&&id<=maximum);
  assert.equal(forms.length,maximum-10000);
  for(const [name] of forms)assert.ok(acquisition.formAcquisition(game,name)?.requirement,game+' '+name);
 }
 const form=(game,name)=>acquisition.formAcquisition(game,name);
 assert.equal(form('Y','floette-eternal').method,'Unreleased form');
 assert.match(form('X','basculin-blue-striped').requirement,/Good Rod.*Route 15/);
 assert.match(form('Y','basculin-blue-striped').requirement,/Super Rod.*Route 15/);
 assert.match(form('Alpha Sapphire','basculin-blue-striped').requirement,/Trade.*X or Y/);
 assert.match(form('X','giratina-origin').requirement,/Terminus Cave.*Trade or transfer/);
 assert.match(form('Omega Ruby','giratina-origin').requirement,/underwater.*Route 130/);
 assert.match(form('Y','landorus-therian').requirement,/all three.*Reflection Cave/);
 assert.match(form('Alpha Sapphire','landorus-therian').requirement,/any.*Mauville/);
 assert.match(form('X','gourgeist-super').requirement,/Route 16.*Trade Pumpkaboo.*retain its size/);
 assert.equal(form('Black 2','giratina-origin'),null);
});
test('Reviewed Gen VI hidden abilities name their real acquisition methods',()=>{
 assert.match(acquisition.hidden('X','froakie','protean'),/Frogadier.*Water Friend Safari.*Breed/);
 assert.match(acquisition.hidden('Y','braixen','magician'),/Braixen.*Fire Friend Safari/);
 assert.equal(acquisition.hidden('Y','braixen','blaze'),'');
 assert.match(acquisition.hidden('Omega Ruby','shroomish','quick-feet'),/Petalburg Woods.*DexNav/);
 assert.match(acquisition.hidden('X','shroomish','quick-feet'),/Friend Safari.*female Breloom with Technician/);
});

test('Kalos hordes and Hoenn DexNav use historical abilities and edition-specific paths',()=>{
 const hidden=acquisition.hidden;
 for(const game of ['X','Y']){
  assert.match(hidden(game,'gulpin','gluttony'),/Route 5.*Horde.*clear weather/);
  assert.match(hidden(game,'zangoose','toxic-boost'),/Route 8.*Horde/);
  assert.equal(hidden(game,'gulpin','sticky-hold'),'');
 }
 assert.match(hidden('Omega Ruby','seedot','pickpocket'),/Route 102.*Detector Mode.*Search Level 10/);
 assert.equal(hidden('Alpha Sapphire','seedot','pickpocket'),'');
 assert.match(hidden('Alpha Sapphire','lotad','own-tempo'),/Route 102.*Search Level 10/);
 assert.match(hidden('Omega Ruby','skrelp','adaptability'),/Route 105.*Cave of Origin.*surfing.*Search Level 10/);
 assert.equal(hidden('Alpha Sapphire','skrelp','adaptability'),'');
 assert.match(hidden('Omega Ruby','cubchoo','rattled'),/Shoal Cave.*tide.*Cave of Origin.*Search Level 10/);
 assert.match(hidden('Alpha Sapphire','aron','heavy-metal'),/Granite Cave.*Mach Bike.*Horde Encounter/);
 assert.match(hidden('Alpha Sapphire','abra','magic-guard'),/Granite Cave.*Balance Badge.*Search Level 10/);
 assert.match(hidden('Omega Ruby','azumarill','sap-sipper'),/Route 102.*surfing.*Balance Badge/);
 assert.match(hidden('Omega Ruby','feebas','adaptability'),/Route 119.*Catch the species first.*DexNav Search.*surfing/);
 assert.match(hidden('Alpha Sapphire','pinsir','moxie'),/Safari Zone.*Mach Bike and Surf.*long grass.*DexNav/);
});

test('Gen VI Hidden Ability sources preserve exact level and conditional evolutions',()=>{
 const get=acquisition.hidden;
 for(const game of ['X','Y']){
  assert.match(get(game,'salamence','moxie'),/Dragon Friend Safari.*Evolve Shelgon at level 50/);
  assert.equal(get(game,'salamence','intimidate'),'');
 }
 for(const game of ['Omega Ruby','Alpha Sapphire']){
  assert.match(get(game,'salamence','moxie'),/Meteor Falls.*Horde.*Evolve Bagon at level 30.*Evolve Shelgon at level 50/);
  assert.match(get(game,'frillish-male','damp'),/Cave of Origin.*surfing.*Search Level 10/);
 }
 assert.equal(get('Black','salamence','moxie'),'');
 assert.match(get('X','crobat','infiltrator'),/Zubat at level 22.*Golbat.*high friendship/);
 assert.match(get('Y','clefable','unaware'),/Fairy Friend Safari.*Clefairy.*Moon Stone/);
 assert.match(get('X','glaceon','ice-body'),/Ice Rock in Frost Cavern.*Surf/);
 assert.match(get('Omega Ruby','glaceon','ice-body'),/Shoal Cave Ice Room at low tide/);
 const raichu=get('Alpha Sapphire','raichu','lightning-rod');
 assert.match(raichu,/Safari Zone.*Thunder Stone/);
 assert.doesNotMatch(raichu,/Cosplay/);
 const minccino=get('Omega Ruby','minccino','skill-link');
 assert.match(minccino,/Mirage Spot Forest.*Eon Flute.*Search Level 10/);
});
test('Shoal Cave named rooms preserve encounter method, tides and distinct ice-room hordes',()=>{
 const rows=require(path.join(root,'db74','oras-encounter-additions.json'));
 for(const [game,entries] of Object.entries(rows)){
  const room=(id,method)=>entries[id].filter(row=>row[0].startsWith('shoal-cave · ')&&row[1]===method);
  assert.deepEqual(room(361,'walk'),[['shoal-cave · ice-room','walk',31,34,[]],['shoal-cave · low-tide','walk',34,34,[]]]);
  assert.deepEqual(room(42,'surf'),[['shoal-cave · high-tide','surf',25,35,[]]]);
  assert.deepEqual(room(87,'dexnav').map(row=>row[0]),['shoal-cave · high-tide','shoal-cave · low-tide']);
  assert.match(acquisition.conditionalEncounterNote(game,room(42,'surf')[0]),/Route 125.*High tide.*9 AM–3 PM.*Surf inside/);
  assert.match(acquisition.conditionalEncounterNote(game,room(361,'walk')[0]),/Low tide.*3–9 AM/);
  assert.match(acquisition.conditionalEncounterNote(game,room(320,'super-rod')[0]),/Super Rod in Mossdeep City/);
  const ice=pack(game).entries[361].find(row=>row[0]==='shoal-cave · b3f');
  assert.equal(acquisition.encounterDisplay(game,ice,'snorunt')[0],'shoal-cave · ice-room');
  assert.equal(acquisition.encounterDisplay('Emerald',ice,'snorunt')[0],'shoal-cave · b3f');
 }
});

test('Named Hoenn cave encounters preserve floors, editions and separate field requirements',()=>{
 const data=require(path.join(root,'db74','oras-encounter-additions.json'));
 for(const [game,entries] of Object.entries(data)){
  const actual=game==='Omega Ruby'?303:302;
  const opposite=game==='Omega Ruby'?302:303;
  const basement='granite-cave · b2f';
  const route=(id,place,method)=>entries[id].find(row=>row[0]===place&&row[1]===method);
  assert.ok(route(actual,basement,'walk'));
  assert.equal((entries[opposite]||[]).some(row=>row[0]===basement),false);
  const gran=acquisition.encounterRoute(game,route(actual,basement,'walk'));
  assert.equal(gran.rank,2);
  assert.match(gran.note,/Mach Bike/);
  const bagon=route(371,'meteor-falls · backsmall-room','walk');
  assert.deepEqual(bagon.slice(2,4),[37,40]);
  assert.equal(acquisition.encounterRoute(game,bagon).rank,8);
  assert.match(acquisition.encounterRoute(game,bagon).note,/Waterfall.*Rain Badge/);
  const cavern=route(73,'seafloor-cavern · entrance','surf');
  assert.deepEqual(cavern.slice(2,4),[30,35]);
  assert.match(acquisition.encounterRoute(game,cavern).note,/Dive.*Mind Badge.*Surf/);
  assert.match(acquisition.encounterRoute(game,route(actual,'cave-of-origin','walk')).note,/Seafloor Cavern.*Sootopolis/);
 }
});

test('Hoenn Safari grass and Victory Road fishing keep their specific access conditions',()=>{
 const versions=require(path.join(root,'db74','oras-encounter-additions.json'));
 for(const [game,rows] of Object.entries(versions)){
  const group=(id,place,method)=>rows[id].find(row=>row[0]===place&&row[1]===method);
  const rhyhorn=group(111,'hoenn-safari-zone · area-3','walk');
  const heracross=group(214,'hoenn-safari-zone · area-3','long-grass');
  const pinsir=group(127,'hoenn-safari-zone · area-4','long-grass');
  assert.match(acquisition.encounterRoute(game,rhyhorn).note,/Mach Bike.*tall grass/);
  assert.match(acquisition.encounterRoute(game,heracross).note,/Acro Bike.*long grass/);
  assert.match(acquisition.encounterRoute(game,pinsir).note,/Mach Bike and Surf/);
  const barboach=group(339,'hoenn-victory-road · 2f','good-rod');
  assert.equal(acquisition.encounterRoute(game,barboach).rank,8);
  assert.match(acquisition.encounterRoute(game,barboach).note,/Waterfall.*2F.*Good Rod/);
  const id=game==='Omega Ruby'?303:302;
  assert.ok(group(id,'hoenn-victory-road · entrance-1f-and-b1f','walk'));
 }
});

test('Reviewed Mirage slots replace stale area labels and encounter ranges',()=>{
 const {mergeWildRows}=require(path.join(root,'offline-data.js'));
 const data=require(path.join(root,'db74','oras-encounter-additions.json'));
 for(const [game,all] of Object.entries(data)){
  const mirage=Object.values(all).flat().filter(row=>row[0].startsWith('mirage-spot-'));
  assert.equal(mirage.length,111);
  assert.equal(new Set(mirage.map(row=>row[0])).size,32);
  const raw=pack(game);
  const onix=mergeWildRows(raw.entries[95],all[95]).rows;
  assert.ok(onix.some(row=>row[0]==='mirage-spot-cave · north-of-fortree-city'));
  assert.ok(!onix.some(row=>row[0]==='mirage-spot-cave · north-of-fortree'));
  const coarse=raw.entries[75].find(row=>row[0]==='mirage-spot-forest · west-of-route-105');
  const graveler=mergeWildRows(raw.entries[75],all[75]).rows.filter(row=>row[0]===coarse[0]);
  assert.deepEqual(graveler,[[coarse[0],'rock-smash',33,36,[]]]);
  assert.doesNotMatch(acquisition.conditionalEncounterNote(game,graveler[0],'graveler'),/level range differs/);
  const frillish=all[592].find(row=>row[0]==='hoenn-route-105');
  assert.deepEqual(frillish,['hoenn-route-105','dexnav',25,25,[]]);
  assert.match(acquisition.conditionalEncounterNote(game,frillish,'frillish-male'),/Cave of Origin.*surfing/);
  assert.equal(acquisition.mapAlias(game,'sealed-chamber'),'Route 134');
 }
 assert.ok(data['Omega Ruby'][538].some(row=>row[0]==='hoenn-route-112 · north'));
 assert.ok(data['Alpha Sapphire'][539].some(row=>row[0]==='hoenn-route-112 · north'));
});
test('Kalos story presets include the verified friends and Flare scientists',()=>{
 const script=fs.readFileSync(path.join(root,'app.js'),'utf8');
 const start=script.indexOf('const td63KalosStory='),end=script.indexOf('const td63FirstChallengePresets=',start);
 const story=vm.runInNewContext(script.slice(start,end)+'\n td63KalosStory');
 assert.equal(Object.keys(story).length,56);
 assert.deepEqual(Array.from(story['Tierno · Route 5'][0].slice(0,3)),['corphish',12,'shell-armor']);
 assert.deepEqual(Array.from(story['Xerosic · Lysandre Labs'][1][4]),['superpower','payback','psycho-cut','retaliate']);
 assert.equal(story['Shauna · Aquacorde Town · Fennekin starter'][0][0],'chespin');
 assert.equal(story['Shauna · Route 19 · Chespin starter'][2][0],'greninja');
 assert.equal(story['Mable · Frost Cavern'][0][2],'flash-fire');
});
test('Regional map notes distinguish dynamic sightings from fixed capture sites',()=>{
 const note=acquisition.mapEncounterContext;
 assert.match(note('X','roaming-kalos'),/different routes.*final capture.*Sea Spirit/);
 assert.match(note('Omega Ruby','mirage-spot-cave'),/Eon Flute.*rotate daily/);
 assert.match(note('Alpha Sapphire','gnarled-den'),/west side of Mt. Chimney.*Reshiram and Zekrom/);
 assert.match(note('Alpha Sapphire','pathless-plain'),/south of Pacifidlog.*maximum Effort Values/);
 assert.equal(note('Emerald','gnarled-den'),'');
});
test('Route 22 Waterfall timing applies to the lower yellow flowers and TM26 in X and Y',()=>{
 const cohort=['azumarill','bibarel','diggersby','dunsparce','farfetchd','litleo','psyduck','riolu'];
 for(const game of ['X','Y']){
  const data=pack(game),names=new Map(data.mons.map(([id,name])=>[id,name]));
  const seen=[],surf=[];
  for(const [id,rows] of Object.entries(data.entries)){
   for(const row of rows.filter(row=>row[0]==='kalos-route-22')){
    const gate=acquisition.encounterRoute(game,row);
    if(row[1]==='yellow-flowers'){
     seen.push(names.get(Number(id)));
     assert.equal(gate.rank,8);
     assert.match(gate.note,/Surf and Waterfall.*Iceberg Badge/);
     assert.equal(acquisition.conditionalEncounterNote(game,row),gate.note);
    }else if(row[1]==='surf'){
     surf.push(names.get(Number(id)));
     assert.equal(gate.rank,3);
     assert.equal(acquisition.conditionalEncounterNote(game,row),gate.note);
    }else if(row[1]==='walk')assert.equal(gate.rank,0);
    else assert.equal(gate,null,game+' '+row[1]);
   }
  }
  assert.deepEqual(seen.sort(),cohort);
  assert.deepEqual(surf.sort(),['azumarill','psyduck']);
  assert.equal(acquisition.encounterRoute(game,['kalos-route-21','surf',50,52,[]]),null);
  assert.equal(acquisition.machineGate(game,'tm26')[0],8);
  assert.match(acquisition.machineLocation(game,'tm26'),/lower section.*Surf, Waterfall and Strength.*Iceberg Badge/);
  assert.equal(acquisition.encounterRoute(game,['kalos-route-22','yellow-flowers',25,26,['unknown-condition']]),null);
 }
 for(const game of ['Omega Ruby','Alpha Sapphire','Emerald']){
  assert.equal(acquisition.encounterRoute(game,['kalos-route-22','yellow-flowers',25,26,[]]),null);
  if(game==='Emerald')assert.equal(acquisition.machineGate(game,'tm26'),undefined);
  else assert.match(acquisition.machineGate(game,'tm26')[1],/Seafloor Cavern.*Strength.*Room 9/);
 }
 for(const game of ['Omega Ruby','Alpha Sapphire'])assert.equal(acquisition.machineLocation(game,'tm26'),'Seafloor Cavern');
});

test('Gen VI machine pickup is separate from field use and edition-local map destinations',()=>{
 assert.equal(acquisition.machineGate('X','hm04')[0],1);
 assert.match(acquisition.machineGate('Y','hm04')[1],/Cliff Badge permits field use/);
 assert.equal(acquisition.machineGate('X','hm05')[0],7);
 assert.match(acquisition.machineGate('Y','hm05')[1],/Iceberg Badge permits field use/);
 assert.equal(acquisition.machineGate('Omega Ruby','hm06')[0],2);
 assert.match(acquisition.machineGate('Alpha Sapphire','hm06')[1],/Dynamo Badge permits field use/);
 assert.equal(acquisition.machineGate('Alpha Sapphire','tm24')[0],7);
 assert.equal(acquisition.machineGate('Y','tm05')[0],10);
 assert.equal(acquisition.mapAlias('X','battle-maison'),'Kiloude City');
 assert.equal(acquisition.mapAlias('Alpha Sapphire','battle-maison'),'Battle Resort');
 assert.equal(acquisition.mapAlias('Omega Ruby','route-104','south-oras'),'Route 104 South');
 assert.equal(acquisition.mapAlias('Y','route-104','south-oras'),null);
});

test('Verified Gen VI machine access includes shop prices and precise story and field gates',()=>{
 for(const game of ['X','Y']){
  assert.deepEqual(Array.from(acquisition.machineGate(game,'tm07')),[
   2,'Pass through Reflection Cave after the Cliff Badge. Buy it at the Shalour City Poké Mart.']);
  assert.match(acquisition.machineGate(game,'tm19')[1],/Rumble Badge.*Surf.*Route 8/);
  assert.match(acquisition.machineGate(game,'tm43')[1],/Plant Badge.*Kalos Power Plant/);
 }
 for(const game of ['Omega Ruby','Alpha Sapphire']){
  assert.equal(acquisition.machineGate(game,'tm01')[0],2);
  assert.match(acquisition.machineGate(game,'tm01')[1],/Steven’s Letter.*₽5,000/);
  assert.match(acquisition.machineGate(game,'tm13')[1],/Surf.*Dive.*Mind Badge/);
  assert.match(acquisition.machineGate(game,'tm21')[1],/friendship below 50/);
  assert.match(acquisition.machineGate(game,'tm27')[1],/friendship above 150/);
  assert.match(acquisition.machineGate(game,'tm63')[1],/Delta Episode.*S.S. Ticket.*Cabin 8/);
  assert.match(acquisition.machineGate(game,'tm79')[1],/low tide.*Mach Bike/);
  assert.equal(acquisition.encounterRoute(game,['hoenn-route-110','walk',12,12,[]]).rank,2);
 }
});
test('All indexed Gen VI machines have a source gate and retain special requirements',()=>{
 const catalogs=require(path.join(root,'db74','machines.json'));
 for(const [game,group] of Object.entries({X:'x-y',Y:'x-y','Omega Ruby':'omega-ruby-alpha-sapphire','Alpha Sapphire':'omega-ruby-alpha-sapphire'})){
  assert.equal(catalogs[group].length,game.length===1?105:107);
  for(const {item} of catalogs[group]){
   assert.ok(acquisition.machineLocation(game,item),game+' '+item);
   assert.ok(acquisition.machineGate(game,item)?.[1],game+' '+item);
  }
 }
 assert.match(acquisition.machineGate('Y','tm97')[1],/Cut, Surf and Waterfall.*Iceberg Badge/);
 assert.match(acquisition.machineGate('X','tm95')[1],/360 and Backflip.*Rock Smash/);
 assert.equal(acquisition.machineGate('Alpha Sapphire','tm53')[0],10);
 assert.match(acquisition.machineGate('Omega Ruby','tm95')[1],/both bikes.*Battle Resort/);
 assert.equal(acquisition.mapAlias('Omega Ruby','trick-house'),'Route 110');
 assert.equal(acquisition.mapAlias('Alpha Sapphire','s-s-tidal'),'Slateport City');
});
test('Safari Hidden Ability sources require all slots even for a slot-one species',()=>{
 for(const game of ['X','Y']){
  assert.match(acquisition.hidden(game,'abra','magic-guard'),/Psychic Friend Safari.*slot 1.*All three slots/);
  assert.match(acquisition.hidden(game,'riolu','prankster'),/Fighting Friend Safari.*slot 3/);
  assert.equal(acquisition.hidden(game,'abra','synchronize'),'');
 }
 assert.match(acquisition.hidden('Omega Ruby','abra','magic-guard'),/Granite Cave.*Balance Badge/);
});

test('Supplemental Hoenn locations preserve floor and method-specific access',()=>{
 const data=require(path.join(root,'db74','oras-encounter-additions.json'));
 for(const game of ['Omega Ruby','Alpha Sapphire']){
  const magnemite=data[game][81].find(row=>row[0]==='new-mauville');
  assert.deepEqual(magnemite,['new-mauville','walk',22,25,[]]);
  assert.match(acquisition.encounterRoute(game,magnemite).note,/Cave of Origin.*Wattson/);
  const slab=data[game][42].filter(row=>row[0].startsWith('scorched-slab'));
  assert.equal(slab.length,6);
  assert.ok(slab.every(row=>acquisition.encounterRoute(game,row).rank===5));
  const oldRod=data[game][72].find(row=>row[0]==='dewford-town'&&row[1]==='old-rod');
  assert.equal(acquisition.encounterRoute(game,oldRod).rank,1);
 }
});
test('Gen VI cosmetic forms expose edition-specific acquisition on the base species',()=>{
 const details=(game,species)=>acquisition.formAcquisition(game,species)?.requirement;
 assert.match(details('X','vivillon'),/18 geographic patterns.*Fancy and Poké Ball/);
 assert.match(details('Y','furfrou'),/₽500.*10 style points.*50 style points.*five days/);
 assert.match(details('Omega Ruby','furfrou'),/Trade.*Slateport City.*five days/);
 assert.match(details('Omega Ruby','shellos'),/Routes 103 and 110.*West Sea/);
 assert.match(details('Alpha Sapphire','shellos'),/Routes 103 and 110.*East Sea/);
 assert.match(details('Alpha Sapphire','deerling'),/Route 117.*Spring Form/);
 assert.match(details('Y','flabebe'),/Route 4 red flowers.*Route 7 purple flowers/);
 assert.match(details('X','floette'),/Fairy-type Friend Safari.*never released/);
 assert.match(details('Omega Ruby','unown'),/south of Route 107.*28 letters and punctuation forms/);
 assert.match(details('Omega Ruby','genesect'),/second floor of Mauville City/);
 assert.equal(details('Black 2','unown'),undefined);
});
test('Numbered-route trainer records retain editions, battle format and exact forms',()=>{
 const context={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'gen6-route-trainers.js'),'utf8'),context);
 vm.runInNewContext(fs.readFileSync(path.join(root,'acquisition-v77.js'),'utf8'),context);
 const {Kalos,Hoenn}=context.window.takDexGen6RouteTrainers;
 assert.equal(Object.keys(Kalos).length,347);
 assert.equal(Object.keys(Hoenn).length,529);
 const kalos=Kalos['Fisherman Finn · Route 16'];
 assert.equal(kalos.party.map(row=>row[0]).join(','),'basculin-red-striped,basculin-blue-striped');
 assert.match(Kalos['Team Flare Grunt (Houndour) · Route 10'].condition,/Cliff Badge/);
 assert.match(Kalos['Sky Trainer Clara · Route 16'].condition,/eligible Pokémon/);
 assert.equal(Hoenn['Bug Catcher Kent · Route 119'].party[0][0],'dustox');
 const rematch=Hoenn['Youngster Calvin (after earning the Stone Badge) · Route 102'];
 assert.equal(rematch.party[0][1],12);
 assert.match(rematch.condition,/Stone Badge/);
 const members=[...Object.values(Kalos),...Object.values(Hoenn)].flatMap(row=>row.party);
 const knownMoves=new Set(Object.values(require(path.join(root,'db74','index.json')).moves));
 assert.ok(members.every(row=>row[4].length>=1&&row[4].length<=4&&row[4].every(move=>knownMoves.has(move))));
 assert.equal(members.filter(row=>row[2]).length,578);
 assert.equal(Kalos['Hex Maniac Josette · Route 19'].party.map(row=>row[0]).join(','),'pumpkaboo-small,pumpkaboo-large');
 assert.equal(Kalos['Hex Maniac Osanna · Route 16'].party[0][0],'pumpkaboo-small');
 const pyroar=Kalos['Pokémon Ranger Melina · Route 14'].party[1];
 assert.equal(pyroar[0],'pyroar-female');
 assert.equal(pyroar[5],668);
 assert.equal(Hoenn['Swimmer ♂ David · Route 109'].party[0][1],24);
 assert.equal(Hoenn['Swimmer ♂ Franklin · Route 133'].party[0][1],38);
 assert.equal(Kalos['Hex Maniac Raziah · Victory Road · Outside 3'].party[0][0],'gourgeist-small');
 assert.equal(Hoenn['Ace Trainer Vito · Victory Road'].party.map(row=>row[0]).join(','),'electrode,swalot,darmanitan-standard');
 assert.equal(Kalos['Psychic Paschal · Anistar Gym'].party[0][0],'exeggutor');
 const marissa=Hoenn['Poké Fan Marissa · Sootopolis Gym'].party[0];
 assert.equal(marissa[2],'thick-fat');
 assert.equal(marissa[3],'oran-berry');
 assert.ok([...Object.keys(Kalos),...Object.keys(Hoenn)].every(name=>!name.includes('&')));
 for(const [game,species] of [['Omega Ruby','seviper'],['Alpha Sapphire','zangoose']]){
  const byEdition=context.takDexAcquisitionV77.routeTrainers(game);
  const hector=Object.entries(byEdition).filter(([label])=>label.startsWith('Collector Hector'));
  assert.equal(hector.length,1);
  assert.equal(hector[0][1].party[0][0],species);
  const institute=Object.entries(byEdition).filter(([label])=>label.includes('Weather Institute'));
  assert.ok(institute.length>0);
  assert.ok(institute.every(([,record])=>record.edition===game&&record.place==='Route 119'));
  const hideout=Object.keys(byEdition).filter(label=>label.endsWith(' · Delta Episode')&&label.includes('Hideout'));
  assert.ok(hideout.length>0);
  assert.ok(hideout.every(label=>label.includes(game==='Omega Ruby'?'Magma Hideout':'Aqua Hideout')));
 }
});
test('Gen VI fixed gifts and trades preserve their actual unlocks and guaranteed abilities',()=>{
 const note=(game,place,species)=>acquisition.conditionalEncounterNote(game,[place,'gift'],species);
 assert.match(note('Y','tower-of-mastery','lucario'),/Steadfast.*Hasty.*Lucarionite/);
 assert.match(note('Alpha Sapphire','mossdeep-city · stevens-house','beldum'),/Delta Episode.*Iron Plate/);
 assert.match(note('Omega Ruby','battle-resort','camerupt'),/Leave and re-enter.*Quiet.*Passho Berry/);
 assert.match(note('Alpha Sapphire','battle-resort','sharpedo'),/Adamant.*Wacan Berry/);
 assert.match(note('Omega Ruby','southern-island','latios'),/Latios holding Latiosite/);
 assert.match(note('Alpha Sapphire','southern-island','latias'),/Latias holding Latiasite/);
 assert.match(acquisition.encounterRoute('Alpha Sapphire',['mossdeep-city · stevens-house','gift']).note,/Delta Episode/);
 assert.match(acquisition.hidden('Omega Ruby','corsola','regenerator'),/Pacifidlog Town.*Bellossom.*Regenerator/);
 assert.match(acquisition.hidden('Alpha Sapphire','pikachu','lightning-rod'),/Contest Spectacular.*cannot breed/);
 assert.match(acquisition.specialAcquisition('X','magikarp').detail,/fourth conversation.*Hiker.*Gyarados.*Swift Swim/);
 assert.equal(acquisition.hidden('X','magikarp','swift-swim'),'');
 assert.equal(acquisition.mapServices('Y').filter(row=>row.name==='Hotel trades').length,6);
});
test('Y horde levels are corrected in the bundled pack and in a previously downloaded pack',async()=>{
 const prior={game:'Y',entries:{
  54:[['kalos-route-7','horde',7,7,[]]],
  315:[['kalos-route-7','horde',8,8,[]],['kalos-route-7','walk',14,14,[]]],
  631:[['kalos-route-18','horde',23,23,[]]]
 }};
 const runtime={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'db74.js'),'utf8'),runtime);
 const repaired=await runtime.window.takDexDB74.withEncounterAdditions(prior);
 const current=pack('Y');
 for(const [id,expected] of [[54,8],[315,7],[631,24]]){
  assert.equal(repaired.entries[id][0][2],expected);
  assert.equal(current.entries[id].find(row=>row[1]==='horde')[2],expected);
  assert.notEqual(prior.entries[id][0][2],expected);
 }
 assert.equal(repaired.entries[315][1][2],14);
 assert.equal(pack('X').entries[54].find(row=>row[1]==='horde')[2],7);
});
test('Native Egg donors can learn an eligible move by machine or Hoenn tutor',()=>{
 const data=require(path.join(root,'db74','egg-parents-gen6.json'));
 const x=data.X.goldeen.find(row=>row.move==='sleep-talk');
 assert.equal(x.parent,'inkay');
 assert.equal(x.level,0);
 assert.equal(x.training.label,'TM88');
 assert.match(x.training.place,/Hotel Cyllage/);
 const hoenn=data['Omega Ruby'].treecko.find(row=>row.move==='endeavor');
 assert.equal(hoenn.parent,'aron');
 assert.equal(hoenn.rank,10);
 assert.equal(hoenn.training.cost,'16 BP');
 assert.match(hoenn.training.requirement,/Delta Episode/);
 assert.equal(data.X.froakie.find(row=>row.move==='camouflage').training,undefined);
});
test('Gen VI Egg chains preserve the verified order, version gates and native sources',()=>{
 const data=require(path.join(root,'db74','egg-parents-gen6.json'));
 const counts=Object.values(data).map(game=>Object.values(game).flat().filter(row=>row.chain).length);
 assert.deepEqual(counts,[174,173,65,67]);
 const chain=data.Y.bagon.find(row=>row.move==='endure');
 assert.equal(chain.rank,10);
 assert.deepEqual(chain.chain.map(step=>step.offspring),['hoppip','bulbasaur','axew']);
 assert.match(chain.chain[1].motherAccess,/Postgame.*Friend Safari/);
 const tropius=data['Omega Ruby'].treecko.find(row=>row.move==='leech-seed');
 assert.equal(tropius.rank,5);
 assert.equal(tropius.chain[0].motherPlace,'Route 119');
 const {bundleShape}=require(path.join(root,'offline-data.js'));
 const wrong={...chain,chain:[chain.chain[0],{...chain.chain[1],parent:'axew'},chain.chain[2]]};
 assert.equal(bundleShape('egg-parents-gen6.json',{...data,Y:{bagon:[wrong]}}),false);
});

test('Rotating Mirage encounters expand legal Hoenn breeding without losing their availability condition',()=>{
 const data=require(path.join(root,'db74','egg-parents-gen6.json'));
 for(const edition of ['Omega Ruby','Alpha Sapphire']){
  const parent=data[edition].torchic.find(row=>row.move==='last-resort');
  assert.equal(parent.parent,'minccino');
  assert.equal(parent.rank,7);
  assert.match(parent.place,/Mirage Spot Forest · East Of Mossdeep City/);
  assert.match(parent.access,/Eon Flute.*while it is active.*rotate/);
 }
});
test('Gen VI Volt Tackle uses the Light Ball Egg rule and regional sources',()=>{
 const move=game=>acquisition.breedingMove(game,'pichu','volt-tackle');
 assert.equal(move('X').rank,1);
 assert.match(move('Y').details.join(' '),/either parent.*Santalune Forest.*5%.*Move Reminder/);
 assert.equal(move('Omega Ruby').rank,5);
 assert.match(move('Alpha Sapphire').details.join(' '),/Route 120.*Safari Zone.*Cosplay Pikachu cannot breed/);
 assert.equal(acquisition.breedingMove('X','pikachu','volt-tackle'),null);
 assert.equal(move('Emerald'),null);
});

test('Gen VI edition origin and pair-wide exclusions distinguish Safari, sea forms and events',()=>{
 const transfer=(game,id,name)=>acquisition.transferOnly(game,id,name);
 assert.match(transfer('X',109,'koffing').reason,/compatible game.*earlier game/);
 assert.equal(transfer('Omega Ruby',109,'koffing'),null);
 assert.match(transfer('Omega Ruby',1,'bulbasaur').reason,/compatible game.*earlier game/);
 assert.equal(transfer('Y',1,'bulbasaur'),null);
 assert.match(transfer('Y',716,'xerneas').reason,/Pokémon X\./);
 assert.match(transfer('Alpha Sapphire',643,'reshiram').reason,/Pokémon Omega Ruby\./);
 assert.equal(transfer('X',682,'spritzee'),null); // Available postgame in both editions.
 assert.equal(transfer('Y',261,'poochyena'),null); // Breed a Friend Safari Mightyena.
 assert.equal(transfer('Omega Ruby',422,'shellos'),null); // The sea form differs.
 assert.equal(transfer('Omega Ruby',151,'mew'),null); // Historical distribution stays separate.
 assert.equal(transfer('Y',489,'phione'),null); // Breeding from an imported/event parent.
 assert.equal(transfer('Emerald',644,'zekrom'),null);
});

test('Gen VI Maison rosters preserve both courses, exact reference sets and battle formats',()=>{
 for(const [game,map] of [['X','Kiloude City'],['Y','Kiloude City'],['Omega Ruby','Battle Resort'],['Alpha Sapphire','Battle Resort']]){
  const facilities=acquisition.maisonTrainers(game);
  assert.equal(facilities.length,8);
  assert.equal(facilities.flatMap(record=>record.roster).length,34);
  assert.ok(facilities.every(record=>record.place===map));
  const normals=facilities.filter(record=>!record.label.includes('Super'));
  assert.ok(normals.every(record=>/19-win streak/.test(record.condition)));
  const dana=facilities.find(record=>record.label==='Battle Chatelaine Dana · Super Triple Battle');
  assert.equal(dana.roster.find(mon=>mon.name==='regice').item,'zoom-lens');
  assert.ok(dana.roster.find(mon=>mon.name==='registeel').moves.includes('rock-polish'));
  assert.equal(normals.find(record=>record.format==='Double').roster[0].moves[2],'retaliate');
  assert.equal(Object.keys(acquisition.routeTrainers(game)).length,2);
  const nita=acquisition.routeTrainers(game)['Battle Chatelaine Nita · Super Single Battle'];
  assert.ok(nita.party.at(-1)[0].startsWith('landorus'));
  assert.equal(nita.party.at(-1)[3],'choice-scarf');
  assert.ok(acquisition.mapServices(game).some(row=>row.name===dana.label&&row.place===map&&row.detail.includes('Regice Lv. 50')));
 }
 assert.equal(acquisition.maisonTrainers('Emerald').length,0);
});

test('Gen VI fossil routes keep edition, level, field requirements and level evolution in the planner',()=>{
 const routes=require(path.join(root,'db74','gen6-evolutions.json'));
 const xy={...pack('X'),gen6Evolutions:routes};
 const hoenn={...pack('Omega Ruby'),gen6Evolutions:routes};
 const aerodactyl=acquisition.lookup('X','aerodactyl',[]);
 assert.equal(aerodactyl.rank,1);
 assert.equal(aerodactyl.minLevel,20);
 assert.match(aerodactyl.note,/Team Flare.*Rock Smash.*Old Amber/);
 assert.equal(acquisition.lookup('X','omanyte',[]),null);
 assert.equal(acquisition.lookup('Y','omanyte',[]).rank,10);
 assert.equal(acquisition.lookup('Omega Ruby','kabuto',[]).rank,7);
 assert.equal(acquisition.lookup('Alpha Sapphire','kabuto',[]),null);
 assert.equal(acquisition.lookup('Omega Ruby','tyrunt',[]),null);
 assert.match(acquisition.specialAcquisition('Omega Ruby','tyrunt').detail,/as a held item from X or Y/);
 const cradily=acquisition.levelPath('Omega Ruby',346,hoenn,[]);
 assert.equal(cradily.rank,4);
 assert.equal(cradily.path.initial.place,'Rustboro City · Devon Corporation');
 assert.equal(cradily.path.stage,'Lileep');
 assert.equal(cradily.path.level,40);
 assert.match(cradily.path.initial.note,/Route 111 desert.*Go-Goggles|Go-Goggles.*Route 111 desert/);
 const accepted=acquisition.plannerRoutes('X',{id:409},xy,[]);
 assert.equal(accepted.length,1);
 assert.equal(accepted[0].steps[0].level,30);
 assert.equal(accepted[0].initial.method,'fossil');
 assert.match(acquisition.levelPath('X',700,xy,[]).note,/two hearts.*Baby-Doll Eyes/);
 assert.equal(acquisition.levelPath('Omega Ruby',139,hoenn,[]),null); // Edition-exclusive fossil.
});

test('Gen VI conditional evolution branches preserve items, exact levels and field-access timing',()=>{
 const routes=require(path.join(root,'db74','gen6-evolutions.json'));
 const xy={...pack('X'),gen6Evolutions:routes};
 const hoenn=pack('Alpha Sapphire');
 const additions=require(path.join(root,'db74','oras-encounter-additions.json'))['Alpha Sapphire'];
 const oras={...hoenn,gen6Evolutions:routes,entries:{...hoenn.entries,299:[...(hoenn.entries[299]||[]),...additions[299]]}};
 const aegislash=acquisition.levelPath('X',681,xy,[]);
 assert.equal(aegislash.rank,7);
 assert.equal(aegislash.path.level,35);
 assert.equal(aegislash.path.resource,'dusk-stone');
 assert.match(aegislash.path.requirement,/Level 35.*Dusk Stone.*Terminus Cave.*B2F.*Secret Super Training/);
 const heliolisk=acquisition.levelPath('X',695,xy,[]);
 assert.equal(heliolisk.rank,2);
 assert.match(heliolisk.path.requirement,/Sun Stone.*Shalour City.*Intriguing Stone/);
 assert.equal(acquisition.levelPath('X',687,xy,[]).path.level,30);
 const route=acquisition.plannerRoutes('X',{id:681},xy,[]).find(row=>row.startName==='honedge');
 assert.deepEqual(Array.from(route.steps,step=>[step.name,step.level,step.rank]),[['doublade',35,0],['aegislash-shield',0,7]]);
 const probopass=acquisition.levelPath('Alpha Sapphire',476,oras,[]);
 assert.equal(probopass.rank,7);
 assert.match(probopass.path.requirement,/New Mauville/);
 const maps=acquisition.mapServices('Alpha Sapphire');
 assert.match(maps.find(row=>row.name==='Water Stone').detail,/Dive after the Mind Badge.*Blue Shard/);
 assert.match(maps.find(row=>row.name==='Dusk Stone').detail,/Inverse Battle Stop.*chance/);
 assert.equal(acquisition.levelPath('X',192,xy,[])?.rank,undefined); // No confirmed native parent timing in this pack.
});

test('Gen VI grouped battles are mapped in their own format and preserve verified rematch rosters',()=>{
 const c={window:{}};
 for(const file of ['gen6-route-trainers.js','acquisition-v77.js'])vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);
 const maps=c.window.takDexGen6MapBattles,shared=c.takDexAcquisitionV77;
 assert.equal(Object.keys(maps.Kalos).length,20);
 assert.equal(Object.keys(maps.Hoenn).length,65);
 assert.ok([...Object.values(maps.Kalos),...Object.values(maps.Hoenn)].every(record=>
   ['Double','Multi'].includes(record.format)&&record.party.length>=2&&record.party.length<=(record.format==='Multi'?3:2)&&record.party.every(mon=>mon[4].length>0)));
 assert.match(maps.Hoenn['Interviewers Gabby & Ty (After the Hall of Fame) · Route 118'].condition,/Bring Surf.*interview/);
 assert.ok(maps.Hoenn['Ace Duo Jude & Rory (after entering the Hall of Fame) · Victory Road'].party[0][4].includes('slash'));
 const scalls=maps.Hoenn['Mysterious Sisters Scall & Ion (after earning the Rain Badge) · Sea Mauville · Inside'];
 assert.equal(scalls.party.find(mon=>mon[0]==='gardevoir')[1],44);
 assert.equal(Object.keys(shared.routeTrainers('Y')).some(label=>label.includes('Yuu & Ami')),false);
 assert.ok(shared.mapServices('Y').some(record=>record.name.includes('Yuu & Ami')&&record.place==='Reflection Cave'));
});

test('Gen VI form moves identify the exact appliance or costume in the selected game',()=>{
 const sources=(game,move,species)=>Array.from(acquisition.formMoveAcquisition(game,move,species));
 assert.match(sources('Y','hydro-pump','rotom-wash')[0].detail,/washing machine.*2F.*Lumiose City/);
 assert.equal(sources('Y','hydro-pump','squirtle').length,0);
 assert.match(sources('Alpha Sapphire','leaf-storm','rotom-mow')[0].detail,/lawn mower.*Professor Birch.*Littleroot Town/);
 assert.equal(sources('X','electric-terrain','pikachu-phd').length,0);
 assert.match(sources('Omega Ruby','electric-terrain','pikachu-phd')[0].detail,/green room.*Ph\. D\./);
 assert.equal(sources('Omega Ruby','thunder-shock').length,2);
 assert.match(sources('Omega Ruby','thunder-shock','pikachu-cosplay')[0].detail,/old costume move was its only move/);
 assert.match(sources('X','thunder-shock','rotom')[0].detail,/leave it with no moves/);
 assert.equal(sources('Emerald','hydro-pump').length,0);
});

test('New native Egg routes retain evolved donor levels and regional acquisition',()=>{
 const data=require(path.join(root,'db74','egg-parents-gen6.json'));
 for(const game of ['X','Y']){
  const route=data[game].ralts.find(row=>row.move==='misty-terrain');
  assert.equal(route.parent,'gardevoir');
  assert.deepEqual([route.method,route.place,route.min,route.max],['evolution','Route 4',30,30]);
  assert.match(route.access,/Ralts → Kirlia at Lv\. 20; Kirlia → Gardevoir at Lv\. 30/);
 }
 const vigoroth=data['Omega Ruby'].torchic.find(row=>row.move==='endure');
 assert.deepEqual([vigoroth.parent,vigoroth.place,vigoroth.min],['vigoroth','Petalburg Woods',18]);
 const sandslash=data['Alpha Sapphire'].torchic.find(row=>row.move==='crush-claw');
 assert.deepEqual([sandslash.parent,sandslash.place,sandslash.min],['sandslash','Route 113',22]);
 for(const edition of Object.values(data))for(const rows of Object.values(edition)){
  assert.equal(new Set(rows.map(row=>row.move)).size,rows.length);
 }
});

test('Gen VI maternal inheritance follows native, breedable Hidden Ability sources',()=>{
 const {hidden}=acquisition;
 for(const game of ['X','Y']){
  assert.match(hidden(game,'dratini','marvel-scale'),/Friend Safari.*female Dragonair with Marvel Scale.*Route 7 Day Care.*chance to inherit/);
 }
 for(const game of ['Omega Ruby','Alpha Sapphire']){
  const source=hidden(game,'pichu','lightning-rod');
  assert.match(source,/Safari Zone.*DexNav.*female Pikachu with Lightning Rod.*Route 117 Day Care/);
  assert.doesNotMatch(source,/Cosplay Pikachu/);
 }
 assert.equal(hidden('X','dratini','shed-skin'),'');
});

test('Essentia Looker battles preserve the Kalos-only ordered parties and rematch schedule',()=>{
 const context={window:{}};
 for(const file of ['gen6-route-trainers.js','acquisition-v77.js'])
  vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),context);
 const acquisition=context.takDexAcquisitionV77;
 for(const game of ['X','Y']){
  const entries=Object.entries(acquisition.routeTrainers(game)).filter(([name])=>name.startsWith('Essentia ·'));
  assert.equal(entries.length,8);
  assert.equal(entries.flatMap(([,row])=>row.party).length,16);
  assert.deepEqual(Array.from(entries[0][1].party,row=>Array.from(row.slice(0,4))),
   [['jellicent-male',58,'water-absorb',''],['volcarona',60,'flame-body','']]);
  assert.match(entries.at(-1)[1].condition,/Tuesday, Thursday or Saturday/);
  assert.ok(entries.every(([,row])=>row.place==='Lumiose City'&&row.party.every(row=>row[4].length)));
  assert.ok(acquisition.mapServices(game).some(({name,place,detail})=>
   name==='Essentia'&&place==='Lumiose City'&&/Looker Bureau/.test(detail)));
 }
 for(const game of ['Omega Ruby','Alpha Sapphire'])
  assert.ok(!Object.keys(acquisition.routeTrainers(game)).some(name=>name.startsWith('Essentia ·')));
});

test('Gen VI held evolution items retain scoped BP, night and Mirage requirements',()=>{
 const rules=require(path.join(root,'db74','gen6-evolutions.json'));
 for(const game of ['X','Y','Omega Ruby','Alpha Sapphire']){
  const kalos=game.length===1, parent=(id,mon)=>acquisition.levelPath(game,id,
   {...pack(game),gen6Evolutions:rules},[{id:mon}]);
  const weavile=parent(461,215),gliscor=parent(472,207);
  assert.equal(weavile.rank,kalos?10:7);
  assert.equal(gliscor.rank,kalos?10:7);
  assert.match(weavile.path.requirement,/at night.*Razor Claw.*48 BP/);
  assert.match(gliscor.path.requirement,/at night.*Razor Fang.*48 BP/);
  if(!kalos)assert.match(gliscor.path.requirement,/Eon Flute.*rotating Mirage Islands/);
  const exchange=acquisition.mapServices(game).filter(row=>row.aliases==='evolution item battle maison BP exchange');
  assert.equal(exchange.length,10);
  assert.ok(exchange.some(row=>row.name==='Up-Grade'&&row.place===(kalos?'Kiloude City':'Battle Resort')&&/32 BP/.test(row.detail)));
 }
 assert.equal(acquisition.mapServices('Black 2').length,0);
});

test('Gen VI move and Beauty evolutions use retail triggers and valid regional prerequisites',()=>{
 const rule=require(path.join(root,'db74','gen6-evolutions.json'));
 for(const game of ['X','Y','Omega Ruby','Alpha Sapphire']){
  const kalos=game.length===1, route=(id,mon)=>acquisition.levelPath(game,id,{...pack(game),gen6Evolutions:rule},[{id:mon}]);
  assert.match(route(700,133).path.requirement,/two hearts.*Baby-Doll Eyes at Lv\. 9/);
  assert.equal(route(700,133).path.level,9);
  assert.equal(route(424,190).path.level,32);
  assert.match(route(292,290).path.requirement,/free party slot.*regular Poké Ball/);
  assert.match(route(473,221).path.requirement,/Ancient Power.*Move Reminder/);
  assert.equal(route(473,221).rank,kalos?6:3);
  const milotic=route(350,349);
  if(kalos)assert.equal(milotic,null);
  else assert.match(milotic.path.requirement,/Beauty to at least 170.*Pokéblock Kit.*Slateport City/);
 }
 const catalog=require(path.join(root,'db74','index.json'));
 for(const [parent,move,level] of [[439,'mimic',15],[438,'mimic',15],[190,'double-hit',32],
  [108,'rollout',33],[114,'ancient-power',38],[193,'ancient-power',33],[221,'ancient-power',1],[133,'baby-doll-eyes',9]]){
  const record=require(path.join(root,'db74','p'+Math.floor(parent/64)+'.json'))[parent];
  for(const edition of [15,16])assert.ok(record[10].some(([id,group,method,at])=>
   group===edition&&method===1&&at===level&&catalog.moves[id]===move));
 }
});

test('Southern Island keeps the edition-exclusive partner battles out of singles',()=>{
 const c={window:{}};
 for(const file of ['gen6-route-trainers.js','acquisition-v77.js'])
  vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);
 const provider=c.takDexAcquisitionV77;
 for(const [game,admin,party] of [
  ['Omega Ruby','Courtney',['camerupt','koffing']],
  ['Alpha Sapphire','Matt',['sharpedo','grimer']]
 ]){
  const rows=Object.values(c.window.takDexGen6MapBattles.Hoenn).filter(row=>row.place==='Southern Island'&&row.edition===game);
  assert.equal(rows.length,1);
  assert.equal(rows[0].format,'Multi');
  assert.deepEqual(Array.from(rows[0].party,member=>member[0]),party);
  assert.ok(provider.mapServices(game).some(row=>row.name.includes(admin)&&row.place==='Southern Island'&&row.detail.includes('Multi Battle')));
  assert.ok(!Object.keys(provider.routeTrainers(game)).some(name=>name.includes('Southern Island')));
 }
 const legacy=fs.readFileSync(path.join(root,'app.js'),'utf8');
 assert.doesNotMatch(legacy,/"(?:Courtney|Matt) · Southern Island":/);
});

test('Scripted partner battles remain grouped and do not create false singles',()=>{
 const c={window:{}};
 for(const file of ['gen6-route-trainers.js','acquisition-v77.js'])
  vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);
 const {Kalos,Hoenn}=c.window.takDexGen6MapBattles;
 assert.deepEqual(Array.from(Kalos['Tierno & Trevor · Route 7'].party,row=>row[0]),['corphish','pikachu','flabebe']);
 for(const game of ['X','Y']){
  const singles=Object.keys(c.takDexAcquisitionV77.routeTrainers(game));
  assert.ok(!singles.some(name=>/Scraggy Lv\. 20|Croagunk Lv\. 20/.test(name)&&name.includes('Glittering Cave')));
 }
 for(const [ordinal,party] of [['First',['toxicroak','liepard']],['Second',['manectric','mightyena']],['Third',['houndoom','scrafty']]]){
  const row=Kalos['Team Flare Admin & Grunt · Secret HQ · '+ordinal+' battle'];
  assert.deepEqual(Array.from(row.party,member=>member[0]),party);
  assert.equal(row.place,'Geosenge Town');
 }
 assert.ok(!Object.keys(c.takDexAcquisitionV77.routeTrainers('X')).some(name=>name.endsWith(' · Team Flare Secret HQ · Walkway')));
 assert.equal(Kalos['Celosia & Bryony · Poké Ball Factory'].format,'Multi');
 assert.equal(Hoenn['Tabitha & Team Magma Grunt · Meteor Falls'].edition,'Omega Ruby');
 assert.equal(Hoenn['Shelly & Team Aqua Grunt · Meteor Falls'].edition,'Alpha Sapphire');
 assert.equal(Hoenn['Matt & Team Aqua Grunt · Mossdeep Space Center'].format,'Multi');
 assert.equal(Hoenn['Courtney & Team Magma Grunt · Mossdeep Space Center'].party[0][1],55);
});

test('Kalos Victory Road preserves uniquely identified cave rooms and edition-specific fishing odds',()=>{
 for(const game of ['X','Y']){
  const raw=pack(game);
  const before=raw.entries[62].find(row=>row[0].endsWith('328')&&row[1]==='super-rod');
  assert.deepEqual(before.slice(2,4),[60,60]);
  const after=acquisition.encounterDisplay(game,before,'poliwrath');
  assert.equal(after[0],'kalos-victory-road · inside-4');
  assert.match(acquisition.conditionalEncounterNote(game,after,'poliwrath'),/eight badges.*Inside 4.*Super Rod.*5%/);
  const first=acquisition.encounterDisplay(game,raw.entries[419].find(row=>
   row[0].endsWith('322')&&row[1]==='horde'),'floatzel');
  assert.equal(first[0],'kalos-victory-road · inside-1');
  assert.match(acquisition.conditionalEncounterNote(game,first,'floatzel'),/Inside 1.*35%/);
 }
});

test('Fixed Battle Chateau leader rematches retain base levels and rank gates',()=>{
 const c={window:{}};
 for(const file of ['gen6-route-trainers.js','acquisition-v77.js'])
  vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);
 for(const edition of ['X','Y']){
  const story=c.takDexAcquisitionV77.routeTrainers(edition);
  const rows=Object.values(story).filter(row=>row.condition.startsWith('Battle Chateau')&&!row.condition.includes('Visiting trainer'));
  assert.equal(rows.length,21);
  assert.equal(rows.flatMap(row=>row.party).length,48);
  for(const level of [40,50])assert.ok(story['Marquis Grant · Battle Chateau · Lv. '+level]);
  const diantha=story['Grand Duchess Diantha · Battle Chateau · Lv. 60'];
  assert.equal(diantha.place,'Route 7');
  assert.match(diantha.condition,/Grand Duke or Grand Duchess.*no challenge writ/);
  assert.equal(diantha.party.at(-1)[3],'gardevoirite');
  assert.ok(c.takDexAcquisitionV77.mapServices(edition).some(row=>row.name==='Grand Duchess Diantha'&&row.place==='Route 7'));
 }
 assert.ok(!Object.keys(c.takDexAcquisitionV77.routeTrainers('Omega Ruby')).some(name=>name.includes('Battle Chateau')));
});

test('Gen VI Ditto and incense Hidden Ability paths keep the required breeding partner or item',()=>{
 for(const game of ['X','Y']){
  assert.match(acquisition.hidden(game,'beldum','light-metal'),/Friend Safari.*Metang.*Ditto from Pokémon Village.*Route 7 Day Care/);
  assert.match(acquisition.hidden(game,'azurill','sap-sipper'),/female Azumarill.*Sea Incense from Coumarine City/);
 }
 for(const game of ['Omega Ruby','Alpha Sapphire'])
  assert.match(acquisition.hidden(game,'wynaut','telepathy'),/female Wobbuffet.*Lax Incense from Slateport Market/);
});
test('Battle Chateau normal visitor rosters cover the five published ranks',()=>{
 const c={window:{}};
 for(const file of ['gen6-route-trainers.js','acquisition-v77.js'])
  vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);
 for(const game of ['X','Y']){
  const rows=Object.values(c.takDexAcquisitionV77.routeTrainers(game)).filter(r=>r.condition.includes('Visiting trainer'));
  assert.equal(rows.length,62);
  assert.equal(rows.flatMap(row=>row.party).length,106);
  assert.deepEqual(['Baron or Baroness','Viscount or Viscountess','Earl or Countess','Marquis or Marchioness','Duke or Duchess']
   .map(rank=>rows.filter(row=>row.condition.includes(rank)).length),[14,14,14,10,10]);
 }
});

test('Expired Bank gifts are historical sources and cannot seed a native Hidden Ability path',()=>{
 for(const game of ['X','Y','Omega Ruby','Alpha Sapphire']){
  assert.match(acquisition.hidden(game,'meganium','leaf-guard'),/Expired distribution.*February 27–November 30, 2015/);
  assert.match(acquisition.hidden(game,'cyndaquil','flash-fire'),/Expired distribution.*existing gift Typhlosion/);
  assert.match(acquisition.hidden(game,'regice','ice-body'),/Expired distribution.*March 4–October 31, 2016/);
  assert.equal(acquisition.hidden(game,'regice','ice-body',true),'');
 }
 assert.equal(acquisition.gen6HistoricalHidden('Black 2','regice','ice-body'),'');
});

test('Gen VI expired event origins distinguish ORAS redemption from Kalos trade',()=>{
 const {gen6HistoricalHidden,hidden}=acquisition;
 assert.match(gen6HistoricalHidden('X','snivy','contrary'),/Expired distribution.*redeemed in Omega Ruby or Alpha Sapphire.*trade.*existing gift Serperior/);
 assert.match(gen6HistoricalHidden('X','tepig','thick-fat'),/Emboar with Reckless.*existing gift Emboar/);
 assert.equal(gen6HistoricalHidden('X','tepig','reckless'),'');
 assert.match(gen6HistoricalHidden('Alpha Sapphire','samurott','shell-armor'),/redeemable in Omega Ruby and Alpha Sapphire only/);
 for(const game of ['X','Y','Omega Ruby','Alpha Sapphire']){
  assert.match(hidden(game,'zapdos','static'),/Expired distribution.*Aldora.*2016/);
  assert.equal(hidden(game,'zapdos','static',true),'');
 }
});

test('Hoenn underwater DexNav and mixed hordes preserve encounter requirements',()=>{
 for(const game of ['Omega Ruby','Alpha Sapphire']){
  assert.match(acquisition.hidden(game,'chinchou','water-absorb'),/Route 107.*Dive.*Mind Badge.*DexNav.*Search Level 10/);
  assert.match(acquisition.hidden(game,'plusle','lightning-rod'),/Route 110.*Horde Encounters/);
  assert.match(acquisition.hidden(game,'spoink','gluttony'),/Jagged Pass.*Horde Encounters/);
 }
 assert.doesNotMatch(acquisition.hidden('X','chinchou','water-absorb'),/Route 107/);
});

test('Dream Radar Legendary routes remain external and distinguish compatible cards and formes',()=>{
 for(const game of ['X','Y','Omega Ruby','Alpha Sapphire']){
  assert.match(acquisition.hidden(game,'lugia','multiscale'),/External origin.*SoulSilver.*Black 2 or White 2.*Poké Transporter/);
  assert.match(acquisition.hidden(game,'landorus-incarnate','sheer-force'),/1,600 more Dream Orbs.*Reveal Glass.*Incarnate Forme/);
  assert.match(acquisition.hidden(game,'giratina-altered','telepathy'),/External origin.*Platinum.*Renegade Extension/);
  assert.equal(acquisition.gen6ExternalHidden(game,'landorus-therian','sheer-force'),'');
  assert.equal(acquisition.hidden(game,'lugia','multiscale',true),'');
  assert.equal(acquisition.gen6ExternalHidden(game,'lugia','pressure'),'');
 }
 assert.equal(acquisition.gen6ExternalHidden('Black 2','lugia','multiscale'),'');
});
