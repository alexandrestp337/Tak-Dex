const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {dragNavigation}=require('./battle-navigation-fixture.cjs');
const {makeSave}=require('../v76/fixtures.cjs');
const origin=process.argv[2]||'http://127.0.0.1:18723/';
const id='v13-comparison',game='Black 2';
const rc3=process.env.TD_RC3_BASELINE==='1';
const moves=[{name:'Spark',id:209,remainingPP:15,ppUps:3},{name:'Thunder Wave',id:86,remainingPP:20,ppUps:0}];
const pokemon={id:523,name:'Zebstrika',types:['electric'],ability:'Motor Drive',item:'Exp. Share',level:35,shiny:true,moves,
 saveStats:{level:35,pid:523,stats:{hp:100,attack:89,defense:61,'special-attack':67,'special-defense':60,speed:91},moves}};
const team={id,name:'Unova',game,pokemon:[pokemon,null,null,null,null,null]};
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:412,height:850}});
  await ctx.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(10000);
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin);
  await page.evaluate(team=>localStorage.setItem('poketact-teams',JSON.stringify([team])),team);
  await page.reload();
  await page.evaluate(id=>{openTeam(id);takDexMoveV68.open('', 'more');},id);
  const panel=page.locator('#td68MovePage');
  const tabs=panel.getByRole('tab');
  assert.deepEqual(await tabs.allTextContents(),['All Moves','Comparison']);
  await panel.getByRole('tab',{name:'Comparison'}).click();
  assert.equal(await panel.locator('[data-td78-comparison-slot]').count(),6);
  await panel.getByText(/Actual save stats.*Attack 89.*Sp. Atk 67/).waitFor();
  const search=page.locator('#td78ComparisonSearch');
  await search.fill('Discharge');
  const suggestion=panel.getByRole('option',{name:'Discharge',exact:true});
  await suggestion.waitFor();
  assert.equal(await page.evaluate(id=>{
   const input=document.getElementById('td78ComparisonSearch');
   const choice=document.querySelector('[data-td78-comparison-pick="discharge"]');
   window.dispatchEvent(new CustomEvent('td74:team-saved',{detail:{teamIds:[id]}}));
   return input===document.getElementById('td78ComparisonSearch')&&choice.isConnected&&input.value==='Discharge';
  },id),true);
  await suggestion.click();
  const cards=page.locator('#td78ComparisonCards');
  await cards.getByText('Discharge -7.35%',{exact:true}).waitFor();
  if(!rc3)await cards.getByText('Power on hit: −7.35%',{exact:true}).waitFor();
  assert.deepEqual(await cards.locator('[data-td78-offensive-score]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.td78OffensiveScore))),[8677.5,8040]);
  assert.doesNotMatch(await cards.textContent(),/PP 15 \/ 32/);
  assert.equal(await cards.getByText('30% chance of Paralysis',{exact:true}).count(),2);
  for(const width of [360,412,1280])for(const light of [false,true]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   const geometry=await cards.evaluate(host=>[...host.querySelectorAll('article')].map(card=>{
    const rows=[...card.children].map(row=>row.getBoundingClientRect().top);
    const type=card.querySelector('.pill').getBoundingClientRect(),head=card.firstElementChild.getBoundingClientRect();
    return {rows,typeRight:type.right,headRight:head.right};
   }));
   assert.deepEqual(await cards.getByText(/^Base PP /).allTextContents(),['Base PP 20','Base PP 15']);
   assert.deepEqual(geometry[0].rows,geometry[1].rows);
   assert.ok(geometry.every(card=>Math.abs(card.typeRight-card.headRight)<1));
   assert.ok(await page.locator('.td78-comparison-delta.td63-danger').isVisible());
   assert.equal(await page.locator('.td78-comparison-baselines').evaluate(box=>getComputedStyle(box).gridTemplateColumns.split(' ').length),2);
  }
  await page.evaluate(id=>{
   current.pokemon[0].saveStats.stats.attack=96;
   current.pokemon[0].saveStats.stats['special-attack']=73;
   td78NotifyTeamSaved([id]);
  },id);
  await search.fill('Overheat');
  await panel.getByRole('option',{name:'Overheat',exact:true}).click();
  await cards.getByText('Overheat -1.73%',{exact:true}).waitFor();
  if(!rc3){
   await search.fill('Thunderb');
   await page.evaluate(()=>window.scrollTo({top:160,behavior:'instant'}));
   const scroll=await page.evaluate(()=>scrollY);
   await page.locator('#teamsTab').click();
   await page.locator('#teamsPage').waitFor();
   await dragNavigation(page,'up');
   await page.locator('.main-tabs [data-shortcut="move"]').click();
   await panel.getByRole('tab',{name:'Comparison',selected:true}).waitFor({timeout:3500});
   assert.equal(await search.inputValue(),'Thunderb');
   assert.equal(await panel.locator('[data-td78-comparison-slot][aria-pressed="true"]').getAttribute('data-td78-comparison-slot'),'0');
   assert.match(await panel.locator('[data-td78-comparison-baseline][aria-pressed="true"]').innerText(),/Spark/);
   assert.ok(await cards.getByText('Overheat -1.73%',{exact:true}).isVisible());
   await page.waitForFunction(scroll=>scrollY===scroll,scroll);
  }
  if(!rc3)await cards.getByText('Power on hit: +9.19%',{exact:true}).waitFor();
  assert.deepEqual(await cards.locator('[data-td78-offensive-score]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.td78OffensiveScore))),[9360,9198]);
  const negative=cards.locator('.td78-comparison-delta');
  if(!rc3)for(const width of [360,412,1280])for(const light of [false,true]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   assert.ok(await negative.evaluate(el=>{
    const style=getComputedStyle(el),probe=document.createElement('span');
    probe.style.color='var(--danger,#ff6975)';el.append(probe);
    const expected=getComputedStyle(probe).color;probe.remove();
    return style.color===expected&&parseFloat(style.fontSize)>=17&&Number(style.fontWeight)>=700;
   }));
  }
  if(process.env.TD_RC2_EVIDENCE){
   await page.setViewportSize({width:412,height:850});
   await page.evaluate(()=>{
    document.body.classList.remove('light');
    document.getElementById('td78ComparisonCards').scrollIntoView({block:'center',behavior:'instant'});
   });
   await cards.screenshot({path:process.env.TD_RC2_EVIDENCE+'/comparison-overheat.png'});
  }
  await page.evaluate(()=>{
   current.pokemon[0].saveStats.stats.attack=89;
   current.pokemon[0].saveStats.stats['special-attack']=67;
  });
  await search.fill('Discharge');
  await panel.getByRole('option',{name:'Discharge',exact:true}).click();
  const bytes=makeSave(23,4,35,{mask:4,machines:[[423,1]]},[{species:523,pid:523,ability:78,item:216,moves:[209,86]}]).toString('base64');
  assert.equal(await page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))}),{id,bytes}),'updated');
  await cards.locator('[data-td78-offensive-score="9750"]').waitFor();
  await cards.locator('[data-td78-offensive-score="7800"]').waitFor();
  await panel.getByRole('button',{name:'Thunder Wave',exact:true}).click();
  await cards.getByText('Score unavailable',{exact:true}).first().waitFor();
  assert.equal(await cards.locator('.td78-comparison-delta').count(),0);
  // Controlled score fixture for the owner's Shadow Claw → Shadow Ball example.
  const comparisonMember=await page.evaluate(()=>current.pokemon[0]);
  await page.evaluate(()=>{
   current.pokemon[0]={name:'Espeon',id:196,level:42,types:['psychic'],
    moves:[{name:'Shadow Claw'},{name:'Shadow Ball'}],saveStats:{level:42,stats:{attack:106,'special-attack':116}}};
  });
  await panel.getByRole('tab',{name:'All Moves'}).click();
  await panel.getByRole('tab',{name:'Comparison'}).click();
  const checkTone=async(candidate,label,tone)=>{
   await search.fill(candidate);
   await panel.getByRole('option',{name:candidate,exact:true}).click();
   const result=cards.getByText(label,{exact:true});
   await result.waitFor();
   for(const width of rc3?[360]:[360,412,1280])for(const light of rc3?[false]:[false,true]){
    await page.setViewportSize({width,height:850});
    await page.evaluate(light=>document.body.classList.toggle('light',light),light);
    const style=await result.evaluate(el=>{
     const css=getComputedStyle(el),name=getComputedStyle(el.parentElement.firstElementChild);
     const probe=document.createElement('span');
     probe.style.color=el.matches('.td41-good')?'var(--good,#65d199)':el.matches('.td63-danger')?'var(--danger,#ff6975)':'var(--muted)';
     el.append(probe);
     const expected=getComputedStyle(probe).color;probe.remove();
     const caption=el.parentElement.querySelector('.td-c-delta-label');
     const muted=document.createElement('span');
     muted.style.color='var(--muted)';
     el.append(muted);
     const captionMatches=!caption||getComputedStyle(caption).color===getComputedStyle(muted).color;
     muted.remove();
     return [parseFloat(css.fontSize),Number(css.fontWeight),parseFloat(getComputedStyle(caption||el.parentElement.firstElementChild).fontSize),css.color,expected,captionMatches];
    });
    if(rc3)console.log(JSON.stringify({label,width,light,style}));
    else assert.ok(style[0]>style[2]&&style[1]>=700&&style[5]&&
     await result.evaluate(el=>getComputedStyle(el).color===getComputedStyle(el.parentElement).color),JSON.stringify({width,light,style}));
    assert.ok(await result.evaluate((el,tone)=>el.classList.contains(tone)||el.parentElement.classList.contains(tone),tone));
    if(process.env.TD_RC4_EVIDENCE&&width===360&&!light){
     await page.setViewportSize({width,height:1200});
     await cards.screenshot({path:process.env.TD_RC4_EVIDENCE+'/comparison-'+tone+'.png'});
     await page.setViewportSize({width,height:850});
    }
   }
  };
  await panel.getByRole('button',{name:'Shadow Claw',exact:true}).click();
  await checkTone('Shadow Ball','Shadow Ball +25.07%','td41-good');
  assert.deepEqual(await cards.locator('[data-td78-offensive-score]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.td78OffensiveScore))),[7420,9280]);
  await panel.getByRole('button',{name:'Shadow Ball',exact:true}).click();
  await checkTone('Shadow Ball','Equal scores','note');
  if(rc3)return;
  await page.evaluate(member=>{current.pokemon[0]=member;},comparisonMember);
  await panel.getByRole('tab',{name:'All Moves'}).click();
  const query=page.locator('#td68MoveInput');
  await query.fill('HM04');await query.press('Enter');
  assert.equal(await panel.locator('#td78MachineBrowse,#tmMoveSearch,#tmCheck').count(),0);
  const known=page.locator('#td68MoveResult');
  await known.getByRole('heading',{name:/^Strength/}).waitFor();
  const acquisition=known.locator('details').first();
  await acquisition.locator(':scope > summary').getByText('Where to get Strength',{exact:true}).click();
  const owned=acquisition.getByText('Owned',{exact:true});
  await owned.waitFor();
  assert.equal(await known.getByText('Owned',{exact:true}).count(),1);
  await known.getByRole('button',{name:/Castelia Sewers/}).click();
  await page.locator('#mapsPage').waitFor();
  await page.locator('#backMaps').click();
  assert.ok(await query.isVisible());
  assert.equal(await query.inputValue(),'HM04 — Strength');
  const emptyBag=makeSave(23,5,35,{mask:4,machines:[]},[{species:523,pid:523,ability:78,item:216,moves:[209,86]}]).toString('base64');
  assert.equal(await page.evaluate(({id,bytes})=>takDexSaveSync.synchronize({teamId:id,bytes:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))}),{id,bytes:emptyBag}),'updated');
  assert.equal(await owned.count(),0);
  assert.doesNotMatch(await known.innerText(),/Not owned|Inventory unverified/);
  await page.locator('#td13AllMoveFilters').click();
  await page.locator('#td5FilterMode').selectOption('mon');
  await page.locator('#td5MonInput').fill('Emboar');
  await page.locator('#td5MonResults [data-value="emboar"]').click();
  await known.getByText('Emboar · Compatible now',{exact:true}).waitFor();
  await page.locator('#td72MoveFilterPanel [data-td78-clear-filters]').click();
  await page.locator('#td13AllMoveFilters').click();
  await panel.getByRole('button',{name:'Clear move search'}).click();
  await query.click();
  await page.waitForFunction(()=>document.querySelectorAll('#td68MoveSuggest [data-td68-machine]').length===101);
  await page.keyboard.press('Escape');
  const allFilter=page.locator('#td13AllMoveFilters'),byFilter=page.locator('#td72MoveFilters');
  const sameRow=async(selector,clear)=>{
   const [a,b]=await Promise.all([selector.boundingBox(),clear.boundingBox()]);
   assert.ok(a&&b&&b.x>=a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height);
  };
  for(const width of [360,412,1280])for(const light of [false,true]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   const [field,funnel]=await Promise.all([query.boundingBox(),allFilter.boundingBox()]);
   assert.equal(field.height,funnel.height);assert.equal(funnel.height,funnel.width);
   await allFilter.click();
   await sameRow(page.locator('#td72MoveTypeGame'),page.locator('#td72MoveFilterPanel [data-td78-clear-filters]'));
   await allFilter.click();
   await page.locator('#td72MoveTypeToggle').click();
   await byFilter.click();
   await sameRow(page.locator('#td5FilterMode'),page.locator('#td72MoveFilterPanel [data-td78-clear-filters]'));
   await page.locator('#td72MoveTypeToggle').click();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  }
  await allFilter.click();
  await page.locator('#td72MoveTypeToggle').click();
  await page.locator('#td72MoveTypeGame').selectOption('Black 2');
  await page.route('https://pokeapi.co/api/v2/type/grass',route=>route.fulfill({headers:{'access-control-allow-origin':'*'},json:{
   id:12,name:'grass',moves:['absorb','leaf-blade','sleep-powder'].map(name=>({name}))
  }}));
  await page.locator('[data-td72-move-type="grass"]').click();
  const category=page.locator('#td14MoveCategories');
  const resultsByType=page.locator('#td72MoveTypeResults');
  await resultsByType.locator('[data-td72-type-move="absorb"]').waitFor();
  assert.equal(await category.locator('button').count(),3);
  for(const [categoryName,example,excluded] of [
   ['Physical','leaf-blade','absorb'],['Status','sleep-powder','leaf-blade'],['Special','absorb','sleep-powder']
  ]){
   const button=category.getByRole('button',{name:categoryName});
   assert.equal((await button.boundingBox()).height,35);
   await button.click();
   await resultsByType.locator('[data-td72-type-move="'+example+'"]').waitFor();
   assert.equal(await resultsByType.locator('[data-td72-type-move="'+excluded+'"]').count(),0);
  }
  await page.route('https://pokeapi.co/api/v2/type/electric',route=>route.fulfill({headers:{'access-control-allow-origin':'*'},json:{
   id:13,name:'electric',moves:['discharge','thunderbolt','thunder-wave','wild-charge'].map(name=>({name}))
  }}));
  await page.locator('[data-td72-move-type="electric"]').click();
  const special=category.getByRole('button',{name:'Special'});
  if(await special.getAttribute('aria-pressed')!=='true')await special.click();
  await resultsByType.locator('[data-td72-type-move="thunderbolt"]').waitFor();
  const electricResults=await resultsByType.innerText();
  await panel.getByRole('tab',{name:'Comparison'}).click();
  await panel.getByRole('heading',{name:'Move Checker',exact:true}).waitFor();
  await panel.getByRole('tab',{name:'All Moves'}).click();
  await panel.getByRole('heading',{name:'Moves by Type',exact:true}).waitFor();
  await resultsByType.locator('[data-td72-type-move="thunderbolt"]').waitFor({timeout:3500});
  assert.equal(await resultsByType.innerText(),electricResults);
  assert.equal(await page.locator('#td72MoveTypeGame').inputValue(),'Black 2');
  assert.equal(await category.getByRole('button',{name:'Special'}).getAttribute('aria-pressed'),'true');
  await page.locator('#td72MoveTypeToggle').click();
  await allFilter.click();
  await page.locator('#td72MoveTypeGame').selectOption('Sword');
  await query.fill('TR00');await query.press('Enter');
  await known.getByRole('heading',{name:/^Swords Dance/}).waitFor();
  await known.getByText('Where to get Swords Dance',{exact:true}).click();
  await known.locator('[data-td13-machine-label]').filter({hasText:'TR00'}).waitFor();
  assert.equal(await known.getByText('Owned',{exact:true}).count(),0);
  await panel.getByRole('tab',{name:'Comparison'}).click();
  for(const width of [360,412])for(const light of [false,true]){
   await page.setViewportSize({width,height:850});
   await page.evaluate(light=>document.body.classList.toggle('light',light),light);
   for(const name of ['Thunderbolt','Wild Charge','Hidden Power']){
    await search.fill(name);
    await panel.getByRole('option',{name,exact:true}).click();
    const title=cards.locator('.td76-move-head strong').last();
    await title.getByText(name,{exact:true}).waitFor();
    assert.ok(await title.evaluate((el,name)=>{
     const text=el.firstChild;
     const words=name.split(' ');
     const r=document.createRange();
     let offset=0;
     for(const word of words){
      r.setStart(text,offset);r.setEnd(text,offset+word.length);offset+=word.length+1;
      const rects=[...r.getClientRects()];
      const badge=el.nextElementSibling?.getBoundingClientRect();
      if(rects.length!==1)return false;
      const wordRect=rects[0],header=el.parentElement.getBoundingClientRect();
      if(wordRect.left<header.left-.5||wordRect.right>header.right+.5)return false;
      if(badge&&wordRect.right>badge.left&&wordRect.bottom>badge.top&&wordRect.top<badge.bottom)return false;
     }
     const badge=el.nextElementSibling?.getBoundingClientRect();
     const header=el.parentElement.getBoundingClientRect();
     return badge&&Math.abs(badge.right-header.right)<1&&Math.abs(badge.top-header.top)<1
      &&parseFloat(getComputedStyle(el).fontSize)>=12;
    },name),`Title wrapped within a word or overlapped its badge: ${name} at ${width}px`);
    if(process.env.TD_BAT2_EVIDENCE&&name==='Thunderbolt')await cards.locator('.td76-move-head').last().screenshot({path:process.env.TD_BAT2_EVIDENCE+`/thunderbolt-${width}-${light?'light':'dark'}.jpg`,quality:75,type:'jpeg'});
   }
  }
  const state=await page.evaluate(()=>takDexStorageV78.read().state.teams);
  assert.equal(state[id].value.pokemon[0].moves[0].id,209);
  assert.deepEqual(errors,[]);
  console.log('Comparison scores and PP, live save refresh, HM/TR lookup, contextual comparison return, title geometry, full browse, map return and By Type passed');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
