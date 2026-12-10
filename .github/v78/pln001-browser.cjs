const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18824/';
const baseline=process.env.TD_PLN_BASELINE==='1';
const evidence=process.env.TD_PLN_EVIDENCE;
const id='pln-fixture';
const pokemon=[
 [330,'flygon',61,['ground','dragon'],['dragon-pulse','earth-power','crunch','fly']],
 [500,'emboar',40,['fire','fighting'],['flame-charge','arm-thrust','strength','rollout']],
 [523,'zebstrika',44,['electric'],['spark','discharge','flame-charge','quick-attack']],
 [561,'sigilyph',43,['psychic','flying'],['air-cutter','psychic','fly','light-screen']],
 [612,'haxorus',49,['dragon'],['dragon-claw','slash','false-swipe','dragon-dance']],
 [503,'samurott',46,['water'],['surf','aqua-jet','revenge','slash']]
].map(([id,name,level,types,moves])=>({id,name,level,types,moves:moves.map(name=>({name}))}));
const before=process.env.TD_PLN_BASELINE_COMMIT||'30def77d29e8da3919ca6545894c37e6e150559b';

async function scenario(browser,width,light){
 const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block',reducedMotion:'reduce'});
 page.setDefaultTimeout(10000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 try{
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(!url.startsWith(origin))return route.abort();
   const path=new URL(url).pathname.slice(1);
   if(baseline&&['app.js','styles.css','v74-ux.js'].includes(path)){
    const body=execFileSync('git',['show',before+':'+path],{maxBuffer:2e6});
    return route.fulfill({body,contentType:path.endsWith('.css')?'text/css':'application/javascript'});
   }
   return route.continue();
  });
  await page.addInitScript(({id,pokemon,light})=>{
   const team={id,pokemon,game:'Black 2',name:'Test team'};
   localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams:{[id]:{revision:1,value:team}},plans:{},links:{}}));
   localStorage.setItem('takdex-v71-active-team',id);
   localStorage.setItem('poketact-light',String(light));
  },{id,pokemon,light});
  await page.goto(origin);
  const open=page.locator('[data-td41-team-plan="'+id+'"]');
  if(!await open.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
  await open.click();
  await page.locator('#td4Seed').click();
  await page.locator('#td78Confirmation').getByRole('button',{name:'Reset',exact:true}).click();
  const card=id=>page.locator('details:has(> #'+id+')');
  const save=async(id,name)=>{
   if(evidence&&width<=412)await card(id).screenshot({path:evidence+'/'+(baseline?'before':'after')+'-'+width+'-'+name+'-'+(light?'light':'dark')+'.jpg',quality:72});
  };
  for(const id of ['td4Coverage','td77Improvements','td77Gyms','td4League']){
   await card(id).locator(':scope > summary').click();
   if(evidence&&width<=412&&id==='td4Coverage'){
    const defense=page.locator('#td4Coverage .td774-defensive');
    await defense.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await defense.screenshot({path:evidence+'/'+(baseline?'before':'after')+'-'+width+'-defensive-'+(light?'light':'dark')+'.png'});
   }
   if(baseline){
    if(id==='td77Improvements'&&await card(id).getByRole('tab',{name:/Pokémon/}).count()){
     await card(id).getByRole('tab',{name:/Pokémon/}).click();
     await save(id,'pokemon-tab');
    }
    if(id==='td77Improvements')await card(id).locator('#td77Improvements > details').evaluateAll(items=>items.forEach(item=>item.open=true));
    if(id==='td77Gyms')await card(id).locator('.td42-league-group').evaluateAll(items=>items.slice(1).forEach(item=>item.open=false));
    await save(id,id);await card(id).locator(':scope > summary').click();
   }
  }
  if(baseline)return;
  const coverage=page.locator('#td4Coverage');
  const advice=coverage.locator('.td-pln-coverage-recommendations');
  await advice.locator('summary').click();
  assert.equal(await advice.locator('.td-pln-coverage-group').count(),2);
  for(const group of await advice.locator('.td-pln-coverage-group').all()){
   const gains=(await group.locator('b').allTextContents()).map(Number);
   assert.deepEqual(gains,[...gains].sort((a,b)=>b-a));
   const targets=await group.locator('.pills').evaluateAll(rows=>rows.filter((_,i)=>i%2).map(row=>row.textContent));
   assert.equal(new Set(targets).size,targets.length);
  }
  assert.ok((await advice.boundingBox()).y<(await coverage.locator('.td774-defensive').boundingBox()).y);
  await save('td4Coverage','coverage-advice');
  await advice.locator('summary').click();
  assert.equal(await coverage.locator('.td-pln-offense-row').count(),2);
  const pairs=await coverage.locator('.td-pln-offense-row').evaluateAll(rows=>rows.map(row=>[...row.children].map(el=>el.getBoundingClientRect().x)));
  assert.deepEqual(pairs[0],pairs[1]);
  assert.equal(await coverage.locator('.td774-defensive h4').innerText(),'Planned team · Defensive coverage');
  await save('td4Coverage','td4Coverage');
  const next=page.locator('#td77Improvements');
  assert.deepEqual((await next.getByRole('tab').allTextContents()).map(label=>label.split(' ')[0]),['Pokémon','Moves','Resources']);
  assert.equal(await next.locator('.td78-category').count(),0);
  const boxes=await next.getByRole('tab').evaluateAll(tabs=>tabs.map(tab=>tab.getBoundingClientRect().toJSON()));
  assert.ok(boxes.every(box=>box.height===36&&Math.abs(box.width-boxes[0].width)<.03));
  await next.getByRole('tab',{name:/Moves/}).click();
  await next.getByRole('button',{name:'Refresh',exact:true}).waitFor();
  await save('td77Improvements','td77Improvements');
  const moves=next.locator('.td-pln-suggestion');
  if(await moves.count()){
   const consent=await page.evaluate(()=>localStorage.getItem('takdex-v78-state-v1'));
   const card=moves.first();
   const x=card.locator('[data-td-pln-dismiss]');
   const geometry=await card.evaluate(el=>[el,el.parentElement,el.parentElement.parentElement].map(item=>{
    const css=getComputedStyle(item);return {width:item.getBoundingClientRect().width,display:css.display,align:css.alignItems,justify:css.justifyItems,self:css.justifySelf,styleWidth:css.width,maxWidth:css.maxWidth};
   }));
   assert.ok(Math.abs(geometry[0].width-geometry[1].width)<1,JSON.stringify(geometry));
   assert.equal((await x.boundingBox()).width,22);
   assert.equal((await x.boundingBox()).height,22);
   let snapshot=await moves.locator('summary').allInnerTexts();
   const shown=new Set(snapshot);
   for(let retry=0;retry<3;retry++){
    await next.getByRole('button',{name:'Refresh',exact:true}).click();
    const updated=await moves.locator('summary').allInnerTexts();
    if(JSON.stringify(updated)===JSON.stringify(snapshot))
     assert.match(await next.innerText(),/No other verified move improvement|could not be loaded/);
    else for(const label of updated.filter(label=>!snapshot.includes(label)))assert.ok(!shown.has(label),label);
    updated.forEach(label=>shown.add(label));
    snapshot=updated;
   }
   const dismissed=await moves.first().locator('summary').innerText();
   await moves.first().locator('[data-td-pln-dismiss]').click();
   assert.ok(!(await moves.locator('summary').allInnerTexts()).includes(dismissed));
   await next.getByRole('button',{name:'Refresh',exact:true}).click();
   assert.ok(!(await moves.locator('summary').allInnerTexts()).includes(dismissed));
   assert.equal(await page.evaluate(()=>localStorage.getItem('takdex-v78-state-v1')),consent);
  } else assert.fail('Expected verified Black 2 move proposals in the seeded fixture');
  await next.getByRole('tab',{name:/Resources/}).click();
  assert.equal(await next.getByRole('tabpanel').count(),1);
  await next.getByRole('tab',{name:/Pokémon/}).click();
  await save('td77Improvements','pokemon-tab');
  const pokemonRefresh=next.locator('[data-td-pln-refresh-pokemon]');
  const proposed=next.locator('[data-td77-improve][data-target]');
  if(width===412&&!light){
   await pokemonRefresh.waitFor();
   const getProposed=()=>proposed.evaluateAll(rows=>rows.map(row=>row.dataset.td77Improve+'|'+row.dataset.target));
   const initial=await getProposed();
   assert.ok(initial.length);
   await pokemonRefresh.click();
   const refreshed=await getProposed();
   assert.notDeepEqual(refreshed,initial);
   await pokemonRefresh.click();
   assert.ok((await getProposed()).some(item=>!initial.includes(item)));
  }
  const gym=page.locator('#td77Gyms'),league=page.locator('#td4League');
  for(const [host,last] of [[gym,false],[league,true]]){
   assert.equal(await host.locator('.td42-league-group').count(),1);
   assert.equal(await host.locator('.td64-league-legend,.td-pln-readiness-comparison').count(),0);
   const select=host.locator('[data-td-pln-trainer]');
   const trainers=await select.locator('option').evaluateAll(els=>els.map(el=>({value:el.value,text:el.textContent})));
   assert.ok(trainers.length>1);
   if(!last)for(const option of trainers)assert.match(option.text,/#\d+ · .+ Badge/);
   await select.selectOption(last?'Shauntal':'Marlon');
   assert.equal(await host.locator('.td42-league-group').count(),1);
   assert.ok(await host.locator('.td64-league-pair').count()>0);
   await save(last?'td4League':'td77Gyms',last?'td4League':'td77Gyms');
   await host.locator('[data-td43-league]').first().click();
   assert.equal(await host.locator('.td43-league-detail:visible').count(),1);
   await select.selectOption(trainers[1].value);
   assert.equal(await host.locator('.td43-league-detail:visible').count(),0);
   await select.selectOption(last?'Shauntal':'Marlon');
   assert.equal(await host.locator('.td43-league-detail:visible').count(),1);
   await save(last?'td4League':'td77Gyms',last?'league-detail':'gym-detail');
  }
  const emboar=page.locator('#td4Slots [data-td4-slot="1"]');
  if(await emboar.getAttribute('aria-expanded')!=='true')await emboar.click();
  const moveEditor=page.locator('#td41MoveSlots [data-td78-open-move]:enabled').first();
  await moveEditor.click({timeout:20000});
  const search=page.locator('#td41MoveSlots input:visible').first();
  await search.fill('Flamethrower');
  const result=page.locator('#td41MoveSlots .td78-move-results:visible [data-td13-machine-label]').filter({hasText:'TM35'});
  await result.waitFor();
  assert.equal(await result.first().textContent(),'TM35 · Lv. 43');
  if(evidence&&width===412)await result.first().locator('xpath=ancestor::details[1]').screenshot({path:evidence+'/after-tm-level-'+(light?'light':'dark')+'.jpg',quality:70});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  if(width===412&&!light){
   await search.press('Escape');
   const plan=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('takdex-v78-state-v1')).plans['Black 2:pln-fixture'].value);
   const change=page.locator('#td4Edit .td42-settings').filter({has:page.locator('#td4Search')});
   if(await change.getAttribute('open')===null)await change.locator(':scope > summary').click();
   const pokemonSearch=page.locator('#td4Search');
   await page.locator('#td77TypeFilter').click();
   await page.locator('[data-td77-filter-type="electric"]').click();
   await pokemonSearch.fill('Raikou');
   const raikou=page.locator('#td4SearchResults [data-value="raikou"]');
   await raikou.waitFor();
   assert.equal(await raikou.count(),1);
   await raikou.click();
   assert.match(await page.locator('#td63ManualCandidate').innerText(),/Raikou|Loading candidate/);
   await page.locator('#td77ActiveTypes [data-td78-filter-value="electric"]').click();
   await pokemonSearch.fill('Pignite');
   await page.locator('#td4SearchResults [data-value="pignite"]').click();
   const accept=page.locator('#td63ManualCandidate [data-td63-manual-select]');
   await accept.press('Enter');
   const decision=page.locator('#td78Confirmation');
   await decision.getByText(/actual Emboar stays on your team/i).waitFor();
   await decision.getByRole('button',{name:'Plan',exact:true}).click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('takdex-v78-state-v1')).plans['Black 2:pln-fixture'].value.slots[1].name==='pignite');
   assert.equal((await plan()).slots[1].independentStage,true);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('takdex-v78-state-v1')).teams['pln-fixture'].value.pokemon[1].name),'emboar');
   await page.locator('#td77FinalForm [data-td78-evolution]').click();
   await page.locator('.td78-evolution-dialog [data-td78-form="500"]').click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('takdex-v78-state-v1')).plans['Black 2:pln-fixture'].value.slots[1].name==='emboar');
   const selector=gym.locator('[data-td-pln-trainer]');
   const sync=(sequence,mask)=>{
    const bytes=makeSave(23,sequence,40,{mask},[{species:500,pid:500,ability:66,item:0,moves:[53]}]).toString('base64');
    return page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(bytes),char=>char.charCodeAt(0))}),{id,bytes});
   };
   await sync(40,0);assert.equal(await selector.inputValue(),'Marlon');
   await sync(41,1);assert.equal(await selector.inputValue(),'Roxie');
   await selector.selectOption('Burgh');
   await sync(42,1);assert.equal(await selector.inputValue(),'Burgh');
   await sync(39,0);assert.equal(await selector.inputValue(),'Burgh');
  }
  assert.deepEqual(errors,[]);
  console.log(width,light?'light':'dark','Next improvements, coverage and readiness passed');
 }finally{await page.close();}
}
async function gen503SaveMoves(browser){
 const page=await browser.newPage({viewport:{width:412,height:850},isMobile:true,serviceWorkers:'block'});
 try{
  await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  await page.addInitScript(id=>{
   if(localStorage.getItem('takdex-v78-state-v1'))return;
   const value={id,name:'Synthetic Gen V party',game:'Black 2',pokemon:[]};
   localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams:{[id]:{value,revision:1}},plans:{},links:{}}));
   localStorage.setItem('takdex-v71-active-team',id);
  },id);
  await page.goto(origin);
  const sync=(sequence,moves)=>{
   const bytes=makeSave(23,sequence,61,{mask:255},[{species:500,form:0,pid:500,ability:66,item:303,moves}]).toString('base64');
   return page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(bytes),char=>char.charCodeAt(0))}),{id,bytes});
  };
  const open=async()=>{
   const button=page.locator('[data-td41-team-plan="'+id+'"]');
   if(!await button.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
   await button.click();
  };
  assert.equal(await sync(50,[70,280,53,157]),'updated');
  await open();
  await page.locator('#td4Seed').click();
  await page.locator('#td78Confirmation').getByRole('button',{name:'Reset',exact:true}).click();
  const tile=page.locator('#td4Slots [data-td4-slot="0"]');
  await tile.click();
  const compare=()=>page.locator('#td41MoveSlots [data-td77-actual-move]').evaluateAll(rows=>rows.map(row=>
   [row.dataset.td77ActualMove,row.dataset.td77PlannedMove,row.dataset.td77Retained]));
  const names=['strength','brick-break','flamethrower','rock-slide'];
  const initial=names.map(name=>[name,name,'true']);
  assert.deepEqual(await compare(),initial);
  const expected=actual=>[[actual,'strength','false'],...initial.slice(1)];
  const verify=async actual=>page.waitForFunction(expected=>{
   const rows=[...document.querySelectorAll('#td41MoveSlots [data-td77-actual-move]')];
   const pairs=rows.map(row=>[row.dataset.td77ActualMove,row.dataset.td77PlannedMove,row.dataset.td77Retained]);
   return JSON.stringify(pairs)===JSON.stringify(expected);
  },expected(actual),{timeout:5000});
  const plan=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('takdex-v78-state-v1')).plans);
  const originalPlan=await plan();
  assert.equal(await sync(51,[280,53,157]),'updated');
  await verify('');
  assert.equal(await sync(52,[280,53,157,523]),'updated');
  await verify('bulldoze');
  assert.deepEqual(await plan(),originalPlan);
  await sync(52,[280,53,157,523]);
  await verify('bulldoze');
  await page.reload();
  await open();
  if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
  await verify('bulldoze');
  assert.deepEqual(await plan(),originalPlan);
  const chooseMove=async(from,to,label)=>{
   const row=page.locator('#td41MoveSlots [data-td77-planned-move="'+from+'"]');
   const editor=row.locator('[data-td78-open-move]');
   if(await editor.getAttribute('aria-expanded')!=='true')await editor.press('Enter');
   await row.locator('input').fill(label);
   await row.locator('[data-td45-pick="'+to+'"]').press('Enter');
  };
  const warning=page.locator('#td78Confirmation');
  const detail=()=>warning.locator('#td78ConfirmationDetail').innerText();
  const cancel=()=>warning.getByRole('button',{name:'Cancel',exact:true}).click();
  const replace=()=>warning.getByRole('button',{name:'Replace',exact:true}).click();
  await chooseMove('strength','earthquake','Earthquake');
  const hmOnly=await detail();
  assert.match(hmOnly,/Strength HM assignment/);
  assert.doesNotMatch(hmOnly,/Lower estimated offensive value/);
  await cancel();
  await chooseMove('flamethrower','ember','Ember');
  const offenseOnly=await detail();
  assert.match(offenseOnly,/Lower estimated offensive value/);
  assert.doesNotMatch(offenseOnly,/HM assignment/);
  await replace();
  await page.locator('#td41MoveSlots [data-td77-planned-move="ember"]').waitFor();
  await chooseMove('ember','flamethrower','Flamethrower');
  await page.locator('#td41MoveSlots [data-td77-planned-move="flamethrower"]').waitFor();
  assert.equal(await warning.count(),0);
  const beforeCombined=await plan();
  await chooseMove('strength','protect','Protect');
  const both=await detail();
  assert.match(both,/Strength HM assignment/);
  assert.match(both,/Lower estimated offensive value/);
  assert.match(both,/Based on your Pokémon’s actual stats/);
  await cancel();
  assert.deepEqual(await plan(),beforeCombined);
  await chooseMove('strength','protect','Protect');
  await replace();
  await page.locator('#td41MoveSlots [data-td77-planned-move="protect"]').waitFor();
  assert.notDeepEqual(await plan(),originalPlan);
  console.log('Black 2 Planner: retained moves survive deletion, teaching, reimport and reload. HM-only, offense-only, combined, no-warning, Cancel and Replace passed.');
 }finally{await page.close();}
}
(async()=>{
 if(evidence)fs.mkdirSync(evidence,{recursive:true});
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  if(process.env.TD_GEN503_SYNC_ONLY==='1'){await gen503SaveMoves(browser);return;}
  const widths=process.env.TD_PLN_FULL_EVIDENCE==='1'?[360,412]:baseline||process.env.TD_PLN_ONE==='1'?[412]:[360,412,1280];
  for(const width of widths)for(const light of baseline?[false,true]:process.env.TD_PLN_ONE==='1'?[false]:[false,true])await scenario(browser,width,light);
  if(!baseline)await gen503SaveMoves(browser);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
