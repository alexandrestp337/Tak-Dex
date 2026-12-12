const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {test}=require('node:test');

const root=process.env.TD_WEB015_PAYLOAD||path.join(__dirname,'../..');
const baseline=process.env.TD_WEB015_BASELINE==='1';
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const source=(from,to)=>{
 const first=app.indexOf(' function '+from+'(');
 const last=app.indexOf(' function '+to+'(',first+1);
 assert.ok(first>=0&&last>first);
 return app.slice(first,last);
};
const acquisition=vm.createContext({});
vm.runInContext(read('acquisition-v77.js'),acquisition);
const data=acquisition.takDexAcquisitionV77;

test('canonical identity is type-preserving, rejects malformed routes and scopes claims to one party member',()=>{
 const identity='01234567:89abcdef:00000001';
 const mon={saveStats:{identity,pid:0x89abcdef}};
 const c=vm.createContext({party:[mon],mon});
 vm.runInContext(read('planner-moves.js'),c);
 vm.runInContext("const memberIdentity=takDexPlannerMoves.memberIdentity;const actual=()=>({pokemon:party});"+source('bindable','ownershipProfile'),c);
 const bind=()=>vm.runInContext('bindable(mon)',c);
 assert.equal(bind(),!baseline);
 c.party.push({saveStats:{pid:mon.saveStats.pid,identity:'01234568:89abcdef:00000001'}});
 assert.equal(bind(),!baseline);
 c.party.push(mon);
 assert.equal(bind(),false);
 c.party=[mon];mon.saveStats.egg=true;
 assert.equal(bind(),false);
 delete mon.saveStats.egg;
 const memberPid=(key,startId=656)=>c.takDexPlannerMoves.memberPid({acquisitionRoute:{id:'656|owned|'+key,startId}});
 assert.equal(memberPid(identity),baseline?null:identity);
 assert.equal(memberPid(identity,657),null);
 assert.equal(memberPid('4294967295'),4294967295);
 for(const invalid of ['4294967296','-1','abcdef:89abcdef:00000001','01234567:89ABCDEF:00000001'])assert.equal(memberPid(invalid),null);
});

test('readiness projects the verified early stage and jointly feasible moves at the selected trainer',()=>{
 const final={id:658,name:'greninja',legalMoves:['water-pulse','hydro-pump'],plannedMoves:[{move:'water-pulse'},{move:'hydro-pump'}]};
 const stages=[{id:656,name:'froakie'},{id:657,name:'frogadier'},final];
 const route={initial:{kind:'gift',confirmed:true,rank:0,minLevel:5},startName:'froakie',startId:656,conditional:true,rank:null,
  steps:[{name:'frogadier',id:657,rank:0,level:16,verified:true},{name:'greninja',id:658,rank:null,level:36,conditional:true}]};
 const c=vm.createContext({state:{game:'Y',slots:[final]},window:{takDexAcquisitionV77:data},route,
  records:new Map(stages.map(p=>['Y:'+p.name,p])),deadlineRank:()=>0,deadlineLevel:()=>10,
  ownedFor:()=>null,evolvedBeyondTarget:()=>null,chosenRoute:()=>c.route,acquisition:()=>c.route.initial,
  intendedStart:()=>656,routeStatus:r=>data.routeEvidence(r,0,10),sameMon:()=>false,moveKey:x=>x,
  displayedMoves:p=>p.plannedMoves,goal:m=>m.move,stageNames:[],
  collectMoveRoutes:(stage,slot,game,earlier,projected,checkpoint,{levelLimit})=>{
   c.stageNames.push([stage.name,checkpoint,levelLimit]);
   return {routes:new Map([['water-pulse',[{stage:0,at:12,level:12}]],['hydro-pump',[{stage:1,at:49,level:49}]]]),
    unverified:new Set(),stageMinimums:[16,1],startingLevel:5,practicalLevel:levelLimit};
  }});
 vm.runInContext(source('routeThroughLearner','collectMoveRoutes')+source('readinessPlan','readinessStatus'),c);
 const run=()=>JSON.parse(vm.runInContext('JSON.stringify(readinessPlan({rows:[{level:22}]},2,true))',c));
 if(baseline){
  assert.deepEqual(run(),[{partialReadiness:true}]);
  return;
 }
 const [projected]=run();
 assert.equal(projected.name,'frogadier');
 assert.deepEqual(projected.plannedMoves,[{move:'water-pulse'}]);
 assert.deepEqual(c.stageNames,[['frogadier',2,22]]);
 c.route={...route,initial:{...route.initial,conditional:true}};
 assert.deepEqual(run(),[{partialReadiness:true}]);
 c.route={...route,initial:{...route.initial,rank:null}};
 assert.deepEqual(run(),[{partialReadiness:true}]);
 c.route={...route,initial:{...route.initial,rank:3}};
 assert.deepEqual(run(),[]);
});

