const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18826/';
const id='pln002-r2',stateKey='takdex-v78-state-v1';
const evidence=process.env.TD_PLN2_EVIDENCE;
const focus=process.env.TD_PLN2_CASE;
const stage=process.env.TD_PLN2_CAPTURE_LABEL||'r2';
const pick=(rows,n)=>rows.find(row=>row.id===n);

async function fixture(browser,game,{width=412,light=false,mask={},offline=false,mapArtwork=false}={}){
 const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:offline?'allow':'block',reducedMotion:'reduce'});
 page.setDefaultTimeout(18000);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',async route=>{
  const url=route.request().url();
  if(!url.startsWith(origin))return route.abort();
  const name=new URL(url).pathname.split('/').at(-1);
  if(mapArtwork&&url===origin){
   const shell=fs.readFileSync(require.resolve('../../index.html'),'utf8');
   return route.fulfill({contentType:'text/html',body:shell.replace('<head>','<head><meta name="takdex-map-artwork" content="enabled">')});
  }
  if(mask.sources&&!offline&&name==='e-y.json'){
   const value=structuredClone(require('../../db74/e-y.json'));
   for(const species of [656,657,658])delete value.entries[species];
   return route.fulfill({json:value});
  }
  if(mask.evolution&&name==='gen6-evolutions.json'){
   const value=structuredClone(require('../../db74/gen6-evolutions.json'));
   value[658]=[657,['Training condition unverified in the source record.']];
   return route.fulfill({json:value});
  }
  return route.continue();
 });
 await page.addInitScript(({game,id,stateKey,light})=>{
  if(localStorage.getItem(stateKey))return;
  const value={game,id,name:'PLN-002 R2',pokemon:Array(6).fill(null)};
  localStorage.setItem(stateKey,JSON.stringify({schema:2,revision:1,teams:{[id]:{revision:1,value}},plans:{},links:{}}));
  localStorage.setItem('takdex-v71-active-team',id);
  localStorage.setItem('poketact-light',String(light));
 },{game,id,stateKey,light});
 const open=()=>page.evaluate(id=>td41OpenTeamPlan(id),id);
 const tile=slot=>page.locator('#td4Slots [data-td4-slot="'+slot+'"]');
 const search=page.locator('#td4Search');
 const candidates=page.locator('#td4Candidates');
 const selected=page.locator('#td77SlotRoute');
 const preview=page.locator('#td63ManualCandidate');
 const openSlot=async(slot=0)=>{
  await tile(slot).waitFor();
  if(await tile(slot).getAttribute('aria-expanded')!=='true')await tile(slot).press('Enter');
  await tile(slot).and(page.locator('[aria-expanded="true"]')).waitFor();
 };
 const show=async locator=>{
  if(await locator.getAttribute('open')===null)await locator.locator(':scope > summary').press('Enter');
 };
 const find=async name=>{
  await show(page.locator('#td4Edit > details').filter({has:search}));
  await search.fill(name);
  const option=page.locator('#td4SearchResults [data-value="'+name+'"]');
  await option.waitFor();
  const status=await option.getAttribute('data-td78-deadline-status');
  await option.press('Enter');
  await preview.locator('[data-td77-preview-context]').waitFor();
  return status;
 };
 const read=()=>page.evaluate(({id,game,stateKey})=>{
  const state=JSON.parse(localStorage.getItem(stateKey));
  return {party:state.teams[id].value.pokemon,plan:state.plans[game+':'+id]?.value};
 },{id,game,stateKey});
 const stored=async(slot,target,start)=>page.waitForFunction(({id,game,stateKey,slot,target,start})=>{
  const data=JSON.parse(localStorage.getItem(stateKey)).plans[game+':'+id]?.value.slots[slot];
  return data?.id===target&&(start==null||(data.acquisitionStartId??data.acquisitionRoute?.startId)===start);
 },{id,game,stateKey,slot,target,start});
 const apply=async(slot,target,start)=>{
  await preview.locator('[data-td63-manual-select]').press('Enter');
  await stored(slot,target,start);
 };
 const acquisitionControl=container=>container.locator('[data-td78-acquisition], .td78-route-picker summary');
 const chooseSource=async(container,start,method,slot,target)=>{
  const control=acquisitionControl(container);
  await control.press('Enter');
  const dialog=page.locator('#td78AcquisitionDialog');
  const button=await dialog.isVisible()?dialog.locator(`[data-td78-acquisition-stage="${start}"]`):
   container.locator(`[data-route-id^="${start}|${method}"]`).first();
  await button.press('Enter');
  if(container===selected)await stored(slot,target,start);
  else await control.getByText(/Obtain|Trade/).first().waitFor();
 };
 const changeTarget=async(slot,target,start)=>{
  await page.locator('#td77FinalForm [data-td78-evolution]').press('Enter');
  await page.locator(`.td78-evolution-dialog [data-td78-form="${target}"]`).press('Enter');
  await stored(slot,target,start);
 };
 const deadline=async(label)=>{
  await page.locator('#td72Deadline').press('Enter');
  await page.locator('#td72DeadlineDialog').getByRole('button',{name:label,exact:true}).press('Enter');
  await page.locator('#td72DeadlineDialog').waitFor({state:'hidden'});
 };
 const filter=async(...types)=>{
  await page.locator('#td77TypeFilter').press('Enter');
  for(const type of types)await page.locator(`[data-td77-filter-type="${type}"]`).press('Enter');
 };
 const allCandidates=async()=>{
  await candidates.locator('[data-candidate-id]').first().waitFor();
  let count=0;
  const more=candidates.locator('[data-td77-more-candidates]');
  while(await more.count()){
   assert.ok(++count<40,'pagination should terminate');
   await more.evaluate(button=>button.click());
  }
  return candidates.locator('[data-candidate-id]').evaluateAll(rows=>rows.map(row=>({
   id:Number(row.dataset.candidateId),status:row.dataset.td78DeadlineStatus,score:Number(row.dataset.score)
  })));
 };
 await page.goto(origin);
 if(offline){
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  if(mask.sources){
   const masked=structuredClone(require('../../db74/e-y.json'));
   for(const species of [656,657,658])delete masked.entries[species];
   await page.evaluate(async masked=>{
    const cache=await caches.open('takdex-encounter-catalog-v55');
    await cache.put('takdex-encounters-v55/y.json',new Response(JSON.stringify({...masked,game:'Y'}),{headers:{'content-type':'application/json'}}));
   },masked);
   await page.reload();
   await page.waitForFunction(()=>navigator.serviceWorker.controller);
  }
 }
 await open();await openSlot();
 return {page,errors,tile,search,preview,selected,find,read,apply,open,openSlot,stored,chooseSource,changeTarget,deadline,filter,show,allCandidates,candidates,acquisitionControl};
}
async function using(browser,game,options,body){
 const scope=await fixture(browser,game,options);
 try{await body(scope);assert.deepEqual(scope.errors,[]);}
 finally{await scope.page.close();}
}
async function paths(browser){
 await using(browser,'Y',{},async s=>{
  const rows=await s.allCandidates();
  assert.equal(new Set(rows.map(row=>row.id)).size,rows.length);
  assert.equal(Number((await s.page.locator('#td4CandidateStatus').innerText()).split(' ')[0]),rows.length);
  for(const intermediate of [75,247,329,444,657,696])assert.equal(pick(rows,intermediate),undefined);
  assert.equal(await s.find('froakie'),'within');
  assert.ok(await s.preview.locator('[data-td63-manual-select]').isVisible());
  assert.equal(await s.find('greninja'),'within');
  assert.match(await s.acquisitionControl(s.preview).innerText(),/Obtain Froakie.*Aquacorde/s);
  await s.apply(0,658,656);
  assert.match(await s.tile(0).innerText(),/Greninja.*Obtain Froakie/s);
  const occupied=await s.allCandidates();
  assert.ok(occupied.some(row=>pick(rows,row.id)&&pick(rows,row.id).score!==row.score),'occupied ranking evaluates replacement');
  const details=s.selected.locator('.td774-route-details');
  await s.show(details);
  assert.match(await details.innerText(),/Froakie → Frogadier \(Lv. 16\) → Greninja \(Lv. 36\)/);
  await s.chooseSource(s.selected,657,'walk',0,658);
  assert.match(await s.tile(0).innerText(),/Greninja.*Obtain Frogadier/s);
  await s.chooseSource(s.selected,658,'unverified',0,658);
  assert.equal((await s.read()).plan.slots[0].id,658);
  await s.changeTarget(0,656,656);
  await s.changeTarget(0,657,656);
  await s.changeTarget(0,658,656);
  assert.ok((await s.read()).party.every(member=>member===null));
  await s.openSlot(1);
  assert.equal(await s.find('chesnaught'),'conditional');
  assert.match(await s.preview.innerText(),/Chesnaught/);
  await s.openSlot(2);
  await s.filter('rock','dragon');
  const filtered=await s.allCandidates();
  assert.ok(pick(filtered,697),'Tyrantrum must be in the complete filtered pool');
  assert.ok(pick(filtered,699),'Aurorus qualifies through Rock alone');
  assert.ok(pick(filtered,612)||pick(filtered,706),'a Dragon-only match qualifies through Dragon');
  const row=s.candidates.locator('[data-candidate-id="697"]');
  await row.locator('[data-td4-candidate]').press('Enter');
  await s.preview.locator('[data-td63-manual-select]').waitFor();
  assert.match(await s.acquisitionControl(s.preview).innerText(),/Obtain Tyrunt.*Ambrette/s);
  assert.equal(await s.find('tyrantrum'),'within');
  await s.apply(2,697,696);
  await s.show(s.selected.locator('.td774-route-details'));
  assert.match(await s.selected.innerText(),/Fossil Lab.*Glittering Cave/s);
  assert.match(await s.selected.innerText(),/Level 39 or higher during the day/);
  await s.openSlot(3);
  assert.equal(await s.find('aurorus'),'conditional');
  console.log('Y terminal pagination, OR filtering, Greninja start and final stages, starter choice and Tyrantrum/Aurorus passed');
 });
}
async function unknown(browser){
 const mask={sources:true};
 await using(browser,'Y',{mask},async s=>{
  assert.equal(await s.find('greninja'),'unknown');
  await s.chooseSource(s.preview,656,'unverified');
  await s.apply(0,658,656);
  const item=(await s.read()).plan.slots[0];
  assert.equal(item.acquisitionRoute,undefined);
  assert.match(await s.tile(0).innerText(),/Greninja.*Obtain Froakie.*Acquisition timing unverified/s);
  await s.show(s.selected.locator('.td774-route-details'));
  assert.match(await s.selected.innerText(),/Froakie → Frogadier \(Lv. 16\) → Greninja \(Lv. 36\)/);
  await s.deadline('Start of game');
  await s.page.reload();await s.open();await s.openSlot();
  assert.equal((await s.read()).plan.slots[0].acquisitionStartId,656);
  await s.show(s.selected.locator('.td774-route-details'));
  assert.match(await s.selected.innerText(),/Acquisition timing unverified/);
  mask.sources=false;
  await s.page.reload();await s.open();await s.openSlot();
  await s.acquisitionControl(s.selected).getByText('Aquacorde Town').waitFor();
  assert.equal((await s.read()).plan.slots[0].acquisitionStartId,656);
  console.log('Zero-source selection survived deadline and reload; restored evidence kept Froakie intent');
 });
 await using(browser,'Y',{mask:{sources:true,evolution:true}},async s=>{
  await s.find('greninja');await s.chooseSource(s.preview,656,'unverified');await s.apply(0,658,656);
  await s.show(s.selected.locator('.td774-route-details'));
  assert.match(await s.selected.innerText(),/Lv\. 16.*Evolution timing unverified/s);
 });
 await using(browser,'Y',{offline:true,mask:{sources:true}},async s=>{
  assert.equal(await s.find('greninja'),'unknown');
  await s.chooseSource(s.preview,656,'unverified');
  await s.apply(0,658,656);
  await s.page.context().setOffline(true);
  try{
   await s.page.reload();await s.open();await s.openSlot();
   assert.equal((await s.read()).plan.slots[0].acquisitionStartId,656);
   await s.show(s.selected.locator('.td774-route-details'));
   assert.match(await s.selected.innerText(),/Froakie → Frogadier \(Lv. 16\) → Greninja \(Lv. 36\)/);
   assert.match(await s.selected.innerText(),/Acquisition timing unverified/);
  }finally{await s.page.context().setOffline(false);}
  console.log('Worker-backed offline reload retained the unverified Froakie path');
 });
}
async function starters(browser){
 for(const [game,target,mon,start,place] of [
  ['X',652,'chesnaught',650,'Aquacorde Town'],['Omega Ruby',257,'blaziken',255,'Route 101'],['Alpha Sapphire',260,'swampert',258,'Route 101']
 ])await using(browser,game,{},async s=>{
  assert.equal(await s.find(mon),'within');await s.apply(0,target,start);
  assert.match(await s.acquisitionControl(s.selected).innerText(),new RegExp(place));
  console.log(game,mon,'confirmed starter path');
 });
}
async function late(browser){
 await using(browser,'Black 2',{},async s=>{
  const rows=await s.allCandidates();
  assert.equal(pick(rows,210)?.status,'late');
  for(const name of ['seadra','granbull','nuzleaf']){
   assert.equal(await s.find(name),'late');
   assert.match(await s.preview.innerText(),/After planning deadline/);
  }
  await s.find('granbull');await s.apply(0,210,210);
  assert.match(await s.acquisitionControl(s.selected).innerText(),/Route 2/);
  // A donor chosen in v96 must remain explicit. R3 selects the stage only.
  if(await s.selected.locator('[data-td78-acquisition]').count()){
   await s.page.evaluate(async()=>{
    const key='Black 2:pln002-r2';
    await td78Store.commit(snapshot=>{
     const plan=structuredClone(td78Store.entry(snapshot,'plans',key).value);
     plan.slots[0].acquisitionRoute={id:'210|link trade||0|0',startId:210};
     return td78Store.replace(snapshot,'plans',key,plan);
    });
   });
   await s.page.reload();await s.open();await s.openSlot();
  }else await s.chooseSource(s.selected,210,'link trade',0,210);
  await s.acquisitionControl(s.selected).getByText('Trade Granbull').waitFor();
  assert.match(await s.selected.innerText(),/Requires a donor Pokémon/);
  await s.deadline('After first Pokémon League');
  await s.page.reload();await s.open();await s.openSlot();
  await s.acquisitionControl(s.selected).getByText('Trade Granbull').waitFor();
  assert.ok((await s.read()).plan.slots[0].acquisitionRoute.id.includes('|link trade|'));
  await s.openSlot(1);
  assert.equal(await s.find('seadra'),'within');
  console.log('Black 2 native-late status, explicit conditional donor, deadline and reload passed');
 });
}
async function geometry(browser){
 for(const width of [360,412])for(const light of [false,true])await using(browser,'Y',{width,light},async s=>{
  await s.find('lucario');await s.apply(0,448,447);
  await s.show(s.selected.locator('.td774-route-details'));
  assert.match(await s.selected.innerText(),/Route 22.*friendship|friendship.*Route 22/s);
  if(await s.selected.locator('[data-td78-acquisition]').count()){
   await s.acquisitionControl(s.selected).press('Enter');
   assert.match(await s.page.locator('#td78AcquisitionDialog').innerText(),/Tower Of Mastery/i);
   await s.page.keyboard.press('Escape');
   await s.page.locator('#td78AcquisitionDialog').waitFor({state:'hidden'});
  }else{
   await s.show(s.selected.locator('.td78-route-picker'));
   assert.match(await s.selected.innerText(),/Tower Of Mastery/i);
  }
  await s.page.locator('#td77FinalForm [data-td78-evolution]').press('Enter');
  const dialog=s.page.locator('.td78-evolution-dialog');
  assert.match(await dialog.innerText(),/Keep Lucario.*friendship|friendship.*Keep Lucario/s);
  assert.ok(await dialog.getByRole('button',{name:'Riolu',exact:true}).isVisible());
  assert.equal(await s.page.evaluate(()=>document.documentElement.scrollWidth),width);
  if(evidence){
   fs.mkdirSync(evidence,{recursive:true});
   await dialog.screenshot({path:`${evidence}/lucario-${stage}-${width}-${light?'light':'dark'}.jpg`,quality:72});
  }
  await dialog.locator('[data-td78-evolution-cancel]').press('Enter');
  if(evidence&&stage==='r2'){
   await s.openSlot(1);
   await s.find('greninja');await s.apply(1,658,656);
   const route=s.selected.locator('.td774-route-details');
   await s.show(route);
   await s.selected.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await s.selected.screenshot({path:`${evidence}/greninja-r2-${width}-${light?'light':'dark'}.jpg`,quality:72});
  }
  console.log(width,light?'light':'dark','Lucario, Riolu, native gift and planned evolution controls passed');
 });
}
async function identity(browser){
 await using(browser,'Black 2',{},async s=>{
  const data=makeSave(23,61,44,{mask:15},[{species:500,form:0,pid:500,ability:66,item:303,moves:[70,53]}]).toString('base64');
  assert.equal(await s.page.evaluate(({id,data})=>takDexSaveSync.synchronize({
   teamId:id,bytes:Uint8Array.from(atob(data),char=>char.charCodeAt(0))
  }),{id,data}),'updated');
  await s.page.locator('#td4Seed').press('Enter');
  await s.page.locator('#td78Confirmation').getByRole('button',{name:'Reset',exact:true}).press('Enter');
  await s.stored(0,500);await s.openSlot();
  const original=await s.read();
  await s.find('pignite');
  const action=s.preview.locator('[data-td63-manual-select]');
  const modal=s.page.locator('#td78Confirmation');
  await action.press('Enter');
  await modal.getByText(/actual Emboar stays on your team/).waitFor();
  await modal.getByRole('button',{name:'Cancel'}).press('Enter');
  await modal.waitFor({state:'hidden'});
  assert.deepEqual(await s.read(),original);
  await action.press('Enter');
  await modal.getByRole('button',{name:'Plan',exact:true}).press('Enter');
  await s.stored(0,499);
  assert.deepEqual((await s.read()).party,original.party);
  await s.page.reload();await s.open();await s.openSlot();
  assert.equal((await s.read()).plan.slots[0].id,499);
  await s.changeTarget(0,500);
  assert.deepEqual((await s.read()).party,original.party);
  await s.openSlot(1);
  await s.find('vaporeon');await s.apply(1,134,133);
  await s.changeTarget(1,135,133);
  assert.match(await s.tile(1).innerText(),/Jolteon.*Obtain Eevee/s);
  console.log('Imported Emboar identity, independent Pignite cancel/reload, and Eevee branch switching passed');
 });
}
async function electivire(browser){
 await using(browser,'Y',{},async s=>{
  await s.filter('electric');
  assert.equal(await s.find('electivire'),'conditional');
  await s.show(s.preview.locator('.td774-route-details'));
  assert.match(await s.preview.innerText(),/Electabuzz.*Electirizer/s);
  assert.match(await s.preview.innerText(),/Requires a trade partner.*Battle Maison.*32 BP/s);
  console.log('Electric filter and Electivire conditional evolution passed');
 });
}
module.exports={fixture,using};
if(require.main===module)(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const cases={paths,unknown,starters,late,geometry,identity,electivire};
  for(const [name,run] of Object.entries(cases))if(!focus||focus===name)await run(browser);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
