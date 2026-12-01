const assert=require('node:assert/strict');
const test=require('node:test');
const vm=require('node:vm');
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const expected=new Map([
 ['Gen1_Red_Blue.png',['Red','Blue']],['Gen1_Yellow.png',['Yellow']],
 ['Gen2_GSC.jpg',['Gold','Silver','Crystal']],['Gen3_Ruby_Sapphire.jpg',['Ruby','Sapphire']],
 ['Gen3_Emerald.jpg',['Emerald']],['Gen3_FRLG.jpg',['FireRed','LeafGreen']],
 ['Gen4_Diamond_Pearl.jpg',['Diamond','Pearl']],['Gen4_Platinum.jpg',['Platinum']],
 ['Gen4_HGSS.jpg',['HeartGold','SoulSilver']],['Gen6_XY.jpg',['X','Y']],
 ['Gen6_ORAS.jpg',['Omega Ruby','Alpha Sapphire']]
]);
const source=fs.readFileSync(path.join(__dirname,'../../map-artwork.js'),'utf8');
function context(enabled){
 const global={window:{},document:{querySelector:()=>enabled?{}:null}};
 vm.runInNewContext(source,global);
 return global.window.takDexMapArtwork;
}
test('Restricted map assets require opt-in and reuse one original per edition group',()=>{
 const disabled=context(false),enabled=context(true);
 let bytes=0;
 for(const [filename,games] of expected){
  assert.equal(disabled.forGame(games[0]),undefined);
  const image=enabled.forGame(games[0]);
  assert.equal(image.file,filename);
  for(const game of games)assert.equal(enabled.forGame(game),image);
  assert.match(enabled.urlFor(image),/^\.\/map-artwork\/[a-z\d_]+\.(png|jpg)\?v=[0-9a-f]{12}$/i);
  bytes+=image.bytes;
 }
 assert.equal(bytes,88472847);
 for(const g of ['Black','White','Black 2','White 2','Moon','Shield','Scarlet'])assert.equal(enabled.forGame(g),undefined);
});
test('Digitized locations and route hit regions stay in the corresponding original image',()=>{
 const maps=context(true);
 for(const [name,games] of expected){
  const image=maps.forGame(games[0]),[w,h]=image.dimensions;
  const kinds=new Set(),names=new Set();
  for(const [place,kind,...coords] of image.anchors){
   assert.ok(!names.has(place),`${name}: duplicate ${place}`);
   names.add(place);kinds.add(kind);
   assert.ok(kind==='route'?coords.length>=4&&coords.length%2===0:coords.length===2,place);
   for(const [i,value] of coords.entries())assert.ok(value>=0&&value<(i%2?h:w),`${name}: ${place}`);
  }
  for(const kind of ['town','route','landmark'])assert.ok(kinds.has(kind),`${name}: ${kind}`);
  if(process.env.TD_MAP_ORIGINALS){
   const bytes=fs.readFileSync(path.join(process.env.TD_MAP_ORIGINALS,name));
   assert.equal(bytes.length,image.bytes,name);
   assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),image.sha256,name);
  }
 }
});
test('Explicit Unova downloads preserve accepted URLs and original file hashes',()=>{
 const maps=context(false);
 for(const [game,url] of [
  ['Black','./unova-black-v78.jpg?v=74.8.3'],['White','./unova-white-v78.jpg?v=74.8.3'],
  ['Black 2','./unova-black-2-v74.jpg?v=74.6.1'],['White 2','./unova-white-2-v74.jpg?v=74.6.1']
 ]){
  const image=maps.forPack(game);
  assert.equal(maps.urlFor(image),url);
  const bytes=fs.readFileSync(path.join(__dirname,'../..',image.file));
  assert.equal(bytes.length,image.bytes);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),image.sha256);
 }
});
