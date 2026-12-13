const assert=require('node:assert/strict');
const {preparePlanner}=require('./web015-r3-render.cjs');

module.exports=async(page,{prior,v103,evidence,save})=>{
 const oldText=prior||v103;
 const {openTeam,planner,tile,moves}=await preparePlanner(page,save,'pre-league');
 // A hydrated party can be preserved while its current progression is unavailable.
 await page.evaluate(()=>td78Store.commit(state=>{
  const team=structuredClone(state.teams.team1.value);
  delete team.saveLink.progression;
  td78Store.replace(state,'teams','team1',team);
 }));
 await page.reload();
 await openTeam();
 await planner.click();
 await tile.getByText('On team',{exact:true}).waitFor();
 if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
 const tm=moves.locator('.td62-move-timing').filter({has:page.locator('summary').getByText('TM98',{exact:true})}).first();
 const summary=tm.locator(':scope>summary');
 const subtitle=page.locator('#td63SelectedReplacement');
 const section=page.locator('#td4Edit>.td42-settings').first();
 const matrix={};
 const topDeadline=page.locator('#td72Deadline');
 const setDeadline=async name=>{
  if((await topDeadline.innerText()).trim()===name)return;
  await topDeadline.click();
  await page.locator('#td72DeadlineDialog').getByText(name,{exact:true}).click();
  assert.equal((await topDeadline.innerText()).trim(),name);
 };
 const geometry=el=>{const cs=getComputedStyle(el),box=el.getBoundingClientRect();
  return {left:box.left,width:box.width,height:box.height,size:cs.fontSize,weight:cs.fontWeight,color:cs.color,
   muted:cs.getPropertyValue('--muted').trim(),padding:cs.paddingLeft,margin:cs.marginTop};};
 for(const width of [360,412])for(const light of [false,true]){
  await page.setViewportSize({width,height:850});
  await page.evaluate(light=>document.body.classList.toggle('light',light),light);
  const mode=width+'-'+(light?'light':'dark');
  await setDeadline('Before Elite Four');
  await summary.waitFor();
  await subtitle.waitFor();
  assert.equal(await subtitle.innerText(),'Planned: Greninja');
  if(await tm.getAttribute('open')!==null)await summary.click();
  const collapsed=await tm.evaluate(geometry);
  const cards=await tm.locator('..').locator('.td77-planner-move-info').evaluateAll(nodes=>nodes.map(n=>[n.offsetWidth,n.offsetHeight]));
  await summary.click();
  const gym=tm.getByRole('button',{name:/Shalour Gym/});
  await gym.waitFor();
  const content=(await tm.innerText()).replace(/\s+/g,' ').trim();
  const repeats=content.match(/defeat korrina/gi)?.length;
  assert.equal(repeats,prior?2:1,content);
  assert.match(content,/After badge 3/);
  assert.match(content,/Defeat Korrina for the Rumble Badge/);
  assert.equal(content.includes('Planning deadline · Before Elite Four'),Boolean(oldText));
  assert.ok(await summary.evaluate(el=>el.classList.contains('td41-good')));
  const title=await subtitle.evaluate(geometry),place=await gym.evaluate(geometry);
  if(prior)assert.notEqual(title.size,'12px');
  else assert.equal(title.size,'12px');
  if(!prior){
   assert.match(content,/After badge 3 · Defeat Korrina for the Rumble Badge/);
   const gate=await tm.locator('.td78-move-requirements').first().evaluate(geometry);
   assert.equal(place.padding,'0px');
   assert.equal(place.weight,'750');
   assert.ok(Math.abs(place.left-gate.left)<1);
   assert.equal(gate.size,'12.16px');
   const muted=await tm.evaluate(el=>{const sample=document.createElement('span');sample.style.color='var(--muted)';el.append(sample);const color=getComputedStyle(sample).color;sample.remove();return color;});
   for(const part of [title,gate])assert.equal(part.color,muted);
  }
  const expanded=await tm.evaluate(geometry);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  const capture=async suffix=>{
   if(!evidence)return;
   await summary.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   const a=await tm.boundingBox(),b=await section.locator(':scope>summary').boundingBox();
   await page.screenshot({path:`${evidence}/${prior?'v102':v103?'v103':'candidate'}-${mode}${suffix}.jpg`,type:'jpeg',quality:85,
    clip:{x:a.x,y:a.y,width:a.width,height:b.y+b.height-a.y}});
  };
  await capture('');
  await gym.click();
  await page.locator('#mapsDetails h3').getByText('Shalour Gym',{exact:true}).waitFor();
  await page.locator('#backMaps').click();
  await subtitle.waitFor();
  if(await tm.getAttribute('open')===null)await summary.click();
  await gym.waitFor();
  await summary.click();
  await gym.waitFor({state:'hidden'});
  assert.deepEqual(await tm.evaluate(geometry),collapsed);
  const cases={};
  for(const [name,tone] of [['After Gym 2 · Cyllage','td63-danger'],['Current actual progression','note']]){
   await setDeadline(name);
   if(await tm.getAttribute('open')===null)await summary.click();
   await gym.waitFor();
   await summary.and(page.locator('.'+tone)).waitFor();
   const body=await tm.innerText();
   assert.equal(/After planning deadline/.test(body),Boolean(oldText&&tone==='td63-danger'));
   assert.equal(/Planning deadline ·/.test(body),Boolean(oldText));
   assert.match(body,/Rumble Badge/);
   cases[tone]={body,summary:await summary.evaluate(geometry)};
   if(tone==='td63-danger')await capture('-late');
  }
  matrix[mode]={collapsed,cards,expanded,title,place,repeats,content,cases};
 }
 const hm=moves.locator('.td62-move-timing').filter({has:page.locator('summary').getByText('HM03',{exact:true})}).first();
 await hm.locator(':scope>summary').click();
 const distinct=await hm.innerText();
 assert.match(distinct,/Serena or Calem/);
 assert.match(distinct,/Rumble Badge for field use/);
 await page.evaluate(()=>td78Store.commit(state=>{
  const plan=structuredClone(state.plans['Y:team1'].value);
  plan.slots[1].plannedMoves[1]={move:'double-team',purpose:'keep'};
  plan.slots[1].plannedMoves[2]={move:'unindexed-fixture',purpose:'keep'};
  td78Store.replace(state,'plans','Y:team1',plan);
 }));
 await page.reload();
 await openTeam();
 await planner.click();
 if(await tile.getAttribute('aria-expanded')!=='true')await tile.click();
 const doubleTeam=moves.locator('[data-td77-planned-move="double-team"]');
 const alternatives=doubleTeam.locator('.td62-move-timing');
 await alternatives.locator(':scope>summary').getByText(/TM32 · Lv\. \d+/).click();
 assert.match(await alternatives.innerText(),/Learn by leveling up/);
 await alternatives.locator('.td773-move-route').nth(1).waitFor();
 await moves.locator('[data-td77-planned-move="unindexed-fixture"]').getByText('Timing unverified',{exact:true}).waitFor();
 const empty=page.locator('#td4Slots [data-td4-slot="5"]');
 await empty.click();
 await subtitle.waitFor({state:'hidden'});
 assert.equal(await subtitle.textContent(),'');
 console.log('WEB-016 '+(prior?'v102':v103?'v103':'candidate')+' '+JSON.stringify(matrix));
};
