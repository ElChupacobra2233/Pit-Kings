// node tests/transfer.cjs [--web] from the project root. No player files.
const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm')
const {spawnSync}=require('node:child_process')
const Rig=require('../web/rig.js'),Yard=require('../web/yard.js'),Pit=require('../web/pit.js')
const Tape=require('../web/tape.js'),Sponsors=require('../web/sponsors.js')
const S=require('../web/transfer.js')
const valid=[],invalid=[],clone=o=>JSON.parse(JSON.stringify(o))
const profile=y=>({version:6,job:0,muted:true,reduced:null,banked:0,best:false,discovery:false,yard:y.dump()})
function round(p){
 const before=clone(p),text=S.encode(p)
 assert(text&&Buffer.byteLength(text)<=S.MAX_BYTES)
 assert.deepEqual(p,before)
 const next=S.decode(text)
 assert(next)
 assert.equal(S.encode(next),text)
 assert.deepEqual(next.yard,new Yard(p.yard).dump())
 next.yard.cash++
 assert.equal(S.decode(text).yard.cash,p.yard.cash)
 valid.push(text)
 return text
}
const start=profile(new Yard({seed:74,cash:125}))
const original=round(start)
const legacy=clone(start)
for(const key of ['builds','callsign','paint','cup_bounties','viper_win','route','linked','line','foreman','dispatch'])delete legacy.yard[key]
delete legacy.reduced
assert.equal(round(legacy),original)
const oldWire=S._wire(legacy)
assert.equal(S.encode(S.decode(oldWire)),original)

// Play all 18 shifts and keep the first receipt in both engine formats.
const rig=new Rig(),y=new Yard({seed:74}),sponsors=new Sponsors()
function shift(i){
 const route=require('./routes.json')[i]
 rig.reset(i)
 for(const id of route.flips)assert(rig.toggle(id))
 for(const [n,id] of route.order.entries()){
  assert(rig.cut(id))
  for(let t=0;t<730&&!rig.done;t++){
   if(n===route.pulse[0]&&t===route.pulse[1])assert(rig.pulse(route.pulse[2]))
   rig.step(1/120)
  }
 }
 assert(y.finish(rig))
 return {...profile(y),job:i,banked:rig.score,discovery:true,best:true,campaignReplay:false}
}
const pending=shift(0)
const receipt=round(pending)
const imported=new Yard(S.decode(receipt).yard)
assert(imported.resolve(false)&&!imported.resolve(false))
assert.equal(imported.cash,rig.score+imported.relics[0].price)
round({...pending,caught:[...rig.caught]})
assert(y.resolve(true))
for(let i=1;i<18;i++){shift(i);assert(y.resolve(!y.installed[y.pending]))}
assert(y.complete())

