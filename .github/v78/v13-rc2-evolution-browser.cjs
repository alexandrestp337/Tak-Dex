const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const baseline=process.env.TD_RC2_BASELINE==='1',evidence=process.env.TD_RC3_EVIDENCE;
const key='takdex-v78-state-v1',game='Black 2',id='rc2-advance',planKey=game+':'+id;
const examples=[
 {from:499,to:500,before:'pignite',after:'emboar',types:['fire','fighting'],ability:66,moves:[70,488],labels:['strength','flame-charge']},
 {from:522,to:523,before:'blitzle',after:'zebstrika',types:['electric'],ability:78,moves:[488,249,533],labels:['shock-wave','dragon-pulse','frenzy-plant']},
 {from:54,to:55,before:'psyduck',after:'golduck',types:['water'],ability:6,moves:[57,93],labels:['surf','confusion']},
 {from:133,to:196,before:'eevee',after:'espeon',types:['normal'],ability:28,moves:[93,33],labels:['confusion','tackle']}
];
examples.splice(0,3,examples[2],examples[1],examples[0]);
const team={id,game,name:'Evolutions',pokemon:Array(6).fill(null)};
const plan={game,planVersion:1,deadline:'postgame',slots:[
 ...examples.map(({from,before,types,labels},i)=>({id:from,name:before,types,originPid:100+i,locked:i===2,
  manualSlots:[true,true,true,true],plannedMoves:[...labels.map(move=>({move,purpose:'keep'})),...Array.from({length:4-labels.length},()=>({move:'',purpose:'keep'}))]})),
 null,null]};
