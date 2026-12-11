const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=name=>fs.readFileSync(new URL('../../'+name,'file://'+__filename),'utf8');
const app=read('app.js');
const between=(source,a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const context=vm.createContext({window:{}});
vm.runInContext([
 app.split('\n').find(line=>line.startsWith('const chart=')),
 between(app,'function matchup(','function effectText('),
 between(app,'const ALWAYS_HIT_MOVES','function historicalAbilities('),
 between(app,'function td2AllAbilities(','function accuracyLabel('),
 between(app,'function expectedPower(','function effectivePowerLabel('),
 between(app,'function analyze(','const spreadTargets'),
 between(app,'function td33BaseBattleMon(','function showBattle('),
 app.split('\n').find(line=>line.startsWith('const td74TypeItems=')),
 between(app,'function td78ImportedStatus(','let td70PlannerRequest=0;'),
 between(read('v74-ux.js'),'function quickOrder(','function potentialThreat('),
 between(app,'const TD74_STAT_KEYS','const TD72_LEVELS_KEY'),
 read('unova-trainer-catalog.js'),
 read('unova-trainer-reference.js'),
 'const tdDev1Level=(value,fallback)=>value||fallback;',
 'const td73MoveKey=value=>String(value||"").toLowerCase().replaceAll(" ","-");',
 read('battle-outcomes.js')
].join('\n'),context);
const engine=context.window.takDexBattleOutcomes;
const array=value=>value&&Array.from(value);
const {fixtures}=require('./gen5-damage-golden.json');

for(const {label,a,d,m,rolls} of fixtures)test('Gen V golden · '+label,()=>{
 assert.deepEqual(array(context.td78DamageRolls(a,d,m,5)),rolls);
 assert.equal(context.estimateDamage(a,d,m,5),rolls.at(-1));
});

test('The independent 90 HP threshold produces 12.5% on hit and accounts for accuracy',()=>{
 const {a,d,m,rolls}=fixtures[0];
 const reply={name:'Scratch',type:'normal',damageClass:'physical',power:40,accuracy:100};
 assert.equal(rolls.at(-1),91);
 const target=hp=>({...d,battleStats:{...d.battleStats,hp}});
 const base=engine.against(a,target(90),m,reply,5);
 assert.equal(base.firstKo,.125);
 assert.equal(base.preemptiveKo,.125);
 assert.equal(engine.koLabel(base),'OHKO chance: 12.5%');
 assert.equal(engine.against(a,target(90),{...m,accuracy:90},reply,5).firstKo,.1125);
 assert.equal(engine.against(a,target(92),m,reply,5).firstKo,0);
 assert.equal(engine.against(a,target(76),m,reply,5).firstKo,1);
 // Enumerate the independent two-hit cumulative damage with misses.
 const weighted=rolls.map(damage=>[damage,.9/16]).concat([[0,.1]]);
 const nonRecharge=engine.against(a,target(130),{...m,accuracy:90},reply,5);
 const expected=weighted.reduce((sum,[x,px])=>sum+weighted.reduce((partial,[y,py])=>
  partial+(x+y>=130?px*py:0),0),0);
 assert.ok(Math.abs(nonRecharge.twoHitKo-expected)<1e-10);
});

test('Quick Battle uses base Speed, defensive stats and unknown HP in the same policy',()=>{
 const move=(name,power,type='steel')=>({name,power,type,damageClass:'physical',accuracy:100});
 const baseStats={hp:74,attack:94,defense:131,speed:20,'special-attack':54,'special-defense':116};
 const base={name:'Ferrothorn',types:['grass','steel'],baseStats,moves:[
  move('Gyro Ball',null),move('Iron Head',80),move('Brine',65,'water')]};
 const opponent={name:'Stoutland',types:['normal'],baseStats:{defense:90,speed:80,hp:85},level:50,
  battleStats:{defense:90,speed:80,hp:100},currentHP:20};
 const low={...base,level:10,battleStats:{...baseStats,speed:10,hp:100},currentHP:15,saveStats:{ivs:{speed:0},currentHP:15}};
 const high={...low,level:85,battleStats:{...baseStats,speed:95,attack:240,hp:200},currentHP:200,saveStats:{ivs:{speed:31},currentHP:200}};
 const power=(name,power,actor,target,policy)=>context.td2Power(move(name,power),actor,target,5,policy);
 const report=p=>context.analyze(context.td33BaseBattleMon(p),context.td33BaseBattleMon(opponent),5);
 assert.deepEqual(report(low).offense,report(high).offense);
 assert.equal(report(low).best.name,'Gyro Ball');
 assert.equal(report(low).score,report(high).score);
 assert.equal(context.quickOrder(low,opponent,5),context.quickOrder(high,opponent,5));
 assert.equal(power('Gyro Ball',null,low,opponent,'base').min,101);
 assert.equal(power('Gyro Ball',null,low,opponent).min,150);
 assert.equal(power('Gyro Ball',null,{...high,battleStats:{...high.battleStats,speed:51}},opponent).min,40);
 assert.equal(power('Electro Ball',null,opponent,low,'base').min,150);
 assert.equal(power('Electro Ball',null,opponent,high).min,40);
 for(const [name,def,minimum,maximum] of [['Brine',65,65,130],['Eruption',null,1,150],['Reversal',null,20,200]]){
  const result=power(name,def,low,opponent,'base');
  assert.deepEqual([result.min,result.max],[minimum,maximum]);
  assert.notEqual(power(name,def,low,opponent).max,power(name,def,high,{...opponent,currentHP:100}).max);
 }
});

test('Known status, order and survival safeguards constrain estimates',()=>{
 assert.equal(context.td78ImportedStatus({statusWord:16},5),'burn');
 assert.equal(context.td78ImportedStatus({statusWord:64},5),'paralysis');
 assert.equal(context.td78ImportedStatus({statusWord:136},5),'toxic');
 assert.equal(context.td78ImportedStatus({statusWord:80},5),undefined);
 assert.equal(context.td78ImportedStatus({statusWord:64},4),undefined);
 const {a,d,m}=fixtures[0];
 const reply={name:'Scratch',type:'normal',damageClass:'physical',power:40,accuracy:100,priority:0};
 const certain={...d,battleStats:{...d.battleStats,hp:70}};
 assert.equal(engine.against({...a,status:'paralysis'},certain,m,reply,5).firstKo,.75);
 assert.equal(engine.orderChance({...a,status:'paralysis'},d,m,reply,5),0);
 assert.equal(engine.orderChance({...a,status:'paralysis'},d,{...m,priority:1},reply,5),1);
 const band=engine.against(a,{...certain,heldItem:'Focus Band'},m,reply,5);
 assert.equal(band.preemptiveKo,.9);
 assert.equal(band.win,.99);
});

test('Historical factors and fixed damage remain separate from Gen V rounding',()=>{
 const {a,d,m}=fixtures[0];
 assert.equal(context.td78DamageRolls(a,d,m,2).length,39);
 assert.equal(context.td78DamageRolls(a,d,m,3).length,16);
 const fixed={name:'Dragon Rage',type:'dragon',damageClass:'special'};
 assert.deepEqual(array(context.td78DamageRolls(a,d,fixed,1)),[40]);
 assert.equal(context.estimateDamage(a,{...d,types:['steel']},{...m,type:'ghost'},5)<
  context.estimateDamage(a,{...d,types:['steel']},{...m,type:'ghost'},6),true);
});

test('Fixed current-HP attacks use measured HP and recompute after damage',()=>{
 const {a,d}=fixtures[0];
 const attacker={...a,currentHP:40},defender={...d,currentHP:90};
 const half={name:'Super Fang',type:'normal',accuracy:90,damageClass:'physical',power:null};
 const difference={...half,name:'Endeavor',accuracy:100};
 assert.equal(context.estimateDamage(attacker,defender,half,5),45);
 assert.equal(context.estimateDamage(attacker,{...defender,currentHP:45},half,5),22);
 assert.equal(context.estimateDamage(attacker,defender,difference,5),50);
 assert.equal(context.estimateDamage(attacker,{...defender,currentHP:undefined},half,5),null);
});

test('Imported remaining HP stays available to contextual moves and ordinary KO thresholds use max HP',()=>{
 const {a,d,m}=fixtures[0];
 const reply={name:'Scratch',type:'normal',damageClass:'physical',power:40,accuracy:100};
 const full={...d,currentHP:d.battleStats.hp};
 const hurt={...d,currentHP:10};
 assert.deepEqual(engine.against(a,hurt,m,reply,5),engine.against(a,full,m,reply,5));
 assert.equal(hurt.currentHP,10);
 const half={name:'Super Fang',type:'normal',accuracy:90,damageClass:'physical',power:null};
 assert.equal(context.td78DamageRolls(a,hurt,half,5).at(-1),5);
 assert.equal(engine.against(a,hurt,half,reply,5).maximum,Math.floor(d.battleStats.hp/2));
 assert.equal(engine.against(a,full,half,reply,5).maximum,Math.floor(d.battleStats.hp/2));
});

test('Delayed damage remains visible without crediting an immediate or guaranteed win',()=>{
 const special=(name,type,power)=>({name,type,power,accuracy:100,damageClass:'special'});
 const future=special('Future Sight','psychic',100),air=special('Air Slash','flying',75);
 const ordinary=special('Psychic','psychic',90);
 const espeon={name:'Espeon',level:35,types:['psychic'],battleStats:{hp:114,speed:95,'special-attack':111,'special-defense':100},moves:[future]};
 const swanna={name:'Swanna',level:39,types:['water','flying'],battleStats:{hp:113,speed:86,'special-attack':86,'special-defense':65},heldItem:'Sitrus Berry',moves:[air]};
 const hit=context.td78DamageRolls(espeon,swanna,future,5);
 assert.deepEqual([hit[0],hit.at(-1)],[70,84]);
 assert.deepEqual([hit[0],hit.at(-1)].map(n=>Math.round(n*100/swanna.battleStats.hp)),[62,74]);
 assert.equal(engine.forecastNote(future,espeon,swanna,5),'Delayed damage · Hits on turn 3');
 assert.equal(engine.attacks(espeon,swanna,5).length,0);
 assert.equal(engine.attacks(swanna,espeon,5).length,0);
 assert.equal(engine.against(espeon,swanna,future,air,5),null);
 assert.equal(engine.threat(espeon,swanna,5),null);
 assert.equal(engine.attacks({...espeon,moves:[ordinary,future]},swanna,5)[0].m.name,'Psychic');
 assert.equal(context.td78DamageRolls(espeon,{...swanna,types:['dark']},future,4).at(-1)>0,true);
 assert.deepEqual(array(context.td78DamageRolls(espeon,{...swanna,types:['dark']},future,5)),[0]);
});

test('Charge gates honor sun and preserve verified immediate recharge KO odds',()=>{
 const {a,d}=fixtures[0];
 const scratch={name:'Scratch',type:'normal',damageClass:'physical',power:40,accuracy:100};
 const solar={name:'Solar Beam',type:'grass',damageClass:'special',power:120,accuracy:100};
 assert.equal(engine.forecastNote(solar,a,d,5),'Charges first');
 assert.equal(engine.forecastNote(solar,{...a,weather:'sun'},d,5),'');
 assert.match(engine.forecastNote(solar,{...a,heldItem:'Power Herb'},d,5),/Power Herb/);
 for(const name of ['Hyper Beam','Giga Impact']){
  const move={...scratch,name,power:150,accuracy:90};
  const target={...d,types:['normal'],heldItem:'Sitrus Berry',battleStats:{...d.battleStats,hp:20}};
  const source={...a,moves:[move],battleStats:{...a.battleStats,speed:999}};
  const result=engine.against(source,target,move,scratch,5);
  assert.equal(result.firstOnly,true);
  assert.equal(result.firstKo,.9);
  assert.equal(result.twoHitKo,0);
  assert.equal(engine.threat(source,target,5,scratch).preemptiveKo,.9);
  assert.equal(engine.attacks(source,target,5).length,0);
 }
});

test('Marlon’s Sturdy tie prefers actual opening progress without rewarding overkill',()=>{
 const special=(name,type,power,accuracy=100)=>({name,type,power,accuracy,damageClass:'special'});
 const dragon=special('Dragon Pulse','dragon',90),earth=special('Earth Power','ground',90);
 const scald=special('Scald','water',80);
 // Same synthetic offensive stats and app-estimated opponent stats as the rendered Marlon case.
 const flygon={name:'Flygon',level:61,types:['ground','dragon'],abilities:['levitate'],heldItem:'Lucky Egg',
  battleStats:{hp:177,speed:136,'special-attack':139,'special-defense':111},
  moves:[dragon,earth]};
 const carracosta={name:'Carracosta',level:49,types:['water','rock'],abilities:['sturdy'],
  battleStats:{hp:138,speed:43,'special-attack':93,'special-defense':76},moves:[scald]};
 const [best,other]=engine.attacks(flygon,carracosta,5);
 assert.equal(best.m,earth);
 assert.equal(other.m,dragon);
 assert.equal(best.win,other.win);
 assert.equal(best.score,other.score);
 assert.deepEqual([best.minimum,best.maximum,other.minimum,other.maximum],[218,260,109,130]);
 assert.equal(engine.koLabel(best),'Guaranteed 2HKO');
 assert.equal(engine.koLabel(other),'Guaranteed 2HKO');
 assert.equal(best.beforeReplyKo,0);
 assert.ok(Math.abs(best.openingProgress-137/138)<1e-10);
 assert.ok(best.openingProgress>other.openingProgress);
 const overkill=special('Earth Power stronger fixture','ground',120);
 const tied=engine.attacks({...flygon,moves:[earth,overkill]},carracosta,5);
 assert.equal(engine.compareAttacks(tied[0],tied[1]),0);
 assert.equal(tied[0].m,earth);
 const inaccurate={...earth,accuracy:75};
 assert.equal(engine.attacks({...flygon,moves:[inaccurate,dragon]},carracosta,5)[0].m,dragon);
});

test('An unsupported reply limits confidence without discarding valid moves or inventing turn order',()=>{
 const {a,d,m}=fixtures[0];
 const scald={name:'Scald',type:'water',power:80,accuracy:100,damageClass:'special',priority:0};
 const bounce={name:'Bounce',type:'flying',power:85,accuracy:85,damageClass:'physical',priority:0};
 const unknown={name:'Unresolved',unresolved:true};
 const mon={...a,moves:[m]};
 const foe={...d,battleStats:{...d.battleStats,hp:70},moves:[scald,bounce,unknown]};
 const [partial]=engine.attacks(mon,foe,5);
 assert.equal(partial.m,m);
 assert.equal(partial.n,scald);
 assert.equal(partial.partial,true);
 assert.equal(partial.beforeReplyKo,0);
 assert.ok(partial.maximum>0);
 assert.equal(engine.attacks(mon,{...foe,moves:[bounce,unknown]},5).length,0);
 assert.equal(engine.attacks(mon,{...foe,dataMissing:true},5).length,0);
 const speedUnknown={...mon,battleStats:{...mon.battleStats,speed:undefined}};
 assert.equal(engine.orderChance(mon,foe,m,unknown,5),null);
 assert.equal(engine.orderChance(speedUnknown,foe,m,scald,5),null);
 assert.equal(engine.against(speedUnknown,foe,m,scald,5),null);
 assert.equal(engine.orderChance(speedUnknown,foe,{...m,priority:1},scald,5),1);
});

test('Black 2 trainer profiles use matched nature and IVs at the stat level and retain adjustments',()=>{
 const reference=context.window.takDexUnovaTrainerReference;
 const ghetsis=reference('Black 2','Ghetsis','v1','hydreigon',52,5);
 assert.equal(ghetsis.profile.iv,30);
 assert.equal(ghetsis.profile.nature,1); // Lonely boosts Attack and reduces Defense.
 const base={hp:92,attack:105,defense:90,'special-attack':125,'special-defense':90,speed:98};
 const entry={level:52,trainerProfile:ghetsis.profile};
 assert.deepEqual({...context.td74EntryStats(base,entry)},{
  hp:173,attack:141,defense:102,'special-attack':150,'special-defense':114,speed:122
 });
 assert.equal(context.td74EntryStats(base,{...entry,level:55,challengeOffset:3,statAdjustments:{speed:4}}).speed,126);
 assert.equal(reference('Black 2','Ghetsis','v1','hydreigon',50,5),null);
 const league=['Shauntal','Grimsley','Caitlin','Marshal','Iris'];
 assert.ok(league.every(trainer=>context.window.takDexUnovaTrainerReference('Black 2',trainer,'v1',
  {Shauntal:'cofagrigus',Grimsley:'liepard',Caitlin:'musharna',Marshal:'throh',Iris:'hydreigon'}[trainer],
  trainer==='Iris'?57:56)?.profile));
});

test('Known Colress Air Balloon is a Ground immunity and generic Klinklang stays type-based',()=>{
 const row=context.window.takDexUnovaTrainerReference('Black 2','Colress (Plasma Frigate)','v1','klinklang',52,4);
 assert.equal(row.item,'Air Balloon');
 assert.deepEqual(array(row.moves),['gear-grind','thunderbolt','giga-impact','shift-gear']);
 const mon={types:['steel'],heldItem:row.item};
 const earth={name:'Earth Power',type:'ground',damageClass:'special'};
 assert.equal(context.td72AbilityReport(earth,mon,5).effective,0);
 assert.equal(context.td72AbilityReport(earth,{...mon,heldItem:''},5).effective,2);
 assert.equal(context.td72AbilityReport(earth,mon,5,{ability:'mold-breaker'}).effective,0);
 assert.equal(context.td72AbilityReport({name:'Thousand Arrows',type:'ground',damageClass:'physical'},mon,6).effective,2);
});

test('Imported remaining HP cannot change full-HP forecast order or survival',()=>{
 const {a,d,m}=fixtures[0];
 const reply={name:'Scratch',type:'normal',damageClass:'physical',power:40,accuracy:100};
 const full=engine.against(a,d,m,reply,5);
 assert.deepEqual(engine.against({...a,currentHP:1},{...d,currentHP:1},m,reply,5),full);
});

test('Unova raw trainer identity fills previous N and Elesa profile gaps without moving slots',()=>{
 const ref=context.window.takDexUnovaTrainerReference;
 for(const [game,legend] of [['Black','zekrom'],['White','reshiram']]){
  const finalN=ref(game,'N','v1',legend,52,0);
  assert.equal(finalN.profile.iv,30);
  assert.deepEqual([0,1].map(i=>ref(game,'Elesa','v1','emolga',25,i).profile.iv),[12,12]);
  assert.equal(ref(game,'N','v1',legend,51,0),null);
 }
 const challenge=ref('White 2','Elesa','v3','joltik',32,2);
 assert.equal(challenge.statLevel,28);
 assert.equal(challenge.profile.iv,30);
 assert.equal(ref('White','Elesa','v3','joltik',32,2),null);
});

test('Ordinary and rival Unova presets keep edition, slot and move provenance',()=>{
 const {takDexUnovaAdditionalPresets:presets,takDexUnovaTrainerReference:ref}=context.window;
 for(const game of ['Black','White','Black 2','White 2']){
  const label=game.endsWith('2')?'Youngster Terrell (Route 20)':'Youngster Jimmy (Route 2)';
  const [name,level]=presets(game)[label].v1[0];
  const mon=ref(game,label,'v1',name,level,0);
  assert.equal(mon.moveSource,'learnset');
  assert.equal(mon.profile.iv,0);
  assert.equal(ref(game,label,'v1',name,level,1),null);
  assert.equal(ref(game,label,'v3',name,level,0),null);
 }
 const first='Hugh (first battle · your starter: Snivy)';
 assert.equal(presets('White 2')[first].v1[0][0],'tepig');
 assert.equal(Object.hasOwn(presets('White'),first),false);
 assert.deepEqual(Object.keys(presets('Emerald')),[]);
});

test('Generation V multi-hit rolls use one accuracy check and break full-HP protection',()=>{
 const {a,d}=fixtures[0];
 const dual={name:'Dual Chop',type:'dragon',power:40,accuracy:90,damageClass:'physical'};
 const scratch={name:'Scratch',type:'normal',power:40,accuracy:100,damageClass:'physical'};
 const haxorus={...a,types:['dragon'],ability:'rivalry',abilities:['rivalry','skill-link'],battleStats:{hp:170,speed:140,attack:170,defense:90}};
 const flygon={...d,types:['ground','dragon'],ability:'levitate',abilities:['levitate'],heldItem:'Focus Sash',
  battleStats:{hp:65,speed:130,attack:120,defense:90}};
 const rolls=context.td78DamageRolls(haxorus,flygon,dual,5);
 assert.deepEqual(array(engine.damageBounds(haxorus,flygon,dual,5)),[2*rolls[0],2*rolls.at(-1)]);
 assert.equal(engine.against(haxorus,flygon,dual,scratch,5).firstKo,.9);
 const single={...dual,name:'Dragon Claw',power:100,accuracy:100};
 assert.equal(engine.against(haxorus,flygon,single,scratch,5).firstKo,0);
 const sturdy={...flygon,ability:'sturdy',abilities:['sturdy'],heldItem:''};
 assert.equal(engine.against(haxorus,sturdy,dual,scratch,5).firstKo,.9);
 assert.equal(engine.against(haxorus,sturdy,single,scratch,5).firstKo,0);
 const variable={...dual,name:'Rock Blast',type:'rock',power:25,meta:{min_hits:2,max_hits:5}};
 assert.equal(JSON.stringify(engine.hitCounts(variable,haxorus,flygon,5)),'[[2,0.35],[3,0.35],[4,0.15],[5,0.15]]');
 assert.equal(JSON.stringify(engine.hitCounts(variable,{...haxorus,ability:'skill-link'},flygon,5)),'[[5,1]]');
 assert.equal(engine.hitCounts(dual,haxorus,flygon,4),null);
});

test('Timing favors Zoroark’s immediate KO odds without counting accuracy twice',()=>{
 const special=(name,type,power,accuracy=100)=>({name,type,power,accuracy,damageClass:'special'});
 const pulse=special('Dark Pulse','dark',80),daze=special('Night Daze','dark',85,95),shadow=special('Shadow Ball','ghost',80);
 const aerial={name:'Aerial Ace',type:'flying',power:60,accuracy:100,damageClass:'physical'};
 const zoroark={name:'Zoroark',level:70,types:['dark'],abilities:['illusion'],heldItem:'Lucky Egg',
  battleStats:{hp:182,speed:166,'special-attack':178,'special-defense':102,attack:151},moves:[pulse,shadow,daze,aerial]};
 const cofagrigus={name:'Cofagrigus',level:56,types:['ghost'],abilities:['mummy'],
  battleStats:{hp:144,speed:53,'special-attack':120,'special-defense':105,defense:167},
  moves:[special('Shadow Ball','ghost',80)]};
 const ordered=engine.attacks(zoroark,cofagrigus,5);
 assert.deepEqual(Array.from(ordered,row=>row.m.name),['Dark Pulse','Night Daze','Shadow Ball','Aerial Ace']);
 assert.deepEqual(Array.from(ordered,row=>row.firstKo),[1,.95,.875,0]);
});

test('Speed sweeps respect Sash, multi-hit counters and actual first-action loss',()=>{
 const attack=(name,type,power,accuracy=100,priority=0)=>({name,type,power,accuracy,priority,damageClass:'physical'});
 const dual=attack('Dual Chop','dragon',40,90), claw=attack('Dragon Claw','dragon',80);
 const haxorus={name:'Haxorus',level:59,types:['dragon'],abilities:['mold-breaker'],heldItem:'Focus Sash',
  battleStats:{hp:152,speed:130,attack:220,defense:100},moves:[dual]};
 const flygon={name:'Flygon',level:61,types:['dragon','ground'],abilities:['levitate'],
  battleStats:{hp:145,speed:132,attack:180,defense:83},moves:[claw]};
 assert.equal(engine.against(flygon,haxorus,claw,dual,5).firstKo,0);
 assert.equal(engine.against(flygon,haxorus,claw,dual,5).incomingFirstKo,.9);
 const golduck={name:'Golduck',level:61,types:['water'],abilities:['damp'],
  battleStats:{hp:135,attack:105,defense:82},moves:[attack('Ice Punch','ice',75)]};
 const thresholds=[129,130,131].map(speed=>engine.against(
  {...golduck,battleStats:{...golduck.battleStats,speed}},haxorus,golduck.moves[0],dual,5));
 assert.deepEqual(thresholds.map(row=>row.acts),[.1,.55,1]);
 assert.deepEqual(thresholds.map(row=>row.incomingPreemptiveKo),[.9,.45,0]);
 const {a,d}=fixtures[0],brick=attack('Brick Break','fighting',75);
 const emboar={...a,types:['fire','fighting'],abilities:['blaze'],battleStats:{hp:217,speed:93,attack:189,defense:105}};
 const liepard={...d,types:['dark'],abilities:['limber'],battleStats:{hp:151,speed:137,attack:114,defense:67}};
 const fake=engine.against(emboar,liepard,brick,attack('Fake Out','normal',40,100,3),5);
 assert.equal(fake.acts,0);
 assert.equal(fake.incomingPreemptiveKo,0);
 const lethal=engine.against({...emboar,battleStats:{...emboar.battleStats,hp:30}},liepard,
  brick,attack('Aerial Ace','flying',60,90),5);
 assert.equal(lethal.incomingPreemptiveKo,.9);
 assert.equal(lethal.acts,.1);
});

test('Gen VI normal and critical rolls match the Smogon calculator oracle',()=>{
 const a={level:100,types:['psychic'],battleStats:{hp:289,'special-attack':202,speed:244}};
 const d={types:['water','dark'],battleStats:{hp:285,'special-defense':178,speed:280}};
 const m={name:'Thunderbolt',type:'electric',damageClass:'special',power:90,accuracy:100};
 assert.deepEqual(array(context.td78DamageRolls(a,d,m,6)),[146,148,150,152,154,156,158,160,160,162,164,166,168,170,172,174]);
 assert.deepEqual(array(context.td78DamageRolls(a,d,m,6,'min',undefined,{critical:true})),
  [220,222,226,228,230,234,236,238,240,244,246,248,252,254,256,260]);
 assert.equal(context.td78DamageRolls(a,d,m,5,'min',undefined,{critical:true}).at(-1),348);
 assert.equal(context.td78DamageRolls(a,{...d,ability:'battle-armor',abilities:['battle-armor']},m,6,'min',undefined,{critical:true}).at(-1),174);
 assert.equal(context.matchup('fairy',['dragon'],6),2);
 assert.equal(context.matchup('ghost',['steel'],5),.5);
 assert.equal(context.matchup('ghost',['steel'],6),1);
});
test('Gen VI Parental Bond half power child, Multiscale, accuracy and sash',()=>{
 const a={level:100,types:['normal'],abilities:['parental-bond'],ability:'parental-bond',
  battleStats:{hp:351,attack:286,speed:236},friendship:255};
 const d={level:100,types:['dragon','flying'],abilities:['multiscale'],ability:'multiscale',
  battleStats:{hp:323,defense:226,speed:196}};
 const m={name:'Return',type:'normal',damageClass:'physical',power:102,accuracy:100};
 const atFull={...d,currentHP:323};
 const prism=engine.damageBounds(a,atFull,m,6);
 assert.deepEqual(array(prism),[138,164]);
 assert.equal(engine.hitCounts({...m,hitsMultipleTargets:true},a,d,6)[0][0],1);
 const target={...d,ability:'inner-focus',abilities:['inner-focus'],heldItem:'Focus Sash',
  battleStats:{...d.battleStats,hp:100}};
 const reply={name:'Scratch',type:'normal',damageClass:'physical',power:40,accuracy:100};
 assert.equal(engine.against(a,target,{...m,accuracy:90},reply,6).firstKo,.9);
 const b={...a,ability:'scrappy',abilities:['scrappy']};
 assert.equal(engine.against(b,target,m,reply,6).firstKo,0);
 assert.equal(engine.against(b,{...target,currentHP:70},m,reply,6).firstKo,1);
});
test('Gen VI Primal weather affects both attackers and matches the neutral physical oracle',()=>{
 const groudon={level:100,types:['ground','fire'],weather:'harsh-sun',battleStats:{hp:341,attack:396,defense:356}};
 const kyogre={level:100,types:['water'],battleStats:{hp:341,defense:216,'special-attack':336}};
 const blades={name:'Precipice Blades',type:'ground',damageClass:'physical',power:120,accuracy:85};
 assert.deepEqual(array(context.td78DamageRolls(groudon,kyogre,blades,6)),
  [237,238,241,244,247,250,253,256,258,261,264,267,270,273,276,279]);
 const surf={name:'Surf',type:'water',damageClass:'special',power:90,accuracy:100};
 assert.deepEqual(array(context.td78DamageRolls(kyogre,groudon,surf,6)),[0]);
 assert.equal(context.td72AbilityReport(surf,groudon,6,kyogre).reason,'Extreme weather');
 assert.equal(context.td72AbilityReport({type:'ice'},{types:['flying','dragon'],weather:'strong-winds'},6,kyogre).base,2);
});
test('Gen VI transformations are battle-only, edition-safe and use pre-Mega initiative',()=>{
 const mega=require('../../gen6-battle');
 const original={id:448,heldItem:'Lucarionite',types:['fighting','steel'],abilities:['steadfast'],
  ability:'steadfast',battleStats:{hp:281,speed:216},saveStats:{stats:{hp:281,speed:216}}};
 assert.deepEqual(mega.eligible(original,'Y'),[]);
 assert.deepEqual(mega.eligible({...original,heldItem:'Charizardite X'},'Y',{megaUnlocked:true}),[]);
 const [option]=mega.eligible(original,'Y',{megaUnlocked:true});
 assert.equal(option.form,10059);
 assert.equal(mega.eligible({id:15,heldItem:'Beedrillite'},'X',{megaUnlocked:true}).length,0);
 assert.equal(mega.eligible({id:15,heldItem:'Beedrillite'},'Alpha Sapphire',{megaUnlocked:true})[0].form,10090);
 assert.equal(mega.eligible({id:384,moves:[{name:'Dragon Ascent'}]},'Omega Ruby',{megaUnlocked:true})[0].form,10079);
 assert.deepEqual(mega.eligible({id:384,moves:[{name:'Dragon Ascent'}]},'X',{megaUnlocked:true}),[]);
 const form={id:10059,types:original.types,abilities:['adaptability'],baseStats:{speed:112}};
 const projected=mega.project(original,option,form,{hp:281,speed:260},{activationTurn:true});
 assert.equal(projected.id,448);assert.equal(projected.saveStats,original.saveStats);
 assert.equal(projected.ability,'adaptability');
 const move={name:'Aura Sphere',type:'fighting',damageClass:'special',priority:0};
 const other={types:['normal'],battleStats:{speed:230}};
 assert.equal(engine.orderChance(projected,other,move,move,6,1),0);
 assert.equal(engine.orderChance(projected,other,move,move,6,2),1);
 assert.equal(engine.orderChance({...other,ability:'gale-wings',abilities:['gale-wings']},projected,{...move,type:'flying'},move,6),1);
 const side=mega.activate({},'lucario',option);
 assert.equal(mega.activate(side,'another',option),null);
 const [primal]=mega.eligible({id:383},'Omega Ruby',{verifiedForm:10078,staticPrimal:true});
 assert.equal(mega.activate(side,'groudon',primal).primal.groudon,10078);
 assert.deepEqual(mega.eligible({id:383},'Omega Ruby'),[]);
 assert.deepEqual(mega.eligible({id:383,heldItem:'Red Orb'},'Y'),[]);
});

test('Gen VI hypothetical forms, conservative unlocks and fixed Primal presets',()=>{
 const model=require('../../gen6-battle');
 const ids=(mon,game)=>model.hypothetical(mon,game).map(option=>option.form);
 assert.deepEqual(ids({id:6},'Y'),[10034,10035]);
 assert.deepEqual(ids({id:150},'X'),[10043,10044]);
 assert.deepEqual(ids({id:382},'Alpha Sapphire'),[]);
 assert.deepEqual(ids({id:384,moves:[]},'Alpha Sapphire'),[]);
 assert.equal(model.unlocked('Y',{badges:['Rumble']}),false);
 assert.equal(model.unlocked('Y',{badges:['Plant']}),true);
 assert.equal(model.unlocked('Alpha Sapphire',{badges:['Balance']}),false);
 assert.equal(model.unlocked('Alpha Sapphire',{badges:['Feather']}),true);
 assert.equal(model.battleOnly('Mega Charizard X'),true);
 assert.equal(model.battleOnly('primal-kyogre'),true);
 assert.equal(model.battleOnly('rotom-wash',10009),false);
 assert.equal(model.baseForForm(10059),448);
 assert.equal(model.baseNameForForm('mega-charizard-x'),'charizard');
 assert.equal(model.trainerForm('Omega Ruby','story','Cave of Origin · Story encounter',{name:'groudon'}).form,10078);
 assert.equal(model.trainerForm('Alpha Sapphire','story','Cave of Origin · Story encounter',{name:'kyogre'}).form,10077);
 assert.equal(model.trainerForm('Alpha Sapphire','story','Cave of Origin · Story encounter',{name:'groudon'}),null);
});
