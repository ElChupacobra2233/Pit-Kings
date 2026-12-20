// node tests/migration.cjs [--web | --scene | --pack path]
// Create an actual 18-job v6 career interrupted after settling a crew stop.
// Both runtimes resume the same receipt, then preview and undo a replacement.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os')
const vm=require('node:vm'),path=require('node:path'),{spawnSync}=require('node:child_process')
const Rig=require('../web/rig.js'),Yard=require('../web/yard.js'),Pit=require('../web/pit.js')
const LastFreight=require('../web/lastfreight.js'),Tape=require('../web/tape.js'),Sponsors=require('../web/sponsors.js')
const SaveTransfer=require('../web/transfer.js'),routes=require('./routes.json')
const y=new Yard({seed:74,callsign:'PORTER'})
function win(i){
 const r=new Rig(),route=routes[i]
 r.reset(i)
 for(const flip of route.flips)r.toggle(flip)
 for(const [j,c] of route.order.entries()){
  assert(r.cut(c))
  for(let n=0;n<780&&!r.done;n++){
   if(j===route.pulse[0]&&n===route.pulse[1])r.pulse(route.pulse[2])
   r.step(1/120)
  }
 }
 assert(y.finish(r))
 return r
}
function wire(yard,job=0,receipt={}){
 const copy=SaveTransfer.encode({version:6,muted:true,reduced:true,banked:0,
  best:false,discovery:false,job,yard:yard.dump(),...receipt})
 assert(copy)
 return copy
}
for(let i=0;i<18;i++){win(i);assert(y.resolve(!y.installed[y.pending]))}
assert(y.complete())
const spare=wire(y,17)
assert(y.start_trip(0))
const r=win(0)
const receipt=wire(y,0,{banked:r.score,caught:r.caught,campaignReplay:true})
const earned=y.cash
assert(y.resolve(false))
const sold=y.cash
assert(sold>earned&&y.trip_job()===9)
const oldYard=new Yard({cash:862,seed:75,callsign:'ANCHOR',wins:[1],built:[true],mod:0})
assert(oldYard.enter(0));oldYard.bout=1
const history=wire(oldYard)
const old='cut_iron_06',key='cut_iron_07',bak=key+'_bak',undo=key+'_before_import',mark=key+'_migrated'
const raw=(text,version=6)=>JSON.stringify({...SaveTransfer.decode(text),version,
 ...(version===7&&SaveTransfer.READER>1?{reader:SaveTransfer.READER}:{})})
