// DEV7.6: version-pinned local reference snapshot. No data is written to saved teams here.
(function(){
 const base='https://pokeapi.co/api/v2/', pending=new Map(), records=new Map();
 const ref=(name,kind,id)=>({name,...(kind&&id?{url:base+kind+'/'+id+'/'}:{})});
 const revisedPokemonChunks=new Set(['p1.json','p9.json']);
 const read=file=>{
  if(!pending.has(file))pending.set(file,(async()=>{
   const url=new URL('db74/'+file,document.baseURI);
   if(revisedPokemonChunks.has(file))url.search='v=78.0.0-gen6.8';
   if(file==='egg-parents-gen6.json')url.search='v=78.0.0-gen6.24';
   for(const cache of ['default','reload']){
    try{
     return await window.takDexOfflineData.request(url,{cache},async response=>{
      const value=await window.takDexOfflineData.read(response,data=>window.takDexOfflineData.bundleShape(file,data));
      if(!value)throw Error('Invalid bundled reference '+file);
      return value;
     });
    }catch(error){if(cache==='reload')throw error;}
   }
  })().catch(error=>{pending.delete(file);throw error;}));
  return pending.get(file);
 };
 const inventory=async game=>(await read('index.json')).coverage[game.toLowerCase().replace(/ /g,'-')]??null;
 const gen=n=>'generation-'+['','i','ii','iii','iv','v','vi','vii','viii','ix'][n];
 const types=arr=>arr.map(([slot,name])=>({slot,type:ref(name)}));
 const abilities=arr=>arr.map(([slot,name,is_hidden])=>({slot,ability:name?ref(name):null,is_hidden}));
 const stats=arr=>arr.map(([name,base_stat,effort])=>({stat:ref(name),base_stat,effort}));
 async function pokemon(id){
  const k='p'+id;if(records.has(k))return records.get(k);
  const ix=await read('index.json'),chunk=Math.floor(id/64);if(!ix.chunks.includes(chunk))return null;
  const row=(await read('p'+chunk+'.json'))[id];if(!row)return null;
  const [name,sp,height,weight,t,pt,a,pa,s,ps,learn]=row;
  const byMove=new Map();for(const [mid,g,method,level] of learn){let list=byMove.get(mid);if(!list)byMove.set(mid,list=[]);list.push({version_group:ref(ix.groups[g]),move_learn_method:ref(ix.methods[method]),level_learned_at:level})}
  const art='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  const p={id,name,height,weight,species:ref(ix.species[sp],'pokemon-species',sp),types:types(t),past_types:Object.entries(pt).map(([g,v])=>({generation:ref(gen(g)),types:types(v)})),abilities:abilities(a),past_abilities:Object.entries(pa).map(([g,v])=>({generation:ref(gen(g)),abilities:abilities(v)})),stats:stats(s),past_stats:Object.entries(ps).map(([g,v])=>({generation:ref(gen(g)),stats:stats(v)})),moves:[...byMove].map(([mid,version_group_details])=>({move:ref(ix.moves[mid],'move',mid),version_group_details})),sprites:{front_default:art+id+'.png',other:{'official-artwork':{front_default:art+'other/official-artwork/'+id+'.png'}}}};
  // Limit inflated in-memory records; underlying compact chunks remain available.
  if(records.size>=64)records.delete(records.keys().next().value);records.set(k,p);return p;
 }
 async function api(path){
  const clean=path.replace(/^\/+|\/+$/g,'');
  if(clean==='pokemon?limit=2000'||clean==='move?limit=2000'){
   const ix=await read('index.json'),isPokemon=clean.startsWith('pokemon');const list=isPokemon?Object.entries(ix.pokemon).map(([name,id])=>ref(name,'pokemon',id)):Object.entries(ix.moves).map(([id,name])=>ref(name,'move',id));return {count:list.length,next:null,previous:null,results:list};
  }
  const m=clean.match(/^(pokemon|move)\/([^/?]+)$/);if(!m)return null;
  const ix=await read('index.json'),key=decodeURIComponent(m[2]).toLowerCase();
  if(m[1]==='pokemon'){const id=/^\d+$/.test(key)?Number(key):ix.pokemon[key];return id?pokemon(id):null}
  const name=/^\d+$/.test(key)?ix.moves[key]:key;return (await read('moves.json'))[name]||null;
 }
 async function encounter(game){const name=game.toLowerCase().replace(/ /g,'-');const ix=await read('index.json');if(!Object.hasOwn(ix.coverage,name))return null;const pack=await read('e-'+name+'.json');if(pack.schema!==65||pack.version!==name)throw Error('Invalid bundled encounter index');return {...pack,game};}
 async function machines(group){const rows=(await read('machines.json'))[group];return rows?rows.slice().sort((a,b)=>a.item.localeCompare(b.item,undefined,{numeric:true})):null;}
 const encounterAdditions=new WeakMap();
 const kalosYHordeLevels={54:['kalos-route-7',8],315:['kalos-route-7',7],631:['kalos-route-18',24]};
 function correctCachedKalosYHordes(pack){
  let entries=pack.entries;
  for(const [id,[place,level]] of Object.entries(kalosYHordeLevels)){
   const rows=entries[id];
   const incorrect=rows?.find(row=>row[0]===place&&row[1]==='horde'&&(row[2]!==level||row[3]!==level));
   if(!incorrect)continue;
   if(entries===pack.entries)entries={...entries};
   entries[id]=rows.map(row=>row===incorrect?[place,'horde',level,level,...row.slice(4)]:row);
  }
  return entries===pack.entries?pack:{...pack,entries};
 }
 async function withEncounterAdditions(pack){
  if(pack?.game==='Y')return correctCachedKalosYHordes(pack);
  if(!pack||!['Omega Ruby','Alpha Sapphire'].includes(pack.game))return pack;
  if(!encounterAdditions.has(pack)){
   encounterAdditions.set(pack,read('oras-encounter-additions.json').then(data=>{
    const members=new Set(pack.mons.map(row=>String(row[0]))),entries={...pack.entries};
    let supplementalGroups=0;
    for(const [id,additions] of Object.entries(data[pack.game])){
     if(!members.has(id))continue;
     const {rows,added}=window.takDexOfflineData.mergeWildRows(entries[id]||[],additions);
     if(added){entries[id]=rows;supplementalGroups+=added;}
    }
    return {...pack,entries,supplementalGroups};
   }).catch(()=>pack));
  }
  return encounterAdditions.get(pack);
 }
 async function evolutionFamily(game,id){
  const kalos=game==='X'||game==='Y';
  if(!kalos&&game!=='Omega Ruby'&&game!=='Alpha Sapphire')return [];
  if(!Number.isInteger(id)||id<1||id>721)return [];
  const [routes,{species}]=await Promise.all([read('gen6-evolutions.json'),read('index.json')]);
  const conditions={
   'magnetic-field':kalos?'Level up in the magnetic field on Route 13.':'Level up inside New Mauville.',
   'moss-rock':kalos?'Level up near the Moss Rock on Route 20.':'Level up near the Moss Rock in Petalburg Woods. Bring Cut.',
   'ice-rock':kalos?'Level up near the Ice Rock in Frost Cavern. Bring Surf.':'Level up in the Shoal Cave Ice Room at low tide.',
  };
  const children=new Map();
  for(const [target,[parent]] of Object.entries(routes)){
   if(!children.has(parent))children.set(parent,[]);
   children.get(parent).push(Number(target));
  }
  let root=id;
  const lineage=new Set();
  while(routes[root]&&!lineage.has(root)){
   lineage.add(root);
   root=routes[root][0];
  }
  if(routes[root])return [];
  const stages=[];
  function visit(current,ancestors){
   const name=species[current];
   const requirements=routes[current]?.[1]||[];
   stages.push({name,id:current,depth:ancestors.length,ancestorNames:ancestors,
    conditions:requirements.map(requirement=>conditions[requirement]||requirement)});
   for(const next of children.get(current)||[])visit(next,[...ancestors,name]);
  }
  visit(root,[]);
  return stages;
 }
 async function eggParentRoutes(game,species){
  if(!['X','Y','Omega Ruby','Alpha Sapphire'].includes(game))return [];
  return (await read('egg-parents-gen6.json'))[game]?.[species]||[];
 }
 window.takDexDB74={api,encounter,machines,inventory,evolutionFamily,eggParentRoutes,withEncounterAdditions};
})();
