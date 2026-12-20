// node tests/builds.cjs sends identical inputs to Godot. Use --web for Node alone.
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const Yard=require('../web/yard.js')
const steps=[],expected=[]
let y
function assets(yard){
 const {fit,callsign,paint,builds,...other}=yard.dump()
 return other
}
function run(op,...args){
 switch(op){
  case 'restore': y=new Yard(args[0]);return true
  case 'reload':{
   const saved=y.dump()
   y=new Yard(JSON.parse(JSON.stringify(saved)))
   assert.deepEqual(y.dump(),saved)
   return true
  }
  case 'retire':y.retire();return true
  case 'alias':{
   const old=y.dump(),copy=y.dump()
   y.restore(copy)
   copy.builds[0].fit[0]=6
   copy.builds[0].paint=5
   copy.fit[0]=6
   assert.deepEqual(y.dump(),old)
   return true
  }
  case 'tamper':y.builds[0].fit[3]=6;return true
  default:return y[op](...args)
 }
}
function step(op,...args){
 const before=y?.dump()
 const stock=y&&assets(y)
 steps.push([op,...args])
 const ok=run(op,...args)
 if(!ok)assert.deepEqual(y.dump(),before,op+' mutated state on failure')
 if(['brand','store_build','load_build'].includes(op))assert.deepEqual(assets(y),stock,'No items or money from presets')
 expected.push([ok,y.dump()])
 return ok
}
const reload=()=>step('reload')
// A pre-preset v6 save has campaign progress, a locked cup and a spare.
const legacy=new Yard({seed:74,unlocked:8,cash:921,levels:[1,2,1],wins:[2],built:[true],
 mod:0,cups:[2,1],fit:[3,0,1,0],tier:2,bout:1,spare_serial:4,
 spares:[{id:3,family:0,slot:2,condition:70,fresh:false}]}).dump()
delete legacy.callsign;delete legacy.paint;delete legacy.builds
step('restore',legacy)
assert.equal(y.callsign,'')
assert.equal(y.paint,0)
assert.deepEqual(y.builds,[{},{},{}])
assert(y.tier===2&&y.bout===1&&y.cash===921&&y.spares.length===1)
assert(!step('brand','UNLOCK',2)&&!step('store_build',0))
step('retire')
assert(!step('load_build',0))
assert(step('brand','  rivet-7  ',1)&&y.callsign==='RIVET-7')
assert(step('store_build',0)&&step('store_build',1))
step('alias')
assert(step('mount',0,0)&&step('mount',2,0))
assert(step('brand','0123456789abcd',5)&&y.callsign==='0123456789ABCD')
assert(step('store_build',2))
reload()
assert(step('load_build',0)&&y.callsign==='RIVET-7'&&y.paint===1)
assert.deepEqual(y.fit,[3,0,1,0])
assert(step('mount',0,0)&&step('brand','   ',0)&&y.callsign==='')
assert(step('store_build',1)&&step('load_build',2)&&y.callsign==='0123456789ABCD')
assert.deepEqual(y.builds[0],{fit:[3,0,1,0],callsign:'RIVET-7',paint:1})
assert.deepEqual(y.builds[1],{fit:[0,0,1,0],callsign:'',paint:0})
reload()

for(const value of [null,true,12,{},[], 'a.b','two\nlines','no\ttabs','straße','東京','ﬂ','123456789012345']){
 assert(!step('brand',value,3))
}
for(const value of [null,true,-1,1.5,6,'0',[],{}]){
 assert(!step('brand','OK',value))
 assert(!step('store_build',value)&&!step('load_build',value))
}
assert(!step('store_build',3)&&!step('load_build',3))
for(let p=0;p<6;p++)assert(step('brand','  king '+p+' ',p)&&y.paint===p&&y.callsign==='KING '+p)
assert(step('brand','',0)&&step('store_build',2)&&step('load_build',2))
assert(step('enter',0))
reload()
assert(!step('brand','LOCKED',1)&&!step('store_build',2)&&!step('load_build',0))
step('retire')
step('restore',{...y.dump(),pending:0})
assert(!step('brand','LOCKED',1)&&!step('store_build',2)&&!step('load_build',0))

// Unknown slots never become owned. A corrupted last socket cannot partially
// replace either the active chassis or its name and paint.
const valid={fit:[3,0,1,0],callsign:'  dust jack  ',paint:2}
const locked={...valid,fit:[3,0,1,6]}
step('restore',{...legacy,tier:-1,callsign:[],paint:7,builds:[valid,locked,{},valid]})
assert.equal(y.callsign,'')
assert.equal(y.paint,0)
assert.deepEqual(y.builds,[{...valid,callsign:'DUST JACK'},{},{}])
assert(!step('load_build',1)&&!y.rack[3][6])
step('mount',0,0)
step('tamper')
assert(!step('load_build',0))
for(const bad of [null,{},[],{...valid,fit:[0,0,0]},{...valid,fit:[3,'0',1,0]},
 {...valid,fit:[3,0,false,0]},{...valid,paint:-1},{...valid,callsign:'$'}]){
 step('restore',{...legacy,tier:-1,callsign:'viper',paint:5,builds:[bad]})
 assert(y.callsign==='VIPER'&&y.paint===5&&!step('load_build',0))
}
step('restore',{...legacy,tier:-1,builds:'invalid'})
reload()
assert.deepEqual(y.builds,[{},{},{}])

// Check all 7^4 combinations, cyclic overwrites, all paint choices and all bays.
const all=new Yard({seed:74,rack:Array.from({length:4},()=>Array(7).fill(true))})
const stock=assets(all)
for(let i=0;i<2401;i++){
 const bay=i%3,paint=i%6,fit=[0,1,2,3].map(s=>Math.floor(i/7**s)%7)
 for(const [slot,family] of fit.entries())assert(all.mount(slot,family))
 assert(all.brand('rig-'+i,paint)&&all.store_build(bay))
 assert(all.brand('',0)&&all.mount(0,0)&&all.load_build(bay))
 assert.deepEqual(all.fit,fit)
 assert.equal(all.callsign,'RIG-'+i)
 assert.equal(all.paint,paint)
}
assert.deepEqual(assets(all),stock)
if(!process.argv.includes('--web')){
 const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/builds.gd',
  '--',JSON.stringify(steps)],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024})
 if(native.error)throw native.error
 assert.equal(native.status,0,native.stdout+'\n'+native.stderr)
 assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
 const traces=native.stdout.split('\n').filter(s=>s.startsWith('BUILD ')).map(s=>JSON.parse(s.slice(6)))
 assert.equal(traces.length,expected.length)
 for(const [i,snapshot] of expected.entries())assert.deepEqual(traces[i],snapshot,'Build step '+i+' '+steps[i][0])
 console.log('Godot and browser matched '+steps.length+' preset operations and exercised all 2,401 builds.')
}
console.log('Presets passed. Name and paint validation, migration, three independent bays, locks and asset conservation.')
