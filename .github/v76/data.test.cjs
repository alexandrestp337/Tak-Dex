const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const root=new URL('../../','file://'+__filename);
const read=file=>fs.readFileSync(new URL(file,root),'utf8');

test('Black trainer lists correct known moves without guessing fallback data',()=>{
 const context={window:{}};
 vm.runInNewContext(read('unova-trainer-reference.js'),context);
 const lookup=context.window.takDexUnovaTrainerReference;
 assert.deepEqual(Array.from(lookup('Black','Chili','v1','lillipup',12).moves),['bite','work-up']);
 assert.deepEqual(Array.from(lookup('Black','Alder (postgame)','v2','volcarona',77).moves),['overheat','quiver-dance','bug-buzz','hyper-beam']);
 assert.equal(lookup('Black','Unindexed','v1','lillipup',12),null);
});
test('Black 2 verified Challenge data retains the underlying level and item',()=>{
 const context={window:{}};
 vm.runInNewContext(read('unova-trainer-reference.js'),context);
 const lookup=context.window.takDexUnovaTrainerReference;
 const lillipup=lookup('Black 2','Cheren','v3','lillipup',14);
 assert.equal(lillipup.statLevel,13);
 assert.equal(lillipup.item,'Oran Berry');
 assert.deepEqual(Array.from(lillipup.moves),['work-up','bite','tackle']);
 const kyurem=lookup('Black 2','Ghetsis','v1','hydreigon',52);
 assert.deepEqual(Array.from(kyurem.moves),['dragon-rush','crunch','rock-slide','frustration']);
});
test('Every local script and stylesheet in the page is available in the offline shell',()=>{
 const shell=new Set();
 const shellLiteral=read('sw.js').match(/^const SHELL=(\[.*\]);$/m);
 assert.ok(shellLiteral,'offline shell manifest');
 for(const file of JSON.parse(shellLiteral[1]))shell.add(file);
 const html=read('index.html');
 for(const [,source] of html.matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"]+)"/g)){
  if(!source.includes('://'))assert.ok(shell.has('./'+source),source);
 }
 for(const file of shell){
  if(file==='./')continue;
  assert.ok(fs.existsSync(new URL(file,root)),file);
 }
});
test('Preset ability lookup distinguishes games, challenges and unknown encounters',()=>{
 const context={window:{}};
 vm.runInNewContext(read('trainer-abilities-v76.js'),context);
 const lookup=context.window.takDexVerifiedTrainerAbility;
 assert.equal(lookup('Black','Alder (postgame)','v2','volcarona',77),'flame-body');
 assert.equal(lookup('White 2','Grimsley','v1','liepard',56),'limber');
 assert.equal(lookup('White 2','Grimsley','v3','liepard',60),'unburden');
 assert.equal(lookup('White 2','Grimsley','v1','liepard',60),'');
 assert.equal(lookup('Platinum','Roark','v1','cranidos',14),'mold-breaker');
 assert.equal(lookup('Emerald','Unindexed','v1','volcarona',77),'');
});
