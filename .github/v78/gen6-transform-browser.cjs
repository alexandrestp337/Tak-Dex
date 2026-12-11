const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18709/';
const baseline=process.env.TD_GEN6_TRANSFORM_BASELINE==='1';
const evidence=process.env.TD_GEN6_TRANSFORM_EVIDENCE;

async function screenshot(page,locator,name){
 if(evidence)await page.locator(locator).screenshot({path:evidence+'/'+name+'.jpg',quality:75,animations:'disabled'});
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of [360,412])for(const light of [false,true]){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   try{
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
    await page.goto(origin);
    await page.evaluate(async light=>{
     document.body.classList.toggle('light',light);
     const team={id:'gen6-r2',name:'Controlled movesets',game:'Y',
      saveLink:{progression:{badges:['Bug','Cliff','Rumble','Plant'],badgeCount:4}},pokemon:Array(6).fill(null)};
     const actor=async (g,id,move,item='',ability='')=>{
      const p=await td76QuickOpponent(String(id),g);
      const m=move?await api('move/'+move):null;
      return {...p,level:50,item,ability,moves:m?[{name:pretty(m.name),...moveGenerationData(m,gameGeneration(g),g)}]:[]};
     };
     const lucario=await actor('Y',448,'aura-sphere','lucarionite','inner-focus');
     const visualLucario={...lucario,moves:await Promise.all(['close-combat','flash-cannon','dragon-pulse','stone-edge'].map(async name=>{
      const m=await api('move/'+name);
      return {name:pretty(name),...moveGenerationData(m,6,'Y')};
     }))};
     const aggron=await actor('Y',306,null,'aggronite','sturdy');
     const gardevoir=await actor('Y',282,'moonblast','gardevoirite','trace');
     const garchomp=await actor('Y',445,'dragon-claw','','sand-veil');
     const hydreigon=await actor('Y',635,'dragon-pulse','','levitate');
     current=team;
     team.pokemon.splice(0,3,visualLucario,gardevoir,garchomp);
     window.gen6R2={team,actor,lucario,gardevoir,garchomp,hydreigon,aggron};
     activateMainPage(1);
     foe=aggron;
     showBattle();
    },light);
    const host=page.locator('#matchups');
    await page.locator('[data-td3-battle-slot="0"]').press('Enter');
    const own=host.locator('.td78-transform-side').first().locator('button');
    const opp=host.locator('.td78-transform-side').nth(1).locator('button');
    await host.locator('.td74-clash').waitFor();
    const tag=width+'-'+(light?'light':'dark');
    if(baseline){
     assert.equal(await own.count(),0);
     await screenshot(page,'#matchups .td74-clash',tag+'-single-v98');
     continue;
    }
    await own.waitFor();
    const metrics=await host.locator('.td78-transform-row').evaluate(row=>{
     const button=row.querySelector('button'),style=getComputedStyle(row),b=getComputedStyle(button);
     return {gap:style.columnGap,margin:style.marginTop,height:button.getBoundingClientRect().height,
      icon:button.querySelector('svg').getBoundingClientRect().width,
      pad:[b.paddingTop,b.paddingLeft],columns:Array.from(row.children,c=>c.getBoundingClientRect().width),
      overflow:document.documentElement.scrollWidth>innerWidth};
    });
    assert.deepEqual([metrics.gap,metrics.margin,metrics.height,metrics.icon,...metrics.pad],['8px','6px',32,19,'5px','7px']);
    assert.equal(metrics.columns[0],metrics.columns[1]);
    assert.equal(metrics.overflow,false);
    const protectedMoves=await host.locator('.td76-move-card').evaluateAll(els=>els.map(el=>[el.className,el.dataset.typeEffect,el.textContent]));
    await screenshot(page,'#matchups .td74-clash',tag+'-single-ready');
    await own.click();
    await host.getByText('Mega Lucario',{exact:true}).waitFor();
    assert.equal(await own.getAttribute('aria-pressed'),'true');
    assert.equal(await own.evaluate(el=>getComputedStyle(el).color),light?'rgb(170, 23, 57)':'rgb(255, 113, 131)');
    await opp.click();
    await host.getByText('Mega Aggron',{exact:true}).waitFor();
    await screenshot(page,'#matchups .td74-clash',tag+'-single-both');
    await own.click();
    await opp.click();
    assert.deepEqual(await host.locator('.td76-move-card').evaluateAll(els=>els.map(el=>[el.className,el.dataset.typeEffect,el.textContent])),protectedMoves);
    await own.click();
    await page.evaluate(()=>{foe=gen6R2.garchomp;showBattle();});
    await page.locator('[data-td3-battle-slot="0"]').press('Enter');
    await host.locator('.td78-mega-order[data-side="own"]').waitFor();
    await screenshot(page,'#matchups .td74-clash',tag+'-single-speed');
    await page.evaluate(()=>{foe=gen6R2.hydreigon;showBattle();});
    await page.locator('[data-td3-battle-slot="0"]').press('Enter');
    assert.equal(await own.getAttribute('aria-pressed'),'true');
    assert.equal(await opp.count(),0);
    await own.click();
    assert.equal(await own.getAttribute('aria-pressed'),'false');
    await page.locator('[data-td3-battle-slot="1"]').press('Enter');
    assert.match(await host.locator('.td76-move-card').innerText(),/Moonblast[\s\S]*6×[\s\S]*Score/);
    assert.equal(await page.evaluate(()=>td79TrainerRecord('Omega Ruby','story','Cave of Origin · Story encounter','v1',['groudon',45],0).record.knownBattleForm?.form),10078);
    const evidenceMultipliers=await page.evaluate(async ()=>{
     const {actor,gardevoir,garchomp,hydreigon,lucario}=gen6R2;
     const ttar=await actor('Y',248,'rock-slide');
     const aegislash=await actor('Y',681,'shadow-ball');
     const metagross=await actor('Y',376,'psychic');
     const sableye=await actor('Black 2',302,'shadow-ball');
     const bird=await actor('Y',663,'brave-bird','','gale-wings');
     const faster=await actor('Y',101,'thunderbolt');
     const stat=mon=>({...mon,battleStats:td74EntryStats(mon.baseStats,mon)});
     return [
      matchup(gardevoir.moves[0].type,hydreigon.types,6),
      matchup(garchomp.moves[0].type,gardevoir.types,6),
      matchup(lucario.moves[0].type,ttar.types,6),
      matchup(aegislash.moves[0].type,metagross.types,6),
      matchup(sableye.moves[0].type,metagross.types,5),
      takDexBattleOutcomes.orderChance(stat(bird),stat(faster),bird.moves[0],faster.moves[0],6),
     ];
    });
    assert.deepEqual(evidenceMultipliers,[4,0,4,2,1,1]);
    assert.deepEqual(await page.evaluate(()=>Promise.all([listNames('Y'),listNames('Y',true)]).then(([ordinary,dex])=>
     [ordinary.includes('lucario-mega'),dex.includes('lucario-mega'),ordinary.includes('rotom-wash')])),[false,true,true]);
    const rejected=await page.evaluate(async ()=>{
     const previous=foe;
     await td76ChooseQuickOpponent('lucario-mega',1,'Y');
     return foe===previous;
    });
    assert.equal(rejected,true);
    await page.evaluate(()=>{
     doubleMode=true;
     foe=gen6R2.garchomp;
     foe2=gen6R2.hydreigon;
     showBattle();
    });
    const double=host.locator('.td78-transform-double');
    await double.waitFor();
    assert.equal(await double.evaluate(el=>el.previousElementSibling.classList.contains('td-ux-recommended')&&el.nextElementSibling.classList.contains('td-ux-assignment')),true);
    await screenshot(page,'#matchups',tag+'-double');
    await page.evaluate(()=>{
     const {team}=gen6R2;
     teams.push(team);
     $('planGame').value='Y';
     $('planMode').value='elite';
     syncPlanner();
     $('planTeam').value=team.id;
     $('planTrainer').value='Diantha';
     loadPlannerRoster({force:true});
     importPlannerTeam();
     activateMainPage(4);
     $('planAnalyze').click();
    });
    const six=page.locator('#td74Focus');
    const sixOwn=six.locator('.td78-transform-side').first().locator('button');
    await page.locator('[data-td74-side="own"][data-td74-i="0"]').press('Enter');
    const diantha=page.locator('[data-td74-side="opp"]').getByText('Gardevoir',{exact:true});
    await diantha.click();
    await page.locator('[data-td74-side="own"][data-td74-i="0"]').press('Enter');
    await six.getByText('Mega Gardevoir',{exact:true}).waitFor();
    assert.equal(await six.locator('.td78-transform-status').innerText(),'Mega active');
    await sixOwn.click();
    await six.getByText('Mega Lucario',{exact:true}).waitFor();
    await page.locator('[data-td74-side="own"][data-td74-i="1"]').press('Enter');
    assert.equal(await sixOwn.innerText(),'Switch Mega');
    await screenshot(page,'#td74Focus .td74-clash',tag+'-six-switch');
    await sixOwn.click();
    await six.locator('.td77-duel-side-own').getByText('Mega Gardevoir',{exact:true}).waitFor();
    await page.locator('[data-td74-side="own"][data-td74-i="0"]').press('Enter');
    assert.equal(await sixOwn.innerText(),'Switch Mega');
    assert.equal(await six.locator('.td77-duel-side-own strong').innerText(),'Lucario');
    await screenshot(page,'#td74Focus .td74-clash',tag+'-six-different');
    await page.evaluate(async ()=>{
     const {actor,team}=gen6R2;team.game='Omega Ruby';
     activateMainPage(1);doubleMode=false;
     team.pokemon.splice(0,3,await actor(team.game,383,'earthquake','red-orb','drought'),null,null);
     foe=await actor(team.game,382,'surf');showBattle();
    });
    const primal=host.getByRole('status').filter({hasText:'Primal active'});
    await primal.waitFor();
    assert.equal(await primal.getAttribute('title'),'Automatic Primal Reversion');
    assert.equal(await host.locator('.td78-transform-row button').count(),0);
    await screenshot(page,'#matchups .td74-clash',tag+'-primal');
    assert.deepEqual(errors,[]);
    console.log(tag,'Single, Double, 6v6, Primal, ordinary lookup, historical chart and priority');
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
