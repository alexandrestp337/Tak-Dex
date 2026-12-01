const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');

const url=process.argv[2]||'http://127.0.0.1:8930/';
const reference=fs.readFileSync(process.argv[3],'utf8');
const evidence=process.argv[4];
const stateKey='takdex-v78-state-v1';
const fixture=(sequence,level=4,other=511,badges=3)=>makeSave(23,sequence,level,{mask:badges},[
 {species:504,pid:504,level,move:43,ability:51,item:234},
 {species:other,pid:511,level:7,move:10,ability:65,item:0}
]);
async function sync(page,sequence,level=4,other=511,badges=3){
 return page.evaluate(bytes=>takDexSaveSync.synchronize({teamId:'patrat',bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),linked:true}),
  fixture(sequence,level,other,badges).toString('base64'));
}
const stored=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).teams.patrat.value.pokemon[0],stateKey);
async function openBuilder(page){
 const slot=page.locator('[data-td74-builder-team="patrat"][data-td74-builder-slot="0"]');
 if(!await slot.isVisible())await page.locator('[data-td71-toggle="patrat"]').click();
 if(await slot.getAttribute('aria-expanded')!=='true')await slot.click();
 await page.locator('#td77BuilderLevel').waitFor({state:'attached'});
 await page.waitForFunction(()=>!document.querySelector('#savePoke').disabled);
}
async function modifyStats(page){
 const pane=page.locator('#td77BuilderBattle');
 if(await pane.getAttribute('open')===null)await pane.locator(':scope > summary').click();
 const stats=pane.locator('.td74-battle-stats');
 if(await stats.getAttribute('open')===null)await stats.locator('summary').click();
 await page.locator('#td77BuilderLevel').fill('65');
 for(const field of await stats.locator('[data-td74-stat]').all())await field.fill('199');
 return stats;
}
async function waitLevel(page,n){
 await page.waitForFunction(({key,n})=>JSON.parse(localStorage.getItem(key)).teams.patrat.value.pokemon[0].level===n,{key:stateKey,n});
}
const geometry=selector=>Array.from(document.querySelectorAll(selector),el=>{
 const box=el.getBoundingClientRect(),css=getComputedStyle(el);
 return {height:box.height,width:box.width,gap:box.x,background:css.backgroundColor,color:css.color,border:css.borderTopColor,radius:css.borderTopLeftRadius,
  borderWidth:css.borderTopWidth,padding:css.paddingInlineStart,font:css.fontFamily,size:css.fontSize,weight:css.fontWeight,
  textAlign:css.textAlign,lineHeight:css.lineHeight,
  clipped:el.scrollWidth>el.clientWidth};
}).map((value,i,values)=>({...value,gap:i?value.gap-values[i-1].gap-values[i-1].width:0}));

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,light] of [[360,false],[360,true],[412,false],[412,true]]){
   const context=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true});
   try{
    const ref=await context.newPage();await ref.setContent(reference);
    if(light)await ref.locator('.toolbar button').first().click();
    const expected=await ref.evaluate(geometry,'.dialog button');
    const native=await ref.evaluate(geometry,'.actions button');
    for(const row of native)assert.deepEqual([row.height,row.radius,row.borderWidth,row.padding,row.size,row.weight,row.clipped],[28,'6px','1px','3px','11px','600',false]);
    if(evidence)await ref.screenshot({path:path.join(evidence,'r2-'+width+'-'+light+'.png')});
    const page=await context.newPage();await page.addInitScript(({stateKey,light})=>{
     if(!localStorage.getItem(stateKey)){
      localStorage.setItem('poketact-teams',JSON.stringify([{id:'patrat',name:'Patrat fixture',game:'Black 2',pokemon:[]}]));
      localStorage.setItem('takdex-v74-opponent-presets',JSON.stringify([{id:'legacy',game:'Black 2',name:'Legacy rival',
       rows:[{name:'purrloin',level:7,moves:['scratch'],item:'leftovers'}]}]));
     }
     document.addEventListener('DOMContentLoaded',()=>document.body.classList.toggle('light',light),{once:true});
    },{stateKey,light});
    await page.goto(url);
    await page.waitForFunction(()=>!!window.takDexSaveSync);
    assert.equal(await sync(page,11),'updated');
    await openBuilder(page);
    await page.locator('#pokeNickname').fill('Watch');
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"]').click();
    const dialog=page.locator('#td71UnsavedPokemon');
    await dialog.waitFor();
    const actual=await page.evaluate(geometry,'#td71UnsavedPokemon button');
    for(const [i,row] of actual.entries()){
     for(const key of ['width','height','gap'])assert.ok(Math.abs(row[key]-expected[i][key])<=1,JSON.stringify({key,row,expected:expected[i]}));
     for(const key of ['background','color','border','radius','borderWidth','padding','font','size','weight','textAlign','lineHeight','clipped'])
      assert.equal(row[key],expected[i][key],key);
    }
    if(evidence)await dialog.screenshot({path:path.join(evidence,'web-dialog-'+width+'-'+light+'.png')});
    if(evidence)fs.writeFileSync(path.join(evidence,'r2-geometry-'+width+'-'+light+'.json'),JSON.stringify({reference:expected,web:actual,nativeReference:native},null,2));
    await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
    assert.equal(await page.locator('#pokeNickname').inputValue(),'Watch');
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"]').click();
    await dialog.getByRole('button',{name:'Discard',exact:true}).click();
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"][aria-expanded=false]').waitFor();
    assert.equal((await stored(page)).nickname||'','');
    await openBuilder(page);
    await page.locator('[data-move-input="0"]').fill('Invalid move');
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"]').click();
    await dialog.getByRole('button',{name:'Save',exact:true}).click();
    await page.locator('#error').waitFor({state:'visible'});
    assert.equal(await page.locator('[data-move-input="0"]').inputValue(),'Invalid move');
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"]').click();
    await dialog.getByRole('button',{name:'Discard',exact:true}).click();
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"][aria-expanded=false]').waitFor();
    await openBuilder(page);
    await page.locator('#pokeNickname').fill('Watch');
    const stats=await modifyStats(page);
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"]').click();
    await dialog.getByRole('button',{name:'Save',exact:true}).click();
    await waitLevel(page,65);
    await page.locator('[data-td74-builder-team=patrat][data-td74-builder-slot="0"][aria-expanded=false]').waitFor();
    assert.equal((await stored(page)).nickname,'Watch');
    await openBuilder(page);await modifyStats(page);
    const previous=await stored(page),expectedStats=previous.saveStats.stats;
    await stats.locator('[data-td74-stat-reset]').click();
    const confirm=page.locator('#td78Confirmation');
    assert.equal(await confirm.locator('h3').innerText(),'Reset stats?');
    assert.equal(await confirm.locator('p').count(),0);
    await confirm.getByRole('button',{name:'Cancel'}).click();
    assert.equal(await page.locator('#td77BuilderLevel').inputValue(),'65');
    assert.equal(await stats.locator('[data-td74-stat="attack"]').inputValue(),'199');
    await stats.locator('[data-td74-stat-reset]').click();
    await page.keyboard.press('Escape');await confirm.waitFor({state:'hidden'});
    assert.equal((await stored(page)).level,65);
    await stats.locator('[data-td74-stat-reset]').click();
    if(evidence)await confirm.screenshot({path:path.join(evidence,'reset-'+width+'-'+light+'.png')});
    await confirm.getByRole('button',{name:'Reset',exact:true}).click();
    await waitLevel(page,4);
    assert.equal(await page.locator('#td77BuilderLevel').inputValue(),'4');
    for(const [key,value] of Object.entries(expectedStats)){
     assert.equal(await stats.locator('[data-td74-stat="'+key+'"]').inputValue(),String(value));
    }
    const reset=await stored(page);
    assert.ok(reset.item&&reset.ability&&reset.moves.length);
    for(const key of ['item','ability','moves','nickname'])assert.deepEqual(reset[key],previous[key],key);
    await page.reload();
    await page.locator('#moreTab').click();await page.locator('#openPlanner').click();
    await page.locator('#planGame').selectOption('Black 2');
    await page.locator('#planTeam').selectOption('patrat');
    await page.locator('#planMode').selectOption('custom');
    await page.locator('#td4OpponentSelect').selectOption('legacy');
    assert.equal(await page.locator('#td4OpponentName').inputValue(),'Legacy rival');
    await page.locator('#td74OppChips [data-td74-i="0"]').filter({hasText:/Purrloin/}).waitFor();
    await page.waitForFunction(()=>plannerOwn[0]?.level===4);
    assert.equal(await page.locator('#td74OwnChips [data-td74-i="0"] small').innerText(),'Lv 4');
    if(evidence)await page.screenshot({path:path.join(evidence,'imported-reset-six-'+width+'-'+light+'.png')});
    await page.locator('#teamsTab').click();await openBuilder(page);
    assert.equal(await page.locator('#td77BuilderLevel').inputValue(),'4');
    await modifyStats(page);
    await page.locator('#savePoke').click();await waitLevel(page,65);
    assert.equal(await sync(page,11),'unchanged');
    assert.equal(await sync(page,12),'updated');
    assert.equal((await stored(page)).level,4);
    assert.equal((await stored(page)).nickname,'Watch');
    assert.equal(await sync(page,13,4,511,7),'updated');
    assert.equal(await sync(page,13,4,511,7),'unchanged');
    assert.equal(await sync(page,14,4,551,15),'updated');
    assert.equal((await stored(page)).level,4);
    assert.equal(await sync(page,12),'stale');
    assert.equal((await stored(page)).statAdjustments?.attack,undefined);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    console.log(width,light?'light':'dark','R2 geometry, cancel/discard/save/validation, imported reset, exact retry and equivalent repair passed');
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
