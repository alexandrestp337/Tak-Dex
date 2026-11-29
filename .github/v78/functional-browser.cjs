const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');

const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const seedGame='Black 2';
const teamId='functional';
const planKey=seedGame+':'+teamId;
const store='takdex-v78-state-v1';
const rotom={id:10009,name:'rotom-wash',level:45,types:['electric','water'],moves:[{name:'Thunder Shock'}]};
const mon=(pid,id=498,name='tepig')=>({id,name,level:16,types:['fire'],moves:[{name:'Flame Wheel'}],saveStats:{pid}});
const memberId=117;
const move=(name='')=>({move:name,purpose:'keep'});
const eeveePid=201;
const team={id:teamId,game:seedGame,name:'Functional corrections',pokemon:[mon(memberId),mon(129),
 {...mon(eeveePid,133,'eevee'),types:['normal']} ]};
const plan={game:seedGame,deadline:'badge-4',mode:'final',slots:[{
 id:500,name:'emboar',level:36,types:['fire','fighting'],confirmedCandidate:true,locked:true,
 originName:'tepig',duringTargetId:498,duringSpecies:'tepig',
 acquisitionRoute:{id:'498|owned|117',startId:498,startLevel:16},
 duringMoves:[move('flame-wheel'),move('defense-curl'),move('stone-edge')],duringManualSlots:[true,true,true],
 plannedMoves:[move(),move('heat-crash'),move(),move('stone-edge')],finalManualSlots:[false,true,true,true]
},{
 id:135,name:'jolteon',level:36,types:['electric'],confirmedCandidate:true,originPid:eeveePid,originName:'eevee',
 acquisitionRoute:{id:'133|owned|201',startId:133,startLevel:16},
 plannedMoves:[move('thunderbolt')]
},null,null,null,null]};

