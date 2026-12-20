// Run from the studio project root with Godot 4.8 and Node.js available.
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const Rig=require('../web/rig.js'),r=new Rig(),routes=require('./duels.json')
const dt=1/120,payout=[390,270,445,710,710,710]
const scores=[[95,295,355],[150,245,445],[360,510,570]]
function baseline(recipe){
 for(const f of recipe.flips)assert(r.toggle(f))
 for(const [n,id] of recipe.order.entries()){
  assert(r.cut(id))
  for(let t=0;t<660&&r.balls.length;t++){
   if(n===recipe.pulse[0]&&t===recipe.pulse[1])assert(r.pulse(recipe.pulse[2]))
   r.step(dt)
  }
  assert.equal(r.balls.length,0)
 }
 for(let t=0;t<125;t++)r.step(dt)
 assert(r.done)
}
for(let i=0;i<6;i++){
 assert(r.battle_reset(i))
 const j=r.jobs[18]
 assert.equal(j.rate,100)
 assert(r.job===18&&r.rush&&i===r.battle&&!r.events.length&&!r.score)
 assert(!r.battle_reset(6)&&r.battle===i)
 if(i<3){
  assert(r.core>=0&&!r.captured&&!r.ghost.length)
  assert(!r.cut(r.core)&&r.cuts===3&&r.events.at(-1).text==='CORE LOCKED')
  assert(r.cut(r.shields[0]))
  assert(!r.cut(r.core)&&r.cuts===2&&!r.events.some(e=>e.kind==='unlock'))
  assert(r.cut(r.shields[1]))
  assert.equal(r.events.at(-1).text,'CORE EXPOSED')
  assert.equal(r.pegs.length,j.pegs.length+(i===2?2:0))
  for(let k=0;k<2;k++)assert.equal(r.bars[k].angle,j.bars[k][2]*(i<2&&k<=i?-1:1))
  assert(r.cut(r.core))
  r.reset(18)
  assert.equal(r.pegs.length,j.pegs.length)
 }else{
  assert(r.captured&&r.core===-1&&!r.shields.length)
  assert.deepEqual(r.ghost,scores[i-3])
  assert.equal(j.target,r.ghost[2]+1)
 }
 baseline(routes[i])
 assert.equal(r.score,payout[i])
 assert(r.won&&r.captured&&r.cuts===0)
 assert.equal(r.jackpot,i>=3)
 assert.equal(r.events.filter(e=>e.kind==='unlock').length,i<3?1:0)
 assert.equal(r.events.filter(e=>e.kind==='win').length,1)
 assert(!r.cut(0))
 // Bad cut choices must end in a loss. Replaying a rival's route exactly is a tie.
 r.battle_reset(i)
 const tie=[
  {order:[1,3,5],flips:[],pulse:[]},
  {order:[2,4,3],flips:[0],pulse:[2,36,1]},
  {order:[1,2,0],flips:[1],pulse:[]}
 ]
 baseline(i<3?{order:[0,1,5],flips:[],pulse:[]}:tie[i-3])
 assert(!r.won)
 if(i<3)assert(!r.captured)
 else assert.equal(r.score,r.ghost[2])
 assert.equal(r.events.filter(e=>e.kind==='miss').length,1)
}
r.rush_reset(1)
assert(r.battle===-1&&r.core===-1&&!r.shields.length&&!r.ghost.length)
r.battle_reset(2)
r.reset(0)
assert(r.jobs.length===18&&r.battle===-1&&r.core===-1&&!r.captured)
console.log('Three boss fights and three rivals passed with starter equipment, including shield locks and tied runs.')
const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/battle.gd','--','--trace'],{encoding:'utf8',timeout:120000})
if(native.error)throw native.error
assert.equal(native.status,0,native.stderr)
assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
const traces=native.stdout.split('\n').filter(x=>/^\[\d+,/.test(x)).map(x=>JSON.parse(x))
assert.equal(traces.length,6*24)
for(const trace of traces){
 const [i,n]=trace,tier=Math.floor(n/6)
 r.battle_reset(i,tier,tier,tier)
 const j=r.jobs[18]
 assert.equal(r.cuts,3+tier)
 assert.equal(r.pulses,1+tier)
 assert.equal(r.rescues,tier)
 if(n&1)r.toggle(0)
 if(n&2)r.toggle(1)
 const order=(n%3?routes[i].order:[0,1,2,3,4,5]).concat([0,1,2,3,4,5])
 let t=0
 while(!r.done&&t<1500){
  if(t%33===0&&r.cuts)while(order.length&&!r.cut(order.shift())){}
  if(t===52&&n%2===0)r.pulse(-1)
  if(t===103&&n%3===1)r.pulse(1)
  if(t===135&&n%5===2)r.toggle(0)
  if(t===165&&n%7===0)r.pulse(-1)
  r.step(dt);t++
 }
 assert(r.done&&(!r.cuts||!r.parts.some(a=>a.alive)))
 const report=r.events.filter(e=>e.kind!=='hit').map(e=>[e.kind,e.text])
 assert.deepEqual([i,n,j.name,j.trick,j.target,j.models,r.ghost,r.shields,r.core,t,r.score,r.caught,
  r.won,r.captured,r.jackpot,r.pulses,r.rescues,r.pegs.length,report],trace)
}
console.log('All '+traces.length+' boss and owner simulation schedules match in Godot and JavaScript.')
