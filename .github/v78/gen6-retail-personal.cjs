/* Compare base species and indexed forms with the Gen VI retail personal data. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {retailIndex}=require('./gen6-form-indices.cjs');

const root=path.resolve(__dirname,'../..','db74');
const resources=path.resolve(process.argv[2],'PKHeX.Core','Resources');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file+'.json'),'utf8'));
const index=read('index');
const pokemon=Object.assign({},...index.chunks.filter(chunk=>chunk<=11||[156,157].includes(chunk)).map(chunk=>read('p'+chunk)));
const slug=name=>name.toLowerCase().replaceAll("'",'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const names=kind=>fs.readFileSync(path.join(resources,'text','other','en','text_'+kind+'_en.txt'),'utf8').replace(/^\uFEFF/,'').split(/\r?\n/).map(slug);
const types=names('Types'),abilities=names('Abilities');
function restore(rows,history,minGeneration){
 const patched=new Map(rows.map(row=>[row[0],row]));
 for(const [,changes] of Object.entries(history).filter(([gen])=>+gen>=minGeneration).sort((a,b)=>+b[0]-+a[0])){
  for(const row of changes){
   if(row[1]===null)patched.delete(row[0]);
   else patched.set(row[0],row);
  }
 }
 return [...patched.values()];
}
const result={};
for(const [game,tag,width] of [['X/Y','xy',0x40],['ORAS','ao',0x50]]){
 const personal=fs.readFileSync(path.join(resources,'byte','personal','personal_'+tag));
 assert.ok(personal.length/width>=722&&personal.length%width===0);
 const summary={baseSpecies:721,indexedForms:0,stats:{},types:{},abilities:{}};
 const lastForm=tag==='xy'?10063:10090;
 const mappedForms=new Map();
 const ids=[...Array.from({length:721},(_,i)=>i+1),...Array.from({length:lastForm-10000},(_,i)=>10001+i)];
 for(const id of ids){
  const [name,species,,,typing,pastTypes,activeAbilities,pastAbilities,stats,pastStats]=pokemon[id];
  const retailId=retailIndex(personal,width,name,species,id);
  if(id>721){summary.indexedForms++;mappedForms.set(retailId,name);}
  const record=personal.subarray(retailId*width,(retailId+1)*width);
  const statNames=['hp','attack','defense','speed','special-attack','special-defense'];
  const localStats=new Map(restore(stats,pastStats,6).map(([stat,base])=>[stat,base]));
  const actualStats=statNames.map(stat=>localStats.get(stat)),retailStats=[...record.subarray(0,6)];
  const changed=Object.entries(pastTypes).filter(([gen])=>+gen>=6).sort((a,b)=>+a[0]-+b[0])[0]?.[1]||typing;
  const actualTypes=changed.map(([,type])=>type),retailTypes=[...new Set([...record.subarray(6,8)].map(id=>types[id]))];
  const [ability1,ability2,hidden]=record.subarray(0x18,0x1B);
  const retailAbilities=[abilities[ability1],...(ability2!==ability1?[abilities[ability2]]:[]),
   ...(hidden!==ability1&&hidden!==ability2?[abilities[hidden]]:[])];
  const actualAbilities=restore(activeAbilities,pastAbilities,6).sort((a,b)=>a[0]-b[0]).map(([,ability])=>ability);
  for(const [kind,retail,actual] of [['stats',retailStats,actualStats],['types',retailTypes,actualTypes],['abilities',retailAbilities,actualAbilities]]){
   if(retail.join()!==actual.join())summary[kind][name]={id,retail,actual};
  }
 }
 // Count only alternates with explicit retail personal records. Cosmetic
 // alternates with no separate record have no comparable slot here.
 const distinct=new Set();
 const unindexed=[];
 for(let species=1;species<=721;species++){
  const base=personal.subarray(species*width,(species+1)*width);
  const formStart=base.readUInt16LE(0x1C),formCount=base[0x20];
  if(!formStart)continue;
  for(let form=1;form<formCount;form++){
   const slot=formStart+form-1;
   const candidate=personal.subarray(slot*width,(slot+1)*width);
   assert.equal(candidate.length,width);
   if(candidate.subarray(0,8).equals(base.subarray(0,8))&&
      candidate.subarray(0x18,0x1B).equals(base.subarray(0x18,0x1B)))continue;
   distinct.add(slot);
   if(!mappedForms.has(slot))unindexed.push({species:index.species[species],form,slot});
  }
 }
 summary.mechanicallyDistinctAlternateSlots={
  retail:distinct.size,matched:[...distinct].filter(slot=>mappedForms.has(slot)).length,unindexed
 };
 result[game]=summary;
}
console.log(JSON.stringify(result,null,2));
