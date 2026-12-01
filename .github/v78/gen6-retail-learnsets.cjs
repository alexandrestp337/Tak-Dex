/* Compare base or form learnsets against the pinned Gen VI retail data. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {retailIndex}=require('./gen6-form-indices.cjs');

const root=path.resolve(__dirname,'../..','db74');
const core=path.resolve(process.argv[2],'PKHeX.Core');
const byteData=path.join(core,'Resources','byte');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json'),'utf8'));
const index=read('index');
const catalogs=read('machines');
const moveIDs=new Map(Object.entries(index.moves).map(([id,name])=>[name,Number(id)]));
const forms=process.argv.includes('--forms');
const chunks=forms?[156,157]:index.chunks.filter(chunk=>chunk<=11);
const pokemon=Object.assign({},...chunks.map(chunk=>read('p'+chunk)));
const readCode=name=>fs.readFileSync(path.join(core,'PersonalInfo','Info',name+'.cs'),'utf8');
const key=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
const byName=new Map([...moveIDs].map(([name,id])=>[key(name),id]));
const typeTutors=[...readCode('PersonalInfo5BW').match(/TypeTutorMoves =>\s*\[([^\]]+)\]/)[1].matchAll(/Move\.(\w+)/g)]
 .map(([,name])=>byName.get(key(name)));
const groupTutors=[];
for(const [group,row] of [...readCode('PersonalInfo6AO').matchAll(/TutorMoves(\d+) =>\s*\[([^\]]+)\]/g)].map(([,n,values])=>[+n,values])){
 const names=(row.match(/\d+/g)||[]).map(Number);
 groupTutors.push(...names.map((id,slot)=>[id,0x40+(group-1)*4+(slot>>3),slot&7]));
}
assert.equal(typeTutors.length,8);
assert.equal(groupTutors.length,63);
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
 const levelUp=create(),machine=create(),egg=create(),tutor=create();
 // The ORAS format has unused B2W2 tutor bits for Sleep Talk, Roost
 // and Dark Pulse. Their retail ORAS sources are TMs, not resort tutors.
 const retailResort=groupTutors.filter(([id])=>!machineMoves.includes(id));
 assert.deepEqual(groupTutors.filter(([id])=>machineMoves.includes(id)).map(([id])=>id).sort((a,b)=>a-b),[214,355,399]);
 assert.equal(retailResort.length,60);
 const tutorFlags=[...typeTutors.map((id,slot)=>[id,0x38,slot]),...(group===16?retailResort:[])];
 const comparableTutors=new Set(tutorFlags.map(([id])=>id));
 const startId=forms?10001:1,lastId=forms?(group===15?10063:10090):721;
 for(let id=startId;id<=lastId;id++){
  const actual=pokemon[id]?.[10];
  assert.ok(actual,index.species[id]);
  const [key,species]=pokemon[id];
  const slotId=retailIndex(personal,size,key,species,id);
  const start=data.readUInt16LE(4+slotId*2),end=data.readUInt16LE(4+(slotId+1)*2);
  assert.ok((end-start)%3===0&&end>=start&&end<=data.length);
  const count=(end-start)/3;
  const retailLevel=Array.from({length:count},(_,slot)=>
   [data.readUInt16LE(start+slot*2),data[start+count*2+slot]].join(':'));
  const retailMachine=machineMoves.filter((_,slot)=>personal[slotId*size+0x28+(slot>>3)]&(1<<(slot&7)));
  const eggStart=species<eggSpeciesCount?eggData.readUInt16LE(4+species*2):eggData.length;
  const eggEnd=species<eggSpeciesCount?eggData.readUInt16LE(4+(species+1)*2):eggData.length;
  assert.ok((eggEnd-eggStart)%2===0&&eggEnd>=eggStart&&eggEnd<=eggData.length);
  const retailEgg=Array.from({length:(eggEnd-eggStart)/2},(_,slot)=>eggData.readUInt16LE(eggStart+slot*2));
  const localLevel=actual.filter(([,version,method])=>version===group&&method===1).map(([move,,,level])=>[move,level].join(':'));
  const localMachine=actual.filter(([,version,method])=>version===group&&method===4).map(([move])=>move);
  const localEgg=actual.filter(([,version,method])=>version===group&&method===2).map(([move])=>move);
  const retailTutor=tutorFlags.filter(([,offset,bit])=>personal[slotId*size+offset]&(1<<bit)).map(([move])=>move);
  const localTutor=actual.filter(([move,version,method])=>version===group&&method===3&&comparableTutors.has(move)).map(([move])=>move);
  const checks=[[levelUp,retailLevel,localLevel],[machine,retailMachine,localMachine],
   [egg,retailEgg,localEgg],[tutor,retailTutor,localTutor]];
  for(const [stat,reference,local] of checks){
   const a=new Set(reference),b=new Set(local);
   const missing=[...a].filter(entry=>!b.has(entry)), extra=[...b].filter(entry=>!a.has(entry));
   stat.retail+=a.size;
   stat.matched+=a.size-missing.length;
   if(missing.length)stat.missing[key]=missing;
   if(extra.length)stat.extra[key]=extra;
  }
 }
 report[game]={levelUp,machine,egg,tutor};
 if(Object.values(report[game]).some(stat=>Object.keys(stat.missing).length||Object.keys(stat.extra).length))process.exitCode=1;
}
console.log(JSON.stringify(report,null,2));