const sources={[old]:raw(receipt),[old+'_bak']:raw(spare),[old+'_before_import']:history}
const src=['overdrive','roll','office','port','game'].map(k=>fs.readFileSync('web/'+k+'.js','utf8')).join('\n')
const script=new vm.Script(src.slice(0,src.lastIndexOf('boot().catch')))
function launch(files,fault={},start=true){
 const ctx=vm.createContext({Rig,Yard,Pit,Tape,Sponsors,SaveTransfer,LastFreight,pit:new Pit(),
  cap:(v,l,h)=>Math.max(l,Math.min(h,v)),room:{},titleCard:{},receipt,history,spare,
  buildName:y=>y.callsign,lineAmount:String,coats:Array(6).fill({name:'Yellow'}),inPit:()=>false,
  window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){}},
  document:{querySelector:()=>({getContext(){},addEventListener(){}}),addEventListener(){}},
  localStorage:{getItem:k=>files[k]??null,removeItem:k=>delete files[k],setItem(k,v){
   if(fault.key===k){if(fault.quiet)return;throw Error('Storage full')}
   files[k]=v
  }}})
 script.runInContext(ctx)
 const run=s=>vm.runInContext(s,ctx)
 run('draw=syncMusic=fx=ann=unlockAudio=()=>{};loadState()')
 if(start)run('save();started=true')
 return run
}
// The unmodified public playtest save bundled with Roll Call 0.13.
const departure=fs.readFileSync('tests/departure_v6.json','utf8')
const soldYard=SaveTransfer.decode(departure)
assert.equal(SaveTransfer.encode(soldYard),departure)
assert.equal(soldYard.version,6)
assert.equal(soldYard.yard.cash,10640)
const active=JSON.parse(raw(departure,7)),later={...active,reader:SaveTransfer.READER+1}
const futureUndo=SaveTransfer._wire(later)
for(const reader of [0,-1,1.5,true,'2',null,SaveTransfer.READER+1]){
 const marked={...active,reader}
 assert.equal(SaveTransfer.encode(marked),'')
 assert.equal(SaveTransfer.decode(SaveTransfer._wire(marked)),null)
}
const official={[old]:raw(departure)}
assert(launch(official)('yard.complete()&&yard.cash===10640&&storageOK'))
assert.equal(official[old],raw(departure))
assert.deepEqual(JSON.parse(official[key]),active)
for(const k of [key,bak,undo,'both']){
 const f={[key]:raw(departure,7),[bak]:raw(history,7),[undo]:history}
 if(k==='both')f[key]=f[bak]=JSON.stringify(later)
 else f[k]=k===undo?futureUndo:JSON.stringify(later)
 const protectedFiles={...f},locked=launch(f)
 assert(locked('newerSave&&!storageOK&&!save()&&!hasPrevious()'))
 assert.equal(locked('saveRecovered'),k===key)
 assert.equal(locked('temporarySave'),k==='both')
 const cash=k==='both'?0:k===key?862:10640
 assert.equal(locked('yard.cash'),cash)
 locked('shape="office";officeOptions();previewPrevious();reviewCopy(receipt,"file");commitCopy()')
 assert(!locked('office.pending||portReview'))
 assert.equal(SaveTransfer.decode(locked('copyBytes()')).yard.cash,cash)
 assert.deepEqual(f,protectedFiles)
}
for(const undoing of [false,true]){
 const f={[key]:raw(departure,7),[bak]:raw(history,7),[undo]:history}
 const open=launch(f)
 open('shape="office";officeOptions()')
 open(undoing?'previewPrevious()':'reviewCopy(receipt,"file")')
 assert(open('!!office.pending'))
 f[bak]=JSON.stringify(later)
 const before={...f}
 open('commitCopy()')
 assert(open('newerSave&&!storageOK&&!office.pending&&yard.cash===10640'))
 assert.deepEqual(f,before)
}
const current={},empty=launch(current)
assert(empty('storageOK&&!saveRecovered&&yard.cash===0&&yard.pending===-1'))
assert.equal(current[key],current[bak])
assert.equal(JSON.parse(current[key]).version,7)
assert(!Object.hasOwn(current,old))
const files={...sources}
let run=launch(files)
assert(run('storageOK&&!saveRecovered&&hasPrevious()&&muted&&reduced'))
assert.equal(files[undo],history)
assert.equal(files[mark],'6')
assert.equal(SaveTransfer.encode(JSON.parse(files[bak])),SaveTransfer.encode(JSON.parse(raw(spare,7))))
assert.equal(run('copyBytes()'),SaveTransfer.encode(JSON.parse(raw(receipt,7))))
run=launch(files)
assert(run('shape==="loot"&&g.settled&&tripReceipt.leg===1&&!yard.finish(g)'))
assert.equal(run('yard.cash'),earned)
run('act("sell");act("sell")')
assert.equal(run('yard.cash'),sold)
assert(run('yard.trip_job()===9&&yard.pending===-1'))
run=launch(files)
assert.equal(run('yard.cash'),sold)
const after=files[key]
run('shape="office";officeOptions();previewPrevious()')
assert(run('!!office.pending&&yard.callsign==="PORTER"'))
assert.equal(files[key],after)
run('commitCopy()')
assert(run('yard.callsign==="ANCHOR"&&yard.cash===862&&yard.tier===0&&yard.bout===1'))
assert.equal(SaveTransfer.decode(files[undo]).version,7)
run=launch(files)
run('shape="office";officeOptions();reviewCopy(history,"file")')
assert(!run('office.pending'),'A version bump is not a different career')
run('reviewCopy(receipt,"file")')
assert(run('!!office.pending&&yard.cash===862'))
run('commitCopy()')
assert(run('shape==="loot"&&g.settled&&yard.dispatch.legs[0]===1'))
assert.equal(JSON.parse(files[key]).version,7)
for(const k in sources)assert.equal(files[k],sources[k])
files[old]='damaged by older client'
assert.equal(launch(files)('yard.cash'),earned)
for(const k of [key,bak,undo])delete files[k]
assert(!launch(files)('storageOK||save()'),'A marker prevents rollback if both copies disappear')

