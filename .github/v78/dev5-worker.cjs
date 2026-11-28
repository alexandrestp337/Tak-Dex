const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright-core');
const candidate=path.resolve(__dirname,'../..');
const baseline=process.argv[2];
const artworkFixture=process.argv[3],speciesFixture=process.argv[4];
assert.ok(baseline,'Pass the prior release checkout');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
 '.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
async function metadata(root){
 const [html,worker]=await Promise.all([
  fs.readFile(path.join(root,'index.html'),'utf8'),fs.readFile(path.join(root,'sw.js'),'utf8')
 ]);
 return {label:html.match(/name="takdex-version" content="([^"]+)"/)[1],cache:worker.match(/const NAME='([^']+)'/)[1]};
}
let state='baseline',rejected=0,optionalRequests=0;
async function populateRedPack(page){
 const [header,...rows]=(await fs.readFile(speciesFixture,'utf8')).trim().split(/\r?\n/);
 const columns=header.split(',');
 const species=rows.map(row=>Object.fromEntries(row.split(',').map((value,index)=>[columns[index],value])));
 await page.route(/\/dev71-artwork\/(official|sprite)\/\d+\.png$/,route=>{
  const filename=new URL(route.request().url()).pathname.split('/').slice(-2);
  return route.fulfill({path:path.join(artworkFixture,...filename),contentType:'image/png'});
 });
 await page.evaluate(async species=>{
  const base='https://pokeapi.co/api/v2/',art='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  const ref=await caches.open('takdex-reference-v58-red'),images=await caches.open('takdex-artwork-v60-red');
  const catalog=await caches.open('takdex-encounter-catalog-v55');
  const put=(cache,key,data)=>cache.put(key,new Response(JSON.stringify(data),{headers:{'content-type':'application/json'}}));
  const refData=(kind,id)=>base+kind+'/'+id+'/';
  const speciesById=new Map(species.map(row=>[row.id,row]));
  const toSpecies=row=>({name:row.identifier,id:Number(row.id),url:refData('pokemon-species',row.id),
   evolution_chain:{url:refData('evolution-chain',row.evolution_chain_id)}});
  const chains=new Map();
  for(const row of species){
   if(!chains.has(row.evolution_chain_id))chains.set(row.evolution_chain_id,[]);
   chains.get(row.evolution_chain_id).push(row);
  }
  const allSpecies=species.map(toSpecies);
  const allChains=[...chains.keys()].map(id=>({url:refData('evolution-chain',id)}));
  await Promise.all([
   put(ref,base+'pokemon-species?limit=2000',{count:allSpecies.length,results:allSpecies}),
   put(ref,base+'evolution-chain?limit=1000',{count:allChains.length,results:allChains.slice(0,1000)}),
   put(ref,base+'pokemon?limit=2000',await takDexDB74.api('pokemon?limit=2000')),
   put(ref,base+'move?limit=2000',await takDexDB74.api('move?limit=2000')),
   put(catalog,'/takdex-encounters-v55/red.json',await takDexDB74.encounter('Red'))
  ]);
  const dependencies=new Map();
  const numbers=Array.from({length:151},(_,i)=>i+1);
  for(let offset=0;offset<numbers.length;offset+=10)await Promise.all(numbers.slice(offset,offset+10).map(async id=>{
   const mon=await takDexDB74.api('pokemon/'+id),record=speciesById.get(String(id));
   await put(ref,refData('pokemon',id),mon);
   await put(ref,refData('pokemon-species',id),toSpecies(record));
   const nest=stage=>({species:toSpecies(stage),evolves_to:chains.get(record.evolution_chain_id)
    .filter(candidate=>candidate.evolves_from_species_id===stage.id).map(nest)});
   const chainId=record.evolution_chain_id;
   const root=chains.get(chainId).find(row=>!row.evolves_from_species_id);
   await put(ref,refData('evolution-chain',chainId),{id:Number(chainId),chain:nest(root)});
   for(const move of mon.moves)if(move.version_group_details.some(row=>row.version_group.name==='red-blue'))
    dependencies.set(move.move.url,move.move.name);
   await Promise.all(['official','sprite'].map(async kind=>{
    const response=await fetch('/dev71-artwork/'+kind+'/'+id+'.png');
    if(!response.ok)throw Error('Missing fixture artwork '+id);
    return images.put(art+(kind==='official'?'other/official-artwork/':'')+id+'.png',response);
   }));
  }));
  for(const [url,name] of dependencies)await put(ref,url,await takDexDB74.api('move/'+name));
  await put(ref,'/takdex-reference-v58/red.json',{schema:58,game:'Red',complete:true,machines:await takDexDB74.machines('red-blue')});
  await put(catalog,'/takdex-encounters-v55/blue.json',await takDexDB74.encounter('Blue'));
  const blue=await caches.open('takdex-reference-v58-blue');
  for(const request of await ref.keys())if(request.url.startsWith(base))await blue.put(request,await ref.match(request));
  await put(blue,'/takdex-reference-v58/blue.json',{schema:58,game:'Blue',complete:true,machines:await takDexDB74.machines('red-blue')});
  await put(images,'/takdex-artwork-v60/red.json',{schema:60,game:'Red',complete:true,expected:302});
 },species);
}
const appServer=http.createServer(async(req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(file.includes('..')){res.writeHead(400).end();return;}
 if(state==='essential-failure'&&file==='app.js'){rejected++;res.writeHead(503).end();return;}
 if(state!=='baseline'&&file==='unova-black-2-v74.jpg'){optionalRequests++;res.writeHead(404).end();return;}
 try{
  const data=await fs.readFile(path.join(state==='baseline'?baseline:candidate,file));
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(resolve=>appServer.listen(0,'127.0.0.1',resolve));
 const [before,after]=await Promise.all([metadata(baseline),metadata(candidate)]);
 assert.notEqual(before.cache,after.cache);
 const url='http://127.0.0.1:'+appServer.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext(),p=await ctx.newPage();
  await p.goto(url);
  await p.waitForFunction(()=>navigator.serviceWorker.controller,{},{timeout:35000});
  assert.equal(await p.locator('meta[name=takdex-version]').getAttribute('content'),before.label);
  if(artworkFixture&&speciesFixture)await populateRedPack(p);
  await p.evaluate(()=>localStorage.setItem('dev5-worker-team-fixture','preserved'));
  await p.evaluate(async()=>{
   for(const [game,key,cache] of [
    ['Black 2','black-2','takdex-v58-legacy-a'],
    ['Omega Ruby','omega-ruby','takdex-v58-legacy-b']
   ]){
    const actual=await takDexDB74.encounter(game);
    const stored=await caches.open(cache);
    await stored.put('/db74/e-'+key+'.json',new Response(JSON.stringify(actual),{headers:{'content-type':'application/json'}}));
    const downloaded=await caches.open('takdex-encounter-catalog-v55');
    await downloaded.put('/takdex-encounters-v55/'+key+'.json',new Response(JSON.stringify(actual),{headers:{'content-type':'application/json'}}));
   }
  });
  state='essential-failure';
  const failed=await p.evaluate(async()=>{
   const registration=await navigator.serviceWorker.ready;
   const observed=new Promise(resolve=>registration.addEventListener('updatefound',()=>{
    const worker=registration.installing;
    const check=()=>{if(worker?.state==='redundant')resolve(true);};
    worker?.addEventListener('statechange',check);check();
   },{once:true}));
   await registration.update().catch(()=>{});
   return Promise.race([observed,new Promise(resolve=>setTimeout(()=>resolve(false),18000))]);
  });
  assert.ok(failed&&rejected);
  assert.equal(await p.evaluate(name=>caches.has(name),after.cache),false);
  await ctx.setOffline(true);await p.reload();
  assert.equal(await p.locator('meta[name=takdex-version]').getAttribute('content'),before.label);
  await ctx.setOffline(false);
  state='candidate';
  await p.evaluate(async()=>{
   const registration=await navigator.serviceWorker.ready;
   const activated=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
   await registration.update();
   await Promise.race([activated,new Promise(resolve=>setTimeout(resolve,18000))]);
  });
  await p.reload();
  assert.equal(await p.locator('meta[name=takdex-version]').getAttribute('content'),after.label);
  assert.equal(optionalRequests,0);
  const patched=await p.evaluate(async()=>{
   const cache=await caches.open('takdex-bundled-runtime-v78');
   const asset='db74/index.json?repair-test=1';
   await cache.put(asset,new Response('broken'));
   const received=await (await fetch(asset)).json();
   const cached=await(await cache.match(asset)).json();
   return [received.coverage['black-2'].rows,cached.coverage['black-2'].rows];
  });
  assert.deepEqual(patched,[3850,3850]);
  assert.equal(await p.evaluate(async()=> (await fetch('unova-black-2-v74.jpg?missing-optional=1')).status),404);
  assert.equal(optionalRequests,1);
  await ctx.setOffline(true);await p.reload();
  assert.equal(await p.locator('meta[name=takdex-version]').getAttribute('content'),after.label);
  assert.equal(await p.evaluate(()=>localStorage.getItem('dev5-worker-team-fixture')),'preserved');
  const packs=await p.evaluate(async()=>{
   const result=[];
   for(const [game,key,cache] of [
    ['Black 2','black-2','takdex-v58-legacy-a'],
    ['Omega Ruby','omega-ruby','takdex-v58-legacy-b']
   ]){
    const legacy=await caches.has(cache)&&await (await caches.open(cache)).match('/db74/e-'+key+'.json');
    const downloaded=await takDexEncounterV55.cached(game,{storedOnly:true});
    result.push([Boolean(legacy),downloaded?.hasSource,downloaded?.records>0]);
   }
   return result;
  });
  assert.deepEqual(packs,[[true,true,true],[true,true,true]]);
  if(artworkFixture&&speciesFixture){
   await p.locator('#moreTab').click();await p.locator('#td59OpenOffline').click();
   const selector=p.locator('#td59Game');
   await selector.selectOption('Red');
   await p.locator('#td59State').filter({hasText:/Downloaded/}).waitFor();
   await p.locator('[data-td59-remove=Blue]').waitFor();
   assert.deepEqual((await p.locator('#td59Saved li > span').allTextContents()).sort(),['Blue','Red']);
   await selector.selectOption('Sapphire');
   // The complete Red pack shares reference records and artwork with Sapphire.
   await p.locator('#td59State').filter({hasText:/Partial download/}).waitFor();
   assert.deepEqual((await p.locator('#td59Saved li > span').allTextContents()).sort(),['Blue','Red']);
   const archived=await p.evaluate(async()=>{
    const ref=await caches.open('takdex-reference-v58-red'),art=await caches.open('takdex-artwork-v60-red');
    return [(await ref.keys()).length,(await art.keys()).length];
   });
   assert.ok(archived[0]>450&&archived[1]===303,JSON.stringify(archived));
   if(process.env.TAKDEX_EVIDENCE){
    const reference=await ctx.newPage();
    await reference.setContent(await fs.readFile(path.join(candidate,'.github/v78/Tak-Dex_Offline_Data_Design_R2.html'),'utf8'));
    for(const width of [360,412])for(const light of [false,true]){
     for(const tab of [p,reference])await tab.setViewportSize({width,height:800});
     await p.evaluate(light=>document.body.classList.toggle('light',light),light);
     await reference.locator('.preview').evaluate((el,light)=>el.classList.toggle('light',light),light);
     await p.locator('#td59OfflinePage').evaluate(el=>el.scrollIntoView());
     await p.screenshot({path:path.join(process.env.TAKDEX_EVIDENCE,'offline-'+width+'-'+light+'.png')});
     await reference.screenshot({path:path.join(process.env.TAKDEX_EVIDENCE,'offline-reference-'+width+'-'+light+'.png')});
    }
    await reference.close();
   }
   await p.locator('[data-td59-remove=Blue]').click();
   const confirm=p.locator('#td78Confirmation');
   assert.match(await confirm.innerText(),/Remove the Blue offline pack/);
   await confirm.getByRole('button',{name:'Remove',exact:true}).click();
   await p.locator('[data-td59-remove=Blue]').waitFor({state:'detached'});
   assert.deepEqual(await p.locator('#td59Saved li > span').allTextContents(),['Red']);
   assert.match(await selector.locator('option[value=Blue]').innerText(),/Not downloaded/);
   await p.locator('#td59Clear').click();
   await confirm.getByRole('button',{name:'Delete',exact:true}).click();
   await p.locator('#td59Empty').waitFor();
   assert.equal(await p.locator('#td59Saved li').count(),0);
   assert.equal(await p.evaluate(()=>localStorage.getItem('dev5-worker-team-fixture')),'preserved');
   console.log('Populated Red and Blue retained across upgrade. Changing selection, removing Blue and clearing all passed.');
  }
  assert.ok(await p.evaluate(name=>caches.has(name),before.cache));
  assert.match(await p.locator('footer').innerText(),/Developed by WHOASP/);
  console.log('Prior offline rollback after essential failure, candidate upgrade with missing map, corrupt optional JSON repair and offline reload passed.');
 }finally{await browser.close();await new Promise(resolve=>appServer.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;appServer.close();});
