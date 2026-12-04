const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18707/';
const game='Black 2',id='v13-fixture',key='takdex-v78-state-v1',planKey=game+':'+id;
const move=name=>({move:name,purpose:'keep'});
const eevee={id:133,name:'eevee',types:['normal'],level:30,moves:['tackle'],
 legalMoves:['tackle','quick-attack','last-resort','wish','hyper-voice'],
 learnMethods:{tackle:[['level-up',1]],'quick-attack':[['level-up',13]],'last-resort':[['level-up',41],['tutor',0]],wish:[['egg',0]],'hyper-voice':[['tutor',0]]}};
const espeon={id:196,name:'espeon',types:['psychic'],level:35,moves:['confusion']};
const team={id,name:'Unova',game,pokemon:[espeon,null,null,null,null,null]};
const plan={game,mode:'final',stageDeadlines:{during:'badge-4',final:'postgame'},editorSlot:0,
 slots:[{...espeon,plannedMoves:[move('psybeam')]},{...espeon,plannedMoves:[move('confusion')]}],
 independentSlots:{0:{during:{...eevee,originPid:196,duringMoves:[move('tackle'),move('')],duringManualSlots:[true,true]}},1:{during:null}}};
const legacyWriter=execFileSync('git',['show','e44d684:dev1-storage.js'],{encoding:'utf8'});
const current=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
function assertActualParty(snapshot){
 const [actual,...empty]=snapshot.teams[id].value.pokemon;
 assert.equal(actual.id,espeon.id);
 assert.equal(actual.level,espeon.level);
 assert.deepEqual(actual.moves.map(move=>String(move.name||move).toLowerCase()),espeon.moves);
 assert.ok(empty.every(member=>member===null));
}
async function seed(page,value=plan){
 await page.goto(origin);
 await page.evaluate(({key,team,value,planKey})=>localStorage.setItem(key,JSON.stringify({schema:1,revision:2,
  teams:{[team.id]:{revision:1,value:team}},plans:{[planKey]:{revision:2,value}},links:{}})),{key,team,value,planKey});
 await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller);
}
async function open(page){await page.evaluate(id=>td41OpenTeamPlan(id),id);}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:412,height:850},reducedMotion:'reduce'});
  await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await context.newPage();
  page.setDefaultTimeout(10000);
  const errors=[];page.on('pageerror',error=>{errors.push(error.message);console.error(error.stack)});
  await seed(page);
  await page.evaluate(old=>{
   const module={exports:{}};
   Function('module',old)(module);
   window.testLegacyWriter=module.exports.create({storage:localStorage,indexedDB});
  },legacyWriter);
  await open(page);
  await page.locator('#td4Slots [data-td4-slot="0"]').getByText('Eevee',{exact:true}).waitFor();
  await page.locator('#td41MoveSlots').getByText('Planned',{exact:true}).waitFor();
  assert.equal(await page.locator('#td77MoveViews').count(),0);
  assert.match(await page.locator('#td4Slots [data-td4-slot="1"]').textContent(),/Slot 2/);
  assert.match(await page.locator('#td72Deadline').textContent(),/4 badges/);
  const saved=await current(page);
  assert.equal(saved.schema,2);
  assertActualParty(saved);
  assert.deepEqual(saved.plans[planKey].value.legacyPlanBackup,plan);
  assert.deepEqual(saved.plans[planKey].value.slots[0].plannedMoves.slice(0,2),plan.independentSlots[0].during.duringMoves);
  assert.equal(saved.plans[planKey].value.slots[1],null);
  assert.equal(await page.evaluate(async()=>testLegacyWriter.commit(()=>{throw Error('Unexpected write');}).catch(e=>e.code)),'RECOVERY');
  await context.setOffline(true);
  await page.reload();await open(page);
  await page.locator('#td4Slots [data-td4-slot="0"]').getByText('Eevee',{exact:true}).waitFor();
  assert.deepEqual((await current(page)).plans[planKey].value.legacyPlanBackup,plan);
  await context.setOffline(false);
  await page.reload();await open(page);
  const row=page.locator('#td41MoveSlots [data-td77-planned-move="tackle"]');
  await row.locator('[data-td78-open-move]').click();
  await row.getByRole('button',{name:'Clear planned move'}).click();
  const confirm=page.locator('#td78Confirmation');
  await confirm.getByText('Clear Tackle?').waitFor();
  await confirm.getByRole('button',{name:'Cancel',exact:true}).click();
  assert.equal(await row.count(),1);
  await row.getByRole('button',{name:'Clear planned move'}).click();
  await confirm.getByRole('button',{name:'Clear',exact:true}).click();
  await page.waitForFunction(({key,planKey})=>!JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[0].plannedMoves[0].move,{key,planKey});
  const edited=await current(page);
  assertActualParty(edited);
  assert.deepEqual(edited.plans[planKey].value.legacyPlanBackup,plan);
  assert.deepEqual(await page.evaluate(({key,planKey,team,game})=>{
   const {value:plan}=JSON.parse(localStorage.getItem(key)).plans[planKey];
   return takDexImportV78.validate({format:'takdex-team',version:3,team,plan},[game]).plan.legacyPlanBackup;
  },{key,planKey,team,game}),plan);
  const save=(sequence,moves,resources=[],damageBag=false)=>{
   const fixture=makeSave(23,sequence,30,{mask:3,resources},[{species:196,pid:196,moves,ability:28,item:0}]);
   if(damageBag)fixture[0x26000+0x18401]^=1;
   return page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,
    bytes:Uint8Array.from(atob(bytes),char=>char.charCodeAt(0))}),{id,bytes:fixture.toString('base64')});
  };
  const sync=await save(10,[93,33]);
  assert.equal(sync,'updated');
  const synchronized=await current(page);
  assert.equal(synchronized.teams[id].value.pokemon[0].saveStats.pid,196);
  assert.deepEqual(synchronized.plans[planKey].value.legacyPlanBackup,plan);
  assert.equal(synchronized.plans[planKey].value.slots[0].id,133);
  assert.equal(synchronized.plans[planKey].value.slots[0].plannedMoves[0].move,'');
  const deadlineDialog=page.locator('#td72DeadlineDialog');
  async function setDeadline(label,deadline){
   await page.locator('#td72Deadline').click();
   await deadlineDialog.getByRole('button',{name:label,exact:true}).click();
   await deadlineDialog.waitFor({state:'hidden'});
   await page.waitForFunction(({key,planKey,deadline})=>
    document.querySelector('#td77Availability')?.value===deadline&&
    JSON.parse(localStorage.getItem(key)).plans[planKey].value.deadline===deadline,{key,planKey,deadline});
  }
  async function selectSlot(slot){
   const tile=page.locator(`#td4Slots [data-td4-slot="${slot}"]`);
   await tile.and(page.locator('[aria-expanded="false"]')).click();
   await tile.and(page.locator('[aria-expanded="true"]')).waitFor();
   await page.waitForFunction(({key,planKey,slot})=>
    !document.querySelector('#td4Edit').hidden&&
    JSON.parse(localStorage.getItem(key)).plans[planKey].value.editorSlot===slot,{key,planKey,slot});
  }
  await setDeadline('Start of game','start');
  const startEditor=page.locator('#td41MoveSlots [data-td78-open-move]').first();
  await startEditor.click();
  const lastResort=page.locator('#td41MoveSlots [data-td78-deadline-status="late"]').getByRole('button',{name:'Select Last Resort',exact:true});
  await lastResort.waitFor();
  const optionRows=await page.locator('#td41MoveSlots .td79-move-choice').evaluateAll(nodes=>nodes.map(node=>[
   node.dataset.td78DeadlineStatus,node.querySelector('[data-td45-pick]').dataset.td45Pick]));
  const order={within:0,late:1,unknown:2};
  assert.deepEqual(optionRows,optionRows.slice().sort((a,b)=>order[a[0]]-order[b[0]]||a[1].localeCompare(b[1])));
  await page.locator('#td41MoveSlots [data-td78-deadline-status="unknown"]').getByText('Wish',{exact:true}).first().waitFor();
  async function chooseMove(option,move){
   await option.click();
   const confirm=page.locator('#td78Confirmation').getByRole('button',{name:'Replace',exact:true});
   const wrote=page.waitForFunction(({key,planKey,move})=>JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[0]
    .plannedMoves.some(entry=>entry.move===move),{key,planKey,move});
   const confirmNeeded=await Promise.race([wrote.then(()=>false),confirm.waitFor().then(()=>true)]);
   if(confirmNeeded)await confirm.click();
   await wrote;
  }
  await chooseMove(lastResort,'last-resort');
  await setDeadline('Unrestricted','unrestricted');
  const kept=page.locator('#td41MoveSlots [data-td77-planned-move="last-resort"]');
  await kept.locator('[data-td78-deadline-status="within"]').first().waitFor({state:'attached'});
  await setDeadline('Start of game','start');
  await kept.locator('[data-td78-deadline-status="late"]').first().waitFor({state:'attached'});
  await selectSlot(1);
  await page.locator('#td4Search').fill('magby');
  const magby=page.locator('#td4SearchResults [data-value="magby"]');
  await magby.waitFor();
  assert.equal(await magby.getAttribute('data-td78-deadline-status'),'late');
  await magby.click();
  const add=page.locator('#td63ManualCandidate [data-td63-manual-select]');
  await add.click();
  await page.waitForFunction(({key,planKey})=>JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[1]?.id===240,{key,planKey});
  assert.equal((await current(page)).plans[planKey].value.slots[0].plannedMoves[0].move,'last-resort');
  await selectSlot(0);
  const trigger=page.locator('#td41MoveSlots [data-td77-planned-move="last-resort"] [data-td78-open-move]');
  await trigger.press('Shift+Enter');
  const swap=page.locator('#td78SwapMove');
  await swap.getByRole('button',{name:'Cancel',exact:true}).click();
  assert.equal((await current(page)).plans[planKey].value.slots[0].plannedMoves[0].move,'last-resort');
  await trigger.hover();
  await page.mouse.down();
  await swap.waitFor();
  await page.mouse.up();
  await swap.getByRole('button',{name:'2 · Tackle',exact:true}).click();
  await page.waitForFunction(({key,planKey})=>JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[0]
   .plannedMoves[1].move==='last-resort',{key,planKey});
  assert.deepEqual((await current(page)).teams[id].value.pokemon[0].saveStats.moves.slice(0,2).map(move=>move.id),[93,33]);
  assert.equal((await current(page)).plans[planKey].value.slots[1].id,240,'other slot before save synchronization');
  assert.equal(await save(11,[33,93]),'updated');
  const reordered=await current(page);
  assert.equal(reordered.plans[planKey].value.slots[0].plannedMoves[0].move,'last-resort');
  assert.equal(reordered.plans[planKey].value.slots[1].id,240);
  await page.locator('#td41MoveSlots [data-td77-actual-move="tackle"][data-td77-planned-move="last-resort"]').waitFor();
  await page.locator('#td41MoveSlots [data-td42-preview="1"] [data-td78-open-move]').click();
  await chooseMove(page.locator('#td41MoveSlots').getByRole('button',{name:'Select Hyper Voice',exact:true}),'hyper-voice');
  const resource=page.locator('.td77-resource-summary [data-td77-resource="Blue Shards"]');
  await resource.waitFor({state:'attached'});
  const remaining=()=>resource.locator('dt').filter({hasText:'Remaining'}).locator('+ dd').textContent();
  const owned=()=>resource.locator('dt').filter({hasText:'Owned'}).locator('+ dd').textContent();
  assert.equal(await owned(),'0');
  assert.equal(await remaining(),'6');
  assert.equal(await save(12,[33,93],[[73,7]]),'updated');
  assert.equal(await owned(),'7');
  assert.equal(await remaining(),'0');
  assert.equal(await save(13,[33,93],[],true),'updated');
  assert.equal(await resource.getByText('Owned',{exact:true}).count(),0);
  assert.equal(await resource.getByText('Remaining',{exact:true}).count(),0);
  await seed(page);
  await page.evaluate(key=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(name,value){
    if(name===key)throw new DOMException('Injected write failure','QuotaExceededError');
    return set.call(this,name,value);
   };
  },key);
  await open(page);
  await page.locator('#td4Status').getByText(/Original data retained/).waitFor();
  assert.equal((await current(page)).schema,1);
  assert.deepEqual((await current(page)).plans[planKey].value,plan);
  assert.equal(await page.locator('#td4Slots button').count(),0);
  assert.deepEqual(errors,[]);
  console.log('During-only plan, offline recovery, stale writer and failed write passed');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
