// node tests/manifests.cjs [--web | --pack build/CutForParts.pck]
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const Rig=require('../web/rig.js'),Yard=require('../web/yard.js'),Transfer=require('../web/transfer.js')
const jobs=require('./routes.json'),duels=require('./duels.json')
const y=new Yard({seed:74}),ops=[],trace=[],invalid=[]
const copy=value=>JSON.parse(JSON.stringify(value))
const clean={active:-1,legs:[0,0,0,0,0,0]}
let r,previous,wins=0,imports=0
function assets(yard){
 const {dispatch,...rest}=yard.dump()
 return rest
}
function play(i,route){
 previous=r;r=new Rig()
 if(i===18)assert(r.battle_reset(0))
 else r.reset(i)
 for(const side of route.flips)assert(r.toggle(side))
 for(const [n,id] of route.order.entries()){
  assert(r.cut(id))
  for(let t=0;t<740&&!r.done;t++){
   if(n===route.pulse[0]&&t===route.pulse[1])assert(r.pulse(route.pulse[2]))
   r.step(1/120)
  }
 }
 assert(r.done)
 // A player without a manifest must receive the identical economic result.
 const ordinary=new Yard(assets(y))
 const won=y.finish(r)
 assert.equal(won,r.won)
 assert.equal(ordinary.finish({...r,settled:false}),won)
 assert.deepEqual(assets(y),assets(ordinary))
 assert.deepEqual(y.delivery,ordinary.delivery)
 if(won)wins++
 return won
}
function run(op,...a){
 switch(op){
  case 'load':y.restore(a[0]);return true
  case 'reload':{
   const data=y.dump(),old=copy(data)
   y.restore(data)
   data.dispatch.active=99;data.dispatch.legs[0]=99
   assert.deepEqual(y.dump(),old)
   return true
  }
  case 'import':{
   const p=Transfer.decode(a[0])
   assert(p&&Transfer.encode(p)===a[0])
   y.restore(p.yard)
   imports++
   return true
  }
  case 'play':return play(...a)
  case 'again':return y.finish(a[0]?previous:r)
  case 'retire':y.retire();return true
  default:return y[op](...a)
 }
}
function step(op,...args){
 ops.push(copy([op,...args]))
 const before=y.dump(),beforeResult=copy(y.trip_result),base=assets(y)
 const ok=run(op,...args)
 if(['start_trip','park_trip'].includes(op))assert.deepEqual(assets(y),base)
 if(!ok&&op!=='play'){
  assert.deepEqual(y.dump(),before)
  assert.deepEqual(y.trip_result,beforeResult)
 }
 trace.push(copy([ok,y.dump(),y.trip_job(),y.crews_home(),y.trip_result,y.delivery]))
 return ok
}
const profile=yard=>({version:6,job:0,muted:true,banked:0,best:false,discovery:false,yard})
const win=i=>step('play',i,i===18?duels[0]:jobs[i])
const claim=()=>step('resolve',!y.installed[y.pending])
const activeTrip=id=>step('start_trip',id)
function portable(){
 const before=y.dump()
 const text=Transfer.encode({...profile(before),job:r.job,banked:r.score,caught:r.caught,campaignReplay:true})
 assert(text)
 step('import',text)
 assert.deepEqual(y.dump(),before)
 assert.deepEqual(y.trip_result,{})
 assert(!step('again'))
}
function malformed(data){
 const p=profile(data)
 assert.equal(Transfer.encode(p),'')
 invalid.push(Transfer._wire(p))
}
assert.equal(y.manifests.length,6)
assert.equal(new Set(y.manifests.map(t=>t.crew)).size,6)
assert.equal(new Set(y.manifests.map(t=>t.slip)).size,6)
assert.deepEqual(y.manifests.flatMap(t=>t.jobs).sort((a,b)=>a-b),jobs.map((_,i)=>i))
for(const trip of y.manifests){
 assert(trip.crew&&trip.slip&&trip.brief)
 assert.deepEqual(trip.jobs.map(i=>Math.floor(i/6)),[0,1,2])
 for(const key of ['needed','relic']){
  assert.equal(new Set(trip.jobs.map(i=>new Rig().jobs[i][key])).size,3)
 }
}
step('load',{seed:74})
assert(!activeTrip(0)&&!step('park_trip',-1))
for(let i=0;i<18;i++){
 assert(win(i)&&!activeTrip(0)&&claim())
 assert.deepEqual(y.dispatch,clean)
 if(i<17)assert(!activeTrip(0))
}
assert(y.complete()&&y.trip_job()===-1)
const legacy=y.dump();delete legacy.dispatch
step('load',legacy)
assert.deepEqual(y.dispatch,clean)
const noPower={...legacy,installed:[false,true,true,true,true,true]}
step('load',noPower)
assert(!activeTrip(0))
malformed({...noPower,dispatch:{active:0,legs:[1,0,0,0,0,0]}})
step('load',legacy)
for(let i=0;i<3;i++)assert(step('expand'))
for(const bad of [-1,1.5,true,'0',null,{},6])assert(!activeTrip(bad))
assert(activeTrip(0)&&!activeTrip(0)&&y.trip_job()===0)
assert(!step('play',0,{order:[1,4,2],flips:[],pulse:[]}))
assert.equal(y.trip_job(),0)
assert(!step('again')&&win(18)&&y.trip_job()===0)
assert(win(9)&&claim()&&y.trip_job()===0,'Out of order')
assert(step('enter',0)&&y.trip_job()===-1)
assert(!step('park_trip',0)&&!activeTrip(1))
step('reload')
assert(win(0)&&claim()&&y.crews_home()===0)
step('retire')
assert.equal(y.trip_job(),0)
assert(win(0)&&!step('again')&&!step('again',true))
assert.deepEqual(y.trip_result,{id:0,leg:1,returned:false})
assert.equal(y.trip_job(),-1)
assert(!step('park_trip',0)&&!activeTrip(1))
portable()
assert(claim()&&!step('resolve',false)&&y.trip_job()===9)
assert(!step('again'))
assert(win(0)&&claim()&&y.trip_job()===9,'Replaying an earlier leg')
assert.deepEqual(y.trip_result,{})
assert(activeTrip(1)&&!step('park_trip',0))
assert(win(1)&&claim()&&step('park_trip',1))
assert(!step('park_trip',1)&&y.trip_job()===-1)
step('reload')
assert.deepEqual(y.dispatch.legs,[1,1,0,0,0,0])
assert(win(7)&&claim()&&y.dispatch.legs[1]===1,'Parked route')
for(const id of [0,2,5,1,4,3]){
 const count=y.crews_home()
 assert(activeTrip(id))
 for(let n=y.dispatch.legs[id];n<3;n++){
  const next=y.trip_job()
  assert.equal(next,y.manifests[id].jobs[n])
  assert(win(next)&&!step('again'))
  assert.deepEqual(y.trip_result,{id,leg:n+1,returned:n===2})
  assert.equal(y.crews_home(),count+Number(n===2))
  if(n===2||id===1)portable()
  else step('reload')
  assert(claim()&&!step('again')&&!step('resolve',false))
 }
 assert.equal(y.trip_job(),-1)
 assert(!activeTrip(id)&&!step('park_trip',id))
 assert(win(y.manifests[id].jobs[2])&&claim())
 assert.equal(y.crews_home(),count+1)
 assert.deepEqual(y.trip_result,{})
}
assert.equal(y.crews_home(),6)
step('reload')
assert.deepEqual(y.dispatch,{active:-1,legs:[3,3,3,3,3,3]})
for(const dispatch of [null,{}, {active:1,legs:[3,3,3,3,3,3]},{...clean,active:6},
 {...clean,legs:[1]},{...clean,legs:[1,2,3,4,0,0]},{...clean,legs:[true,0,0,0,0,0]},
 {...clean,legs:[1,0,-1,0,0,0]},{...clean,legs:[0,0,0,0,1.5,0]},{...clean,claim:900}]){
 malformed({...legacy,dispatch})
 step('load',{...legacy,dispatch})
 assert.equal(y.trip_job(),-1)
}
if(!process.argv.includes('--web')){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pit-manifest-'))
 try{
  const file=path.join(folder,'cases.json')
  fs.writeFileSync(file,JSON.stringify({ops,invalid}))
  const pack=process.argv.indexOf('--pack')
  const args=pack<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[pack+1])]
  const run=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/manifests.gd'),'--',file],
   {encoding:'utf8',maxBuffer:8*1024*1024,timeout:60000})
  if(run.error)throw run.error
  assert.equal(run.status,0,run.stderr)
  assert.doesNotMatch(run.stderr,/SCRIPT ERROR|ERROR:/)
  const actual=run.stdout.split('\n').filter(s=>s.startsWith('TRIP ')).map(s=>JSON.parse(s.slice(5)))
  assert.deepEqual(actual.shift(),y.manifests)
  assert.equal(actual.length,trace.length)
  trace.forEach((row,i)=>assert.deepEqual(actual[i],row,'Return trip mismatch at '+i+' '+ops[i][0]))
  console.log('Native and browser manifest data, receipts and settlements match.')
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
console.log('Dispatch:',ops.length,'steps,',wins,'ordinary-paying wins,',imports,'pending transfers,',invalid.length,'bad saves rejected, six crews home.')
