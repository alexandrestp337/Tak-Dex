const {readFileSync}=require('node:fs');
const path=require('node:path');
const {runInNewContext}=require('node:vm');
const assert=require('node:assert/strict');
const test=require('node:test');
const root=path.resolve(__dirname,'../..');
const read=file=>readFileSync(path.join(root,file),'utf8');
const bundle=name=>JSON.parse(read('db74/'+name+'.json'));
const app=read('app.js');
const section=(start,end)=>{
 const from=app.indexOf(start),to=app.indexOf(end,from);
 assert.ok(from>=0&&to>from);
 return app.slice(from,to);
};
const index=bundle('index'),moves=bundle('moves'),machines=bundle('machines'),eggs=bundle('egg-parents-gen6');
const context={};
context.window=context;
runInNewContext([
 app.split('\n').find(line=>line.startsWith('const $=id=>')),
 app.split('\n').find(line=>line.startsWith('const vg=')),
 section('function gameGeneration(', 'function matchup('),
 section('const TD72_MOVE_GROUP_TIME=', 'function td77MoveStatsText('),
 section('function td71HiddenPower(', '// Guard against saved team records'),
 section('function movePowerRange(', '// DEV2: conditional power'),
 'const td73MoveKey=move=>move.name.toLowerCase().replaceAll(" ","-");',
 'globalThis.games=Object.keys(vg);globalThis.groups=vg;',
 read('machine-locations-v71.js'),read('acquisition-v77.js'),read('tutor-locations.js')
].join('\n'),context);
const byGroup=new Map();
for(const chunk of index.chunks)for(const [id,pokemon] of Object.entries(bundle('p'+chunk))){
 for(const [move,group,kind,level] of pokemon[10]){
  const key=index.groups[group],method=index.methods[kind];
  if(!byGroup.has(key))byGroup.set(key,new Map());
  const methods=byGroup.get(key);
  if(!methods.has(method))methods.set(method,[]);
  methods.get(method).push([Number(id),move,level]);
 }
}
const toRecord=new Map(Object.values(moves).map(raw=>[raw.id,raw]));
const speciesById=new Map(Object.entries(index.pokemon).map(([name,id])=>[id,name]));

