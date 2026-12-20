// From repo root: node tests/sever.cjs [--web]. No renderer or profile required.
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const Pit=require('../web/pit.js')
const p=new Pit(),miner=[0,0,0,0]
function start(slot){
 assert(p.start(0,0,miner))
 assert.equal(p.target,1)
 assert.equal(p.severed,-1)
 assert.equal(p.condition,0)
 assert.deepEqual(p.durability,[0,0,18,14])
 assert(p.aim(slot))
}
function moves(...actions){for(const a of actions)assert(p.act(a))}
assert(!p.aim(2))
start(2)
for(const slot of [-1,0,4,2.5,'2',null,true,NaN])assert(!p.aim(slot))
assert(!p.act(3)&&p.turn===0&&p.target===2)
moves(0,2)
assert.deepEqual(p.durability,[0,0,2,14])
assert.deepEqual(p.integrity_max,[0,0,18,14])
assert.equal(p.enemy_stats.power,16)
moves(1)
assert.deepEqual([p.severed,p.condition,p.target,p.enemy_stats.power,p.enemy_stats.guard],[2,90,1,10,4])
assert.deepEqual([p.last.target,p.last.joint_damage,p.last.broken,p.last.dealt,p.last.taken],[2,2,2,22,4])
assert(!p.aim(2)&&!p.aim(3)&&p.aim(1))
moves(3,0)
assert.deepEqual([p.last.broken,p.last.joint_damage,p.last.taken],[-1,0,1])
moves(1)
assert(p.won&&p.hp===87&&!p.aim(1)&&!p.act(0))
start(3)
moves(0,2)
assert.deepEqual([p.severed,p.condition,p.target,p.enemy_stats.power,p.enemy_stats.guard],[3,90,1,16,0])
assert.deepEqual([p.last.target,p.last.joint_damage,p.last.broken,p.last.dealt],[3,6,3,10])
moves(3)
assert.equal(p.last.dealt,38)
start(2)
moves(2)
assert.deepEqual(p.durability,p.integrity_max,'failed counter cannot cut a joint')
start(2)
moves(0,2,3)
assert.equal(p.condition,50,'Overdrive crushes the part')
start(2)
moves(1,0,2,3)
assert.equal(p.condition,20,'damaged condition has a floor')
start(2)
moves(1)
assert(p.aim(3))
moves(2,1)
assert.deepEqual([p.durability[2],p.condition,p.severed],[8,90,3],'wear is per joint')
start(2)
moves(0,2)
assert(p.aim(1))
moves(3)
assert(p.aim(2))
moves(2,0,3)
assert(p.won&&p.condition===90,'body shot preserves joint condition')
start(2)
moves(0)
assert(p.aim(1))
moves(2,3,2,0)
assert(p.aim(2))
moves(3)
assert(p.won&&p.last.broken===2&&p.condition===50,'knockout hit can sever a joint')
assert.deepEqual([p.last.dealt,p.last.joint_damage],[8,10],'overkill does not inflate damage')
start(3)
moves(0,2,0,1,2,0,2)
assert(p.done&&!p.won&&p.severed===3,'a severed part does not guarantee victory')
start(1)
moves(0,2,3,2,0)
assert(p.won&&p.severed===-1&&p.condition===0&&p.hp===88)

// Exact reachability for all aim/move choices. Only keep the highest HP at
// identical combat states. Salvage wear affects the sale price, never a fight.
function minerCanWin(fight){
 const q=new Pit()
 q.start(2,fight,miner)
 const queue=[[q.hp,q.foe,0,0,q.durability,q.severed,q.enemy_stats]]
 const best=new Map()
 for(let i=0;i<queue.length;i++){
  const [hp,foe,turn,energy,durability,severed,stats]=queue[i]
  const phase=turn%q.enemy.pattern.length
  const key=[foe,phase,energy,durability[2],durability[3]].join('/')
  if(best.get(key)>=hp)continue
  best.set(key,hp)
  for(const target of [1,2,3])for(const a of [0,1,2,3]){
   Object.assign(q,{hp,foe,turn,energy,intent:q.enemy.pattern[phase],done:false,won:false,
    severed,enemy_stats:{...stats},durability:durability.slice(),_wear:[0,0,0,0]})
   if(!q.aim(target)||!q.act(a))continue
   if(q.won)return true
   if(!q.done)queue.push([q.hp,q.foe,q.turn,q.energy,q.durability,q.severed,q.enemy_stats])
  }
 }
 return false
}
for(let i=0;i<3;i++)assert(!minerCanWin(i),'Starter Miner should need upgrades in Main Event')

