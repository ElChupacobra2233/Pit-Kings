// Run from the project root. --web skips Godot. --pack PATH checks a built PCK.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const Pit=require('../web/pit.js')
const Yard=require('../web/yard.js'),Rig=require('../web/rig.js'),Line=require('../web/fabrication.js')
const Transfer=require('../web/transfer.js'),jobs=require('./routes.json'),duels=require('./duels.json')
const clone=x=>JSON.parse(JSON.stringify(x))
const empty={stock:[0,0],gates:[0,1],stage:0},commands=[],expected=[],wires=[],routes=[]
const y=new Yard({seed:74})
let r,old
function play(type,index,route){
 old=r;r=new Rig()
 if(type==='job')r.reset(index,...y.levels)
 else if(type==='battle')assert(r.battle_reset(index,...y.loadout(),y.wins[index]))
 else r.rush_reset(y.seed,y.rank,y.expansion,...y.loadout())
 for(const side of route.flips)assert(r.toggle(side))
 for(const [n,id] of route.order.entries()){
  if(r.done)break
  if(!r.cut(id))continue
  for(let t=0;t<740&&!r.done;t++){
   if(n===route.pulse[0]&&t===route.pulse[1])assert(r.pulse(route.pulse[2]))
   r.step(1/120)
  }
 }
 assert(r.done)
 return y.finish(r)
}
function run(op,...args){
 switch(op){
  case 'restore':y.restore(args[0]);return true
  case 'reload':{
   const before=y.dump(),copy=clone(before)
   y.restore(copy)
   copy.foreman.mode='tampered';copy.line.stock[0]=99;copy.line.gates[1]=99;copy.line.stage=99
   assert.deepEqual(y.dump(),before)
   assert.deepEqual(y.delivery,{})
   return true
  }
  case 'retire':y.retire();return true
  case 'play':return play(...args)
  case 'again':return y.finish(args[0]?old:r)
  case 'recover':{
   const pit=new Pit()
   assert(pit.start(y.tier,y.bout,y.fit,y.rules())&&pit.aim(2))
   while(!pit.done&&pit.turn<50)assert(pit.act(pit.energy===3&&pit.severed===2?3:(pit.intent+2)%3))
   assert(pit.won&&pit.severed===2)
   return y.resolve_bout(pit)
  }
  case 'quote':return y.quote(args[0])
  case 'cycle':
   for(let i=0;i<1000;i++)y.set_gate(0,i%2)
   return true
  default:return y[op](...args)
 }
}
function step(op,...args){
 commands.push(clone([op,...args]))
 const before=y.dump(),result=run(op,...args)
 if(!result&&op!=='play')assert.deepEqual(y.dump(),before,op+' mutated state on rejection')
 if(['set_gate','set_auto','cycle','recipe','project_quote'].includes(op)){
  before.foreman={...y.foreman}
  before.line.gates=y.line.gates.slice()
  assert.deepEqual(y.dump(),before,op+' changed resources')
 }
 expected.push(clone([result,y.dump(),y.delivery,y.line_cap(),y.project_quote(),y.gate_preview()]))
 return result
}
const start=data=>step('restore',{seed:74,...data})
const job=i=>step('play','job',i,jobs[i])
const boss=(i,extra=[])=>step('play','battle',i,{...duels[i],order:duels[i].order.concat(extra)})
const reason=(slot,family)=>step('recipe',slot,family).reason
const max=(n,stage=0)=>({stock:[n,n],gates:[0,1],stage})
const classic=new Yard({seed:74,cash:5100,expansion:1}).dump()
delete classic.line;delete classic.foreman
start(classic)
assert.deepEqual(y.line,empty)
assert.equal(reason(2,3),'model')
assert.equal(reason(0,4),'smelter')
assert.equal(reason(0,0),'owned')
assert(!step('fabricate',2,3))
assert(step('set_gate',0,1)&&!step('set_gate',0,1))
step('cycle')
assert(job(0))
assert.deepEqual(y.delivery,{mode:'off',gates:[1,1],shift:'MC',path:[1,1],gain:[0,2],overflow:[0,0],full:0})
assert(!step('again')&&!step('set_gate',0,0))
assert.equal(reason(2,3),'locked')
assert(!step('fabricate',2,3)&&!step('restore_stage',0))
step('reload')
assert(!step('again')&&step('resolve',true)&&!step('resolve',true))
assert.deepEqual(y.line.stock,[0,2])
assert(step('set_gate',0,0))
for(const i of [1,2,3]){
 assert(job(i))
 assert(!step('again',true)&&step('resolve',!y.installed[y.pending]))
}
assert.equal(r.caught_ids.length,5)
assert.deepEqual(y.delivery.gain,[2,1])
assert.equal(y.delivery.shift,'AAH')
const stock=y.line.stock.slice(),cash=y.cash
assert(!step('play','job',0,{order:[1,4,2],pulse:[],flips:[]}))
assert(r.caught.length>0&&!r.won)
assert.deepEqual(y.line.stock,stock);assert.equal(y.cash,cash)
assert.deepEqual(y.delivery,{})
assert(!step('again'))
assert(boss(0))
assert.equal(y.delivery.shift,'AAM')
assert(!step('again'))
assert(step('play','rush',0,{order:[2,3,1],flips:[],pulse:[]}))
assert(r.jackpot&&y.delivery.shift.length===r.caught.length)
assert(!step('again'))

