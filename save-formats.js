/* One format registry for read-only save snapshots. */
(function(root){
 'use strict';
 const gen5Games=['Black','White','Black 2','White 2'],gen6Games=['X','Y','Omega Ruby','Alpha Sapphire'];
 const gen5Forms={
  351:[10013,10014,10015],386:[10001,10002,10003],413:[10004,10005],
  479:[10008,10009,10010,10011,10012],487:[10007],492:[10006],
  550:[10016],555:[10017],641:[10019],642:[10020],645:[10021],
  646:[10023,10022],647:[10024],648:[10018],
 };
 const loaders=new Map();
 function reference(generation){
  if(!loaders.has(generation)){
   const file=generation===6?'gen6-save-reference.json':'gen5-save-names.json';
   loaders.set(generation,fetch('./db74/'+file).then(r=>{
    if(!r.ok)throw Error('Save reference unavailable.');
    return r.json();
   }).catch(error=>{loaders.delete(generation);throw error;}));
  }
  return loaders.get(generation);
 }
 function generation(game){return gen6Games.includes(game)?6:gen5Games.includes(game)?5:null;}
 async function parse(input){
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
  if(bytes.length===0x80000)return root.takDexGen5Save.parse(bytes);
  if(root.takDexGen6Save.supportsLength(bytes.length))return root.takDexGen6Save.parse(bytes,await reference(6));
  throw Error('Choose a raw Generation V .sav or a decrypted Generation VI main file.');
 }
 function pokemonId(record,game,lookup){
  return generation(game)===6?root.takDexGen6Save.pokemonId(record,game,lookup):
   gen5Forms[record.species]?.[record.form-1]??record.species;
 }
 const supportsLength=size=>size===0x80000||root.takDexGen6Save.supportsLength(size);
 root.takDexSaveFormats={parse,reference,generation,pokemonId,supportsLength};
})(globalThis);
