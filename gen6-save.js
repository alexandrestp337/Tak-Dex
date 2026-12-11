/* Read-only decrypted Generation VI main files. Layout and field provenance:
   PKHeX.Core at a5311f9f55a84376fd2e2499b25d9fb9640d9f2d. */
(function(root){
 'use strict';
 const games={24:'X',25:'Y',26:'Alpha Sapphire',27:'Omega Ruby'};
 const formats={
  [0x65600]:{key:'xy',versions:[24,25],move:617,item:717,ability:188,
   badges:['Bug','Cliff','Rumble','Plant','Voltage','Fairy','Psychic','Iceberg']},
  [0x76000]:{key:'ao',versions:[26,27],move:621,item:775,ability:191,
   badges:['Stone','Knuckle','Dynamo','Heat','Balance','Feather','Mind','Rain']},
 };
 const keys=['hp','attack','defense','speed','special-attack','special-defense'];
 const partyOffset=0x14200,storedSize=232,recordSize=260;
 const blockOrder=['0123','0132','0213','0312','0231','0321','1023','1032','2013','3012','2031','3021',
  '1203','1302','2103','3102','2301','3201','1230','1320','2130','3120','2310','3210'];
 const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const crcTable=Array.from({length:256},(_,byte)=>{
  let crc=byte<<8;
  for(let bit=0;bit<8;bit++)crc=((crc<<1)^((crc&0x8000)?0x1021:0))&0xffff;
  return crc;
 });
 function crc16(bytes){
  let crc=0xffff;
  for(const byte of bytes)crc=((crc<<8)^crcTable[(crc>>>8)^byte])&0xffff;
  return crc;
 }
 function decryptWords(data,start,end,seed){
  for(let i=start;i<end;i+=2){
   seed=(Math.imul(seed,0x41c64e6d)+0x6073)>>>0;
   data.setUint16(i,data.getUint16(i,true)^(seed>>>16),true);
  }
 }
 function identity(encryptionConstant,pid,originalTrainerId){
  return [encryptionConstant,pid,originalTrainerId].map(value=>value.toString(16).padStart(8,'0')).join(':');
 }
 function record(encrypted,layout,format){
  const bytes=Uint8Array.from(encrypted),data=view(bytes);
  const encryptionConstant=data.getUint32(0,true);
  decryptWords(data,8,storedSize,encryptionConstant);
  decryptWords(data,storedSize,recordSize,encryptionConstant);
  const payload=bytes.slice(8,storedSize);
  const order=blockOrder[((encryptionConstant>>>13)&31)%24];
  for(let i=0;i<4;i++){
   const offset=Number(order[i])*56;
   bytes.set(payload.subarray(offset,offset+56),8+i*56);
  }
  const u16=offset=>data.getUint16(offset,true),u32=offset=>data.getUint32(offset,true);
  let sum=0;
  for(let i=8;i<storedSize;i+=2)sum+=u16(i);
  if((sum&0xffff)!==u16(6)||u16(4)!==0)throw Error('Invalid Generation VI party Pokémon checksum.');
  const species=u16(8),form=bytes[0x1d]>>>3,pid=u32(0x18),originalTrainerId=u32(0x0c);
  const nature=bytes[0x1c],abilityId=bytes[0x14],abilitySlot=bytes[0x15],itemId=u16(0x0a);
  const level=bytes[0xec],currentHP=u16(0xf0),ivWord=u32(0x74),egg=Boolean(ivWord&0x40000000);
  const stats=Object.fromEntries(keys.map((key,i)=>[key,u16(0xf2+2*i)]));
  const currentHandler=bytes[0x93];
  if(species<1||species>721||form>=(format.counts[species]??1)||nature>24||itemId>layout.item||
     abilityId<1||abilityId>layout.ability||![1,2,4].includes(abilitySlot)||currentHandler>1||
     (level>100||!egg&&(level<1||Object.values(stats).some(value=>value<1)))||currentHP>stats.hp)
   throw Error('Invalid Generation VI party Pokémon fields.');
  const moves=Array.from({length:4},(_,i)=>{
   const id=u16(0x5a+2*i),remainingPP=bytes[0x62+i],ppUps=bytes[0x66+i];
   if(id>layout.move||ppUps>3||(!id&&(remainingPP||ppUps)))throw Error('Invalid Generation VI move data.');
   return id?{id,remainingPP,ppUps}:null;
  });
  return {species,form,pid,encryptionConstant,originalTrainerId,identity:identity(encryptionConstant,pid,originalTrainerId),
   generation:6,egg,level,stats,currentHP,nature,moves,abilityId,abilitySlot,itemId,statusWord:u32(0xe8),
   friendship:bytes[currentHandler?0xa2:0xca],shiny:((pid>>>16)^(pid&0xffff)^(originalTrainerId>>>16)^(originalTrainerId&0xffff))<16,
   ivs:Object.fromEntries(keys.map((key,i)=>[key,(ivWord>>>(i*5))&31])),
   evs:Object.fromEntries(keys.map((key,i)=>[key,bytes[0x1e+i]]))};
 }
 function parse(input,reference){
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
  const layout=formats[bytes.length];
  if(!layout)throw Error('Choose a decrypted raw X, Y, Omega Ruby or Alpha Sapphire main file.');
  const data=view(bytes),footer=bytes.length-0x200,u16=offset=>data.getUint16(offset,true),u32=offset=>data.getUint32(offset,true);
  if(u32(footer+16)!==0x42454546)throw Error('Invalid Generation VI save footer.');
  const format=reference.versions[layout.key];
  for(const [index,[start,length]] of format.blocks.entries()){
   const field=footer+20+index*8;
   if(u32(field)!==length||u16(field+4)!==index||u16(field+6)!==crc16(bytes.subarray(start,start+length)))
    throw Error('Invalid Generation VI save block '+index+'.');
  }
  const status=format.blocks[17][0],misc=format.blocks[11][0],version=bytes[status+4],count=bytes[partyOffset+6*recordSize];
  if(!layout.versions.includes(version)||count>6)throw Error('Invalid Generation VI save edition or party count.');
  const pokemon=Array.from({length:count},(_,i)=>record(bytes.subarray(partyOffset+i*recordSize,partyOffset+(i+1)*recordSize),layout,format));
  if(new Set(pokemon.map(mon=>mon.identity)).size!==pokemon.length)throw Error('The save contains indistinguishable party identities.');
  const name=[];
  for(let i=0;i<13;i++){
   const character=u16(status+0x48+i*2);
   if(!character)break;
   name.push(character);
  }
  const badgeMask=bytes[misc+0xc],badges=layout.badges.filter((_,i)=>badgeMask&(1<<i));
  // Secure values in the BEEF footer are not an established monotonic revision.
  return {game:games[version],generation:6,sequence:null,pokemon,
   trainerKey:JSON.stringify([version,u32(status),String.fromCharCode(...name)]),
   progression:{badgeCount:badges.length,badges}};
 }
 const adapter={parse,identity,crc16,supportsLength:size=>Object.hasOwn(formats,size),
  pokemonId:(record,game,reference)=>reference.versions[game==='X'||game==='Y'?'xy':'ao'].forms[record.species]?.[record.form]??record.species};
 if(typeof module==='object')module.exports=adapter;
 else root.takDexGen6Save=adapter;
})(globalThis);
