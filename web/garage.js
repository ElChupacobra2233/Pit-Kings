// Pit Kings. Salvage is kept in Yard. A fight resolves only when the player
// chooses a move. The presentation replays that turn before accepting another.
const pit=new Pit(),slots=['HEAD','MOTOR','ARM','CLAW']
const familyInk=['#fec040','#ff894b','#8adfff','#a3f54c','#ffce57','#5ae4ff','#ff7758']
const cupInk=['#ffbc46','#6ff5ed','#ff83bf']
const inPit=()=>['garage','cups','arena'].includes(shape)
const callSign=parts=>['DUST','IRON','ICE','FANG','GOLD','STORM','EMBER'][parts[0]]+' '+['JACK','TANK','FIST','VIPER','KING','SURGE','BLAZE'][parts[3]]
let rackSlot=0,inspect=0,mountedAt=-10,turnAt=-10,ringPanel='',ringSound=0
const familyName=i=>pit.families[i].toUpperCase()
const freshName=()=>{let [s,f]=yard.fresh[0];return familyName(f)+' '+slots[s]}
const owned=()=>yard.rack.flat().filter(Boolean).length
const animTime=()=>clock-turnAt
const strikeLen=()=>reduced?.18:.86
function openGarage(){
 if(yard.pending>=0)return
 if(!street&&!g.rush)career=saveIndex()
 halt();street=true;paused=true;shape='garage';over=false;settled='';focus='';noticeEnd=0
 ringPanel='';burstAt=-99
 rackSlot=yard.fresh.length?yard.fresh[0][0]:0
 inspect=yard.fresh.length?yard.fresh[0][1]:yard.fit[rackSlot]
 if(yard.tier>=0){shape='cups';inspect=yard.fit[rackSlot]}
 save();fx('toggle');ann('Pit garage. '+owned()+' parts collected.')
}
function openRing(){
 if(yard.tier<0||!pit.start(yard.tier,yard.bout,yard.fit))return
 shape='arena';ringPanel='';turnAt=-10;ringSound=0;focus=''
 save();fx('bell');ann('Bout '+(pit.bout+1)+' against '+pit.enemy.name+'. Incoming '+pit.moves[pit.intent])
}
function strike(i){
 if(ringPanel||pit.done||animTime()<strikeLen()||!pit.can_act(i))return
 if(!pit.act(i))return
 focus='';turnAt=clock;ringSound=0
 if(pit.done){yard.resolve_bout(pit);save()}
 ann(pit.last.message+' Your HP '+pit.hp+'. Rival HP '+pit.foe+(pit.done?'':'. Incoming '+pit.moves[pit.intent]))
}
function ringTick(){
 if(!pit.turn||ringPanel)return
 let n=animTime()/strikeLen(),a=pit.last
 if(n>=.27&&ringSound===0){
  ringSound=1;fx(a.action===2?'guard':a.action===0?'punch':'smash')
 }
 if(n>=.64&&ringSound===1){
  ringSound=2
  if(a.taken&&a.action!==2)fx(a.intent===1?'smash':'punch')
 }
 if(pit.done&&n>=1.24){
  ringPanel='result';fx(pit.won?(pit.bout===2?'champ':'win'):'miss')
 }
}
function pitAction(id){
 if(shape==='arena'){
  if(ringPanel==='result'){
   if(id==='proceed'){
    if(yard.tier>=0)openRing()
    else{ringPanel='';shape='cups';fx('toggle')}
   }else if(id==='garage'&&yard.tier<0)openGarage()
   else if(id==='home')home()
  }else if(ringPanel){
   if(id==='resume'||id==='back')ringPanel=''
   if(id==='home')home()
  }else if(id==='back'||id==='pause'){
   if(!pit.done)ringPanel='pause'
  }else if(/^attack[0-3]$/.test(id))strike(+id[6])
  return
 }
 if(id==='home'){home();return}
 if(shape==='garage'){
  if(id==='back'){home();return}
  if(/^slot[0-3]$/.test(id)){rackSlot=+id[4];inspect=yard.fit[rackSlot];fx('toggle')}
  if(/^fit[0-6]$/.test(id)){
   inspect=+id[3]
   if(yard.rack[rackSlot][inspect]&&yard.fit[rackSlot]!==inspect&&yard.mount(rackSlot,inspect)){
    mountedAt=clock;save();fx('forge');ann(familyName(inspect)+' '+slots[rackSlot]+' fitted.')
   }else fx('toggle')
  }
  if(id==='cups'){shape='cups';fx('toggle')}
  if(id==='hunt'){
   if(!yard.rack[rackSlot][inspect]&&inspect>=4)night(0)
   else go(18)
  }
  return
 }
 if(id==='back'||id==='garage'){
  if(yard.tier>=0){home();return}
  shape='garage';fx('toggle')
 }
 if(/^cup[0-2]$/.test(id)&&yard.enter(+id[3]))openRing()
 else if(id==='resume'&&yard.tier>=0)openRing()
 else if(id==='withdraw'){ringPanel='withdraw';fx('toggle')}
 else if(id==='cancel')ringPanel=''
 else if(id==='retire'){yard.retire();save();openGarage()}
}
function pitKey(k){
 let cmd=''
 if(k==='m')cmd='audio'
 else if(shape==='garage'){
  if(/^[1-4]$/.test(k))cmd='slot'+(+k-1)
  if(k==='arrowup'||k==='arrowdown')cmd='slot'+((rackSlot+(k==='arrowup'?3:1))%4)
  if(k==='arrowleft'||k==='arrowright'){
   let i=yard.fit[rackSlot]
   for(let n=0;n<7;n++){i=(i+(k==='arrowleft'?6:1))%7;if(yard.rack[rackSlot][i])break}
   cmd='fit'+i
  }
  if(k==='enter'||k==='t')cmd='cups'
  if(k==='escape'||k==='l')cmd='home'
 }else if(shape==='cups'){
  if(ringPanel==='withdraw')cmd=k==='escape'?'cancel':''
  else if(k==='escape'||k==='g')cmd='back'
  else if(k==='l')cmd='home'
  else if(yard.tier>=0)cmd=k==='enter'?'resume':''
  else if(/^[1-3qwe]$/.test(k))cmd='cup'+('123qwe'.indexOf(k)%3)
 }else if(ringPanel==='result')cmd=k==='enter'?'proceed':k==='escape'?'home':''
 else if(k==='escape'||k==='p')cmd=ringPanel?'resume':'pause'
 else if(/^[1-4]$/.test(k))cmd='attack'+(+k-1)
 if(cmd)act(cmd)
}
function pitDraw(){
 if(shape==='garage')garageDraw()
 if(shape==='cups')cupsDraw()
 if(shape==='arena')arenaDraw()
}
function plate(key){
 ctx.drawImage(art[key],0,0,420,400)
}
function partThumb(slot,model,x,y,sz){
 const [cx,cy,side]=[[197,78,175],[180,186,253],[155,193,213],[270,219,170]][slot]
 ctx.save();ctx.translate(x,y);ctx.scale(sz/side,sz/side);ctx.translate(-cx,-cy)
 plate('f'+model+'_'+slots[slot].toLowerCase());ctx.restore()
}
function ringShadow(x,y,s,col){
 ctx.save();ctx.translate(x,y);ctx.scale(1*s,.165*s);dot(17,4,165,'#00081972',col+'72',4)
 dot(15,4,127,'#0009178f');ctx.restore()
}
// Joint transforms are around each shoulder, waist and boot, so the torso
// can recoil while the feet stay planted. The off hand follows in guard.
function fighter(parts,x,y,sz,side,phase,pose={}){
 let {attack=-1,fist=0,wind=0,block=0,hurt=0,down=0,step=0,fit=-1}=pose
 if(reduced){fist*=.2;wind=0;step=0;hurt*=.35}
 const idle=reduced?0:Math.sin(clock*4.7+phase)
 const part=(which,key)=>plate('f'+parts[which]+'_'+key)
 const anchor=(x,y,a)=>{ctx.translate(x,y);ctx.rotate(a);ctx.translate(-x,-y)}
 const limb=(rear)=>{
  let armPower=(attack===0?rear:!rear)?1:attack===3?.84:.18
  let jab=fist*armPower,load=wind*armPower,guard=block*(rear?.75:1)
  ctx.save()
  if(rear){ctx.translate(90,-45);ctx.globalAlpha*=.85}
  let angle=-.018*idle-.66*jab+.55*load-.86*guard-.26*hurt+.25*down
  anchor(121,161,angle)
  ctx.save();ctx.translate(121,161)
  ctx.scale(1+.31*jab,1);ctx.translate(-121,-161)
  part(2,'arm');ctx.restore()
  ctx.translate(jab*35,0)
  anchor(232,235,-angle*.72-.17*jab)
  if(fit===3)glow(270,220,105,'#52fffcbb')
  part(3,'claw')
  ctx.restore()
 }
 ctx.save();ctx.translate(x,y);ctx.scale(sz*side,sz);ctx.translate(-180,-390)
 anchor(142,390,-1.20*down)
 ctx.save();ctx.translate(88,0);ctx.globalAlpha*=.86;anchor(141,269,-step*.29);part(1,'leg');ctx.restore()
 ctx.save();anchor(141,268,step*.32);part(1,'leg');ctx.restore()
 ctx.translate(idle*2,3*idle+wind*9+block*6+hurt*4+step*6)
 anchor(180,263,.125*fist-.19*wind-.24*hurt-.06*block)
 limb(true)
 if(fit===1)glow(180,190,134,'#5efdeaa3')
 part(1,'motor')
 ctx.save();anchor(189,129,.022*idle-.15*hurt+.11*block)
 if(fit===0)glow(194,84,113,'#5efdeaa3')
 part(0,'head');ctx.restore()
 if(fit===2)glow(144,191,110,'#5efdeaa3')
 limb(false)
 ctx.restore()
}
function newBit(s,i){return yard.fresh.some(pair=>pair[0]===s&&pair[1]===i)}
function pitHeader(title,sub){
 const y=mobile?108:90
 rect(0,0,w,y,grad(0,y,'#142c47','#0a1224'));rect(0,y-4,w,4,'#395874')
 big(title,29,y*.48,mobile?53:51,W,'left',mobile?438:452)
 if(!mobile)label(sub,435,45,20,S,'left','Ui',475)
 big('$'+yard.cash,w-(mobile?303:277),y*.5,mobile?42:39,G,'right',mobile?190:250)
 tool('audio',w-(mobile?274:246),14,mobile?76:58)
 button('home',w-(mobile?180:174),14,mobile?154:150,mobile?76:58,'YARD',B,mobile?36:28)
}
function garageDraw(){
 const mob=mobile,slot=rackSlot,model=inspect,locked=!yard.rack[slot][model]
 const stats=pit.stats(yard.fit)
 const preview=yard.fit.slice();preview[slot]=model
 const trial=pit.stats(preview)
 const find=locked?(model>=4?'Hunt '+pit.families[model]+' and bank '+(slot===2?'an ':'a ')+slots[slot].toLowerCase()+'.':'Catch it in Overdrive'+(['',' or jobs 4–9.',' or jobs 10–18.',' or a rival duel.'][model])):'Win a run to keep the parts you catch.'
 rect(0,0,w,h,'#091327')
 if(mob)ctx.drawImage(art.garage,-400,16,1360,800)
 else ctx.drawImage(art.garage,0,0,1360,800)
 rect(0,0,w,h,'#070e2326')
 pitHeader('PIT GARAGE','Choose a slot, then fit a salvaged part.')
 let cx=mob?252:603,fy=mob?550:621,sc=mob?.96:1.11
 let f=clock-mountedAt<.46&&!reduced?slot:-1
 ringShadow(cx,fy,sc,C)
 fighter(yard.fit,cx,fy,sc,1,1,{fit:f})
 if(f>=0){
  let a=(clock-mountedAt)/.46
  for(let i=0;i<36;i++){
   let d=94+a*(95+i%7*8),u=i*5.44
   dot(cx+Math.cos(u)*d,fy-203+Math.sin(u)*d,4*(1-a),i%2?C:W)
  }
 }
 let nm=callSign(yard.fit)
 rect(cx-(mob?213:189),mob?121:105,mob?426:378,mob?66:58,'#040e20e0','#375a72',2,8)
 big(nm,cx,mob?154:133,mob?46:41,C,'center',350)
 if(!mob){
  rect(19,112,324,513,'#061428da','#32506b',2,11)
  big('FITTED PARTS',41,149,30,W)
  big('1 – 4',319,149,23,S,'right')
 }else rect(0,590,960,850,'#07152cfb')
 for(let i=0;i<4;i++){
  const x=mob?22+i*232:33,y=mob?602:184+i*108,bw=mob?219:296,bh=mob?147:98
  const on=i===slot,hot=focus==='slot'+i,fam=yard.fit[i]
  rect(x,y,bw,bh,on?'#155054':hot?'#2b4e66':'#10253c',on?C:'#305371',on?4:2,8)
  partThumb(i,fam,x+(mob?bw/2:53),y+(mob?46:49),mob?84:88)
  big(slots[i],x+(mob?bw/2:107),y+(mob?99:32),mob?28:21,on?C:S,mob?'center':'left')
  big(familyName(fam),x+(mob?bw/2:107),y+(mob?128:65),mob?31:32,W,mob?'center':'left',mob?201:180)
  if(yard.fresh.some(a=>a[0]===i))dot(x+bw-16,y+15,6,G)
  zone('slot'+i,x,y,bw,bh)
 }
 let x0=mob?517:23,y0=mob?144:655
 if(mob)rect(x0-12,y0-14,432,420,'#081527e6','#335271',2,12)
 if(!mob)rect(0,647,1360,153,'#081327fa','#2c485f',2)
 ;[['HP',stats.hp,trial.hp,C],['POWER',stats.power,trial.power,G],['GUARD',stats.guard,trial.guard,'#95bdff']].forEach(([label0,val,aim,col],i)=>{
  let x=x0+(mob?0:i*164),y=y0+(mob?i*103:0)
  big(label0,x+(mob?22:8),y+(mob?47:34),mob?37:25,col)
  big(val+'',x+(mob?382:8),y+(mob?48:87),mob?58:52,W,mob?'right':'left')
  if(mob)rect(x+22,y+87,352,3,'#28455d')
  if(aim!==val)big((aim>val?'+':'')+(aim-val),x+(mob?234:140),y+(mob?48:87),mob?34:27,aim>val?lime:R,'right')
 })
 if(mob)big(owned()+' / 28    COLLECTED',719,498,36,G,'center')
 if(!mob)rect(902,111,437,514,'#061428eb','#395272',2,11)
 big(slots[slot]+' OPTIONS',mob?27:925,mob?797:146,mob?39:30,W)
 big(mob?'TAP TO FIT   /   CHECK LOCKS':owned()+' / 28',mob?929:1317,mob?797:146,mob?28:25,mob?S:G,'right')
 for(let i=0;i<7;i++){
  const x=mob?22+(i%4)*232:914,y=mob?835+Math.floor(i/4)*151:173+63*i
  const bw=mob?219:412,bh=mob?139:57
  let on=yard.fit[slot]===i,lock=!yard.rack[slot][i],hover=focus==='fit'+i,sel=inspect===i
  let col=on?C:sel?G:hover?W:lock?'#344358':'#567896'
  rect(x,y,bw,bh,on?'#124649':hover?'#234360':lock?'#101f32':'#183248',col,on||sel?3:1.5,7)
  ctx.save();if(lock)ctx.globalAlpha=.61
  partThumb(slot,i,x+(mob?bw/2:42),y+(mob?40:28),mob?88:62)
  ctx.restore()
  big(familyName(i),x+(mob?bw/2:91),y+(mob?90:28),mob?31:27,lock?S:familyInk[i],mob?'center':'left',mob?202:182)
  let st=on?'FITTED':lock?'LOCKED':newBit(slot,i)?'NEW  +':'FIT   ›'
  big(st,x+(mob?bw/2:bw-18),y+(mob?120:29),mob?25:22,on?C:lock?S:G,mob?'center':'right')
  zone('fit'+i,x,y,bw,bh)
 }
 if(mob){
  rect(718,986,219,139,'#141d37','#3f4864',2,6)
  big('CUPS WON',827,1026,28,S,'center');big(yard.cups.reduce((a,b)=>a+b,0)+'',827,1080,58,G,'center')
 }
 const desc=locked?familyName(model)+' '+slots[slot]+'   /   LOCKED':newBit(slot,model)?'NEW   /   '+familyName(model)+' '+slots[slot]:'PARTS COLLECTION'
 big(desc,mob?480:525,mob?1170:691,mob?35:25,locked?G:C,mob?'center':'left',mob?912:453)
 label(!locked&&model!==yard.fit[slot]?'Select the new part to install it.':find,mob?480:525,mob?1223:733,mob?30:20,W,mob?'center':'left','Ui',mob?896:450)
 let by=mob?1290:668
 button('hunt',mob?22:522,mob?by:759,mob?368:357,mob?110:31,locked&&model>=4?'BOSS HUNTS  ›':'SALVAGE  ›',B,mob?39:19)
 button('cups',mob?409:969,by,mob?528:361,mob?110:107,'TOURNAMENTS   ›',G,mob?46:39)
}
// Cards show each final opponent and the live three-bout ladder.
function cupsDraw(){
 let mob=mobile,active=yard.tier>=0
 ctx.drawImage(art.pit,(w-1360)/2,mob?175:0,1360,800);rect(0,0,w,h,'#060c20b8')
 pitHeader('TOURNAMENTS','Win three bouts for the purse. Free entry.')
 for(let i=0;i<3;i++){
  let c=pit.cups[i],open=yard.cup_open(i),playing=yard.tier===i,ink=cupInk[i]
  let x=mob?24:25+i*442,y=mob?144+354*i:117,bw=mob?912:424,bh=mob?338:548
  let btn=playing?'resume':'cup'+i,can=playing||open&&!active,hot=can&&focus===btn
  rect(x,y,bw,bh,grad(y,y+bh,ink+'2f','#0b162cf0','#0a1429'),hot?W:open?ink:'#48607e',hot?4:2.5,11)
  stripe(x+12,y+8,bw-24,8,ink+'ae',12)
  let ox=mob?x+333:x+24
  big('0'+(i+1)+'   /   '+c.name.toUpperCase(),ox,y+(mob?57:52),mob?47:39,ink,'left',mob?534:377)
  let cx=mob?x+137:x+188,fy=y+(mob?303:290)
  glow(cx,fy-117,mob?200:148,ink+'60')
  ctx.save()
  if(!open)ctx.globalAlpha=.82
  ringShadow(cx,fy,mob?.69:.54,ink)
  fighter(c.bouts[2].parts,cx,fy,mob?.69:.54,1,i*4)
  ctx.restore()
  if(!mob)rect(x+16,y+299,bw-32,2,'#425071')
  let ex=mob?ox:x+26
  for(let j=0;j<3;j++){
   let row=y+(mob?107+j*46:325+j*35)
   let done=playing&&j<yard.bout,on=playing&&yard.bout===j
   dot(ex+4,row,mob?9:6,done?lime:on?ink:'#3f4c68')
   big((j===2?'FINAL':'BOUT '+(j+1)),ex+24,row,mob?30:22,done?lime:on?ink:S)
   label(c.bouts[j].name,ex+(mob?161:114),row,mob?32:22,on?ink:W)
   if(on||done)big(done?'WON':'NEXT',x+bw-28,row,mob?27:20,done?lime:ink,'right')
  }
  let text=playing?'RESUME   ›':!open?'BEAT '+pit.cups[i-1].name.toUpperCase():active?'IN ANOTHER CUP':yard.cups[i]>0?'RE-ENTER  ›':'ENTER  ›'
  const amount='$'+c.prize
  if(mob){
   big(amount,ox,y+275,47,G)
   if(yard.cups[i])big('WINS  '+yard.cups[i],x+43,y+46,28,lime)
  }else{
   big('PURSE   '+amount,x+24,y+438,31,G)
   big(yard.cups[i]?'WINS   '+yard.cups[i]:'',x+bw-22,y+438,25,lime,'right')
  }
  const bx=mob?ox+153:x+20,by=mob?y+238:y+469,bw2=mob?393:bw-40
  if(can){button(btn,bx,by,bw2,mob?78:60,text,ink,mob?38:32);zone(btn,x,y,bw,bh)}
  else {rect(bx,by,bw2,mob?78:60,'#16253f','#344769',2,8);big(text,bx+bw2/2,by+(mob?38:30),mob?33:27,S,'center',bw2-15)}
 }
 const y=mob?1233:704
 button(active?'withdraw':'garage',25,y,mob?385:300,mob?103:74,active?'WITHDRAW':'‹   GARAGE',B,mob?38:34)
 const st=pit.stats(yard.fit)
 big(callSign(yard.fit),mob?457:363,y+(mob?19:16),mob?45:35,C)
 label(st.hp+' HP    •    '+st.power+' POWER    •    '+st.guard+' GUARD',mob?457:363,y+(mob?82:56),mob?28:19,W,'left','Ui',mob?462:430)
 const txt=active?'Your build is locked until this cup ends.':'Three wins take the purse. You heal after each bout.'
 label(txt,mob?w/2:w-28,mob?1382:y+38,mob?29:21,W,mob?'center':'right','Ui',mob?920:551)
 if(ringPanel==='withdraw'){
  buttons=[];rect(0,0,w,h,'#030e22d9')
  let x=w/2-419,y=h/2-172
  rect(x,y,838,344,'#11233d','#8273a0',3,14)
  big('LEAVE THE CUP?',w/2,y+70,58,G,'center')
  label('You lose the current run. Your robot and cash stay safe.',w/2,y+155,26,W,'center','Ui',787)
  button('cancel',x+30,y+224,380,87,'STAY IN',C,37)
  button('retire',x+428,y+224,380,87,'WITHDRAW',B,37)
 }
}
const ringRed='#ff8265'
const unit=u=>Math.max(0,Math.min(1,u))
function smooth(u){u=unit(u);return u*u*(3-2*u)}
function sweep(n,a,b,c,d){return smooth((n-a)/(b-a))*(1-smooth((n-c)/(d-c)))}
function flash(x,y,n,col,superhit){
 if(n<0||n>=1||reduced)return
 let v=1-n
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=v
 let radius=(superhit?158:85)*(1.5-v*.92)
 glow(0,0,radius*1.7,col+'99')
 ctx.rotate(n*.25)
 for(let j=0;j<23;j++){
  ctx.rotate(2*Math.PI/23)
  let len=radius*(.61+.61*Math.cos(j*7)**2)
  path([len*(1-v)*.89,-4,len,-1,len*(1-v)*.89,6],j%3===0?W:col)
  if(j%2===0)rect(len*1.2+7,0,10,4,W)
 }
 dot(0,0,radius*.71,null,col,7*v)
 dot(0,0,radius*.34*v,'#fffddf')
 ctx.restore()
}
function fightWorld(n){
 let p=pit,L=p.last,dy=mobile?225:0,sz=mobile?.89:1.04
 let x1=mobile?205:348,x2=w-x1,y=dy+595
 let active=n<1&&n>=0,boost=active&&L.action===3
 let left=active?sweep(n,.075,.275,.333,.61):0,right=active&&L.taken&&L.action!==2?sweep(n,.41,.631,.68,.96):0
 let parry=active&&L.action===2?sweep(n,0,.195,.38,.65):0
 let counterjab=active&&L.action===2&&L.intent===0?sweep(n,.02,.22,.3,.61):0
 let guard=active&&L.intent===2?sweep(n,.01,.2,.37,.65):0
 let recoil=active&&L.dealt?sweep(n,.26,.35,.39,.63):0
 let pain=active&&L.taken?sweep(n,.62,.69,.725,.98):0
 let ko=p.done?smooth((n-(p.won?.31:.65))/.41):0
 const lunge=(x2-x1)-sz*313
 let x=x1+left*lunge*(L.action===2?.36:1)-pain*48*sz,y1=y
 let xx=x2-right*lunge+recoil*50*sz-counterjab*lunge*.66
 const shock=active&&!reduced?Math.max(recoil,pain)*Math.sin(n*89)*(boost?11:5):0
 if(reduced){x=x1;xx=x2}
 ctx.save();ctx.translate(shock,shock*.3)
 if(mobile){rect(0,0,w,h,'#061126');ctx.drawImage(art.pit,-200,dy,1360,800)}
 else ctx.drawImage(art.pit,0,0,1360,800)
 if(!reduced)for(let i=0;i<40;i++){
  const px=(137*i+clock*5)%w,py=dy+235+(37*i)%208
  let a=.5+.5*Math.sin(i*7+clock*4)
  if(a>.79)glow(px,py,14*a,'#d6f9ff89')
 }
 let impactX=x2-155*sz,impactY=y-227*sz
 if(boost){
  rect(0,dy,w,800,'#1c103ca2');glow(x,y-180,530,'#ff9e16c0')
  for(let i=0;i<19;i++){
   let j=dy+157+(i*53)%411,v=(i*83+n*1480)%w
   path([v-326,j+11,v,j,v-46,j+5],i%2?G+'79':W+'65')
  }
 }
 ringShadow(x,y,sz,C);ringShadow(xx,y,sz,R)
 const p1={attack:L.action,fist:left,wind:active?sweep(n,0,.07,.1,.22):0,block:parry,hurt:pain,step:left,down:p.won?0:ko}
 const p2={attack:L.intent,fist:Math.max(right,counterjab),wind:active&&L.taken?sweep(n,.31,.4,.45,.59):0,block:guard,hurt:recoil,step:right+counterjab,down:p.won?ko:0}
 const player=()=>fighter(p.parts,x,y1,sz,1,0,p1)
 const enemy=()=>fighter(p.enemy.parts,xx,y,sz,-1,2.8,p2)
 if(right>.05){player();enemy()}else{enemy();player()}
 if(active&&L.action===2){
  ctx.save();ctx.globalAlpha=parry*.89;ctx.translate(x+161*sz,y-211*sz);ctx.scale(.44,1)
  dot(0,0,127,'#61eaff42',C,9);dot(0,0,110,null,W,4);ctx.restore()
 }
 if(active){
  if(L.dealt)flash(L.action===2?w/2:impactX,impactY,(n-.26)/.43,boost?G:C,boost)
  if(L.taken&&L.action!==2)flash(x1+157*sz,impactY,(n-.63)/.36,ringRed,false)
  for(const [value,start,px,color] of [[L.dealt,.27,x2,G],[L.taken,L.action===2?.3:.63,x1,ringRed]]){
   if(value&&n>=start){
    let yy=dy+220-(n-start)*83
    ctx.save();ctx.font='72px Rig';ctx.strokeStyle=K;ctx.lineWidth=11;ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeText('−'+value,px,yy)
    big('−'+value,px,yy,72,color,'center');ctx.restore()
   }
  }
 }
 ctx.restore()
}
function hudBar(x,y,bw,who,left,max,col){
 let mob=mobile,base=mob?34:29
 big(who,x,y,base+5,col,'left',bw*.64)
 big(left+' / '+max,x+bw,y,base,W,'right',bw*.32)
 rect(x,y+26,bw,mob?40:29,'#030b19','#506481',2,6)
 let n=(bw-8)*left/max
 if(left)rect(x+4,y+30,n,mob?32:21,grad(y+25,y+63,W,col,col),null,0,4)
 for(let i=1;i<10;i++)rect(x+bw*i/10,y+28,3,mob?37:25,'#050c2449')
}
function arenaDraw(){
 let mob=mobile,n=animTime()/strikeLen(),running=pit.turn&&n<1
 let p=pit,L=p.last,enemy=p.enemy.name.toUpperCase(),cup=p.cups[p.cup],turn=p.turn+(running||p.done?0:1)
 fightWorld(n)
 const incoming=p.moves[running?L.intent:p.intent].toUpperCase()
 const hp=p.hp+(running&&n<(L.action===2?.3:.63)?L.taken:0)
 const foe=p.foe+(running&&n<.27?L.dealt:0)
 let name=callSign(p.parts)
 if(mob){
  rect(0,0,w,279,grad(0,277,'#0e1f38','#07142a','#11243e'))
  big(cup.name.toUpperCase()+'   /   BOUT '+(p.bout+1)+' OF 3',30,57,41,G,'left',682)
  tool('audio',764,18,76);tool('pause',860,18,76)
  hudBar(24,153,426,name,hp,p.player_stats.hp,C)
  hudBar(510,153,426,enemy,foe,p.enemy_stats.hp,ringRed)
  big('VS',478,165,32,G,'center')
  rect(0,258,w,122,'#09192bf2')
  big('CHARGE',26,316,33,C)
  for(let i=0;i<3;i++)rect(155+i*53,298,44,34,p.energy>i?G:'#37435c',p.energy>i?W:'#637491',2,5)
  big('TURN   '+turn,485,316,35,S,'center')
  big(p.done?'KNOCKOUT':'NEXT   /   '+incoming,930,316,38,ringRed,'right',299)
 }else{
  rect(0,0,w,142,grad(0,140,'#0b192c','#0b1830','#101732ee'))
  hudBar(26,37,489,name,hp,p.player_stats.hp,C)
  hudBar(844,37,489,enemy,foe,p.enemy_stats.hp,ringRed)
  big(cup.name.toUpperCase(),680,33,32,G,'center',275)
  big('BOUT '+(p.bout+1)+' / 3',680,74,36,W,'center')
  big('TURN '+turn,680,115,23,S,'center')
  big('CHARGE',26,117,23,S)
  for(let i=0;i<3;i++)rect(112+i*69,108,62,17,p.energy>i?G:'#37435c',p.energy>i?W:'#637491',1.5,3)
  if(p.energy===3)big('READY',335,117,23,G)
  big(p.done?'KNOCKOUT':'INCOMING    /    '+incoming,844,117,27,ringRed)
  tool('audio',1220,94,44);tool('pause',1288,94,44)
 }
 const by=mob?941:640,info=p.done?(p.won?'KNOCKOUT!':'DOWN FOR THE COUNT'):(p.turn?L.message.toUpperCase():'READ THEIR MOVE. PICK YOUR COUNTER.')
 rect(0,by-44,w,h-by+44,grad(by-44,h,'#071326e8','#0a1427','#061426'))
 if(mob){
  big(info,480,957,47,p.done?G:C,'center',897)
  label('Counters earn two charges. Spend three on Overdrive.',480,1024,29,W,'center','Ui',915)
 }else{
  big(info,680,622,31,p.done?G:W,'center',780)
 }
 let titles=['JAB','SMASH','GUARD','OVERDRIVE'],fns=['Stops Smash','Breaks Guard','Parries Jab',p.energy===3?'Strike and block':p.energy+' / 3 charges'],inks=[C,'#ff9358','#96bdff',G]
 for(let i=0;i<4;i++){
  let bx=mob?23+(i%2)*464:21+i*332,btop=mob?1076+Math.floor(i/2)*167:657
  let bh=mob?149:120,bw=mob?449:321,can=p.can_act(i)&&!running,id='attack'+i,c=inks[i]
  rect(bx,btop+6,bw,bh,'#020a19',null,0,11)
  rect(bx,btop,bw,bh,can?(focus===id?W:c):'#19304a',can?W:'#304664',2,11)
  let fg=can?K:S
  rect(bx+15,btop+16,mob?43:32,mob?42:32,fg,null,0,6)
  big(i+1+'',bx+(mob?36:31),btop+(mob?36:31),mob?33:24,can?c:K,'center')
  big(titles[i],bx+bw/2+9,btop+bh*.345,mob?53:40,fg,'center',bw-(mob?128:91))
  label(fns[i],bx+bw/2,btop+bh*.747,mob?33:24,fg,'center','Ui',bw-17)
  if(can)zone(id,bx,btop,bw,bh)
 }
 if(ringPanel)ringOverlay()
}
function ringOverlay(){
 buttons=[]
 const mid=w/2,y=h/2-335,x=mid-417
 rect(0,0,w,h,'#02091cc9')
 rect(x,y,834,670,grad(y,y+670,'#172b4b','#0b172e','#0e2437'),'#456584',3,18)
 stripe(x+16,y+6,802,10,G)
 let p=pit,champ=p.won&&p.bout===2,slot=p.cups[p.cup]
 if(ringPanel==='pause'){
  big('CORNER BREAK',mid,y+72,53,C,'center')
  label('Choose a move after reading the incoming attack.',mid,y+142,28,W,'center','Ui',755)
  ;[['JAB','Interrupts a Smash.'],['SMASH','Breaks through Guard.'],['GUARD','Parries a Jab and hits back.'],['OVERDRIVE','Blocks and strikes at full charge.']].forEach(([title,body],i)=>{
   let yy=y+207+i*65
   rect(x+33,yy-28,768,55,'#193650',null,0,6)
   big(title,x+53,yy,28,G);label(body,x+261,yy,25,W,'left','Ui',502)
  })
  label('Counters give two charges. Other moves give one.',mid,y+471,26,C,'center','Ui',765)
  label('Leaving for the yard restarts this bout on return.',mid,y+518,24,S,'center','Ui',755)
  button('home',x+23,y+554,222,87,'YARD',B,35)
  button('resume',x+262,y+554,548,87,'RESUME   ›',C,38)
  return
 }
 const col=champ?G:p.won?C:ringRed
 big(slot.name.toUpperCase()+'    /    BOUT  '+(p.bout+1)+' OF 3',mid,y+59,33,col,'center')
 big(champ?'CUP CHAMPION':p.won?'KNOCKOUT!':'KNOCKED OUT',mid,y+129,70,W,'center')
 glow(mid,y+290,194,col+'70')
 if(champ&&!reduced)for(let i=0;i<64;i++){
  let v=(i*79+clock*105)%450
  rect(x+45+i*137%734,y+90+v,5,10,[G,W,C,pink][i%4])
 }
 ringShadow(mid-16,y+405,.58,col)
 fighter(p.won?p.parts:p.enemy.parts,mid-16,y+405,.58,1,1)
 big(p.won?(champ?'WINNINGS    +$'+slot.prize:p.enemy.name.toUpperCase()+' DEFEATED'):p.enemy.name.toUpperCase()+' WINS',mid,y+457,42,col,'center',756)
 const extra=champ?'Trophies   '+yard.cups[p.cup]+'      •      Wallet   $'+yard.cash+(p.cup<2?'      •      '+p.cups[p.cup+1].name+' open':'      •      Pit King'):p.won?'Full repair   /   Next opponent   '+slot.bouts[p.bout+1].name:'Try stronger parts. You keep your robot and cash.'
 label(extra,mid,y+511,26,W,'center','Ui',770)
 button(yard.tier>=0?'home':'garage',x+24,y+553,293,87,yard.tier>=0?'YARD':'GARAGE',B,35)
 button('proceed',x+330,y+553,480,87,p.won&&!champ?'NEXT BOUT   ›':'TOURNAMENTS  ›',p.won?col:G,38)
}
