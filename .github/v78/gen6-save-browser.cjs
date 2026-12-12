const assert=require('node:assert/strict');
const fs=require('node:fs');
const {gunzipSync}=require('node:zlib');
const {chromium}=require('playwright-core');
const {crc16}=require('../../gen6-save.js');
const reference=require('../../db74/gen6-save-reference.json');
const fixtures=[['x','X','Meowstic'],['y','Y','Meowstic'],['or','Omega Ruby','Rotom'],['as','Alpha Sapphire','Rotom']];
const origin=process.argv[2]||'http://127.0.0.1:18709/';
const baseline=process.env.TD_GEN6_BASELINE==='1';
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
    const panel=page.locator('[data-td9-web-save=oracle]');
    const summary=panel.locator('summary');
    await summary.press('Enter');
    await panel.locator('[data-td9-import]').waitFor();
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
    assert.equal(await sync({linked:true}),baseline?'SAVE_ORDER':'SOURCE');
    if(baseline){console.log(game,'baseline rejects linking');continue;}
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
    await page.context().setOffline(false);
    const changed=(index,edit)=>{
     const next=Buffer.from(raw);
     const [offset,length]=reference.versions[key==='x'||key==='y'?'xy':'ao'].blocks[index];
     edit(next,offset);
     next.writeUInt16LE(crc16(next.subarray(offset,offset+length)),next.length-0x200+20+index*8+6);
     return next.toString('base64');
    };
    const stranger=changed(17,(buf,offset)=>{buf[offset]^=1;});
    const updated=changed(11,(buf,offset)=>{buf[offset+12]|=8;});
    const smaller=changed(18,(buf,offset)=>{buf[offset+6*260]=1;});
    const returns=await page.evaluate(async ({prior,newer,other,smaller,wrong,corrupt})=>{
     const decode=base64=>Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
     const options=data=>({teamId:'oracle',bytes:decode(data)});
     const parse=takDexSaveFormats.parse;
     let release,entered;
     const suspended=new Promise(resolve=>{release=resolve;});
     const blocked=new Promise(resolve=>{entered=resolve;});
     takDexSaveFormats.parse=async data=>{
      if(data===earlier.bytes){entered();await suspended;}
      return parse(data);
     };
     const earlier=options(prior);
     try{
      const delayed=takDexSaveSync.synchronize({...earlier,manual:true});
      await blocked;
      const recent=await takDexSaveSync.synchronize({...options(newer),manual:true});
      release();
      const superseded=await delayed;
      const links=takDexSaveSync.nativeLinks;
      const sourceGeneration=links.inspect({teamId:'oracle'}).generation;
      const requestId='fixture-link';
      const selected=options(newer);
      assertFixture(await links.prepareRelink({...selected,requestId,sourceGeneration}), 'pending');
      const linked=await takDexSaveSync.synchronize({...selected,linked:true,relink:true,requestId,sourceGeneration});
      await links.finishRelink({teamId:'oracle',requestId,sourceGeneration:sourceGeneration+1});
      const read=(data,extra={})=>takDexSaveSync.synchronize({...options(data),linked:true,...extra}).catch(e=>e.code||e.message);
      const unchanged=await read(newer);
      const trainer=await read(other);
      const edition=await read(wrong);
      const invalid=await read(corrupt);
      const partial=await read(BufferlessSlice(prior));
      const plan={game:td78Store.read().state.teams.oracle.value.game,planVersion:1,
       slots:[{id:25,locked:true,plannedMoves:[{move:'thunderbolt',purpose:'keep'}]},null,null,null,null,null]};
      const key=plan.game+':oracle';
      await td78Store.commit(state=>td78Store.replace(state,'plans',key,plan));
      const badgeEvents=[];
      window.addEventListener('td77:progression',event=>badgeEvents.push(event.detail.badgeTransition));
      const rollback=await read(prior,{modifiedAt:0});
      const reduced=await read(smaller);
      const recovery=td78Store.read().state.teams.oracle.value.previousLinkedSnapshot;
      const restored=await read(prior);
      const planAfter=td78Store.read().state.plans[key].value;
      const delayedOptions={...options(newer),linked:true};
      let resume,started;
      const waiting=new Promise(resolve=>{resume=resolve;});
      const seen=new Promise(resolve=>{started=resolve;});
      takDexSaveFormats.parse=async data=>{
       if(data===delayedOptions.bytes){started();await waiting;}
       return parse(data);
      };
      const old=takDexSaveSync.synchronize(delayedOptions);
      await seen;
      const current=await read(prior);
      resume();
      const fenced=await old;
      const after=newer;
      await read(after);
      return {recent,superseded,linked,unchanged,trainer,edition,invalid,partial,
       rollback,reduced,recovery,restored,plan,planAfter,badgeEvents,current,fenced};
     } finally {takDexSaveFormats.parse=parse;}
     function assertFixture(result,expected){if(result.status!==expected)throw Error(JSON.stringify(result));}
     function BufferlessSlice(data){return btoa(atob(data).slice(0,-1));}
    },{prior:raw.toString('base64'),newer:updated,other:stranger,smaller,wrong:wrong.toString('base64'),corrupt:corrupt.toString('base64')});
    assert.equal(returns.superseded,'superseded');
    assert.ok(['updated','unchanged'].includes(returns.linked));
    assert.equal(returns.unchanged,'unchanged');
    assert.equal(returns.trainer,'TRAINER');
    assert.equal(returns.edition,'GAME');
    assert.match(returns.invalid,/Invalid Generation VI save block/);
    assert.match(returns.partial,/decrypted Generation VI main/);
    for(const key of ['rollback','reduced','restored'])assert.equal(returns[key],'updated');
    assert.equal(returns.recovery.pokemon.filter(Boolean).length,2);
    assert.equal(returns.recovery.saveLink.progression.badgeCount,3);
    assert.deepEqual(returns.planAfter,returns.plan);
    assert.ok(returns.badgeEvents.length>0&&returns.badgeEvents.every(event=>event===null));
    assert.equal(returns.current,'unchanged');
    assert.equal(returns.fenced,'superseded');
    assert.notEqual(returns.recent,'unchanged');
    const final=await state();
    assert.equal(final.teams.oracle.value.saveLink.progression.badgeCount,4);
    assert.deepEqual(final.teams.oracle.value.pokemon,party);
    console.log(game,'manual/offline, link, unchanged, rollback, recovery, planner retention, wrong input and overlapping observations passed');
   }finally{await page.close();}
  }
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
