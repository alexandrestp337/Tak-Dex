const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const fs=require('node:fs');
const evidence=process.env.TD_WEB015_EVIDENCE;
const {gunzipSync}=require('node:zlib');
const {crc16}=require('../../gen6-save.js');
const reference=require('../../db74/gen6-save-reference.json');

function kalosStarter(species,level,moves=[352,216]){
 const bytes=gunzipSync(fs.readFileSync(require.resolve('./fixtures/gen6/y.main.gz')));
 const start=0x14200+260,record=bytes.subarray(start,start+260);
 const ec=record.readUInt32LE(0);
 const trainer=require("./fixtures/gen6/y.json").ID32;
 const orders=['0123','0132','0213','0312','0231','0321','1023','1032','2013','3012','2031','3021',
  '1203','1302','2103','3102','2301','3201','1230','1320','2130','3120','2310','3210'];
 const order=orders[((ec>>>13)&31)%24];
 const crypt=(from,to)=>{
  let seed=ec;
  for(let i=from;i<to;i+=2){
   seed=(Math.imul(seed,0x41c64e6d)+0x6073)>>>0;
   record.writeUInt16LE(record.readUInt16LE(i)^(seed>>>16),i);
  }
 };
 crypt(8,232);crypt(232,260);
 const field=offset=>{
  const relative=offset-8,block=Math.floor(relative/56);
  return 8+Number(order[block])*56+relative%56;
 };
 record.writeUInt16LE(species,field(8));
 record.writeUInt32LE(trainer,field(0x0c));
 record.writeUInt16LE(0,field(10));
 record[field(20)]=67;
 record[field(21)]=1;
 for(let slot=0;slot<4;slot++){
  record.writeUInt16LE(moves[slot]??0,field(0x5a+2*slot));
  record[field(0x62+slot)]=moves[slot]?10:0;
  record[field(0x66+slot)]=0;
 }
 record[0xec]=level;
 let checksum=0;
 for(let i=8;i<232;i+=2)checksum+=record.readUInt16LE(i);
 record.writeUInt16LE(checksum&0xffff,6);
 crypt(8,232);crypt(232,260);
 const [offset,length]=reference.versions.xy.blocks[18];
 bytes.writeUInt16LE(crc16(bytes.subarray(offset,offset+length)),bytes.length-0x200+20+18*8+6);
 return bytes;
}


const {createServer}=require('node:http');
const {resolve,extname}=require('node:path');
const root=resolve(__dirname,'../..');
let origin=process.argv[2];
const baseline=process.env.TD_WEB015_BASELINE==='1';
const prior=process.env.TD_WEB015_R2_PRIOR==='1';
const visual=process.env.TD_WEB015_R2_VISUAL==='1';
const onlyOwnership=process.env.TD_WEB015_R2_OWNERSHIP==='1';
const r3=process.env.TD_WEB015_R3_VISUAL==='1';
const r3Prior=process.env.TD_WEB015_R3_PRIOR==='1';
const r4=process.env.TD_WEB015_R4_VISUAL==='1';
const r4Prior=process.env.TD_WEB015_R4_PRIOR==='1';
const v103=process.env.TD_WEB016_V103==='1';
const snapshot=v103?'f845f5d2f83af8440fb5b791ae2513fb074b787d':r4Prior?'2148a58887564b447f1b0db90833edc032509d2c':r3Prior?'13f6ed8e0adfc1c68fac9447d7de16fc2141f8af':'27a30b33d469db86053abbb171e88adf19ab5842';
const editions = [
  ['X','Aquacorde Town'], ['Y','Route 2'], ['Omega Ruby','Fallarbor Town'],
  ['Alpha Sapphire','Route 101'], ['Black 2','Aspertia City'], ['Platinum','Jubilife City'],
];
const planned = [
  [445,'garchomp',['dragon','ground'],443,'443|ground-ambush|Route 13|26|28','Gible','After Badge 4'],
  [658,'greninja',['water','dark'],656,'656|gift|Aquacorde Town|5|5','Froakie','Evolution · Lv. 36'],
  [663,'talonflame',['fire','flying'],661,'661|walk|Route 2|2|3','Fletchling','Evolution · Lv. 35'],
  [3,'venusaur',['grass','poison'],2,'2|walk|Friend Safari · Grass|30|30|friend-safari-slot-2','Ivysaur','Friend Safari · Postgame'],
  [448,'lucario',['fighting','steel'],447,'447|walk|Route 22|6|7','Riolu',''],
];

