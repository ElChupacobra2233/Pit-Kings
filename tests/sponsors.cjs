// node tests/sponsors.cjs [--web]. Routes are 1-based keys, in roster order.
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const Sponsors=require('../web/sponsors.js'),Yard=require('../web/yard.js'),Tape=require('../web/tape.js')
const rack=Array.from({length:4},()=>Array(7).fill(true))
const profile={seed:74,cash:444,cups:[1,2,1],fit:[3,0,1,0],rack,paint:3,callsign:'WRENCH',
 cup_bounties:[true,true,false],wins:[1,1,1,1,1,1],wanted:3}
const y=new Yard(profile),s=new Sponsors(),empty=Array(9).fill(false),full=Array(9).fill(true)
const fresh=new Yard(),partial=new Yard({cups:[1,0,8]})
assert.deepEqual(s.dump(),empty)
assert(!s.offer(fresh,0,0).open&&!s.start(fresh,0,0))
assert(!s.offer(partial,1,0).open&&!s.start(partial,1,0))
for(const bad of [true,false,3,-1,.5,'1',null,{},[]]){
 assert(!s.start(y,bad,0)&&!s.start(y,0,bad))
 assert(!s.stamped(bad,0)&&!s.stamped(0,bad)&&!s.count(bad)&&!s.belt(bad))
}
for(const bad of [null,{},1,'bad',Array(9).fill(1),Array(9).fill('true'),full.slice(1),[...full,true]]){
 s.restore(y,bad);assert.deepEqual(s.dump(),empty)
}
s.restore(partial,full)
assert.deepEqual(s.dump(),[true,true,true,false,false,false,false,false,false])
assert.equal(s.belt(0),'Wrecker')
const flags=s.dump()
flags[0]=false;assert(s.stamped(0,0))
s.restore(y,flags);flags[0]=true;assert(!s.stamped(0,0))
s.restore(y)
assert.deepEqual(s.dump(),empty)
assert(y.enter(0)&&!s.start(y,0,1))
y.retire();y.pending=3;assert(!s.start(y,0,0));y.pending=-1
y.rack[0][3]=false;assert(!s.start(y,0,0));y.rack[0][3]=true
const mask=[],counts=[0,0,0]
for(let n=0;n<2401;n++){
 for(let i=0;i<4;i++)assert(y.mount(i,Math.floor(n/7**i)%7))
 let bits=0
 for(let c=0;c<3;c++){
  const o=s.offer(y,c,0)
  assert(o.open)
  if(o.eligible){bits|=1<<c;counts[c]++}
  else assert(o.reason&&!s.start(y,c,0))
 }
 mask.push(bits)
}
assert.deepEqual(counts,[241,256,1888])
// A ticket belongs to one live Pit and one unchanged profile. Never resurrect
// a canceled bout, a reel, a replaced build, a skipped input or edited stats.
const stale=['cancel','restore','reload','refit','cup','skip','stats','hp','settled','restart','pending','lost','rival']
for(const kind of stale){
 y.restore(profile)
 const p=s.start(y,0,0)
 assert(p&&p.settled&&!s.start(y,1,0)&&!s.record(p)&&!s.finish(y,p))
 if(kind==='stats')p.enemy_stats.guard++
 if(kind==='rival')p.bout=2
 if(kind==='restart'){assert(p.start(0,0,y.fit));p.settled=true}
 p.aim(2)
 while(!p.done){
  assert(p.act((p.intent+2)%3))
  if(kind!=='skip'||p.turn>1)s.record(p)
 }
 if(kind==='cancel')s.cancel()
 if(kind==='restore')s.restore(y,s.dump())
 if(kind==='reload')y.restore(y.dump())
 if(kind==='refit')assert(y.mount(2,0))
 if(kind==='hp')p.hp++
 if(kind==='pending')y.pending=0
 if(kind==='lost')y.cups[0]=0
 if(kind==='settled')p.settled=false
 if(kind==='cup'){
  assert(y.enter(0))
  const before=y.dump()
  assert(!y.resolve_bout(p));assert.deepEqual(y.dump(),before)
 }
 assert(!s.finish(y,p),kind)
 assert.deepEqual(s.dump(),empty)
}
const wins=[
 [0,0,'3010','2','134314'],[0,1,'3010','2','312432'],[0,2,'3010','2','2134234'],
 [1,0,'3013','3','1134314'],[1,1,'3013','3','324234'],[1,2,'3013','3','2341143'],
 [2,0,'2211','2','31324134314'],[2,1,'2211','3','1324114214'],[2,2,'2211','3','3214324124']
]
// Mark the first failed exchange where immediate feedback matters.
const misses=[
 [0,0,'3010','3','132312','Cut the arm.'],[0,0,'3010','1','13231','No clean cut.'],
 [0,0,'3010','2','232312','Arm below 90%.',1],[0,1,'3010','2','31212213','HP below 75%.',7],
 [1,0,'3013','2','11323121','Cut the claw.'],[1,0,'3013','3','2132312','Claw below 90%.',1],
 [1,1,'3013','3','32123113','Missed turn 7.',7],
 [2,0,'2211','2','3132213131322','KO needs Overdrive.'],[2,1,'2211','2','13231122132','Knocked out.'],
 [2,0,'2211','23','123221','Both limbs below 90%.',2],[2,0,'2211','2','3142213131322','Cut below 90%.',3]
]
const fixtures=[...misses,...wins,...wins,[0,0,'3010','2','1221121'],[1,2,'3010','3','2341124']]
const rows=[]
y.restore(profile)
for(const [c,b,fit,targets,keys,reason='',at] of fixtures){
 for(let i=0;i<4;i++)assert(y.mount(i,+fit[i]))
 const offer=s.offer(y,c,b),before=y.dump(),p=s.start(y,c,b),t=new Tape()
 assert(offer.eligible&&p.settled&&t.start(p,y.paint,y.callsign))
 assert.equal(offer.sponsor,['Mara Voss','Otis Pike','Vera Knox'][c])
 const steps=[s.progress()]
 for(let i=0;i<keys.length;i++){
  if(i<targets.length)assert(p.aim(+targets[i]))
  assert(p.act(+keys[i]-1)&&s.record(p)&&t.record(p)&&!s.record(p))
  const state=s.progress()
  assert.equal(state.clean,p.condition===90&&(c===2||p.severed===c+2))
  assert.equal(state.possible,!state.reason)
  assert.equal(state.success,state.possible&&p.won)
  assert(state.detail.length<=30)
  steps.push(state)
 }
 assert(p.done)
 if(at)assert.equal(steps.findIndex(q=>!q.possible),at)
 assert.equal(s.progress().reason,reason)
 const copy=Tape.seek(t.dump(),p.turn)
 assert(copy&&copy.settled&&!s.record(copy)&&!s.finish(y,copy)&&!s.finish(fresh,p))
 const receipt=s.progress()
 receipt.success=!receipt.success
 const award=s.finish(y,p)
 assert.equal(award,!reason&&!offer.stamped)
 assert.deepEqual(s.progress(),steps.at(-1))
 assert(!s.finish(y,p)&&!y.resolve_bout(p))
 assert.deepEqual(y.dump(),before)
 const saved=JSON.parse(JSON.stringify(s.dump()))
 s.restore(y,saved)
 assert.deepEqual(s.dump(),saved)
 rows.push([offer,steps,award,saved,s.count(c),s.belt(c)])
}
assert.deepEqual(s.dump(),full)
assert.deepEqual([0,1,2].map(c=>s.belt(c)),['Wrecker','Quickdraw','Showstopper'])
assert.equal(rows.filter(row=>row[2]).length,9)
if(!process.argv.includes('--web')){
 const run=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/sponsors.gd',
  '--',JSON.stringify([profile,stale,fixtures])],{encoding:'utf8',timeout:30000})
 if(run.error)throw run.error
 assert.equal(run.status,0,run.stderr)
 assert.doesNotMatch(run.stderr,/SCRIPT ERROR|ERROR:/)
 const native=run.stdout.split('\n').filter(s=>s.startsWith('SPONSOR ')).map(s=>JSON.parse(s.slice(8)))
 assert.equal(native.length,rows.length+1)
 assert.deepEqual(native.shift(),mask)
 for(let i=0;i<rows.length;i++)assert.deepEqual(native[i],rows[i],JSON.stringify(fixtures[i]))
 console.log('Godot and browser matched every build, offer, turn, stamp and belt.')
}
console.log('Sponsors: '+rows.length+' bouts, '+stale.length+' stale or altered attempts rejected, 9 stamps, no prizes paid.')
