// Evaluate every permissible set of three-job return trips on five tool sets.
// The 18 jobs, cuts, prices and ordinary receipt rules come from the game.
'use strict'
const assert=require('node:assert/strict')
const Yard=require('../../web/yard.js')
const plans=require('../../tests/routes.json')
const {r,play,solve,menu,round}=require('../contracts/balance.cjs')
const sets=[
 {name:'Starter',levels:[0,0,0]},
 {name:'Laser',levels:[1,0,0]},
 {name:'Laser + sorter',levels:[1,0,1]},
 {name:'Twin laser + sorter',levels:[2,0,1]},
 {name:'Max, solved',levels:[2,2,2],best:true}
]
const names=new Yard({seed:74}).manifests
const sum=items=>items.reduce((n,v)=>n+v,0)
function replay(kit,dispatch){
 const y=new Yard({seed:74,expansion:3,levels:kit.levels,unlocked:17,
  installed:Array(6).fill(true),cleared:Array(18).fill(true)})
 const rows=[]
 for(let k=0;k<18;k++){
  if(dispatch&&k%3===0)assert(y.start_trip(k/3))
  const i=dispatch?y.trip_job():k
  const p=plans[i],before=y.cash
  r.reset(i,...kit.levels)
  const result=kit.best?solve(p,kit.levels):play(p.order,p.flips,p.pulse,true)
  assert(result?.won&&y.finish(r)&&!y.finish(r)&&y.resolve(false))
  rows[i]={pay:y.cash-before,count:r.caught.length,seconds:round(result.seconds+menu/2)}
 }
 assert.equal(y.crews_home(),dispatch?6:0)
 return rows
}
const results=sets.map(kit=>{
 const rows=replay(kit,true)
 assert.deepEqual(rows,replay(kit,false),'Changed haul for '+kit.name)
 return rows
})
const totals=results.map(rows=>['pay','count','seconds'].map(key=>sum(rows.map(r=>r[key]))))
const groups=Array.from({length:6},()=>[])
for(let a=0;a<6;a++)for(let b=6;b<12;b++)for(let c=12;c<18;c++){
 const jobs=[a,b,c]
 const distinct=key=>new Set(jobs.map(i=>r.jobs[i][key])).size
 if(distinct('needed')<3||distinct('relic')<3||distinct('deck')<2)continue
 const values=results.map(rows=>['pay','count','seconds'].map(key=>sum(jobs.map(i=>rows[i][key]))))
 const errors=values.map((v,k)=>v.map((n,j)=>Math.abs(6*n/totals[k][j]-1)))
 // Minimize the worst deviation from a kit's average payout first. Break
 // ties with total variation in cash, physical catches and modeled time.
 const peak=Math.max(...errors.map(t=>t[0]))
 const total=sum(errors.map(sum))
 groups[a].push({jobs,peak,total,values})
}
let count=0,best
function assign(index,used,cards){
 if(index===6){
  count++
  const peak=Math.max(...cards.map(c=>c.peak)),total=sum(cards.map(c=>c.total))
  if(!best||peak<best.peak||peak===best.peak&&total<best.total)best={peak,total,cards}
  return
 }
 for(const card of groups[index]){
  const [,b,c]=card.jobs,mask=(1<<b)|(1<<c)
  if(!(used&mask))assign(index+1,used|mask,cards.concat(card))
 }
}
assign(0,0,[])
const overview=sets.map(({name},k)=>{
 const pay=best.cards.map(card=>card.values[k][0])
 return {name,all:totals[k][0],min:Math.min(...pay),max:Math.max(...pay),
  physical:totals[k][1],seconds:round(totals[k][2])}
})
const cards=best.cards.map((card,i)=>({crew:names[i].crew,route:card.jobs.map(n=>n+1).join(' / '),
 ...Object.fromEntries(sets.map((s,k)=>[s.name,card.values[k][0]]))}))
const peakPct=round(best.peak*100)
if(process.argv.includes('--check')){
 assert.equal(count,640)
 assert.deepEqual(best.cards.map(c=>c.jobs),names.map(t=>t.jobs))
 assert.equal(peakPct,5.15)
 assert.deepEqual(overview.map(r=>r.all),[12320,13695,14700,15490,15595])
}
if(process.argv.includes('--json'))console.log(JSON.stringify({count,peakPct,overview,cards},null,2))
else{
 console.log(count,'possible partitions. Maximum card payout deviation',peakPct+'%.')
 console.table(overview)
 console.table(cards)
}
