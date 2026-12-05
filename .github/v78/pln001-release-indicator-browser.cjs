const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {dragNavigation}=require('./battle-navigation-fixture.cjs');
const order=['team','battle','planner','dex','move','map','type','more'];
const origin=process.argv[2];
const probe=process.env.TD_INDICATOR_BASELINE==='1';
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const width of [360,412,1280])for(const light of [false,true]){
   const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'});
   await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await page.addInitScript(({order,light})=>{
    localStorage.setItem('takdex-navigation-shortcuts',JSON.stringify(order));
    localStorage.setItem('poketact-light',String(light));
   },{order,light});
   await page.goto(origin);
   const bar=page.locator('.main-tabs');
   for(const [i,key] of order.entries()){
    const button=bar.locator('[data-shortcut="'+key+'"]');
    if(!await button.isVisible())await dragNavigation(page,'up');
    await button.click();
    await page.waitForFunction(key=>document.querySelector('.main-tabs button.selected')?.dataset.shortcut===key,key);
    for(const expanded of [false,true,false]){
     if(await bar.locator('.td-ux-nav-secondary').isVisible()!==expanded)await dragNavigation(page,expanded?'up':'down');
     const {x,y}=await bar.evaluate((nav,i)=>{
      const row=nav.querySelector('.td-ux-nav-primary'),cell=row.children[i%4].getBoundingClientRect(),b=nav.getBoundingClientRect();
      return {x:Math.floor(cell.x+cell.width/2-b.x),y:Math.round(cell.y-b.y-8)};
     },i);
     const png=await bar.screenshot();
     const pixels=await page.evaluate(async({png,x,y})=>{
      const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
      const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
      const red=(cx,cy)=>{
      const [r,g,b]=ctx.getImageData(cx,cy,1,1).data;
      return r>210&&g<95&&b<120;
     };
     return {center:red(x,y),above:y>=2&&red(x,y-2),below:red(x,y+2),
      bands:Array.from({length:img.width},(_,cx)=>red(cx,y)).filter(Boolean).length};
     },{png:png.toString('base64'),x,y});
     const valid=i<4?pixels.center&&pixels.below&&!pixels.above:
      expanded?pixels.center&&pixels.above&&!pixels.below:pixels.bands===0;
     const result=JSON.stringify({width,light,key,expanded,x,y,pixels});
     if(probe){if(!valid)console.log('Baseline mismatch '+result);}
     else assert.ok(valid,result);
    }
   }
   if(probe){await page.close();return;}
   console.log(width,light?'light':'dark','all eight columns painted on the shared line through collapse, expansion and collapse');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
