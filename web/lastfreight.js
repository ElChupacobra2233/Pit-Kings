// Last Freight is a separate, already-settled ring. Only its private roster
// has index 3. Neither the original tournaments nor their reels gain a slot.
const LFBase=typeof module==='undefined'?Pit:require('./pit.js')
const LFTape=typeof module==='undefined'?Tape:require('./tape.js')
const LFYard=typeof module==='undefined'?Yard:require('./yard.js')
const LFData=(typeof PITDATA==='undefined'?require('../CutForParts/pit.json'):PITDATA).last_freight
const lfIndex=(n,limit=2)=>Number.isInteger(n)&&n>=0&&n<=limit

class LastFreightPit extends LFBase{
 constructor(){
  super()
  this.cups=this.cups.concat([JSON.parse(JSON.stringify(LFData))])
 }
 // Never reuse a challenge instance to enter a paying tournament.
 can_start(){return false}
 start(){return false}
 begin(id,fit,rules,memory){
  if(!lfIndex(id)||!lfIndex(memory,3)||(id!==0&&memory!==0)||
     (rules!==1&&rules!==2)||!super.start(3,id,fit,rules))return false
  this.settled=true;this.memory=memory
  this.phase=0;this.phase_turn=-1;this.plate=memory||1;this.bank=false
  return true
 }
 cue(){
  const q={kind:'none',phase:this.phase,title:'',hint:'',left:0,slot:0,hot:false,cost:0}
  if(this.done)return q
  if(this.bout===0){
   if(this.phase)return {...q,title:'GATE OPEN',hint:'Plate down. Pick your shot.'}
   const slot=this.plate
   return {...q,kind:'plate',slot,hot:true,cost:LFData.plate,
    title:'PLATE ON '+['','BODY','ARM','CLAW'][slot],hint:'Hit a different target.'}
  }
  if(this.bout===1){
   if(this.severed===2)return {...q,title:'RAM DISABLED',hint:'The brake arm is gone.'}
   const left=4-this.turn%4
   return {...q,kind:'ram',left,hot:left===1,cost:LFData.ram,title:left===1?'RAM NOW':'RAM IN '+left,
    hint:this.severed===3?'Use Overdrive on impact.':'Cut arm or time Overdrive.'}
  }
  if(!this.phase){
   const hot=this.energy===3&&!this.bank
   return {...q,kind:'siphon',hot,cost:LFData.siphon,
    title:hot?'OVERDRIVE JAMMED':this.bank?'OVERDRIVE OPEN':'PAYROLL COIL',
    hint:hot?'Counter to open next turn.':this.bank?'Overdrive is safe this turn.':
     this.severed===2?'Counter at full charge.':'Cut claw or counter at full.'}
  }
  if(this.severed===2)return {...q,title:'PRESS DISABLED',hint:'Gable lost the press arm.'}
  // After the transition the next three exchanges read 3, 2, NOW.
  const left=4-(this.turn-this.phase_turn+1)%4
  return {...q,kind:'press',left,hot:left===1,cost:LFData.press,title:left===1?'PRESS NOW':'PRESS IN '+left,
   hint:this.severed===3?'Counter at full on impact.':'Full counter or cut the arm.'}
 }
 preview(action,slot=this.target){
  const r=super.preview(action,slot)
  r.trigger='';r.blocked=false;r.penalty=0
  if(!r.enabled)return r
  const q=this.cue()
  if((q.kind==='plate'&&slot===q.slot&&r.damage+r.joint>0)||(q.kind==='siphon'&&q.hot&&action===3)){
   r.blocked=true;r.trigger=q.kind
   r.damage=0;r.joint=0;r.broken=-1;r.condition=this.condition
   r.charge=action===3?0:this.energy
   r.penalty=r.taken=Math.min(this.hp,q.cost)
   r.trait=-1;r.absorbed=0;r.refund=0
  }else if(q.left===1&&r.broken!==2&&r.damage<this.foe){
   const safe=q.kind==='ram'?action===3:this.energy===3&&r.counter
   if(!safe){
    r.trigger=q.kind
    r.penalty=Math.min(this.hp-r.taken,q.cost)
    r.taken+=r.penalty
    r.absorbed=Math.min(this.hp-r.taken,r.absorbed)
    if(!r.absorbed&&!r.refund)r.trait=-1
   }
  }
  return r
 }
 act(action){
  const r=this.preview(action)
  if(!r.enabled)return false
  const before=this.cue()
  if(!super.act(action))return false
  const l=this.last
  l.trigger=r.trigger;l.penalty=r.penalty;l.blocked=r.blocked
  if(r.trigger)l.message={plate:'Plate rebound',ram:'Ram impact',
   siphon:'Overdrive confiscated',press:'Caught in the press'}[r.trigger]
  if(this.bout===0&&l.dealt+l.joint_damage>0)this.plate=l.target
  this.bank=before.kind==='siphon'&&before.hot&&l.counter
  l.transition=!this.done&&!this.phase&&(this.foe*2<=this.enemy_stats.hp||
   this.bout===0&&this.severed!==-1||this.bout===1&&this.severed===2||this.bout===2&&this.severed===3)
  if(l.transition){this.phase=1;this.phase_turn=this.turn}
  if(this.phase)this.intent=this.enemy.rush[(this.turn-this.phase_turn)%this.enemy.rush.length]
  return true
 }
}

