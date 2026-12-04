const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18727/';
const key='takdex-v78-state-v1',id='b2-fixture';
const makeTeam=(id,game,difficulty)=>({id,name:id,game,difficulty,pokemon:[{id:196,name:'espeon',level:35,types:['psychic'],moves:[{name:'Psychic'}]},null,null,null,null,null]});
const teams=[makeTeam(id,'Black 2','Challenge'),makeTeam('normal','Black 2','Normal'),makeTeam('white','White 2','Easy'),makeTeam('old','Black','Normal')];
const pref='takdex-v13-opponent:'+JSON.stringify(['Black 2',id]);

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of [360,412,1280])for(const light of [false,true]){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,reducedMotion:'reduce',serviceWorkers:'block'});
   try{
    await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await page.addInitScript(({key,teams,id,light})=>{
     window.addEventListener('td74:plan-results',({detail})=>{
      window.opponentAnalysis=detail;
     });
     if(!localStorage.getItem(key)){
      localStorage.setItem(key,JSON.stringify({schema:2,revision:1,teams:Object.fromEntries(teams.map(value=>[value.id,{value,revision:1}])),plans:{},links:{}}));
      localStorage.setItem('takdex-v71-active-team',id);
     }
     localStorage.setItem('poketact-light',String(light));
    },{key,teams,id,light});
    const open=async()=>{await page.locator('#moreTab').click();await page.locator('#openPlanner').click();};
    await page.goto(origin);await open();
    await page.locator('#planMode').selectOption('gym');
    await page.locator('#planTrainer').click();
    assert.deepEqual(await page.locator('dialog.td13-gym-picker [data-option] small').allTextContents(),
     ['#1 · Basic Badge','#2 · Toxic Badge','#3 · Insect Badge','#4 · Bolt Badge','#5 · Quake Badge','#6 · Jet Badge','#7 · Legend Badge','#8 · Wave Badge']);
    const clay=page.locator('dialog.td13-gym-picker button[data-value="Clay"]');
    const bounds=await clay.evaluate(el=>[...el.children].map(child=>child.getBoundingClientRect().toJSON()));
    assert.equal(await clay.locator('small').textContent(),'#5 · Quake Badge');
    assert.ok(bounds[1].x>bounds[0].right&&bounds[0].top<bounds[1].bottom&&bounds[1].top<bounds[0].bottom);
    await clay.click();
    assert.equal(await page.locator('#planVersion').inputValue(),'v3');
    assert.equal(await page.locator('#td74OppChips button:not([aria-label="Empty"])').count(),4);
    await page.locator('#planVersion').selectOption('v1');
    assert.equal(await page.locator('#td74OppChips button:not([aria-label="Empty"])').count(),3);
    await page.locator('#td74OppChips [data-td74-i="1"]').click();
    const authentic=await page.locator('#planOpp [data-td2-level="opp:1"]').inputValue();
    await page.evaluate(()=>{
     const level=document.querySelector('#planOpp [data-td2-level="opp:1"]');
     level.value='99';level.dispatchEvent(new Event('input',{bubbles:true}));
    });
    const sync=async(sequence,difficulty)=>{
     const bytes=makeSave(23,sequence,35,{difficulty},[{species:196,pid:196,ability:28,item:0,moves:[94]}]).toString('base64');
     return page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))}),{id,bytes});
    };
    assert.equal(await sync(20,'Challenge'),'updated');
    assert.equal(await sync(21,'Normal'),'updated');
    assert.equal(await page.locator('#planVersion').inputValue(),'v1');
    assert.equal(await page.locator('#td74OppChips [aria-pressed="true"]').getAttribute('data-td74-i'),'1');
    assert.equal(await page.getByRole('button',{name:'Reset opponent',exact:true}).count(),0);
    assert.equal(await page.locator('#planOpp [data-td2-level="opp:1"]').inputValue(),'99');
    await page.locator('#teamsTab').click();await open();
    assert.equal(await page.locator('#planTrainer').inputValue(),'Clay');
    assert.equal(await page.locator('#planVersion').inputValue(),'v1');
    assert.equal(await page.locator('#planOpp [data-td2-level="opp:1"]').inputValue(),authentic);
    assert.equal(await page.locator('#td74OppChips [aria-pressed="true"]').getAttribute('data-td74-i'),'1');
    await page.locator('#td74Focus .td76-damage-track').first().waitFor();
    await page.evaluate(()=>window.scrollTo({top:250,behavior:'instant'}));
    await page.waitForFunction(()=>window.scrollY===250);
    await page.reload();await open();
    await page.waitForFunction(()=>window.scrollY===250);
    assert.equal(await page.locator('#planTrainer').inputValue(),'Clay');
    assert.equal(await page.locator('#planOpp [data-td2-level="opp:1"]').inputValue(),authentic);
    assert.equal(await page.locator('#planVersion').inputValue(),'v1');
    assert.equal(await page.locator('#td74OppChips [aria-pressed="true"]').getAttribute('data-td74-i'),'1');
    await page.locator('#planMode').selectOption('custom');
    await page.locator('#td74EditorOpp > summary').click();
    await page.locator('#planOpp details').first().locator('summary').click();
    const name=page.locator('#planOpp [data-i="0"][data-field="name"]');
    await name.fill('Swanna');
    await name.press('Enter');
    await page.waitForFunction(pref=>JSON.parse(localStorage.getItem(pref)).mode==='custom',pref);
    const level=page.locator('#planOpp [data-td2-level="opp:0"]');
    await level.fill('39');
    await level.press('Enter');
    const move=page.locator('#planOpp [data-i="0"][data-move-index="0"][data-field="move"]');
    await move.fill('Air Slash');
    await move.dispatchEvent('change');
    const stored=await page.evaluate(pref=>JSON.parse(localStorage.getItem(pref)),pref);
    assert.equal(stored.rows,undefined);
    await page.locator('#td4OpponentName').fill('Saved Swanna');
    await page.locator('#td4OpponentSave').click();
    await move.fill('Water Gun');
    await move.dispatchEvent('change');
    const attackSelector='#planOpp details.td63-slot[data-i="0"] [data-td74-stat="attack"]';
    const attack=page.locator(attackSelector);
    async function settledAttack(moveKey){
     // The stat pane can still exist while a different move set is being analyzed.
     const settled=await page.waitForFunction(({moveKey,attackSelector})=>{
      const analysis=window.opponentAnalysis,opponent=analysis?.opp[0],row=plannerOpp[0];
      const field=document.querySelector(attackSelector),signature=JSON.stringify([moveKey]);
      return analysis?.game==='Black 2'&&opponent?.id===581&&opponent.level===39&&!opponent.dataMissing&&
       opponent.sourceMoves===signature&&td73MoveSignature(row.moves)===signature&&
       opponent.statAdjustments.attack===row.statAdjustments?.attack&&
       Number(opponent.battleStats.attack)>0&&field?.value===String(opponent.battleStats.attack)&&
       field.closest('label').querySelector('.td76-base-stat').textContent==='Base '+opponent.baseStats.attack
       ? field.value : false;
     },{moveKey,attackSelector});
     return settled.jsonValue();
    }
    const originalAttack=await settledAttack('water-gun');
    await attack.evaluate(input=>{
     input.value=String(Number(input.value)+12);
     input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    assert.equal(await page.evaluate(()=>plannerOpp[0].statAdjustments.attack),12);
    await page.locator('#td74EditorOpp > summary').click();
    await page.locator('#teamsTab').click();await open();
    await page.waitForFunction(()=>document.querySelector('#planOpp [data-i="0"][data-move-index="0"][data-field="move"]')?.value==='Air Slash');
    assert.equal(await move.inputValue(),'Air Slash');
    assert.equal(await page.evaluate(()=>plannerOpp[0].statAdjustments?.attack),undefined);
    assert.equal(await settledAttack('air-slash'),originalAttack);
    assert.equal(await attack.inputValue(),originalAttack);
    if(!await move.isVisible()){
     const editor=page.locator('#td74EditorOpp');
     if(!await editor.evaluate(el=>el.open))await editor.locator(':scope > summary').click();
     const slot=page.locator('#planOpp details.td63-slot').first();
     if(!await slot.evaluate(el=>el.open))await slot.locator(':scope > summary').click();
    }
    await move.fill('Water Gun');
    await move.dispatchEvent('change');
    await page.locator('#planTeam').selectOption('normal');
    assert.equal(await page.locator('#planMode').inputValue(),'elite');
    await page.locator('#planTeam').selectOption(id);
    assert.equal(await page.locator('#planMode').inputValue(),'custom');
    await page.waitForFunction(()=>document.querySelector('#planOpp [data-i="0"][data-move-index="0"][data-field="move"]')?.value==='Air Slash');
    assert.equal(await move.inputValue(),'Air Slash');
    await page.reload();await open();
    assert.equal(await page.locator('#planMode').inputValue(),'custom');
    assert.equal(await level.inputValue(),'39');
    await page.waitForFunction(()=>document.querySelector('#planOpp [data-i="0"][data-move-index="0"][data-field="move"]')?.value==='Air Slash');
    assert.equal(await move.inputValue(),'Air Slash');
    await page.locator('#planGame').selectOption('White 2');
    await page.locator('#planTeam').selectOption('white');
    await page.locator('#planMode').selectOption('gym');
    await page.locator('#planTrainer').selectOption('Clay');
    assert.match(await page.locator('#eliteNote').innerText(),/Easy Mode roster unverified/);
    assert.equal(await page.locator('#planVersion').inputValue(),'v1');
    await page.locator('#teamsTab').click();
    const edit=async team=>{
     const action=page.locator('[data-edit-card="'+team+'"]');
     if(!await action.isVisible())await page.locator('[data-td71-toggle="'+team+'"]').click();
     await action.click();
    };
    await edit(id);
    const linked=page.locator('#editTeamDialog [data-td13-difficulty]');
    assert.equal(await linked.locator('[aria-pressed=true]').textContent(),'Normal');
    assert.equal(await linked.getByText('From linked save').count(),1);
    assert.equal(await linked.locator('button:disabled').count(),3);
    await page.locator('#cancelEditTeam').click();
    await edit('white');
    const field=page.locator('#editTeamDialog [data-td13-difficulty]');
    assert.equal(await field.locator('[aria-pressed=true]').textContent(),'Easy');
    assert.equal((await field.getByRole('button',{name:'Challenge'}).boundingBox()).height,34);
    await field.getByRole('button',{name:'Challenge'}).click();
    await page.locator('#editTeamDialog button[type=submit],#editTeamDialog button:not([type])').click();
    await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).teams.white.value.difficulty==='Challenge',key);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    await page.evaluate(({pref,id})=>{
     localStorage.setItem(pref,JSON.stringify({mode:'gym',trainer:'Unavailable',version:'v9',rows:[],selected:99}));
     localStorage.setItem('takdex-v71-active-team',id);
    },{pref,id});
    await page.reload();await open();
    assert.equal(await page.locator('#planMode').inputValue(),'elite');
    await page.locator('#planGame').selectOption('Black');
    await page.locator('#planTeam').selectOption('old');
    await page.locator('#planMode').selectOption('gym');
    await page.locator('#planTrainer').click();
    const early=await page.locator('dialog.td13-gym-picker [data-option] small').allTextContents();
    assert.deepEqual(early.slice(0,4),['#1 · Trio Badge','#1 · Trio Badge','#1 · Trio Badge','#2 · Basic Badge']);
    await page.locator('dialog.td13-gym-picker [data-cancel]').click();
    console.log(width,light?'light':'dark','Gym badge, BW2 default and override, sync, custom persistence, team/edition invalidation passed');
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
