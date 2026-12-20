// Pure sorting and quotes. Yard commits stock only while settling a real shift.
class Fabrication{
 static researched(y,family){
  return family>=4?y.wins[family-4]>0:y.rack.filter(row=>row[family]).length>=2
 }
 static priority(y){
  const {mode,slot,family}=y.foreman
  const q=mode==='part'?y.recipe(slot,family):mode==='project'?y.project_quote():{}
  return {mode,plate:q.plate??0,winding:q.winding??0}
 }
 // Compare the unfilled fractions using integers. Equal fractions favor the
 // larger shortage, then the emptier bin, then the player's saved switch.
 static predict(line,plan,which,gain=[0,0]){
  if(!plan||plan.mode==='off')return line.gates[which]
  const p=line.stock[0]+gain[0],w=line.stock[1]+gain[1]
  const a=Math.max(0,plan.plate-p),b=Math.max(0,plan.winding-w)
  const d=a*plan.winding-b*plan.plate||a-b||w-p
  return d>0?0:d<0?1:line.gates[which]
 }
 static route(caught,line,limit,plan=null){
  if(!limit||!Array.isArray(caught)||!caught.length||caught.length>6)return {}
  const count={Arm:2,Motor:1,Claw:2,Head:1}
  let shift=''
  for(const name of caught){
   if(typeof name!=='string'||!Object.hasOwn(count,name)||count[name]--===0)return {}
   shift+=name[0]
  }
  const gates=line.gates.slice(),used=[false,false]
  const gain=[0,0],overflow=[0,0],path=Array(shift.length).fill(-1)
  // Give fixed outputs priority. Mixed parts can fall back to the other bin.
  for(const mixed of [false,true])for(let i=0;i<shift.length;i++){
   const s=shift[i]
   if((s==='C'||s==='H')!==mixed)continue
   // A pair of claws shares one setting for the whole delivery.
   const which=s==='H'?1:0
   if(mixed&&!used[which]){
    gates[which]=this.predict(line,plan,which,gain)
    used[which]=true
   }
   const wanted=mixed?gates[which]:s==='M'?1:0
   let bin=wanted
   if(mixed&&line.stock[bin]+gain[bin]>=limit)bin=1-bin
   if(line.stock[bin]+gain[bin]>=limit)overflow[wanted]++
   else{path[i]=bin;gain[bin]++}
  }
  return {mode:plan?.mode??'off',gates,shift,path,gain,overflow,full:overflow[0]+overflow[1]}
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
  else if(!this.researched(y,family))reason=boss?'boss':'model'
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
