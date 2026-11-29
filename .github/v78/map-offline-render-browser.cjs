const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright-core');

const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8940/';
const baseline=process.env.TD_MAP_BASELINE;
const evidence=process.env.TD_MAP_EVIDENCE;
const games=['Red','Yellow','Gold','Ruby','Emerald','FireRed','Diamond','Platinum',
 'HeartGold','Black','White','Black 2','White 2','Omega Ruby','X'];
const selector='#mapsCanvas canvas[data-ready=true]';

async function trackBitmap(page){
 await page.addInitScript(()=>{
  const {drawImage,clip}=CanvasRenderingContext2D.prototype;
  CanvasRenderingContext2D.prototype.drawImage=function(source,...dimensions){
   if(this.canvas.classList.contains('td82-map-bitmap')){
    const {a,d,e,f}=this.getTransform();
    this.canvas.drawn={dimensions,natural:[source.naturalWidth,source.naturalHeight],a,d,e,f,url:source.src};
   }
   return drawImage.call(this,source,...dimensions);
  };
  CanvasRenderingContext2D.prototype.clip=function(...args){
   if(this.canvas.classList.contains('td82-map-bitmap'))this.canvas.mapClipped=true;
   return clip.apply(this,args);
  };
 });
}
async function open(page,game){
 await page.evaluate(game=>takDexMapsV73.open(game),game);
 await page.locator(selector).waitFor();
 await page.waitForFunction(game=>document.querySelector('#mapsCanvas svg')?.dataset.mapGame===game,game);
}
async function inspect(page,game){
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const data=await page.evaluate(game=>{
  const svg=document.querySelector('#mapsCanvas svg');
  const layer=document.querySelector('#td73MapLayer');
  const canvas=document.querySelector('#mapsCanvas canvas');
  const {width,height}=svg.viewBox.baseVal;
  const {left,top,width:cssWidth,height:cssHeight}=canvas.getBoundingClientRect();
  const {dimensions,natural,a,d,e,f}=canvas.drawn;
  const [x,y,w,h]=dimensions;
  const reference=window.takDexMapArtwork?.forGame(game);
  const sequel=game.endsWith(' 2');
  const unova=reference?null:sequel?window.takDexB2W2:window.takDexUnovaV74;
  const placeElements=new Map([...layer.querySelectorAll('[data-map-place]')].map(node=>[node.dataset.mapPlace,node]));
  const unovaHeight=sequel?1400*3579/4469:1078;
  const knownUnova=(unova?.places||[]).filter(place=>placeElements.has(place.name)).map(place=>{
   const routeKey=place.name.toLowerCase().replace(' ','-');
   const points=place.kind==='route'?unova.routePaths[routeKey]||[[place.x,place.y]]:[[place.x,place.y]];
   return [place.name,place.kind,...points.flatMap(([x,y])=>[x*natural[0]/1400,y*natural[1]/unovaHeight])];
  });
  const anchors=(reference?.anchors||knownUnova).map(([name,kind,...coords])=>{
   const element=placeElements.get(name);
   const route=element?.querySelector('.td73-route-hit');
   const matrix=(route||element)?.getScreenCTM();
   const anchorPoints=[];
   for(let i=0;i<coords.length;i+=2){
    const point=route?.points[i/2]||new DOMPoint();
    const projected=new DOMPoint(point.x,point.y).matrixTransform(matrix);
    const expectedX=left+(a*(x+w*coords[i]/natural[0])+e)*cssWidth/canvas.width;
    const expectedY=top+(d*(y+h*coords[i+1]/natural[1])+f)*cssHeight/canvas.height;
    anchorPoints.push(Math.hypot(projected.x-expectedX,projected.y-expectedY));
   }
   return Math.max(...anchorPoints);
  });
  const ctx=canvas.getContext('2d');
  const pixels=[[6,6],[canvas.width-7,6],[6,canvas.height-7],[canvas.width-7,canvas.height-7],
   [Math.floor(canvas.width/2),Math.floor(canvas.height/2)]].map(p=>[...ctx.getImageData(...p,1,1).data]);
  return {natural,aspect:width/height,drawAspect:w/h,cssWidth,cssHeight,
   size:[canvas.width,canvas.height],mapClipped:canvas.mapClipped,mode:svg.getAttribute('preserveAspectRatio'),
   bounds:[a*x+e,d*y+f,a*(x+w)+e,d*(y+h)+f],
   anchors:anchors.length,maxAnchorError:Math.max(0,...anchors),pixels};
 },game);
 const {natural,aspect,drawAspect,size,mode,bounds,maxAnchorError}=data;
 const original=natural[0]/natural[1];
 assert.ok(Math.abs(aspect/original-1)<.000001,`${game} viewport aspect ${aspect} vs ${original}`);
 assert.ok(Math.abs(drawAspect/aspect-1)<.00001,`${game} bitmap aspect`);
 assert.ok(data.mapClipped&&maxAnchorError<.15,`${game} transform drift ${maxAnchorError}`);
 assert.equal(mode,'xMidYMid meet',game+' shared artwork fit');
 return {...data,coverage:[0,1].reduce((coverage,axis)=>coverage*Math.max(0,
  Math.min(size[axis],bounds[axis+2])-Math.max(0,bounds[axis]))/size[axis],1)};

}
function assertComplete(frame,game){
 for(const axis of [0,1]){
  const {bounds,size}=frame;
  assert.ok(bounds[axis]>=-1&&bounds[axis+2]<=size[axis]+1,game+' minimum zoom crops artwork');
  assert.ok(Math.abs(bounds[axis]-(size[axis]-bounds[axis+2]))<1,game+' minimum zoom is not centered');
 }
}
async function verifyBytes(page,game){
 return page.evaluate(async game=>{
  const art=takDexMapArtwork,asset=art.forPack(game),url=art.urlFor(asset);
  const response=await caches.match(url,{cacheName:art.cacheName});
  if(!response)throw Error('Missing explicit map receipt content for '+game);
  const bytes=await response.arrayBuffer();
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))]
   .map(byte=>byte.toString(16).padStart(2,'0')).join('');
  if(!(await art.status(game)).complete||hash!==asset.sha256||bytes.byteLength!==asset.bytes)
   throw Error('Offline map bytes differ for '+game);
  const type=asset.file.endsWith('.png')?'image/png':'image/jpeg';
  if(response.headers.get('content-type')!==type)throw Error('Incorrect offline MIME for '+game);
  return {bytes:bytes.byteLength,url};
 },game);
}
(async()=>{
 if(evidence)mkdirSync(evidence,{recursive:true});
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:820},deviceScaleFactor:2,reducedMotion:'reduce'});
  const page=await ctx.newPage();await trackBitmap(page);
  await ctx.route('**/*',route=>[origin,baseline].some(url=>url&&route.request().url().startsWith(url))?route.continue():route.abort());
  await page.goto(origin);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  if(baseline){
   const before=await ctx.newPage();
   await before.goto(baseline);await open(before,'FireRed');
   await open(page,'FireRed');
   const ref=await before.locator('#mapsCanvas').boundingBox(),square=await page.locator('#mapsCanvas').boundingBox();
   assert.equal(square.width,ref.width,'retain FireRed viewport width');
   assert.ok(Math.abs(square.height/ref.height-1)<.015,'square FireRed with a minimal height change');
   console.log(JSON.stringify({phase:'reference',accepted:[ref.width,ref.height],candidate:[square.width,square.height]}));
   await before.close();
  }
  for(const game of games){
   await page.evaluate(game=>takDexMapArtwork.download(game),game);
   const asset=await verifyBytes(page,game);
   console.log(JSON.stringify({phase:'download',game,...asset}));
  }
  const count=await page.evaluate(async()=> (await (await caches.open(takDexMapArtwork.cacheName)).keys()).length);
  assert.equal(count,30,'one file and one receipt per distinct artwork');
  // Load every map after an offline hard page reload from a clean in-memory renderer.
  await ctx.setOffline(true);await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  for(const width of [360,412,1280]){
   await page.setViewportSize({width,height:820});
   await page.evaluate(width=>document.body.classList.toggle('light',width===412),width);
   for(const game of games){
    await open(page,game);
    const regular=await inspect(page,game);
    assert.ok(Math.abs(regular.cssWidth-regular.cssHeight)<1,game+' regular viewport is square');
    assertComplete(regular,game);
    await page.locator('#mapsFullscreen').click();
    await page.locator('#mapsPage.td63-map-full').waitFor();
    const fullscreen=await inspect(page,game);
    assertComplete(fullscreen,game);
    if(width===360&&evidence)await page.locator('#mapsCanvas').screenshot({path:join(evidence,`${game.replaceAll(' ','-')}-offline-full.png`)});
    await page.locator('#mapsZoomIn').click();
    const canvas=await page.locator('#mapsCanvas').boundingBox();
    const center=[canvas.x+canvas.width/2,canvas.y+canvas.height/2];
    await page.mouse.move(...center);await page.mouse.down();
    await page.mouse.move(center[0]+canvas.width/2-10,center[1]+canvas.height/2-10,{steps:2});await page.mouse.up();
    const panned=await inspect(page,game);
    assert.ok(panned.coverage>=fullscreen.coverage-.001,game+' first zoom reduces empty space');
    if(fullscreen.coverage<.99)assert.ok(panned.coverage>fullscreen.coverage+.01,game+' first zoom must use the formerly empty area');
    await page.locator('#mapsZoomIn').evaluate(button=>{for(let i=0;i<10;i++)button.click();});
    const filled=await inspect(page,game);
    assert.ok(filled.coverage>.999,game+' maximum zoom retains empty stripes');
    await page.locator('#mapsZoomOut').evaluate(button=>{for(let i=0;i<12;i++)button.click();});
    const minimum=await inspect(page,game);
    assertComplete(minimum,game);
    assert.deepEqual(minimum.bounds,fullscreen.bounds,game+' zoom-out must restore complete artwork');
    await page.locator('#mapsZoomReset').click();
    await page.locator('#mapsFullscreen').click();
    const returned=await inspect(page,game);
    assert.deepEqual(returned.bounds,regular.bounds,`${game} changed after reset and return`);
    console.log(JSON.stringify({phase:'offline',width,game,regular,fullscreen,panned,filled:filled.coverage}));
   }
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
