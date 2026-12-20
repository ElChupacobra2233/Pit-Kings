// Node-only economy experiment. All saves and balances stay in memory.
'use strict'
const assert=require('node:assert/strict')
const Yard=require('../../web/yard.js')
const Rig=require('../../web/rig.js')
const Pit=require('../../web/pit.js')
const jobs=require('../../tests/routes.json')
const duels=require('../../tests/duels.json')
const check=process.argv.includes('--check')
const instant=process.argv.includes('--instant')
const gap=instant?0:36,menu=instant?0:1.5
const rest=[3,2,1,4,0,5] // Motor, head, arms, claws
const r=new Rig(),pit=new Pit()
const round=n=>Math.round(n*100)/100
const sum=(rows,key)=>rows.reduce((v,row)=>v+row[key],0)
function reload(y){
 const save=y.dump()
 y.restore(JSON.parse(JSON.stringify(save)))
 assert.deepEqual(y.dump(),save)
}
function summary(label,rows,key='pay'){
 const pay=sum(rows,key),seconds=round(sum(rows,'seconds'))
 return {label,attempts:rows.length,pay,seconds,perMinute:Math.round(60*pay/seconds)}
}

// Measure until the native result panel. The end tick consumes the first
// frame of its display delay. A jackpot timer can outlive the usual 0.5 s.
function play(order,flips,pulse=[],separate=false){
 let ticks=0,burst=0,cuts=0
 function step(){
  r.step(1/120)
  ticks++
  if(!burst&&r.jackpot)burst=ticks
 }
 for(const side of flips)assert(r.toggle(side))
 for(const id of order.concat(rest)){
  if(r.done||!r.cuts)break
  if(!r.cut(id))continue
  let t=0
  if(cuts===pulse[0]){
   while(t<pulse[1]&&!r.done){step();t++}
   if(!r.pulse(pulse[2]))return null
  }
  cuts++
  while(!r.done&&(t<gap||(separate&&r.balls.length))){step();t++}
 }
 for(let i=0;i<900&&!r.done;i++)step()
 if(!r.done)return null
 const duration=Math.max(ticks+59,burst?burst+269:0)/120
 return {won:r.won,score:r.score,seconds:round(duration+menu+gap*flips.length/120)}
}

// Try the regression route with each bumper setting, optional recorded
// pulse and two cut cadences. Settle only the chosen route, once.
function solve(recipe,tools){
 const job=r.job
 function attempt(args){
  r.reset(job,...tools)
  return play(...args)
 }
 let best
 for(const separate of [false,true])for(const flips of [[],[0],[1],[0,1]]){
  for(const pulse of recipe.pulse?.length?[recipe.pulse,[]]:[[]]){
   const args=[recipe.order,flips,pulse,separate],row=attempt(args)
   if(!row?.won)continue
   if(!best||row.score>best.score||row.score===best.score&&row.seconds<best.seconds)best={...row,args}
  }
 }
 assert(best,'No tested winning route for '+r.jobs[job].name)
 return attempt(best.args)
}
function bank(y){
 assert.equal(y.finish(r),r.won)
 assert(!y.finish(r),'Duplicate payout')
}
function story(y){
 return jobs.map((recipe,i)=>{
  r.reset(i,...y.levels)
  const before=y.cash,label=r.jobs[i].name
  const row=solve(recipe,y.levels)
  bank(y)
  reload(y)
  assert(y.resolve(!y.installed[y.pending]))
  assert(!y.resolve(false))
  reload(y)
  return {label,pay:y.cash-before,seconds:row.seconds+menu/2}
 })
}
function contract(y,i){
 const tools=y.loadout()
 assert(r.battle_reset(i,...tools,y.wins[i]))
 const board=r.jobs[18].board||1
 const recipe=board===1?duels[i]:{order:[r.jobs[18].fuse]}
 const row=solve(recipe,tools)
 bank(y)
 const pay=y.paid,half=Math.ceil(row.score/2)+y.premium
 reload(y)
 return {label:y.contracts[i].name,board,pay,half,seconds:row.seconds}
}
const sweep=y=>duels.map((_,i)=>contract(y,i))
function overdrive(label,levels,expansion,mod=-1){
 const y=new Yard({seed:74,levels,expansion,mod,built:Array(6).fill(true),wins:Array(6).fill(1)})
 const attempts=[]
 for(let n=0;n<256;n++){
  r.rush_reset(y.seed,y.rank,y.expansion,...y.loadout())
  const row=play([r.jobs[18].fuse],[])
  assert(row)
  bank(y)
  attempts.push({...row,pay:y.paid})
 }
 return {...summary(label,attempts),wins:attempts.filter(a=>a.won).length,jackpots:y.pots}
}
function cup(y,index,salvage=false){
 const before=y.cash
 assert(y.enter(index))
 let turns=0
 for(let b=0;b<3;b++){
  reload(y)
  assert(pit.start(index,b,y.fit))
  if(salvage)assert(pit.aim([[2,3,2],[2,2,2],[3,2,2]][index][b]))
  while(!pit.done&&pit.turn<64){
   const burst=pit.energy===3&&(!salvage||pit.severed>0)
   assert(pit.act(burst?3:(pit.intent+2)%3))
  }
  turns+=pit.turn
  assert(pit.done&&pit.won&&y.resolve_bout(pit))
  reload(y)
  assert(!y.resolve_bout(pit))
 }
 const items=y.spares.slice()
 if(salvage)for(const item of items)assert(y.repair(item.id)&&y.sell(item.id))
 const trade=salvage?menu+gap*(3+2*items.length)/120:0
 const seconds=round((125+gap)*turns/120+3*menu+trade)
 const build=y.fit[0]===0?'Miner':'Boss build'
 return summary(build+' · '+pit.cups[index].name+(salvage?' + sales':''),[{pay:y.cash-before,seconds}])
}
function purchases(y){
 assert(y.complete())
 const gross=y.cash
 for(let i=0;i<3;i++){
  assert(y.buy(i)&&y.buy(i)&&y.expand())
  reload(y)
 }
 for(let i=0;i<6;i++){
  assert(y.forge(i))
  reload(y)
 }
 return {gross,spent:gross-y.cash,left:y.cash}
}

