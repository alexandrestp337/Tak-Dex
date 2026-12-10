const {openSix}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const baseline=process.env.TD_SUPPRESSED_SCORE_BASELINE==='1';
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const future={name:'Future Sight',type:'psychic',power:100,accuracy:100,damageClass:'special'};
const air={name:'Air Slash',type:'flying',power:75,accuracy:95,damageClass:'special'};
const psychic={...future,name:'Psychic',power:90};
const winText=/Est\. (?:opponent )?win|Win forecast unavailable/i;
const fixture={
 own:[{name:'Espeon',id:196,level:35,types:['psychic'],battleStats:{hp:109,speed:95,'special-attack':111,'special-defense':100},moves:[future]}],
 opp:[{name:'Swanna',id:581,level:39,types:['water','flying'],battleStats:{hp:113,speed:86,'special-attack':98,'special-defense':65},heldItem:'Sitrus Berry',moves:[air]}],
 gen:5,game:'Black 2'
};

async function marlon(browser){
 const game='Black 2';
 // Synthetic stat offsets match the owner's damage observations. Let the app
 // load the actual Marlon preset, move metadata and stat/damage logic.
 const flygon={id:330,name:'flygon',level:61,shiny:true,ability:'levitate',item:'Lucky Egg',
  statAdjustments:{attack:25,'special-attack':28},
  moves:['dragon-pulse','earth-power','crunch','fly'].map(name=>({name}))};
 const id='marlon-fixture',value={id,name:id,game,pokemon:[flygon]};
 const page=await browser.newPage({viewport:{width:412,height:850},isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
 try{
  await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  await page.addInitScript(({id,value})=>{
   localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams:{[id]:{value,revision:1}},plans:{},links:{}}));
   localStorage.setItem('takdex-v71-active-team',id);
  },{id,value});
  await page.goto(origin);
  await openSix(page);
  await page.locator('#planMode').selectOption('gym');
  await page.locator('#planTrainer').selectOption('Marlon');
  const duel=page.locator('#td74Focus'), strip=page.locator('#td74OwnChips'), cards=duel.locator('.td76-move-card');
  const select=name=>page.locator('#td74OppChips').getByRole('button',{name,exact:true}).click();
  const waitMove=name=>duel.getByRole('button',{name,exact:true}).first().waitFor();
  const rows=async()=>cards.locator('.td76-move-link').allTextContents();
  await select('Carracosta');
  await waitMove('Earth Power');
  assert.match(await duel.innerText(),/Flygon[\s\S]*Levitate[\s\S]*Lv 61 · ✨[\s\S]*Lucky Egg[\s\S]*Carracosta[\s\S]*Sturdy[\s\S]*Lv 49/);
  assert.deepEqual(await rows(),['Earth Power','Scald','Dragon Pulse','Crunch','Crunch','Smack Down','Fly','Shell Smash']);
  for(const [i,damage,ko] of [[0,'210–248 HP · 147–173%',true],[2,'105–124 HP · 73–87%',true],
   [4,'39–47 HP · 27–33%',false],[6,'22–26 HP · 15–18%',false]]){
   const text=await cards.nth(i).innerText();
   assert.ok(text.includes(damage),text);
   assert.equal(text.includes('Guaranteed 2HKO'),ko);
  }
  assert.match(await cards.nth(0).getAttribute('class'),/td74-effect-safe/);
  assert.match(await cards.nth(6).getAttribute('class'),/td74-effect-danger/);
  assert.match(await cards.nth(6).innerText(),/Charges first/);
  assert.equal(await duel.locator('.td76-turn-order').innerText(),'Strikes first');
  assert.equal(await strip.locator('.td74-crowned').count(),1);
  assert.doesNotMatch(await duel.innerText(),winText);

  await select('Wailord');
  await waitMove('Bounce');
  assert.match(await duel.innerText(),/Wailord[\s\S]*Water Veil[\s\S]*Lv 49/);
  assert.deepEqual(await rows(),['Dragon Pulse','Scald','Earth Power','Rollout','Crunch','Bounce','Fly','Amnesia']);
  assert.equal(await duel.locator('.td76-turn-order').innerText(),'Faster at equal priority');
  assert.equal(await duel.locator('.td76-turn-order').getAttribute('data-side'),'own');
  assert.match(await strip.locator('.td74-crowned').getAttribute('title'),/Modeled replies only/);
  assert.match(await cards.nth(5).innerText(),/Est\. \d+–\d+ HP[\s\S]*Charges first/);
  assert.doesNotMatch(await duel.innerText(),winText);

  await select('Jellicent');
  await waitMove('Ominous Wind');
  assert.deepEqual(await rows(),['Crunch','Scald','Dragon Pulse','Brine','Earth Power','Ominous Wind','Fly','Recover']);
  assert.equal(await strip.locator('.td74-corner-rank').count(),1);
  assert.doesNotMatch(await strip.locator('.td74-crowned').getAttribute('title'),/Modeled replies only/);
  assert.doesNotMatch(await duel.innerText(),winText);
  await select('Carracosta');
  await waitMove('Smack Down');
  assert.equal((await rows())[0],'Earth Power');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),412);
  await page.locator('#planMode').selectOption('story');
  await page.locator('#planTrainer').selectOption('Ghetsis');
  await select('Hydreigon');
  await waitMove('Dragon Rush');
  assert.match(await duel.innerText(),/Hydreigon[\s\S]*Levitate[\s\S]*Lv 52[\s\S]*Life Orb/);
  assert.equal(await page.locator('#planOpp [data-td74-stat="speed"]').nth(5).inputValue(),'122');
  if(process.env.TD_BAT2_EVIDENCE)await duel.locator('.td75-duel-title').screenshot({path:process.env.TD_BAT2_EVIDENCE+'/ghetsis.jpg',quality:70,type:'jpeg'});
  await page.locator('#planTrainer').selectOption('Colress (Plasma Frigate)');
  await select('Klinklang');
  await waitMove('Gear Grind');
  assert.match(await duel.innerText(),/Klinklang[\s\S]*Plus[\s\S]*Lv 52[\s\S]*Air Balloon/);
  const earth=cards.filter({has:page.getByRole('button',{name:'Earth Power',exact:true})});
  assert.match(await earth.innerText(),/Immune[\s\S]*Air Balloon/);
  if(process.env.TD_BAT2_EVIDENCE)await earth.screenshot({path:process.env.TD_BAT2_EVIDENCE+'/colress.jpg',quality:70,type:'jpeg'});
  assert.equal(await page.locator('#planTrainer option[value="Colress (Route 4)"]').count(),1);
  assert.equal(await page.locator('#planTrainer option[value="Colress (P2 Laboratory)"]').count(),1);
  console.log('Black 2 Marlon damage, Ghetsis Hydreigon Speed 122, and Colress level/item/move/Ground immunity passed');
 }finally{await page.close();}
}

