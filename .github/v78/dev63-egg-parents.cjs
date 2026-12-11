/* Generate direct Gen VI Egg move examples from the pinned PokéAPI and PKHeX data. */
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../..');
const source=process.argv[2];
const pkhex=process.argv[3];
assert.ok(source&&pkhex,'Pass the pinned PokéAPI CSV directory and PKHeX checkout');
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
const assets=path.join(pkhex,'PKHeX.Core','Resources','byte');
function entries(file,tag,readEntry){
 const data=fs.readFileSync(path.join(assets,file));
 assert.equal(data.toString('ascii',0,2),tag);
 const count=data.readUInt16LE(2);
 assert.ok(count>=715);
 return Array.from({length:count},(_,id)=>{
  const offset=4+id*2;
  const from=data.readUInt16LE(offset),to=data.readUInt16LE(offset+2);
  assert.ok(from>=4+(count+1)*2&&to>=from&&to<=data.length);
  return readEntry(data.subarray(from,to));
 });
}
function words(bytes){
 assert.equal(bytes.length%2,0);
 return Array.from({length:bytes.length/2},(_,i)=>bytes.readUInt16LE(2*i));
}
function reference(tag,size){
 const personal=fs.readFileSync(path.join(assets,'personal','personal_'+tag));
 assert.equal(personal.length%size,0);
 assert.ok(personal.length>=722*size);
 const traits=Array.from({length:722},(_,id)=>({
  gender:personal[id*size+0x12],
  groups:new Set([personal[id*size+0x16],personal[id*size+0x17]])
 }));
 const eggs=entries('eggmove/eggmove_'+tag+'.pkl',tag,bytes=>new Set(words(bytes)));
 const levelUp=entries('levelup/lvlmove_'+tag+'.pkl',tag,bytes=>{
  assert.equal(bytes.length%3,0);
  const count=bytes.length/3;
  return words(bytes.subarray(0,count*2)).map((move,i)=>[move,bytes[count*2+i]]);
 });
 return {traits,eggs,levelUp,personal,size};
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
const evolutionRules=read('gen6-evolutions');
const priorExamples=JSON.parse(execFileSync('git',['show',
 'dce24a4e7493b77d69150ce9fb5015bd3d450fa8:db74/egg-parents-gen6.json'],{cwd:root,maxBuffer:4e6}));
const exclusiveChoice=Symbol('exclusive fossil choice');
const historical={15:reference('xy',0x40),16:reference('ao',0x50)};
const machines=read('machines');
const moveNumber=new Map(Object.entries(index.moves).map(([id,name])=>[name,Number(id)]));
const tutorContext={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'tutor-locations.js'),'utf8'),tutorContext);
const tutors=tutorContext.window.takDexTutorV73;
const tutorCode=fs.readFileSync(path.join(pkhex,'PKHeX.Core','PersonalInfo','Info','PersonalInfo6AO.cs'),'utf8');
const tutorFlags=new Map();
for(const group of [1,2,3,4]){
 const table=tutorCode.match(new RegExp('TutorMoves'+group+' => \\[([^\\]]+)\\]'))[1];
 for(const [slot,move] of (table.match(/\d+/g)||[]).map(Number).entries())tutorFlags.set(move,[0x40+(group-1)*4,slot]);
}
assert.equal(tutorFlags.size,63);
function trainingFor(game,group){
 const training=new Map();
 if(group===16)for(const tutor of tutors.at(game,'Battle Resort')){
  const move=moveNumber.get(tutor.move);
  const flag=tutorFlags.get(move);
  assert.ok(flag,tutor.move);
  training.set(move,{method:3,flag,rank:10,label:'Move Tutor',place:tutor.place,cost:tutor.cost,requirement:tutor.condition});
 }
 const order=item=>Number(item.slice(2))+(item.startsWith('hm')?100:0);
 for(const {item,move} of machines[index.groups[group]]){
  const gate=provider.machineGate(game,item),place=provider.machineLocation(game,item);
  if(!gate||!place)continue;
  training.set(moveNumber.get(move),{method:4,flag:[0x28,order(item)-1],rank:gate[0],label:item.toUpperCase(),
   place,cost:'',requirement:gate[1]});
 }
 return training;
}
const safariCode=fs.readFileSync(path.join(pkhex,'PKHeX.Core','Legality','Encounters','Templates','Gen6','EncounterArea6XY.cs'),'utf8');
const safariSpecies=new Set((safariCode.match(/AllFriendSafariSpecies\s*=>\s*\[([^\]]+)\]/)?.[1].match(/\d+/g)||[]).map(Number));
assert.equal(safariSpecies.size,187);
for(const id of [666,670])safariSpecies.add(id);
function encounterGate(game,id,row,verifiedMirage){
 const [area,method,min,max,conditions=[]]=row;
 if(game.length===1&&area.startsWith('friend-safari · ')&&method==='walk'&&min===30&&max===30&&safariSpecies.has(id)){
  const slot=conditions.find(condition=>/^friend-safari-slot-[123]$/.test(condition));
  if(slot){
   const type=area.split(' · ')[1];
   return {rank:10,place:'Friend Safari',note:'Postgame · '+type[0].toUpperCase()+type.slice(1)+
    '-type Friend Safari in Kiloude City. Requires slot '+slot.at(-1)+' unlocked.'};
  }
 }
 if(verifiedMirage)return {rank:7,place:provider.placeName(area,game),note:provider.conditionalEncounterNote(game,row,index.species[id])};
 return provider.encounterRoute(game,row);
}
// Incense babies cannot breed. Their evolved parent supplies the compatible Egg Groups.
const incenseFamilies={
 azurill:['Sea Incense','marill','azumarill'],
 budew:['Rose Incense','roselia','roserade'],
 chingling:['Pure Incense','chimecho'],
 happiny:['Luck Incense','chansey','blissey'],
 mantyke:['Wave Incense','mantine'],
 'mime-jr':['Odd Incense','mr-mime'],
 munchlax:['Full Incense','snorlax'],
 wynaut:['Lax Incense','wobbuffet'],
 bonsly:['Rock Incense','sudowoodo']
};
const splitFamilies=new Set(['nidoran-f','illumise','volbeat']);
function firstFamilyMember(id){
 let current=id;
 while(baseSpecies.get(current)?.evolves_from_species_id)current=Number(baseSpecies.get(current).evolves_from_species_id);
 return index.species[current];
}
const comparedByRank=(a,b)=>a.gate.rank-b.gate.rank||a.row[2]-b.row[2]||a.row[0].localeCompare(b.row[0]);
function motherSource(mother,group){
 if(!mother)return {};
 const [place,method,min,max]=mother.route.row;
 const source={mother:index.species[mother.id],motherPlace:mother.route.gate.place||place,
  motherMethod:method,motherMin:min,motherMax:max,motherAccess:mother.route.gate.note};
 if(mother.incense)Object.assign(source,{incense:mother.incense,incensePlace:group===15?'Coumarine City':'Slateport City'});
 return source;
}
function addChainRoutes(profiles,group){
 const compatible=(a,b)=>[...a].some(eggGroup=>b.has(eggGroup));
 let additions;
 do{
  const donors=new Map();
  for(const profile of profiles){
   if(!profile.mayPassEggMoves)continue;
   for(const route of profile.routes){
    if(!donors.has(route.move))donors.set(route.move,[]);
    donors.get(route.move).push({profile,route});
   }
  }
  additions=[];
  for(const profile of profiles){
   const documented=new Set(profile.routes.map(route=>route.move));
   for(const move of profile.moves){
    if(documented.has(move))continue;
    const donorsForMove=(donors.get(move)||[]).filter(({profile:donor,route})=>
     donor.child!==profile.child&&
     (!route[exclusiveChoice]||!profile.availableMother?.route.choice)&&compatible(donor.donorGroups,profile.eggGroups)&&
     !route.chain?.some(step=>step.offspring===profile.child));
    const selected=donorsForMove.sort((a,b)=>(a.route.chain?.length||0)-(b.route.chain?.length||0)||
     a.route.rank-b.route.rank||a.profile.child.localeCompare(b.profile.child))[0];
    if(!selected)continue;
    const {chain=[],move:_,dayCare:care,...source}=selected.route;
    const rank=Math.max(selected.route.rank,selected.profile.availableMother?.route.gate.rank||0,
     profile.availableMother?.route.gate.rank||0);
    additions.push([profile,{move,dayCare:care,parent:selected.profile.child,level:0,place:care,method:'egg',rank,
     min:1,max:1,access:'Hatch a male offspring that knows the move.',
     chain:[...chain,{offspring:selected.profile.child,...motherSource(selected.profile.availableMother,group),...source}],
     [exclusiveChoice]:selected.route[exclusiveChoice]||profile.availableMother?.route.choice,
     ...motherSource(profile.availableMother,group)}]);
   }
  }
  for(const [profile,route] of additions)profile.routes.push(route);
 }while(additions.length);
}
// Fixed sexes of story gifts are verified in the pinned Encounters6XY/AO files.
// 0 is male, 1 is female; undefined means the retail gift can be either.
const nativeGifts={
 15:{131:[3,'kalos-route-12','gift'],448:[3,'tower-of-mastery','gift',0]},
 16:{351:[5,'hoenn-route-119 · weather-institute','gift',1],
     319:[10,'battle-resort','gift',1],323:[10,'battle-resort','gift',1],
     175:[7,'lavaridge-town','gift-egg'],360:[4,'lavaridge-town','gift-egg']}
};
const fossilChoices={
 15:new Set([696,698]),
 16:new Set([345,347])
};
function verifiedGift(game,group,id,rows){
 const fact=nativeGifts[group][id];
 if(!fact)return null;
 const [rank,area,method,sex]=fact;
 const row=rows.find(([where,how])=>where===area&&how===method);
 const detail=row&&provider.conditionalEncounterNote(game,row,index.species[id]);
 if(!row||!detail)return null;
 return {row,sex,gate:{rank,note:detail,place:provider.placeName(area,game)}};
}
function verifiedFossil(game,group,id,rows){
 const species=index.species[id];
 const route=provider.lookup(game,species,rows);
 if(route?.source==='gen6-fossil-revival'){
  return {row:[route.place,'fossil',20,20,[]],gate:route,choice:fossilChoices[group].has(id)?id:null};
 }
 if(group!==15||!fossilChoices[group].has(id))return null;
 const [row]=rows.map(entry=>provider.encounterDisplay(game,entry,species)).filter(entry=>entry?.[1]==='fossil');
 if(!row)return null;
 const note=provider.conditionalEncounterNote(game,row,species);
 return {row,gate:{rank:1,place:'Ambrette Town · Fossil Lab',note},choice:id};
}
function buildOrigins(game,group,entries,reviewedMirage){
 const origins=new Map();
 function remember(id,route,role){
  if(!route)return;
  const entry=origins.get(id)||{};
  const prior=entry[role];
  if(!prior||comparedByRank(route,prior)<0)entry[role]=route;
  origins.set(id,entry);
 }
 const ids=new Set([...Object.keys(entries).map(Number),...Object.keys(nativeGifts[group]).map(Number),
  138,140,142,345,347,408,410,564,566,696,698]);
 for(const id of ids){
  if(id<1||id>721)continue;
  const rows=entries[id]||[];
  const wild=rows.map(row=>({row,gate:encounterGate(game,id,row,reviewedMirage.has(row))}))
   .filter(({row,gate})=>gate&&gate.rank<=10&&row[2]>0&&!['gift','static','gift-egg'].includes(row[1]))
   .sort(comparedByRank)[0];
  const gift=verifiedGift(game,group,id,rows),fossil=verifiedFossil(game,group,id,rows);
  for(const route of [wild,gift,fossil]){
   if(route?.sex!==1)remember(id,route,'father');
   if(route?.sex!==0)remember(id,route,'mother');
  }
 }
 let updated;
 do{
  updated=false;
  for(const [childId,[parentId,rules]] of Object.entries(evolutionRules)){
   const child=Number(childId),rule=rules.length===1?rules[0]:'';
   const level=Number(/^Level (\d+)\.$/.exec(rule)?.[1]);
   const friendship=/^Level up with high friendship(?: during the day| at night)?\.$/.test(rule);
   if((!level&&!friendship)||!origins.has(parentId))continue;
   for(const role of ['father','mother']){
    const parent=origins.get(parentId)[role],prior=origins.get(child)?.[role];
    if(!parent||prior&&prior.gate.rank<=parent.gate.rank)continue;
    const from=parent.evolution||{origin:parentId,steps:[]};
    const requirement=friendship?rule.slice(0,-1):'Level '+level;
    const evolution={origin:from.origin,steps:[...from.steps,[parentId,child,requirement]]};
    const steps=evolution.steps.map(([pre,post,condition])=>provider.placeName(index.species[pre],game)+
     ' → '+provider.placeName(index.species[post],game)+' ('+condition+')').join('; ');
    const row=[parent.row[0],'evolution',...parent.row.slice(2,4).map(caught=>Math.max(level||0,caught+Number(friendship)))];
    const detail=[parent.firstNote??parent.gate.note,steps].filter(Boolean).join(' · ');
    remember(child,{...parent,row,evolution,firstNote:parent.firstNote??parent.gate.note,gate:{...parent.gate,note:detail}},role);
    updated=true;
   }
  }
 }while(updated);
 return origins;
}
const output={};
const coverage={};
for(const [game,group] of Object.entries(versionGroups)){
 const {traits,eggs,levelUp,personal,size}=historical[group];
 const training=trainingFor(game,group);
 const encounters=read('e-'+game.toLowerCase().replaceAll(' ','-'));
 const parents=[],mothers=[];
 const entries={...encounters.entries};
 const reviewedMirage=new Set();
 for(const [id,rows] of Object.entries(additions[game]||{})){
  entries[id]=[...(entries[id]||[]),...rows];
  for(const row of rows)if(/^mirage-spot-(cave|forest|island|mountain) · /.test(row[0]))reviewedMirage.add(row);
 }
 for(const [id,{father,mother}] of buildOrigins(game,group,entries,reviewedMirage)){
  const trait=traits[id];
  if(!trait||trait.groups.has(13)||trait.groups.has(15)||trait.gender===255)continue;
  if(father&&trait.gender<254)parents.push({id,route:father,eggGroups:trait.groups});
  if(mother&&trait.gender>0)mothers.push({id,route:mother});
 }
 output[game]={};
 coverage[game]={recipients:0,eligible:0,documented:0};
 const native=new Set(parents.map(({id})=>id));
 const directChildren=mothers.filter(({id})=>{
  const species=baseSpecies.get(id);
  return species&&index.pokemon[species.identifier]===id&&!species.evolves_from_species_id&&!Object.hasOwn(incenseFamilies,species.identifier)&&!splitFamilies.has(species.identifier);
 }).map(({id})=>index.species[id]);
 const incenseChildren=new Map();
 for(const [baby,[incense,...evolutions]] of Object.entries(incenseFamilies)){
  const mother=mothers.filter(({id})=>evolutions.includes(index.species[id])).sort((a,b)=>
   a.route.gate.rank-b.route.gate.rank||a.route.row[2]-b.route.row[2])[0];
  if(mother)incenseChildren.set(baby,{...mother,incense});
 }
 const evolvedMothers=new Map();
 for(const mother of mothers){
  const child=firstFamilyMember(mother.id);
  if(child===index.species[mother.id]||Object.hasOwn(incenseFamilies,child)||splitFamilies.has(child))continue;
  const current=evolvedMothers.get(child);
  if(!current||comparedByRank(mother.route,current.route)<0)evolvedMothers.set(child,mother);
 }
 const direct=new Set([...starterChildren[group],...localChildren[group].filter(name=>native.has(index.pokemon[name])),...directChildren]);
 const availableMothers=new Map(mothers.map(mother=>[mother.id,mother]));
 const children=new Set([...direct,...incenseChildren.keys(),...evolvedMothers.keys()]);
 const profiles=[];
 for(const child of children){
  const childId=index.pokemon[child],caught=availableMothers.get(childId);
  const specialMother=caught&&(caught.route.gate.rank===10||['gift','gift-egg','fossil','evolution'].includes(caught.route.row[1]))?caught:null;
  const mother=incenseChildren.get(child)||(direct.has(child)?specialMother:evolvedMothers.get(child));
  const eggGroups=traits[mother?.id||childId].groups;
  const eggMoves=new Set(learnsets.get(childId).filter(([move,version,method])=>
   version===group&&method===2&&eggs[childId]?.has(move)).map(([move])=>move));
  if(!eggMoves.size)continue;
  const routes=[];
  for(const move of eggMoves){
   const candidates=parents.filter(({id,eggGroups:parentGroups,route})=>id!==childId&&
    (!mother?.route.choice||!route.choice)&&
    [...eggGroups].some(g=>parentGroups.has(g)));
   const toDonor=({id,route},level)=>({parent:index.species[id],level,place:route.gate.place,method:route.row[1],
    rank:Math.max(route.gate.rank,mother?.route.gate.rank||0),min:route.row[2],max:route.row[3],access:route.gate.note,
    [exclusiveChoice]:route.choice||mother?.route.choice});
   const donors=candidates.flatMap(candidate=>{
    const {id,route}=candidate;
    const levels=levelUp[id]?.filter(([m,level])=>m===move&&level>0&&learnsets.get(id)?.some(([local,v,method,at])=>
     local===m&&v===group&&method===1&&at===level)).map(row=>row[1]);
    if(!levels?.length)return [];
    if(!route.evolution?.steps.some(([, ,condition])=>condition.includes('high friendship')))
     return [toDonor(candidate,Math.min(...levels))];
    const reachable=levels.filter(level=>level>=route.row[2]);
    if(reachable.length)return [toDonor(candidate,Math.min(...reachable))];
    const reminder=provider.moveReminder(game);
    const donor=toDonor(candidate,0);
    return [{...donor,rank:Math.max(donor.rank,reminder.rank),training:{
     label:'Move Reminder',place:reminder.place,cost:'One Heart Scale',requirement:reminder.text.split(' · ').at(-1)
    }}];
   });
   if(!donors.length&&training.has(move)){
    const {method,flag:[offset,slot],rank,label,place,cost,requirement}=training.get(move);
    for(const candidate of candidates){
     const {id}=candidate;
     if(!(personal[id*size+offset+(slot>>3)]&(1<<(slot&7))))continue;
     if(!learnsets.get(id)?.some(([m,v,how])=>m===move&&v===group&&how===method))continue;
     const donor=toDonor(candidate,0);
     donors.push({...donor,rank:Math.max(donor.rank,rank),training:{label,place,cost,requirement}});
    }
   }
   donors.sort((a,b)=>a.rank-b.rank||a.level-b.level||a.parent.localeCompare(b.parent));
   if(!donors.length)continue;
   routes.push({move:index.moves[move],dayCare:dayCare[group],...donors[0],...motherSource(mother,group)});
  }
  const childTraits=traits[childId];
  const mayPassEggMoves=childTraits.gender<254&&!childTraits.groups.has(13)&&!childTraits.groups.has(15)&&
   !starterChildren[group].includes(child)&&!fossilChoices[group].has(childId);
  profiles.push({child,availableMother:mother||caught,eggGroups,donorGroups:childTraits.groups,
   moves:[...eggMoves].map(move=>index.moves[move]),routes,mayPassEggMoves});
 }
 addChainRoutes(profiles,group);
 for(const profile of profiles){
  const {child,moves,routes}=profile;
  // Keep prior verified examples available and fill coverage gaps with the new native paths.
  const byMove=new Map(routes.map(route=>[route.move,route]));
  for(const prior of priorExamples[game][child]||[])byMove.set(prior.move,prior);
  if(byMove.size)output[game][child]=[...byMove.values()].sort((a,b)=>a.move.localeCompare(b.move));
  coverage[game].recipients++;
  coverage[game].eligible+=moves.length;
  coverage[game].documented+=byMove.size;
 }
}
console.error(JSON.stringify(coverage));
console.log(JSON.stringify(output));
