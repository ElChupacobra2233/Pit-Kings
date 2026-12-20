// The reduced physics harness loads just Rig, Yard and Pit.
const YardFabrication=typeof Fabrication!=='undefined'?Fabrication:
 typeof module!=='undefined'?require('./fabrication.js'):null
class Yard{
 constructor(data={}){
  const db=typeof ECONOMY==='undefined'?require('../CutForParts/economy.json'):ECONOMY
  this._fabrication=db.fabrication
  this.manifests=db.manifests
  this._trade=db.trade;this.capacity=db.trade.capacity
  this.contracts=db.contracts;this.designs=db.designs;this.plans=db.plans;this.gear=db.gear;this.relics=db.relics;this.restore(data)
 }
 restore(data={}){
  if(!data||typeof data!=='object')data={}
  const vector=(k,n,f)=>Array.from({length:n},(_,i)=>f(Array.isArray(data[k])?data[k][i]:undefined))
  this.cash=Number.isFinite(data.cash)?Math.max(0,Math.floor(data.cash)):0
  this.unlocked=Math.min(17,Math.max(0,data.unlocked|0))
  this.pending=Number.isInteger(data.pending)&&data.pending>=0&&data.pending<6?data.pending:-1
  this.installed=vector('installed',6,Boolean);this.seen=vector('seen',6,Boolean)
  this.cleared=vector('cleared',18,Boolean);this.best=vector('best',18,x=>Math.max(0,x|0))
  this.levels=vector('levels',3,x=>Math.min(2,Math.max(0,x|0)))
  this.rank=Math.max(1,data.rank|0)
  this.high=Math.max(this.rank-1,data.high|0)
  this.expansion=Math.max(0,Math.min(3,data.expansion|0))
  this._loadLine(data.line)
  this.spins=Math.max(0,data.spins|0)
  this.pots=Math.max(0,Math.min(this.spins,data.pots|0))
  this.seed=Math.min(20000000,Math.max(1,(data.seed|0)||1+Math.floor(Math.random()*20000000)))
  this.wins=vector('wins',6,n=>Math.max(0,n|0))
  this.built=vector('built',6,Boolean).map((b,i)=>b&&this.wins[i]>0)
  this.mod=Number.isInteger(data.mod)&&this.built[data.mod]?data.mod:-1
  this.deal=Math.max(0,Math.min(5,data.deal|0))
  this.wanted=Number.isInteger(data.wanted)&&data.wanted>=0&&data.wanted<3&&this.available(data.wanted)?data.wanted:-1
  this.rack=Array.from({length:4},(_,slot)=>Array.from({length:7},(_,family)=>
   family===0||slot===2&&family===1||slot===0&&family===3||
   (Array.isArray(data.rack?.[slot])&&data.rack[slot][family]===true)))
  // Legacy saves prove required catches only. Optional drops had no socket history.
  if(!Array.isArray(data.rack)){
   const jobs=typeof ORDERS==='undefined'?require('../CutForParts/orders.json'):ORDERS
   this.cleared.forEach((yes,i)=>{
    if(yes)this.rack[['Head','Motor','Arm','Claw'].indexOf(jobs[i].needed)][jobs[i].machine]=true
   })
   for(let i=0;i<3;i++)if(this.wins[i])this.rack[i===1?0:1][4+i]=true
  }
  this.fresh=[]
  this.fit=Array.from({length:4},(_,s)=>{
   const f=Array.isArray(data.fit)?data.fit[s]:0
   return Number.isInteger(f)&&this.rack[s][f]===true?f:0
  })
  this.callsign=this._callsign(data.callsign)??''
  this.paint=Number.isInteger(data.paint)&&data.paint>=0&&data.paint<=5?data.paint:0
  this.builds=vector('builds',3,b=>this._preset(b))
  this.cups=vector('cups',3,n=>Number.isSafeInteger(n)&&n>0?n:0)
  for(let i=1;i<3;i++)if(!this.cups[i-1])this.cups[i]=0
  this.cup_bounties=this.cups.map((n,i)=>n>0&&Array.isArray(data.cup_bounties)&&data.cup_bounties[i]===true)
  this.retire()
  if(this.cup_open(data.tier)&&[0,1,2].includes(data.bout)){
   this.tier=data.tier;this.bout=data.bout
  }
  this._loadSpares(data)
  this._loadForeman(data.foreman)
  this._loadDispatch(data.dispatch)
  this.viper_win=this.rack[3][3]&&data.viper_win===true
  this.route=this.lift_ready()&&[1,2].includes(data.route)?data.route:0
  this.linked=this.relay_unlocked()&&data.linked===true
  this.paid=0;this.premium=0
 }
 dump(){
  const {cash,unlocked,pending,levels,cleared,best,installed,seen}=this
  const {rank,high,seed,expansion,spins,pots}=this
  const {wanted,mod,deal}=this
  const {stock,gates,stage}=this.line
  return {dispatch:{active:this.dispatch.active,legs:this.dispatch.legs.slice()},
   foreman:{...this.foreman},line:{stock:[...stock],gates:[...gates],stage},
   viper_win:this.viper_win,route:this.route,linked:this.linked,
   spares:this.spares.map(p=>({...p})),spare_serial:this.spare_serial,
   callsign:this.callsign,paint:this.paint,builds:this.builds.map(b=>b.fit?{...b,fit:[...b.fit]}:{}),
   rack:this.rack.map(row=>row.slice()),fit:[...this.fit],cups:[...this.cups],cup_bounties:[...this.cup_bounties],tier:this.tier,bout:this.bout,
   wins:[...this.wins],built:[...this.built],wanted,mod,deal,rank,high,seed,expansion,spins,pots,cash,unlocked,pending,levels:[...levels],cleared:[...cleared],best:[...best],installed:[...installed],seen:[...seen]}
 }
 // A won replay has already advanced the trip before its relic choice.
 // complete() is temporarily false on that receipt, even after a reload.
 _loadDispatch(data){
  this.trip_result={}
  this.dispatch={active:-1,legs:this.manifests.map(()=>0)}
  if(this.unlocked!==17||!this.cleared.every(Boolean)||!this.installed.every(Boolean))return
  const legs=data?.legs,active=data?.active
  if(!Array.isArray(legs)||legs.length!==this.manifests.length)return
  for(const n of legs)if(!Number.isInteger(n)||n<0||n>3)return
  this.dispatch.legs=legs.slice()
  if(Number.isInteger(active)&&active>=0&&active<legs.length&&legs[active]<3)this.dispatch.active=active
 }
 start_trip(i){
  if(!this.complete()||this.tier!==-1||this.unlocked!==17)return false
  if(!Number.isInteger(i)||i<0||i>=this.manifests.length||this.dispatch.legs[i]===3)return false
  if(this.dispatch.active===i)return false
  this.dispatch.active=i
  this.trip_result={}
  return true
 }
 park_trip(expected){
  if(this.pending!==-1||this.tier!==-1||this.dispatch.active<0||this.dispatch.active!==expected)return false
  this.dispatch.active=-1
  this.trip_result={}
  return true
 }
 trip_job(){
  const {active,legs}=this.dispatch
  if(active<0||this.pending!==-1||this.tier!==-1)return -1
  return this.manifests[active].jobs[legs[active]]
 }
 crews_home(){return this.dispatch.legs.filter(n=>n===3).length}
 _loadLine(data){
  const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
  const pair=(raw,max,def)=>Array.isArray(raw)&&raw.length===2&&valid(raw[0],max)&&valid(raw[1],max)?raw.slice():def
  this.line={stock:pair(data?.stock,this.line_cap(),[0,0]),
   gates:pair(this.expansion&&data?.gates,1,[0,1]),stage:valid(data?.stage,this.expansion)?data.stage:0}
  this.delivery={}
 }
 line_cap(){return this._fabrication.capacity[this.expansion]}
 _choice(mode,slot,family){
  if(!YardFabrication||this.line.stage<2)return null
  if(mode==='part'){
   if(!Number.isInteger(slot)||slot<0||slot>3||!Number.isInteger(family)||family<0||family>6)return null
   if(this.rack[slot][family])return {mode:'balance',slot:-1,family:-1}
   if(!YardFabrication.researched(this,family))return null
  }else{
   if(!['off','balance','project'].includes(mode)||slot!==-1||family!==-1)return null
   if(mode==='project'&&this.line.stage===3)mode='balance'
  }
  return {mode,slot,family}
 }
 _loadForeman(raw){
  this.foreman=this._choice(raw?.mode,raw?.slot,raw?.family)??{mode:'off',slot:-1,family:-1}
 }
 set_auto(mode,slot=-1,family=-1){
  if(this.pending!==-1||this.tier!==-1)return false
  const next=this._choice(mode,slot,family),current=this.foreman
  if(!next||next.mode!==mode)return false
  if(current.mode===mode&&current.slot===slot&&current.family===family)return false
  this.foreman=next
  return true
 }
 // Each prediction assumes that shape arrives alone against today's stock.
 gate_preview(){
  if(!YardFabrication)return this.line.gates.slice()
  const plan=YardFabrication.priority(this)
  return [0,1].map(i=>YardFabrication.predict(this.line,plan,i))
 }
 set_gate(which,bin){
  if(!this.expansion||this.pending!==-1||this.tier!==-1)return false
  if(![0,1].includes(which)||![0,1].includes(bin))return false
  if(this.foreman.mode==='off'&&this.line.gates[which]===bin)return false
  this.foreman={mode:'off',slot:-1,family:-1}
  this.line.gates[which]=bin
  return true
 }
 recipe(slot,family){return YardFabrication?.recipe(this,slot,family)??{}}
 project_quote(){return YardFabrication?.project(this)??{}}
 _spend(q){
  this.line.stock[0]-=q.plate;this.line.stock[1]-=q.winding
  this.cash-=q.cost
 }
 // Re-quote on the action. A stale socket or stage cannot spend again.
 fabricate(slot,family){
  const q=this.recipe(slot,family)
  if(!q.ready)return false
  this._spend(q)
  this.rack[slot][family]=true
  this._loadForeman(this.foreman)
  return true
 }
 restore_stage(expected){
  const q=this.project_quote()
  if(!q.ready||expected!==q.stage)return false
  this._spend(q)
  this.line.stage++
  this._loadForeman(this.foreman)
  return true
 }
 mount(slot,family){
  if(this.tier!==-1||this.pending!==-1||!Number.isInteger(slot)||!Number.isInteger(family)||this.rack[slot]?.[family]!==true)return false
  this.fit[slot]=family
  return true
 }
 // Empty selects the automatic ring name. Check the original characters before
 // uppercasing so non-ASCII input cannot expand into a different valid name.
 _callsign(value){
  if(typeof value!=='string'||/[^A-Za-z0-9 -]/.test(value))return null
  const tag=value.trim().toUpperCase()
  return tag.length<=14?tag:null
 }
 brand(value,paint){
  if(this.tier!==-1||this.pending!==-1)return false
  const tag=this._callsign(value)
  if(tag===null||!Number.isInteger(paint)||paint<0||paint>5)return false
  this.callsign=tag;this.paint=paint
  return true
 }
 // Presets reference only permanent unlocks. Revalidate the whole build before
 // applying any slot, and keep independent arrays for each bay and active fit.
 _preset(source){
  if(!Array.isArray(source?.fit)||source.fit.length!==4)return {}
  const {fit,paint}=source,callsign=this._callsign(source.callsign)
  if(callsign===null||!Number.isInteger(paint)||paint<0||paint>5)return {}
  for(let slot=0;slot<4;slot++){
   const family=fit[slot]
   if(!Number.isInteger(family)||this.rack[slot][family]!==true)return {}
  }
  return {fit:[...fit],callsign,paint}
 }
 store_build(i){
  if(this.tier!==-1||this.pending!==-1||!Number.isInteger(i)||i<0||i>=3)return false
  const saved=this._preset(this)
  if(!saved.fit)return false
  this.builds[i]=saved
  return true
 }
 load_build(i){
  if(this.tier!==-1||this.pending!==-1||!Number.isInteger(i)||i<0||i>=3)return false
  const saved=this._preset(this.builds[i])
  if(!saved.fit)return false
  this.fit=saved.fit;this.callsign=saved.callsign;this.paint=saved.paint
  return true
 }
 cup_open(i){return Number.isInteger(i)&&i>=0&&i<3&&(i===0||this.cups[i-1]>0)}
 enter(i){
  if(this.pending!==-1||this.tier!==-1||!this.cup_open(i))return false
  this.tier=i;this.bout=0;this.recovery={};this.fresh=[]
  return true
 }
 retire(){this.tier=-1;this.bout=0}
 lift_ready(){return this.cleared[0]&&this.viper_win&&this.expansion>0}
 relay_unlocked(){return this.route>0&&this.lift_ready()}
 set_route(channel){
  if(!this.lift_ready()||this.tier!==-1||this.pending!==-1||![1,2].includes(channel)||channel===this.route)return false
  this.route=channel
  return true
 }
 switch_link(){
  if(!this.relay_unlocked()||this.tier!==-1||this.pending!==-1)return false
  this.linked=!this.linked
  return true
 }
 rules(){return this.linked&&this.relay_unlocked()?2:1}
 freight_step(){
  if(this.tier>=0)return this.tier===0&&this.bout===1&&!this.rack[3][3]?'ratchet':'resume'
  if(!this.cleared[0])return 'motor'
  if(!this.rack[3][3])return 'claw'
  if(!this.viper_win)return this.fit[3]!==3?'fit':'race'
  if(!this.expansion)return this.cash>=this.plans[0].cost?'conveyor':'purse'
  return ['signal','depot','pit'][this.route]
 }
 tender_bonus(pit){
  if(this.route!==2||!pit.won||pit.bout!==2||![2,3].includes(pit.severed)||pit.condition<90)return 0
  return Math.floor(pit.cups[pit.cup].prize/10)
 }
 resolve_bout(pit){
  if(this.pending!==-1||this.tier<0||!pit?.done||pit.settled||pit.cup!==this.tier||pit.bout!==this.bout)return false
  if(pit.rules!==this.rules()||!Array.isArray(pit.parts)||pit.parts.length!==4||this.fit.some((f,i)=>pit.parts[i]!==f))return false
  pit.settled=true
  this.recovery={}
  if(pit.won){
   if(this.fit[3]===3)this.viper_win=true
   this._recover(pit)
  }
  if(!pit.won)this.retire()
  else if(this.bout<2)this.bout++
  else{
   this.cash+=pit.cups[this.tier].prize+this.tender_bonus(pit)
   this.cups[this.tier]++
   // A cup sponsors one rematch win. Further cups cannot stack the bounty.
   this.cup_bounties[this.tier]=true
   this.retire()
  }
  return true
 }
 // A first copy is always restored into the permanent rack. The receipt keeps
 // its as-found condition. Only subsequent copies become tradable items.
 _recover(pit){
  const slot=pit.severed,condition=pit.condition
  if(![2,3].includes(slot)||!Number.isInteger(condition)||condition<1||condition>100)return
  const family=pit.enemy.parts[slot]
  if(!Number.isInteger(family)||family<0||family>=this._trade.rarity.length)return
  const fresh=!this.rack[slot][family],rarity=this._trade.rarity[family]
  this.recovery={id:0,slot,family,condition,rarity,fresh}
  if(!fresh&&this.spares.length>=this.capacity)return // Full bin. Never auto-sell.
  do{
   this.spare_serial=this.spare_serial===Number.MAX_SAFE_INTEGER?1:this.spare_serial+1
  }while(this._spareIndex(this.spare_serial)>=0)
  this.recovery.id=this.spare_serial
  if(fresh){
   this.rack[slot][family]=true
   this.fresh.unshift([slot,family])
   this._loadForeman(this.foreman)
  }else{
   if(this.route===1)this.recovery.condition=Math.min(100,condition+20)
   this.spares.push({...this.recovery})
  }
 }
 _loadSpares(data){
  this.recovery={};this.spares=[]
  this.spare_serial=Number.isSafeInteger(data.spare_serial)&&data.spare_serial>0?data.spare_serial:0
  if(!Array.isArray(data.spares))return
  for(const p of data.spares.slice(0,this.capacity)){
   if(!p||p.fresh!==false)continue
   const {id,slot,family,condition}=p
   if(!Number.isSafeInteger(id)||id<1||this._spareIndex(id)>=0)continue
   if(![2,3].includes(slot)||!Number.isInteger(family)||this.rack[slot][family]!==true)continue
   if(!Number.isInteger(condition)||condition<1||condition>100)continue
   this.spare_serial=Math.max(this.spare_serial,id)
   this.spares.push({id,slot,family,condition,rarity:this._trade.rarity[family],fresh:false})
  }
 }
 // Use the immutable item ID, never the list position. A stale button cannot
 // sell the next item even if identical copies shift up after the first sale.
 _spareIndex(id){return this.spares.findIndex(p=>p.id===id)}
 _offer(p){
  const t=this._trade,restored=t.restored[p.rarity][p.slot-2]
  const buyer=this.contracts[t.buyers[p.rarity]].name
  // Only a fully repaired and tested spare commands retail value.
  const rate=t.wholesale_percent-t.scrap_percent
  const price=p.condition===100?restored:Math.floor(restored*(100*t.scrap_percent+rate*p.condition)/10000)
  const cost=Math.ceil((restored-price)*t.repair_percent/100)
  return {buyer,price,cost,restored}
 }
 quote(id){
  const i=this._spareIndex(id)
  return i<0?{}:this._offer(this.spares[i])
 }
 repair(id){
  const i=this._spareIndex(id)
  if(i<0||this.tier!==-1||this.pending!==-1)return false
  const cost=this._offer(this.spares[i]).cost
  if(!cost||this.cash<cost)return false
  this.cash-=cost;this.spares[i].condition=100
  return true
 }
 sell(id){
  const i=this._spareIndex(id)
  if(i<0||this.tier!==-1||this.pending!==-1)return false
  this.cash+=this._offer(this.spares[i]).price
  this.spares.splice(i,1)
  return true
 }
 collect(r){
  const j=r.jobs[r.job]
  for(const id of r.caught_ids){
   const slot=[3,2,0,1,2,3][id]
   const family=r.battle>=0&&r.battle<3?r.battle+4:(j.models?.[id]??j.machine)
   if(this.rack[slot][family])continue
   this.rack[slot][family]=true
   this.fresh.push([slot,family])
  }
  if(this.fresh.length)this._loadForeman(this.foreman)
 }
 count(){return this.installed.filter(Boolean).length}
 complete(){return this.pending<0&&this.count()===6&&this.cleared.every(Boolean)}
 cost(i){return this.gear[i]?.costs[this.levels[i]]||0}
 buy(i){
  let price=this.cost(i)
  if(this.pending>=0||price<=0||this.cash<price)return false
  this.cash-=price;this.levels[i]++;return true
 }
 expand(){
  if(this.pending>=0||this.expansion>=3||this.cash<this.plans[this.expansion].cost)return false
  this.cash-=this.plans[this.expansion].cost;this.expansion++
  return true
 }
 available(i){return Number.isInteger(i)&&i>=0&&i<6&&(i%3===0||this.wins[i-1]>0)}
 price(i){return this.designs[i]?.price*(this.deal===i ? .75 : 1)||0}
 bounty(i){
  if(!Number.isInteger(i)||i<0||i>=this.contracts.length)return 0
  if(this.wanted===i)return 2*this.contracts[i].bounty
  return this.wins[i]===0||(i>=3&&this.cup_bounties[i-3])?this.contracts[i].bounty:0
 }
 forge(i){
  if(this.pending!==-1||!this.wins[i]||!this.available(i))return false
  if(!this.built[i]){
   const cost=this.price(i)
   if(this.cash<cost)return false
   this.cash-=cost;this.built[i]=true
  }
  this.mod=i===this.mod?-1:i
  return true
 }
 loadout(){
  let [l,m,s]=this.levels
  return [l+(this.mod===2),m+([0,4].includes(this.mod)),s+([1,4].includes(this.mod))]
 }
 finish(r){
  if(!(r?.decided||r?.done)||r.settled||this.pending>=0||(r.job!==18&&r.job>this.unlocked))return false
  if(r.job===18&&r.battle>=0&&!this.available(r.battle))return false
  r.settled=true;this.paid=0;this.premium=0;this.fresh=[];this.recovery={}
  this.trip_result={}
  // An actual catch can fill the selected socket before Tin routes this haul.
  if(r.won)this.collect(r)
  // caught_ids can include an attached claw. Count each physical landing once.
  this.delivery={}
  if(r.won&&this.expansion&&YardFabrication){
   this.delivery=YardFabrication.route(r.caught,this.line,this.line_cap(),YardFabrication.priority(this))
   if(this.delivery.gain)for(let i=0;i<2;i++)this.line.stock[i]+=this.delivery.gain[i]
  }
  if(r.job===18){
   const id=r.battle??-1
   this.deal=(this.deal+1)%6
   if(r.won){
    this.premium=this.mod===3?100:this.mod===5&&(r.jackpot||id>=0&&id<3)?250:0
    this.paid=r.score+this.premium+(id>=0?this.bounty(id):0)
    this.cash+=this.paid
   }
   if(id>=0){
    if(r.won){
     if(id>=3&&this.wins[id]>0)this.cup_bounties[id-3]=false
     this.wins[id]++
     if(this.wanted===id)this.wanted=-1
    }
    return r.won
   }
   this.spins++;if(r.jackpot)this.pots++
   this.seed=(this.seed*482801+36)%20000000+1
   const open=this.available(2)?3:this.available(1)?2:1
   this.wanted=this.spins%4===0?(this.spins/4-1)%open:-1
   if(r.won){
    this.high=Math.max(this.rank,this.high);this.rank++
   }else this.rank=1
   return r.won
  }
  this.best[r.job]=Math.max(this.best[r.job],r.score)
  if(!r.won)return false
  // Only the requested campaign job advances a trip. Its ordinary haul is
  // the only payout. The third leg permanently reveals that crew's slip.
  if(this.dispatch.active>=0&&r.job===this.trip_job()){
   const id=this.dispatch.active,leg=++this.dispatch.legs[id]
   this.trip_result={id,leg,returned:leg===3}
   if(leg===3)this.dispatch.active=-1
  }
  this.cash+=r.score;this.pending=r.jobs[r.job].relic
  this.unlocked=Math.max(this.unlocked,Math.min(17,r.job+1))
  this.cleared[r.job]=true;this.seen[this.pending]=true;return true
 }
 resolve(install){
  if(this.pending<0||install&&this.installed[this.pending])return false
  if(install)this.installed[this.pending]=true
  else this.cash+=this.relics[this.pending].price
  this.pending=-1;return true
 }
}
if(typeof module!=='undefined')module.exports=Yard
