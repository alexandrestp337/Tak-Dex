const test=require('node:test');
const assert=require('node:assert/strict');
const {validate}=require('../../dev1-import.js');
const games=['Black 2'];
const team=()=>({name:'Legacy team',game:games[0],pokemon:[{id:509,name:'Purrloin',types:['dark'],moves:['Scratch'],saveStats:{pid:12}}]});
const file=()=>({format:'takdex-team',version:2,team:team(),plan:{game:games[0],mode:'during',deadline:'pre-league',slots:[
 {id:553,name:'krookodile',types:['ground','dark'],duringTargetId:551,duringSpecies:'sandile',confirmedCandidate:true,locked:true,
  originPid:12,fulfilledPid:42,fulfilledStage:552,acquisitionRoute:{id:'551|walk|Route 4|14|17',startId:551},
  plannedMoves:[{move:'bite',purpose:'temporary',replacement:'crunch'}],duringMoves:[{move:'bite',purpose:'keep'}],
  legacyDisplayNote:'kept'}
]}});
test('Legacy, v1 and v2 retain choices and permit absent historical identities with a warning',()=>{
 assert.deepEqual(validate(team(),games).team,team());
 assert.equal(validate({format:'takdex-team',team:team()},games).plan,null);
 const source=file(),result=validate(source,games);
 assert.deepEqual(result.plan,source.plan);
 assert.deepEqual(result.warnings,['A saved acquisition refers to a Pokémon outside the exported party.']);
 source.plan.deadline='unrestricted';
 assert.deepEqual(validate(source,games).plan,source.plan);
});
test('Malformed nested move, stats, names, resource URLs, role values and unsupported schema are rejected',()=>{
 const invalid=[
  a=>a.version=4,
  a=>a.team.pokemon[0].moves=[{name:'Scratch',accuracy:101}],
  a=>a.team.pokemon[0].level=101,
  a=>a.team.pokemon[0].saveStats.stats={attack:30},
  a=>a.team.pokemon[0].image='file:///private.png',
  a=>a.team.pokemon[0].image='https://user:secret@example.test/art.png',
  a=>a.plan.slots[0].plannedMoves[0].purpose='invalid',
  a=>a.plan.deadline='unexpected',
  a=>a.plan.slots[0].finalLearnset={learnMethods:{bite:[['level-up',-1]]}},
  a=>a.plan.slots[0].fulfilledPid=-3,
  a=>delete a.plan.slots[0].fulfilledPid,
  a=>a.plan.slots.push({...a.plan.slots[0]}),
  a=>a.team.pokemon.push({...a.team.pokemon[0]}),
  a=>a.team.pokemon[0].types=['unrecognized'],
 ];
 for(const mutate of invalid){
  const source=file();mutate(source);
  assert.throws(()=>validate(source,games),/Invalid team file field/);
 }
});
test('Independent During and Final selections survive version 2 import separately',()=>{
 const source=file(),final=source.plan.slots[0];
 const during={id:54,name:'psyduck',types:['water'],locked:true,originPid:18,explicitOwned:true,
  duringMoves:[{move:'water-gun',purpose:'keep'}]};
 source.plan.independentSlots={0:{during}};
 assert.deepEqual(validate(source,games).plan,source.plan);
 source.plan.slots[0]=null;
 assert.deepEqual(validate(source,games).plan,source.plan);
 source.plan.slots[0]=final;
 source.plan.independentSlots[0].during.duringMoves[0].purpose='invalid';
 assert.throws(()=>validate(source,games),/Invalid team file field/);
});

test('A reassigned plan exports its optional ownership evidence without requiring it on legacy plans',()=>{
 const source=file();
 source.plan.slots[0].ownershipProfile={pid:42,id:552,level:32,nature:3,ability:'moxie',
  ivs:{hp:15,attack:17,defense:20,speed:5,'special-attack':0,'special-defense':20}};
 assert.deepEqual(validate(source,games).plan,source.plan);
 source.plan.slots[0].ownershipProfile.ivs.hp=32;
 assert.throws(()=>validate(source,games),/ownershipProfile\.ivs\.hp/);
});

test('Versioned and previous unsaved recovery files preserve plan identity, moves, lock and an empty slot',()=>{
 const {recover}=require('../../dev1-import.js');
 const {team:original,plan}=file();
 original.id='legacy';
 plan.slots.push(null);
 const pending={...structuredClone(plan),deadline:'badge-6'};
 const key='Black 2:legacy';
 const wrapped={format:'takdex-recovery',version:1,entries:[{key,plan:pending,team:original}]};
 for(const [input,teams] of [[wrapped,[]],[[{key,plan:pending}],[original]]]){
  const [result]=recover(input,teams,{[key]:plan},games);
  assert.deepEqual(result.team,original);
  assert.deepEqual(result.plan,pending);
 }
 assert.equal(plan.slots.length,2);
 assert.equal(plan.deadline,'pre-league');
 assert.throws(()=>recover([{id:'legacy'}],[original],{},games),/recovery entry/);
 assert.throws(()=>recover([{id:'legacy',deleteRequested:true}],[original],{},games),/no team or plan/);
 assert.throws(()=>recover({format:'takdex-recovery',version:2,entries:[{key,plan}]},[],{},games),/recovery format/);
});

test('Linked move order survives export validation as optional four-slot pairing evidence',()=>{
 const source=file(),slot=source.plan.slots[0];
 slot.movePairing=[42,70,280,null,157];
 assert.deepEqual(validate(source,games).plan,source.plan);
 slot.movePairing=[42,70,280,null,65536];
 assert.throws(()=>validate(source,games),/movePairing/);
});
