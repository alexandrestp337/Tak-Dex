const assert=require('node:assert/strict');

async function preparePlanner(page,save,deadline){
 page.setDefaultTimeout(10000);
 const team=page.locator('[data-td71-toggle=team1]');
 const planner=page.locator('[data-td41-team-plan=team1]');
 const tile=page.locator('#td4Slots [data-td4-slot="1"]');
 const moves=page.locator('#td41MoveSlots');
 const openTeam=async()=>{
  await page.locator('#teamsTab').click();
  if(await team.getAttribute('aria-expanded')!=='true')await team.click();
 };
 await openTeam();
 const sync=page.locator('[data-td9-web-save=team1]');
 await sync.locator('summary').click();
 await sync.locator('input').setInputFiles({name:'main',mimeType:'application/octet-stream',buffer:save});
 await page.waitForFunction(()=>td78Store.read().state.teams.team1.value.pokemon[1]?.id===656);
 await page.evaluate(deadline=>td78Store.commit(state=>{
  const plan=structuredClone(state.plans['Y:team1'].value);
  plan.slots[1].plannedMoves=['surf','dark-pulse','ice-beam','power-up-punch'].map(move=>({move,purpose:'keep'}));
  if(deadline)plan.deadline=deadline;
  td78Store.replace(state,'plans','Y:team1',plan);
 }),deadline);
 return {openTeam,planner,tile,moves};
}

