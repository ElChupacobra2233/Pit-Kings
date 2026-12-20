// node tests/rail_profiles.cjs [--web | --scene | --pack path]
// Use --scene after importing the Godot project. Temporary profiles only.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os')
const path=require('node:path'),vm=require('node:vm'),{spawnSync}=require('node:child_process')
const Yard=require('../web/yard.js'),Rig=require('../web/rig.js'),Pit=require('../web/pit.js')
const Last=require('../web/lastfreight.js'),Tape=require('../web/tape.js'),Sponsors=require('../web/sponsors.js')
const Transfer=require('../web/transfer.js'),copy=o=>JSON.parse(JSON.stringify(o))
const [lastBout,pinnedBout]=require('./pairs_v1.json')
const y=new Yard({seed:77,cash:215,expansion:3,line:{stage:3},route:1,viper_win:true,
 cups:[1,1,1],cleared:[true],unlocked:1,linked:true,seen:[true],best:[430],callsign:'TIN-7',paint:3,
 rack:Array.from({length:4},()=>Array(7).fill(true)),fit:[3,0,1,0]})
const series=new Last(),valid=[],invalid=[],trace=[]
const profile=(yard=y.dump())=>({version:7,muted:false,reduced:false,banked:0,discovery:false,best:false,
 job:0,stamps:Array(9).fill(true),yard,lastBout,pinnedBout})
function round(p){
 const text=Transfer.encode(p)
 assert(text&&text.length<=Transfer.MAX_BYTES)
 assert.deepEqual(Transfer.decode(text),p)
 valid.push(text)
 return text
}
const baseline=round(profile())
assert.equal(series.snapshot(y),null)
function challenge(id,fit,route,v=2){
 for(const [i,f] of [...fit].entries())assert(y.mount(i,+f))
 const before=series.snapshot(y),yard=y.dump(),p=series.start(y,id,v),commands=route?.split(' ')
 assert(p&&p.settled)
 while(!p.done){
  const key=commands?.[p.turn],t=key?'_BAC'.indexOf(key[0]):1,a=key?+key[1]-1:(p.intent+2)%3
  assert(p.turn<32&&p.aim(t)&&p.act(a)&&series.record(p))
  assert.deepEqual(series.snapshot(y),before)
 }
 const advanced=p.won&&series.cleared===id
 assert.equal(series.finish(y,p),advanced)
 assert(!series.finish(y,p)&&!y.resolve_bout(p))
 const state=series.snapshot(y)
 assert(state.memory>0&&state.reel.v===v&&!Tape.validate(state.reel).v)
 const playback=Last.seek(state.reel,p.turn)
 assert(playback.settled&&!series.finish(y,playback)&&!y.resolve_bout(playback))
 assert.deepEqual(y.dump(),yard)
 const text=round({...profile(),lastFreight:state})
 trace.push({prior:before,wire:text,advanced})
 const restored=Transfer.decode(text)
 y.restore(restored.yard)
 series.load_profile(y,restored.lastFreight)
 restored.lastFreight.reel.moves.length=0
 assert.deepEqual(series.snapshot(y),state)
 return state
}
const loss=challenge(0,'3010',null,1)
assert.equal(loss.cleared,0);assert.equal(loss.memory,1)
const opening=challenge(0,'3010','A1 B3 A2 B4 A3 B3 B4 B1')
assert.equal(opening.cleared,1);assert.equal(opening.memory,2)
const rematch=challenge(0,'3010','B1 A3 B4 A1 B3 B4 A3 B2')
assert.equal(rematch.cleared,1);assert.equal(rematch.reel.memory,2)
challenge(1,'4101','A3 A2 A4 B1 B1 B4 B2 B1')
const result=challenge(2,'3013','C3 C3 C2 B4 B1 B3 B4 B1')
assert.equal(result.cleared,3)
const complete=valid.at(-1),full=Transfer.decode(complete)
round({...full,lastFreight:series.dump()})
round({...full,yard:{...y.dump(),tier:0,bout:1,linked:false}})
round({...full,yard:{...y.dump(),pending:0},banked:430,campaignReplay:false,caught:['Motor']})
series.restore()
const first=challenge(0,'3010','A1 B3 A2 B4 A3 B3 B4 B1')
assert.equal(first.reel.memory,0)
const prior=series.start(y,0,2)
assert(prior.aim(1)&&prior.act(0)&&series.record(prior))
series.load_profile(y,result)
assert(!series.record(prior)&&!series.finish(y,prior))
assert.deepEqual(series.snapshot(y),result)
function bad(edit){
 const p=copy(full)
 edit(p)
 assert.equal(Transfer.encode(p),'')
 const wire=Transfer._wire(p)
 assert.equal(Transfer.decode(wire),null)
 invalid.push(wire)
}
for(const value of [null,[],true,{},5,{cleared:0,memory:0},{cleared:2,memory:0},{cleared:4,memory:1},
 {cleared:1,memory:4},{cleared:2.5,memory:2},{cleared:true,memory:1},{cleared:1,memory:'2'},
 {...opening,memory:3},{...opening,cleared:0},{...first,cleared:2},{...result,cleared:1},{...result,cleared:2}]){
 bad(p=>p.lastFreight=value)
}
for(const change of [
 p=>p.lastFreight.cash=5000,p=>p.lastFreight.reel.stamp++,p=>p.lastFreight.reel.moves.pop(),
 p=>p.lastFreight.reel.moves=Array(97).fill([1,0]),p=>p.lastFreight.reel.event=2,
 p=>p.lastFreight.reel=p.pinnedBout,p=>p.pinnedBout=p.lastFreight.reel,p=>p.lastBout=p.lastFreight.reel,
 p=>p.lastFreight.reel=null,p=>p.lastFreight.reel={},p=>p.lastFreight.reel.stats={hp:900},
 p=>p.yard.line.stage=2,p=>{p.yard.linked=false;p.yard.route=0},
 p=>{p.lastFreight=Transfer.decode(trace[3].wire).lastFreight;p.yard.rack[0][4]=false}
])bad(change)

