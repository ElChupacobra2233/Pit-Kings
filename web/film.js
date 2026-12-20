// Only real tournament turns enter the recorder. The KO, the purse and
// the finished tape go into the same profile write, before the animation.
let recorder=null,finishingTape=null,sparring=null,film=null
function beginRecording(){
 sparring=null;finishingTape=null
 recorder=new Tape()
 if(!recorder.start(pit,yard.paint,yard.callsign))recorder=null
}
function recordTurn(){
 if(!recorder?.record(pit))recorder=null
 if(!pit.done||!yard.resolve_bout(pit))return
 const data=recorder?.dump()
 if(data?.v)lastBout=finishingTape=data
 recorder=null
 save()
}

// An unlocked cup can be studied even while a tournament is in progress.
// The two tapes on the wall are independent of this practice selection.
const room={cup:0,rival:0,from:'garage',last:null,pin:null,replace:''}
function reel(data){
 const tape=Tape.validate(data)
 if(!tape.v)return null
 const result=Tape.seek(tape,tape.moves.length)
 return {tape,name:buildName(tape),rival:result.enemy.name,won:result.won}
}
const alreadyPinned=()=>room.last&&room.pin&&room.last.tape.stamp===room.pin.tape.stamp
const foeCard=()=>pit.cups[room.cup].bouts[room.rival]
function openFightRoom(){
 if(yard.pending>=0||!['garage','cups'].includes(shape))return
 room.from=shape;room.replace=''
 room.last=reel(lastBout);room.pin=reel(pinnedBout)
 if(yard.tier>=0){room.cup=yard.tier;room.rival=yard.bout}
 else if(room.last){room.cup=room.last.tape.cup;room.rival=room.last.tape.bout}
 if(!yard.cup_open(room.cup)){room.cup=0;room.rival=0}
 shape='fightRoom';focus='';fx('toggle')
 ann('Fight room. Free practice against '+foeCard().name+'. C opens Championships. Q, W, E choose a cup. 1 to 3 choose a rival. Enter to spar.'+
  (room.last?' R plays the last bout, P pins it.':' Finish a tournament bout to record it.')+
  (room.pin?' V plays the pinned bout.':'')+' Escape to return.')
}
function roomKey(k){
 if(room.replace)return ({escape:'keepPin',enter:room.replace,' ':room.replace,arrowleft:'switchPin',arrowright:'switchPin',tab:'switchPin'})[k]
 if(/^[qwe]$/.test(k))return 'league'+'qwe'.indexOf(k)
 if(/^[123]$/.test(k))return 'rival'+(+k-1)
 if(k==='arrowup'||k==='arrowdown')return 'rival'+((room.rival+(k==='arrowup'?2:1))%3)
 if(k==='arrowleft'||k==='arrowright')return 'league'+((room.cup+(k==='arrowleft'?2:1))%3)
 return ({c:'championships',enter:'spar',' ':'spar',r:'watchLast',v:'watchPin',p:'pin',f:'back',escape:'back',g:'back',l:'home'})[k]
}
function pinLast(){
 const selected=reel(lastBout)
 room.replace=''
 if(!selected)return
 pinnedBout=selected.tape;room.pin=selected
 save();fx('install')
 ann(selected.name+' versus '+selected.rival+' pinned.'+(storageOK?' V to watch.':' Saving unavailable. Keep this session open.'))
}
function roomAction(id){
 if(room.replace){
  if(id==='switchPin'){
   room.replace=room.replace==='keepPin'?'replacePin':'keepPin'
   ann(room.replace==='keepPin'?'Keep pinned replay.':'Replace pinned replay.');fx('toggle')
  }else if(id==='keepPin'){room.replace='';ann('Pinned replay kept.');fx('toggle')}
  else if(id==='replacePin')pinLast()
  return
 }
 if(id==='championships'){openBelts();return}
 if(id==='home'){home();return}
 if(id==='back'){shape=room.from;fx('toggle');ann(shape==='cups'?'Tournaments.':'Pit garage.');return}
 if(/^league[0-2]$/.test(id)){
  const cup=+id[6]
  if(!yard.cup_open(cup)){ann('Win '+pit.cups[cup-1].name+' to unlock this cup.');return}
  room.cup=cup
  room.rival=0
  ann(pit.cups[cup].name+'. '+foeCard().name+' selected. Enter to spar.');fx('toggle')
 }
 if(/^rival[0-2]$/.test(id)){
  room.rival=+id[5]
  ann(foeCard().name+'. Opens with '+pit.moves[foeCard().pattern[0]]+'. Enter to spar.');fx('toggle')
 }
 if(id==='spar')startPractice()
 if(id==='watchLast'&&room.last)openReplay(room.last.tape)
 if(id==='watchPin'&&room.pin)openReplay(room.pin.tape)
 if(id==='pin'&&room.last&&!alreadyPinned()){
  if(room.pin){
   room.replace='keepPin';fx('toggle')
   ann('Replace the pinned replay? Left or right to change, Enter to confirm. Keep selected.')
  }else pinLast()
 }
}
function startPractice(){
 if(!yard.cup_open(room.cup)||yard.pending>=0)return
 const drill=Tape.practice(room.cup,room.rival,yard.fit,yard.rules())
 if(!drill)return
 sparring={previous:sparring?.previous||pit,counters:0,misses:[0,0,0]}
 pit=drill;shape='arena';ringPanel='';ringSound=0;turnAt=-10
 fx('bell')
 ann('Practice against '+pit.enemy.name+'. Incoming '+pit.moves[pit.intent]+'. No prizes. T changes target. F leaves practice.'+relayIntro())
}
function leavePractice(){
 pit=sparring.previous;sparring=null;ringPanel='';shape='fightRoom'
 turnAt=-10;ringSound=0;fx('toggle')
 ann('Fight Room. '+foeCard().name+' selected. Enter to spar. Escape to return.')
}
function scorePractice(){
 if(pit.last.counter)sparring.counters++
 else if(!pit.last.dealt&&pit.last.taken)sparring.misses[pit.last.intent]++
}
function cornerTip(){
 const misses=sparring.misses,move=misses.indexOf(Math.max(...misses))
 if(misses[move])return ['Guard parries a Jab and hits back.','Jab interrupts a Smash.','Smash breaks through a Guard.'][move]
 if(pit.severed<0)return 'Aim at the arm to weaken your rival’s punches.'
 if(pit.condition<PITDATA.joints.clean)return 'Counter to sever a joint without wearing it down.'
 return 'Your clean break would keep '+pit.condition+'% condition in a cup.'
}
function practiceEnd(){
 ringPanel='result';fx(pit.won?'win':'miss')
 ann((pit.won?'Practice win. ':'Practice loss. ')+sparring.counters+' counters. '+cornerTip()+' Enter to rematch or Escape for the Fight Room.')
}