for(const source of [old,key]){
 const version=source===old?6:7
 const backup=source+'_bak',prior=source+'_before_import'
 const pair={...sources,[source]:'{',[backup]:raw(spare,version),[prior]:'bad'}
 assert(launch(pair)('storageOK&&saveRecovered&&yard.complete()'))
 assert.equal(JSON.parse(pair[key]).version,7)
 if(source===old)assert(!Object.hasOwn(pair,undo))
 const corrupt={...sources,[source]:'{',[backup]:'bad',cut_iron_05:raw(spare,5)}
 assert(launch(corrupt)('!storageOK&&!save()&&!newerSave'))
 assert.equal(corrupt[source],'{')
 assert.equal(corrupt[backup],'bad')
 const later=JSON.parse(raw(receipt,version))
 later.yard.futureSocket=3
 const futureBay=JSON.parse(raw(spare,version))
 futureBay.yard.builds[0]={fit:futureBay.yard.fit,callsign:'LATER',paint:0,futureSocket:2}
 for(const [k,text] of [[source,JSON.stringify(later)],[backup,JSON.stringify(later)],[prior,SaveTransfer._wire(later)],
  [source,JSON.stringify(futureBay)],[backup,JSON.stringify(futureBay)],[prior,SaveTransfer._wire(futureBay)],
  [source,raw(receipt,8)],[source,'{"version":8,'],[backup,raw(spare,8)],
  [prior,SaveTransfer._wire(JSON.parse(raw(history,8)))],[prior,history.replace('"transfer":1','"transfer":2')]]){
  const valid={...sources,[source]:raw(receipt,version),[backup]:raw(spare,version),[prior]:history}
  const protect={...valid,[k]:text},before={...protect}
  assert(launch(protect)('newerSave&&!storageOK&&!save()&&storageWarning().includes("Newer save protected")'))
  assert.deepEqual(protect,before)
  const late=launch(valid,{},false)
  valid[k]=text
  assert(late('!save()&&newerSave&&!storageOK'))
  assert.deepEqual(valid,before)
 }
}
for(const k of Object.keys(sources)){
 const f={...sources},stale=launch(f,{},false)
 f[k]=k===old?raw(spare):null
 assert(!stale('save()'))
 assert(!Object.hasOwn(f,key))
}
for(const k of [key,bak,undo,mark])for(const quiet of [true,false]){
 const retry={...sources},fault={key:k,quiet},attempt=launch(retry,fault)
 assert(!attempt('storageOK'))
 assert.deepEqual(retry,sources)
 delete fault.key
 assert(attempt('save()&&storageOK'))
 assert.equal(retry[undo],history)
 assert.equal(retry[mark],'6')
}
console.log('Browser v6 to v7, full campaign receipt, backup, Undo, stale sessions, failure recovery and future saves passed.')

if(!process.argv.includes('--web')){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'migration-'))
 try{
  const file=path.join(tmp,'profiles.json')
  fs.writeFileSync(file,JSON.stringify({receipt,spare,history,earned,sold,departure,futureUndo}))
  const pack=process.argv.indexOf('--pack')
  const args=pack<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[pack+1])]
  const extra=pack>=0||process.argv.includes('--scene')?['--scene']:[]
  const result=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/migration.gd'),'--',file,...extra],
   {encoding:'utf8',timeout:180000})
  if(result.error)throw result.error
  assert.equal(result.status,0,result.stderr+'\n'+result.stdout)
  assert.doesNotMatch(result.stderr,/SCRIPT ERROR|ERROR:/)
  assert.match(result.stdout,/Migration agreed/)
  console.log(result.stdout.trim().split('\n').at(-1))
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
