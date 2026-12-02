const assert=require('node:assert/strict');
const test=require('node:test');
const {project}=require('../../planner-migration.js');
const mon=(id,name,types,fields={})=>({id,name,types,...fields});
const move=(name,fields={})=>({move:name,...fields});
const eevee=mon(133,'eevee',['normal']);
const espeon=mon(196,'espeon',['psychic']);
const plan=(slots,fields={})=>({game:'Black 2',slots,...fields});

test('retains exact During identity, selections, flags and intentional empties',()=>{
 const during={...eevee,duringMoves:[move('quick-attack',{purpose:'keep'}),move('')],
  duringManualSlots:[true,true],originPid:42,locked:true};
 const original=plan([{...espeon,plannedMoves:[move('psybeam')]},{...espeon,plannedMoves:[move('confusion')]}],
  {mode:'final',stageDeadlines:{during:'badge-4',final:'postgame'},independentSlots:{0:{during},1:{during:null}}});
 const before=structuredClone(original);
 const result=project(original);
 assert.equal(result.status,'migrated');
 assert.deepEqual(result.plan.slots[0],{...eevee,plannedMoves:during.duringMoves,manualSlots:[true,true],originPid:42,locked:true});
 assert.deepEqual(result.plan.slots.slice(1),Array(5).fill(null));
 assert.equal(result.plan.deadline,'badge-4');
 assert.deepEqual(result.plan.legacyPlanBackup,before);
 assert.deepEqual(original,before);
 assert.equal(project(result.plan).plan,result.plan);
});

test('uses the currently effective shared deadline and resolves an explicit combined During identity',()=>{
 const original=plan([{...espeon,duringTargetId:133,duringSpecies:'eevee',originPid:3,legalMoves:['confusion'],
  acquisitionRoute:{id:'legacy',startId:196},duringMoves:[move('tackle')],plannedMoves:[move('confusion')]}],
  {deadline:'badge-3',stageDeadlines:{during:'badge-4',final:'postgame'}});
 const result=project(original,(id,name)=>id===133&&name==='eevee'?eevee:null);
 assert.equal(result.plan.deadline,'badge-3');
 assert.deepEqual(result.plan.slots[0],{...eevee,originPid:3,plannedMoves:[move('tackle')]});
 assert.equal(project(original).status,'recovery');
});

test('leaves unreadable During data recoverable without substituting Final',()=>{
 const cases=[
  plan([{...espeon,plannedMoves:[move('confusion')]}],{mode:'final'}),
  plan([espeon],{independentSlots:{0:{final:espeon}}}),
  plan([{...espeon,duringMoves:[],acquisitionRoute:{id:'only-lineage',startId:133}}]),
  plan([{...eevee,duringMoves:[null]}]),
  plan([eevee],{planVersion:8}),
 ];
 for(const original of cases){
  const before=structuredClone(original);
  assert.equal(project(original).status,'recovery');
  assert.deepEqual(original,before);
 }
});

test('accepts pre-dual plan files without inventing available Pokémon or moves',()=>{
 const original=plan([{...eevee,moves:['Quick Attack',null]},null]);
 assert.deepEqual(project(original).plan.slots[0].plannedMoves,[move('quick-attack'),move('')]);
 assert.equal(project(null).plan,null);
});