test('All supported bundled learnset records resolve category, type, PP and accuracy metadata',()=>{
 assert.equal(toRecord.size,938);
 const bundledLearnable=new Set([...byGroup.values()].flatMap(methods=>[...methods.values()].flat().map(row=>row[1])));
 const absentFromLearnsets=[];
 for(const [id,record] of toRecord){
  assert.equal(index.moves[id],record.name);
  assert.ok(record.generation?.name&&record.type?.name&&record.damage_class?.name,record.name);
  const resolved=context.moveGenerationData(record,9);
  assert.equal(resolved.damageClass==='status'?resolved.power:null,null);
  if(!bundledLearnable.has(id))absentFromLearnsets.push(record.name);
 }
 if(process.env.TAKDEX_AUDIT)console.log('ABSENT_FROM_LEARNSETS '+JSON.stringify(absentFromLearnsets.sort()));
 const counts={};
 for(const game of context.games){
  const gen=context.gameGeneration(game),group=context.groups[game];
  const learnset=[...(byGroup.get(group)||new Map()).values()].flat();
  assert.ok(learnset.length,game);
  const ids=new Set(learnset.map(row=>row[1]));
  const statuses=[],unresolvedPower=[];
  for(const id of ids){
   const raw=toRecord.get(id);assert.ok(raw,[game,id].join(' / '));
   const resolved=context.moveGenerationData(raw,gen,game);
   assert.ok(resolved.type,[game,raw.name].join(' / '));
   assert.ok(['physical','special','status','variable'].includes(resolved.damageClass));
   if(raw.damage_class.name==='status'){
    statuses.push(raw.name);
    assert.equal(resolved.damageClass,'status');
    assert.equal(resolved.power,null);
   }else if((resolved.power??0)<=1&&!context.movePowerRange({...resolved,name:raw.name.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')})){
    unresolvedPower.push(raw.name);
   }
   assert.ok(resolved.pp===null||Number.isInteger(resolved.pp));
   assert.ok(resolved.accuracy===null||Number.isInteger(resolved.accuracy));
  }
  counts[game]={moves:ids.size,status:statuses.length,unresolvedPower:unresolvedPower.sort()};
 }
 if(process.env.TAKDEX_AUDIT)console.log('MOVES '+JSON.stringify(counts));
});

test('Hidden Power distinguishes unknown, known, historical and unavailable versions',()=>{
 const get=context.td71HiddenPower;
 assert.equal(get(2,null,'Crystal').powerLabel,'31–70');
 assert.equal(get(3,null,'Emerald').powerLabel,'30–70');
 assert.equal(get(3,null,'Emerald').damageClass,'variable');
 assert.equal(get(5,null,'Black 2').type,'variable');
 assert.equal(get(5,null,'Black 2').damageClass,'special');
 const ivs=Object.fromEntries(['hp','attack','defense','speed','special-attack','special-defense'].map(k=>[k,31]));
 assert.deepEqual(Array.from([2,3,5,6,7]).map(g=>get(g,ivs).power),[70,70,70,60,60]);
 assert.equal(get(3,ivs).type,'dark');
 assert.equal(get(8,ivs,'Brilliant Diamond').power,60);
 assert.equal(get(8,null,'Legends: Arceus').power,50);
 assert.equal(get(8,ivs,'Sword').unavailable,true);
 assert.equal(get(9,ivs,'Scarlet').unavailable,true);
 const leer=toRecord.get(43);
 assert.equal(context.moveGenerationData({...leer,power:1},5,'Black 2').power,null);
});

test('Acquisition inventory classifies every supported learnset category and counts source gaps',()=>{
 const out={};
 const methods=['level-up','machine','tutor','egg','stadium-surfing-pikachu','light-ball-egg','form-change','zygarde-cube','reminder'];
 for(const game of context.games){
  const group=context.groups[game],gameMethods=byGroup.get(group),result={};
  for(const [method,rows] of gameMethods){
   assert.ok(methods.includes(method),[game,method].join(' / '));
   const distinct=new Set(rows.map(([,move])=>index.moves[move]));
   if(method==='machine'){
    const catalog=machines[group]||[];
    const mapped=new Set(catalog.map(x=>x.move));
    const withoutLocation=catalog.filter(row=>!context.takDexAcquisitionV77.machineLocation(game,row.item)).map(row=>row.item);
    const withoutStructuredGate=catalog.filter(row=>!context.takDexAcquisitionV77.machineGate(game,row.item)).map(row=>row.item);
    result.machine={learnable:distinct.size,assignments:catalog.length,withoutAssignment:[...distinct].filter(name=>!mapped.has(name)).sort(),withoutLocation,withoutStructuredGate};
   }else if(method==='tutor'){
    result.tutor={learnable:distinct.size,unmapped:[...distinct].filter(name=>!context.window.takDexTutorV73.find(game,name).length).sort()};
    assert.deepEqual(result.tutor.unmapped,[],game);
   }else if(method==='egg'){
    const unique=new Set(rows.map(([species,move])=>species+' '+move));
    result.egg={speciesMoves:unique.size,directParents:Object.values(eggs[game]||{}).flat().length};
   }else{
    result[method]=rows.length;
   }
  }
  out[game]=result;
 }
 // Cumulative verified native donor examples from the GEN6-002 R1 selective port.
 const counts=Object.fromEntries(['X','Y','Omega Ruby','Alpha Sapphire'].map(game=>[game,out[game].egg.directParents]));
 assert.deepEqual(counts,{X:2182,Y:2158,'Omega Ruby':1071,'Alpha Sapphire':1054});
 if(process.env.TAKDEX_AUDIT)console.log('ACQUISITION '+JSON.stringify(out));
});

test('All supplemented machine numbers and version-specific tutor routes resolve',()=>{
 for(const [group,locations] of Object.entries(context.takDexMachineLocationsV71.locations)){
  assert.deepEqual(Object.keys(locations).sort(),machines[group].map(row=>row.item).sort(),group);
 }
 const where=context.takDexAcquisitionV77.machineLocation;
 assert.match(where('Ruby','hm07'),/Cave of Origin/);
 assert.doesNotMatch(where('Sapphire','hm07'),/Sootopolis City/);
 assert.match(where('Diamond','hm04'),/Lost Tower/);
 assert.match(where('Moon','tm03'),/Lake of the Moone/);
 assert.match(where('Violet','tm229'),/Savanna Biome.*Indigo Disk.*1,500 LP/);
 const tutor=context.takDexTutorV73.find;
 assert.equal(tutor('Sun','volt-tackle')[0].place,'Konikoni City');
 assert.equal(tutor('Ultra Sun','volt-tackle')[0].place,'Hano Grand Resort');
 assert.match(tutor('Sword','expanding-force')[0].condition,/first trial/);
 assert.equal(tutor('Shining Pearl','draco-meteor')[0].place,'Route 210');
});