async function trainerCatalog(browser){
 for(const [game,width,light] of [['Black',360,false],['White',412,true],['Black 2',412,false],['White 2',360,true]]){
  const id='trainer-audit',value={id,name:id,game,pokemon:[{id:330,name:'flygon',level:61,moves:[{name:'earth-power'}]}]};
  const page=await browser.newPage({viewport:{width,height:850},isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
  try{
   await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await page.addInitScript(({id,value,light})=>{
    localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams:{[id]:{value,revision:1}},plans:{},links:{}}));
    localStorage.setItem('takdex-v71-active-team',id);
    localStorage.setItem('poketact-light',String(light));
   },{id,value,light});
   await page.goto(origin);
   await openSix(page);
   const trainer=page.locator('#planTrainer'),mode=page.locator('#planMode');
   const focus=page.locator('#td74Focus'),chips=page.locator('#td74OppChips');
   const speed=page.locator('#planOpp [data-td74-stat="speed"]').first();
   const sequel=game.endsWith('2');
   await mode.selectOption('story');
   if(!sequel){
    await trainer.selectOption('N (N’s Castle — '+game+')');
    const legend=game==='Black'?'Zekrom':'Reshiram';
    await chips.getByRole('button',{name:legend,exact:true}).click();
    await focus.getByRole('button',{name:game==='Black'?'Fusion Bolt':'Fusion Flare',exact:true}).waitFor();
    assert.equal(await speed.inputValue(),game==='Black'?'125':'114');
   }else{
    await mode.selectOption('elite');
    await trainer.selectOption('Iris');
    await page.locator('#planVersion').selectOption('v4');
    await chips.getByRole('button',{name:'Hydreigon',exact:true}).waitFor();
    assert.match(await page.locator('#eliteNote').innerText(),/stats use underlying levels/);
   }
   await mode.selectOption('story');
   const ordinary=sequel?'Youngster Terrell (Route 20)':'Youngster Jimmy (Route 2)';
   assert.equal(await trainer.locator('option').filter({hasText:ordinary}).count(),0);
   const retained=sequel?'Colress (Plasma Frigate)':'N (N’s Castle — '+game+')';
   await trainer.selectOption(retained);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   await page.reload();
   await openSix(page);
   assert.equal(await mode.inputValue(),'story');
   assert.equal(await trainer.inputValue(),retained);
   console.log(game+' trainer scope, rendered stats, and persisted Story preset passed');
  }finally{await page.close();}
 }
}

