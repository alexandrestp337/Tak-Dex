const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const vm=require('node:vm');

const root=path.resolve(__dirname,'../..'),context={};
vm.runInNewContext(fs.readFileSync(path.join(root,'acquisition-v77.js'),'utf8'),context);
const acquisition=context.takDexAcquisitionV77;
function pack(game){
 return require(path.join(root,'db74','e-'+game.toLowerCase().replaceAll(' ','-')+'.json'));
}

test('All visible X/Y and ORAS grouped encounters have a timing gate or a sourced note',()=>{
 const expected={
  X:[502,445,0],Y:[502,444,0],
  'Omega Ruby':[212,189,6],'Alpha Sapphire':[212,189,6]
 };
 for(const [game,sizes] of Object.entries(expected)){
  const data=pack(game),species=new Map(data.mons.map(row=>[row[0],row[1]]));
  let timed=0,conditional=0,filtered=0;
  for(const [id,rows] of Object.entries(data.entries)){
   const normalized=new Set();
   for(const raw of rows){
    const name=species.get(Number(id)),row=acquisition.encounterDisplay(game,raw,name);
    const key=JSON.stringify(row);
    if(!row||row!==raw&&normalized.has(key)){filtered++;continue;}
    if(row!==raw)normalized.add(key);
    if(acquisition.encounterRoute(game,row)){timed++;continue;}
    assert.ok(acquisition.conditionalEncounterNote(game,row,name),[game,name,row].join(' / '));
    conditional++;
   }
  }
  assert.deepEqual([timed,conditional,filtered],sizes);
 }
});

test('Egg parent asset validates and remains version scoped',()=>{
 const {bundleShape}=require(path.join(root,'offline-data.js'));
 const data=require(path.join(root,'db74','egg-parents-gen6.json'));
 assert.ok(bundleShape('egg-parents-gen6.json',data));
 assert.equal(bundleShape('egg-parents-gen6.json',{X:{}}),false);
 assert.equal(data.X.froakie.find(row=>row.move==='camouflage').parent,'stunfisk');
 assert.equal(data.Y.froakie.find(row=>row.move==='camouflage').parent,'skrelp');
 assert.equal(Object.hasOwn(data['Omega Ruby'],'lotad'),false);
 assert.equal(Object.hasOwn(data['Alpha Sapphire'],'seedot'),false);
});
