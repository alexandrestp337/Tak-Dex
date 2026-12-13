// Rebuild the Pokédex-only stat denominators from the pinned local reference.
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'../..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const app=read('app.js');
const between=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to,app.indexOf(from)+from.length));
const gameList=app.match(/games=(\['Red'.*?'Violet'\]);/)[1];
const context=vm.createContext({window:{takDexGen6Battle:require('../../gen6-battle.js')},
 td51NameKey:s=>String(s).trim().toLowerCase().replace(/\s+/g,'-')});
vm.runInContext('const games='+gameList+';'+between('const vg=','const colors=')+
 between('function gameGeneration(','function matchup(')+
 between('function td76HistoricalStats(','function historicalTypes(')+
 between('const td7DexLimits=','let td7NameIndex=null;')+
 ';globalThis.inputs={games,vg,gameGeneration,td7PokemonAllowed,td76HistoricalStats};',context);
const {games,vg,gameGeneration,td7PokemonAllowed,td76HistoricalStats}=context.inputs;
const index=JSON.parse(read('db74/index.json'));
const rows=new Map();
for(const chunk of index.chunks){
 for(const [id,row] of Object.entries(JSON.parse(read('db74/p'+chunk+'.json'))))rows.set(Number(id),row);
}
const required=['hp','attack','defense','special-attack','special-defense','speed'];
const romans=['','i','ii','iii','iv','v','vi','vii','viii','ix'];
const convert=arr=>arr.map(([name,base_stat])=>({stat:{name},base_stat}));
const table={};
for(const game of games){
 const values={},gen=gameGeneration(game), group=vg[game];
 let complete=true;
 for(const [name,id] of Object.entries(index.pokemon)){
  if(!td7PokemonAllowed(name,id,game,true))continue;
  const row=rows.get(id);
  if(!row){complete=false;break;}
  const battleForm=context.window.takDexGen6Battle.battleOnly(name,id);
  if(id>=10000&&gen>=6&&!battleForm&&!row[10].some(([,version])=>index.groups[version]===group))continue;
  if(id>=10000&&battleForm&&gen===7&&id>10090)continue;
  const stats={stats:convert(row[8]),past_stats:Object.entries(row[9]).map(([n,stats])=>
   ({generation:{name:'generation-'+romans[n]},stats:convert(stats)}))};
  const historical=new Map(td76HistoricalStats(stats,game).map(r=>[r.stat.name,r.base_stat]));
  if(!required.every(key=>historical.get(key)>0)){complete=false;break;}
  for(const key of required)values[key]=Math.max(values[key]||0,historical.get(key));
 }
 if(complete&&required.every(key=>values[key]>0))table[game]=Object.values(values);
}
const output='/* Pokédex base-stat maxima. Regenerate with .github/v78/generate-stat-maxima.cjs. */\nwindow.takDexStatMaxima='+JSON.stringify(table,null,1)+';\n';
if(process.argv.includes('--check')){
 if(read('dex-stat-maxima.js')!==output)throw Error('Bundled Pokédex stat maxima drifted.');
}else fs.writeFileSync(path.join(root,'dex-stat-maxima.js'),output);