const state=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const sync=(page, evolved)=>page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,
 bytes:Uint8Array.from(atob(bytes),char=>char.charCodeAt(0))}),{id,bytes:makeSave(23,evolved?41:40,46,{mask:63},
  [...examples.map(({from,to,ability,moves},i)=>({species:evolved?to:from,pid:100+i,ability,item:0,moves})),
   {species:538,pid:200,ability:62,item:0,moves:[233]}]).toString('base64')});

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:850},serviceWorkers:'block'});
  await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await ctx.newPage();
  await page.goto(origin);
  await page.evaluate(({key,team,plan,planKey})=>localStorage.setItem(key,JSON.stringify({schema:2,revision:2,
   teams:{[team.id]:{revision:1,value:team}},plans:{[planKey]:{revision:2,value:plan}},links:{}})),{key,team,plan,planKey});
  await page.reload();
  assert.equal(await sync(page,false),'updated');
  await page.evaluate(id=>td41OpenTeamPlan(id),id);
  await page.locator('#td4Slots [data-td4-slot="0"]').waitFor();
  const counter=page.locator('#td4PlanProgress > div:first-of-type > span').first();
  const finalCount=async value=>{
   await counter.getByText('Final form',{exact:true}).waitFor();
   assert.equal(await counter.locator('strong').innerText(),value);
   assert.deepEqual(await page.locator('#td4PlanProgress small').allTextContents(),
    ['Final form','Acquired','Moves planned','Planned moves already known']);
  };
  if(!baseline)await finalCount('1/6');
  assert.equal(await sync(page,true),'updated');
  if(!baseline)await finalCount('5/6');
  const before=(await state(page)).plans[planKey].value.slots;
  assert.deepEqual(before.map(slot=>slot?.id||null),[54,522,499,133,null,null]);
  const tile=i=>page.locator('#td4Slots [data-td4-slot="'+i+'"]');
  const hm=page.locator('#td4HM');
  assert.match(await hm.locator('[data-hm="surf"]').textContent(),/Golduck/);
  assert.match(await hm.locator('[data-hm="strength"]').textContent(),/Emboar/);
  for(const width of baseline?[360]:[360,412,1280])for(const light of baseline?[false]:[false,true]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const boxes=await page.evaluate(()=>{
    const rows=[...document.querySelectorAll('#td4Slots [data-td4-slot]')].slice(0,2);
    return rows.map(card=>[...card.querySelector('.td42-tile-moves').children].map(row=>{
     const box=row.getBoundingClientRect();
     const spans=[...row.querySelectorAll('.movechip>span')].map(span=>[span.textContent,span.clientWidth,span.scrollWidth,getComputedStyle(span).fontSize]);
     const chips=[...(row.matches('.movechip,.td42-empty-move')?[row]:row.querySelectorAll('.movechip,.td42-empty-move'))].map(chip=>{
      const {top,bottom,height}=chip.getBoundingClientRect();
      return {top,bottom,height};
     });
     const wraps=[...row.querySelectorAll('.movechip>span')].some(span=>{
      const range=document.createRange();range.selectNodeContents(span);return range.getClientRects().length>1;
     });
     return {top:box.top,height:box.height,spans,chips,wraps};
    }));
   });
   assert.deepEqual(boxes[0].map(({top,height})=>[top,height]),boxes[1].map(({top,height})=>[top,height]));
   assert.deepEqual(boxes[1][0].spans.map(([name])=>name),['Flame Charge','Shock Wave']);
   assert.deepEqual(boxes[1][1].spans.map(([name])=>name),['Rock Smash','Dragon Pulse']);
   assert.ok(boxes.flat(2).every(row=>row.spans.every(([,width,scroll,size])=>scroll<=width+1&&parseFloat(size)>=10)));
   if(width===360&&!light){
    assert.ok(boxes[1].some(row=>row.wraps),JSON.stringify(boxes[1]));
    if(evidence){
     fs.mkdirSync(evidence,{recursive:true});
     await page.locator('#td4Slots').screenshot({path:evidence+'/planner-tiles.png'});
    }
    console.log(JSON.stringify({width,boxes}));
   }
   for(const [row,other] of boxes[0].map((row,i)=>[row,boxes[1][i]])){
    const aligned=[...row.chips,...other.chips].every(chip=>Math.abs(chip.top-row.top)<1&&Math.abs(chip.bottom-row.top-row.height)<1);
    if(!baseline)assert.ok(aligned,JSON.stringify({width,light,row,other}));
   }
  }
  if(baseline)return;
  for(const [i,test] of examples.entries()){
   await tile(i).click();
   const picker=page.locator('#td77FinalForm [data-td78-evolution]');
   await picker.click();
   const modal=page.locator('.td78-evolution-dialog');
   assert.equal(await modal.locator('[aria-pressed=true]').getAttribute('data-td78-form'),String(test.from));
   const choice=modal.locator('[data-td78-form="'+test.to+'"]');
   assert.equal(await choice.isEnabled(),true);
   await choice.click();
   await page.waitForFunction(({key,planKey,i,to})=>JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[i].id===to,
    {key,planKey,i,to:test.to});
   const slot=(await state(page)).plans[planKey].value.slots[i];
   assert.equal(slot.originPid,100+i);
   assert.deepEqual(slot.plannedMoves.map(move=>move?.move),[...test.labels,...Array(4-test.labels.length).fill('')]);
   assert.equal(Boolean(slot.locked),i===2);
   assert.deepEqual(slot.manualSlots,[true,true,true,true]);
   assert.ok(slot.targetLearnset.legalMoves.length);
   if(i===2)assert.equal(await page.locator('#td78RemovePlan').isDisabled(),true);
   if(i===0){
    await page.locator('#td78RemovePlan').click();
    await page.locator('#td78Confirmation').getByText('Remove Golduck from the plan?',{exact:true}).waitFor();
    await page.locator('#td78Confirmation').getByRole('button',{name:'Cancel'}).click();
   }
  }
  const final=await state(page);
  assert.deepEqual(final.plans[planKey].value.slots.map(slot=>slot?.id||null),[55,523,500,196,null,null]);
  assert.deepEqual(final.teams[id].value.pokemon.filter(Boolean).map(mon=>mon.id),[55,523,500,196,538]);
  assert.match(await page.locator('#td77CoverageSummary').innerText(),/STAB/);
  assert.ok(await page.locator('#td77Gyms .td-gym-disclosure').count());
  assert.equal(await page.locator('#td78WriteWarning').count(),0);
  console.log('Four raw-save evolutions preserved explicit targets until accepted; paired, retained and empty move rows aligned in both themes.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