async function gen503Battle(browser){
 for(const light of [false,true]){
  const page=await browser.newPage({viewport:{width:412,height:850},isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'});
  try{
   await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
   await page.addInitScript(light=>localStorage.setItem('poketact-light',String(light)),light);
   await page.goto(origin);
   await openSix(page);
   await page.evaluate(async()=>{
    const load=async names=>Promise.all(names.map(async key=>({...moveGenerationData(await api('move/'+key),5,'Black 2'),name:pretty(key)})));
    const payload=(a,d)=>{
     document.getElementById('planGame').value='Black 2';
     plannerOwn=[a];plannerOpp=[d];
     window.dispatchEvent(new CustomEvent('td74:plan-results',{detail:{own:[a],opp:[d],gen:5,game:'Black 2'}}));
    };
    const battleStats=(hp,speed,attack,defense)=>({hp,speed,attack,defense});
    const [a,d]=await Promise.all([load(['dragon-claw','dual-chop']),load(['dual-chop','dragon-claw'])]);
    payload({id:330,name:'Flygon',level:61,types:['ground','dragon'],moves:a,battleStats:battleStats(145,132,180,83)},
     {id:612,name:'Haxorus',level:59,types:['dragon'],moves:d,heldItem:'Focus Sash',battleStats:battleStats(152,130,220,100)});
   });
   const host=page.locator('#td74Focus');
   const duel=()=>host.locator('.td76-move-card').filter({has:page.getByRole('button',{name:'Dual Chop',exact:true})});
   await duel().first().waitFor({timeout:6000});
   const text=await duel().allInnerTexts();
   assert.equal(text.length,2);
   assert.ok(text.every(card=>card.includes('2 hits per use')&&card.includes('Est.')),JSON.stringify(text));
   assert.ok(text.some(card=>card.includes('OHKO chance: 90%')),JSON.stringify(text));
   const claw=host.locator('.td76-move-card').filter({has:page.getByRole('button',{name:'Dragon Claw',exact:true})});
   assert.ok((await claw.allInnerTexts()).some(card=>card.includes('Focus Sash prevents a KO at full HP')));
   await page.evaluate(async()=>{
    const load=async names=>Promise.all(names.map(async key=>({...moveGenerationData(await api('move/'+key),5,'Black 2'),name:pretty(key)})));
    const [a,d]=await Promise.all([load(['brick-break']),load(['aerial-ace','fake-out','night-slash'])]);
    const own={id:500,name:'Emboar',level:60,types:['fire','fighting'],moves:a,battleStats:{hp:217,speed:93,attack:189,defense:105}};
    const opp={id:510,name:'Liepard',level:56,types:['dark'],moves:d,battleStats:{hp:151,speed:137,attack:114,defense:67}};
    plannerOwn=[own];plannerOpp=[opp];
    window.dispatchEvent(new CustomEvent('td74:plan-results',{detail:{own:[own],opp:[opp],gen:5,game:'Black 2'}}));
   });
   const brick=host.locator('.td76-move-card').filter({has:page.getByRole('button',{name:'Brick Break',exact:true})});
   assert.match(await brick.innerText(),/Est\. /);
   assert.doesNotMatch(await brick.innerText(),/KO’d before attacking/);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),412);
   console.log('412 '+(light?'light':'dark')+' · rendered multi-hit ranges/labels and nonlethal Fake Out warning protection');
  }finally{await page.close();}
 }
}

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  if(process.env.TD_GEN503_BATTLE_ONLY==='1'){await gen503Battle(browser);return;}
  if(process.env.TD_GEN502_ONLY==='1'){await trainerCatalog(browser);return;}
  for(const width of [360,412,1280])for(const light of [false,true]){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.addInitScript(light=>localStorage.setItem('poketact-light',String(light)),light);
    await page.goto(origin);
    await openSix(page);
    await page.evaluate(fixture=>{
     document.getElementById('planGame').value=fixture.game;
     plannerOwn=fixture.own;
     plannerOpp=fixture.opp;
     window.dispatchEvent(new CustomEvent('td74:plan-results',{detail:fixture}));
    },fixture);
    const duel=page.locator('#td74Focus'), delayed=duel.locator('article.td76-move-card').filter({hasText:'Future Sight'});
    if(!baseline)await delayed.locator('.td76-move-expand').click();
    assert.match(await delayed.innerText(),/PWR 100 · ACC 100%/);
    assert.match(await delayed.innerText(),/70–84 HP · 62–74%/);
    assert.match(await delayed.innerText(),/Hits on turn 3/);
    assert.doesNotMatch(await duel.innerText(),winText);
    assert.equal(await duel.locator('.td76-turn-order').innerText(),'Faster at equal priority');
    assert.doesNotMatch(await delayed.innerText(),/Guaranteed|2HKO|100% win/);
    assert.equal(await page.locator('#td74OwnChips .td74-crowned').count(),0);
    assert.match(await duel.locator('article.td76-move-card').filter({hasText:'Air Slash'}).innerText(),/30–36%/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    await page.evaluate(({fixture,psychic})=>{
     const own=[{...fixture.own[0],moves:[...fixture.own[0].moves,psychic]}];
     plannerOwn=own;
     window.dispatchEvent(new CustomEvent('td74:plan-results',{detail:{...fixture,own}}));
    },{fixture,psychic});
    assert.equal(await page.locator('#td74OwnChips .td74-crowned').count(),1);
    assert.equal(await duel.locator('.td76-move-link').first().textContent(),'Psychic');
    await page.evaluate(async()=>{
     const moves=await Promise.all(['fly','crunch','hyper-beam','revenge','screech','endeavor'].map(async name=>
      ({...moveGenerationData(await api('move/'+name),5,'Black 2'),name:pretty(name)})));
     current={id:'score-test',game:'Black 2',pokemon:[{
      id:330,name:'Flygon',types:['ground','dragon'],baseStats:{attack:100,'special-attack':80},moves
     }]};
     foe={id:640,name:'Virizion',types:['grass','fighting'],heldItem:'Sitrus Berry',
      baseStats:{defense:72,'special-defense':129},moves:[]};
     $('plannerPage').hidden=true;$('battlePage').hidden=false;
     showBattle();
    });
    const matchups=page.locator('#matchups'),card=name=>matchups.locator('.td76-move-card').filter({has:page.getByRole('button',{name,exact:true})});
    const score=async(name,value)=>assert.equal(await card(name).locator('.td76-move-score').innerText(),'Score '+value);
    const factor=Math.sqrt((100+30)/(72+30));
    await score('Fly',baseline?'—':Math.round(90*.95*4*factor/2));
    if(!baseline)await card('Fly').locator('.td76-move-expand').click();
    assert.match(await card('Fly').innerText(),/PWR 90 · ACC 95%.*Charges first/s);
    await score('Crunch',Math.round(80*.5*factor));
    await score('Hyper Beam',baseline?'—':Math.round(150*.9*Math.sqrt((80+30)/(129+30))/2));
    assert.match(await card('Hyper Beam').innerText(),/Recharge after hit/);
    await score('Revenge',Math.round(60*factor)+'–'+Math.round(120*factor));
    assert.match(await card('Revenge').innerText(),/damage received/);
    await score('Endeavor','—');await score('Screech','—');
    assert.equal(await matchups.locator('.td76-move-link').first().innerText(),'Revenge');
    assert.doesNotMatch(await matchups.innerText(),winText);
    assert.equal(await page.locator('#td76BattleStrip .td74-crowned').count(),1);
    assert.equal(await page.evaluate(()=>analyze(current.pokemon[0],foe,5).best.name),'Revenge');
    if(process.env.TD_BATTLE_EVIDENCE&&width===360&&!light)
     await card('Fly').screenshot({path:process.env.TD_BATTLE_EVIDENCE});

    await page.evaluate(baseline=>{
     if(!baseline)current.pokemon.push({...current.pokemon[0],id:445,name:'Garchomp'});
     doubleMode=true;foe2={...foe,name:'Second Virizion'};showBattle();
    },baseline);
    if(baseline)await matchups.locator('.expand-details > summary').click();
    else for(const summary of await matchups.locator('.td-ux-assignment summary').all())await summary.click();
    assert.deepEqual(await card('Fly').locator('.td76-move-score').allTextContents(),
     Array(baseline?2:4).fill('Score '+(baseline?'—':Math.round(90*.95*4*factor/2))));
    assert.doesNotMatch(await matchups.innerText(),winText);
    await page.evaluate(baseline=>{doubleMode=false;foe2=null;if(!baseline)current.pokemon.pop();},baseline);

    await page.evaluate(async()=>{
     const fly={...moveGenerationData(await api('move/fly'),3,'Emerald'),name:'Fly'};
     current.game='Emerald';current.pokemon[0].moves=[fly];
     showBattle();
    });
    await score('Fly',baseline?'—':Math.round(70*.95*4*factor/2));
    if(!baseline&&!await card('Fly').locator('.td76-move-spec').isVisible())await card('Fly').locator('.td76-move-expand').click();
    assert.match(await card('Fly').innerText(),/PWR 70 · ACC 95%.*Charges first/s);
    assert.equal(await page.locator('#td76BattleStrip .td74-crowned').count(),0);

    await page.evaluate(({fixture,future})=>{
     current={id:'delayed-score',game:'Black 2',pokemon:[{...fixture.own[0],baseStats:{'special-attack':130},moves:[future]}]};
     foe={...fixture.opp[0],baseStats:{'special-defense':63},moves:[]};
     showBattle();
    },{fixture,future});
    await score('Future Sight',baseline?'—':Math.round(100*1.5*Math.sqrt((130+30)/(63+30))));
    assert.match(await card('Future Sight').innerText(),/Hits on turn 3/);
    assert.equal(await page.locator('#td76BattleStrip .td74-crowned').count(),0);
    console.log(width,light?'light':'dark',baseline?'baseline suppression reproduced':'Battle scores and tactical controls passed');
   }finally{await page.close();}
  }
  if(!baseline){await marlon(browser);await trainerCatalog(browser);await gen503Battle(browser);}
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
