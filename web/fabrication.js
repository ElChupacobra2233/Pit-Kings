// Pure sorting and quotes. Yard commits stock only while settling a real shift.
class Fabrication{
 static route(caught,line,limit){
  if(!limit||!Array.isArray(caught)||!caught.length||caught.length>6)return {}
  const count={Arm:2,Motor:1,Claw:2,Head:1}
  let shift=''
  for(const name of caught){
   if(typeof name!=='string'||!Object.hasOwn(count,name)||count[name]--===0)return {}
   shift+=name[0]
  }
  const gain=[0,0],overflow=[0,0],path=Array(shift.length).fill(-1)
  // Give fixed outputs priority. Mixed parts can fall back to the other bin.
  for(const mixed of [false,true])for(let i=0;i<shift.length;i++){
   const s=shift[i]
   if((s==='C'||s==='H')!==mixed)continue
   const wanted=mixed?line.gates[s==='H'?1:0]:s==='M'?1:0
   let bin=wanted
   if(mixed&&line.stock[bin]+gain[bin]>=limit)bin=1-bin
   if(line.stock[bin]+gain[bin]>=limit)overflow[wanted]++
   else{path[i]=bin;gain[bin]++}
  }
  return {shift,path,gain,overflow,full:overflow[0]+overflow[1]}
 }
 static _quote(y,plate,winding,cost,reason){
  if(!reason){
   if(y.line.stock[0]<plate||y.line.stock[1]<winding)reason='stock'
   else reason=y.cash<cost?'cash':'ready'
  }
  return {plate,winding,cost,reason,ready:reason==='ready'}
 }
 static recipe(y,slot,family){
  if(!Number.isInteger(slot)||slot<0||slot>3||!Number.isInteger(family)||family<0||family>6)return {}
  const db=y._fabrication,boss=family>=4,scale=boss?db.boss_scale:1
  const [plate,winding]=db.materials[slot]
  let reason=''
  if(y.rack[slot][family])reason='owned'
  else if(y.pending!==-1||y.tier!==-1)reason='locked'
  else if(!y.expansion)reason='conveyor'
  else if(boss&&y.expansion<2)reason='smelter'
  else if(boss&&!y.wins[family-4])reason='boss'
  else if(!boss&&y.rack.filter(row=>row[family]).length<2)reason='model'
  return this._quote(y,plate*scale,winding*scale,db.cost*scale,reason)
 }
 static project(y){
  const stage=y.line.stage,part=y._fabrication.stages[stage]
  if(!part)return {}
  let reason=''
  if(y.pending!==-1||y.tier!==-1)reason='locked'
  else if(y.expansion<=stage)reason=['conveyor','smelter','airship'][stage]
  return {stage,name:part.name,...this._quote(y,part.plate,part.winding,part.cost,reason)}
 }
}
if(typeof module!=='undefined')module.exports=Fabrication
