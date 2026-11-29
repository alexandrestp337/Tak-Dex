const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright-core');
const target=process.env.TD_MAP_URL||'http://127.0.0.1:8940/';
const evidence=process.env.TD_MAP_EVIDENCE;
const groups=[
 ['Red','Blue'],['Yellow'],['Gold','Silver','Crystal'],['Ruby','Sapphire'],['Emerald'],
 ['FireRed','LeafGreen'],['Diamond','Pearl'],['Platinum'],['HeartGold','SoulSilver'],
 ['Black'],['White'],['Black 2'],['White 2'],['X','Y'],['Omega Ruby','Alpha Sapphire']
];
const anchors=['Pallet Town','Pallet Town','New Bark Town','Littleroot Town','Littleroot Town',
 'Pallet Town','Twinleaf Town','Twinleaf Town','New Bark Town','Striaton City','Striaton City',
 'Striaton City','Striaton City','Lumiose City','Littleroot Town'];
const representative={
 Red:['Route 1','Seafoam Islands'],Yellow:['Route 1','Seafoam Islands'],Gold:['Route 43','Lake of Rage'],
 Ruby:['Route 117','Granite Cave'],Emerald:['Route 117','Granite Cave'],FireRed:['Route 4','Mt. Moon'],
 Diamond:['Route 202','Lake Verity'],Platinum:['Route 202','Lake Verity'],HeartGold:['Route 43','Lake of Rage'],
 X:['Route 22','Santalune Forest'],'Omega Ruby':['Route 117','Battle Resort']
};
const locatorGame='#mapsCanvas svg';
const ready='#mapsCanvas canvas[data-ready=true]';
function key(s){return s.toLowerCase().replaceAll(' ','-');}
async function openMap(page,game,place){
 const start=performance.now();
 await page.evaluate(([game,place])=>window.takDexMapsV73.open(game,place),[game,place]);
 await page.locator(ready).waitFor();
 await page.waitForFunction(([game,place])=>{
  const map=document.querySelector('#mapsCanvas svg');return map?.dataset.mapGame===game&&map?.dataset.selection===place;
 },[game,key(place)]);
 return Math.round(performance.now()-start);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 if(evidence)fs.mkdirSync(evidence,{recursive:true});
 try{
  for(const [width,dpr,theme] of (process.env.TD_MAP_MOBILE_ONLY?[[360,3,'dark']]:[[360,3,'dark'],[412,2,'light'],[412,3,'dark'],[360,2,'light'],[1280,1,'dark']])){
   const context=await browser.newContext({viewport:{width,height:820},deviceScaleFactor:dpr,colorScheme:theme,hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'});
   await context.route('**/*',r=>r.request().url().startsWith(target)?r.continue():r.abort());
   try{
    const page=await context.newPage();const mapRequests=[];
    page.on('request',request=>{if(request.url().includes('/map-artwork/'))mapRequests.push(request.url());});
    await page.goto(target);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await page.evaluate(theme=>document.body.classList.toggle('light',theme==='light'),theme);
    await page.evaluate(()=>takDexMapsV73.setGameContext('Yellow'));
    assert.equal(await page.locator('#mapsCanvas canvas').count(),0,'Hidden map must not allocate or download');
    assert.equal(mapRequests.length,0,'No regional artwork request at launch');
    assert.equal(await page.locator('#mapsGame option').count(),25);
    const games=width===360&&theme==='dark'?groups.flat():groups.map(group=>group[0]);
    for(const game of games){
     const i=groups.findIndex(group=>group.includes(game)),anchor=anchors[i];
     const elapsed=await openMap(page,game,anchor);
     const geometry=await page.locator(locatorGame).evaluate(svg=>{
      const canvas=svg.previousElementSibling;
      const box=svg.viewBox.baseVal,rect=svg.getBoundingClientRect();
      return {ratio:box.width/box.height,rendered:rect.width/rect.height,pixels:canvas.width*canvas.height};
     });
     assert.ok(geometry.pixels>0&&geometry.pixels<6100000,game);
     const image=await page.evaluate(game=>{
      const image=window.takDexMapArtwork.forGame(game);return image&&{name:image.file,dims:image.dimensions};
     },game);
     if(image){
      assert.ok(Math.abs(geometry.ratio-image.dims[0]/image.dims[1])<0.0001,game);
      assert.ok(Math.abs(geometry.ratio-geometry.rendered)<0.015,game+' regular image ratio');
     }
     assert.equal(await page.locator('#mapsDetails h3').textContent(),anchor);
     if(evidence&&game===groups[i][0]&&theme==='dark'&&[360,1280].includes(width)){
      await page.locator('#mapsCanvas').screenshot({path:path.join(evidence,key(game)+'-'+width+'.png')});
     }
     await page.locator('#mapsFullscreen').click();
     await page.waitForFunction(()=>document.querySelector('#mapsCanvas svg')?.getAttribute('preserveAspectRatio')==='xMidYMid slice');
     assert.equal(await page.locator(locatorGame).getAttribute('data-selection'),key(anchor));
     const fullPixels=await page.locator(ready).evaluate(canvas=>canvas.width*canvas.height);
     assert.ok(fullPixels>0&&fullPixels<6100000);
     await page.locator('#mapsZoomIn').click();
     await page.locator('#mapsZoomReset').click();
     await page.waitForFunction(()=>document.querySelector('#mapsCanvas svg')?.dataset.selection===''&&
      document.getElementById('td73MapLayer')?.getAttribute('transform').endsWith('scale(1.00000)'));
     await page.locator('#mapsFullscreen').click();
     console.log(JSON.stringify({game,width,theme,dpr,elapsed,geometry,fullPixels}));
    }
    if(width===360&&theme==='dark'){
     for(const [game,[route,landmark]] of Object.entries(representative)){
      await openMap(page,game,anchors[groups.findIndex(group=>group.includes(game))]);
      await page.locator('#mapsZoomReset').click();
      await page.locator('#mapsCanvas').scrollIntoViewIfNeeded();
      const target=await page.locator('[data-kind=route][data-map-place="'+route+'"] .td73-route-hit').evaluate(line=>{
       const p=line.getPointAtLength(line.getTotalLength()/2).matrixTransform(line.getScreenCTM());
       return {x:p.x,y:p.y,hit:document.elementFromPoint(p.x,p.y)?.closest('[data-map-place]')?.dataset.mapPlace};
      });
      assert.equal(target.hit,route,'Route midpoint hit target for '+game);
      await page.touchscreen.tap(target.x,target.y);
      await page.waitForFunction(route=>document.querySelector('#mapsCanvas svg')?.dataset.selection===route,key(route));
      if(evidence)await page.locator('#mapsCanvas').screenshot({path:path.join(evidence,key(game)+'-route.png')});
      await page.evaluate(landmark=>takDexMapsV73.openLocation(landmark),landmark);
      assert.equal(await page.locator('#mapsDetails h3').textContent(),landmark);
      if(evidence)await page.locator('#mapsCanvas').screenshot({path:path.join(evidence,key(game)+'-landmark.png')});
      console.log('PASS route touch and landmark',game,route,landmark);
     }
     // Use Chromium's input dispatcher so pinch exercises the actual touch pointer handler.
     await page.evaluate(()=>takDexMapsV73.open('X'));
     await page.locator('#mapsZoomReset').click();
     const bounds=await page.locator('#mapsCanvas').boundingBox();
     const cdp=await context.newCDPSession(page);
     const points=distance=>[-distance,distance].map((delta,id)=>({x:Math.floor(bounds.x+bounds.width/2+delta),y:Math.floor(bounds.y+bounds.height/2),id}));
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(24)});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(68)});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     await page.waitForFunction(()=>!document.getElementById('td73MapLayer')?.getAttribute('transform').endsWith('scale(1.00000)'));
     console.log('PASS Chromium two-finger pinch zoom');

     await page.evaluate(()=>takDexMapsV73.open('X'));
     const search=page.locator('#mapsSearch');await search.fill('route 22');
     await page.locator('#mapsSuggestions').getByText('Route 22',{exact:true}).first().click();
     await page.waitForFunction(()=>document.querySelector('#mapsCanvas svg')?.dataset.selection==='route-22');
     assert.equal(await page.locator('[data-kind=route][data-map-place="Route 22"] .td74-route-visible').evaluate(e=>getComputedStyle(e).display),'none');
     await page.evaluate(()=>takDexMapsV73.open('FireRed','Mt. Ember'));
     assert.match(await page.locator('#mapsDetails').textContent(),/has not yet been positioned/);
     assert.equal(await page.locator('#mapsCanvas [data-map-place="Mt. Ember"]').count(),0);
     await page.evaluate(async()=>{
      await takDexMapArtwork.download('Red');
      await takDexMapArtwork.download('Blue');
      const cache=await caches.open(takDexMapArtwork.cacheName);
      if((await cache.keys()).length!==3)throw Error('duplicate shared image');
      await takDexMapArtwork.remove('Red');
      if(!(await takDexMapArtwork.status('Blue')).complete||(await takDexMapArtwork.status('Red')).complete)throw Error('shared removal');
      await takDexMapArtwork.download('Yellow');
      await takDexMapArtwork.download('X');
     });
     await context.setOffline(true);
     await page.reload();
     await openMap(page,'Blue','Pallet Town');
     await openMap(page,'Yellow','Pallet Town');
     await openMap(page,'X','Lumiose City');
     await page.evaluate(()=>takDexMapsV73.open('Gold','New Bark Town'));
     await page.locator('#mapsCanvas canvas[data-error]').waitFor();
     assert.match(await page.locator('#mapsCount').textContent(),/artwork unavailable/);
     const cleared=await page.evaluate(async()=>{
      await takDexMapArtwork.clear();
      return await caches.has(takDexMapArtwork.cacheName);
     });
     assert.equal(cleared,false);
     console.log('PASS offline reload of explicitly saved PNG/JPEG, shared receipt removal, missing-art fallback and clear');
    }
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
