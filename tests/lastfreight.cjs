// node tests/lastfreight.cjs [--web | --pack path]. No campaign or disk saves.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const Last=require('../web/lastfreight.js'),Tape=require('../web/tape.js')
const Pit=require('../web/pit.js'),Yard=require('../web/yard.js')
const profile={seed:74,cash:200,cups:[1,1,1],callsign:'TIN-7',paint:3,rack:Array.from({length:4},()=>Array(7).fill(true))}
const y=new Yard(profile),f=new Last(),cases=[],rows=[],copy=o=>JSON.parse(JSON.stringify(o))
const first={cleared:0,memory:0},invalidProgress=[null,[],{},{cleared:1},{cleared:1,memory:0},
 {cleared:2.1,memory:1},{cleared:4,memory:1},{cleared:0,memory:4},{cleared:1,memory:true}]
for(const bad of invalidProgress){f.restore(bad);assert.deepEqual(f.dump(),first)}
for(const bad of [null,true,-1,1.5,'2',3,{},[]])assert(!f.start(y,bad))
for(const bad of [null,true,-1,1.5,'2',0,3,{},[]])assert(!f.start(y,0,bad))
assert(!f.start(y,1)&&!f.start(y,2)&&f.next()===0&&!new Pit().can_start(3,y.cups))
y.pending=0;assert(!f.start(y,0));y.pending=-1
y.tier=1;assert(!f.start(y,0));y.tier=-1
y.rack[0][0]=false;assert(!f.start(y,0));y.rack[0][0]=true
const archive=require('./pairs_v1.json')
for(const old of archive){assert.deepEqual(Tape.validate(old),old);assert.deepEqual(Last.validate(old),{})}
const triggers={plate:0,ram:0,siphon:0,press:0}
const frame=p=>copy([p.cue(),p.hp,p.foe,p.turn,p.phase_turn,p.intent,p.target,p.energy,p.durability,p.severed,
 p.condition,p.enemy_stats,p.last,p.done,p.won,p.plate,p.bank,p.settled])