// Lock all manual work while a tournament or a relic decision is open.
const rack=classic.rack.map(a=>a.slice())
rack[3][3]=true
const spare={id:88,slot:2,family:0,condition:90,fresh:false}
const loaded={cash:12000,expansion:1,rack,spares:[spare],line:max(12)}
start(loaded)
assert(step('enter',0))
assert(!step('set_gate',0,1)&&!step('restore_stage',0)&&!step('fabricate',2,3))
step('retire')
assert(job(0))
assert.deepEqual(y.delivery,{mode:'off',gates:[0,1],shift:'MC',path:[-1,-1],gain:[0,0],overflow:[1,1],full:2})
assert(!step('set_gate',0,1)&&!step('restore_stage',0)&&!step('fabricate',2,3))
assert(step('resolve',true))
const price=step('quote',88),before=y.dump()
const offer=step('recipe',2,3)
assert.deepEqual(offer,{plate:7,winding:2,cost:150,reason:'ready',ready:true})
offer.cost=0;offer.plate=99
assert(step('fabricate',2,3)&&!step('fabricate',2,3))
before.line.stock=[5,10];before.cash-=150;before.rack[2][3]=true
assert.deepEqual(y.dump(),before)
step('reload')
assert(!step('fabricate',2,3)&&step('mount',2,3))
assert.deepEqual(step('quote',88),price)
assert(step('repair',88)&&step('sell',88)&&!step('sell',88))
start({...loaded,cash:149})
assert.equal(reason(2,3),'cash')
assert(!step('fabricate',2,3))
start({...loaded,line:max(0)})
assert.equal(reason(2,3),'stock')
assert(!step('fabricate',2,3))
start({...loaded,expansion:2,line:max(18)})
assert.equal(reason(0,4),'boss')
assert(!step('fabricate',0,4))
assert(boss(0))
assert.equal(reason(0,4),'ready')
assert(step('fabricate',0,4)&&!step('fabricate',0,4))
assert.deepEqual(y.line.stock,[12,6])
assert.equal(reason(1,5),'boss')
assert(!step('fabricate',1,5))
// A real catch can fulfill a planned order before the user confirms.
start({...loaded,expansion:2,line:max(18),wins:[1],levels:[1,0,0]})
assert.equal(reason(0,4),'ready')
assert(boss(0,[2]))
assert.equal(reason(0,4),'owned')
assert(!step('fabricate',0,4))

