// Run node experiments/sponsors/balance.cjs [--check] [--json] from the repo.
// Explore optional rematch goals with the browser rules. No UI, writes or saves.
'use strict'
const assert=require('node:assert/strict')
const Pit=require('../../web/pit.js')
const Rig=require('../../web/rig.js')
const Yard=require('../../web/yard.js')
const data=require('../../CutForParts/pit.json')
const p=new Pit()
const fits=Array.from({length:7**4},(_,i)=>[1,7,49,343].map(div=>Math.floor(i/div)%7))
const rivals=data.cups.flatMap(c=>c.bouts)
const names=['Mara','Otis','Vera']
const count=(items,test)=>items.filter(test).length
const pct=(a,b)=>b?Math.round(a*1000/b)/10:null
const tier=i=>Math.floor(i/3)
const check=process.argv.includes('--check')

function start(fit,i,hard=false){
 if(!p.start(tier(i),i%3,fit))throw Error('Invalid bout')
 if(hard){
  // Comparison with flat enemy boosts only. start() always rebuilds these stats.
  p.foe+=20;p.enemy_stats.hp+=20;p.enemy_stats.power+=4;p.enemy_stats.guard++
 }
}
function move(target,action){
 if(!p.aim(target)||!p.act(action))throw Error('Invalid route')
}
function eligible(fit,c){
 if(c===0)return count(fit,f=>f===0)>=2
 return count(fit,f=>f>=4)<=(c===1?0:2)
}
function stamp(c){
 if(!p.won||p.condition!==data.joints.clean)return false
 if(c===0)return p.severed===2&&4*p.hp>=3*p.player_stats.hp
 if(c===1)return p.severed===3&&p.turn<=7
 return (p.severed===2||p.severed===3)&&p.last.action===3
}

// A fixed target and a choice of what to do with a full charge. Replace one
// ordinary response with a tie or a losing move for the mistake sensitivity test.
const policies=[[1,'burst'],[2,'burst'],[3,'burst'],[2,'wait'],[3,'wait'],[2,'switch'],[3,'switch']]
function fight(fit,i,[slot,style],hard=false,miss=-1,offset=0){
 start(fit,i,hard)
 let decisions=0
 while(!p.done&&p.turn<64){
  const cut=p.severed!==-1
  const burst=p.energy===3&&(style!=='wait'||cut)
  const aim=cut||(burst&&style==='switch')?1:slot
  let action=3
  if(!burst){
   action=style==='spam'?1:(p.intent+(decisions===miss?offset:2))%3
   decisions++
  }
  move(aim,action)
 }
 assert(p.done)
 return {won:p.won,stamp:stamp(tier(i)),decisions}
}

// Search timing choices without duplicating combat formulas. Replaying a
// prefix from start prevents one branch mutating another's guard or durability.
// Restrict limb hits to correct counters. Spend Overdrive on the body only.
function plan(fit,i,slot){
 const c=tier(i),path=[],best=new Map()
 function search(){
  start(fit,i)
  for(const [t,a] of path)move(t,a)
  if(p.done)return stamp(c)
  if(p.turn>=64||(c===0&&4*p.hp<3*p.player_stats.hp)||(c===1&&p.turn>=7))return false
  // In this search the target is fixed and never wears. At the same turn,
  // enemy HP, charge and joint health, more remaining HP can only help.
  const key=[p.turn,p.foe,p.energy,p.durability[slot]].join('/')
  if(best.get(key)>=p.hp)return false
  best.set(key,p.hp)
  const counter=(p.intent+2)%3,edges=[]
  if(p.can_act(3))edges.push([1,3])
  if(p.severed<0)edges.push([slot,counter])
  edges.push([1,counter])
  for(const edge of edges){
   path.push(edge)
   if(search())return true
   path.pop()
  }
  return false
 }
 return search()
}

