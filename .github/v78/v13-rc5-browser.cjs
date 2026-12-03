const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const baseline=process.env.TD_RC4_BASELINE==='1',evidence=process.env.TD_RC5_EVIDENCE;
const key='takdex-v78-state-v1',game='Black 2',id='rc5-comparison',planKey=game+':'+id;
const mon=(id,name,types,names,attack,special,extra={})=>({id,name,types,level:41,
 moves:names.map(name=>({name})),saveStats:{level:41,stats:{attack,'special-attack':special}},...extra});
const team={id,game,name:'RC5',pokemon:[
 mon(523,'Zebstrika',['electric'],['Stomp','Pursuit','Spark','Flame Charge'],106,79,{ability:'Motor Drive',item:'Exp. Share'}),
 mon(330,'Flygon',['ground','dragon'],['Fly'],118,89),
 mon(196,'Espeon',['psychic'],['Psychic','Covet','Future Sight','Bite'],106,116),
 mon(500,'Emboar',['fire','fighting'],['Revenge'],106,116),
 mon(65000,'Unknown fixture',['normal'],['Stomp'],100,100),null]};
const plan={game,planVersion:1,deadline:'badge-1',slots:[{
 id:196,name:'espeon',originName:'espeon',types:['psychic'],locked:true,
 plannedMoves:['calm-mind','covet','future-sight','bite'].map(move=>({move,purpose:'keep'}))
 },null,null,null,null,null]};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:850},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const page=await ctx.newPage();page.setDefaultTimeout(12000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,team,plan,planKey})=>{
   if(localStorage.getItem(key))return;
   const edition={...team,id:'rc5-platinum',name:'RC5 Platinum',game:'Platinum',pokemon:[team.pokemon[1]]};
   localStorage.setItem(key,JSON.stringify({schema:2,revision:3,teams:{
    [team.id]:{revision:1,value:team},[edition.id]:{revision:3,value:edition}},plans:{[planKey]:{revision:2,value:plan}},links:{}}));
   localStorage.setItem('takdex-v71-active-team',team.id);
  },{key,team,plan,planKey});
  await page.goto(origin);
  await page.evaluate(()=>takDexMoveV68.open('','more'));
  const panel=page.locator('#td68MovePage'),search=panel.locator('#td78ComparisonSearch');
  const cards=panel.locator('#td78ComparisonCards'),pick=name=>panel.getByRole('option',{name,exact:true});
  const select=async name=>{await search.fill(name);await pick(name).click();};
  const score=async(index,name,value)=>{
   const card=cards.locator('article').nth(index);
   await card.getByText(name,{exact:true}).first().waitFor();
   if(value!=null)await card.locator('[data-td78-offensive-score="'+value+'"]').waitFor();
   return await card.locator('.td13-comparison-score').innerText();
  };
  const snapshot=async(locator,name)=>{
   if(!evidence)return;
   await page.setViewportSize({width:360,height:1150});
   await locator.screenshot({path:evidence+'/'+name+'.png'});
   await page.setViewportSize({width:360,height:850});
  };
  await panel.getByRole('tab',{name:'Comparison'}).click();
  await select('Thunder');
  const outcomes={stomp:await score(0,'Stomp',baseline?null:6890),thunder:await score(1,'Thunder',9954)};
  await snapshot(cards,'stomp-thunder');
  await panel.getByRole('button',{name:'Pursuit',exact:true}).click();
  outcomes.pursuit=await score(0,'Pursuit',baseline?null:4240);
  await panel.locator('[data-td78-comparison-slot="1"]').click();
  outcomes.fly=await score(0,'Fly',baseline?null:10089);
  if(!baseline){
   assert.match(await cards.locator('article').first().innerText(),/next turn|second turn/i);
   assert.equal(await cards.locator('article').nth(1).getByText('Choose a move').count(),1);
  }
  await search.fill('Thunder');
  if(baseline)await pick('Thunder').waitFor();
  else{
   await pick('Thunder Punch').waitFor();
   assert.equal(await pick('Thunder').count(),0);
   await search.fill('Hydro Cannon');
   await panel.getByText('No matching compatible moves.',{exact:true}).waitFor();
  }
  if(!baseline){
   await select('Fly');
   await panel.locator('[data-td78-comparison-slot="2"]').click();
   await cards.getByText('Choose a move',{exact:true}).waitFor();
   await select('Shadow Ball');
   await panel.getByRole('button',{name:'Future Sight',exact:true}).click();
   outcomes.delayed=await score(0,'Future Sight',17400);
   await panel.locator('[data-td78-comparison-slot="3"]').click();
   outcomes.revenge=await score(0,'Revenge',9540);
   assert.match(await cards.locator('article').first().innerText(),/double damage if/i);
   await panel.locator('[data-td78-comparison-slot="4"]').click();
   await score(0,'Stomp',9750);
   await search.fill('Stomp');
   await panel.getByText('Learnset unavailable.',{exact:true}).waitFor();
   assert.equal(await pick('Stomp').count(),0);
   await panel.locator('[data-td78-comparison-slot="0"]').click();
   await select('Agility'); // Black 2 level 42, above the fixture’s level 41.
   assert.equal(await score(1,'Agility',null),'Score unavailable');
   for(const width of [360,412,1280])for(const light of [false,true]){
    await page.setViewportSize({width,height:850});
    await page.evaluate(light=>document.body.classList.toggle('light',light),light);
    await search.fill('Wild Charge');
    await pick('Wild Charge').waitFor();
    assert.ok(await search.evaluate(el=>document.activeElement===el));
    await search.press('ArrowDown');await page.keyboard.press('Enter');
    await cards.locator('article').nth(1).getByText('Wild Charge',{exact:true}).waitFor();
    assert.equal(await panel.locator('#td78ComparisonSuggest').isVisible(),false);
    assert.equal(await cards.getByText(/Compatible|After evolution|Learnability unverified/).count(),0);
   }
   await search.fill('Thunder');
   await pick('Thunder').waitFor();
   await panel.locator('#td774CheckerHeading').tap();
   assert.equal(await panel.locator('#td78ComparisonSuggest').isVisible(),false);
   await select('Protect');
   await panel.locator('[data-td78-comparison-slot="1"]').click();
   await cards.locator('article').nth(1).getByText('Protect',{exact:true}).waitFor();
   await select('Fly');
   const switchEdition=async teamId=>{
    await page.evaluate(id=>{openTeam(id);takDexMoveV68.open('','more');},teamId);
    await panel.getByRole('tab',{name:'Comparison'}).click();
   };
   await switchEdition('rc5-platinum');
   await cards.locator('article').nth(1).getByText('Fly',{exact:true}).waitFor();
   await switchEdition(id);
   await panel.locator('[data-td78-comparison-slot="1"]').click();
   await select('Dragon Tail');
   await cards.locator('article').nth(1).getByText('Dragon Tail',{exact:true}).waitFor();
   await switchEdition('rc5-platinum');
   await cards.locator('article').nth(1).getByText('Choose a move',{exact:true}).waitFor();
   assert.equal(await search.inputValue(),'');
   assert.equal(await cards.locator('.td78-comparison-delta').count(),0);
  }
  await page.evaluate(id=>{document.body.classList.remove('light');td41OpenTeamPlan(id);},id);
  const tile=page.locator('#td4Slots [data-td4-slot="0"]');
  await tile.waitFor();
  if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
  const rows=page.locator('#td41MoveSlots .td41-move-row');
  if(baseline)await page.locator('#td77Lock').click();
  await rows.nth(0).locator('[data-td78-open-move]').press('Shift+Enter');
  await page.locator('#td78SwapMove').getByRole('button',{name:'3 · Future Sight'}).click();
  await page.waitForFunction(({key,planKey})=>JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[0].plannedMoves[2].move==='calm-mind',{key,planKey});
  const persisted=await page.evaluate(({key,planKey,id})=>{const s=JSON.parse(localStorage.getItem(key));return {plan:s.plans[planKey].value,party:s.teams[id].value.pokemon[2].moves.map(m=>m.name)};},{key,planKey,id});
  assert.deepEqual(persisted.plan.slots[0].plannedMoves.map(row=>row.move),['future-sight','covet','calm-mind','bite']);
  assert.deepEqual(persisted.party,['Psychic','Covet','Future Sight','Bite']);
  assert.equal(persisted.plan.slots[0].locked,!baseline);
  const swapped=await rows.first().innerText();
  await snapshot(rows.first(),'planner-swap');
  if(!baseline){
   assert.match(swapped,/Already known/);
   assert.equal(await rows.first().locator('.td62-move-timing').count(),0);
   await page.reload();
   await page.evaluate(id=>td41OpenTeamPlan(id),id);
   await rows.first().getByText('Already known',{exact:true}).waitFor();
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({outcomes,swapped}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
