// World coordinates use 960 x 800. Both ports step at 120 Hz.
// Browser builds embed the same contract data read by the desktop project.
const cap=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const pt=(x,y)=>({x,y})
// Independently playable lane halves. Each row gives four launch speeds
// (claw, arm, head, motor), bumper x/y, angle in hundredths, half length,
// then peg pairs. Mirroring and mixing them keeps a guaranteed base-gear route.
const RUSH_LANES=[
 [65,-140,-210,-281,274,542,-38,90,126,444,361,416,307,638],
 [-68,-21,-186,-281,315,548,-34,78,121,436,416,419,355,629],
 [-188,-140,-210,-246,252,533,-38,78,125,433,409,446,301,639],
 [65,-78,-272,-307,257,542,-41,73,121,464,362,440,411,622],
 [-110,24,-120,-155,331,538,-43,81,149,448,423,436,337,634],
 [-60,62,-272,-330,310,517,-42,84,132,414,396,418,374,623,201,621],
 [-150,-68,-253,-246,256,525,-40,82,147,433,373,421,347,623],
 [-150,-108,-272,-307,251,536,-42,85,135,454,419,437,370,635,188,639],
 [106,-108,-272,-246,278,545,-39,82,152,430,379,415,415,631],
 [106,62,-186,-225,196,504,24,86,133,434,408,444,410,622,138,597],
 [20,62,-135,-195,194,539,27,78,155,448,403,442,424,623],
 [-68,24,-253,-225,215,531,40,77,115,415,397,446,425,611,202,636],
 [65,24,-210,-225,195,509,57,74,152,422,377,442,390,636,194,628],
 [-60,-68,-272,-330,365,520,30,71,141,420,387,449,366,607,203,615],
 [-188,-140,-173,-246,211,554,26,70,163,428,352,429,426,606],
 [20,-176,-210,-281,193,500,44,66,161,421,388,416,380,626]
]
// Armor IDs and launch kicks use the same six sockets as the campaign.
const TITAN_BOARDS=[
 {name:'Crownjaw',shields:[1,4],core:3,trick:'Left bumper reverses.',target:280,
  pegs:[[151,444],[381,446],[579,446],[809,444],[268,634],[692,634]],
  bars:[[276,519,.4,92],[684,519,.4,92]],launch:[-68,-250,175,-240,250,68]},
 {name:'Stormbell',shields:[0,5],core:2,trick:'Both bumpers reverse.',target:255,
  pegs:[[158,439],[436,412],[523,451],[773,438],[159,605],[330,634],[627,615],[794,637]],
  bars:[[304,511,-.37,74],[677,534,.5,88]],launch:[46,-100,232,125,186,-15]},
 {name:'Kilnheart',shields:[2,4],core:3,trick:'Two furnace pins rise.',target:435,
  pegs:[[142,481],[351,424],[642,459],[809,458],[311,645],[664,614]],
  bars:[[338,490,.51,82],[696,521,.44,82]],launch:[-68,-126,-211,185,255,63]}
]
const DUEL_SCRIPTS=[
 {name:'Mara Voss',seeds:[14, 828, 126],order:[1,3,5],trick:'She banks the motor early.'},
 {name:'Otis Pike',seeds:[8, 23, 7350],order:[2,4,3],trick:'He saves a pulse for the motor.'},
 {name:'Vera Knox',seeds:[13, 30609, 1186],order:[1,2,0],trick:'She opens with a jackpot.'}
]
class Rig {
 constructor(){
  this.jobs=(typeof ORDERS!=='undefined'?ORDERS:require('../CutForParts/orders.json')).slice()
  this.reset(0)
 }
 rush_reset(seed,rank=1,expansion=0,laser=0,magnet=0,sorter=0){
  // Integer Park–Miller steps are exactly representable on both engines.
  let state=(Math.abs(Math.trunc(seed))%2147483646)+1
  const roll=n=>(state=(state*48271)%2147483647)%n
  const tier=cap(Math.trunc(rank),1,10)-1,build=cap(Math.trunc(expansion),0,3)
  const base=100+20*tier,rate=base+25*build
  const name=["Quartz","Brass","Signal","Nova","Cinder","Copper","Rivet","Night","Arc","Iron","Delta","Blaze"][roll(12)]+' '+["Fox","Rook","Lark","Bolt","Wasp","Moth","Crow","Lynx","Ox","Ram","Owl","Jack"][roll(12)]
  const models=Array.from({length:6},()=>roll(4))
  if(models.every(x=>x===models[2]))models[0]=(models[2]+1)%4
  const joints=[0,1,2,3,4,5],draw=()=>joints.splice(roll(joints.length),1)[0]
  const fuse=draw(),links=[draw(),draw()]
  const pegs=[],bars=[],launch=[0,0,0,0,0,0]
  const reverse=roll(2)
  for(let i=0;i<2;i++){
   const lane=RUSH_LANES[roll(RUSH_LANES.length)],sign=i?-1:1
   const mirror=x=>i?960-x:x
   const angle=lane[6]*sign*(roll(100)<33+4*tier?-1:1)/100
   bars.push([mirror(lane[4]),lane[5],angle,lane[7]])
   for(let k=8;k<lane.length;k+=2)pegs.push([mirror(lane[k]),lane[k+1]])
   const middle=i===reverse?2:3
   launch[i?5:0]=sign*lane[0];launch[i?4:1]=sign*lane[1];launch[middle]=sign*lane[middle]
  }
  const target=Math.round((220+21*tier)*base/100),prize=Math.round((110+15*tier)*rate/100)
  this.jobs[18]={name,story:'Cut the fuse to drop three parts. Catch the full chain for a bonus.',
   goal:'Bank $'+target,needed:'',target,machine:models[2],deck:0,rig:9,relic:-1,
   models,fuse,links,rate,prize,pegs,bars,launch}
  this.reset(18,laser,magnet,sorter)
 }
 battle_reset(index,laser=0,magnet=0,sorter=0,clears=0){
  if(!Number.isInteger(index)||index<0||index>5||!Number.isInteger(clears)||clears<0)return false
  if(index<3){
   const b=TITAN_BOARDS[index]
   this.jobs[18]={...b,battle:index,story:b.trick,goal:'Catch the core',needed:b.core===2?'Head':'Motor',
    machine:index,deck:0,rig:9,relic:-1,models:Array(6).fill(index),fuse:-1,links:[],rate:100,prize:0}
  }else{
   // Play the owner's three inputs on the identical board with starter tools.
   // Capture the score after each drop, then rewind and equip the player's gear.
   const rival=DUEL_SCRIPTS[index-3],ghost=[]
   const board=clears%rival.seeds.length
   this.rush_reset(rival.seeds[board])
   if(index!==3)this.toggle(index-4)
   for(let i=0;i<3;i++){
    this.cut(rival.order[i])
    for(let n=0;n<660&&this.balls.length;n++){
     if(index===4&&i===2&&n===36)this.pulse(1)
     this.step(1/120)
    }
    ghost.push(this.score)
   }
   Object.assign(this.jobs[18],{battle:index,name:rival.name,story:rival.trick,trick:rival.trick,
     board:board+1,goal:'Beat $'+ghost[2],ghost,target:ghost[2]+1})
  }
  this.reset(18,laser,magnet,sorter)
  return true
 }
 reset(j,laser=0,magnet=0,sorter=0){
  if(j!==18&&this.jobs.length>18)this.jobs.length=18
  const job=this.jobs[j]
  this.battle=job.battle??-1;this.core=job.core??-1
  this.ghost=job.ghost?.slice()||[];this.shields=job.shields?.slice()||[]
  this.rush=j===18;this.linked=0;this.jackpot=false
  this.queue=[];this.timer=0
  this.job=j;this.score=0;this.cuts=3+cap(laser,0,3)
  this.pulses=1+cap(magnet,0,3);this.rescues=cap(sorter,0,3)
  this.ready=true;this.decided=false;this.done=false;this.won=false;this.settled=false
  this.needed=job.needed;this.captured=this.rush&&this.core<0;this.caught=[]
  this.caught_ids=[]
  this.events=[];this.balls=[];this.field=0;this.direction=0;this.cool=0
  this.parts=[
   ['Claw',293,325,289,283,60],['Arm',305,206,340,174,95],
   ['Head',480,114,540,146,150],['Motor',480,278,480,326,200],
   ['Arm',655,206,620,174,95],['Claw',667,325,671,283,60]
  ].map(([name,x,y,mx,my,value])=>({name,p:pt(x,y),mark:pt(mx,my),alive:true,value}))
  if(this.rush)for(const p of this.parts)p.value=Math.round(p.value*job.rate/100)
  this.pegs=job.pegs.map(([x,y])=>pt(x,y))
  this.bars=job.bars.map(([x,y,angle,half])=>({p:pt(x,y),angle,half,r:15}))
 }
 event(kind,p,text=''){this.events.push({kind,p:{...p},text})}
 toggle(i){
  if(this.done||!this.bars[i])return false
  const b=this.bars[i]
  b.angle=-b.angle;this.event('toggle',b.p);return true
 }
 pulse(dir){
  if(this.done||!this.balls.some(b=>!b.sort)||!this.ready||(dir!==-1&&dir!==1))return false
  this.pulses--;this.ready=this.pulses>0;this.field=.7;this.direction=dir
  this.event('pulse',pt(dir<0?100:860,570));return true
 }
 cut(i){
  const part=this.parts[i]
  if(!part?.alive||this.done||!this.cuts||this.queue.includes(i))return false
  if(i===this.core&&this.shields.some(k=>this.parts[k].alive)){
   this.event('toggle',part.mark,'CORE LOCKED');return false
  }
  this.cuts--
  const job=this.jobs[this.job],ignite=this.rush&&job.fuse===i
  if(ignite){
   this.queue=job.links.filter(k=>this.parts[k].alive)
   this.timer=.2
  }
  this._drop(i,ignite,'cut')
  if(this.shields.includes(i)&&this.shields.every(k=>!this.parts[k].alive)){
   if(this.battle===2)this.pegs.push(pt(424,570),pt(536,570))
   else for(let k=0;k<=this.battle;k++)this.bars[k].angle*=-1
   this.event('unlock',this.parts[this.core].mark,'CORE EXPOSED')
  }
  return true
 }
 _drop(i,chain,kind){
  const part=this.parts[i]
  part.alive=false
  const link=i===1?0:i===4?5:-1, combo=!this.rush&&link>=0&&this.parts[link].alive
  if(combo)this.parts[link].alive=false
  const side=Math.sign(part.p.x-480)
  const bias=Number(this.parts[1].alive)-Number(this.parts[4].alive)
  const dx=this.rush?this.jobs[18].launch[i]:side?side*(combo?69:part.name==='Claw'?18:-24):bias*(i===2?134:114)
  const p=pt(part.p.x,part.p.y+(combo?36:0))
  const ball={p,id:i,combo,chain,value:combo?105:part.value,v:pt(dx,6),angle:0,
   spin:side*1.7+(side?0:1.05),age:0,r:combo?46:i===2?42:34,cool:0,sort:null}
  this.balls.push(ball);this.event(kind,part.mark)
 }
 collide(b,c,r){
  let x=b.p.x-c.x,y=b.p.y-c.y,d=Math.sqrt(x*x+y*y),over=b.r+r-d
  if(over<=0||d<.0001)return
  x/=d;y/=d;b.p.x+=x*over;b.p.y+=y*over
  const dot=x*b.v.x+y*b.v.y
  if(dot<0){
   b.v.x-=1.42*dot*x;b.v.y-=1.42*dot*y;b.spin+=x*1.8
   if(dot< -90&&b.cool<=0){this.event('hit',c);b.cool=.13}
  }
 }
 step(dt){
  if(this.done)return
  if(this.queue.length){
   this.timer-=dt
   while(this.queue.length&&this.timer<1e-9){
    this.timer+=.2;this._drop(this.queue.shift(),true,'chain')
   }
  }
  this.field=Math.max(0,this.field-dt)
  for(let i=this.balls.length-1;i>=0;i--){
   const b=this.balls[i],p=b.p,v=b.v
   b.age+=dt;b.cool-=dt;b.angle+=b.spin*dt
   if(b.sort){
    // Carry the intercepted part in a visible arc. Its charge is spent once.
    const s=b.sort
    s.t=Math.min(1,s.t+dt/.24)
    p.x=s.x+(s.end-s.x)*s.t
    p.y=s.y+(708-s.y)*s.t-145*s.t*(1-s.t)
   }else{
    v.y+=dt*668
    if(this.field>0){
     let tx=this.direction<0?142:818
     v.x+=dt*cap((tx-p.x)*16-v.x*3,-2100,2100)
     v.y-=dt*455
    }
    v.x=cap(v.x,-615,615);v.y=cap(v.y,-490,760)
    p.x+=v.x*dt;p.y+=v.y*dt
    const edge=40+b.r
    if(p.x<edge||p.x>960-edge){p.x=cap(p.x,edge,960-edge);v.x*=-.48;b.spin*=-.65}
    if(b.age<3.65){
     for(let c of this.pegs)this.collide(b,c,14)
     for(let bar of this.bars){
      const ca=Math.cos(bar.angle),sa=Math.sin(bar.angle)
      const t=cap((p.x-bar.p.x)*ca+(p.y-bar.p.y)*sa,-bar.half,bar.half)
      this.collide(b,pt(bar.p.x+t*ca,bar.p.y+t*sa),bar.r)
     }
    }
    // Intercept only imminent losses. A part already sailing into a bin
    // should not spend a charge on the way through the middle.
    if(this.rescues>0&&p.y>666&&p.x>=360&&p.x<=600&&v.y>0){
     const landing=p.x+v.x*Math.max(0,708-p.y)/v.y
     if(landing>=360&&landing<=600){
      this.rescues--
      b.sort={x:p.x,y:p.y,end:p.x<=480?238:722,t:0}
      this.event('pulse',p,'AUTO SORT')
      continue
     }
    }
   }
   if(b.sort?b.sort.t>=1:(p.y>=708||b.age>=5)){
    this.balls.splice(i,1)
    const name=this.parts[b.id].name
    const label=name==='Head'?['HEAD','TURBINE','STACKS'][this.jobs[this.job].deck]:name.toUpperCase()
    if(p.x<360||p.x>600){
     this.score+=b.value;this.caught.push(name)
     // Keep the two sockets of an intact assembly, without changing its payout.
     this.caught_ids.push(b.id)
     if(b.combo)this.caught_ids.push(b.id===1?0:5)
     if(name===this.needed)this.captured=true
     this.event('bank',p,'+$'+b.value+' '+label)
     if(b.chain&&++this.linked===3&&!this.jackpot){
      this.jackpot=true
      const prize=this.jobs[18].prize
      this.score+=prize;this.event('jackpot',pt(480,425),'JACKPOT +$'+prize)
     }
    }else this.event('crunch',p,label+' LOST')
   }
  }
  if(!this.queue.length&&!this.balls.length&&(!this.cuts||!this.parts.some(p=>p.alive))){
   // At the last landing the result is final. Only the announcement waits.
   if(!this.decided){
    this.decided=true
    this.won=this.captured&&this.score>=this.jobs[this.job].target
   }
   this.cool+=dt
   if(this.cool>=.84){
    this.done=true
    this.event(this.won?'win':'miss',pt(480,400))
   }
  }
 }
}
if(typeof module!=='undefined')module.exports=Rig
