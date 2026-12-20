'use strict'
// Sandbox subclasses only. Every exchange, KO, charge, wear and break still
// goes through the shipping Pit. No Yard, save, UI or input mapping changes.
const Pit=require('../../web/pit.js')
const modes=['stock','sockets','head','pair']
const tuning={miner:6,mammoth:4,atlas:7,viper:1}

// Bits 0..3 are Miner, Mammoth, Atlas and Viper. Boss parts keep their raw stats.
function active(mode,fit){
 if(mode==='stock')return 0
 if(mode==='sockets')return (fit[2]===0?1:0)|(fit[0]===1?2:0)|(fit[1]===2?4:0)|(fit[3]===3?8:0)
 const paired=f=>f<4&&fit.indexOf(f)!==fit.lastIndexOf(f)
 if(mode==='head')return paired(fit[0])?1<<fit[0]:0
 if(mode!=='pair')throw Error('Unknown prototype '+mode)
 const family=fit.find(paired) // A 2+2 tie goes to the head.
 return family===undefined?0:1<<family
}
class Prototype extends Pit{
 constructor(mode='pair',limits=tuning){
  super()
  this.mode=mode;this.limits=limits
 }
 start(cup,bout,parts){
  if(!super.start(cup,bout,parts))return false
  this.active=active(this.mode,parts)
  return true
 }
 act(action){
  const ok=action===(this.intent+2)%3
  const arm=ok&&(this.active&2)&&this.severed===2?this.limits.mammoth:0
  const bank=ok&&(this.active&4)&&this.energy===3&&this.severed!==-1?this.limits.atlas:0
  const limb=ok&&(this.active&1)&&this.target!==1?this.limits.miner:0
  const refund=action===3&&(this.active&8)&&this.last.broken===3?this.limits.viper:0
  // Only the current exchange sees this extra guard. Avoid touching stats
  // before a trade or bad read. A refund follows a break once at most.
  const guard=this.player_stats.guard
  this.player_stats.guard=guard+arm+bank+limb
  const accepted=super.act(action)
  this.player_stats.guard=guard
  if(accepted)this.energy+=refund
  return accepted
 }
}
module.exports={Prototype,modes,tuning,active}
