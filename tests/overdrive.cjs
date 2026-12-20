// From the source root: node tests/overdrive.cjs
const {spawnSync}=require('node:child_process')
const assert=require('node:assert/strict')
const Rig=require('../web/rig.js')
const dt=1/120, rig=new Rig()
assert.equal(rig.jobs.length,18)
const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/overdrive.gd','--','--trace'],{encoding:'utf8',timeout:120000})
if(native.error)throw native.error
assert.equal(native.status,0,native.stderr)
assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
const traces=native.stdout.split('\n').filter(x=>/^\[\d+,/.test(x)).map(x=>JSON.parse(x))
assert.equal(traces.length,320)
for(const trace of traces){
 const n=trace[0],code=n===319?4294967295:n*1234567%2147483646
 rig.rush_reset(code,1+n%15,n%4,n%3,Math.floor(n/3)%3,Math.floor(n/9)%3)
 const j=rig.jobs[18]
 assert.equal(rig.jobs.length,19)
 assert.ok(rig.rush&&rig.captured&&rig.job===18&&!rig.jackpot&&rig.linked===0)
 assert.equal(new Set([j.fuse,...j.links]).size,3)
 assert.ok(j.models.every(x=>x>=0&&x<=3)&&new Set(j.models).size>1)
 if(n%3===0)rig.toggle(0)
 if(n%5===0)rig.toggle(1)
 const initial=rig.cuts
 assert.ok(rig.cut(j.fuse))
 assert.ok(!rig.cut(j.fuse)&&!rig.cut(j.links[0]))
 const bursts=[]
 let tick=0,bonuses=0,accounted=0
 while(!rig.done&&tick<850){
  if(tick===48){
   assert.equal(rig.cuts,initial-1)
   assert.deepEqual(rig.balls.map(b=>b.id),[j.fuse,...j.links])
   assert.ok(rig.balls.every(b=>b.chain&&!b.combo))
  }
  if(tick===55)for(let id of [3,2,1,4,5,0])rig.cut(id)
  if(tick===87&&n%2===1)rig.pulse(n%4===1?1:-1)
  if(tick===133&&n%7===0)rig.toggle(0)
  if(tick===161&&n%11===0)rig.pulse(-1)
  tick++;rig.step(dt)
  for(const e of rig.events){
   if(e.kind==='chain')bursts.push(tick)
   if(e.kind==='jackpot'){bonuses++;accounted+=j.prize}
   if(e.kind==='bank')accounted+=parseInt(e.text.slice(2),10)
  }
  rig.events.length=0
 }
 assert.deepEqual(bursts,[24,48])
 assert.equal(!!rig.jackpot,rig.linked===3)
 assert.equal(accounted,rig.score)
 assert.equal(bonuses,+rig.jackpot)
 assert.ok(rig.done)
 assert.deepEqual([n,j.name,j.models,j.fuse,j.links,j.rate,j.prize,j.target,j.pegs,j.bars,j.launch,tick,
                   rig.score,rig.linked,rig.jackpot,rig.caught,rig.won,rig.cuts,rig.pulses,rig.rescues],trace)
}
console.log('Overdrive: 320 native/browser traces matched, including chain timing and jackpot payouts.')

// No part-to-part contact, and the launch kick is independent of cut order.
// A layout is solvable for ANY trio when all six individual trajectories are
// catchable together, and even its lowest-valued chain clears the cash goal.
for(let rank=1;rank<=10;rank++)for(let build=0;build<=3;build++){
 rig.rush_reset(0,rank,build)
 const j=rig.jobs[18], cheapest=rig.parts.map(p=>p.value).sort((a,b)=>a-b).slice(0,3)
 assert.ok(cheapest.reduce((s,x)=>s+x,j.prize)>=j.target)
}
const seen=new Set()
let variability=0
for(let seed=0;seed<25000;seed++){
 rig.rush_reset(seed,10,0)
 const j=rig.jobs[18],key=JSON.stringify([j.pegs,j.launch])
 if(seen.has(key))continue
 seen.add(key)
 let solved=0
 for(let flags=0;flags<4;flags++){
  rig.reset(18,1,0,0)
  for(let i=0;i<2;i++)if(flags&(1<<i))rig.toggle(i)
  rig.cut(j.fuse)
  for(let t=0;t<52;t++)rig.step(dt)
  for(let id=0;id<6;id++)if(rig.parts[id].alive)rig.cut(id)
  for(let t=0;t<850&&!rig.done;t++)rig.step(dt)
  assert.ok(rig.done)
  if(!rig.jackpot||rig.caught.length!==6)continue
  solved++
  // Confirm an actual unupgraded win on the same setting.
  rig.reset(18)
  for(let i=0;i<2;i++)if(flags&(1<<i))rig.toggle(i)
  rig.cut(j.fuse)
  for(let t=0;t<52;t++)rig.step(dt)
  for(let id=0;id<6;id++)if(rig.parts[id].alive)rig.cut(id)
  for(let t=0;t<850&&!rig.done;t++)rig.step(dt)
  assert.ok(rig.won&&rig.jackpot&&rig.caught.length===5)
 }
 assert.ok(solved>0,'No guaranteed route for seed '+seed)
 if(solved<4)variability++
}
assert.equal(seen.size,16*16*2)
assert.ok(variability>480)
console.log('All '+seen.size+' lane arrangements admit unassisted wins, with all 4 initial bumper combinations tested.')

// Spending or severing a link early cannot be used to manufacture a jackpot.
rig.rush_reset(304,4,2,2,2,2)
const task=rig.jobs[18]
rig.cut(task.links[0])
rig.cut(task.fuse)
for(let t=0;t<60;t++)rig.step(dt)
assert.equal(rig.balls.filter(b=>b.chain).length,2)
assert.equal(rig.events.filter(e=>e.kind==='chain').length,1)
assert.equal(new Rig().jobs.length,18)
rig.rush_reset(302,1,0)
rig.cut(rig.jobs[18].fuse)
rig.reset(0)
for(let t=0;t<60;t++)rig.step(dt)
assert.ok(!rig.rush&&!rig.captured&&!rig.jackpot&&rig.jobs.length===18&&!rig.events.length&&!rig.balls.length)
