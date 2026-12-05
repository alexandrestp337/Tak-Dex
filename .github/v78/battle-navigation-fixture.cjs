// Exercise the rendered navigation. The fallback also runs against a prior package.
async function dragNavigation(page,direction){
 const bar=await page.locator('.main-tabs').boundingBox();
 const x=bar.x+bar.width/2,y=bar.y+17;
 await page.mouse.move(x,y);
 await page.mouse.down();
 await page.mouse.move(x,y+(direction==='up'?-44:44),{steps:5});
 await page.mouse.up();
}
async function openMore(page){
 const more=page.locator('#moreTab');
 if(!await more.isVisible())await dragNavigation(page,'up');
 await more.click();
}
async function openSix(page){
 const tab=page.locator('#openPlanner');
 if(!await tab.isVisible()){
  if(await tab.getAttribute('role')==='tab')await page.locator('#battleTab').click();
  else await openMore(page);
 }
 if(!await page.locator('#plannerPage').isVisible())await tab.click();
}
async function openGameTeam(page){
 const settings=page.locator('#battleGameTeam');
 if(await settings.count()&&!await settings.evaluate(el=>el.open))await settings.locator(':scope > summary').click();
}
module.exports={dragNavigation,openMore,openSix,openGameTeam};
