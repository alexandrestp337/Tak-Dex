/* V13 Web: project an older plan onto the owner-selected During plan. */
(function(root){
 'use strict';
 const VERSION=1;
 const clone=value=>JSON.parse(JSON.stringify(value));
 const own=(value,key)=>Object.hasOwn(value,key);
 const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 const key=value=>typeof value==='string'?value.trim().toLowerCase().replace(/\s+/g,'-'):'';
 const validId=id=>Number.isInteger(id)&&id>0;
 const validMon=mon=>record(mon)&&validId(mon.id)&&key(mon.name)&&Array.isArray(mon.types);
 const dualFields=['duringTargetId','duringSpecies','duringMoves','duringAutoMoves','duringManualSlots',
  'finalTarget','finalLearnset','finalAutoMoves','finalManualSlots'];
 const speciesFields=['baseStats','abilities','ability','image','hms','learnMethods','legalMoves','learnBefore'];
 const recover=(reason,slot)=>({status:'recovery',reason,slot});
 const isCurrent=plan=>plan?.planVersion===VERSION;
 const hasStages=plan=>['mode','stageDeadlines','independentSlots'].some(field=>own(plan,field))||
  plan.slots.some(slot=>record(slot)&&dualFields.some(field=>own(slot,field)));
 const validMoves=moves=>Array.isArray(moves)&&moves.length<=4&&moves.every(move=>record(move)&&typeof move.move==='string');
 const validFlags=flags=>flags==null||Array.isArray(flags)&&flags.length<=4&&flags.every(flag=>flag==null||typeof flag==='boolean');

 function project(plan,resolveSpecies){
  if(plan==null)return {status:'current',plan:null};
  if(isCurrent(plan))return {status:'current',plan};
  if(!record(plan)||own(plan,'planVersion')||!Array.isArray(plan.slots)||plan.slots.length>6)
   return recover('Unrecognized plan format.');
  const staged=hasStages(plan),independent=plan.independentSlots;
  if(independent!=null&&(!record(independent)||Object.keys(independent).some(i=>!/^\d$/.test(i)||+i>5)))
   return recover('Invalid stage index.');
  const deadline=plan.deadline??plan.stageDeadlines?.during;
  if(plan.stageDeadlines!=null&&(!record(plan.stageDeadlines)||plan.deadline==null&&!own(plan.stageDeadlines,'during'))||
   deadline!=null&&(typeof deadline!=='string'||!/^(?:|actual|start|badge-[1-8]|pre-league|post-league|postgame|unrestricted)$/.test(deadline)))
   return recover('The During deadline is missing or unreadable.');
  const slots=Array(6).fill(null);
  for(let i=0;i<slots.length;i++){
   const split=independent!=null&&own(independent,i);
   const pair=split?independent[i]:null;
   if(split&&(!record(pair)||!own(pair,'during')))return recover('The During slot is missing.',i);
   const source=split?pair.during:plan.slots[i]??null;
   if(source===null)continue;
   if(!validMon(source))return recover('The During Pokémon is unreadable.',i);
   const present=own(source,'duringMoves');
   const stageMoves=present?source.duringMoves:!staged?source.plannedMoves??source.moves?.map(move=>({move:key(move?.name??move)})):undefined;
   if(!validMoves(stageMoves))return recover('The During moves are missing or unreadable.',i);
   const targetId=source.duringTargetId,targetName=source.duringSpecies;
   if(targetId!=null&&!validId(targetId)||targetName!=null&&!key(targetName))
    return recover('The During target is unreadable.',i);
   if(staged&&!split&&targetId==null&&targetName==null&&
    (source.finalTarget!=null||source.acquisitionRoute?.startId&&source.acquisitionRoute.startId!==source.id))
    return recover('The stored acquisition origin does not establish the During target.',i);
   const next=clone(source);
   if(targetId!=null&&targetId!==source.id||targetName&&key(targetName)!==key(source.name)){
    const target=resolveSpecies?.(targetId,key(targetName));
    if(!validMon(target)||targetId!=null&&target.id!==targetId||targetName&&key(target.name)!==key(targetName))
     return recover('The recorded During species could not be resolved.',i);
    for(const field of speciesFields)delete next[field];
    Object.assign(next,clone(target));
    if(next.acquisitionRoute?.startId!==next.id)delete next.acquisitionRoute;
   }
   const flags=staged?source.duringManualSlots:source.manualSlots;
   const automatic=staged?source.duringAutoMoves:source.autoMoves;
   if(!validFlags(flags))return recover('The During move selections are unreadable.',i);
   if(automatic!=null&&(!Array.isArray(automatic)||automatic.length>4||
    automatic.some(value=>typeof value!=='string'||value.length>500)))return recover('The During move provenance is unreadable.',i);
   for(const field of dualFields)delete next[field];
   next.plannedMoves=clone(stageMoves);
   if(flags!=null)next.manualSlots=clone(flags);
   if(automatic!=null)next.autoMoves=clone(automatic);
   slots[i]=next;
  }
  const result={...clone(plan),planVersion:VERSION,slots,legacyPlanBackup:clone(plan)};
  if(deadline!=null)result.deadline=deadline;
  delete result.mode;
  delete result.stageDeadlines;
  delete result.independentSlots;
  return {status:'migrated',plan:result};
 }

 const api={VERSION,isCurrent,project};
 if(typeof module==='object')module.exports=api;
 else root.takDexPlannerMigration=api;
})(globalThis);
