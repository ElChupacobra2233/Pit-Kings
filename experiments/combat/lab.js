// In-memory, fixed match. All three clocks feed the same Pit.act rules.
let clock=0,music=null,musicGain=null
const modes=[
 {name:'TACTICAL',ink:C,hint:'Take as long as you need.'},
 {name:'REAL TIME',ink:ringRed,hint:'Respond in time or take a hit.'},
 {name:'HYBRID',ink:G,hint:'Plan on turn one and each recharge.'}
]
const matchup=[3,0,1,0],limits=[1.4,2,1.8],results=[]
let stage='menu',mode=0,began=0,ready=0,misses=0,result=null,visibleTurn=0,charged=false
const thinking=()=>mode===0||mode===2&&(!pit.turn||charged)
const remaining=()=>thinking()?Infinity:limits[pit.intent]-(clock-ready)
const active=()=>stage==='fight'&&!pit.done&&animTime()>=strikeLen()
const callout=()=>pit.moves[pit.intent]+'. '+(thinking()?'No limit.':limits[pit.intent]+' seconds.')

function startMatch(index){
 mode=index;stage='fight';misses=0;result=null;visibleTurn=0;charged=false;last=performance.now()
 pit.start(1,1,matchup)
 turnAt=-10;ringSound=0;ringPanel='';ready=began=clock
 fx('bell');ann(modes[mode].name+' against '+pit.enemy.name+'. Incoming '+callout())
}
function exchange(move,late=false){
 const previous=pit.energy
 if(!active()||!pit.act(move))return
 // Holding a full meter cannot keep the clock stopped indefinitely.
 charged=previous<3&&pit.energy===3
 if(late){
  misses++
  pit.last.message='Too late!  −'+pit.last.taken+' HP'
 }
 turnAt=clock;ringSound=0;focus=''
 ann(pit.last.message+'. Your HP '+pit.hp+'. Rival HP '+pit.foe+'.')
}
function advance(){
 const now=performance.now()
 if(last&&stage!=='pause')clock+=(now-last)/1000
 last=now
 if(stage!=='fight')return
 if(pit.done&&animTime()/strikeLen()>=1.24){
  stage='menu'
  results[mode]=result={won:pit.won,turns:pit.turn,hp:pit.hp,misses,
   seconds:(turnAt-began).toFixed(1),condition:pit.won?pit.condition:0}
  fx(pit.won?'win':'miss')
  ann((pit.won?'Win. ':'Loss. ')+misses+' late. '+result.seconds+' seconds. Q, W or E to try another mode.')
  return
 }
 ringTick()
 // Give the player the whole window even if an animation missed a frame.
 if(active()&&visibleTurn!==pit.turn){
  visibleTurn=pit.turn;ready=clock;ann('Incoming '+callout())
 }
 // An expired tell is the losing basic response. No new combat math or payout.
 if(active()&&remaining()<=0)exchange((pit.intent+1)%3,true)
}
function act(id){
 advance();unlockAudio();focus=''
 if(id==='audio'){muted=!muted;syncMusic();fx('toggle')}
 else if(stage==='menu'){
  if(/^mode[0-2]$/.test(id))startMatch(+id[4])
 }else if(stage==='pause'){
  if(id==='menu'){stage='menu';result=null;ann('Sparring menu. Q, W or E.')}
  else if(id==='resume'||id==='pause'){stage='fight';ann('Resumed. Incoming '+callout())}
 }else if(!pit.done){
  if(id==='pause'){stage='pause';ann('Paused. P resumes. L returns to the lab.')}
  else if(active()){
   if(/^attack[0-3]$/.test(id))exchange(+id[6])
   if(/^aim[1-3]$/.test(id))aimAt(+id[3])
  }
 }
 draw()
}
function menu(){
 const m=mobile,mid=w/2,foot=m?676:502,sz=m?1:.90
 plate('pit',mid-680,m?32:0)
 rect(0,0,w,m?152:89,grad(0,120,'#162e45','#061426'))
 stripe(0,m?146:83,w,6,G,10)
 big('COMBAT LAB',m?30:38,m?62:42,m?67:54,W)
 big('SPARRING   /   NO SAVES',m?32:363,m?117:45,m?30:26,G)
 tool('audio',w-(m?114:87),m?31:14,m?82:56)
 const rivals=[matchup,pit.cups[1].bouts[1].parts]
 for(let i=0;i<2;i++){
  const x=i?w-(m?191:328):m?191:328,col=i?ringRed:C
  const name=i?pit.cups[1].bouts[1].name.toUpperCase():callSign(matchup)
  ringShadow(x,foot,sz,col)
  fighter(rivals[i],x,foot,sz,i?-1:1,i*2.8)
  rect(x-169,m?208:98,338,52,'#061225eb',col,2,6)
  big(name,x,m?234:124,36,col,'center')
 }
 const top=m?691:516
 rect(0,top,w,h-top,grad(top,h,'#0b2137','#071325','#030a14'))
 rect(0,top,w,3,'#537492')
 const line=result?(result.won?'KNOCKOUT':'DEFEAT')+'   /   '+modes[mode].name+'   /   '+
  result.seconds+'s   /   '+(result.condition?'CUT '+result.condition+'%':'NO CUT'):'CHOOSE A COMBAT MODE'
 big(line,mid,top+(m?57:41),m?43:35,result?modes[mode].ink:W,'center',w-40)
 const help='1–4   Moves     •     T   Target     •     P   Pause'
 label(help,mid,top+(m?111:83),m?31:22,S,'center','Ui',w-44)
 for(let i=0;i<3;i++){
  const {name,ink,hint}=modes[i],id='mode'+i,on=focus===id
  const x=m?27:27+i*440,y=top+(m?159+i*185:118),bw=m?906:426,bh=m?165:144
  rect(x,y,bw,bh,grad(y,y+bh,ink+(on?'66':'33'),'#09192b'),on?W:ink,on?4:2,9)
  stripe(x+8,y+5,bw-16,6,ink+'a6',8)
  const k=m?86:48
  rect(x+20,y+26,k,k,ink,null,0,6)
  big('QWE'[i],x+20+k/2,y+26+k/2,m?57:35,K,'center')
  big(name,x+39+k,y+(m?54:50),m?48:38,W)
  label(hint,x+(m?124:21),y+(m?114:97),m?31:21,S,'left','Ui',bw-(m?136:40))
  const r=results[i]
  if(r)big((r.won?'WIN':'LOSS')+'    '+r.hp+' HP    '+r.misses+' LATE',m?x+bw-21:x+21,
    y+(m?55:127),m?29:21,ink,m?'right':'left')
  zone(id,x,y,bw,bh)
 }
}
function telegraph(){
 const m=mobile,mid=w/2,{name,ink}=modes[mode]
 const title=name+'   /   '+misses+' LATE'
 if(m){
  rect(0,0,744,112,'#0b1b30')
  big(title,29,55,45,ink)
 }else{
  rect(528,0,303,142,'#0b1b30')
  big(name,mid,36,36,ink,'center')
  big('TURN '+(pit.turn+(active()?1:0)),mid,77,31,W,'center')
  big(misses+' LATE',mid,115,23,S,'center')
 }
 if(!active())return
 const free=thinking(),left=remaining(),fraction=free?1:unit(left/limits[pit.intent])
 const col=free?C:left<.5?ringRed:G,y=m?490:250,r=m?96:92
 ctx.save();ctx.translate(mid,y)
 dot(0,0,r,'#050e21ed','#35526b',6)
 if(!reduced&&!free){
  ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,Math.PI*2*fraction-Math.PI/2)
  ctx.strokeStyle=col;ctx.lineWidth=9;ctx.stroke()
 }
 big('INCOMING',0,-47,m?25:22,S,'center')
 big(pit.moves[pit.intent].toUpperCase(),0,-6,m?48:44,W,'center')
 big(free?'NO LIMIT':(Math.ceil(left*10)/10).toFixed(1)+'s',0,43,m?33:29,col,'center')
 ctx.restore()
}
function pauseCard(){
 buttons=[];rect(0,0,w,h,'#030c1dda')
 const mid=w/2,y=h/2-190
 rect(mid-418,y,836,380,'#0e233b','#5b7997',3,16)
 big('CLOCK STOPPED',mid,y+64,55,C,'center')
 label(modes[mode].hint,mid,y+145,28,W,'center')
 label('Jab stops Smash. Smash beats Guard. Guard parries Jab.',mid,y+202,26,S,'center','Ui',795)
 button('menu',mid-386,y+255,325,93,'L    /    LAB MENU',B,34)
 button('resume',mid-43,y+255,429,93,'P    /    RESUME',G,38)
}
function draw(){
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 buttons=[];rect(0,0,w,h,K)
 if(stage==='menu')menu()
 else{
  arenaDraw();telegraph()
  if(stage==='pause')pauseCard()
 }
}
function frame(){
 advance();draw();requestAnimationFrame(frame)
}
function autoPause(){
 if(stage==='fight'&&!pit.done){stage='pause';ann('Paused. P resumes.')}
 syncMusic()
}
window.addEventListener('blur',autoPause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();else syncMusic()})
window.addEventListener('resize',()=>{size();if(started)draw()})
canvas.addEventListener('pointermove',e=>{focus=cursor(e);canvas.style.cursor=focus?'pointer':'default'})
canvas.addEventListener('pointerleave',()=>focus='')
canvas.addEventListener('pointerdown',e=>{
 if(!started||e.button!==0)return
 e.preventDefault();canvas.focus();act(cursor(e))
})
window.addEventListener('keydown',e=>{
 if(!started||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.key.toLowerCase()
 if(!/^(?:[qweptlm1-4]|escape|enter)$/.test(k))return
 e.preventDefault()
 if(k==='m')act('audio')
 else if(stage==='menu'){
  if('qwe'.includes(k))act('mode'+'qwe'.indexOf(k))
  else if(k==='enter')act('mode'+mode)
 }else if(stage==='pause'){
  if(k==='l')act('menu')
  if(['p','escape','enter'].includes(k))act('resume')
 }else pitKey(k)
})
async function bootLab(){
 size();shape='arena'
 for(const row of yard.rack)row.fill(true) // No collection prompts in sparring.
 const images=Object.entries(asset).filter(([,src])=>src.startsWith('data:image'))
 await Promise.all(images.map(([key,src])=>{
  const image=art[key]=new Image()
  image.src=src
  return image.decode()
 }).concat(document.fonts.load('24px Rig'),document.fonts.load('24px Ui')))
 $('load').style.display='none';started=true
 ann('Combat Lab. Q tactical. W real time. E hybrid. Training only. No saves.')
 frame()
}
bootLab().catch(err=>{$('load').textContent='Cannot start combat lab. '+err.message})
