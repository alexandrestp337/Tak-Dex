const assert=require('node:assert/strict');
const {mkdirSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright-core');

const origin=process.env.TD_MAP_URL||'http://127.0.0.1:8940/';
const baseline=process.env.TD_MAP_BASELINE;
const evidence=process.env.TD_MAP_EVIDENCE;
const games=['Red','Yellow','Gold','Ruby','Emerald','FireRed','Diamond','Platinum',
 'HeartGold','Black','White','Black 2','White 2','Omega Ruby','X'];
const unova=games.slice(9,13);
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
  const anchors=(reference?.anchors||[]).map(([name,kind,...coords])=>{
   const element=[...layer.querySelectorAll('[data-map-place]')].find(n=>n.dataset.mapPlace===name);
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
 assert.ok(Math.abs(aspect/original-1)<.0005,`${game} viewport aspect ${aspect} vs ${original}`);
 assert.ok(Math.abs(drawAspect/aspect-1)<.00001,`${game} bitmap aspect`);
 assert.ok(data.mapClipped&&maxAnchorError<.15,`${game} transform drift ${maxAnchorError}`);
 // At reset and during standard pan/zoom the bitmap must cover the visible clip.
 // A 1.6-pixel tolerance accounts for raster rounding in accepted Gen V sizes.
 const visible=mode.endsWith('slice')?size:[Math.min(size[0],size[1]*aspect),Math.min(size[1],size[0]/aspect)];
 for(let i=0;i<2;i++){
  const inset=(size[i]-visible[i])/2;
  assert.ok(bounds[i]<=inset+1.6&&bounds[i+2]>=size[i]-inset-1.6,
   `${game}, ${mode}, image does not cover axis ${i}, bounds ${bounds}, clip ${visible}`);
 }
 return data;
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
  const before=baseline?await ctx.newPage():null;
  if(before){await trackBitmap(before);await before.goto(baseline);await before.waitForFunction(()=>!!navigator.serviceWorker.controller);}
  for(const game of games){
   await page.evaluate(game=>takDexMapArtwork.download(game),game);
   const asset=await verifyBytes(page,game);
   if(unova.includes(game)&&before){
    await open(page,game);await open(before,game);
    for(const full of [false,true]){
     if(full){await page.locator('#mapsFullscreen').click();await before.locator('#mapsFullscreen').click();}
     const candidate=await inspect(page,game),reference=await inspect(before,game);
     assert.deepEqual(candidate,reference,`${game} differs from accepted baseline in ${full?'fullscreen':'regular'}`);
    }
    await page.locator('#mapsFullscreen').click();await before.locator('#mapsFullscreen').click();
   }
   console.log(JSON.stringify({phase:'download',game,...asset}));
  }
  if(before)await before.close();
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
    assert.equal(regular.mode,'xMidYMid meet');
    await page.locator('#mapsFullscreen').click();
    await page.waitForFunction(()=>document.querySelector('#mapsCanvas svg').getAttribute('preserveAspectRatio').endsWith('slice'));
    const fullscreen=await inspect(page,game);
    if(width===360&&evidence)await page.locator('#mapsCanvas').screenshot({path:join(evidence,`${game.replaceAll(' ','-')}-offline-full.png`)});
    await page.locator('#mapsZoomIn').click();
    const canvas=await page.locator('#mapsCanvas').boundingBox();
    const center=[canvas.x+canvas.width/2,canvas.y+canvas.height/2];
    await page.mouse.move(...center);await page.mouse.down();
    await page.mouse.move(center[0]+canvas.width/2-10,center[1]+canvas.height/2-10,{steps:2});await page.mouse.up();
    const panned=await inspect(page,game);
    await page.locator('#mapsZoomReset').click();
    await page.locator('#mapsFullscreen').click();
    const returned=await inspect(page,game);
    assert.deepEqual(returned.bounds,regular.bounds,`${game} changed after reset and return`);
    console.log(JSON.stringify({phase:'offline',width,game,regular,fullscreen,panned}));
   }
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