// A fully collected machine shop still gets a finite restoration project.
const complete=Array.from({length:4},()=>Array(7).fill(true))
start({...loaded,rack:complete,cash:50000})
for(let s=0;s<4;s++)for(let f=0;f<7;f++)assert.equal(reason(s,f),'owned')
for(let stage=0;stage<3;stage++){
 if(stage){
  assert.equal(y.project_quote().reason,stage===1?'smelter':'airship')
  assert(!step('restore_stage',stage))
  assert(step('expand'))
  for(let i=0;i<24&&!y.project_quote().ready;i++){
   assert(job(0)&&step('resolve',!y.installed[y.pending]))
  }
 }
 const q=step('project_quote'),saved=y.dump()
 assert(q.ready&&q.stage===stage)
 assert(!step('restore_stage',stage+1))
 assert(step('restore_stage',stage)&&!step('restore_stage',stage))
 saved.cash-=q.cost;saved.line.stage++
 saved.line.stock[0]-=q.plate;saved.line.stock[1]-=q.winding
 assert.deepEqual(y.dump(),saved)
 step('reload')
 assert(!step('restore_stage',stage))
}
assert.deepEqual(y.project_quote(),{})
assert(!step('restore_stage',3))
const finished=y.dump()
start({expansion:1,cash:399,line:max(12)})
assert.equal(y.project_quote().reason,'cash')
assert(!step('restore_stage',0))
start({cash:9999})
assert.equal(y.project_quote().reason,'conveyor')
assert.equal(reason(2,3),'conveyor')
assert(!step('set_gate',0,1)&&job(0))
assert.deepEqual(y.line,empty)
assert.deepEqual(y.delivery,{})
for(const line of [{stock:[13,2],stage:2,gates:[1,2]},{stock:[true,4],gates:['1',0]},
 {stock:[5,2,3],stage:-1,gates:[0]},false,5,'text',null]){
 start({expansion:1,line})
 assert.deepEqual(y.line,empty)
}
start(loaded)
for(const id of [-1,1.5,true,'1',{},null,99]){
 assert(!step('set_gate',id,1)&&!step('set_gate',1,id))
 assert(!step('fabricate',id,3)&&!step('fabricate',2,id))
 assert(!step('restore_stage',id))
}
for(const slot of [2,3])for(let family=0;family<7;family++){
 const retail=y._trade.restored[y._trade.rarity[family]][slot-2]
 assert(retail<=y.recipe(slot,family).cost,'A later KO must not recover more than the fabrication fee')
}
// Switchgear enables assistance only by choice. Preview and receipts never
// replace the two saved manual positions or pay for an order.
const off={mode:'off',slot:-1,family:-1},balance={...off,mode:'balance'}
const shop={...loaded,expansion:2,cups:[1],line:{stock:[0,0],gates:[1,0],stage:2}}
assert.deepEqual(y.foreman,off)
assert(!step('set_auto','balance'))
start({...shop,line:max(18,1)})
assert(!step('set_auto','project')&&step('restore_stage',1))
assert.deepEqual(y.foreman,off)
assert(step('set_auto','project')&&y.project_quote().reason==='airship')
assert(!step('set_auto','project')&&step('set_auto','off'))
start(shop)
assert(!step('set_auto','part',1,1)&&!step('set_auto','part',0,4))
assert(!step('set_auto','part',3,3)&&!step('set_auto','unknown'))
for(const invalid of [2.5,-1,99,null,{},'1',true]){
 assert(!step('set_auto','part',invalid,3)&&!step('set_auto','part',1,invalid))
 assert(!step('set_auto',invalid))
}
assert(step('set_auto','part',1,3)&&!step('set_auto','part',1,3))
assert.deepEqual(y.gate_preview(),[1,1])
const tracking=y.dump()
step('reload')
assert.deepEqual(y.dump(),tracking)
assert(job(0))
assert.equal(y.delivery.mode,'part')
assert.deepEqual(y.delivery.path,[1,0],'The fixed motor changes the proportional shortage')
assert.deepEqual(y.line.gates,[1,0])
assert(!step('set_auto','off')&&!step('set_gate',1,0))
assert(step('resolve',true))
const label=clone(y.delivery)
assert(step('set_gate',0,1)&&!step('set_gate',0,1))
assert.deepEqual(y.foreman,off)
assert.deepEqual(y.gate_preview(),[1,0])
assert.deepEqual(y.delivery,label)
assert(step('set_auto','balance')&&step('set_gate',0,0))
assert.deepEqual(y.foreman,off)
start({...shop,unlocked:2})
assert(step('set_auto','balance')&&job(2))
assert.deepEqual(y.delivery.gain,[2,1],'Both claws must share one physical switch')
assert.deepEqual(y.delivery.gates,[0,0])
assert(!step('again'))
step('reload')
assert.deepEqual(y.foreman,balance)
assert(step('resolve',true))
start({...shop,line:max(18,2)})
assert(step('set_auto','part',2,3))
assert.deepEqual(y.gate_preview(),[0,1])
assert(step('fabricate',2,3)&&!step('fabricate',2,3))
assert.deepEqual(y.foreman,balance)
start({...shop,levels:[1,0,0],wins:[1]})
assert(step('set_auto','part',3,4)&&boss(0,[0]))
assert.equal(y.delivery.mode,'balance')
assert.deepEqual(y.delivery.gain,[2,2])
assert.deepEqual(y.foreman,balance)
start(shop)
assert(step('set_auto','part',2,3)&&step('enter',1))
assert(!step('set_auto','off')&&!step('set_gate',0,1))
step('reload')
assert.equal(y.foreman.mode,'part')
assert(step('recover'))
assert.deepEqual(y.foreman,balance)
assert.deepEqual(y.line.stock,[0,0])
start({...shop,expansion:3,line:max(24,2)})
assert(step('set_auto','project')&&step('restore_stage',2))
assert.deepEqual(y.foreman,balance)
assert(!step('set_auto','project')&&step('set_auto','part',1,3))
for(const foreman of [{...off,mode:'x'},{mode:'part',slot:3.2,family:1},
 {mode:'part',slot:1,family:6},{...balance,slot:2},null,[],false]){
 start({...shop,foreman})
 assert.deepEqual(y.foreman,off)
}
start({...shop,foreman:{mode:'part',slot:3,family:3}})
assert.deepEqual(y.foreman,balance)
// Old snapshots migrate, actual stock transfers, accidental corruption fails closed.
const wire=yard=>Transfer._wire({version:6,job:0,muted:true,banked:0,best:false,discovery:false,yard})
const badLines=[null,{},max(25),max(12,4),{...max(8),gates:[0,2]},{...max(8),claim:1}]
const badForemen=[null,{}, {...balance,claim:1},{mode:'part',slot:3,family:3},{...off,mode:'project'}]
for(const save of [classic,finished,tracking,...badLines.map(line=>({...finished,line})),
 ...badForemen.map(foreman=>({...finished,foreman}))]){
 const text=wire(save),p=Transfer.decode(text)
 if(save===classic||save===finished||save===tracking)assert.deepEqual(p.yard,new Yard(save).dump())
 else assert.equal(p,null)
 wires.push([text,p?Transfer.encode(p):''])
}
// All legal shape counts, all gate settings, empty and near-full bins.
for(const cap of [12,18,24])for(const a of [0,1,2])for(const c of [0,1,2])for(const h of [0,1])for(const m of [0,1]){
 const caught=[...Array(a).fill('Arm'),...Array(c).fill('Claw'),...Array(h).fill('Head'),...Array(m).fill('Motor')]
 for(const gates of [[0,0],[0,1],[1,0],[1,1]])for(const p of [0,cap-2,cap-1,cap])for(const w of [0,cap-2,cap-1,cap]){
  const line={stock:[p,w],gates}
  const d=Line.route(caught,line,cap)
  if(!caught.length){assert.deepEqual(d,{});routes.push(null);continue}
  const clipped=Math.max(0,p+a-cap)+Math.max(0,w+m-cap)
  assert.equal(d.gain[0]+d.gain[1],Math.min(cap*2-p-w,caught.length-clipped))
  assert.equal(d.full+d.gain[0]+d.gain[1],caught.length)
  assert.deepEqual(d.gain,Line.route(caught.slice().reverse(),line,cap).gain)
  if(!p&&!w)assert.deepEqual(d.gain,[a+c*(1-gates[0])+h*(1-gates[1]),m+c*gates[0]+h*gates[1]])
  routes.push([d.path,d.gain,d.overflow])
 }
}
// Tin gets exactly the same hardware as the player. Replay each automatic
// result with the two selected manual switches. Both paths must match.
let assists=0
for(const p of [0,1,2,6,8,14,17,18])for(const w of [0,1,2,6,8,14,17,18]){
 const line={stock:[p,w],gates:[0,1]}
 for(const plan of [{mode:'balance',plate:0,winding:0},{mode:'project',plate:20,winding:20},
  ...y._fabrication.materials.map(([plate,winding])=>({mode:'part',plate,winding}))]){
  for(const shape of ['CAH','HMC','CCH','CMCHA','HAAC','AAMC','CMAACH','MCC','H','C']){
   const parts=Array.from(shape,c=>({A:'Arm',M:'Motor',H:'Head',C:'Claw'})[c])
   const d=Line.route(parts,line,18,plan)
   const manual=Line.route(parts,{...line,gates:d.gates},18)
   assert.deepEqual({...d,mode:'off'},manual)
   assert.equal(d.full,Line.route(parts,line,18).full)
   assists++
  }
 }
}
if(!process.argv.includes('--web')){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pit-fabrication-'))
 try{
  const file=path.join(folder,'cases.json')
  fs.writeFileSync(file,JSON.stringify({commands,wires}))
  const pack=process.argv.indexOf('--pack')
  const args=pack<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[pack+1])]
  const run=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/fabrication.gd'),'--',file],
   {encoding:'utf8',maxBuffer:8*1024*1024,timeout:60000})
  if(run.error)throw run.error
  assert.equal(run.status,0,run.stderr)
  assert.doesNotMatch(run.stderr,/SCRIPT ERROR|ERROR:/)
  const actual=run.stdout.split('\n').filter(s=>s.startsWith('LINE ')).map(s=>JSON.parse(s.slice(5)))
  assert.equal(actual.length,expected.length+1)
  assert.deepEqual(actual.pop(),routes)
  expected.forEach((row,i)=>assert.deepEqual(actual[i],row,'Mismatched step '+i+' '+commands[i][0]))
  console.log('Godot matched every line transaction, route, quote and portable save.')
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
console.log('Fabrication:',commands.length,'steps,',routes.length,'routes,',assists,'manual equivalents,',wires.length,'portable profiles passed.')
