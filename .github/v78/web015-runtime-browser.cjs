const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const fs=require('node:fs');
const evidence=process.env.TD_WEB015_EVIDENCE;

const {createServer}=require('node:http');
const {resolve,extname}=require('node:path');
const root=resolve(__dirname,'../..');
let origin=process.argv[2];
const baseline=process.env.TD_WEB015_BASELINE==='1';
const editions = [
  ['X','Aquacorde Town'], ['Y','Route 2'], ['Omega Ruby','Fallarbor Town'],
  ['Alpha Sapphire','Route 101'], ['Black 2','Aspertia City'],
];
const planned = [
  [445,'garchomp',['dragon','ground'],443,'443|ground-ambush|Route 13|26|28','Gible','After Badge 4'],
  [658,'greninja',['water','dark'],656,'656|gift|Aquacorde Town|5|5','Froakie','Evolution · Lv. 36'],
  [663,'talonflame',['fire','flying'],661,'661|walk|Route 2|2|3','Fletchling','Evolution · Lv. 35'],
  [3,'venusaur',['grass','poison'],2,'2|walk|Friend Safari · Grass|30|30|friend-safari-slot-2','Ivysaur','Friend Safari · Postgame'],
  [448,'lucario',['fighting','steel'],447,'447|walk|Route 22|6|7','Riolu',''],
];

async function start(page, preview=true) {
  await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
  if(preview)await page.addInitScript(({editions,planned})=>{
    const slots = planned.map(([id,name,types,startId,route])=>({id,name,types,
      plannedMoves:name==='greninja'?[{move:'night-slash',purpose:'keep',reminderFor:'night-slash'}]:
        name==='talonflame'?[{move:'flame-charge',purpose:'keep'}]:[],
      acquisitionRoute:{id:route,startId}}));
    if(!localStorage.getItem('takdex-v78-state-v1')){
      const teams=Object.fromEntries(editions.map(([game],i)=>['team'+i,{revision:1,value:{
        id:'team'+i,name:i%2?'Y':'A longer team name',game,
        pokemon:[{id:25,name:'pikachu',types:['electric'],level:5,moves:[]},null,null,null,null,null]
      }}]));
      const plans={'Y:team1':{revision:1,value:{game:'Y',planVersion:1,slots:[...slots,null],deadline:'badge-2'}}};
      localStorage.setItem('takdex-v78-state-v1',JSON.stringify({schema:2,revision:1,teams,plans,links:{}}));
    }
  },{editions,planned});
  await page.goto(preview?origin:origin+'?production=1');
  await page.locator('#takdex-splash.visible:not(.fade-out)').waitFor({state:'hidden'});
}

(async()=>{
  let server;
  if(!baseline){
   const media={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json',
    '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
   server=createServer((request,response)=>{
    const url=new URL(request.url,'http://localhost');
    const file=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
    if(!file.startsWith(root+'/'))return response.writeHead(403).end();
    try{
     let bytes=fs.readFileSync(file);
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
    const page=await browser.newPage({viewport:{width:360,height:850},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.stack));
    await start(page);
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
      const before=(await badge.boundingBox()).y;
      await badge.click();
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
      await page.waitForFunction(({selector,y})=>Math.abs(document.querySelector(selector).getBoundingClientRect().y-y)<=1,{selector,y:before});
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
    const legacy=['Emerald','Platinum','Black','White','Black 2','White 2'];
    assert.deepEqual(new Set(options.filter(Boolean)),new Set([...legacy,...editions.slice(0,4).map(([game])=>game)]));
    {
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
      assert.deepEqual(new Set(await web.locator('#mapsGame option').evaluateAll(nodes=>nodes.map(node=>node.value).filter(Boolean))),new Set(legacy));
    }
    assert.deepEqual(errors,[]);
    console.log('Save Sync geometry, Team names, five acquisition tiles, contextual Back and four hashed maps passed');
  }finally{
    await browser.close();
    if(server)await new Promise(done=>server.close(done));
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
