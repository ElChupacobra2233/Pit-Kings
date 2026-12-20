// A complete, reproducible fresh profile. Run from the extracted project root.
const {spawnSync}=require('node:child_process')
const assert=require('node:assert/strict')
const Yard=require('../web/yard.js'),Rig=require('../web/rig.js'),Pit=require('../web/pit.js')
const rig=new Rig(),pit=new Pit(),traces=[]
let y=new Yard({seed:74})
const known=()=>y.rack.flat().filter(Boolean).length
function reload(){
 const saved=y.dump()
 y=new Yard(JSON.parse(JSON.stringify(saved)))
 assert.deepEqual(y.dump(),saved)
 assert.deepEqual(y.fresh,[])
}
function cut(order,pulse=[]){
 for(let i=0;i<order.length;i++){
  if(!rig.cut(order[i]))continue
  for(let t=0;t<730&&!rig.done;t++){
   if(i===pulse[0]&&t===pulse[1])assert(rig.pulse(pulse[2]))
   rig.step(1/120)
  }
 }
 assert(rig.done)
}
function bank(){
 const owned=known(),before=y.cash
 assert(rig.won)
 assert(y.finish(rig))
 assert.equal(known(),owned+y.fresh.length)
 const after=y.dump()
 assert(!y.finish(rig))
 assert.deepEqual(after,y.dump())
 if(y.pending!==-1){
  assert(!y.enter(0)&&!y.mount(0,0))
  assert(y.resolve(!y.installed[y.pending]))
 }
 assert(y.cash>before)
 traces.push([rig.caught_ids.slice(),y.fresh,y.cash,y.rack.map(s=>s.slice())])
}
function fight(win){
 for(let i=0;!pit.done&&i<80;i++){
  const move=win?(pit.energy===3?3:(pit.intent+2)%3):(pit.intent+1)%3
  assert(pit.act(move))
 }
 assert(pit.done&&pit.won===win)
}
assert.equal(known(),6)
assert.deepEqual(y.fit,[0,0,0,0])
assert(y.mount(0,3)&&y.mount(2,1))
assert(!y.mount(3,3)&&!y.mount(-1,0)&&!y.mount(4,0)&&!y.mount(0,7))
reload()
assert(!y.enter(-1)&&!y.enter(1)&&!y.enter(3))
assert(y.enter(0)&&!y.enter(0)&&!y.mount(0,0))
for(const args of [[1,0,y.fit],[0,1,y.fit],[0,0,[0,0,0,0]]]){
 assert(pit.start(...args));fight(true);assert(!y.resolve_bout(pit))
}
assert(pit.start(0,0,y.fit)&&!y.resolve_bout(pit))
fight(false)
assert(y.resolve_bout(pit)&&y.tier===-1&&y.bout===0&&y.cash===0)
assert(y.enter(0)&&!y.resolve_bout(pit))
y.retire()
assert(y.tier===-1&&y.bout===0)
assert(pit.start(0,0,y.fit));fight(true);assert(!y.resolve_bout(pit))
for(const [i,route] of require('./routes.json').entries()){
 rig.reset(i);route.flips.forEach(j=>rig.toggle(j))
 cut(route.order,route.pulse);bank()
 if(i===3)assert.deepEqual(y.fresh,[[3,1],[0,1]]) // Includes the arm's attached claw.
}
assert(y.complete())
for(let i=0;i<3;i++)assert(y.buy(i)&&y.buy(i))
const boss=[[1,4,3,2,0],[0,5,2,3,1],[2,4,3,0,1]]
for(let i=0;i<9;i++){
 if(i<6)assert(rig.battle_reset(i,...y.loadout()))
 else rig.rush_reset(y.seed,y.rank,y.expansion,...y.loadout())
 if(i===1)rig.toggle(1)
 cut(i<3?boss[i]:[rig.jobs[18].fuse,3,2,1,4,0,5]);bank()
 if(i<3)assert.deepEqual(y.fresh.map(pair=>pair[1]),Array(4).fill(i+4))
}
assert.equal(known(),28)
assert(rig.battle_reset(0))
cut([0,2,5]);assert(!rig.won&&!y.finish(rig)&&y.fresh.length===0)
for(const [i,f] of [4,6,6,6].entries())assert(y.mount(i,f))
for(let i=0;i<3;i++){
 assert(y.cup_open(i)&&y.enter(i))
 const before=y.cash
 for(let j=0;j<3;j++){
  reload()
  assert(y.tier===i&&y.bout===j)
  assert(!y.mount(0,0)&&pit.start(i,j,y.fit))
  fight(true)
  assert(y.resolve_bout(pit)&&!y.resolve_bout(pit))
  assert.equal(y.cash,before+(j===2?pit.cups[i].prize:0))
  traces.push([pit.cup,pit.bout,pit.turn,y.tier,y.bout,y.cups.slice(),y.cash])
 }
}
assert.deepEqual(y.cups,[1,1,1])
reload()
const copy=y.dump()
copy.fit[0]=0;copy.rack[0][4]=false;copy.cups[0]=0
assert(y.rack[0][4]&&y.fit[0]===4&&y.cups[0]===1)
const malformed=new Yard({rack:[null,{},false,[false,'yes',1]],fit:[-1,100,null,1],tier:1,bout:7,cups:[-1,1,1]})
assert.deepEqual(malformed.fit,[0,0,0,0])
assert.deepEqual(malformed.cups,[0,0,0])
assert.equal(malformed.tier,-1)
assert.equal(malformed.rack.flat().filter(Boolean).length,6)
const old=new Yard({wins:[1,1,1],cleared:[true,true,true,true],cash:862})
assert(old.cash===862&&old.rack[0][1]&&old.rack[1][4]&&old.rack[0][5]&&old.rack[1][6])
assert(!old.rack[0][4]&&!old.rack[3][1])
const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/garage.gd','--','--trace'],{encoding:'utf8',timeout:120000})
if(native.error)throw native.error
assert.equal(native.status,0,native.stdout+'\n'+native.stderr)
assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
const ref=native.stdout.split('\n').filter(l=>l.startsWith('TRACE ')).map(l=>JSON.parse(l.slice(6)))
assert.deepEqual(traces,ref)
console.log('Garage verified on both engines. All 28 parts obtained in one profile. Three cups, nine victories, exact payouts, save migration and replay guards passed.')
