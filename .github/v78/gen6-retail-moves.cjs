/* Audit the actual Web move resolver against the Gen VI PP table and AttackDex. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');

const [pkhex,reference]=process.argv.slice(2);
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
const types='normal fighting flying poison ground rock bug ghost steel fire water grass electric psychic ice dragon dark fairy'.split(' ');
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
const report={};
for(const [game,last] of [['X',617],['Omega Ruby',621]]){
 const counts={pp:0,serebiiRows:0,power:0,accuracy:0,type:0,damageClass:0};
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
  const published=attackDex.get(key(name));
  if(!published)continue;
  counts.serebiiRows++;
  if(name!=='hidden-power'){
   compare('type',published.type);
   compare('damageClass',published.damageClass);
  }
  if(published.power>1&&Number.isFinite(value.power))compare('power',published.power);
  if(published.accuracy>0&&Number.isFinite(value.accuracy))compare('accuracy',published.accuracy);
 }
 report[game]={counts,differences};
}
console.log(JSON.stringify(report,null,2));
