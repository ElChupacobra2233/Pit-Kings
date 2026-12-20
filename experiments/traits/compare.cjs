'use strict'
const assert=require('node:assert/strict')
const {Prototype,modes,active,tuning}=require('./abilities.cjs')
const {data,fits,rivals,tier,policies,eligible,start,act,stamp,play,plan}=require('./combat.cjs')
const Yard=require('../../web/yard.js')
const count=(xs,f)=>xs.filter(f).length
const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0)
const standard=fit=>fit.every(f=>f<4)
const starter=new Yard({seed:74}).rack
const room=fit=>fit.every((f,i)=>starter[i][f])
const above=(a,b)=>a.every((v,i)=>v>=b[i])&&a.some((v,i)=>v>b[i])
const points=p=>fits.map(f=>{const s=p.stats(f);return [s.hp,s.power,s.guard]})
function parts(){
 const out=[]
 for(let slot=0;slot<4;slot++)for(let family=0;family<7;family++){
  const better=[]
  for(let g=0;g<7;g++)if(above(data.bonuses[g][slot],data.bonuses[family][slot]))better.push(g)
  out.push({slot,family,better})
 }
 return out
}
function statReport(){
 const stats=points(new Prototype('stock'))
 return {distinct:new Set(stats.map(v=>v.join('/'))).size,
  frontier:count(stats,s=>!stats.some(t=>above(t,s))),
  dominated:parts().filter(p=>p.better.length)}
}
function audit(p,k,i){
 const fit=fits[k],c=tier(i),legal=eligible[k][c],slots=[[2],[3],[2,3]][c]
 const routes=policies.map(pol=>play(p,fit,i,pol))
 const [body,arm,claw]=routes
 const burst=body.win||arm.win||claw.win
 const normal=routes.some(r=>r.win)
 const planned=normal||[2,3].some(t=>plan(p,fit,i,t,'win'))
 const cashOut=burst||planned&&[2,3].some(t=>plan(p,fit,i,t,'win',false))
 const simple=legal&&routes.some(r=>r.stamp)
 const belt=simple||legal&&slots.some(t=>plan(p,fit,i,t))
 const spend=belt&&([1,2,5,6].some(j=>routes[j].stamp)||slots.some(t=>plan(p,fit,i,t,'stamp',false)))
 const spam=[],aimed=[]
 let repeatStamp=false
 for(const style of ['never','burst'])for(let a=0;a<3;a++){
  const repeats=[1,2,3].map(t=>play(p,fit,i,[t,style],a))
  spam.push(repeats[0].win)
  aimed.push(repeats.some(r=>r.win))
  if(legal&&repeats.some(r=>r.stamp))repeatStamp=true
 }
 // Objective vector used only for same-slot dominance. Give no credit for an
 // incomplete cut. Any remaining hp beats a loss. Do not include gear locks.
 const floor=[body.hp,...[2,3].map(t=>Math.max(0,...routes.map(r=>r.clean&&r.cut===t?r.hp:0)))]
 const score=floor.map((hp,j)=>plan(p,fit,i,j+1,'margin',true,hp))
 return {body:body.win,burst,normal,cashOut,planned,armOnly:arm.win&&!body.win&&!claw.win,
  clawOnly:claw.win&&!body.win&&!arm.win,legal,simple,belt,spend,repeat:aimed.some(Boolean),repeatStamp,spam,aimed,score}
}
function fleet(mode,limits=tuning,stock=null){
 const p=new Prototype(mode,limits)
 return fits.map((fit,k)=>{
  // If no trait is active this exact row has already been evaluated.
  if(stock&&!active(mode,fit))return stock[k]
  const fights=rivals.map((_,i)=>audit(p,k,i))
  const cups=[0,1,2].map(c=>{
   const bouts=fights.slice(3*c,3*c+3)
   const ok=Object.fromEntries(['body','burst','normal','cashOut','planned','repeat','repeatStamp','legal','simple','belt','spend']
    .map(key=>[key,bouts.every(r=>r[key])]))
   return {...ok,...Object.fromEntries(['spam','aimed'].map(s=>[s,bouts[0][s].map((_,j)=>bouts.every(r=>r[s][j]))]))}
  })
  return {fit,k,mask:active(mode,fit),fights,cups,score:fights.flatMap(r=>r.score)}
 })
}
function dominance(results){
 // For each ordinary socket, can a strictly stronger replacement maintain
 // every victory and HP margin over all 343 choices of the other three parts?
 const records=[]
 for(const {slot,family,better} of parts().filter(p=>p.family<4&&p.better.length)){
  let best=better.slice(),wins=0,margin=0,witness=null
  for(const {fit,k,score} of results)if(fit[slot]===family){
   const swap=g=>results[k+(g-family)*7**slot]
   const peers=better.map(swap)
   best=best.filter(g=>score.every((v,j)=>v<=swap(g).score[j]))
   for(let j=0;j<score.length;j++){
    const own=score[j]
    if(!own)continue
    const max=Math.max(...peers.map(r=>r.score[j]))
    if(own>max)margin++
    if(max>0)continue
    wins++
    if(!witness)witness=[fit.join(''),rivals[Math.floor(j/3)].name,['body','arm','claw'][j%3],own]
   }
  }
  records.push({slot,family,best,wins,margin,witness})
 }
 return {covered:count(records,r=>r.best.length),unique:count(records,r=>r.wins>0),
  margin:count(records,r=>r.margin>0),witnesses:sum(records,r=>r.wins),records}
}
const pools={starter:room,ordinary:standard,all:()=>true,boss:f=>f.every(v=>v>=4)}
for(const n of [1,2,3])pools['boss'+n]=fit=>count(fit,v=>v>=4)===n
function tally(rows){
 const stats=['body','burst','normal','cashOut','planned','repeat','repeatStamp','legal','simple','spend','belt']
 return [0,1,2].map(c=>Object.fromEntries([...stats.map(s=>[s,count(rows,r=>r.cups[c][s])]),
  ...['spam','aimed'].map(s=>[s,[0,1,2,3,4,5].map(j=>count(rows,r=>r.cups[c][s][j]))])]))
}
function sample(p){
 const routes=[
  ['3010',[2,2,2],['134314','312432','2134234']],
  ['3013',[3,3,3],['1134314','324234','2341143']],
  ['2211',[2,3,3],['31324134314','1324114214','3214324124']]
 ]
 return routes.flatMap(([id,slots,keys],c)=>slots.map((t,b)=>{
  start(p,[...id].map(Number),3*c+b)
  assert(p.aim(t))
  for(const key of keys[b])if(!p.act(+key-1))break
  return [id,stamp(c,p),p.hp,p.turn,keys[b].length]
 }))
}
function summary(mode,rows,stock,limits=tuning){
 const metrics=Object.fromEntries(Object.entries(pools).map(([key,f])=>{
  const selected=rows.filter(r=>f(r.fit))
  return [key,{fits:selected.length,cups:tally(selected)}]
 }))
 const rivalsReport=rivals.map((r,i)=>{
  const bouts=rows.map(b=>b.fights[i])
  return {name:r.name,...Object.fromEntries(['body','burst','normal','cashOut','planned','repeat','repeatStamp','armOnly','clawOnly','simple','spend','belt']
    .map(k=>[k,count(bouts,f=>f[k])])),...Object.fromEntries(['spam','aimed'].map(s=>[s,[0,1,2,3,4,5].map(j=>count(bouts,f=>f[s][j]))]))}
 })
 const changes={}
 for(const s of ['body','normal','planned','cashOut','simple','spend','belt','repeat','repeatStamp']){
  const gained=[],lost=[]
  for(const {fit,k,cups} of rows)for(let c=0;c<3;c++){
   const old=stock[k].cups[c][s],now=cups[c][s]
   if(old!==now)(now?gained:lost).push([fit.join(''),c])
  }
  changes[s]={gained:gained.length,lost:lost.length,firstGain:gained[0],firstLoss:lost[0]}
 }
 const pit=new Prototype('stock')
 const power18=rows.filter(r=>standard(r.fit)&&pit.stats(r.fit).power===18)
 const relevant=rows.filter(r=>standard(r.fit)&&r.cups[2].planned)
 const spread=[0,1,2,3].map(i=>[0,1,2,3].map(f=>count(relevant,r=>r.fit[i]===f)))
 const byFamily=[0,1,2,3].map(f=>{
  const used=rows.filter(r=>r.mask&(1<<f))
  return {family:data.families[f],fits:used.length,
   ordinary:count(used,r=>standard(r.fit)),clears:count(used,r=>standard(r.fit)&&r.cups[2].planned),
   gained:count(used,r=>r.cups[2].planned&&!stock[r.k].cups[2].planned)}
 })
 return {mode,metrics,rivals:rivalsReport,changes,spread,byFamily,dominance:dominance(rows),
  active:count(rows,r=>r.mask),stack:count(rows,r=>r.mask&&(r.mask&(r.mask-1))),
  power18:tally(power18)[1],samples:sample(new Prototype(mode,limits)),allBelts:count(rows,r=>r.cups.every(c=>c.belt))}
}
function examples(){
 // These are playable routes, independent of the search optimizer. The
 // optional live cross-check runs when versioned rules are in the checkout.
 const Pit=require('../../web/pit.js'),p=new Prototype('pair'),live=new Pit()
 const cases=[
  ['3013',5,'C2 C3 B4 B1 B4 B2',69],
  ['0024',8,'A3 A2 B4 A1 A3 A2 B4 B1 B2 B4 B2',3],
  ['4101',8,'A3 A2 B4 A1 A3 A2 B4 B1 B2 B4 B2',2],
  ['2352',8,'A3 A2 B4 A1 A3 B2 B4 B1 B2 B4',1],
  ['3103',8,'C3 C2 B4 B1 C3 B4 B3 B4 B2',4]
 ]
 return cases.map(([id,i,keys,hp])=>{
  const fit=[...id].map(Number)
  start(p,fit,i)
  const current=live.start(tier(i),i%3,fit,2)&&live.rules===2
  for(const [slot,key] of keys.split(' ')){
   const t=' BAC'.indexOf(slot),a=Number(key)-1
   act(p,t,a)
   if(current){
    act(live,t,a)
    for(const k of ['hp','foe','energy','severed','condition'])assert.equal(live[k],p[k])
   }
  }
  assert(p.won&&p.hp===hp&&p.condition===90)
  return {id,rival:rivals[i].name,keys,hp}
 })
}
function check(stats,runs){
 const stock=runs.stock,chosen=runs.pair
 assert.equal(stats.distinct,1148)
 assert.equal(stats.frontier,32)
 assert.equal(stats.dominated.length,15)
 assert.deepEqual(stock.metrics.all.cups.map(c=>c.belt),[233,202,862])
 assert.equal(stock.metrics.all.cups[2].normal,1689)
 assert.equal(stock.metrics.all.cups[2].planned,1759)
 for(const r of Object.values(runs)){
  const all=r.metrics.all.cups
  assert.deepEqual(r.metrics.starter.cups.map(c=>c.planned),[4,4,0])
  assert.deepEqual(r.metrics.boss,stock.metrics.boss)
  assert.deepEqual(all.map(c=>c.spam),stock.metrics.all.cups.map(c=>c.spam))
  assert(all.every(c=>!c.repeatStamp)&&!all[2].repeat)
  assert(!r.changes.planned.lost&&!r.changes.belt.lost)
  assert(r.samples.every(([id,won,hp,turn,len])=>won&&turn===len))
  assert.equal(r.samples.at(-1)[2],5)
 }
 assert.equal(chosen.active,928)
 assert.equal(chosen.stack,0)
 assert.equal(chosen.allBelts,0)
 assert.deepEqual(chosen.metrics.all.cups.map(c=>c.belt),[239,202,1034])
 assert.deepEqual([chosen.power18.simple,chosen.power18.belt],[0,64])
 assert.equal(chosen.dominance.covered,1)
 assert.equal(chosen.dominance.unique,8)
}
function main(){
 const runs={},stock=fleet('stock')
 for(const mode of modes){
  const rows=mode==='stock'?stock:fleet(mode,tuning,stock)
  runs[mode]=summary(mode,rows,stock)
 }
 const stats=statReport()
 if(process.argv.includes('--check'))check(stats,runs)
 const demos=examples()
 if(process.argv.includes('--json'))console.log(JSON.stringify({stats,tuning,runs,demos},null,2))
 else for(const mode of modes){
  const r=runs[mode],all=r.metrics.all.cups,std=r.metrics.ordinary.cups[2],d=r.dominance
  console.log(mode,{active:r.active,covered:d.covered,unique:d.unique,margin:d.margin,standard:std.planned,
   normal:all[2].normal,best:all[2].planned,belts:all.map(c=>c.belt),hold:all.map(c=>c.belt-c.spend)})
 }
}
if(require.main===module)main()
module.exports={statReport,summary,fleet,dominance,tally,sample}
