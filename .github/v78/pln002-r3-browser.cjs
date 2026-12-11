const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {using}=require('./pln002-r2-browser.cjs');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18830/';
const baseline=process.env.TD_PLN3_BASELINE==='1',evidence=process.env.TD_PLN3_EVIDENCE;
const mode=process.env.TD_PLN3_CASE;
const suite=(browser,game,options,body)=>using(browser,game,options,body);
async function warning(browser){
 for(const variant of baseline?['physical']:['physical','special','same','absent'])await suite(browser,'Black 2',{},async s=>{
  const save=makeSave(23,33,50,{mask:255},[{species:500,form:0,pid:500,ability:66,item:0,stats:variant==='special'?[120,65,73,88,100,71]:[120,100,73,88,65,71],moves:variant==='absent'?[]:[7]}]).toString('base64');
  await s.page.evaluate(async save=>{
   const id='pln002-r2',game='Black 2';
   await takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(save),c=>c.charCodeAt(0))});
   await td78Store.commit(snapshot=>td78Store.replace(snapshot,'plans',game+':'+id,{game,planVersion:1,deadline:'pre-league',
    slots:[{id:500,name:'emboar',types:['fire','fighting'],originPid:500,plannedMoves:[{move:'strength',purpose:'keep'}],manualSlots:[true,true,true,true]},null,null,null,null,null]}));
  },save);
  await s.page.reload();await s.open();await s.openSlot();
  const row=s.page.locator('#td41MoveSlots [data-td77-planned-move="strength"]');
  assert.equal(await row.getAttribute('data-td77-actual-move')||'',variant==='absent'?'':'fire-punch');
  const modal=s.page.locator('#td78Confirmation');
  const select=async()=>{
   const trigger=row.locator('[data-td78-open-move]');
   if(await trigger.getAttribute('aria-expanded')!=='true')await trigger.press('Enter');
   await row.locator('input').fill(variant==='same'?'Fire Punch':'Flamethrower');
   await row.locator(`[data-td45-pick="${variant==='same'?'fire-punch':'flamethrower'}"]`).press('Enter');
   await modal.waitFor();
   return modal.locator('#td78ConfirmationDetail').innerText();
  };
  const initial=await s.read(),text=await select();
  assert.match(text,/Strength.*HM assignment/);
  if(variant==='physical'&&!baseline){
   assert.match(text,/Lower estimated offensive value than Fire Punch/);
   assert.match(text,/Based on your Pokémon’s actual stats/);
  }else assert.doesNotMatch(text,/Lower estimated offensive value/);
  console.log('Warning',variant,JSON.stringify(text));
  await modal.getByRole('button',{name:'Cancel'}).press('Enter');
  await modal.waitFor({state:'hidden'});
  await row.waitFor();
  // The Planner hydrates species metadata and editor state asynchronously.
  // Cancel must leave the persisted move decisions and actual party unchanged.
  const decisions=state=>state.plan.slots.map(slot=>slot&&({
   id:slot.id,originPid:slot.originPid,plannedMoves:slot.plannedMoves,manualSlots:slot.manualSlots,
  }));
  const cancelled=await s.read();
  assert.deepEqual(decisions(cancelled),decisions(initial));
  assert.deepEqual(cancelled.party,initial.party);
  if(!baseline&&variant==='physical'){
   await select();
   await modal.getByRole('button',{name:'Replace'}).press('Enter');
   await s.page.locator('#td41MoveSlots [data-td77-planned-move="flamethrower"]').waitFor();
   await s.page.reload();await s.open();await s.openSlot();
   await s.page.locator('#td41MoveSlots [data-td77-planned-move="flamethrower"]').waitFor();
   assert.deepEqual((await s.read()).party,initial.party);
  }
 });
}
async function battle(browser,width,light){
 await suite(browser,'Black 2',{width,light},async({page})=>{
  await page.evaluate(()=>openTeam('pln002-r2'));
  await page.locator('#battleTab').press('Enter');
  await page.locator('#doubleMode').press('Enter');
  await page.evaluate(async()=>{
   const get=async (name,moves)=>{
    const pokemon=await api('pokemon/'+name);
    const attacks=await Promise.all(moves.map(async name=>({...moveGenerationData(await api('move/'+name),5,'Black 2'),name:pretty(name)})));
    return {name,id:pokemon.id,types:historicalTypes(pokemon,'Black 2'),abilities:historicalAbilities(pokemon,'Black 2'),
     baseStats:Object.fromEntries(pokemon.stats.map(s=>[s.stat.name,s.base_stat])),moves:attacks};
   };
   current.pokemon=await Promise.all([get('golduck',['waterfall','surf','psychic','ice-beam']),get('espeon',['psychic','shadow-ball','signal-beam','swift'])]);
   [foe,foe2]=await Promise.all([get('chandelure',[]),get('galvantula',[])]);
   showBattle();
  });
  const assignment=page.locator('#matchups [data-td-ux-assignment]').first();
  await assignment.waitFor();
  await assignment.locator('summary').press('Enter');
  const cards=await page.locator('#matchups .td76-move-card').evaluateAll(els=>els.map(el=>{
   const clone=el.cloneNode(true);
   const scope=clone.querySelector('.td76-spread-note');
   const wrapper=scope?.parentElement;
   scope?.remove();
   if(wrapper&&!wrapper.children.length)wrapper.remove();
   return {markup:clone.innerHTML,move:el.querySelector('[data-td76-move]').dataset.td76Move,
    tone:el.className,notes:scope?.textContent||'',border:getComputedStyle(el).borderLeftColor,width:getComputedStyle(el).borderLeftWidth};
  }));
  const defense=assignment.locator('.td76-double-defense');
  if(baseline){
   assert.equal(await defense.count(),0);
   assert.ok(cards.every(card=>card.width==='1px'&&!card.notes));
  }else{
   const pairs=await page.locator('#matchups .td76-double-defense').allInnerTexts();
   assert.equal(pairs.length,2);
   assert.equal(pairs[0],pairs[1]);
   assert.match(pairs[0],/Electric.*2×.*Fire.*½×.*Bug.*2×.*Ghost.*2×/s);
   assert.equal(cards.find(card=>card.move==='Surf').notes,'Hits both opponents + ally');
   assert.equal(cards.find(card=>card.move==='Swift').notes,'Hits Galvantula');
   assert.ok(cards.filter(card=>card.move==='Psychic').every(card=>!card.notes));
   for(const card of cards){
    if(card.tone.includes('safe'))assert.deepEqual([card.width,card.border],['3px',light?'rgb(22, 107, 68)':'rgb(87, 202, 146)']);
    if(card.tone.includes('danger'))assert.deepEqual([card.width,card.border],['3px',light?'rgb(170, 23, 57)':'rgb(255, 113, 131)']);
    if(card.tone.includes('neutral'))assert.equal(card.width,'1px');
   }
   if(evidence){
    const fs=require('node:fs'),path=`${evidence}/double-${width}-${light?'light':'dark'}-v96.json`;
    if(fs.existsSync(path)){
     const protectedFields=rows=>rows.map(({markup,move,tone})=>({markup,move,tone}));
     assert.deepEqual(protectedFields(cards),protectedFields(JSON.parse(fs.readFileSync(path))));
    }
   }
  }
  if(evidence){
   const fs=require('node:fs'),path=`${evidence}/double-${width}-${light?'light':'dark'}`;
   fs.writeFileSync(path+(baseline?'-v96.json':'-r3.json'),JSON.stringify(cards));
   await assignment.screenshot({path:path+(baseline?'-v96.jpg':'-r3.jpg'),quality:76});
  }
  console.log(width,light?'light':'dark','Double fixture verified');
  if(!baseline&&width===412&&!light)await battleEdges(page);
 });
}
async function battleEdges(page){
 const cards=page.locator('#matchups [data-td-ux-assignment]');
 const surf=cards.first().locator('.td76-move-card').filter({has:page.getByRole('button',{name:'Surf',exact:true})}).locator('.td76-spread-note');
 const change=async variant=>page.evaluate(({variant})=>{
  const [golduck,espeon]=current.pokemon;
  if(variant==='immune')current.pokemon[1]={...espeon,name:'vaporeon',id:134,types:['water'],abilities:['water-absorb']};
  if(variant==='unknown')current.pokemon[1]={...espeon,name:'mantine',id:226,types:['water','flying'],abilities:['swift-swim','water-absorb'],ability:''};
  if(variant==='focus'){
   current.pokemon[1]={...espeon,types:['psychic']};
   for(const mon of current.pokemon)mon.moves=[golduck.moves.find(move=>move.name==='Psychic')];
   foe={...foe,name:'garbodor',types:['poison'],abilities:['stench']};
   foe2={...foe2,name:'liepard',types:['dark'],abilities:['limber']};
  }
  if(variant==='neutral'){
   for(const mon of [golduck,espeon,foe,foe2]){mon.types=['normal'];mon.abilities=[];}
  }
  if(variant==='one')golduck.types=['ghost'];
  if(variant==='missing')espeon.types=[];
  if(variant==='quad'){
   golduck.types=['bug','steel'];espeon.types=['water','rock'];
   foe.types=['fire'];foe2.types=['fire'];
  }
  if(variant==='distinct'){
   golduck.types=['poison'];golduck.abilities=['levitate'];
   foe={...foe,name:'excadrill',types:['ground'],abilities:['mold-breaker']};
   foe2={...foe2,name:'marowak',types:['ground'],abilities:['rock-head']};
  }
  showBattle();
 },{variant});
 assert.equal(await page.locator('.td-ux-other-tactics').count(),0);
 for(const [variant,label] of [['immune','Hits both opponents'],['unknown','Hits both opponents · May hit ally']]){
  await change(variant);
  const more=cards.first().locator('summary');
  if(!await surf.isVisible())await more.press('Enter');
  assert.equal(await surf.innerText(),label);
  assert.equal(await surf.evaluate(el=>el.classList.contains('td76-spread-ally')),variant==='unknown');
 }
 await change('focus');
 const tactics=page.locator('.td-ux-other-tactics');
 await tactics.locator('summary').press('Enter');
 assert.match(await tactics.innerText(),/Psychic → Garbodor.*Psychic → Garbodor/s);
 assert.equal(await page.locator('.td76-spread-note').count(),0);
 await change('neutral');
 const defense=cards.first().locator('.td76-double-defense');
 assert.equal(await defense.count(),0);
 await change('one');
 assert.match(await defense.innerText(),/Normal.*Immune.*No non-neutral STAB/s);
 await change('missing');
 assert.match(await defense.innerText(),/Types unavailable/);
 await change('quad');
 assert.equal(await defense.locator('.td76-defense-type').count(),2);
 assert.match(await defense.innerText(),/Fire.*4×.*Fire.*¼×/s);
 await change('distinct');
 assert.match(await defense.innerText(),/Ground.*2×.*Excadrill.*Ground.*Immune.*Marowak/s);
 console.log('Double spread immunity, uncertainty, focus fire, defensive edge cases and collapse passed');
}
async function acquisition(browser,width,light){
 await suite(browser,'Black 2',{width,light},async s=>{
  await s.find('flygon');
  const control=container=>container.locator('[data-td78-acquisition]');
  if(baseline){
   assert.equal(await control(s.preview).count(),0);
   const old=s.preview.locator('.td78-route-picker');
   await s.show(old);
   assert.ok(await old.locator('[data-route-id^="328|"]').count()>1);
   if(evidence)await old.screenshot({path:`${evidence}/acquisition-${width}-${light?'light':'dark'}-v96.jpg`,quality:74});
   return;
  }
  const dialog=s.page.locator('#td78AcquisitionDialog');
  await control(s.preview).press('Enter');
  const buttons=dialog.locator('[data-td78-acquisition-stage]');
  assert.deepEqual(await buttons.evaluateAll(els=>els.map(el=>Number(el.dataset.td78AcquisitionStage))),[328,329,330]);
  assert.equal(await dialog.locator('[aria-pressed=true]').innerText(),'Obtain Trapinch');
  assert.equal(await dialog.locator('[aria-pressed=true]').evaluate(el=>el===document.activeElement),true);
  const outlines=await buttons.evaluateAll(items=>items.map(item=>{
   const group=item.parentElement,box=group.getBoundingClientRect(),button=item.getBoundingClientRect(),style=getComputedStyle(item);
   const evidence=[...group.children].slice(1).map(child=>child.getBoundingClientRect());
   return {height:button.height,border:style.borderColor,outline:style.outlineColor,offset:style.outlineOffset,
    fullWidth:Math.abs(button.width-group.clientWidth)<=1&&Math.abs(button.left-box.left)<=1,
    stacked:evidence.every(rect=>rect.top>=button.bottom&&Math.abs(rect.left-button.left)<=1)};
  }));
  assert.ok(outlines.every(item=>item.fullWidth&&item.stacked),'Stage controls fill their groups and all route evidence is stacked below');
  const red=light?'rgb(202, 37, 55)':'rgb(227, 51, 67)';
  assert.deepEqual([outlines[0].border,outlines[0].outline,outlines[0].offset],[red,red,'-3px']);
  assert.notEqual(outlines[1].border,red);
  assert.equal(new Set(outlines.map(item=>item.height)).size,1);
  assert.equal(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
  assert.equal(await dialog.locator('select,[data-route-id]').count(),0);
  const trapinch=buttons.nth(0).locator('..');
  assert.match(await trapinch.innerText(),/Desert Resort.*Obtain at Lv\. 21.*Reversal Mountain/s);
  assert.doesNotMatch(await trapinch.innerText(),/Local link trade/);
  assert.match(await buttons.nth(2).locator('..').innerText(),/Local link trade/);
  const trade=dialog.getByText('Local link trade',{exact:true});
  assert.equal(await trade.evaluate(el=>getComputedStyle(el).color),light?'rgb(128, 83, 0)':'rgb(212, 154, 54)');
  await s.page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  assert.equal(await control(s.preview).evaluate(el=>el===document.activeElement),true);
  await control(s.preview).click();
  assert.equal(await dialog.locator('[aria-pressed=true]').evaluate(el=>getComputedStyle(el).outlineStyle),'none');
  if(evidence)await dialog.screenshot({path:`${evidence}/acquisition-${width}-${light?'light':'dark'}-r3.jpg`,quality:78});
  assert.equal(await control(s.preview).evaluate(trigger=>{
   document.querySelector('#td78AcquisitionDialog').close();
   trigger.click();
   return document.querySelector('#td78AcquisitionDialog')?.open;
  }),true);
  await s.page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  if(width===412&&!light){
   await control(s.preview).press('Enter');
   await s.page.mouse.click(1,1);
   await dialog.waitFor({state:'hidden'});
   await control(s.preview).press('Enter');
   await dialog.getByRole('button',{name:/^Desert Resort/}).first().click();
   await s.page.locator('#mapsPage').waitFor();
   await s.page.waitForFunction(()=>document.querySelector('#mapsPage [data-map-game="Black 2"]')?.dataset.selection);
   await s.page.locator('#backMaps').press('Enter');
   await control(s.preview).getByText('Obtain Trapinch').waitFor();
  }
  await control(s.preview).press('Enter');
  await dialog.getByRole('button',{name:'Obtain Vibrava',exact:true}).press('Enter');
  await control(s.preview).getByText('Obtain Vibrava').waitFor();
  await s.apply(0,330,329);
  await control(s.selected).press('Enter');
  await dialog.getByRole('button',{name:'Obtain Flygon',exact:true}).press('Enter');
  await s.stored(0,330,330);
  await control(s.selected).getByText('Trade Flygon').waitFor();
  await s.deadline('After first Pokémon League');
  await s.page.reload();await s.open();await s.openSlot();
  await control(s.selected).getByText('Trade Flygon').waitFor();
  assert.equal((await s.read()).plan.slots[0].acquisitionStartId,330);
  assert.match((await s.read()).plan.slots[0].acquisitionRoute.id,/link trade/);
  await control(s.selected).press('Enter');
  assert.equal(await dialog.locator('[aria-pressed=true]').innerText(),'Obtain Flygon');
  await dialog.getByRole('button',{name:'Cancel'}).press('Enter');
  await dialog.waitFor({state:'hidden'});
  assert.match(await s.selected.innerText(),/Acquisition details/);
  console.log(width,light?'light':'dark','Flygon stage-only picker, owned route evidence and persisted external start passed');
 });
}
async function ranking(browser){
 await suite(browser,'Y',{},async s=>{
  await s.find('delphox');await s.apply(0,655,653);
  await s.openSlot(1);await s.filter('rock','dragon');
  const read=async()=>{
   const all=await s.allCandidates();
   const priority={within:0,conditional:1,late:2,unknown:3};
   for(let i=1;i<all.length;i++){
    const [a,b]=[all[i-1],all[i]];
    assert.ok(priority[a.status]<priority[b.status]||a.status===b.status&&a.score>=b.score);
   }
   const eligible=new Set([476,219,558,330,697]);
   return s.candidates.locator('[data-candidate-id]').evaluateAll((els,ids)=>els.flatMap((el,i)=>ids.includes(+el.dataset.candidateId)?
    [{rank:i+1,id:+el.dataset.candidateId,status:el.dataset.td78DeadlineStatus,score:+el.dataset.score,factors:JSON.parse(el.dataset.factors)}]:[]),[...eligible]);
  };
  const empty=await read();
  assert.deepEqual(new Set(empty.map(row=>row.id)),new Set([476,219,558,330,697]));
  assert.equal(await s.find('tyrantrum'),'within');
  await s.openSlot(0);
  const change=s.page.locator('#td4Edit > details').filter({has:s.search});
  await s.show(change);
  const occupied=await read();
  assert.ok(occupied.some(row=>empty.find(match=>match.id===row.id)?.score!==row.score));
  console.log('Y Delphox · before Elite Four · Rock OR Dragon',JSON.stringify({empty,occupied}));
 });
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  if(!mode||mode==='warning')await warning(browser);
  if(!mode||mode==='ranking')await ranking(browser);
  if(!mode||mode==='acquisition')for(const width of [360,412])for(const light of [false,true])await acquisition(browser,width,light);
  if(!mode||mode==='battle')for(const width of [360,412])for(const light of [false,true])await battle(browser,width,light);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
