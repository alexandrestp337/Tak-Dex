const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const app=readFileSync(new URL('../../app.js','file://'+__filename),'utf8');
const records=require('../../db74/moves.json');
const section=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));
const context=vm.createContext({});
vm.runInContext([
 app.split('\n').find(line=>line.startsWith('const $=id')),
 app.split('\n').find(line=>line.startsWith('const vg=')),
 app.split('\n').find(line=>line.startsWith('const safe=')),
 section('function td73MoveKey','function td73MoveSignature'),
 section('function gameGeneration(','function matchup('),
 section('const TD72_MOVE_GROUP_TIME','function td77MoveStatsText'),
 section('function td71HiddenPower','function td71EggDayCareAccess'),
 section('function td71MoveInstance','// Guard against saved team records'),
 section('const ALWAYS_HIT_MOVES','function historicalAbilities('),
 section('function td2AllAbilities(','function td72AbilityMultiplier('),
 section('function td71ContextualMove','function accuracyLabel'),
 section('function td77HeldDamage','function estimatedHP'),
 app.split('\n').find(line=>line.startsWith('const td74TypeItems=')),
 app.split('\n').find(line=>line.startsWith('const TAK62_AVOID=')),
 section('function td5Merit','function td51Risk'),
 section('function moveDrawback','function moveTradeoff'),
 'const moveKey=td73MoveKey; const damaging=m=>m?.power>1&&m.damageClass!=="status";',
].join('\n'),context);
const stats={attack:106,'special-attack':79,defense:91};
const score=(name,game='Black 2',types=['electric'],ivs)=>{
 const gen=context.gameGeneration(game),move=context.td13ComparisonMoveData(records[name],gen,game,ivs);
 return context.td13ComparisonScore(move,{types},stats,gen);
};
test('Comparison rates the same edition-specific unboosted hit for immediate, conditional, delayed and two-turn moves',()=>{
 assert.equal(score('stomp'),6890);
 assert.equal(score('pursuit'),4240);
 assert.equal(score('thunder'),9954);
 assert.equal(score('fly'),9063);
 assert.equal(score('revenge'),6360);
 assert.equal(score('future-sight'),7900);
 assert.equal(score('future-sight','Platinum',['psychic']),5688);
 assert.equal(score('future-sight','Black 2',['psychic']),11850);
 assert.equal(score('low-kick','Crystal'),4770);
 assert.equal(score('low-kick'),null);
 assert.equal(score('rock-blast'),2385); // One neutral hit uses 25 power at 90%.
 assert.equal(score('psyshock'),6320);
 assert.equal(score('body-press','Sword'),7280);
 assert.equal(score('tachyon-cutter','Scarlet'),3950);
 assert.equal(score('kowtow-cleave','Scarlet'),9010);
});
test('Comparison refuses missing offensive inputs and variable power while retaining verified Hidden Power',()=>{
 for(const name of ['thunder-wave','return','foul-play','seismic-toss','crush-grip','magnitude','punishment','final-gambit'])
  assert.equal(score(name),null,name);
 assert.equal(score('hidden-power'),null);
 const ivs=Object.fromEntries(['hp','attack','defense','speed','special-attack','special-defense'].map(stat=>[stat,31]));
 assert.equal(score('hidden-power','Black 2',['dark'],ivs),8295);
 assert.equal(score('swift'),4740);
});
test('All bundled damaging records and supported editions preserve calculable neutral power',()=>{
 const games=vm.runInContext('games',context);
 const excluded=new Set(['crush-grip','wring-out','hard-press','fling','punishment','spit-up','trump-card','foul-play']);
 let supported=0,unscored=0;
 for(const game of games){
  const gen=context.gameGeneration(game);
  for(const data of Object.values(records)){
   if(data.damage_class.name==='status'||context.generationFromName(data.generation.name)>gen)continue;
   const move=context.td13ComparisonMoveData(data,gen,game);
   const result=context.td13ComparisonScore(move,{types:[]},stats,gen);
   if(!(move.power>1)||!move.type||move.type==='variable'||!(move.accuracy>0)&&!context.td78AlwaysHits(move)||excluded.has(move.name)||move.name.startsWith('max-')){
    assert.equal(result,null,`${game} ${move.name}`);
    unscored++;
   }else{
    assert.ok(Number.isFinite(result)&&result>0,`${game} ${move.name}`);
    supported++;
   }
  }
 }
 assert.equal(games.length,34);
 console.log(`Bundled damaging records by introduced generation across ${games.length} editions: ${supported} calculable, ${unscored} context-dependent or missing metadata.`);
});

test('On-hit comparison omits accuracy without changing category stats or supported inputs',()=>{
 const member={types:['electric']},stats={attack:127,'special-attack':94};
 const options={onHit:true};
 const move=name=>context.td13ComparisonMoveData(records[name],5,'Black 2');
 const hit=(name,inputs=stats)=>context.td13ComparisonScore(move(name),member,inputs,5,options);
 assert.equal(hit('wild-charge'),17145);
 assert.equal(hit('thunder'),16920);
 assert.equal(context.td13ComparisonScore(move('thunder'),member,stats,5),11844);
 assert.equal(hit('thunder-wave'),null);
 assert.equal(hit('return'),null);
 assert.equal(hit('wild-charge',{attack:0}),null);
});

test('Planner uses the same neutral Emboar comparison and applies verified contextual modifiers',()=>{
 const member={types:['fire','fighting'],ability:'blaze',abilities:['blaze'],heldItem:'Fist Plate',
  battleStats:{attack:189,'special-attack':134}};
 const move=name=>context.td13ComparisonMoveData(records[name],5,'Black 2');
 const fire=move('fire-punch'),flame=move('flamethrower');
 const neutral=m=>context.td13ComparisonScore(m,member,member.battleStats,5);
 assert.deepEqual([neutral(fire),neutral(flame)],[21262.5,19095]);
 assert.equal(((neutral(fire)/neutral(flame)-1)*100).toFixed(2),'11.35');
 assert.equal(((neutral(flame)/neutral(fire)-1)*100).toFixed(2),'-10.19');
 const merit=(m,contextMon=member)=>context.td5Merit(m,contextMon,5);
 assert.equal(merit(fire),neutral(fire)/150);
 assert.equal(merit(flame),neutral(flame)/150);
 assert.ok(merit(flame)>0&&merit(flame)<merit(fire));
 assert.equal(merit(move('thunder-wave')),0);
 assert.ok(merit(flame,{...member,heldItem:'Choice Specs'})>merit(fire,member));
 assert.equal(merit(fire,{...member,ability:'iron-fist',abilities:['iron-fist']}),merit(fire)*1.2);
 assert.equal(merit({...fire,accuracy:80}),merit(fire)*.8);
 assert.equal(merit(move('brick-break')),merit(move('brick-break'),{...member,heldItem:''})*1.2);
});
