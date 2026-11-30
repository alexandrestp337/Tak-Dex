const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/';
const cases=[
 ['Delete this team?','This cannot be undone.','Delete',true],
 ['Remove this Pokémon from the team?','','Remove',true],
 ['Choose a valid game.','',null],
 ['Team imported','The team was imported with warnings.\nReview the saved moves and expanded plan. Creating a second team does not overwrite your first team.',null],
 ['Could not import team','Unable to read the selected file.',null],
 ['No evolution data found for this Pokémon in Black 2.','',null],
 ['Invalid selection','',null],
 ['Evolve Pignite into Emboar?','Level 36','Evolve'],
 ['Could not check evolution. Internet may be needed.','',null],
 ['Remove the Black 2 offline pack?','This removes its reference and encounter records.','Remove',true],
 ['Delete offline packs?','Remove the saved reference packs and downloaded encounters.','Delete',true],
 ['Delete Custom rival?','','Delete',true],
 ['Reset this plan to your current team?','','Reset',true],
 ['Use Arcanine · Lv. 40 · Party 1?','Reassign Arcanine to this party Pokémon. Your planned moves and locks stay in place.','Use Pokémon'],
 ['Use Growlithe from party slot 2?','This family already has more than one Pokémon in the party.','Use Pokémon'],
 ['Remove Growlithe from During game?','Your Final plan will stay in place.','Remove',true],
 ['Remove Arcanine from Final?','Your During game plan will stay in place.','Remove',true],
 ['Add Water Pulse?','Psyduck','Apply'],
 ['Replace Bite with Crunch?','Patrat\nCoverage lost against a later opponent.','Apply'],
 ['Clear Flame Wheel?','This clears the move from the During game slot.','Clear',true],
 ['Clear Flare Blitz?','This clears the move from the Final slot.','Clear',true],
 ['Keep Flame Wheel?','','Keep'],
 ['Replace Flare Blitz with Flame Wheel?','','Keep'],
 ['Thunderbolt → Agility','Removes this Pokémon’s last Electric STAB attack\nLower reliable offensive value','Replace'],
 ['Replace this locked Pokémon?','','Replace'],
 ['Reset During game moveset?','This clears the planned moves for this stage.','Reset',true],
 ['Reset Final moveset?','This clears the planned moves for this stage.','Reset',true],
 ['Reset stats?','','Reset',true]
];
const requestedWidth=Number(process.env.WIDTH);
const requestedTheme=process.env.THEME;
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const width of requestedWidth?[requestedWidth]:[360,412,1280])for(const theme of requestedTheme?[requestedTheme]:['dark','light']){
  const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block'});
  try{
   await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await page.addInitScript(light=>localStorage.setItem('poketact-light',String(light)),theme==='light');
   await page.goto(origin);
   const trigger=page.locator('#addTeam'),dialog=page.locator('#td78Confirmation');
   for(const params of cases){
    await trigger.focus();
    await page.evaluate(params=>{
     window.confirmationResult=undefined;
     td78Confirmation(...params).then(result=>{window.confirmationResult=result;});
    },params);
    await dialog.waitFor();
    const details=await dialog.evaluate(el=>{
     const geometry=el=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el);return [b.x,b.y,b.width,b.height,s.padding,s.borderRadius,s.outlineWidth,s.outlineStyle];};
     return {dialog:geometry(el),buttons:[...el.querySelectorAll('button')].map(geometry),focused:document.activeElement?.tagName,
      text:el.querySelector('p')?.textContent.trim(),scroll:el.scrollWidth,client:el.clientWidth};
    });
    const [title,text,action]=params;
    assert.equal(await dialog.locator('h3').textContent(),title);
    assert.equal(details.text||'',text);
    assert.ok(details.dialog[0]>=0&&details.dialog[2]<=width&&details.scroll<=details.client);
    assert.equal(details.dialog[5],'15px');
    for(const b of details.buttons){assert.equal(b[3],28);assert.equal(b[5],'6px');}
    if(action){
     assert.equal(details.focused,'DIALOG');
     assert.equal(details.buttons.length,2);
     assert.equal(details.buttons[0][2],details.buttons[1][2]);
     await page.keyboard.press('Tab');
     assert.equal(await dialog.locator('[value=cancel]').evaluate(el=>el.matches(':focus-visible')),true);
     await page.keyboard.press('Escape');
     await dialog.waitFor({state:'detached'});
     assert.equal(await page.evaluate(()=>window.confirmationResult),false);
     assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
     await page.evaluate(params=>{td78Confirmation(...params).then(result=>{window.confirmationResult=result;});},params);
    }
    const accept=dialog.locator('[value=accept]');
    if(width<500)await accept.tap();else await accept.click();
    await dialog.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>window.confirmationResult),true);
    assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
    console.log(JSON.stringify({width,theme,title,...details}));
   }
  }finally{await page.close();}
 }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
