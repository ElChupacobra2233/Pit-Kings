// Last Freight borrows the ring and transport, but has a private roster,
// settlement and replay. Never hand its temporary fourth cup to the garage.
let railRound=null
const railAccess=()=>street&&shape==='terminus'&&yard.line.stage===3&&yard.relay_unlocked()
function railFight(i){
 if(!railAccess()||railRound||film||beltFight||sparring)return false
 const fight=railSeries.start(yard,i,yard.rules())
 if(!fight)return false
 railRound={original:pit,before:null,ready:0,first:false}
 pit=fight;shape='arena';ringPanel='';ringSound=0;focus='';turnAt=-10
 halt()
 const q=pit.cue()
 fx(q.hot?'lf'+q.kind:'bell')
 ann('Last Freight. '+pit.enemy.name+'. '+railCall(q)+' '+fightHints()+' Escape pauses.'+relayIntro())
 return true
}
function railWatch(){
 if(!railAccess()||railRound||film||beltFight||sparring)return false
 return !!openReplay(railSeries.reel(),false,LastFreight)
}
function railBack(i,advanced=false){
 ringPanel='';ringSound=0;turnAt=-10;focus='';shape=''
 openTerminus(i,advanced)
}
function railLeave(retry=false){
 const i=pit.bout,advanced=railRound.first
 railSeries.cancel()
 pit=railRound.original;railRound=null
 ringPanel='';shape='terminus'
 if(!retry||!railFight(i))railBack(i,advanced)
}
function railKey(k){
 if(!ringPanel)return ''
 if(k==='l')return 'railLeave'
 if(k==='r')return 'railRetry'
 if(ringPanel==='pause')return ['escape','p','enter'].includes(k)?'resume':''
 if(k==='h')return 'railKO'
 if(k==='escape')return 'railLeave'
 if(k==='enter')return pit.won?'railLeave':'railRetry'
 return ''
}
function railAction(id){
 if(!ringPanel)return false
 if(id==='railLeave'||id==='home'||id==='back'&&ringPanel==='result')railLeave()
 else if(id==='railRetry')railLeave(true)
 else if(ringPanel==='pause'&&(id==='resume'||id==='back')){
  turnAt+=clock-cornerAt;ringPanel=''
  if(railRound.ready===pit.turn)ann(railCall(pit.cue()))
 }else if(ringPanel==='result'&&id==='railKO')openReplay(railSeries.reel(),true,LastFreight)
 return true
}
function railCall(q){
 const cost=q.hot?' Risk '+q.cost+' HP.':''
 return 'Phase '+(q.phase+1)+'. Incoming '+pit.moves[pit.intent]+'. '+q.title+'. '+q.hint+cost
}
function railAim(){
 const s=pit.target
 const name=s===1?'Body.':ringTarget(s)+'. '+pit.durability[s]+' integrity. '+severEffect(s)+'.'
 const moves=[]
 for(let i=0;i<4;i++){
  const r=pit.preview(i)
  if(r.enabled)moves.push(pit.moves[i]+'. '+railOutcome(i,r)+'. '+railStats(r)+'.')
 }
 ann(name+' '+railCall(pit.cue())+' '+moves.join(' '))
}
function railScored(){
 railSeries.record(pit)
 if(pit.done){
  railRound.first=railSeries.finish(yard,pit)
  save()
 }
 const a=pit.last
 ann(a.message+'. '+(a.penalty?a.penalty+' hazard damage. ':'')+
  (a.broken>0?slots[a.broken]+' severed. '+severEffect(a.broken)+'. ':'')+
  'Your HP '+pit.hp+'. Rival HP '+pit.foe+'.'+relayOutcome())
}
function railTick(n){
 if(!pit.done&&n>=1&&railRound.ready!==pit.turn){
  railRound.ready=pit.turn
  const q=pit.cue()
  if(q.hot)fx('lf'+q.kind)
  const a=pit.last,impact=a.penalty?a.message+'. '+a.penalty+' hazard damage. ':''
  ann(impact+(a.transition?'Phase change. ':'')+railCall(q)+relayForecast())
 }else if(pit.done&&n>=1.24){
  ringPanel='result'
  fx(pit.won?(railRound.first&&pit.bout===2?'champ':'win'):'miss')
  railVerdict()
 }
}
function railVerdict(){
 ann((pit.won?pit.enemy.name+' defeated. ':'Knocked out. ')+railAdvice()+
  ' H plays the knockout. R retries. Escape returns to the platform.')
}
// Keep the pre-strike cue and phase visible for the motion, and on every
// stepped frame of the replay. The animation must not recommend the next
// exchange while the last attack is still on screen.
function railMoment(p){return {cue:p.cue(),energy:p.energy}}
function railBefore(n){
 return pit.turn&&(shape==='replay'||n<1)?(shape==='replay'?film:railRound).before:null
}
function railStage(y,impact){
 const x=mobile?-200:0
 ctx.drawImage(art.freight_pit,x,y)
 for(let i=0;i<2;i++){
  const bob=reduced?0:2+2*Math.sin(4*ringClock()+i*2.7)
  ctx.drawImage(art.freight_crowd,i*680,0,680,152,x+i*680,y+288-bob,680,152+bob)
 }
 ctx.save()
 ctx.globalAlpha=reduced?.65:.605+.105*Math.sin(6*ringClock())+.2*impact
 ctx.drawImage(art.freight_voltage,x,y+138)
 ctx.restore()
}
function railMark(q,slot){
 if(!q||q.kind==='none')return
 if(q.kind==='plate'){
  if(q.slot!==slot)return
  const [x,y]=[null,[212,171],[111,146],[276,218]][slot]
  ctx.drawImage(art.lf0_plate,x-48,y-48);return
 }
 if(slot!==(q.kind==='siphon'?3:2))return
 if(q.kind==='siphon'&&q.title==='OVERDRIVE OPEN')return
 ctx.save();ctx.globalAlpha=q.hot?1:.18
 ctx.drawImage(art['lf'+pit.bout+'_'+q.kind],0,0)
 ctx.restore()
}
function railThumb(slot,x,y,sz){
 const [cx,cy,side]=[null,[151,157,318],[140,193,258],[287,216,184]][slot]
 ctx.save();ctx.translate(x,y);ctx.scale(sz/side,sz/side);ctx.translate(-cx,-cy)
 plate('lf'+pit.bout+'_'+slots[slot].toLowerCase());ctx.restore()
}
function railSignal(q,energy){
 const m=mobile,warn=q.hot,ink=warn?G:C
 const x=m?216:463,y=m?391:154,bw=m?528:434,bh=m?112:91
 const jam=warn&&q.kind==='siphon',full=energy===3
 if(jam)big('JAMMED',m?485:329,m?342:117,m?32:24,ringRed,m?'center':'left')
 else if(pit.trait_family>=0){
  const a=pit.last,i=pit.trait_family
  const text=a.refund?'+'+a.refund+' CHARGE':a.absorbed?'BLOCKED '+a.absorbed:familyName(i)
  big(text,m?485:329,m?342:117,m?32:23,familyInk[i],m?'center':'left',m?244:121)
 }
 if(q.title&&full&&!jam&&!m)big('FULL',485,117,23,G)
 if(!q.title)return
 rect(x,y,bw,bh,warn?'#361e17f8':'#061830f8',ink,warn?3:2,10)
 const risk=warn?(m?131:105):0
 big(q.title,x+(bw-risk)/2,y+bh*.304,m?41:34,ink,'center',bw-risk-20)
 if(warn){
  rect(x+bw-risk,y+9,risk-11,bh*.42,ink,null,0,6)
  big('−'+q.cost+' HP',x+bw-(risk+11)/2,y+bh*.304,m?33:26,K,'center',risk-20)
 }
 label(q.hint,x+bw/2,y+bh*.739,m?30:22,W,'center','Ui',bw-24)
}
function railOutcome(i,r){
 if(r.damage===pit.foe)return 'KO'
 if(r.taken===pit.hp)return 'FATAL'
 if(r.blocked)return r.trigger==='siphon'?'JAMMED':'BOUNCE'
 if(r.trigger)return r.trigger.toUpperCase()
 if(r.broken>0)return 'SEVER'
 if(r.counter)return 'COUNTER'
 if(i===3)return 'BURST'
 return r.damage?'TRADE':r.taken?'MISS':'STANDOFF'
}
function railStats(r){
 return 'Hit '+r.damage+(r.joint?' + '+r.joint+' joint':'')+'   /   Take '+r.taken
}
function railMove(i,running){
 const m=mobile,id='attack'+i,r=pit.preview(i),on=r.enabled&&!running
 const x=m?23+i%2*464:21+i*332,y=m?1076+Math.floor(i/2)*167:657
 const bw=m?449:321,bh=m?149:120,mid=x+bw/2
 const danger=r.trigger||r.taken===pit.hp
 const fill=on?(focus===id?W:danger?'#ff8d71':[C,'#ff9d61','#96bdff',G][i]):'#19304a'
 const ink=on?K:S
 rect(x,y+6,bw,bh,'#020a19',null,0,11)
 rect(x,y,bw,bh,fill,on?W:'#304664',2,11)
 const top=y+bh*.245,z=m?39:31
 rect(x+13,top-z/2,z,z,ink,null,0,5)
 big(fightTag(i),x+13+z/2,top,m?32:25,fill,'center',z-3)
 big(pit.moves[i].toUpperCase(),x+z+24,top,m?44:35,ink,'left',bw*.48)
 if(on){
  const tx=x+bw*.68
  rect(tx-11,top-z/2,bw*.32-1,z,ink,null,0,4)
  big(railOutcome(i,r),tx+bw*.16-11,top,m?30:23,fill,'center',bw*.32-10)
  label(railStats(r),mid,y+bh*.55,m?30:22,ink,'center','Ui',bw-21)
  big('CHARGE',x+15,y+bh*.817,m?28:21,ink)
  const step=m?33:24
  for(let j=0;j<3;j++)rect(x+(m?111:85)+j*step,y+bh*.817-step*.24,step-6,step*.48,j<r.charge?ink:null,ink,2,2)
  const q=pit.cue()
  const special=r.penalty?'INCL. '+r.penalty+' '+r.trigger.toUpperCase():r.refund?'REFUND +'+r.refund:
   r.broken>0?slots[r.broken]+' CUT':r.absorbed?'BLOCK '+r.absorbed:
   q.hot&&q.kind==='press'&&!r.trigger&&r.counter?'PRESS STOP':
   q.hot&&q.kind==='ram'&&i===3?'RAM BLOCK':''
  if(special)big(special,x+bw-15,y+bh*.817,m?27:20,ink,'right',bw*.445)
  zone(id,x,y,bw,bh)
 }else if(!running&&!pit.done)big(pit.energy+' / 3 CHARGE',mid,y+bh*.658,m?36:29,S,'center')
}
function railLog(running){
 const m=mobile,p=pit,a=p.last,q=p.cue()
 let title=running?p.moves[a.action].toUpperCase()+'   /   '+ringTarget(a.target):
  p.done?p.won?'KNOCKOUT':'KNOCKED OUT':a.transition?'PHASE 2    /    RUSH':
  a.message?a.message.toUpperCase():'PICK YOUR TARGET'
 let detail=p.turn?'Hit '+a.dealt+(a.joint_damage?' + '+a.joint_damage+' joint':'')+'   /   Took '+a.taken:
  'Counters give two charges.'
 if(a.penalty)detail+=' incl. '+a.penalty+' '+a.trigger
 if(!running&&!p.done&&p.bout===0&&q.slot===p.target){
  title='PLATED   /   '+ringTarget(p.target)
  detail='Switch targets to avoid a rebound.'
 }
 big(title,m?w/2:23,m?869:593,m?37:29,G,m?'center':'left',m?913:449)
 label(detail,m?w/2:23,m?910:627,m?28:20,W,m?'center':'left','Ui',m?910:450)
}
function railAdvice(){
 if(pit.bout===0)return 'Turnstile remembers the '+ringTarget(railSeries.memory||1).toLowerCase()+'. Aim elsewhere next time.'
 if(pit.won)return pit.bout===1?'The Auditor is waiting on the last car.':'Return to the platform to check on Porter 7.'
 return pit.bout===1?'Sever the arm or spend Overdrive when the ram hits.':
  pit.phase?'Save full charge. Counter the press on impact.':'Cut the claw or counter before spending Overdrive.'
}
function railOverlay(x,y,bw,bh){
 const m=mobile,mid=w/2,row=v=>y+v*bh/670,buttonH=m?112:87
 const pause=ringPanel==='pause',boss=pit.enemy.name.toUpperCase(),win=pit.won
 if(pause){
  const q=railBefore(animTime()/strikeLen())?.cue||pit.cue()
  big('LAST FREIGHT   /   PAUSED',mid,row(65),m?58:49,C,'center',bw-50)
  big(q.title,mid,row(133),m?49:42,G,'center')
  label(q.hint,mid,row(185),m?35:26,W,'center','Ui',bw-63)
  const tactic=pit.bout===0?'The plate follows hits. Cut a limb to drop it.':
   pit.bout===1?'The ram hits every fourth turn. Cut the arm to disable it.':
   !q.phase?'The coil steals Overdrive. A full counter gives you one safe turn.':'A full-charge counter stops the press. Overdrive cannot.'
  wrap(tactic,mid,row(249),bw-84,m?35:29,m?47:37,W)
  rect(x+31,row(330),bw-62,row(455)-row(330),'#162f4b',null,0,7)
  big('JAB  ›  SMASH       SMASH  ›  GUARD       GUARD  ›  JAB',mid,row(364),m?36:30,G,'center',bw-87)
  const tip=pad.active?keymap.live.ring.slice(4).join(' / ')+' to aim.':m?'Tap a target.':fightTag(4)+' switches targets.'
  label('Counters add two charges. '+tip,mid,row(417),m?30:24,S,'center','Ui',bw-80)
  label('Leaving now resets this fight. No entry fee.',mid,row(505),m?33:25,W,'center','Ui',bw-58)
 }else{
  const col=win?C:ringRed
  big('LAST FREIGHT   /   '+boss,mid,row(59),m?42:34,G,'center',bw-60)
  big(win?railRound.first?FREIGHT.terminus[pit.bout].result:'KNOCKOUT':'KNOCKED OUT',mid,row(130),m?75:64,W,'center',bw-60)
  const s=m?.78:.59
  glow(mid,row(295),m?211:173,col+'78')
  ringShadow(mid,row(411),s,col)
  fighter(win?pit.parts:pit.enemy.parts,mid,row(411),s,1,1,win?{paint:yard.paint}:{rail:true,lost:pit.severed})
  big((win?buildName(yard):boss)+' WINS   /   '+pit.turn+' TURNS',mid,row(455),m?43:36,col,'center',bw-67)
  label(railAdvice(),mid,row(513),m?32:24,W,'center','Ui',bw-56)
 }
 const exitFirst=pause||!win
 button(exitFirst?'railLeave':'railRetry',x+23,row(555),241,buttonH,exitFirst?'L   PLATFORM':'R   RETRY',B,m?38:33)
 button(pause?'railRetry':'railKO',x+279,row(555),229,buttonH,pause?'R   RETRY':'H   KO REPLAY',B,m?38:32)
 button(pause?'resume':win?'railLeave':'railRetry',x+523,row(555),bw-546,buttonH,
  pause?'ESC   RESUME':win?'ENTER   PLATFORM':'ENTER   RETRY',pause||win?C:G,m?42:34)
}
