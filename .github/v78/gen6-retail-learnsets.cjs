/* Compare base-species level and machine learnsets against pinned Gen VI retail data. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../..','db74');
const core=path.resolve(process.argv[2],'PKHeX.Core');
const byteData=path.join(core,'Resources','byte');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json'),'utf8'));
const index=read('index');
const catalogs=read('machines');
const moveIDs=new Map(Object.entries(index.moves).map(([id,name])=>[name,Number(id)]));
const pokemon=Object.assign({},...index.chunks.filter(chunk=>chunk<=11).map(chunk=>read('p'+chunk)));
const report={};
for(const [game,group,tag,size] of [['X/Y',15,'xy',0x40],['ORAS',16,'ao',0x50]]){
 const data=fs.readFileSync(path.join(byteData,'levelup','lvlmove_'+tag+'.pkl'));
 const eggData=fs.readFileSync(path.join(byteData,'eggmove','eggmove_'+tag+'.pkl'));
 const personal=fs.readFileSync(path.join(byteData,'personal','personal_'+tag));
 assert.equal(data.toString('ascii',0,2),tag);
 assert.equal(eggData.toString('ascii',0,2),tag);
 const eggSpeciesCount=eggData.readUInt16LE(2);
 assert.ok(eggSpeciesCount>=715);
 assert.ok(data.readUInt16LE(2)>721&&personal.length>=722*size);
 const machineMoves=catalogs[index.groups[group]].slice().sort((a,b)=>{
  const ordinal=item=>Number(item.slice(2))+(item.startsWith('hm')?100:0);
  return ordinal(a.item)-ordinal(b.item);
 }).map(({move})=>moveIDs.get(move));
 assert.equal(machineMoves.length,group===15?105:107);
 assert.ok(machineMoves.every(Number.isInteger));
 const code=fs.readFileSync(path.join(core,'Legality','LearnSource','Sources','LearnSource6'+tag.toUpperCase()+'.cs'),'utf8');
 const machineList=code.match(/MachineMoves =>\s*\[([^\]]+)\]/)[1].replace(/\/\/[^\n]*/g,'');
 assert.deepEqual(machineMoves,(machineList.match(/\d+/g)||[]).map(Number));
 const create=()=>({retail:0,matched:0,missing:{},extra:{}});
 const levelUp=create(),machine=create(),egg=create();
 for(let id=1;id<=721;id++){
  const actual=pokemon[id]?.[10];
  assert.ok(actual,index.species[id]);
  const key=index.species[id];
  const start=data.readUInt16LE(4+id*2),end=data.readUInt16LE(4+(id+1)*2);
  assert.ok((end-start)%3===0&&end>=start&&end<=data.length);
  const count=(end-start)/3;
  const retailLevel=Array.from({length:count},(_,slot)=>
   [data.readUInt16LE(start+slot*2),data[start+count*2+slot]].join(':'));
  const retailMachine=machineMoves.filter((_,slot)=>personal[id*size+0x28+(slot>>3)]&(1<<(slot&7)));
  const eggStart=id<eggSpeciesCount?eggData.readUInt16LE(4+id*2):eggData.length;
  const eggEnd=id<eggSpeciesCount?eggData.readUInt16LE(4+(id+1)*2):eggData.length;
  assert.ok((eggEnd-eggStart)%2===0&&eggEnd>=eggStart&&eggEnd<=eggData.length);
  const retailEgg=Array.from({length:(eggEnd-eggStart)/2},(_,slot)=>eggData.readUInt16LE(eggStart+slot*2));
  const localLevel=actual.filter(([,version,method])=>version===group&&method===1).map(([move,,,level])=>[move,level].join(':'));
  const localMachine=actual.filter(([,version,method])=>version===group&&method===4).map(([move])=>move);
  const localEgg=actual.filter(([,version,method])=>version===group&&method===2).map(([move])=>move);
  for(const [stat,reference,local] of [[levelUp,retailLevel,localLevel],[machine,retailMachine,localMachine],[egg,retailEgg,localEgg]]){
   const a=new Set(reference),b=new Set(local);
   const missing=[...a].filter(entry=>!b.has(entry)), extra=[...b].filter(entry=>!a.has(entry));
   stat.retail+=a.size;
   stat.matched+=a.size-missing.length;
   if(missing.length)stat.missing[key]=missing;
   if(extra.length)stat.extra[key]=extra;
  }
 }
 report[game]={levelUp,machine,egg};
}
console.log(JSON.stringify(report,null,2));
