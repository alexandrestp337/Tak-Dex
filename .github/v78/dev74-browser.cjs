const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright-core');
const out=path.join(__dirname,'dev74-evidence');
const reference=fs.readFileSync(path.join(__dirname,'Tak-Dex_DEV7.4_Pokedex_Reference_R6.html'),'utf8');
const seed={id:'td74',name:'Black 2 team',game:'Black 2',pokemon:[{id:330,name:'flygon',level:45,types:['ground','dragon'],moves:[{name:'Sand Tomb'}]}]};
const css=el=>{const s=getComputedStyle(el);return {tag:el.tagName,appearance:s.appearance,width:el.offsetWidth,height:el.offsetHeight,left:s.paddingLeft,right:s.paddingRight,radius:s.borderRadius,font:s.fontSize,weight:s.fontWeight,fill:s.backgroundColor,after:getComputedStyle(el,'::after').content};};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,light] of [[360,false],[360,true],[412,false],[412,true],[1280,false]]){
   const c=await browser.newContext({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block'});
   const name=width+'-'+(light?'light':'dark'),page=await c.newPage();
   if(process.argv[2])await c.route(/pokeapi\.co\/api\/v2\/(pokemon-species|evolution-chain)\/(flygon|magnemite|froakie|166|34|339)\/?$/,route=>route.fulfill({path:path.join(process.argv[2],new URL(route.request().url()).pathname.split('/').filter(Boolean).at(-1)+'.json'),contentType:'application/json'}));
   page.setDefaultTimeout(12000);
   const shot=(el,key)=>el.screenshot({path:path.join(out,name+'-'+key+'.png')});
   await page.addInitScript(({seed,light})=>{
    if(!localStorage.getItem('takdex-v78-state-v1'))localStorage.setItem('poketact-teams',JSON.stringify([seed]));
    localStorage.setItem('takdex-v71-active-team',seed.id);
    document.addEventListener('DOMContentLoaded',()=>document.body.classList.toggle('light',light),{once:true});
   },{seed,light});
   async function controls(port,prefix){
    await page.goto('http://127.0.0.1:'+port+'/');
    await page.locator('#battleTab').click();
    const battle=page.locator('#td681BattleTeam');
    await battle.selectOption(seed.id);
    await shot(battle,prefix+'-battle');
    const expected=await battle.evaluate(css);
    await page.locator('#teamsTab').click();
    const launch=page.locator('[data-td41-team-plan="'+seed.id+'"]');
    if(!await launch.isVisible())await page.locator('[data-td71-toggle="'+seed.id+'"]').click();
    await launch.click();
    const deadline=page.locator('#td72Deadline');
    await shot(deadline,prefix+'-deadline');
    const actual=await deadline.evaluate(css);
    return {expected,actual};
   }
   const before=await controls(8935,'before');
   const after=await controls(8936,'after');
   assert.deepEqual(after.expected,before.expected);
   assert.deepEqual(after.actual,before.actual);
   assert.equal(after.actual.tag,'BUTTON');
   assert.equal(after.expected.tag,'SELECT');
   const activate=locator=>width<500?locator.tap():locator.click();
   await activate(page.locator('#td72Deadline'));
   const dialog=page.locator('#td72DeadlineDialog');
   await dialog.locator('[aria-pressed=true]').waitFor();
   await shot(dialog,'deadline-menu');
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'detached'});
   assert.equal(await page.locator('#td72Deadline').evaluate(el=>el===document.activeElement),true);
   const dex=(species,game,id)=>page.evaluate(args=>takDexBattleNavigationV73.showDex(args.species,'dex',{game:args.game,id:args.id}),{species,game,id});
   await dex('flygon','Black 2',330);
   const learn=page.locator('[data-dex-section=learnset]');
   await learn.waitFor();
   if(await learn.getAttribute('open')===null)await learn.locator(':scope > summary').click();
   const rows=learn.locator('.td681-learn-row');
   const reminder=move=>rows.filter({has:page.locator('[data-td68-move="'+move+'"]')}).locator('.td74-dex-method').first();
   const flygon=await page.locator('#dexResult .td71-dex-hero').innerText();
   assert.match(flygon,/Black 2 · #330/);
   for(const move of ['feint-attack','sand-attack','sand-tomb','sonic-boom'])assert.equal(await reminder(move).getAttribute('open'),null);
   const first=reminder('feint-attack');
   const second=reminder('sand-tomb');
   await shot(first.locator('..'),'reminder-closed');
   await first.locator('summary').click();
   await second.locator('summary').click();
   assert.notEqual(await first.getAttribute('open'),null);
   await second.locator('summary').click();
   assert.equal(await second.getAttribute('open'),null);
   const chevron=await first.locator('summary').evaluate(el=>({
    generated:el.querySelectorAll('.td71-chevron').length,inline:el.querySelectorAll('.td74-method-chevron').length,
    size:parseFloat(getComputedStyle(el.firstElementChild).width),font:parseFloat(getComputedStyle(el).fontSize),
    gap:parseFloat(getComputedStyle(el).gap),rotation:getComputedStyle(el.firstElementChild).transform
   }));
   assert.equal(chevron.generated,0);assert.equal(chevron.inline,1);
   assert.ok(Math.abs(chevron.size-chevron.font*.5)<.1);
   assert.match(chevron.rotation,/^matrix\(0.707107, 0.707107/);
   await shot(first.locator('..'),'reminder-open');
   const map=first.getByRole('button',{name:/Pokémon World Tournament/});
   await activate(map);await page.locator('#mapsPage').waitFor();
   await activate(page.locator('#backMaps'));await first.locator('summary').waitFor();
   await activate(rows.locator('[data-td68-move=feint-attack]').first());
   const acquisition=page.locator('#td68MoveResult details.card');
   await acquisition.locator(':scope > summary').getByText('Where to get Feint Attack').click();
   await acquisition.getByText(/Black 2 · Move Reminder/).waitFor();
   assert.equal(await acquisition.locator('details').count(),0);
   await page.evaluate(()=>takDexMoveV68.open('ice-punch','dex','Black 2'));
   await acquisition.locator(':scope > summary').getByText('Where to get Ice Punch').click();
   await acquisition.getByText(/10 Red Shards/).waitFor();
   assert.equal(await acquisition.locator('details').count(),0);
   await acquisition.evaluate(el=>el.scrollIntoView({block:'center'}));
   assert.equal(await acquisition.locator(':scope > summary > .td71-chevron').count(),1);
   await shot(acquisition,'checker-tutor');
   await page.evaluate(()=>takDexMoveV68.open('hidden-power','dex','Black 2'));
   await page.locator('.td68-effect').getByText('Type and power are determined by the Pokémon’s IVs.',{exact:true}).waitFor();
   assert.match(await page.locator('.td68-current').innerText(),/Black 2/);
   await dex('flygon','Black 2',330);
   const advisor=page.locator('#td62SmartMoves');
   await advisor.waitFor();
   if(await advisor.getAttribute('open')===null)await advisor.locator(':scope > summary').click();
   const tutor=advisor.locator('.td74-dex-method').filter({has:page.getByText('Move Tutor',{exact:true})}).first();
   await tutor.locator('summary').click();
   assert.equal(await tutor.locator('.td71-chevron').count(),0);
   await shot(tutor,'dex-tutor');
   await dex('magnemite','Black 2',81);
   await learn.waitFor();
   if(await learn.getAttribute('open')===null)await learn.locator(':scope > summary').click();
   await learn.locator('[data-td68-move=sonic-boom]').first().waitFor();
   await dex('froakie','X',656);
   const encounter=page.locator('#td56DexEncounters');
   await encounter.waitFor();
   if(await encounter.getAttribute('open')===null)await encounter.locator(':scope > summary').click();
   const egg=encounter.locator('.td74-dex-method').filter({hasText:'Egg move · Camouflage'});
   await egg.locator('summary').click();
   await egg.getByText(/Stunfisk learns/).waitFor();
   await shot(egg,'egg');
   const ref=await c.newPage();await ref.setContent(reference);
   await ref.evaluate(light=>document.body.classList.toggle('light',light),light);
   await shot(ref.locator('.moves'),'reference');
   fs.writeFileSync(path.join(out,name+'-geometry.json'),JSON.stringify({before,after,chevron},null,2));
   await c.close();console.log(name,'passed');
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