test('edition Reminder gates and explicit, free, retained and late Heart Scale budgets',()=>{
 const routesFor=(game,landmark)=>{
  const service=data.moveReminder(game);
  return [{label:'Move Reminder',resource:'1 Heart Scale',rank:service.rank,place:service.place},
   ...(landmark?[{label:'Level up',level:landmark}]:[])];
 };
 for(const [game,rank] of [['Y',6],['Omega Ruby',3],['Black 2',5]]){
  assert.equal(data.moveReminder(game).rank,rank);
  const learner={id:658,name:'greninja',legalMoves:['night-slash'],
   learnMethods:{'night-slash':[['level-up',1],['level-up',70]],'role-play':[['level-up',1]]}};
  const c=vm.createContext({state:{slots:[learner]},game,learner,deadline:rank,cap:60,window:{
    takDexAcquisitionV77:data,takDexGen5Save:{resourceCount:()=>null}},
   deadlineRank:()=>c.deadline,deadlineLevel:()=>c.cap,ownedFor:()=>null,plannedLearner:p=>p,chosenRoute:()=>null,
   acquisition:()=>({rank:0}),evolvedBeyondTarget:()=>null,lineage:()=>new Set([656,657,658]),
   td41PokemonLabel:x=>x,displayedMoves:()=>c.moves,goal:m=>m.move,retainsMove:(p,l,m)=>c.retained?.includes(m),
   moveAcquisitionRoutes:(p,move)=>({routes:routesFor(game,move==='night-slash'?70:null)}),
   td78MachineState:()=>null,actual:()=>null,safe:x=>String(x),pretty:x=>x,milestoneOptions:()=>[],$:()=>({value:''}),
   td77AcquisitionLinks:x=>x,gameGeneration:()=>game==='Black 2'?5:6,leagueTargets:()=>[],moveKey:x=>x,
   sameMon:()=>false});
  vm.runInContext(source('tdPlnBattlePointRoute','limitedSpeciesClaims')+source('moveRouteLate','moveDeadlineStatus')+
   source('plannedMachineCopies','collectMoveRoutes')+app.slice(app.indexOf(' function collectMoveRoutes('),app.indexOf(' async function suggestedMoves(')),c);
  const count=(after=false)=>{
   const html=vm.runInContext('plannerResourceSummary(game)',c);
   if(game!=='Black 2')assert.ok(!html.includes('Driftveil City'));
   return Number(html.match(new RegExp('Required '+(after?'after':'before')+' deadline</dt><dd[^>]*>([0-9]+)'))?.[1]||0);
  };
  const reminder=()=>vm.runInContext("collectMoveRoutes(learner,0,game,[{id:657,legalMoves:[]}],null,deadline,{levelLimit:60}).routes.get('night-slash')?.some(r=>r.reminder)===true",c);
  assert.equal(reminder(),!baseline||game==='Black 2');
  c.moves=[{move:'night-slash',reminderFor:'night-slash'}];
  assert.equal(count(),baseline&&game!=='Black 2'?0:1);
  if(baseline)continue;
  c.moves.push({move:'role-play',reminderFor:'role-play'});
  assert.equal(count(),2);
  c.retained=['role-play'];
  assert.equal(count(),1);
  c.moves=[{move:'night-slash'}];c.cap=70;
  assert.equal(count(),0);
  c.moves[0].reminderFor='night-slash';c.deadline=rank-1;
  assert.equal(count(true),1);
  assert.equal(reminder(),false);
 }
});

