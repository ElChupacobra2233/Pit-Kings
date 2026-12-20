// Return to Sender. Nothing is awarded by the animation. Only Yard settles
// a job, starts a cup, changes the route or enables the relay.
const freight={page:'',time:0,frame:0,choice:1,caption:-1}
function freightSilence(){
 for(const key of ['radio','hatch','freight']){
  waitingFX.delete(key)
  if(sounds[key])for(const voice of activeFX)if(voice.buffer===sounds[key])voice.stop()
 }
}
function freightPage(page){
 freightSilence()
 freight.page=page;freight.time=0;freight.frame=performance.now();freight.caption=-1;focus=''
 if(page==='reveal'){
  fx('hatch')
  ann(FREIGHT.captions[0]+' Press Enter to skip.')
  freight.caption=0
 }else{
  const card=FREIGHT[page]
  if(page==='choice')freight.choice=yard.route||1
  const choices=FREIGHT.routes.map(line=>line.join('. ')).join('. ')
  const action=page==='choice'?choices+'. Arrows to select. Enter to send.':
   'Enter to '+card.action+'.'+(yard.relay_unlocked()?' C changes line. R replays the lift.':'')
  const speaker=['evidence','choice','depot','pit'].includes(page)?'Porter 7':'Patch'
  ann(speaker+'. '+card.a+' '+card.b+' '+controlHint(page,card.hint)+' '+action+' Escape returns to the yard.')
 }
 syncMusic()
}
function openFreight(){
 if(!street||shape||yard.pending>=0)return
 halt();shape='freight';noticeEnd=0
 if(audio&&!muted&&!document.hidden)for(const k of ['radio','hatch','freight'])if(!sounds[k])requestClip(k)
 freightPage(yard.freight_step())
 fx('radio')
}
function freightTick(now){
 const dt=Math.max(0,Math.min(.35,(now-freight.frame)/1000))
 freight.frame=now
 if(document.hidden)return
 const old=freight.time
 freight.time+=dt
 if(freight.page!=='reveal')return
 if(old<1.35&&freight.time>=1.35){
  syncMusic()
  fx('freight')
 }
 const t=freight.time-1.35
 const i=t<0?0:t<3.85?1:t<4.94?2:3
 if(freight.caption!==i){freight.caption=i;ann(FREIGHT.captions[i])}
 if(t>=6.9)freightPage('evidence')
}
function freightKey(k){
 const pick=freight.page==='choice'
 if(pick&&['arrowleft','arrowright','arrowup','arrowdown','tab'].includes(k)){
  freight.choice=3-freight.choice
  focus='';ann(FREIGHT.routes[freight.choice-1].join('. ')+'. Enter to send.');draw()
  return
 }
 const primary=pick?'route'+freight.choice:'followSignal'
 const id=({m:'audio',escape:'leaveRadio',l:'leaveRadio',k:'leaveRadio',enter:primary,' ':primary,c:'changeRoute',r:'returnLift'})[k]
 if(id)act(id)
}
function freightAction(id){
 const page=freight.page,routed=page==='depot'||page==='pit'
 if(id==='leaveRadio'){
  freightSilence();home();return
 }
 if(routed&&id==='changeRoute'){freightPage('choice');fx('toggle');return}
 if(routed&&id==='returnLift'){freightPage('reveal');return}
 if(page==='choice'&&['route1','route2'].includes(id)){
  const next=Number(id[5])
  if(next!==yard.route){
   if(!yard.set_route(next))return
   save()
  }
  freightPage(yard.freight_step());fx('install')
  return
 }
 if(id!=='followSignal')return
 if(page==='reveal'){freightPage('evidence');return}
 if(page==='evidence'){freightPage('choice');fx('toggle');return}
 if(page==='signal'){freightPage('reveal');return}
 if(page==='choice'||page!==yard.freight_step()||yard.pending>=0)return
 freightSilence()
 shape=''
 if(page==='motor')go(0)
 else if(page==='fit'){
  openGarage();rackSlot=3;inspect=3
  ann('Claw selected. Choose Viper in the garage to fit it.')
 }else if(page==='conveyor')enterStation(3)
 else if(routed){openGarage();openRelay()}
 else if(yard.tier>=0||yard.enter(0))openRing()
}

