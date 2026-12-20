// Run from the repository root with "node tests/trade.cjs" or add --web
// for the dependency-free browser checks. Godot replays these exact commands.
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const Yard=require('../web/yard.js'),Pit=require('../web/pit.js'),Rig=require('../web/rig.js')
const pit=new Pit(),rigs=[new Rig(),new Rig()],steps=[],expected=[]
const rack=Array.from({length:4},()=>Array(7).fill(true))
let y

function fight(target,clean=true){
 assert(pit.start(y.tier,y.bout,y.fit)&&pit.aim(target))
 while(!pit.done&&pit.turn<64){
  const burst=pit.energy===3&&(!clean||pit.target===1)
  assert(pit.act(burst?3:(pit.intent+2)%3))
 }
 assert(pit.done)
 return y.resolve_bout(pit)
}
function checkPrices(){
 const grid=[]
 for(let family=0;family<7;family++)for(const slot of [2,3]){
  let last=0,lastNet=0
  for(let condition=1;condition<=100;condition++){
   const item={id:1,family,slot,condition,rarity:9,fresh:false}
   const yard=new Yard({seed:74,cash:999,rack,spares:[item]})
   const {buyer,price,cost,restored}=yard.quote(1)
   const rarity=family<2?0:family<4?1:2
   assert.equal(yard.spares[0].rarity,rarity)
   assert.equal(buyer,['Mara Voss','Otis Pike','Vera Knox'][rarity])
   assert(price>=last&&price>0&&price<=restored)
   assert.equal(cost===0,condition===100)
   assert(restored-cost>=price,'Repair must never reduce net proceeds')
   assert(restored-cost>=lastNet,'Cleaner cuts must never be worth less after repair')
   assert.equal(yard.repair(1),condition<100)
   assert(!yard.repair(1)&&yard.sell(1)&&!yard.sell(1))
   assert.equal(yard.cash,999-cost+restored)
   grid.push([buyer,price,cost,restored,yard.cash])
   last=price;lastNet=restored-cost
  }
 }
 return grid
}
function run(op,...args){
 const [a,b]=args
 switch(op){
  case 'restore':y=new Yard(a);return true
  case 'reload':{
   const snapshot=y.dump()
   y=new Yard(JSON.parse(JSON.stringify(snapshot)))
   assert.deepEqual(y.dump(),snapshot)
   assert.deepEqual(y.recovery,{})
   return true
  }
  case 'fight':return fight(a,b)
  case 'duplicate':return y.resolve_bout(pit)
  case 'retire':y.retire();return true
  case 'boss':{
   const r=rigs[a]
   assert(r.battle_reset(0))
   for(const id of [1,4,3]){
    assert(r.cut(id))
    for(let i=0;i<700;i++)r.step(1/120)
   }
   assert(r.won)
   return y.finish(r)
  }
  case 'duel':{
   const r=rigs[0]
   assert(r.battle_reset(a,0,0,0,y.wins[a]))
   for(const side of b.flips)assert(r.toggle(side))
   for(const id of b.order){
    assert(r.cut(id))
    for(let t=0;t<36;t++)r.step(1/120)
   }
   for(let t=0;t<800&&!r.done;t++)r.step(1/120)
   assert(r.done)
   return [y.finish(r),r.jobs[18].board,r.ghost,r.score,y.paid]
  }
  case 'replay':return y.finish(rigs[a])
  case 'grid':return checkPrices()
  default:return y[op](...args)
 }
}
function step(op,...args){
 steps.push([op,...args])
 const result=run(op,...args)
 expected.push([result,y.dump(),{...y.recovery},y.fresh.slice()])
 return result
}
const reload=()=>step('reload')
const reset=data=>step('restore',{seed:74,...data})
const win=(slot,clean=true)=>{
 reload()
 assert(step('fight',slot,clean)&&pit.won)
 assert(!step('duplicate'))
 const receipt=y.recovery
 reload()
 assert(!step('duplicate'))
 return receipt
}

