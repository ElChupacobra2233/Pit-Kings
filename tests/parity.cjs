// Run from the repository root with Godot 4.8 and Node.js on PATH.
const {spawnSync}=require('node:child_process')
const assert=require('node:assert/strict')
const Rig=require('../web/rig.js')
const routes=require('./routes.json')
const rig=new Rig(),dt=1/120
assert.equal(rig.jobs.length,18)
assert.equal(routes.length,rig.jobs.length)
assert.equal(new Set(routes.map(r=>r.order.join(','))).size,18)
for(const [j,c] of rig.jobs.entries()){
 const n=j<3?0:j<9?1:2,offset=[0,3,9][n]
 assert.deepEqual([c.machine,c.deck,c.rig],[n,(j-offset)%(n+1),n*3+Math.floor((j-offset)/(n+1))])
 assert.ok([['Motor'],['Motor','Head'],['Claw'],['Head'],['Arm'],['Motor']][c.relic].includes(c.needed))
 const r=routes[j]
 rig.reset(j)
 r.flips.forEach(i=>assert.ok(rig.toggle(i)))
 r.order.forEach((id,n)=>{
  assert.ok(rig.cut(id))
  for(let t=0;rig.balls.length&&t<650;t++){
   if(n===r.pulse[0]&&t===r.pulse[1])assert.ok(rig.pulse(r.pulse[2]))
   rig.step(dt)
  }
  assert.equal(rig.balls.length,0)
 })
 for(let t=0;t<125;t++)rig.step(dt)
 assert.ok(rig.won&&rig.done&&rig.caught.includes(c.needed),'Unsolved base contract '+j)
 assert.equal(rig.events.filter(e=>e.kind==='win').length,1)
}
// A five-cut setup with only four available assemblies must still finish.
rig.reset(0,2,2,2)
for(const id of [3,2,1,4])assert.ok(rig.cut(id))
for(let t=0;t<770;t++)rig.step(dt)
assert.ok(rig.done&&rig.won&&rig.cuts===1&&rig.rescues===0)
assert.equal(rig.events.filter(e=>e.text==='AUTO SORT').length,2)
assert.ok(!rig.cut(5)&&!rig.pulse(1)&&!rig.toggle(0))
console.log('All 18 sections solved with distinct cut orders and no upgrades.')
const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/rig_test.gd','--','--trace'],{encoding:'utf8',timeout:120000})
if(native.error)throw native.error
assert.equal(native.status,0,native.stderr)
assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
const expected=native.stdout.split('\n').filter(x=>/^\[\d+,/.test(x)).map(x=>JSON.parse(x))
assert.equal(expected.length,18*15*6)
for(const trace of expected){
 const [job,schedule,first]=trace
 const level=Math.min(2,Math.max(schedule-11,0)),rapid=schedule===14
 rig.reset(job,level,level,rapid?1:level)
 if(schedule&1)rig.toggle(0)
 if(schedule&2)rig.toggle(1)
 let tick=0,last=-1,cuts=0,order=[first,3,2,1,4,0,5]
 while(tick<3600&&!rig.done){
  if(rig.cuts&&(!rig.balls.length||rapid&&tick%20===0)&&order.length&&rig.cut(order.shift())){last=tick;cuts++}
  if(tick-last===53&&schedule>=4&&cuts===1)rig.pulse(schedule<8?-1:1)
  if(level>0&&cuts>=2&&tick-last===69)rig.pulse(cuts%2===0?-1:1)
  if(rapid&&(tick===46||tick===91))rig.toggle(1)
  rig.step(dt);rig.events.length=0;tick++
 }
 assert.deepEqual([job,schedule,first,tick,rig.score,rig.caught,rig.captured,rig.won,rig.cuts,rig.pulses,rig.rescues],trace)
}
console.log('Matched '+expected.length+' simulation schedules on end tick, payout, parts, goal, win and unused charges.')
