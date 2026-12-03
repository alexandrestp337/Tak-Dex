const assert=require('node:assert/strict');
const test=require('node:test');
const model=require('../../planner-moves.js');
const moves=(...ids)=>ids.map(id=>id==null?null:{id});
const target=(...names)=>names.map(move=>({move,purpose:'keep'}));
const member=(pid,...ids)=>({saveStats:{pid,moves:moves(...ids)}});

test('moves and explicit empty slots follow only an unambiguous actual reorder',()=>{
 assert.deepEqual(model.permutation(moves(91,33,237,52),moves(237,91,52,33)),[2,0,3,1]);
 assert.deepEqual(model.permutation(moves(91,33,null,null),moves(null,33,91,null)),[2,1,0,3]);
 assert.equal(model.permutation(moves(91,33,null,null),moves(null,null,91,33)),null);
 assert.equal(model.permutation(moves(91,33),moves(33,89)),null);
 assert.equal(model.permutation(moves(91,33,33),moves(33,91,33)),null);
 assert.equal(model.permutation(moves(91,33),moves(91,33)),null);
});

test('manual swap keeps actual data independent and leaves explicit flags in both swapped slots',()=>{
 const original={plannedMoves:target('bulldoze','tackle','','ember'),manualSlots:[false,true,false,true],autoMoves:['a','b','c','d']};
 const next=model.exchange(original,0,2);
 assert.deepEqual(next.plannedMoves,target('','tackle','bulldoze','ember'));
 assert.deepEqual(next.manualSlots,[true,true,true,true]);
 assert.deepEqual(next.autoMoves,['','b','','d']);
 assert.equal(original.plannedMoves[0].move,'bulldoze');
});

test('a synchronized reorder uses exact party identity and preserves the old recovery backup',()=>{
 const first={originPid:12,plannedMoves:target('bulldoze','tackle','','ember'),manualSlots:[true,false,true,false],autoMoves:['a','b','c','d']};
 const second={fulfilledPid:21,plannedMoves:target('water-gun','quick-attack','','')};
 const plan={planVersion:1,legacyPlanBackup:{keep:true},slots:[first,second,null]};
 const reordered=model.synchronized(plan,[member(12,91,33,null,52),member(21,55,98)],
  [member(21,55,89),member(12,33,91,52,null)]);
 assert.deepEqual(reordered.slots[0].plannedMoves,target('tackle','bulldoze','ember',''));
 assert.deepEqual(reordered.slots[0].manualSlots,[false,true,false,true]);
 assert.deepEqual(reordered.slots[0].autoMoves,['b','a','d','c']);
 assert.equal(reordered.slots[1],second);
 assert.equal(reordered.slots[2],null);
 assert.equal(reordered.legacyPlanBackup,plan.legacyPlanBackup);
 assert.equal(model.synchronized(plan,[member(12,91,33),member(12,91,33)],[member(12,33,91)]),plan);
 const ambiguous={...plan,slots:[first,{...second,fulfilledPid:12}]};
 assert.equal(model.synchronized(ambiguous,[member(12,91,33)],[member(12,33,91)]),ambiguous);
});
