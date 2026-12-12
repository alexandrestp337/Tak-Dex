/* Planned moves and their provenance occupy the same four slots. */
(function(root){
 'use strict';
 const slots=[0,1,2,3];
 const blank=()=>({move:'',purpose:'keep',replacement:''});
 function reorder(plan,indices,manual=false){
  const next={...plan,plannedMoves:indices.map(i=>plan.plannedMoves?.[i]??blank())};
  if(plan.manualSlots||manual)next.manualSlots=indices.map((i,destination)=>manual&&i!==destination?true:plan.manualSlots?.[i]??null);
  if(plan.autoMoves)next.autoMoves=indices.map((i,destination)=>manual&&i!==destination?'':plan.autoMoves[i]??'');
  return next;
 }
 const memberIdentity=mon=>mon?.saveStats?.identity??mon?.saveStats?.pid;
 const storedIdentity=value=>/^\d+$/.test(value)?Number(value):value;
 function movePairing(saved){
  const key=memberIdentity({saveStats:saved});
  return key!=null&&Array.isArray(saved.moves)?[key,...slots.map(i=>saved.moves[i]?.id??null)]:null;
 }
 function exchange(plan,from,to,saved){
  if(!plan||!slots.includes(from)||!slots.includes(to)||from===to)return plan;
  const next=reorder(plan,slots.map(i=>i===from?to:i===to?from:i),true);
  const pairing=movePairing(saved);
  if(pairing)next.movePairing=pairing;
  return next;
 }
 function permutation(before,after){
  if(!Array.isArray(before)||!Array.isArray(after))return null;
  const prior=slots.map(i=>before[i]?.id??null),updated=slots.map(i=>after[i]?.id??null);
  const known=prior.filter(id=>id!==null),latest=updated.filter(id=>id!==null);
  if(known.length!==latest.length||new Set(known).size!==known.length||new Set(latest).size!==latest.length||
   latest.some(id=>!known.includes(id)))return null;
  const movableEmpty=slots.filter(i=>prior[i]===null&&updated[i]!==null);
  const movedToEmpty=slots.filter(i=>updated[i]===null&&prior[i]!==null);
  if(movableEmpty.length>1||movedToEmpty.length>1)return null;
  const indices=updated.map((id,i)=>id!==null?prior.indexOf(id):prior[i]===null?i:movableEmpty[0]);
  return indices.some((source,destination)=>source!==destination)?indices:null;
 }
 // Reserve retained identities before pairing unmatched moves by position.
 function align(actual,targets){
  const pending=actual.slice();
  const result=targets.map(name=>{
   const index=name?pending.indexOf(name):-1;
   if(index<0)return null;
   const retained=pending[index];
   pending[index]=null;
   return retained;
  });
  for(const i of slots){
   if(result[i]===null&&pending[i]){
    result[i]=pending[i];
    pending[i]=null;
   }
  }
  const remaining=pending.filter(Boolean);
  return result.map(name=>name??remaining.shift()??'');
 }
 function memberPid(plan){
  const route=plan?.acquisitionRoute;
  const saved=route?.id?.match(/^(\d+)\|owned\|(\d+|[0-9a-f]{8}:[0-9a-f]{8}:[0-9a-f]{8})$/);
  const key=saved?storedIdentity(saved[2]):null;
  const fromRoute=saved&&Number(saved[1])===route.startId&&(typeof key==='string'||key<=0xffffffff)?key:null;
  return plan?.fulfilledPid??plan?.originPid??fromRoute;
 }
 function synchronized(plan,before,after){
  if(plan?.planVersion!==1||!Array.isArray(plan.slots))return plan;
  const pids=plan.slots.map(memberPid);
  const slots=plan.slots.map((slot,i)=>{
   const pid=pids[i];
   if(pid==null||pids.filter(value=>value===pid).length!==1)return slot;
   const previous=before.filter(mon=>memberIdentity(mon)===pid);
   const current=after.filter(mon=>memberIdentity(mon)===pid);
   if(previous.length!==1||current.length!==1||previous[0].saveStats.egg||current[0].saveStats.egg)return slot;
   const order=permutation(previous[0].saveStats.moves,current[0].saveStats.moves);
   const pairing=movePairing(current[0].saveStats);
   if(order)return {...reorder(slot,order),movePairing:pairing};
   if(slot.movePairing&&!slot.movePairing.every((value,i)=>value===pairing?.[i])){
    const next={...slot};
    delete next.movePairing;
    return next;
   }
   return slot;
  });
  return slots.some((slot,i)=>slot!==plan.slots[i])?{...plan,slots}:plan;
 }
 const api={exchange,permutation,align,movePairing,memberPid,memberIdentity,storedIdentity,synchronized};
 if(typeof module==='object')module.exports=api;
 else root.takDexPlannerMoves=api;
})(globalThis);
