// Run node tests/profiles.cjs from the project root, or add --web for Node only.
// The real browser save functions run with a fault-injectable storage object.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {spawnSync}=require('node:child_process')
const Rig=require('../web/rig.js'),Yard=require('../web/yard.js')
const main='cut_iron_07',backup='cut_iron_07_bak'
const sources=['overdrive','game'].map(k=>fs.readFileSync('web/'+k+'.js','utf8')).join('\n')
const code=sources.slice(0,sources.lastIndexOf('boot().catch'))
const records={},fail={}
const storage={
 getItem(key){
  if(fail.read)throw Error('Storage disabled')
  return records[key]??null
 },
 setItem(key,value){
  if(fail.key===key)throw Error('Quota exceeded')
  if(!fail.silent)records[key]=value
 }
}
function launch(system=false){
 const media={matches:system,addEventListener:(name,callback)=>{media.changed=callback}}
 const context=vm.createContext({Rig,Yard,localStorage:storage,cap:(v,min,max)=>Math.min(max,Math.max(min,v)),
  window:{matchMedia:()=>media,addEventListener(){}},
  document:{addEventListener(){},querySelector:()=>({getContext(){},addEventListener(){}})}})
 vm.runInContext(code,context)
 const run=expression=>vm.runInContext(expression,context)
 run('loadState();save();started=true')
 return run
}
const old=new Yard({seed:74,unlocked:12,cash:862,levels:[1,2,1],wins:[1],built:[true],mod:0})
old.mount(0,3);old.mount(2,1);old.enter(0);old.bout=1
const v5={version:5,job:12,muted:true,yard:old.dump()}
delete v5.yard.callsign;delete v5.yard.builds;delete v5.yard.paint
delete v5.yard.cup_bounties;delete v5.yard.spares;delete v5.yard.spare_serial;delete v5.yard.line;delete v5.yard.foreman;delete v5.yard.dispatch
const original=JSON.stringify(v5)
records.cut_iron_05=original
let run=launch(true)
assert(run('storageOK&&!saveRecovered&&muted&&reduced&&motionPreference===null'))
assert(run('yard.cash===862&&career===12&&yard.bout===1&&yard.tier===0&&yard.fit.join()==="3,0,1,0"'))
assert.equal(JSON.parse(records[main]).version,7)
assert.equal(records[backup],records[main])
assert(run('setReduced(false)'))
run=launch(true)
assert(run('!reduced&&motionPreference===false&&setReduced(null)&&reduced'))
assert(run('yard.cash+=100;save()'))
const historic=records[main]
assert(run('yard.cash+=200;save()'))
const latest=records[main]
assert.equal(records[backup],historic)
run=launch()
assert(run('yard.cash===1162&&!reduced&&storageOK&&save()'))
assert.equal(records[backup],historic,'No-op saves must preserve the distinct backup')

// Simulate partial JSON, malformed rack and invalid top-level fields. None
// may rotate into the verified backup. The older v5 profile stays untouched.
for(const malformed of [latest.slice(0,-3),'{}','null',JSON.stringify({...JSON.parse(latest),job:-2}),
 JSON.stringify({...JSON.parse(latest),campaignReplay:1}),
 ...[{line:{stock:[1,0],gates:[0,1],stage:0}},{line:{stock:[0,0],gates:[0,1],stage:0,claim:true}},
  {foreman:{mode:'balance',slot:-1,family:-1}},{foreman:{mode:'off',slot:-1,family:-1,claim:true}},
  {dispatch:{active:0,legs:[0,0,0,0,0,0]}},{dispatch:{active:-1,legs:[0,0,0,0,0,0],claim:true}},
  {rack:[]},{builds:[{}]},{paint:9},{callsign:42},{cup_bounties:[true,false,false]}].map(bad=>
  JSON.stringify({...JSON.parse(latest),yard:{...JSON.parse(latest).yard,...bad}}))]){
 records[main]=malformed
 run=launch()
 assert(run('saveRecovered&&storageOK&&yard.cash===962&&yard.tier===0&&yard.bout===1'))
 assert.equal(records[backup],historic)
 assert.equal(records[main],historic)
}
delete records[main]
run=launch()
assert(run('saveRecovered&&storageOK&&yard.cash===962'))
assert.equal(records.cut_iron_05,original)
delete records.cut_iron_05

// Another open tab must not overwrite more recent progress.
const stale=launch()
assert(run('yard.cash+=5;save()'))
assert(!stale('yard.cash=100;save()'))
assert.equal(JSON.parse(records[main]).yard.cash,967)
assert(stale('loadState()&&yard.cash===967&&storageOK'))

// Each storage operation can fail independently. A later retry must persist
// the same in-memory balance once, including when a write silently fails.
for(const key of [backup,main]){
 const prior=records[main]
 fail.key=key
 assert(run('yard.cash+=1;!save()&&!storageOK'))
 assert.equal(records[main],prior)
 delete fail.key
 assert(run('save()&&storageOK'))
 assert.equal(records[backup],prior)
}
const current=records[main]
fail.silent=true
assert(run('yard.cash+=100;!save()&&!storageOK'))
assert.equal(records[main],current)
delete fail.silent
assert(run('save()&&yard.cash===1069'))
fail.read=true
assert(run('!loadState()&&!storageOK&&yard.cash===1069&&!save()'))
delete fail.read
assert(run('loadState()&&storageOK&&yard.cash===1069'))

// If no readable source exists, a new empty profile may not overwrite it.
records[main]='{'
records[backup]='bad'
assert(!launch()('storageOK||save()'))
assert.equal(records[main],'{')
assert.equal(records[backup],'bad')
records.cut_iron_04=JSON.stringify({version:4,job:1,yard:{cash:39,unlocked:1}})
assert(!launch()('storageOK||save()'),'Bad current files cannot roll back to v4')
assert.equal(records[main],'{')
assert.equal(records[backup],'bad')
delete records[main];delete records[backup]
run=launch()
assert(run('!saveRecovered&&storageOK&&yard.cash===39&&career===1'))
assert.equal(JSON.parse(records[main]).yard.cash,39)
assert.equal(JSON.parse(records[backup]).yard.cash,39)
console.log('Browser v7 migration, motion, backup rotation, corrupt data, stale tabs and failed writes passed.')

if(!process.argv.includes('--web')){
 const native=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/profiles.gd'],
  {encoding:'utf8',timeout:30000})
 if(native.error)throw native.error
 assert.equal(native.status,0,native.stdout+'\n'+native.stderr)
 assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
 console.log(native.stdout.trim().split('\n').at(-1))
}
