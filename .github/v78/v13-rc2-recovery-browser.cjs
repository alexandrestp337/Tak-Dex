const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const rc1=process.env.TD_RC1_PROBE==='1';
const key='takdex-v78-state-v1',game='Black 2',id='rc2-recovery',slotKey=game+':'+id;
const plan={game,planVersion:1,deadline:'postgame',slots:[{id:196,name:'espeon',types:['psychic'],originPid:196,
 locked:true,plannedMoves:[{move:'confusion',purpose:'keep'},{move:'tackle',purpose:'keep'},null,null]},null,null,null,null,null]};
const team={id,game,name:'Recovery test',pokemon:Array(6).fill(null)};
const state=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
async function waitPlan(page,deadline){
 await page.waitForFunction(({slotKey,deadline,key})=>JSON.parse(localStorage.getItem(key)).plans[slotKey]?.value.deadline===deadline,{slotKey,deadline,key});
}
async function open(page,id){
 await page.evaluate(id=>td41OpenTeamPlan(id),id);
 await page.locator('#td72Deadline').waitFor();
}
async function deadline(page,value){
 await page.locator('#td72Deadline').click();
 await page.locator('#td72DeadlineDialog [data-value="'+value+'"]').click();
}
async function save(page,sequence,moves){
 const bytes=makeSave(23,sequence,35,{mask:4},[{species:196,pid:196,ability:28,item:0,moves}]).toString('base64');
 return page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))}),{id,bytes});
}
async function getDownload(page,action){
 const [download]=await Promise.all([page.waitForEvent('download'),action()]);
 return {filename:download.suggestedFilename(),body:await readFile(await download.path(),'utf8')};
}

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:412,height:850},acceptDownloads:true});
  await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await ctx.newPage();
  await page.goto(origin);
  await page.evaluate(({key,team,plan,slotKey})=>localStorage.setItem(key,JSON.stringify({schema:2,revision:3,
   teams:{[team.id]:{revision:1,value:team},other:{revision:3,value:{...team,id:'other',name:'Other team'}}},
   plans:{[slotKey]:{revision:2,value:plan}},links:{}})),{key,team,plan,slotKey});
  await page.reload();
  await save(page,20,[93,33]);
  await open(page,id);
  await deadline(page,'badge-3');await waitPlan(page,'badge-3');
  await page.evaluate(()=>{
   const commit=takDexStorageV78.commit;
   takDexStorageV78.commit=edit=>{
    takDexStorageV78.commit=commit;
    return new Promise((resolve,reject)=>{window.releasePlannerWrite=()=>commit(edit).then(resolve,reject);});
   };
  });
  await deadline(page,'badge-5');
  await page.waitForFunction(()=>typeof releasePlannerWrite==='function');
  await save(page,21,[33,93]);
  await page.evaluate(()=>releasePlannerWrite());
  const warning=page.locator('#td78WriteWarning');
  if(rc1){
   await warning.getByText(/plan changed in another operation/).waitFor();
   assert.equal((await state(page)).plans[slotKey].value.deadline,'badge-3');
   console.log('RC1 reproduced the single-window save-sync/write self-conflict.');
   return;
  }
  await waitPlan(page,'badge-5');
  let slots=(await state(page)).plans[slotKey].value.slots;
  assert.equal(slots[0].plannedMoves[0].move,'tackle');
  assert.equal(slots[0].locked,true);
  assert.equal(slots[1],null);
  assert.equal(await warning.count(),0);
  await deadline(page,'badge-6');await deadline(page,'badge-7');await open(page,'other');await open(page,id);
  await waitPlan(page,'badge-7');
  assert.equal(await warning.count(),0);
  const other=await ctx.newPage();await other.goto(origin);await open(other,id);
  await deadline(page,'badge-8');await waitPlan(page,'badge-8');
  await deadline(other,'badge-2');
  const conflicted=other.locator('#td78WriteWarning');
  await conflicted.getByText(/plan changed in another operation/).waitFor();
  if(!rc1)for(const width of [360,412,1280])for(const light of [false,true]){
   await other.setViewportSize({width,height:850});
   await other.evaluate(light=>document.body.classList.toggle('light',light),light);
   const gap=await conflicted.locator('.buttons').evaluate(el=>{
    const [a,b]=[...el.children].map(button=>button.getBoundingClientRect());
    return Math.abs(a.top-b.top)<1?b.left-a.right:b.top-a.bottom;
   });
   assert.ok(gap>=6,JSON.stringify({width,light,gap}));
  }
  const backup=await getDownload(other,()=>conflicted.getByRole('button',{name:'Download unsaved changes'}).click());
  assert.equal(JSON.parse(backup.body).format,'takdex-recovery');
  assert.match(backup.filename,/^takdex-unsaved-changes-.*\.json$/);
  assert.ok(await conflicted.isVisible());
  await conflicted.getByRole('button',{name:'Reload saved data'}).click();
  await other.locator('#td78Confirmation').getByRole('button',{name:'Cancel'}).click();
  assert.ok(await conflicted.isVisible());
  await conflicted.getByRole('button',{name:'Reload saved data'}).click();
  await Promise.all([other.waitForNavigation(),other.locator('#td78Confirmation').getByRole('button',{name:'Reload',exact:true}).click()]);
  await waitPlan(other,'badge-8');
  assert.equal(await conflicted.count(),0);
  await other.evaluate(()=>td70CloseTeam());
  await other.locator('#importTeamFile').setInputFiles({name:backup.filename,mimeType:'application/json',buffer:Buffer.from(backup.body)});
  await other.locator('#td78Confirmation').getByRole('button',{name:'Recover',exact:true}).click();
  await other.waitForFunction(({id,key})=>Object.values(JSON.parse(localStorage.getItem(key)).teams).some(row=>row.value?.id!==id&&row.value?.name.startsWith('Recovery test (')),{id,key});
  const saved=await state(other),copy=Object.values(saved.teams).find(row=>row.value?.name.startsWith('Recovery test (')).value;
  assert.equal(saved.plans[game+':'+copy.id].value.deadline,'badge-2');
  slots=saved.plans[game+':'+copy.id].value.slots;
  assert.equal(slots[0].originPid,196);
  assert.equal(slots[0].locked,true);
  assert.equal(slots[0].plannedMoves[0].move,'tackle');
  assert.deepEqual(slots.slice(1),Array(5).fill(null));
  const exportAction=()=>other.evaluate(id=>td70ExportTeam(teams.find(row=>row.id===id)),copy.id);
  const first=await getDownload(other,exportAction),second=await getDownload(other,exportAction);
  assert.notEqual(first.filename,second.filename);
  assert.deepEqual(JSON.parse(first.body),JSON.parse(second.body));
  assert.equal(JSON.parse(first.body).plan.slots[0].locked,true);
  await ctx.setOffline(true);
  await open(page,id);await deadline(page,'badge-4');await waitPlan(page,'badge-4');
  assert.equal(await warning.count(),0);
  console.log('Locally interleaved save/write, real stale tab, reload, recovery import, repeat downloads and offline write passed.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
