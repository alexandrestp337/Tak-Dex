const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
const {openSix}=require('./battle-navigation-fixture.cjs');
const root='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const normal=root+'other/official-artwork/658.png';
const shiny=root+'other/official-artwork/shiny/658.png';
const fallback=root+'658.png';

module.exports=async(page,{prior,sprites})=>{
 const measure=async(name,loc,source)=>{
  await loc.waitFor();
  await loc.scrollIntoViewIfNeeded();
  assert.equal(await loc.getAttribute('src'),source,name);
  if(sprites)await page.waitForFunction(source=>[...document.images].some(img=>img.src===source&&img.naturalWidth===475),source);
  const size=await loc.evaluate(el=>[el.offsetWidth,el.offsetHeight,getComputedStyle(el).objectViewBox]);
  assert.equal(size[2],prior?'none':'inset(23% 4.5%)',name);
  assert.ok(size[0]>0&&size[1]>0,name);
  console.log('Greninja',name,size.join(' × '));
 };
 const forSource=(host,src)=>page.locator(`${host} img[src="${src}"]:visible`).first();
 await page.evaluate(()=>td78Store.commit(state=>{
  const team=structuredClone(state.teams.team1.value);
  const form={id:658,name:'greninja',types:['water','dark'],level:45,ability:'torrent',moves:[{name:'Surf'}],
   baseStats:{hp:72,attack:95,defense:67,'special-attack':103,'special-defense':71,speed:122}};
  team.pokemon=[{...form,shiny:true},{...form,id:656,name:'froakie',types:['water'],shiny:false},null,null,null,null];
  td78Store.replace(state,'teams','team1',team);
 }));
 await page.reload();
 await page.locator('#teamsTab').click();
 const team=page.locator('[data-td71-toggle=team1]');
 if(await team.getAttribute('aria-expanded')!=='true')await team.click();
 const builder=page.locator('[data-td74-builder-team=team1][data-td74-builder-slot="0"]');
 await measure('Team',builder.locator('img'),shiny);
 await builder.click();
 await measure('Builder',page.locator('#pokePreview img:visible'),shiny);
 await page.evaluate(()=>takDexBattleNavigationV73.showDex('greninja','team',{game:'Y',id:658}));
 await measure('Pokédex',forSource('#dexResult .dex-entry',normal),normal);
 await page.evaluate(()=>takDexCompareV71.openPair('froakie','greninja','Y'));
 await measure('Pokémon Compare',forSource('#td56Output',normal),normal);
 await page.locator('#battleTab').click();
 const opponent={id:658,name:'greninja',types:['water','dark'],baseStats:{hp:72,attack:95,defense:67,'special-attack':103,'special-defense':71,speed:122}};
 await page.evaluate(opp=>{foe=opp;showBattle();},opponent);
 await measure('Single teammate',forSource('#td76BattleStrip',shiny),shiny);
 await measure('Single opponent',forSource('#matchups',normal),normal);
 await page.locator('#doubleMode').click();
 await page.evaluate(opp=>{foe=opp;foe2={...opp,id:656,name:'froakie',types:['water']};showBattle();},opponent);
 await measure('Double pair',forSource('.td-ux-pair-choice',shiny),shiny);
 await measure('Double opponent',forSource('#matchups',normal),normal);
 await openSix(page);
 await measure('6v6 team',forSource('#td74OwnChips',shiny),shiny);
 await page.evaluate(()=>takDexMoveV68.open('','more','Y'));
 await page.locator('#td68MovePage').getByRole('tab',{name:'Comparison'}).click();
 await measure('Move Checker comparison',forSource('#td78MoveComparison',shiny),shiny);

 if(!sprites)return;
 const bytes=Object.fromEntries([normal,shiny,fallback].map(url=>[
  url,fs.readFileSync(join(sprites,url.slice(root.length).replaceAll('/','_'))).toString('base64')
 ]));
 await page.evaluate(async ({normal,shiny,bytes})=>{
  const cache=await caches.open('web015-r3-art-test');
  for(const url of [normal,shiny])await cache.put(url,new Response(Uint8Array.from(atob(bytes[url]),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png'}}));
 },{normal,shiny,bytes});
 await page.context().setOffline(true);
 const probe=async(source,wanted,w,h)=>{
  const found=await page.evaluate(async ({source,wanted})=>{
   const img=document.createElement('img');
   img.width=80;img.height=54;img.src=source;
   document.body.append(img);
   for(let i=0;i<120&&!img.src.startsWith('blob:');i++)await new Promise(r=>setTimeout(r,25));
   await img.decode();
   const result=[img.src.startsWith('blob:'),img.dataset.td60Original,img.dataset.td60Source??wanted,
    img.naturalWidth,img.naturalHeight,getComputedStyle(img).objectViewBox];
   img.remove();return result;
  },{source,wanted});
  assert.deepEqual(found,[true,source,wanted,w,h,prior||wanted===fallback?'none':'inset(23% 4.5%)']);
 };
 await probe(shiny,shiny,475,475);
 await probe(normal,normal,475,475);
 await page.evaluate(async ({normal,fallback,data})=>{
  const cache=await caches.open('web015-r3-art-test');
  await cache.delete(normal);
  await cache.put(fallback,new Response(Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/png'}}));
  takDexArtV60.reset();
 },{normal,fallback,data:bytes[fallback]});
 await probe(normal,fallback,96,96);
 console.log('Official normal/shiny and sprite fallback passed using real cached PNGs with the context offline');
};