function stages(){
 const pools={}
 function remember(name,y){pools[name]=fits.filter(b=>b.every((f,i)=>y.rack[i][f]))}
 const y=new Yard({seed:74}),r=new Rig()
 remember('Starter',y)
 function bank(route){
  for(const flip of route.flips)assert(r.toggle(flip))
  for(const [i,part] of route.order.entries()){
   assert(r.cut(part))
   for(let t=0;t<730&&!r.done;t++){
    if(i===route.pulse[0]&&t===route.pulse[1])assert(r.pulse(route.pulse[2]))
    r.step(1/120)
   }
  }
  assert(y.finish(r))
  if(y.pending!==-1)assert(y.resolve(!y.installed[y.pending]))
 }
 for(const [i,route] of require('../../tests/routes.json').entries()){
  r.reset(i);bank(route)
  if([4,9,10,18].includes(i+1))remember('Job '+(i+1),y)
 }
 assert(y.complete(),'Stock equipment must still finish Iron Valley')
 y.restore({seed:74})
 for(const [i,route] of require('../../tests/duels.json').entries()){
  assert(r.battle_reset(i));bank(route)
  if([1,2,3,6].includes(i+1))remember('Contract '+(i+1),y)
 }
 y.restore({seed:74})
 for(const c of [0,1]){
  for(const target of [2,3]){
   assert(y.enter(c))
   for(let j=0;j<3;j++){
    assert(fight(y.fit,c*3+j,[target,'burst']).won&&y.resolve_bout(p))
   }
  }
  remember('Cup '+(c+1)+' x2',y)
 }
 for(const [name,n] of [['Standard',4],['+Crownjaw',5],['+Stormbell',6],['Full',7]]){
  pools[name]=fits.filter(b=>b.every(f=>f<n))
 }
 pools['Boss only']=fits.filter(b=>b.every(f=>f>=4))
 if(check){
  // Verify each keyboard example is actually buildable on its reference route.
  for(const [pool,id] of [['Starter','3010'],['Cup 1 x2','3013'],['Job 10','2211']]){
   assert(pools[pool].some(b=>b.join('')===id),pool+' must unlock '+id)
  }
 }
 return pools
}

function statsReport(){
 const dominates=(a,b)=>a.every((v,j)=>v>=b[j])&&a.some((v,j)=>v>b[j])
 const stats=fits.map(f=>{const {hp,power,guard}=p.stats(f);return [hp,power,guard]})
 const top=stats.filter(s=>!stats.some(other=>dominates(other,s)))
 const dominated=data.bonuses[0].map((_,slot)=>{
  const list=data.bonuses.map(row=>row[slot])
  return data.families.filter((_,i)=>list.some(b=>dominates(b,list[i])))
 })
 return {distinct:new Set(stats.map(s=>s.join('/'))).size,frontier:top.length,dominated}
}

function audit(fit,i){
 const c=tier(i),legal=eligible(fit,c)
 const basic=policies.map(policy=>fight(fit,i,policy))
 const body=basic[0].won
 let trials=0,losses=0
 if(body)for(let k=0;k<basic[0].decisions;k++)for(const d of [0,1]){
  trials++
  if(!fight(fit,i,policies[0],false,k,d).won)losses++
 }
 const armed=basic[1].won&&!body&&!basic[2].won
 const clawed=basic[2].won&&!body&&!basic[1].won
 const simple=legal&&basic.some(r=>r.stamp)
 return {body,armed,clawed,losses,trials,legal,simple,
  planned:simple||(legal&&[[2],[3],[2,3]][c].some(slot=>plan(fit,i,slot))),
  spam:fight(fit,i,[1,'spam']).won,
  normal:basic.some(r=>r.won),hard:policies.some(policy=>fight(fit,i,policy,true).won)}
}
function report(){
 const pools=stages(),fleet=statsReport()
 const fights=fits.map(b=>rivals.map((_,i)=>audit(b,i)))
 const series=new Map(fits.map((b,k)=>[b,names.map((_,c)=>{
  const bouts=fights[k].slice(3*c,3*c+3)
  return Object.fromEntries(['body','spam','normal','hard','legal','simple','planned'].map(key=>[key,bouts.every(r=>r[key])]))
 })]))
 const thresholds={}
 for(const [stage,available] of Object.entries(pools)){
  thresholds[stage]={fits:available.length,cups:names.map((_,c)=>{
   const stats=Object.keys(series.get(available[0])[c])
   return Object.fromEntries(stats.map(k=>[k,count(available,b=>series.get(b)[c][k])]))
  })}
 }
 const mistakes=rivals.map(({name},i)=>{
  const records=fights.map(f=>f[i])
  const total=k=>records.reduce((n,f)=>n+Number(f[k]),0)
  return {name,body:total('body'),spam:total('spam'),armOnly:total('armed'),clawOnly:total('clawed'),
   stamp:total('planned'),losses:total('losses'),trials:total('trials'),lossPct:pct(total('losses'),total('trials'))}
 })
 const overlap=count(fits,b=>series.get(b).every(c=>c.planned))
 const power={}
 for(const fit of pools.Standard){
  const k=p.stats(fit).power
  if(!power[k])power[k]={fits:0,simple:0,planned:0}
  power[k].fits++
  const mara=series.get(fit)[1]
  if(mara.simple)power[k].simple++
  if(mara.planned)power[k].planned++
 }
 return {fleet,thresholds,mistakes,overlap,power}
}

