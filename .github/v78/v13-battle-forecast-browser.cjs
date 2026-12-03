const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const baseline=process.env.TD_SUPPRESSED_SCORE_BASELINE==='1';
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const future={name:'Future Sight',type:'psychic',power:100,accuracy:100,damageClass:'special'};
const air={name:'Air Slash',type:'flying',power:75,accuracy:95,damageClass:'special'};
const psychic={...future,name:'Psychic',power:90};
const fixture={
 own:[{name:'Espeon',id:196,level:35,types:['psychic'],battleStats:{hp:109,speed:95,'special-attack':111,'special-defense':100},moves:[future]}],
 opp:[{name:'Swanna',id:581,level:39,types:['water','flying'],battleStats:{hp:113,speed:86,'special-attack':98,'special-defense':65},heldItem:'Sitrus Berry',moves:[air]}],
 gen:5,game:'Black 2'
};

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of [360,412,1280])for(const light of [false,true]){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.addInitScript(light=>localStorage.setItem('poketact-light',String(light)),light);
    await page.goto(origin);
    await page.locator('#moreTab').click();
    await page.locator('#openPlanner').click();
    await page.evaluate(fixture=>{
     document.getElementById('planGame').value=fixture.game;
     plannerOwn=fixture.own;
     plannerOpp=fixture.opp;
     window.dispatchEvent(new CustomEvent('td74:plan-results',{detail:fixture}));
    },fixture);
    const duel=page.locator('#td74Focus'), delayed=duel.locator('article.td76-move-card').filter({hasText:'Future Sight'});
    assert.match(await delayed.innerText(),/PWR 100 · ACC 100%/);
    assert.match(await delayed.innerText(),/70–84 HP · 62–74%/);
    assert.match(await delayed.innerText(),/Hits on turn 3/);
    assert.match(await delayed.innerText(),/Est. win —/);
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
    await score('Fly',baseline?'—':Math.round(90*.95*2*factor/2));
    assert.match(await card('Fly').innerText(),/PWR 90 · ACC 95%.*Charges first/s);
    await score('Crunch',Math.round(80*.5*factor));
    await score('Hyper Beam',baseline?'—':Math.round(150*.9*Math.sqrt((80+30)/(129+30))/2));
    assert.match(await card('Hyper Beam').innerText(),/Recharge after hit/);
    await score('Revenge',Math.round(60*factor)+'–'+Math.round(120*factor));
    assert.match(await card('Revenge').innerText(),/damage received/);
    await score('Endeavor','—');await score('Screech','—');
    assert.equal(await matchups.locator('.td76-move-link').first().innerText(),'Revenge');
    assert.equal(await page.locator('#td76BattleStrip .td74-crowned').count(),1);
    assert.equal(await page.evaluate(()=>analyze(current.pokemon[0],foe,5).best.name),'Revenge');
    if(process.env.TD_BATTLE_EVIDENCE&&width===360&&!light)
     await card('Fly').screenshot({path:process.env.TD_BATTLE_EVIDENCE});

    await page.evaluate(()=>{doubleMode=true;foe2={...foe,name:'Second Virizion'};showBattle();});
    await matchups.locator('.expand-details > summary').click();
    assert.deepEqual(await card('Fly').locator('.td76-move-score').allTextContents(),
     Array(2).fill('Score '+(baseline?'—':Math.round(90*.95*2*factor/2))));
    await page.evaluate(()=>{doubleMode=false;foe2=null;});

    await page.evaluate(async()=>{
     const fly={...moveGenerationData(await api('move/fly'),3,'Emerald'),name:'Fly'};
     current.game='Emerald';current.pokemon[0].moves=[fly];
     showBattle();
    });
    await score('Fly',baseline?'—':Math.round(70*.95*2*factor/2));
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
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