// The call stays within thumb reach without covering a station name or
// catching a click meant for the road. A static waveform works on mute.
function freightDock(){
 const step=yard.freight_step(),done=step==='depot'||step==='pit'
 const [x,y,bw,bh]=mobile?[482,283,448,110]:[1030,126,304,76]
 const color=done?step==='pit'?pink:C:G
 const left=x+bh+10,id='freight'
 rect(x,y+4,bw,bh,K,null,0,8)
 rect(x,y,bw,bh,focus===id?'#234159':'#09192cf6',focus===id?W:color,2,8)
 const h=bh-10
 ctx.drawImage(art[done?'porter':'dealer'],x+5,y+5,h,h)
 big((mobile?'':'K   /   ')+(done?'PORTER 7':'PATCH'),left,y+bh*.28,mobile?32:21,color)
 big(FREIGHT[step].title,left,y+bh*.69,mobile?39:27,W,'left',bw-bh-23)
 for(let i=0;i<6;i++){
  const v=bh*(.045+.091*(reduced?i%3/2:.5+.5*Math.cos(clock*5.5+i*1.4)))
  rect(x+bw-10-(i+1)*bh*.077,y+bh*.28-v,bh*.042,v*2,color)
 }
 zone(id,x,y,bw,bh)
}
function freightScene(){
 const opening=freight.page==='reveal',t=freight.time-1.35
 const open=['evidence','choice','depot','pit'].includes(freight.page)
 let ramp=open?1:opening?cap((t-1.65)/2.65,0,1):0
 if(reduced&&opening)ramp=Number(t>=2.15)
 ramp=ramp*ramp*(3-2*ramp)
 const zoom=(mobile?1.16:1.015)*(reduced?1:1+.066*ramp)
 const j=opening&&!reduced?Math.max(0,1-Math.abs(t-4.31)*6):0
 ctx.save()
 ctx.translate(w/2,(mobile?474:390)+6*j*Math.cos(80*t))
 ctx.scale(zoom,zoom);ctx.translate(-672,-420)
 ctx.drawImage(art.lift,0,0)
 const d=Math.round(104*ramp),sz=190-d
 if(d<104){
  ctx.drawImage(art.lift_left,d,0,sz,328,482,250,sz,328)
  ctx.drawImage(art.lift_right,0,0,sz,328,672+d,250,sz,328)
 }
 const signal=opening&&!reduced?[.98,1.43,2.15].reduce((n,a)=>n+Math.max(0,1-3*Math.abs(a-t)),0):0
 glow(672,166,70+50*signal,'#ff9c254d')
 const bright=opening&&t>=2.15&&t<3&&!reduced
 if(open||opening&&t>=2.15){
  glow(663,440,bright?100:45,'#56fdfca8')
  if(bright)glow(663,440,30,'#d7ffffef')
 }
 if(!reduced&&opening&&t>=-.7&&t<5){
  for(let i=0;i<36;i++){
   const age=t+.7-i%6*.078,k=1-age/2.5
   if(age<0||k<=0)continue
   const s=i%2?1:-1
   ctx.globalAlpha=.3*k
   glow(672+s*(179+age*(57+i%5*12)),534-(49+i%11*9)*age,12+43*age,'#b3edf4c8')
  }
  ctx.globalAlpha=1
 }
 if(!reduced)for(let i=0;i<32;i++){
  const u=(i*.29+clock*(.08+i%3*.024))%1
  dot(278+i*293%795+15*Math.sin(clock+i),602-u*440,1+i%3/2,i%2?'#ffd0708f':'#96faff87')
 }
 ctx.restore()
}
function freightDraw(){
 const page=freight.page,m=mobile,routed=page==='depot'||page==='pit'
 const choice=page==='choice',cinema=page==='reveal'
 const porter=routed||choice||page==='evidence'
 const ink=page==='pit'?pink:porter?C:G,card=FREIGHT[page],c=w/2
 freightScene()
 rect(0,0,w,188,grad(0,188,'#020c1cf0','#030e1c96','#030e1c00'))
 button('leaveRadio',m?717:1143,m?26:25,m?216:184,m?89:60,m?'YARD':'ESC    YARD',B,m?40:27)
 tool('audio',m?609:1064,m?27:25,m?86:60)
 if(cinema){
  const y=m?1044:659
  rect(0,y-150,w,h-y+150,grad(y-150,h,'#030b1600','#040f20ec','#040f20'))
  label(FREIGHT.captions[Math.max(0,freight.caption)],c,y,m?35:26,W,'center','Ui',w-68)
  rect(c-182,y+37,364,4,B);rect(c-182,y+37,364*cap(freight.time/8.25,0,1),4,ink)
  button('followSignal',c-(m?200:136),y+(m?86:62),m?400:272,m?108:57,m?'SKIP':'ENTER    SKIP',B,m?43:24)
  return
 }
 big('LOWER RAIL     /     IRON VALLEY',m?33:41,m?43:34,m?28:20,ink)
 big('RETURN TO SENDER',m?32:40,m?98:78,m?59:51,W)
 const y=m?838:578,bh=m?560:193,x=m?28:40
 rect(x,y+6,w-2*x,bh,K,null,0,14)
 rect(x,y,w-2*x,bh,grad(y,y+bh,'#142d45','#071525'),ink,2,14)
 stripe(x+17,y+1,m?227:152,7,ink,10)
 const size=m?178:151,px=x+(m?25:22),py=y+21
 rect(px,py,size,size,K,ink,2,14)
 ctx.drawImage(art[porter?'porter':'dealer'],px+2,py+2,size-4,size-4)
 if(porter&&!reduced&&freight.time%4.3>4.15){
  const sf=(size-4)/256
  ctx.drawImage(art.porter_lid,px+2+59*sf,py+2+89*sf,82*sf,82*sf)
 }
 const tx=m?252:235,right=m?866:choice?561:641,sy=y+(m?56:35)
 big((porter?'PORTER 7':'PATCH')+(m?'':'    /    '+(routed?'ON AIR':card.title)),tx,sy,m?47:28,ink,'left',right)
 if(m)big(routed?'ON AIR':card.title,tx,y+119,41,W,'left',630)
 if(m)for(let i=0;i<20;i++){
  const v=4+(reduced?i%4*3:11+11*Math.sin(clock*4+i*.82))
  rect(254+i*18,y+171-v,11,2*v,ink)
 }
 for(const [i,line] of [card.a,card.b].entries())
  label(line,m?60:tx,y+(m?246:76)+i*(m?49:34),m?39:26,W,'left','Ui',right)
 label(controlHint(freight.page,card.hint),m?60:tx,y+(m?362:155),m?31:20,ink,'left','Ui',right)
 if(choice){
  FREIGHT.routes.forEach(([name,detail],i)=>{
   const selected=freight.choice===i+1,xx=m?55+i*438:822+i*243,yy=y+(m?417:34),bw=m?411:229,bh=m?113:124
   button('route'+(i+1),xx,yy,bw,bh,null,selected?C:B)
   big(name,xx+bw/2,yy+bh*.32,m?38:29,selected?K:W,'center',bw-15)
   label(detail,xx+bw/2,yy+bh*.7,m?31:19,selected?K:W,'center','Ui',bw-26)
  })
 }else if(routed){
  const wx=m?420:180,xx=m?54:897,yy=y+(m?401:27)
  button('changeRoute',xx,yy,wx,m?58:51,m?'CHANGE LINE':'C    CHANGE LINE',B,m?32:21)
  button('returnLift',xx+wx+14,yy,wx,m?58:51,m?'REPLAY':'R    REPLAY',B,m?32:21)
  button('followSignal',xx,yy+(m?70:66),2*wx+14,m?72:72,card.action,ink,m?39:32)
 }else{
  const steps=[yard.cleared[0],yard.rack[3][3],yard.viper_win,yard.expansion>0]
  const x0=m?56:922,bw=m?848:360,yy=y+(m?430:84)
  if(!m){
   big('LIFT CHECK',x0,y+46,19,S)
   steps.forEach((yes,i)=>rect(x0+141+i*56,y+39,49,12,yes?C:'#40556a'))
  }
  button('followSignal',x0,yy,bw,m?97:78,(m?'':'ENTER    ')+card.action,ink,m?43:27)
 }
}
