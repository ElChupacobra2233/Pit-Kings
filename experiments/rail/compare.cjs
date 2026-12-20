// node experiments/rail/compare.cjs [--check] [--json] [--native]
// In-memory trials only. Never resolves, records or writes a bout.
'use strict'
const assert=require('node:assert/strict')
const Last=require('../../web/lastfreight.js'),Yard=require('../../web/yard.js')
const fits=Array.from({length:7**4},(_,k)=>[1,7,49,343].map(n=>Math.floor(k/n)%7))
const fixed=[[1,'burst'],[2,'burst'],[3,'burst'],[2,'wait'],[3,'wait'],[2,'switch'],[3,'switch']]
const guided=[[2,'read'],[3,'read'],[2,'clean'],[3,'clean'],[1,'read']]
const spam=[]
for(const t of [1,2,3])for(const mode of ['burst','never'])for(const a of [0,1,2])spam.push([t,mode,a])
const noIntent=guided.flatMap(([slot,style])=>[0,1,2].map(move=>[slot,style,move]))

function ring(mode){
 // All three comparisons use the production rosters, forecasts and phase changes.
 const p=new Last().start(new Yard({seed:74}),0)
 const cue=p.cue.bind(p)
 if(mode==='tells')p.cue=()=>({kind:'none'})
 if(mode==='fixed')p.cue=()=>{
  const q=cue()
  if(q.kind==='plate')q.slot=1
  return q
 }
 return p
}
function choose(p,[slot,style,spamMove]){
 const c=p.cue(),cut=p.severed!==-1
 let aim=cut?1:slot
 let burst=p.energy===3&&style!=='never'&&(style!=='wait'||cut)
 if(style==='read'||style==='clean'){
  if(c.kind==='plate'&&c.slot===aim)aim=aim===1?2:1
  if(c.kind==='siphon'&&c.hot)burst=false
  if(style==='clean'&&burst&&!cut&&aim!==1){
   if(c.kind==='plate'&&c.slot===1)burst=false
   else aim=1
  }
  if(burst&&(c.kind==='ram'||c.kind==='press')){
   const q=p.preview(3,aim)
   const safe=q.broken===2||q.damage===p.foe||c.left===4||c.left===3&&q.refund===1
   burst=safe||c.kind==='ram'&&c.left===1
  }
 }
 if(style==='switch'&&burst)aim=1
 return [aim,burst?3:spamMove??(p.intent+2)%3]
}
function run(p,id,fit,plan,rules,memory=0,error='',record=null){
 assert(p.begin(id,fit,rules,memory))
 let missed=false,trigger=false,impact=false,held=false
 while(!p.done&&p.turn<64){
  let [t,a]=choose(p,plan)
  const c=p.cue()
  if(c.left===1)impact=true
  if(!p.turn&&(error==='trade'||error==='wrong'))a=(p.intent+(error==='trade'?0:1))%3
  if(error==='hazard'&&!missed&&c.hot){
   if(c.kind==='plate')t=c.slot
   else if(c.kind==='ram')a=(p.intent+2)%3
   else if(p.energy===3)a=3
   missed=true
  }
  if(record)record.push([t,a])
  if(p.energy===3&&a!==3)held=true
  assert(p.aim(t)&&p.act(a))
  if(p.last.trigger)trigger=true
 }
 assert(p.done)
 return {win:p.won,turn:p.turn,shift:p.phase_turn,cut:p.severed,clean:p.won&&p.condition===90,
  hp:p.hp,trigger,impact,held}
}
function survey(mode,rules){
 const p=ring(mode)
 const empty=()=>({spam:0,noIntent:0,body:0,arm:0,claw:0,fixed:0,preferred:0,safe:0,clean:0})
 const fights=[empty(),empty(),empty()],series=empty(),ignoreByBossCount=[0,0,0,0,0]
 const count=(table,row)=>{for(const key in table)if(row[key])table[key]++}
 for(const fit of fits){
  const result=fights.map((totals,id)=>{
   const blind=fixed.map(plan=>run(p,id,fit,plan,rules))
   const aware=guided.map(plan=>run(p,id,fit,plan,rules))
   const row={
    spam:spam.some(plan=>run(p,id,fit,plan,rules).win),
    noIntent:noIntent.some(plan=>run(p,id,fit,plan,rules).win),
    body:blind[0].win,arm:blind[1].win,claw:blind[2].win,fixed:blind.some(x=>x.win),
    preferred:aware[id===2?1:0].win,safe:aware.some(x=>x.win&&!x.trigger),clean:aware.some(x=>x.clean)
   }
   count(totals,row)
   return row
  })
  if(result.every(r=>r.noIntent))ignoreByBossCount[fit.filter(x=>x>=4).length]++
  count(series,Object.fromEntries(Object.keys(series).map(k=>[k,result.every(row=>row[k])])))
 }
 return {mode,rules,series,ignoreByBossCount,fights}
}
function pressure(rules){
 const p=ring('live')
 const rematch={attempts:0,safe:0,freshOpener:0,oldScriptFailed:0}
 const fights=p.cups[3].bouts.map(r=>({name:r.name,min:64,max:0,turns:0,shift:0,held:0,impact:0,
  clawImpact:0,clawSafe:0,clawMiss:0,clawLost:0,armBest:0,clawBest:0,armFast:0,clawFast:0,
  missed:0,lostAfterMiss:0,wrong:0,lost:0}))
 for(const fit of fits){
  for(const memory of [0,1,2,3]){
   const r=run(p,0,fit,guided[0],rules,memory)
   rematch.attempts++
   if(r.win&&!r.trigger)rematch.safe++
  }
  for(let id=0;id<3;id++){
   const plan=guided[id===2?1:0],stats=fights[id],keys=[]
   const r=run(p,id,fit,plan,rules,0,'',keys)
   stats.turns+=r.turn;stats.min=Math.min(stats.min,r.turn);stats.max=Math.max(stats.max,r.turn)
   stats.shift+=r.shift>0;stats.held+=r.held;stats.impact+=r.impact
   if(id===0){
    assert(p.begin(id,fit,rules,r.cut))
    if(choose(p,plan)[0]!==keys[0][0])rematch.freshOpener++
    for(const [t,a] of keys)if(!p.aim(t)||!p.act(a))break
    if(!p.won)rematch.oldScriptFailed++
   }
   const arm=id===2?run(p,id,fit,guided[0],rules):r
   const claw=id===2?r:run(p,id,fit,guided[1],rules)
   stats.clawImpact+=claw.impact;stats.clawSafe+=claw.win&&!claw.trigger
   stats.armBest+=arm.hp>claw.hp;stats.clawBest+=claw.hp>arm.hp
   if(arm.win&&claw.win){
    stats.armFast+=arm.turn<claw.turn;stats.clawFast+=claw.turn<arm.turn
   }
   const clawMiss=run(p,id,fit,guided[1],rules,0,'hazard')
   if(clawMiss.trigger){stats.clawMiss++;stats.clawLost+=!clawMiss.win}
   const missed=run(p,id,fit,plan,rules,0,'hazard')
   if(missed.trigger){stats.missed++;stats.lostAfterMiss+=!missed.win}
   for(const mistake of ['trade','wrong']){
    stats.wrong++;stats.lost+=!run(p,id,fit,plan,rules,0,mistake).win
   }
  }
 }
 return {rules,rematch,fights}
}
function ramStudy(cost){
 // Override just this ring's visible cost. Do not edit the shared data.
 const p=ring('live'),cue=p.cue.bind(p)
 p.cue=()=>{
  const q=cue()
  if(q.kind==='ram')q.cost=cost
  return q
 }
 const out={cost,spam:0,body:0,claw:0,missLost:0,bossLost:0}
 for(const fit of fits){
  out.spam+=spam.some(plan=>run(p,1,fit,plan,2).win)
  out.body+=run(p,1,fit,fixed[0],2).win
  out.claw+=run(p,1,fit,fixed[2],2).win
  if(!run(p,1,fit,guided[1],2,0,'hazard').win){
   out.missLost++
   out.bossLost+=fit.every(f=>f>=4)
  }
 }
 return out
}
function mirror(){
 const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
 const {spawnSync}=require('node:child_process')
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'rail-'))
 try{
  // Stream one row per bout so the native check can compare the stamp on every
  // exchange without keeping a full matrix in memory.
  const file=path.join(folder,'traces.jsonl'),p=ring('live')
  let turns=0,fights=0,buffer=''
  for(const fit of fits)for(const v of [1,2])for(const bout of [0,1,2]){
   for(const memory of bout===0?[0,1,2,3]:[0])for(const miss of ['','hazard']){
    const preferred=guided[bout===2?1:0]
    for(const plan of [preferred,...guided.filter(x=>x!==preferred)]){
     const commands=[],steps=[]
     const result=run(p,bout,fit,plan,v,memory,miss,commands)
     assert(p.begin(bout,fit,v,memory))
     const d=Last._header(p,3,'PORTER-7')
     for(const [t,a] of commands){
      assert(p.aim(t)&&p.act(a))
      Last._append(d,p)
      steps.push([t,a,d.stamp])
     }
     assert(p.done&&p.won===result.win)
     buffer+=JSON.stringify({fit,v,bout,memory,steps,won:p.won})+'\n'
     fights++;turns+=steps.length
     if(fights%256===0){fs.appendFileSync(file,buffer);buffer=''}
     if(miss||p.won)break
    }
    assert(miss||p.won)
   }
  }
  fs.appendFileSync(file,buffer)
  const child=spawnSync('godot',['--headless','--path',path.resolve(__dirname,'../../CutForParts'),
   '--script',path.join(__dirname,'native.gd'),'--',file],{encoding:'utf8',timeout:240000})
  if(child.error)throw child.error
  assert.equal(child.status,0,child.stderr)
  assert.doesNotMatch(child.stderr,/ERROR:/)
  assert(child.stdout.includes('MIRROR '+fights+' '+turns))
  return {fights,turns}
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
const comparisons=[survey('tells',2),survey('fixed',2),survey('live',1),survey('live',2)]
const trials=[pressure(1),pressure(2)],ram=[60,66,72].map(ramStudy)
if(process.argv.includes('--check')){
 for(const s of comparisons.slice(2)){
  assert.equal(s.series.safe,fits.length,'Every fit has a signal-aware route')
  assert(s.fights.every(r=>r.spam===0),'Fixed buttons beat a rival')
  assert.equal(s.fights[0].fixed,0,'Shield has no bite')
 }
 for(const t of trials){
  assert.equal(t.rematch.safe,4*fits.length)
  assert.equal(t.rematch.oldScriptFailed,fits.length)
  assert.equal(t.rematch.freshOpener,fits.length)
  assert(t.fights.every(x=>x.min>=4&&x.max<=12&&x.shift===fits.length))
  assert.equal(t.fights[2].impact,fits.length)
 }
}
const native=process.argv.includes('--native')?mirror():undefined
if(process.argv.includes('--json'))console.log(JSON.stringify({comparisons,trials,ram,native},null,2))
else{
 if(native)console.log('Godot and browser agreed on '+native.fights+' fights and '+native.turns+' exchanges.')
 console.table(comparisons.map(s=>({mode:s.mode,rules:s.rules,...s.series})))
 console.table(comparisons.at(-1).fights)
 console.table(ram)
 console.log('Ignored basic intent by count of boss parts',comparisons.at(-1).ignoreByBossCount)
 for(const t of trials){
  console.log('Rules '+t.rules+' rematches',t.rematch)
  console.table(t.fights)
 }
}