async function start(page, preview=true,artFixture=false) {
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin))return route.continue();
   const sprites=artFixture&&process.env.TD_WEB015_R3_SPRITES;
   const prefix='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
   if(artFixture&&url.startsWith(prefix)){
    const asset=url.slice(prefix.length);
    const path=sprites?resolve(sprites,asset.replaceAll('/','_')):
     /^(?:other\/official-artwork\/)(?:shiny\/)?(?:656|658)\.png$/.test(asset)?resolve(root,'icon-192.png'):null;
    if(path&&fs.existsSync(path))return route.fulfill({path,contentType:'image/png',headers:{'access-control-allow-origin':'*'}});
   }
   return route.abort();
  });
  if(preview)await page.addInitScript(({editions,planned,visual})=>{
    const slots = planned.map(([id,name,types,startId,route])=>({id,name,types,
      plannedMoves:name==='greninja'?(visual?['surf','dark-pulse','ice-beam','power-up-punch']
       .map(move=>({move,purpose:'keep'})):[{move:'night-slash',purpose:'keep',reminderFor:'night-slash'}]):
        name==='talonflame'?[{move:'flame-charge',purpose:'keep'}]:[],
      acquisitionRoute:{id:route,startId}}));
    if(!localStorage.getItem('takdex-v78-state-v1')){
      const teams=Object.fromEntries(editions.map(([game],i)=>['team'+i,{revision:1,value:{
        id:'team'+i,name:i%2?'Y':'A longer team name',game,
        pokemon:Array.from({length:6},(_,slot)=>slot<[2,4,6,2,4,0][i]?
          {id:25,name:'pikachu',types:['electric'],level:5+slot,moves:[]}:null)
      }}]));
      const plans={'Y:team1':{revision:1,value:{game:'Y',planVersion:1,slots:[...slots,null],deadline:'badge-2'}}};
      localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams,plans,links:{}}));
    }
  },{editions,planned,visual});
  await page.goto(preview?origin:origin+'?production=1');
  await page.locator('#takdex-splash.visible:not(.fade-out)').waitFor({state:'hidden'});
}

