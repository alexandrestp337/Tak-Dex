const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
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
    const regular=await page.evaluate(({fixture,future})=>{
     const p={...fixture.own[0],baseStats:{'special-attack':130},moves:[future]};
     const d={...fixture.opp[0],baseStats:{'special-defense':63},moves:[]};
     const report=analyze(p,d,5);
     const card=td76QuickMoveCards(p,d,5);
     return {best:report.best,card};
    },{fixture,future});
    assert.equal(regular.best,null);
    assert.match(regular.card,/Score —/);
    assert.match(regular.card,/Hits on turn 3/);
    console.log(width,light?'light':'dark','Future Sight damage-only, Air Slash range, alternate crown and regular Battle score passed');
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
