// Optional exhibition matches. Only the nine rival stamps belong in a save.
const SponsorTape=typeof module==='undefined'?Tape:require('./tape.js')
const SponsorYard=typeof module==='undefined'?Yard:require('./yard.js')
class Sponsors{
 static _belts=['Wrecker','Quickdraw','Showstopper']
 static _valid(n){return Number.isInteger(n)&&n>=0&&n<3}
 constructor(){this.restore(null)}
 restore(yard,flags=[]){
  this.cancel()
  this._stamps=Array.from({length:9},(_,i)=>yard instanceof SponsorYard&&
   yard.cups[Math.floor(i/3)]>0&&Array.isArray(flags)&&flags.length===9&&flags[i]===true)
 }
 dump(){return this._stamps.slice()}
 stamped(cup,bout){
  return Sponsors._valid(cup)&&Sponsors._valid(bout)&&this._stamps[3*cup+bout]
 }
 count(cup){return [0,1,2].filter(i=>this.stamped(cup,i)).length}
 belt(cup){return this.count(cup)===3?Sponsors._belts[cup]:''}
 offer(yard,cup,bout){
  const o={open:false,eligible:false,reason:'Unknown rival.',sponsor:'',gear:'',goal:'',belt:'',stamped:false}
  if(!(yard instanceof SponsorYard)||!Sponsors._valid(cup)||!Sponsors._valid(bout))return o
  o.sponsor=yard.contracts[3+cup].name
  o.gear=['2+ Miner parts','No boss parts','2 boss parts max'][cup]
  o.goal=['90% arm · Keep 75% HP','90% claw · Win by turn 7','90% limb · Overdrive KO'][cup]
  o.belt=Sponsors._belts[cup]
  o.stamped=this.stamped(cup,bout)
  o.open=yard.cups[cup]>0
  const fit=yard.fit
  if(!o.open)o.reason='Win this cup first.'
  else if(yard.pending!==-1)o.reason='Claim your salvage.'
  else if(yard.tier!==-1)o.reason='Finish your cup.'
  else if(this._live)o.reason='Finish your rematch.'
  else if(!Array.isArray(fit)||fit.length!==4||[0,1,2,3].some(i=>
   !Number.isInteger(fit[i])||fit[i]<0||fit[i]>6||yard.rack[i]?.[fit[i]]!==true))o.reason='Refit in Garage.'
  else{
   const bosses=fit.filter(f=>f>=4).length
   o.eligible=cup===0?fit.filter(f=>f===0).length>=2:bosses<=(cup===1?0:2)
   o.reason=o.eligible?'':o.gear
  }
  return o
 }
 cancel(){
  this._live=null
  this._status={possible:false,success:false,reason:'',detail:'',clean:false}
 }
 start(yard,cup,bout,rules=1){
  if(!this.offer(yard,cup,bout).eligible)return null
  const p=SponsorTape.practice(cup,bout,yard.fit,rules),t=new SponsorTape()
  if(!p||!t.start(p,yard.paint,yard.callsign))return null
  this._live={yard,fit:yard.fit,p,parts:p.parts,cup,bout,t,dirty:[false,false,false,false]}
  this._status=this._report(p)
  return p
 }
 // A trade or burst only spoils the limb it hits. Vera accepts the other one.
 record(p){
  const a=this._live
  if(!a||a.p!==p||!p.settled||a.cup!==p.cup||a.bout!==p.bout||!a.t.record(p))return false
  if(p.last.joint_damage>0&&!p.last.counter)a.dirty[p.last.target]=true
  this._status=this._report(p,this._status.reason)
  return true
 }
 progress(){return {...this._status}}
 _report(p,reason=''){
  const dirty=this._live.dirty,slot=[2,3,0][p.cup],cut=p.severed
  const clean=(cut===2||cut===3)&&(!slot||cut===slot)&&p.condition===90
  const names=['','','Arm','Claw']
  let detail
  if(cut!==-1)detail=names[cut]+' '+p.condition+'%'
  else if(slot)detail=names[slot]+' '+p.durability[slot]+'/'+p.integrity_max[slot]
  else detail=[2,3].filter(i=>!dirty[i]).map(i=>names[i]+' '+p.durability[i]).join(' · ')||'No clean limb'
  if(p.cup===0)detail+=' · HP '+Math.floor(100*p.hp/p.player_stats.hp)+'%'
  if(p.cup===1)detail+=' · '+p.turn+'/7 turns'
  if(p.cup===2)detail+=p.won&&p.last.action===3?' · OD KO':' · OD '+p.energy+'/3'
  if(!reason){
   if(p.done&&!p.won)reason='Knocked out.'
   else if(slot&&cut!==-1&&cut!==slot)reason=slot===2?'Cut the arm.':'Cut the claw.'
   else if(slot&&dirty[slot])reason=names[slot]+' below 90%.'
   else if(!slot&&dirty[2]&&dirty[3])reason='Both limbs below 90%.'
   else if(cut!==-1&&!clean)reason='Cut below 90%.'
   else if(p.cup===0&&4*p.hp<3*p.player_stats.hp)reason='HP below 75%.'
   else if(p.cup===1&&(p.turn>7||p.turn===7&&!p.won))reason='Missed turn 7.'
   else if(p.won&&!clean)reason='No clean cut.'
   else if(p.won&&p.cup===2&&p.last.action!==3)reason='KO needs Overdrive.'
  }
  return {possible:!reason,success:!reason&&p.won,reason,detail,clean}
 }
 // Close the live ticket even on a miss. Rebuild the KO from its own inputs,
 // never from a supplied reel, a UI progress object or a stored Pit snapshot.
 finish(yard,p){
  const a=this._live
  if(!a||a.yard!==yard||a.p!==p||!p.done)return false
  const d=a.t.dump(),ko=d.moves&&SponsorTape.seek(d,d.moves.length)
  const valid=ko&&p.settled&&p.rules===d.v&&a.parts===p.parts&&a.fit===yard.fit&&p.cup===d.cup&&p.bout===d.bout&&
   d.fit.every((f,i)=>p.parts[i]===f&&yard.fit[i]===f)&&ko.turn===p.turn&&ko.hp===p.hp&&
   ko.won===p.won&&ko.severed===p.severed&&ko.condition===p.condition&&ko.last.action===p.last.action
  if(valid)this._status=this._report(ko,this._status.reason)
  this._live=null
  if(!valid||!this.offer(yard,d.cup,d.bout).eligible){
   this._status={possible:false,success:false,reason:'Rematch expired.',detail:'',clean:false}
   return false
  }
  if(!this._status.success||this.stamped(d.cup,d.bout))return false
  this._stamps[3*d.cup+d.bout]=true
  return true
 }
}
if(typeof module!=='undefined')module.exports=Sponsors
