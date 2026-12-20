'use strict'
// Replay current route fixtures at the same cadence as the Night Market study.
const assert=require('node:assert/strict')
const Yard=require('../../web/yard.js')
const {cup,round}=require('../contracts/balance.cjs')
const {loads,bench,job,contract,rush,total}=require('./routes.cjs')
const Fabrication=require('../../web/fabrication.js')
const db=require('../../CutForParts/economy.json').fabrication
const capacities=db.capacity
const standard=db.materials.map(parts=>[...parts,db.cost])
const boss=standard.map(cost=>cost.map(n=>n*db.boss_scale))
const project=db.stages.map(part=>[part.plate,part.winding,part.cost])
const covers=(stock,recipe)=>stock[0]>=recipe[0]&&stock[1]>=recipe[1]
const names={H:'Head',M:'Motor',A:'Arm',C:'Claw'}
function sort(stock,gates,shift,limit){
 const caught=Array.from(shift,s=>names[s])
 const {gain}=Fabrication.route(caught,{stock,gates},limit)
 return stock.map((n,i)=>n+gain[i])
}
const balanced=[0,1],allGates=[[0,0],[0,1],[1,0],[1,1]]
const trials=256
const ratio=(x,n)=>Math.round(100*x/n)
function guide(stock,recipe){
 const need=recipe.slice(0,2).map((v,i)=>Math.max(0,v-stock[i]))
 if(need[0]===need[1])return balanced
 return need[0]>need[1]?[0,0]:[1,1]
}
function source(load,mode,rows){
 const wins=rows.filter(r=>r.won).length,seconds=total(rows,'seconds')
 const physical=total(rows,r=>r.shift.length),ids=total(rows,'ids')
 const mixed=total(rows,r=>r.shift.replace(/[AM]/g,'').length)
 const partialMiss=rows.filter(row=>!row.won&&row.score>0).length
 return {load,mode,wins,partialMiss,flat:3*wins,ids,duplicate:ids-total(rows,'fresh'),physical,
  mixedPct:ratio(mixed,physical),perMinute:round(60*physical/seconds),cash:total(rows,'pay')}
}
// Independent starts on a repeating campaign/contract rotation. Overdrive
// starts exclude the last 16 attempts, so they never wrap the seed sequence.
// A solver with perfect foreknowledge gives a lower bound on shifts required.
function race(rows,start,recipe,limit){
 let base=[0,0],focused=[0,0],frontier=[[0,0]],first=0,smart=0,best=0
 for(let step=1;step<=16;step++){
  const {shift}=rows[(start+step-1)%rows.length]
  if(!shift)continue
  if(!first){
   base=sort(base,balanced,shift,limit)
   if(covers(base,recipe))first=step
  }
  if(!smart){
   focused=sort(focused,guide(focused,recipe),shift,limit)
   if(covers(focused,recipe))smart=step
  }
  if(!best){
   const next=new Map()
   for(const stock of frontier)for(const gates of allGates){
    const bins=sort(stock,gates,shift,limit)
    if(covers(bins,recipe))best=step
    next.set(bins.join(','),bins)
   }
   frontier=next.values()
  }
  if(first&&smart&&best)return {first,smart,best}
 }
 throw new Error('Extend the test horizon')
}
function races(load,mode,rows,slot){
 const n=mode==='overdrive'?rows.length-16:rows.length
 const runs=Array.from({length:n},(_,i)=>race(rows,i,standard[slot],capacities[loads[load].expansion]))
 const mean=k=>round(total(runs,k)/n)
 const pct=f=>ratio(runs.filter(f).length,n)
 const ordered=runs.map(r=>r.smart).sort((a,b)=>a-b)
 return {load,mode,recipe:['Head','Motor','Arm','Claw'][slot],n,default:mean('first'),guided:mean('smart'),
  oracle:mean('best'),p90:ordered[Math.ceil(.90*n)-1],fasterPct:pct(r=>r.smart<r.first),
  slowerPct:pct(r=>r.smart>r.first),optimalPct:pct(r=>r.smart===r.best)}
}
function choices(load,rank,focus){
 const y=new Yard({seed:74,...loads[load],wins:Array(6).fill(1),built:Array(6).fill(true)})
 const rows=Array.from({length:trials},()=>rush(y,focus,rank))
 const r=source(load,'rush',rows)
 return {load,rank:rank??'live',focus:focus?'fuse':'motor',wins:r.wins,partialMiss:r.partialMiss,
  physical:r.physical,perMinute:r.perMinute,cash:r.cash}
}
function farm(load,{campaign,contracts}){
 const best=items=>items.sort((a,b)=>b.rate-a.rate)[0]
 const rate=rows=>round(60*total(rows,r=>r.shift.length)/total(rows,'seconds'))
 const story=best(campaign.map(r=>({name:r.name,rate:rate([r])})))
 const fights=Array.from({length:6},(_,i)=>contracts.filter(r=>r.idx===i))
 const target=best(fights.map(rows=>({name:rows[0].name,rate:rate(rows)})))
 return {load,story:story.name,storyRate:story.rate,market:target.name,marketRate:target.rate}
}
// Changing a pair of gates is free. The player can leave both alone.
const targets={
 arm:{slot:2,family:3,cost:standard[2]},
 head:{slot:0,family:4,cost:boss[0]}
}
function stations(y,policy,request){
 const stages=[],stores=[],upgrades=[],made=[]
 let shifts=0,offcuts=0,full=0,changes=0,last
 const trace=[]
 function visit(row,toolPriority){
  const action=[]
  if(row&&y.expansion){
   shifts++;offcuts+=row.shift.length;full+=y.delivery.full||0
  }
  if(!y.expansion){
   assert(y.expand())
   stores.push(shifts)
  }
  if(toolPriority){
   for(const i of [0,2])if(!y.levels[i]&&y.buy(i)){
    action.push('tool '+i);upgrades.push(shifts)
   }
  }
  while(y.expand()){stores.push(shifts);action.push('station '+y.expansion)}
  if(request){
   const {slot,family}=request
   if(y.fabricate(slot,family)){
    made.push(shifts);action.push('fabricate '+slot+','+family)
   }
   if(y.rack[slot][family])request=null
  }
  if(!request&&y.restore_stage(y.line.stage)){stages.push(shifts);action.push('project '+y.line.stage)}
  const recipe=request?.cost??project[y.line.stage]
  if(recipe&&(policy==='tune'||policy==='once'&&recipe!==last)){
   const before=y.line.gates.join('')
   guide(y.line.stock,recipe).forEach((bin,i)=>y.set_gate(i,bin))
   if(before!==y.line.gates.join(''))changes++
  }
  last=recipe
  trace.push({shifts,name:row?.name,cash:y.cash,stock:y.line.stock.join('/'),gates:y.line.gates.join(''),action:action.join(', ')})
 }
 function metrics(){
  return {stations:stores.join('/'),toolsAt:upgrades.join('/'),made:made.join('/'),
   stages:stages.join('/'),shifts,offcuts,full,changes}
 }
 return {visit,metrics,trace}
}
function veteran(load,policy){
 const rack=Array.from({length:4},()=>Array(7).fill(true))
 const y=new Yard({seed:74,...loads[load],rack,wins:Array(6).fill(1),built:Array(6).fill(true)})
 const sim=stations(y,policy)
 sim.visit()
 for(let i=0;i<32&&y.line.stage<3;i++)sim.visit(rush(y))
 assert.equal(y.line.stage,3)
 const {stages,shifts,offcuts,full,changes}=sim.metrics()
 return {load,plan:policy,stages,shifts,offcuts,full,changes,cash:y.cash}
}
function career(tools,policy,target){
 const y=new Yard({seed:74})
 const sim=stations(y,policy,targets[target])
 let gross=job(y,0).pay+cup(y,0,true).pay
 assert(y.mount(3,3))
 const visit=row=>{
  if(row)gross+=row.pay
  sim.visit(row,tools)
 }
 visit()
 visit(contract(y,0))
 visit(contract(y,3))
 for(let i=1;i<18;i++)visit(job(y,i))
 for(const i of [1,2,4,5])visit(contract(y,i))
 gross+=cup(y,1).pay
 visit()
 assert(y.complete())
 assert.equal(sim.metrics().shifts,23)
 const early={gross,cashAt23:y.cash,stageAt23:y.line.stage}
 for(let step=0;step<24&&y.line.stage<3;step++)visit(rush(y))
 assert.equal(y.line.stage,3)
 if(process.argv.includes('--trace')&&!tools&&policy==='tune'&&target==='head')console.table(sim.trace)
 return {tools:tools?'starter + upgrades':'starter',plan:policy,target,...early,...sim.metrics()}
}
function main(){
 const sources=[],orders=[],speed=[],decisions=[],veterans=[],careers=[]
 for(const load in loads){
  const samples=bench(load)
  for(const [mode,rows] of Object.entries(samples)){
   sources.push(source(load,mode,rows))
   for(const slot of [1,2])orders.push(races(load,mode,rows,slot))
  }
  speed.push(farm(load,samples))
  for(const focus of [false,true]){
   if(['stock','mid','vault'].includes(load))for(const rank of [1,10,undefined])decisions.push(choices(load,rank,focus))
  }
  if(loads[load].expansion===3)for(const policy of ['default','once','tune'])veterans.push(veteran(load,policy))
 }
 for(const tools of [false,true])for(const policy of ['default','once','tune'])for(const t of ['none','arm','head'])careers.push(career(tools,policy,t))
 const result={sources,orders,speed,decisions,veterans,careers}
 if(process.argv.includes('--check')){
  const row=(list,query)=>list.find(r=>Object.keys(query).every(key=>r[key]===query[key]))
  const sample=(load,mode)=>row(sources,{load,mode})
  assert.deepEqual(sources.filter(r=>r.mode==='campaign').map(r=>r.physical),[54,72,81,81,81])
  assert.deepEqual(sources.filter(r=>r.mode==='contracts').map(r=>r.physical),[72,90,99,108,99])
  assert.equal(sample('stock','campaign').cash,10790)
  assert.equal(sample('stock','contracts').cash,9670)
  assert.equal(sample('vault','contracts').cash,16725)
  assert.deepEqual(sources.filter(r=>r.mode==='overdrive').map(r=>r.physical),[822,1141,1262,1262,1377])
  for(const r of orders)assert(r.oracle<=r.default&&r.oracle<=r.guided&&r.p90<=5)
  assert.equal(row(orders,{load:'stock',mode:'overdrive',recipe:'Motor'}).guided,3.86)
  assert.equal(row(veterans,{load:'vault',plan:'tune'}).stages,'3/7/16')
  assert.equal(row(careers,{tools:'starter',plan:'default',target:'none'}).stages,'5/14/23')
  assert.equal(row(careers,{tools:'starter',plan:'tune',target:'head'}).made,'6')
  assert.equal(row(careers,{tools:'starter + upgrades',plan:'tune',target:'head'}).made,'')
  assert(careers.every(r=>r.gross===(r.tools==='starter'?20959:23719)))
 }
 if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2))
 else if(process.argv.includes('--check'))console.log('Line study passed. 5 kits, 30 order comparisons, 18 careers and 9 fully collected starts.')
 else{
  console.table(sources)
  console.table(orders.filter(r=>r.load==='stock'||r.load==='vault'))
  console.table(decisions.filter(r=>r.rank==='live'))
  console.table(veterans.filter(r=>r.load==='vault'))
  console.table(careers.filter(r=>r.plan!=='once'))
 }
}
main()
