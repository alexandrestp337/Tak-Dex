const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {readFile}=require('node:fs/promises');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const move=name=>({move:name,purpose:'keep'});
const id='visual-phase1';
const makeTeam=(count)=>({id,game:'Black 2',name:'Clay coverage test',pokemon:Array.from({length:6},(_,i)=>i<count?
 {id:i%2?328:499,name:i%2?'trapinch':'pignite',types:i%2?['ground']:['fire','fighting'],level:31,
  moves:(i%2?['Sand Tomb','Bulldoze']:['Flame Charge','Arm Thrust','Fire Punch','Flame Wheel']).map(name=>({name}))}:null)});
const plan={game:'Black 2',mode:'final',deadline:'badge-1',slots:[{id:58,name:'growlithe',types:['fire'],confirmedCandidate:true,
 acquisitionRoute:{id:'58|walk|Virbank Complex · Inner|11|13',startId:58},plannedMoves:[move('flamethrower')],
 duringMoves:[move('flamethrower')],duringManualSlots:[true],finalManualSlots:[true]},null,null,null,null,null]};
const geo=el=>{
 const r=el.getBoundingClientRect(),s=getComputedStyle(el);
 return {x:r.x,y:r.y,width:r.width,height:r.height,radius:[s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomRightRadius,s.borderBottomLeftRadius]};
};
async function run(page,width,theme,count){
 await page.addInitScript(({team,plan,theme})=>{
  if(localStorage.getItem('takdex-v78-state-v1'))return;
  localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:1,revision:1,teams:{[team.id]:{revision:1,value:team}},plans:{['Black 2:'+team.id]:{revision:1,value:plan}},links:{}}));
  localStorage.setItem('poketact-light',String(theme==='light'));
 },{team:makeTeam(count),plan,theme});
 await page.goto(origin);
 const launch=page.locator('[data-td41-team-plan="'+id+'"]');
 if(!await launch.isVisible())await page.locator('[data-td71-toggle="'+id+'"]').click();
 await launch.click();
 await page.locator('#td72DeadlineInfo').click();
 const help=page.locator('#td72DeadlineHelp');
 const radius=(await help.evaluate(geo)).radius;
 await page.keyboard.press('Escape');
 await help.waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.activeElement?.id==='td72DeadlineInfo');
 await page.locator('#td72Deadline').click();
 const peer=page.locator('#td72DeadlineDialog');
 assert.deepEqual(radius,(await peer.evaluate(geo)).radius);
 await page.keyboard.press('Escape');
 await peer.waitFor({state:'detached'});
 const tile=page.locator('#td4Slots [data-td4-slot="0"]');
 await tile.click();
 for(const stage of ['final','during']){
  await page.locator('#td77MoveViews [data-view="'+stage+'"]').click();
  const open=page.locator('#td41MoveSlots [data-td78-open-move]:enabled').first();
  await open.click();
  const shell=page.locator('#td41MoveSlots .td78-editor-shell:visible');
  const g=await shell.evaluate(el=>{
   const row=el.closest('.td77-move-comparison'),card=el.previousElementSibling;
   const r=el.getBoundingClientRect(),p=row.getBoundingClientRect(),c=card.getBoundingClientRect();
   return [r.left-p.left,p.right-r.right,r.top-c.bottom,getComputedStyle(row).rowGap,getComputedStyle(el).borderRadius,getComputedStyle(card).borderRadius];
  });
  assert.ok(Math.abs(g[0])<=1&&Math.abs(g[1])<=1&&Math.abs(g[2]-parseFloat(g[3]))<=1,JSON.stringify(g));
  assert.equal(g[4],g[5]);
  await shell.locator('.td79-move-choice').first().waitFor();
  await shell.getByRole('button',{name:'Close',exact:true}).click();
  await shell.waitFor({state:'hidden'});
  const redundant=page.locator('#td41MoveSlots .td41-move-row:has(.td62-move-timing>summary.td63-danger) [data-td78-deadline-status=late]');
  for(const marker of await redundant.all())assert.equal(await marker.evaluate(el=>getComputedStyle(el).clipPath),'inset(50%)');
 }
 const gyms=page.locator('details:has(>#td77Gyms)');
 await gyms.locator(':scope>summary').click();
 const clay=gyms.locator('[data-gym-name="Clay"]');
 const excadrill=clay.getByRole('button',{name:/Excadrill/});
 await excadrill.click();
 const cards=clay.locator('.td43-league-detail:visible .td-gym-coverage-grid').first().locator('.td-gym-coverage-card');
 if(count){
  await cards.first().waitFor();
  assert.equal(await cards.count(),count);
  const roster=await clay.locator(':scope > .td74-mon-row').evaluate(geo);
  const expected=(roster.width-2*parseFloat(await clay.locator(':scope > .td74-mon-row').evaluate(el=>getComputedStyle(el).columnGap)))/3;
  for(const [index,card] of (await cards.all()).entries()){
   const r=await card.evaluate(geo);
   assert.ok(Math.abs(r.width-expected)<1);
   if(index%3===0)assert.ok(Math.abs(r.x-roster.x)<1);
   else assert.ok(Math.abs(r.x-(await cards.nth(index-index%3).evaluate(geo)).x-(index%3)*(expected+parseFloat(await clay.locator(':scope > .td74-mon-row').evaluate(el=>getComputedStyle(el).columnGap))))<1);
   assert.equal(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   if(index%3&&index>0){
    const first=cards.nth(index-index%3).locator('.td74-saved-move').first();
    const next=card.locator('.td74-saved-move').first();
    assert.ok(Math.abs((await first.evaluate(geo)).y-(await next.evaluate(geo)).y)<1);
   }
   assert.ok(await card.locator('.td74-saved-move').count()>0);
  }
  if(count>=3)assert.equal(await cards.nth(0).locator('.td74-saved-move').count(),4);
 }else assert.match(await clay.locator('.td43-league-detail:visible').innerText(),/Actual · (None|Unverified)/);
 await clay.getByRole('button',{name:/Sandslash/}).click();
 assert.equal(await excadrill.getAttribute('aria-expanded'),'false');
 await page.evaluate(()=>takDexMapsV73.open('Black 2','Opelucid City'));
 const tutor=page.locator('#mapsDetails .td74-tutor-disclosure > summary');
 for(const full of [false,true]){
  if(full){
   await page.locator('#mapsFullscreen').click();
   await page.locator('#td76FullMapDetails > summary').click();
  }
  await tutor.scrollIntoViewIfNeeded();
  await tutor.click();
  assert.ok(await page.locator('#mapsDetails .td73-tutor-move').first().isVisible());
  assert.equal(await tutor.locator('.td71-chevron').count(),1);
  if(full){
   const r=await tutor.evaluate(el=>{
    const panel=el.closest('#mapsDetails');
    const a=el.getBoundingClientRect(),b=panel.getBoundingClientRect();
    return [a.top-b.top,b.bottom-a.bottom,panel.scrollHeight-panel.clientHeight];
   });
   assert.ok(r[0]>=-1&&r[1]>=-1&&r[2]>0,JSON.stringify(r));
  }
  await tutor.click();
  for(const label of [/^TM \/ HM/,/^Items, NPCs & services/]){
   const header=page.locator('#mapsDetails summary').filter({hasText:label});
   if(!await header.count())continue;
   await header.click();
   assert.equal(await header.evaluate(el=>el.parentElement.open),true);
   await header.click();
  }
 }
 console.log(width,theme,count,'Phase 1 checks passed');
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  if(process.env.TD_PHASE1_REFERENCE){
   const page=await browser.newPage({viewport:{width:412,height:900}});
   await page.route('https://**',r=>r.abort());
   await page.setContent(await readFile(process.env.TD_PHASE1_REFERENCE,'utf8'));
   assert.equal(await page.locator('#actual>.mon').count(),4);
   assert.equal(await page.locator('#planned>.mon').count(),2);
   await page.close();
  }
  for(const [width,theme,count] of [[360,'dark',6],[360,'light',4],[412,'dark',3],[412,'light',2],[1280,'dark',1],[1280,'light',0]]){
   if(process.env.TD_PHASE1_CASE&&process.env.TD_PHASE1_CASE!==width+':'+theme)continue;
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    page.setDefaultTimeout(12000);
    await run(page,width,theme,count);
   }finally{await page.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
