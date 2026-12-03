const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18721/';
const game='Black 2',id='v13-context',key='takdex-v78-state-v1',planKey=game+':'+id;
const mon=(id,name,types,extra={})=>({id,name,types,...extra});
const member=(id,name,types,pid,moves,ability)=>mon(id,name,types,{level:45,ability,
 moves:moves.map(([id,name])=>({id,name})),saveStats:{pid,moves:moves.map(([id])=>({id}))}});
const target=(id,name,types,originPid,moves,ability)=>mon(id,name,types,{originPid,ability,
 legalMoves:moves,plannedMoves:moves.map(move=>({move,purpose:'keep'}))});
const team={id,game,name:'Context fixture',pokemon:[
 member(55,'golduck',['water'],55,[[57,'surf']]),member(500,'emboar',['fire','fighting'],500,[[70,'strength']]),
 member(328,'trapinch',['ground'],328,[[249,'rock-smash']]),member(82,'magneton',['electric','steel'],82,[],'Magnet Pull'),
 member(196,'espeon',['psychic'],196,[[93,'confusion']]),null]};
const plan={game,planVersion:1,deadline:'postgame',slots:[
 target(54,'psyduck',['water'],55,['surf']),target(499,'pignite',['fire','fighting'],500,['strength']),
 target(330,'flygon',['ground','dragon'],328,['dragon-pulse'],'Levitate'),
 target(82,'magneton',['electric','steel'],82,[],'Magnet Pull'),target(133,'eevee',['normal'],196,['confusion']),null]};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext();
  await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin);
  await page.evaluate(({key,team,plan,planKey})=>localStorage.setItem(key,JSON.stringify({schema:2,revision:2,
   teams:{[team.id]:{revision:1,value:team}},plans:{[planKey]:{revision:2,value:plan}},links:{}})),{key,team,plan,planKey});
  await page.reload();
  await page.evaluate(id=>td41OpenTeamPlan(id),id);
  const hm=page.locator('#td4HM');
  const promised=()=>hm.locator('[data-hm="surf"] summary span').nth(1).textContent();
  await page.waitForFunction(()=>document.querySelector('#td4HM [data-hm="surf"] summary')?.textContent.includes('GolduckGolduck'));
  assert.equal(await promised(),'Golduck');
  assert.equal(await hm.locator('[data-hm="strength"] summary span').nth(1).textContent(),'Emboar');
  const coverage=page.locator('#td4Coverage');
  await coverage.locator('..').locator(':scope > summary').click();
  assert.equal(await coverage.getByRole('heading',{name:'Actual team · Defensive coverage',exact:true}).count(),0);
  assert.doesNotMatch(await coverage.innerText(),/Well compensated|Other matchups/i);
  const toggle=name=>coverage.locator(`[aria-controls="td78-defense-planned-ground-${name}"]`);
  await toggle('weak').waitFor();
  assert.equal(await toggle('weak').getAttribute('aria-expanded'),'false');
  await toggle('weak').click();
  await toggle('immune').click();
  const weaknesses=page.locator('#td78-defense-planned-ground-weak');
  const immunity=page.locator('#td78-defense-planned-ground-immune');
  assert.equal(await weaknesses.locator('.td74-mon-chip').count(),2);
  assert.match(await weaknesses.textContent(),/Magneton\s*4×/);
  assert.match(await immunity.textContent(),/Flygon\s*0×\s*Levitate/);
  assert.ok(await weaknesses.isVisible());assert.ok(await immunity.isVisible());
  await toggle('weak').click();
  assert.ok(!await weaknesses.isVisible());assert.ok(await immunity.isVisible());
  const pair=page.locator('#td4Slots [data-td4-slot="2"] .td43-tile-flow').first();
  for(const width of [360,412,1280])for(const theme of ['dark','light']){
   await page.setViewportSize({width,height:850});
   await page.evaluate(mode=>document.body.classList.toggle('light',mode==='light'),theme);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const geometry=await pair.evaluate(row=>({names:[...row.querySelectorAll('.movechip>span')].map(node=>[node.textContent,parseFloat(getComputedStyle(node).fontSize)]),
    width:row.getBoundingClientRect().width,overflow:document.documentElement.scrollWidth>innerWidth}));
   assert.deepEqual(geometry.names.map(([name])=>name),['Rock Smash','Dragon Pulse']);
   assert.ok(geometry.names.every(([,size])=>size>=10));
   assert.ok(!geometry.overflow,JSON.stringify({width,theme,geometry}));
  }
  const original=await page.evaluate(({key,planKey})=>JSON.parse(localStorage.getItem(key)).plans[planKey].value.slots.map(p=>p?.id||null),{key,planKey});
  assert.deepEqual(original,[54,499,330,82,133,null]);
  const eevee=page.locator('#td4Slots [data-td4-slot="4"]');
  assert.match(await eevee.textContent(),/Eevee.*Actual · Espeon/);
  await eevee.click();
  await page.locator('#td78RemovePlan').click();
  await page.locator('#td78Confirmation').getByText('Remove Eevee from the plan?',{exact:true}).waitFor();
  await page.locator('#td78Confirmation').getByRole('button',{name:'Cancel',exact:true}).click();
  assert.deepEqual(errors,[]);
  console.log('Evolved carrier names, independent defensive disclosures, exact multipliers, paired geometry and preserved targets passed');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
