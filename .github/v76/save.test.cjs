const test=require('node:test');
const assert=require('node:assert/strict');
const {parse,resourceCount}=require('../../gen5-save.js');
const {makeSave,keys}=require('./fixtures.cjs');
for(const [version,game] of [[20,'White'],[21,'Black'],[22,'White 2'],[23,'Black 2']]){
 test(game+' party, stats, form, PP and immutable source',()=>{
  const save=makeSave(version),before=Buffer.from(save);
  const result=parse(save),p=result.pokemon[0];
  assert.equal(result.game,game);
  assert.equal(result.sequence,11);
  assert.equal(p.level,38);
  assert.equal(p.species,550);
  assert.equal(p.form,1);
  assert.equal(p.shiny,true);
  assert.equal(p.currentHP,29);
  assert.equal(p.nature,3);
  assert.equal(p.itemId,287);
  assert.equal(p.abilityId,91);
  assert.equal(p.evs.hp,252);
  assert.deepEqual(Object.values(p.ivs),keys.map(()=>31));
  assert.deepEqual(Object.values(p.stats),[120,100,73,88,65,71]);
  assert.deepEqual(p.moves,[{id:401,remainingPP:9,ppUps:1},null,null,null]);
  assert.deepEqual(save,before);
 });
}
test('Wrapped sequence selects newest valid bank',()=>assert.equal(parse(makeSave(22,0)).sequence,0));
test('Corrupt current bank falls back to intact backup',()=>{
 const bytes=makeSave();
 bytes[0x24000+0x18e10]^=1;
 assert.equal(parse(bytes).pokemon[0].level,37);
 bytes[0x18e10]^=1;
 assert.throws(()=>parse(bytes),/No valid/);
});

test('Gen V resource inventory follows the checked General Items pocket and distinguishes zero from unavailable',()=>{
 for(const version of [20,21,22,23]){
  const size=version>=22?0x26000:0x24000;
  const bytes=makeSave(version,15,30,{resources:[[93,1],[72,7],[82,2],[221,1],[252,1]],machines:[[75,99]]});
  const {resourceInventory}=parse(bytes);
  assert.deepEqual(resourceInventory,{'red-shard':7,'fire-stone':2,'heart-scale':1,'kings-rock':1,upgrade:1});
  assert.equal(resourceCount(resourceInventory,'Red Shards'),7);
  assert.equal(resourceCount(resourceInventory,'Green Shard'),0);
  assert.equal(resourceCount(resourceInventory,'King’s Rock'),1);
  assert.equal(resourceCount(resourceInventory,'Up-Grade'),1);
  assert.equal(resourceCount(resourceInventory,'unrecognized item'),null);
  assert.equal(resourceCount(parse(makeSave(version,16,31,{resources:[]})).resourceInventory,'Heart Scale'),0);
  bytes[size+0x18401]^=1;
  assert.equal(parse(bytes).sequence,15);
  assert.equal(resourceCount(parse(bytes).resourceInventory,'Heart Scale'),null);
  assert.equal(parse(makeSave(version,15,30,{resources:[[72,2],[72,1]]})).resourceInventory,undefined);
 }
});
test('Malformed lengths and blank saves rejected',()=>{
 assert.throws(()=>parse(new Uint8Array(4)),/512 KiB/);
 assert.throws(()=>parse(new Uint8Array(0x80000)),/No valid/);
});

test('Gen V machine pouch distinguishes empty, full, invalid, and active-bank evidence',()=>{
 const ids=[...Array.from({length:92},(_,i)=>328+i),618,619,620,...Array.from({length:6},(_,i)=>420+i)];
 for(const version of [20,21,22,23]){
  const size=version>=22?0x26000:0x24000;
  const empty=makeSave(version,12,38,{machines:[]});
  assert.deepEqual(parse(empty).machineInventory,[]);
  const owned=makeSave(version,12,38,{machines:ids.map(id=>[id,1])});
  const snapshot=Buffer.from(owned);
  assert.equal(parse(owned).machineInventory.length,101);
  for(const item of ['tm01','tm92','tm93','tm95','hm01','hm06'])
   assert.ok(parse(owned).machineInventory.includes(item),item);
  assert.deepEqual(owned,snapshot);
  owned[size+0x18a24]^=1;
  const damaged=parse(owned);
  assert.equal(damaged.sequence,12);
  assert.equal(damaged.machineInventory,undefined);
  const zeroCount=makeSave(version,12,38,{machines:[[328,0],[426,1],[620,1],[425,1]]});
  assert.deepEqual(parse(zeroCount).machineInventory,['hm06','tm95']);
 }
});

test('BW2 active Key System difficulty is checksum validated and edition scoped',()=>{
 for(const version of [22,23]){
  for(const [stored,expected] of [[null,'Normal'],['Easy','Easy'],['Normal','Normal'],['Challenge','Challenge'],['Unknown',undefined]]){
   assert.equal(parse(makeSave(version,14,34,{difficulty:stored})).difficulty,expected);
  }
  const corrupted=makeSave(version,14,34,{difficulty:'Challenge'});
  corrupted[0x26000+0x25850]^=1;
  assert.equal(parse(corrupted).sequence,14);
  assert.equal(parse(corrupted).difficulty,undefined);
 }
 for(const version of [20,21])assert.equal(parse(makeSave(version,14,34,{difficulty:'Challenge'})).difficulty,undefined);
});