async function openPlanner(page,id=teamId){
 const button=page.locator('[data-td41-team-plan="'+id+'"]');
 if(!await button.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').tap();
 await button.tap();
 await page.waitForFunction(()=>document.querySelector('#td4Status').textContent==='');
}
const slot=(page,i=0)=>page.locator('#td4Slots [data-td4-slot="'+i+'"]');
const art=(page,i=0)=>slot(page,i).locator('.td772-stage strong').allTextContents();
const rawPlan=page=>page.evaluate(([key,id])=>JSON.parse(localStorage.getItem(key)).plans[id].value,[store,planKey]);
async function sync(page,sequence,species,level,eevee=133){
 const bytes=makeSave(23,sequence,level,{mask:15},[
  {species:498,pid:129,level:16,move:52,item:0,ability:66},
  {species,pid:memberId,level,move:172,item:0,ability:66},
  {species:eevee,pid:eeveePid,level:24,move:28,item:0,ability:eevee===133?50:28}
 ]);
 return page.evaluate(bytes=>takDexSaveSync.synchronize({teamId:'functional',bytes:Uint8Array.from(bytes)}),[...bytes]);
}
async function deadline(page,value){
 await page.locator('#td72Deadline').tap();
 await page.locator('#td72DeadlineDialog [data-value="'+value+'"]').tap();
}
async function status(page,name,kind){
 const row=page.locator('#td41MoveSlots [data-td77-planned-move="'+name+'"]');
 await row.locator('[data-td78-deadline-status="'+kind+'"]').waitFor({timeout:3500}).catch(async error=>{throw new Error(name+' '+kind+' · '+await row.textContent({timeout:3000}),{cause:error});});
}
async function hold(page,element){
 await element.scrollIntoViewIfNeeded();
 const session=await page.context().newCDPSession(page);
 const {x,y,width,height}=await element.boundingBox();
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]});
 await page.locator('dialog[open] [data-td77-action-dex]').first().waitFor({timeout:2500});
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await session.detach();
}
async function checkDexAndMoves(page){
 const showDex=name=>page.evaluate(name=>takDexBattleNavigationV73.showDex(name,'team-planner',{game:'Black 2'}),name);
 const effective=type=>page.locator('#td78DexDefenses .td66-match-pills').evaluateAll((rows,name)=>{
  for(const row of rows)for(const el of row.children)
   if(el.textContent.toLowerCase()===name)return el.nextElementSibling?.textContent;
 },type);
 await showDex('koffing');
 const ability=page.locator('#td77DexAbility');
 await ability.waitFor();
 assert.deepEqual(await ability.locator('option').evaluateAll(entries=>entries.map(el=>el.value)),['levitate']);
 assert.equal(await effective('ground'),'Immune');
 assert.equal(await effective('psychic'),'2×');
 await showDex('bronzor');
 await page.waitForFunction(()=>[...document.querySelectorAll('#td77DexAbility option')].some(el=>el.value==='heatproof'));
 await ability.selectOption('levitate');
 assert.equal(await effective('ground'),'Immune');
 await ability.selectOption('heatproof');
 assert.equal(await effective('ground'),'2×');
 const openChecker=game=>page.evaluate(game=>takDexMoveV68.open('swift','maps',game),game);
 const query=page.locator('#td68MoveInput');
 const results=page.locator('#td68MoveSuggest');
 await openChecker('Black 2');
 await page.locator('#td68MoveResult .td68-facts').getByText('Always hits').waitFor();
 await query.fill('water shuriken');
 await results.getByText('No matching compatible move.').waitFor();
 await query.fill('power');
 await results.locator('button').first().waitFor();
 assert.match(await results.locator('button').first().getAttribute('data-td68-select'),/^power-/);
 await results.locator('[data-td68-select="ancient-power"]').waitFor();
 for(const [game,available] of [['X',false],['Y',false],['Omega Ruby',true],['Alpha Sapphire',true]]){
  await openChecker(game);
  await query.fill('origin pulse');
  if(available)await results.locator('[data-td68-select="origin-pulse"]').waitFor();
  else await results.getByText('No matching compatible move.').waitFor();
 }
}
async function run(browser,theme){
 const context=await browser.newContext({viewport:{width:412,height:900},isMobile:true,hasTouch:true,colorScheme:theme,serviceWorkers:'block'});
 try{
  await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  await context.addInitScript(({team,plan,planKey,store,theme,rotom})=>{
   if(!localStorage.getItem(store)&&!localStorage.getItem('poketact-teams')){
    localStorage.setItem('poketact-teams',JSON.stringify([team,{id:'kalos-timing',game:'X',name:'Kalos timing',pokemon:[rotom]}]));
    localStorage.setItem('takdex-v74-playthrough-plans',JSON.stringify({[planKey]:plan,
     'X:kalos-timing':{game:'X',mode:'final',deadline:'postgame',slots:[{
      ...rotom,originName:'rotom-wash',plannedMoves:[{move:'hydro-pump',purpose:'keep'}],finalManualSlots:[true]
     }]}
    }));
   }
   if(theme==='light')document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('light'));
  },{team,plan,planKey,store,theme,rotom});
  const page=await context.newPage();
  page.setDefaultTimeout(7000);
  await page.goto(origin);await openPlanner(page);
  assert.equal(await sync(page,40,499,18),'updated');
  await slot(page).tap();
  const title=page.locator('#td72MoveTitle');
  if(process.argv.includes('--baseline')){
   const model=await rawPlan(page), stages=await art(page);
   console.log(JSON.stringify({theme,stages,title:await title.textContent(),moves:model.slots[0].plannedMoves.map(row=>row.move)}));
   assert.deepEqual(stages,['Tepig','Emboar']);
   assert.equal(model.slots[0].plannedMoves[0].move,'');
   return;
  }
  assert.deepEqual(await art(page),['Pignite','Emboar']);
  assert.match(await title.textContent(),/Pignite → Emboar · Moveset progression/);
  assert.match(await slot(page).textContent(),/Lv\. 36/);
  await page.locator('#td77MoveViews [data-view="during"]').tap();
  assert.match(await title.textContent(),/Pignite → Emboar · Moveset progression/);
  assert.deepEqual(await art(page),['Pignite','Emboar']);
  await deadline(page,'start');
  if(await slot(page,5).getAttribute('aria-expanded')!=='true')await slot(page,5).tap();
  await page.locator('#td4Slots [data-td4-slot="5"][aria-expanded="true"]').waitFor();
  const settings=page.locator('#td4Edit > .td42-settings').first();
  if(!await settings.evaluate(el=>el.open))await settings.locator(':scope > summary').tap();
  const pokemonQuery=page.locator('#td4Search');
  const cobalion=page.locator('#td4SearchResults [data-value="cobalion"]');
  await pokemonQuery.fill('cobalion',{timeout:20000});
  await page.locator('#td4SearchResults').getByText('No matches').waitFor();
  await page.locator('#td77MoveViews [data-view="final"]').tap();
  await pokemonQuery.fill('');
  await pokemonQuery.fill('cobalion');
  await cobalion.waitFor();
  await deadline(page,'badge-4');
  await slot(page).tap();
  await page.waitForFunction(()=>[...document.querySelectorAll('#td41MoveSlots [data-td77-planned-move]')].some(row=>row.dataset.td77PlannedMove==='flame-wheel'));
  await status(page,'stone-edge','late');
  async function earthquake(visible){
   const row=page.locator('#td41MoveSlots .td41-move-row').nth(2);
   await row.locator('[data-td78-open-move]').tap();
   const field=row.locator('input');
   await field.fill('earthquake');
   const option=row.locator('[data-td45-pick="earthquake"]');
   if(visible)await option.waitFor();
   else assert.equal(await option.count(),0);
   await row.locator('[data-td79-close-move]').tap();
  }
  await earthquake(false);
  await deadline(page,'postgame');
  await earthquake(true);
  await status(page,'stone-edge','within');
  await page.locator('#td77MoveViews [data-view="during"]').tap();
  await status(page,'stone-edge','late');
  await status(page,'flame-wheel','within');
  await deadline(page,'unrestricted');
  await status(page,'stone-edge','late');
  await page.locator('#td77MoveViews [data-view="final"]').tap();
  await status(page,'stone-edge','within');
  await hold(page,slot(page));
  assert.deepEqual(await page.locator('dialog[open] [data-td77-action-dex]').allTextContents(),['Pokédex · Pignite','Pokédex · Emboar']);
  await page.locator('dialog[open] [data-td77-action-dex]').first().tap();
  const dex=page.locator('#dexResult .td75-dex-back-row');
  await dex.getByText('Pignite',{exact:true}).waitFor();
  await page.locator('#td73DexReturn').tap();
  await title.getByText('Pignite → Emboar · Moveset progression').waitFor();
  await hold(page,slot(page));
  await page.locator('dialog[open] [data-td77-action-dex]').last().tap();
  await dex.getByText('Emboar',{exact:true}).waitFor();
  await page.locator('#td73DexReturn').tap();
  const persisted=await rawPlan(page);
  assert.equal(persisted.slots[0].locked,true);
  assert.equal(persisted.slots[0].originPid,memberId);
  assert.equal(persisted.deadline,'unrestricted');
  assert.equal(persisted.slots[0].plannedMoves[1].move,'heat-crash');
  assert.equal(persisted.slots[0].plannedMoves[2].move,''); // Explicitly cleared.
  assert.equal(await sync(page,41,500,36,197),'updated');
  assert.equal(await sync(page,40,499,18),'stale');
  assert.deepEqual(await art(page),['Emboar']);
  await page.reload();await openPlanner(page);
  assert.deepEqual(await art(page),['Emboar']);
  assert.equal(await sync(page,41,500,36,197),'unchanged');
  assert.equal((await rawPlan(page)).slots[1].id,135);
  assert.deepEqual(await art(page,1),['Umbreon','Jolteon']);
  await slot(page,1).tap();
  assert.equal(await page.locator('#td77FinalForm').isHidden(),true);
  await checkDexAndMoves(page);
  await page.locator('#battleTab').tap();
  const input=page.locator('#foeInput'),menu=page.locator('#foeResults');
  await input.fill('dra');
  const first=menu.getByRole('button').first();
  const middle=menu.getByRole('button',{name:'Seadra',exact:true});
  await middle.waitFor();
  assert.match(await first.textContent(),/^Dra/);
  const boxes=await Promise.all([input,first,middle].map(el=>el.boundingBox()));
  assert.ok(boxes[1].y>boxes[2].y&&boxes[1].y<boxes[0].y);
  await first.tap();
  assert.match(await input.inputValue(),/^Dra/);
  await page.reload();
  await openPlanner(page,'kalos-timing');
  await slot(page).tap();
  await status(page,'hydro-pump','unknown');
  console.log(theme+' save evolution, same-species identity, stale and repeated sync, inheritance, deadlines, Pokédex abilities and edition-specific move search passed');
 }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const theme of process.argv.includes('--baseline')?['dark']:['dark','light'])await run(browser,theme);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