// Resume a genuine v0.5 shape in the second bout. No v0.6 fields are required.
const legacy={cash:862,unlocked:4,levels:[2,1,0],installed:[true],cleared:[true],
 wins:[1],built:[true],mod:0,cups:[1,0,0],fit:[3,0,1,0],tier:0,bout:1,
 rack:new Yard().rack,expansion:1,spins:6,rank:2,high:3}
reset(legacy)
assert(y.spares.length===0&&y.cash===862&&y.installed[0]&&y.cleared[0]&&y.built[0]&&y.mod===0)
assert(y.levels[0]===2&&y.expansion===1&&y.fit[0]===3&&y.tier===0&&y.bout===1)
const unlock=win(3)
assert.deepEqual(unlock,{id:1,slot:3,family:3,condition:90,rarity:1,fresh:true})
assert(y.rack[3][3]&&!y.spares.length&&!step('mount',3,3))
assert.deepEqual(win(1),{}) // Body knockout, no drop.
assert(y.cups[0]===2&&y.cash===2062&&step('mount',3,3))
reload()
assert(y.fit[3]===3&&!step('sell',unlock.id)&&!step('repair',unlock.id))

// Damage from a hurried Overdrive cut survives saves. A second click cannot
// trade a neighbour that shifts into the removed item's array position.
reset()
assert(step('enter',0))
const spare=win(2,false)
assert.deepEqual(spare,{id:1,slot:2,family:0,condition:50,rarity:0,fresh:false})
assert.deepEqual(step('quote',spare.id),{buyer:'Mara Voss',price:42,cost:23,restored:80})
assert(!step('repair',1)&&!step('sell',1)&&!step('mount',2,1))
assert(win(3).fresh)
assert(!win(2).fresh)
assert.equal(y.cash,1200)
const snapshot=y.dump()
snapshot.spares[0].condition=100
assert.equal(y.spares[0].condition,50)
reload()
assert(step('repair',1)&&y.cash===1177)
reload()
assert(!step('repair',1)&&step('quote',1).price===80)
assert(step('sell',1)&&!step('sell',1)&&y.cash===1257)
reload()
assert(!step('sell',1)&&!step('repair',1)&&y.spares.length===1&&y.spares[0].id===3)
assert.deepEqual(step('quote',1),{})
assert(step('mount',2,1)&&step('sell',3)&&y.cash===1316)
reload()
assert(y.fit[2]===1&&y.rack[2][1]&&!y.spares.length&&step('enter',0))
assert.equal(win(2).id,4,'A sold ID must stay retired after saving an empty bin')

// An early exit keeps earned scrap but requires cash for repairs.
reset()
assert(step('enter',0))
win(2)
step('retire')
reload()
assert(!step('repair',1)&&step('sell',1)&&y.cash===59)
reload()

// Losing after a successful break gives neither a part nor a purse.
reset({cups:[1,1,0]})
assert(step('enter',2)&&step('fight',3,true)&&!pit.won&&pit.severed===3)
assert(!y.rack[3][6]&&!y.spares.length&&!y.cash&&y.tier===-1)
assert.deepEqual(y.recovery,{})
reload()
assert(!step('duplicate'))

// Higher tier duplicates belong to their actual owners and pay the posted quote.
reset({cups:[1,1,0],rack,fit:[4,6,6,6]})
assert(step('enter',2))
assert.equal(win(3).rarity,2)
assert.equal(step('quote',1).buyer,'Vera Knox')
assert.equal(win(3).rarity,1)
assert.equal(step('quote',2).buyer,'Otis Pike')
assert.equal(win(2).family,5)
assert.equal(y.cash,5000)
assert.equal(y.cups[2],1)

// No invisible sale at capacity. Room for first-time permanent unlocks remains.
reset()
for(let n=1;n<=y.capacity;n++){
 assert(step('enter',0)&&step('fight',2,true)&&y.recovery.id===n)
 step('retire')
}
assert(step('enter',0))
assert.equal(win(2).id,0)
assert(win(3).fresh&&y.rack[3][3])
assert(y.spares.length===24&&y.cash===0)
step('retire')
assert(step('sell',1)&&!step('sell',1))
reload()
assert(step('enter',0)&&win(2).id===26&&y.spares.length===24)