module.exports=async(page,{prior,evidence,sprites,save})=>{
 const {openTeam,planner,tile,moves}=await preparePlanner(page,save);
 const captures={};
 for(const width of [360,412])for(const light of [false,true]){
  const mode=width+'-'+(light?'light':'dark');
  await page.setViewportSize({width,height:850});
  await page.evaluate(light=>document.body.classList.toggle('light',light),light);
  const result=captures[mode]={};
  async function view(name,loc,full=false){
   await loc.waitFor();
   const box=await loc.boundingBox();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,name);
   assert.ok(box.width>0&&box.width<=width,name);
   result[name]={width:box.width,height:box.height};
   if(evidence){
    await loc.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
    if(full)await page.screenshot({path:`${evidence}/${prior?'v101':'r3'}-${mode}-${name}.jpg`,type:'jpeg',quality:75});
    else await loc.screenshot({path:`${evidence}/${prior?'v101':'r3'}-${mode}-${name}.jpg`,type:'jpeg',quality:75});
   }
  }
  async function link(name,loc,destination){
   await loc.waitFor();
   const box=await loc.evaluate(el=>{
    const style=getComputedStyle(el);
    return {padding:Number.parseFloat(style.paddingLeft),decoration:style.textDecorationLine};
   });
   assert.equal(box.padding,prior?5:0,name);
   assert.match(box.decoration,/underline/);
   if(destination){
    await loc.click();
    await page.locator('#mapsDetails h3').getByText(destination,{exact:true}).waitFor();
    await page.locator('#backMaps').click();
    await loc.waitFor();
   }
  }
  await openTeam();
  await planner.click();
  await tile.getByText('On team',{exact:true}).waitFor();
  if(sprites){
   await tile.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>[...document.querySelectorAll('#td4Slots [data-td4-slot="1"] img')].filter(img=>img.naturalWidth===475).length===2,
    undefined,{timeout:12000});
  }
  await view('V08-A',tile);
  const art=tile.locator('img[src*="/658.png"]');
  result.art=await art.evaluate(el=>({width:el.offsetWidth,height:el.offsetHeight,view:getComputedStyle(el).objectViewBox}));
  assert.equal(result.art.view,prior?'none':'inset(23% 4.5%)');
  if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
  const route=page.locator('#td77SlotRoute');
  const routeDetails=route.locator('details').first();
  if(await routeDetails.getAttribute('open')===null)await routeDetails.locator('summary').click();
  const town=route.getByRole('button',{name:/Aquacorde Town/});
  await link('Planner history',town,'Aquacorde Town');
  await view('V08-B-and-Planner-location',route);
  const names=[['Growl','Surf'],['Bubble','Dark Pulse'],['Pound','Ice Beam'],['Quick Attack','Power Up Punch']];
  await moves.getByText('Power Up Punch',{exact:true}).waitFor();
  await view('P02',moves,true);
  const rows=moves.locator('.td77-move-comparison');
  for(let i=0;i<names.length;i++){
   const cards=rows.nth(i).locator('.td77-planner-move-info');
   assert.deepEqual(await cards.locator('strong').allTextContents(),names[i]);
   if(prior)continue;
   const geometry=await cards.evaluateAll(nodes=>nodes.map(node=>{
    const box=node.getBoundingClientRect();
    const bounds=selector=>node.querySelector(selector).getBoundingClientRect();
    const tokens=[...node.querySelectorAll('.td-metric-token')].map(el=>{
     const range=document.createRange();range.selectNodeContents(el);
     return {wrap:getComputedStyle(el).whiteSpace,lines:new Set([...range.getClientRects()].map(r=>r.top)).size,
      within:el.getBoundingClientRect().right<=box.right+1};
    });
    const good=node.querySelector('.td41-good b');
    if(good&&getComputedStyle(good).color===getComputedStyle(good.parentElement).color)throw Error('Comparison ink leaked into the metric label');
    return {height:box.height,order:[bounds('strong').top,bounds('.td-move-category').top,bounds('.td77-inline-metrics').top],tokens};
   }));
   assert.equal(geometry.length,2);
   assert.ok(Math.abs(geometry[0].height-geometry[1].height)<1);
   for(const card of geometry){
    assert.ok(card.order[0]<card.order[1]&&card.order[1]<card.order[2]);
    assert.ok(card.tokens.every(token=>token.wrap==='nowrap'&&token.lines===1&&token.within),JSON.stringify(card));
   }
  }
  const summaries=moves.locator('.td62-move-timing>summary');
  if(!prior){
   const padding=await summaries.evaluateAll(rows=>rows.map(row=>getComputedStyle(row).paddingBlock));
   assert.equal(new Set(padding).size,1);
  }
  await summaries.first().click();
  await summaries.first().locator('..').locator('.td773-move-route').first().waitFor();
  await view('P02-expanded',summaries.first().locator('..'));
  const shalour=summaries.first().locator('..').getByRole('button',{name:/Shalour City/}).first();
  await link('Planner move timing',shalour,'Shalour City');
  await page.evaluate(()=>takDexBattleNavigationV73.showDex('greninja','team',{game:'Y',id:658}));
  const encounters=page.locator('#td56DexEncounters');
  if(await encounters.getAttribute('open')===null)await encounters.locator(':scope>summary').click();
  const dexTown=encounters.getByRole('button',{name:/Aquacorde Town/}).first();
  await link('Pokédex encounter',dexTown,'Aquacorde Town');
  await view('V05-Dex-location',encounters);
  const smart=page.locator('#td62SmartMoves');
  if(await smart.getAttribute('open')===null)await smart.locator(':scope>summary').click();
  const labels=smart.locator('.td62-method :is(summary,small):visible');
  await labels.first().waitFor();
  const fonts=await labels.evaluateAll(labels=>labels.map(el=>[el.textContent.trim(),getComputedStyle(el).fontSize,getComputedStyle(el).fontWeight]));
  assert.ok(fonts.some(([label])=>/^Lv\s/.test(label))&&fonts.some(([label])=>/^(TM|HM)/.test(label)),JSON.stringify(fonts));
  if(!prior)assert.deepEqual(new Set(fonts.map(([,size,weight])=>size+'/'+weight)),new Set(['12.16px/500']));
  await view('V02',smart.locator('#td62SmartBody'),true);
  result.methods=fonts;
  await page.evaluate(()=>takDexMoveV68.open('thunderbolt','more','Y'));
  const where=page.locator('#td68MoveResult details').filter({hasText:'Where to get Thunderbolt'});
  await where.locator(':scope>summary').click();
  const gym=where.getByRole('button',{name:/Lumiose Gym/});
  await link('Move Checker machine',gym,'Lumiose Gym');
  await view('V05-Move-Checker-location',where);
  await page.evaluate(()=>tdUxOpenTypeChecker());
  await page.locator('#typeCheckGame').selectOption('Y');
  const water=page.locator('#typeCheckGrid button').getByText('Water',{exact:true});
  if(await water.getAttribute('aria-pressed')!=='true')await water.click();
  const neutral=page.locator('.td78-neutral-damage');
  await neutral.locator('summary').click();
  assert.equal(await neutral.locator('h3').count(),prior?1:0);
  const chips=await neutral.locator('.tc-chip').allTextContents();
  assert.ok(chips.length&&chips.every(chip=>chip.includes('1×')));
  await view('V06',neutral);
  console.log('WEB-015 R3',prior?'v101':'candidate',mode);
 }
 await openTeam();
 await planner.click();
 const garchomp=page.locator('#td4Slots [data-td4-slot="0"]');
 if(await garchomp.getAttribute('aria-expanded')!=='true')await garchomp.click();
 await moves.getByText('Choose move',{exact:true}).first().waitFor();
 assert.equal(await moves.locator('.td42-empty-move').count(),4);
 await page.evaluate(()=>td78Store.commit(state=>{
  const plan=structuredClone(state.plans['Y:team1'].value);
  plan.slots[1].plannedMoves=[{move:'bubble',purpose:'keep'},{move:'unindexed-fixture',purpose:'keep'}];
  td78Store.replace(state,'plans','Y:team1',plan);
 }));
 await page.reload();
 await openTeam();
 await planner.click();
 await tile.click();
 await moves.getByText('Keep',{exact:true}).first().waitFor();
 const unindexed=moves.locator('[data-td77-planned-move="unindexed-fixture"]');
 await unindexed.getByText('Timing unverified',{exact:true}).waitFor();
 assert.equal(await unindexed.locator('.td77-inline-metrics').count(),1,'Only the actual card has verified metrics');
 console.log('WEB-015 R3 results '+JSON.stringify(captures));
};

module.exports.preparePlanner=preparePlanner;
