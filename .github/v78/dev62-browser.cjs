const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const url=process.argv[2]||'http://localhost:8919/';

async function openDex(page,game,name){
 await page.locator('#dexTab').click();
 await page.locator('#dexGame').selectOption(game);
 await page.locator('#dexInput').fill(name);
 await page.locator('#dexResults').getByRole('button',{name:new RegExp(name,'i')}).first().click();
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,light,game,name] of [[360,false,'X','Tyrunt'],[360,true,'Y','Amaura'],[412,false,'Y','Tyrunt'],[412,true,'X','Amaura']]){
   const page=await browser.newPage({viewport:{width,height:800},isMobile:true,hasTouch:true});
   try{
    if(light)await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('light'),{once:true}));
    await page.goto(url);
    await openDex(page,game,name);
    const panel=page.locator('#td56DexEncounters');
    const fossil=panel.locator('.td77-acquisition-entry').filter({hasText:/Ambrette Town · Fossil · Lv 20/});
    await fossil.waitFor({state:'attached'});
    assert.equal(await fossil.count(),1);
    assert.match(await fossil.textContent(),/Glittering Cave.*Ambrette Fossil Lab/s);
    assert.equal(await fossil.locator('button').count(),0);
    assert.doesNotMatch(await panel.textContent(),/Glittering Cave · Gift/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    await openDex(page,game,'Omanyte');
    const revival=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Fossil revival/});
    await revival.waitFor({state:'attached'});
    assert.match(await revival.textContent(),game==='X'?/found in Y.*Trade/s:/Hall of Fame.*Glittering Cave/s);
    assert.equal(await revival.locator('button').count(),0);
    await openDex(page,game,'Charizard Mega X');
    const stone=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Battle Form/i});
    await stone.waitFor({state:'attached'});
    assert.match(await stone.textContent(),game==='X'?/Charizardite X.*Lumiose Stone Emporium/s:/Trade.*from X/s);
    const later=await page.evaluate(async game=>{
     const pack=await takDexDB74.encounter(game);
     return Object.values(pack.entries).flat().filter(row=>takDexAcquisitionV77.encounterRoute(game,row)).length;
    },game);
    assert.equal(later,502);
    await openDex(page,game,'Froakie');
    await page.locator('#td77DexAbility').selectOption('protean');
    assert.match(await page.locator('#td77HiddenAbility').innerText(),/Frogadier.*Water Friend Safari.*Breed/);
    const egg=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Egg Move · Camouflage/i});
    await egg.waitFor({state:'attached'});
    const expectedParent=game==='X'?/male Stunfisk.*Route 7.*Route 14.*Surf/s:/male Skrelp.*Route 7.*Route 8.*Good Rod/s;
    assert.match(await egg.textContent(),expectedParent);
    assert.equal(await egg.count(),1);
    assert.equal(await egg.locator('button').count(),0);
    const oras=width===360?'Omega Ruby':'Alpha Sapphire';
    const routeCheck=await page.evaluate(async game=>{
     const pack=await takDexDB74.encounter(game),provider=takDexAcquisitionV77;
     const count=Object.values(pack.entries).flat().filter(row=>provider.encounterRoute(game,row)).length;
     const cover=game==='Omega Ruby'?383:382,other=game==='Omega Ruby'?382:383;
     const legendary=pack.entries[cover].find(row=>row[0]==='cave-of-origin · b4f');
     return {count,legendary:provider.encounterRoute(game,legendary),other:(pack.entries[other]||[]).some(row=>row[0]==='cave-of-origin · b4f'),
      early:provider.encounterRoute(game,['hoenn-route-102','walk',2,3,[]]).rank,
      surf:provider.encounterRoute(game,['hoenn-route-102','surf',20,30,[]]).rank};
    },oras);
    assert.equal(routeCheck.count,212);
    assert.equal(routeCheck.legendary.rank,7);
    assert.equal(routeCheck.other,false);
    assert.deepEqual([routeCheck.early,routeCheck.surf],[0,5]);
    await openDex(page,oras,'Snivy');
    const starter=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Route 101/});
    await starter.waitFor({state:'attached'});
    assert.match(await starter.textContent(),/Postgame.*Delta Episode.*choose one Unova starter/i);
    assert.equal(await starter.count(),1);
    assert.equal(await starter.locator('button').count(),0);
    const historical=await page.evaluate(async game=>{
     const [groudon,kyogre,rayquaza]=await Promise.all(['groudon-primal','kyogre-primal','rayquaza-mega'].map(name=>takDexDB74.api('pokemon/'+name)));
     return [groudon,kyogre,rayquaza].map(form=>[historicalTypes(form,game),historicalAbilities(form,game)[0].ability.name]);
    },oras);
    assert.deepEqual(historical,[[['ground','fire'],'desolate-land'],[['water'],'primordial-sea'],[['dragon','flying'],'delta-stream']]);
    await openDex(page,oras,light?'Latias':'Latios');
    const island=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Southern Island/});
    await island.waitFor({state:'attached'});
    assert.equal(await island.count(),1);
    const native=oras==='Omega Ruby'?!light:light;
    assert.match(await island.textContent(),native?/Gift.*Meet Steven/s:/Static.*Eon Ticket required/s);
    assert.equal(await island.locator('button').count(),0);
    const allowed=await page.evaluate(()=>[
     td7PokemonAllowed('charizard-mega-x',10034,'X'),
     td7PokemonAllowed('rayquaza-mega',10079,'X'),
     td7PokemonAllowed('rayquaza-mega',10079,'Omega Ruby'),
     td7PokemonAllowed('greninja-ash',10117,'Alpha Sapphire'),
     td7PokemonAllowed('groudon-primal',10078,'Y')
    ]);
    assert.deepEqual(allowed,[true,false,true,false,false]);
    await openDex(page,oras,'Groudon Primal');
    const form=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Primal Reversion/});
    await form.waitFor({state:'attached'});
    assert.match(await form.textContent(),/Battle form.*Red Orb.*base form/s);
    await openDex(page,oras,'Regice');
    const regi=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Island Cave/});
    await regi.waitFor({state:'attached'});
    assert.match(await regi.textContent(),/Sealed Chamber.*Relicanth first.*Wailord last.*two minutes/s);
    assert.equal(await regi.locator('button').count(),0);
    await openDex(page,oras,light?'Uxie':'Cobalion');
    const ring=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:light?/Nameless Cavern/:/Pathless Plain/});
    await ring.waitFor({state:'attached'});
    assert.equal(await ring.count(),1);
    assert.match(await ring.textContent(),light?/maximum friendship.*8:00 PM–8:59 PM/s:/maximum EVs.*Wednesday, Friday or Sunday/s);
    if(light){
     await page.evaluate(async game=>{
      const raw=await takDexDB74.encounter(game);
      const key='takdex-encounters-v55/'+raw.version+'.json';
      await (await caches.open('takdex-encounter-catalog-v55')).put(key,new Response(JSON.stringify(raw)));
     },oras);
     await page.reload();
    }
    await openDex(page,oras,'Trapinch');
    const desert=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Route 111 · Desert/});
    await desert.waitFor({state:'attached'});
    assert.match(await desert.textContent(),/Walking · Lv 20–22.*Go-Goggles/s);
    const delta=await page.evaluate(async game=>{
     const raw=await takDexDB74.encounter(game),merged=await takDexEncounterV55.get(game);
     return [raw.entries[328]?.some(row=>row[0]==='hoenn-route-111 · desert')||false,merged.supplementalGroups,merged.records];
    },oras);
    assert.deepEqual(delta,[false,oras==='Omega Ruby'?401:398,526]);
    await openDex(page,oras,'Poochyena');
    const covet=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Egg Move · Covet/i});
    await covet.waitFor({state:'attached'});
    assert.match(await covet.textContent(),/male Slakoth.*Route 117 Pokémon Day Care.*Lv 22.*Petalburg Woods/s);
    await openDex(page,oras,'Phantump');
    const dexnav=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Petalburg Woods.*DexNav/s});
    await dexnav.waitFor({state:'attached'});
    assert.match(await dexnav.textContent(),/Resolve the Cave of Origin story/);
    await openDex(page,oras,'Horsea');
    const current=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Route 132.*Super Rod/s});
    await current.waitFor({state:'attached'});
    assert.match(await current.textContent(),/Pacifidlog Town.*ocean currents.*Super Rod in Mossdeep/s);
    await openDex(page,oras,'Relicanth');
    const dive=page.locator('#td56DexEncounters .td77-acquisition-entry').filter({hasText:/Route 128 · Underwater/});
    await dive.waitFor({state:'attached'});
    assert.match(await dive.textContent(),/Lv 35.*Dive.*Mind Badge/s);
    const machine=light?'hm06':'tm97';
    await page.locator('#moreTab').click();
    await page.locator('#td68OpenMove').click();
    await page.getByRole('tab',{name:'TM / HM'}).click();
    await page.locator('#tmGame').selectOption(oras);
    await page.locator('#tmMove option').first().waitFor({state:'attached'});
    await page.locator('#tmMoveSearch').fill(machine);
    await page.locator('#tmMoveResults button').first().click();
    const guide=page.locator('#td65MachineGuide');
    await guide.locator('summary').click();
    const expected=light?/Mauville City.*Wally.*Dynamo Badge/:width===360?/Team Magma Hideout/:/Team Aqua Hideout/;
    assert.match(await guide.locator('p b').innerText(),expected);
    assert.equal(await guide.locator('[data-td74-tm-map]').count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    const locations=await page.evaluate(async game=>{
     const list=await takDexDB74.machines('omega-ruby-alpha-sapphire');
     return list.filter(row=>takDexAcquisitionV77.machineLocation(game,row.item)).length;
    },oras);
    assert.equal(locations,107);
    const tutors=await page.evaluate(game=>({
     count:takDexTutorV73.inventory(game),
     ironHead:takDexTutorV73.find(game,'iron-head')[0],
     dragonAscent:takDexTutorV73.find(game,'dragon-ascent')[0],
     xyAscent:takDexTutorV73.find('X','dragon-ascent')
    }),oras);
    assert.equal(tutors.count,70);
    assert.equal(tutors.ironHead.cost,'8 BP');
    assert.equal(tutors.ironHead.place,'Battle Resort');
    assert.match(tutors.dragonAscent.condition,/Delta Episode/);
    assert.deepEqual(tutors.xyAscent,[]);
    await page.locator('#moreTab').click();
    await page.locator('#openPlanner').click();
    await page.locator('#planGame').selectOption(oras);
    await page.locator('#planMode').selectOption('gym');
    assert.equal(await page.locator('#planTrainer option').count(),8);
    await page.locator('#planMode').selectOption('elite');
    assert.equal(await page.locator('#planTrainer option').count(),5);
    await page.locator('#planTrainer').selectOption('Steven');
    await page.locator('#planVersion').selectOption('v2');
    await page.locator('#td74EditorOpp > summary').click();
    const slot=page.locator('#planOpp > details').nth(5);
    await slot.locator('summary').click();
    assert.match(await slot.locator('summary').textContent(),/Metagross/);
    assert.equal(await slot.locator('[data-td2-level]').inputValue(),'79');
    assert.equal(await slot.locator('[data-field="item"]').inputValue(),'metagrossite');
    assert.ok((await slot.locator('[data-field="move"]').evaluateAll(inputs=>inputs.map(input=>input.value))).every(Boolean));
    await page.locator('#planMode').selectOption('story');
    const names=await page.locator('#planTrainer option').allTextContents();
    assert.equal(names.length,42);
    const boss=oras==='Omega Ruby'?'Maxie':'Archie';
    const other=boss==='Maxie'?'Archie':'Maxie';
    assert.ok(names.includes(boss+' · Seafloor Cavern'));
    assert.ok(!names.includes(other+' · Seafloor Cavern'));
    await page.locator('#planTrainer').selectOption('Wally · Victory Road');
    const wally=await page.locator('#planOpp').textContent();
    assert.match(wally,/Gallade/);
    await page.locator('#planTrainer').selectOption('Zinnia · Sky Pillar');
    assert.match(await page.locator('#planOpp').textContent(),/Salamence/);
    if(width===412&&light){
     await page.waitForFunction(async()=>navigator.serviceWorker.controller&&await caches.has('takdex-v78.0.0-dev6.3.16'));
     await page.context().setOffline(true);
     await page.reload();
     const cached=await page.evaluate(()=>takDexDB74.eggParentRoutes('Y','froakie'));
     assert.equal(cached.find(row=>row.move==='camouflage').parent,'skrelp');
     const offline=await page.evaluate(()=>takDexEncounterV55.get('Alpha Sapphire'));
     assert.equal(offline.supplementalGroups,398);
    }
    console.log(width,light?'light':'dark',game,name,oras,machine,'and League rematch passed');
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
