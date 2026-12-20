// A replay carries inputs, never a combat snapshot or a claim on the purse.
const TapePit=typeof module==='undefined'?Pit:require('./pit.js')
class Tape{
 static MAX_TURNS=96
 static _tag(value){
  if(typeof value!=='string'||/[^A-Za-z0-9 -]/.test(value))return null
  const tag=value.trim().toUpperCase()
  return tag.length<=14?tag:null
 }
 // Stamp covers commands and outcomes. Only the original bout can award prizes.
 static _mix(stamp,values){
  for(const n of values)stamp=(stamp*257+n+1)%2147483647
  return stamp
 }
 static _header(p,paint,callsign){
  const stamp=Tape._mix(p.rules,[p.cup,p.bout,...p.parts,paint,callsign.length,
   ...Array.from(callsign,c=>c.charCodeAt(0)),...p.enemy.parts,p.hp,p.foe,
   p.player_stats.power,p.player_stats.guard,p.enemy_stats.power,p.enemy_stats.guard,
   p.durability[2],p.durability[3],p.intent])
  return {v:p.rules,cup:p.cup,bout:p.bout,fit:p.parts.slice(),paint,callsign,moves:[],stamp}
 }
 static _append(d,p){
  const {target,action}=p.last
  d.moves.push([target,action])
  d.stamp=Tape._mix(d.stamp,[target,action,p.hp,p.foe,p.energy,p.intent,p.durability[2],
   p.durability[3],p.severed,p.condition,p.enemy_stats.power,p.enemy_stats.guard])
 }
 start(p,paint=0,callsign=''){
  this._data=null;this._complete=false;this._parts=null
  const tag=Tape._tag(callsign)
  if(!(p instanceof TapePit)||p.done||p.turn!==0||tag===null||
     !Number.isInteger(paint)||paint<0||paint>5)return false
  this._data=Tape._header(p,paint,tag)
  this._parts=p.parts // Pit.start allocates a fresh array even for a rematch.
  return true
 }
 record(p){
  const d=this._data
  if(!d||this._complete||!(p instanceof TapePit)||this._parts!==p.parts||d.v!==p.rules||
     p.turn!==d.moves.length+1||p.turn>Tape.MAX_TURNS)return false
  Tape._append(d,p)
  this._complete=p.done
  return true
 }
 dump(){return this._complete?Tape.validate(this._data):{}}
 static practice(cup,bout,fit,rules=1){
  const p=new TapePit()
  if(!p.start(cup,bout,fit,rules))return null
  p.settled=true // Reject payouts even if a live cup has an identical build.
  return p
 }
 static validate(data){
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==8||
     (data.v!==1&&data.v!==2)||!Number.isInteger(data.stamp)||!Array.isArray(data.moves)||
     !data.moves.length||data.moves.length>Tape.MAX_TURNS)return {}
  for(const key of ['v','cup','bout','fit','paint','callsign','moves','stamp']){
   if(!Object.hasOwn(data,key))return {}
  }
  const {cup,bout,fit,paint,callsign}=data
  if(!Number.isInteger(paint)||paint<0||paint>5||typeof callsign!=='string'||
     callsign.length>14||callsign!==Tape._tag(callsign))return {}
  const p=Tape.practice(cup,bout,fit,data.v)
  if(!p)return {}
  const d=Tape._header(p,paint,callsign)
  for(const pair of data.moves){
   if(!Array.isArray(pair)||pair.length!==2||!p.aim(pair[0])||!p.act(pair[1]))return {}
   Tape._append(d,p)
  }
  return p.done&&d.stamp===data.stamp?d:{}
 }
 // Turn 0 is the opening stance. Validate even turns beyond the requested frame.
 static seek(data,turn){
  if(!Number.isInteger(turn)||turn<0||turn>Tape.MAX_TURNS)return null
  const d=Tape.validate(data)
  if(!d.moves||turn>d.moves.length)return null
  const p=Tape.practice(d.cup,d.bout,d.fit,d.v)
  for(let i=0;i<turn;i++){
   const [target,action]=d.moves[i]
   p.aim(target);p.act(action)
  }
  return p
 }
}
if(typeof module!=='undefined')module.exports=Tape
