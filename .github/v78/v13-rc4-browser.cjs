const {openMore}=require('./battle-navigation-fixture.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const evidence=process.env.TD_RC4_EVIDENCE;
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const baseline=process.env.TD_RC3_BASELINE==='1';
const key='takdex-v78-state-v1',game='Black 2',id='rc4-emboar',planKey=game+':'+id;
const member={name:'Emboar',id:500,level:42,types:['fire','fighting'],moves:['Rollout','Strength','Flame Charge'].map(name=>({name}))};
const team={id,game,name:'Emboar (2) (2)',pokemon:[member,null,null,null,null,null],saveLink:{progression:{badgeCount:6}}};
const move=name=>({move:name,purpose:'keep',replacement:''});
const plan={game,planVersion:1,deadline:'badge-1',slots:[
 {id:500,name:'emboar',types:member.types,originName:'emboar',locked:true,plannedMoves:[move(''),move('brick-break'),move('flame-charge'),move('')]},
 null,null,null,null,null]};
const coordinates=async(locator)=>{
 await locator.scrollIntoViewIfNeeded();
 const b=await locator.boundingBox();
 return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};
};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of baseline?[360]:[360,412,1280])for(const light of baseline?[false]:[false,true]){
   const ctx=await browser.newContext({viewport:{width,height:850},hasTouch:true,isMobile:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(({id,key,team,plan,planKey,light})=>{
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({schema:2,revision:3,teams:{
      [id]:{revision:1,value:team},other:{revision:3,value:{...team,id:'other',name:'Other team',pokemon:[]}}},
      plans:{[planKey]:{revision:2,value:plan}},links:{}}));
     localStorage.setItem('poketact-light',String(light));
    },{id,key,team,plan,planKey,light});
    await page.goto(origin);
    const click=selector=>page.locator(selector).first().click();
    const capture=async(selector,label)=>{
     if(!evidence||width!==360||light)return;
     fs.mkdirSync(evidence,{recursive:true});
     await page.locator(selector).first().screenshot({path:evidence+'/'+label+'.png'});
    };
    const cards=page.locator('#td4Slots > [data-td4-slot]');
    const grid=()=>cards.evaluateAll(nodes=>nodes.map(node=>[node.textContent,node.getBoundingClientRect().height]));
    const stored=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    const planButton=async teamId=>{
     const button=page.locator(`[data-td41-team-plan="${teamId}"]`);
     if(!await button.isVisible())await click(`[data-td71-toggle="${teamId}"]`);
     await button.click();
    };
    await planButton(id);
    await cards.first().waitFor();
    const rollout=cards.first().locator('.td42-tile-moves').locator(':scope > *').first();
    const retained=await rollout.getAttribute('data-td77-retained');
    await capture('#td4Slots [data-td4-slot="0"]','retained-rollout');
    if(!baseline){
     assert.equal(retained,'true');
     assert.equal(await rollout.innerText(),'Rollout');
     assert.match(await page.locator('#td77HmSummary').innerText(),/^0\//);
    }
    await cards.first().click();
    const rows=page.locator('#td41MoveSlots .td41-move-row');
    await rows.first().waitFor();
    const trigger=rows.nth(1).locator('[data-td78-open-move]');
    await trigger.waitFor();
    await page.waitForFunction(()=>!document.querySelector('#td41MoveSlots [data-td78-open-move]:disabled'));
    const cdp=await ctx.newCDPSession(page);
    const touch=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const hold=async(locator,refresh=false)=>{
     const point=await coordinates(locator);
     await touch('touchStart',[point]);
     if(refresh)await page.evaluate(id=>td78NotifyTeamSaved([id]),id);
     await page.waitForTimeout(610);
     await touch('touchEnd');
    };
    await hold(trigger);
    const swap=page.locator('#td78SwapMove');
    const holdOpened=await swap.isVisible();
    if(!baseline){
     assert.equal(holdOpened,true);
     await swap.getByRole('button',{name:'Cancel',exact:true}).click();
     assert.equal((await stored()).plans[planKey].value.slots[0].plannedMoves[1].move,'brick-break');
     await hold(rows.nth(1).locator('.td77-edit-move > .td77-planner-move-info'),true);
     await capture('#td78SwapMove','swap-dialog');
     await swap.getByRole('button',{name:'4 · Empty',exact:true}).click();
     await page.waitForFunction(({key,planKey})=>JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[0].plannedMoves[3]?.move==='brick-break',{key,planKey});
     assert.equal(await rows.nth(1).getAttribute('data-td77-planned-move'),'strength');
     assert.match(await page.locator('#td77HmSummary').innerText(),/^1\//);
     assert.equal((await stored()).plans[planKey].value.slots[0].locked,true);
     if(width===360&&!light){
      const row=rows.nth(3),edit=row.locator('[data-td78-open-move]');
      const point=await coordinates(edit);
      await touch('touchStart',[point]);await touch('touchMove',[{...point,y:point.y-65}]);await touch('touchEnd');
      assert.equal(await swap.isVisible(),false);
      await edit.tap();
      assert.equal(await edit.getAttribute('aria-expanded'),'true');
      await row.locator('[data-td77-clear-move]').click();
      await page.locator('#td78Confirmation').getByRole('button',{name:'Cancel',exact:true}).click();
      assert.equal(await edit.getAttribute('aria-expanded'),'true');
      await row.locator('[data-td77-clear-move]').click();
      await page.locator('#td78Confirmation').getByRole('button',{name:'Clear',exact:true}).click();
      await page.waitForFunction(({key,planKey})=>!JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[0].plannedMoves[3]?.move,{key,planKey});
      assert.equal(await row.getAttribute('data-td77-planned-move'),'');
      const explicit=rows.nth(2);
      await explicit.locator('[data-td78-open-move]').click();
      await explicit.locator('[data-td77-clear-move]').click();
      await page.locator('#td78Confirmation').getByText(/Keep Flame Charge/).waitFor();
      await page.locator('#td78Confirmation').getByRole('button',{name:'Clear',exact:true}).click();
      await page.waitForFunction(({key,planKey})=>!JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots[0].plannedMoves[2]?.move,{key,planKey});
      assert.equal(await explicit.getAttribute('data-td77-planned-move'),'flame-charge');
      assert.equal(await explicit.getAttribute('data-td77-retained'),'true');
     }
    }else if(holdOpened)await swap.getByRole('button',{name:'Cancel',exact:true}).click();
    await click('#td4Back');await planButton('other');
    let normalTiles;
    if(baseline){
     await page.waitForTimeout(200);
     normalTiles=(await grid()).length;
     assert.equal(normalTiles,0);
     assert.equal(await page.locator('#td4Edit').count(),0);
    }else{
     await cards.first().waitFor();
     normalTiles=(await grid()).length;
     assert.equal(normalTiles,6);
     assert.match(await page.locator('#td41TeamTitle').innerText(),/Other team/);
     await click('#td4Back');await planButton(id);await cards.first().waitFor();
     const prior=await stored();
     assert.deepEqual(prior.plans[planKey].value.slots.slice(1),Array(5).fill(null));
     assert.deepEqual(prior.teams[id].value.pokemon[0].moves.map(move=>move.name),member.moves.map(move=>move.name));
     await click('#td4Back');
     const editTeam=page.locator(`[data-edit-card="${id}"]`);
     await editTeam.click();await click('#cancelEditTeam');
     await editTeam.click();await page.locator('#editTeamName').fill('Emboar RC4');
     await page.getByRole('button',{name:'Save changes',exact:true}).click();
     await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)).teams[id].value.name==='Emboar RC4',{key,id});
     await planButton(id);await cards.first().waitFor();
     assert.match(await page.locator('#td41TeamTitle').innerText(),/Emboar RC4/);
     const after=await stored();
     assert.deepEqual(after.plans[planKey],prior.plans[planKey],'re-entry must not write the plan');
     assert.deepEqual(after.teams[id].value.pokemon,prior.teams[id].value.pokemon);
    }
    let failureTiles;
    if(!baseline&&width===360&&!light){
     await page.evaluate(()=>{
      const commit=takDexStorageV78.commit;
      takDexStorageV78.commit=()=>{takDexStorageV78.commit=commit;return Promise.reject(Error('RC4 controlled write failure'));};
     });
     await click('#td72Deadline');
     await click('#td72DeadlineDialog [data-value="badge-2"]');
     await page.locator('#td78WriteWarning').getByText(/RC4 controlled write failure/).waitFor();
     await click('#td4Back');await planButton(id);
     await page.locator('#td4Status').getByText(/unsaved changes/).waitFor();
     failureTiles=(await grid()).length;
     if(!baseline){
      assert.equal(failureTiles,6);
      assert.ok((await grid()).every(([,height])=>height>0));
      assert.equal((await stored()).plans[planKey].value.deadline,'badge-1');
      assert.equal(await page.locator('#td72Deadline').isDisabled(),true);
     }
    }
    await openMore(page);await click('#td68OpenMove');await click('#td13AllMoveFilters');
    await page.locator('#td5FilterMode').selectOption('mon');
    const filter=page.locator('#td72MoveFilterPanel'),input=page.locator('#td5MonInput');
    await input.focus();await page.keyboard.type('H');
    const focus=await input.evaluate(el=>[document.activeElement===el,el.value,el.selectionStart]);
    const dimensions=await filter.evaluate(el=>{
     const rect=selector=>el.querySelector(selector).getBoundingClientRect();
     const outer=el.getBoundingClientRect(),first=rect('#td72MoveTypeGame'),mode=rect('#td5FilterMode'),search=rect('#td5MonInput');
     return {top:first.top-outer.top,bottom:outer.bottom-search.bottom,left:mode.left-search.left,right:mode.right-search.right};
    });
    await capture('#td68MoveSearchPanel','filter-panel');
    if(!baseline){
     assert.deepEqual(focus,[true,'H',1]);
     await page.keyboard.type('ax');
     const list=page.locator('#td5MonResults');
     await list.locator('[data-value="haxorus"]').waitFor();
     assert.equal(await input.inputValue(),'Hax');
     const outside=await coordinates(page.locator('#td774CheckerHeading'));
     await touch('touchStart',[outside]);await touch('touchMove',[{...outside,y:outside.y+65}]);await touch('touchEnd');
     assert.ok(await list.isVisible());
     await page.locator('#td774CheckerHeading').tap();assert.equal(await list.isVisible(),false);
     await input.fill('haxo');await list.locator('[data-value="haxorus"]').waitFor();
     await input.press('ArrowDown');await input.press('Enter');
     assert.equal(await input.inputValue(),'Haxorus');
     assert.equal(await list.isVisible(),false);
     assert.equal(await page.locator('#td13AllMoveFilters').evaluate(el=>el.classList.contains('selected')),true);
     assert.ok(Math.abs(dimensions.left)<1&&Math.abs(dimensions.right)<1,JSON.stringify(dimensions));
     assert.ok(Math.abs(dimensions.top-dimensions.bottom)<1,JSON.stringify(dimensions));
    }
    if(!baseline)assert.deepEqual(errors,[]);
    console.log(JSON.stringify({width,light,retained,holdOpened,normalTiles,failureTiles,focus,dimensions,errors}));
   }finally{await ctx.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
