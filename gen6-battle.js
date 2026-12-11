/* Generation VI battle-only forms. Eligibility and transforms are opt-in
   battle context; saved teams and ordinary searches never call this API. */
(function(root){
 'use strict';
 const megas=[
  [3,10033,'venusaurite'],[6,10034,'charizardite-x'],[6,10035,'charizardite-y'],[9,10036,'blastoisinite'],
  [65,10037,'alakazite'],[94,10038,'gengarite'],[115,10039,'kangaskhanite'],[127,10040,'pinsirite'],
  [130,10041,'gyaradosite'],[142,10042,'aerodactylite'],[150,10043,'mewtwonite-x'],[150,10044,'mewtwonite-y'],
  [181,10045,'ampharosite'],[212,10046,'scizorite'],[214,10047,'heracronite'],[229,10048,'houndoominite'],
  [248,10049,'tyranitarite'],[257,10050,'blazikenite'],[282,10051,'gardevoirite'],[303,10052,'mawilite'],
  [306,10053,'aggronite'],[308,10054,'medichamite'],[310,10055,'manectite'],[354,10056,'banettite'],
  [359,10057,'absolite'],[445,10058,'garchompite'],[448,10059,'lucarionite'],[460,10060,'abomasite'],
  [380,10062,'latiasite'],[381,10063,'latiosite'],
  [260,10064,'swampertite'],[254,10065,'sceptilite'],[302,10066,'sablenite'],[334,10067,'altarianite'],
  [475,10068,'galladite'],[531,10069,'audinite'],[319,10070,'sharpedonite'],[80,10071,'slowbronite'],
  [208,10072,'steelixite'],[18,10073,'pidgeotite'],[362,10074,'glalitite'],[719,10075,'diancite'],
  [376,10076,'metagrossite'],[384,10079,null],[323,10087,'cameruptite'],[428,10088,'lopunnite'],
  [373,10089,'salamencite'],[15,10090,'beedrillite'],
 ];
 const primals=[[382,10077,'blue-orb','heavy-rain'],[383,10078,'red-orb','harsh-sun']];
 const megaOption=([base,form,stone])=>({kind:'mega',base,form,stone,...(form===10079&&{weather:'strong-winds'})});
 const forms=new Map([...megas,...primals].map(([base,form])=>[form,base]));
 const baseForForm=id=>forms.get(Number(id));
 const baseNameForForm=name=>slug(name).replace(/^(?:mega|primal)-(.+?)(?:-[xy])?$/,"$1").replace(/-(?:mega(?:-[xy])?|primal)$/,"");
 const battleOnly=(name,id)=>forms.has(Number(id))||/^(?:mega|primal)-|-mega(?:-|$)|-primal$/.test(slug(name));
 const slug=value=>String(value??'').toLowerCase().replaceAll(' ','-');
 function eligible(mon,game,{megaUnlocked=false,verifiedForm=null,staticPrimal=false}={}){
  if(!mon||mon.saveStats?.egg||mon.egg)return [];
  const oras=game==='Omega Ruby'||game==='Alpha Sapphire';
  if(!oras&&game!=='X'&&game!=='Y')return [];
  const id=Number(mon.id),item=slug(mon.heldItem??mon.item);
  const mega=megas.filter(([base,form,stone])=>id===base&&(oras||form<=10063)&&
   (megaUnlocked||verifiedForm===form)&&(stone?item===stone:
    (mon.moves||[]).some(move=>slug(move?.name??move)==='dragon-ascent')));
  const primal=oras?primals.filter(([base,form,orb])=>id===base&&(item===orb||staticPrimal&&verifiedForm===form)):[];
  return [...mega.map(megaOption),
   ...primal.map(([base,form,orb,weather])=>({kind:'primal',base,form,orb,weather}))];
 }
 function hypothetical(mon,game){
  if(!mon||mon.saveStats?.egg||mon.egg)return [];
  const oras=game==='Omega Ruby'||game==='Alpha Sapphire';
  if(!oras&&game!=='X'&&game!=='Y')return [];
  return megas.filter(([base,form,stone])=>Number(mon.id)===base&&(oras||form<=10063)&&
   (stone||(mon.moves||[]).some(move=>slug(move?.name??move)==='dragon-ascent')))
   .map(row=>({...megaOption(row),hypothetical:true}));
 }
 function unlocked(game,progress){
  if(progress?.events?.megaUnlocked===true)return true;
  // The gym immediately preceding the unlock does not prove the event ran.
  // The next earned badge requires story travel past the unlock.
  const badge=game==='X'||game==='Y'?'plant':game==='Omega Ruby'||game==='Alpha Sapphire'?'feather':null;
  return !!badge&&progress?.badges?.some(name=>slug(name)===badge||slug(name)===badge+'-badge');
 }
 function activate(side,memberKey,option){
  if(!option||typeof memberKey!=='string'||!memberKey)return null;
  if(option.kind==='mega'){
   if(side.mega)return side.mega.memberKey===memberKey&&side.mega.form===option.form?side:null;
   return {...side,mega:{memberKey,form:option.form}};
  }
  if(option.kind==='primal')return {...side,primal:{...side.primal,[memberKey]:option.form}};
  return null;
 }
 function trainerForm(game,category,trainer,member){
  const cave=game==='Omega Ruby'?[383,10078,'groudon']:game==='Alpha Sapphire'?[382,10077,'kyogre']:null;
  if(cave&&category==='story'&&trainer==='Cave of Origin · Story encounter'&&slug(member.name)===cave[2]){
   return eligible({...member,id:cave[0]},game,{verifiedForm:cave[1],staticPrimal:true})[0]??null;
  }
  if(category!=='elite')return null;
  const known=(game==='X'||game==='Y')&&trainer==='Diantha'?{species:'gardevoir',id:282,form:10051}:
   (game==='Omega Ruby'||game==='Alpha Sapphire')&&trainer==='Steven'?{species:'metagross',id:376,form:10076}:null;
  if(!known||slug(member.name)!==known.species)return null;
  return eligible({...member,id:known.id},game,{verifiedForm:known.form}).find(form=>form.form===known.form)??null;
 }
 // Materialize a battle projection only, with stats supplied by the shared
 // stat calculator. A transformed actor keeps its original save and identity.
 function project(original,option,form,stats,{activationTurn=false}={}){
  if(!option||Number(original?.id)!==option.base||form?.id!==option.form||!form.types?.length||!form.abilities?.length)return null;
  const ability=form.abilities[0]?.ability?.name??form.abilities[0];
  const equipped=option.hypothetical&&option.stone?{...original,heldItem:option.stone}:original;
  return {...equipped,battleForm:form.id,battleName:form.name,battleImage:form.image,
   baseSpeed:form.baseStats?.speed??original.baseSpeed,types:form.types,
   abilities:form.abilities,selectedAbility:ability,ability,
   baseStats:form.baseStats,battleStats:stats,weight:form.weight??original.weight,weather:option.weather??original.weather,
   ...(activationTurn&&option.kind==='mega'&&{originalForInitiative:equipped})};
 }
 const api={eligible,hypothetical,unlocked,battleOnly,baseForForm,baseNameForForm,activate,project,trainerForm};
 if(typeof module==='object')module.exports=api;
 else root.takDexGen6Battle=api;
})(globalThis);