// Fill every spare slot from wins. The partial cup and a completed recording
// must never settle an extra bout after crossing platforms.
let lastBout,pinnedBout
function fight(p,target,keys,stamp=false){
 const t=new Tape()
 assert(t.start(p,y.paint,y.callsign)&&p.aim(target))
 while(!p.done){
  const move=keys?Number(keys[p.turn])-1:p.energy===3&&p.severed>=0?3:(p.intent+2)%3
  assert(p.act(move)&&t.record(p))
  if(stamp)assert(sponsors.record(p))
 }
 assert(p.won)
 if(stamp)assert(sponsors.finish(y,p))
 else{
  assert(y.resolve_bout(p)&&!y.resolve_bout(p))
  lastBout=t.dump()
  if(!pinnedBout)pinnedBout=lastBout
 }
}
for(let i=0;i<9;i++){
 assert(y.enter(0))
 for(let b=0;b<3;b++){
  const p=new Pit()
  assert(p.start(0,b,y.fit))
  fight(p,3)
  if(!i&&!b){
   const active=S.decode(round({...profile(y),lastBout})),copy=new Yard(active.yard)
   const replay=Tape.seek(active.lastBout,active.lastBout.moves.length)
   assert.equal(copy.bout,1)
   assert(!copy.resolve_bout(replay)&&!copy.sell(copy.spares[0].id))
   assert.deepEqual(copy.dump(),active.yard)
  }
 }
}
assert.equal(y.spares.length,y.capacity)
const runs=[
 ['3010',[2,2,2],['134314','312432','2134234']],
 ['3013',[3,3,3],['1134314','324234','2341143']],
 ['2211',[2,3,3],['31324134314','1324114214','3214324124']]
]
for(const [c,[fit,targets,keys]] of runs.entries()){
 for(const [slot,family] of [...fit].entries())assert(y.mount(slot,+family))
 assert(y.brand('WRECKING-CREW'+c,c+3)&&y.store_build(c))
 assert(y.enter(c))
 for(let b=0;b<3;b++){
  const p=new Pit()
  assert(p.start(c,b,y.fit))
  fight(p,targets[b],keys[b])
 }
 for(let b=0;b<3;b++)fight(sponsors.start(y,c,b),targets[b],keys[b],true)
}
assert(sponsors.dump().every(Boolean))
const complete={...profile(y),reduced:true,stamps:sponsors.dump(),lastBout,pinnedBout}
const sold=new Yard(S.decode(round(complete)).yard)
const serial=sold.spares[0].id,price=sold.quote(serial).price
assert(sold.sell(serial)&&!sold.sell(serial))
assert.equal(sold.cash,y.cash+price)
const full={...shift(17),campaignReplay:true,caught:[...rig.caught],reduced:false,
 discovery:false,best:false,stamps:sponsors.dump(),lastBout,pinnedBout}
const filled=round(full)
assert.equal(full.yard.builds.filter(b=>b.fit).length,3)
assert.equal(full.yard.spares.length,24)
assert.equal(full.yard.callsign.length,14)

// Also exercise the integer precision limit and budget room for two longest
// possible move lists. Only complete, validated fights may actually import.
const bounds=clone(full)
bounds.yard.spare_serial=Number.MAX_SAFE_INTEGER
bounds.yard.spares.forEach((s,i)=>{s.id=Number.MAX_SAFE_INTEGER-23+i})
round(bounds)
const budget=clone(bounds)
for(const film of [budget.lastBout,budget.pinnedBout])film.moves=Array(Tape.MAX_TURNS).fill([1,0])
const worst=S._wire(budget)
assert(worst.length<S.MAX_BYTES/8)
assert.equal(S.encode(budget),'')

// Recompute the checksum for malformed inputs to test the schema itself.
function bad(p,change){
 const q=clone(p)
 change(q)
 assert.equal(S.encode(q),'')
 invalid.push(S._wire(q))
}
for(const edit of [
 p=>p.version=5,p=>p.version=7,p=>p.version='6',p=>p.stamps={},p=>p.job=1,p=>p.job=.3,p=>p.muted=1,p=>p.reduced='false',
 p=>p.banked=-1,p=>p.discovery=0,p=>p.claim={amount:5000},p=>p.yard.recovery={fresh:true},
 p=>delete p.yard.cash,p=>p.yard.cash=Number.MAX_SAFE_INTEGER+1,p=>p.yard.cash=-4,
 p=>p.yard.rack[0][0]=false,p=>p.yard.fit[3]=6,p=>p.yard.builds[2]={forged:true},
 p=>p.yard.cups[2]=1,p=>p.yard.tier=1,p=>p.yard.pending=0,p=>p.yard.paint=9,
 p=>p.yard.cup_bounties=[true,false,false],p=>p.stamps=Array(9).fill(true),
 p=>p.yard.high=2147483648,p=>p.yard.best[2]=1.5,p=>p.lastBout=lastBout
])bad(start,edit)
for(const edit of [
 p=>p.job=1,p=>p.yard.pending=1,p=>p.yard.cleared[0]=false,p=>p.banked=9999,
 p=>p.campaignReplay=true,p=>p.caught=['not a part'],p=>p.caught=['Motor','Motor'],p=>p.caught=[false]
])bad(pending,edit)
for(const edit of [
 p=>p.stamps[0]=1,p=>p.stamps.pop(),p=>p.lastBout.stamp++,p=>p.lastBout.moves.pop(),
 p=>p.pinnedBout.reward=99,p=>p.yard.builds[1].fit[1]=8,p=>p.yard.spares[0].rarity++,
 p=>p.yard.spares[0].fresh=true,p=>p.yard.spares[0].condition=0,p=>p.yard.spare_serial=0,
 p=>p.yard.spares[1].id=p.yard.spares[0].id,p=>p.yard.spares.push(p.yard.spares[0])
])bad(full,edit)
invalid.push(worst,'','{}','null','[]','{"profile":{}',original.slice(0,-2),JSON.stringify(start),
 original.replace('"cash":125','"cash":126'),original.replace('"job":0','"job":0,"job":0'),
 original.replace('"job":0','"job":0.0'),original.replace('"transfer":1','"transfer":2'),
 original.replace('"transfer":1','"junk":1,"transfer":1'),original+'\n','['.repeat(10000)+']'.repeat(10000),
 'x'.repeat(S.MAX_BYTES),original.padEnd(S.MAX_BYTES+1,' '),original.replace('pit-kings','pit-kïngs'))
