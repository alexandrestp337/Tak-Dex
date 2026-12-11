const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const parser=require('../../gen6-save');
const reference=require('../../db74/gen6-save-reference.json');
const fixtures=[['x','X'],['y','Y'],['or','Omega Ruby'],['as','Alpha Sapphire']];
const main=key=>gunzipSync(fs.readFileSync(__dirname+'/fixtures/gen6/'+key+'.main.gz'));
const sealParty=bytes=>bytes.writeUInt16LE(parser.crc16(bytes.subarray(0x14200,0x1481c)),bytes.length-0x200+20+18*8+6);
for(const [key,game] of fixtures)test('PKHeX independently decoded '+game+' main',()=>{
 const bytes=main(key),expected=require('./fixtures/gen6/'+key+'.json');
 const fingerprint=()=>createHash('sha256').update(bytes).digest('hex');
 const before=fingerprint(),result=parser.parse(bytes,reference);
 assert.equal(fingerprint(),before);
 assert.equal(result.game,game);
 assert.equal(result.sequence,null);
 assert.deepEqual(JSON.parse(result.trainerKey),[expected.edition,expected.ID32,'Oracle']);
 assert.equal(result.progression.badgeCount,expected.Badges.toString(2).replaceAll('0','').length);
 assert.equal(result.progression.postgame,undefined);
 assert.equal(result.pokemon.length,expected.PartyCount);
 for(const [i,mon] of result.pokemon.entries()){
  const box=expected.pokemon[i];
  for(const name of ['species','form','pid','encryptionConstant','egg','level','currentHP','nature','shiny','itemId','abilityId','abilitySlot'])
   assert.equal(mon[name],box[name],name);
  for(const name of ['stats','ivs','evs'])assert.deepEqual(Object.values(mon[name]),box[name]);
  assert.deepEqual(mon.moves.map(move=>move?.id??0),box.moveIds);
  assert.deepEqual(mon.moves.map(move=>move?.remainingPP??0),box.pp);
  assert.deepEqual(mon.moves.map(move=>move?.ppUps??0),box.ppUps);
 }
 assert.equal(result.pokemon[0].pid,result.pokemon[1].pid);
 assert.notEqual(result.pokemon[0].identity,result.pokemon[1].identity);
 assert.ok(parser.pokemonId(result.pokemon[0],game,reference)>10000);
});
test('Generation VI invalid containers, blocks and PK6 records fail closed',()=>{
 assert.throws(()=>parser.parse(Buffer.alloc(0x5a00),reference),/decrypted raw/);
 let bytes=main('x');bytes[bytes.length-0x1f0]^=1;
 assert.throws(()=>parser.parse(bytes,reference),/footer/);
 bytes=main('x');bytes[0x420c]^=1;
 assert.throws(()=>parser.parse(bytes,reference),/block 11/);
 bytes=main('or');bytes[0x14208]^=1;sealParty(bytes);
 assert.throws(()=>parser.parse(bytes,reference),/Pokémon checksum/);
 bytes=main('or');bytes[0x14200+6*260]=7;sealParty(bytes);
 assert.throws(()=>parser.parse(bytes,reference),/party count/);
 bytes=main('or');bytes[0x14004]=24;
 bytes.writeUInt16LE(parser.crc16(bytes.subarray(0x14000,0x14170)),bytes.length-0x200+20+17*8+6);
 assert.throws(()=>parser.parse(bytes,reference),/edition/);
 bytes=main('as');bytes.copy(bytes,0x14200+260,0x14200,0x14200+260);sealParty(bytes);
 assert.throws(()=>parser.parse(bytes,reference),/indistinguishable/);
 bytes=main('or');bytes[0x14200+6*260]=0;sealParty(bytes);
 assert.deepEqual(parser.parse(bytes,reference).pokemon,[]);
});
