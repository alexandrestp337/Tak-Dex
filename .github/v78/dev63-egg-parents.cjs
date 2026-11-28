/* Generate direct Gen VI Egg move examples from the pinned PokéAPI CSV snapshot. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const source=process.argv[2];
assert.ok(source,'Pass the pinned PokéAPI CSV directory');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'db74',name+'.json'),'utf8'));
function csv(name){
 const [header,...lines]=fs.readFileSync(path.join(source,name+'.csv'),'utf8').trim().split(/\r?\n/);
 const columns=header.split(',');
 return lines.map(line=>Object.fromEntries(line.split(',').map((value,i)=>[columns[i],value])));
}
const context={};
vm.runInNewContext(fs.readFileSync(path.join(root,'acquisition-v77.js'),'utf8'),context);
const index=read('index'),provider=context.takDexAcquisitionV77;
const baseSpecies=new Map(csv('pokemon_species').map(row=>[Number(row.id),row]));
const groups=new Map();
for(const row of csv('pokemon_egg_groups')){
 const id=Number(row.species_id),group=Number(row.egg_group_id);
 if(!groups.has(id))groups.set(id,new Set());
 groups.get(id).add(group);
}
const starterChildren={15:['chespin','fennekin','froakie'],16:['treecko','torchic','mudkip']};
const localChildren={
 15:['eevee','ralts','gible','riolu','honedge','fletchling'],
 16:['ralts','shroomish','makuhita','aron','electrike','lotad','seedot']
};
const versionGroups={X:15,Y:15,'Omega Ruby':16,'Alpha Sapphire':16};
const learnsets=new Map(index.chunks.flatMap(chunk=>Object.entries(read('p'+chunk)).map(([id,row])=>[Number(id),row[10]])));
const dayCare={
 15:'Route 7 Pokémon Day Care',
 16:'Route 117 Pokémon Day Care'
};
const additions=read('oras-encounter-additions');
const output={};
const coverage={};
for(const [game,group] of Object.entries(versionGroups)){
 const encounters=read('e-'+game.toLowerCase().replaceAll(' ','-'));
 const parents=[];
 const entries={...encounters.entries};
 for(const [id,rows] of Object.entries(additions[game]||{}))entries[id]=[...(entries[id]||[]),...rows];
 for(const [idText,rows] of Object.entries(entries)){
  const id=Number(idText),species=baseSpecies.get(id),eggGroups=groups.get(id);
  if(!species||!eggGroups||eggGroups.has(13)||eggGroups.has(15)||!['0','1','2','3','4','5','6','7'].includes(species.gender_rate))continue;
  const route=rows.map(row=>({row,gate:provider.encounterRoute(game,row)}))
   .filter(({row,gate})=>gate&&gate.rank<=7&&row[2]>0&&!['gift','static','gift-egg'].includes(row[1]))
   .sort((a,b)=>a.gate.rank-b.gate.rank||a.row[2]-b.row[2]||a.row[0].localeCompare(b.row[0]))[0];
  if(route)parents.push({id,route,eggGroups});
 }
 output[game]={};
 coverage[game]={eligible:0,documented:0};
 const native=new Set(parents.map(({id})=>id));
 const children=[...starterChildren[group],...localChildren[group].filter(name=>native.has(index.pokemon[name]))];
 for(const child of children){
  const childId=index.pokemon[child],eggGroups=groups.get(childId);
  const eggMoves=new Set(learnsets.get(childId).filter(([,version,method])=>version===group&&method===2).map(([move])=>move));
  const routes=[];
  for(const move of eggMoves){
   const donors=parents.flatMap(({id,route,eggGroups:parentGroups})=>{
    if(id===childId||![...eggGroups].some(g=>parentGroups.has(g)))return [];
    const levels=learnsets.get(id)?.filter(([m,v,method,level])=>m===move&&v===group&&method===1&&level>0).map(row=>row[3]);
    if(!levels?.length)return [];
    const level=Math.min(...levels);
    const parent=index.species[id];
    return [{parent,level,place:route.gate.place,method:route.row[1],rank:route.gate.rank,
     min:route.row[2],max:route.row[3],access:route.gate.note}];
   }).sort((a,b)=>a.rank-b.rank||a.level-b.level||a.parent.localeCompare(b.parent));
   if(donors.length)routes.push({move:index.moves[move],dayCare:dayCare[group],...donors[0]});
  }
  output[game][child]=routes.sort((a,b)=>a.move.localeCompare(b.move));
  coverage[game].eligible+=eggMoves.size;
  coverage[game].documented+=routes.length;
 }
}
console.error(JSON.stringify(coverage));
console.log(JSON.stringify(output));
