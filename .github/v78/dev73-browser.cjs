const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright-core');
const root='http://127.0.0.1:8934/';
const evidence=path.join(__dirname,'dev73-evidence');
const reference=fs.readFileSync(path.join(__dirname,'Tak-Dex_DEV7.3_Acquisition_Reference_R6.html'),'utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,light] of [[360,false],[360,true],[412,false],[412,true],[1280,false]]){
   const c=await browser.newContext({viewport:{width,height:820},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block'});
   const page=await c.newPage(),label=width+'-'+(light?'light':'dark');
   await page.goto(root);
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   const shot=(el,name)=>el.screenshot({path:path.join(evidence,label+'-'+name+'.png')});
   await page.locator('#battleTab').click();
   const battle=page.locator('#td681BattleTeam');
   const geom=await battle.evaluate(el=>{const s=getComputedStyle(el);return {height:el.getBoundingClientRect().height,fill:s.backgroundColor,font:s.fontSize,weight:s.fontWeight,radius:s.borderRadius};});
   await page.locator('#moreTab').click();await page.locator('#td59OpenOffline').click();
   const game=page.locator('#td59Game');
   await (width<500?game.tap():game.click());
   const dialog=page.locator('#td73SelectDialog');
   await dialog.locator('[data-value="Sapphire"]').waitFor();
   await shot(dialog,'offline-menu');
   await dialog.locator('[data-value="Sapphire"]').click();
   assert.equal(await game.inputValue(),'Sapphire');
   await game.press('Space');
   await dialog.locator('[data-value="Sapphire"][aria-pressed="true"]').waitFor();
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'detached'});
   assert.equal(await game.evaluate(el=>el===document.activeElement),true);
   const open=(move,game,context,species)=>page.evaluate(args=>takDexMoveV68.open(...args),[move,'dex',game,context,species]);
   await open('hidden-power','Black 2');
   await page.locator('#td68MoveResult .td68-effect').getByText('Type and power are determined by the Pokémon’s IVs.',{exact:true}).waitFor();
   assert.match(await page.locator('.td68-current').innerText(),/Black 2/);
   await open('hidden-power','X');
   await page.locator('#td68MoveResult .td68-effect').getByText('Type is determined by the Pokémon’s IVs. Power is 60.',{exact:true}).waitFor();
   const outer=page.locator('#td68MoveResult details.card');
   const inner=outer.locator('.td73-move-method');
   async function method(move,game,context,species,name){
    await open(move,game,context,species);
    await outer.getByText(new RegExp('Where to get '+move,'i')).waitFor();
    await outer.locator(':scope > summary').click();
    const row=inner.filter({has:page.locator('summary').getByText(name,{exact:true})}).first();
    await row.locator('summary').waitFor();
    assert.equal(await row.getAttribute('open'),null);
    return row;
   }
   let row=await method('Feint Attack','Black 2',await page.evaluate(()=>takDexAcquisitionV77.moveReminder('Black 2').text),'flygon','Move Reminder');
   await shot(row,'reminder-closed');
   await row.locator('summary').click();
   await row.getByRole('button',{name:/Pokémon World Tournament/}).waitFor();
   await shot(row,'reminder-open');
   const measure=el=>{const span=el.querySelector('span'),s=getComputedStyle(span),sum=getComputedStyle(el);
    return {font:parseFloat(sum.fontSize),icon:parseFloat(s.width),stroke:parseFloat(s.borderRightWidth),gap:parseFloat(sum.gap),rotation:s.transform};};
   const actual=await row.locator('summary').evaluate(measure);
   assert.ok(Math.abs(actual.icon-actual.font*.5)<.1);
   assert.ok(Math.abs(actual.gap-actual.font*.375)<.1);
   assert.ok(Math.abs(actual.stroke-actual.font*.125)<1);
   const ref=await c.newPage();await ref.setContent(reference);await ref.evaluate(light=>document.body.classList.toggle('light',light),light);
   await ref.locator('article summary,.move summary').first().click();
   await ref.locator('.move details').first().waitFor();
   await ref.waitForFunction(()=>getComputedStyle(document.querySelector('.chevron')).transform.startsWith('matrix(0.707107, 0.707107'));
   const approval=await ref.locator('.move summary').first().evaluate(measure);
   await shot(ref.locator('.moves'),'R6-reference');await ref.close();
   fs.writeFileSync(path.join(evidence,label+'-geometry.json'),JSON.stringify({geom,actual,approval},null,2));
   row=await method('Camouflage','X','','froakie','Egg move');
   await row.locator('summary').click();await row.getByText(/compatible male Stunfisk/).waitFor();await shot(row,'egg');
   row=await method('Ice Punch','Black 2','','','Move Tutor');
   await row.locator('summary').click();await row.getByText(/Cost:/).waitFor();await shot(row,'tutor');
   await c.close();
   console.log(label,'passed');
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
