// The crossing never owns a save. Eligibility is checked on every entry.
// The one-shot effects follow the scene clock, including when audio is muted.
const crossing={start:0,contact:1.8,met:false}
const porterLine=()=>yard.route===1?FREIGHT.reunion.depot:FREIGHT.reunion.pit
function openReunion(){
 if(!street||shape!=='terminus'||yard.pending!==-1||!terminusReady()||!rollReady()||!porterReturned())return false
 halt();shape='reunion';focus='';yardFocus=''
 crossing.start=clock;crossing.met=false
 delete songOffsets.daybreak
 // Fast re-entry while audio is muted may have left the old player paused.
 if(music&&track==='daybreak'){music.stop();music=null}
 if(reduced)reunionTick()
 else crewCall('lfunseal')
 const story=FREIGHT.reunion
 ann(story.title+'. '+story.arrival+'. '+story.caption+' Porter 7. '+porterLine()+
  (usingPad()?' A for the platform. B for the yard.':' Enter for the platform. Escape for the yard.'))
 return true
}
function reunionTick(){
 if(crossing.met||!reduced&&clock-crossing.start<crossing.contact)return
 crossing.met=true
 if(reduced)crossing.start=Math.min(crossing.start,clock-crossing.contact)
 crewCall('lfclasp')
}
function reunionKey(key){
 const id=({t:'reunionYard',escape:'reunionYard',l:'reunionYard',m:'audio',enter:'reunionPlatform',' ':'reunionPlatform'})[key]
 if(id)act(id)
}
function reunionAction(id){
 if(id==='reunionPlatform')openTerminus(2)
 else if(id==='reunionYard')home()
}
function reunionScene(y){
 ctx.save()
 ctx.translate(0,y);ctx.scale(w/1200,w/1200)
 ctx.beginPath();ctx.rect(0,0,1200,500);ctx.clip()
 ctx.drawImage(art.reunion,0,0)
 const age=clock-crossing.start,dt=age-crossing.contact
 const ease=(n,a,b)=>{const q=cap((n-a)/(b-a),0,1);return q*q*(3-2*q)}
 const bump=(n,a,b,c)=>ease(n,a,b)-ease(n,b,c)
 const kick=bump(dt,.025,.105,.305)
 const left=reduced?0:(-.115-.115*ease(dt,-1.16,-.39))*(1-cap(1+dt/.34,0,1)**1.8)-kick*.03
 const right=reduced?0:(.07+.085*ease(dt,-1.26,-.46))*(1-cap(1+dt/.45,0,1)**1.8)+kick*.04
 function arm(x,y,sx,sw,px,py,r){
  ctx.save();ctx.translate(x,y);ctx.rotate(r)
  ctx.drawImage(art.reunion_arms,sx,0,sw,320,-px,-py,sw,320)
  ctx.restore()
 }
 arm(274,448,0,320,50,264,left)
 arm(649,452,320,192,137,268,right)
 function air(s,u,bw,bh,x,y,px,py,z,alpha=1){
  ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.globalAlpha*=alpha
  ctx.drawImage(art.reunion_air,s,u,bw,bh,-px,-py,bw,bh);ctx.restore()
 }
 if(reduced||dt>=0)air(64,0,176,192,537,216,88,96,reduced?1:.58+.42*ease(dt,0,.1)+.15*bump(dt,0,.12,.48))
 if(!reduced){
  const phase=age*Math.PI/3
  for(let i=0;i<7;i++){
   const light=.26+.14*Math.sin(phase-.45*i)+.4*bump(age,.10+.16*i,.24+.16*i,.56+.16*i)
   air(0,0,64,64,81+i*35,67+i*3.77,32,32,.9,light)
  }
  air(0,64,64,64,287,232,32,32,1.4,.12+.05*Math.sin(phase-.45))
  for(let i=0;i<2;i++){
   let q=(age/6+i*.5+.09)%1
   air(240,0,192,192,476-25*q,514-51*q,144,156,.94,.68*Math.sin(Math.PI*q)**2)
   q=(q+.13)%1
   air(240,0,192,192,1166-10*q,143-48*q,144,156,.72,.52*Math.sin(Math.PI*q)**2)
  }
  for(let i=0;i<8;i++){
   const q=(age/6+.125*i)%1,x=i%2?472+i*13-61*q:63+21*Math.sin(i*3+q*2.9)
   air(0,128,64,64,x,i%2?512-196*q:412-171*q,32,32,.26+.06*Math.sin(q*6+i),.72*Math.sin(Math.PI*q)**2)
  }
 }
 ctx.restore()
 rect(0,y-3,w,3,G)
 rect(0,y+w*5/12,w,3,G)
}
function reunionDraw(){
 const story=FREIGHT.reunion
 rect(0,0,w,h,grad(0,h,'#142641','#071424','#070e1a'))
 if(mobile){
  const extra=h-1430
  const reply=1135+extra*.875
  big('IRON VALLEY    /    DAWN',34,80,45,G)
  tool('audio',551,27,112)
  button('reunionYard',681,27,252,112,'ESC    YARD',B,46)
  big(story.title,w/2,228+extra*.17,80,W,'center',897)
  reunionScene(311+extra*.32)
  for(let i=0;i<7;i++)rollSeal(i,120+i*120,811+extra*.49,102)
  big(story.arrival,w/2,944+extra*.57,77,C,'center',892)
  label(story.caption,w/2,1029+extra*.63,36,S,'center')
  if(extra>244){
   rect(84,reply-160,w-168,3,'#365777')
   big('PORTER 7    /    '+FREIGHT.routes[yard.route-1][0],w/2,reply-91,40,G,'center')
  }
  wrap('“'+porterLine()+'”',w/2,reply,834,46,57,W)
  button('reunionPlatform',38,h-165,884,128,'ENTER    PLATFORM',G,53)
 }else{
  big(story.title,31,42,46)
  big('IRON VALLEY    /    DAWN',629,42,27,G)
  tool('audio',1060,16,66)
  button('reunionYard',1150,16,184,66,'ESC    YARD',B,24)
  reunionScene(86)
  big(story.arrival,30,701,47,C,'left',452)
  for(let i=0;i<7;i++)rollSeal(i,514+i*58,704,51)
  label('“'+porterLine()+'”',30,756,26,W,'left','Ui',861)
  button('reunionPlatform',927,682,406,88,'ENTER    PLATFORM',G,29)
 }
}
