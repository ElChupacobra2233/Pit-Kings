// Run from the root of the extracted project with Godot 4.8 and Node.js.
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const Pit=require('../web/pit.js'),p=new Pit()
assert(p.can_start(0)&&!p.can_start(1,[0,0,0])&&!p.can_start(2,[true,false,false]))
assert(p.can_start(2,[1,2,0])&&p.can_start(1,[true,false,false]))
assert(!p.can_start(3,[1,1,1])&&!p.can_start(-1,[]))
assert(!p.start(3,0,[0,0,0,0])&&!p.start(0,-1,[0,0,0,0]))
assert(!p.start(0,0,[0,0,0,7])&&!p.start(0,0,[1])&&!p.act(0))
const build=[0,0,0,0]
assert(p.start(0,0,build))
build[0]=1
assert(p.parts[0]===0&&!p.can_act(3)&&!p.act(3)&&p.turn===0)
assert.equal(p.hp,100)
for(const a of [0,2,3,2,0])assert(p.act(a))
assert(p.won&&p.done&&p.hp===88&&p.foe===0&&!p.act(0))
p.settled=true
const old=p.parts
p.start(0,1,[0,0,0,0])
assert(!p.settled&&old!==p.parts&&p.hp===100&&p.energy===0&&!Object.keys(p.last).length)

// Explore every legal input and reachable combat state for the base build.
// Only the pattern phase, HP values and energy affect future exchanges.
function minerCanWin(index){
 p.start(2,index,[0,0,0,0])
 const pattern=p.enemy.pattern
 const q=[[p.hp,p.foe,0,0]],seen=new Set()
 for(let cursor=0;cursor<q.length;cursor++){
  const [hp,foe,turn,energy]=q[cursor],phase=turn%pattern.length
  const key=[hp,foe,phase,energy].join('/')
  if(seen.has(key))continue
  seen.add(key)
  for(let a=0;a<4;a++){
   Object.assign(p,{hp,foe,turn,energy,intent:pattern[phase],done:false,won:false})
   if(!p.act(a))continue
   if(p.won)return true
   if(!p.done)q.push([p.hp,p.foe,p.turn,p.energy])
  }
 }
 return false
}
for(let i=0;i<3;i++)assert(!minerCanWin(i),'Main Event should require parts beyond the starter build')
const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/pit.gd','--','--trace'],
 {encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024})
if(native.error)throw native.error
assert.equal(native.status,0,native.stderr)
assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
const traces=native.stdout.split('\n').filter(x=>/^\[\d+,/.test(x)).map(x=>JSON.parse(x))
assert.equal(traces.length,2401+54)
let allRegular=0,allBoss=0
for(let id=0;id<2401;id++){
 const units=[id%7,Math.floor(id/7)%7,Math.floor(id/49)%7,Math.floor(id/343)%7]
 const s=p.stats(units),outcome=[id,s.hp,s.power,s.guard]
 let clear=true
 for(let i=0;i<9;i++){
  assert(p.start(Math.floor(i/3),i%3,units))
  while(!p.done&&p.turn<64){
   const a=p.energy===3?3:(p.intent+2)%3
   assert(p.act(a))
  }
  assert(p.done)
  if(i<3)assert(p.won)
  if(!p.won)clear=false
  if(units.every(x=>x>=4))assert(p.won)
  if(id===0&&i>=6)assert(!p.won)
  outcome.push([p.turn,p.hp,p.foe])
 }
 if(clear&&units.every(x=>x<4))allRegular++
 if(clear&&units.every(x=>x>=4))allBoss++
 assert.deepEqual(outcome,traces[id])
}
assert(allRegular>0)
assert.equal(allBoss,81)
for(let i=0;i<9;i++)for(let mode=0;mode<6;mode++){
 p.start(Math.floor(i/3),i%3,[5,1,3,2])
 const id=2401+i*6+mode
 const data=[id,p.enemy.name,p.enemy.parts,p.enemy_stats.hp,p.enemy_stats.power,p.enemy_stats.guard]
 while(!p.done&&p.turn<64){
  let a=mode%3
  if(mode===3)a=(p.intent+2)%3
  if(mode===4)a=p.intent
  if(mode===5)a=(p.intent+1)%3
  if(p.energy===3&&mode>=3)a=3
  const {hp,foe,intent}=p
  assert(p.act(a))
  const last=p.last
  assert.equal(last.intent,intent)
  assert.equal(hp-p.hp,last.taken)
  assert.equal(foe-p.foe,last.dealt)
  assert(last.message.length<=24&&last.message.length>0)
  data.push([last.action,last.intent,last.dealt,last.taken,last.counter,last.message,p.hp,p.foe,p.energy,p.intent,p.done,p.won])
 }
 assert(p.done)
 assert.deepEqual(data,traces[id])
}
console.log('Pit Kings: 2,401 builds × 9 opponents = 21,609 bout outcomes matched. 54 alternate move sequences matched turn by turn.')
console.log('Counter strategy cleared all cups with '+allRegular+' standard-only builds and all '+allBoss+' boss-only builds. Main Event requires better gear than four Miner modules.')
