// A turn is a single atomic exchange. The caller handles animation, unlocks and payments.
class Pit {
 constructor(){
  const data=typeof PITDATA==='undefined'?require('../CutForParts/pit.json'):PITDATA
  this.cups=data.cups;this.families=data.families;this.moves=data.moves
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
 start(cup,bout,parts){
  if(!Number.isInteger(cup)||!Number.isInteger(bout)||!this.cups[cup]?.bouts[bout]||!this._valid(parts))return false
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
 // Body shots use the original damage rules. One front limb can be stripped per bout.
 aim(slot){
  if(this.done||![1,2,3].includes(slot)||(slot!==1&&this.severed!==-1))return false
  this.target=slot
  return true
 }
 // Divert up to half the hit into the joint. Excess damage reaches the chassis.
 // The enemy has already committed to this exchange, so debuffs start next turn.
 _strip(damage,action,counter){
  const t=this.target,j=this._joints
  const hit=Math.min(this.durability[t],Math.floor(damage/2))
  if(!hit)return 0
  this.durability[t]-=hit
  if(!counter)this._wear[t]+=action===3?j.overdrive_wear:j.trade_wear
  if(!this.durability[t]){
   this.severed=t
   this.condition=Math.max(j.minimum,j.clean-this._wear[t])
   if(t===2)this.enemy_stats.power=Math.max(1,this.enemy_stats.power-this.penalty[t])
   else this.enemy_stats.guard=Math.max(0,this.enemy_stats.guard-this.penalty[t])
   this.target=1
  }
  return hit
 }
 _hit(move,power,guard,counter){
  let strength=move===1?Math.floor(power*1.5):power
  if(counter)strength+=move===0?5:4
  return Math.max(1,strength-guard)
 }
 act(action){
  if(!this.can_act(action))return false
  const p=this.player_stats,e=this.enemy_stats,intent=this.intent
  const counter=action===(intent+2)%3
  let dealt=0,taken=0
  if(action===3){
   dealt=Math.max(1,p.power*2+6-e.guard);this.energy=0
  }else{
   this.energy=Math.min(3,this.energy+(counter?2:1))
   if(counter){
    dealt=this._hit(action,p.power,e.guard,true)
    // Heavy opponents still cause chip damage. Guard on the chassis absorbs it.
    taken=Math.max(0,Math.floor(e.power/2)-p.guard)
   }else if(action!==intent){
    taken=this._hit(intent,e.power,p.guard,true)
   }else if(action!==2){
    dealt=this._hit(action,p.power,e.guard,false)
    taken=this._hit(intent,e.power,p.guard,false)
   }
  }
  const target=this.target,joint_damage=target!==1?this._strip(dealt,action,counter):0
  dealt-=joint_damage
  // The player lands first on ties, avoiding a simultaneous knockout.
  dealt=Math.min(this.foe,dealt);this.foe-=dealt
  taken=this.foe===0?0:Math.min(this.hp,taken);this.hp-=taken
  this.last={action,intent,dealt,taken,counter,target,joint_damage,
   broken:target===this.severed?target:-1,message:this._messages[action][intent]}
  this.turn++;this.won=this.foe===0;this.done=this.won||this.hp===0
  this.intent=this.enemy.pattern[this.turn%this.enemy.pattern.length]
  return true
 }
}
if(typeof module!=='undefined')module.exports=Pit
