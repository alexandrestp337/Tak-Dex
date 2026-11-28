const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright-core');
const url=process.argv[2]||'http://127.0.0.1:8930/';
const baseline=process.argv[3]||'http://127.0.0.1:8931/';
const evidence=process.argv[4];
const snap=async(page,key)=>{if(evidence)await page.screenshot({path:path.join(evidence,key+'.png')});};
const waitText=async(selector,pattern)=>{await selector.filter({hasText:pattern}).waitFor();assert.match(await selector.innerText(),pattern);};
const hold=async(page,locator,mobile)=>{
 await locator.scrollIntoViewIfNeeded();
 const {x,y,width,height}=await locator.boundingBox();
 const point={x:x+width/2,y:y+height/2};
 if(mobile){
  const session=await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await page.waitForTimeout(650);
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await session.detach();
 }else {
  await page.mouse.move(point.x,point.y);await page.mouse.down();
  await page.waitForTimeout(650);await page.mouse.up();
 }
};
const seed={id:'team-ui',name:'UI fixture',game:'Black 2',pokemon:[
 {id:504,name:'patrat',types:['normal'],level:4,moves:[{name:'Leer',type:'normal',power:1,damageClass:'special'},{name:'Scratch'}]},
 {id:54,name:'psyduck',types:['water'],level:19,moves:[{name:'Water Gun'}]}
]};
async function newPage(context,url,light){
 const page=await context.newPage();
 page.setDefaultTimeout(7000);
 await page.addInitScript(({team,light})=>{
  if(!localStorage.getItem('takdex-v78-state-v1'))localStorage.setItem('poketact-teams',JSON.stringify([team]));
  document.addEventListener('DOMContentLoaded',()=>document.body.classList.toggle('light',light),{once:true});
 },{team:seed,light});
 await page.goto(url);
 await page.locator('[data-td71-toggle="team-ui"]').click();
 return page;
}
const audit=async(page,name)=>{
 const rows=await page.evaluate(()=>[...document.querySelectorAll('button,summary')].flatMap(el=>{
  if(!el.getClientRects().length||el.closest('[hidden],dialog:not([open])'))return [];
  const r=el.getBoundingClientRect(),c=getComputedStyle(el);
  const label=el.getAttribute('aria-label')||el.textContent.trim().replace(/\s+/g,' ');
  return [{label,id:el.id||null,family:(el.className||'').toString(),width:r.width,height:r.height,radius:c.borderTopLeftRadius,
   padding:c.padding,border:c.borderTopWidth,font:c.fontSize,weight:c.fontWeight,background:c.backgroundColor,text:c.color}];
 }));
 if(evidence)writeFileSync(path.join(evidence,name+'.json'),JSON.stringify(rows,null,2));
 return rows;
};
async function builder(page,label){
 const teams=await audit(page,label+'-teams');await snap(page,label+'-teams');
 const slot=page.locator('[data-td74-builder-slot="0"]');
 await slot.click();await page.locator('#savePoke').waitFor();
 await page.waitForFunction(()=>!document.querySelector('#savePoke').disabled);
 const result=await audit(page,label+'-builder');await snap(page,label+'-builder');
 return [...teams,...result];
}
async function encounter(page){
 await page.locator('#battleTab').click();
 await page.locator('#foeInput').fill('Psyduck');
 await page.locator('#foeResults').getByRole('button',{name:/Psyduck/i}).first().click();
 await page.locator('#matchups .td77-duel-side-opp').waitFor();
}
async function dex(page){
 await page.locator('#dexTab').click();
 await page.locator('#dexGame').selectOption('Black 2');
 await page.locator('#dexInput').fill('Patrat');
 await page.locator('#dexResults').getByRole('button',{name:/Patrat/i}).first().click();
 await page.locator('#dexResult .td71-dex-hero').waitFor();
}
async function auditTools(page,label,details=false){
 const show=async(id,key)=>{
  await page.locator('#moreTab').click();await page.locator('#'+id).click();
  await audit(page,label+'-'+key);await snap(page,label+'-'+key);
 };
 await page.locator('#teamsTab').click();await page.locator('#addTeam').click();
 if(details){
  const normal=page.locator('#newDialog .buttons button');
  const styles=await normal.evaluateAll(buttons=>buttons.map(b=>getComputedStyle(b).backgroundColor));
  assert.ok(styles.every(style=>style===styles[0]));
  assert.ok(await page.locator('#newDialog #importTeam').isEnabled());
 }
 await audit(page,label+'-new-team');await snap(page,label+'-new-team');await page.locator('#cancelNew').click();
 await page.locator('[data-edit-card="team-ui"]').click();
 await page.locator('#editTeamDialog').waitFor();
 await audit(page,label+'-edit-team');await snap(page,label+'-edit-team');
 await page.locator('#cancelEditTeam').click();
 const slot=page.locator('[data-td74-builder-slot="0"]');
 if(await slot.getAttribute('aria-expanded')!=='true')await slot.click();
 await page.locator('#removePoke').click();
 const confirm=page.locator('#td78Confirmation');
 await confirm.getByRole('button',{name:'Remove',exact:true}).waitFor();
 await audit(page,label+'-remove-dialog');await snap(page,label+'-remove-dialog');
 await confirm.getByRole('button',{name:'Cancel',exact:true}).click();
 if(await page.locator('[data-td74-builder-slot="0"]').getAttribute('aria-expanded')==='true')
  await page.locator('[data-td74-builder-slot="0"]').click();
 await page.locator('#moreTab').click();await audit(page,label+'-more');await snap(page,label+'-more');
 for(const [id,key] of [['openPlanner','six'],['openMaps','maps'],['td56OpenCompare','compare'],
  ['openTypeChecker','types'],['td70OpenAbout','about'],['td7FeedbackOpen','feedback'],['td68OpenMove','checker']]){
  await show(id,key);
  if(id==='td7FeedbackOpen')await page.locator('#td7FeedbackClose').click();
 }
 if(details){
  await page.locator('#td68MoveInput').fill('Hidden Power');
  await page.locator('#td68MoveInput').press('Enter');
  const table=page.locator('table.td72-hidden-power');
  await table.waitFor();
  const bounds=await table.evaluate(table=>{
   const wrapper=table.parentElement;
   return {width:wrapper.clientWidth,scroll:wrapper.scrollWidth,rows:[...table.tBodies[0].rows].map(row=>row.cells[1].textContent),
    rangeLines:[...table.querySelectorAll('tbody td:nth-child(2)')].map(cell=>getComputedStyle(cell).whiteSpace)};
  });
  assert.equal(bounds.width,bounds.scroll);
  assert.ok(bounds.rows.includes('31–70')&&bounds.rows.includes('30–70'));
  assert.ok(bounds.rangeLines.every(line=>line==='nowrap'));
  await table.screenshot({path:path.join(evidence,label+'-hidden-power.png')});
  await page.locator('[data-move-catalog="machines"]').click();
  await page.locator('#tmGame').selectOption('Violet');
  await page.locator('#tmMoveSearch').fill('229');
  await page.locator('#tmMoveResults button').filter({hasText:/Upper Hand/}).click();
  await page.locator('#td68MoveResult summary').getByText('Where to get Upper Hand',{exact:true}).click();
  await page.locator('.td73-move-method summary').getByText('TM229',{exact:true}).click();
  await waitText(page.locator('#td68MoveResult details.card'),/Savanna Biome.*Indigo Disk.*1,500 LP/s);
  await audit(page,label+'-machine');await snap(page,label+'-machine');
 }
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const [width,light] of [[360,false],[360,true],[412,false],[412,true],[1280,false]]){
   const mobile=width<500,label=width+'-'+(light?'light':'dark');
   const context=await browser.newContext({viewport:{width,height:800},isMobile:mobile,hasTouch:mobile});
   try{
    const before=await newPage(context,baseline,light);
    const original=await builder(before,'before-'+label);
    await dex(before);const beforeDex=await audit(before,'before-'+label+'-dex');await snap(before,'before-'+label+'-dex');
    await auditTools(before,'before-'+label);
    await before.close();
    const page=await newPage(context,url,light);
    const changed=await builder(page,'after-'+label);
    const themed=await page.locator('#addTeam,#evolvePoke,#savePoke,#removePoke').evaluateAll(buttons=>buttons.map(el=>{
     const css=getComputedStyle(el);return {id:el.id,color:css.color,border:css.borderTopColor,background:css.backgroundColor};
    }));
    const destructive=themed.find(row=>row.id==='removePoke');
    assert.equal(destructive.color,destructive.border);
    assert.notEqual(destructive.color,themed.find(row=>row.id==='savePoke').color);
    assert.equal(themed.find(row=>row.id==='savePoke').background,themed.find(row=>row.id==='addTeam').background);
    await page.locator('[data-td74-builder-slot="2"]').click();
    assert.ok(await page.locator('#savePoke').isDisabled());
    assert.ok(!await page.locator('#evolvePoke').isVisible()&&!await page.locator('#removePoke').isVisible());
    await snap(page,'after-'+label+'-empty-builder');
    await page.locator('[data-td74-builder-slot="2"]').click();
    await page.locator('[data-td74-builder-slot="0"]').click();
    await page.locator('[data-td74-builder-slot="0"]').click();
    await encounter(page);
    assert.equal(await page.locator('#td76BattleStrip [data-td3-battle-slot="0"] small').count(),0);
    const leer=page.locator('#matchups .td76-move-card').filter({hasText:'Leer'});
    await waitText(leer,/Status.*PWR —/s);
    await audit(page,'after-'+label+'-battle');await snap(page,'after-'+label+'-battle');
    await hold(page,page.locator('#matchups .td77-duel-side-opp'),mobile);
    const compare=page.locator('#td71CompareQuick');
    await waitText(compare,/Psyduck/);
    await page.locator('[data-td71-quick-side="A"]').click();
    await waitText(compare.locator('.td71-quick-slot').first(),/Psyduck/);
    await page.locator('#td71QuickClose').click();
    await hold(page,page.locator('#matchups .td77-duel-side-own'),mobile);
    await waitText(compare,/Patrat/);
    await page.locator('[data-td71-quick-side="B"]').click();
    await waitText(compare.locator('.td71-quick-slot').last(),/Patrat/);
    await page.locator('#td71QuickClose').click();
    await hold(page,page.locator('#matchups .td77-duel-side-opp'),mobile);
    await compare.waitFor();
    await audit(page,'after-'+label+'-quick-compare');await snap(page,'after-'+label+'-quick-compare');
    await page.locator('#td77QuickOpen').click();
    await page.locator('#td56ComparePage').waitFor();
    await page.locator('#td56Back').click();
    await page.locator('#matchups .td77-duel-side-opp').waitFor();
    await leer.locator('[data-td76-move]').click();
    await waitText(page.locator('#td68MoveResult h2'),/Leer/);
    await page.locator('#td68MoveResult .td64-move-back').click();
    await leer.waitFor();
    await dex(page);
    const afterDex=await audit(page,'after-'+label+'-dex');await snap(page,'after-'+label+'-dex');
    await hold(page,page.locator('#dexResult [data-td71-quick-compare]').first(),mobile);
    await waitText(compare,/Patrat/);
    await page.locator('#td71QuickClose').click();
    const learnset=page.locator('[data-dex-section="learnset"]');
    if(await learnset.getAttribute('open')===null)await learnset.locator('summary').click();
    const move=learnset.locator('.td68-move-link').nth(2);
    if(mobile){
     await move.scrollIntoViewIfNeeded();
     const r=await move.boundingBox(),point={x:r.x+r.width/2,y:r.y+r.height/2};
     const session=await page.context().newCDPSession(page),y=await page.evaluate(()=>scrollY);
     await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
     await page.waitForTimeout(650);
     await snap(page,'after-'+label+'-move-held');
     for(let i=1;i<=5;i++)await session.send('Input.dispatchTouchEvent',{
      type:'touchMove',touchPoints:[{...point,y:point.y-i*18}]
     });
     await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     await session.detach();
     await page.waitForFunction(y=>scrollY>y+20,y);
    }
    assert.equal(await move.isVisible(),true);
    assert.equal(await page.locator('#td68MovePage').isVisible(),false);
    assert.equal(await move.evaluate(el=>getComputedStyle(el).webkitTapHighlightColor),'rgba(0, 0, 0, 0)');
    await move.click();
    await page.locator('#td68MoveResult .td64-move-back').click();
    await move.waitFor();
    await page.locator('#moreTab').click();await page.locator('#td59OpenOffline').click();
    const select=page.locator('#td59Game');
    assert.ok(await select.locator('option').count()>30);
    await select.selectOption('Sapphire');
    await waitText(page.locator('#td59State'),/Not downloaded/);
    assert.equal(await page.locator('#td59Saved li').count(),0);
    assert.equal(await page.getByText('Artwork downloads can use significant storage.').count(),0);
    await audit(page,'after-'+label+'-offline');await snap(page,'after-'+label+'-offline');
    const key=row=>row.id||row.label.replace(/^⌖\s*/, '');
    for(const id of ['addTeam','Edit team','Export','Details','evolvePoke','removePoke','savePoke','Encounter map','Battle']){
     const x=[...original,...beforeDex].find(row=>key(row)===id),y=[...changed,...afterDex].find(row=>key(row)===id);
     assert.ok(x&&y,id);
     for(const metric of ['width','height'])assert.ok(Math.abs(x[metric]-y[metric])<=1,JSON.stringify({id,metric,before:x[metric],after:y[metric]}));
     for(const metric of ['radius','padding','border','font','weight'])assert.equal(x[metric],y[metric],id+' '+metric);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    await auditTools(page,'after-'+label,true);
    console.log(label,'styles, Battle Hold, Dex Hold, Move Checker and Offline Data passed');
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