// A different cut should rescue each build against Furnace King when using the
// same counter policy. Neither joint is a universal replacement for the other.
function winningTargets(build){
 return [1,2,3].filter(slot=>{
  assert(p.start(2,2,build)&&p.aim(slot))
  while(!p.done&&p.turn<64)moves(p.energy===3?3:(p.intent+2)%3)
  return p.won
 })
}
assert.deepEqual(winningTargets([3,2,2,3]),[2],'Viper / Atlas survives by weakening the arm')
assert.deepEqual(winningTargets([2,1,2,3]),[3],'Atlas / Mammoth punches through weakened guard')

const webOnly=process.argv.includes('--web')
let traces=[]
if(!webOnly){
 const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/sever.gd','--','--trace'],
  {encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024})
 if(native.error)throw native.error
 assert.equal(native.status,0,native.stderr)
 assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
 traces=native.stdout.split('\n').filter(s=>s.startsWith('SEVER ')).map(s=>JSON.parse(s.slice(6)))
 assert.equal(traces.length,2401+9*8)
}
const clears=[0,0],regular=[0,0]
for(let id=0;id<2401;id++){
 const build=[1,7,49,343].map(div=>Math.floor(id/div)%7),results=[id]
 for(const slot of [2,3]){
  let clear=true
  for(let i=0;i<9;i++){
   assert(p.start(Math.floor(i/3),i%3,build)&&p.aim(slot))
   let broken=0
   while(!p.done&&p.turn<64){
    assert(p.act(p.energy===3?3:(p.intent+2)%3))
    if(p.last.broken!==-1){
     assert(!broken&&p.last.broken===slot&&p.durability[slot]===0)
     broken=p.turn
    }
   }
   assert(p.done&&broken&&p.severed===slot&&[50,90].includes(p.condition))
   if(i<6||build.every(x=>x>=4))assert(p.won,'Counters with targeting should clear early cups or use a full boss build')
   if(!p.won)clear=false
   results.push([p.turn,p.hp,p.foe,broken,p.severed,p.condition])
  }
  if(clear){
   clears[slot-2]++
   if(build.every(x=>x<4))regular[slot-2]++
  }
 }
 if(!webOnly)assert.deepEqual(results,traces[id])
}
assert(regular.every(n=>n>0&&n<128),'Some standard-only builds should clear all cups, but not most')
console.log('Severing: 43,218 targeted outcomes '+(webOnly?'checked':'matched')+'. All-cup clears among 2,401 builds (arm/claw): '+clears.join('/')+'. Standard-only: '+regular.join('/')+'.')

// Cross-check mixed exchanges including switches, trades, missed counters and
// spending Overdrive on the chassis to protect the value of a partially cut joint.
for(let i=0;i<9;i++)for(let mode=0;mode<8;mode++){
 const id=2401+8*i+mode,trace=[id]
 assert(p.start(Math.floor(i/3),i%3,[3,1,2,0]))
 while(!p.done&&p.turn<64){
  let t=2+(mode%2),a=(p.intent+2)%3
  if(mode<2)t=1+(mode+p.turn)%3
  if(mode===2||mode===3)a=p.intent
  if(mode===4||mode===5)a=p.turn%3
  if(p.energy===3){a=3;if(mode>=6)t=1}
  const aimed=p.aim(t),target=p.target
  assert(p.act(a))
  const l=p.last
  assert.equal(l.target,target)
  trace.push([aimed,p.target,p.hp,p.foe,p.energy,p.durability.slice(),p.severed,p.condition,
   p.enemy_stats.power,p.enemy_stats.guard,l.target,l.broken,l.joint_damage,l.dealt,l.taken])
 }
 assert(p.done)
 if(!webOnly)assert.deepEqual(trace,traces[id])
}
console.log('72 mixed targeting sequences '+(webOnly?'checked':'matched turn by turn')+'. No Miner route through a Main Event bout.')