function previews(p){
 const old=frame(p),data=[]
 for(const t of [1,2,3])for(let a=0;a<4;a++){
  const q=p.preview(a,t)
  if(t===p.target)assert.deepEqual(q,p.preview(a))
  data.push([q.enabled,q.counter,q.trait,q.absorbed,q.refund,q.damage,q.taken,q.joint,
   q.charge,q.broken,q.condition,q.trigger,q.blocked,q.penalty])
 }
 assert.deepEqual(frame(p),old)
 return data
}
function trace(id,code,keys,v=2,initial=f.dump()){
 const fit=[...code].map(Number)
 fit.forEach((n,i)=>assert(y.mount(i,n)))
 f.restore(initial)
 const offer=f.offer(y,id),p=f.start(y,id,v),before=y.dump(),turns=[]
 assert(offer.eligible&&p.settled&&!p.can_start(0)&&!p.start(0,0,fit)&&p.cup===3&&p.cups[3].prize===0)
 assert(!f.start(y,id,v)&&!f.finish(y,p)&&!f.record(p))
 const commands=typeof keys==='string'?keys.split(' ').map(k=>['_BAC'.indexOf(k[0]),+k[1]-1]):null
 while(!p.done){
  assert(p.turn<64)
  const [t,a]=commands?commands[p.turn]:keys(p)
  turns.push([frame(p),previews(p)])
  const q=p.preview(a,t),hp=p.hp,foe=p.foe
  assert(q.enabled&&p.aim(t)&&p.act(a)&&f.record(p)&&!f.record(p))
  const l=p.last
  assert.deepEqual([q.damage,q.taken,q.condition,q.broken,q.joint,q.charge,q.trigger,q.blocked,q.penalty],
   [foe-p.foe,hp-p.hp,p.condition,l.broken,l.joint_damage,p.energy,l.trigger,l.blocked,l.penalty])
  if(l.trigger)triggers[l.trigger]++
 }
 if(commands)assert.equal(p.turn,commands.length)
 const advanced=p.won&&initial.cleared===id
 assert(!f.finish(new Yard(profile),p)&&!y.resolve_bout(p))
 assert.equal(f.finish(y,p),advanced)
 assert(!f.finish(y,p)&&!f.record(p))
 const d=f.reel(),progress=f.dump()
 assert.equal(progress.cleared,initial.cleared+Number(advanced))
 assert.equal(progress.memory,id===0?Math.max(p.severed,1):initial.memory)
 assert.equal(f.next(),progress.cleared<3?progress.cleared:-1)
 assert.deepEqual(Last.validate(d),d);assert.deepEqual(Tape.validate(d),{})
 for(let i=0;i<=p.turn;i++){
  const retry=Last.seek(d,i)
  assert(retry.settled&&!y.resolve_bout(retry)&&!f.finish(y,retry))
  assert.deepEqual(frame(retry),i===p.turn?frame(p):turns[i][0])
 }
 assert(!Last.seek(d,-1)&&!Last.seek(d,1.5)&&!Last.seek(d,p.turn+1))
 const clone=new Last();clone.restore(progress,d);assert.deepEqual(clone.dump(),progress)
 const view=clone.reel();view.moves[0][0]=9;view.fit[0]=9;assert.deepEqual(clone.reel(),d)
 assert.deepEqual(y.dump(),before)
 rows.push([offer,turns,frame(p),advanced,progress,d])
 cases.push({initial,d})
 return p
}
// Frozen routes. B = body, A = arm, C = claw. Digits are player-facing move keys.
const routes=[
 [0,'3010','A1 B3 A2 B4 A3 B3 B4 B1',69,4,973465788],
 [0,'3010','B1 A3 B4 A1 B3 B4 A3 B2',66,5,1291567743],
 [1,'4101','A3 A2 A4 B1 B1 B4 B2 B1',74,3,1458006425],
 [1,'2211','C3 C2 B2 B4 B1 B1 B4',71,4,79522666],
 [2,'3013','C3 C3 C2 B4 B1 B3 B4 B1',43,3,1986888878],
 [2,'2211','C3 C3 C2 B2 B1 B3 B4 B1 B3',82,3,1975906642],
 [2,'2211','A3 A3 A2 B4 B3 B3 B4 B1 B3 B4',73,6,2083857570],
 [2,'4666','C3 C3 B2 B1 B3 B4',72,2,896560701],
 [2,'0000','C3 C3 C2 B2 B1 B3 B4 B1 B3 B4',6,3,1321379771]
]
for(const [id,code,keys,hp,shift,stamp] of routes){
 const p=trace(id,code,keys)
 assert(p.won&&p.hp===hp&&p.phase_turn===shift)
 assert.equal(f.reel().stamp,stamp)
}
assert.equal(f.next(),-1)
const viper=rows[4][1].map(r=>r[0])
assert.deepEqual(viper.slice(3,7).map(r=>[r[0].left,r[7]]),[[3,3],[2,1],[1,3],[4,3]])
assert.equal(viper[4][12].refund,1)
const counter=p=>(p.intent+2)%3
for(const rules of [1,2]){
 for(const code of ['0000','1431','2211','3013','6655']){
  // Miss each warning. The press punishes spending charge on impact, unlike the ram.
  trace(0,code,p=>[1,counter(p)],rules,first)
  trace(1,code,p=>[1,p.energy===3?3:counter(p)],rules,{cleared:1,memory:3})
  trace(2,code,p=>[1,p.energy===3?3:counter(p)],rules,{cleared:2,memory:1})
  trace(2,code,p=>[p.severed===-1?3:1,p.cue().left===1&&p.energy===3?3:counter(p)],rules)
 }
}
assert(Object.values(triggers).every(n=>n>0))
assert(rows.some(r=>!r[2][14]))
const good=cases[0].d
const malformed=[null,0,'',[],{},...archive]
for(const [key,values] of Object.entries({event:[2,true],cup:[0,'3'],v:[null,3,1],memory:[-1,1,3.1,true],
 bout:[-1,3,1],fit:[{},[0,0,0],[0,0,0,7],[true,0,0,0]],paint:[-1,6,true],callsign:['x','TOO-LONG-TO-SPRAY',null],
 moves:[null,[],good.moves.slice(1),good.moves.slice(0,-1),[...good.moves,[1,0]],Array(97).fill([1,0]),
 [[1,null]],[[2,1.5]],[[1,3]],[[4,0]],[[true,0]],[[1,0,2]]],stamp:[0,good.stamp+1,'0'],cash:[999]})){
 for(const v of values)malformed.push({...good,[key]:v})
 const d=copy(good);delete d[key];if(key!=='cash')malformed.push(d)
}
for(const bad of malformed){assert.deepEqual(Last.validate(bad),{});assert(!Last.seek(bad,0))}
// Playback, a refit, a missing move, a cancellation and a forged result cannot open a gate.
for(const mode of ['refit','cancel','skip','hp','replay','tier','settled']){
 f.restore(first);good.fit.forEach((n,i)=>assert(y.mount(i,n)))
 const p=f.start(y,0,2),fake=Last.seek(good,good.moves.length)
 assert(!f.finish(y,fake)&&!f.record(fake))
 for(const [t,a] of good.moves){assert(p.aim(t)&&p.act(a));if(mode!=='skip'||!p.done)assert(f.record(p))}
 if(mode==='refit')y.fit=y.fit.slice()
 if(mode==='cancel')f.cancel()
 if(mode==='hp')p.hp++
 if(mode==='tier')y.tier=0
 if(mode==='settled')p.settled=false
 assert(!f.finish(y,mode==='replay'?fake:p))
 assert.deepEqual(f.dump(),first);assert.deepEqual(f.reel(),{})
 y.tier=-1
}
if(!process.argv.includes('--web')){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'last-freight-'))
 try{
  const file=path.join(dir,'cases.json')
  fs.writeFileSync(file,JSON.stringify({profile,cases,invalidProgress,malformed}))
  const pack=process.argv.indexOf('--pack')
  const args=pack<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[pack+1])]
  const run=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/lastfreight.gd'),'--',file],
   {encoding:'utf8',timeout:60000,maxBuffer:16*1024*1024})
  if(run.error)throw run.error
  assert.equal(run.status,0,run.stderr)
  assert.doesNotMatch(run.stderr,/SCRIPT ERROR|ERROR:/)
  const actual=run.stdout.split('\n').filter(s=>s.startsWith('RAIL ')).map(s=>JSON.parse(s.slice(5)))
  assert.equal(actual.length,rows.length)
  rows.forEach((r,i)=>assert.deepEqual(actual[i],r,'Mismatched Last Freight bout '+i))
  console.log('Godot and browser agreed on signals, previews, phase timing, live results and playbacks.')
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
console.log('Last Freight: '+cases.length+' fights, '+rows.reduce((n,r)=>n+r[1].length*12,0)+
 ' previews, all four hazards, '+malformed.length+' invalid reels and stale award checks passed.')
