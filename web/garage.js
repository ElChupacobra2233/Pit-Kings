// Pit Kings. Salvage is kept in Yard. A fight resolves only when the player
// chooses a move. The presentation replays that turn before accepting another.
let pit=new Pit()
function fightTag(i){
 const row=typeof keymap==='undefined'?null:keymap.live
 if(row&&usingPad()&&row.ring[i]!==-1)return row.ring[i===4?5:i]
 return row?row.fight[i]:'1234T'[i]
}
function fightHints(){
 if(typeof keymap!=='undefined'&&usingPad())return keymap.live.ring.slice(4).join(' or ')+' to aim. Left and right select a move. A strikes.'
 return fightTag(4)+' cycles body, arm and claw. '+[0,1,2,3].map(i=>fightTag(i)+' '+pit.moves[i]).join(', ')+'.'
}
const slots=['HEAD','MOTOR','ARM','CLAW']
const familyInk=['#fec040','#ff894b','#8adfff','#a3f54c','#ffce57','#5ae4ff','#ff7758']
const cupInk=['#ffbc46','#6ff5ed','#ff83bf']
const inPit=()=>['garage','link','cups','arena','spares','builds','fightRoom','replay','championships'].includes(shape)
const callSign=parts=>['DUST','IRON','ICE','FANG','GOLD','STORM','EMBER'][parts[0]]+' '+['JACK','TANK','FIST','VIPER','KING','SURGE','BLAZE'][parts[3]]
let rackSlot=0,inspect=0,mountedAt=-10,turnAt=-10,ringPanel='',ringSound=0
const familyName=i=>pit.families[i].toUpperCase()
const freshName=()=>{let [s,f]=yard.fresh[0];return familyName(f)+' '+slots[s]}
const owned=()=>yard.rack.flat().filter(Boolean).length
let cornerAt=0
const ringClock=()=>shape==='replay'?film.at*film.duration:ringPanel==='pause'?cornerAt:clock
const animTime=()=>ringClock()-turnAt
const strikeLen=()=>reduced?.18:.86
const counterTime=a=>a.blocked||a.action===2||a.intent===2?.27:.63
const floorTime=()=> (pit.won?.27:counterTime(pit.last))+.37
const ringTarget=slot=>slot===1?'BODY':slots[slot]
const severEffect=slot=>'−'+pit.penalty[slot]+' '+(slot===2?'POWER':'GUARD')
const prizeName=r=>familyName(r.family)+' '+slots[r.slot]
const prizeGrade=r=>['COMMON','RARE','LEGENDARY'][r.rarity]
function prizeText(r){
 if(r.fresh)return 'Patch restored it for free.'
 if(!r.id)return 'No room. Sell spares in the garage.'
 if(yard.route===1&&r.condition>pit.condition)return 'Free Depot repair   +'+(r.condition-pit.condition)+' pts.'
 return 'Repair or sell it in the garage.'
}
function broadcastFinal(){
 return shape==='arena'&&pit.cup!==3&&!sparring&&!beltFight&&yard.route===2&&pit.bout===2
}
function cupWinnings(p){
 const bonus=yard.tender_bonus(p)
 return '$'+(p.cups[p.cup].prize+bonus)+(bonus?' incl. $'+bonus+' broadcast':'')
}
function openGarage(){
 if(yard.pending>=0)return
 if(!street&&!g.rush)career=saveIndex()
 halt();street=true;paused=true;shape='garage';over=false;settled='';focus='';noticeEnd=0
 ringPanel='';burstAt=-99
 rackSlot=yard.fresh.length?yard.fresh[0][0]:0
 inspect=yard.fresh.length?yard.fresh[0][1]:yard.fit[rackSlot]
 if(yard.tier>=0){shape='cups';inspect=yard.fit[rackSlot]}
 save();fx('toggle')
 ann(yard.tier>=0?'Cup in progress. Enter to resume, F for the Fight Room or X to withdraw.':'Pit garage. '+owned()+' parts collected. B opens builds, S opens spares, Z opens the Relay, F opens the Fight Room, Enter opens tournaments.')
}
function openRing(){
 if(yard.tier<0||!pit.start(yard.tier,yard.bout,yard.fit,yard.rules()))return
 beginRecording()
 shape='arena';ringPanel='';turnAt=-10;ringSound=0;focus=''
 save();fx('bell')
 ann('Bout '+(pit.bout+1)+' against '+pit.enemy.name+'. Incoming '+pit.moves[pit.intent]+'. '+fightHints()+
  (broadcastFinal()?' Broadcast final. A 90% or better cut adds 10% to the purse.':'')+relayIntro())
}
function aimAt(slot){
 if(ringPanel||pit.done||pit.severed!==-1||animTime()<strikeLen()||!pit.aim(slot))return
 fx('toggle')
 if(pit.cup===3){railAim();return}
 const target=slot===1?'Body. Full damage.':prizeName({slot,family:pit.enemy.parts[slot]})+
  '. '+pit.durability[slot]+' integrity. Break to reduce '+(slot===2?'power':'guard')+' by '+pit.penalty[slot]+'.'
 ann('Targeting '+target+' Incoming '+pit.moves[pit.intent]+'.'+relayForecast())
}
function strike(i){
 if(shape!=='arena'||ringPanel||pit.done||animTime()<strikeLen()||!pit.can_act(i))return
 if(pit.cup===3){
  if(railRound.ready!==pit.turn)return
  railRound.before=railMoment(pit)
 }
 if(!pit.act(i))return
 focus='';turnAt=clock;ringSound=0
 if(pit.cup===3){railScored();return}
 if(beltFight)scoreTrial()
 else if(sparring)scorePractice()
 else recordTurn()
 const a=pit.last,damage=a.broken>0?slots[a.broken]+' severed. '+severEffect(a.broken)+'. ':
  a.joint_damage?slots[a.target]+' integrity '+pit.durability[a.target]+'. ':''
 const trial=beltFight?.status
 const progress=trial&&!pit.done?trial.detail+'. '+(trial.possible?'':trial.reason+' R to retry. '):''
 ann(a.message+'. '+damage+progress+'Your HP '+pit.hp+'. Rival HP '+pit.foe+'.'+relayOutcome()+
  (pit.done?'':' Incoming '+pit.moves[pit.intent]+'.'+relayForecast()))
}
function impactSounds(n){
 const a=pit.last
 if(n>=.27&&!(ringSound&1)){
  ringSound|=1
  if(a.broken>0)fx('sever')
  else if(!reduced||!pit.done)fx(a.action===2||a.intent===2&&!a.dealt?'guard':a.action===0?'punch':'smash')
 }
 if(n>=.63&&!(ringSound&2)){
  ringSound|=2
  if(!reduced&&a.taken&&counterTime(a)===.63)fx(a.intent===1?'smash':'punch')
 }
 if(pit.done&&n>=floorTime()&&!(ringSound&4)){
  ringSound|=4
  if(!reduced||a.broken<0)fx('crash')
 }
}
function ringTick(){
 if(shape==='replay'){replayTick();return}
 if(!pit.turn||ringPanel)return
 const n=animTime()/strikeLen()
 impactSounds(n)
 if(pit.cup===3){railTick(n);return}
 if(pit.done&&n>=1.24){
  if(beltFight){trialEnd();return}
  if(sparring){practiceEnd();return}
  ringPanel='result';fx(pit.won?(pit.bout===2?'champ':'win'):'miss')
  const loot=yard.recovery
  ann((pit.won?'Knockout! ':'Knocked out. ')+(loot.slot?prizeGrade(loot)+' '+prizeName(loot)+'. '+loot.condition+'% condition. '+prizeText(loot):'')+
   (pit.won&&pit.bout===2?' Cup champion! Won '+cupWinnings(pit)+'. '+rematchPrize(pit):'')+(finishingTape?' H for the knockout replay.':'')+' Enter to continue.'+(yard.tier<0?' G to open the garage.':' L for the yard.'))
 }
}
function pitAction(id){
 if(shape==='link'){relayAction(id);return}
 if(shape==='championships'){beltAction(id);return}
 if(shape==='fightRoom'){roomAction(id);return}
 if(shape==='replay'){replayAction(id);return}
 if(shape==='spares'){spareAction(id);return}
 if(shape==='builds'){buildAction(id);return}
 if(shape==='arena'){
  if(pit.cup===3&&railAction(id))return
  if(beltFight&&trialAction(id))return
  if(sparring&&(id==='leavePractice'||ringPanel==='result')){
   if(id==='rematch')startPractice()
   else if(id==='leavePractice'||id==='back')leavePractice()
   return
  }
  if(ringPanel==='result'){
   if(id==='highlight'&&finishingTape){openReplay(finishingTape,true);return}
   if(id==='proceed'){
    if(yard.tier>=0)openRing()
    else{ringPanel='';shape='cups';fx('toggle')}
   }else if(id==='garage'&&yard.tier<0)openGarage()
   else if(id==='home')home()
  }else if(ringPanel){
   if(id==='resume'||id==='back'){turnAt+=clock-cornerAt;ringPanel=''}
   if(id==='home')home()
  }else if(id==='back'||id==='pause'){
   if(!pit.done){
    ringPanel='pause';cornerAt=clock
    if(pit.cup===3)ann('Last Freight paused. Enter resumes. R retries. L returns to the platform.')
   }
  }else if(/^attack[0-3]$/.test(id))strike(+id[6])
  else if(/^aim[1-3]$/.test(id))aimAt(+id[3])
  return
 }
 if(id==='home'){home();return}
 if(id==='fightRoom'&&!ringPanel){openFightRoom();return}
 if(shape==='garage'){
  if(id==='spares'&&yard.tier<0){shape='spares';selectSpare();return}
  if(id==='link'){openRelay();return}
  if(id==='builds'){openBuilds();return}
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
 else if(id==='withdraw'&&yard.tier>=0){
  ringPanel='withdraw';fx('toggle')
  ann('Leave this cup? Escape to stay in or Enter to withdraw. You keep your parts and cash.')
 }
 else if(id==='cancel'){ringPanel='';ann('Cup in progress. Enter to resume or X to withdraw.')}
 else if(id==='retire'&&ringPanel==='withdraw'){yard.retire();save();openGarage()}
}
function pitKey(k){
 let cmd=''
 if(shape==='arena'&&pit.cup===3)cmd=railKey(k)
 if(shape==='arena'&&beltFight)cmd=trialKey(k)
 if(cmd){act(cmd);return}
 if(k==='m')cmd='audio'
 else if(shape==='link')cmd=({escape:'back',z:'back',l:'home',enter:'switchLink'})[k]
 else if(shape==='championships')cmd=beltKey(k)
 else if(shape==='fightRoom')cmd=roomKey(k)
 else if(shape==='replay')cmd=replayKey(k)
 else if(k==='f'&&(shape==='garage'||shape==='cups')&&!ringPanel)cmd='fightRoom'
 else if(shape==='spares')cmd=({arrowleft:'prevPart',arrowright:'nextPart',l:'home',escape:'back',g:'back',n:'more',s:'trade',r:'repair'})[k]
 else if(shape==='builds')cmd=buildKey(k)
 else if(shape==='garage'){
  if(k==='s')cmd='spares'
  if(k==='b')cmd='builds'
  if(k==='z')cmd='link'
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
  if(ringPanel==='withdraw')cmd=k==='escape'?'cancel':k==='enter'?'retire':''
  else if(k==='escape'||k==='g')cmd='back'
  else if(k==='l')cmd='home'
  else if(yard.tier>=0)cmd=k==='enter'?'resume':k==='x'?'withdraw':''
  else if(/^[1-3qwe]$/.test(k))cmd='cup'+('123qwe'.indexOf(k)%3)
 }else if(sparring&&ringPanel==='result')cmd=k==='enter'?'rematch':['escape','l','f'].includes(k)?'leavePractice':''
 else if(sparring&&(k==='f'||k==='l'&&ringPanel==='pause'))cmd='leavePractice'
 else if(ringPanel==='result')cmd=k==='h'?'highlight':k==='enter'?'proceed':k==='escape'||k==='l'?'home':k==='g'?'garage':''
 else if(k==='escape'||k==='p')cmd=ringPanel?'resume':'pause'
 else if(k==='t'&&!ringPanel)cmd='aim'+(pit.target%3+1)
 else if(k==='l'&&ringPanel==='pause')cmd='home'
 else if(/^[1-4]$/.test(k))cmd='attack'+(+k-1)
 if(cmd)act(cmd)
}
function pitDraw(){
 if(shape==='link')relayDraw()
 if(shape==='championships')beltDraw()
 if(shape==='fightRoom')roomDraw()
 if(shape==='spares')spareDraw()
 if(shape==='builds')buildDraw()
 if(shape==='garage')garageDraw()
 if(shape==='cups')cupsDraw()
 if(shape==='arena'||shape==='replay')arenaDraw()
}
// Chromium replays the vector paths for each rotating part on every frame.
// Rasterize on first use at the current display scale. Bounds include all
// seven families with a gutter around the ink in the 420 × 400 rig space.
const plateBounds={
 arm:[12,84,250,214],claw:[192,142,178,148],head:[84,0,210,150],
 belt0:[0,0,600,240],belt1:[0,0,600,240],belt2:[0,0,600,240],
 motor:[24,12,256,300],leg:[28,226,168,174],pit:[0,0,1360,800],garage:[0,0,1360,800]
}
let pitScale=0
const pitCache=new Map()
function rasterPlate(src,key,zoom){
 const [x,y,bw,bh]=plateBounds[key.split('_').pop()]
 const cv=document.createElement('canvas')
 cv.width=bw*zoom;cv.height=bh*zoom
 cv.getContext('2d').drawImage(src,-x*zoom,-y*zoom,src.naturalWidth*zoom,src.naturalHeight*zoom)
 return cv
}
function plate(key,dx=0,dy=0,paint=0){
 const density=Math.max(1,Math.min(2,Math.ceil(scale*2)/2))
 const zoom=key==='pit'||key==='garage'?density:Math.max(1.5,density)
 if(!document.createElement){ctx.drawImage(art[key],dx,dy);return}
 if(density!==pitScale){pitScale=density;pitCache.clear();coatCache.clear()}
 const [x,y,bw,bh]=plateBounds[key.split('_').pop()]
 let cv=(paint&&coatedPlate(key,paint,zoom))||pitCache.get(key)
 if(!cv){
  cv=rasterPlate(art[key],key,zoom)
  pitCache.set(key,cv)
 }
 ctx.drawImage(cv,x+dx,y+dy,bw,bh)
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
// Damage stays in the component's local frame as the arm winds up and recoils.
function scorch(x,y,wear){
 ctx.save();ctx.translate(x,y)
 ctx.lineJoin='round'
 const scar=points=>{
  path(points,null,'#240f1f',11)
  path(points,null,'#e74618',5)
  path(points,null,'#ffe487',1.7)
 }
 glow(0,0,39,'#e8362388')
 scar([-30,9,-11,-2,-6,7,10,-13,17,-1,29,-5])
 if(wear>.42)scar([-6,6,-6,15,3,14,-7,27])
 if(wear>.71)scar([11,-9,-6,-20,-14,-12,-19,-26])
 ctx.restore()
}
function ventSmoke(x,y,scale){
 if(reduced)return
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
 for(let i=0;i<9;i++){
  const t=(ringClock()*.88+i/9)%1,r=8+t*21
  const dx=10*Math.sin(t*9+i*4)-t*20,dy=-145*t
  ctx.globalAlpha=.7*(1-t)
  dot(dx,dy,r,'#14182b')
  dot(dx+4,dy-r*.36,r*.77,'#45465b')
 }
 ctx.restore()
}
function strippedSocket(x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(r/27,r/27)
 ctx.lineCap='round'
 dot(0,0,33,'#756478',K,6)
 dot(0,0,26,'#170d1c','#f58c45',4)
 for(let i=0;i<6;i++){
  ctx.rotate(Math.PI/3)
  dot(0,29,2.3,K)
 }
 glow(0,0,42,'#f54d1799')
 for(let i=0;i<3;i++){
  const dx=(i-1)*27+6+(reduced?0:6*Math.sin(ringClock()*4+i)),dy=56+i%2*22
  ctx.beginPath();ctx.moveTo((i-1)*10,1)
  ctx.bezierCurveTo(39-i*17,15,dx-26,dy-20,dx,dy)
  ctx.lineWidth=10;ctx.strokeStyle=K;ctx.stroke()
  ctx.lineWidth=4;ctx.strokeStyle=['#ff6849','#59c5ff','#ffc54c'][i];ctx.stroke()
  path([dx,dy,dx+5,dy+3],null,'#ffedb0',3)
  if(!reduced&&Math.sin(17*ringClock()+5*i)>.6){
   glow(dx+5,dy+3,24,'#71f5ffbc')
   path([dx+5,dy+3,dx+18,dy+6,dx+12,dy+14,dx+27,dy+22],null,'#56f5ff',4)
   dot(dx+5,dy+3,4,W)
  }
 }
 ctx.restore()
}
// Joint transforms are around each shoulder, waist and boot, so the torso
// can recoil while the feet stay planted. The off hand follows in guard.
function fighter(parts,x,y,sz,side,phase,pose={}){
 let {attack=-1,fist=0,wind=0,block=0,hurt=0,down=0,step=0,fit=-1}=pose
 const {lost=-1,armWear=0,clawWear=0,wear=0}=pose
 if(reduced)fist=wind=step=hurt=block=0
 const idle=reduced?0:Math.sin(ringClock()*4.7+phase)
 const rival=pose.rail?pit.bout:pose.freight
 const part=(which,key)=>plate((rival==null?'f'+parts[which]:'lf'+rival)+'_'+key,0,0,pose.paint)
 const anchor=(x,y,a)=>{ctx.translate(x,y);ctx.rotate(a);ctx.translate(-x,-y)}
 const limb=(rear)=>{
  if(!rear&&lost===2){strippedSocket(121,161,29);return}
  let armPower=(attack===0||lost>0?rear:!rear)?1:attack===3?.84:.18
  let jab=fist*armPower,load=wind*armPower,guard=block*(rear?.75:1)
  ctx.save()
  if(rear){ctx.translate(90,-45);ctx.globalAlpha*=.85}
  let angle=-.018*idle-.66*jab+.55*load-.86*guard-.26*hurt+.25*down
  anchor(121,161,angle)
  ctx.save();ctx.translate(121,161)
  ctx.scale(1+.31*jab,1);ctx.translate(-121,-161)
  part(2,'arm')
  if(!rear&&pose.cue)railMark(pose.cue,2)
  if(!rear&&armWear)scorch(112,145,armWear)
  ctx.restore()
  ctx.translate(jab*35,0)
  anchor(232,235,-angle*.72-.17*jab)
  if(!rear&&lost===3)strippedSocket(238,234,20)
  else{
   if(fit===3)glow(270,220,105,'#52fffcbb')
   part(3,'claw')
   if(!rear&&pose.cue)railMark(pose.cue,3)
   if(!rear&&clawWear)scorch(276,218,clawWear)
  }
  ctx.restore()
 }
 ctx.save();ctx.translate(x,y);ctx.scale(sz*side,sz);ctx.translate(-180,-390)
 // The legs fold forward at the ankle. The torso pivots at the moving hip
 // so even a tall, horned chassis lands within the rail in portrait.
 ctx.save();ctx.translate(88-32*down,0);ctx.globalAlpha*=.86;anchor(176,389,down*.89);anchor(141,269,-step*.29);part(1,'leg');ctx.restore()
 ctx.save();anchor(176,389,down*.76);anchor(141,268,step*.32);part(1,'leg');ctx.restore()
 ctx.translate(62*down,24*down)
 anchor(180,263,-1.32*down)
 ctx.translate(idle*2,3*idle+wind*9+block*6+hurt*4+step*6)
 anchor(180,263,.125*fist-.19*wind-.24*hurt-.06*block)
 if(!down&&wear>.55)ventSmoke(86,79,.65+.4*wear)
 limb(true)
 if(fit===1)glow(180,190,134,'#5efdeaa3')
 part(1,'motor')
 if(wear>.48)scorch(206,181,wear)
 ctx.save();anchor(189,129,.022*idle-.15*hurt+.11*block)
 if(fit===0)glow(194,84,113,'#5efdeaa3')
 part(0,'head')
 if(wear>.74)scorch(169,69,wear)
 ctx.restore()
 if(pose.cue)railMark(pose.cue,1)
 if(fit===2)glow(144,191,110,'#5efdeaa3')
 limb(false)
 if(!down){
  if(lost===2||armWear>.4)ventSmoke(85,134,.74)
  if(lost===3||clawWear>.4)ventSmoke(248,210,.54)
 }
 ctx.restore()
}
function newBit(s,i){return yard.fresh.some(pair=>pair[0]===s&&pair[1]===i)}
function pitHeader(title,sub,belts=false){
 const y=mobile?108:90
 rect(0,0,w,y,grad(0,y,'#142c47','#0a1224'));rect(0,y-4,w,4,'#395874')
 const garage=shape==='garage'
 big(title,29,y*.48,mobile?53:51,W,'left',garage?(mobile?258:214):mobile?438:452)
 if(!mobile)label(sub,435,45,20,S,'left','Ui',475)
 if(!belts||!mobile)big('$'+yard.cash,w-(mobile?303:277),y*.5,mobile?42:39,G,'right',garage?(mobile?155:139):mobile?190:250)
 if(belts)button('championships',mobile?326:408,14,mobile?333:428,mobile?76:58,'C   CHAMPIONSHIPS',G,mobile?34:28)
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
 plate('garage',mob?-400:0,mob?16:0)
 rect(0,0,w,h,'#070e2326')
 pitHeader('PIT GARAGE','')
 if(!mob){
  button('builds',258,15,136,57,'B   BUILDS',B,26)
  button('spares',406,15,149,57,'S   SPARES   '+yard.spares.length,yard.spares.length?G:B,26)
  button('fightRoom',567,15,186,57,'F   FIGHT ROOM',B,26)
 }
 const pair=pit.pair(yard.fit)
 garageRelay(pair)
 let cx=mob?252:603,fy=mob?550:621,sc=mob?.96:1.11
 let f=clock-mountedAt<.46&&!reduced?slot:-1
 ringShadow(cx,fy,sc,C)
 fighter(yard.fit,cx,fy,sc,1,1,{fit:f,paint:yard.paint})
 if(f>=0){
  let a=(clock-mountedAt)/.46
  for(let i=0;i<36;i++){
   let d=94+a*(95+i%7*8),u=i*5.44
   dot(cx+Math.cos(u)*d,fy-203+Math.sin(u)*d,4*(1-a),i%2?C:W)
  }
 }
 let nm=buildName(yard)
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
  if(yard.linked&&pair.slots.includes(i))relayIcon(x+(mob?31:bw-38),y+(mob?31:29),mob?19:13,familyInk[pair.family],pair.family===3)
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
 if(mob)button('builds',533,445,375,86,'B   BUILDS',B,38)
 if(!mob)rect(902,111,437,514,'#061428eb','#395272',2,11)
 big(slots[slot]+' OPTIONS',mob?27:925,mob?797:146,mob?39:30,W)
 big(owned()+' / 28'+(mob?'   COLLECTED':''),mob?929:1317,mob?797:146,mob?30:25,G,'right')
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
  button('spares',718,986,219,139,'SPARES   '+yard.spares.length,yard.spares.length?G:B,34)
 }
 const desc=locked?familyName(model)+' '+slots[slot]+'   /   LOCKED':newBit(slot,model)?'NEW   /   '+familyName(model)+' '+slots[slot]:'PARTS COLLECTION'
 big(desc,mob?480:525,mob?1170:691,mob?35:25,locked?G:C,mob?'center':'left',mob?912:453)
 label(!locked&&model!==yard.fit[slot]?'Select the new part to install it.':find,mob?480:525,mob?1223:733,mob?30:20,W,mob?'center':'left','Ui',mob?896:450)
 let by=mob?1290:668
 button('hunt',mob?22:522,mob?by:759,mob?248:357,mob?110:31,locked&&model>=4?'BOSS HUNTS  ›':'SALVAGE  ›',B,mob?36:19)
 if(mob)button('fightRoom',284,by,275,110,'F   FIGHT ROOM',B,36)
 button('cups',mob?573:969,by,mob?364:361,mob?110:107,'TOURNAMENTS   ›',G,mob?42:39)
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
 button(active?'withdraw':'garage',25,y,mob?385:300,mob?112:74,active?'X   WITHDRAW':'‹   GARAGE',B,mob?38:34)
 const st=pit.stats(yard.fit)
 button('fightRoom',mob?427:1061,y,mob?508:271,mob?112:74,'F   FIGHT ROOM',B,mob?40:32)
 const card=buildName(yard)+'    /    '+st.hp+' HP   •   '+st.power+' POWER   •   '+st.guard+' GUARD'
 big(card,mob?w/2:363,mob?1384:y+17,mob?31:26,C,mob?'center':'left',mob?918:665)
 if(!mob)label(active?'Your build stays locked during this cup.':'Win three bouts for the purse. You heal after each one.',363,y+55,21,W)
 if(ringPanel==='withdraw'){
  buttons=[];rect(0,0,w,h,'#030e22d9')
  const bw=mob?914:838,bh=mob?428:344,x=(w-bw)/2,y=(h-bh)/2,btn=(bw-78)/2
  rect(x,y,bw,bh,'#11233d','#8273a0',3,14)
  big('LEAVE THE CUP?',w/2,y+bh*.21,mob?70:58,G,'center')
  label('You lose this run. Your parts, robot and cash stay safe.',w/2,y+bh*.46,mob?32:26,W,'center','Ui',bw-48)
  button('cancel',x+30,y+bh*.65,btn,mob?112:87,'ESC   STAY IN',C,mob?42:37)
  button('retire',x+48+btn,y+bh*.65,btn,mob?112:87,'ENTER   WITHDRAW',B,mob?42:37)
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
function metalSpray(x,y,progress,floor,amount=28){
 if(reduced||progress<0||progress>=1)return
 ctx.save();ctx.translate(x,y);ctx.lineCap='round'
 ctx.globalAlpha=1-progress
 for(let i=0;i<amount;i++){
  const phase=(i*2.405)%Math.PI
  const a=floor?phase:i*2.405
  const velocity=54+(i*133%194)
  const dx=Math.cos(a)*velocity*(floor?1.4:1),dy=-Math.sin(a)*velocity*(floor?.67:1)
  const gravity=floor?150:185
  const v=progress+.067
  const py=dy*v+gravity*v*v
  if(floor&&py>0)continue
  const line=[dx*progress,dy*progress+gravity*progress*progress,dx*v,py]
  path(line,null,'#ff8115',i%2?5:3);path(line,null,'#fffaad',1.8)
  dot(dx*v,py,2.7,W)
 }
 ctx.restore()
}
function loosePart(slot,n,origin,target,floor,s){
 const arm=slot===2,t=reduced?2:n-.27
 if(t<0)return
 // The first contact is 490 ms after the strike, in step with sever.wav.
 // Closed form flight and rebound keep the endpoint independent of frame rate.
 const u=unit(t*.86/.49),v=unit((t*.86-.49)/.125)
 const dx=arm?4:-90,dy=arm?190:169,rest=arm?80:56
 const x=origin+dx*s+(target-origin-dx*s)*u
 const y=floor-s*(dy+(rest-dy)*u+4*(arm?89:117)*u*(1-u)+56*v*(1-v))
 const spin=(arm?3.49:5.83)*u-.09*v
 const scaleY=arm?.105:.135
 ctx.save();ctx.translate(x,floor);ctx.scale(s,scaleY*s)
 dot(0,0,arm?141:77,'#030b1c99');ctx.restore()
 ctx.save();ctx.translate(x,y);ctx.rotate(spin)
 ctx.scale(-s,s);ctx.translate(arm?-178:-270,arm?-201:-221)
 const prefix=pit.cup===3?'lf'+pit.bout:''
 if(arm)plate((prefix||'f'+pit.enemy.parts[2])+'_arm')
 plate((prefix||'f'+pit.enemy.parts[3])+'_claw')
 if(arm)scorch(112,145,.8)
 else scorch(276,218,.8)
 ctx.restore()
 metalSpray(x,floor,(t*.86-.49)/.24,true,17)
}
function sight(x,y,r){
 ctx.save();ctx.translate(x,y);ctx.lineJoin='round'
 glow(0,0,r*1.4,'#ffbe3451')
 for(let i=0;i<4;i++){
  ctx.rotate(Math.PI/2)
  const edge=[r*.44,r,r,r,r,r*.44]
  path(edge,null,K,10);path(edge,null,G,5)
  path([r*.74,0,r*1.25,0],null,K,9)
  path([r*.74,0,r*1.25,0],null,W,4)
 }
 ctx.restore()
}
function markTargets(x,y,s){
 const armX=x+66*s,armY=y-243*s,clawX=x-94*s,clawY=y-171*s
 zone('aim1',x-110*s,y-365*s,144*s,220*s)
 zone('aim2',armX-66*s,armY-54*s,128*s,186*s)
 zone('aim3',clawX-69*s,clawY-64*s,128*s,124*s)
 const hover=focus==='aim2'||focus==='aim3'?+focus[3]:pit.target
 if(hover===2)sight(armX,armY,61*s)
 if(hover===3)sight(clawX,clawY,53*s)
}
function fightWorld(n){
 let p=pit,L=p.last,dy=mobile?225:0,sz=mobile?.89:.987
 let x1=mobile?205:348,x2=w-x1,y=mobile?820:561
 const before=n<.27,lost=before&&L.broken>0?-1:p.severed
 const wear=i=>1-(p.durability[i]+(before&&L.target===i?L.joint_damage:0))/p.integrity_max[i]
 let active=n<1&&n>=0,boost=active&&L.action===3&&!L.blocked&&!reduced
 let left=active?sweep(n,.075,.275,.333,.61):0,right=active&&L.taken&&counterTime(L)===.63?sweep(n,.41,.631,.68,.96):0
 let parry=active&&L.action===2?sweep(n,0,.195,.38,.65):0
 let counterjab=active&&L.action===2&&L.intent!==2?sweep(n,.02,.22,.3,.61):0
 let guard=active&&L.intent===2?sweep(n,.01,.2,.37,.65):0
 let recoil=active&&L.dealt?sweep(n,.26,.35,.39,.63):0
 let pain=active&&L.taken?sweep(n-counterTime(L),0,.07,.095,.35):0
 const impact=n-floorTime()
 let ko=p.done?(reduced?Number(impact>=0):smooth((impact+.35)/.35)-.1*sweep(impact,0,.07,.09,.2)):0
 const lunge=(x2-x1)-sz*313
 let x=x1+left*lunge*(L.action===2?.36:1)-pain*48*sz,y1=y
 let xx=x2-right*lunge+recoil*50*sz-counterjab*lunge*.66
 const tremor=p.done?sweep(impact,-.015,.01,.04,.19):0
 const shock=!reduced?Math.max(recoil,pain,tremor)*Math.sin(n*89)*(boost||p.done||L.broken>0?9:4):0
 if(reduced){x=x1;xx=x2}
 ctx.save()
 if(mobile)rect(0,0,w,h,'#061126')
 if(p.cup===3)railStage(dy,Math.max(recoil,pain))
 else plate('pit',mobile?-200:0,dy)
 ctx.translate(shock,shock*.3)
 if(!reduced)for(let i=0;i<40;i++){
  const px=(137*i+ringClock()*5)%w,py=dy+235+(37*i)%208
  let a=.5+.5*Math.sin(i*7+ringClock()*4)
  if(a>.79)glow(px,py,14*a,'#d6f9ff89')
 }
 const origin=x2-(L.action===2&&L.intent!==2&&!reduced?lunge*.66:0)
 const impactX=L.target===2?origin+61*sz:L.target===3?origin-93*sz:L.action===2?w/2:x2-155*sz
 const impactY=y-(L.target===3?171:227)*sz
 if(boost){
  rect(0,dy,w,800,'#1c103ca2');glow(x,y-180,530,'#ff9e16c0')
  for(let i=0;i<19;i++){
   let j=dy+157+(i*53)%411,v=(i*83+n*1480)%w
   path([v-326,j+11,v,j,v-46,j+5],i%2?G+'79':W+'65')
  }
 }
 ringShadow(x,y,sz,C);ringShadow(xx,y,sz,R)
 const drop=()=>loosePart(lost,L.broken>0?n:2,origin,x2-(lost===2?308:216)*sz,y,sz)
 const flying=L.broken>0&&n<.84&&!reduced
 if(lost>0&&!flying)drop()
 const p1={paint:shape==='replay'?film.data.paint:yard.paint,attack:L.action,fist:L.action===2?left*.15:left,wind:active?sweep(n,0,.07,.1,.22):0,block:parry,hurt:pain,step:left,down:p.won?0:ko,
  wear:1-(p.hp+(n<counterTime(L)?L.taken:0))/p.player_stats.hp}
 const p2={attack:L.intent,fist:Math.max(right,counterjab),wind:right?sweep(n,.31,.4,.45,.59):0,block:guard,hurt:recoil,step:right+counterjab,down:p.won?ko:0,
  wear:1-(p.foe+(before?L.dealt:0))/p.enemy_stats.hp,lost,armWear:wear(2),clawWear:wear(3)}
 if(p.cup===3){
  p2.rail=true
  p2.cue=railBefore(n)?.cue||p.cue()
 }
 const player=()=>fighter(p.parts,x,y1,sz,1,0,p1)
 const enemy=()=>fighter(p.enemy.parts,xx,y,sz,-1,2.8,p2)
 if(right>.05){player();enemy()}else{enemy();player()}
 if(lost>0&&flying)drop()
 if(shape!=='replay'&&!active&&!p.done&&lost<0)markTargets(xx,y,sz)
 if(active&&L.action===2&&!reduced){
  ctx.save();ctx.globalAlpha=parry*.89;ctx.translate(x+161*sz,y-211*sz);ctx.scale(.44,1)
  dot(0,0,127,'#61eaff42',C,9);dot(0,0,110,null,W,4);ctx.restore()
 }
 if(p.done&&impact>=0){
  const crashX=p.won?xx+79*sz:x-79*sz
  metalSpray(crashX,y,impact/.35,true,45)
  ventSmoke(crashX,y-73*sz,1.17)
 }
 if(active&&!reduced){
  if(L.dealt)flash(impactX,impactY,(n-.26)/.43,L.joint_damage||boost?G:C,boost||L.broken>0)
  if(L.joint_damage)metalSpray(impactX,impactY,(n-.27)/.57,false,L.broken>0?43:15)
  if(L.taken)flash(x1+157*sz,y-227*sz,(n-counterTime(L))/.36,ringRed,false)
  for(const [value,start,px,color] of [[L.dealt,.27,x2,G],[L.taken,counterTime(L),x1,ringRed]]){
   if(value&&n>=start){
    let yy=dy+224-(n-start)*54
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
// The target strip is also the combat log. Keep the break consequence
// visible through the rest of the fight, including in reduced motion.
function aimStrip(n,running){
 const p=pit,a=p.last,mob=mobile,before=running&&n<.27
 const broken=before&&a.broken>0?-1:p.severed
 const live=p.done&&n>=(p.won?.27:counterTime(a)),chosen=before?a.target:p.target
 const y=mob?842:568
 rect(0,y,w,h-y,grad(y,h,'#071326ed','#0a1427','#061426'))
 rect(0,y,w,2,'#365170')
 const rail=p.cup===3
 if(rail)railLog(running)
 else{
  let info=p.turn?a.message.toUpperCase():'READ THEIR MOVE. PICK YOUR COUNTER.'
  let detail='Target a joint to salvage it on a win.'
  if(chosen>1){
   const family=p.enemy.parts[chosen]
   const owned=yard.rack[chosen][family],full=owned&&yard.spares.length>=yard.capacity
   info=familyName(family)+' '+ringTarget(chosen)+(owned?'':'   + NEW')
   detail=full?'Spare rack full. Sell parts in the garage.':p.energy===3?'Aim at the body to avoid Overdrive wear.':'Counter to keep the part in good condition.'
   if(a.joint_damage&&a.target===chosen&&!before)info+='    −'+a.joint_damage+' INTEGRITY'
 }
 if(broken>0){
  info=a.broken>0?slots[broken]+' SEVERED!':info
  const blocked=p.done&&p.won?!yard.recovery.id:yard.spares.length>=yard.capacity&&yard.rack[broken][p.enemy.parts[broken]]
  detail=blocked?'Spare rack full. No room for this part.':'Win the bout to claim this part.'
 }
 if(live){
  info=p.won?'KNOCKOUT!':'DOWN FOR THE COUNT'
  detail=p.won?cupFinish(p):'Your robot and cash stay safe.'
 }
 if(sparring){
  if(chosen>1&&broken<0&&!live)info=familyName(p.enemy.parts[chosen])+' '+ringTarget(chosen)
  detail=live?'Practice complete. No prizes.':broken>0?'Aim for the body to finish the bout.':chosen>1?'Break this joint to weaken your rival.':'Free practice. Try targeting a joint.'
 }
 if(beltFight)trialMeter(before,running)
 else{
  big(info,mob?w/2:23,mob?869:593,mob?37:29,broken>0||live?G:W,mob?'center':'left',mob?913:449)
  label(detail,mob?w/2:23,mob?910:627,mob?28:20,S,mob?'center':'left','Ui',mob?910:450)
 }
 }
 if(broken>0){
  const x=mob?23:503,top=mob?942:578,bw=w-x-(mob?23:22),bh=mob?113:66
  rect(x,top,bw,bh,'#282238','#f2984e',2,8)
  if(rail)railThumb(broken,x+(mob?65:47),top+bh/2,mob?108:73)
  else partThumb(broken,p.enemy.parts[broken],x+(mob?65:47),top+bh/2,mob?108:73)
  const name=rail?slots[broken]+' SEVERED':familyName(p.enemy.parts[broken])+' '+slots[broken]+'   /   '+p.condition+'%'
  big(name,x+(mob?130:95),top+bh/2,mob?36:29,W,'left',mob?453:389)
  big('RIVAL   '+severEffect(broken),x+bw-21,top+bh/2,mob?35:29,G,'right',mob?297:276)
  return
 }
 if(!mob){
  rect(486,581,36,31,'#11283c','#61859a',2,5)
  big(fightTag(4),504,596,25,W,'center',32)
  big('AIM',504,630,20,S,'center')
 }
 for(let slot=1;slot<=3;slot++){
  const id='aim'+slot,on=chosen===slot,body=slot===1
  const x=(mob?23:541)+(slot-1)*(mob?308:269),top=mob?945:578,bw=mob?299:259,bh=mob?110:67
  const hot=focus===id,mid=top+bh/2,col=on?G:hot?W:'#4a6880'
  rect(x,top,bw,bh,on?'#352819':hot?'#26425a':'#12283e',col,on||hot?3:2,8)
  const sx=x+(mob?104:77),full=p.integrity_max[slot]
  const left=p.durability[slot]+(before&&a.target===slot?a.joint_damage:0)
  const plated=rail&&(railBefore(n)?.cue||p.cue()).slot===slot
  if(rail)railThumb(slot,x+(mob?54:41),mid,mob?95:67)
  else partThumb(slot,p.enemy.parts[slot],x+(mob?54:41),mid+(body?3:0),mob?92:body?54:64)
  big(ringTarget(slot),sx,mid-(mob?24:14),mob?36:25,on?G:W)
  if(!body)big(left+' / '+full,x+bw-15,mid-(mob?24:14),mob?28:21,on?G:S,'right')
  big(plated?'PLATED':body?'FULL DAMAGE':severEffect(slot),sx,mid+(mob?14:10),mob?27:20,plated?ringRed:on?W:S)
  const strip=body?1:left/full
  rect(sx,top+bh-(mob?17:10),bw-(sx-x)-16,mob?7:4,'#030b1b')
  rect(sx,top+bh-(mob?17:10),(bw-(sx-x)-16)*strip,mob?7:4,on?G:'#7eb4d8')
  if(!running&&!p.done)zone(id,x,top,bw,bh)
 }
}
function rematchPrize(p){
 let rival=yard.contracts[p.cup+3]
 return 'Night Market   /   $'+rival.bounty+' bounty for one rematch win over '+rival.name+'.'
}
function cupFinish(p){
 return p.bout===2?'Cup champion   +'+cupWinnings(p):'Next opponent   /   '+p.cups[p.cup].bouts[p.bout+1].name
}
function arenaDraw(){
 let mob=mobile,n=animTime()/strikeLen(),running=pit.turn&&n<1
 let p=pit,L=p.last,enemy=p.enemy.name.toUpperCase(),cup=p.cups[p.cup],turn=p.turn+(running||p.done?0:1)
 fightWorld(n)
 const viewing=shape==='replay',rail=p.cup===3
 const prior=rail?railBefore(n):null,q=rail?(prior?.cue||p.cue()):null,energy=prior?.energy??p.energy
 const incoming=p.moves[running||viewing&&p.turn?L.intent:p.intent].toUpperCase()
 const hp=p.hp+(running&&n<counterTime(L)?L.taken:0)
 const foe=p.foe+(running&&n<.27?L.dealt:0)
 let name=viewing?buildName(film.data):yard.callsign||callSign(p.parts)
 const mode=beltFight?beltFight.offer.belt.toUpperCase():viewing?'REPLAY':sparring?'PRACTICE':cup.name.toUpperCase()
 const moveLabel=(!hp||!foe)?'KNOCKOUT':(viewing?'RIVAL   /   ':mob?'NEXT   /   ':'INCOMING    /    ')+incoming
 const round='BOUT '+(p.bout+1)+' / 3'
 const sub=rail?'PHASE '+(q.phase+1)+' OF 2':beltFight?beltFight.offer.gear.toUpperCase():viewing||sparring?cup.name.toUpperCase():broadcastFinal()?'FINAL   /   90% CUT +10%':round
 const count=viewing?round:'TURN   '+turn
 if(mob){
  rect(0,0,w,279,grad(0,277,'#0e1f38','#07142a','#11243e'))
  big(mode+'   /   '+sub,30,57,41,G,'left',682)
  tool('audio',764,18,76)
  if(viewing)button('replayBack',860,18,76,76,'×',B,51)
  else tool('pause',860,18,76)
  hudBar(24,153,426,name,hp,p.player_stats.hp,C)
  hudBar(510,153,426,enemy,foe,p.enemy_stats.hp,ringRed)
  big('VS',478,165,32,G,'center')
  rect(0,258,w,122,'#09192bf2')
  big('CHARGE',26,316,33,C)
  for(let i=0;i<3;i++)rect(155+i*53,298,44,34,energy>i?G:'#37435c',energy>i?W:'#637491',2,5)
  big(count,485,rail||p.rules===2?292:316,35,S,'center')
  big(moveLabel,930,316,38,ringRed,'right',299)
 }else{
  rect(0,0,w,142,grad(0,140,'#0b192c','#0b1830','#101732ee'))
  hudBar(26,37,489,name,hp,p.player_stats.hp,C)
  hudBar(844,37,489,enemy,foe,p.enemy_stats.hp,ringRed)
  big(mode,680,33,32,G,'center',275)
  big(sub,680,74,36,broadcastFinal()?G:W,'center',282)
  big(count,680,115,23,S,'center')
  big('CHARGE',26,117,23,S)
  for(let i=0;i<3;i++)rect(112+i*69,108,62,17,energy>i?G:'#37435c',energy>i?W:'#637491',1.5,3)
  if(!rail&&p.energy===3&&p.rules===1)big('READY',335,117,23,G)
  big(moveLabel,844,117,27,ringRed)
  tool('audio',1220,94,44)
  if(viewing)button('replayBack',1288,94,44,44,'×',B,34)
  else tool('pause',1288,94,44)
 }
 if(rail)railSignal(q,energy)
 else if(p.rules===2)relayMeter(n)
 if(viewing){replayDraw();return}
 aimStrip(n,running)
 let titles=['JAB','SMASH','GUARD','OVERDRIVE'],fns=['Stops Smash','Breaks Guard','Parries Jab',p.energy===3?'Strike and block':p.energy+' / 3 charges'],inks=[C,'#ff9358','#96bdff',G]
 for(let i=0;i<4;i++){
  if(rail){railMove(i,running);continue}
  let bx=mob?23+(i%2)*464:21+i*332,btop=mob?1076+Math.floor(i/2)*167:657
  let bh=mob?149:120,bw=mob?449:321,can=p.can_act(i)&&!running,id='attack'+i,c=inks[i]
  rect(bx,btop+6,bw,bh,'#020a19',null,0,11)
  rect(bx,btop,bw,bh,can?(focus===id?W:c):'#19304a',can?W:'#304664',2,11)
  let fg=can?K:S
  rect(bx+15,btop+16,mob?43:32,mob?42:32,fg,null,0,6)
  big(fightTag(i),bx+(mob?36:31),btop+(mob?36:31),mob?33:24,can?c:K,'center',mob?38:29)
  big(titles[i],bx+bw/2+9,btop+bh*.345,mob?53:40,fg,'center',bw-(mob?128:91))
  const forecast=can&&p.rules===2?relayMove(i,bx+bw-(mob?37:29),btop+(mob?38:33)):''
  label(forecast||fns[i],bx+bw/2,btop+bh*.747,mob?33:24,fg,'center','Ui',bw-17)
  if(can)zone(id,bx,btop,bw,bh)
 }
 if(ringPanel)ringOverlay()
}
function ringOverlay(){
 buttons=[]
 const m=mobile,mid=w/2,bw=m?914:834,bh=m?900:670,y=(h-bh)/2,x=(w-bw)/2
 const row=v=>y+v*bh/670,buttonHeight=m?112:87
 rect(0,0,w,h,'#02091cc9')
 rect(x,y,bw,bh,grad(y,y+bh,'#172b4b','#0b172e','#0e2437'),'#456584',3,18)
 stripe(x+16,y+6,bw-32,10,G)
 if(pit.cup===3){railOverlay(x,y,bw,bh);return}
 let p=pit,champ=p.won&&p.bout===2,slot=p.cups[p.cup]
 if(ringPanel==='pause'){
  big('CORNER BREAK',mid,row(72),m?66:53,C,'center')
  label(beltFight?beltFight.offer.goal:sparring?'Free practice. Test a counter or break a joint.':broadcastFinal()?'Win with a 90% or better cut for a 10% purse bonus.':'Tap a target or press T. Sever one part and win to keep it.',mid,row(142),m?33:27,W,'center','Ui',bw-62)
  ;[['JAB','Interrupts a Smash.'],['SMASH','Breaks through Guard.'],['GUARD','Parries a Jab and hits back.'],['OVERDRIVE','Blocks and strikes at full charge.']].forEach(([title,body],i)=>{
   const yy=row(207+i*65),rh=m?73:55
   rect(x+33,yy-rh/2,bw-66,rh,'#193650',null,0,6)
   big(title,x+53,yy,m?36:28,G);label(body,x+261,yy,m?32:25,W,'left','Ui',bw-316)
  })
  label(relayHint()||'Counters give two charges and protect salvage value.',mid,row(471),m?32:25,C,'center','Ui',bw-68)
  label(beltFight?'Leave to cancel this trial. Earned stamps stay safe.':sparring?'Leave practice at any time. Your tournament stays safe.':'Leaving for the yard restarts this bout on return.',mid,row(518),m?30:24,S,'center','Ui',bw-70)
  button(beltFight?'leaveTrial':sparring?'leavePractice':'home',x+23,row(554),222,buttonHeight,beltFight?'C   BELTS':sparring?'F   ROOM':'L   YARD',B,m?42:35)
  button('resume',x+262,row(554),bw-286,buttonHeight,'ESC   RESUME   ›',C,m?45:38)
  return
 }
 if(beltFight){trialResult(x,y,bw,bh);return}
 if(sparring){practiceResult(x,y,bw,bh);return}
 const col=champ?G:p.won?C:ringRed,loot=yard.recovery,hasLoot=p.won&&loot.slot>0
 big(slot.name.toUpperCase()+'    /    BOUT  '+(p.bout+1)+' OF 3',mid,row(59),m?43:33,col,'center')
 big(champ?'CUP CHAMPION':p.won?'KNOCKOUT!':'KNOCKED OUT',mid,row(129),m?84:70,W,'center')
 const winnerX=hasLoot?x+166:mid-16,s=m?(hasLoot?.72:.77):.58
 glow(winnerX,row(290),m?223:194,col+'70')
 if(champ&&!reduced)for(let i=0;i<42;i++){
  let v=(i*79+clock*105)%245
  rect(x+45+i*137%(bw-100),row(176+v),5,10,[G,W,C,pink][i%4])
 }
 ringShadow(winnerX,row(405),s,col)
 fighter(p.won?p.parts:p.enemy.parts,winnerX,row(405),s,1,1,p.won?{paint:yard.paint}:{lost:p.severed})
 if(hasLoot){
  const accent=loot.id?[C,'#d394ff',G][loot.rarity]:ringRed,px=x+362,py=row(178),pw=bw-392
  rect(px,py,pw,row(422)-py,grad(py,row(422),'#233754','#061225'),accent,2,12)
  stripe(px+10,py+5,pw-20,6,accent+'88')
  glow(px+85,row(280),96,accent+'66')
  partThumb(loot.slot,loot.family,px+(loot.slot===2?89:82),row(277),loot.slot===2?134:150)
  big(loot.fresh?'NEW UNLOCK':loot.id?'SPARE STORED':'SPARES FULL',px+164,row(228),m?35:27,accent)
  big(prizeName(loot),px+164,row(275),m?46:39,W,'left',pw-177)
  big(prizeGrade(loot)+'   /   '+loot.condition+'%',px+164,row(321),m?33:28,accent)
  rect(px+19,row(355),pw-38,2,'#476383')
  label(prizeText(loot),px+pw/2,row(387),m?30:23,W,'center','Ui',pw-24)
 }
 big(p.won?(champ?'WINNINGS    +'+cupWinnings(p):p.enemy.name.toUpperCase()+' DEFEATED'):p.enemy.name.toUpperCase()+' WINS',mid,row(champ?447:457),m?51:42,col,'center',bw-78)
 const extra=champ?'Trophies   '+yard.cups[p.cup]+'      •      Wallet   $'+yard.cash+(p.cup<2?'      •      '+p.cups[p.cup+1].name+' open':'      •      Pit King'):p.won?'Full repair   /   Next opponent   '+slot.bouts[p.bout+1].name:p.severed>0?'No loot this time. Win to keep the part.':'Try stronger parts. You keep your robot and cash.'
 if(champ)label(rematchPrize(p),mid,row(488),m?30:24,C,'center','Ui',bw-64)
 label(extra,mid,row(champ?524:511),m?32:26,W,'center','Ui',bw-64)
 const gutter=finishingTape?508:330
 button(yard.tier>=0?'home':'garage',x+24,row(553),finishingTape?213:293,buttonHeight,yard.tier>=0?'L   YARD':'G   GARAGE',B,m?38:33)
 if(finishingTape)button('highlight',x+250,row(553),245,buttonHeight,'H   KO REPLAY',B,m?38:33)
 button('proceed',x+gutter,row(553),bw-gutter-24,buttonHeight,p.won&&!champ?'NEXT BOUT   ›':'TOURNAMENTS  ›',p.won?col:G,m?44:36)
}
