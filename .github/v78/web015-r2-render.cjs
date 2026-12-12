const assert=require('node:assert/strict');

module.exports=async(page,{prior,evidence})=>{
 page.setDefaultTimeout(8000);
 const report={};
 for(const width of [360,412])for(const light of [false,true]){
  const mode=width+'-'+(light?'light':'dark');
  await page.setViewportSize({width,height:850});
  await page.evaluate(light=>document.body.classList.toggle('light',light),light);
  async function capture(name,control){
   await control.waitFor();
   const data=await control.evaluate(node=>{
    const bounds=node.getBoundingClientRect(),style=getComputedStyle(node);
    const children=[...node.children].map(el=>{
     const box=el.getBoundingClientRect(),css=getComputedStyle(el);
     return {tag:el.tagName,class:el.className,top:+(box.top-bounds.top).toFixed(2),
      left:+(box.left-bounds.left).toFixed(2),width:+box.width.toFixed(2),height:+box.height.toFixed(2),
      weight:css.fontWeight,size:css.fontSize,color:css.color};
    });
    return {width:+bounds.width.toFixed(2),height:+bounds.height.toFixed(2),color:style.color,weight:style.fontWeight,
     radius:style.borderRadius,size:style.fontSize,text:node.innerText,children};
   });
   assert.ok(data.width<=width,name);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,name);
   report[mode]??={};
   report[mode][name]=data;
   if(evidence)await control.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
   if(evidence)await control.screenshot({path:`${evidence}/${prior?'v100':'r2'}-${mode}-${name}.jpg`,type:'jpeg',quality:78});
   return data;
  }
  await page.evaluate(()=>takDexBattleNavigationV73.showDex('greninja','team',{game:'Y',id:658}));
  const stats=page.locator('#dexResult .td71-base-stats');
  await stats.locator('.td71-stat-row').first().waitFor();
  await capture('V01',stats);
  assert.deepEqual(await stats.locator('.td71-stat-row>b').allTextContents(),['72','95','67','103','71','122']);
  const widths=await stats.locator('.td71-stat-track>span').evaluateAll(nodes=>nodes.map(n=>n.style.width));
  assert.deepEqual(widths,prior?['28.2%','37.3%','26.3%','40.4%','27.8%','47.8%']:
   ['28.2%','50%','29.1%','53.1%','30.9%','67.8%']);
  const learnset=page.locator('#dexResult [data-dex-section=learnset]');
  if(await learnset.getAttribute('open')===null)await learnset.locator(':scope>summary').click();
  const reminder=learnset.locator('.td74-dex-method>summary').filter({hasText:'Move Reminder'}).first();
  await reminder.waitFor();
  const reminderSize=await reminder.evaluate(el=>getComputedStyle(el).fontSize);
  await page.evaluate(()=>takDexBattleNavigationV73.showDex('pikachu','team',{game:'Y',id:25}));
  const smart=page.locator('#td62SmartMoves');
  if(await smart.getAttribute('open')===null)await smart.locator(':scope>summary').click();
  const machine=smart.locator('.td74-dex-method>summary').filter({hasText:/TM\d+/}).first();
  const advisor=await capture('V02',machine);
  if(!prior)assert.equal(advisor.size,reminderSize);
  assert.equal(await machine.locator('.td74-method-chevron').count(),1);
  await page.evaluate(()=>takDexMapsV73.open('Y','Route 13'));
  const details=page.locator('#mapsDetails');
  await details.getByRole('heading',{name:'Route 13',exact:true}).waitFor();
  const wild=details.locator('.td63-map-encounters>summary');
  await capture('V03-selected',wild);
  const directory=page.locator('#mapsDirectory>summary');
  await capture('V03-directory',directory);
  if(!prior){
   assert.equal(await directory.locator('.td71-chevron').count(),1);
   assert.equal(await wild.locator('.td71-chevron').count(),1);
   assert.ok((await directory.locator('small').boundingBox()).y>(await directory.locator('strong').boundingBox()).y);
  }
  await page.locator('#mapsFullscreen').click();
  await page.locator("#td76FullMapDetails>summary").click();
  await capture('V03-fullscreen',wild);
  await page.locator('#mapsFullscreen').click();
  await page.evaluate(()=>takDexMoveV68.open('thunderbolt','more','Y'));
  const acquisition=page.locator('#td68MoveResult details').filter({hasText:'Where to get Thunderbolt'});
  await acquisition.locator(':scope>summary').click();
  await acquisition.getByText(/Lumiose Gym/).waitFor();
  const machineText=await capture('V05',acquisition);
  assert.equal(/TM24.+Thunderbolt/.test(machineText.text),prior);
  await page.evaluate(()=>{openTeam('team1');takDexMoveV68.open('','more','Y');});
  await page.locator('#td68MovePage').getByRole('tab',{name:'Comparison'}).click();
  const score=page.locator('[data-td13-score-info]');
  await score.click();
  const dialog=page.locator('#td78Confirmation');
  await capture('V04',dialog);
  assert.deepEqual(await dialog.getByRole('button').allTextContents(),prior?['Cancel','Confirm']:['OK']);
  if(!prior)assert.equal(await dialog.evaluate(el=>el.querySelector('button').offsetWidth===el.querySelector('.buttons').clientWidth),true);
  await dialog.getByRole('button',{name:prior?'Cancel':'OK',exact:true}).click();
  await score.evaluate(el=>{if(document.activeElement!==el)throw Error('Offensive score button did not regain focus');});
  await page.evaluate(()=>tdUxOpenTypeChecker());
  await page.locator('#typeCheckGame').selectOption('Y');
  const water=page.locator('#typeCheckGrid button').getByText('Water',{exact:true});
  if(await water.getAttribute('aria-pressed')!=='true')await water.click();
  const types=page.locator('[data-td-type-section=defense]');
  const neutral=types.locator('summary').filter({hasText:prior?'Neutral incoming attacks':'Neutral damage'});
  await capture('V06',neutral);
  await neutral.click();
  await neutral.locator('..').locator('div.tc-chips').first().waitFor();
  await page.locator('#teamsTab').click();
  const team=page.locator('[data-td71-toggle=team1]');
  if(await team.getAttribute('aria-expanded')!=='true')await team.click();
  await page.locator('[data-td41-team-plan=team1]').click();
  const slot=page.locator('[data-td4-slot="1"]');
  await capture('V08',slot);
  await capture('V09',page.locator('#td77CoverageSummary').locator('..'));
  const surf=page.locator('#td4HM [data-hm=surf]');
  await surf.evaluate(el=>el.closest('#td4HM').closest('details').open=true);
  if(await surf.getAttribute('open')===null)await surf.locator(':scope>summary').click();
  const carrier=surf.locator('[data-td41-carrier]');
  await capture('V07',surf);
  assert.equal((await carrier.innerText()).trim(),prior?'Edit: Greninja':'Greninja');
  await carrier.click();
  const moves=page.locator('#td41MoveSlots .td77-move-comparison:visible').first();
  await capture('P02',moves);
  if(!prior)assert.ok(await moves.locator('.td-metric-token b').count());
  const timing=page.locator('#td41MoveSlots .td62-move-timing>summary:visible').first();
  await capture('P02-acquisition',timing);
  await timing.click();
  await timing.locator('..').locator('small').last().waitFor();
  await timing.click();
  console.log('Rendered',prior?'v100':'candidate',mode);
 }
 console.log('WEB-015 R2 rendered '+(prior?'v100 baseline':'candidate')+' geometry '+JSON.stringify(report));
};
