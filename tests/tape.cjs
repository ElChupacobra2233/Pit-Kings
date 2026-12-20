// node tests/tape.cjs [--web]. Send the same tapes to Godot using JSON.
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process')
const Pit=require('../web/pit.js'),Yard=require('../web/yard.js'),Tape=require('../web/tape.js')
const copy=x=>JSON.parse(JSON.stringify(x))
const frames=p=>copy([p.turn,p.hp,p.foe,p.energy,p.intent,p.target,p.durability,p.severed,p.condition,
 p.enemy_stats,p.last,p.done,p.won])
const p=new Pit(),t=new Tape(),samples=[],expected=[]
const miner=[0,0,0,0]
assert(!t.start(p)&&!t.record(p))
assert(p.start(0,0,miner))
for(const bad of [-1,6,true,null,'1',.5])assert(!t.start(p,bad))
for(const bad of ['∆','ß','ABCDE1234567890','RIM\n','a.b',false,2,[]])assert(!t.start(p,0,bad))
assert(t.start(p)&&!t.record(p)&&p.start(0,0,miner)&&p.act(0)&&!t.record(p),'stale rematch')
assert(!t.start(p),'already in progress')
assert(p.start(0,0,miner)&&t.start(p)&&p.act(0)&&p.act(2)&&!t.record(p),'skipped turn')
assert(p.start(0,0,miner)&&t.start(p))
p.enemy_stats.guard++ // Simulate combat rules incompatible with this build.
while(!p.done){assert(p.act((p.intent+2)%3));assert(t.record(p))}
assert.deepEqual(t.dump(),{})
for(let i=0;i<9;i++)for(let mode=0;mode<6;mode++){
 const fit=[miner,[3,0,1,0],[4,6,6,6],[1,2,5,3],[6,5,6,5],[2,2,2,3]][mode]
 const cup=Math.floor(i/3),bout=i%3
 const y=new Yard({fit,seed:74,rack:Array.from({length:4},()=>Array(7).fill(true)),
  tier:cup,bout,cups:[1,1,1],cash:300})
 const before=y.dump(),practice=Tape.practice(cup,bout,fit)
 assert.equal(y.tier,cup)
 assert(p.start(cup,bout,fit)&&t.start(p,mode,mode?'   rivet king-007  ':''))
 const states=[frames(p)]
 while(!p.done&&p.turn<Tape.MAX_TURNS){
  let slot=mode===0?1:mode%2?2:3
  if(p.severed!==-1||mode===4&&p.energy===3)slot=1
  if(mode===5&&p.turn===0)slot=3
  let a=p.energy===3?3:(p.intent+2)%3
  if(mode===3&&p.severed!==-1)a=(p.intent+1)%3
  if(mode===5&&p.turn===0)a=p.intent
  assert.deepEqual(t.dump(),{},'unfinished replay')
  assert(p.aim(slot)&&p.act(a)&&t.record(p)&&!t.record(p))
  assert(practice.aim(slot)&&practice.act(a))
  states.push(frames(p))
 }
 const d=copy(t.dump())
 assert(p.done&&d.moves.length===p.turn&&d.callsign===(mode?'RIVET KING-007':''))
 assert(!p.settled&&practice.settled&&!y.resolve_bout(practice))
 assert.deepEqual(frames(practice),frames(p))
 const fresh=Tape.validate(d)
 assert.deepEqual(fresh,d)
 fresh.fit[0]=7;fresh.moves[0][0]=-1
 assert.deepEqual(t.dump(),d)
 assert.deepEqual(Tape.validate(d),d)
 for(let n=p.turn;n>=0;n--){
  const step=Tape.seek(d,n)
  assert(step.settled&&!y.resolve_bout(step))
  assert.deepEqual(frames(step),states[n])
  step.parts[0]=7
 }
 assert.deepEqual(y.dump(),before)
 assert(y.resolve_bout(p)&&!y.resolve_bout(p),'only the original result can settle')
 assert.deepEqual(t.dump(),d)
 samples.push(d);expected.push(states)
}
const src=samples[1],invalid=[null,{},[],'bad',42]
for(const key of Object.keys(src)){
 const bad=copy(src);delete bad[key];invalid.push(bad)
}
for(const patch of [
 {v:2},{v:true},{cash:9999},{hp:99},{stats:{}},{paint:0},{paint:true},{paint:6},
 {callsign:[]},{callsign:'AAA'},{callsign:'rivet king-007'},{callsign:'♥'},{callsign:'0123456789ABCDE'},
 {fit:null},{fit:[0,0,0,7]},{fit:[3,0,1,false]},{fit:[3,0,1.5,0]},{fit:[3,0]},{fit:miner},
 {cup:1},{bout:1},{cup:1.5},{bout:true},{cup:-1},{cup:3},{bout:3},
 {stamp:src.stamp+1},{stamp:null},{stamp:String(src.stamp)},{stamp:1.5},
 {moves:[]},{moves:null},{moves:src.moves.slice(0,-1)},{moves:[...src.moves,[1,0]]},
 {moves:Array(Tape.MAX_TURNS+1).fill([1,0])}
])invalid.push({...src,...patch})
for(const pair of [[],[1],[1,0,0],[null,0],[2,0.5],[2,'0'],[2,true],[2,3],[1,0],[4,0],{},'10']){
 invalid.push({...src,moves:[pair,...src.moves.slice(1)]})
}
for(const bad of invalid){
 assert.deepEqual(Tape.validate(bad),{})
 assert.equal(Tape.seek(bad,0),null,'opening must reject a bad ending')
}
assert.deepEqual(Tape.validate({...src,moves:new Array(1000000)}),{})
assert.deepEqual(Tape.validate({...src,callsign:'A'.repeat(100000)}),{})
for(const n of [-1,0.5,src.moves.length+1,null,'1',false])assert.equal(Tape.seek(src,n),null)
assert.equal(Tape.practice(1.5,0,miner),null)
assert.equal(Tape.practice(0,0,[0,0,true,0]),null)
if(!process.argv.includes('--web')){
 const run=spawnSync('godot',['--headless','--path','CutForParts','--script','../tests/tape.gd',
  '--',JSON.stringify([samples,invalid])],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024})
 if(run.error)throw run.error
 assert.equal(run.status,0,run.stderr)
 assert.doesNotMatch(run.stderr,/SCRIPT ERROR|ERROR:/)
 const rows=run.stdout.split('\n').filter(s=>s.startsWith('TAPE ')).map(s=>JSON.parse(s.slice(5)))
 assert.equal(rows.length,samples.length)
 for(let i=0;i<rows.length;i++)assert.deepEqual(rows[i],[samples[i],expected[i]])
 console.log('Godot and browser matched every recording and each seek.')
}
console.log('Tapes: '+samples.length+' bouts, '+expected.flat().length+' positions, '+invalid.length+
 ' invalid records rejected. No practice or replay could settle a matching cup.')
