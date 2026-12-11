const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {chromium}=require('playwright-core');
const fixtures=[['x','X','Meowstic'],['y','Y','Meowstic'],['or','Omega Ruby','Rotom'],['as','Alpha Sapphire','Rotom']];
const origin=process.argv[2]||'http://127.0.0.1:18709/';
const bytes=key=>gunzipSync(fs.readFileSync(__dirname+'/fixtures/gen6/'+key+'.main.gz'));
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try {
  for(const [key,game,form] of fixtures){
   const page=await browser.newPage({viewport:{width:412,height:850}});
   page.setDefaultTimeout(12000);
   if(process.env.TD_GEN6_TRACE)page.on('requestfailed',r=>console.log('request failed',r.url(),r.failure()));
   try{
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.addInitScript(game=>{
     if(localStorage.getItem('takdex-v78-state-v1'))return;
     localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,
      teams:{oracle:{revision:1,value:{id:'oracle',name:'Oracle',game,pokemon:Array(6).fill(null)}}},plans:{},links:{}}));
    },game);
    await page.goto(origin);
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    const team=page.locator('[data-td71-toggle=oracle]');
    if(await team.getAttribute('aria-expanded')!=='true')await team.click();
    const input=page.locator('[data-save-file=oracle]');
    const status=page.locator('[data-save-status=oracle]');
    const state=()=>page.evaluate(()=>td78Store.read().state);
    const upload=buffer=>input.setInputFiles({name:'main',mimeType:'application/octet-stream',buffer});
    const raw=bytes(key);
    await upload(raw);
    await status.getByText(/3\/8 badges/).waitFor();
    const initial=await state(),party=initial.teams.oracle.value.pokemon;
    assert.match(party[0].name,new RegExp(form,'i'));
    assert.equal(party[0].saveStats.form,1);
    assert.equal(party[0].saveStats.abilitySlot,1);
    assert.equal(party[0].moves[0].remainingPP,9);
    assert.equal(party[0].moves[0].ppUps,2);
    assert.equal(party[0].saveStats.stats.hp,party[0].saveStats.currentHP+11);
    assert.equal(party[0].shiny,true);
    assert.equal(party[0].saveStats.pid,party[1].saveStats.pid);
    assert.notEqual(party[0].saveStats.identity,party[1].saveStats.identity);
    assert.deepEqual(party.slice(2),Array(4).fill(null));
    const sync=options=>page.evaluate(async ({data,options})=>{
     try{return await takDexSaveSync.synchronize({teamId:'oracle',bytes:Uint8Array.from(atob(data),c=>c.charCodeAt(0)),...options});}
     catch(error){return error.code||error.stack;}
    },{data:raw.toString('base64'),options});
    assert.equal(await sync({manual:true}),'unchanged');
    assert.equal(await sync({linked:true}),'SAVE_ORDER');
    assert.equal(await sync({linked:true,sourceGeneration:999}),'stale');
    assert.deepEqual(await state(),initial);
    const wrong=bytes(key==='x'?'y':'x');
    await upload(wrong);
    await status.getByText(/This save is for/).waitFor();
    const corrupt=Buffer.from(raw);corrupt[0x14208]^=1;
    await upload(corrupt);
    await status.getByText(/Invalid Generation VI save block/).waitFor();
    assert.deepEqual(await state(),initial);
    await page.context().setOffline(true);
    await page.reload();
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    assert.equal(await sync({manual:true}),'unchanged');
    assert.deepEqual(await state(),initial);
    console.log(game,'extensionless import, party, corruption, wrong edition, source ordering and offline reload passed');
   }finally{await page.close();}
  }
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
