// Compare every clue, route payment and locked transition on both engines.
// node tests/freight.cjs [--web | --pack file.pck]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {spawnSync}=require('node:child_process')
const Yard=require('../web/yard.js'),Pit=require('../web/pit.js'),S=require('../web/transfer.js')
const ops=[],trace=[],p=new Pit()
const y=new Yard({seed:74}),copy=o=>JSON.parse(JSON.stringify(o))
function op(cmd,...args){
 let value=true
 if(cmd==='load')y.restore(args[0])
 else if(cmd==='again')value=y.resolve_bout(p)
 else if(cmd==='win'||cmd==='wrong'||cmd==='lose'){
  assert(p.start(y.tier,y.bout,y.fit,cmd==='wrong'?3-y.rules():y.rules()))
  assert(p.aim(args[0]))
  while(!p.done&&p.turn<45){
   const move=cmd==='lose'?2:p.energy===3&&p.target===1?3:(p.intent+2)%3
   assert(p.act(move))
  }
  assert.equal(p.won,cmd!=='lose')
  value=y.resolve_bout(p)
 }else if(cmd==='retire')y.retire()
 else value=y[cmd](...args)
 ops.push([cmd,...args])
 trace.push(copy([value,y.freight_step(),y.rules(),y.dump(),y.recovery]))
 return value
}
op('load',y.dump())
assert(!op('set_route',1)&&!op('switch_link'))
assert.equal(y.freight_step(),'motor')
const base={...y.dump(),cleared:[true,...Array(17).fill(false)],cash:260}
op('load',base)
assert.equal(y.freight_step(),'claw')
assert(op('enter',0)&&op('win',2))
assert.equal(y.freight_step(),'ratchet')
assert(op('win',3)&&y.rack[3][3]&&!y.viper_win)
assert(!op('again'))
assert.equal(y.freight_step(),'resume')
assert(op('win',1)&&y.cash===1460)
assert.equal(y.freight_step(),'fit')
const fee=y.plans[0].cost
assert(op('mount',3,3)&&y.freight_step()==='race')
assert(op('enter',0)&&!op('wrong',1)&&!y.viper_win)
assert(op('lose',1)&&!y.viper_win)
assert(op('enter',0)&&op('win',2)&&y.viper_win)
assert(!op('again')&&!op('set_route',1)&&!op('switch_link'))
op('retire')
assert.equal(y.freight_step(),'conveyor')
const earned=y.dump()
op('load',{...earned,cash:fee-1})
assert.equal(y.freight_step(),'purse')
op('load',earned)
assert(op('expand')&&y.cash===1460-fee&&y.freight_step()==='signal')
assert(!op('switch_link')&&!op('set_route',3))
assert(op('set_route',1)&&!op('set_route',1)&&y.freight_step()==='depot')
assert(op('mount',0,3)&&op('switch_link')&&y.rules()===2)
op('load',y.dump())
const deck=y.dump()
assert(op('enter',0)&&!op('switch_link')&&!op('set_route',2))
assert(!op('wrong',3)&&op('win',2)&&p.condition===90&&y.recovery.condition===100)
assert.equal(y.spares.at(-1).condition,100)
assert(!op('again'))
op('load',y.dump())
assert(!op('set_route',2)&&!op('switch_link'))
assert(op('win',3)&&op('win',1)&&y.cash===deck.cash+1200)
assert(op('set_route',2)&&y.freight_step()==='pit'&&y.rules()===2)
assert(op('switch_link')&&y.rules()===1)
assert(op('enter',0)&&op('win',2)&&y.recovery.condition===90)
assert(op('win',3)&&op('win',3)&&y.cash===deck.cash+2520)
assert(!op('again'))
const c=y.cash
assert(op('enter',0)&&op('win',3)&&op('win',3)&&op('win',1))
assert.equal(y.cash,c+1200)
const final=y.dump()
op('load',{...final,pending:0})
assert(!op('switch_link')&&!op('set_route',1))
op('load',{...final,expansion:0})
assert(!y.relay_unlocked()&&!y.linked&&y.route===0)
op('load',{...final,cleared:[]})
assert(!y.relay_unlocked()&&y.freight_step()==='motor')
op('load',{...final,rack:[]})
assert(!y.viper_win&&!y.route)
const wires=[]
for(const yard of [deck,final]){
 const profile={version:6,job:0,muted:false,reduced:true,best:false,discovery:false,banked:0,yard}
 const valid=S.encode(profile)
 assert(valid&&S.encode(S.decode(valid))===valid)
 wires.push([valid,true])
 for(const extra of [{viper_win:1},{route:3},{route:0,linked:true},{expansion:0},{linked:1}]){
  const invalid=S._wire({...profile,yard:{...yard,...extra}})
  assert(!S.decode(invalid));wires.push([invalid,false])
 }
}
if(!process.argv.includes('--web')){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pit-freight-'))
 try{
  const file=path.join(folder,'story.json')
  fs.writeFileSync(file,JSON.stringify({ops,wires}))
  const index=process.argv.indexOf('--pack')
  const args=index<0?['--path','CutForParts']:['--main-pack',path.resolve(process.argv[index+1])]
  const r=spawnSync('godot',['--headless',...args,'--script',path.resolve('tests/freight.gd'),'--',file],
   {encoding:'utf8',timeout:30000})
  if(r.error)throw r.error
  assert.equal(r.status,0,r.stderr)
  assert.doesNotMatch(r.stderr,/SCRIPT ERROR|ERROR:/)
  const rows=r.stdout.split('\n').filter(s=>s.startsWith('RAIL ')).map(s=>JSON.parse(s.slice(5)))
  assert.equal(rows.length,trace.length)
  rows.forEach((r,i)=>assert.deepEqual(r,trace[i],i+' '+ops[i][0]))
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
console.log('Freight trail, '+trace.length+' transitions, two routes, mixed rules, protected payments and portable saves passed.')
