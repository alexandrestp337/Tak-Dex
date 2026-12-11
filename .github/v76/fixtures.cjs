const keys=['hp','attack','defense','speed','special-attack','special-defense'];
const orders=['0123','0132','0213','0312','0231','0321','1023','1032','2013','3012','2031','3021',
 '1203','1302','2103','3102','2301','3201','1230','1320','2130','3120','2310','3210'];
const variants=[[0x24000,0x8c,0x68],[0x26000,0x94,0xb0]];
function crc(buffer) {
 let high=255,low=255;
 for(const byte of buffer){
  let x=byte^high;
  x^=x>>>4;
  high=(low^(x>>>3)^(x<<4))&255;
  low=(x^(x<<5))&255;
 }
 return high*256+low;
}
function bank(bytes,version,offset,sequence,level,progress,roster) {
 const [size,footLength,trainerLength]=variants[version>=22?1:0];
 const party=offset+0x18e00, trainer=offset+0x19400, footer=offset+size-256;
 roster??=[{}];
 bytes[party+4]=roster.length;
 bytes[trainer+31]=version;
 if(progress?.trainer!=null)bytes.writeUInt32LE(progress.trainer,trainer+0x14);
 for(const [index,record] of roster.entries()){
  const mon=Buffer.alloc(220);
  const personality=record.pid??0x00034003;
  mon.writeUInt32LE(personality);
  mon.writeUInt16LE(record.species??550,8);
  mon.writeUInt16LE(record.item??287,10);
  mon.writeUInt16LE(0x4000,12);
  mon[0x14]=200;
  mon[0x15]=record.ability??91;
  mon[0x18]=252;
  (record.moves??[record.move??401]).forEach((move,slot)=>{
   mon.writeUInt16LE(move,0x28+2*slot);
   mon[0x30+slot]=move?9:0;
  });
  mon[0x34]=1;
  mon.writeUInt32LE(0x3fffffff,0x38);
  mon[0x40]=(record.form??1)<<3;
  mon[0x41]=3;
  mon[0x8c]=record.level??level;
  mon.writeUInt16LE(record.currentHP??29,0x8e);
  (record.stats??[120,100,73,88,65,71]).forEach((n,i)=>mon.writeUInt16LE(n,0x90+2*i));
  let checksum=0;
  for(let o=8;o<136;o+=2)checksum=(checksum+mon.readUInt16LE(o))%65536;
  mon.writeUInt16LE(checksum,6);
  const clear=Buffer.from(mon);
  const order=orders[((personality>>>13)&31)%24];
  [...order].forEach((position,index)=>clear.copy(mon,8+position*32,8+index*32,40+index*32));
  function encrypt(start,end,seed){
   for(let o=start;o<end;o+=2){
    seed=(BigInt(seed)*0x41c64e6dn+0x6073n)%0x100000000n;
    mon.writeUInt16LE(mon.readUInt16LE(o)^Number(seed>>16n),o);
   }
  }
  encrypt(8,136,checksum);
  encrypt(136,220,personality);
  mon.copy(bytes,party+8+index*220);
 }
 const blocks=[[party,0x534,26],[trainer,trainerLength,27]];
 if(progress){
  const sequel=version>=22,misc=offset+(sequel?0x21100:0x21200),event=offset+(sequel?0x1ff00:0x20100),bag=offset+0x18400;
  bytes[misc+4]=progress.mask||0;
  if(progress.clear)bytes[event+(sequel?0x35e:0x27c)+(2400>>3)]|=1<<(2400&7);
  const machines=[...(progress.machines||[]),...(progress.surf?[[422,1]]:[])];
  (progress.resources||[]).forEach(([id,count],i)=>{
   bytes.writeUInt16LE(id,bag+4*i);
   bytes.writeUInt16LE(count,bag+4*i+2);
  });
  machines.forEach(([id,count],i)=>{
   bytes.writeUInt16LE(id,bag+0x624+4*i);
   bytes.writeUInt16LE(count,bag+0x626+4*i);
  });
  if(sequel&&Object.hasOwn(progress,'difficulty')){
   const block=offset+0x25800,key=0xffeeddcc;
   bytes.writeUInt32LE(key,block+0x5c);
   const selection={Easy:0x31239,Normal:0x15657,Challenge:0x49589,Unknown:0x12345}[progress.difficulty];
   const encoded=selection==null?0:(selection^key)>>>0;
   bytes.writeUInt32LE(encoded,block+0x50);
   blocks.push([block,0x60,69]);
  }
  blocks.push([misc,sequel?0xf0:0xec,52],[event,sequel?0x4e0:0x3ec,45],[bag,sequel?0x9ec:0x9c0,25]);
 }
 for(const [start,length,index] of blocks){
  const value=crc(bytes.subarray(start,start+length));
  bytes.writeUInt16LE(value,start+length+2);
  bytes.writeUInt16LE(value,footer+index*2);
 }
 bytes.writeUInt16LE(sequence,footer+footLength);
 bytes.writeUInt16LE(crc(bytes.subarray(footer,footer+footLength)),footer+footLength+14);
}
function makeSave(version=21,sequence=11,level=38,progress,roster){
 const bytes=Buffer.alloc(524288);
 bank(bytes,version,0,sequence-1&0xffff,level-1,progress,roster);
 bank(bytes,version,variants[version>=22?1:0][0],sequence,level,progress,roster);
 return bytes;
}
module.exports={makeSave,keys};
