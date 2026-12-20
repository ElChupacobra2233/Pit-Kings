// node tests/pairs.cjs [--web | --pack path]. Frozen archives come from afab5a0.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const Pit=require('../web/pit.js'),Tape=require('../web/tape.js'),Yard=require('../web/yard.js')
const Sponsors=require('../web/sponsors.js'),Transfer=require('../web/transfer.js')
const archive=require('./pairs_v1.json'),copy=o=>JSON.parse(JSON.stringify(o))
const p=new Pit(),fits=Array.from({length:2401},(_,k)=>[1,7,49,343].map(d=>Math.floor(k/d)%7))
const profile={seed:74,cups:[1,1,1],rack:Array.from({length:4},()=>Array(7).fill(true)),cash:200}
const y=new Yard(profile),s=new Sponsors(),moves=[],rows=[],selection=[]
const digits=str=>[...str].map(Number)
const pack=q=>[q.enabled,q.counter,q.trait,q.absorbed,q.refund,q.damage,q.taken,q.joint,q.charge,q.broken,q.condition]
const frame=p=>copy([p.rules,p.trait_family,p.hp,p.foe,p.turn,p.intent,p.target,p.energy,p.durability,
 p.severed,p.condition,p.player_stats,p.enemy_stats,p.last,p.done,p.won,p._wear])
function previews(p){
 const before=frame(p),all=[]
 for(const slot of [1,2,3])for(let a=0;a<4;a++){
  const q=p.preview(a,slot)
  assert.equal(q.enabled,p.can_act(a)&&(slot===1||p.severed===-1))
  if(slot===p.target)assert.deepEqual(q,p.preview(a))
  all.push(pack(q))
 }
 assert.deepEqual(frame(p),before,'A preview cannot spend charge, select, wear or break a part')
 return all
}
for(const bad of [null,{},'0000',[0,0,0],[0,0,0,true],[1,2,3,7]])assert.equal(p.pair(bad).family,-1)
assert(p.start(1,1,digits('0123'),2))
for(const bad of [0,3,-1,1.5,'2',true,null,{}]){
 assert(!p.start(0,0,digits('0000'),bad)&&p.cup===1&&p.rules===2)
 assert(!Tape.practice(0,0,digits('0000'),bad)&&!s.start(y,0,0,bad))
}
for(const bad of [-1,4,1.5,'2',true,null,{}])assert(!p.preview(bad).enabled&&!p.preview(0,bad).enabled)
for(const fit of fits){
 // Independent oracle. Order duplicates by the position of their first slot.
 const f=fit.find((v,i)=>v<4&&fit.lastIndexOf(v)>i)??-1
 const sockets=f===-1?[]:fit.flatMap((v,i)=>v===f?[i]:[]).slice(0,2)
 const pair=p.pair(fit)
 assert.equal(pair.family,f)
 assert.deepEqual(pair.slots,sockets)
 assert.equal(pair.name,p.families[f]??'')
 assert.equal(!!pair.description,f!==-1)
 assert(p.start(0,0,fit,2)&&p.trait_family===f)
 selection.push([f,...sockets])
 assert(p.start(0,0,fit)&&p.rules===1&&p.trait_family===-1,'No implicit opt-in')
}
assert.equal(selection.filter(r=>r[0]!==-1).length,928)
for(const d of archive){
 const old=Tape.seek(d,d.moves.length)
 assert(old?.settled&&old.done&&old.rules===1&&old.trait_family===-1)
 assert.deepEqual(Tape.validate(d),d)
 assert(!Tape.seek({...d,v:2},0))
}
const triggers=[0,0,0,0]
function trace(r,choose,sponsor=false){
 const t=new Tape(),states=[],fit=r.parts
 assert(t.start(r,3,'PIT 2'))
 while(!r.done&&r.turn<Tape.MAX_TURNS){
  const [slot,a]=choose(r)
  states.push(previews(r))
  const q=r.preview(a,slot),hp=r.hp,foe=r.foe,last=r.last
  assert(q.enabled&&r.aim(slot)&&r.act(a)&&t.record(r))
  if(sponsor)assert(s.record(r))
  const l=r.last
  assert.deepEqual(pack(q),[true,l.counter,l.trait,l.absorbed,l.refund,foe-r.foe,hp-r.hp,
   l.joint_damage,r.energy,l.broken,r.condition])
  if(l.trait>=0){
   triggers[l.trait]++
   assert.equal(l.trait,r.trait_family)
   if(l.trait===3)assert(last.broken===3&&a===3&&l.refund===1&&r.energy===1)
   else assert(l.counter&&l.absorbed>0&&l.absorbed<=[6,4,7][l.trait])
  }
 }
 assert(r.done&&!r.preview(0).enabled)
 const d=t.dump()
 assert.equal(d.v,2)
 assert(!Tape.seek({...d,v:1},0))
 assert.deepEqual(frame(Tape.seek(d,d.moves.length)),frame(r))
 assert(!y.resolve_bout(Tape.seek(d,d.moves.length)))
 if(sponsor)assert(s.finish(y,r)&&!s.finish(y,r))
 rows.push([r.pair(fit),states,frame(r),d])
 moves.push({tape:d,sponsor})
}
// Take the refund, deliberately let it expire, bank with Atlas, try a trade
// and an early burst, then exercise unmatched, boss-only and mixed rigs.
const scenarios=[['3010',2],['1431',2],['2211',3],['3013',3],['3013',3],['0330',3],['4040',2],['6655',3],['0123',2]]
for(let i=0;i<9;i++)for(const [mode,[code,slot]] of scenarios.entries()){
 const r=Tape.practice(Math.floor(i/3),i%3,digits(code),2)
 trace(r,p=>{
  const aim=p.severed<0?slot:1
  if(mode===5&&p.turn===0)return [aim,p.intent]
  if(mode===6&&p.energy===3)return [aim,3]
  const delay=mode===2||mode===4&&p.last.broken===3
  return [aim,p.energy===3&&p.severed!==-1&&!delay?3:(p.intent+2)%3]
 })
}
const clean=[
 ['3010',[2,2,2],['134314','312432','2134234']],
 ['3013',[3,3,3],['1134314','324234','2341143']],
 ['2211',[2,3,3],['31324134314','1324114214','3214324124']]
]
for(const [c,[id,targets,keys]] of clean.entries()){
 digits(id).forEach((f,i)=>assert(y.mount(i,f)))
 const before=y.dump()
 for(let b=0;b<3;b++)trace(s.start(y,c,b,2),p=>[p.severed<0?targets[b]:1,+keys[b][p.turn]-1],true)
 assert.deepEqual(y.dump(),before)
}
assert(triggers.every(Boolean)&&s.dump().every(Boolean))
assert.equal(rows.at(-1)[2][2],5,'Five HP finish')
const mixed={version:6,job:0,banked:0,best:false,discovery:false,muted:false,reduced:true,
 yard:y.dump(),stamps:s.dump(),pinnedBout:archive[0],lastBout:moves.at(-4).tape}
