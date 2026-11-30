const {chromium}=require('playwright-core'),{execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8961/',rev=process.env.TD_BASELINE;
const evidence=process.env.TD_VISUAL_EVIDENCE;
(async()=>{
 const assets=new Map();
 if(rev)for(const f of ['index.html','app.js','styles.css','maps.js'])assets.set(f,execFileSync('git',['show',rev+':'+f],{maxBuffer:3e6}));
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const [width,theme] of [360,412,1280].flatMap(width=>['dark','light'].map(theme=>[width,theme]))){
  const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block',reducedMotion:'reduce'});
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());if(!u.href.startsWith(origin))return r.abort();
   const p=u.pathname.slice(1)||'index.html',body=assets.get(p);
   return body?r.fulfill({body,contentType:p.endsWith('.js')?'application/javascript':p.endsWith('.css')?'text/css':'text/html'}):r.continue();
  });
  await page.addInitScript(theme=>{
   const game='Black 2',id='blitzle-test',move=move=>({move,purpose:'keep'});
   const team={id,game,name:'Blitzle typography',pokemon:[{id:522,name:'blitzle',types:['electric'],level:20,saveStats:{pid:522},moves:[{name:'Quick Attack'},{name:'Flame Charge'}]},null,null,null,null,null]};
   const plan={game,mode:'final',editorSlot:0,deadline:'postgame',slots:[{id:523,name:'zebstrika',types:['electric'],originPid:522,confirmedCandidate:true,acquisitionRoute:{id:'522|owned|522',startId:522,startLevel:20},duringTargetId:522,duringSpecies:'blitzle',duringMoves:[move('quick-attack'),move('flame-charge')],plannedMoves:[move('thunderbolt'),move('flame-charge')],finalManualSlots:[true,true]},null,null,null,null,null]};
   localStorage.setItem('poketact-light',String(theme==='light'));localStorage.setItem('takdex-v71-active-team',id);
   localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:1,revision:1,teams:{[id]:{revision:1,value:team}},plans:{[game+':'+id]:{revision:1,value:plan}},links:{}}));
  },theme);
  await page.goto(origin);
  const planner=page.locator('[data-td41-team-plan="blitzle-test"]');if(!await planner.isVisible())await page.locator('[data-td71-toggle="blitzle-test"]').click();await planner.click();
  const tile=page.locator('#td4Slots [data-td4-slot="0"]'),moves=tile.locator('.td43-tile-flow').filter({hasText:'Quick Attack'});
  await moves.waitFor({timeout:15000});await page.waitForFunction(()=>document.querySelector('#td4Status')?.textContent==='');await tile.evaluate(el=>el.scrollIntoView({block:'center'}));
  const measure=await tile.evaluate(el=>{
   const pair=[...el.querySelectorAll('.td43-tile-flow')].find(e=>e.textContent.includes('Quick Attack')),single=el.querySelector('[data-td77-retained] .movechip,[data-td78-continued] .movechip');
   return {pair:[...pair.querySelectorAll('.movechip>span')].map(span=>{const r=document.createRange();r.selectNodeContents(span);return [span.textContent,getComputedStyle(span).fontSize,span.parentElement.offsetWidth,[...r.getClientRects()].map(rect=>[rect.width,rect.height])];}),single:[single?.textContent,single?.offsetWidth],total:pair.offsetWidth};
  });
  if(evidence&&width===412)await tile.screenshot({path:evidence+'/'+(rev?'v72':'new')+'-'+theme+'-paired.jpg',quality:80});
  if(!rev){
   assert.equal(measure.pair[0][1],measure.pair[1][1]);
   assert.equal(measure.pair[1][0],'Thunderbolt');
   assert.equal(measure.pair[1][3].length,1);
   assert.equal(measure.single[0],'Flame Charge');assert.equal(measure.single[1],measure.total);
  }
  await page.evaluate(()=>takDexMapsV73.open('Black 2'));
  const geometry=()=>page.locator('.td73-map-card,#mapsDetails,#mapsDirectory').evaluateAll(cards=>{const r=cards.map(el=>el.getBoundingClientRect());return [r[1].y-r[0].bottom,r[2].y-r[1].bottom,r[1].height];});
  const empty=await geometry();await page.evaluate(()=>takDexMapsV73.open('Black 2','Opelucid City'));
  await page.getByRole('heading',{name:'Opelucid City',exact:true}).waitFor();
  const selected=await geometry();
  if(!rev){assert.deepEqual(empty,[8,8,31]);assert.deepEqual(selected.slice(0,2),[8,8]);}
  console.log(JSON.stringify({width,theme,measure,empty,selected}));
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
