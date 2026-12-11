/* Timing sources and scope are listed in .github/v77/REPORT.md. */
(function(root){
 'use strict';
 const early=(rank,place,method,note='')=>({kind:'timed',confirmed:true,rank,place,method,note});
 const bw2={
  mareep:early(0,'Floccesy Ranch','walk'),riolu:early(0,'Floccesy Ranch','walk'),
  azurill:early(0,'Floccesy Ranch','walk'),lillipup:early(0,'Floccesy Ranch','walk'),
  psyduck:early(0,'Floccesy Ranch','walk'),patrat:early(0,'Route 19','walk'),
  purrloin:early(0,'Route 19','walk'),sewaddle:early(0,'Route 20','walk'),
  magnemite:early(1,'Virbank Complex','walk'),growlithe:early(1,'Virbank Complex','walk'),
  magby:early(1,'Virbank Complex','walk'),elekid:early(1,'Virbank Complex','walk'),
  koffing:early(1,'Virbank Complex','walk'),pidove:early(0,'Floccesy Ranch','walk'),
  eevee:early(2,'Castelia City park','walk','Enter from Castelia Sewers.'),
  sandile:early(3,'Desert Resort','walk'),darumaka:early(3,'Desert Resort','walk'),
  zorua:early(4,'Driftveil City','gift','N’s Zorua from Rood after battling him.'),
  volcarona:early(5,'Relic Castle via Relic Passage','static','Level 35 after defeating Clay.'),
  magikarp:early(10,'Marvelous Bridge','purchase','₽500 after the League.')
 };
 const bw={
  patrat:early(0,'Route 1','walk'),lillipup:early(0,'Route 1','walk'),
  purrloin:early(0,'Route 2','walk'),munna:early(1,'Dreamyard','walk','Requires Cut for the grass.'),
  pidove:early(1,'Route 3','walk'),blitzle:early(1,'Route 3','walk'),
  roggenrola:early(1,'Wellspring Cave','walk'),woobat:early(1,'Wellspring Cave','walk'),
  sandile:early(3,'Desert Resort','walk'),darumaka:early(3,'Desert Resort','walk'),
  magikarp:early(10,'Marvelous Bridge','purchase','₽500 after the story clear.'),
  larvesta:early(6,'Route 18','gift egg','Requires Surf and hatching the egg.')
 };
 function addRoutes(records,rank,place,names,note=''){
  for(const name of names.split(' '))if(!records[name])records[name]=early(rank,place,'walk',note);
 }
 addRoutes(bw2,0,'Route 20','sunkern');
 addRoutes(bw2,2,'Castelia Sewers','rattata zubat grimer','Open during the Team Plasma investigation.');
 addRoutes(bw2,2,'Relic Passage','onix roggenrola woobat timburr','Enter from Castelia Sewers.');
 addRoutes(bw2,3,'Desert Resort','sandshrew trapinch maractus dwebble scraggy sigilyph');
 addRoutes(bw,1,'Pinwheel Forest exterior','timburr tympole');
 addRoutes(bw,2,'Pinwheel Forest interior','sewaddle venipede','After the Nacrene Gym museum incident.');
 addRoutes(bw,3,'Desert Resort','maractus dwebble scraggy sigilyph');
 const sequelLand={ 'unova-route-4':3,'unova-route-5':4,'unova-route-6':5,'unova-route-7':5,
  'unova-route-9':6,'unova-route-11':6,'unova-route-12':6,'unova-route-13':6,'unova-route-16':3,
  'unova-route-22':8,'chargestone-cave · 1f':5,'celestial-tower · 2f':5,'lostlorn-forest':3,'village-bridge':6,
  'strange-house · 1f':6,'strange-house · b1f':6,'chargestone-cave · b1f':5,'chargestone-cave · b2f':5,
  'celestial-tower · 3f':5,'celestial-tower · 4f':5,'celestial-tower · 5f':5,
  'unova-route-23':9,'giant-chasm · outside':8,'giant-chasm · forest':8,
  'unova-route-15':10,'unova-route-8':10,'unova-route-3':10,'unova-route-2':10,'unova-route-1':10,
  'dreamyard':10,'pinwheel-forest · outside':10,'pinwheel-forest · inside':10,
  'dragonspiral-tower · entrance':10,'dragonspiral-tower · outside':10,
  'icirrus-city':10,'moor-of-icirrus':10,'nature-sanctuary':10,
  'twist-mountain · b1f-3f':10,'abundant-shrine':10,'unova-route-18':10,
  'castelia-city':2,'giant-chasm':8,'seaside-cave · 1f':8,'seaside-cave · b1f':8,
  'p2-laboratory':10,'unova-victory-road-2 · unknown-area-77':9,'unova-victory-road-2 · unknown-area-80':9,
  ...Object.fromEntries(Array.from({length:9},(_,i)=>['reversal-mountain · unknown-area-'+(48+i),6])) };
 const originalLand={'unova-route-4':2,'unova-route-5':4,'unova-route-6':5,'unova-route-7':5,
  'unova-route-9':7,'unova-route-16':3,'chargestone-cave · 1f':5,'celestial-tower · 2f':5,'lostlorn-forest':3,
  'cold-storage':4,'unova-route-10':8,'unova-route-10 · victory-road-gate':8,'unova-victory-road · outside':8,
  'chargestone-cave · b1f':5,'chargestone-cave · b2f':5,'celestial-tower · 3f':5,'celestial-tower · 4f':5,'celestial-tower · 5f':5,
  'unova-route-8':7,'icirrus-city':6,'moor-of-icirrus':6,'unova-route-11':10,'unova-route-12':10,'unova-route-13':10,
  'unova-route-15':10,'village-bridge':10,'challengers-cave · 1f':10,'giant-chasm · outside':10,'giant-chasm · forest':10,
  'giant-chasm':10,'giant-chasm · forest-cave':10,'abundant-shrine':10,'unova-route-14':10,
  'dreamyard · b1f':10,'relic-castle · c':10,'relic-castle · d':10,'relic-castle · a':3,
  'relic-castle · b':7,'challengers-cave · b1f':10,'challengers-cave · b2f':10,'twist-mountain · b1f-3f':6,'unova-victory-road · 1f-unknown-room':8,
  'unova-victory-road · 4f-middle-room':8,'unova-victory-road · unknown-area-53':8,
  'pinwheel-forest · inside':2,'dragonspiral-tower · 1f':6,'dragonspiral-tower · 2f':6,
  'dragonspiral-tower · entrance':6,'dragonspiral-tower · outside':6};
 const waterBW={'unova-route-1':0,'unova-route-3':1,'unova-route-6':5,'unova-route-8':7,'unova-route-11':10,
  'icirrus-city':6,'moor-of-icirrus':6,'village-bridge':10,'undella-bay':10,
  'unova-route-4':2,'unova-route-13':10,'unova-route-17':6,'unova-route-18':6,'p2-laboratory':6,
  'abundant-shrine':10,'giant-chasm':10,'giant-chasm · forest-cave':10,'driftveil-city':4,'dragonspiral-tower · outside':6};
 const waterB2={'unova-route-19':0,'unova-route-20':0,'unova-route-6':5,'unova-route-11':6,'village-bridge':6,
  'virbank-city':1,'virbank-complex · outer':1,'unova-route-4':3,'unova-route-17':10,'unova-route-18':10,
  'p2-laboratory':10,'nature-sanctuary':10,'dragonspiral-tower · outside':10,'clay-tunnel':10,
  'relic-passage · relic-castle-entrance':5,'seaside-cave · 1f':8,'giant-chasm':8,
  'unova-route-23':9,'unova-victory-road-2 · unknown-area-71':9,
  'undella-bay':6,'undella-town':6,'humilau-city':7,'unova-route-21':8,'unova-route-1':10,'unova-route-3':10,
  'unova-route-8':10,'icirrus-city':10,'moor-of-icirrus':10};
 const isKanto=game=>['Red','Blue','Yellow'].includes(game);
 const isJohto=game=>['Gold','Silver','Crystal'].includes(game);
 const isKalos=game=>game==='X'||game==='Y';
 const isOras=game=>game==='Omega Ruby'||game==='Alpha Sapphire';
 const canonicalAliases={
  'kanto-victory-road-2':'Victory Road','kanto-safari-zone':'Safari Zone','kanto-power-plant':'Power Plant',
  'digletts-cave':'Diglett’s Cave',
  'nature-sanctuary':'Nature Preserve','unova-victory-road-2':'Victory Road','unova-victory-road':'Victory Road',
  'relic-castle':'Relic Castle','marvelous-bridge':'Marvelous Bridge'
 };
 function placeName(value,game){
  const [rawValue,room]=String(value||'').split(' · ');
  const raw=isOras(game)?rawValue.replace(/^hoenn-/,''):rawValue;
  const base=canonicalAliases[raw]||raw.replace(/^(?:unova-|kalos-|(?:kanto|johto)-(?:sea-)?)/,'').replace(/-/g,' ').replace(/(^| )([a-z])/g,(_,space,c)=>space+c.toUpperCase());
  if(raw==='unova-victory-road-2'&&['unknown-area-71','unknown-area-78'].includes(room))return 'Victory Road · Cave';
  if(raw==='relic-castle'&&room==='d'&&game?.endsWith(' 2'))return 'Relic Castle · Volcarona’s chamber';
  if(!room||/^unknown-area/i.test(room))return base;
  if(isOras(game)&&/^(north|south)-oras$/.test(room))return base+' · '+(room.startsWith('north')?'North':'South');
  if(isOras(game)&&room==='entrance-1f-and-b1f')return base+' · Entrance, 1F and B1F';
  return base+' · '+room.replace(/-/g,' ').replace(/(^| )([a-z])/g,(_,space,c)=>space+c.toUpperCase());
 }
 const reviewedGrottos={'unova-route-5 · hidden-grotto':4,'unova-route-7 · hidden-grotto':5,
  'unova-route-9 · hidden-grotto':6,'unova-route-2 · hidden-grotto':10,'unova-route-3 · hidden-grotto-pond':10,
  'unova-route-18 · hidden-grotto':10,'pinwheel-forest · hidden-grotto-inner-area':10,
  'pinwheel-forest · hidden-grotto-outer-area':10,'unova-route-3 · hidden-grotto-dark-grass':10,
  'lostlorn-forest · hidden-grotto':4,'unova-route-13 · hidden-grotto-stairs':6,'giant-chasm · hidden-grotto':8};
 // RBY can reach several gyms out of order. The named event remains decisive.
 const kantoAreaGates={
  'pallet-town':[0],'viridian-city':[0],'kanto-route-1':[0],'kanto-route-2':[0],
  'viridian-forest':[0],'kanto-route-22':[0],
  'kanto-route-3':[1,'Defeat Brock to leave Pewter City eastward.'],
  'mt-moon':[1,'Defeat Brock and travel east from Pewter City.'],
  'kanto-route-4':[1,'Reach Cerulean by crossing Mt. Moon.'],
  'cerulean-city':[1,'Cross Mt. Moon from Pewter City.'],
  'kanto-route-24':[1,'Reach Cerulean and defeat the rival at Nugget Bridge.'],
  'kanto-route-25':[1,'Cross Nugget Bridge north of Cerulean City.'],
  'kanto-route-5':[1,'Help Bill, then pass through the burgled house in Cerulean.'],
  'kanto-route-6':[1,'Use the Underground Path from Route 5.'],
  'vermilion-city':[1,'Use the Underground Path from Route 5 and walk south from Route 6.'],
  'kanto-route-11':[1,'Reach Vermilion via the Routes 5–6 Underground Path.'],
  'digletts-cave':[1,'Enter from Route 11 east of Vermilion.'],
  'kanto-route-9':[2,'Obtain Cut from the S.S. Anne and defeat Misty.'],
  'kanto-route-10':[2,'Use Cut east of Cerulean City, then follow Route 9.'],
  'rock-tunnel':[2,'Reach Route 10 with Cut after Misty. Flash is optional for visibility.'],
  'kanto-route-7':[2,'Reach Lavender through Rock Tunnel, then use the Routes 7–8 Underground Path.'],
  'kanto-route-8':[2,'Reach Lavender through Rock Tunnel after obtaining Cut.'],
  'celadon-city':[2,'Travel via the Routes 7–8 Underground Path after reaching Lavender Town.'],
  'pokemon-tower':[2,'Obtain the Silph Scope from the Rocket Hideout to catch the ghosts.'],
  'kanto-route-12':[2,'Use the Poké Flute from Mr. Fuji to pass the sleeping Snorlax.'],
  'kanto-route-13':[2,'Use the Poké Flute to pass Route 12.'],
  'kanto-route-14':[2,'Reach the coastal route south of the Route 12 Snorlax.'],
  'kanto-route-15':[2,'Reach Fuchsia by the coastal routes or Cycling Road after obtaining the Poké Flute.'],
  'kanto-route-16':[2,'Reach Celadon. The grass north of the Cycling Road gate is accessible with Cut.'],
  'kanto-route-17':[2,'Wake Snorlax on Route 16 and bring the Bicycle.'],
  'kanto-route-18':[2,'Reach Cycling Road with the Bicycle or approach from Fuchsia.'],
  'fuchsia-city':[2,'Reach Fuchsia via the coast or Cycling Road after obtaining the Poké Flute.'],
  'kanto-safari-zone':[2,'Reach Fuchsia after obtaining the Poké Flute and pay the Safari Zone fee.'],
  'kanto-sea-route-19':[3,'Obtain Surf at the Safari Zone and defeat Koga.'],
  'kanto-sea-route-20':[3,'Obtain Surf at the Safari Zone and defeat Koga.'],
  'kanto-sea-route-21':[3,'Obtain Surf at the Safari Zone and defeat Koga.'],
  'seafoam-islands':[3,'Reach the islands with Surf after Koga. Use Strength and boulders for the lower water passages.'],
  'cinnabar-island':[3,'Obtain Surf at the Safari Zone and defeat Koga.'],
  'pokemon-mansion':[3,'Surf to Cinnabar Island after Koga. Mansion switches control access to lower rooms.'],
  'kanto-power-plant':[3,'Surf from Route 10 after obtaining the Soul Badge.'],
  'kanto-victory-road-2':[8,'Show all eight badges on Route 23. Use Strength to traverse Victory Road.'],
  'cerulean-cave':[10,'Enter the Hall of Fame, then Surf southwest from Route 24.']
 };
 const kantoRodGates={
  'old-rod':[1,'Get the Old Rod from the Vermilion City Fishing Guru.'],
  'good-rod':[2,'Get the Good Rod from the Fuchsia City Fishing Guru after opening the route to Fuchsia.'],
  'super-rod':[2,'Get the Super Rod from the Fishing Guru south of Snorlax on Route 12.']
 };
 function verifiedAreaRank(game,place){return isKanto(game)?kantoAreaGates[place.split(' · ')[0]]?.[0]:isJohto(game)?johtoAreaGates[place]?.[0]:null;}
 function kantoRoute(game,row){
  const [place,method,,,conditions=[]]=row;
  if(conditions.length)return null;
  const area=place.split(' · ')[0];
  const gate=kantoAreaGates[area];
  if(!gate)return null;
  const [rank,access]=gate;
  let methodGate=kantoRodGates[method],note=access;
  if(method==='surf')methodGate=[3,'Use Surf after defeating Koga.'];
  if(method==='pokeflute')methodGate=[2,'Rescue Mr. Fuji in Pokémon Tower to obtain the Poké Flute, then wake Snorlax.'];
  if(method==='static'&&!['cerulean-cave','seafoam-islands','kanto-power-plant','kanto-victory-road-2'].includes(area))return null;
  if(area==='seafoam-islands'&&(method==='static'||method==='surf'))methodGate=[4,'Use Strength with Erika’s Rainbow Badge to stop the currents.'];
  if(!methodGate&&!['walk','static'].includes(method))return null;
  if(methodGate)note=method==='pokeflute'?methodGate[1]:[access,methodGate[1]].filter(Boolean).join(' ');
  return {...early(Math.max(rank,methodGate?.[0]??0),placeName(place,game),method,note),source:'rby-location-story-and-method'};
 }
 const johtoAreaGates={
  'new-bark-town':[0],'cherrygrove-city':[0],'johto-route-29':[0],'johto-route-30':[0],
  'johto-route-31':[0],'johto-route-46':[0,'Enter the southern end from Route 29.'],
  'violet-city':[0],'sprout-tower':[0],'dark-cave · violet-city-entrance':[0,'Enter via Route 31.'],
  'johto-route-32':[1,'Defeat Falkner to head south from Violet City.'],
  'union-cave · 1f':[1,'Follow Route 32 south.'],
  'union-cave · b1f':[1,'Follow Route 32 south.'],
  'union-cave · b2f':[4,'Surf to the deepest room after defeating Morty.'],
  'johto-route-33':[1,'Pass through Union Cave.'],
  'azalea-town':[1,'Pass through Union Cave.'],
  'slowpoke-well · 1f':[1,'Speak to Kurt in Azalea and follow him to confront Team Rocket.'],
  'slowpoke-well · b1f':[4,'Clear Team Rocket, then use Strength and Surf.'],
  'ilex-forest':[2,'Rescue the Farfetch’d in Ilex Forest, then use Cut after Bugsy.'],
  'johto-route-34':[2,'Exit Ilex Forest after obtaining Cut.'],
  'goldenrod-city':[2,'Travel north from Ilex Forest through Route 34.'],
  'johto-route-35':[2,'Leave Goldenrod north through the gate.'],
  'national-park':[2,'Enter from Route 35 north of Goldenrod.'],
  'johto-route-36':[3,'Obtain the SquirtBottle after Whitney to remove Sudowoodo.'],
  'johto-route-37':[3,'Clear Sudowoodo with the SquirtBottle.'],
  'ecruteak-city':[3,'Clear Sudowoodo with the SquirtBottle.'],
  'burned-tower':[3,'Reach Ecruteak and enter the Burned Tower.'],
  'johto-route-38':[3,'Leave Ecruteak westward.'],'johto-route-39':[3,'Continue west of Ecruteak.'],
  'olivine-city':[3,'Follow Routes 38–39 from Ecruteak.'],
  'johto-sea-route-40':[4,'Use Surf after defeating Morty to cross from Olivine.'],
  'johto-sea-route-41':[4,'Use Surf after defeating Morty to cross from Olivine.'],
  'cianwood-city':[4,'Surf across Routes 40 and 41 from Olivine.'],
  'johto-route-42':[3,'Travel east from Ecruteak via Route 42.'],
  'mt-mortar · 1f':[3,'Enter Mt. Mortar from Route 42.'],
  'mt-mortar · lower-cave':[3,'Enter Mt. Mortar from Route 42.'],
  'mt-mortar · b1f':[4,'Use Surf to reach the inner cave.'],
  'mt-mortar · upper-cave':[8,'Use Surf and Waterfall after obtaining the Rising Badge.'],
  'johto-route-43':[3,'Go north from Mahogany Town.'],
  'lake-of-rage':[3,'Travel north of Mahogany Town via Route 43.'],
  'johto-route-44':[7,'Resolve the Goldenrod Radio Tower takeover after obtaining seven badges.'],
  'ice-path':[7,'Resolve the Goldenrod Radio Tower takeover, then continue east on Route 44.'],
  'blackthorn-city':[7,'Travel through Ice Path after freeing the Radio Tower.'],
  'johto-route-45':[7,'Exit Blackthorn southward.'],
  'dragons-den':[7,'Defeat Clair in Blackthorn and enter Dragon’s Den to complete her challenge.'],
  'dark-cave · blackthorn-city-entrance':[7,'Enter from Route 45 south of Blackthorn.'],
  'ruins-of-alph · outside':[0,'Enter from Route 36 south of Violet.'],
  'kanto-route-26':[8,'Use Surf and Waterfall through Tohjo Falls after Clair.'],
  'kanto-route-27':[8,'Use Surf and Waterfall through Tohjo Falls after Clair.'],
  'tohjo-falls':[8,'Use Surf and Waterfall after Clair to traverse the falls.'],
  'kanto-victory-road-1':[8,'Show eight Johto badges at the Pokémon League gate.'],
  'mt-silver':[10,'Earn all 16 badges, then speak to Professor Oak.'],
  'kanto-route-28':[10,'Earn all 16 badges and ask Oak for permission to access Mt. Silver.'],
  'digletts-cave':[10,'Restore the Power Plant, get the EXPN Card from the Lavender Radio Tower, then wake Snorlax with the Poké Flute station.'],
  'kanto-route-2':[10,'Open Diglett’s Cave by waking Snorlax with the Poké Flute station.'],
  'kanto-route-3':[10,'Wake Snorlax and reach Pewter via Diglett’s Cave.'],
  'mt-moon':[10,'Reach Pewter after waking Snorlax, then follow Route 3 east.'],
  'whirl-islands':[5,'Use Surf and Whirlpool after clearing the Mahogany Rocket Hideout and defeating Pryce.'],
  ...Object.fromEntries(['celadon-city','cerulean-city','cinnabar-island','fuchsia-city','pallet-town','vermilion-city',
   'viridian-city','rock-tunnel','kanto-route-1','kanto-route-4','kanto-route-5','kanto-route-6','kanto-route-7',
   'kanto-route-8','kanto-route-9','kanto-route-10','kanto-route-11','kanto-route-12','kanto-route-13','kanto-route-14',
   'kanto-route-15','kanto-route-16','kanto-route-17','kanto-route-18','kanto-route-22','kanto-route-24','kanto-route-25',
   'kanto-sea-route-19','kanto-sea-route-20','kanto-sea-route-21']
   .map(place=>[place,[10,'Enter the Hall of Fame and obtain the S.S. Ticket to reach postgame Kanto.']]))
 };
 const johtoMethods={
  surf:[4,'Get Surf after the Ecruteak Dance Theater battles and defeat Morty.'],
  'old-rod':[1,'Get the Old Rod at the Route 32 Pokémon Center.'],
  'good-rod':[3,'Get the Good Rod in Olivine City.'],
  'super-rod':[10,'Get the Super Rod on Route 12 in postgame Kanto.'],
  headbutt:[2,'Obtain Headbutt in Ilex Forest and use it on an eligible tree.'],
  'rock-smash':[3,'Remove Sudowoodo, then speak to the NPC east of its former spot for Rock Smash.']
 };
 const johtoSwarmContacts={
  'mt-mortar · 1f':[7,'Hiker Parry on Route 45'],
  'johto-route-35':[2,'Bug Catcher Arnie on Route 35'],
  'dark-cave · violet-city-entrance':[1,'Hiker Anthony on Route 33'],
  'johto-route-38':[3,'Schoolboy Chad on Route 38'],
  'johto-route-32':[1,'Fisher Ralph on Route 32'],
  'johto-route-44':[7,'Fisher Wilton on Route 44']
 };
 function johtoRoute(game,row){
  const [place,method,,,conditions=[]]=row;
  if(conditions.some(c=>!/^time-(morning|day|night)$|^weekday-friday$|^swarm-(no|yes)$/.test(c)))return null;
  const area=place.split(' · ')[0],gate=johtoAreaGates[place]||johtoAreaGates[area];
  if(!gate)return null;
  const [areaRank,areaNote]=gate;
  const field=johtoMethods[method.startsWith('headbutt-')?'headbutt':method];
  let milestone=areaRank,requirement=areaNote;
  if(method==='static'&&place==='union-cave · b2f'){
   requirement='Surf to the deepest room after Morty. Lapras appears on Fridays.';
  }else if(method==='static'&&place==='lake-of-rage'){
   milestone=4;requirement='Surf to the red Gyarados after defeating Morty.';
  }else if(method==='squirt-bottle'){
   requirement='Defeat Whitney, get the SquirtBottle and use it on Sudowoodo.';
  }else if(field){
   milestone=Math.max(milestone,field[0]);
   requirement=[areaNote,field[1]].filter(Boolean).join(' ');
  }else if(method!=='walk')return null;
  if(conditions.includes('swarm-yes')){
   const contact=johtoSwarmContacts[place];
   if(!contact)return null;
   milestone=Math.max(milestone,contact[0]);
   requirement=[requirement,'Register '+contact[1]+' and wait for a swarm call.'].filter(Boolean).join(' ');
  }
  const time=conditions.filter(c=>c.startsWith('time-')).map(c=>c.slice(5));
  return {...early(milestone,placeName(place,game),method,[requirement,time.length?'Time: '+time.join(', '):''].filter(Boolean).join(' ')),
   source:'gsc-location-story-and-method'};
 }
 const kalosOpeningAreas=new Set(['kalos-route-2','santalune-forest','kalos-route-3']);
 const kalosWaterMethods={
  surf:[3,'Obtain Surf in Shalour City and earn the Rumble Badge for field use.'],
  'old-rod':[1,'Obtain the Old Rod at Ambrette Aquarium.'],
  'good-rod':[3,'Obtain the Good Rod at Coumarine City’s marina.'],
  'super-rod':[6,'Clear the Poké Ball Factory and obtain the Super Rod at the Route 16 Fishing Shack.']
 };
 // Area access and encounter-method access are separate gates.
 const kalosAreaRoutes={
  'kalos-route-4':[1,'Earn the Bug Badge to leave Santalune City northward.','red-flowers yellow-flowers'],
  'kalos-route-5':[1,'Continue from Lumiose City toward Camphrier Town.','walk purple-flowers horde'],
  'kalos-route-6':[1,'Take the side paths of Palais Lane from Parfum Palace.','rough-terrain rustling-bush-ambush'],
  'kalos-route-7':[1,'Use the Poké Flute and clear the Snorlax bridge.','walk purple-flowers yellow-flowers horde'],
  'kalos-route-8':[1,'Reach Muraille Coast through Connecting Cave; enter the beach through Ambrette Aquarium.','walk yellow-flowers horde'],
  'kalos-route-9':[1,'Reach Ambrette Town and ride Rhyhorn toward Glittering Cave.','rough-terrain'],
  'kalos-route-10':[2,'Earn the Cliff Badge.','walk yellow-flowers horde'],
  'kalos-route-11':[2,'Travel east from Geosenge Town toward Reflection Cave.','walk horde'],
  'kalos-route-12':[3,'Earn the Rumble Badge and cross from Shalour City using Surf.','walk yellow-flowers horde'],
  'kalos-route-13':[4,'Leave Coumarine City after earning the Plant Badge.','rough-terrain ground-ambush'],
  'kalos-route-14':[5,'Restore power at the Kalos Power Plant and defeat Clemont.','walk horde rough-terrain'],
  'kalos-route-15':[6,'Earn the Fairy Badge and clear the Poké Ball Factory.','walk red-flowers horde'],
  'kalos-route-16':[6,'Defeat Bryony and Celosia in the Poké Ball Factory.','yellow-flowers rough-terrain horde'],
  'kalos-route-17':[6,'Rescue Abomasnow in Frost Cavern, then ride Mamoswine through the snow.','rough-terrain'],
  'kalos-route-18':[7,'Stop Team Flare in Geosenge Town, then leave Anistar City toward Couriway.','walk red-flowers horde rustling-bush-ambush'],
  'kalos-route-19':[7,'Continue south from Couriway Town.','yellow-flowers purple-flowers horde rough-terrain'],
  'kalos-route-20':[7,'Reach Snowbelle City and enter Winding Woods.','walk red-flowers horde'],
  'kalos-route-22':[0,'Use the upper path east of Santalune City.','walk'],
  'lost-hotel':[6,'Clear the Poké Ball Factory and enter from Route 15 or Route 16.','walk'],
  'connecting-cave':[1,'Clear the Snorlax bridge on Route 7 and enter Connecting Cave.','walk horde'],
  'parfum-palace':[1,'Enter the palace grounds from Route 6.',''],
  'ambrette-town':[1,'Continue south from Route 8 to the coast.',''],
  'cyllage-city':[1,'Reach the coast north of Ambrette Town.',''],
  'shalour-city':[2,'Pass through Reflection Cave from Route 11.',''],
  'azure-bay':[3,'Use Surf to reach Azure Bay from Route 12.','walk horde'],
  'laverre-city':[5,'Reach Laverre City from Route 14.',''],
  'couriway-town':[7,'Reach Couriway Town from Route 18 after the Secret HQ battles.',''],
  'pokemon-village':[7,'Follow Winding Woods from Snowbelle City.','yellow-flowers purple-flowers horde'],
  'terminus-cave · 1f':[7,'Enter Terminus Cave from Route 18.','walk horde ceiling-ambush'],
  'terminus-cave · b1f-left':[7,'Reach the B1F side cavern from Route 18.','walk horde ceiling-ambush'],
  'terminus-cave · b1f-right':[7,'Reach the B1F side cavern from Route 18.','walk horde ceiling-ambush'],
  'terminus-cave · b2f':[7,'Reach the main cavern and descend to B2F.','walk horde ceiling-ambush'],
  'terminus-cave · zygardes-chamber':[10,'Enter the Hall of Fame to pass the guard.','walk horde ceiling-ambush']
 };
 const kalosStoryEncounters={
  'aquacorde-town':{gift:[0,'Choose one Kalos starter in Aquacorde Town.']},
  'ambrette-town':{fossil:[1,'Choose the Jaw or Sail Fossil in Glittering Cave and revive it at the Ambrette Fossil Lab before the Cliff Badge.']},
  'kalos-route-12':{gift:[3,'Receive Lapras west of the water after leaving Shalour City.']},
  'tower-of-mastery':{gift:[3,'Earn the Rumble Badge and complete Korrina’s Mega Evolution battle.']},
  'kalos-route-7':{static:[1,'Retrieve the Poké Flute from Parfum Palace to wake Snorlax.']},
  'team-flare-secret-hq':{static:[7,'After the Psychic Badge, progress through Team Flare’s Secret HQ.']}
 };
 const kalosRoute22UpperSurf='Surf in the river near the Victory Road entrance, above the waterfall. Field use requires the Rumble Badge.';
 const kalosRoute22LowerAccess='Use Surf and Waterfall to reach lower Route 22 after earning the Iceberg Badge.';
 function kalosEncounterRoute(row){
  const [place,method,,,conditions=[]]=row;
  if(conditions.length)return null;
  if(place==='kalos-route-22'&&method==='surf'){
   return {...early(3,placeName(place),method,kalosRoute22UpperSurf),source:'xy-route-22-upper-river'};
  }
  if(place==='kalos-route-22'&&method==='yellow-flowers'){
   return {...early(8,placeName(place),method,kalosRoute22LowerAccess),source:'xy-route-22-waterfall-patch'};
  }
  const story=kalosStoryEncounters[place]?.[method];
  if(story){
   const choice=place==='aquacorde-town'?'kalos-starter':method==='fossil'?'kalos-fossil':undefined;
   return {...early(story[0],method==='fossil'?'Ambrette Town · Fossil Lab':placeName(place),method,story[1]),choice,
    source:method==='fossil'?'xy-glittering-cave-fossil-choice':'xy-story-gift-and-static'};
  }
  const opening=kalosOpeningAreas.has(place),area=kalosAreaRoutes[place];
  if(!opening&&!area)return null;
  const water=['kalos-route-3','kalos-route-8','kalos-route-12','kalos-route-14','kalos-route-15','kalos-route-16','kalos-route-19','parfum-palace','ambrette-town','cyllage-city','shalour-city','azure-bay','laverre-city','couriway-town','pokemon-village'].includes(place)?kalosWaterMethods[method]:null;
  const rockyArea=['kalos-route-8','kalos-route-12','kalos-route-13','kalos-route-18','ambrette-town','cyllage-city','azure-bay'].includes(place)||place.startsWith('terminus-cave · ');
  const rock=rockyArea&&method==='rock-smash'?[1,'Obtain TM94 in Ambrette Town and use Rock Smash.']:null;
  if(!water&&!rock&&!(opening&&method==='walk')&&!area?.[2].split(' ').includes(method))return null;
  const gate=water||rock||[0,''];
  const note=[area?.[1],gate[1]].filter(Boolean).join(' ');
  return {...early(Math.max(area?.[0]??0,gate[0]),placeName(place),method,note),source:'xy-opening-area-and-method'};
 }
 // The bundled X/Y fossil rows describe the fossil pickup rather than Pokémon revival.
 function nativeSouthernIslandGift(game,species){
  return game==='Omega Ruby'&&species==='latios'||game==='Alpha Sapphire'&&species==='latias';
 }
 const orasRingWindows={
  cobalion:['pathless-plain','Wednesday, Friday or Sunday',true],
  terrakion:['pathless-plain','Tuesday or Saturday',true],
  virizion:['pathless-plain','Monday or Thursday',true],
  raikou:['trackless-forest','minutes 00–19 of the hour'],
  entei:['trackless-forest','minutes 20–39 of the hour'],
  suicune:['trackless-forest','minutes 40–59 of the hour'],
  mesprit:['nameless-cavern','4:00 AM–7:59 PM'],
  uxie:['nameless-cavern','8:00 PM–8:59 PM'],
  azelf:['nameless-cavern','9:00 PM–3:59 AM']
 };
 const orasRingRequirements={
  'pathless-plain':'three Pokémon with maximum EVs',
  'trackless-forest':'Ho-Oh or Lugia',
  'nameless-cavern':'three Pokémon at maximum friendship'
 };
 const orasFixedRingNotes={
  'crescent-isle':{cresselia:'Use the Eon Flute and land when the rare daily Crescent Isle spot is active.'},
  'fabled-cave':{reshiram:'Soar with a level 100 Pokémon in your party.',zekrom:'Soar with a level 100 Pokémon in your party.'},
  'gnarled-den':{kyurem:'Soar with both Reshiram and Zekrom in your party.'},
  'soaring-in-the-sky':{
   palkia:'Soar with Uxie, Mesprit and Azelf together to find the dimensional rift south of Dewford.',
   dialga:'Soar with Uxie, Mesprit and Azelf together to find the dimensional rift south of Dewford.',
   'giratina-altered':'Soar with both Dialga and Palkia in your party. If the other rift takes priority, land and soar again.',
   'tornadus-incarnate':'Soar with Castform in your party to find the storm cloud above Fortree.',
   'thundurus-incarnate':'Soar with Castform in your party to find the storm cloud above Fortree.',
   'landorus-incarnate':'Soar with both Tornadus and Thundurus in your party.'
  },
  'sea-mauville · inside':{
   spiritomb:'Resolve the Cave of Origin story, then visit the southeast dry-corridor room. When the game says you are being watched, stand in the northwest corner and open and close a menu.',
   lugia:'Trade the Scanner to Captain Stern for the Tidal Bell, then return to the submerged control room.'},
  'sea-mauville · outside':{'ho-oh':'Trade the Scanner to Captain Stern for the Clear Bell, then return to the exposed beam.'}
 };
 function encounterDisplay(game,row,species){
  // The source contains a duplicate battle row for the edition's story gift.
  if(row[0]==='southern-island'&&row[1]==='static'&&nativeSouthernIslandGift(game,species))return null;
  if(isOras(game)&&row[0]==='shoal-cave · b3f'&&row[1]==='horde'&&row[2]===17&&row[3]===17
    &&['zubat','spheal','snorunt'].includes(species)){
   return ['shoal-cave · ice-room',...row.slice(1)];
  }
  if(isOras(game)&&row[1]==='static'){
   if(row[0]==='new-mauville'&&species==='voltorb')return [row[0],row[1],20,20,...row.slice(4)];
   const schedule=orasRingWindows[species];
   if(schedule?.[0]===row[0])return [...row.slice(0,4),[]];
   const place=species==='ho-oh'&&row[0]==='sea-mauville · inside'?'sea-mauville · outside':row[0];
   if(orasFixedRingNotes[place]?.[species])return [place,...row.slice(1,4),[]];
  }
  if(isKalos(game)){
   const inside={'kalos-victory-road · unknown-area-322':'inside-1','kalos-victory-road · unknown-area-328':'inside-4'}[row[0]];
   if(inside)return ['kalos-victory-road · '+inside,...row.slice(1)];
  }
  if(isKalos(game)&&row[0]==='glittering-cave · unknown-area-303'&&row[1]==='gift'&&row[2]===20&&row[3]===20){
   return ['ambrette-town','fossil',...row.slice(2)];
  }
  return row;
 }
 // A Safari depends on the player's friend list, so it is never an unconditional planner route.
 const orasStarterGifts=[
  [new Set(['treecko','torchic','mudkip']),'Start of game · Choose one Hoenn starter.'],
  [new Set(['chikorita','cyndaquil','totodile']),'Postgame · Speak to Zinnia after the first Hall of Fame, then choose one Johto starter.'],
  [new Set(['snivy','tepig','oshawott']),'Postgame · Complete the Delta Episode, then choose one Unova starter.'],
  [new Set(['turtwig','chimchar','piplup']),'Postgame · Enter the Hall of Fame again, then choose one Sinnoh starter.']
 ];
 const gen6FossilNames={
  omanyte:'Helix Fossil',kabuto:'Dome Fossil',aerodactyl:'Old Amber',lileep:'Root Fossil',anorith:'Claw Fossil',
  cranidos:'Skull Fossil',shieldon:'Armor Fossil',tirtouga:'Cover Fossil',archen:'Plume Fossil',
  tyrunt:'Jaw Fossil',amaura:'Sail Fossil'
 };
 const kalosFossilEditions={omanyte:'Y',kabuto:'Y',lileep:'X',anorith:'X'};
 const orasFossilEditions={omanyte:'Alpha Sapphire',kabuto:'Omega Ruby',cranidos:'Alpha Sapphire',
  shieldon:'Omega Ruby',tirtouga:'Alpha Sapphire',archen:'Omega Ruby'};
 const gen6SpecialTrades={
  kalos:{
   chespin:['Vaniville Town',5,'After the League, Shauna trades Chespin for any Pokémon if you chose Fennekin.'],
   fennekin:['Vaniville Town',5,'After the League, Shauna trades Fennekin for any Pokémon if you chose Froakie.'],
   froakie:['Vaniville Town',5,'After the League, Shauna trades Froakie for any Pokémon if you chose Chespin.'],
   magikarp:['Kalos hotels',5,'On the fourth conversation with the traveling Hiker, trade Gyarados for Magikarp with Swift Swim.'],
   eevee:['Kalos hotels',5,'On the fourth conversation with the traveling Maid, trade any Pokémon for Eevee holding a Rare Candy.']
  },
  oras:{
   makuhita:['Rustboro City',9,'Trade Slakoth, which can be caught in Petalburg Woods. Makuhita holds an X Attack.'],
   skitty:['Fortree City',30,'Trade Spinda from Route 113. Skitty holds a Magost Berry.'],
   corsola:['Pacifidlog Town',50,'Trade Bellossom. Corsola has Regenerator and holds a Heart Scale.']
  }
 };
 const gen6MythicalGiftLevels={
  mew:100,celebi:100,jirachi:100,manaphy:100,darkrai:100,shaymin:100,arceus:100,victini:100,
  keldeo:100,meloetta:100,genesect:100,diancie:50,hoopa:50,volcanion:70
 };
 function breedingMove(game,species,move){
  const kalos=isKalos(game);
  if((!kalos&&!isOras(game))||species!=='pichu'||move!=='volt-tackle')return null;
  return {label:'Light Ball Egg',rank:kalos?1:5,place:kalos?'Route 7 Pokémon Day Care':'Route 117 Pokémon Day Care',
   details:[
    'Breed a Pikachu or Raichu with a compatible partner. Give either parent the Light Ball to hatch a Pichu that knows Volt Tackle.',
    kalos?'Santalune Forest · A wild Pikachu may hold a Light Ball (5%). Clear the Snorlax bridge to reach the Day Care.'
     :'Route 120 · Find a Light Ball at the north edge of the southernmost long grass patch. Wild Pikachu in the Safari Zone may also hold one (5%). Cosplay Pikachu cannot breed.',
    'The Move Reminder can restore Volt Tackle later if it was learned from this Egg.'
   ]};
 }
 function specialAcquisition(game,species){
  const kalos=isKalos(game),oras=isOras(game);
  if(!kalos&&!oras)return null;
  const giftLevel=gen6MythicalGiftLevels[species];
  if(giftLevel)return {method:'Past Mystery Gift',levels:'Lv '+giftLevel+' example',
   detail:'This edition supported a historical distribution. Availability and other levels varied by region and event. The distribution has ended. Trade for an already distributed Pokémon.'};
  if(species==='phione')return {method:'Breeding',place:kalos?'Route 7 Pokémon Day Care':'Route 117 Pokémon Day Care',
   detail:'Breed Manaphy or another Phione with Ditto. The Egg hatches into Phione, which cannot evolve into Manaphy.'};
  if(kalos&&species==='deoxys-normal')return {method:'Trade or transfer',
   detail:'Trade for Deoxys from Omega Ruby or Alpha Sapphire, or transfer a compatible specimen from an earlier game.'};
  const trade=gen6SpecialTrades[kalos?'kalos':'oras'][species];
  if(trade)return {place:trade[0],method:'In-game trade',levels:'Lv '+trade[1],detail:trade[2]};
  const fossil=gen6FossilNames[species];
  if(!fossil||kalos&&(species==='tyrunt'||species==='amaura'))return null;
  const place=kalos?'Ambrette Town · Fossil Lab':'Rustboro City · Devon Corporation';
  const edition=(kalos?kalosFossilEditions:orasFossilEditions)[species];
  if(edition&&edition!==game){
   return {place,method:'Fossil revival',levels:'Lv 20',detail:'The '+fossil+' is found in '+edition+'. Trade it as a held item, or trade for the revived Pokémon.'};
  }
  let detail,rank=null;
  if(kalos){
   const amber=species==='aerodactyl';
   rank=amber?1:10;
   detail=(amber?'Finish the Team Flare encounter in Glittering Cave. Then use':'Enter the Hall of Fame, then use')+
    ' Rock Smash in the last room of Glittering Cave to find '+fossil+'.';
  }else if(species==='tyrunt'||species==='amaura'){
   detail='Trade the '+fossil+' as a held item from X or Y, then restore it in Rustboro City.';
  }else if(species==='lileep'||species==='anorith'){
   rank=4;
   detail='Earn the Heat Badge and get the Go-Goggles. Choose the '+fossil+' in the Route 111 desert. The other choice requires a trade.';
  }else{
   rank=7;
   detail='Resolve the Cave of Origin story, obtain the Eon Flute, and use Rock Smash on Mirage spots to find '+fossil+'.';
  }
  return {place,method:'Fossil revival',levels:'Lv 20',detail,rank};
 }
 function gen6FossilRoute(game,species){
  if(!Object.hasOwn(gen6FossilNames,species))return null;
  const record=specialAcquisition(game,species);
  if(!Number.isInteger(record?.rank))return null;
  return {...early(record.rank,record.place,'fossil',record.detail),minLevel:20,maxLevel:20,source:'gen6-fossil-revival'};
 }
 const kalosKantoStones={
  'venusaur-mega':'Venusaurite', 'charizard-mega-x':'Charizardite X',
  'charizard-mega-y':'Charizardite Y', 'blastoise-mega':'Blastoisinite'
 };
 const kalosStoneEdition={
  'charizard-mega-x':'X','charizard-mega-y':'Y','mewtwo-mega-x':'X','mewtwo-mega-y':'Y',
  'pinsir-mega':'X','manectric-mega':'X','tyranitar-mega':'X',
  'heracross-mega':'Y','houndoom-mega':'Y','aggron-mega':'Y'
 };
 const kalosHiddenStones={
  'alakazam-mega':'Alakazite in the depths of Reflection Cave',
  'kangaskhan-mega':'Kangaskhanite near the front of Glittering Cave',
  'pinsir-mega':'Pinsirite in Santalune Forest',
  'gyarados-mega':'Gyaradosite by the waterfalls in Couriway Town',
  'scizor-mega':'Scizorite behind the Abomasnow spot in Frost Cavern',
  'heracross-mega':'Heracronite in Santalune Forest',
  'houndoom-mega':'Houndoominite by the skaters on Route 16',
  'tyranitar-mega':'Tyranitarite in Cyllage Gym',
  'mawile-mega':'Mawilite in Shabboneau Castle, Camphrier Town',
  'aggron-mega':'Aggronite in Cyllage Gym',
  'medicham-mega':'Medichamite near the Laverre City well',
  'manectric-mega':'Manectite by the skaters on Route 16',
  'banette-mega':'Banettite in the Chamber of Emptiness',
  'garchomp-mega':'Garchompite near the rival battle site in Victory Road'
 };
 const kalosOtherStones={
  'gengar-mega':'Get Gengarite from the Hex Maniac in Laverre City after registering a sighting of Gastly, Haunter or Gengar.',
  'aerodactyl-mega':'Get Aerodactylite from the Ambrette Fossil Lab after returning from Glittering Cave.',
  'ampharos-mega':'Speak to the man on the small island in Azure Bay for Ampharosite.',
  'gardevoir-mega':'After entering the Hall of Fame, trade any Pokémon to Diantha at Café Soleil in Lumiose City. Her Ralts holds Gardevoirite.',
  'absol-mega':'After entering the Hall of Fame, try a Battle Maison battle and defeat the rival in Kiloude City for Absolite.',
  'lucario-mega':'Korrina’s Lucario holds Lucarionite when it joins at the Tower of Mastery.',
  'abomasnow-mega':'Rescue Abomasnow in Frost Cavern and speak to it for Abomasite.',
  'blaziken-mega':'Blazikenite came with the original Torchic distribution. The event has ended. Trade for the held stone if you do not have it.',
  'latias-mega':'Trade Latiasite from Omega Ruby or Alpha Sapphire.',
  'latios-mega':'Trade Latiosite from Omega Ruby or Alpha Sapphire.'
 };
 const orasMegaStones={
  'venusaur-mega':'Venusaurite near the Route 119 Rest House after the Cave of Origin story.',
  'charizard-mega-x':'Charizardite X in Fiery Path after the Cave of Origin story. Bring Strength.',
  'charizard-mega-y':'Charizardite Y in Scorched Slab B2F after the Cave of Origin story.',
  'blastoise-mega':'Blastoisinite on the S.S. Tidal after the Delta Episode.',
  'alakazam-mega':'Alakazite at Slateport Market.',
  'gengar-mega':'Gengarite in the Battle Resort after the Delta Episode.',
  'kangaskhan-mega':'Kangaskhanite behind the Pokémon Center sign in Pacifidlog Town after the Cave of Origin story. Bring Surf.',
  'pinsir-mega':'Pinsirite underwater on Route 124. Bring Dive.',
  'gyarados-mega':'Gyaradosite from the Poochyena in the Route 123 fishing shop. Approach from the eastern dock and bring Cut.',
  'aerodactyl-mega':'Aerodactylite in Meteor Falls after the Cave of Origin story. Bring Waterfall.',
  'mewtwo-mega-x':'Mewtwonite X outside Professor Birch’s lab in Littleroot Town after the Cave of Origin story.',
  'mewtwo-mega-y':'Mewtwonite Y outside the Pokémon League entrance.',
  'ampharos-mega':'Ampharosite in New Mauville after the Cave of Origin story. Visit Wattson in Mauville Hills for access.',
  'scizor-mega':'Scizorite in Petalburg Woods after the Cave of Origin story. Bring Cut.',
  'heracross-mega':'Heracronite in the southwest of Route 127.',
  'houndoom-mega':'Houndoominite near the Lavaridge Pokémon Center after the Cave of Origin story.',
  'tyranitar-mega':'Tyranitarite in Jagged Pass after the Cave of Origin story. Bring the Acro Bike.',
  'gardevoir-mega':'After the Cave of Origin story, clear the Rusturf Tunnel boulders with Rock Smash and speak to Wanda at her house in Verdanturf.',
  'mawile-mega':'Mawilite on the west side of Route 117.',
  'aggron-mega':'Clear the Rusturf Tunnel boulders with Rock Smash for Aggronite.',
  'medicham-mega':'Medichamite on Mt. Pyre 4F.',
  'manectric-mega':'Manectite by the Route 110 Cycling Road entrance.',
  'banette-mega':'Banettite on the summit of Mt. Pyre.',
  'absol-mega':'Absolite in the western Safari Zone. Bring the Acro Bike.',
  'garchomp-mega':'Collect 1,000 Secret Base flags and reach Platinum rank. Speak to Aarune at Fortree’s Secret Base Guild for Garchompite.',
  'lucario-mega':'Win all five Master Rank Contest categories, then defeat Lisia for Lucarionite.',
  'abomasnow-mega':'Abomasite near the Berry Master on Route 123 after the Cave of Origin story.',
  'sableye-mega':'Sablenite near the Cave of Origin entrance in Sootopolis City.',
  'altaria-mega':'Show Altaria to the Collector outside the Lilycove Contest fan club for Altarianite.',
  'gallade-mega':'From Professor Cozmo in Fallarbor Town after the Delta Episode.',
  'audino-mega':'From Looker at the Battle Resort after the Delta Episode.',
  'slowbro-mega':'Give the man in Shoal Cave four Shoal Salts from low tide and four Shoal Shells from high tide to get Slowbronite.',
  'steelix-mega':'Steelixite in Granite Cave B2F. Bring the Mach Bike.',
  'pidgeot-mega':'Find the girl’s Shroomish in Verdanturf Town, then take her Intriguing Stone to Mr. Stone at Devon Corporation.',
  'glalie-mega':'Glalitite on the ice floor in Shoal Cave at low tide. Bring the Mach Bike.',
  'diancie-mega':'Enter a Pokémon Center with Diancie to obtain Diancite. Bring a Diancie from a distribution or trade.',
  'metagross-mega':'Defeat Steven’s League rematch after the Delta Episode for Metagrossite.',
  'lopunny-mega':'Lopunnite from the man outside Apartment 12 in Mauville Hills after the Cave of Origin story.',
  'salamence-mega':'From Zinnia’s grandmother in Meteor Falls after the Delta Episode.',
  'beedrill-mega':'Beedrillite in Sea Mauville’s storage room. Bring Surf and Dive.'
 };
 const orasStarterStones={
  'blaziken-mega':['Torchic','Blazikenite'],
  'sceptile-mega':['Treecko','Sceptilite'],
  'swampert-mega':['Mudkip','Swampertite']
 };
 const orasVersionStones={
  'latias-mega':{
   'Omega Ruby':'Get Latiasite from your mother in Littleroot Town after the Delta Episode.',
   'Alpha Sapphire':'The story-gift Latias holds Latiasite on Southern Island.'
  },
  'latios-mega':{
   'Omega Ruby':'The story-gift Latios holds Latiosite on Southern Island.',
   'Alpha Sapphire':'Get Latiosite from your mother in Littleroot Town after the Delta Episode.'
  },
  'camerupt-mega':{
   'Omega Ruby':'Get Cameruptite from Tabitha in Team Magma’s hideout during the Delta Episode.',
   'Alpha Sapphire':'Get Cameruptite from Maxie when arriving at the Battle Resort.'
  },
  'sharpedo-mega':{
   'Omega Ruby':'Get Sharpedonite from Archie when arriving at the Battle Resort.',
   'Alpha Sapphire':'Get Sharpedonite in Team Aqua’s hideout during the Delta Episode.'
  }
 };
 function megaStoneRequirement(game,species){
  if(isOras(game)){
   const starter=orasStarterStones[species];
   if(starter)return 'Choose '+starter[0]+' to receive '+starter[1]+' from Steven on Route 120. Otherwise buy it from the Route 114 Stone Salesman.';
   return orasVersionStones[species]?.[game]||orasMegaStones[species]||'';
  }
  const edition=kalosStoneEdition[species];
  if(edition&&edition!==game)return 'Trade for the held Mega Stone from '+edition+'.';
  const kanto=kalosKantoStones[species];
  if(kanto)return 'Get '+kanto+' by choosing its Kanto starter from Sycamore, or buy it at the Lumiose Stone Emporium.';
  const hidden=kalosHiddenStones[species];
  if(hidden)return 'After the Hall of Fame and Kiloude rival battle, upgrade the Mega Ring at the Anistar sundial. Find '+hidden+' between 8:00 and 8:59 PM.';
  if(species==='mewtwo-mega-x'||species==='mewtwo-mega-y')return 'After entering the Hall of Fame, catch Mewtwo in the Unknown Dungeon at Pokémon Village for Mewtwonite '+game+'.';
  return kalosOtherStones[species]||'';
 }
 const gen6BattleForms={
  'castform-sunny':'Castform’s Forecast changes it to Sunny Form in harsh sunlight.',
  'castform-rainy':'Castform’s Forecast changes it to Rainy Form in rain.',
  'castform-snowy':'Castform’s Forecast changes it to Snowy Form in hail.',
  'darmanitan-zen':'A Darmanitan with the Hidden Ability Zen Mode changes form in battle when its HP is at or below half at the end of a turn.',
  'meloetta-pirouette':'Use Relic Song in battle. Meloetta returns to Aria Forme when it switches out or the battle ends.',
 };
 function gen6OtherForm(game,species){
  const kalos=isKalos(game);
  const battle=gen6BattleForms[species];
  if(battle)return {method:'Battle form',requirement:battle};
  if(/^wormadam-(sandy|trash)$/.test(species)){
   const sand=species.endsWith('-sandy');
   return {method:'Evolution',requirement:(kalos?'':'Trade for Burmy or Wormadam. ')+
    'Battle with a female Burmy '+(sand?'on sand or in a cave':'inside a building')+
    ' to obtain its '+(sand?'Sandy':'Trash')+' Cloak, then evolve it at Lv. 20 or higher.'};
  }
  if(species==='meowstic-female')return {method:'Evolution',requirement:
   (kalos?'Catch a female Espurr on Route 6. ':'Trade for a female Espurr or Meowstic. ')+
   'Female Espurr evolves into this form from Lv. 25.'};
  if(/^(pumpkaboo|gourgeist)-(small|large|super)$/.test(species)){
   const origin=kalos?'Catch Pumpkaboo of the matching size on Route 16.':'Trade for the matching size from X or Y.';
   return {method:species.startsWith('pumpkaboo')?(kalos?'Wild form':'Trade or event'):'Trade evolution',
    requirement:origin+(species.startsWith('gourgeist')?' Trade Pumpkaboo to evolve it and retain its size.':'')};
  }
  if(species==='basculin-blue-striped'){
   return {method:kalos?'Fishing':'Trade',requirement:kalos?
    'Fish with the '+(game==='X'?'Good':'Super')+' Rod on Route 15 or 16, or at other listed Kalos fishing sites. Route 21 has the red-striped form.':
    'Trade for a blue-striped Basculin from X or Y.'};
  }
  if(species==='floette-eternal')return {method:'Unreleased form',requirement:'Eternal Flower Floette was never distributed or obtainable in the Generation VI games.'};
  if(species==='shaymin-sky')return {method:'Form change',requirement:
   'Bring an event Shaymin or trade for one. Show it '+(kalos?'at the Snowbelle City Pokémon Center':'on Route 123')+
   ' to receive the Gracidea. Use it during daytime. The form reverts at night or if frozen.'};
  if(species==='giratina-origin')return {method:'Held-item form',requirement:
   'Give Giratina the Griseous Orb '+(kalos?'from Terminus Cave. Trade or transfer Giratina.':'found underwater on Route 130.')};
  if(/^(tornadus|thundurus|landorus)-therian$/.test(species))return {method:'Form change',requirement:
   'Use the Reveal Glass. '+(kalos?'Show all three Forces of Nature to the Scientist near Reflection Cave’s Shalour exit.':
    'Show any of the three to the mirror seller on 1F in Mauville City.')};
  if(/^kyurem-(black|white)$/.test(species))return {method:'Fusion',requirement:
   'Use the DNA Splicers to fuse Kyurem with '+(species.endsWith('-black')?'Zekrom':'Reshiram')+'. '+
   (kalos?'Show Kyurem to the Punk Girl in Kiloude City to receive the item.':'Find the item in the Gnarled Den.')};
  if(species==='keldeo-resolute')return {method:'Form change',requirement:
   'Teach Secret Sword to an event Keldeo or one received in a trade. The tutor is '+(kalos?'in Snowbelle City.':'at Crooner’s Café in Mauville City.')};
  return null;
 }
 function gen6CosmeticForm(game,species){
  const kalos=isKalos(game);
  const variants={
   vivillon:['Wing patterns',kalos
    ?'The 18 geographic patterns depend on the Nintendo 3DS region and location saved when the game began. The Fancy and Poké Ball patterns were past X/Y distributions. Trade for patterns from other saves.'
    :'Trade or transfer existing patterns, including the Fancy and Poké Ball patterns from past X/Y distributions. Vivillon is not caught in the Hoenn games.'],
   furfrou:['Grooming',kalos
    ?'Friseur Furfrou on Vernal Avenue, Lumiose City, charges ₽500. Heart, Star and Diamond are available first. Unlock La Reine, Kabuki and Pharaoh at 10 style points, and Debutante, Matron and Dandy at 50 style points.'
    :'Trade for Furfrou and pay ₽500 to groom it at the Pokémon Fan Club in Slateport City.'],
   shellos:['Sea forms',kalos
    ?'Breed West Sea Gastrodon from the Ground-type Friend Safari. Obtain the East Sea family by trade or transfer.'
    :'After the Cave of Origin battle, search Routes 103 and 110 with DexNav for '+(game==='Omega Ruby'?'West':'East')+' Sea Shellos. Trade for the other form.'],
   gastrodon:['Sea forms',kalos
    ?'Catch West Sea Gastrodon in the Ground-type Friend Safari. Obtain the East Sea family by trade or transfer.'
    :'Evolve '+(game==='Omega Ruby'?'West':'East')+' Sea Shellos at level 30. Shellos keeps its sea form on evolution. Trade for the other form.'],
   deerling:['Seasonal forms',kalos
    ?'Breed Spring Form Sawsbuck from the Grass-type Friend Safari. Other seasons require an existing line from trade or transfer.'
    :'After the Cave of Origin battle, search Route 117 with DexNav for Spring Form Deerling. Other seasons require an existing line from trade or transfer.'],
   sawsbuck:['Seasonal forms',kalos
    ?'Catch Spring Form in the Grass-type Friend Safari. Obtain the Summer, Autumn and Winter lines by trade or transfer.'
    :'Evolve Spring Form Deerling from Route 117 at level 34. Obtain the Summer, Autumn and Winter lines by trade or transfer.'],
   'flabebe':['Flower colors',kalos
    ?'Route 4 red flowers yield Red, Orange and White. Route 4 and 7 yellow flowers yield Yellow, Orange and White. Route 7 purple flowers yield Blue, Orange and White; its tall grass yields Orange and White.'
    :'Trade or transfer for the five colors from Kalos. The flower color is retained on evolution.'],
   floette:['Flower colors',kalos
    ?'All five colors can evolve from Flabébé at level 19. The Fairy-type Friend Safari also has Red, Yellow and Blue Floette. Eternal Flower Floette was never released in Gen VI.'
    :'Trade or transfer for the five regular colors. Eternal Flower Floette was never released in Gen VI.'],
   florges:['Flower colors',kalos
    ?'Use a Shiny Stone on a regular Floette. Florges retains the original flower color.'
    :'Trade for regular Floette and evolve it with a Shiny Stone, or trade for Florges. Evolution retains the original flower color.'],
   unown:['Letter forms',kalos
    ?'Trade or transfer the letter and punctuation forms. Unown has no wild encounter in X or Y.'
    :'The Mirage Cave south of Route 107 has all 28 letters and punctuation forms. The cave must be one of the active Mirage spots.'],
   genesect:['Drive forms','Show Genesect '+(kalos
    ?'to the Hiker in the Ambrette Town Fossil Lab'
    :'to the Street Thug on the second floor of Mauville City')+
    ' to receive the four Drives. Equipping one changes the form and the type of Techno Blast.']
  };
  if(!Object.hasOwn(variants,species))return null;
  const [method,detail]=variants[species];
  const duration=' Trims last five days and are lost if Furfrou is boxed, put in Pokémon Bank or left at the Day Care.';
  return {method,requirement:detail+(species==='furfrou'?duration:'')};
 }
 const gen6ApplianceMoves={
  'overheat':['rotom-heat','microwave oven'],'hydro-pump':['rotom-wash','washing machine'],
  'blizzard':['rotom-frost','refrigerator'],'air-slash':['rotom-fan','fan'],'leaf-storm':['rotom-mow','lawn mower'],
  'thunder-shock':['rotom','']
 };
 const gen6CostumeMoves={
  'meteor-mash':['pikachu-rock-star','Rock Star'],'icicle-crash':['pikachu-belle','Belle'],
  'draining-kiss':['pikachu-pop-star','Pop Star'],'electric-terrain':['pikachu-phd','Ph. D.'],
  'flying-press':['pikachu-libre','Libre'],'thunder-shock':['pikachu-cosplay','']
 };
 const orasContestHalls=['Slateport City','Verdanturf Town','Fallarbor Town','Lilycove City'];
 function rotomApplianceLocation(game){
  return isKalos(game)?'2F of Sycamore’s lab in Lumiose City':'Professor Birch’s lab in Littleroot Town';
 }
 function formMoveAcquisition(game,move,species){
  if(!isKalos(game)&&!isOras(game))return [];
  const rows=[];
  const appliance=Object.hasOwn(gen6ApplianceMoves,move)?gen6ApplianceMoves[move]:null;
  if(appliance&&(!species||species===appliance[0])){
   const detail=appliance[1]?'Use the '+appliance[1]+' with Rotom in '+rotomApplianceLocation(game)+'.':
    'Return Rotom’s appliance at '+rotomApplianceLocation(game)+'. It learns Thunder Shock if removing the form move would leave it with no moves.';
   rows.push({label:appliance[1]?title(appliance[0])+' · Form change':'Rotom · Return appliance',place:isKalos(game)?'Lumiose City':'Littleroot Town',detail});
  }
  const costume=isOras(game)&&Object.hasOwn(gen6CostumeMoves,move)?gen6CostumeMoves[move]:null;
  if(costume&&(!species||species===costume[0])){
   const detail=costume[1]?'After receiving Cosplay Pikachu, ask the Pokémon Breeder in a Contest Hall green room for the '+costume[1]+' costume.':
    'Remove Cosplay Pikachu’s costume in a Contest Hall green room. It learns Thunder Shock if the old costume move was its only move.';
   rows.push({label:costume[1]?'Pikachu '+costume[1]+' · Costume move':'Cosplay Pikachu · Remove costume',place:orasContestHalls.join(', '),detail});
  }
  return rows;
 }
 function formAcquisition(game,species){
  if(!isKalos(game)&&!isOras(game))return null;
  const other=gen6CosmeticForm(game,species)||gen6OtherForm(game,species);
  if(other)return other;
  if(isOras(game)){
   if(species==='groudon-primal'||species==='kyogre-primal'){
    const orb=species==='groudon-primal'?'Red Orb':'Blue Orb';
    return {method:'Battle form',requirement:'Primal Reversion occurs in battle while holding the '+orb+'. The Pokémon is acquired in its base form.'};
   }
   if(species==='rayquaza-mega')return {method:'Battle form',requirement:'Rayquaza must know Dragon Ascent to Mega Evolve in battle. Catch the base form during the Delta Episode.'};
   if(/^pikachu-(cosplay|rock-star|belle|pop-star|phd|libre)$/.test(species)){
    return {method:'Contest gift',requirement:'Receive Cosplay Pikachu after your first Contest Spectacular. Change its costume in the Contest Hall dressing room.'};
   }
   if(species==='hoopa-unbound')return {method:'Form change',requirement:'Bring Hoopa to a Poké Mart to receive the Prison Bottle. Use it on Hoopa Confined. The form lasts three days.'};
  }
  if(/^rotom-(heat|wash|frost|fan|mow)$/.test(species)){
   return {method:'Form change',requirement:'Bring Rotom to the appliances at '+rotomApplianceLocation(game)+' and select the matching appliance.'};
  }
  if(/^deoxys-(attack|defense|speed)$/.test(species)){
   const meteorite=isKalos(game)?'in the Ambrette Fossil Lab':'at Professor Cozmo’s house in Fallarbor Town';
   const origin=isKalos(game)?'Bring Deoxys from a trade or transfer.':'Catch Deoxys during the Delta Episode or trade for it.';
   return {method:'Form change',requirement:origin+' Use the meteorite '+meteorite+' with Deoxys in your party.'};
  }
  if(species==='aegislash-blade')return {method:'Battle form',requirement:'Aegislash switches from Shield to Blade Forme with Stance Change when using a damaging move. King’s Shield switches it back.'};
  if(/-mega(?:-|$)/.test(species)){
   const source=megaStoneRequirement(game,species);
   return {method:'Battle form',requirement:[source,'Use the stone and a Key Stone to Mega Evolve the base Pokémon in battle.'].filter(Boolean).join(' ')};
  }
  return null;
 }
 const orasRegiPuzzles={
  'desert-ruins · area':'Read the Braille, move two steps right and two down, then use Strength.',
  'island-cave · area':'Read the Braille and stand still for two minutes.',
  'ancient-tomb · area':'Use Fly in the middle of the room.'
 };
 const orasReviewedWaterAreas={
  'battle-resort':[10,'Complete the Delta Episode and take the ferry to the Battle Resort.'],
  'ever-grande-city':[5,'Clear the Lilycove hideout and Surf east to the waters of Ever Grande City.'],
  'petalburg-city':[1,'Fish in Petalburg City after obtaining a rod, or return after obtaining Surf.'],
  'sealed-chamber':[7,'Use Dive on Route 134 after the Mind Badge to enter the Sealed Chamber.'],
  'sootopolis-city':[7,'Use Dive after the Mind Badge to enter Sootopolis City from Route 126.'],
  'team-magma-hideout':[5,'Follow Team Magma from Mt. Pyre to its Lilycove hideout.'],
  'team-aqua-hideout':[5,'Follow Team Aqua from Mt. Pyre to its Lilycove hideout.'],
 };
 function orasNamedAreaRoute(place,method){
  let access;
  if(/^granite-cave · (1f|b[12]f)$/.test(place)){
   access=place==='granite-cave · 1f'?[1,'Take Mr. Briney’s boat to Dewford and enter from Route 106.']:
    [2,'Obtain the Mach Bike in Mauville City to reach the basement floors.'];
  }else if(place==='meteor-falls'){
   access=[3,'Enter the main cavern from Route 114.'];
  }else if(/^meteor-falls · (rear-caverns|backsmall-room)$/.test(place)){
   access=[8,'Use Surf and Waterfall after the Rain Badge to reach the rear caverns.'];
  }else if(place==='cave-of-origin'){
   access=[7,'After the Mind Badge, stop Team Magma or Team Aqua at Seafloor Cavern to enter from Sootopolis.'];
  }else if(place.startsWith('seafloor-cavern · ')){
   access=[7,'Use Dive on Route 128 after the Mind Badge.'+
    (place.endsWith('entrance')?'':' Some interior paths require Strength, Rock Smash or Surf.')];
  }else if(place.startsWith('hoenn-safari-zone · area-')){
   const area=Number(place.at(-1));
   const grass=method==='walk'?['','','','Use the Mach Bike to reach the tall grass.','Use the Acro Bike to reach the tall grass.'][area]:
    method==='long-grass'?['','Use the Acro Bike and Surf to reach the long grass.','Use the Mach Bike to reach the long grass.','Use the Acro Bike to reach the long grass.','Use the Mach Bike and Surf to reach the long grass.'][area]:'';
   const bike=area>=3&&!grass?' Bring a bike to reach this area.':'';
   access=[5,['Enter the Safari Zone from Route 121.'+bike,grass].filter(Boolean).join(' ')];
  }else if(/^hoenn-victory-road · (entrance-1f-and-b1f|2f)$/.test(place)){
   access=[8,'Use Waterfall after the Rain Badge to enter from Ever Grande City.'+
    (place.endsWith('2f')?' Use Strength and Surf to traverse the cave to 2F.':'')];
  }else if(/^mt-pyre · (interior-1f-4f|outside|summit)$/.test(place)){
   access=[5,'Use Surf from Route 122 to enter Mt. Pyre.'];
  }else if(place==='sky-pillar · interior-1f-5f'){
   access=[10,'Visit Sky Pillar during or after the Delta Episode.'];
  }else if(/^sea-mauville · (outside|inside)$/.test(place)&&['surf','old-rod','good-rod','super-rod'].includes(method)){
   access=[5,'Use Surf from Route 108 to reach Sea Mauville.'];
  }else if(/^hoenn-route-112 · (north|south)$/.test(place)){
   access=[3,'Use Rock Smash north of Mauville after the Dynamo Badge.'+
    (place.endsWith('north')?' Pass through Fiery Path for the northern section.':'')];
  }else{
   access=orasReviewedWaterAreas[place];
  }
  if(!access)return null;
  const methods={
   'walk':[0,''],'long-grass':[0,''],'horde':[0,''],'surf':[5,'Use Surf.'],
   'rock-smash':[3,'Use Rock Smash after the Dynamo Badge.'],
   'old-rod':[1,'Obtain the Old Rod in Dewford Town.'],
   'good-rod':[5,'Obtain the Good Rod on Route 118.'],
   'super-rod':[null,'Obtain the Super Rod in Mossdeep City.'],
   'dexnav':[null,'Resolve the Cave of Origin story to unlock this DexNav encounter.'],
  };
  const gate=methods[method];
  if(!gate)return null;
  return {rank:gate[0]===null?null:Math.max(access[0],gate[0]),note:[access[1],gate[1]].filter(Boolean).join(' ')};
 }
 function conditionalEncounterNote(game,row,species){
  const [place,method,min,max,conditions=[]]=row;
  if(isOras(game)&&place==='soaring-in-the-sky'&&method==='soaring')return orasSoaringAccess;
  if(isOras(game)&&place==='new-mauville'&&method==='static'&&species==='voltorb'){
   return 'Resolve the Cave of Origin story and get Wattson’s permission to enter New Mauville. Some Poké Balls on the floor are Voltorb.';
  }
  if(isOras(game)&&place==='southern-island'&&method==='static'&&species&&!nativeSouthernIslandGift(game,species)){
   return 'Eon Ticket required · Receive the ticket, obtain the Mega Bracelet, then speak to Norman in Petalburg Gym.';
  }
  if(isOras(game)&&/^mirage-spot-(cave|forest|island|mountain)(?: · |$)/.test(place)&&method!=='static'){
   const caveat=place==='mirage-spot-forest · west-of-route-105'&&method==='rock-smash'&&(min!==33||max!==36)?' The exact level range differs by source.':'';
   return 'Obtain the Eon Flute and soar to the matching Mirage spot while it is active. Daily spots rotate and can also be shared through StreetPass.'+caveat;
  }
  if(isOras(game)&&place==='hoenn-route-101'&&method==='gift'&&min===5&&max===5){
   return orasStarterGifts.find(([names])=>names.has(species))?.[1]||'';
  }
  if(isOras(game)&&place==='sky-pillar · apex'&&method==='static'&&min===80&&max===80){
   return 'Postgame · First battle in space during the Delta Episode. If missed, enter the Hall of Fame again to retry at Sky Pillar.';
  }
  if(isOras(game)&&method==='static'){
   const schedule=orasRingWindows[species];
   if(schedule?.[0]===place)return 'Soar with '+orasRingRequirements[place]+' in your party. Land '+(schedule[2]?'on ':'during ')+schedule[1]+' on the 3DS clock.';
   const ring=orasFixedRingNotes[place]?.[species];
   if(ring)return ring;
  }
  if(isOras(game)&&place.endsWith(' · contest-hall')&&species==='pikachu'&&method==='gift'){
   return 'After your first Contest Spectacular, receive a female Cosplay Pikachu with Lightning Rod. It starts in Rock Star costume for a male player or Pop Star costume for a female player. This is one gift across all Contest Halls.';
  }
  if(isKalos(game)&&method==='gift'){
   if(place==='kalos-route-12'&&species==='lapras')return 'After the Rumble Badge, speak to the Pokémon Breeder on Route 12. This Lapras has Water Absorb and a Docile nature.';
   if(place==='tower-of-mastery'&&species==='lucario')return 'Receive Korrina’s male Lucario after the Mega Evolution battle. It has Steadfast, a Hasty nature and Lucarionite.';
  }
  if(isOras(game)&&method==='gift'){
   if(place==='hoenn-route-119 · weather-institute'&&species==='castform')return 'Defeat Team Magma or Team Aqua at the Weather Institute. The scientist’s Castform has a Lax nature and holds Mystic Water.';
   if(place==='mossdeep-city · stevens-house'&&species==='beldum')return 'Complete the Delta Episode, then check the Poké Ball in Steven’s house. Beldum holds an Iron Plate.';
   if(place==='battle-resort'&&species==='camerupt')return 'After the Delta Episode, visit the former grunts’ northeast house. Leave and re-enter to receive a Quiet Camerupt holding a Passho Berry.';
   if(place==='battle-resort'&&species==='sharpedo')return 'After the Delta Episode, visit the former grunts’ northeast house. Leave and re-enter to receive an Adamant Sharpedo holding a Wacan Berry.';
   if(place==='southern-island'&&nativeSouthernIslandGift(game,species))return 'Meet Steven on Route 118 after obtaining Surf. Defeat the villainous team on Southern Island to receive '+(game==='Omega Ruby'?'Latios holding Latiosite.':'Latias holding Latiasite.');
  }
  if(isOras(game)&&place==='lavaridge-town'&&method==='gift-egg'){
   if(species==='wynaut')return 'Receive the Wynaut Egg from the woman near the hot springs.';
   if(species==='togepi')return 'Return to the hot springs after resolving the Cave of Origin story to receive the Togepi Egg.';
  }
  if(isOras(game)&&method==='static'&&min===40&&max===40&&orasRegiPuzzles[place]){
   return 'Requires Dive to reach the Sealed Chamber. Use Dig there with Relicanth first and Wailord last. '+orasRegiPuzzles[place];
  }
  if(isOras(game)&&species==='regigigas'&&place==='island-cave · area'&&method==='static'){
   return 'Resolve the Cave of Origin story and catch all three giants in this save. Ask the girl in Pacifidlog Town, and return during daylight on a later day. Bring the trio, with Regice nicknamed and holding an ice-based item.';
  }
  if(isOras(game)&&place.startsWith('shoal-cave · ')){
   const room=place.split(' · ')[1];
   const high=room==='high-tide';
   const named=high||room==='low-tide'||room==='ice-room';
   const access='Clear the Lilycove hideout, then Surf to Shoal Cave on Route 125.';
   if(!named)return access+' Access within the cave depends on the tide.';
   const tide=high?'High tide · 9 AM–3 PM or 9 PM–3 AM.':'Low tide · 3–9 AM or 3–9 PM.';
   const gate=method==='dexnav'?'Resolve the Cave of Origin story, then use DexNav.':
    method==='rock-smash'?'Use Rock Smash on the lower rocks.':
    method==='super-rod'?'Obtain the Super Rod in Mossdeep City.':
    method==='good-rod'?'Obtain the Good Rod on Route 118.':
    method==='old-rod'?'Obtain the Old Rod in Dewford Town.':
    method==='surf'?'Surf inside the flooded cave.':'';
   return [access,tide,gate].filter(Boolean).join(' ');
  }
  if(isOras(game)){
   const cave=orasNamedAreaRoute(place,method);
   if(cave)return cave.note;
  }
  if(isOras(game)&&orasOpenSea[place]&&['surf','old-rod','good-rod','super-rod','dexnav'].includes(method)){
   const sea=orasOpenSea[place];
   const requirement=method==='dexnav'?'Resolve the Cave of Origin story, then use DexNav while surfing.':
    method==='super-rod'?'Obtain the Super Rod in Mossdeep City.':orasOpeningMethods[method][1];
   return [sea.note,requirement].filter(Boolean).join(' ');
  }
  if(isOras(game)&&method==='dexnav'&&/^hoenn-route-10[5-9]$/.test(place)){
   return 'Resolve the Cave of Origin story, then use DexNav while surfing on this sea route.';
  }
  if(isOras(game)&&method==='dexnav'){
   return 'Resolve the Cave of Origin story to unlock additional DexNav species, then search this area while using the DexNav.';
  }
  if(isOras(game)&&orasCoastalTownAccess[place]&&orasTownMethods[method]){
   return orasCoastalTownAccess[place]+' '+orasTownMethods[method];
  }
  if(isOras(game)&&/^scorched-slab · (1f|b[1-3]f)$/.test(place)&&method==='super-rod'){
   return 'Use Surf to enter Scorched Slab from Route 120. Obtain the Super Rod in Mossdeep City.';
  }
  if(isOras(game)&&method==='super-rod'){
   return 'Obtain the Super Rod in Mossdeep City. Surf is needed for offshore routes.';
  }
  if(isOras(game)&&method==='old-rod'&&orasAdditionalArea(place)){
   return 'Obtain the Old Rod in Dewford Town. Check whether the fishing spot can be reached from the shore.';
  }
  if(isOras(game)&&/^cave-of-origin · (entrance|1f|b[1-3]f)$/.test(place)){
   return 'Reach the Cave of Origin during the Sootopolis story. The traversable branch depends on story progress.';
  }
  if(isOras(game)&&/^granite-cave · b[12]f$/.test(place))return 'Use the Mach Bike from Mauville City to descend into the lower floors.';
  if(isOras(game)&&/^meteor-falls · (b1f|back|backsmall-room)$/.test(place)){
   return 'Return with Surf and Waterfall to explore the upper waterfall and rear caverns.';
  }
  if(isOras(game)&&species==='heatran'&&place==='scorched-slab · b3f'&&method==='static'){
   return 'Resolve the Cave of Origin story, use Surf to enter from Route 120, and reach the deepest floor.';
  }
  if(isOras(game)&&species==='kecleon'&&method==='devon-scope'){
   if(place==='mossdeep-space-center')return 'Finish the Delta Episode and use the Devon Scope at the astronaut face board on 1F. This Kecleon has Protean.';
   if(place==='lavaridge-town')return 'Resolve the Cave of Origin story, then use the Devon Scope at the hot springs.';
   if(place==='hoenn-route-119')return 'After receiving the Devon Scope from Steven on Route 120, use it at the blocked Acro Bike bridge.';
   return 'Get the Devon Scope from Steven on Route 120 and use it to reveal the invisible Pokémon.';
  }
  if(!isKalos(game))return '';
  if(place==='kalos-route-22'&&method==='surf')return conditions.length?'':kalosRoute22UpperSurf;
  if(place==='kalos-route-22'&&method==='yellow-flowers')return conditions.length?'':kalosRoute22LowerAccess;
  if(place==='kalos-route-21'||place==='kalos-route-22'){
   const gate=kalosWaterMethods[method];
   if(gate)return (place==='kalos-route-21'?'Head west from Snowbelle City. ':'Reach the stream east of Santalune City. ')+gate[1]+
    (place==='kalos-route-22'?' Lower stream access can require Waterfall.':'');
   return place==='kalos-route-21'?'Reach Route 21 west of Snowbelle City. Exact first access is unverified.':
    'The higher-level flowers use a separate area from the initial Route 22 grass. Exact field access is unverified.';
  }
  if(place==='kalos-berry-fields'&&method==='berry-trees'){
   return 'Grow berries in the Berry Fields off Route 7. Check shaking trees for Pokémon; the species depends on the berry color.';
  }
  if(/^kalos-victory-road · inside-[14]$/.test(place)){
   const fourth=place.endsWith('4');
   const rod=method.endsWith('-rod')?title(method)+' required.':'';
   const rates=method==='horde'?{geodude:60,floatzel:35,lickitung:5}:
    method==='super-rod'?{poliwhirl:fourth?60:65,poliwrath:fourth?5:undefined,
     'basculin-red-striped':game==='X'?35:undefined,'basculin-blue-striped':game==='Y'?35:undefined}:{};
   const slot=rates[species];
   return ['Earn all eight badges and defeat the entrance guard.',
    'Victory Road · Inside '+(fourth?'4.':'1.'),rod,
    slot?slot+'% within this '+(method==='horde'?'horde table.':'fishing table.'):''].filter(Boolean).join(' ');
  }
  if(place.startsWith('kalos-victory-road · '))return 'Earn all eight badges and defeat the entrance guard. Check this subarea’s field-move requirements.';
  if(place.startsWith('reflection-cave · '))return 'Reach Reflection Cave via Route 11 after the Cliff Badge. Exact subarea access is unverified.';
  if(place.startsWith('frost-cavern · '))return 'Enter Frost Cavern from Dendemille Town after the Poké Ball Factory. Exact subarea access is unverified.';
  if(place.startsWith('glittering-cave · ')&&(method==='walk'||method==='ceiling-ambush'||method==='rock-smash')){
   return 'Ride Rhyhorn from Route 9.'+(method==='rock-smash'?' Use Rock Smash from Ambrette Town.':' Exact subarea access is unverified.');
  }
  if(method==='trash-can-ambush'&&place==='lost-hotel')return 'Reach the Lost Hotel from Route 15 or 16. Some trash cans shake daily; others only on Tuesdays.';
  if(method==='trash-can-ambush'&&place==='pokemon-village')return 'Reach Pokémon Village through Winding Woods. Some trash cans shake daily; others only on Thursdays.';
  if(method==='fossil'&&place==='ambrette-town')return 'After badge 1 · Choose the matching Jaw or Sail Fossil in Glittering Cave and revive it at the Ambrette Fossil Lab.';
  if(method==='gift'&&place==='aquacorde-town')return 'Start of game · Choose one Kalos starter.';
  if(method==='gift'&&place==='lumiose-city')return 'After badge 1 · Battle Professor Sycamore and choose one Kanto starter.';
  if(method==='static'&&conditions.includes('story-progress-hall-of-fame'))return 'Postgame · Enter the Hall of Fame.';
  if(method==='static'&&place==='sea-spirits-den'&&conditions.includes('other-found-11-times-roaming')){
   return 'Postgame · Follow the roaming bird 11 times. The bird depends on your Kalos starter.';
  }
  if(method==='static'&&place==='roaming-kalos')return 'Postgame · Roaming sighting. Catch the bird later in Sea Spirit’s Den.';
  if(!place.startsWith('friend-safari · ')||method!=='walk'||min!==30||max!==30)return '';
  const slot=conditions.length===1&&/^friend-safari-slot-([123])$/.exec(conditions[0]);
  if(!slot)return '';
  const access='Postgame · Kiloude City · Requires a registered friend with the matching Safari.';
  return slot[1]==='3'?access+' Slot 3 must already be unlocked or unlocked by meeting a Hall of Fame friend in local play.':access;
 }
 const orasCoastalTownAccess={
  'dewford-town':'Take Mr. Briney’s boat to Dewford after the Stone Badge.',
  'slateport-city':'Take Mr. Briney’s boat from Dewford to Slateport.',
  'lilycove-city':'Continue east along Route 121 to Lilycove City.',
  'mossdeep-city':'Surf east from Lilycove after clearing the team’s hideout.',
  'pacifidlog-town':'Surf west along Route 131 to Pacifidlog Town.',
 };
 const orasTownMethods={
  surf:'Obtain Surf after defeating Norman.',
  'old-rod':'Obtain the Old Rod in Dewford Town.',
  'good-rod':'Obtain the Good Rod on the east bank of Route 118.',
  'super-rod':'Obtain the Super Rod in Mossdeep City.',
  'rock-smash':'Obtain Rock Smash in Mauville and earn the Dynamo Badge.',
 };
 const orasOpeningRoutes={
  'hoenn-route-101':[0,''],
  'hoenn-route-102':[0,'Advance from Oldale Town after Brendan or May’s Route 103 battle.'],
  'hoenn-route-103':[0,'Access the west bank from Oldale Town.'],
  'hoenn-route-104 · south-oras':[0,'Reach Route 104 from Petalburg City.'],
  'hoenn-route-104 · north-oras':[0,'Cross Petalburg Woods from the south.'],
  'hoenn-route-105':[5,'Obtain Surf to leave the shore for this sea route.'],
  'hoenn-route-106':[1,'Reach the shore west of Dewford Town.'],
  'hoenn-route-107':[5,'Obtain Surf to leave the shore for this sea route.'],
  'hoenn-route-108':[5,'Obtain Surf to reach the waters near Sea Mauville.'],
  'hoenn-route-109':[2,'Deliver the Letter to Steven, then sail to the beach south of Slateport City.'],
  'hoenn-route-110':[2,'Deliver the Letter to Steven, take Mr. Briney’s boat to Slateport, then head north.']
 };
 const orasOpeningMethods={
  walk:[0,''],horde:[0,''],surf:[5,'Defeat Norman and obtain Surf in Petalburg City.'],
  'old-rod':[1,'Obtain the Old Rod in Dewford Town.'],
  'good-rod':[5,'Reach the east bank of Route 118 using Surf and obtain the Good Rod.']
 };
 const orasHordeAreas={
  'petalburg-woods':[0,'Reach the woods from Route 104.'],
  'rusturf-tunnel':[1,'Use the Route 116 entrance after earning the Stone Badge.'],
  'granite-cave · 1f':[1,'Take Mr. Briney’s boat to Dewford and enter from Route 106.'],
  'fiery-path':[3,'Use Rock Smash on Route 111 after earning the Dynamo Badge.'],
  'meteor-falls':[3,'Approach the main cavern from Route 114.'],
  'jagged-pass':[3,'Descend from Mt. Chimney after the Team Magma or Team Aqua battle.'],
  'hoenn-route-111':[4,'Earn the Heat Badge and receive the Go-Goggles before entering the desert.'],
  'hoenn-route-112':[3,'Use Rock Smash to reach the north side of Route 111.'],
  'hoenn-route-113':[3,'Pass through Fiery Path to reach Route 113.'],
  'hoenn-route-114':[3,'Reach Fallarbor Town from Route 113.'],
  'hoenn-route-116':[0,'Leave Rustboro City through its eastern exit.'],
  'hoenn-route-117':[2,'Reach Mauville after delivering the Letter to Steven, then head west.'],
  'hoenn-route-118':[5,'Cross the water east of Mauville City using Surf.'],
  'hoenn-route-119':[5,'Cross Route 118 using Surf and take the north path.'],
  'hoenn-route-120':[5,'Reach Fortree City, then continue east toward Steven’s bridge.'],
  'hoenn-route-121':[5,'Continue east from Route 120 after receiving the Devon Scope.'],
  'hoenn-route-115':[5,'Use Surf to reach the northern grassy section.'],
  'hoenn-route-123':[5,'Cross Route 118 using Surf and reach Route 123.'],
  'hoenn-victory-road · 1f':[8,'Earn the Rain Badge and use Waterfall to enter from Ever Grande City.'],
  'hoenn-victory-road · b1f':[8,'Earn the Rain Badge and follow the lower route from Ever Grande City.'],
  'scorched-slab · b1f':[5,'Use Surf to enter the cave from Route 120.'],
  'scorched-slab · b2f':[5,'Use Surf to enter the cave from Route 120.'],
  'scorched-slab · b3f':[5,'Use Surf to enter the cave from Route 120.'],
  'seafloor-cavern':[7,'Use Dive on Route 128 after earning the Mind Badge.']
 };
 const orasAdditionalSubareas={
  'hoenn-route-111 · desert':orasHordeAreas['hoenn-route-111'],
  'hoenn-route-111 · south':[2,'Reach Mauville after delivering the Letter to Steven, then travel north.'],
  'hoenn-route-120 · east':orasHordeAreas['hoenn-route-120'],
  'hoenn-route-120 · west':orasHordeAreas['hoenn-route-120']
 };
 const orasAdditionalArea=place=>orasAdditionalSubareas[place]||orasHordeAreas[place];
 const orasOpenSea={
  'hoenn-route-122':{timed:true,note:'Surf south from Route 121 toward Mt. Pyre.'},
  ...Object.fromEntries([124,125,126,127].map(route=>['hoenn-route-'+route,{
   timed:true,note:'Clear the Lilycove villain hideout, then Surf east from Lilycove City.'
  }])),
  ...Object.fromEntries([128,129,130,131].map(route=>['hoenn-route-'+route,{
   note:'Surf south from Mossdeep City through the connecting sea routes.'
  }])),
  ...Object.fromEntries([132,133,134].map(route=>['hoenn-route-'+route,{
   note:'Surf west of Pacifidlog Town and follow the ocean currents.'
  }]))
 };
 const orasSoaringAccess='Obtain the Eon Flute after the Cave of Origin story. Soar into a moving flock to encounter a wild Pokémon.';
 const orasStoryEncounters={
  'team-magma-hideout':{static:[5,'Reach the hideout off Lilycove City after the Mt. Pyre story.']},
  'team-aqua-hideout':{static:[5,'Reach the hideout off Lilycove City after the Mt. Pyre story.']},
  'southern-island':{gift:[5,'Meet Steven on Route 118 after obtaining Surf, then defeat the villainous team on Southern Island.']},
  'hoenn-route-119 · weather-institute':{gift:[5,'Defeat Team Magma or Team Aqua at the Weather Institute and leave an empty party slot.']},
  'mossdeep-city · stevens-house':{gift:[10,'Complete the Delta Episode, then visit Steven’s house.']},
  'cave-of-origin · b4f':{static:[7,'After the Mind Badge, stop Team Magma or Team Aqua at Seafloor Cavern.']},
  'battle-resort':{gift:[10,'Complete the Delta Episode. Visit the two former grunts’ cabin, then leave and re-enter.']},
  'new-mauville':{horde:[7,'Resolve the Cave of Origin story and obtain access by visiting Wattson in Mauville Hills.'],
   static:[7,'Resolve the Cave of Origin story and obtain access by visiting Wattson in Mauville Hills.']}
 };
 function orasEncounterRoute(game,row,species){
  const [place,method,min,max,conditions=[]]=row;
  if(conditions.length)return null;
  if(place==='hoenn-route-101'&&method==='gift'&&min===5&&max===5&&orasStarterGifts[0][0].has(species))
   return {...early(0,'Route 101',method,'Rescue Professor Birch on Route 101 and choose one Hoenn starter.'),choice:'hoenn-starter',source:'oras-route-101-birch-gift'};
  if(place==='soaring-in-the-sky'&&method==='soaring')return {...early(7,'Soaring in the Sky',method,orasSoaringAccess),source:'oras-wild-flocks'};
  const cave=orasNamedAreaRoute(place,method);
  if(cave?.rank!=null)return {...early(cave.rank,placeName(place,game),method,cave.note),source:'oras-named-area-tables'};
  if(place==='sky-pillar · apex'&&method==='static'&&min===max&&min===70){
   return {...early(10,placeName(place,game),method,'Reach Sky Pillar during the Delta Episode.'),source:'oras-story-encounter'};
  }
  if(/^hoenn-route-(107|124|126|128|129|130) · underwater$/.test(place)&&method==='seaweed'){
   return {...early(7,placeName(place,game),method,'Obtain Dive in Mossdeep City and earn the Mind Badge for field use.'),source:'oras-reviewed-dive'};
  }
  if((place==='dewford-town'||place==='slateport-city')&&['surf','old-rod','good-rod'].includes(method)){
   const rank=method==='old-rod'?1:5;
   return {...early(rank,placeName(place,game),method,orasCoastalTownAccess[place]+' '+orasTownMethods[method]),source:'oras-coastal-town-tables'};
  }
  if(/^scorched-slab · (1f|b[1-3]f)$/.test(place)&&['walk','surf','old-rod','good-rod'].includes(method)){
   const note=['Use Surf to enter Scorched Slab from Route 120.',method.endsWith('-rod')?orasTownMethods[method]:''].filter(Boolean).join(' ');
   return {...early(5,placeName(place,game),method,note),source:'oras-scorched-slab-floors'};
  }
  if(place==='new-mauville'&&method==='walk'){
   return {...early(7,placeName(place,game),method,'Resolve the Cave of Origin story, then speak to Wattson at Mauville’s Square Tower and visit his apartment for access.'),source:'oras-new-mauville-sidequest'};
  }
  const sea=orasOpenSea[place];
  if(sea?.timed&&['surf','old-rod','good-rod'].includes(method)){
   const note=[sea.note,method==='surf'?'':orasOpeningMethods[method][1]].filter(Boolean).join(' ');
   return {...early(5,placeName(place,game),method,note),source:'oras-reviewed-open-sea'};
  }
  const story=orasStoryEncounters[place]?.[method];
  if(story)return {...early(story[0],placeName(place,game),method,story[1]),source:'oras-story-encounter'};
  if(method==='horde'){
   if(/^mt-pyre · (1f|2f|3f|4f|outside|summit)$/.test(place)){
    return {...early(5,placeName(place,game),method,'Use Surf from Route 122 to enter Mt. Pyre.'),source:'oras-reviewed-horde-areas'};
   }
   if(/^sky-pillar · (1f|3f|5f)$/.test(place)){
    return {...early(10,placeName(place,game),method,'Visit Sky Pillar during or after the Delta Episode.'),source:'oras-reviewed-horde-areas'};
   }
   if(/^hoenn-safari-zone · (neacro-bike-area|nwmach-bike-area|se|sw)$/.test(place)){
    const bike=place.includes('acro')?' Take the Acro Bike.':place.includes('mach')?' Take the Mach Bike.':'';
    return {...early(5,placeName(place,game),method,'Enter from Route 121.'+bike),source:'oras-reviewed-horde-areas'};
   }
  }
  const additional=orasAdditionalArea(place);
  if(additional&&['walk','tall-grass','rock-smash','surf','good-rod'].includes(method)){
   const field=method==='rock-smash'?[3,'Use Rock Smash after earning the Dynamo Badge.']:orasOpeningMethods[method]||[0,''];
   return {...early(Math.max(additional[0],field[0]),placeName(place,game),method,[additional[1],field[1]].filter(Boolean).join(' ')),source:'oras-reviewed-area'};
  }
  const horde=method==='horde'?orasHordeAreas[place]:null;
  if(horde)return {...early(horde[0],placeName(place,game),method,horde[1]),source:'oras-reviewed-horde-areas'};
  const area=orasOpeningRoutes[place],field=orasOpeningMethods[method];
  if(!area||!field)return null;
  return {...early(Math.max(area[0],field[0]),placeName(place,game),method,[area[1],field[1]].filter(Boolean).join(' ')),source:'oras-opening-area-and-method'};
 }
 function encounterRoute(game,row,species){
  if(isOras(game))return orasEncounterRoute(game,row,species);
  if(isKalos(game))return kalosEncounterRoute(row);
  if(isKanto(game))return kantoRoute(game,row);
  if(isJohto(game))return johtoRoute(game,row);
  if(!['Black','White','Black 2','White 2'].includes(game))return null;
  const sequel=game.endsWith(' 2'),[place,method, , ,conditions=[]]=row;
  if(conditions.some(c=>!/^season-(spring|summer|autumn|winter)$/.test(c)))return null;
  let rank,requirement='';
  if(['walk','dark-grass','grass-spots','cave-spots'].includes(method)){
   rank=(sequel?sequelLand:originalLand)[place];
  }else if(sequel&&method==='hidden-grotto'){
   rank=reviewedGrottos[place];requirement='Hidden Grotto encounter. Check after the Route 5 tutorial; spawns are random.';
  }else if(['surf','surf-spots','super-rod','super-rod-spots'].includes(method)){
   const area=(sequel?waterB2:waterBW)[place];
   if(area==null)return null;
   const fishing=method.startsWith('super-rod');
   rank=Math.max(area,fishing?10:sequel?5:6);
   requirement=fishing?'Requires Super Rod after the story clear.':'Requires Surf.';
  }
  if(rank==null)return null;
  if(place==='nature-sanctuary')requirement=[requirement,'Permit from Professor Juniper after seeing every non-mythical Unova Pokédex entry. Fly from Mistralton City with Skyla.'].filter(Boolean).join(' ');
  if(sequel&&place==='castelia-city')requirement='Castelia’s park is accessed from the top level of the sewers during the Plasma investigation.';
  if(place.startsWith('seaside-cave'))requirement=[requirement,'Story access from Route 21 after Marlon; Strength for parts of the basement.'].filter(Boolean).join(' ');
  if(place==='abundant-shrine')requirement=[requirement,'Requires Surf to reach the shrine area.'].filter(Boolean).join(' ');
  const name=placeName(place,game);
  const seasons=conditions.map(c=>c.slice(7)).join(', ');
  return {...early(rank,name,method,[requirement,seasons?'Season: '+seasons:''].filter(Boolean).join(' ')),source:sequel?'walkthrough-b2w2':'walkthrough-bw'};
 }
 function land(game,encounters,species){
  return (encounters||[]).map(row=>encounterRoute(game,row,species)).filter(Boolean).sort((a,b)=>a.rank-b.rank)[0]||null;
 }
 const title=name=>name.replace(/(^|-)[a-z]/g,m=>m.toUpperCase()).replace(/-/g,' ');
 const levels={golduck:['psyduck',33],pelipper:['wingull',25],weezing:['koffing',35],golbat:['zubat',22],
  raticate:['rattata',20],unfezant:['pidove',32],tranquill:['pidove',21],leavanny:['sewaddle','Friendship after Swadloon'],
  sandslash:['sandshrew',22],vibrava:['trapinch',35],flygon:['trapinch',45],
crustle:['dwebble',34],scrafty:['scraggy',39],sunflora:['sunkern','Sun Stone'],
  grumpig:['spoink',32],flaaffy:['mareep',15],ampharos:['mareep',30],magneton:['magnemite',30],
  watchog:['patrat',20],liepard:['purrloin',20],herdier:['lillipup',16],stoutland:['lillipup',32],
  krookodile:['sandile',40],krokorok:['sandile',29],darmanitan:['darumaka',35],
  zoroark:['zorua',30],gurdurr:['timburr',25],boldore:['roggenrola',25],gyarados:['magikarp',20]};
 const regionalPlants={Black:'cottonee',White:'petilil'};
 const conditions={lucario:['riolu','Friendship during the day'],crobat:['zubat','Friendship after Golbat'],
  gigalith:['roggenrola','Trade Boldore'],conkeldurr:['timburr','Trade Gurdurr'],
  arcanine:['growlithe','Fire Stone'],magnezone:['magnemite','Level up Magneton in Chargestone Cave'],
  jolteon:['eevee','Thunder Stone'],flareon:['eevee','Fire Stone'],vaporeon:['eevee','Water Stone']};
 const sequelConditions={
  arcanine:['growlithe',3,'Fire Stone in Desert Resort'],
  jolteon:['eevee',3,'Thunder Stone in Nimbasa City'],
  flareon:['eevee',3,'Fire Stone in Desert Resort'],
  vaporeon:['eevee',5,'Water Stone on Route 19 · Requires Surf'],
  sunflora:['sunkern',3,'Sun Stone in Nimbasa City'],
  magnezone:['magnemite',5,'Level up Magneton in Chargestone Cave'],
  lucario:['riolu',0,'High friendship during the day'],
  crobat:['zubat',2,'Golbat at Lv 22, then high friendship'],
 };
 // Individual machine gates and prerequisites cross-checked with the area's item table.
 const originalMachines={
  tm10:[null,'Show 115 seen entries in the Unova Pokédex to Professor Juniper'],
  tm17:[null,'Show 60 seen entries in the Unova Pokédex to Professor Juniper'],
  tm54:[null,'Show 25 seen entries in the Unova Pokédex to Professor Juniper'],
  tm01:[10,'Find Zinzolin in the postgame Seven Sages hunt'],tm02:[8],tm03:[10],
  tm04:[10,'Find Ryoku in the postgame Seven Sages hunt'],tm05:[8],
  tm06:[6,'Requires Surf to reach Route 17'],tm08:[10,'Find Giallo in the postgame Seven Sages hunt'],
  tm09:[10],tm12:[8],tm15:[7,'₽90,000'],tm19:[6,'Requires Surf to reach Route 18'],
  tm22:[2],tm30:[7,'Follow Team Plasma into Relic Castle after Dragonspiral Tower'],tm46:[1],
  tm24:[6,'Requires Surf to reach P2 Laboratory'],tm29:[10,'Requires Surf'],
  tm31:[6],tm32:[10,'Find Rood in the postgame Seven Sages hunt'],tm35:[10,'Requires Surf to reach Abundant Shrine'],
  tm36:[7],tm40:[6,'Talk to the Youngster after defeating Skyla'],tm41:[2],tm42:[7],
  tm43:[7,'Talk to the Battle Girl'],tm44:[2,'Talk to the Hiker on 11F'],tm45:[2,'Talk to the School Kid on 47F'],
  tm47:[6,'Requires Surf'],tm49:[3,'Talk to the owner in the Musical Theater'],tm50:[10],
  tm52:[6,'Requires Surf'],tm53:[10],tm56:[7],tm57:[5,'Talk to the Battle Girl'],tm58:[5],
  tm61:[5],tm63:[6,'Requires Surf'],tm65:[5],tm66:[4,'Requires Strength'],
  tm68:[7,'₽90,000'],tm69:[10,'Find Bronius in the postgame Seven Sages hunt'],
  tm70:[2,'Talk to the man behind the dumpster'],tm71:[10],tm75:[10,'Find Gorm in the postgame Seven Sages hunt'],
  tm80:[6,'Requires Surf to reach Mistralton Cave'],tm81:[5],tm84:[6,'Requires Surf'],
  tm85:[10,'Enter the Dreamyard ruins'],tm86:[2],tm89:[10],
  tm90:[6,'Winter only'],tm91:[6],tm92:[10,'Requires Surf'],tm93:[8],tm94:[1]
 };
 const sequelMachines={
  tm01:[9],tm02:[10],tm03:[8,'Defeat Ghetsis in the Giant Chasm'],
  tm05:[9],tm06:[8,'Requires Strength and access from B1F'],tm12:[9,'Requires Cut and Strength'],
  tm15:[6,'₽90,000'],tm19:[10],tm22:[10],tm29:[6,'Requires Surf'],
  tm30:[6,'Behind the Strange House'],tm35:[9,'Requires Surf to reach the eastern house'],tm36:[10],
  tm39:[3,'Enter the Desert Resort side of Relic Castle'],tm40:[6,'Talk to the Youngster after defeating Skyla'],
  tm41:[5,'Requires Surf and seasonal water in spring or summer'],tm42:[7,'Talk to the Parasol Lady at the Humilau exit'],
  tm43:[10,'Talk to the Battle Girl'],tm44:[2,'Talk to the Guitarist on 11F'],tm45:[2,'Talk to the School Kid on 47F'],
  tm47:[10],tm49:[3,'Talk to the owner in the Musical Theater'],tm50:[10,'Enter N’s Castle after the League'],
  tm52:[10,'Requires Surf'],tm56:[5,'Requires Surf'],tm57:[6,'Talk to the woman in the southwest house'],
  tm58:[5],tm61:[5],tm63:[4,'Enter the Driftveil Market from the left'],tm65:[5],
  tm66:[3,'Requires Strength'],tm68:[6,'₽90,000'],tm69:[6,'Use the version-specific dead-end tunnel'],
  tm70:[2,'Talk to the man behind the dumpster'],tm71:[10],tm81:[5],
  tm84:[10,'Requires Strength'],tm85:[10,'Requires Cut'],tm86:[10],tm90:[10],
  tm91:[10],tm92:[10,'Requires Surf to reach Abundant Shrine'],tm95:[3,'Talk to the Backpacker in the northern forest']
 };
 // Acquisition ranks describe when the item can be received. Field-use badges
 // remain separate when the item arrives earlier.
 const kalosMachineAreaGates=[
  [['tm11','tm18','tm75','tm76','tm78'],[1,'Reach Lumiose City from Route 4 after the Bug Badge. Buy it at the South Boulevard Poké Mart.']],
  [['tm07','tm20','tm28','tm37','tm84'],[2,'Pass through Reflection Cave after the Cliff Badge. Buy it at the Shalour City Poké Mart.']],
  [['tm62','tm63','tm92','tm100'],[3,'Reach Coumarine City from Route 12 after the Rumble Badge. Answer the TM quiz at the marina.']],
  [['tm14','tm15','tm25','tm38','tm52'],[6,'Cross Route 17 from Dendemille after the Fairy Badge. Buy it at the Anistar City Poké Mart.']],
  [['tm32','tm35','tm77','tm90'],[6,'Cross Route 17 after the Fairy Badge. Visit the Anistar Pokémon Center during the stated time window.']],
 ];
 const kalosMachineGates={
  hm01:[1,'Reach Parfum Palace after the Bug Badge.'],
  hm02:[3,'Meet Sycamore at Coumarine’s monorail after the Rumble Badge. The Plant Badge permits field use.'],
  hm03:[3,'After the Shalour Gym and Tower of Mastery battle, speak to Serena or Calem.'],
  hm04:[1,'Obtain Strength from Grant in Cyllage City. The Cliff Badge permits field use.'],
  hm05:[7,'Receive Waterfall from Shauna on Route 19. The Iceberg Badge permits field use.'],
  tm04:[7,'Defeat Olympia for the Psychic Badge.'],
  tm13:[8,'Defeat Wulfric for the Iceberg Badge.'],
  tm24:[5,'Defeat Clemont for the Voltage Badge.'],
  tm26:[8,kalosRoute22LowerAccess+' Use Strength to reach the TM.'],
  tm39:[2,'Defeat Grant for the Cliff Badge.'],
  tm83:[1,'Defeat Viola for the Bug Badge.'],
  tm86:[4,'Defeat Ramos for the Plant Badge.'],
  tm98:[3,'Defeat Korrina for the Rumble Badge.'],
  tm99:[6,'Defeat Valerie for the Fairy Badge.'],
  tm06:[5,'After the Voltage Badge, travel east from Lumiose to Route 14. Speak to the Hex Maniac near the haunted house.'],
  tm10:[6,'Cross Route 17 after the Fairy Badge. Speak to the Hidden Power checker in Anistar’s southeast house.'],
  tm12:[7,'After the Psychic Badge, enter Lysandre Labs via Lysandre Café and speak to the Team Flare Grunt.'],
  tm17:[1,'After the Bug Badge, visit Parfum Palace. Speak to the butler on the balcony.'],
  tm19:[3,'Earn the Rumble Badge to use Surf, then return to the Muraille Coast on Route 8.'],
  tm27:[1,'Speak to Dexio at the Lumiose gate from Route 4 after the Bug Badge.'],
  tm29:[8,'Earn the Iceberg Badge to use Waterfall. Return to Pokémon Village and climb the waterfall.'],
  tm42:[6,'After the Fairy Badge, proceed through the Poké Ball Factory story and visit the house near Dendemille’s windmill.'],
  tm43:[4,'After the Plant Badge, defeat Team Flare at the Kalos Power Plant and speak to a worker.'],
  tm44:[1,'Reach Cyllage City through the Route 8 coast. Visit the first floor of Hotel Cyllage.'],
  tm46:[1,'Reach Camphrier Town after the Bug Badge and visit the eastern house.'],
  tm47:[3,'Earn the Rumble Badge and visit the fourth floor of the Tower of Mastery.'],
  tm54:[1,'Reach Lumiose from Route 4 after the Bug Badge and visit Sycamore’s lab.'],
  tm65:[1,'Reach Ambrette from the Route 8 cliffs and ride Rhyhorn along Route 9 to Glittering Cave.'],
  tm66:[2,'Reach Geosenge Town after the Cliff Badge and visit its Pokémon Center.'],
  tm69:[2,'Reach Route 11 from Geosenge after the Cliff Badge and use Cut.'],
  tm70:[2,'Enter Reflection Cave after the Cliff Badge and speak to Tierno.'],
  tm74:[2,'Enter Reflection Cave after the Cliff Badge and descend to B2F.'],
  tm81:[3,'Use Surf after the Rumble Badge to reach Azure Bay from Route 12.'],
  tm88:[1,'Reach Cyllage City through the Route 8 coast. Visit the first floor of Hotel Cyllage.'],
  tm96:[1,'Reach Ambrette Town from the Route 8 cliffs and visit the hotel.'],
  tm01:[1,'Reach Route 5 from Lumiose after the Bug Badge. Cross the south-leading grind rail in the northwest corner.'],
  tm02:[8,'Show all eight badges at Victory Road. Use Surf and Waterfall to reach the northeast ledge.'],
  tm03:[8,'Show all eight badges at Victory Road. Use Rock Smash to reach the isolated cave via the southeast exit.'],
  tm08:[7,'Reach Snowbelle after the Route 19 rival battles. Speak to the Battle Girl in the left house north of the Pokémon Center.'],
  tm09:[1,'After the Bug Badge, take the eastern side path off Palais Lane and search just north of its southwest corner.'],
  tm21:[1,'Reach Cyllage City through the Route 8 coast. Enter Connecting Cave’s north branch and speak to the Backpacker near the middle boulder.'],
  tm22:[7,'Reach Route 21 west of Snowbelle City. Use Cut, Strength and Surf for the path south of the Victory Road gate.'],
  tm30:[7,'Reach Terminus Cave from Route 18 after the Psychic Badge. Use Rock Smash to reach the mine cart in the middle pit.'],
  tm31:[7,'Reach Terminus Cave from Route 18 after the Psychic Badge. Check the back of the chamber.'],
  tm36:[7,'Enter Route 19 from Couriway. Use Surf through the swamp west of the gate.'],
  tm40:[2,'The Cliff Badge permits field use of Strength. Move the boulder across from Connecting Cave’s Cyllage exit.'],
  tm41:[5,'Reach Laverre after the Voltage Badge. Speak to the boy by the mushrooms north of the Route 14 entrance.'],
  tm45:[3,'Reach Route 12 after the Shalour Gym. Speak to the girl inside the Baa de Mer Ranch house.'],
  tm49:[4,'Restore Lumiose power at the Kalos Power Plant. Visit the fifth floor of Hotel Richissime on North Boulevard.'],
  tm53:[7,'Reach Winding Woods after the Route 19 rival battles. Use Cut on the path near the Pokémon Village entrance.'],
  tm55:[7,'Reach Couriway from Route 18. Answer the Schoolgirl’s quiz in the hotel lobby.'],
  tm56:[6,'Reach Lost Hotel from Route 16 after the Fairy Badge. Speak to the Roller Skater at the west end of the south hall.'],
  tm57:[4,'Reach Route 13 after the Plant Badge. Use Rock Smash and cross two grind rails to reach the west ravine.'],
  tm61:[5,'Enter Route 14 after the Voltage Badge. Use Cut to reach the end of the northeastern branch.'],
  tm71:[8,'Earn the Iceberg Badge to use Waterfall. Use Surf and descend Frost Cavern’s waterfall to the eastern clearing.'],
  tm73:[2,'Earn the Cliff Badge to use Strength. Complete both boulder puzzles north of the Cyllage entrance to Route 10.'],
  tm79:[6,'Reach Frost Cavern after the Poké Ball Factory. Use the southeast stair on 3F and slide diagonally in the ice chamber.'],
  tm80:[8,'Earn the Iceberg Badge to use Waterfall. Climb the waterfall southeast of the Couriway Hotel.'],
  tm82:[4,'Restore Lumiose power at the Kalos Power Plant. Speak to the Ace Trainer in the west wing of the North Boulevard museum.'],
  tm89:[7,'Reach Couriway from Route 18. Speak to the Madame at the train station east of the Pokémon Center.'],
  tm94:[1,'Reach Ambrette from Route 8. Speak to the girl outside the Aquarium. Rock Smash has no field-use badge.'],
  tm95:[6,'Enter Lost Hotel from Route 15. Learn the 360 and Backflip skate tricks and use Rock Smash to reach the room past the Twirling Whirlwind.'],
  tm97:[8,'Enter from Route 16 and reach the west bank of Route 15’s eastern stream using Cut, Surf and Waterfall after the Iceberg Badge.'],
 };
 const orasMachineShops=[
  [['tm01','tm73','tm76','tm100'],[2,'After delivering Steven’s Letter, sail to Slateport. Buy it at the outdoor market for ₽5,000.']],
  [['tm09','tm40','tm42','tm47','tm57','tm78','tm82','tm98'],[2,'After delivering Steven’s Letter, continue north from Slateport to Mauville. Buy it at the Poké Mart for ₽10,000.']],
  [['tm16','tm17','tm20','tm33'],[5,'Cross Route 118 with Surf and continue to Lilycove. Buy it at the department store for ₽10,000.']],
  [['tm14','tm25','tm38','tm52','tm71'],[5,'Cross Route 118 with Surf and continue to Lilycove. Buy it at the department store for ₽30,000.']],
  [['tm15','tm68'],[5,'Cross Route 118 with Surf and continue to Lilycove. Buy it at the department store for ₽50,000.']],
 ];
 const orasMachineGates={
  hm01:[0,'Receive Cut in Rustboro City. The Stone Badge permits field use.'],
  hm02:[5,'Defeat Brendan or May on Route 119. The Feather Badge permits field use.'],
  hm03:[5,'Defeat Norman and receive Surf from Wally’s father.'],
  hm04:[3,'Receive Strength from Brendan or May on Route 112. The Heat Badge permits field use.'],
  hm05:[8,'Defeat Wallace for the Rain Badge.'],
  hm06:[2,'Battle Wally in Mauville and speak to his uncle. The Dynamo Badge permits field use.'],
  hm07:[7,'Defeat Tate and Liza, then receive Dive from Steven.'],
  tm04:[7,'Defeat Tate and Liza for the Mind Badge.'],
  tm08:[2,'Defeat Brawly for the Knuckle Badge.'],
  tm19:[6,'Defeat Winona for the Feather Badge.'],
  tm24:[7,'Resolve the Cave of Origin story, then complete Wattson’s New Mauville request.'],
  tm39:[1,'Defeat Roxanne for the Stone Badge.'],
  tm50:[4,'Defeat Flannery for the Heat Badge.'],
  tm67:[5,'Defeat Norman for the Balance Badge.'],
  tm72:[3,'Defeat Wattson for the Dynamo Badge.'],
  tm02:[8,'Use Surf and Waterfall to reach the dead-end room on Meteor Falls B1F.'],
  tm03:[5,'Surf to Pacifidlog Town and speak to the man in the southeastern house.'],
  tm05:[3,'Reach Route 114 through Fallarbor and speak to the Gentleman with a Poochyena.'],
  tm07:[5,'Clear the Lilycove hideout, Surf to Shoal Cave on Route 125, then visit the Ice Room at low tide.'],
  tm10:[5,'Reach Fortree after crossing Route 118 with Surf. Win the guessing game in the treehouse northwest of the Gym.'],
  tm12:[2,'Sail to Slateport after delivering Steven’s Letter. Complete Trick House puzzle 1 on Route 110 using Cut.'],
  tm13:[7,'Surf to Sea Mauville on Route 108. Use Dive after the Mind Badge to reach the storage hold from the northern exterior.'],
  tm18:[5,'Use Surf to reach Sea Mauville. Find the TM northeast of the scientist on the deck.'],
  tm21:[5,'Surf to Pacifidlog Town. Show the man in the southwest house a lead Pokémon with friendship below 50.'],
  tm23:[3,'Rescue Professor Cozmo in Meteor Falls, then visit his house in Fallarbor Town.'],
  tm26:[7,'Use Dive after the Mind Badge to enter Seafloor Cavern from Route 128. Use Strength to reach Room 9.'],
  tm27:[5,'Surf to Pacifidlog Town. Show the man in the southwest house a lead Pokémon with friendship above 150.'],
  tm28:[3,'Reach Route 114 through Fallarbor and speak to the Fossil Maniac’s brother.'],
  tm29:[8,'Climb Ever Grande’s waterfall after the Rain Badge. Use Surf and Strength to reach the outdoor ledge from Victory Road B1F.'],
  tm32:[3,'Pass through Fiery Path after the Dynamo Badge. Find it north of Parasol Lady Madeline on Route 113.'],
  tm35:[8,'Climb Ever Grande’s waterfall after the Rain Badge. Use Strength to reach the boulders north of Expert Theodore on Victory Road B1F.'],
  tm37:[4,'Earn the Heat Badge and get the Go-Goggles. Find it at the south end of the Route 111 desert.'],
  tm41:[2,'Sail to Slateport after delivering Steven’s Letter. Speak to the Sailor in the Contest Hall.'],
  tm44:[5,'Cross Route 118 with Surf and continue to Lilycove. Speak to the man in the easternmost house.'],
  tm45:[2,'Reach Mauville after delivering Steven’s Letter, then head west. Speak to the Lass in Verdanturf’s Contest Hall.'],
  tm48:[2,'Reach Mauville after delivering Steven’s Letter. Speak to the Beauty at the counter in Crooner’s Café.'],
  tm51:[2,'Earn the Knuckle Badge, then deliver the Letter to Steven in Granite Cave.'],
  tm54:[0,'Speak to the businessman in the Rustboro City Poké Mart.'],
  tm55:[7,'Use Dive after the Mind Badge to enter Seafloor Cavern. Use Strength and reach the island among the Room 5 currents.'],
  tm56:[5,'Surf to Pacifidlog Town and speak to the man in the northwestern house.'],
  tm58:[2,'Reach Mauville after delivering Steven’s Letter. Speak to the Delinquent in the central Poké Mart.'],
  tm63:[10,'Complete the Delta Episode, receive the S.S. Ticket and speak to the Bug Maniac in Cabin 8 of the S.S. Tidal.'],
  tm65:[2,'Obtain the Mach Bike in Mauville. Return to Granite Cave and check the large lone rock on B2F.'],
  tm70:[1,'Sail to Dewford after the Stone Badge and speak to the Hiker near the entrance of Granite Cave.'],
  tm75:[3,'Reach Lavaridge after Mt. Chimney. Answer no to the Black Belt near the Poké Mart.'],
  tm79:[5,'Clear the Lilycove hideout and Surf to Shoal Cave at low tide. Take the Mach Bike up the muddy slope in the lower room.'],
  tm81:[8,'Climb Ever Grande’s waterfall after the Rain Badge. Use Surf and Waterfall at the southern waterfall on Victory Road 2F.'],
  tm86:[5,'Receive the Devon Scope from Steven on Route 120, then use it to reach behind the Fortree Gym.'],
  tm88:[5,'Visit the easternmost house in Lilycove and receive TM44 Rest first.'],
  tm89:[7,'Resolve the Cave of Origin story and agree to help Wattson. Find it on Apartment 11’s balcony in Mauville Hills.'],
  tm92:[3,'Use Rock Smash after the Dynamo Badge to clear Trick House puzzle 2. Find the TM in puzzle 3 and bring a Pokémon with Flash.'],
  tm94:[3,'Use Rock Smash after the Dynamo Badge to reach Aarune near the Secret Base tree on Route 111.'],
  tm97:[5,'After the Mt. Pyre story, enter the villain hideout from Lilycove City.'],
  tm06:[4,'Earn the Heat Badge to use Strength. Move the boulder and reach the northwest corner of Fiery Path.'],
  tm11:[5,'Use Surf from Route 120 to enter Scorched Slab. Reach the far end of 1F.'],
  tm22:[5,'Enter the Safari Zone from Route 121. Use the Mach Bike and Surf to reach the east bank of the Area 4 pond.'],
  tm30:[5,'Use Surf from Route 122 to enter Mt. Pyre. Find the TM in the center of the 4F shrine.'],
  tm31:[7,'Use Dive after the Mind Badge to enter Sootopolis, then Surf to the northwestern house and speak to the Black Belt.'],
  tm34:[5,'Clear the Lilycove hideout and Surf to Pacifidlog. Follow Route 132’s currents to the small southwest island between two long islands.'],
  tm36:[5,'Defeat Norman, then speak to the Collector in Dewford Hall.'],
  tm43:[3,'Reach Jagged Pass from Mt. Chimney after the villain battle. Take the Acro Bike southeast of the pass’s northern entrance.'],
  tm46:[2,'Sail to Slateport after delivering Steven’s Letter. Speak to the grunt on 1F of the Oceanic Museum.'],
  tm49:[0,'Cross Petalburg Woods and speak to the Youngster south of the Pretty Petal flower shop on Route 104.'],
  tm53:[10,'Unlock both bikes by speaking to the Battle Resort Triathlete and the Route 111 and 119 bike NPCs. Use both bikes and Surf on the hill south of the Safari Zone Area 1 pond.'],
  tm59:[3,'Reach Mt. Chimney by cable car after Fiery Path and the Meteor Falls story. Follow the path past the glass platform.'],
  tm60:[5,'Clear the Lilycove hideout and Surf to Mossdeep. Speak to the woman in the Poké Mart.'],
  tm61:[5,'Surf from Route 122 to Mt. Pyre. Check the rocky ledge south of the summit.'],
  tm62:[8,'Use Surf and Waterfall after the Rain Badge. Bring the Acro Bike to the bridge maze north of Route 119’s upper waterfall.'],
  tm64:[10,'During or after the Delta Episode, descend from Sky Pillar 5F via the west ladders to reach the western tip of 3F.'],
  tm66:[7,'Obtain the Eon Flute after the Cave of Origin story. When this Mirage Island appears, use Rock Smash on its right side.'],
  tm69:[3,'Reach Jagged Pass from Mt. Chimney after the villain battle. Use either bike on the slope near the Secret Spot.'],
  tm74:[7,'Obtain the Eon Flute after the Cave of Origin story. When this Mirage Forest appears, search the southwest corner.'],
  tm77:[5,'Clear the Lilycove hideout and Surf to Pacifidlog. Follow Route 133’s currents to the northwest island and speak to the Psychic.'],
  tm80:[5,'Clear the Lilycove hideout and Surf to Pacifidlog. Follow the currents to the small southern island on Route 134.'],
  tm83:[7,'Use Dive after the Mind Badge to enter Sootopolis, then Surf to the Poké Mart and answer “Lisia” to the Collector.'],
  tm84:[7,'Obtain the Eon Flute after the Cave of Origin story. When this Mirage Mountain appears, cross its bridge with the Acro Bike.'],
  tm85:[5,'Enter the Safari Zone from Route 121 and speak to the Street Thug next to the door.'],
  tm90:[7,'Obtain the Eon Flute after the Cave of Origin story. When this Mirage Island appears, use Rock Smash at the volcano rim.'],
  tm91:[7,'Obtain the Eon Flute after the Cave of Origin story. When this Mirage Island appears, climb its ladder.'],
  tm93:[10,'Unlock both bikes by speaking to the Battle Resort Triathlete and the Route 111 and 119 bike NPCs. Use both bikes and Surf on the hill east of the Safari Zone Area 4 pond.'],
  tm95:[10,'Unlock both bikes by speaking to the Battle Resort Triathlete and the Route 111 and 119 bike NPCs. When this Mirage Cave appears, take both bikes to its right side.'],
  tm96:[3,'Defeat Maxie or Archie at Mt. Chimney, then speak to Aarune near the Strength boulder in Fiery Path.'],
  tm99:[5,'Use Surf across Route 118 to reach Route 123. Speak to the Fairy Tale Girl east of the Berry Master’s house.'],
 };
 function machineGate(game,item){
  if(isKalos(game)||isOras(game)){
   const gate=(isKalos(game)?kalosMachineGates:orasMachineGates)[item];
   if(gate)return gate;
   const group=(isKalos(game)?kalosMachineAreaGates:orasMachineShops).find(([items])=>items.includes(item));
   if(group)return group[1];
   const location=machineLocation(game,item);
   if(!location)return;
   if(isKalos(game)&&location.includes('postgame'))return [10,'Enter the Hall of Fame and obtain the TMV Pass for Kiloude City.'];
   if(isOras(game)&&location.startsWith('Battle Resort'))return [10,'Complete the Delta Episode to visit the Battle Resort.'];
   return;
  }
  if(game==='Black 2'||game==='White 2')return sequelMachines[item];
  if(game==='Black'||game==='White')return originalMachines[item];
 }
 const kalosStarterHidden={
  chespin:['bulletproof','Quilladin','Grass'],fennekin:['magician','Braixen','Fire'],
  froakie:['protean','Frogadier','Water']
 };
 const kalosSafariHidden={
  "abra":["magic-guard","Psychic",1],
  "absol":["justified","Dark",3],
  "aipom":["skill-link","Normal",1],
  "ariados":["sniper","Poison",2],
  "audino":["klutz","Normal",2],
  "azumarill":["sap-sipper","Water",3],
  "barbaracle":["pickpocket","Rock",3],
  "beartic":["swift-swim","Ice",2],
  "beautifly":["rivalry","Bug",2],
  "bergmite":["sturdy","Ice",2],
  "bibarel":["moody","Water",1],
  "boldore":["sand-force","Rock",1],
  "braixen":["magician","Fire",3],
  "breloom":["technician","Fighting",3],
  "bronzong":["heavy-metal","Steel",3],
  "butterfree":["tinted-lens","Bug",1],
  "cacturne":["water-absorb","Dark",2],
  "camerupt":["anger-point","Ground",2],
  "chansey":["healer","Normal",3],
  "charmeleon":["solar-power","Fire",2],
  "clefairy":["friend-guard","Fairy",3],
  "cloyster":["overcoat","Ice",3],
  "combee":["hustle","Bug",1],
  "corsola":["regenerator","Rock",2],
  "crawdaunt":["adaptability","Dark",2],
  "dedenne":["plus","Electric",1],
  "delibird":["insomnia","Ice",1],
  "dewgong":["ice-body","Ice",3],
  "diggersby":["huge-power","Ground",3],
  "ditto":["imposter","Normal",3],
  "doduo":["tangled-feet","Flying",1],
  "dragonair":["marvel-scale","Dragon",2],
  "drapion":["keen-eye","Poison",3],
  "drifblim":["flare-boost","Ghost",3],
  "drowzee":["inner-focus","Psychic",1],
  "druddigon":["mold-breaker","Dragon",3],
  "dugtrio":["sand-force","Ground",2],
  "dunsparce":["rattled","Normal",1],
  "duosion":["regenerator","Psychic",3],
  "dusclops":["frisk","Ghost",3],
  "dwebble":["weak-armor","Rock",1],
  "eevee":["anticipation","Normal",3],
  "electabuzz":["vital-spirit","Electric",2],
  "electrode":["aftermath","Electric",1],
  "emolga":["motor-drive","Electric",1],
  "espurr":["own-tempo","Psychic",2],
  "excadrill":["mold-breaker","Steel",3],
  "farfetchd":["defiant","Flying",1],
  "fletchinder":["gale-wings","Fire",3],
  "floatzel":["water-veil","Water",2],
  "floette":["symbiosis","Fairy",3],
  "forretress":["overcoat","Steel",2],
  "fraxure":["unnerve","Dragon",1],
  "frogadier":["protean","Water",3],
  "gabite":["rough-skin","Dragon",1],
  "galvantula":["swarm","Electric",3],
  "garbodor":["aftermath","Poison",2],
  "gastrodon":["sand-force","Ground",3],
  "girafarig":["sap-sipper","Psychic",3],
  "gloom":["stench","Poison",1],
  "gogoat":["grass-pelt","Grass",3],
  "golurk":["no-guard","Ghost",3],
  "gothorita":["shadow-tag","Psychic",3],
  "growlithe":["justified","Fire",1],
  "grumpig":["gluttony","Psychic",1],
  "gyarados":["moxie","Water",2],
  "hariyama":["sheer-force","Fighting",3],
  "hawlucha":["mold-breaker","Flying",3],
  "helioptile":["solar-power","Electric",2],
  "heracross":["moxie","Bug",3],
  "hoothoot":["tinted-lens","Flying",2],
  "illumise":["prankster","Bug",2],
  "inkay":["infiltrator","Dark",3],
  "ivysaur":["chlorophyll","Grass",2],
  "jigglypuff":["friend-guard","Fairy",2],
  "kecleon":["protean","Normal",2],
  "kirlia":["telepathy","Fairy",1],
  "klang":["clear-body","Steel",2],
  "klefki":["magician","Steel",3],
  "krabby":["sheer-force","Water",1],
  "lampent":["infiltrator","Ghost",1],
  "lapras":["hydration","Ice",3],
  "larvesta":["swarm","Fire",2],
  "ledyba":["rattled","Bug",1],
  "liepard":["prankster","Dark",3],
  "lillipup":["run-away","Normal",1],
  "loudred":["scrappy","Normal",2],
  "luxio":["guts","Electric",3],
  "machoke":["steadfast","Fighting",1],
  "magcargo":["weak-armor","Rock",2],
  "magmar":["vital-spirit","Fire",1],
  "magneton":["analytic","Steel",1],
  "manectric":["minus","Electric",3],
  "mankey":["defiant","Fighting",1],
  "maractus":["storm-drain","Grass",3],
  "marowak":["battle-armor","Ground",2],
  "masquerain":["unnerve","Bug",2],
  "mawile":["sheer-force","Fairy",2],
  "meditite":["telepathy","Fighting",1],
  "metang":["light-metal","Steel",2],
  "mienfoo":["reckless","Fighting",1],
  "mightyena":["moxie","Dark",1],
  "minccino":["skill-link","Normal",2],
  "muk":["poison-touch","Poison",3],
  "munna":["telepathy","Psychic",1],
  "nincada":["run-away","Ground",2],
  "ninetales":["drought","Fire",3],
  "noibat":["telepathy","Dragon",2],
  "nosepass":["sand-force","Rock",1],
  "nuzleaf":["pickpocket","Dark",1],
  "octillery":["moody","Water",1],
  "oddish":["run-away","Grass",1],
  "onix":["weak-armor","Rock",2],
  "pachirisu":["volt-absorb","Electric",1],
  "palpitoad":["water-absorb","Ground",3],
  "pancham":["scrappy","Fighting",2],
  "panpour":["torrent","Water",1],
  "pansage":["overgrow","Grass",1],
  "pansear":["blaze","Fire",1],
  "paras":["damp","Bug",1],
  "pawniard":["pressure","Dark",1],
  "petilil":["leaf-guard","Grass",2],
  "phanpy":["sand-veil","Ground",1],
  "phantump":["harvest","Ghost",2],
  "pidgey":["big-pecks","Flying",1],
  "pikachu":["lightning-rod","Electric",2],
  "piloswine":["thick-fat","Ice",3],
  "pinsir":["moxie","Bug",3],
  "poliwhirl":["swift-swim","Water",3],
  "ponyta":["flame-body","Fire",1],
  "quagsire":["unaware","Water",2],
  "quilladin":["bulletproof","Grass",3],
  "rhydon":["reckless","Rock",3],
  "riolu":["prankster","Fighting",3],
  "rufflet":["hustle","Flying",3],
  "sableye":["prankster","Dark",3],
  "sandile":["anger-point","Dark",2],
  "sandshrew":["sand-rush","Ground",1],
  "sawk":["mold-breaker","Fighting",2],
  "sawsbuck":["serene-grace","Grass",2],
  "seviper":["infiltrator","Poison",1],
  "shelgon":["overcoat","Dragon",2],
  "shuckle":["contrary","Rock",3],
  "shuppet":["cursed-body","Ghost",1],
  "sigilyph":["tinted-lens","Psychic",2],
  "skarmory":["weak-armor","Steel",2],
  "sliggoo":["gooey","Dragon",3],
  "slugma":["weak-armor","Fire",2],
  "smeargle":["moody","Normal",3],
  "sneasel":["pickpocket","Dark",2],
  "snorunt":["moody","Ice",1],
  "snover":["soundproof","Ice",1],
  "snubbull":["rattled","Fairy",1],
  "spearow":["sniper","Flying",1],
  "spheal":["oblivious","Ice",1],
  "spiritomb":["infiltrator","Ghost",3],
  "spritzee":["aroma-veil","Fairy",2],
  "stunfisk":["sand-veil","Electric",2],
  "sunkern":["early-bird","Grass",1],
  "swadloon":["overcoat","Grass",2],
  "swalot":["gluttony","Poison",2],
  "swanna":["hydration","Flying",2],
  "swirlix":["unburden","Fairy",2],
  "tangela":["regenerator","Grass",1],
  "teddiursa":["honey-gather","Normal",1],
  "throh":["mold-breaker","Fighting",2],
  "togepi":["super-luck","Fairy",1],
  "toxicroak":["poison-touch","Poison",3],
  "tranquill":["rivalry","Flying",2],
  "trapinch":["sheer-force","Ground",1],
  "tropius":["harvest","Flying",3],
  "tyrogue":["vital-spirit","Fighting",3],
  "venomoth":["wonder-skin","Bug",3],
  "vivillon":["friend-guard","Bug",3],
  "volbeat":["prankster","Bug",2],
  "vullaby":["weak-armor","Dark",1],
  "wartortle":["rain-dish","Water",2],
  "whirlipede":["speed-boost","Poison",3],
  "wobbuffet":["telepathy","Psychic",2],
  "woobat":["simple","Flying",2],
  "wooper":["unaware","Ground",1],
  "xatu":["magic-bounce","Psychic",3],
  "zebstrika":["sap-sipper","Electric",3],
 };
 const kalosHordeHidden={
  "arbok":["unnerve","route-19","route-19"],
  "aron":["heavy-metal","terminus-cave",null],
  "axew":["unnerve","connecting-cave","connecting-cave"],
  "bellsprout":["gluttony","route-14","route-14"],
  "carbink":["sturdy","reflection-cave","reflection-cave"],
  "cubchoo":["rattled","frost-cavern","frost-cavern"],
  "durant":["truant","route-18","route-18"],
  "ekans":["unnerve","route-14","route-14"],
  "electrike":["minus",null,"route-10"],
  "exeggcute":["harvest","azure-bay","azure-bay"],
  "floatzel":["water-veil","victory-road","victory-road"],
  "foongus":["regenerator","pokemon-village","pokemon-village"],
  "geodude":["sand-veil","route-18","route-18"],
  "gligar":["immunity","route-19","route-19"],
  "graveler":["sand-veil","victory-road","victory-road"],
  "gulpin":["gluttony","route-5","route-5"],
  "heatmor":["white-smoke","route-18",null],
  "hoppip":["infiltrator","route-7","route-7"],
  "houndour":["unnerve","route-10",null],
  "klefki":["magician","route-15","route-15"],
  "larvitar":["sand-veil",null,"terminus-cave"],
  "lickitung":["cloud-nine","victory-road","victory-road"],
  "lombre":["own-tempo","pokemon-village","pokemon-village"],
  "mareep":["plus","route-12","route-12"],
  "miltank":["sap-sipper","route-12","route-12"],
  "mime-jr":["technician","reflection-cave","reflection-cave"],
  "minun":["volt-absorb","route-5","route-5"],
  "murkrow":["prankster","route-15","route-15"],
  "nidoran-f":["hustle","route-11","route-11"],
  "nidoran-m":["hustle","route-11","route-11"],
  "nosepass":["sand-force","route-10","route-10"],
  "plusle":["lightning-rod","route-5","route-5"],
  "poliwag":["swift-swim","pokemon-village","pokemon-village"],
  "psyduck":["swift-swim","route-7",null],
  "roggenrola":["sand-force","reflection-cave","reflection-cave"],
  "roselia":["leaf-guard","route-7",null],
  "scraggy":["intimidate","route-5","route-5"],
  "scyther":["steadfast","route-21","route-21"],
  "seviper":["infiltrator","route-8","route-8"],
  "skorupi":["keen-eye","route-14","route-14"],
  "slowpoke":["regenerator","azure-bay","azure-bay"],
  "smoochum":["hydration","frost-cavern","frost-cavern"],
  "spinda":["contrary","route-21","route-21"],
  "starly":["reckless","route-11","route-11"],
  "stunky":["keen-eye","route-11","route-11"],
  "sudowoodo":["rattled","route-20","route-20"],
  "swablu":["cloud-nine","route-21","route-21"],
  "taillow":["scrappy","route-8","route-8"],
  "tauros":["sheer-force","route-12","route-12"],
  "trevenant":["harvest","route-20","route-20"],
  "vanillite":["weak-armor","frost-cavern","frost-cavern"],
  "weepinbell":["gluttony","route-19","route-19"],
  "whismur":["rattled","connecting-cave","connecting-cave"],
  "wingull":["rain-dish","azure-bay","azure-bay"],
  "yanma":["frisk","route-10","route-10"],
  "zangoose":["toxic-boost","route-8","route-8"],
  "zubat":["infiltrator","connecting-cave","connecting-cave"],
 };
 const orasReviewedWildHidden={
  "abra":["magic-guard",["granite-cave · 1f","cave","walk"],["granite-cave · 1f","cave","walk"]],
  "aipom":["skill-link",["hoenn-route-118","additional"],["hoenn-route-118","additional"]],
  "alomomola":["regenerator",["hoenn-route-122","additional"],["hoenn-route-122","additional"]],
  "ariados":["sniper",["sky-pillar · interior-1f-5f","horde","horde"],["sky-pillar · interior-1f-5f","horde","horde"]],
  "aron":["heavy-metal",["granite-cave · b1f","horde","horde"],["granite-cave · b1f","horde","horde"]],
  "audino":["klutz",["mirage-spot-forest · south-of-route-109","mirage","walk"],["mirage-spot-forest · south-of-route-109","mirage","walk"]],
  "axew":["unnerve",["granite-cave · 1f","additional"],["granite-cave · 1f","additional"]],
  "azumarill":["sap-sipper",["hoenn-route-102","surf","surf"],["hoenn-route-102","surf","surf"]],
  "bagon":["sheer-force",["meteor-falls · backsmall-room","horde","horde"],["meteor-falls · backsmall-room","horde","horde"]],
  "barboach":["hydration",["hoenn-route-111 · south","rod","good-rod"],["hoenn-route-111 · south","rod","good-rod"]],
  "bouffalant":["soundproof",["hoenn-route-113","additional"],["hoenn-route-113","additional"]],
  "bronzor":["heavy-metal",["mt-pyre · outside","additional"],["mt-pyre · outside","additional"]],
  "buneary":["limber",["hoenn-safari-zone · area-1","additional"],["hoenn-safari-zone · area-1","additional"]],
  "carvanha":["speed-boost",["hoenn-route-118","rod","good-rod"],["hoenn-route-118","rod","good-rod"]],
  "chatot":["big-pecks",["hoenn-route-103","additional"],["hoenn-route-103","additional"]],
  "chinchou":["water-absorb",["hoenn-route-107 · underwater","underwater","seaweed"],["hoenn-route-107 · underwater","underwater","seaweed"]],
  "clamperl":["rattled",["hoenn-route-107 · underwater","underwater","seaweed"],["hoenn-route-107 · underwater","underwater","seaweed"]],
  "clefairy":["friend-guard",["hoenn-route-115","additional"],["hoenn-route-115","additional"]],
  "corphish":["adaptability",["hoenn-route-102","rod","good-rod"],["hoenn-route-102","rod","good-rod"]],
  "corsola":["regenerator",["ever-grande-city","rod","super-rod"],["ever-grande-city","rod","super-rod"]],
  "cottonee":["chlorophyll",["petalburg-woods","additional"],["petalburg-woods","additional"]],
  "crawdaunt":["adaptability",["hoenn-route-117","rod","super-rod"],["hoenn-route-117","rod","super-rod"]],
  "cubchoo":["rattled",["shoal-cave · high-tide","additional"],["shoal-cave · high-tide","additional"]],
  "darmanitan-standard":["zen-mode",["mirage-spot-island · north-of-route-113","mirage","walk"],["mirage-spot-island · north-of-route-113","mirage","walk"]],
  "deerling":["serene-grace",["hoenn-route-117","additional"],["hoenn-route-117","additional"]],
  "delibird":["insomnia",["shoal-cave · high-tide","additional"],["shoal-cave · high-tide","additional"]],
  "dewgong":["ice-body",["shoal-cave · high-tide","additional"],["shoal-cave · high-tide","additional"]],
  "diglett":["sand-force",["fiery-path","additional"],["fiery-path","additional"]],
  "ditto":["imposter",["mirage-spot-cave · north-of-route-132","mirage","walk"],["mirage-spot-cave · north-of-route-132","mirage","walk"]],
  "doduo":["tangled-feet",["hoenn-safari-zone · area-1","horde","horde"],["hoenn-safari-zone · area-1","horde","horde"]],
  "donphan":["sand-veil",["hoenn-safari-zone · area-4","grass","walk"],["hoenn-safari-zone · area-4","grass","walk"]],
  "druddigon":["mold-breaker",["meteor-falls","additional"],["meteor-falls","additional"]],
  "dwebble":["weak-armor",["hoenn-route-111 · desert","additional"],["hoenn-route-111 · desert","additional"]],
  "eevee":["anticipation",["hoenn-route-116","additional"],["hoenn-route-116","additional"]],
  "electrike":["minus",["hoenn-route-110","land"],["hoenn-route-110","land"]],
  "elekid":["vital-spirit",["mirage-spot-mountain · south-of-route-129","mirage","walk"],["mirage-spot-mountain · south-of-route-129","mirage","walk"]],
  "elgyem":["analytic",["hoenn-route-121","additional"],["hoenn-route-121","additional"]],
  "excadrill":["mold-breaker",["mirage-spot-cave · north-of-fortree-city","mirage","walk"],["mirage-spot-cave · north-of-fortree-city","mirage","walk"]],
  "feebas":["adaptability",["hoenn-route-119","rod","good-rod"],["hoenn-route-119","rod","good-rod"]],
  "finneon":["water-veil",["hoenn-route-122","additional"],["hoenn-route-122","additional"]],
  "forretress":["overcoat",["mirage-spot-forest · west-of-route-105","mirage","walk"],["mirage-spot-forest · west-of-route-105","mirage","walk"]],
  "frillish-male":["damp",["hoenn-route-105","additional"],["hoenn-route-105","additional"]],
  "geodude":["sand-veil",["granite-cave · 1f","horde","horde"],["granite-cave · 1f","horde","horde"]],
  "gible":["rough-skin",["hoenn-route-111 · desert","additional"],["hoenn-route-111 · desert","additional"]],
  "girafarig":["sap-sipper",["hoenn-safari-zone · area-1","grass","long-grass"],["hoenn-safari-zone · area-1","grass","long-grass"]],
  "glameow":["keen-eye",["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"],["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"]],
  "gloom":["stench",["hoenn-route-119","land"],["hoenn-route-119","land"]],
  "golbat":["infiltrator",["sky-pillar · interior-1f-5f","horde","horde"],["sky-pillar · interior-1f-5f","horde","horde"]],
  "goldeen":["lightning-rod",["hoenn-route-102","rod","good-rod"],["hoenn-route-102","rod","good-rod"]],
  "gothita":["shadow-tag",["hoenn-route-102","additional"],["hoenn-route-102","additional"]],
  "grimer":["poison-touch",["fiery-path","cave","walk"],["fiery-path","cave","walk"]],
  "growlithe":["justified",["mt-pyre · outside","additional"],["mt-pyre · outside","additional"]],
  "gulpin":["gluttony",["hoenn-route-110","land"],["hoenn-route-110","land"]],
  "gyarados":["moxie",["sootopolis-city","rod","super-rod"],["sootopolis-city","rod","super-rod"]],
  "happiny":["friend-guard",["mirage-spot-forest · west-of-route-105","mirage","walk"],["mirage-spot-forest · west-of-route-105","mirage","walk"]],
  "hariyama":["sheer-force",["hoenn-victory-road · entrance-1f-and-b1f","cave","walk"],["hoenn-victory-road · entrance-1f-and-b1f","cave","walk"]],
  "heracross":["moxie",["hoenn-safari-zone · area-3","grass","long-grass"],["hoenn-safari-zone · area-3","grass","long-grass"]],
  "horsea":["damp",["hoenn-route-130","rod","super-rod"],["hoenn-route-130","rod","super-rod"]],
  "hypno":["inner-focus",["hoenn-route-121","additional"],["hoenn-route-121","additional"]],
  "illumise":["prankster",["hoenn-route-117","land"],["hoenn-route-117","land"]],
  "jigglypuff":["friend-guard",["hoenn-route-115","land"],["hoenn-route-115","land"]],
  "joltik":["swarm",["hoenn-route-116","additional"],["hoenn-route-116","additional"]],
  "kecleon":["protean",["hoenn-route-118","land"],["hoenn-route-118","land"]],
  "klefki":["magician",["hoenn-route-113","additional"],["hoenn-route-113","additional"]],
  "klink":["clear-body",["mirage-spot-cave · north-of-fortree-city","mirage","walk"],["mirage-spot-cave · north-of-fortree-city","mirage","walk"]],
  "krabby":["sheer-force",["hoenn-route-105","additional"],["hoenn-route-105","additional"]],
  "kricketune":["technician",["mirage-spot-forest · north-of-route-111","mirage","walk"],["mirage-spot-forest · north-of-route-111","mirage","walk"]],
  "lairon":["heavy-metal",["hoenn-victory-road · entrance-1f-and-b1f","cave","walk"],["hoenn-victory-road · entrance-1f-and-b1f","cave","walk"]],
  "lanturn":["water-absorb",["hoenn-route-107 · underwater","underwater","seaweed"],["hoenn-route-107 · underwater","underwater","seaweed"]],
  "larvesta":["swarm",["mirage-spot-forest · north-of-route-111","mirage","walk"],["mirage-spot-forest · north-of-route-111","mirage","walk"]],
  "lillipup":["run-away",["hoenn-route-101","additional"],["hoenn-route-101","additional"]],
  "linoone":["quick-feet",["hoenn-route-118","land"],["hoenn-route-118","land"]],
  "lombre":["own-tempo",null,["hoenn-route-114","land"]],
  "lotad":["own-tempo",null,["hoenn-route-102","land"]],
  "loudred":["scrappy",["hoenn-victory-road · entrance-1f-and-b1f","horde","horde"],["hoenn-victory-road · entrance-1f-and-b1f","horde","horde"]],
  "luvdisc":["hydration",["ever-grande-city","rod","good-rod"],["ever-grande-city","rod","good-rod"]],
  "luxio":["guts",["hoenn-route-118","additional"],["hoenn-route-118","additional"]],
  "machop":["steadfast",["hoenn-route-112 · north","horde","horde"],["hoenn-route-112 · north","horde","horde"]],
  "magby":["vital-spirit",["mirage-spot-mountain · east-of-route-125","mirage","walk"],["mirage-spot-mountain · east-of-route-125","mirage","walk"]],
  "magikarp":["rattled",["sootopolis-city","surf","surf"],["sootopolis-city","surf","surf"]],
  "magnemite":["analytic",["new-mauville","cave","walk"],["new-mauville","cave","walk"]],
  "makuhita":["sheer-force",["granite-cave · 1f","horde","horde"],["granite-cave · 1f","horde","horde"]],
  "mankey":["defiant",["jagged-pass","additional"],["jagged-pass","additional"]],
  "mantine":["water-veil",["battle-resort","surf","surf"],["battle-resort","surf","surf"]],
  "mantyke":["water-veil",["battle-resort","surf","surf"],["battle-resort","surf","surf"]],
  "maractus":["storm-drain",["mirage-spot-island · south-of-route-134","mirage","walk"],["mirage-spot-island · south-of-route-134","mirage","walk"]],
  "marill":["sap-sipper",["hoenn-route-117","land"],["hoenn-route-117","land"]],
  "masquerain":["unnerve",["hoenn-route-102","surf","surf"],["hoenn-route-102","surf","surf"]],
  "mawile":["sheer-force",["granite-cave · b2f","horde","horde"],null],
  "medicham":["telepathy",["hoenn-victory-road · entrance-1f-and-b1f","cave","walk"],["hoenn-victory-road · entrance-1f-and-b1f","cave","walk"]],
  "meditite":["telepathy",["mt-pyre · outside","horde","horde"],["mt-pyre · outside","horde","horde"]],
  "minccino":["skill-link",["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"],["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"]],
  "minun":["volt-absorb",["hoenn-route-110","land"],["hoenn-route-110","horde","horde"]],
  "munna":["telepathy",["mirage-spot-island · south-of-route-132","mirage","walk"],["mirage-spot-island · south-of-route-132","mirage","walk"]],
  "nincada":["run-away",["hoenn-route-116","land"],["hoenn-route-116","land"]],
  "numel":["own-tempo",["hoenn-route-112 · north","horde","horde"],["hoenn-route-112 · north","horde","horde"]],
  "nuzleaf":["pickpocket",["hoenn-route-114","land"],null],
  "octillery":["moody",["battle-resort","rod","super-rod"],["battle-resort","rod","super-rod"]],
  "oddish":["run-away",["hoenn-route-110","land"],["hoenn-route-110","land"]],
  "onix":["weak-armor",["granite-cave · 1f","additional"],["granite-cave · 1f","additional"]],
  "paras":["damp",["petalburg-woods","additional"],["petalburg-woods","additional"]],
  "pelipper":["rain-dish",["hoenn-route-118","land"],["hoenn-route-118","land"]],
  "persian":["unnerve",["mirage-spot-island · north-of-route-124","mirage","walk"],["mirage-spot-island · north-of-route-124","mirage","walk"]],
  "petilil":["leaf-guard",["mirage-spot-forest · south-of-route-132","mirage","walk"],["mirage-spot-forest · south-of-route-132","mirage","walk"]],
  "phantump":["harvest",["petalburg-woods","additional"],["petalburg-woods","additional"]],
  "pidgeotto":["big-pecks",["hoenn-safari-zone · area-1","additional"],["hoenn-safari-zone · area-1","additional"]],
  "pidove":["rivalry",["hoenn-route-104 · north-oras","additional"],["hoenn-route-104 · north-oras","additional"]],
  "pikachu":["lightning-rod",["hoenn-safari-zone · area-1","grass","walk"],["hoenn-safari-zone · area-1","grass","walk"]],
  "pinsir":["moxie",["hoenn-safari-zone · area-4","grass","long-grass"],["hoenn-safari-zone · area-4","grass","long-grass"]],
  "plusle":["lightning-rod",["hoenn-route-110","horde","horde"],["hoenn-route-110","horde","horde"]],
  "ponyta":["flame-body",["hoenn-route-112 · north","additional"],["hoenn-route-112 · north","additional"]],
  "poochyena":["rattled",["hoenn-route-101","land"],["hoenn-route-101","land"]],
  "porygon":["analytic",["mirage-spot-island · north-of-route-125","mirage","walk"],["mirage-spot-island · north-of-route-125","mirage","walk"]],
  "psyduck":["swift-swim",["hoenn-safari-zone · area-1","horde","horde"],["hoenn-safari-zone · area-1","horde","horde"]],
  "purugly":["defiant",["mirage-spot-forest · north-of-lilycove-city","mirage","walk"],["mirage-spot-forest · north-of-lilycove-city","mirage","walk"]],
  "ralts":["telepathy",["hoenn-route-102","land"],["hoenn-route-102","land"]],
  "raticate":["hustle",["hoenn-route-118","additional"],["hoenn-route-118","additional"]],
  "rattata":["hustle",["hoenn-route-117","additional"],["hoenn-route-117","additional"]],
  "relicanth":["sturdy",["hoenn-route-107 · underwater","underwater","seaweed"],["hoenn-route-107 · underwater","underwater","seaweed"]],
  "remoraid":["moody",["battle-resort","rod","good-rod"],["battle-resort","rod","good-rod"]],
  "rhyhorn":["reckless",["hoenn-safari-zone · area-3","grass","walk"],["hoenn-safari-zone · area-3","grass","walk"]],
  "roggenrola":["sand-force",["fiery-path","additional"],["fiery-path","additional"]],
  "roselia":["leaf-guard",["hoenn-route-117","land"],["hoenn-route-117","land"]],
  "rufflet":["hustle",["mirage-spot-mountain · north-of-lilycove-city","mirage","walk"],["mirage-spot-mountain · north-of-lilycove-city","mirage","walk"]],
  "sableye":["prankster",null,["granite-cave · b2f","horde","horde"]],
  "sandile":["anger-point",["hoenn-route-111 · desert","additional"],["hoenn-route-111 · desert","additional"]],
  "sandshrew":["sand-rush",["hoenn-route-113","land"],["hoenn-route-113","land"]],
  "sawk":["mold-breaker",null,["hoenn-route-112 · north","additional"]],
  "scraggy":["intimidate",["hoenn-route-113","additional"],["hoenn-route-113","additional"]],
  "seadra":["damp",["hoenn-route-130","rod","super-rod"],["hoenn-route-130","rod","super-rod"]],
  "seaking":["lightning-rod",["hoenn-safari-zone · area-1","rod","super-rod"],["hoenn-safari-zone · area-1","rod","super-rod"]],
  "sealeo":["oblivious",["shoal-cave · high-tide","cave","walk"],["shoal-cave · high-tide","cave","walk"]],
  "seedot":["pickpocket",["hoenn-route-102","land"],null],
  "seel":["ice-body",["hoenn-route-125","additional"],["hoenn-route-125","additional"]],
  "seviper":["infiltrator",null,["hoenn-route-114","land"]],
  "sewaddle":["overcoat",["hoenn-route-101","additional"],["hoenn-route-101","additional"]],
  "sharpedo":["speed-boost",["hoenn-route-118","rod","super-rod"],["hoenn-route-118","rod","super-rod"]],
  "shellos":["sand-force",["hoenn-route-103","additional"],["hoenn-route-103","additional"]],
  "shroomish":["quick-feet",["petalburg-woods","land"],["petalburg-woods","land"]],
  "shuppet":["cursed-body",["hoenn-route-121","land"],["hoenn-route-121","land"]],
  "skarmory":["weak-armor",["hoenn-route-113","land"],["hoenn-route-113","land"]],
  "skitty":["wonder-skin",["hoenn-route-116","land"],["hoenn-route-116","land"]],
  "skorupi":["keen-eye",["hoenn-route-114","additional"],["hoenn-route-114","additional"]],
  "skrelp":["adaptability",["hoenn-route-105","additional"],null],
  "slowpoke":["regenerator",["mirage-spot-cave · north-of-fallarbor-town","mirage","walk"],["mirage-spot-cave · north-of-fallarbor-town","mirage","walk"]],
  "slugma":["weak-armor",["fiery-path","cave","walk"],["fiery-path","cave","walk"]],
  "snorunt":["moody",["shoal-cave · ice-room","horde","horde"],["shoal-cave · ice-room","horde","horde"]],
  "spheal":["oblivious",["shoal-cave · high-tide","horde","horde"],["shoal-cave · high-tide","horde","horde"]],
  "spinda":["contrary",["hoenn-route-113","land"],["hoenn-route-113","land"]],
  "spoink":["gluttony",["jagged-pass","horde","horde"],["jagged-pass","horde","horde"]],
  "stantler":["sap-sipper",["mirage-spot-mountain · west-of-route-104","mirage","walk"],["mirage-spot-mountain · west-of-route-104","mirage","walk"]],
  "staryu":["analytic",["lilycove-city","rod","super-rod"],["lilycove-city","rod","super-rod"]],
  "sunkern":["early-bird",["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"],["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"]],
  "surskit":["rain-dish",["hoenn-route-102","land"],["hoenn-route-102","land"]],
  "swablu":["cloud-nine",["hoenn-route-114","land"],["hoenn-route-114","land"]],
  "taillow":["scrappy",["hoenn-route-104 · north-oras","land"],["hoenn-route-104 · north-oras","land"]],
  "tangela":["regenerator",["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"],["mirage-spot-forest · east-of-mossdeep-city","mirage","walk"]],
  "tentacool":["rain-dish",["dewford-town","surf","surf"],["dewford-town","surf","surf"]],
  "tentacruel":["rain-dish",["battle-resort","surf","surf"],["battle-resort","surf","surf"]],
  "throh":["mold-breaker",["hoenn-route-112 · north","additional"],null],
  "timburr":["iron-fist",["granite-cave · 1f","additional"],["granite-cave · 1f","additional"]],
  "torkoal":["shell-armor",["fiery-path","cave","walk"],["fiery-path","cave","walk"]],
  "tropius":["harvest",["hoenn-route-119","land"],["hoenn-route-119","land"]],
  "trubbish":["aftermath",["hoenn-route-110","additional"],["hoenn-route-110","additional"]],
  "tympole":["water-absorb",["hoenn-route-102","additional"],["hoenn-route-102","additional"]],
  "tyrogue":["vital-spirit",["fiery-path","additional"],["fiery-path","additional"]],
  "venomoth":["wonder-skin",["mirage-spot-island · north-of-route-124","mirage","walk"],["mirage-spot-island · north-of-route-124","mirage","walk"]],
  "volbeat":["prankster",["hoenn-route-117","land"],["hoenn-route-117","land"]],
  "voltorb":["aftermath",["hoenn-route-110","land"],["hoenn-route-110","land"]],
  "vullaby":["weak-armor",["mirage-spot-mountain · northeast-of-route-125","mirage","walk"],["mirage-spot-mountain · northeast-of-route-125","mirage","walk"]],
  "vulpix":["drought",["mt-pyre · outside","horde","horde"],["mt-pyre · outside","horde","horde"]],
  "wailmer":["pressure",["dewford-town","rod","good-rod"],["dewford-town","rod","good-rod"]],
  "whiscash":["hydration",["meteor-falls · backsmall-room","rod","super-rod"],["meteor-falls · backsmall-room","rod","super-rod"]],
  "whismur":["rattled",["hoenn-route-116","land"],["hoenn-route-116","land"]],
  "wingull":["rain-dish",["hoenn-route-103","land"],["hoenn-route-103","land"]],
  "wobbuffet":["telepathy",["hoenn-safari-zone · area-2","grass","long-grass"],["hoenn-safari-zone · area-2","grass","long-grass"]],
  "wurmple":["run-away",["hoenn-route-101","land"],["hoenn-route-101","land"]],
  "xatu":["magic-bounce",["hoenn-safari-zone · area-2","grass","walk"],["hoenn-safari-zone · area-2","grass","walk"]],
  "zangoose":["toxic-boost",["hoenn-route-114","land"],null],
  "zebstrika":["sap-sipper",["mirage-spot-island · north-of-route-124","mirage","walk"],["mirage-spot-island · north-of-route-124","mirage","walk"]],
  "zigzagoon":["quick-feet",["hoenn-route-101","land"],["hoenn-route-101","land"]],
  "zubat":["infiltrator",["cave-of-origin","horde","horde"],["cave-of-origin","horde","horde"]],
 };
 const gen6HiddenEvolutionParents={
  "abomasnow":["soundproof","snover","soundproof",40],
  "accelgor":["unburden","shelmet","overcoat",["Trade Karrablast and Shelmet for each other."]],
  "aggron":["heavy-metal","lairon","heavy-metal",42],
  "alakazam":["magic-guard","kadabra","magic-guard",["Trade."]],
  "altaria":["cloud-nine","swablu","cloud-nine",35],
  "ambipom":["skill-link","aipom","skill-link",["Level up while knowing Double Hit."]],
  "amoonguss":["regenerator","foongus","regenerator",39],
  "ampharos":["plus","flaaffy","plus",30],
  "arbok":["unnerve","ekans","unnerve",22],
  "arcanine":["justified","growlithe","justified",["Use a Fire Stone."]],
  "ariados":["sniper","spinarak","sniper",22],
  "armaldo":["swift-swim","anorith","swift-swim",40],
  "aromatisse":["aroma-veil","spritzee","aroma-veil",["Trade while holding a Sachet."]],
  "aurorus":["snow-warning","amaura","snow-warning",["Level 39 or higher at night."]],
  "avalugg":["sturdy","bergmite","sturdy",37],
  "azumarill":["sap-sipper","marill","sap-sipper",18],
  "banette":["cursed-body","shuppet","cursed-body",37],
  "barbaracle":["pickpocket","binacle","pickpocket",39],
  "bastiodon":["soundproof","shieldon","soundproof",30],
  "bayleef":["leaf-guard","chikorita","leaf-guard",16],
  "beartic":["swift-swim","cubchoo","rattled",37],
  "beheeyem":["analytic","elgyem","analytic",42],
  "bellossom":["healer","gloom","stench",["Use a Sun Stone."]],
  "bibarel":["moody","bidoof","moody",15],
  "bisharp":["pressure","pawniard","pressure",52],
  "blastoise":["rain-dish","wartortle","rain-dish",36],
  "blaziken":["speed-boost","combusken","speed-boost",36],
  "blissey":["healer","chansey","healer",["Level up with high friendship."]],
  "boldore":["sand-force","roggenrola","sand-force",25],
  "braixen":["magician","fennekin","magician",16],
  "braviary":["defiant","rufflet","hustle",54],
  "breloom":["technician","shroomish","quick-feet",23],
  "bronzong":["heavy-metal","bronzor","heavy-metal",33],
  "cacturne":["water-absorb","cacnea","water-absorb",32],
  "camerupt":["anger-point","numel","own-tempo",33],
  "carracosta":["swift-swim","tirtouga","swift-swim",37],
  "chandelure":["infiltrator","lampent","infiltrator",["Use a Dusk Stone."]],
  "chansey":["healer","happiny","friend-guard",["Level up during the day while holding a Oval Stone."]],
  "charizard":["solar-power","charmeleon","solar-power",36],
  "charmeleon":["solar-power","charmander","solar-power",16],
  "chesnaught":["bulletproof","quilladin","bulletproof",36],
  "cinccino":["skill-link","minccino","skill-link",["Use a Shiny Stone."]],
  "clefable":["unaware","clefairy","friend-guard",["Use a Moon Stone."]],
  "clefairy":["friend-guard","cleffa","friend-guard",["Level up with high friendship."]],
  "cloyster":["overcoat","shellder","overcoat",["Use a Water Stone."]],
  "combusken":["speed-boost","torchic","speed-boost",16],
  "conkeldurr":["iron-fist","gurdurr","iron-fist",["Trade."]],
  "cradily":["storm-drain","lileep","storm-drain",40],
  "crawdaunt":["adaptability","corphish","adaptability",30],
  "crobat":["infiltrator","golbat","infiltrator",["Level up with high friendship."]],
  "croconaw":["sheer-force","totodile","sheer-force",18],
  "crustle":["weak-armor","dwebble","weak-armor",34],
  "darmanitan-standard":["zen-mode","darumaka","inner-focus",35],
  "delcatty":["wonder-skin","skitty","wonder-skin",["Use a Moon Stone."]],
  "delphox":["magician","braixen","magician",36],
  "dewgong":["ice-body","seel","ice-body",34],
  "dewott":["shell-armor","oshawott","shell-armor",17],
  "diggersby":["huge-power","bunnelby","huge-power",20],
  "dodrio":["tangled-feet","doduo","tangled-feet",31],
  "donphan":["sand-veil","phanpy","sand-veil",25],
  "dragalge":["adaptability","skrelp","adaptability",48],
  "dragonair":["marvel-scale","dratini","marvel-scale",30],
  "dragonite":["multiscale","dragonair","marvel-scale",55],
  "drapion":["keen-eye","skorupi","keen-eye",40],
  "drifblim":["flare-boost","drifloon","flare-boost",28],
  "dugtrio":["sand-force","diglett","sand-force",26],
  "duosion":["regenerator","solosis","regenerator",32],
  "dusclops":["frisk","duskull","frisk",37],
  "dusknoir":["frisk","dusclops","frisk",["Trade while holding a Reaper Cloth."]],
  "electabuzz":["vital-spirit","elekid","vital-spirit",30],
  "electivire":["vital-spirit","electabuzz","vital-spirit",["Trade while holding a Electirizer."]],
  "electrode":["aftermath","voltorb","aftermath",30],
  "emboar":["reckless","pignite","thick-fat",36],
  "empoleon":["defiant","prinplup","defiant",36],
  "escavalier":["overcoat","karrablast","no-guard",["Trade Karrablast and Shelmet for each other."]],
  "espeon":["magic-bounce","eevee","anticipation",["Level up with high friendship during the day."]],
  "excadrill":["mold-breaker","drilbur","mold-breaker",31],
  "exeggutor":["harvest","exeggcute","harvest",["Use a Leaf Stone."]],
  "exploud":["scrappy","loudred","scrappy",40],
  "fearow":["sniper","spearow","sniper",20],
  "feraligatr":["sheer-force","croconaw","sheer-force",30],
  "flaaffy":["plus","mareep","plus",15],
  "flareon":["guts","eevee","anticipation",["Use a Fire Stone."]],
  "fletchinder":["gale-wings","fletchling","gale-wings",17],
  "floatzel":["water-veil","buizel","water-veil",26],
  "floette":["symbiosis","flabebe","symbiosis",19],
  "florges":["symbiosis","floette","symbiosis",["Use a Shiny Stone."]],
  "forretress":["overcoat","pineco","overcoat",31],
  "fraxure":["unnerve","axew","unnerve",38],
  "frogadier":["protean","froakie","protean",16],
  "froslass":["cursed-body","snorunt","moody",["Use a Dawn Stone on a female."]],
  "furret":["frisk","sentret","frisk",15],
  "gabite":["rough-skin","gible","rough-skin",24],
  "gallade":["justified","kirlia","telepathy",["Use a Dawn Stone on a male."]],
  "galvantula":["swarm","joltik","swarm",36],
  "garbodor":["aftermath","trubbish","aftermath",36],
  "garchomp":["rough-skin","gabite","rough-skin",48],
  "gardevoir":["telepathy","kirlia","telepathy",30],
  "gastrodon":["sand-force","shellos","sand-force",30],
  "gigalith":["sand-force","boldore","sand-force",["Trade."]],
  "glaceon":["ice-body","eevee","anticipation",["ice-rock"]],
  "glalie":["moody","snorunt","moody",42],
  "gliscor":["poison-heal","gligar","immunity",["Level up at night while holding a Razor Fang."]],
  "gloom":["stench","oddish","run-away",21],
  "gogoat":["grass-pelt","skiddo","grass-pelt",32],
  "golbat":["infiltrator","zubat","infiltrator",22],
  "golduck":["swift-swim","psyduck","swift-swim",33],
  "golem":["sand-veil","graveler","sand-veil",["Trade."]],
  "golurk":["no-guard","golett","no-guard",43],
  "goodra":["gooey","sliggoo","gooey",["Level 50 or higher during rain in the overworld."]],
  "gorebyss":["hydration","clamperl","rattled",["Trade while holding a Deep Sea Scale."]],
  "gothitelle":["shadow-tag","gothorita","shadow-tag",41],
  "gothorita":["shadow-tag","gothita","shadow-tag",32],
  "gourgeist-average":["insomnia","pumpkaboo-average","insomnia",["Trade."]],
  "granbull":["rattled","snubbull","rattled",23],
  "graveler":["sand-veil","geodude","sand-veil",25],
  "greninja":["protean","frogadier","protean",36],
  "grotle":["shell-armor","turtwig","shell-armor",18],
  "grovyle":["unburden","treecko","unburden",16],
  "grumpig":["gluttony","spoink","gluttony",32],
  "gurdurr":["iron-fist","timburr","iron-fist",25],
  "gyarados":["moxie","magikarp","rattled",20],
  "hariyama":["sheer-force","makuhita","sheer-force",24],
  "haxorus":["unnerve","fraxure","unnerve",48],
  "heliolisk":["solar-power","helioptile","solar-power",["Use a Sun Stone."]],
  "herdier":["scrappy","lillipup","run-away",16],
  "hippowdon":["sand-force","hippopotas","sand-force",34],
  "hitmonchan":["inner-focus","tyrogue","vital-spirit",["Level 20 with Attack lower than Defense."]],
  "hitmonlee":["unburden","tyrogue","vital-spirit",["Level 20 with Attack higher than Defense."]],
  "hitmontop":["steadfast","tyrogue","vital-spirit",["Level 20 with Attack equal to Defense."]],
  "honchkrow":["moxie","murkrow","prankster",["Use a Dusk Stone."]],
  "houndoom":["unnerve","houndour","unnerve",24],
  "huntail":["water-veil","clamperl","rattled",["Trade while holding a Deep Sea Tooth."]],
  "hypno":["inner-focus","drowzee","inner-focus",26],
  "infernape":["iron-fist","monferno","iron-fist",36],
  "ivysaur":["chlorophyll","bulbasaur","chlorophyll",16],
  "jellicent-male":["damp","frillish-male","damp",40],
  "jigglypuff":["friend-guard","igglybuff","friend-guard",["Level up with high friendship."]],
  "jolteon":["quick-feet","eevee","anticipation",["Use a Thunder Stone."]],
  "jumpluff":["infiltrator","skiploom","infiltrator",27],
  "jynx":["dry-skin","smoochum","hydration",30],
  "kabutops":["weak-armor","kabuto","weak-armor",40],
  "kadabra":["magic-guard","abra","magic-guard",16],
  "kingdra":["damp","seadra","damp",["Trade while holding a Dragon Scale."]],
  "kingler":["sheer-force","krabby","sheer-force",28],
  "kirlia":["telepathy","ralts","telepathy",20],
  "klang":["clear-body","klink","clear-body",38],
  "klinklang":["clear-body","klang","clear-body",49],
  "kricketune":["technician","kricketot","run-away",10],
  "krokorok":["anger-point","sandile","anger-point",29],
  "krookodile":["anger-point","krokorok","anger-point",40],
  "lairon":["heavy-metal","aron","heavy-metal",32],
  "lampent":["infiltrator","litwick","infiltrator",41],
  "lanturn":["water-absorb","chinchou","water-absorb",27],
  "leafeon":["chlorophyll","eevee","anticipation",["moss-rock"]],
  "leavanny":["overcoat","swadloon","overcoat",["Level up with high friendship."]],
  "ledian":["iron-fist","ledyba","rattled",18],
  "lickilicky":["cloud-nine","lickitung","cloud-nine",["Level up while knowing Rollout."]],
  "liepard":["prankster","purrloin","prankster",20],
  "lilligant":["leaf-guard","petilil","leaf-guard",["Use a Sun Stone."]],
  "linoone":["quick-feet","zigzagoon","quick-feet",20],
  "lombre":["own-tempo","lotad","own-tempo",14],
  "lopunny":["limber","buneary","limber",["Level up with high friendship."]],
  "loudred":["scrappy","whismur","rattled",20],
  "lucario":["justified","riolu","prankster",["Level up with high friendship during the day."]],
  "ludicolo":["own-tempo","lombre","own-tempo",["Use a Water Stone."]],
  "lumineon":["water-veil","finneon","water-veil",31],
  "luxio":["guts","shinx","guts",15],
  "luxray":["guts","luxio","guts",30],
  "machamp":["steadfast","machoke","steadfast",["Trade."]],
  "machoke":["steadfast","machop","steadfast",28],
  "magcargo":["weak-armor","slugma","weak-armor",38],
  "magmar":["vital-spirit","magby","vital-spirit",30],
  "magmortar":["vital-spirit","magmar","vital-spirit",["Trade while holding a Magmarizer."]],
  "magneton":["analytic","magnemite","analytic",30],
  "magnezone":["analytic","magneton","analytic",["magnetic-field"]],
  "malamar":["infiltrator","inkay","infiltrator",["Level 30 or higher while holding the Nintendo 3DS upside down."]],
  "mamoswine":["thick-fat","piloswine","thick-fat",["Level up while knowing Ancient Power."]],
  "mandibuzz":["weak-armor","vullaby","weak-armor",54],
  "manectric":["minus","electrike","minus",26],
  "mantine":["water-veil","mantyke","water-veil",["Level up with Remoraid in the party."]],
  "marill":["sap-sipper","azurill","sap-sipper",["Level up with high friendship."]],
  "marowak":["battle-armor","cubone","battle-armor",28],
  "marshtomp":["damp","mudkip","damp",16],
  "masquerain":["unnerve","surskit","rain-dish",22],
  "medicham":["telepathy","meditite","telepathy",37],
  "meganium":["leaf-guard","bayleef","leaf-guard",32],
  "meowstic-male":["prankster","espurr","own-tempo",["Level 25. The form follows Espurr\u2019s sex."]],
  "metagross":["light-metal","metang","light-metal",45],
  "metang":["light-metal","beldum","light-metal",20],
  "mienshao":["reckless","mienfoo","reckless",50],
  "mightyena":["moxie","poochyena","rattled",18],
  "milotic":["cute-charm","feebas","adaptability",["Trade while holding a Prism Scale.","Level up with Beauty at least 170."]],
  "monferno":["iron-fist","chimchar","iron-fist",14],
  "mothim":["tinted-lens","burmy","overcoat",["Male Pok\u00e9mon at Level 20."]],
  "mr-mime":["technician","mime-jr","technician",["Level up while knowing Mimic."]],
  "muk":["poison-touch","grimer","poison-touch",38],
  "musharna":["telepathy","munna","telepathy",["Use a Moon Stone."]],
  "nidoking":["sheer-force","nidorino","hustle",["Use a Moon Stone."]],
  "nidoqueen":["sheer-force","nidorina","hustle",["Use a Moon Stone."]],
  "nidorina":["hustle","nidoran-f","hustle",16],
  "nidorino":["hustle","nidoran-m","hustle",16],
  "ninetales":["drought","vulpix","drought",["Use a Fire Stone."]],
  "ninjask":["infiltrator","nincada","run-away",20],
  "noctowl":["tinted-lens","hoothoot","tinted-lens",20],
  "noivern":["telepathy","noibat","telepathy",48],
  "nuzleaf":["pickpocket","seedot","pickpocket",14],
  "octillery":["moody","remoraid","moody",25],
  "omastar":["weak-armor","omanyte","weak-armor",40],
  "palpitoad":["water-absorb","tympole","water-absorb",25],
  "pangoro":["scrappy","pancham","scrappy",["Level 32 or higher with another Dark-type Pok\u00e9mon in the party."]],
  "parasect":["damp","paras","damp",24],
  "pelipper":["rain-dish","wingull","rain-dish",25],
  "persian":["unnerve","meowth","unnerve",28],
  "pidgeot":["big-pecks","pidgeotto","big-pecks",36],
  "pidgeotto":["big-pecks","pidgey","big-pecks",18],
  "pignite":["thick-fat","tepig","thick-fat",17],
  "pikachu":["lightning-rod","pichu","lightning-rod",["Level up with high friendship."]],
  "piloswine":["thick-fat","swinub","thick-fat",33],
  "politoed":["drizzle","poliwhirl","swift-swim",["Trade while holding a King\u2019s Rock."]],
  "poliwhirl":["swift-swim","poliwag","swift-swim",25],
  "poliwrath":["swift-swim","poliwhirl","swift-swim",["Use a Water Stone."]],
  "porygon-z":["analytic","porygon2","analytic",["Trade while holding a Dubious Disc."]],
  "porygon2":["analytic","porygon","analytic",["Trade while holding a Upgrade."]],
  "primeape":["defiant","mankey","defiant",28],
  "prinplup":["defiant","piplup","defiant",16],
  "probopass":["sand-force","nosepass","sand-force",["magnetic-field"]],
  "purugly":["defiant","glameow","keen-eye",38],
  "pyroar-male":["moxie","litleo","moxie",35],
  "quagsire":["unaware","wooper","unaware",20],
  "quilava":["flash-fire","cyndaquil","flash-fire",14],
  "quilladin":["bulletproof","chespin","bulletproof",16],
  "raichu":["lightning-rod","pikachu","lightning-rod",["Use a Thunder Stone."]],
  "rampardos":["sheer-force","cranidos","sheer-force",30],
  "rapidash":["flame-body","ponyta","flame-body",40],
  "raticate":["hustle","rattata","hustle",20],
  "reuniclus":["regenerator","duosion","regenerator",41],
  "rhydon":["reckless","rhyhorn","reckless",42],
  "rhyperior":["reckless","rhydon","reckless",["Trade while holding a Protector."]],
  "roselia":["leaf-guard","budew","leaf-guard",["Level up with high friendship during the day."]],
  "roserade":["technician","roselia","leaf-guard",["Use a Shiny Stone."]],
  "salamence":["moxie","shelgon","overcoat",50],
  "samurott":["shell-armor","dewott","shell-armor",36],
  "sandslash":["sand-rush","sandshrew","sand-rush",22],
  "sawsbuck":["serene-grace","deerling","serene-grace",34],
  "sceptile":["unburden","grovyle","unburden",36],
  "scizor":["light-metal","scyther","steadfast",["Trade while holding a Metal Coat."]],
  "scolipede":["speed-boost","whirlipede","speed-boost",30],
  "scrafty":["intimidate","scraggy","intimidate",39],
  "seadra":["damp","horsea","damp",32],
  "seaking":["lightning-rod","goldeen","lightning-rod",33],
  "sealeo":["oblivious","spheal","oblivious",32],
  "seismitoad":["water-absorb","palpitoad","water-absorb",36],
  "serperior":["contrary","servine","contrary",36],
  "servine":["contrary","snivy","contrary",17],
  "sharpedo":["speed-boost","carvanha","speed-boost",30],
  "shelgon":["overcoat","bagon","sheer-force",30],
  "shiftry":["pickpocket","nuzleaf","pickpocket",["Use a Leaf Stone."]],
  "simipour":["torrent","panpour","torrent",["Use a Water Stone."]],
  "simisage":["overgrow","pansage","overgrow",["Use a Leaf Stone."]],
  "simisear":["blaze","pansear","blaze",["Use a Fire Stone."]],
  "skiploom":["infiltrator","hoppip","infiltrator",18],
  "skuntank":["keen-eye","stunky","keen-eye",34],
  "sliggoo":["gooey","goomy","gooey",40],
  "slowbro":["regenerator","slowpoke","regenerator",37],
  "slowking":["regenerator","slowpoke","regenerator",["Trade while holding a King\u2019s Rock."]],
  "slurpuff":["unburden","swirlix","unburden",["Trade while holding a Whipped Dream."]],
  "snorlax":["gluttony","munchlax","gluttony",["Level up with high friendship."]],
  "spewpa":["friend-guard","scatterbug","friend-guard",9],
  "staraptor":["reckless","staravia","reckless",34],
  "staravia":["reckless","starly","reckless",14],
  "starmie":["analytic","staryu","analytic",["Use a Water Stone."]],
  "steelix":["sheer-force","onix","weak-armor",["Trade while holding a Metal Coat."]],
  "stoutland":["scrappy","herdier","scrappy",32],
  "sudowoodo":["rattled","bonsly","rattled",["Level up while knowing Mimic."]],
  "sunflora":["early-bird","sunkern","early-bird",["Use a Sun Stone."]],
  "swadloon":["overcoat","sewaddle","overcoat",20],
  "swalot":["gluttony","gulpin","gluttony",26],
  "swampert":["damp","marshtomp","damp",36],
  "swanna":["hydration","ducklett","hydration",35],
  "swellow":["scrappy","taillow","scrappy",22],
  "swoobat":["simple","woobat","simple",["Level up with high friendship."]],
  "sylveon":["pixilate","eevee","anticipation",["Level up while knowing a Fairy-type move and with at least two hearts of Pok\u00e9mon-Amie affection."]],
  "talonflame":["gale-wings","fletchinder","gale-wings",35],
  "tangrowth":["regenerator","tangela","regenerator",["Level up while knowing Ancient Power."]],
  "tentacruel":["rain-dish","tentacool","rain-dish",30],
  "togekiss":["super-luck","togetic","super-luck",["Use a Shiny Stone."]],
  "togetic":["super-luck","togepi","super-luck",["Level up with high friendship."]],
  "torterra":["shell-armor","grotle","shell-armor",32],
  "toxicroak":["poison-touch","croagunk","poison-touch",37],
  "tranquill":["rivalry","pidove","rivalry",21],
  "trevenant":["harvest","phantump","harvest",["Trade."]],
  "typhlosion":["flash-fire","quilava","flash-fire",36],
  "tyrantrum":["rock-head","tyrunt","sturdy",["Level 39 or higher during the day."]],
  "umbreon":["inner-focus","eevee","anticipation",["Level up with high friendship at night."]],
  "unfezant":["rivalry","tranquill","rivalry",32],
  "ursaring":["unnerve","teddiursa","honey-gather",30],
  "vanillish":["weak-armor","vanillite","weak-armor",35],
  "vanilluxe":["weak-armor","vanillish","weak-armor",47],
  "vaporeon":["hydration","eevee","anticipation",["Use a Water Stone."]],
  "venomoth":["wonder-skin","venonat","run-away",31],
  "venusaur":["chlorophyll","ivysaur","chlorophyll",32],
  "vespiquen":["unnerve","combee","hustle",["Female Pok\u00e9mon at Level 21."]],
  "victreebel":["gluttony","weepinbell","gluttony",["Use a Leaf Stone."]],
  "vileplume":["effect-spore","gloom","stench",["Use a Leaf Stone."]],
  "vivillon":["friend-guard","spewpa","friend-guard",12],
  "volcarona":["swarm","larvesta","swarm",59],
  "wailord":["pressure","wailmer","pressure",40],
  "walrein":["oblivious","sealeo","oblivious",44],
  "wartortle":["rain-dish","squirtle","rain-dish",16],
  "watchog":["analytic","patrat","analytic",20],
  "weavile":["pickpocket","sneasel","pickpocket",["Level up at night while holding a Razor Claw."]],
  "weepinbell":["gluttony","bellsprout","gluttony",21],
  "whimsicott":["chlorophyll","cottonee","chlorophyll",["Use a Sun Stone."]],
  "whirlipede":["speed-boost","venipede","speed-boost",22],
  "whiscash":["hydration","barboach","hydration",30],
  "wigglytuff":["frisk","jigglypuff","friend-guard",["Use a Moon Stone."]],
  "wobbuffet":["telepathy","wynaut","telepathy",15],
  "wormadam-plant":["overcoat","burmy","overcoat",["Female Pok\u00e9mon at Level 20."]],
  "xatu":["magic-bounce","natu","magic-bounce",25],
  "yanmega":["frisk","yanma","frisk",["Level up while knowing Ancient Power."]],
  "zebstrika":["sap-sipper","blitzle","sap-sipper",27],
 };
 function gen6EvolutionRequirement(game,requirement){
  const kalos=isKalos(game);
  const locations={
   'magnetic-field':kalos?'Level up in the magnetic field on Route 13.':'Level up inside New Mauville.',
   'moss-rock':kalos?'Level up near the Moss Rock on Route 20.':'Level up near the Moss Rock in Petalburg Woods. Bring Cut.',
   'ice-rock':kalos?'Level up near the Ice Rock in Frost Cavern. Bring Surf.':'Level up in the Shoal Cave Ice Room at low tide.'
  };
  return locations[requirement]||requirement;
 }
 const gen6HiddenBreeding={
  "X":{
   "azurill":["sap-sipper","azumarill","sap-sipper",{"ditto":false,"incense":"Sea Incense"}],
   "bagon":["sheer-force","shelgon","overcoat"],
   "beldum":["light-metal","metang","light-metal",{"ditto":true}],
   "bidoof":["moody","bibarel","moody"],
   "binacle":["pickpocket","barbaracle","pickpocket"],
   "blitzle":["sap-sipper","zebstrika","sap-sipper"],
   "bonsly":["rattled","sudowoodo","rattled",{"ditto":false,"incense":"Rock Incense"}],
   "bronzor":["heavy-metal","bronzong","heavy-metal",{"ditto":true}],
   "budew":["leaf-guard","roselia","leaf-guard",{"ditto":false,"incense":"Rose Incense"}],
   "buizel":["water-veil","floatzel","water-veil"],
   "bulbasaur":["chlorophyll","ivysaur","chlorophyll"],
   "bunnelby":["huge-power","diggersby","huge-power"],
   "cacnea":["water-absorb","cacturne","water-absorb"],
   "caterpie":["run-away","butterfree","tinted-lens"],
   "charmander":["solar-power","charmeleon","solar-power"],
   "chespin":["bulletproof","quilladin","bulletproof"],
   "cleffa":["friend-guard","clefairy","friend-guard"],
   "corphish":["adaptability","crawdaunt","adaptability"],
   "croagunk":["poison-touch","toxicroak","poison-touch"],
   "cubone":["battle-armor","marowak","battle-armor"],
   "deerling":["serene-grace","sawsbuck","serene-grace"],
   "diglett":["sand-force","dugtrio","sand-force"],
   "dratini":["marvel-scale","dragonair","marvel-scale"],
   "drifloon":["flare-boost","drifblim","flare-boost"],
   "drilbur":["mold-breaker","excadrill","mold-breaker"],
   "ducklett":["hydration","swanna","hydration"],
   "duskull":["frisk","dusclops","frisk"],
   "electrike":["minus","manectric","minus"],
   "elekid":["vital-spirit","electabuzz","vital-spirit"],
   "fennekin":["magician","braixen","magician"],
   "flabebe":["symbiosis","floette","symbiosis"],
   "fletchling":["gale-wings","fletchinder","gale-wings"],
   "froakie":["protean","frogadier","protean"],
   "gible":["rough-skin","gabite","rough-skin"],
   "golett":["no-guard","golurk","no-guard",{"ditto":true}],
   "goomy":["gooey","sliggoo","gooey"],
   "gothita":["shadow-tag","gothorita","shadow-tag"],
   "grimer":["poison-touch","muk","poison-touch"],
   "happiny":["friend-guard","chansey","healer",{"ditto":false,"incense":"Luck Incense"}],
   "igglybuff":["friend-guard","jigglypuff","friend-guard"],
   "joltik":["swarm","galvantula","swarm"],
   "klink":["clear-body","klang","clear-body",{"ditto":true}],
   "litwick":["infiltrator","lampent","infiltrator"],
   "lotad":["own-tempo","lombre","own-tempo"],
   "machop":["steadfast","machoke","steadfast"],
   "magby":["vital-spirit","magmar","vital-spirit"],
   "magikarp":["rattled","gyarados","moxie"],
   "magnemite":["analytic","magneton","analytic",{"ditto":true}],
   "makuhita":["sheer-force","hariyama","sheer-force"],
   "natu":["magic-bounce","xatu","magic-bounce"],
   "numel":["own-tempo","camerupt","anger-point"],
   "pichu":["lightning-rod","pikachu","lightning-rod"],
   "pidove":["rivalry","tranquill","rivalry"],
   "pineco":["overcoat","forretress","overcoat"],
   "poochyena":["rattled","mightyena","moxie"],
   "purrloin":["prankster","liepard","prankster"],
   "ralts":["telepathy","kirlia","telepathy"],
   "remoraid":["moody","octillery","moody"],
   "rhyhorn":["reckless","rhydon","reckless"],
   "scatterbug":["friend-guard","vivillon","friend-guard"],
   "seedot":["pickpocket","nuzleaf","pickpocket"],
   "seel":["ice-body","dewgong","ice-body"],
   "sewaddle":["overcoat","swadloon","overcoat"],
   "shellder":["overcoat","cloyster","overcoat"],
   "shinx":["guts","luxio","guts"],
   "shroomish":["quick-feet","breloom","technician"],
   "skiddo":["grass-pelt","gogoat","grass-pelt"],
   "solosis":["regenerator","duosion","regenerator"],
   "spinarak":["sniper","ariados","sniper"],
   "spoink":["gluttony","grumpig","gluttony"],
   "squirtle":["rain-dish","wartortle","rain-dish"],
   "surskit":["rain-dish","masquerain","unnerve"],
   "swinub":["thick-fat","piloswine","thick-fat"],
   "trubbish":["aftermath","garbodor","aftermath"],
   "tympole":["water-absorb","palpitoad","water-absorb"],
   "venipede":["speed-boost","whirlipede","speed-boost"],
   "venonat":["run-away","venomoth","wonder-skin"],
   "voltorb":["aftermath","electrode","aftermath",{"ditto":true}],
   "vulpix":["drought","ninetales","drought"],
   "wurmple":["run-away","beautifly","rivalry"],
   "wynaut":["telepathy","wobbuffet","telepathy",{"ditto":false,"incense":"Lax Incense"}],
  },
  "Y":{
   "azurill":["sap-sipper","azumarill","sap-sipper",{"ditto":false,"incense":"Sea Incense"}],
   "bagon":["sheer-force","shelgon","overcoat"],
   "beldum":["light-metal","metang","light-metal",{"ditto":true}],
   "bidoof":["moody","bibarel","moody"],
   "binacle":["pickpocket","barbaracle","pickpocket"],
   "blitzle":["sap-sipper","zebstrika","sap-sipper"],
   "bonsly":["rattled","sudowoodo","rattled",{"ditto":false,"incense":"Rock Incense"}],
   "bronzor":["heavy-metal","bronzong","heavy-metal",{"ditto":true}],
   "buizel":["water-veil","floatzel","water-veil"],
   "bulbasaur":["chlorophyll","ivysaur","chlorophyll"],
   "bunnelby":["huge-power","diggersby","huge-power"],
   "cacnea":["water-absorb","cacturne","water-absorb"],
   "caterpie":["run-away","butterfree","tinted-lens"],
   "charmander":["solar-power","charmeleon","solar-power"],
   "chespin":["bulletproof","quilladin","bulletproof"],
   "cleffa":["friend-guard","clefairy","friend-guard"],
   "corphish":["adaptability","crawdaunt","adaptability"],
   "croagunk":["poison-touch","toxicroak","poison-touch"],
   "cubone":["battle-armor","marowak","battle-armor"],
   "deerling":["serene-grace","sawsbuck","serene-grace"],
   "diglett":["sand-force","dugtrio","sand-force"],
   "dratini":["marvel-scale","dragonair","marvel-scale"],
   "drifloon":["flare-boost","drifblim","flare-boost"],
   "drilbur":["mold-breaker","excadrill","mold-breaker"],
   "ducklett":["hydration","swanna","hydration"],
   "duskull":["frisk","dusclops","frisk"],
   "elekid":["vital-spirit","electabuzz","vital-spirit"],
   "fennekin":["magician","braixen","magician"],
   "flabebe":["symbiosis","floette","symbiosis"],
   "fletchling":["gale-wings","fletchinder","gale-wings"],
   "froakie":["protean","frogadier","protean"],
   "gible":["rough-skin","gabite","rough-skin"],
   "golett":["no-guard","golurk","no-guard",{"ditto":true}],
   "goomy":["gooey","sliggoo","gooey"],
   "gothita":["shadow-tag","gothorita","shadow-tag"],
   "grimer":["poison-touch","muk","poison-touch"],
   "happiny":["friend-guard","chansey","healer",{"ditto":false,"incense":"Luck Incense"}],
   "igglybuff":["friend-guard","jigglypuff","friend-guard"],
   "joltik":["swarm","galvantula","swarm"],
   "klink":["clear-body","klang","clear-body",{"ditto":true}],
   "litwick":["infiltrator","lampent","infiltrator"],
   "lotad":["own-tempo","lombre","own-tempo"],
   "machop":["steadfast","machoke","steadfast"],
   "magby":["vital-spirit","magmar","vital-spirit"],
   "magikarp":["rattled","gyarados","moxie"],
   "magnemite":["analytic","magneton","analytic",{"ditto":true}],
   "makuhita":["sheer-force","hariyama","sheer-force"],
   "natu":["magic-bounce","xatu","magic-bounce"],
   "numel":["own-tempo","camerupt","anger-point"],
   "pichu":["lightning-rod","pikachu","lightning-rod"],
   "pidove":["rivalry","tranquill","rivalry"],
   "pineco":["overcoat","forretress","overcoat"],
   "poochyena":["rattled","mightyena","moxie"],
   "purrloin":["prankster","liepard","prankster"],
   "ralts":["telepathy","kirlia","telepathy"],
   "remoraid":["moody","octillery","moody"],
   "rhyhorn":["reckless","rhydon","reckless"],
   "scatterbug":["friend-guard","vivillon","friend-guard"],
   "seedot":["pickpocket","nuzleaf","pickpocket"],
   "seel":["ice-body","dewgong","ice-body"],
   "sewaddle":["overcoat","swadloon","overcoat"],
   "shellder":["overcoat","cloyster","overcoat"],
   "shinx":["guts","luxio","guts"],
   "shroomish":["quick-feet","breloom","technician"],
   "skiddo":["grass-pelt","gogoat","grass-pelt"],
   "solosis":["regenerator","duosion","regenerator"],
   "spinarak":["sniper","ariados","sniper"],
   "spoink":["gluttony","grumpig","gluttony"],
   "squirtle":["rain-dish","wartortle","rain-dish"],
   "surskit":["rain-dish","masquerain","unnerve"],
   "swinub":["thick-fat","piloswine","thick-fat"],
   "trubbish":["aftermath","garbodor","aftermath"],
   "tympole":["water-absorb","palpitoad","water-absorb"],
   "venipede":["speed-boost","whirlipede","speed-boost"],
   "venonat":["run-away","venomoth","wonder-skin"],
   "voltorb":["aftermath","electrode","aftermath",{"ditto":true}],
   "vulpix":["drought","ninetales","drought"],
   "wurmple":["run-away","beautifly","rivalry"],
   "wynaut":["telepathy","wobbuffet","telepathy",{"ditto":false,"incense":"Lax Incense"}],
  },
  "Omega Ruby":{
   "azurill":["sap-sipper","azumarill","sap-sipper",{"ditto":false,"incense":"Sea Incense"}],
   "blitzle":["sap-sipper","zebstrika","sap-sipper"],
   "budew":["leaf-guard","roselia","leaf-guard",{"ditto":false,"incense":"Rose Incense"}],
   "cleffa":["friend-guard","clefairy","friend-guard"],
   "drilbur":["mold-breaker","excadrill","mold-breaker"],
   "drowzee":["inner-focus","hypno","inner-focus"],
   "igglybuff":["friend-guard","jigglypuff","friend-guard"],
   "kricketot":["run-away","kricketune","technician"],
   "meowth":["unnerve","persian","unnerve"],
   "natu":["magic-bounce","xatu","magic-bounce"],
   "phanpy":["sand-veil","donphan","sand-veil"],
   "pichu":["lightning-rod","pikachu","lightning-rod"],
   "pidgey":["big-pecks","pidgeotto","big-pecks"],
   "pineco":["overcoat","forretress","overcoat"],
   "shinx":["guts","luxio","guts"],
   "spinarak":["sniper","ariados","sniper"],
   "venonat":["run-away","venomoth","wonder-skin"],
   "wynaut":["telepathy","wobbuffet","telepathy",{"ditto":false,"incense":"Lax Incense"}],
  },
  "Alpha Sapphire":{
   "azurill":["sap-sipper","azumarill","sap-sipper",{"ditto":false,"incense":"Sea Incense"}],
   "blitzle":["sap-sipper","zebstrika","sap-sipper"],
   "budew":["leaf-guard","roselia","leaf-guard",{"ditto":false,"incense":"Rose Incense"}],
   "cleffa":["friend-guard","clefairy","friend-guard"],
   "drilbur":["mold-breaker","excadrill","mold-breaker"],
   "drowzee":["inner-focus","hypno","inner-focus"],
   "igglybuff":["friend-guard","jigglypuff","friend-guard"],
   "kricketot":["run-away","kricketune","technician"],
   "meowth":["unnerve","persian","unnerve"],
   "natu":["magic-bounce","xatu","magic-bounce"],
   "phanpy":["sand-veil","donphan","sand-veil"],
   "pichu":["lightning-rod","pikachu","lightning-rod"],
   "pidgey":["big-pecks","pidgeotto","big-pecks"],
   "pineco":["overcoat","forretress","overcoat"],
   "shinx":["guts","luxio","guts"],
   "spinarak":["sniper","ariados","sniper"],
   "venonat":["run-away","venomoth","wonder-skin"],
   "wynaut":["telepathy","wobbuffet","telepathy",{"ditto":false,"incense":"Lax Incense"}],
  },
 };
 const gen6EventHiddenOrigins=[
  ['meganium','leaf-guard',['chikorita','bayleef'],'February 27–November 30, 2015'],
  ['typhlosion','flash-fire',['cyndaquil','quilava'],'February 27–November 30, 2015'],
  ['feraligatr','sheer-force',['totodile','croconaw'],'February 27–November 30, 2015'],
  ['regirock','sturdy',[],'March 4–October 31, 2016'],
  ['regice','ice-body',[],'March 4–October 31, 2016'],
  ['registeel','light-metal',[],'March 4–October 31, 2016'],
  ['articuno','snow-cloak',[],'2016','Aldora regional serial-code gifts'],
  ['zapdos','static',[],'2016','Aldora regional serial-code gifts'],
  ['moltres','flame-body',[],'2016','Aldora regional serial-code gifts'],
  ['serperior','contrary',['snivy','servine'],'2015','the Hidden Ability Present serial-code gift',true],
  ['emboar','reckless',[['tepig','thick-fat'],['pignite','thick-fat']],'2015','the Hidden Ability Present serial-code gift',true],
  ['samurott','shell-armor',['oshawott','dewott'],'2015','the Hidden Ability Present serial-code gift',true]
 ];
 function gen6HistoricalHidden(game,name,ability){
  if(!isKalos(game)&&!isOras(game))return '';
  const origin=gen6EventHiddenOrigins.find(([parent,hidden,descendants])=>
   (ability===hidden&&(name===parent||descendants.includes(name)))||
   descendants.some(entry=>Array.isArray(entry)&&entry[0]===name&&entry[1]===ability));
  if(!origin)return '';
  const [parent,eventAbility,,dates,method='Pokémon Bank and Pokémon Link',orasOnly]=origin;
  const edition=orasOnly?(isKalos(game)?' The gift was redeemed in Omega Ruby or Alpha Sapphire; obtain it or a descendant through a trade.':
   ' The gift was redeemable in Omega Ruby and Alpha Sapphire only.'):'';
  const route=name===parent?'Requires an existing event Pokémon.':
   'Breed an existing gift '+title(parent)+' or its Hidden Ability descendants with Ditto, then evolve the offspring where required.';
  return 'Expired distribution · '+title(parent)+' with '+title(eventAbility)+' was available via '+method+' ('+
   dates+').'+edition+' '+route;
 }
 const gen6DreamRadarHidden={
  tornadus:['defiant','Catch Tornadus in Eureka Extension α after collecting 400 Dream Orbs.'],
  thundurus:['defiant','Catch Thundurus in Eureka Extension β after collecting 1,000 more Dream Orbs after Tornadus.'],
  landorus:['sheer-force','Catch Landorus in Eureka Extension γ after collecting 1,600 more Dream Orbs after Thundurus.'],
  dialga:['telepathy','After catching Landorus, start with a Pokémon Diamond Game Card inserted for the Temporal Extension.'],
  palkia:['telepathy','After catching Landorus, start with a Pokémon Pearl Game Card inserted for the Spatial Extension.'],
  giratina:['telepathy','After catching Landorus, start with a Pokémon Platinum Game Card inserted for the Renegade Extension.'],
  'ho-oh':['regenerator','After catching Landorus, start with a Pokémon HeartGold Game Card inserted for the Rainbow Extension.'],
  lugia:['multiscale','After catching Landorus, start with a Pokémon SoulSilver Game Card inserted for the Diving Extension.']
 };
 function gen6ExternalHidden(game,name,ability){
  if(!isKalos(game)&&!isOras(game))return '';
  const base=name.replace(/-incarnate$|-altered$/,'');
  const route=gen6DreamRadarHidden[base];
  if(!route||route[0]!==ability)return '';
  const form=['tornadus','thundurus','landorus'].includes(base)?' Use the Reveal Glass for the Incarnate Forme ability.':'';
  return 'External origin · Pokémon Dream Radar. '+route[1]+
   ' The original transfer used Nintendo 3DS Link in Black 2 or White 2, then Poké Transporter and Pokémon Bank. Requires that transfer setup or a trade for an already transferred specimen.'+form;
 }
 function hidden(game,name,ability,forEvolution=false){
  if((game==='Black 2'||game==='White 2')&&name==='minccino'&&ability==='skill-link')
   return 'Route 5 Hidden Grotto · Bianca’s tutorial after Elesa.';
  if(isKalos(game)){
   const route=kalosStarterHidden[name]||Object.values(kalosStarterHidden).find(([,middle])=>name===middle.toLowerCase());
   if(route?.[0]===ability){
    const [,middle,type]=route;
    const safari='Postgame · '+middle+' in slot 3 of a '+type+' Friend Safari in Kiloude City. Slot 3 must be unlocked.';
    return name===middle.toLowerCase()?safari:safari+' Breed from a parent with the hidden ability.';
   }
   const direct=kalosSafariHidden[name];
   if(direct?.[0]===ability){
    const [,type,slot]=direct;
    return 'Postgame · '+type+' Friend Safari in Kiloude City, slot '+slot+
     '. All three slots must be unlocked for Hidden Abilities.';
   }
   const sources=kalosHordeHidden[name];
   const place=sources?.[0]===ability&&sources[game==='X'?1:2];
   if(place)return placeName(place,game)+' · Horde Encounter. Use Honey or Sweet Scent in clear weather.';
  }
  if(isOras(game)){
   const fixed=!forEvolution&&name==='pikachu'&&ability==='lightning-rod'
    ?'Once per game · Receive Cosplay Pikachu after your first Contest Spectacular. It always has Lightning Rod and cannot breed.'
    :name==='corsola'&&ability==='regenerator'?'Pacifidlog Town · '+gen6SpecialTrades.oras.corsola[2]
    :name==='kecleon'&&ability==='protean'?'Mossdeep Space Center · '+conditionalEncounterNote(game,['mossdeep-space-center','devon-scope'],name):'';
   const sources=orasReviewedWildHidden[name];
   const example=sources?.[0]===ability&&sources[game==='Omega Ruby'?1:2];
   if(example){
    const [place,kind,method]=example;
    const location=placeName(place,game)+' · ';
    const encounter=method&&[place,method];
    const gate=encounter&&(conditionalEncounterNote(game,encounter,name)||encounterRoute(game,encounter)?.note);
    const access=gate?gate+' ':'';
    if(kind==='horde')return [location+access+'Check Horde Encounters for the Hidden Ability. Use Honey or Sweet Scent.',fixed].filter(Boolean).join(' ');
    const intro={
     land:'Hidden Pokémon begin appearing after Brendan or May introduces Detector Mode on Route 102.',
     grass:'Use DexNav in the grass.',
     cave:'Mobile hidden Pokémon appear after the Balance Badge.',
     surf:'Use DexNav while surfing after the Balance Badge.',
     rod:'Catch the species first, then use DexNav Search while surfing.',
     underwater:'Search underwater with DexNav after encountering the species.',
     mirage:'Use DexNav Search at the active Mirage spot.',
    };
    return [location+access+(kind==='additional'?conditionalEncounterNote(game,[place,'dexnav'],name):intro[kind])+
     ' Look for the Hidden Ability via DexNav at Search Level 10 or higher.',fixed].filter(Boolean).join(' ');
   }
   if(fixed)return fixed;
  }
  const breed=gen6HiddenBreeding[game]?.[name];
  if(breed?.[0]===ability){
   const [,parent,parentAbility,condition]=breed;
   const origin=hidden(game,parent,parentAbility,true);
   const dayCare=isKalos(game)?'Route 7 Day Care after clearing Snorlax':'Route 117 Day Care west of Mauville City';
   const ditto=condition?.ditto;
   const partner=ditto?(isKalos(game)?'Ditto from Pokémon Village':'Ditto from the rotating Mirage Cave north of Route 132 or Mirage Island south of Route 132 after obtaining the Eon Flute'):'a compatible male';
   const incense=condition?.incense?' The '+title(parent)+' must hold '+condition.incense+' from '+(isKalos(game)?'Coumarine City.':'Slateport Market.'):'';
   if(origin)return origin+' Obtain '+(ditto?'a ':'a female ')+title(parent)+' with '+title(parentAbility)+
    ' and breed with '+partner+' at the '+dayCare+' for a chance to inherit the Hidden Ability.'+incense;
  }
  const evolution=(isKalos(game)||isOras(game))&&gen6HiddenEvolutionParents[name];
  if(evolution?.[0]===ability){
   const [,parent,parentAbility,requirement]=evolution;
   const origin=hidden(game,parent,parentAbility,true);
   if(origin){
    if(Number.isInteger(requirement))return origin+' Evolve '+title(parent)+' at level '+requirement+'.';
    const options=requirement.map(item=>gen6EvolutionRequirement(game,item).replace(/\.$/,''));
    return origin+' '+title(parent)+' → '+title(name)+' · '+options.join(' or ')+'.';
   }
  }
  return forEvolution?'':gen6HistoricalHidden(game,name,ability)||gen6ExternalHidden(game,name,ability);
 }
 const fossils={omanyte:'Helix Fossil',kabuto:'Dome Fossil',aerodactyl:'Old Amber',lileep:'Root Fossil',
  anorith:'Claw Fossil',cranidos:'Skull Fossil',shieldon:'Armor Fossil'};
 const sequelStatics={
  cobalion:[6,'Route 13','Level 45 on the main route above the cuttable trees.'],
  virizion:[6,'Route 11','Level 45 on the first visit.'],
  terrakion:[8,'Route 22','Level 45 after defeating Marlon.'],
  haxorus:[10,'Nature Preserve','Shiny Lv 60 encounter. Requires the Permit from Professor Juniper and a flight from Mistralton City.'],
  uxie:[10,'Nacrene City','Speak to Juniper in the Cave of Being after becoming Champion; find Uxie near the museum.'],
  mesprit:[10,'Celestial Tower','Speak to Juniper in the Cave of Being after becoming Champion; find Mesprit on the top floor.'],
  azelf:[10,'Route 23','Speak to Juniper in the Cave of Being after becoming Champion; find Azelf on Route 23.'],
  heatran:[10,'Reversal Mountain','Bring the Magma Stone from postgame Route 18 to the lowest floor.'],
  cresselia:[10,'Marvelous Bridge','Bring the Lunar Wing from the Strange House.'],
  regirock:[10,'Underground Ruins','Enter from Clay Tunnel, then solve the floor-switch puzzle.'],
  regigigas:[10,'Twist Mountain','Bring Regirock, Regice and Registeel in the party. One key normally comes from the opposite version.']
 };
 const sequelReviewed={
  aron:early(5,'Mistralton Cave','walk','Requires Surf to reach the cave from Route 6.'),
  axew:early(5,'Mistralton Cave','walk','Requires Surf to reach the cave from Route 6.'),
  shuckle:early(8,'Seaside Cave','walk','Basement encounter. Requires Strength to navigate the route.'),
  ducklett:early(4,'Driftveil Drawbridge','bridge-spots','Check the moving shadows after Elesa.'),
 };
 const sequelLevels={
  lairon:['aron',32],aggron:['aron',42],fraxure:['axew',38],
  electabuzz:['elekid',30],magmar:['magby',30],darmanitan:['darumaka',35],
  cofagrigus:['yamask',34],swanna:['ducklett',35],swoobat:['woobat','High friendship'],
  archeops:['archen',37],carracosta:['tirtouga',37]
 };
 // Unconditional level evolutions in PokeAPI pokemon_evolution.csv, through generation V.
 // Version-specific, branching and additional-trigger cases use the individual rules above.
 const auditedLevelEvolutions={
  2:16,3:32,5:16,6:36,8:16,9:36,11:7,12:10,14:7,15:10,17:18,18:36,
  20:20,22:20,24:22,28:22,30:16,33:16,42:22,44:21,47:24,49:31,51:26,53:28,
  55:33,57:28,61:25,64:16,67:28,70:21,73:30,75:25,78:40,80:37,82:30,85:31,
  87:34,89:38,93:25,97:26,99:28,101:30,105:28,110:35,112:42,117:32,119:33,124:30,
  125:30,126:30,130:20,139:40,141:40,148:30,149:55,153:16,154:32,156:14,157:36,159:18,
  160:30,162:15,164:20,166:18,168:22,171:27,178:25,180:15,181:30,184:18,188:18,189:27,
  195:20,202:15,205:31,210:23,217:30,219:38,221:33,224:25,229:24,232:25,247:30,248:55,
  253:16,254:36,256:16,257:36,259:16,260:36,262:18,264:20,267:10,269:10,271:14,274:14,
  277:22,279:25,281:20,282:30,284:22,286:23,288:18,289:36,291:20,294:20,295:40,297:24,
  305:32,306:42,308:37,310:26,317:26,319:30,321:40,323:33,326:32,329:35,330:45,332:32,
  334:35,340:30,342:30,344:36,346:40,348:40,354:37,356:37,362:42,364:32,365:44,372:30,
  373:50,375:20,376:45,388:18,389:32,391:14,392:36,394:16,395:36,397:14,398:34,400:15,
  402:10,404:15,405:30,409:30,411:30,419:26,421:25,426:28,432:38,435:34,437:33,444:24,
  445:48,450:34,452:40,454:37,457:31,460:40,496:17,497:36,499:17,500:36,502:17,503:36,
  505:20,507:16,508:32,510:20,520:21,521:32,523:27,525:25,530:31,533:25,536:25,537:36,
  541:20,544:22,545:30,552:29,553:40,555:35,558:34,560:39,563:34,565:37,567:37,569:36,
  571:30,575:32,576:41,578:32,579:41,581:35,583:35,584:47,591:39,593:40,596:36,598:40,
  600:38,601:49,603:39,606:42,608:41,611:38,612:48,614:37,620:50,623:43,625:52,628:54,
  630:54,634:50,635:64,637:59,
 };
 const catalogIndexes=new WeakMap();
 function levelPath(game,id,pack,owned){
  if(!pack?.mons)return null;
  const gen6=isKalos(game)||isOras(game);
  if(!gen6&&((!isJohto(game)&&!isKanto(game)&&!['Black','White','Black 2','White 2'].includes(game))||!auditedLevelEvolutions[id]))return null;
  if(gen6&&!gen6EvolutionStep(game,pack,id))return null;
  if(!catalogIndexes.has(pack)){
   const rows=new Map(pack.mons.map(row=>[row[0],row]));
   const counts=new Map();
   for(const row of rows.values())counts.set(row[4],(counts.get(row[4])||0)+1);
   catalogIndexes.set(pack,{rows,counts});
  }
  const {rows,counts}=catalogIndexes.get(pack);
  if(gen6)return gen6LevelPath(game,pack,rows,id,owned);
  const parent=rows.get(rows.get(id)?.[4]),parentId=parent?.[0];
  if(!parentId||counts.get(parentId)!==1)return null;
  const initial=lookup(game,parent[1],pack.entries?.[parentId])||levelPath(game,parentId,pack,owned);
  const ownedParent=owned?.find(p=>Number(p?.id)===parentId);
  if(!initial?.confirmed&&!ownedParent)return null;
  const requirement='Level '+auditedLevelEvolutions[id];
  const place=initial?.place;
  const rank=initial?.confirmed?initial.rank:0;
  return {...early(rank,place,'evolution',requirement),path:{stage:title(parent[1]),initial:initial?.confirmed?initial:{method:'already owned',rank},requirement},
   source:'pokeapi-unconditional-level-evolution'};
 }
 // Story-accessible sources. Secret Super Training is a repeatable alternative
 // once a Pokémon is fully trained (510 EVs) and the relevant regimen is unlocked.
 const kalosStoneShop=[1,'Lumiose City','Buy it for ₽2,100 at the Stone Emporium on Vernal Avenue once you reach Lumiose.'];
 const gen6EvolutionItems={
  kalos:{
   'fire-stone':kalosStoneShop,'leaf-stone':kalosStoneShop,'water-stone':kalosStoneShop,
   'thunder-stone':[2,'Route 10','Earn the Cliff Badge and search the middle rock-bordered menhir field.'],
   'moon-stone':[2,'Reflection Cave','Enter from Route 11. Find the stone on the small hill south of Battle Girl Hedvig on 1F.'],
   'sun-stone':[2,'Shalour City','After the Tower of Mastery rival battle, exchange Tierno’s Intriguing Stone with the hiker east of the Pokémon Center.'],
   'shiny-stone':[3,'Route 12','After the Tower of Mastery events, ride a Skiddo northeast of the ranch and over the three ledges.'],
   'dawn-stone':[3,'Route 3','Return with Surf after Korrina and cross the pond by the Santalune Forest entrance.'],
   'dusk-stone':[7,'Terminus Cave','After clearing the Team Flare Secret HQ, enter from Route 18. Search the far west of B2F.']
  },
  oras:{
   'fire-stone':[4,'Fiery Path','After the Heat Badge, move the boulder with Strength and take the stone in the southwest corner.'],
   'leaf-stone':[5,'Route 119','After the Balance Badge, use Surf to reach the southern tip of the middle-level river.'],
   'water-stone':[7,'Route 124','Use Dive after the Mind Badge to find a Blue Shard. Exchange it with the Treasure Hunter on Route 124.'],
   'thunder-stone':[7,'New Mauville','After the Cave of Origin story, speak to Wattson at Mauville’s Square Tower and visit his apartment for access.'],
   'moon-stone':[3,'Meteor Falls','Reach the main cavern from Route 114 and search the west hill of 1F.'],
   'sun-stone':[5,'Mossdeep City','Once the Lilycove hideout is cleared, Surf to Mossdeep and speak to the sailor in the Space Center.'],
   'shiny-stone':[5,'Route 121','After receiving the Devon Scope, use Cut to reach the flowers north of Poké Fan Vanessa.'],
   'dawn-stone':[8,'Victory Road','Climb the waterfall in Ever Grande City after the Rain Badge. Bring Surf and Strength to defeat Wally on 2F and receive the stone.'],
   'dusk-stone':[2,'Mauville City','Reach the Inverse Battle Stop. Score 7–9 points for a chance of a Dusk Stone from Inver.']
  }
 };
 // The Maison is a repeatable source, even where an earlier field pickup exists.
 const gen6MaisonEvolutionPrices={
  'protector':32,'whipped-dream':32,'sachet':32,'electirizer':32,
  'magmarizer':32,'reaper-cloth':32,'upgrade':32,'dubious-disc':32,
  'razor-claw':48,'razor-fang':48
 };
 function gen6RazorSource(game,item){
  if(isKalos(game))return [10,'Kiloude City','Exchange 48 BP at the Battle Maison after entering the Hall of Fame.'];
  const site=item==='razor-claw'?'Mirage Forests':'Mirage Islands';
  return [7,'Crescent Isle','After the Cave of Origin, obtain the Eon Flute and check Crescent Isle or the documented rotating '+site+
   '. A fixed alternative costs 48 BP at the Battle Maison in the Battle Resort after the Delta Episode.'];
 }
 const gen6AreaEvolutionRank={kalos:{'magnetic-field':4,'moss-rock':7,'ice-rock':6},
  oras:{'magnetic-field':7,'moss-rock':1,'ice-rock':5}};
 // These prerequisite levels were matched against both retail version-group learnsets.
 const gen6EvolutionTriggerLevels={122:15,185:15,424:32,463:33,465:38,469:33,473:1,700:9};
 function gen6EvolutionStep(game,pack,id,{intent=false}={}){
  const [parent,conditions]=pack.gen6Evolutions?.[id]||[];
  if(id===350&&parent===349&&isOras(game)&&conditions?.includes('Level up with Beauty at least 170.')){
   return {parent,rank:2,level:0,requirement:'Raise Beauty to at least 170 with Blue Pokéblocks, then level up. '+
    'Get the Pokéblock Kit from Lisia in Slateport City after delivering the Devon Parts.'};
  }
  if(conditions?.length!==1)return intent?{parent,verified:false,rank:null,level:null,requirement:'Evolution requirement unverified'}:null;
  const text=conditions[0],requirement=text.replace(/\.$/,'');
  const region=isKalos(game)?'kalos':'oras';
  const resource=/^Use a ([A-Za-z]+) Stone\b/.exec(text)?.[1]?.toLowerCase();
  if(resource){
   const key=resource+'-stone',source=gen6EvolutionItems[region][key];
   if(!source)return intent?{parent,verified:false,rank:null,level:0,resource:key,requirement:requirement+' · Item source unverified'}:null;
   const [rank,place,note]=source;
   return {parent,rank,level:0,resource:key,requirement:requirement+' · '+place+' · '+note+
    ' Alternative: the matching Secret Super Training regimen with a fully trained Pokémon.'};
  }
  const razor=/^Level up at night while holding a Razor (Claw|Fang)\.$/.exec(text);
  if(razor){
   const resource='razor-'+razor[1].toLowerCase();
   const [rank,place,note]=gen6RazorSource(game,resource);
   return {parent,rank,level:0,resource,requirement:requirement+' · '+place+' · '+note};
  }
  const areaRank=gen6AreaEvolutionRank[region][text];
  if(areaRank!=null)return {parent,rank:areaRank,level:0,requirement:gen6EvolutionRequirement(game,text).replace(/\.$/,'')};
  if(/^Level up with high friendship(?: during the day| at night)?\.$/.test(text)){
   return {parent,rank:0,level:0,requirement};
  }
  const triggerLevel=gen6EvolutionTriggerLevels[id];
  if(triggerLevel&&/^Level up while knowing /.test(text)){
   const reminder=moveReminder(game);
   if(triggerLevel===1)return {parent,rank:reminder.rank,level:0,
    requirement:requirement+' · Relearn the move at the '+reminder.text};
   const lesson=id===700?' · Eevee learns Baby-Doll Eyes at Lv. 9.':' · Learned at Lv. '+triggerLevel+'.';
   return {parent,rank:0,level:triggerLevel,requirement:requirement+lesson+' If forgotten, use the '+reminder.text+'.'};
  }
  const shedinja=/^When Nincada evolves at Level (\d+),/.exec(text);
  if(shedinja)return {parent,rank:0,level:Number(shedinja[1]),requirement};
  // These conditions can be fulfilled while training an available parent.
  // Held-item, move, partner and trade conditions have separate source requirements.
  const directLevel=/^(?:Level (\d+)(?:\.| with Attack )|Female Pokémon at Level (\d+)\.|Male Pokémon at Level (\d+)\.|Level (\d+) or higher (?:during the day|at night|with another Dark-type Pokémon in the party|while holding the Nintendo 3DS upside down|during rain in the overworld)\.)/.exec(text);
  const level=Number(directLevel?.slice(1).find(Boolean));
  if(level)return {parent,rank:0,level,requirement};
  if(/^Trade\b/i.test(requirement)){
   const item=/holding (?:an? )?(.+)$/i.exec(requirement)?.[1];
   // X/Y Electirizer: https://bulbapedia.bulbagarden.net/wiki/Electirizer
   const maison=isKalos(game)&&item==='Electirizer';
   const source=maison?' · Battle Maison after the League · 32 BP':item?' · Item source unverified for this edition':'';
   return {parent,rank:maison?10:item?null:0,level:0,conditional:true,
    ...(maison&&{resource:'electirizer'}),requirement:requirement+' · Requires a trade partner'+source};
  }
  return intent?{parent,verified:false,rank:null,level:null,requirement:gen6EvolutionRequirement(game,requirement)+' · Evolution timing unverified'}:null;
 }
 function gen6LevelPath(game,pack,rows,id,owned){
  const {parent,level,rank,requirement,resource,conditional}=gen6EvolutionStep(game,pack,id);
  if(conditional)return null;
  const previous=rows.get(parent);
  if(!previous)return null;
  const parentName=previous[1],member=owned?.find(mon=>Number(mon?.id)===parent);
  const direct=lookup(game,parentName,pack.entries?.[parent]);
  const evolved=gen6EvolutionStep(game,pack,parent)?gen6LevelPath(game,pack,rows,parent,owned):null;
  const initial=member?{method:'already owned',rank:0}:evolved&&(!direct||evolved.rank<direct.rank)?evolved:direct;
  if(!initial?.confirmed&&!member||initial?.conditional)return null;
  const first=initial.path?.initial||initial;
  const chain=[initial.path?.requirement,requirement].filter(Boolean).join(' → ');
  return {...early(Math.max(initial.rank,rank),first.place,'evolution',chain),
   path:{stage:initial.path?.stage||title(parentName),initial:first,requirement:chain,
    level:Math.max(initial.path?.level||0,level),resource:resource||initial.path?.resource},
   source:rank||!/^Level \d+$/.test(requirement)?'gen6-conditional-evolution':'gen6-retail-level-evolution'};
 }
 const versionFamilies={
  Black:['solosis','duosion','reuniclus','elekid','electabuzz','electivire','magby','magmar','magmortar','budew','slakoth'],
  White:['gothita','gothorita','gothitelle'],
  'Black 2':['solosis','duosion','reuniclus','elekid','electabuzz','electivire','skitty','delcatty','numel','camerupt'],
  'White 2':['gothita','gothorita','gothitelle','magby','magmar','magmortar','buneary','lopunny','spoink','grumpig']
 };
 const sequelEggFamilies={
  beldum:'Metang or Metagross',blitzle:'Zebstrika',budew:'Roselia or Roserade holding a Rose Incense',
  cleffa:'Clefairy or Clefable',deino:'Zweilous or Hydreigon',golett:'Golurk',igglybuff:'Jigglypuff or Wigglytuff',
  larvesta:'Volcarona',larvitar:'Pupitar or Tyranitar',shuppet:'Banette',slakoth:'Vigoroth or Slaking',
  swinub:'Piloswine or Mamoswine',tympole:'Palpitoad or Seismitoad',vanillite:'Vanillish or Vanilluxe',wingull:'Pelipper'
 };
 const moveStoneEvolution=(rank,stage,initial,requirement,resource,level=0)=>({
  ...early(rank,initial.place,'evolution',stage+' · '+requirement),
  path:{stage,initial,requirement,resource,level},source:'unova-item-and-evolution'
 });
 const originalSwarms={
  "farfetchd":["Route 1", ""],
  "wynaut":["Route 2", ""],
  "volbeat":["Route 3", "Black"],
  "illumise":["Route 3", "White"],
  "hippopotas":["Route 4", ""],
  "smeargle":["Route 5", ""],
  "plusle":["Route 6", "Black"],
  "minun":["Route 6", "White"],
  "sentret":["Route 7", ""],
  "croagunk":["Route 8", ""],
  "houndour":["Route 9", "Black"],
  "poochyena":["Route 9", "White"],
  "tyrogue":["Route 10", ""],
  "shroomish":["Route 11", "Black"],
  "paras":["Route 11", "White"],
  "doduo":["Route 12", ""],
  "shuppet":["Route 13", ""],
  "yanma":["Route 14", ""],
  "mankey":["Route 15", ""],
  "pineco":["Route 16", ""],
  "exeggcute":["Route 18", ""],
 };
 const sequelSwarms={
  "farfetchd":["Route 1", ""],
  "volbeat":["Route 3", "Black 2"],
  "illumise":["Route 3", "White 2"],
  "natu":["Route 5", ""],
  "plusle":["Route 6", "Black 2"],
  "minun":["Route 6", "White 2"],
  "furret":["Route 7", ""],
  "quagsire":["Route 8", ""],
  "swalot":["Route 9", ""],
  "masquerain":["Route 11", ""],
  "doduo":["Route 12", ""],
  "swellow":["Route 13", ""],
  "fearow":["Route 15", ""],
  "pineco":["Route 16", ""],
  "hoppip":["Route 18", ""],
  "sudowoodo":["Route 20", "Black 2"],
  "mr-mime":["Route 20", "White 2"],
  "ariados":["Route 22", "Black 2"],
  "ledian":["Route 22", "White 2"],
  "hypno":["Dreamyard", ""],
  "hippowdon":["Desert Resort", ""],
  "slowpoke":["Abundant Shrine", ""],
  "cacturne":["Reversal Mountain", ""],
 };
 const whiteForestResidents={
  "pidgey":["grass", "Leo"],
  "nidoran-f":["grass", "Jacques"],
  "nidoran-m":["grass", "Ken"],
  "oddish":["grass", "Lynette"],
  "abra":["grass", "Collin"],
  "machop":["grass", "Ryder"],
  "bellsprout":["grass", "Piper"],
  "magnemite":["grass", "Marie"],
  "gastly":["grass", "Dave"],
  "rhyhorn":["grass", "Shane"],
  "porygon":["grass", "Herman"],
  "togepi":["grass", "Miki"],
  "mareep":["grass", "Pierce"],
  "hoppip":["grass", "Britney"],
  "elekid":["grass", "Robbie"],
  "magby":["grass", "Vincent"],
  "wurmple":["grass", "Silvia"],
  "lotad":["grass", "Ralph"],
  "seedot":["grass", "Miho"],
  "ralts":["grass", "Lena"],
  "slakoth":["grass", "Karenna"],
  "whismur":["grass", "Rosa"],
  "azurill":["grass", "Molly"],
  "aron":["grass", "Gene"],
  "trapinch":["grass", "Eliza"],
  "bagon":["grass", "Grace"],
  "starly":["grass", "Carlos"],
  "shinx":["grass", "Doug"],
  "budew":["grass", "Frederic"],
  "happiny":["grass", "Emi"],
  "wooper":["surf", "Lena, Frederic, Herman, Grace"],
  "surskit":["surf", "Leo, Silvia, Dave, Britney, Robbie, Miki, Lynette, Pierce, Gene, Piper, Miho, Shane, Ralph"],
  "corphish":["surf", "Vincent, Carlos, Ken, Emi"],
 };
 const originalUnovaTransfer=new Set([
  1,2,3,4,5,6,7,8,9,23,24,25,26,50,51,52,53,58,59,72,
  73,88,89,96,97,100,101,109,110,122,123,128,133,134,135,136,144,145,146,150,
  151,152,153,154,155,156,157,158,159,160,172,177,178,185,190,194,195,196,197,201,
  203,209,210,212,216,217,218,219,227,231,232,241,243,244,245,249,250,251,252,253,
  254,255,256,257,258,259,260,263,264,290,291,292,296,297,299,300,301,307,308,309,
  310,316,317,322,323,324,325,326,327,331,332,351,352,355,356,361,362,377,378,379,
  380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,412,413,414,417,
  422,423,424,427,428,431,432,434,435,438,439,441,442,443,444,445,451,452,455,459,
  460,470,471,476,477,478,480,481,482,483,484,485,486,487,488,489,490,491,492,493,
 ]);
 const sequelUnovaTransfer=new Set([
  1,2,3,4,5,6,7,8,9,16,17,18,23,24,25,26,43,44,45,46,
  47,50,51,66,67,68,69,70,71,72,73,74,75,76,77,78,92,93,94,100,
  101,102,103,104,105,106,107,115,123,124,128,137,144,145,146,150,151,152,153,154,
  155,156,157,158,159,160,172,182,200,201,212,218,219,228,229,233,234,235,236,237,
  238,241,243,244,245,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,
  264,265,266,267,268,269,290,291,292,293,294,295,324,355,356,358,361,362,382,383,
  384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,401,402,403,404,405,
  412,413,414,420,421,429,433,459,460,474,477,478,483,484,487,489,490,491,492,493,
  494,641,642,645,647,648,649,
 ]);
 const namedTransferEvidence={
  "Black 2":new Set(["beautifly", "beedrill", "bellossom", "bidoof", "blissey", "bonsly", "breloom", "butterfree", "cacnea", "cascoon", "caterpie", "chansey", "cherubi", "chingling", "cubone", "drowzee", "dustox", "electrike", "exeggutor", "exploud", "gallade", "gardevoir", "gastrodon", "gengar", "geodude", "gloom", "golem", "gulpin", "haunter", "hippopotas", "hitmonchan", "hitmonlee", "hitmontop", "honchkrow", "houndoom", "jumpluff", "kakuna", "kirlia", "kricketot", "ledyba", "lombre", "lotad", "loudred", "ludicolo", "luxio", "luxray", "machamp", "machoke", "makuhita", "masquerain", "meditite", "metapod", "mightyena", "mime-jr", "misdreavus", "mismagius", "munchlax", "murkrow", "nidoking", "nidoqueen", "nidorina", "nidorino", "parasect", "pidgeot", "pidgeotto", "ponyta", "porygon-z", "porygon2", "rhydon", "rhyperior", "salamence", "sentret", "shelgon", "shroomish", "silcoon", "skiploom", "slowbro", "slowking", "smoochum", "snorlax", "snubbull", "spearow", "spinarak", "staraptor", "staravia", "surskit", "taillow", "togekiss", "togetic", "venonat", "victreebel", "vileplume", "weedle", "weepinbell", "wooper", "wynaut"]),
  "White 2":new Set(["beautifly", "beedrill", "bellossom", "bidoof", "blissey", "bonsly", "breloom", "butterfree", "cacnea", "cascoon", "caterpie", "chansey", "cherubi", "chingling", "cubone", "drowzee", "dustox", "electrike", "exeggutor", "exploud", "gallade", "gardevoir", "gastrodon", "gengar", "geodude", "gloom", "golem", "gulpin", "haunter", "hippopotas", "hitmonchan", "hitmonlee", "hitmontop", "honchkrow", "houndoom", "jumpluff", "kakuna", "kirlia", "kricketot", "ledyba", "lombre", "lotad", "loudred", "ludicolo", "luxio", "luxray", "machamp", "machoke", "makuhita", "masquerain", "meditite", "metapod", "mightyena", "mime-jr", "misdreavus", "mismagius", "munchlax", "murkrow", "nidoking", "nidoqueen", "nidorina", "nidorino", "parasect", "pidgeot", "pidgeotto", "ponyta", "porygon-z", "porygon2", "rhydon", "rhyperior", "salamence", "sentret", "shelgon", "shroomish", "silcoon", "skiploom", "slowbro", "slowking", "smoochum", "snorlax", "snubbull", "spearow", "spinarak", "staraptor", "staravia", "surskit", "taillow", "togekiss", "togetic", "venonat", "victreebel", "vileplume", "weedle", "weepinbell", "wooper", "wynaut"]),
  "Black":new Set(["abra", "aggron", "aipom", "alakazam", "ampharos", "azumarill", "beautifly", "bellossom", "blissey", "bonsly", "butterfree", "cacnea", "cascoon", "caterpie", "chansey", "crawdaunt", "drowzee", "dustox", "electrike", "exploud", "flaaffy", "flygon", "gallade", "gardevoir", "gastrodon", "gengar", "gloom", "gulpin", "haunter", "jumpluff", "kadabra", "kirlia", "lairon", "lombre", "lotad", "loudred", "ludicolo", "luxio", "luxray", "machamp", "machoke", "magneton", "magnezone", "makuhita", "marill", "masquerain", "meditite", "metapod", "mightyena", "mime-jr", "misdreavus", "mismagius", "nidoking", "nidoqueen", "nidorina", "nidorino", "nuzleaf", "parasect", "pidgeot", "pidgeotto", "porygon-z", "porygon2", "rhydon", "rhyperior", "roselia", "roserade", "salamence", "seedot", "shelgon", "shiftry", "silcoon", "skiploom", "slaking", "snubbull", "staraptor", "staravia", "surskit", "togekiss", "togetic", "vibrava", "victreebel", "vigoroth", "vileplume", "weepinbell", "wooper"]),
  "White":new Set(["aipom", "beedrill", "bonsly", "breloom", "cacnea", "drowzee", "electrike", "gastrodon", "gulpin", "honchkrow", "houndoom", "kakuna", "makuhita", "meditite", "mime-jr", "murkrow", "shroomish", "snubbull", "weedle"]),
 };
 const documentedBreeding={
  "Black 2":{
   "abra":["Kadabra", "Alakazam"],
   "aipom":["Ambipom"],
   "beldum":["Metang", "Metagross"],
   "cleffa":["Clefairy", "Clefable"],
   "drifloon":["Drifblim"],
   "hoothoot":["Noctowl"],
   "igglybuff":["Jigglypuff", "Wigglytuff"],
   "larvitar":["Pupitar", "Tyranitar"],
   "seedot":["Nuzleaf", "Shiftry"],
   "swinub":["Piloswine", "Mamoswine"],
  },
  "White 2":{
   "abra":["Kadabra", "Alakazam"],
   "aipom":["Ambipom"],
   "beldum":["Metang", "Metagross"],
   "cleffa":["Clefairy", "Clefable"],
   "drifloon":["Drifblim"],
   "hoothoot":["Noctowl"],
   "igglybuff":["Jigglypuff", "Wigglytuff"],
   "larvitar":["Pupitar", "Tyranitar"],
   "seedot":["Nuzleaf", "Shiftry"],
   "swinub":["Piloswine", "Mamoswine"],
  },
  "Black":{
   "baltoy":["Claydol"],
   "beldum":["Metang", "Metagross"],
   "bidoof":["Bibarel"],
   "bronzor":["Bronzong"],
   "cherubi":["Cherrim"],
   "chingling":["Chimecho"],
   "cleffa":["Clefairy", "Clefable"],
   "cubone":["Marowak"],
   "drifloon":["Drifblim"],
   "geodude":["Graveler", "Golem"],
   "hoothoot":["Noctowl"],
   "igglybuff":["Jigglypuff", "Wigglytuff"],
   "kricketot":["Kricketune"],
   "larvitar":["Pupitar", "Tyranitar"],
   "ledyba":["Ledian"],
   "ponyta":["Rapidash"],
   "psyduck":["Golduck"],
   "rattata":["Raticate"],
   "sandshrew":["Sandslash"],
   "smoochum":["Jynx"],
   "spearow":["Fearow"],
   "spinarak":["Ariados"],
   "swablu":["Altaria"],
   "swinub":["Piloswine", "Mamoswine"],
   "taillow":["Swellow"],
   "venonat":["Venomoth"],
   "weedle":["Kakuna", "Beedrill"],
   "zubat":["Golbat", "Crobat"],
  },
  "White":{
   "baltoy":["Claydol"],
   "beldum":["Metang", "Metagross"],
   "bidoof":["Bibarel"],
   "bronzor":["Bronzong"],
   "caterpie":["Metapod", "Butterfree"],
   "cherubi":["Cherrim"],
   "chingling":["Chimecho"],
   "cleffa":["Clefairy", "Clefable"],
   "cubone":["Marowak"],
   "drifloon":["Drifblim"],
   "geodude":["Graveler", "Golem"],
   "hoothoot":["Noctowl"],
   "igglybuff":["Jigglypuff", "Wigglytuff"],
   "kricketot":["Kricketune"],
   "larvitar":["Pupitar", "Tyranitar"],
   "ledyba":["Ledian"],
   "ponyta":["Rapidash"],
   "psyduck":["Golduck"],
   "rattata":["Raticate"],
   "sandshrew":["Sandslash"],
   "smoochum":["Jynx"],
   "spearow":["Fearow"],
   "spinarak":["Ariados"],
   "swablu":["Altaria"],
   "swinub":["Piloswine", "Mamoswine"],
   "taillow":["Swellow"],
   "venonat":["Venomoth"],
   "zubat":["Golbat", "Crobat"],
  },
 };
 const lateIncense={
  azurill:'Sea Incense',wynaut:'Lax Incense',budew:'Rose Incense',chingling:'Pure Incense',happiny:'Luck Incense',
  'mime-jr':'Odd Incense',bonsly:'Rock Incense',mantyke:'Wave Incense',munchlax:'Full Incense'
 };
 const documentedEvolutions={
  exeggutor:['Exeggcute','Use a Leaf Stone','leaf-stone'],hitmonlee:['Tyrogue','Reach Lv 20 with Attack higher than Defense',null,20],
  hitmonchan:['Tyrogue','Reach Lv 20 with Defense higher than Attack',null,20],hitmontop:['Tyrogue','Reach Lv 20 with Attack equal to Defense',null,20],
  snorlax:['Munchlax','Level up with high friendship'],togetic:['Togepi','Level up with high friendship'],
  togekiss:['Togetic','Use a Shiny Stone','shiny-stone'],blissey:['Chansey','Level up with high friendship'],
  chansey:['Happiny','Level up during daylight while holding an Oval Stone'],nidoqueen:['Nidorina','Use a Moon Stone','moon-stone'],
  nidoking:['Nidorino','Use a Moon Stone','moon-stone'],vileplume:['Gloom','Use a Leaf Stone','leaf-stone'],
  victreebel:['Weepinbell','Use a Leaf Stone','leaf-stone'],bellossom:['Gloom','Use a Sun Stone','sun-stone'],
  kadabra:['Abra','Evolve at Lv 16',null,16],azumarill:['Marill','Evolve at Lv 18',null,18],
  gardevoir:['Kirlia','Evolve at Lv 30',null,30],marill:['Azurill','Level up with high friendship'],silcoon:['Wurmple','Reach Lv 7. The result depends on Wurmple’s internal value',null,7],
  cascoon:['Wurmple','Reach Lv 7. The result depends on Wurmple’s internal value',null,7],
  beautifly:['Silcoon','Reach Lv 10',null,10],dustox:['Cascoon','Reach Lv 10',null,10],
  ludicolo:['Lombre','Use a Water Stone','water-stone'],shiftry:['Nuzleaf','Use a Leaf Stone','leaf-stone'],
  roselia:['Budew','Level up with high friendship during daylight'],roserade:['Roselia','Use a Shiny Stone','shiny-stone'],
  gallade:['Kirlia','Use a Dawn Stone on a male Kirlia','dawn-stone'],lucario:['Riolu','Level up with high friendship during daylight'],
  lickilicky:['Lickitung','Level up while it knows Rollout'],yanmega:['Yanma','Level up while it knows Ancient Power'],
  magnezone:['Magneton','Level up in Chargestone Cave'],weavile:['Sneasel','Level up at night holding a Razor Claw','razor-claw']
 };
 function documentedUnovaAlternative(game,name,pack,seen=new Set()){
  if(seen.has(name))return null;
  const ancestry=new Set([...seen,name]);
  if(!pack?.mons||!['Black','White','Black 2','White 2'].includes(game))return null;
  const starters=new Set(['snivy','tepig','oshawott']);
  if(starters.has(name))return null;
  const nativeRoute=label=>{
   const key=label.toLowerCase().replaceAll(' ','-');
   const mon=pack.mons.find(row=>row[1]===key);
   if(!mon)return null;
   const found=lookup(game,key,pack.entries?.[mon[0]])||levelPath(game,mon[0],pack,[]);
   if(found?.confirmed)return found;
   const inherited=documentedUnovaAlternative(game,key,pack,ancestry);
   return inherited?.confirmed?inherited:null;
  };
  function breedRoute(parents,baby){
   const initial=parents.map(nativeRoute).filter(Boolean).sort((a,b)=>a.rank-b.rank)[0];
   if(!initial)return null;
   const sequel=game.endsWith(' 2');
   const incense=lateIncense[baby];
   const gate=sequel?'Enter the Hall of Fame to reach the Day Care.':'Help the Day-Care Man in Nimbasa City and obtain the Bike to unlock breeding.';
   return {...early(Math.max(initial.rank,sequel||incense?10:3),'Route 3 · Day Care','breeding',
    'Breed '+parents.join(' or ')+(incense?' with the compatible parent holding '+incense+' from Driftveil Market':'')+'. '+gate),
    source:'pokemondb-species-and-unova-day-care'};
  }
  const entry=documentedBreeding[game]?.[name];
  if(entry)return breedRoute(entry,name);
  if(!game.endsWith(' 2')||name==='kadabra'){
   const evo=documentedEvolutions[name];
   if(evo&&!namedTransferEvidence[game]?.has(name)){
    const [parent,condition,item,level]=evo,initial=nativeRoute(parent);
    if(initial){
     const earliestItem=item?{ 'leaf-stone':5,'moon-stone':3,'sun-stone':3,'water-stone':4,
      'shiny-stone':5,'dawn-stone':6,'razor-claw':10 }[item]||0:0;
     return moveStoneEvolution(Math.max(initial.rank,earliestItem),parent,initial,condition,item,level||0);
    }
   }
  }
  const tradeEvolutions={alakazam:'Kadabra',golem:'Graveler',machamp:'Machoke',gengar:'Haunter',
   porygon2:'Porygon holding an Up-Grade','porygon-z':'Porygon2 holding a Dubious Disc',
   rhyperior:'Rhydon holding a Protector',steelix:'Onix holding a Metal Coat',
   huntail:'Clamperl holding a Deep Sea Tooth',gorebyss:'Clamperl holding a Deep Sea Scale'};
  return tradeEvolutions[name]&&!namedTransferEvidence[game]?.has(name)?{kind:'trade',reason:'Trade '+tradeEvolutions[name]+' to evolve.',source:'pokemondb-species-and-evolution'}:null;
 }
 // Pair exclusions and opposite-edition origins checked by gen6-obtainability.py.
 const gen6TransferPairs={
  xy:new Set([19,20,52,53,109,110,137,151,152,153,154,155,156,157,158,159,160,200,201,233,234,243,244,245,249,250,251,252,253,254,255,256,257,258,259,260,287,288,289,343,344,349,350,351,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,401,402,420,421,427,428,429,431,432,456,457,474,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500,501,502,503,546,547,554,555,562,563,592,593,602,603,604,605,606,626,638,639,640,641,642,643,644,645,646,647,648,649]),
  ao:new Set([1,2,3,4,5,6,7,8,9,10,11,12,21,22,23,24,29,30,31,32,33,34,60,61,62,69,70,71,83,90,91,92,93,94,102,103,104,105,108,115,122,123,124,128,131,143,144,145,146,147,148,149,150,151,161,162,163,164,165,166,179,180,181,185,186,187,188,189,193,194,195,206,207,209,210,211,212,213,215,216,217,220,221,228,229,235,238,241,246,247,248,251,385,396,397,398,399,400,412,413,414,415,416,417,418,419,434,435,438,439,446,447,448,449,450,453,454,455,459,460,461,463,469,472,473,479,489,490,491,492,493,494,504,505,509,510,511,512,513,514,515,516,527,528,543,544,545,550,561,577,578,579,580,581,582,583,584,587,588,589,590,591,597,598,607,608,609,615,616,617,618,619,620,622,623,624,625,631,632,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,694,695,696,697,698,699,701,702,703,704,705,706,710,711,712,713,714,715,716,717,718,719]),
 };
 const gen6OppositeEdition={
  "X":new Set([138,139,140,141,690,691,717]),
  "Y":new Set([120,121,228,229,304,305,306,345,346,347,348,692,693,716]),
  "Omega Ruby":new Set([138,139,249,270,271,272,302,336,337,382,408,409,483,539,564,565,642,644,692,693]),
  "Alpha Sapphire":new Set([140,141,250,273,274,275,303,335,338,383,410,411,484,538,566,567,641,643,690,691]),
 };
 function transferOnly(game,id,name){
  if(isKalos(game)||isOras(game)){
   const idNumber=Number(id),kalos=isKalos(game);
   if(gen6MythicalGiftLevels[name]||name==='phione')return null;
   if(gen6OppositeEdition[game]?.has(idNumber)){
    const origin={X:'Y',Y:'X','Omega Ruby':'Alpha Sapphire','Alpha Sapphire':'Omega Ruby'}[game];
    return {kind:'trade',reason:'Obtain this Pokémon or its evolutionary line in Pokémon '+origin+'. It has no native origin in Pokémon '+game+'.',
     source:'gen6-exclusive-availability'};
   }
   if(!gen6TransferPairs[kalos?'xy':'ao'].has(idNumber))return null;
   return {kind:'trade',reason:'Trade from a compatible game that has this Pokémon, or transfer a compatible specimen from an earlier game.',
    source:kalos?'serebii-xy-transfer-catalog':'serebii-oras-transfer-catalog'};
  }
  const original=game==='Black'||game==='White';
  const sequel=game==='Black 2'||game==='White 2';
  const entries=original?originalUnovaTransfer:sequel?sequelUnovaTransfer:null;
  if(game==='Black'&&whiteForestResidents[name]){
   return {kind:'trade',reason:'This route uses the resident encounter table exclusive to White Forest in Pokémon White.',source:'white-forest-residents'};
  }
  if(namedTransferEvidence[game]?.has(name)){
   return {kind:'trade',reason:'The game-specific acquisition catalog lists trade or migration for this species.',source:'pokemondb-version-acquisition'};
  }
  if(!entries?.has(Number(id)))return null;
  return {kind:'trade',reason:'Transfer from a compatible game or use a supported historical tie-in. No native route is listed for this version pair.',
   source:original?'serebii-bw-transfer-catalog':'serebii-b2w2-transfer-catalog'};
 }
 const yancyTrades=new Set(['meowth','wobbuffet','ralts','shieldon','rhyhorn','shellos','mawile','spiritomb','snorlax','teddiursa','spinda','togepi']);
 const curtisTrades=new Set(['mankey','wobbuffet','ralts','cranidos','rhyhorn','shellos','sableye','spiritomb','snorlax','phanpy','spinda','togepi']);
 function droppedItemTrade(name){
  const yancy=yancyTrades.has(name),curtis=curtisTrades.has(name);
  if(!yancy&&!curtis)return null;
  const who=yancy&&curtis?'Yancy or Curtis':yancy?'Yancy (male player)':'Curtis (female player)';
  return {...early(10,'Nimbasa City','in-game trade','After the League, return the Dropped Item and complete the Xtransceiver calls and Ferris Wheel sequence. Trade any Pokémon to '+who+' for its daily offer.'),
   source:'serebii-b2w2-dropped-item-trades'};
 }
 function recentUnovaRoute(game,name){
  const sequel=game.endsWith(' 2');
  if(versionFamilies[game]?.includes(name))return {kind:'trade',reason:'Trade or transfer this family from a compatible game with a native route.'};
  if(sequel&&sequelEggFamilies[name]){
   return {...early(10,'Route 3 · Day Care','breeding','Breed '+sequelEggFamilies[name]+'. The Day Care opens after entering the Hall of Fame.'),
    source:'unova-day-care-and-species-catalog'};
  }
  if(['keldeo-ordinary','meloetta-aria','genesect'].includes(name)||sequel&&name==='victini'){
   return {kind:'event',reason:'Requires an official event Pokémon or transfer from a compatible game with the distribution.'};
  }
  if(sequel&&['tornadus-incarnate','thundurus-incarnate','landorus-incarnate'].includes(name)){
   return {kind:'event',reason:'Obtain the Therian Forme through Pokémon Dream Radar or trade. Use the Reveal Glass obtained at Abundant Shrine to change form.'};
  }
  const tradeEvolutions={conkeldurr:'Gurdurr',escavalier:'Karrablast for Shelmet',accelgor:'Shelmet for Karrablast'};
  if(tradeEvolutions[name])return {kind:'trade',reason:'Trade '+tradeEvolutions[name]+' to evolve.'};
  if(['electivire','magmortar'].includes(name)){
   const item=name==='electivire'?'Electirizer':'Magmarizer';
   return {kind:'trade',reason:'Trade '+(name==='electivire'?'Electabuzz':'Magmar')+' holding the '+item+'. '+
    (sequel?'A native copy is aboard the Plasma Frigate in '+(name==='electivire'?'White 2':'Black 2')+'; Join Avenue has an alternate source.':
     'Route 13 supplies the item in the postgame.')};
  }
  if(sequel&&['espeon','umbreon','leafeon','glaceon'].includes(name)){
   const requirements={espeon:'Level up with high friendship during the day',umbreon:'Level up with high friendship at night',
    leafeon:'Level up near the Moss Rock in postgame Pinwheel Forest',glaceon:'Level up near the Ice Rock in postgame Twist Mountain'};
   const requirement=requirements[name];
   return {...early(['leafeon','glaceon'].includes(name)?10:2,bw2.eevee.place,'evolution',requirement),
    path:{stage:'Eevee',initial:bw2.eevee,requirement},source:'unova-eevee-evolution'};
  }
  if(sequel&&name==='probopass'){
   const initial=early(5,'Chargestone Cave','walk','After Clay, reach the cave via Route 6.');
   return {...early(5,initial.place,'evolution','Level up Nosepass in Chargestone Cave.'),
    path:{stage:'Nosepass',initial,requirement:'Level up in Chargestone Cave'},source:'chargestone-cave'};
  }
  if(sequel&&name==='weavile'){
   const initial=early(8,'Giant Chasm','walk','Follow the Plasma Frigate story into Giant Chasm after Marlon.');
   return moveStoneEvolution(8,'Sneasel',initial,'Level up at night holding a Razor Claw (8 BP at the PWT or find it in Giant Chasm)','razor-claw');
  }
  if(!sequel&&name==='swoobat'){
   const initial=bw.woobat;
   return {...early(1,initial.place,'evolution','Raise Woobat’s friendship, then level it up.'),
    path:{stage:'Woobat',initial,requirement:'Level up with high friendship'},source:'woobat-evolution'};
  }
  if(name==='eelektross'){
   const initial=early(5,'Chargestone Cave','walk','Catch Tynamo in Chargestone Cave after Clay.');
   return moveStoneEvolution(5,'Tynamo',initial,'Evolve at Lv 39, then use a Thunder Stone from Chargestone Cave','thunder-stone',39);
  }
  if(name==='chandelure'){
   const initial=early(5,'Celestial Tower','walk','Catch Litwick in Celestial Tower.');
   return moveStoneEvolution(6,'Litwick',initial,'Evolve at Lv 41, then use a Dusk Stone from '+(sequel?'the Strange House':'Mistralton Cave with Surf'),'dusk-stone',41);
  }
  const monkey={simisage:['Pansage','Leaf Stone','leaf-stone'],simisear:['Pansear','Fire Stone','fire-stone'],simipour:['Panpour','Water Stone','water-stone']}[name];
  if(monkey){
   const initial=sequel?early(3,'Lostlorn Forest','grass-spots','Find the elemental monkeys in rustling grass.'):
    early(2,'Pinwheel Forest · Interior','grass-spots','Find the elemental monkeys in rustling grass. The Dreamyard gift depends on the starter.');
   const [stage,stone,resource]=monkey;
   const location=sequel?{simisage:'Lostlorn Forest',simisear:'Desert Resort',simipour:'Route 19 with Surf'}[name]:'Castelia City (one stone choice)';
   return moveStoneEvolution(sequel&&name==='simipour'?5:initial.rank,stage,initial,'Use a '+stone+' from '+location,resource);
  }
  if((game.startsWith('Black')&&name==='lilligant')||(game.startsWith('White')&&name==='whimsicott')){
   const initial=sequel?early(3,'Route 4','in-game trade','Trade the native plant Pokémon for its counterpart.'):
    early(2,'Nacrene City','in-game trade','Trade the native Pinwheel Forest Pokémon for its counterpart.');
   return moveStoneEvolution(3,name==='lilligant'?'Petilil':'Cottonee',initial,'Use a Sun Stone from Nimbasa City','sun-stone');
  }
  if(game==='White'&&['elekid','magby','budew','slakoth'].includes(name)){
   return {...early(10,'White Forest','walk','The matching White Forest resident must be present. Check the resident roster or recruit from a compatible game.'),
    source:'white-forest-residents'};
  }
  return null;
 }
 const kalosTrades={
  farfetchd:[0,'Santalune City',10,'Trade a Route 2 Bunnelby for Farfetch’d.'],
  steelix:[1,'Cyllage City Pokémon Center',20,'Trade a Luvdisc. The Old Rod from Ambrette Aquarium can catch one.'],
  bisharp:[7,'Snowbelle City',50,'Trade a Jigglypuff, which can be caught on Route 20.'],
  ralts:[10,'Café Soleil, Lumiose City',5,'After the League, trade any Pokémon to Diantha for Ralts holding Gardevoirite.']
 };
 function kalosAcquisition(game,name,encounters){
  const direct=land(game,encounters),entry=kalosTrades[name];
  if(!entry){
   const starter=gen6SpecialTrades.kalos[name];
   if(!starter||!encounters?.length||!['chespin','fennekin','froakie'].includes(name))return direct;
   const trade={...early(10,starter[0],'in-game trade',starter[2]),minLevel:starter[1],maxLevel:starter[1],
    conditional:true,source:'xy-shauna-postgame-trade'};
   return direct?{...direct,alternatives:[...(direct.alternatives||[]),trade]}:trade;
  }
  const [rank,place,level,note]=entry;
  const trade={...early(rank,place,'in-game trade',note),minLevel:level,maxLevel:level,source:'xy-fixed-in-game-trade'};
  return direct&&direct.rank<=rank?{...direct,alternatives:[trade]}:trade;
 }
 function lookup(game,name,encounters){
  if(isKalos(game)||isOras(game)){
   const normalized=(encounters||[]).map(row=>encounterDisplay(game,row,name)).filter(Boolean);
   const direct=isKalos(game)?kalosAcquisition(game,name,normalized):land(game,normalized,name);
   const fossil=gen6FossilRoute(game,name);
   if(!fossil)return direct;
   if(!direct)return fossil;
   return direct.rank<=fossil.rank?{...direct,alternatives:[...(direct.alternatives||[]),fossil]}:
    {...fossil,alternatives:[direct,...(direct.alternatives||[])]};
  }
  if(isKanto(game)){
   const yellow=game==='Yellow';
   const gifts={
    eevee:[2,'Celadon City · Mansion','Enter by the back door and take the single Eevee on the rooftop.'],
    lapras:[2,'Saffron City · Silph Co.','Give the gate guards a drink from Celadon. Defeat the rival on 7F, then speak to the employee.'],
    magikarp:[1,'Route 4 · Pokémon Center','Buy a Magikarp from the salesman before entering Mt. Moon for ₽500.'],
    hitmonlee:[2,'Saffron City · Fighting Dojo','Give a drink to enter Saffron, defeat the Karate Master and choose one gift fighter.'],
    hitmonchan:[2,'Saffron City · Fighting Dojo','Give a drink to enter Saffron, defeat the Karate Master and choose one gift fighter.']
   };
   if(yellow)Object.assign(gifts,{
    pikachu:[0,'Pallet Town','Professor Oak gives Pikachu at the start.'],
    bulbasaur:[1,'Cerulean City','Show Melanie a sufficiently happy starter Pikachu.'],
    charmander:[1,'Route 24','Cross Nugget Bridge, then speak to the trainer on Route 24.'],
    squirtle:[3,'Vermilion City','Defeat Lt. Surge, then speak to Officer Jenny.']
   });
   const direct=land(game,encounters);
   if(gifts[name]){
    const [rank,place,note]=gifts[name];
    if(direct&&direct.rank<rank)return direct;
    return {...early(rank,place,name==='magikarp'?'purchase':'gift',note),source:'rby-game-specific-gifts'};
   }
   const trades=yellow?{
    'mr-mime':[1,'Route 2','Clefairy','Approach through Diglett’s Cave from Vermilion.'],
    machamp:[2,'Routes 5–6 Underground Path','Cubone','The received Machoke evolves on arrival.'],
    parasect:[2,'Route 18','Tangela','Catch Tangela in the Yellow Safari Zone.'],
    rhydon:[3,'Cinnabar Island · Lab','Golduck'],dewgong:[3,'Cinnabar Island · Lab','Growlithe'],muk:[3,'Cinnabar Island · Lab','Kangaskhan']
   }:{
    'mr-mime':[1,'Route 2','Abra','Approach through Diglett’s Cave from Vermilion.'],
    'nidoran-f':[1,'Routes 5–6 Underground Path','Nidoran♂'],
    nidorina:[1,'Route 11','Nidorino'],
    farfetchd:[1,'Vermilion City','Spearow'],
    jynx:[2,'Cerulean City','Poliwhirl'],
    lickitung:[2,'Route 18','Slowbro'],
    seel:[3,'Cinnabar Island · Lab','Ponyta'],electrode:[3,'Cinnabar Island · Lab','Raichu'],tangela:[3,'Cinnabar Island · Lab','Venonat']
   };
   if(trades[name]){
    const [rank,place,partner,requirement]=trades[name];
    const trade={...early(rank,place,'in-game trade',['Trade '+partner+'.',requirement].filter(Boolean).join(' ')),source:'rby-in-game-trades'};
    return direct&&direct.rank<=rank?{...direct,alternatives:[trade]}:trade;
   }
   if(direct)return direct;
   if(encounters?.some(r=>r[0]==='celadon-city · prize-corner'&&r[1]==='gift')){
    return {...early(2,'Celadon City · Prize Corner','purchase','Get the Coin Case in Celadon and exchange Game Corner coins at the Prize Corner.'),source:'celadon-version-specific-prizes'};
   }
   if(['omanyte','kabuto','aerodactyl'].includes(name)){
    const part={omanyte:'Choose the Helix Fossil at Mt. Moon.',kabuto:'Choose the Dome Fossil at Mt. Moon.',
     aerodactyl:'Take the Old Amber from the back room of the Pewter Museum after obtaining Cut.'}[name];
    return {...early(3,'Cinnabar Island · Lab','fossil',part+' Surf to Cinnabar after Koga and revive the fossil.'),source:'rby-fossils'};
   }
   if(name==='mew')return {kind:'event',reason:'Official Red, Blue and Yellow acquisition requires a distribution or trade from a distribution.'};
   if(!yellow&&['bulbasaur','charmander','squirtle'].includes(name))return {kind:'tradePossible',reason:'Choose this starter at the beginning of the game. Other starter families require a trade.'};
   return null;
  }
  if(isJohto(game)){
   if(name==='snorlax')return {...early(10,'Vermilion City','pokeflute',
    'Restore the Power Plant, obtain the EXPN Card in Lavender Town and tune the Pokégear to the Poké Flute station by Snorlax.'),source:'vermilion-city'};
   if(name==='aerodactyl')return {...early(10,'Route 14','in-game trade','Trade Chansey to the NPC on Route 14 in postgame Kanto.'),source:'gsc-in-game-trades'};
   if(name==='porygon')return {...early(10,'Celadon City · Prize Corner','purchase',
    'Exchange '+(game==='Crystal'?'5,555':'9,999')+' coins at the postgame Celadon Prize Corner.'),source:'celadon-version-specific-prizes'};
   if(game==='Crystal'&&['pichu','cleffa','igglybuff','tyrogue','smoochum','elekid','magby'].includes(name)){
    return {...early(2,'Route 34 · Day Care','gift egg',
     'In the international release, take the one Odd Egg and hatch it. The species is random; breeding supplies alternatives.'),source:'crystal-odd-egg'};
   }
   if(name==='tyrogue')return {...early(8,'Mt. Mortar · B1F','gift',
    'Surf and use Waterfall with the Rising Badge, then defeat the Karate King. Keep an open party slot.'),source:'mt-mortar'};
   if((game==='Gold'&&name==='ekans')||(game==='Silver'&&name==='sandshrew')){
    return {...early(2,'Goldenrod City · Game Corner','purchase','Exchange 700 coins at the Goldenrod Game Corner.'),source:'goldenrod-version-specific-prizes'};
   }
   if(name==='unown')return {...early(0,'Ruins of Alph','walk','Solve the first sliding-panel puzzle in the accessible ruin above the entrance.'),source:'ruins-of-alph'};
   if(name==='lugia'){
    const rank=game==='Silver'?7:10;
    return {...early(rank,'Whirl Islands','static','Bring the Silver Wing from '+(game==='Silver'?'the Radio Tower Director after Team Rocket':'the man in postgame Pewter City')+'. Use Surf and Whirlpool to approach from the northeast island.'),source:'whirl-islands'};
   }
   if(name==='ho-oh'){
    const rank=game==='Gold'?7:10;
    const wing=game==='Crystal'?'Catch the three legendary beasts, enter the Hall of Fame and obtain the Rainbow Wing from the Sage.':
     'Bring the Rainbow Wing from '+(game==='Gold'?'the Radio Tower Director after Team Rocket.':'the man in postgame Pewter City.');
    return {...early(rank,'Bell Tower · Roof','static',wing),source:'bell-tower'};
   }
   if(game==='Crystal'&&name==='suicune')return {...early(7,'Bell Tower · 1F','static',
    'Free the Radio Tower to receive the Clear Bell, then meet the Sages and enter the tower.'),source:'bell-tower'};
   if(game==='Crystal'&&name==='remoraid')return {kind:'trade',reason:'Crystal has no native Remoraid fishing encounter. Trade from Gold or Silver.'};
   const gifts={
    togepi:[1,'Violet City','After defeating Falkner, take the Egg from Elm’s aide at the Pokémon Center and hatch it.','gift egg'],
    eevee:[3,'Goldenrod City · Bill’s House','Meet Bill in the Ecruteak Pokémon Center, then return to his home.','gift'],
    shuckle:[4,'Cianwood City · Mania’s House','Surf to Cianwood after Morty and talk to Mania.','gift'],
    dratini:[8,'Dragon’s Den','Complete Clair’s test in the Dragon Shrine and return for the gift.','gift']
   };
   const direct=land(game,encounters),gift=gifts[name];
   if(gift&&(name!=='dratini'||game==='Crystal')&&(!direct||direct.rank>=gift[0])){
    const [rank,place,note,method]=gift;
    return {...early(rank,place,method,note),source:'gsc-game-specific-gifts'};
   }
   if(direct)return direct;
   if(['chikorita','cyndaquil','totodile'].includes(name))return {kind:'tradePossible',reason:'Choose one starter from Professor Elm. The other families require a trade.'};
   if(name==='celebi'&&game==='Crystal')return {kind:'event',reason:'Requires the GS Ball through a supported official event or the Virtual Console post-League release.'};
   if(['raikou','entei'].includes(name)||name==='suicune'&&game!=='Crystal'){
    return {...early(3,'Johto · Roaming encounter','roaming-grass','Awaken the legendary Pokémon at the Burned Tower in Ecruteak, then track it through Johto.'),source:'burned-tower'};
   }
   return null;
  }
  const sequel=game==='Black 2'||game==='White 2';
  if(!sequel&&game!=='Black'&&game!=='White')return null;
  const verified=recentUnovaRoute(game,name);
  if(verified)return verified;
  const resident=game==='White'&&whiteForestResidents[name];
  if(sequel&&['glameow','purugly','stunky','skuntank'].includes(name)&&!encounters?.length){
   const quiet=['glameow','purugly'].includes(name);
   return {kind:'event',reason:'Requires the '+(quiet?'Quiet Hidden Grottoes (White 2)':'Noisy Hidden Grottoes (Black 2)')+
    ' Funfest Mission or a trade from its supported version.',source:'serebii-b2w2-special-grottos'};
  }
  if(resident&&!encounters?.some(row=>encounterRoute(game,row))){
   return {...early(10,'White Forest',resident[0]==='grass'?'walk':resident[0],
    'Requires '+resident[1]+' in the White Forest resident roster. '+(resident[0]==='surf'?'Requires Surf. ':'')+
    'Recruit a missing resident through compatible Entralink play.'),source:'white-forest-residents'};
  }
  if(sequel&&!encounters?.length){
   const trade=droppedItemTrade(name);
   if(trade)return trade;
  }
  const swarm=(sequel?sequelSwarms:originalSwarms)[name];
  if(swarm&&!(!swarm[1]||swarm[1]===game)&&!encounters?.length)
   return {kind:'trade',reason:'The documented swarm is exclusive to '+swarm[1]+'.'};
  if(swarm&&(!swarm[1]||swarm[1]===game)&&!encounters?.some(row=>encounterRoute(game,row))){
   return {...early(10,swarm[0],'swarm','Obtain the National Pokédex and check the current swarm on a route gate’s electronic board.'),
    source:sequel?'serebii-b2w2-swarms':'serebii-bw-swarms'};
  }
  if(sequel&&((name==='magby'&&game==='White 2')||(name==='elekid'&&game==='Black 2')))
   return {kind:'trade',reason:'Version-exclusive family'};
  if(!sequel){
   const storyDragon=game==='Black'?'reshiram':'zekrom';
   const roamer=game==='Black'?'tornadus-incarnate':'thundurus-incarnate';
   const statics={
    [storyDragon]:[9,'N’s Castle','Story encounter immediately after the Elite Four. If skipped with a full party and PC, catch it later at Dragonspiral Tower.'],
    [roamer]:[8,'Route 7','After the eighth badge, visit the house on Route 7 during the storm, then track it across Unova.'],
    'landorus-incarnate':[10,'Abundant Shrine','Requires Surf and both Tornadus and Thundurus in the party. At least one comes from the opposite version.'],
    volcarona:[10,'Relic Castle','Lowest chamber after defeating Ghetsis.'],
    cobalion:[6,'Mistralton Cave','Surf from Route 6, then reach the Guidance Chamber.'],
    terrakion:[8,'Victory Road','After encountering Cobalion, enter the Trial Chamber in Victory Road.'],
    virizion:[6,'Pinwheel Forest','After encountering Cobalion, visit the Rumination Field.'],
    kyurem:[10,'Giant Chasm','Reach the innermost cave in the postgame.'],
    musharna:[10,'Dreamyard','On Fridays in the postgame basement. This Musharna has Telepathy.']
   };
   if(statics[name]){
    const [rank,place,note]=statics[name];
    return {...early(rank,place,'static',note),source:'bw-location-and-static-guides'};
   }
   if(['reshiram','zekrom','tornadus-incarnate','thundurus-incarnate'].includes(name))return {kind:'trade',reason:'Native encounter is exclusive to the opposite version.'};
   if(name==='victini')return {kind:'event',reason:'Liberty Garden requires the distribution-only Liberty Pass.'};
   if(name==='zorua'||name==='zoroark')return {kind:'event',reason:name==='zorua'?'The Castelia City Zorua gift requires a distribution Celebi.':'The Lostlorn Forest encounter requires a distribution shiny Raikou, Entei or Suicune.'};
   if(name==='axew')return {...early(6,'Mistralton Cave','walk','Requires Surf to reach the cave from Route 6.'),source:'mistralton-cave'};
   if(name==='ducklett')return {...early(4,'Driftveil Drawbridge','bridge-spots','Check moving shadows after Elesa.'),source:'driftveil-drawbridge'};
   if(name==='swanna'){
    const initial=early(4,'Driftveil Drawbridge','bridge-spots','Check moving shadows after Elesa.');
    return {...early(4,initial.place,'evolution','Ducklett evolves at level 35.'),path:{stage:'Ducklett',initial,requirement:'Level 35'},source:'ducklett-evolution'};
   }
  }
  if(name==='leavanny'){
   return {...early(5,'Route 6','grass-spots','Check rustling grass, or evolve Swadloon with high friendship.'),source:'unova-route-6'};
  }
  if(!sequel&&name==='venomoth')return {...early(10,'Dreamyard','dark-grass','Enter the far side through the ruins after the story clear.'),source:'dreamyard'};
  if(!sequel&&regionalPlants[game]===name)return {...early(2,'Pinwheel Forest interior','walk','After the Nacrene Gym museum incident.'),source:'walkthrough-bw'};
  if(name==='rotom')return {...early(10,'Route 15','in-game trade','Trade a Ditto.'),source:'in-game-trades-gen5'};
  if(sequel&&['ambipom','alakazam'].includes(name)){
   return {...early(10,'Accumula Town','in-game trade',name==='ambipom'?'Trade Excadrill.':'Complete Diana’s first trade in Accumula Town, then trade Hippowdon.'),source:'in-game-trades-gen5'};
  }
  if(sequel&&name==='happiny')return {...early(10,'Nacrene City','gift egg','Receive the Egg from the Breeder in the west gate and hatch it.'),source:'nacrene-city'};
  if(!sequel&&name==='munchlax')return {...early(10,'Undella Town','in-game trade','In summer, trade a Cinccino.'),source:'in-game-trades-gen5'};
  const partner=game.startsWith('Black')?'petilil':'cottonee';
  if(name===partner){
   return {...early(sequel?3:2,sequel?'Route 4':'Nacrene City','in-game trade',
    'Trade a '+(partner==='petilil'?'Cottonee':'Petilil')+'.'),source:'in-game-trades-gen5'};
  }
  if(sequel&&name==='yamask')return {...early(3,'Relic Castle','walk','Use the entrance from Desert Resort.'),source:'relic-castle'};
  if(sequel&&sequelStatics[name]){
   const [rank,place,note]=sequelStatics[name];
   return {...early(rank,place,'static',note),source:'game-specific-location-static'};
  }
  if(sequel&&(name==='regice'||name==='registeel')){
   const ice=name==='regice',native=ice?game==='White 2':game==='Black 2',key=ice?'Iceberg Key':'Iron Key';
   return {...early(10,'Underground Ruins','static','Catch Regirock, then activate the '+key+' in Unova Link. '+(native?'Earn it in this version.':'Receive it through Key Link from the opposite version.')),source:'underground-ruins'};
  }
  if(sequel&&['latios','latias','zekrom','reshiram'].includes(name)){
   const eon=name==='latios'||name==='latias',blackExclusive=name==='latios'||name==='zekrom';
   if((game==='Black 2')!==blackExclusive)return {kind:'trade',reason:'Available through the opposite sequel version.'};
   return {...early(10,eon?'Dreamyard':'Dragonspiral Tower','static',eon?'Chase it through the ruins on the first visit.':'Defeat N in N’s Castle, then bring the stone to the tower summit.'),source:eon?'dreamyard':'dragonspiral-tower'};
  }
  if(sequel&&name==='kyurem')return {...early(10,'Giant Chasm · Cave','static','Catch the version’s dragon from Dragonspiral Tower, then return to the Giant Chasm.'),source:'giant-chasm'};
  if(sequel&&sequelReviewed[name])return {...sequelReviewed[name],source:'game-specific-location-encounter'};
  const stageRule=sequel&&sequelLevels[name==='darmanitan-standard'?'darmanitan':name];
  if(stageRule){
   const [stage,trigger]=stageRule;
   const initial=lookup(game,stage);
   if(initial?.kind==='trade')return initial;
   if(initial?.confirmed){
    const requirement=typeof trigger==='number'?'Level '+trigger:trigger;
    return {...early(initial.rank,initial.place,'evolution',title(stage)+' · '+requirement),
     path:{stage:title(stage),initial,requirement},source:'species-evolution'};
   }
  }
  if(sequel&&['gible','gabite','garchomp'].includes(name)){
   if(game==='White 2')return {kind:'trade',reason:'The Gible gift is exclusive to Black 2. Trade or transfer a Gible to evolve it in White 2.'};
   const gift=early(10,'Floccesy Town','gift','Defeat Benga in Black Tower, then visit Alder’s house.');
   if(name==='gible')return {...gift,source:'floccesy-town'};
   const requirement=name==='gabite'?'Level 24':'Gible → Gabite at Lv 24 → Garchomp at Lv 48';
   return {...early(10,'Floccesy Town','evolution',gift.note+' '+requirement+'.'),path:{stage:'Gible',initial:gift,requirement},source:'floccesy-town'};
  }
  if(sequel&&['baltoy','claydol'].includes(name)){
   const initial=early(5,'Relic Castle · Volcarona’s chamber','walk','Enter Relic Passage from the Pokémon World Tournament after Clay.');
   return name==='baltoy'?{...initial,source:'relic-castle'}:{...early(5,initial.place,'evolution','Baltoy evolves at Lv 36.'),path:{stage:'Baltoy',initial,requirement:'Level 36'},source:'relic-castle'};
  }
  if(sequel&&name==='golurk')return {...early(9,'Victory Road · Cave','walk','Lv 48–50 in the cave after Route 23.'),source:'victory-road-b2w2'};
  if(!sequel&&name==='golurk'){
   const initial=early(6,'Dragonspiral Tower','walk','Golett on 1F and 2F after Brycen.');
   return {...early(6,initial.place,'evolution','Golett evolves at Lv 43.'),path:{stage:'Golett',initial,requirement:'Level 43'},source:'dragonspiral-tower'};
  }
  if(sequel&&name==='starmie'){
   const initial=early(6,'Undella Town','surf','Requires Surf and access through Reversal Mountain.');
   return {...early(6,'Undella Town','surf-spots','Requires Surf. Starmie appears in rippling water.'),
    path:{stage:'Staryu',initial,requirement:'Water Stone (Route 19 with Surf, after Clay)',alternative:'Surf in rippling water at Undella Town'},
    source:'undella-town-and-route-19'};
  }
  if(sequel&&name==='golduck'){
   const initial=bw2.psyduck;
   return {...early(0,initial.place,'evolution','Psyduck evolves at Lv 33. Train it before relying on Golduck for an early Gym.'),path:{stage:'Psyduck',initial,requirement:'Level 33',alternative:'Catch Golduck on Route 11 after Skyla'},source:'floccesy-ranch-and-route-11'};
  }
  if(fossils[name])return {...early(10,'Twist Mountain → Nacrene Museum','fossil',
   fossils[name]+' · Random daily fossil after receiving the National Pokédex.'),source:'twist-mountain'};
  if(sequel&&name==='deerling')return {...early(5,'Route 6 Season Research Lab','gift','Level 30 with Serene Grace.'),source:'unova-route-6'};
  if(sequel&&((name==='mandibuzz'&&game==='Black 2')||(name==='braviary'&&game==='White 2'))){
   return {...early(3,'Route 4','static',name==='mandibuzz'?'Thursday · Weak Armor.':'Monday · Defiant.'),source:'unova-route-4'};
  }
  if(name==='conkeldurr'||(!sequel&&name==='gigalith'))return {kind:'trade',reason:name==='gigalith'?'Trade Boldore':'Trade Gurdurr'};
  if(sequel&&name==='gigalith')return {...early(5,'Route 7','in-game trade','Trade a Lostlorn Forest Emolga to the Hiker, or trade-evolve Boldore.'),source:'unova-route-7'};
  if(sequel&&name==='gliscor')return {...early(6,'Route 11','grass-spots','Catch Gliscor in rustling grass, or evolve Route 11 Gligar at night holding a Razor Fang (8 BP at PWT/Subway).'),path:{stage:'Gligar',initial:early(6,'Route 11','walk'),requirement:'Level up at night holding Razor Fang (8 BP at PWT/Subway)',alternative:'Gliscor in rustling grass on Route 11'},source:'route-11-and-razor-fang'};
  if(['tirtouga','archen'].includes(name)){
   const fossil=name==='tirtouga'?'Cover Fossil':'Plume Fossil';
   return {...early(sequel?10:3,sequel?'Nacrene Museum':'Relic Castle → Nacrene Museum','fossil',fossil+(sequel?' · One guaranteed museum choice. Join Avenue’s Antique Shop can yield additional fossils.':' · One fossil choice per save.')),source:sequel?'walkthrough-b2w2':'walkthrough-bw'};
  }
  const specific=sequel&&sequelConditions[name];
  if(specific){
   const [stage,rank,requirement]=specific;
   return {...early(rank,bw2[stage].place,'evolution',title(stage)+' → '+title(name)+' · '+requirement),path:{stage:title(stage),initial:bw2[stage],requirement},source:'bulbapedia-stones-and-evolution'};
  }
  const records=sequel?bw2:bw;
  if(records[name])return {...records[name],source:sequel?'walkthrough-b2w2':'walkthrough-bw'};
  const rule=levels[name]||conditions[name],parent=rule&&records[rule[0]];
  const direct=land(game,encounters);
  if(!parent||direct&&direct.rank<parent.rank)return direct;
  return {kind:typeof rule[1]==='number'?'timed':'partial',confirmed:typeof rule[1]==='number',rank:parent.rank,place:parent.place,method:'evolution',
   note:title(rule[0])+' available earlier · '+(typeof rule[1]==='number'?'Evolves at Lv '+rule[1]:rule[1]),path:{stage:title(rule[0]),initial:parent,requirement:typeof rule[1]==='number'?'Level '+rule[1]:rule[1]},source:'pokedb-evolution'};
 }
 const kantoMachineLocations={
  tm01:"Mt. Moon, Celadon Department Store · ₽3,000",
  tm02:"Rocket Hideout, Celadon Department Store · ₽2,000",
  tm03:"Silph Co.",
  tm04:"Route 4",
  tm05:"Victory Road, Celadon Department Store · ₽3,000",
  tm06:"Prize for defeating Fuchsia Gym Leader Koga",
  tm07:"Rocket Hideout, Celadon Department Store · ₽2,000",
  tm08:"S.S. Anne",
  tm09:"Silph Co., Celadon Department Store · ₽3,000",
  tm10:"Rocket Hideout",
  tm11:"Prize for defeating Cerulean Gym Leader Misty",
  tm12:"Mt. Moon",
  tm13:"Celadon Department Store roof",
  tm14:"Pokémon Mansion",
  tm15:"Rocket Game Corner · 5,500 Game Corner coins",
  tm16:"Route 12",
  tm17:"Victory Road, Celadon Department Store · ₽3,000",
  tm18:"Celadon Department Store",
  tm19:"Route 25",
  tm20:"Route 15",
  tm21:"Prize for defeating Celadon Gym Leader Erika",
  tm22:"Pokémon Mansion",
  tm23:"Rocket Game Corner · 3,300 Game Corner coins",
  tm24:"Prize for defeating Vermilion Gym Leader Lt. Surge",
  tm25:"Kanto Power Plant",
  tm26:"Silph Co.",
  tm27:"Prize for defeating Viridian Gym Leader Giovanni",
  tm28:"Cerulean City",
  tm29:"Saffron City",
  tm30:"Route 9",
  tm31:"Saffron City",
  tm32:"Safari Zone, Celadon Department Store · ₽1,000",
  tm33:"Kanto Power Plant, Celadon Department Store · ₽1,000",
  tm34:"Prize for defeating Pewter Gym Leader Brock",
  tm35:"Pokémon Lab",
  tm36:"Silph Co.",
  tm37:"Safari Zone, Celadon Department Store · ₽2,000",
  tm38:"Prize for defeating Cinnabar Gym Leader Blaine",
  tm39:"Route 12",
  tm40:"Safari Zone",
  tm41:"Celadon City",
  tm42:"Viridian City",
  tm43:"Victory Road",
  tm44:"S.S. Anne",
  tm45:"Route 24",
  tm46:"Prize for defeating Saffron Gym Leader Sabrina",
  tm47:"Victory Road",
  tm48:"Celadon Department Store roof",
  tm49:"Celadon Department Store roof",
  tm50:"Rocket Game Corner · 7,700 Game Corner coins",
  hm01:"S.S. Anne · Cascade Badge required for field use",
  hm02:"Route 16 · Thunder Badge required for field use",
  hm03:"Safari Zone · Soul Badge required for field use",
  hm04:"Fuchsia City · Rainbow Badge required for field use",
  hm05:"Route 2 · Boulder Badge required for field use",
 };
 const johtoMachineLocations={
  tm01:"Prize for defeating Chuck",
  tm02:"Ilex Forest, Goldenrod Department Store · ₽2,000",
  tm03:"Celadon Mansion",
  tm04:"Route 35",
  tm05:"Route 32",
  tm06:"Prize for defeating Janine",
  tm07:"Kanto Power Plant",
  tm08:"Route 36, Goldenrod Department Store · ₽1,000",
  tm09:"Traded Abra from Generation I",
  tm10:"Lake of Rage, Celadon Department Store · ₽3,000",
  tm11:"Goldenrod Radio Tower, Celadon Department Store · ₽2,000",
  tm12:"Route 34",
  tm13:"Moomoo Farm, Dark Cave",
  tm14:"Goldenrod Game Corner · 5,500 Game Corner coins",
  tm15:"Celadon Game Corner · 7,500 Game Corner coins",
  tm16:"Prize for defeating Pryce",
  tm17:"Celadon Department Store · ₽3,000",
  tm18:"Slowpoke Well, Celadon Department Store · ₽2,000",
  tm19:"Prize for defeating Erika",
  tm20:"Burned Tower",
  tm21:"Goldenrod Department Store",
  tm22:"Route 27",
  tm23:"Prize for defeating Jasmine",
  tm24:"Prize for defeating Clair",
  tm25:"Goldenrod Game Corner · 5,500 Game Corner coins",
  tm26:"Victory Road",
  tm27:"Goldenrod Department Store",
  tm28:"National Park",
  tm29:"Saffron City, Celadon Game Corner · 3,500 Game Corner coins",
  tm30:"Prize for defeating Morty",
  tm31:"Prize for defeating Falkner",
  tm32:"Celadon Game Corner · 1,500 Game Corner coins",
  tm33:"Goldenrod Department Store, Traded Krabby Horsea Goldeen and Staryu from Generation I · ₽3,000",
  tm34:"Olivine Lighthouse",
  tm35:"Goldenrod Department Store basement",
  tm36:"Route 43",
  tm37:"Route 27, Celadon Department Store · ₽2,000",
  tm38:"Goldenrod Game Corner · 5,500 Game Corner coins",
  tm39:"Union Cave",
  tm40:"Mt. Mortar",
  tm41:"Goldenrod Department Store · ₽3,000",
  tm42:"Viridian City",
  tm43:"Lake of Rage, Traded Nidoran♀ and Nidoran♂ from Generation I",
  tm44:"Ice Path",
  tm45:"Prize for defeating Whitney",
  tm46:"Team Rocket HQ",
  tm47:"Route 28, Rock Tunnel",
  tm48:"Goldenrod Department Store · ₽3,000",
  tm49:"Prize for defeating Bugsy",
  tm50:"Route 31 after delivering Randy’s mail",
  hm01:"Ilex Forest · Hive Badge required for field use",
  hm02:"Cianwood City · Storm Badge required for field use",
  hm03:"Ecruteak City · Fog Badge required for field use",
  hm04:"Olivine City · Plain Badge required for field use",
  hm05:"Sprout Tower · Zephyr Badge required for field use",
  hm06:"Team Rocket HQ · Glacier Badge required for field use",
  hm07:"Ice Path · Rising Badge required for field use",
 };
 const johtoMoveWindows={
  'dynamic-punch':[5,'Defeat Chuck in Cianwood.'],
  headbutt:[2,'Speak to the Headbutt tutor in Ilex Forest.'],
  curse:[10,'Speak to the NPC in the Celadon Mansion at night.'],
  rollout:[2,'Reach Route 35 after Ilex Forest.'],
  roar:[2,'Use Cut to reach the man on the north ledge of Route 32.'],
  snore:[3,'Feed seven Berries to Moomoo at the farm on Route 39. There is another copy in Dark Cave.'],
  'rain-dance':[4,'Use Surf and Strength in the lower Slowpoke Well. Another copy is for sale in postgame Celadon.'],
  endure:[3,'Use Strength to reach the northeastern basement of Burned Tower after Whitney.'],
  'sleep-talk':[7,'Use the Basement Key to reach the Radio Director in the Goldenrod warehouse during the takeover.'],
  'sludge-bomb':[4,'Clear the Mahogany Rocket Hideout, then speak to the guard in the Route 43 toll building.'],
  sandstorm:[8,'Show the woman on Route 27 a high-friendship lead after crossing Tohjo Falls.'],
  'defense-curl':[4,'Reach the raised platform in the center of Mt. Mortar.'],
  'dream-eater':[10,'Speak to the sleeping man in Viridian after using Cut or Surf.'],
  detect:[3,'Use Cut to reach the northeastern path beside the Lake of Rage.'],
  thief:[4,'Enter the southwestern B2F room of the Mahogany Rocket Hideout.'],
  'steel-wing':[10,'Find a copy in Rock Tunnel. Another is available from the celebrity on Route 28.'],
  toxic:[10,'Defeat Janine in postgame Fuchsia.'],
  'zap-cannon':[10,'Return the Machine Part to the postgame Power Plant manager.'],
  'rock-smash':[3,'Move Sudowoodo and talk to the man on Route 36.'],
  'psych-up':[null,'Requires a Generation I Abra through the Time Capsule.'],
  'hidden-power':[3,'Get the TM at the Lake of Rage.'],
  'sunny-day':[7,'Receive it at the Radio Tower after the Rocket takeover.'],
  'sweet-scent':[2,'Speak to the attendant in the Ilex Forest gate to Route 34.'],
  blizzard:[2,'5,500 coins in Goldenrod.'],thunder:[2,'5,500 coins in Goldenrod.'],
  'fire-blast':[2,'5,500 coins in Goldenrod.'],
  'hyper-beam':[10,'7,500 coins in Celadon.'],
  'icy-wind':[5,'Defeat Pryce in Mahogany after clearing Team Rocket’s hideout.'],
  protect:[10,'Purchase at the Celadon Department Store.'],
  'giga-drain':[10,'Defeat Erika in postgame Celadon.'],
  frustration:[2,'Visit the Goldenrod Department Store on Sunday with a low-friendship lead.'],
  return:[2,'Visit the Goldenrod Department Store on Sunday with a high-friendship lead.'],
  'solar-beam':[8,'Explore Route 27 using Surf and Waterfall after Clair.'],
  'iron-tail':[5,'Deliver the SecretPotion and defeat Jasmine in Olivine.'],
  'dragon-breath':[8,'Complete Clair’s Dragon’s Den challenge.'],
  earthquake:[8,'Pass through Victory Road after collecting eight Johto badges.'],
  dig:[2,'Look behind the fence in the National Park.'],
  psychic:[10,'Visit Mr. Psychic in Saffron or exchange 3,500 coins in Celadon.'],
  'shadow-ball':[4,'Defeat Morty in Ecruteak.'],
  'mud-slap':[1,'Defeat Falkner in Violet.'],
  'double-team':[10,'Exchange 1,500 coins in Celadon.'],
  'ice-punch':[2,'Purchase at the Goldenrod Department Store.'],
  'thunder-punch':[2,'Purchase at the Goldenrod Department Store.'],
  'fire-punch':[2,'Purchase at the Goldenrod Department Store.'],
  swagger:[3,'Climb the Olivine Lighthouse.'],swift:[1,'Explore Union Cave.'],
  rest:[7,'Pass through Ice Path after freeing the Radio Tower.'],
  attract:[3,'Defeat Whitney in Goldenrod.'],
  'fury-cutter':[2,'Defeat Bugsy in Azalea.'],
  nightmare:[2,'Take Randy’s mail from the Route 35 gate to the man on Route 31.'],
  cut:[2,'Rescue the Farfetch’d in Ilex Forest. The Hive Badge is required for field use.'],
  fly:[5,'Defeat Chuck, then speak to his wife in Cianwood.'],
  surf:[3,'Defeat the Kimono Girls. The Fog Badge is required for field use.'],
  strength:[3,'Speak to a sailor at the Olivine Café. The Plain Badge is required for field use.'],
  flash:[0,'Defeat the elder in Sprout Tower. The Zephyr Badge is required for field use.'],
  whirlpool:[4,'Clear the Rocket Hideout in Mahogany. The Glacier Badge is required for field use.'],
  waterfall:[7,'Find it in Ice Path. The Rising Badge is required for field use.']
 };
 function johtoMoveTiming(game,name,methods){
  if(!isJohto(game))return null;
  const machine=methods.some(m=>m[0]==='machine')?johtoMoveWindows[name]:null;
  const tutor=game==='Crystal'&&methods.some(m=>m[0]==='tutor')&&['ice-beam','thunderbolt','flamethrower'].includes(name)?
   [10,'Goldenrod Game Corner tutor on Wednesday or Saturday after the League. Requires the Coin Case and 4,000 coins.']:null;
  const known=[machine,tutor].filter(Boolean);
  const ranks=known.map(row=>row[0]).filter(rank=>rank!=null);
  return known.length?{rank:ranks.length?Math.min(...ranks):null,requirements:known.map(row=>row[1]),text:known.map(row=>row[1]).join(' / ')}:null;
 }
 // X/Y share these machine sources. Field-use badges are separate from item acquisition.
 const kalosMachineLocations={
  hm01:'Parfum Palace · palace garden · Bug Badge for field use',
  hm02:'Coumarine City · Professor Sycamore at the monorail station · Plant Badge for field use',
  hm03:'Shalour City · Serena or Calem after leaving the Tower of Mastery · Rumble Badge for field use',
  hm04:'Cyllage City · Grant near the cycling track · Cliff Badge for field use',
  hm05:'Route 19 · Shauna after the rival battles · Iceberg Badge for field use',
  tm01:'Route 5 · skate rail',
  tm02:'Victory Road · Waterfall',
  tm03:'Victory Road',
  tm04:'Anistar Gym · defeat Olympia',
  tm05:'Battle Maison · 24 BP · postgame',
  tm06:'Route 14 · gift east of the haunted house',
  tm07:'Shalour City Poké Mart · ₽50,000',
  tm08:'Snowbelle City · houses north of the Pokémon Center',
  tm09:'Route 6 · eastern grass path',
  tm10:'Anistar City · southeast house',
  tm11:'Lumiose City · South Boulevard Poké Mart · ₽50,000',
  tm12:'Lysandre Labs · Team Flare grunt',
  tm13:'Snowbelle Gym · defeat Wulfric',
  tm14:'Anistar City Poké Mart · ₽70,000',
  tm15:'Anistar City Poké Mart · ₽90,000',
  tm16:'Kiloude City Poké Mart · ₽30,000 · postgame',
  tm17:'Parfum Palace · balcony butler',
  tm18:'Lumiose City · South Boulevard Poké Mart · ₽50,000',
  tm19:'Route 8 · Surf',
  tm20:'Shalour City Poké Mart · ₽30,000',
  tm21:'Connecting Cave · Cyllage City side',
  tm22:'Route 21 · Strength puzzle',
  tm23:'Battle Maison · 32 BP · postgame',
  tm24:'Lumiose Gym · defeat Clemont',
  tm25:'Anistar City Poké Mart · ₽70,000',
  tm26:'Route 22 · lower section · Surf, Waterfall and Strength · Iceberg Badge',
  tm27:'Lumiose City gate · Dexio',
  tm28:'Shalour City Poké Mart · ₽10,000',
  tm29:'Pokémon Village · Waterfall',
  tm30:'Terminus Cave',
  tm31:'Terminus Cave',
  tm32:'Anistar City Pokémon Center · 4 a.m.–11 a.m.',
  tm33:'Kiloude City Poké Mart · ₽30,000 · postgame',
  tm34:'Battle Maison · 32 BP · postgame',
  tm35:'Anistar City Pokémon Center · 11 a.m.–6 p.m.',
  tm36:'Route 19',
  tm37:'Shalour City Poké Mart · ₽50,000',
  tm38:'Anistar City Poké Mart · ₽70,000',
  tm39:'Cyllage Gym · defeat Grant',
  tm40:'Connecting Cave · Cyllage City side',
  tm41:'Laverre City',
  tm42:'Dendemille Town · house near the windmill',
  tm43:'Kalos Power Plant · worker gift',
  tm44:'Hotel Cyllage · first floor',
  tm45:'Route 12 · Baa de Mer Ranch',
  tm46:'Camphrier Town · eastern house',
  tm47:'Tower of Mastery · fourth floor',
  tm48:'Battle Maison · 16 BP · postgame',
  tm49:'Hotel Richissime · fifth floor',
  tm50:'Kiloude City Poké Mart · ₽80,000 · postgame',
  tm51:'Battle Maison · 32 BP · postgame',
  tm52:'Anistar City Poké Mart · ₽70,000',
  tm53:'Route 20 · near Pokémon Village',
  tm54:'Lumiose City · Sycamore Pokémon Lab',
  tm55:'Couriway Town · hotel quiz',
  tm56:'Lost Hotel',
  tm57:'Route 13',
  tm58:'Kiloude City · western house · postgame',
  tm59:'Battle Maison · 16 BP · postgame',
  tm60:'Battle Maison · 24 BP · postgame',
  tm61:'Route 14',
  tm62:'Coumarine City · TM quiz',
  tm63:'Coumarine City · TM quiz',
  tm64:'Battle Maison · 48 BP · postgame',
  tm65:'Glittering Cave',
  tm66:'Geosenge Town Pokémon Center',
  tm67:'Battle Maison · 48 BP · postgame',
  tm68:'Kiloude City Poké Mart · ₽90,000 · postgame',
  tm69:'Route 11 · Cut',
  tm70:'Reflection Cave · Tierno',
  tm71:'Frost Cavern',
  tm72:'Battle Maison · 48 BP · postgame',
  tm73:'Route 10 · Strength puzzle',
  tm74:'Reflection Cave · B2F',
  tm75:'Lumiose City · South Boulevard Poké Mart · ₽10,000',
  tm76:'Lumiose City · South Boulevard Poké Mart · ₽10,000',
  tm77:'Anistar City Pokémon Center · 6 p.m.–8 p.m.',
  tm78:'Lumiose City · South Boulevard Poké Mart · ₽10,000',
  tm79:'Frost Cavern · ice puzzle',
  tm80:'Couriway Town',
  tm81:'Azure Bay',
  tm82:'Lumiose Museum · first floor',
  tm83:'Santalune Gym · defeat Viola',
  tm84:'Shalour City Poké Mart · ₽10,000',
  tm85:'Battle Maison · 48 BP · postgame',
  tm86:'Coumarine Gym · defeat Ramos',
  tm87:'Battle Maison · 24 BP · postgame',
  tm88:'Hotel Cyllage · first floor',
  tm89:'Couriway Town · train tracks',
  tm90:'Anistar City Pokémon Center · 8 p.m.–4 a.m.',
  tm91:'Kiloude City · eastern house · postgame',
  tm92:'Coumarine City · TM quiz',
  tm93:'Kiloude City Poké Mart · ₽50,000 · postgame',
  tm94:'Ambrette Town · no badge required for field use',
  tm95:'Lost Hotel',
  tm96:'Hotel Ambrette',
  tm97:'Route 15',
  tm98:'Shalour Gym · defeat Korrina',
  tm99:'Laverre Gym · defeat Valerie',
  tm100:'Coumarine City · TM quiz'
 };
 const orasMachineLocations={
  hm01:"Rustboro City · Cutter’s house · Stone Badge for field use",
  hm02:"Route 119 · win the rival battle · Feather Badge for field use",
  hm03:"Petalburg City · Wally’s father after defeating Norman · Balance Badge for field use",
  hm04:"Route 112 · Brendan or May · Heat Badge for field use",
  hm05:"Sootopolis Gym · defeat Wallace · Rain Badge for field use",
  hm06:"Mauville City · receive from Wally’s uncle · Dynamo Badge for field use",
  hm07:"Mossdeep City · Steven after the Gym · Mind Badge for field use",
  tm01:"Slateport City",
  tm02:"Meteor Falls",
  tm03:"Pacifidlog Town",
  tm04:"Mossdeep Gym · defeat Tate and Liza",
  tm05:"Route 114",
  tm06:"Fiery Path",
  tm07:"Shoal Cave",
  tm08:"Dewford Gym · defeat Brawly",
  tm09:"Mauville City Poké Mart",
  tm10:"Fortree City",
  tm100:"Slateport City",
  tm11:"Scorched Slab",
  tm12:"Trick House",
  tm13:"Sea Mauville",
  tm14:"Lilycove Department Store",
  tm15:"Lilycove Department Store",
  tm16:"Lilycove Department Store",
  tm17:"Lilycove Department Store",
  tm18:"Sea Mauville",
  tm19:"Fortree Gym · defeat Winona",
  tm20:"Lilycove Department Store",
  tm21:"Pacifidlog Town",
  tm22:"Safari Zone",
  tm23:"Fallarbor Town",
  tm24:"New Mauville sidequest · Wattson",
  tm25:"Lilycove Department Store",
  tm26:"Seafloor Cavern",
  tm27:"Pacifidlog Town",
  tm28:"Route 114",
  tm29:"Ever Grande City",
  tm30:"Mt. Pyre",
  tm31:"Sootopolis City",
  tm32:"Route 113",
  tm33:"Lilycove Department Store",
  tm34:"Route 132",
  tm35:"Victory Road",
  tm36:"Dewford Town",
  tm37:"Route 111",
  tm38:"Lilycove Department Store",
  tm39:"Rustboro Gym · defeat Roxanne",
  tm40:"Mauville City Poké Mart",
  tm41:"Slateport City",
  tm42:"Mauville City Poké Mart",
  tm43:"Jagged Pass",
  tm44:"Lilycove City",
  tm45:"Verdanturf Town",
  tm46:"Slateport City",
  tm47:"Mauville City Poké Mart",
  tm48:"Mauville City",
  tm49:"Route 104",
  tm50:"Lavaridge Gym · defeat Flannery",
  tm51:"Granite Cave",
  tm52:"Lilycove Department Store",
  tm53:"Safari Zone",
  tm54:"Rustboro City Poké Mart",
  tm55:"Seafloor Cavern",
  tm56:"Pacifidlog Town",
  tm57:"Mauville City Poké Mart",
  tm58:"Mauville City Poké Mart",
  tm59:"Mt. Chimney",
  tm60:"Mossdeep City",
  tm61:"Mt. Pyre",
  tm62:"Route 119",
  tm63:"S.S. Tidal",
  tm64:"Sky Pillar",
  tm65:"Granite Cave",
  tm66:"Mirage Island · south of Route 134",
  tm67:"Petalburg Gym · defeat Norman",
  tm68:"Lilycove Department Store",
  tm69:"Jagged Pass",
  tm70:"Granite Cave",
  tm71:"Lilycove Department Store",
  tm72:"Mauville Gym · defeat Wattson",
  tm73:"Slateport City",
  tm74:"Mirage Forest · north of Route 111",
  tm75:"Lavaridge Town",
  tm76:"Slateport City",
  tm77:"Route 133",
  tm78:"Mauville City Poké Mart",
  tm79:"Shoal Cave",
  tm80:"Route 134",
  tm81:"Victory Road",
  tm82:"Mauville City Poké Mart",
  tm83:"Sootopolis City",
  tm84:"Mirage Mountain · north of Lilycove City",
  tm85:"Safari Zone",
  tm86:"Fortree City",
  tm87:"Battle Resort · complete the Delta Episode",
  tm88:"Lilycove City",
  tm89:"Mauville City",
  tm90:"Mirage Island · south of Pacifidlog Town",
  tm91:"Mirage Island · north of Route 125",
  tm92:"Trick House",
  tm93:"Safari Zone",
  tm94:"Route 111",
  tm95:"Mirage Cave · north of Fallarbor Town",
  tm96:"Fiery Path",
  tm98:"Mauville City Poké Mart",
  tm99:"Route 123"
 };
 function machineLocation(game,item){
  if(isOras(game)){
   if(item==='tm97')return game==='Omega Ruby'?'Team Magma Hideout':'Team Aqua Hideout';
   return orasMachineLocations[item]||null;
  }
  if(isKalos(game))return kalosMachineLocations[item]||null;
  if(isKanto(game))return kantoMachineLocations[item]||null;
  if(isJohto(game))return johtoMachineLocations[item]||null;
  const groups={
   Ruby:'ruby-sapphire',Sapphire:'ruby-sapphire',FireRed:'firered-leafgreen',LeafGreen:'firered-leafgreen',
   Diamond:'diamond-pearl',Pearl:'diamond-pearl',HeartGold:'heartgold-soulsilver',SoulSilver:'heartgold-soulsilver',
   Sun:'sun-moon',Moon:'sun-moon','Ultra Sun':'ultra-sun-ultra-moon','Ultra Moon':'ultra-sun-ultra-moon',
   Sword:'sword-shield',Shield:'sword-shield','Brilliant Diamond':'brilliant-diamond-and-shining-pearl',
   'Shining Pearl':'brilliant-diamond-and-shining-pearl',Scarlet:'scarlet-violet',Violet:'scarlet-violet'
  };
  const entry=globalThis.takDexMachineLocationsV71?.locations[groups[game]]?.[item]||null;
  if(entry&&game==='Moon')return entry.replace('Lake of the Sunne','Lake of the Moone');
  return entry;
 }
 // Kanto's repeatable shop and Game Corner machines are excluded.
 const kantoSingleUse=new Set([
  'swords-dance','whirlwind','toxic','body-slam','double-edge','bubble-beam','water-gun','ice-beam',
  'blizzard','pay-day','counter','seismic-toss','rage','mega-drain','solar-beam','thunderbolt',
  'thunder','earthquake','fissure','dig','psychic','teleport','mimic','bide',
  'metronome','self-destruct','fire-blast','swift','skull-bash','soft-boiled','dream-eater','sky-attack',
  'rest','thunder-wave','psywave','explosion','rock-slide','tri-attack',
 ]);
 const johtoSingleUse=new Set(['dynamic-punch','curse','rollout','roar','toxic','zap-cannon','sweet-scent','icy-wind',
  'giga-drain','endure','solar-beam','iron-tail','dragon-breath','earthquake','dig','shadow-ball','mud-slap','swagger','sleep-talk',
  'sludge-bomb','swift','defense-curl','dream-eater','rest','attract','thief','fury-cutter','nightmare']);
 function limitedMachine(game,name){
  if(['Red','Blue','Yellow'].includes(game))return kantoSingleUse.has(name);
  if(isJohto(game))return johtoSingleUse.has(name);
  if(['FireRed','LeafGreen'].includes(game))return name==='earthquake';
  return false;
 }
 // Build routes from the version's audited acquisition records and encounter index.
 function linkTradeSource(game,id,name,record){
  if(!['Black','White','Black 2','White 2'].includes(game)||id>649||record?.kind==='event')return null;
  // Restrict trade to verified donors: a normal Unova species, a native route,
  // or an existing game-specific migration record for a standard species.
  if(!(id>=495&&id<=646||
     record?.confirmed||transferOnly(game,id,name)))return null;
  const unlock=game.endsWith(' 2')?'Receive the C-Gear from Bianca after Aspertia Gym':
   'Receive the C-Gear from Fennel after Striaton Gym';
  return {kind:'link-trade',confirmed:true,conditional:true,rank:1,method:'link trade',
   note:unlock+' · Requires a local Generation V partner who already owns this Pokémon',source:'gen5-local-trade-c-gear'};
 }
 function routeEvidence(route,deadline,level=Infinity){
  if(!route||!route.initial.confirmed||route.steps.some(step=>step.verified===false))return 'unknown';
  if(route.conditional)return 'conditional';
  if(route.initial.kind==='owned'&&!route.steps.length)return 'within';
  if(!Number.isFinite(route.rank)||deadline==null)return 'unknown';
  const trained=route.initial.kind==='owned'?route.initial.minLevel||0:0;
  return route.rank>deadline||route.steps.some(step=>step.level>Math.max(level,trained))?'late':'within';
 }
 function selectPlannerRoute(routes,id,startId,deadline=Infinity,cap=Infinity){
  const scoped=startId==null?routes:routes.filter(route=>route.startId===Number(startId));
  const exact=scoped.find(route=>route.id===id);
  if(exact||/^\d+\|(?:link trade|trade or transfer)\|/.test(id||''))return exact;
  return scoped.find(route=>routeEvidence(route,deadline,cap)==='within')||scoped[0];
 }
 function plannerRoutes(game,target,pack,owned=[],resolve=lookup,{intent=false,claimedChoices={}}={}){
  if(!pack?.mons||!target?.id)return [];
  const rows=new Map();
  let cursor=Number(target.id);
  while(cursor&&!rows.has(cursor)){
   const row=pack.mons.find(entry=>entry[0]===cursor);
   if(!row)break;
   rows.set(cursor,row);
   cursor=Number(row[4]);
  }
  if(!rows.has(Number(target.id)))return [];
  const chain=[...rows.values()].reverse();
  const audited=chain.map(([id,name])=>resolve(game,name,pack.entries?.[id],id));
  const direct=(row,record)=>{
   const [id,name]=row;
   const included=[record,...(record?.alternatives||[])].filter(r=>r?.confirmed&&!r.path&&
    !['evolution','breeding'].includes(r.method));
   const area=place=>String(place||'').split(' · ')[0].toLowerCase();
   const encounters=(pack.entries?.[id]||[]).filter(()=>!record||!['trade','event'].includes(record.kind))
    .map(row=>encounterDisplay(game,row,name)).filter(Boolean)
    .map(e=>{
     const place=placeName(e[0],game);
     const fallback=!e[4]?.length&&included.find(r=>r.method===e[1]&&area(r.place)===area(place));
     const safari=isKalos(game)&&e[0].startsWith('friend-safari · ')&&conditionalEncounterNote(game,e,name);
     const route=safari?{...early(10,place,e[1],safari),conditional:true,source:'xy-friend-safari'}:
      encounterRoute(game,e,name)||fallback;
     return route&&{...route,place:e[1]==='fossil'?route.place:place,minLevel:e[2],maxLevel:e[3],conditions:e[4]||[]};
    }).filter(Boolean);
   const special=included.filter(r=>!encounters.some(e=>area(e.place)===area(r.place)&&e.method===r.method&&e.rank===r.rank));
   return [...encounters,...special];
  };
  const routes=[];
  for(const [start,row] of chain.entries()){
   const [id,name]=row,record=audited[start];
   const onward=chain.slice(start+1);
   const steps=onward.map(([nextId,nextName],i)=>{
    const note=audited[start+i+1]?.path;
    const previous=chain[start+i]?.[1];
    if(pack.gen6Evolutions){
     const step=gen6EvolutionStep(game,pack,nextId,{intent});
     if(!step||step.parent!=null&&step.parent!==chain[start+i]?.[0])return null;
     const {parent,...edge}=step;
     return {id:nextId,name:nextName,...edge};
    }
    const level=auditedLevelEvolutions[nextId]||0;
    const sourceStage=note?.stage?.toLowerCase().replaceAll(' ','-');
    const rule=nextId===604&&previous==='eelektrik'&&sourceStage==='tynamo'?{...note,requirement:'Use a Thunder Stone from Chargestone Cave'}:
     nextId===169&&previous==='golbat'&&sourceStage==='zubat'?{...note,requirement:'Level up with high friendship'}:
     sourceStage===previous?note:null;
    const stone=nextId===38&&['Black','White','Black 2','White 2'].includes(game);
    const requirement=level?'Level '+level:rule?.requirement||(stone?'Use a Fire Stone':'');
    const resource=rule?evolutionItem({path:rule}):stone?'fire-stone':null;
    const friendship=/^(?:Level up with |High )?friendship(?: during the day| at night)?$/i.test(requirement);
    const trade=audited[start+i+1];
    const tradeStep=trade?.kind==='trade'&&new RegExp('^Trade '+title(previous).replace(/[^a-z -]/gi,'')+'(?: |\\.)','i').test(trade.reason||'');
    if(!requirement&&tradeStep)return {id:nextId,name:nextName,requirement:trade.reason,level:0,rank:null,conditional:true};
    return requirement?{id:nextId,name:nextName,requirement,level,resource,
     rank:rule&&!level&&!friendship?audited[start+i+1]?.rank||0:stone?game.endsWith(' 2')?3:1:0}:
     intent?{id:nextId,name:nextName,requirement:'Evolution requirement unverified',level:null,rank:null,verified:false}:null;
   });
   if(steps.includes(null))continue;
   const sources=direct(row,record);
   const traded=linkTradeSource(game,id,name,record);
   if(traded)sources.push(traded);
   const transfer=transferOnly(game,id,name);
   if(!traded&&transfer?.kind==='trade')sources.push({kind:'transfer',confirmed:true,conditional:true,rank:null,
    method:'trade or transfer',note:transfer.reason,source:transfer.source});
   if(intent&&!sources.length)sources.push({kind:'unverified',confirmed:false,rank:null});
   for(const p of owned.filter(p=>Number(p?.id)===id)){
    sources.push({kind:'owned',confirmed:true,rank:0,method:'already owned',minLevel:p.level,member:p.saveStats?.identity??p.saveStats?.pid??''});
   }
   for(const source of sources){
    const claimed=source.choice&&claimedChoices[source.choice];
    const ids=Array.isArray(claimed)?claimed:claimed==null?[]:[claimed];
    const conflict=ids.some(chosen=>Number(chosen)!==id);
    const initial=conflict?{...source,conditional:true,note:source.note+' Another choice is allocated in this plan; use a documented alternate route or a donor.'}:source;
    const key=initial.kind==='owned'?[id,'owned',initial.member??''].join('|'):
     [id,initial.method||'unverified',initial.place||'',initial.minLevel||0,initial.maxLevel||0,...(initial.conditions||[])].join('|');
    if(routes.some(r=>r.id===key))continue;
    const ranks=[initial.rank,...steps.map(step=>step.rank)];
    const rank=ranks.every(Number.isFinite)?Math.max(...ranks):null;
    const conditional=!!(initial.conditional||steps.some(step=>step.conditional));
    const verified=initial.confirmed&&steps.every(step=>step.verified!==false);
    routes.push({...initial,id:key,rank,startId:id,startName:name,initial,steps,conditional,
     kind:initial.kind==='owned'&&!steps.length?'owned':verified?'timed':'unknown',
     confirmed:verified,
     path:steps.length?{stage:title(name),initial,requirement:steps.map(step=>step.requirement).join(' → '),level:steps.at(-1).level}:undefined});
   }
  }
  const order=route=>route.initial.kind==='owned'&&route.confirmed&&!route.conditional?0:
   {within:1,conditional:2,unknown:3}[routeEvidence(route,Infinity)];
  return routes.sort((a,b)=>order(a)-order(b)||(a.rank??Infinity)-(b.rank??Infinity)||
   a.steps.length-b.steps.length||(a.initial.minLevel||0)-(b.initial.minLevel||0)||a.id.localeCompare(b.id));
 }
 function moveReminder(game){
  if(isOras(game))return {rank:3,place:'Fallarbor Town',
   text:'Move Reminder · Fallarbor Town · One Heart Scale · Use Rock Smash after earning the Dynamo Badge to reach Route 113'};
  if(isKalos(game))return {rank:6,place:'Dendemille Town',
   text:'Move Reminder · Dendemille Town · One Heart Scale · Clear the Poké Ball Factory and cross Route 15'};
  if(!['Black','White','Black 2','White 2'].includes(game))return null;
  const sequel=game.endsWith(' 2'),place=sequel?'Pokémon World Tournament':'Mistralton City';
  const gate=sequel?'After Clay, visit the kiosks south of Driftveil City':'After Clay, reach Mistralton through Chargestone Cave';
  return {rank:5,place,text:'Move Reminder · '+place+' · One Heart Scale · '+gate};
 }
 function evolutionTrainingLevel(id){return auditedLevelEvolutions[id]||1;}
 function scheduleEvolutionMoves(stages,start,cap,choices){
  const selected=[];
  function compatible(){
   let level=start;
   for(const [stage,evolvesAt] of stages.entries()){
    const moves=selected.filter(route=>route.stage===stage);
    if(moves.some(route=>route.at&&route.at<level))return false;
    level=Math.max(level,evolvesAt,...moves.map(route=>route.at||route.minimum||1));
    if(level>cap)return false;
   }
   return true;
  }
  function choose(i){
   if(!compatible())return false;
   if(i===choices.length)return true;
   for(const route of choices[i]){
    selected.push(route);
    if(choose(i+1))return true;
    selected.pop();
   }
   return false;
  }
  return choose(0)?selected:null;
 }
 // Guaranteed local copies are lower bounds. Random drops and purchases are separate routes.
 const unovaItemSources={
  'fire-stone':{name:'Fire Stone',original:[3],sequel:[3,6],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[3,'3 BP at the Battle Subway after the entrance battle']},
  'water-stone':{name:'Water Stone',original:[4],sequel:[5,10],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[3,'3 BP at the Battle Subway after the entrance battle']},
  'leaf-stone':{name:'Leaf Stone',original:[5],sequel:[3,5],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[3,'3 BP at the Battle Subway after the entrance battle']},
  'thunder-stone':{name:'Thunder Stone',original:[5,7],sequel:[3,5],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[3,'3 BP at the Battle Subway after the entrance battle']},
  'sun-stone':{name:'Sun Stone',original:[3],sequel:[3,5],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[5,'dust clouds in Chargestone Cave or later caves']},
  'dusk-stone':{name:'Dusk Stone',original:[6,8],sequel:[6,9,10],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[5,'dust clouds in Chargestone Cave or later caves']},
  'razor-claw':{name:'Razor Claw',original:[10],sequel:[8],renewableOriginal:[3,'48 BP at the Battle Subway'],
   renewableSequel:[3,'8 BP at the Battle Subway after the entrance battle']},
  'razor-fang':{name:'Razor Fang',original:[10],sequel:[6],renewableOriginal:[3,'48 BP at the Battle Subway'],
   renewableSequel:[3,'8 BP at the Battle Subway after the entrance battle']},
  'moon-stone':{name:'Moon Stone',original:[2,6],sequel:[5,8],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[5,'dust clouds in Chargestone Cave']},
  'dawn-stone':{name:'Dawn Stone',original:[8],sequel:[10,10,10],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[5,'dust clouds in Chargestone Cave']},
  'shiny-stone':{name:'Shiny Stone',original:[5,6],sequel:[5,6,10,10],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[5,'dust clouds in Chargestone Cave']},
  'oval-stone':{name:'Oval Stone',original:[10],sequel:[],renewableOriginal:[1,'dust clouds in Wellspring Cave'],
   renewableSequel:[5,'dust clouds in Chargestone Cave']},
  'metal-coat':{name:'Metal Coat',original:[6],sequel:[5,10],renewableOriginal:[10,'the Route 13 treasure hunter or wild holders'],
   renewableSequel:[1,'wild Magnemite holding a Metal Coat']},
  'kings-rock':{name:'King’s Rock',original:[6],sequel:[10,10],renewableOriginal:[0,'Pickup with a Pokémon at Lv 11–30'],
   renewableSequel:[0,'Pickup with a Pokémon at Lv 11–30']},
  protector:{name:'Protector',original:[10],sequel:[10],renewableOriginal:[10,'the Route 13 treasure hunter'],
   renewableSequel:[3,'a developed Join Avenue Antique Shop']},
  'up-grade':{name:'Up-Grade',original:[10],sequel:[10,10],renewableOriginal:[10,'the Route 13 treasure hunter'],
   renewableSequel:[3,'a developed Join Avenue Antique Shop']},
  'dubious-disc':{name:'Dubious Disc',original:[6],sequel:[10],renewableOriginal:[10,'the Route 13 treasure hunter'],
   renewableSequel:[3,'a developed Join Avenue Antique Shop']},
  electirizer:{name:'Electirizer',original:[10],sequel:{'White 2':[8]},renewableOriginal:[10,'the Route 13 treasure hunter'],
   renewableSequel:[3,'a developed Join Avenue Antique Shop']},
  magmarizer:{name:'Magmarizer',original:[],sequel:{'Black 2':[8]},renewableOriginal:[10,'the Route 13 treasure hunter'],
   renewableSequel:[3,'a developed Join Avenue Antique Shop']},
  'deep-sea-tooth':{name:'Deep Sea Tooth',original:[6],sequel:[],renewableOriginal:[6,'wild Red-Striped Basculin holding the item'],
   renewableSequel:[3,'a developed Join Avenue Antique Shop or a wild holder']},
  'deep-sea-scale':{name:'Deep Sea Scale',original:[10],sequel:[],renewableOriginal:[6,'wild Blue-Striped Basculin holding the item'],
   renewableSequel:[3,'a developed Join Avenue Antique Shop or a wild holder']}
 };
 function evolutionItem(timing){
  const path=timing?.path;
  if(path?.resource)return path.resource;
  const text=(path?.requirement||(timing?.kind==='trade'?timing.reason:'')||'').toLowerCase().replace(/['’]/g,'').replace(/-/g,' ');
  return Object.keys(unovaItemSources).find(key=>text.includes(key.replaceAll('-',' ')));
 }
 function resourceBudget(game,deadline,claims){
  if(!['Black','White','Black 2','White 2'].includes(game))return [];
  const sequel=game.endsWith(' 2'),counted=new Map();
  for(const claim of claims){
   if(!unovaItemSources[claim.item])continue;
   if(!counted.has(claim.item))counted.set(claim.item,[]);
   counted.get(claim.item).push(claim);
  }
  return [...counted].map(([item,members])=>{
   const source=unovaItemSources[item];
   const stock=sequel?source.sequel:source.original;
   const local=Array.isArray(stock)?stock:stock[game]||[];
   const guaranteed=local.filter(rank=>rank<=deadline).length;
   const route=sequel?source.renewableSequel:source.renewableOriginal,renewable=route&&route[0]<=deadline?route[1]:'';
   const projected=members.filter(m=>m.projected).length;
   const sources=[...new Set(members.map(member=>member.source).filter(Boolean))];
   return {item:source.name,...(sources.length?{sources}:{}),members:members.map(m=>m.member),guaranteed,renewable,
    ...(local.length?{earliestRank:Math.min(...local)}:{}),
    ...(projected?{projected}:{}),shortfall:Math.max(0,members.length-projected-guaranteed)};
  });
 }
 function limitedSpecies(game,rank){
  const gen1=['Red','Blue','Yellow'].includes(game);
  const remakes=['FireRed','LeafGreen'].includes(game);
  const unova=['Black','White','Black 2','White 2'].includes(game);
  const rules=[];
  if(gen1||remakes){
   rules.push({name:'Helix or Dome Fossil',species:[138,140],
    alternative:'Choose one fossil in Mt. Moon. Use a traded Pokémon for the other family.'});
   if(gen1||rank<10){
    rules.push({name:'Celadon Eevee gift',species:[133],alternative:remakes?'Trade another Eevee or breed after unlocking the Four Island Day Care.':'Trade for a second Eevee or its evolution.'});
    rules.push({name:'Fighting Dojo gift',species:[106,107],alternative:remakes?'Trade for the other fighter or breed Tyrogue after unlocking the Four Island Day Care.':'Use a trade to obtain the other fighter.'});
   }
  }
  if(game==='Crystal')rules.push({name:'Crystal Odd Egg',species:[172,173,174,236,238,239,240],renewable:true,
   alternative:'The Odd Egg hatches one random Pokémon. Use breeding or another documented route for additional families.'});
  if(unova){
   const renewable=game.endsWith(' 2');
   rules.push({name:'Unova starter choice',species:[495,498,501],
    alternative:'Only one family is available from the starter gift. Trade for another starter family.'});
   rules.push({name:'Cover or Plume Fossil',species:[564,566],renewable,
    alternative:renewable?'One guaranteed museum choice. Try the Join Avenue Antique Shop or trade for the other fossil.':
     'The local choice gives one of these fossil families. Trade for the other.'});
  }
  if(['Ruby','Sapphire','Omega Ruby','Alpha Sapphire'].includes(game)||game==='Emerald'&&rank<10){
   rules.push({name:'Root or Claw Fossil',species:[345,347],
    alternative:game==='Emerald'?'Find the other fossil in the Desert Underpass after the League.':'Trade for the other fossil family.'});
  }
  return rules;
 }
 // Map gym symbols link to the existing first-challenge trainer presets.
 const kalosMapGyms=[
  ['Santalune Gym','Viola','Bug Badge'],['Cyllage Gym','Grant','Cliff Badge'],
  ['Shalour Gym','Korrina','Rumble Badge'],['Coumarine Gym','Ramos','Plant Badge'],
  ['Lumiose Gym','Clemont','Voltage Badge'],['Laverre Gym','Valerie','Fairy Badge'],
  ['Anistar Gym','Olympia','Psychic Badge'],['Snowbelle Gym','Wulfric','Iceberg Badge'],
 ];
 const orasMapGyms=[
  ['Rustboro Gym','Roxanne','Stone Badge'],['Dewford Gym','Brawly','Knuckle Badge'],
  ['Mauville Gym','Wattson','Dynamo Badge'],['Lavaridge Gym','Flannery','Heat Badge'],
  ['Petalburg Gym','Norman','Balance Badge'],['Fortree Gym','Winona','Feather Badge'],
  ['Mossdeep Gym','Tate & Liza','Mind Badge'],['Sootopolis Gym','Wallace','Rain Badge'],
 ];
 function mapGyms(game){return isKalos(game)?kalosMapGyms:isOras(game)?orasMapGyms:[];}
 const kalosMapServices=[
  ['Name Rater','Camphrier Town','Inside the Pokémon Center.','service','rename nickname'],
  ['Massage','Cyllage City','House next to the Pokémon Center. One Pokémon per day.','service','friendship happiness'],
  ['Move Deleter','Dendemille Town','In the house northeast of the Pokémon Center.','service','forget remove hm'],
  ['Hidden Power Checker','Anistar City','In the southeast house. The same NPC gives TM10.','npc','hidden power tm10'],
  ['Old Rod','Ambrette Town','Receive it from the fisherman at the Aquarium.','npc','fishing aquarium'],
  ['Good Rod','Coumarine City','Receive it at the marina.','npc','fishing marina'],
  ['Incense Shop','Coumarine City','Buy any of the nine breeding incenses for ₽9,600 each at the marina. Reach the city from Route 12 after the Rumble Badge.','service','breeding egg incense'],
  ['Super Rod','Route 16','Receive it in the Fishing Shack.','npc','fishing shack'],
  ['Friend Safari','Kiloude City','Postgame. The train from Lumiose City requires the TMV Pass.','service','friend safari hidden ability'],
  ['Pokémon Day Care','Route 7','Leave compatible Pokémon together here to receive Eggs.','service','day care breeding egg nursery'],
  ['Fossil Lab','Ambrette Town','Restore compatible fossils at the Fossil Lab.','service','fossil revival restore'],
  ['Korrina’s Lucario','Tower of Mastery','After the Mega Evolution battle, receive her Lucario holding Lucarionite.','npc','gift lucario mega stone'],
  ['Pokémon Breeder · Lapras','Route 12','After the Rumble Badge, receive a level 30 Lapras.','npc','gift lapras'],
  ['Light Ball','Santalune Forest','Wild Pikachu may hold one (5%). Give it to a parent when breeding to hatch a Pichu with Volt Tackle.','item','pikachu light ball volt tackle breeding'],
  ...['Camphrier Town','Ambrette Town','Cyllage City','Geosenge Town','Coumarine City','Couriway Town'].map(place=>
   ['Hotel trades',place,'Check the visiting guests. On the fourth conversation, the Hiker trades Magikarp for Gyarados and the Maid trades Eevee for any Pokémon.','service','traveling guest hiker maid hotel magikarp eevee']),
 ];
 const orasMapServices=[
  ['Pokéblock Kit','Slateport City','After delivering the Devon Parts, try to leave toward Route 110. Lisia gives the kit and a Contest Pass.','item','beauty pokeblock evolution contest milotic'],
  ['Name Rater','Slateport City','In the house northwest of the Pokémon Center.','service','rename nickname'],
  ['Incense Shop','Slateport City','Find the incense vendor on the right side of Slateport Market. Deliver Steven’s Letter before sailing to Slateport.','service','breeding egg incense'],
  ['Massage','Mauville City','Ground-floor shopping area. One Pokémon per day.','service','friendship happiness'],
  ['Move Deleter','Lilycove City','In the northern part of the city.','service','forget remove hm'],
  ['Hidden Power Checker','Fortree City','Second house from the left in the top row. This house also offers TM10.','npc','hidden power tm10'],
  ['Old Rod','Dewford Town','Receive it from the fisherman east of the Gym.','npc','fishing'],
  ['Good Rod','Route 118','Receive it from the fisherman on the eastern shore.','npc','fishing'],
  ['Super Rod','Mossdeep City','Receive it from the fisherman in the house east of the Gym.','npc','fishing'],
  ['Shell Bell','Shoal Cave','Give the man at the entrance four Shoal Salts from low tide and four Shoal Shells from high tide.','service','shoal salt shoal shell'],
  ['Ice Rock','Shoal Cave','Reach the Ice Room at low tide and level up Eevee nearby to evolve it into Glaceon.','landmark','ice room glaceon evolution'],
  ['Pokémon Day Care','Route 117','Leave compatible Pokémon together here to receive Eggs.','service','day care breeding egg nursery'],
  ['Pokémon Day Care Annex','Battle Resort','Postgame. After the Delta Episode, visit the resort. This Day Care holds Pokémon separately from Route 117.','service','day care breeding egg nursery'],
  ['Steven’s Beldum','Mossdeep City','Complete the Delta Episode and check the Poké Ball in Steven’s house. Beldum holds an Iron Plate.','npc','gift beldum steven iron plate'],
  ['Camerupt and Sharpedo gifts','Battle Resort','After the Delta Episode, visit the former grunts in the northeast house. Leave and re-enter for both gifts.','npc','gift camerupt sharpedo passho wacan'],
  ['Hot Springs gift Eggs','Lavaridge Town','Receive Wynaut near the hot springs. Return after the Cave of Origin story for Togepi.','npc','gift egg wynaut togepi hot springs'],
  ['Light Ball','Route 120','Find it at the north edge of the southernmost long grass patch.','item','pikachu light ball volt tackle breeding'],
 ];
 // Fixed Maison opponents cross-checked by gen6-maison.py.
 const gen6MaisonParties=[
  ["Nita","Single","Normal",[{"name":"purugly","level":50,"item":"big-root","moves":["hypnosis","dream-eater","shadow-ball","round"],"nature":"modest","evs":[0,0,0,252,0,252],"stats":[138,84,76,118,71,156]},{"name":"wigglytuff","level":50,"item":"shell-bell","moves":["disarming-voice","round","focus-blast","thunderbolt"],"nature":"modest","evs":[252,0,0,252,0,0],"stats":[239,73,57,141,62,57]},{"name":"grumpig","level":50,"item":"wise-glasses","moves":["psychic","shadow-ball","power-gem","energy-ball"],"nature":"modest","evs":[0,0,0,252,0,252],"stats":[147,51,77,147,122,124]}]],
  ["Nita","Single","Super",[{"name":"tornadus","level":50,"item":"yache-berry","moves":["substitute","double-team","focus-blast","hurricane"],"nature":"modest","evs":[252,0,0,252,0,0],"stats":[186,121,90,194,100,131]},{"name":"thundurus","level":50,"item":"sitrus-berry","moves":["wild-charge","u-turn","crunch","sky-drop"],"nature":"jolly","evs":[0,252,0,0,0,252],"stats":[154,167,90,130,100,179]},{"name":"landorus","level":50,"item":"choice-scarf","moves":["earth-power","extrasensory","focus-blast","grass-knot"],"nature":"modest","evs":[0,0,0,252,0,252],"stats":[164,130,110,183,100,153]}]],
  ["Evelyn","Double","Normal",[{"name":"primeape","level":50,"item":"scope-lens","moves":["cross-chop","stone-edge","retaliate","earthquake"],"nature":"jolly","evs":[0,252,0,0,0,252],"stats":[132,149,72,64,82,152]},{"name":"persian","level":50,"item":"life-orb","moves":["round","fake-out","power-gem","dark-pulse"],"nature":"timid","evs":[0,0,0,252,0,252],"stats":[132,73,72,109,77,174]},{"name":"pachirisu","level":50,"item":"sitrus-berry","moves":["volt-switch","u-turn","super-fang","light-screen"],"nature":"jolly","evs":[0,252,0,0,0,252],"stats":[127,89,82,51,102,152]},{"name":"lumineon","level":50,"item":"expert-belt","moves":["rain-dance","surf","ice-beam","silver-wind"],"nature":"timid","evs":[0,0,0,252,0,252],"stats":[136,72,88,113,98,148]}]],
  ["Evelyn","Double","Super",[{"name":"raikou","level":50,"item":"air-balloon","moves":["thunderbolt","volt-switch","shadow-ball","protect"],"nature":"timid","evs":[0,0,0,252,0,252],"stats":[165,94,95,167,120,183]},{"name":"entei","level":50,"item":"life-orb","moves":["sacred-fire","iron-head","stone-edge","protect"],"nature":"adamant","evs":[252,252,0,0,0,0],"stats":[222,183,105,99,95,120]},{"name":"suicune","level":50,"item":"lum-berry","moves":["icy-wind","surf","blizzard","protect"],"nature":"timid","evs":[0,0,0,252,0,252],"stats":[175,85,135,142,135,150]},{"name":"latios","level":50,"item":"lax-incense","moves":["calm-mind","luster-purge","dragon-pulse","recover"],"nature":"bold","evs":[252,0,252,0,0,0],"stats":[187,99,145,150,130,130]}]],
  ["Dana","Triple","Normal",[{"name":"piloswine","level":50,"item":"persim-berry","moves":["blizzard","thrash","earthquake","hail"],"nature":"bashful","evs":[0,252,0,252,0,0],"stats":[167,144,92,104,72,62]},{"name":"dragalge","level":50,"item":"bright-powder","moves":["waterfall","facade","double-team","poison-tail"],"nature":"adamant","evs":[0,252,0,0,0,252],"stats":[132,130,102,98,135,88]},{"name":"whimsicott","level":50,"item":"sitrus-berry","moves":["energy-ball","moonblast","leech-seed","tailwind"],"nature":"modest","evs":[0,0,0,252,0,252],"stats":[127,71,97,133,87,160]},{"name":"magneton","level":50,"item":"shuca-berry","moves":["thunderbolt","flash-cannon","screech","metal-sound"],"nature":"calm","evs":[0,0,252,0,252,0],"stats":[117,64,139,132,125,82]},{"name":"girafarig","level":50,"item":"colbur-berry","moves":["psychic","thunderbolt","energy-ball","dazzling-gleam"],"nature":"modest","evs":[0,0,0,252,0,252],"stats":[137,82,77,147,77,129]},{"name":"magcargo","level":50,"item":"white-herb","moves":["overheat","earth-power","gyro-ball","body-slam"],"nature":"quiet","evs":[0,252,0,252,0,0],"stats":[117,94,132,136,92,37]}]],
  ["Dana","Triple","Super",[{"name":"articuno","level":50,"item":"charti-berry","moves":["frost-breath","reflect","steel-wing","u-turn"],"nature":"jolly","evs":[0,252,0,0,0,252],"stats":[165,137,120,103,145,150]},{"name":"zapdos","level":50,"item":"petaya-berry","moves":["thunder","light-screen","rain-dance","drill-peck"],"nature":"naive","evs":[0,0,0,252,0,252],"stats":[165,110,105,177,99,167]},{"name":"moltres","level":50,"item":"white-herb","moves":["overheat","air-slash","tailwind","will-o-wisp"],"nature":"modest","evs":[0,0,0,252,0,252],"stats":[165,108,110,194,105,142]},{"name":"regirock","level":50,"item":"luminous-moss","moves":["ice-punch","rock-slide","drain-punch","earthquake"],"nature":"adamant","evs":[252,252,0,0,0,0],"stats":[187,167,220,63,120,70]},{"name":"regice","level":50,"item":"zoom-lens","moves":["thunder","blizzard","focus-blast","thunder-wave"],"nature":"impish","evs":[252,0,0,0,252,0],"stats":[187,70,132,108,252,70]},{"name":"registeel","level":50,"item":"kings-rock","moves":["rock-polish","earthquake","iron-head","thunder-punch"],"nature":"jolly","evs":[0,252,0,0,0,252],"stats":[155,127,170,85,170,112]}]],
  ["Morgan","Rotation","Normal",[{"name":"mantine","level":50,"item":"wacan-berry","moves":["air-slash","scald","wide-guard","aqua-ring"],"nature":"timid","evs":[0,0,0,252,0,252],"stats":[132,46,82,124,152,125]},{"name":"sawsbuck","level":50,"item":"shell-bell","moves":["horn-leech","double-edge","megahorn","leech-seed"],"nature":"adamant","evs":[0,252,0,0,0,252],"stats":[147,158,82,64,82,139]},{"name":"swalot","level":50,"item":"black-sludge","moves":["stockpile","toxic","protect","earthquake"],"nature":"calm","evs":[0,0,252,0,252,0],"stats":[167,76,127,85,139,67]},{"name":"klefki","level":50,"item":"apicot-berry","moves":["flash-cannon","recycle","draining-kiss","metal-sound"],"nature":"modest","evs":[0,0,0,252,252,0],"stats":[124,82,103,136,131,87]}]],
  ["Morgan","Rotation","Super",[{"name":"cobalion","level":50,"item":"maranga-berry","moves":["metal-burst","sacred-sword","quick-attack","iron-head"],"nature":"brave","evs":[252,252,0,0,0,0],"stats":[198,156,149,110,92,115]},{"name":"terrakion","level":50,"item":"sitrus-berry","moves":["swords-dance","sacred-sword","earthquake","rock-slide"],"nature":"jolly","evs":[0,252,0,0,0,252],"stats":[166,181,110,82,110,176]},{"name":"virizion","level":50,"item":"coba-berry","moves":["leaf-blade","stone-edge","sacred-sword","protect"],"nature":"jolly","evs":[0,252,0,0,0,252],"stats":[166,142,92,99,149,176]},{"name":"latias","level":50,"item":"lax-incense","moves":["calm-mind","mist-ball","dragon-pulse","recover"],"nature":"bold","evs":[252,0,252,0,0,0],"stats":[187,90,156,130,150,130]}]],
 ];
 function maisonTrainers(game){
  if(!isKalos(game)&&!isOras(game))return [];
  const place=isKalos(game)?'Kiloude City':'Battle Resort';
  const access=isKalos(game)?'Postgame · Reach Kiloude City by train from Lumiose with the TMV Pass.'
   :'Postgame · Reach the Battle Resort after the Delta Episode.';
  return gen6MaisonParties.map(([trainer,format,course,roster])=>{
   const normal=course==='Normal',mode=format+' Battle';
   const condition=access+' '+(normal?mode+' 20, after a 19-win streak.'
    :'Win the Normal course to unlock Super '+mode+'. Battle 50, after a 49-win streak.');
   return {label:'Battle Chatelaine '+trainer+' · '+(normal?mode:'Super '+mode),place,format,
    condition,roster,party:roster.map(({name,level,item,moves})=>[name,level,'',item,moves])};
  });
 }
 function routeTrainers(game){
  const region=isKalos(game)?'Kalos':isOras(game)?'Hoenn':'';
  const registry=typeof window==='undefined'?null:window.takDexGen6RouteTrainers;
  const routes=Object.entries(registry?.[region]||{}).filter(([,route])=>!route.edition||route.edition===game);
  for(const record of maisonTrainers(game).filter(row=>row.format==='Single'))routes.push([record.label,record]);
  return Object.fromEntries(routes);
 }
 function mapServices(game){
  const rows=isKalos(game)?kalosMapServices:isOras(game)?orasMapServices:null;
  if(!rows)return [];
  const reminder=moveReminder(game);
  const region=isKalos(game)?'Kalos':'Hoenn';
  const formatRegistry=typeof window==='undefined'?null:window.takDexGen6MapBattles;
  const otherBattles=Object.entries(formatRegistry?.[region]||{}).filter(([,row])=>!row.edition||row.edition===game);
  const trainers=[...Object.entries(routeTrainers(game)),...otherBattles].map(([label,{place,condition,party}])=>{
   const roster=party.map(([name,level])=>name.replaceAll('-',' ').replace(/\b[a-z]/g,c=>c.toUpperCase())+' Lv. '+level);
   return [label.startsWith('Battle Chatelaine ')?label:label.split(' · ')[0],place,[condition,roster.join(', ')].filter(Boolean).join(' · '),'story','trainer battle'];
  });
  const facility=maisonTrainers(game).filter(row=>row.format!=='Single').map(({label,place,condition,roster})=>
   [label,place,condition+' · '+roster.map(({name,level})=>title(name)+' Lv. '+level).join(', '),'story','trainer battle maison']);
  const multi=facility.length?[
   ['Battle Maison Super Multi',isKalos(game)?'Kiloude City':'Battle Resort',
    'Win Normal Multi to unlock Super Multi. At battle 50, two Chatelaines appear. Each brings two Pokémon from her Super course.',
    'story','trainer battle maison multi']
  ]:[];
  const stoneSources=Object.entries(gen6EvolutionItems[isKalos(game)?'kalos':'oras']).map(([item,[,place,note]])=>
   [title(item),place,note,'item','evolution stone']);
  const maisonItems=Object.entries(gen6MaisonEvolutionPrices).map(([item,price])=>[
   item==='upgrade'?'Up-Grade':title(item),isKalos(game)?'Kiloude City':'Battle Resort',
   'Battle Maison exchange · '+price+' BP · '+(isKalos(game)?'After entering the Hall of Fame.':'After the Delta Episode.'),
   'item','evolution item battle maison BP exchange'
  ]);
  const formServices=[['Rotom Appliances',isKalos(game)?'Lumiose City':'Littleroot Town',
   'Bring Rotom to the appliance boxes in '+rotomApplianceLocation(game)+' to change form and its special move.',
   'service','rotom form appliance']];
  if(isOras(game))for(const town of orasContestHalls)formServices.push(['Contest Hall',town,
   'Take part in a Contest Spectacular. The Pokémon Breeder in the green room can change Cosplay Pikachu’s costume and signature move.',
   'service','contest spectacular cosplay pikachu costume']);
  return [...rows,['Move Reminder',reminder.place,reminder.text.split(' · ').slice(2).join(' · '),'service','move relearner heart scale relearn'],...trainers,...facility,...multi,...stoneSources,...maisonItems,...formServices]
   .map(([name,place,detail,kind,aliases])=>({name,place,detail,kind,aliases}));
 }
 const hoennOffAtlas={
  'crescent-isle':'Soar south of Ever Grande City. Crescent Isle appears at random or through StreetPass.',
  'fabled-cave':'Soar to the island east of Seaside Cycling Road with a Lv. 100 Pokémon in the party.',
  'gnarled-den':'Soar to the west side of Mt. Chimney with Reshiram and Zekrom in the party.',
  'nameless-cavern':'Soar northeast of Sootopolis City with three Pokémon at maximum friendship.',
  'pathless-plain':'Soar south of Pacifidlog Town with three Pokémon at maximum Effort Values.',
  'trackless-forest':'Soar east of Petalburg Woods with Ho-Oh or Lugia in the party.',
  'soaring-in-the-sky':'Use the Eon Flute and fly into a flock of wild Pokémon to encounter it.',
 };
 function mapEncounterContext(game,slug){
  if(isKalos(game)&&slug==='roaming-kalos')return 'Postgame roaming sightings can occur on different routes. The final capture is in Sea Spirit’s Den.';
  if(!isOras(game))return '';
  if(/^mirage-spot-(cave|forest|island|mountain)$/.test(slug))return 'Use the Eon Flute. Mirage destinations of this type rotate daily and can also be shared through StreetPass.';
  return hoennOffAtlas[slug]||'';
 }
 function mapAlias(game,slug,section){
  if(isKalos(game)){
   return ({
    'prism-tower':'Lumiose Gym','friend-safari':'Kiloude City','battle-maison':'Kiloude City',
    'hotel-cyllage':'Cyllage City','hotel-ambrette':'Ambrette Town','ambrette-aquarium':'Ambrette Town',
    'hotel-richissime':'Lumiose City','lumiose-museum':'Lumiose City','lysandre-labs':'Lumiose City',
    'team-flare-secret-hq':'Geosenge Town','berry-fields':'Route 7',
    'unknown-dungeon':'Pokémon Village','sea-spirits-den':"Sea Spirit's Den",
   })[slug]||null;
  }
  if(isOras(game)){
   if(slug==='route-104'&&['south','south-oras'].includes(section))return 'Route 104 South';
   if(slug===(game==='Omega Ruby'?'team-magma-hideout':'team-aqua-hideout'))return 'Lilycove Hideout';
   if(slug==='lilycove-department-store')return 'Lilycove City';
   if(slug==='battle-maison')return 'Battle Resort';
   if(slug==='cave-of-origin')return 'Sootopolis City';
   if(slug==='seafloor-cavern')return 'Route 128';
   if(slug==='sealed-chamber')return 'Route 134';
   if(slug==='trick-house')return 'Route 110';
   if(slug==='s-s-tidal')return 'Slateport City';
   if(slug==='mossdeep-space-center')return 'Mossdeep City';
  }
  return null;
 }
 function compactStageConditions(initial,game){
  const {source,method,rank}=initial,raw=initial.note||'';
  const conditions=initial.conditions||[];
  if(source==='xy-friend-safari')return ['Matching friend',...(conditions.includes('friend-safari-slot-3')?['Slot 3 unlocked']:[])];
  if(source==='xy-route-22-waterfall-patch')return ['Surf + Waterfall'];
  if(source==='xy-route-22-upper-river')return ['Surf'];
  if(source==='xy-story-gift-and-static'&&method==='gift'&&/Korrina’s Mega Evolution battle/.test(raw))return ['Korrina’s battle'];
  const trade=method==='in-game trade'&&/^After the League, trade (any Pokémon|[^,.]+?) to ([^,.]+?) for [^,.]+ holding ([^.]+)\.$/i.exec(raw);
  if(trade&&rank===10)return ['Trade '+trade[1]+' to '+trade[2],'Holds '+trade[3]];
  // Exact provider directions that restate a checked area/method milestone.
  // Keep encounters with additional story, item or choice conditions verbatim.
  if(source==='xy-opening-area-and-method'&&conditions.length===0){
   const badgeNames=['Bug','Cliff','Rumble','Plant','Voltage','Fairy','Psychic','Iceberg'];
   const badge=badgeNames[rank-1];
   if(rank===0&&/^Use the upper path east of Santalune City\.$/.test(raw))return [];
   if(badge && (raw===('Earn the '+badge+' Badge.')||
    raw===('Earn the '+badge+' Badge to leave Santalune City northward.')||
    raw===('Leave Coumarine City after earning the '+badge+' Badge.')))return [];
   if(rank===3&&raw==='Earn the Rumble Badge and cross from Shalour City using Surf.')return ['Surf'];
  }
  if(source==='oras-opening-area-and-method'&&conditions.length===0&&
   (game==='Omega Ruby'||game==='Alpha Sapphire')){
   const methodOnly={'surf':'Surf','old-rod':'Old Rod','good-rod':'Good Rod','super-rod':'Super Rod','rock-smash':'Rock Smash'};
   const redundant=[
    'Obtain Surf after defeating Norman.','Obtain the Old Rod in Dewford Town.',
    'Obtain the Good Rod on the east bank of Route 118.','Obtain the Super Rod in Mossdeep City.',
    'Obtain Rock Smash in Mauville and earn the Dynamo Badge.',
   ];
   if(methodOnly[method]&&redundant.includes(raw.trim()))return [methodOnly[method]];
  }
  const parts=raw.split(' · ').filter(part=>part&&!(rank===10&&/^(postgame|after (?:the )?(?:league|hall of fame))\.?$/i.test(part)));
  return [...parts,...conditions.filter(condition=>!raw.toLowerCase().includes(title(condition).toLowerCase())).map(title)];
 }
 root.takDexAcquisitionV77={coverage:game=>['Black','White','Black 2','White 2'].includes(game)?'Curated Unova locations, requirements and evolution paths · Partial':
  isKalos(game)||isOras(game)?'Audited machine, tutor, encounter and form sources · Partial':
  ['Platinum','HeartGold','SoulSilver','Emerald'].includes(game)?'Selected routes and progression rules · Partial':'Encounter and evolution records where indexed',
 lookup,levelPath,verifiedAreaRank,hidden,gen6HistoricalHidden,gen6ExternalHidden,encounterRoute,encounterDisplay,conditionalEncounterNote,formAcquisition,formMoveAcquisition,specialAcquisition,breedingMove,gen6EvolutionRequirement,placeName,machineGate,machineLocation,johtoMoveTiming,limitedSpecies,limitedMachine,evolutionItem,resourceBudget,evolutionTrainingLevel,scheduleEvolutionMoves,plannerRoutes,routeEvidence,selectPlannerRoute,moveReminder,mapGyms,mapServices,mapAlias,mapEncounterContext,routeTrainers,maisonTrainers,transferOnly,documentedUnovaAlternative,compactStageConditions};
})(globalThis);