for(const [i,text] of invalid.entries())assert.equal(S.decode(text),null,'Should reject fixture '+i)
for(const raw of [undefined,null,[],{},false,25])assert.equal(S.decode(raw),null)

console.log('Portable saves:',valid.length,'round trips,',invalid.length,'rejections, full profile',filled.length,'bytes, two 96-turn lists',worst.length,'of',S.MAX_BYTES)

// The portable decoder stages a copy. It must neither touch the live profile
// nor defeat the normal save path's stale-tab protection.
const current='cut_iron_06',records={[current]:JSON.stringify(start)}
const browser=vm.createContext({Rig,Yard,Tape,Sponsors,ORDERS:rig.jobs,wire:filled,
 cap:(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),
 localStorage:{getItem:k=>records[k]??null,setItem:(k,v)=>records[k]=v},
 document:{addEventListener(){},querySelector:()=>({getContext(){},addEventListener(){}})},
 window:{addEventListener(){},matchMedia:()=>({matches:false})}})
const run=src=>vm.runInContext(src,browser)
const src=['transfer','overdrive','game'].map(k=>fs.readFileSync('web/'+k+'.js','utf8')).join('\n')
run(src.slice(0,src.lastIndexOf('boot().catch')))
assert(run('loadState()'))
run('const candidate=SaveTransfer.decode(wire)')
assert(run('candidate.yard.pending===5&&decodeProfile(JSON.stringify(candidate))&&SaveTransfer.encode(candidate)===wire'))
assert.equal(run('yard.cash'),start.yard.cash)
assert.deepEqual(records,{[current]:JSON.stringify(start)})
records[current]=JSON.stringify(complete)
assert(!run('save()'))
assert.deepEqual(records,{[current]:JSON.stringify(complete)})

if(!process.argv.includes('--web')){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pit-transfer-'))
 try{
  const file=path.join(folder,'cases.json')
  fs.writeFileSync(file,JSON.stringify({valid,invalid,oldWire}))
  const pack=process.argv.indexOf('--pack')
  const args=pack<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[pack+1])]
  const job=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/transfer.gd'),'--',file],
   {encoding:'utf8',timeout:90000})
  if(job.error)throw job.error
  assert.equal(job.status,0,job.stderr)
  assert.doesNotMatch(job.stderr,/SCRIPT ERROR|ERROR:/)
  const line=job.stdout.split('\n').find(s=>s.startsWith('TRANSFER '))
  assert(line,job.stdout)
  const text=line.slice(9),native=S.decode(text)
  assert(native&&S.encode(native)===text)
  assert(native.muted&&native.reduced&&native.yard.builds[0].callsign==='IRON IVY')
  assert.equal(native.yard.bout,1)
  assert.equal(native.yard.spares.length,1)
  assert.equal(native.pinnedBout.stamp,native.lastBout.stamp)
  records[current]=JSON.stringify(native)
  assert(run('loadState()&&yard.bout===1&&lastBout.stamp===pinnedBout.stamp&&reduced&&muted'))
  console.log('Verified native store, stale writes, rollback and both transfer directions'+(pack<0?'':' from PCK')+'.')
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
