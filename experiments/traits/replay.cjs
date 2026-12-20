'use strict'
// How many pre-update fights would differ if playback silently used pair
// bonuses? Generate complete legacy inputs and compare every exchange.
const assert=require('node:assert/strict')
const {Prototype,active,modes}=require('./abilities.cjs')
const {fits,rivals,tier}=require('./combat.cjs')
const Tape=require('../../web/tape.js')
const matches=(a,b)=>a.hp===b.hp&&a.foe===b.foe&&a.energy===b.energy&&a.intent===b.intent&&
 a.durability[2]===b.durability[2]&&a.durability[3]===b.durability[3]&&a.severed===b.severed&&
 a.condition===b.condition&&a.enemy_stats.power===b.enemy_stats.power&&a.enemy_stats.guard===b.enemy_stats.guard
function audit(mode='pair'){
 assert(modes.includes(mode)&&mode!=='stock')
 const candidate=new Prototype(mode)
 const versions=Tape.practice(0,0,fits[0],2).rules===2
 let old=0,changed=0,newRecords=0
 for(let k=0;k<fits.length;k++){
  const fit=fits[k]
  for(let i=0;i<rivals.length;i++)for(const slot of [1,2,3]){
   const p=Tape.practice(tier(i),i%3,fit,1),t=new Tape()
   assert(t.start(p,1,'RIVET')&&p.aim(slot))
   assert(candidate.start(p.cup,p.bout,fit)&&candidate.aim(slot))
   let same=true
   while(!p.done){
    const a=p.energy===3?3:(p.intent+2)%3
    assert(p.act(a)&&t.record(p))
    same=same&&candidate.act(a)&&matches(p,candidate)
   }
   changed+=Number(!same)
   const d=t.dump()
   assert.equal(d.v,1)
   const step=Tape.seek(d,d.moves.length)
   assert(step?.settled&&step.done&&matches(step,p))
   old++
   if(!versions||mode!=='pair'||!active(mode,fit)||k%11!==0)continue
   const q=Tape.practice(p.cup,p.bout,fit,2)
   assert(t.start(q,1,'RIVET')&&q.aim(slot))
   while(!q.done)assert(q.act(q.energy===3?3:(q.intent+2)%3)&&t.record(q))
   const n=t.dump()
   assert.equal(n.v,2)
   assert.equal(Tape.seek({...n,v:1},0),null)
   assert.equal(Tape.seek({...d,v:2},0),null)
   const ko=Tape.seek(n,n.moves.length)
   assert(ko?.settled&&ko.done&&matches(ko,q))
   newRecords++
  }
 }
 assert(changed>0)
 if(mode==='pair'){
  assert.equal(changed,7091)
  if(versions)assert.equal(newRecords,2295)
 }
 return {mode,old,changed,newRecords}
}
if(require.main===module)console.log(audit(process.argv[2]))
module.exports={audit}