(async()=>{
  let server;
  if(!baseline){
   const media={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json',
    '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
   const overlay=new Map((prior||r3Prior||r4Prior||v103?['index.html','app.js','styles.css','maps.js','sw.js']:[]).map(name=>
    [resolve(root,name),require('node:child_process').execFileSync('git',['show',snapshot+':'+name],{cwd:root})]));
   server=createServer((request,response)=>{
    const url=new URL(request.url,'http://localhost');
    const file=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
    if(!file.startsWith(root+'/'))return response.writeHead(403).end();
    try{
     let bytes=overlay.get(file)||fs.readFileSync(file);
     if(file===resolve(root,'index.html')&&!url.searchParams.has('production')){
      bytes=bytes.toString().replace('<head>','<head><meta name="takdex-preview" content="owner"><meta name="takdex-map-artwork" content="gen6">');
     }
     response.writeHead(200,{'Content-Type':media[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
    }catch{response.writeHead(404).end();}
   });
   await new Promise(done=>server.listen(0,'127.0.0.1',done));
   origin='http://127.0.0.1:'+server.address().port+'/';
  }
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:360,height:850},isMobile:true,hasTouch:true,...((r3||r4)&&{serviceWorkers:'block'})});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.stack));
    await start(page,true,r3);
    if(r4){
     await require('./web015-r4-render.cjs')(page,{prior:r4Prior,v103,evidence,save:kalosStarter(656,8,[45,145,1,98])});
     assert.deepEqual(errors,[]);
     return;
    }
    if(r3){
     const sprites=process.env.TD_WEB015_R3_SPRITES;
     await require('./web015-r3-render.cjs')(page,{prior:r3Prior,evidence,sprites,save:kalosStarter(656,8,[45,145,1,98])});
     if(process.env.TD_WEB015_R3_ART==='1')await require('./web015-r3-art.cjs')(page,{prior:r3Prior,sprites});
     assert.deepEqual(errors,[]);
     return;
    }
    if(visual){
     await require('./web015-r2-render.cjs')(page,{prior,evidence});
     return;
    }
    if(!onlyOwnership){
    const team=page.locator('[data-td71-toggle=team1]');
    const panel=page.locator('[data-td9-web-save=team1]');
    const planner=page.locator('[data-td41-team-plan=team1]');
    const expand=async header=>{if(await header.getAttribute('aria-expanded')!=='true')await header.click();};
    await expand(team);
    if(baseline){
      assert.equal(await panel.count(),0);
      await page.locator('.td76-save input[type=file]').waitFor();
      return;
    }
    await panel.locator('summary').waitFor();
    await expand(page.locator('[data-td71-toggle=team5]'));
    assert.equal(await page.locator('[data-td9-web-save=team5]').count(),0);
    await expand(team);
    const geometry=()=>page.evaluate(()=>{
      const node=document.querySelector('[data-td9-web-save=team1]');
      const summary=node.querySelector('summary');
      const planner=node.parentElement.querySelector('[data-td41-team-plan]');
      const box=el=>el.getBoundingClientRect(), style=el=>getComputedStyle(el);
      return {
        sync:[box(node).width,box(node).height,box(summary.firstElementChild).x,
          box(summary.firstElementChild).y-box(node).y,box(summary.lastElementChild).x,
          style(node).borderRadius,style(node).borderTopWidth],
        planner:[box(planner).width,box(planner).height,box(planner.firstElementChild).x,
          box(planner.firstElementChild).y-box(planner).y,box(planner.lastElementChild).x,
          style(planner).borderRadius,style(planner).borderTopWidth]
      };
    });
    await planner.waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('[data-td9-web-save=team1]')?.getBoundingClientRect().width>0);
    {
      for(const width of [360,412,1280])for(const light of [false,true]){
        await page.setViewportSize({width,height:850});
        await page.locator('body').evaluate((el,value)=>el.classList.toggle('light',value),light);
        await expand(team);
        const dims=await geometry();
        assert.equal(dims.sync[1],46);
        assert.deepEqual([...dims.sync.slice(0,2),...dims.sync.slice(5)],[...dims.planner.slice(0,2),...dims.planner.slice(5)]);
        for(const i of [2,3,4])assert.ok(Math.abs(dims.sync[i]-dims.planner[i])<=1,[dims.sync,dims.planner].join(' / '));
        if(evidence)await panel.screenshot({path:`${evidence}/save-sync-${width}-${light?'light':'dark'}.png`});
        for(let i=0;i<editions.length;i++){
          const header=page.locator('[data-td71-toggle=team'+i+']');
          assert.equal(await header.locator('.td-a-team-count').getAttribute('aria-label'),[2,4,6,2,4,0][i]+' of 6 Pokémon');
          for(let pass=0;pass<2;pass++){
            const delta=await header.locator('.td-a-team-identity').evaluate(el=>
              Math.abs(el.querySelector('strong').getBoundingClientRect().left-el.querySelector('small').getBoundingClientRect().left));
            assert.ok(delta<=1,editions[i][0]+' header mismatch '+delta);
            await header.click();
          }
        }
      }
      await expand(team);
      await panel.locator('summary').waitFor();
      await panel.locator('summary').click();
      const trigger=panel.getByRole('button',{name:'Import save'});
      await trigger.waitFor();
      const [picker]=await Promise.all([page.waitForEvent('filechooser'),trigger.press('Enter')]);
      assert.equal(await picker.element().getAttribute('data-save-file'),'team1');
      await picker.setFiles([]);
      await panel.getByText(/Actual progression not synchronized|Read-only save snapshot/).waitFor();
      if(evidence)await panel.screenshot({path:evidence+'/save-sync-expanded.png'});
      await panel.locator('summary').click();
    }
    await expand(team);
    await planner.click();
    const status=page.locator('#td4Slots .td772-plan-status');
    await status.first().waitFor();
    for(const width of [360,412])for(const light of [false,true]){
      await page.setViewportSize({width,height:850});
      await page.locator('body').evaluate((el,value)=>el.classList.toggle('light',value),light);
      for(const [i,item] of planned.entries()){
        await status.nth(i).getByText('Obtain '+item[5],{exact:true}).waitFor();
        const lines=(await status.nth(i).innerText()).trim().split('\n');
        assert.ok(lines.includes('Obtain '+item[5]),lines.join('/'));
        if(item[6])assert.deepEqual(lines,['Obtain '+item[5],item[6]]);
        else assert.deepEqual(lines,['Planned acquisition','Obtain Riolu']);
      }
    }
    const gym=page.locator('#td77Gyms');
    const readiness=gym.locator('[data-td-pln-trainer]');
    await gym.evaluate(node=>{node.closest('details').open=true;});
    await readiness.selectOption('Ramos');
    const gogoat=gym.getByRole('button',{name:/Gogoat: Actual/});
    await page.waitForFunction(()=>document.querySelector('#td77Gyms button[aria-label^="Gogoat:"]')?.getAttribute('aria-label')?.includes('Planned Super-effective'));
    {
      await gogoat.click();
      const details=gym.locator('.td43-league-detail:visible');
      assert.match(await details.innerText(),/Actual · None/);
      assert.match(await details.innerText(),/Fletchinder|Fletchling/);
      assert.match(await details.innerText(),/Flame Charge/);
      const scales=page.locator('[data-td77-resource="Heart Scale"]');
      await scales.waitFor({state:'attached'});
      assert.match(await scales.textContent(),/Heart Scale · 1 needed/);
      assert.match(await scales.textContent(),/Required after deadline1/);
    }
    const checkBadge=async(selector,label)=>{
      const badge=page.locator(selector).first();
      await badge.scrollIntoViewIfNeeded();
      await badge.evaluate(el=>window.addEventListener('click',()=>{
       window.web015Origin={y:el.getBoundingClientRect().top,section:el.closest('main > section').id,
        types:el.dataset.td14Types};
      },{capture:true,once:true}));
      await badge.click();
      const before=await page.evaluate(()=>window.web015Origin);
      const back=page.locator('[data-td-type-back]');
      await back.waitFor();
      await page.waitForFunction(()=>{
        const back=document.querySelector('[data-td-type-back]').getBoundingClientRect();
        const title=document.querySelector('[data-td-type-section=defense] h3').getBoundingClientRect();
        return back.top>=0&&title.top>=0&&Math.max(back.bottom,title.bottom)<innerHeight;
      });
      console.log(label,'Back y =',(await back.boundingBox()).y);
      await back.click();
      await badge.waitFor();
      await page.waitForFunction(({selector,y,section,types})=>{
       const link=document.querySelector(selector);
       return link?.closest('main > section').id===section&&link.dataset.td14Types===types&&Math.abs(link.getBoundingClientRect().y-y)<=2;
      },{selector,...before});
    };
    for(const light of [false,true]){
      await page.locator('body').evaluate((el,value)=>el.classList.toggle('light',value),light);
      await checkBadge('#td4Slots [data-td14-types]',light?'Planner light':'Planner dark');
    }
    {
      for(const light of [false,true]){
        await page.locator('body').evaluate((el,value)=>el.classList.toggle('light',value),light);
        await page.evaluate(()=>takDexBattleNavigationV73.showDex('froakie','team',{game:'Y',id:656}));
        await checkBadge('#dexPage [data-td14-types]','Pokédex');
        await page.evaluate(()=>takDexMoveV68.open('water-pulse','more','Y'));
        await checkBadge('#td68MovePage [data-td14-types]','Move Checker');
        await page.locator('#battleTab').click();
        await page.locator('#foeInput').fill('lucario');
        await page.locator('#foeResults button').filter({hasText:'Lucario'}).first().click();
        await checkBadge('#battlePage [data-td14-types]','Battle');
        await page.evaluate(()=>tdUxOpenTypeChecker());
        assert.equal(await page.evaluate(()=>window.scrollY),0);
        await page.locator('#backTypeChecker').click();
      }
      await page.locator('#teamsTab').click();
      await expand(team);
      await planner.click();
      await status.first().waitFor();
    }
    const options=await page.locator('#mapsGame option').evaluateAll(nodes=>nodes.map(node=>node.value));
    const mapEditions=['Red','Blue','Yellow','Gold','Silver','Crystal','Ruby','Sapphire','Emerald','FireRed','LeafGreen','Diamond','Pearl','Platinum','HeartGold','SoulSilver','Black','White','Black 2','White 2','X','Y','Omega Ruby','Alpha Sapphire'];
    assert.deepEqual(options.filter(Boolean),mapEditions);
    {
      await page.evaluate(()=>takDexBattleNavigationV73.showDex('fletchling','team',{game:'Y',id:661}));
      const mapButton=page.getByRole('button',{name:'Encounter map',exact:true});
      await mapButton.click();
      await page.locator('#mapsCanvas svg[data-map-game=Y]').waitFor();
      await page.locator('#backMaps').click();
      await mapButton.waitFor();
      const encounters=page.locator('#td56DexEncounters');
      if(await encounters.getAttribute('open')===null)await encounters.locator(':scope > summary').click();
      const route2=encounters.locator('[data-td74-dex-map]').filter({hasText:'Route 2'}).first();
      await route2.click();
      await page.locator('#mapsDetails h3').getByText('Route 2',{exact:true}).waitFor();
      await page.locator('#backMaps').click();
      await route2.waitFor();
      await page.evaluate(()=>takDexBattleNavigationV73.showDex('greninja','team',{game:'Y',id:658}));
      const learnset=page.locator('[data-dex-section=learnset]');
      if(await learnset.getAttribute('open')===null)await learnset.locator(':scope > summary').click();
      const reminder=learnset.locator('[data-td74-dex-map="Dendemille Town"]').first();
      await reminder.waitFor({state:'attached'});
      const reminderDisclosure=reminder.locator('xpath=ancestor::details[1]');
      if(await reminderDisclosure.getAttribute('open')===null)await reminderDisclosure.locator(':scope > summary').click();
      await reminder.click();
      await page.locator('#mapsDetails h3').getByText('Dendemille Town',{exact:true}).waitFor();
      await page.locator('#backMaps').click();
      await reminder.waitFor();
      await page.locator('#teamsTab').click();
      await expand(page.locator('[data-td71-toggle=team4]'));
      await page.locator('[data-td41-team-plan=team4]').click();
      await gym.evaluate(node=>{node.closest('details').open=true;});
      await readiness.selectOption('Roxie');
      const gymMap=gym.locator('.td775-gym-header .td74-dex-map-link');
      await gymMap.click();
      await page.locator('#mapsCanvas svg[data-map-game="Black 2"]').waitFor();
      await page.locator('#mapsDetails h3').getByText('Virbank City',{exact:true}).waitFor();
      await page.locator('#backMaps').click();
      await gymMap.waitFor();
      await page.locator('#teamsTab').click();
      await expand(team);
      await planner.click();
      await page.locator('#td4TeamPlannerPage').waitFor();
      const riolu=page.locator('[data-td4-slot="4"]');
      if(await riolu.getAttribute('aria-expanded')!=='true')await riolu.click();
      await page.locator('#td77SlotRoute [data-td78-acquisition]').click();
      const acquisition=page.locator('#td78AcquisitionDialog');
      const route22=acquisition.getByRole('button',{name:/Route 22/}).first();
      await route22.click();
      await page.locator('#mapsDetails h3').getByText('Route 22',{exact:true}).waitFor();
      await page.locator('#backMaps').click();
      await riolu.waitFor();
      if(await acquisition.isVisible())await acquisition.press('Escape');
      const localDownloads=[];
      page.on('request',request=>{
        if(request.headers()['x-takdex-map-download'])localDownloads.push(request.url());
      });
      for(const [game,place] of editions.slice(0,4)){
        await page.evaluate(async game=>{
          await takDexMapArtwork.download(game);
          await takDexMapArtwork.download(game);
        },game);
        assert.deepEqual(await page.evaluate(async game=>{
          const {registered,complete}=await takDexMapArtwork.status(game);
          return [registered,complete];
        },game),[true,true]);
        await page.evaluate(([game,place])=>takDexMapsV73.open(game,place),[game,place]);
        await page.locator('#mapsDetails h3').getByText(place,{exact:true}).waitFor();
        await page.locator('.td82-map-bitmap[data-ready=true]').waitFor();
        assert.equal(await page.locator('#mapsCanvas svg').getAttribute('data-map-game'),game);
        const fullscreen=page.locator('#mapsFullscreen');
        const mapLayer=page.locator('#td73MapLayer');
        await fullscreen.click();
        assert.equal(await fullscreen.getAttribute('aria-pressed'),'true');
        const initialZoom=await mapLayer.getAttribute('transform');
        await page.locator('#mapsZoomIn').click();
        assert.notEqual(await mapLayer.getAttribute('transform'),initialZoom);
        await page.locator('#mapsZoomIn').click();
        const beforePan=await mapLayer.getAttribute('transform');
        const viewport=await page.locator('#mapsCanvas svg').boundingBox();
        const x=viewport.x+viewport.width/2,y=viewport.y+viewport.height/2;
        await page.mouse.move(x,y);
        await page.mouse.down();
        await page.mouse.move(x+37,y+30,{steps:4});
        await page.mouse.up();
        assert.notEqual(await mapLayer.getAttribute('transform'),beforePan);
        await fullscreen.click();
        if(game==='Y'||game==='Omega Ruby'){
          const reminder=game==='Y'?'Dendemille Town':'Fallarbor Town';
          await page.locator('#mapsSearch').fill(reminder);
          await page.locator('#mapsSuggestions [data-map-result]').filter({hasText:reminder}).first().click();
          await page.locator('#mapsDetails h3').getByText(reminder,{exact:true}).waitFor();
        }
        await page.locator('#backMaps').click();
        await page.locator('#td4TeamPlannerPage').waitFor();
      }
      assert.equal(localDownloads.length,2);
      await page.waitForFunction(()=>navigator.serviceWorker.controller);
      await page.reload();
      assert.deepEqual(await page.evaluate(async games=>Promise.all(games.map(async game=>(await takDexMapArtwork.status(game)).complete)),editions.slice(0,4).map(([game])=>game)),[true,true,true,true]);
      await page.evaluate(async()=>{for(const name of await caches.keys())if(name==='takdex-map-artwork-v1'){
       const cache=await caches.open(name);
       for(const game of ['X','Y','Omega Ruby','Alpha Sapphire']){
        const image=takDexMapArtwork.forGame(game),response=await cache.match(takDexMapArtwork.urlFor(image));
        if(response.headers.get('x-takdex-map-sha256')!==image.sha256|| (await response.arrayBuffer()).byteLength!==image.bytes)
         throw Error('Unverified cached artwork for '+game);
       }
      }});
      await page.context().setOffline(true);
      await page.reload();
      await page.evaluate(()=>takDexMapsV73.open('Y','Route 2'));
      await page.locator('.td82-map-bitmap[data-ready=true]').waitFor();
      const web=await browser.newPage();
      await start(web,false);
      assert.deepEqual(await web.locator('#mapsGame option').evaluateAll(nodes=>nodes.map(node=>node.value).filter(Boolean)),mapEditions);
    }
    }
    const lifecycle=await browser.newPage({viewport:{width:412,height:850}});
    await start(lifecycle);
    await lifecycle.evaluate(()=>td78Store.commit(state=>{
      const plan=structuredClone(state.plans['Y:team1'].value);
      plan.slots[1].plannedMoves=['surf','dark-pulse','ice-beam','power-up-punch']
       .map(move=>({move,purpose:'keep'}));
      plan.slots[1].locked=true;
      td78Store.replace(state,'plans','Y:team1',plan);
    }));
    const party=()=>lifecycle.evaluate(()=>td78Store.read().state.teams.team1.value.pokemon);
    const savedPlan=()=>lifecycle.evaluate(()=>td78Store.read().state.plans['Y:team1'].value.slots[1]);
    const upload=async (species,level)=>{
     const card=lifecycle.locator('[data-td71-toggle=team1]');
     if(await card.getAttribute('aria-expanded')!=='true')await card.click();
     const details=lifecycle.locator('[data-td9-web-save=team1]');
     if(await details.getAttribute('open')===null)await details.locator('summary').click();
     await details.locator('input').setInputFiles({name:'main',mimeType:'application/octet-stream',buffer:kalosStarter(species,level)});
     await lifecycle.waitForFunction(species=>td78Store.read().state.teams.team1.value.pokemon[1]?.id===species,species);
     assert.ok(await details.getAttribute('open')!==null);
    };
    await upload(656,8);
    const identity=(await party())[1].saveStats.identity;
    const originalPlan=await savedPlan();
    await lifecycle.locator('[data-td41-team-plan=team1]').click();
    const target=lifecycle.locator('[data-td4-slot="1"]');
    await target.waitFor();
    await lifecycle.waitForFunction(()=>td78Store.read().state.plans['Y:team1'].value.slots[1].fulfilledStage===656,undefined,{timeout:5000});
    assert.match(await target.innerText(),/Froakie/);
    assert.doesNotMatch(await target.innerText(),/Obtain Froakie/);
    assert.equal((await savedPlan()).fulfilledPid,identity);
    const normalizedPlan=await savedPlan();
    assert.equal(normalizedPlan.confirmedCandidate,undefined);
    assert.deepEqual(normalizedPlan.plannedMoves.map(({move,purpose})=>({move,purpose})),originalPlan.plannedMoves);
    if(evidence)await target.screenshot({path:evidence+'/planner-bound-froakie.png'});
    const reopen=async()=>{
     const header=lifecycle.locator('[data-td71-toggle=team1]');
     if(await header.getAttribute('aria-expanded')!=='true')await header.click();
     await lifecycle.locator('[data-td41-team-plan=team1]').click();
     await target.waitFor();
    };
    await lifecycle.evaluate(originalPlan=>td78Store.commit(state=>{
     const plan=structuredClone(state.plans['Y:team1'].value);
     plan.slots[1]=originalPlan;
     td78Store.replace(state,'plans','Y:team1',plan);
    }),originalPlan);
    await lifecycle.reload();
    await reopen();
    await lifecycle.waitForFunction(()=>td78Store.read().state.plans['Y:team1'].value.slots[1].fulfilledStage===656);
    assert.doesNotMatch(await target.innerText(),/Obtain Froakie/);
    if(await target.getAttribute('aria-expanded')!=='true')await target.click();
    const moveRow=lifecycle.locator('#td41MoveSlots .td77-move-comparison').filter({hasText:'Surf'}).first();
    await moveRow.waitFor();
    assert.ok(await moveRow.locator('.td-metric-token b').count());
    if(evidence){
     await moveRow.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     const clip=await moveRow.boundingBox();
     if(clip)await lifecycle.screenshot({path:evidence+'/planner-froakie-paired-moves.png',clip});
    }
    await lifecycle.locator('#teamsTab').click();
    await upload(657,20);
    assert.equal((await party())[1].saveStats.identity,identity);
    await lifecycle.reload();
    assert.equal((await party())[1].id,657);
    const after=await savedPlan();
    assert.equal(after.id,658);
    assert.deepEqual(after.plannedMoves.map(({move,purpose})=>({move,purpose})),originalPlan.plannedMoves);
    assert.deepEqual(after.acquisitionRoute,originalPlan.acquisitionRoute);
    assert.equal(after.locked,true);
    await reopen();
    await lifecycle.waitForFunction(()=>td78Store.read().state.plans['Y:team1'].value.slots[1].fulfilledStage===657);
    await target.getByText('Frogadier',{exact:true}).waitFor();
    if(evidence)await target.screenshot({path:evidence+'/planner-reopened-frogadier.png'});
    console.log('Y manual Froakie import, planned Greninja, Frogadier identity and reload passed');
    await lifecycle.close();
    if(!onlyOwnership){
     const review=await browser.newPage({viewport:{width:360,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block'});
     review.on('pageerror',error=>errors.push(error.stack));
     await start(review,true,true);
     await require('./web015-r3-render.cjs')(review,{save:kalosStarter(656,8,[45,145,1,98])});
     await review.close();
     const expanded=await browser.newPage({viewport:{width:360,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block'});
     expanded.on('pageerror',error=>errors.push(error.stack));
     await start(expanded);
     await require('./web015-r4-render.cjs')(expanded,{save:kalosStarter(656,8,[45,145,1,98])});
     await expanded.close();
    }
    assert.deepEqual(errors,[]);
    console.log('Save Sync geometry, Team names, five acquisition tiles, contextual Back and four hashed maps passed');
  }finally{
    await browser.close();
    if(server)await new Promise(done=>server.close(done));
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
