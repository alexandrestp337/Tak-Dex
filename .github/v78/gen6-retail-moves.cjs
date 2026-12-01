/* Audit the actual Web move resolver against the Gen VI PP table and AttackDex. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');

const [pkhex,reference,dexPackage]=process.argv.slice(2);
const battleReference=dexPackage&&require(path.resolve(dexPackage)).Dex.forGen(6);
const root=path.resolve(__dirname,'../..');
const index=require(path.join(root,'db74','index.json'));
const moves=require(path.join(root,'db74','moves.json'));
const source=fs.readFileSync(path.join(root,'app.js'),'utf8');
const context={vg:{X:'x-y','Omega Ruby':'omega-ruby-alpha-sapphire'}};
const begin=source.indexOf('const TD72_MOVE_GROUP_TIME=');
const end=source.indexOf('// Existing local teams may have the bad 200-PWR',begin);
assert.ok(begin>=0&&end>begin);
vm.runInNewContext(source.slice(begin,end)+'\nglobalThis.resolve=moveGenerationData;',context);

const referencePP=fs.readFileSync(path.join(pkhex,'PKHeX.Core','Moves','MoveInfo6.cs'),'utf8')
 .match(/PP =>\s*\[([^\]]+)\]/)[1].match(/\d+/g).map(Number);
assert.equal(referencePP.length,622);
const types='normal fighting flying poison ground rock bug ghost steel fire water grass electric ice dragon dark fairy'.split(' ');
const key=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
const attackDex=new Map();
for(const type of types){
 const html=fs.readFileSync(path.join(reference,'serebii-xy-moves-'+type+'.html'),'latin1');
 for(const [,markup] of html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gis)){
  const cells=[...markup.matchAll(/<td\b[^>]*>(.*?)<\/td>/gis)].map(match=>match[1]);
  if(cells.length!==7||!cells[0].includes('/attackdex-xy/'))continue;
  const text=cell=>cell.replace(/<[^>]*>/g,'').trim();
  const name=key(text(cells[0]));
  const category=cells[2].match(/type\/(physical|special|other)\.png/)?.[1];
  const pp=Number(text(cells[3]));
  if(!name||!category||!pp)continue;
  attackDex.set(name,{type,damageClass:category==='other'?'status':category,
   power:Number(text(cells[4])),accuracy:Number(text(cells[5]))});
 }
}
const psychicPath=path.join(reference,'psychic-moves');
for(const name of fs.readdirSync(psychicPath).filter(file=>file.endsWith('.html'))){
 const source=fs.readFileSync(path.join(psychicPath,name),'latin1').replace(/<!--[\s\S]*?-->/g,'');
 const details=source.match(/<a name="details"><\/a>\s*<table\b[^>]*>([\s\S]+?)<\/table>/)?.[1];
 assert.ok(details,name);
 const rows=[...details.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(row=>
  [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(cell=>cell[1]));
 const numeric=row=>row.map(cell=>Number(cell.replace(/<[^>]*>/g,'').trim()));
 const type=rows[1][1].match(/type\/(\w+)\.gif/)?.[1];
 const category=rows[1][2].match(/type\/(physical|special|other)\.png/)?.[1];
 const [pp,power,accuracy]=numeric(rows[3]);
 const priorityRow=rows.findIndex(row=>row.some(cell=>cell.includes('Speed Priority')));
 const priority=priorityRow>=0?numeric(rows[priorityRow+1])[1]:undefined;
 assert.ok(type&&category&&pp,name);
 attackDex.set(name.replace(/\.html$/,''),{type,damageClass:category==='other'?'status':category,power,accuracy,priority});
}

assert.equal(attackDex.size,621);
const report={};
for(const [game,last] of [['X',617],['Omega Ruby',621]]){
 const counts={pp:0,serebiiRows:0,power:0,accuracy:0,type:0,damageClass:0,priority:0,battlePriority:0};
 const differences=[];
 for(let id=1;id<=last;id++){
  const name=index.moves[id],base=moves[name];
  assert.ok(base,name);
  const value=context.resolve(base,6,game);
  function compare(field,expected){
   counts[field]++;
   if(value[field]!==expected)differences.push({name,field,reference:expected,local:value[field]});
  }
  compare('pp',referencePP[id]);
  if(battleReference){
   const entry=battleReference.moves.get(name);
   assert.equal(entry.exists,true,name);
   counts.battlePriority++;
   if(entry.priority!==value.priority)differences.push({name,field:'battlePriority',reference:entry.priority,local:value.priority});
  }
  const published=attackDex.get(key(name));
  if(!published)continue;
  counts.serebiiRows++;
  if(name!=='hidden-power'){
   compare('type',published.type);
   compare('damageClass',published.damageClass);
  }
  if(published.power>1&&Number.isFinite(value.power))compare('power',published.power);
  if(published.accuracy>0&&Number.isFinite(value.accuracy))compare('accuracy',published.accuracy);
  if(Number.isInteger(published.priority))compare('priority',published.priority);
 }
 report[game]={counts,differences};
 if(differences.length)process.exitCode=1;
}
console.log(JSON.stringify(report,null,2));
