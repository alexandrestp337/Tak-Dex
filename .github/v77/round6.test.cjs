const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const takDexPlannerMoves = require('../../planner-moves.js');
const app = fs.readFileSync(new URL('../../app.js', 'file://' + __filename), 'utf8');
function section(start, end, source=app) {
 const from=source.indexOf(start), to=source.indexOf(end,from);
 assert.ok(from>=0&&to>from, `Missing test source boundary: ${start} → ${end}`);
 return source.slice(from,to);
}

function ownership(party, slots, source=app) {
 const context = vm.createContext({
  takDexPlannerMoves,
  state: { slots },
  actual: () => ({ pokemon: party }),
  td73IdentityKey: p => p.name,
  chosenSlot: 1,
  sameMon: (a, b) => a?.id === b.id,
  lineage: id => new Set(id === 55 ? [55, 54] : [id]),
 });
 vm.runInContext(section(' function eligibleAcquisition', ' function sameMon', source), context);
 return context;
}
test('Historical first-winner PID ownership survives party reordering', () => {
 // Last first-winner implementation before the fail-closed policy.
 const historical = execFileSync('git', ['show', 'a46bd98d3c06f2cd408137c9ed87a7bb9198a1b7:app.js'], {encoding:'utf8'});
 const party = [{ id: 55, name: 'golduck', saveStats: { pid: 900 } }, {id: 58, name:'growlithe',saveStats:{pid:3}}];
 const slots = [{ id: 58, originPid: 3 }, { id: 55, originPid: 900 }, { id: 55, originPid: 900 }];
 const original = ownership(party, slots, historical);
 assert.equal(original.ownedFor(slots[0], 0), party[1]);
 assert.equal(original.ownedFor(slots[1], 1), party[0]);
 assert.equal(original.ownedFor(slots[2], 2), null);
 assert.equal(original.ownershipConflict(slots[2], 2).slot, 1);
 const reordered = ownership(party.slice().reverse(), slots, historical);
 assert.deepEqual(Array.from(reordered.ownedAssignments()), [0, 1, -1]);
});

test('Current duplicate PID claims fail closed and recover when the claim becomes unique', () => {
 const golduck = {id:55, name:'golduck', saveStats:{pid:900}};
 const growlithe = {id:58, name:'growlithe', saveStats:{pid:3}};
 const slots = [{id:58, originPid:3}, {id:55, originPid:900}, {id:55, originPid:900}];
 const original = ownership([golduck,growlithe], slots);
 assert.equal(original.ownedFor(slots[0],0),growlithe);
 assert.equal(original.ownedFor(slots[1],1),null);
 assert.equal(original.ownedFor(slots[2],2),null);
 const reordered = ownership([growlithe,golduck], slots);
 assert.deepEqual(Array.from(reordered.ownedAssignments()),[0,-1,-1]);
 slots[2]=null;
 assert.deepEqual(Array.from(reordered.ownedAssignments()),[0,1,-1]);
 assert.equal(reordered.ownedFor(slots[1],1),golduck);
 const duplicatePartyIdentity = ownership([growlithe,golduck,{...golduck}],slots);
 assert.equal(duplicatePartyIdentity.ownedFor(slots[1],1),null);
});

test('Legacy duplicates without identity are not assigned by party position', () => {
 const party = [{ id: 54, name: 'psyduck' }, { id: 54, name: 'psyduck' }];
 const slots = [{ id: 54, originSlot: 0, originName: 'psyduck' }, { id: 55, originSlot: 1, originName: 'psyduck' }];
 const context = ownership(party, slots);
 assert.equal(context.ownedFor(slots[0], 0), null);
 assert.equal(context.ownedFor(slots[1], 1), null);
 assert.equal(context.ownershipConflict(slots[1], 1), undefined);
});

test('Recommendation index retains terminal branches and excludes ancestors regardless of route feasibility', () => {
 const pack = {mons:[[328],[329,,,,328],[330,,,,329],[133],[134,,,,133],[135,,,,133]]};
 pack.mons.push([470,'leafeon',[],0,133],[900,'later-mon',[],0,135]);
 const context = vm.createContext({pack,state:{game:'Black 2'},td7PokemonAllowed:(_,id)=>id<=649});
 vm.runInContext(section(' let lineagePack,', ' function progressFor('), context);
 assert.deepEqual(Array.from(vm.runInContext('buildLineageIndex();terminalSpecies',context), row=>row[0]),[330,134,135,470]);
 assert.deepEqual(Array.from(context.lineage(330)),[330,329,328]);
});