// Position is in turns, including a short hold after each hit. Seeking
// rebuilds a settled Pit from the recorded inputs, never from a live save.
function openReplay(source,highlight=false,codec=Tape){
 const data=codec.validate(source)
 if(!data.v)return
 const at=highlight?data.moves.length-1:0,opening=codec.seek(data,at)
 if(!opening)return
 film={data,at,codec,duration:1.18,slow:highlight,playing:true,last:clock,drag:null,
  previous:{pit,shape,ringPanel,ringSound,elapsed:animTime()}}
 if(data.event&&at)film.before=railMoment(codec.seek(data,at-1))
 shape='replay';pit=opening;ringPanel='';ringSound=7
 turnAt=at?(at-1)*film.duration:-10
 setupTransport()
 fx('toggle')
 ann('Replay. '+buildName(data)+' versus '+pit.enemy.name+'. Space pauses. Arrows step. S for slow motion. H for knockout. Escape goes back.'+relayIntro())
 return true
}
function closeReplay(){
 const old=film.previous,event=film.data.event,bout=pit.bout
 pit=old.pit;shape=old.shape;ringPanel=old.ringPanel;ringSound=old.ringSound
 turnAt=clock-old.elapsed;film=null;focus=''
 if(event){
  if(shape==='terminus')railBack(bout)
  else railVerdict()
  return
 }
 fx('toggle');ann(ringPanel==='result'?'Bout result. Enter to continue.':'Fight Room. Escape to return.')
}
function replayKey(k){
 return ({escape:'replayBack',' ':'play',enter:'play',arrowleft:'previous',arrowright:'nextTurn',
  s:'slow',h:'finish',home:'rewind'})[k]
}
function positionReplay(at,manual=false){
 const n=film.data.moves.length
 at=Math.min(n,Math.max(0,at))
 const turn=Math.ceil(at)
 if(turn!==pit.turn){
  const frame=film.codec.seek(film.data,turn)
  if(!frame){closeReplay();return}
  if(film.data.event)film.before=turn?railMoment(turn===pit.turn+1?pit:film.codec.seek(film.data,turn-1)):null
  pit=frame;ringSound=0
 }
 film.at=at
 turnAt=turn?(turn-1)*film.duration:-10
 if(manual){
  // Skipping through a dozen turns should not play a dozen impacts.
  const passed=animTime()/strikeLen()
  ringSound=(passed>=.27?1:0)|(passed>=.63?2:0)|(passed>=floorTime()?4:0)
 }else if(turn)impactSounds(animTime()/strikeLen())
 if(at===n){
  film.playing=false
  ann('Replay complete. '+(pit.won?buildName(film.data):pit.enemy.name)+' won. Space restarts. Escape returns.')
 }
}
function replayTick(){
 if(!film.playing||document.hidden)return
 const elapsed=Math.max(0,clock-film.last)
 film.last=clock
 positionReplay(film.at+elapsed*(film.slow?.5:1)/film.duration)
}
function replayAction(id){
 const n=film.data.moves.length
 if(id==='replayBack'){closeReplay();return}
 if(id==='previous'||id==='nextTurn'){
  film.playing=false
  positionReplay(pit.turn+(id==='previous'?-1:1),true)
  ann('Turn '+pit.turn+' of '+n+'. '+(pit.last.message||'Opening stance')+'. Your HP '+pit.hp+'. Rival HP '+pit.foe+'.'+relayOutcome())
 }else if(id==='play'){
  if(film.at===n)positionReplay(0,true)
  film.playing=!film.playing
  ann(film.playing?'Playing.':'Paused. Arrows step between turns.')
 }else if(id==='slow'){
  film.slow=!film.slow;ann(film.slow?'Half speed.':'Normal speed.')
 }else if(id==='rewind'||id==='finish'){
  positionReplay(id==='rewind'?0:n-1,true)
  if(id==='finish')film.slow=true
  film.playing=true
  ann(id==='rewind'?'Replay restarted.':'Knockout highlight.')
 }else return
 film.last=clock
 fx('toggle')
}
let transportBound=false
function setupTransport(){
 if(transportBound)return
 transportBound=true
 // Bind once, on demand. The canvas owns no scroll or drag handlers
 // outside playback, including in the no-storage combat lab.
 const scrub=e=>{
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*w/r.width
  positionReplay((x-film.left)/film.span*film.data.moves.length,true)
 }
 canvas.addEventListener('pointerdown',e=>{
  if(shape!=='replay'||e.button!==0||cursor(e)!=='scrub')return
  e.preventDefault();e.stopImmediatePropagation();canvas.focus({preventScroll:true})
  film.drag=e.pointerId;film.playing=false;canvas.setPointerCapture(e.pointerId)
  scrub(e)
 },true)
 canvas.addEventListener('pointermove',e=>{
  if(shape==='replay'&&film.drag===e.pointerId)scrub(e)
 })
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{
  if(shape==='replay'&&film.drag===e.pointerId)film.drag=null
 })
 canvas.addEventListener('wheel',e=>{
  if(shape!=='replay'||e.ctrlKey||(!e.deltaX&&!e.deltaY))return
  e.preventDefault()
  if(clock-(film.wheel??-1)<.12)return
  film.wheel=clock
  replayAction((e.deltaY||e.deltaX)>0?'nextTurn':'previous')
 },{passive:false})
 const pause=()=>{if(shape==='replay'&&film.playing){film.playing=false;ann('Replay paused.')}}
 window.addEventListener('blur',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
}
function roomDraw(){
 const m=mobile
 rect(0,0,w,h,K);plate('pit',(w-1360)/2,m?20:0)
 rect(0,0,w,h,'#030b1d91')
 pitHeader('FIGHT ROOM','',true)
 const x=22,y=m?128:110,bw=m?916:790,bh=m?687:666
 rect(x,y,bw,bh,'#07182bef','#3c6080',2,12)
 const title=y+(m?40:42)
 big('FREE PRACTICE',x+22,title,m?40:34,W)
 big(yard.tier>=0?'CUP ON HOLD':'NO REWARDS',x+bw-21,title,m?30:22,S,'right')
 const pitch=(bw-24)/3,wide=pitch-12,t=m?207:189,top=m?312:277,high=m?347:348
 for(let i=0;i<3;i++){
  const cup=pit.cups[i],open=yard.cup_open(i),ink=cupInk[i],id='league'+i,active=room.cup===i
  const l=x+18+i*pitch,height=m?86:70
  rect(l,t,wide,height,active?ink:focus===id?'#264761':open?'#142d48':'#112035',active?W:open?ink:'#38536e',2,7)
  big('QWE'[i]+'   '+cup.name.toUpperCase(),l+wide/2,t+height*(open?.5:.35),m?32:26,active?K:open?W:S,'center',wide-20)
  if(!open)big('LOCKED',l+wide/2,t+height*.74,m?23:17,S,'center')
  else zone(id,l,t,wide,height)
 }
 const tone=cupInk[room.cup]
 for(let i=0;i<3;i++){
  const l=x+18+i*pitch,id='rival'+i,on=i===room.rival,cx=l+wide/2
  const foe=pit.cups[room.cup].bouts[i],edge=on?C:focus===id?W:'#405d78'
  rect(l,top,wide,high,grad(top,top+high,on?'#1c545d':'#20334e','#0b162e',on?'#113e4a':'#10233d'),edge,on?4:2,10)
  rect(l+10,top+11,m?42:35,m?43:35,on?C:'#38546e',null,0,5)
  big(''+(i+1),l+(m?31:27),top+(m?32:28),m?32:26,on?K:W,'center')
  big(foe.name.toUpperCase(),cx+(m?23:19),top+(m?32:28),m?35:31,on?C:W,'center',wide-(m?71:62))
  const foot=top+267,scale=m?.53:.516
  glow(cx,foot-109,151,tone+'42')
  ringShadow(cx+22,foot,scale,tone)
  fighter(foe.parts,cx+27,foot,scale,-1,3*i)
  rect(l+15,top+289,wide-30,2,edge)
  big('OPENS   /   '+pit.moves[foe.pattern[0]].toUpperCase(),cx,top+318,m?28:23,on?C:S,'center',wide-18)
  zone(id,l,top,wide,high)
 }
 const low=m?680:651,back=m?281:233,buttonH=m?112:100
 button('back',x+17,low,back,buttonH,room.from==='cups'?'‹   CUPS':'‹   GARAGE',B,m?36:32)
 button('spar',x+back+33,low,bw-back-50,buttonH,'ENTER   SPAR    /    '+foeCard().name.toUpperCase(),G,m?42:35)
 const side=m?22:831,sy=m?834:110,panel=m?916:507
 rect(side,sy,panel,m?572:666,'#07182bf5','#3c6080',2,12)
 big('REPLAYS',side+22,sy+39,m?40:34,W)
 big('TOURNAMENTS ONLY',side+panel-23,sy+39,m?27:21,S,'right')
 reelCard(side+17,sy+(m?77:79),panel-34,m?229:273,room.last,false)
 reelCard(side+17,sy+(m?322:371),panel-34,m?229:273,room.pin,true)
 if(room.replace)pinDialog()
}
function reelCard(x,y,bw,bh,clip,pinned){
 const m=mobile,col=pinned?G:C
 rect(x,y,bw,bh,grad(y,y+bh,'#1b3450','#10213b'),clip?col:'#395572',2,9)
 big(pinned?'PINNED':'LAST BOUT',x+18,y+(m?35:31),m?34:26,col)
 if(!clip){
  const cx=x+(m?109:84),cy=y+bh*.568,r=m?66:55
  // The empty deck is a steel film reel. A recorded bout replaces it
  // with the robot exactly as it entered the tournament.
  ctx.save();ctx.translate(cx,cy)
  dot(0,0,r,'#29425f','#527494',3)
  for(let i=0;i<6;i++){
   ctx.rotate(Math.PI/3)
   dot(r*.61,0,r*.24,'#09192d','#64839e',2)
  }
  circleBolt(0,0,r*.21);ctx.restore()
  const text=x+(m?225:163)
  big(pinned?'SAVE A FAVORITE':'NO BOUT YET',text,cy-(m?25:32),m?39:29,W)
  label(pinned?'Pin the last bout to keep it.':'Finish a tournament bout.',text,cy+(m?24:15),m?30:21,S,'left','Ui',x+bw-text-15)
  if(!m)stripe(x+19,y+bh-39,bw-38,11,'#32516b',9)
  return
 }
 const result=clip.won?'WIN':'LOSS'
 big(result+'   /   '+clip.tape.moves.length+' TURNS',x+bw-(m?316:17),y+(m?35:31),m?28:22,clip.won?lime:'#ff9076','right')
 const px=x+(m?91:76),foot=y+(m?208:176),s=m?.375:.298
 ringShadow(px,foot,s,col)
 fighter(clip.tape.fit,px,foot,s,1,1,{paint:clip.tape.paint})
 const tx=x+(m?202:174),mid=y+(m?119:100)
 big(clip.name,tx,mid,m?39:34,W,'left',m?351:bw-187)
 big('VS   '+clip.rival.toUpperCase(),tx,mid+(m?48:42),m?30:24,S,'left',m?353:bw-188)
 const bx=m?x+bw-278:x+14,by=m?y+(pinned?56:14):y+bh-79
 const full=m?262:bw-28,buttonH=m?(pinned?116:94):65
 button(pinned?'watchPin':'watchLast',bx,by,pinned||m?full:full-166,buttonH,pinned?'V   WATCH PINNED':'R   WATCH LAST',col,m?33:27)
 if(pinned)return
 const left=m?bx:bx+full-154,top=m?by+107:by,wide=m?full:154
 if(!alreadyPinned())button('pin',left,top,wide,buttonH,'P   PIN',B,m?32:26)
 else big('PINNED',left+wide/2,top+buttonH/2,m?30:25,G,'center')
}
function pinDialog(){
 const m=mobile,bw=m?906:795,bh=m?512:402,x=(w-bw)/2,y=(h-bh)/2
 buttons=[];rect(0,0,w,h,'#02091ccf')
 rect(x,y,bw,bh,'#11263f','#7285a0',3,13)
 stripe(x+16,y+9,bw-32,10,G)
 big('REPLACE PINNED REPLAY?',w/2,y+bh*.19,m?56:46,G,'center')
 for(const [i,clip] of [room.pin,room.last].entries()){
  const text=(i?'NEW':'OLD')+'     /     '+clip.name+'   VS   '+clip.rival.toUpperCase()
  big(text,w/2,y+bh*(.36+.122*i),m?37:31,i?C:S,'center',bw-55)
 }
 label('Left or right to choose. Escape keeps the old replay.',w/2,y+bh*.632,m?30:23,W,'center','Ui',bw-52)
 const span=(bw-68)/2,top=y+bh*.734,height=m?111:83,keep=room.replace==='keepPin'
 button('keepPin',x+25,top,span,height,keep?'ENTER   KEEP OLD':'KEEP OLD',keep?C:B,m?39:32)
 button('replacePin',x+43+span,top,span,height,keep?'REPLACE':'ENTER   REPLACE',keep?B:G,m?39:32)
}
function practiceResult(x,y,bw,bh){
 const m=mobile,cx=w/2,col=pit.won?C:ringRed
 big('FREE PRACTICE    /    '+pit.enemy.name.toUpperCase(),cx,y+bh*.095,m?43:35,col,'center')
 big(pit.won?'PRACTICE WIN':'PRACTICE LOSS',cx,y+bh*.205,m?78:63,W,'center')
 const s=m?.74:.55,foot=y+bh*.60
 glow(cx,foot-115,m?248:192,col+'66');ringShadow(cx-34,foot,s,col)
 fighter(pit.won?pit.parts:pit.enemy.parts,cx-34,foot,s,1,1,pit.won?{paint:yard.paint}:{lost:pit.severed})
 big(sparring.counters+' COUNTERS     /     '+pit.turn+' TURNS',cx,y+bh*.676,m?48:38,col,'center')
 label(cornerTip(),cx,y+bh*.758,m?31:25,W,'center','Ui',bw-50)
 const top=y+bh*.825,height=m?112:87
 button('leavePractice',x+24,top,327,height,'F   FIGHT ROOM',B,m?40:34)
 button('rematch',x+368,top,bw-392,height,'ENTER   REMATCH',G,m?44:38)
}
function replayDraw(){
 const m=mobile,y=m?842:568,n=film.data.moves.length,a=pit.last,done=film.at===n
 rect(0,y,w,h-y,grad(y,h,'#0d1c33','#08152a','#071326'))
 rect(0,y,w,2,'#43607e')
 const header=m?891:601,state=done?'END':film.playing?'PLAYING':'PAUSED'
 const accent=done?G:film.playing?C:W
 big('TURN   '+pit.turn+' / '+n,26,header,m?41:31,W)
 big(state+'      '+(film.slow?'0.5×':'1×'),w-26,header,m?38:28,accent,'right')
 let report=pit.cups[pit.cup].name.toUpperCase()+'    /    OPENING STANCE'
 if(pit.turn){
  const move=pit.moves[a.action].toUpperCase()+'   /   '+ringTarget(a.target)
  const event=a.broken>0?slots[a.broken]+' SEVERED    '+severEffect(a.broken):a.message.toUpperCase()
  report=move+'     •     '+event+(a.penalty?'  −'+a.penalty+' HP':'')
 }
 if(done){
  const reason=a.penalty?a.message.toUpperCase()+' −'+a.penalty+' HP':'KNOCKOUT'
  report=(pit.won?buildName(film.data):pit.enemy.name.toUpperCase())+' WINS    /    '+reason
 }
 big(report,w/2,m?955:header,m?35:28,G,'center',m?909:902)
 const left=m?53:45,span=w-left*2,rail=m?1020:651,cursor=left+span*film.at/n
 film.left=left;film.span=span
 rect(left,rail-6,span,12,'#31506f',null,0,6)
 if(cursor>left)rect(left,rail-6,cursor-left,12,C,null,0,6)
 for(let i=0;i<=n;i++){
  const p=left+span*i/n
  dot(p,rail,m?10:7,i===n?G:i<=film.at?C:'#789ebd',K,2)
 }
 dot(cursor,rail,m?21:15,W,focus==='scrub'?G:C,4)
 zone('scrub',left-24,rail-(m?43:26),span+48,m?90:53)
 const back=film.previous.shape==='arena'?'RESULT':film.data.event?'PLATFORM':'ROOM'
 const list=[
  ['replayBack','ESC',back],['rewind','HOME','RESTART'],['previous','←','PREV'],
  ['play','SPACE',done?'PLAY AGAIN':film.playing?'PAUSE':'PLAY',C],['nextTurn','→','NEXT'],
  ['slow','S',film.slow?'NORMAL':'SLOW MO',film.slow?G:B],['finish','H','KO REPLAY',G]
 ]
 let x=22
 for(const [i,[id,key,caption,color=B]] of list.entries()){
  const first=i>=2&&i<=4,offset=first?i-2:i<2?i:i-3
  const pitch=first?309:232
  const side=m?22+pitch*offset:x,top=m?(first?1090:1254):690
  const width=m?pitch-12:[160,183,141,245,141,175,199][i],height=m?145:86
  button(id,side,top,width,height,null,color)
  const ink=color===B?W:K
  big(key,side+width/2,top+height*.265,m?30:20,color===B?S:K,'center')
  big(caption,side+width/2,top+height*.673,m?41:30,ink,'center',width-16)
  x+=width+12
 }
}
