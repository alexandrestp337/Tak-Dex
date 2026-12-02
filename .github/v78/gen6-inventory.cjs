/* Deterministic inventory of the four shipped Gen VI databases. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');

const root=path.resolve(__dirname,'../..');
const ref=process.argv[2];
const read=file=>ref?execFileSync('git',['show',ref+':'+file],{cwd:root,encoding:'utf8',maxBuffer:10e6}):fs.readFileSync(path.join(root,file),'utf8');
const db=name=>JSON.parse(read('db74/'+name+'.json'));
const context={window:{},document:{querySelector:()=>true}};
for(const file of ['acquisition-v77.js','map-artwork.js','tutor-locations.js','gen6-route-trainers.js'])vm.runInNewContext(read(file),context);
const acquisition=context.takDexAcquisitionV77;
const offline={module:{exports:{}}};
vm.runInNewContext(read('offline-data.js'),offline);
const mergeWildRows=offline.module.exports.mergeWildRows||((prior,additions)=>{
 const fresh=additions.filter(([place,method])=>!prior.some(row=>row[0]===place&&row[1]===method&&!row[4]?.length));
 return {rows:[...prior,...fresh],added:fresh.length};
});
const {takDexMapArtwork:art,takDexTutorV73:tutors}=context.window;
const index=db('index'),moves=db('moves'),machines=db('machines'),eggs=db('egg-parents-gen6');
const supplemental=db('oras-encounter-additions');
const candidates=index.chunks.filter(chunk=>chunk<=11||chunk===156||chunk===157)
 .flatMap(chunk=>Object.entries(db('p'+chunk)));
const slug=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/^(hoenn|kalos)-/,'').replace(/^mt-/,'mount-');
const type=[['X',15,617,10063],['Y',15,617,10063],['Omega Ruby',16,621,10090],['Alpha Sapphire',16,621,10090]];

const app=read('app.js');
const trainerTables=Object.fromEntries([
 'td61KalosGyms','td63KalosLeague','td63KalosStory',
 'td62OrasTrainers','td63OrasCommonStory','td63OrasStoryByGame'
].map(name=>{
 const declaration=new RegExp('const '+name+'=(\\{[\\s\\S]*?\\n\\});').exec(app)?.[1];
 if(!declaration)throw Error('Missing trainer declaration '+name);
 return [name,vm.runInNewContext('('+declaration+')')];
}));
const summarizeParties=parties=>{
 const members=parties.flat();
 return {presets:parties.length,partySlots:members.length,
  withMoves:members.filter(row=>row[4]?.length).length,
  withAssignedAbility:members.filter(row=>row[2]).length};
};
const report={};
for(const [game,group,lastMove,lastLegacyForm] of type){
 const pack=db('e-'+game.toLowerCase().replaceAll(' ','-')),names=new Map(pack.mons.map(([id,name])=>[id,name]));
 const targets=art.forGame(game).anchors;
 const mapKeys=new Set(targets.map(([name])=>slug(name)));
 function mapped(value){
  if(!value)return false;
  const key=slug(acquisition.placeName(value,game));
  const alias=acquisition.mapAlias(game,key);
  if(alias&&mapKeys.has(slug(alias)))return true;
  return [...mapKeys].some(place=>key===place||key.startsWith(place+'-')||place.endsWith('-city')&&key===place.replace(/-city$/,'-gym'));
 }
 const encounterAreas=new Set(),encounterSpecies=new Set();
 const encounters={groups:0,timed:0,conditional:0,unreviewed:0,supplemental:0,species:0};
 const supplements=supplemental[game]||{};
 for(const [id,name] of names){
  const seen=new Set(),raw=pack.entries[id]||[];
  const {rows,added}=mergeWildRows(raw,supplements[id]||[]);
  encounters.supplemental+=added;
  for(const source of rows){
   const row=acquisition.encounterDisplay(game,source,name);
   if(!row||seen.has(JSON.stringify(row)))continue;
   seen.add(JSON.stringify(row));
   encounterAreas.add(row[0].split(' · ')[0]);
   encounterSpecies.add(id);
   encounters.groups++;
   if(acquisition.encounterRoute(game,row))encounters.timed++;
   else if(acquisition.conditionalEncounterNote(game,row,name))encounters.conditional++;
   else encounters.unreviewed++;
  }
 }
 encounters.species=encounterSpecies.size;
 const versionRows=candidates.filter(([id])=>+id<=721||+id>=10001&&+id<=lastLegacyForm);
 const base=versionRows.filter(([id])=>+id<=721);
 const reviewedNames=versionRows.filter(([,row])=>row[10].some(learn=>learn[1]===group));
 const learnsets={},numbered=new Set(),ha={present:0,documented:0,historicalOnly:0,externalOnly:0};
 const eggPairs=new Set();
 for(const [id,row] of versionRows){
  const [name,,,,,,abilities,pastAbilities]=row;
  // Historical ability records are sparse slot changes, as in historicalAbilities in app.js.
  const slots=new Map(abilities.map(([slot,name,isHidden])=>[slot,{name,isHidden}]));
  for(const [,changes] of Object.entries(pastAbilities).filter(([gen])=>Number(gen)>=6).sort((a,b)=>+b[0]-+a[0])){
   for(const [slot,name,isHidden] of changes){
    if(name)slots.set(slot,{name,isHidden});
    else slots.delete(slot);
   }
  }
  const abilityName=[...slots.values()].find(({name,isHidden})=>name&&isHidden)?.name;
  if(+id<=721&&abilityName){
   ha.present++;
   const origin=acquisition.hidden(game,name,abilityName);
   const historical=acquisition.gen6HistoricalHidden?.(game,name,abilityName);
   const external=acquisition.gen6ExternalHidden?.(game,name,abilityName);
   if(origin&&historical===origin)ha.historicalOnly++;
   else if(origin&&external===origin)ha.externalOnly++;
   else if(origin)ha.documented++;
  }
  for(const [move,edition,method] of row[10]){
   if(edition!==group)continue;
   const label=index.methods[method];
   learnsets[label]=(learnsets[label]||0)+1;
   numbered.add(move);
   if(label==='egg'&&+id<=721&&index.moves[move])eggPairs.add(name+'/'+index.moves[move]);
  }
 }
 const machineRows=machines[index.groups[group]];
 const machineLabels=machineRows.map(({item})=>acquisition.machineLocation(game,item));
 const withoutMap=machineRows.filter((row,i)=>machineLabels[i]&&!mapped(machineLabels[i].split(/[;()]/)[0].split(' · ')[0])).map(row=>row.item);
 const inMap=[...encounterAreas].filter(mapped);
 const kalos=game.length===1;
 const tables=trainerTables;
 const routes=acquisition.routeTrainers(game);
 const legacy=kalos?tables.td63KalosStory:{...tables.td63OrasCommonStory,...tables.td63OrasStoryByGame[game]};
 const story={...legacy,...Object.fromEntries(Object.entries(routes).map(([name,row])=>[name,row.party]))};
 const gymLeague=kalos?[...Object.values(tables.td61KalosGyms),...Object.values(tables.td63KalosLeague)]:
  Object.values(tables.td62OrasTrainers).flatMap(category=>
   Object.values(category).flatMap(variants=>Object.values(variants)));
 const mappedBattles=Object.values(context.window.takDexGen6MapBattles[kalos?'Kalos':'Hoenn'])
  .filter(row=>!row.edition||row.edition===game);
 const grouped=Object.fromEntries([...new Set(mappedBattles.map(row=>row.format))].map(format=>
  [format,mappedBattles.filter(row=>row.format===format).length]));
 const eggExamples=Object.entries(eggs[game]).flatMap(([species,rows])=>rows.map(row=>species+'/'+row.move));
 report[game]={
  baseSpecies:{catalog:base.length,expected:721,withVersionLearnset:reviewedNames.filter(([id])=>+id<=721).length,
   withEvolutionParent:pack.mons.filter(([id,,,,parent])=>id<=721&&parent>0).length,
   withSpecialAcquisition:base.filter(([,row])=>acquisition.specialAcquisition(game,row[0])).length},
  legacyFormIDs:{catalog:versionRows.length-base.length,requirements:versionRows.filter(([id,row])=>+id>721&&acquisition.formAcquisition(game,row[0])).length,
   mega:versionRows.filter(([id,row])=>+id>721&&row[0].includes('-mega')&&acquisition.formAcquisition(game,row[0])).length},
  encounters,trainers:{story:summarizeParties(Object.values(story)),gymAndLeague:summarizeParties(gymLeague),
   groupedCatalog:grouped,mappedGroupedPresets:mappedBattles.filter(row=>mapped(row.place)).length},
  hiddenAbilities:ha,learnsets:{distinctMoveIDs:numbered.size,rowsByMethod:learnsets},
  moveRecords:{catalog:Array.from({length:lastMove},(_,i)=>index.moves[i+1]).filter(name=>moves[name]).length,numberedExpected:lastMove},
  machines:{catalog:machineRows.length,withLocation:machineLabels.filter(Boolean).length,
   withTiming:machineRows.filter(({item})=>acquisition.machineGate(game,item)).length,withoutMap},
  tutors:{locationsAndMoves:tutors.inventory(game)},
  breeding:{baseSpeciesMovePairs:eggPairs.size,sourceCheckedExamples:eggExamples.filter(pair=>eggPairs.has(pair)).length},
  map:{targets:targets.length,routes:new Set(targets.filter(row=>row[1]==='route').map(row=>row[0].match(/^Route \d+/)?.[0]||row[0])).size,gyms:acquisition.mapGyms(game).length,
   npcOrService:acquisition.mapServices(game).length,encounterAreasOnMap:inMap.length,encounterAreas:encounterAreas.size,
   unresolvedEncounterAreas:[...encounterAreas].filter(place=>!mapped(place)).sort()},
 };
}
process.stdout.write(JSON.stringify(report,null,2)+'\n');