const wire=Transfer.encode(mixed)
assert(wire&&Transfer.encode(Transfer.decode(wire))===wire)
const corrupt=copy(mixed);corrupt.lastBout.v=1
assert.equal(Transfer.encode(corrupt),'')
if(!process.argv.includes('--web')){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pit-pairs-'))
 try{
  const file=path.join(folder,'cases.json')
  fs.writeFileSync(file,JSON.stringify({profile,archive,moves,wire,bad:Transfer._wire(corrupt)}))
  const packIndex=process.argv.indexOf('--pack')
  const args=packIndex<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[packIndex+1])]
  const run=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/pairs.gd'),'--',file],
   {encoding:'utf8',timeout:90000,maxBuffer:8*1024*1024})
  if(run.error)throw run.error
  assert.equal(run.status,0,run.stderr)
  assert.doesNotMatch(run.stderr,/SCRIPT ERROR|ERROR:/)
  const actual=run.stdout.split('\n').filter(s=>s.startsWith('PAIR ')).map(s=>JSON.parse(s.slice(5)))
  assert.equal(actual.length,rows.length+2)
  assert.deepEqual(actual.shift(),selection)
  const reverse=Transfer.decode(actual.pop())
  assert.deepEqual(reverse,{...mixed,lastBout:mixed.pinnedBout,pinnedBout:mixed.lastBout})
  rows.forEach((r,i)=>assert.deepEqual(actual[i],r,'Mismatched bout '+i))
  console.log('Godot and browser agreed on every preview, rule, pair, KO and mixed-version transfer.')
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
console.log('Pairs: 2,401 builds, '+rows.length+' bouts, '+rows.reduce((n,r)=>n+r[1].length*12,0)+
 ' move previews, 9 stamps and '+archive.length+' pre-update recordings passed.')
