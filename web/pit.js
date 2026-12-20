// A turn is a single atomic exchange. The caller handles animation, unlocks and payments.
class Pit {
 constructor(){
  const data=typeof PITDATA==='undefined'?require('../CutForParts/pit.json'):PITDATA
  this.cups=data.cups;this.families=data.families;this.moves=data.moves
  this.rules=1;this.trait_family=-1;this._pairs=data.pairs
  this._base=data.base;this._bonuses=data.bonuses;this._messages=data.messages
  // Match the garage slot numbers. 1 = body, 2 = arm, 3 = claw.
  this._joints=data.joints;this.penalty=this._joints.penalty.slice()
  this.target=1;this.severed=-1;this.condition=0
  this.integrity_max=[0,0,0,0];this.durability=[0,0,0,0];this._wear=[0,0,0,0]
  this.cup=-1;this.bout=-1;this.parts=[];this.enemy={};this.player_stats={};this.enemy_stats={}
  this.hp=0;this.foe=0;this.energy=0;this.intent=-1;this.turn=0
  this.done=true;this.won=false;this.settled=false;this.last={}
 }
 can_start(cup,trophies=[]){
  return Number.isInteger(cup)&&cup>=0&&cup<this.cups.length&&
   (cup===0||Number(trophies[cup-1])>0)
 }
 _valid(parts){
  return Array.isArray(parts)&&parts.length===4&&[0,1,2,3].every(i=>
   Number.isInteger(parts[i])&&parts[i]>=0&&parts[i]<this.families.length)
 }
 // Equipment order: head, motor, arm pair, claw pair. Each row adds HP, power, guard.
 stats(parts){
  if(!this._valid(parts))return {}
  let [hp,power,guard]=this._base
  for(let i=0;i<4;i++){
   const row=this._bonuses[parts[i]][i]
   hp+=row[0];power+=row[1];guard+=row[2]
  }
  return {hp,power,guard}
 }
 // The first paired standard family in slot order wins. A matched head
 // therefore wins a 2+2 tie. Three or four of a kind still give one bonus.
 pair(parts){
  if(this._valid(parts))for(let i=0;i<3;i++){
   const family=parts[i],rule=this._pairs[family],other=parts.indexOf(family,i+1)
   if(rule&&other!==-1)return {family,slots:[i,other],name:this.families[family],
    description:rule.description.replace('{n}',rule.value)}
  }
  return {family:-1,slots:[],name:'',description:''}
 }
 start(cup,bout,parts,rules=1){
  if(!Number.isInteger(cup)||!Number.isInteger(bout)||!this.cups[cup]?.bouts[bout]||!this._valid(parts))return false
  if(rules!==1&&rules!==2)return false
  this.rules=rules;this.trait_family=rules===2?this.pair(parts).family:-1
  this.cup=cup;this.bout=bout;this.parts=parts.slice()
  this.enemy=this.cups[cup].bouts[bout]
  this.player_stats=this.stats(this.parts);this.enemy_stats=this.stats(this.enemy.parts)
  const b=this.enemy.boost
  this.enemy_stats.hp+=b[0];this.enemy_stats.power+=b[1];this.enemy_stats.guard+=b[2]
  this.target=1;this.severed=-1;this.condition=0
  this.integrity_max=[0,0,this._joints.arm[this.enemy.parts[2]],this._joints.claw[this.enemy.parts[3]]]
  this.durability=this.integrity_max.slice();this._wear=[0,0,0,0]
  this.hp=this.player_stats.hp;this.foe=this.enemy_stats.hp
  this.energy=0;this.turn=0;this.intent=this.enemy.pattern[0]
  this.done=false;this.won=false;this.settled=false;this.last={}
  return true
 }
 can_act(action){
  return !this.done&&Number.isInteger(action)&&action>=0&&action<=3&&(action!==3||this.energy===3)
 }
 _canAim(slot){
  return !this.done&&(slot===1||this.severed===-1&&(slot===2||slot===3))
 }
 aim(slot){
  if(!this._canAim(slot))return false
  this.target=slot
  return true
 }
 _wearCost(action,counter){
  return counter?0:action===3?this._joints.overdrive_wear:this._joints.trade_wear
 }
 _hit(move,power,guard,counter){
  let strength=move===1?Math.floor(power*1.5):power
  if(counter)strength+=move===0?5:4
  return Math.max(1,strength-guard)
 }
 // The ring and move previews share this calculation. No targeting, charge,
 // part condition or turn state changes until act accepts the forecast.
 preview(action,slot=this.target){
  if(!this.can_act(action)||!this._canAim(slot))return {enabled:false,counter:false,trait:-1,
   absorbed:0,refund:0,damage:0,taken:0,joint:0,charge:this.energy,broken:-1,condition:this.condition}
  const p=this.player_stats,e=this.enemy_stats,intent=this.intent
  const counter=action===(intent+2)%3
  let damage=0,taken=0,block=0,refund=0
  if(action===3){
   damage=Math.max(1,p.power*2+6-e.guard)
   if(this.trait_family===3&&this.last.broken===3)refund=this._pairs[3].value
  }else if(counter){
   damage=this._hit(action,p.power,e.guard,true)
   taken=Math.max(0,Math.floor(e.power/2)-p.guard)
   if(this.trait_family===0&&slot!==1||this.trait_family===1&&this.severed===2||
      this.trait_family===2&&this.severed!==-1&&this.energy===3)block=this._pairs[this.trait_family].value
  }else if(action!==intent){
   taken=this._hit(intent,e.power,p.guard,true)
  }else if(action!==2){
   damage=this._hit(action,p.power,e.guard,false)
   taken=this._hit(intent,e.power,p.guard,false)
  }
  const charge=action===3?refund:Math.min(3,this.energy+(counter?2:1))
  const joint=slot===1?0:Math.min(this.durability[slot],Math.floor(damage/2))
  const broken=joint&&this.durability[slot]===joint?slot:-1
  const condition=broken===-1?this.condition:
   Math.max(this._joints.minimum,this._joints.clean-this._wear[slot]-this._wearCost(action,counter))
  damage=Math.min(this.foe,damage-joint)
  if(damage===this.foe)taken=0 // The player lands first on ties.
  const loss=Math.min(this.hp,Math.max(0,taken-block)),absorbed=Math.min(this.hp,taken)-loss
  return {enabled:true,counter,trait:absorbed||refund?this.trait_family:-1,absorbed,refund,
   damage,taken:loss,joint,charge,broken,condition}
 }
 act(action){
  const r=this.preview(action)
  if(!r.enabled)return false
  const target=this.target,intent=this.intent
  this.energy=r.charge;this.foe-=r.damage;this.hp-=r.taken
  if(r.joint){
   this.durability[target]-=r.joint
   this._wear[target]+=this._wearCost(action,r.counter)
  }
  // The opponent committed to this attack before the limb came off.
  if(r.broken!==-1){
   this.severed=target;this.condition=r.condition;this.target=1
   const e=this.enemy_stats
   if(target===2)e.power=Math.max(1,e.power-this.penalty[target])
   else e.guard=Math.max(0,e.guard-this.penalty[target])
  }
  this.last={action,intent,dealt:r.damage,taken:r.taken,counter:r.counter,target,
   joint_damage:r.joint,broken:r.broken,trait:r.trait,absorbed:r.absorbed,refund:r.refund,
   message:this._messages[action][intent]}
  this.turn++;this.won=this.foe===0;this.done=this.won||this.hp===0
  this.intent=this.enemy.pattern[this.turn%this.enemy.pattern.length]
  return true
 }
}
if(typeof module!=='undefined')module.exports=Pit
