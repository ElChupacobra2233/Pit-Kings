'use strict'
const assert=require('node:assert/strict')
const data=require('../../CutForParts/pit.json')
const Yard=require('../../web/yard.js'),Sponsors=require('../../web/sponsors.js')
const fits=Array.from({length:2401},(_,i)=>[1,7,49,343].map(d=>Math.floor(i/d)%7))
const y=new Yard({seed:74,cups:[1,1,1],rack:Array.from({length:4},()=>Array(7).fill(true))}),s=new Sponsors()
const eligible=fits.map(fit=>{
 fit.forEach((f,i)=>assert(y.mount(i,f)))
 return [0,1,2].map(c=>s.offer(y,c,0).eligible)
})
const rivals=data.cups.flatMap(c=>c.bouts)
const tier=i=>Math.floor(i/3)
const policies=[[1,'burst'],[2,'burst'],[3,'burst'],[2,'wait'],[3,'wait'],[2,'switch'],[3,'switch']]
const stamp=(c,p)=>p.won&&p.condition===data.joints.clean&&
 (c===0?p.severed===2&&4*p.hp>=3*p.player_stats.hp:c===1?p.severed===3&&p.turn<=7:p.last.action===3)
const start=(p,fit,i)=>assert(p.start(tier(i),i%3,fit))
const act=(p,t,a)=>assert(p.aim(t)&&p.act(a))
function play(p,fit,i,[slot,style],repeat=-1){
 start(p,fit,i)
 while(!p.done&&p.turn<96){
  const cut=p.severed!==-1
  const burst=p.energy===3&&style!=='never'&&(style!=='wait'||cut)
  act(p,cut||burst&&style==='switch'?1:slot,burst?3:repeat>=0?repeat:(p.intent+2)%3)
 }
 assert(p.done)
 return {win:p.won,hp:p.hp,turn:p.turn,cut:p.severed,clean:p.condition===90,stamp:stamp(tier(i),p)}
}

// Constrained search. Pick one joint per fight. Branch between countering to
// that joint or the body and spending or keeping a full meter. Only allow a
// burst on the joint when clean recovery is not part of the objective.
function plan(p,fit,i,slot,goal='stamp',allowHold=true,lower=0){
 start(p,fit,i)
 const c=tier(i),path=[],best=new Map(),width=p.foe+1,depth=p.durability[slot]+1
 const margin=goal==='margin'
 const achieved=()=>goal==='stamp'?stamp(c,p):p.won&&(goal!=='clean'||p.severed===slot&&p.condition===90)
 let high=lower
 function search(){
  if(margin){
   if(p.hp<=high)return false
   if(p.done){
    if(p.won&&(slot===1||p.severed===slot&&p.condition===90))high=p.hp
    return false
   }
  }
  if(p.done)return achieved()
  if(p.turn>=64||goal==='stamp'&&(c===0&&4*p.hp<3*p.player_stats.hp||c===1&&p.turn>=7))return false
  // Turn, charge, the selected joint, foe HP and a fresh claw break determine
  // future choices here. No prototype rewards low HP. Only ordinary wins may
  // use a burst on the joint, so its wear cannot change an accepted outcome.
  const key=(((p.turn*width+p.foe)*4+p.energy)*depth+p.durability[slot])*2+Number(p.last.broken===3)
  if(best.get(key)>=p.hp)return false
  best.set(key,p.hp)
  // Branch on the actual Pit. Backtrack only the fields an exchange mutates.
  const {turn,foe,hp,energy,intent,target,last,severed,condition}=p
  const {power,guard}=p.enemy_stats,durability=p.durability[slot],wear=p._wear[slot]
  function attempt(t,a){
   act(p,t,a)
   if(search()){path.push([t,a]);return true}
   p.turn=turn;p.foe=foe;p.hp=hp;p.energy=energy;p.intent=intent;p.target=target;p.last=last
   p.severed=severed;p.condition=condition;p.durability[slot]=durability;p._wear[slot]=wear
   p.enemy_stats.power=power;p.enemy_stats.guard=guard;p.done=false;p.won=false
   return false
  }
  if(energy===3){
   if(attempt(1,3))return true
   if(goal==='win'&&severed<0&&attempt(slot,3))return true
   if(!allowHold)return false
  }
  const a=(intent+2)%3
  return slot!==1&&severed<0&&attempt(slot,a)||attempt(1,a)
 }
 if(!search())return margin?high:null
 // Validate each discovered route independently, including its final state.
 path.reverse()
 start(p,fit,i)
 for(const [t,a] of path)act(p,t,a)
 assert(achieved())
 return path
}
module.exports={data,fits,rivals,tier,policies,eligible,start,act,stamp,play,plan}