// Run the actual browser import, one-step undo, restart and v5 migration paths.
const key='cut_iron_07',store={[key]:JSON.stringify(Transfer.decode(baseline))}
function boot(){
 const ctx=vm.createContext({Rig,Yard,Pit,Tape,Sponsors,LastFreight:Last,SaveTransfer:Transfer,
  cap:(v,l,h)=>Math.max(l,Math.min(h,v)),room:{},titleCard:{},wire:complete,buildName:y=>y.callsign,lineAmount:String,coats:Array(6).fill({name:'Yellow'}),
  window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){}},
  document:{querySelector:()=>({getContext(){},addEventListener(){}}),addEventListener(){}},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]}})
 const src=['overdrive','office','port','game'].map(k=>fs.readFileSync('web/'+k+'.js','utf8')).join('\n')
 const run=s=>vm.runInContext(s,ctx)
 run(src.slice(0,src.lastIndexOf('boot().catch')))
 run('draw=syncMusic=fx=ann=()=>{}; loadState(); save(); shape="office";officeOptions()')
 return run
}
let run=boot()
assert.equal(run('copyBytes()'),baseline)
run('reviewCopy(wire,"file")')
assert(run('office.pending&&!railSeries.memory'))
run('commitCopy()')
assert.equal(run('copyBytes()'),complete)
run=boot()
assert.equal(run('copyBytes()'),complete)
assert(run('railSeries.cleared===3&&lastBout.cup===0&&pinnedBout.cup===2'))
run('const stale=railSeries.start(yard,0,2); previewPrevious(); commitCopy()')
assert.equal(run('copyBytes()'),baseline)
assert(run('!railSeries.memory&&!railSeries.reel().v&&!railSeries.finish(yard,stale)'))
assert.equal(boot()('copyBytes()'),baseline)
const corrupt=copy(full);corrupt.lastFreight.reel.stamp++
store[key]=JSON.stringify(corrupt)
run=boot()
assert(run('railSeries.cleared===3&&!railSeries.reel().v&&yard.cash===215&&pinnedBout.v===1'))
assert.deepEqual(Transfer.decode(run('copyBytes()')).lastFreight,{cleared:3,memory:result.memory})
delete store[key];delete store[key+'_bak'];delete store[key+'_before_import']
store.cut_iron_05=JSON.stringify({...full,version:5})
run=boot()
assert(run('!railSeries.memory&&yard.cash===215&&!!copyBytes()'))

if(!process.argv.includes('--web')){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rail-profile-'))
 try{
  const file=path.join(tmp,'cases.json')
  fs.writeFileSync(file,JSON.stringify({valid,invalid,trace,baseline,complete}))
  const pack=process.argv.indexOf('--pack')
  const args=pack<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[pack+1])]
  const extra=pack>=0||process.argv.includes('--scene')?['--scene']:[]
  const result=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/rail_profiles.gd'),'--',file,...extra],
   {encoding:'utf8',timeout:120000})
  if(result.error)throw result.error
  assert.equal(result.status,0,result.stderr+'\n'+result.stdout)
  assert.doesNotMatch(result.stderr,/SCRIPT ERROR|ERROR:/)
  assert.match(result.stdout,/Rail profiles agreed/)
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
console.log('Last Freight profiles, '+valid.length+' transfers, '+invalid.length+' invalid saves, '+trace.length+' bouts, independent films, restart and undo passed.')
