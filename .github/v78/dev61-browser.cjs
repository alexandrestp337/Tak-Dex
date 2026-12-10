const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const url=process.argv[2]||'http://localhost:8919/';

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,light,game,item,label] of [
   [360,false,'X','hm03',/Shalour City.*Rumble Badge/],
   [360,true,'Y','tm34',/Battle Maison.*32 BP.*postgame/],
   [412,false,'Y','hm05',/Route 19.*Iceberg Badge/],
   [412,true,'X','tm19',/Route 8.*Surf/]
  ]){
   const page=await browser.newPage({viewport:{width,height:800},isMobile:true,hasTouch:true});
   if(light)await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('light'),{once:true}));
   await page.goto(url);
   if(width===360&&!light){
    const mapping=await page.evaluate(async()=>{
     const assignments=await window.takDexDB74.machines('x-y');
     return assignments.map(({item})=>[item,...['X','Y'].map(g=>window.takDexAcquisitionV77.machineLocation(g,item))]);
    });
    assert.equal(mapping.length,105);
    assert.equal(new Set(mapping.map(([item])=>item)).size,105);
    assert.ok(mapping.every(([,x,y])=>x&&x===y));
   }
   if(width===360&&!light){
    const records=await page.evaluate(async()=>{
     const provider=window.takDexAcquisitionV77;
     const x=await window.takDexDB74.encounter('X'),y=await window.takDexDB74.encounter('Y');
     const place='kalos-route-2';
     const check=(pack,id)=>pack.entries[id].filter(row=>row[0]===place).map(row=>provider.encounterRoute(pack.game,row)?.rank);
     const opening=new Set([place,'santalune-forest','kalos-route-3']);
     const counts=[x,y].map(pack=>Object.values(pack.entries).flat().filter(row=>opening.has(row[0])&&provider.encounterRoute(pack.game,row)).length);
     const safari=[x,y].map(pack=>Object.values(pack.entries).flat().filter(row=>row[0].startsWith('friend-safari · ')&&provider.conditionalEncounterNote(pack.game,row)).length);
     const tutors=['X','Y','Sun'].map(game=>window.takDexTutorV73.inventory(game));
     const early=[x,y].map(pack=>Object.values(pack.entries).flat()
      .filter(row=>/^kalos-route-(?:[4-9]|1[0-2])$/.test(row[0])&&provider.encounterRoute(pack.game,row)).length);
     const flyFishing=provider.encounterRoute('Y',['kalos-route-8','super-rod',35,35,[]]);
     const story=[x,y].map(pack=>Object.entries(pack.entries).flatMap(([id,rows])=>rows.map(row=>[Number(id),provider.encounterRoute(pack.game,row)]))
      .filter(([,route])=>route?.source==='xy-story-gift-and-static').map(([id,route])=>[id,route.rank]).sort((a,b)=>a[0]-b[0]));
     return {counts,early,flyFishing,safari,tutors,story,xWeedle:check(x,13),yWeedle:check(y,13),xCaterpie:check(x,10),yCaterpie:check(y,10),
      surf:provider.encounterRoute('X',x.entries[284].find(row=>row[0]==='kalos-route-3')),
      reminder:provider.moveReminder('Y'),oras:provider.moveReminder('Sun')};
    });
    assert.deepEqual(records.counts,[31,31]);
    assert.deepEqual(records.early,[158,158]);
    assert.equal(records.flyFishing.rank,6);
    assert.match(records.flyFishing.note,/Fishing Shack/);
    assert.deepEqual(records.safari,[194,194]);
    assert.deepEqual(records.story,[[[131,3],[143,1],[448,3],[716,7]],[[131,3],[143,1],[448,3],[717,7]]]);
    assert.deepEqual(records.tutors,[9,9,11]);
    assert.deepEqual([records.xWeedle,records.yWeedle,records.xCaterpie,records.yCaterpie],[[0],[],[],[0]]);
    assert.equal(records.surf.rank,3);
    assert.match(records.surf.note,/Rumble Badge/);
    assert.equal(records.reminder.place,'Dendemille Town');
    assert.equal(records.oras,null);
    const historical=await page.evaluate(async()=>{
     const [clefairy,aegislash,gengar,mega]=await Promise.all(
      ['clefairy','aegislash-shield','gengar','charizard-mega-x'].map(name=>window.takDexDB74.api('pokemon/'+name)));
     return {fairy:historicalTypes(clefairy,'X'),beforeFairy:historicalTypes(clefairy,'Black 2'),
      aegislash:td76HistoricalStats(aegislash,'X').find(stat=>stat.stat.name==='defense').base_stat,
      gengar:historicalAbilities(gengar,'Y').map(row=>row.ability.name),
      mega:historicalTypes(mega,'X'),steel:[matchup('dark',['steel'],5),matchup('dark',['steel'],6)]};
    });
    assert.deepEqual(historical.fairy,['fairy']);
    assert.deepEqual(historical.beforeFairy,['normal']);
    assert.equal(historical.aegislash,150);
    assert.ok(historical.gengar.includes('levitate'));
    assert.deepEqual(historical.mega,['fire','dragon']);
    assert.deepEqual(historical.steel,[.5,1]);
    await page.locator('#dexTab').click();
    await page.locator('#dexGame').selectOption('X');
    await page.locator('#dexInput').fill('Masquerain');
    await page.locator('#dexResults').getByRole('button',{name:/Masquerain/i}).first().click();
    const encounter=page.locator('#dexResult .td77-acquisition-entry').filter({hasText:/Route 3 · Surf/}).first();
    await encounter.waitFor({state:'attached'});
    assert.match(await encounter.textContent(),/After badge 3.*Rumble Badge/s);
    assert.equal(await encounter.locator('button').count(),0);
    const safari=page.locator('#dexResult .td77-acquisition-entry').filter({hasText:/Friend Safari/}).first();
    await safari.waitFor({state:'attached'});
    assert.match(await safari.textContent(),/Postgame · Kiloude City · Requires a registered friend/);
    assert.equal(await safari.locator('button').count(),0);
    const steelix=await page.evaluate(async()=>{
     const pack=await window.takDexDB74.encounter('Y');
     return window.takDexAcquisitionV77.lookup('Y','steelix',pack.entries[208]);
    });
    assert.equal(steelix.minLevel,20);
    assert.match(steelix.note,/Trade a Luvdisc/);
   }
   if(width===412){
    await page.locator('#moreTab').click();
    await page.locator('#openPlanner').click();
    await page.locator('#planGame').selectOption(game);
    await page.locator('#planMode').selectOption('gym');
    assert.equal(await page.locator('#planTrainer option').count(),8);
    await page.locator('#planTrainer').selectOption('Olympia');
    await page.locator('#td74EditorOpp > summary').click();
    const slot=page.locator('#planOpp > details').nth(2);
    await slot.locator('summary').waitFor();
    assert.match(await slot.locator('summary').textContent(),/Meowstic Female/);
    assert.equal(await slot.locator('[data-td2-level]').inputValue(),'48');
    await slot.locator('summary').click();
    assert.equal(await slot.locator('[data-move-index="0"][data-field="move"]').inputValue(),'Psychic');
    assert.ok((await slot.locator('[data-field="move"]').all()).length===4);
    const records=await page.evaluate(()=>Object.values(td61KalosGyms).flat().length);
    assert.equal(records,22);
    await page.locator('#planMode').selectOption('elite');
    assert.deepEqual(await page.locator('#planTrainer option').allTextContents(),['Malva','Wikstrom','Drasna','Siebold','Diantha']);
    await page.locator('[data-td14-trainer="Malva"]').click();
    const lead=page.locator('#planOpp > details').first();
    assert.match(await lead.locator('summary').textContent(),/Pyroar Female/);
    assert.equal(await lead.locator('[data-td2-level]').inputValue(),'63');
    assert.equal(await lead.locator('[data-field="move"][data-move-index="0"]').inputValue(),'Hyper Voice');
    const parties=await page.evaluate(async edition=>{
     const league=trainerPresetSet(edition,'elite');
     const data=td79TrainerRecord(edition,'elite','Malva','v1',league.Malva.v1[0],0);
     const hydrated=await loadPlannerPokemon(data.record,6,edition);
     const noivern=td79TrainerRecord(edition,'elite','Drasna','v1',league.Drasna.v1[3],3);
     const gardevoir=td79TrainerRecord(edition,'elite','Diantha','v1',league.Diantha.v1[5],5);
     return {count:Object.values(league).flatMap(t=>t.v1).length,form:hydrated.name,types:hydrated.types,
      ability:hydrated.selectedAbility,noivern:noivern.record.moves,gardevoir:(await loadPlannerPokemon(gardevoir.record,6,edition)).selectedAbility,
      mienfoo:td61KalosGyms.Korrina[0][2],jumpluff:td61KalosGyms.Ramos[0][4]};
    },game);
    assert.deepEqual(parties,{count:22,form:'Pyroar Female',types:['fire','normal'],ability:'rivalry',
     noivern:['air-slash','dragon-pulse','flamethrower','super-fang'],gardevoir:'trace',mienfoo:'inner-focus',jumpluff:['acrobatics','leech-seed','grass-knot']});
    await page.locator('#planMode').selectOption('story');
    assert.equal(await page.locator('#planTrainer option').count(),56);
    await page.locator('#planTrainer').selectOption('Lysandre · Secret HQ · final battle');
    const gyarados=page.locator('#planOpp > details').nth(3);
    assert.match(await gyarados.locator('summary').textContent(),/Gyarados/);
    assert.equal(await gyarados.locator('[data-field="item"]').inputValue(),'gyaradosite');
    await page.locator('#planTrainer').selectOption('Serena · Victory Road · Fennekin starter');
    assert.match(await page.locator('#planOpp').textContent(),/Greninja/);
   }
   await page.locator('#moreTab').click();
   await page.locator('#td68OpenMove').click();
   await page.getByRole('tab',{name:'TM / HM'}).click();
   await page.locator('#tmGame').selectOption(game);
   await page.locator('#tmMove option').first().waitFor({state:'attached'});
   await page.locator('#tmMoveSearch').fill(item);
   await page.locator('#tmMoveResults button').first().click();
   const guide=page.locator('#td65MachineGuide');
   await guide.locator('summary').click();
   const location=guide.locator('p b');
   assert.match(await location.innerText(),label);
   assert.equal(await guide.locator('[data-td74-tm-map]').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   assert.equal(await page.evaluate(()=>window.takDexAcquisitionV77.machineLocation('Sun','hm03')),null);
   if(width===412&&light){
    await page.waitForFunction(async()=>navigator.serviceWorker.controller&&(await caches.keys()).some(key=>/^takdex-v78\.0\.0-dev(?:6\.[123]|7\.1)\.\d+$/.test(key)));
    await page.context().setOffline(true);
    await page.reload();
    assert.match(await page.locator('meta[name="takdex-version"]').getAttribute('content'),/^V78 DEV(?:6\.[123]|7\.1)$/);
    assert.match(await page.evaluate(()=>window.takDexAcquisitionV77.machineLocation('Y','tm99')),/Valerie/);
   }
   await page.close();
   console.log(width,light?'light':'dark',game,item,'pass');
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
