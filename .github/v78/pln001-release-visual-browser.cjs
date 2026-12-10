const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const origin=process.argv[2]||'http://127.0.0.1:18825/';
const baseline=process.env.TD_RELEASE_VISUAL_BASELINE==='1';
const originals=baseline?new Map(['index.html','styles.css','app.js','v74-ux.js'].map(file=>[file,execFileSync('git',['show','f27bbf6636682bad4bf066fb0a9b9a2a74214678:'+file],{maxBuffer:2e6})])):new Map();
const evidence=process.env.TD_RELEASE_VISUAL_EVIDENCE;
async function scenario(browser,width,light){
 const page=await browser.newPage({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500,serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 try{
  await page.route('**/*',route=>{
   const url=route.request().url();if(!url.startsWith(origin))return route.abort();
   const file=new URL(url).pathname.slice(1)||'index.html';
   return originals.has(file)?route.fulfill({body:originals.get(file),contentType:file.endsWith('.css')?'text/css':file.endsWith('.js')?'application/javascript':'text/html'}):route.continue();
  });
  await page.addInitScript(light=>{
   const value={id:'release',name:'Release fixture',game:'Black 2',pokemon:[
    {name:'Flygon',id:330,level:60,moves:[],types:['ground','dragon']},{name:'Lucario',id:448,level:60,moves:[],types:['fighting','steel']},null,null,null,null
   ]};
   localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams:{release:{revision:1,value}},plans:{},links:{}}));
   localStorage.setItem('takdex-v71-active-team','release');
   localStorage.setItem('takdex-navigation-shortcuts',JSON.stringify(['team','battle','planner','dex','move','map','type','more']));
   localStorage.setItem('poketact-light',String(light));
  },light);
  await page.goto(origin);await page.locator('#battleTab').click();
  const capture=async(target,name)=>{
   if(evidence&&width!==1280)await target.screenshot({path:evidence+'/'+(baseline?'r3':'prep')+'-'+name+'-'+width+'-'+(light?'light':'dark')+'.jpg',quality:50});
  };
  const bar=page.locator('.main-tabs');
  const geometry=()=>bar.evaluate(nav=>{
   const box=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height];};
   const primary=nav.querySelector('.td-ux-nav-primary'),secondary=nav.querySelector('.td-ux-nav-secondary');
   const active=primary.querySelector('button.selected'),row=box(primary),a=box(active);
   const line=getComputedStyle(primary,'::before'),indicator=getComputedStyle(active,'::before');
   const divider=secondary.hidden?null:line.content==='none'?box(secondary)[1]+box(secondary)[3]-1:row[1]+parseFloat(line.top);
   return {border:box(nav)[1],divider,row,indicator:a[1]+parseFloat(indicator.top),art:box(active.firstElementChild.firstElementChild),label:box(active.lastElementChild)};
  });
  const measurements={closed:await geometry()};
  await capture(bar,'closed');
  for(const [label,delta] of [['opening',-44],['closing',44]]){
   const [x,y,w]=await bar.evaluate(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width];});
   await page.mouse.move(x+w/2,y+16);await page.mouse.down();
   await page.mouse.move(x+w/2,y+16+delta/2);measurements[label+'Drag']=await geometry();
   await page.mouse.move(x+w/2,y+16+delta);await page.mouse.up();
   measurements[label+'End']=await geometry();
   if(label==='opening')await capture(bar,'open');
  }
  for(const [name,m] of Object.entries(measurements)){
   const start=measurements.closed;
   for(const part of ['row','indicator','art','label'])assert.deepEqual(m[part],start[part],name);
   if(!baseline&&m.divider!==null)assert.equal(m.divider,start.border,name);
  }
  assert.equal(measurements.closed.border,measurements.closed.indicator);
  console.log(JSON.stringify({width,light,measurements}));
  await page.evaluate(async()=>{
   const stats={hp:90,attack:100,defense:90,'special-attack':100,'special-defense':90,speed:90};
   const moves=await Promise.all(['earth-power','return','protect','crunch'].map(async name=>({...moveGenerationData(await api('move/'+name),5,'Black 2'),name:pretty(name)})));
   for(const p of current.pokemon.filter(Boolean)){p.baseStats=stats;p.moves=moves;}
   foe={id:452,name:'Drapion',types:['poison','dark'],baseStats:stats};
   $('foeInput').value='Drapion';showBattle();
  });
  const matchup=page.locator('#matchups');
  const scores=async(mode,status)=>{
   const rows=await matchup.locator('.td76-move-card:visible').evaluateAll(cards=>cards.map(card=>{
    const score=card.querySelector('.td76-move-score');
    const weight=e=>Number(getComputedStyle(e).fontWeight);
    return {move:card.querySelector('.td76-move-link').textContent,score:score?.textContent,scoreWeight:score&&weight(score),
     digits:score&&[...score.querySelectorAll('strong')].map(el=>[el.textContent,weight(el)]),
     other:['.td76-move-effect','.td76-move-category','.td76-move-metrics'].map(selector=>[selector,weight(card.querySelector(selector))])};
   }));
   console.log(JSON.stringify({width,light,mode,status,rows}));
   assert.ok(rows.some(r=>/^(?:Score \d+|\d+ Score)$/.test(r.score)));
   if(status==='expanded'||mode==='single'){
    assert.ok(rows.some(r=>/^(?:Score \d+–\d+|\d+–\d+ Score)$/.test(r.score)));
    assert.ok(rows.some(r=>['Score —','— Score'].includes(r.score)));
   }
   if(!baseline)for(const row of rows){
    const numbers=row.score.match(/\d+/g)||[];
    assert.deepEqual(row.digits.flatMap(([value])=>value.match(/\d+/g)||[]),numbers);
    assert.ok(row.digits.every(([,weight])=>weight>row.scoreWeight));
   }
  };
  await scores('single','collapsed');
  if(baseline)await matchup.locator('.td76-move-expand').first().click();
  await scores('single','expanded');
  const single=matchup.locator('.td74-clash');
  assert.equal(await single.count(),1);
  await capture(single,'single');
  await page.locator('#doubleMode').click();
  await page.evaluate(()=>{
   const stats={hp:90,attack:100,defense:90,'special-attack':100,'special-defense':90,speed:90};
   foe={id:452,name:'Drapion',types:['poison','dark'],baseStats:stats};
   foe2={id:232,name:'Donphan',types:['ground'],baseStats:stats};
   $('foeInput').value='Drapion';$('foeInput2').value='Donphan';showBattle();
  });
  await scores('double','collapsed');
  for(const row of await matchup.locator('[data-td-ux-assignment] summary').all())await row.click();
  await scores('double','expanded');
  await capture(matchup.locator('[data-td-ux-assignment]').first(),'double');
  assert.deepEqual(errors,[]);
 }finally{await page.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{for(const width of [360,412,1280])for(const light of [false,true])await scenario(browser,width,light);}
 finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
