// In-memory pacing study. Run from the repository root with Node.
// Scenarios use recorded inputs, explicit mistakes and solved routes. These
// describe simulated sessions. They do not estimate real player behavior.
'use strict'
const assert=require('node:assert/strict')
const Yard=require('../web/yard.js')
const jobs=require('./routes.json'),duels=require('./duels.json')
const {r,play,solve,cup,menu,round}=require('../experiments/contracts/balance.cjs')
const {rush}=require('../experiments/linebench/routes.cjs')
const campaigns=jobs.map((_,i)=>i)
const starter=74,normal=[0,1]
const returns=[1,10,17,2,8,18,3,7,13,4,9,14,5,11,16,6,12,15].map(n=>n-1)
const sum=a=>a.reduce((n,v)=>n+v,0)
const mean=a=>round(sum(a)/a.length)
const steer=(stock,q)=>{
 const p=Math.max(0,q.plate-stock[0]),w=Math.max(0,q.winding-stock[1])
 return p===w?normal:p>w?[0,0]:[1,1]
}
function board(y,campaign,i,style,hint=false){
 const tools=campaign?y.levels:y.loadout()
 const recipe=campaign?jobs[i]:duels[i]
 const reset=()=>{
  if(campaign)r.reset(i,...tools)
  else assert(r.battle_reset(i,...tools,y.wins[i]))
 }
 let seconds=0,missed=0
 const own=()=>{
  const row=play(recipe.order,hint?recipe.flips.slice(0,1):[],[],true)
  assert(row)
  return row
 }
 const recorded=()=>{
  const row=play(recipe.order,recipe.flips,recipe.pulse,true)
  assert(row)
  return row
 }
 // Retry omitted assists once with the full recorded sequence. All market
 // boards in this study are first encounters.
 const attempts=style==='optimizer'?[()=>solve(recipe,tools)]:
  style==='mixed'&&(!campaign||i>0&&!y.cleared[i])?[own,recorded]:[recorded]
 for(const attempt of attempts){
  reset()
  const result=attempt()
  seconds+=result.seconds
  const before=y.cash,stock=y.line.stock.slice()
  assert.equal(y.finish(r),r.won)
  assert(!y.finish(r))
  if(!r.won){
   assert.equal(y.cash,before)
   assert.deepEqual(y.line.stock,stock)
   missed++
   continue
  }
  if(campaign){
   assert(y.resolve(!y.installed[y.pending]))
   seconds+=menu/2
  }
  return {missed,seconds,score:r.score,physical:r.caught.length}
 }
 throw new Error('No win on '+style+' '+campaign+' '+i)
}
function career(style,auto,{route=campaigns,gear='none',hint=false,swap=false}={}){
 const y=new Yard({seed:starter})
 const stages=[],stations=[],log=[]
 let attempts=0,cuts=0,full=0,seconds=0,missed=0,visits=0,shifts=0,autoAt=0,made=0
 let market=0,cups=0,firstPass,swaps=0
 const purchases=()=>{
  if(!y.expansion){
   if(!y.expand())return
   stations.push(attempts)
  }
  if(style!=='salvage'||gear!=='none')if(!y.levels[0])y.buy(0)
  if(style!=='salvage'||['line','both'].includes(gear))if(!y.levels[2])y.buy(2)
  if(['twin','both'].includes(gear)&&y.levels[0]===1)y.buy(0)
  if(style==='optimizer'){
   if(y.levels[0]===1)y.buy(0)
   if(y.wins[2]&&!y.built[2])y.forge(2)
  }
  while(y.expand())stations.push(attempts)
  if(style==='mixed'&&!made&&y.fabricate(2,3))made=attempts
  if(swap&&style==='salvage'&&attempts>18&&attempts%3===0&&y.line.stage===2){
   // Hypothetical equal-value remelt upon completing a three-job return.
   const stock=y.line.stock
   const n=stock[0]>stock[1]?0:1
   if(stock[n]>20&&stock[1-n]<20){
    stock[n]--;stock[1-n]++;swaps++
   }
  }
  if(y.restore_stage(y.line.stage))stages.push(attempts)
  if(auto&&y.line.stage===2&&!autoAt){
   assert(y.set_auto('project'));autoAt=attempts;visits++
  }else if(style==='optimizer'&&y.line.stage<3&&y.foreman.mode==='off'){
   const before=y.line.gates.join('')
   steer(y.line.stock,y.project_quote()).forEach((bin,i)=>y.set_gate(i,bin))
   if(y.line.gates.join('')!==before)visits++
  }
 }
 const run=(campaign,i)=>{
  const row=board(y,campaign,i,style,hint)
  seconds+=row.seconds
  missed+=row.missed
  attempts+=1+row.missed
  if(y.expansion){
   shifts++;cuts+=row.physical;full+=y.delivery.full
  }
  if(!campaign)market++
  purchases()
  log.push({attempts,where:(campaign?'Job ':'Market ')+(i+1),stock:y.line.stock.join('/'),cash:y.cash,
   stage:y.line.stage,expansion:y.expansion,auto:y.foreman.mode,full})
 }
 const series=(i,trade)=>{
  const before=y.line.stock.slice()
  seconds+=cup(y,i,trade).seconds;cups++
  assert.deepEqual(y.line.stock,before)
  if(!i)assert(y.mount(3,3))
  purchases()
 }
 for(const i of campaigns){
  run(true,i)
  if(style==='salvage')continue
  if(!i){
   series(0,true)
   for(const c of style==='optimizer'?[0,3,1,4,2,5]:[0,3])run(false,c)
  }
  if(style==='mixed'){
   if(i===5||i===11){
    run(false,i===5?1:2)
    run(false,i===5?4:5)
   }
  }
  if(i===8)series(1,false)
 }
 assert(y.complete())
 firstPass={cash:y.cash,stages:y.line.stage,attempts,stock:y.line.stock.join('/')}
 let replays=0
 while(y.line.stage<3&&replays<36){
  run(true,route[replays%route.length]);replays++
 }
 assert.equal(y.line.stage,3)
 if(process.argv.includes('--trace')&&gear==='none'&&!hint&&route===campaigns)console.table(log)
 return {style,auto,gear,swaps,stations:stations.join('/'),stages:stages.join('/'),missed,attempts,shifts,market,cups,
  orders:made,visits,replays,cuts,full,cash:y.cash,seconds:round(seconds),firstPass}
}
// Compare the final project and two missing boss sockets against identical
// Overdrive starts. Normal shifts cannot fill the requested boss sockets.
function late(load,goal,mode){
 let seed=starter
 const counts=[]
 for(let index=0;index<32;index++){
  const levels=load==='max'?[2,2,2]:[0,0,0]
  const y=new Yard({seed,expansion:3,levels,mod:load==='max'?5:-1,
    line:{stage:2},wins:Array(6).fill(1),built:Array(6).fill(true)})
  seed=(seed*482801+36)%20000000+1
  const part=goal==='arm'?[2,4]:goal==='motor'?[1,5]:null
  const quote=()=>part?y.recipe(...part):y.project_quote()
  if(mode==='auto')assert(part?y.set_auto('part',...part):y.set_auto('project'))
  let attempts=0,cash=0
  while(!quote().ready&&attempts<48){
   if(mode==='steer')steer(y.line.stock,quote()).forEach((bin,i)=>y.set_gate(i,bin))
   cash+=rush(y).pay;attempts++
   assert.equal(y.cash,cash)
  }
  const q=quote()
  assert(q.ready)
  assert(part?y.fabricate(...part):y.restore_stage(2))
  assert.equal(y.cash,cash-q.cost)
  if(mode==='auto')assert.equal(y.foreman.mode,'balance')
  counts.push(attempts)
 }
 return {load,goal,mode,mean:mean(counts),worst:Math.max(...counts)}
}
function run(){
 const group=f=>[f(false),f(true)]
 const careers=['salvage','mixed','optimizer'].flatMap(style=>group(auto=>career(style,auto)))
 const hints=group(auto=>career('mixed',auto,{hint:true}))
 const gear=['none','laser','line','twin','both'].flatMap(t=>group(auto=>{
  const options={gear:t,route:returns}
  const a=career('salvage',auto,{gear:t})
  const b=career('salvage',auto,options),c=career('salvage',auto,{...options,swap:true})
  return {gear:t,auto,linear:a.replays,trip:b.replays,remelt:c.replays,stock:a.firstPass.stock,
   cashAt18:a.firstPass.cash,finalCash:a.cash}
 }))
 const lateOrders=['starter','max'].flatMap(load=>['arm','motor','airlift'].flatMap(goal=>
   ['default','steer','auto'].map(mode=>late(load,goal,mode))))
 if(process.argv.includes('--check')){
  assert.deepEqual(careers.map(r=>r.stages),['9/17/29','9/17/28','14/18/36','14/18/34','4/8/17','4/8/17'])
  assert.deepEqual(careers.map(r=>r.visits),[0,1,0,1,8,4])
  assert.deepEqual(careers.map(r=>r.firstPass.cash),[1340,1340,9104,9104,8039,8039])
  assert.deepEqual(hints.map(r=>r.missed),[5,5])
  assert.deepEqual(gear.map(r=>r.linear),[11,10,7,6,5,4,6,5,5,5])
  assert.equal(gear.filter(r=>r.remelt<r.trip).length,1)
 }
 if(process.argv.includes('--json'))console.log(JSON.stringify({careers,hints,gear,lateOrders},null,2))
 else{
  console.table([...careers,...hints].map(({firstPass,...r})=>r))
  console.table(gear);console.table(lateOrders)
 }
}
if(require.main===module)run()
module.exports={career,board}