// Shared deterministic physics and payout solver for local experiments.
module.exports={r,play,solve,cup,menu,round}
if(require.main===module){
const y=new Yard({seed:74})
story(y)
const firstStory=y.cash,storyRows=story(new Yard(y.dump()))
const first=sweep(y),firstWin=summary('First wins',first)
const cups=[cup(y,0),cup(y,1)]
const budget=purchases(y)
const rack=Array.from({length:4},()=>Array(7).fill(true))
const elite={seed:74,rack,fit:[4,6,6,6]}
for(const late of [false,true]){
 const profile=late?elite:{seed:74,rack}
 for(const sell of [false,true]){
  if(!late&&!sell)continue
  const entrants=new Yard(profile)
  for(let i=0;i<(late?3:2);i++){
   cups.push(cup(entrants,i,sell))
  }
 }
}

// Start from six cleared contracts with no live offers. Actual posts from
// the career above do not apply to this independent unposted comparison.
const won={seed:74,wins:Array(6).fill(1)}
const starter=new Yard(won)
const late=new Yard({...won,levels:[2,2,2],built:Array(6).fill(true),mod:5})
const repeat=y=>[...sweep(y),...sweep(y),...sweep(y)]
const base=repeat(starter),upgraded=repeat(late)
// Starting after one clear cycles rivals through boards 2, 3, then 1.
const fixed=base.slice(-duels.length)
assert(fixed.every(row=>row.board===1))
const repeats=first.map(row=>summary(row.label,base.filter(x=>x.label===row.label)))
const policy=[
 summary('All bounties, fixed boards',first),
 summary('No offers, fixed boards',fixed),
 summary('Half salvage, fixed boards',fixed,'half'),
 summary('No offers, rotating boards',base),
 summary('Max tools and Vault Drive, rotating boards',upgraded)
]
const replay=summary('Campaign replay, all relics sold',storyRows)
const top=storyRows.map(row=>summary(row.label,[row])).sort((a,b)=>b.perMinute-a.perMinute)[0]
const rush=[overdrive('Starter',[0,0,0],0),overdrive('Mid',[1,0,1],1),overdrive('Max + Vault',[2,2,2],3,5)]
// Count a sponsored win only after completing its matching cup. Play three
// pairs so all boards contribute. Both fighters use starter cutting tools.
const pairs=[0,1,2].map(i=>{
 const career=new Yard({...won,...(i===2?elite:{}),cups:[1,1,1]})
 const rows=[]
 for(let n=0;n<3;n++){
  const prize=cup(career,i)
  assert.equal(career.bounty(i+3),career.contracts[i+3].bounty)
  const duel=contract(career,i+3)
  assert.equal(career.bounty(i+3),0)
  rows.push({label:prize.label+' + '+duel.label,pay:prize.pay+duel.pay,seconds:prize.seconds+duel.seconds})
 }
 assert.equal(career.cash,sum(rows,'pay'))
 return summary(rows[0].label,rows)
})
const result={gapTicks:gap,menuSeconds:menu,firstStory,firstWin,budget,replay,top,policy,repeats,cups,pairs,rush}
if(check){
 assert.equal(firstStory,10790)
 assert.equal(firstWin.pay,6335)
 assert.deepEqual(first.map(x=>x.pay),[690,770,1295,960,1160,1460])
 assert.deepEqual(pairs.map(x=>x.pay),[6445,10980,19380])
 assert.equal(replay.pay,12470)
 assert.deepEqual(budget,{gross:20825,spent:19610,left:1215})
 assert.deepEqual(policy.map(x=>x.pay),[6335,3235,1618,9670,16725])
 assert.equal(policy[0].attempts,6)
 assert.equal(policy[3].attempts,18)
 assert(!starter.cup_bounties.some(Boolean))
 assert(starter.rack.every(row=>row.slice(0,4).every(Boolean)))
 assert.deepEqual(rush.map(x=>x.wins),instant?[202,225,232]:[202,224,235])
}
if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2))
else{
 console.log('Cut/decision gap %d ticks. Menu %ds. First story $%d.',gap,menu,firstStory)
 console.log('Purchases',budget)
 console.table([replay,top,...policy])
 console.table(repeats)
 console.table(cups)
 console.table(pairs)
 console.table(rush)
}
}