// The digit sequence uses actual player keys, 1 through 4. Once a joint breaks
// the game automatically retargets the body. No special inventory or bonuses.
function verifyRoutes(summary){
 const runs=[
  ['3010',[2,2,2],['134314','312432','2134234']],
  ['3013',[3,3,3],['1134314','324234','2341143']],
  ['2211',[2,3,3],['31324134314','1324114214','3214324124']]
 ]
 for(const [c,[id,slots,keys]] of runs.entries()){
  const fit=[...id].map(Number)
  assert(eligible(fit,c))
  for(let j=0;j<3;j++){
   start(fit,c*3+j)
   assert(p.aim(slots[j]))
   for(const key of keys[j])assert(p.act(Number(key)-1))
   assert(stamp(c),names[c]+' route '+j)
  }
 }
 assert.equal(p.hp,5,'Recheck the documented five-HP finish')
 // A Power 18 fighter can meet Otis's deadline by holding the second burst.
 start([3,0,1,0],5)
 assert(p.aim(3))
 for(const key of '2341124')assert(p.act(Number(key)-1))
 assert(stamp(1))
 const {Starter,Standard,Full}=summary.thresholds
 assert.equal(Starter.cups[0].body,4)
 assert.equal(Starter.cups[1].body,4)
 assert.equal(Starter.cups[2].normal,0)
 assert(Full.cups[0].planned>=200)
 assert(summary.power[18].planned>summary.power[18].simple)
 assert(Standard.cups[1].planned>=100&&Standard.cups[1].planned<Standard.fits)
 assert(Standard.cups[2].planned>0&&Standard.cups[2].planned<=40)
 assert.equal(summary.overlap,0)
}

const summary=report()
if(check)verifyRoutes(summary)
if(process.argv.includes('--json'))console.log(JSON.stringify(summary,null,2))
else{
 console.log('Stat triples:',summary.fleet.distinct,'   Non-dominated fits:',summary.fleet.frontier)
 console.log('Parts outclassed (head/motor/arm/claw):',summary.fleet.dominated.map(a=>a.length).join('/'))
 console.log('Pool             Fits  Main body/any    Mara   Otis   Vera  (planned)')
 for(const [name,{fits:n,cups}] of Object.entries(summary.thresholds)){
  console.log(name.padEnd(15),String(n).padStart(5),[cups[2].body,cups[2].normal].join('/').padStart(14),
   cups.map(c=>String(c.planned).padStart(6)).join(' '))
 }
 console.log('Opponent         Body  Smash   Arm*  Claw*  Stamp   Loss after one wrong response')
 for(const f of summary.mistakes){
  console.log(f.name.padEnd(15),[f.body,f.spam,f.armOnly,f.clawOnly,f.stamp].map(n=>String(n).padStart(5)).join(' '),f.lossPct+'%')
 }
 console.log('* Unique win among body, arm and claw with immediate Overdrive.')
 console.log('Cup                 Normal    Hard   Eligible  Simple  Planned')
 for(const [i,x] of summary.thresholds.Full.cups.entries()){
  console.log(data.cups[i].name.padEnd(17),[x.normal,x.hard,x.legal,x.simple,x.planned].map(n=>String(n).padStart(7)).join(' '))
 }
 console.log('Otis, Power 18 (simple/planned):',summary.power[18].simple+'/'+summary.power[18].planned)
 console.log('Fits meeting all three sponsor series:',summary.overlap)
 if(check)console.log('Starter, campaign, nine rematch routes and diversity checks passed.')
}