// Eligibility for the story is owned by the caller. The only durable event
// progress is a sequential count and which target Turnstile remembers.
class LastFreight{
 constructor(){this.restore()}
 restore(data={},reel={}){
  this.cancel()
  this.cleared=0;this.memory=0
  if(data&&lfIndex(data.cleared,3)&&lfIndex(data.memory,3)&&(!data.cleared||data.memory)){
   this.cleared=data.cleared;this.memory=data.memory
  }
  this._reel=LastFreight.validate(reel)
 }
 dump(){return {cleared:this.cleared,memory:this.memory}}
 next(){return this.cleared<3?this.cleared:-1}
 cancel(){this._live=null}
 reel(){
  const d=this._reel
  return d.moves?{...d,fit:d.fit.slice(),moves:d.moves.map(m=>m.slice())}:{}
 }
 // Only completed challenges belong to a profile. A missing or stale
 // reel must never erase the three milestones or replace the normal films.
 static _opened(yard){return yard instanceof LFYard&&yard.line.stage===3&&yard.relay_unlocked()}
 snapshot(yard){
  if(!this.memory||!LastFreight._opened(yard))return null
  const state=this.dump()
  if(this._reel.moves)state.reel=this.reel()
  return state
 }
 load_profile(yard,state){
  this.restore(LastFreight._opened(yard)?state:{})
  if(!this.memory)return
  const {ko,tape}=LastFreight._read(state.reel)
  if(!ko||ko.bout>this.cleared||ko.bout===this.cleared&&ko.won)return
  if(ko.bout===0){
   if(this.memory!==Math.max(1,ko.severed))return
   if(!ko.memory&&this.cleared!==Number(ko.won))return
  }
  if(ko.parts.every((f,i)=>yard.rack[i][f]))this._reel=tape
 }
 offer(yard,id){
  const o={open:false,eligible:false,reason:'Unknown rival.',name:'',parts:[],brief:'',cleared:false,memory:0}
  if(!(yard instanceof LFYard)||!lfIndex(id))return o
  const enemy=LFData.bouts[id]
  o.name=enemy.name;o.parts=enemy.parts.slice();o.brief=enemy.brief
  o.cleared=id<this.cleared;o.open=id<=this.cleared;o.memory=id===0?this.memory:0
  if(!o.open)o.reason='Beat '+LFData.bouts[id-1].name+' first.'
  else if(yard.pending!==-1)o.reason='Claim your salvage.'
  else if(yard.tier!==-1)o.reason='Finish your cup.'
  else if(this._live)o.reason='Finish your fight.'
  else if(!Array.isArray(yard.fit)||yard.fit.length!==4||[0,1,2,3].some(i=>
   !lfIndex(yard.fit[i],6)||yard.rack[i]?.[yard.fit[i]]!==true))o.reason='Refit in Garage.'
  else{o.eligible=true;o.reason=''}
  return o
 }
 start(yard,id,rules=1){
  const o=this.offer(yard,id)
  if(!o.eligible)return null
  const p=new LastFreightPit(),tag=LFTape._tag(yard.callsign)
  if(!p.begin(id,yard.fit,rules,o.memory)||tag===null||!lfIndex(yard.paint,5))return null
  const d=LastFreight._header(p,yard.paint,tag)
  this._live={yard,fit:yard.fit,p,parts:p.parts,d}
  return p
 }
 record(p){
  const a=this._live
  if(!a||p!==a.p||!p.settled||a.parts!==p.parts||p.cup!==3||p.bout!==a.d.bout||
     p.rules!==a.d.v||p.memory!==a.d.memory||p.turn!==a.d.moves.length+1||p.turn>LFTape.MAX_TURNS)return false
  LastFreight._append(a.d,p)
  return true
 }
 finish(yard,p){
  const a=this._live
  if(!a||a.yard!==yard||a.p!==p||!p.done)return false
  this.cancel()
  const d=a.d,ko=LastFreight.seek(d,p.turn)
  if(!ko||!ko.done||!p.settled||a.fit!==yard.fit||a.parts!==p.parts||
     !d.fit.every((f,i)=>yard.fit[i]===f&&p.parts[i]===f)||!this.offer(yard,d.bout).eligible||
     ['cup','bout','rules','memory','won','hp','foe','severed','condition','phase','energy'].some(k=>ko[k]!==p[k]))return false
  this._reel=d
  if(ko.bout===0)this.memory=ko.severed===-1?1:ko.severed
  if(!ko.won||this.cleared!==ko.bout)return false
  this.cleared++
  return true
 }
 // Keep both normal tape versions intact. This separate schema additionally
 // binds the starting grudge and the phase state that governs the next tell.
 static _header(p,paint,tag){
  const d=LFTape._header(p,paint,tag)
  d.event=1;d.memory=p.memory
  d.stamp=LFTape._mix(d.stamp,[d.event,d.memory])
  return d
 }
 static _append(d,p){
  LFTape._append(d,p)
  d.stamp=LFTape._mix(d.stamp,[p.phase,p.phase_turn,p.plate,Number(p.bank),p.last.penalty])
 }
 static validate(data){return LastFreight._read(data).tape??{}}
 static _read(data){
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==10||
     data.event!==1||data.cup!==3||!lfIndex(data.paint,5)||!lfIndex(data.stamp,2147483646)||
     !Array.isArray(data.moves)||!data.moves.length||data.moves.length>LFTape.MAX_TURNS||
     typeof data.callsign!=='string'||data.callsign.length>14||data.callsign!==LFTape._tag(data.callsign))return {}
  for(const k of ['event','v','cup','bout','memory','fit','paint','callsign','moves','stamp']){
   if(!Object.hasOwn(data,k))return {}
  }
  const p=new LastFreightPit()
  if(!p.begin(data.bout,data.fit,data.v,data.memory))return {}
  const d=LastFreight._header(p,data.paint,data.callsign)
  for(const pair of data.moves){
   if(!Array.isArray(pair)||pair.length!==2||!p.aim(pair[0])||!p.act(pair[1]))return {}
   LastFreight._append(d,p)
  }
  return p.done&&data.stamp===d.stamp?{ko:p,tape:d}:{}
 }
 static seek(data,turn){
  if(!lfIndex(turn,LFTape.MAX_TURNS))return null
  const d=LastFreight.validate(data)
  if(!d.moves||turn>d.moves.length)return null
  const p=new LastFreightPit()
  if(!p.begin(d.bout,d.fit,d.v,d.memory))return null
  for(let i=0;i<turn;i++){p.aim(d.moves[i][0]);p.act(d.moves[i][1])}
  return p
 }
}
if(typeof module!=='undefined')module.exports=LastFreight
