const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {dragNavigation}=require('./battle-navigation-fixture.cjs');
const order=['team','battle','planner','dex','move','map','type','more'];
const origin=process.argv[2];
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
      return Array.from(ctx.getImageData(x,y,1,1).data);
     },{png:png.toString('base64'),x,y});
     assert.ok(pixels[0]>210&&pixels[1]<95&&pixels[2]<120,JSON.stringify({width,light,key,expanded,x,y,pixels}));
    }
   }
   console.log(width,light?'light':'dark','all eight columns painted on the shared line through collapse, expansion and collapse');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