// Ignore forged receipts, invalid data and duplicate IDs. Recompute rarity.
const valid={id:12,slot:2,family:0,condition:84,fresh:false,rarity:2}
reset({pending:0,cash:100,spares:[null,[],{},false,{...valid,id:7,fresh:true},
 {...valid,id:8,family:6},{...valid,id:9,slot:1},{...valid,id:10,condition:101},
 {...valid,id:0},{...valid,id:true},{...valid,id:1.5},valid,valid]})
assert.equal(y.spares.length,1)
assert(y.spares[0].rarity===0&&y.spare_serial===12&&!step('repair',12)&&!step('sell',12))
reload()

// A previously paid shift may not settle after another one or after restoring.
reset()
assert(step('boss',0)&&step('boss',1)&&!step('replay',0)&&y.cash===1080)
reload()
assert(!step('replay',0)&&!step('replay',1)&&step('boss',0)&&y.cash===1470)
assert.equal(step('grid').length,1400)

// A cup before the first duel banks one future rematch. Losing, reloading
// or winning the cup again may neither consume nor stack that offer.
const owners=require('./duels.json').slice(3)
const splits=[[95,295,355],[150,245,445],[360,510,570]]
const boards=[
 [{flips:[1],order:[4,3,0]},{flips:[],order:[0,3,2]},{flips:[0,1],order:[1,3,2]}],
 [{flips:[0],order:[2,3,1]},{flips:[0,1],order:[5,3,2]},{flips:[],order:[1,3,2]}]
]
reset({rack,fit:[4,6,6,6]})
for(let i=0;i<3;i++)for(let repeat=0;repeat<2;repeat++){
 assert(step('enter',i))
 for(let j=0;j<3;j++)win(1)
 assert(y.cup_bounties[i])
}
const locked=y.dump()
assert(!step('duel',5,owners[2])[0]&&!rigs[0].settled)
assert.deepEqual(y.dump(),locked)
for(let i=0;i<3;i++){
 const id=i+3,offer=[250,450,750][i]
 assert.deepEqual(step('duel',id,owners[i]),[true,1,splits[i],710,710+offer])
 reload()
 assert.equal(y.bounty(id),offer)
 const money=y.cash
 assert(!step('duel',id,owners[i])[0])
 reload()
 assert(y.cash===money&&y.wins[id]===1&&y.bounty(id)===offer)
 assert.deepEqual(step('duel',id,boards[0][i]),[true,2,splits[i],710,710+offer])
 reload()
 assert(!step('replay',0)&&y.cash===money+710+offer&&y.bounty(id)===0)
}

// Each new board has a starter route. The old winning route fails, a loss
// leaves that board in place, and all 16 standard modules can be collected.
reset()
for(let round=0;round<4;round++)for(let i=0;i<3;i++){
 const board=round%3,id=i+3,score=board===2&&i===0?675:710
 const order=board?boards[board-1][i]:owners[i]
 if(board)assert(!step('duel',id,owners[i])[0])
 const paid=score+(round===0?[250,450,750][i]:0)
 assert.deepEqual(step('duel',id,order),[true,board+1,splits[i],score,paid])
 if(board)assert.equal(y.fresh.length,1)
 reload()
}
assert(y.rack.every(row=>row.slice(0,4).every(Boolean)))
console.log('Cup bounties, retry boards, owner routes, save/reload and all standard parts passed.')

if(!process.argv.includes('--web')){
 const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/trade.gd',
  '--',JSON.stringify(steps)],{encoding:'utf8',timeout:60000,maxBuffer:8*1024*1024})
 if(native.error)throw native.error
 assert.equal(native.status,0,native.stderr)
 assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
 const traces=native.stdout.split('\n').filter(s=>s.startsWith('TRADE ')).map(s=>JSON.parse(s.slice(6)))
 assert.equal(traces.length,expected.length)
 for(const [i,entry] of expected.entries())assert.deepEqual(traces[i],entry,'Trade step '+i+' '+steps[i][0])
 console.log('Godot and browser matched '+steps.length+' trade steps, including all 1,400 quote and repair cases.')
}
console.log('Trade passed. Cup migration, recovery, fitting, repair, resale, capacity, reloads and duplicate protection.')