if(!baseline)test('verified Y Thunder Stone route and ORAS Battle Resort tutor produce deadline-specific costs',()=>{
 const kalos={...require('../../db74/e-y.json'),gen6Evolutions:require('../../db74/gen6-evolutions.json')};
 const learner={id:135,name:'jolteon',learnMethods:{}};
 const stone=data.plannerRoutes('Y',learner,kalos).find(route=>
  route.initial.place==='Route 10'&&route.steps.some(step=>step.resource==='thunder-stone'));
 assert.equal(stone.rank,2);
 assert.equal(stone.initial.place,'Route 10');

 const tutors=vm.createContext({window:{}});
 vm.runInContext(read('tutor-locations.js'),tutors);
 const ironTail=tutors.window.takDexTutorV73.find('Omega Ruby','iron-tail').find(row=>row.place==='Battle Resort');
 assert.equal(ironTail.cost,'8 BP');
 assert.match(ironTail.condition,/Delta Episode/);
 const tutorLearner={id:135,name:'jolteon',learnMethods:{'iron-tail':[['tutor',0]]}};
 const c=vm.createContext({state:{slots:[learner]},deadline:1,learner,route:stone,move:null,
  window:{takDexAcquisitionV77:data,takDexGen5Save:{resourceCount:()=>null}},
  deadlineRank:()=>c.deadline,deadlineLevel:()=>55,ownedFor:()=>null,plannedLearner:p=>p,
  chosenRoute:()=>c.route,acquisition:()=>({rank:0}),evolvedBeyondTarget:()=>null,
  routeStatus:route=>route.rank>c.deadline?'late':'within',lineage:()=>new Set([133,135]),
  td41PokemonLabel:x=>x,displayedMoves:()=>c.move?[{move:c.move}]:[],goal:m=>m.move,retainsMove:()=>false,
  moveAcquisitionRoutes:()=>({routes:[{label:'Tutor',place:ironTail.place,rank:10,resource:ironTail.cost}]}),
  td78MachineState:()=>null,actual:()=>null,safe:String,pretty:x=>x,milestoneOptions:()=>[],
  $:()=>({value:''}),td77AcquisitionLinks:x=>x,gameGeneration:()=>6});
 vm.runInContext(source('tdPlnBattlePointRoute','limitedSpeciesClaims')+source('moveRouteLate','moveDeadlineStatus'),c);
 const total=(game,kind,item,n)=>{
  const html=vm.runInContext('plannerResourceSummary('+JSON.stringify(game)+')',c);
  assert.match(html,new RegExp(item+' · '+n+' needed'));
  assert.match(html,new RegExp('Required '+kind+' deadline</dt><dd[^>]*>'+n+'</dd>'));
 };
 total('Y','after','thunder-stone',1);
 c.deadline=2;
 total('Y','before','thunder-stone',1);
 c.route=null;c.state.slots=[tutorLearner];c.move='iron-tail';c.deadline=9;
 total('Omega Ruby','after','BP',8);
 c.deadline=10;
 total('Omega Ruby','before','BP',8);
});

test('Edition Pokédex maxima match the complete historical catalog',()=>{
 require('node:child_process').execFileSync(process.execPath,[require.resolve('./generate-stat-maxima.cjs'),'--check']);
});

test('legacy acquisition requires a verified selected route and an unclaimed trainer-owned identity',()=>{
 const route={id:'656|gift|Aquacorde Town|5|5',startId:656,initial:{kind:'gift',confirmed:true}};
 const plan={id:658,acquisitionRoute:{id:route.id,startId:route.startId}};
 const froakie={id:656,saveStats:{identity:'00000001:00000002:00000007',originalTrainerId:7}};
 const context=vm.createContext({
  plan,route,party:[froakie],state:{game:'Y'},team:{game:'Y',saveLink:{trainerKey:'[25,7,"Trainer"]'}},
  gameGeneration:()=>6,planPid:p=>p.fulfilledPid,routeOptions:()=>[route],
  intendedStart:p=>p.acquisitionRoute.startId,
  lineage:id=>new Set(id===658?[658,657,656]:id===657?[657,656]:[id]),
  claimedElsewhere:()=>false,memberIdentity:mon=>mon?.saveStats?.identity
 });
 vm.runInContext('const actual=()=>({...team,pokemon:party});'+
  source('verifiedLegacyAcquisition','ownedAssignments').split(' const planPid=')[0]+
  source('acquisitionCandidates','ownershipProfile'),context);
 const matches=()=>vm.runInContext('acquisitionCandidates(plan,0).length',context);
 assert.equal(matches(),1);
 route.initial.confirmed=false;assert.equal(matches(),0);route.initial.confirmed=true;
 plan.acquisitionRoute.startId=657;assert.equal(matches(),0);plan.acquisitionRoute.startId=656;
 froakie.saveStats.egg=true;assert.equal(matches(),0);delete froakie.saveStats.egg;
 froakie.saveStats.originalTrainerId=8;assert.equal(matches(),0);froakie.saveStats.originalTrainerId=7;
 context.team.game='X';assert.equal(matches(),0);context.team.game='Y';
 context.claimedElsewhere=()=>true;assert.equal(matches(),0);context.claimedElsewhere=()=>false;
 context.party=[froakie,froakie];assert.equal(matches(),0);
 context.party=[froakie,{id:656,saveStats:{...froakie.saveStats,identity:'00000003:00000004:00000007'}}];
 assert.equal(matches(),2,'Two different compatible records reach the chooser, not the unique-candidate path');
});
