// Street, movement and station interactions. One world, two camera layouts.
let street=true,career=0,buildAt=-99,burstAt=-99,rollRank=1,closeAt=0,track=''
const walk={x:170,y:613,to:null,keys:new Set(),step:0,moving:false,facing:1}
const stops=['OVERDRIVE','WORKSHOP','DISPATCH','EXPAND']
const hints=['Chain three parts for a jackpot.','Upgrade your laser, magnet and sorter.','Take on the Iron Valley campaign.','Build new machinery for bigger payouts.']
const badges=['FUSE RUN','GEAR','CAMPAIGN','CONSTRUCTION']
const lime='#b6ff47',purple='#d8aeff',colors=[lime,'#ffbe34','#54f7e1',purple]
const stationX=i=>170+340*i
const atStation=()=>cap(Math.floor(walk.x/340),0,3)
const firstLight=()=>career===0&&!yard.unlocked&&!yard.cleared[0]
// Before the first step, Enter follows the highlighted job. Movement and
// E still give the player direct access to the station under their boots.
const offerFirstLight=()=>firstLight()&&walk.step===0&&!walk.to&&!walk.keys.size&&atStation()===0
const cutTag=i=>typeof keymap==='undefined'?'123456QEAD'[i]:keymap.live.cut[i]
const cutRef=i=>/^\d$/.test(cutTag(i))?'#'+cutTag(i):cutTag(i)
const rigTag=i=>typeof keymap==='undefined'?['LEFT','RIGHT','A','UP','DOWN','LB','RB'][i]:keymap.live.rig[i]
const firstTip=()=>`Cut ${cutRef(3)}. Pull left. Use all ${3+yard.levels[0]} cuts.`
const camera=()=>mobile?cap(walk.x-480,0,400):0
const streetY=()=>mobile?224:0
const streetKeys=['a','d','w','s','arrowup','arrowdown','arrowleft','arrowright']
function halt(){
 walk.to=null;walk.keys.clear();walk.moving=false
}
function home(){
 if(yard.pending>=0)return
 if(!street&&!g.rush)career=saveIndex()
 street=true;paused=true;shape='';over=false;settled='';halt()
 closeAt=0;burstAt=-99;save();fx('toggle')
 ann('Iron Valley. Walk with the arrows or tap a station.')
}
function walkTo(i){
 if(!street||shape)return
 halt();walk.to={x:stationX(i),y:615,id:i}
 if(Math.abs(walk.to.x-walk.x)<80)enterStation(i)
}
function enterStation(i){
 halt()
 if(i===0)go(18)
 if(i===1)openYard('work')
 if(i===2)openYard('jobs')
 if(i===3){shape='build';noticeEnd=0}
 if(i!==0)fx('toggle')
 focus='';syncMusic()
}
function move(dt,stickX=0,stickY=0){
 const p=walk,has=k=>Number(p.keys.has(k)),dest=p.to
 let dx=dest?dest.x-p.x:stickX+has('d')+has('arrowright')-has('a')-has('arrowleft')
 let dy=dest?dest.y-p.y:stickY+has('s')+has('arrowdown')-has('w')-has('arrowup')
 let length=Math.hypot(dx,dy),step=dt*(dest?558:348)
 p.moving=length>0
 if(dest&&length<=step+1){
  p.x=dest.x;p.y=dest.y;halt()
  if(dest.id!==undefined)enterStation(dest.id)
  return
 }
 if(!length)return
 const x=p.x,y=p.y
 p.x=cap(x+dx*step/length,58,1302)
 p.y=cap(y+dy*step/length*(dest?1:.65),520,680)
 if(Math.abs(dx)>0.1)p.facing=Math.sign(dx)
 const stride=p.step;p.step+=Math.hypot(p.x-x,p.y-y)/38
 if(Math.floor(p.step/3)!==Math.floor(stride/3))fx('step')
}
function walkClick(e){
 if(!street||shape)return
 const r=canvas.getBoundingClientRect(),y=(e.clientY-r.top)*h/r.height-streetY()
 if(y<475||y>702)return
 halt()
 walk.to={x:cap((e.clientX-r.left)*w/r.width+camera(),58,1302),y:cap(y,520,680)}
}
function streetAction(id){
 if(id==='office')openOffice()
 if(id==='freight')openFreight()
 if(id==='roll')openRoll()
 if(id==='terminus')openTerminus()
 if(/^stop[0-3]$/.test(id))walkTo(+id[4])
 if(id==='interact')enterStation(atStation())
 if(id==='campaign')go(career)
 if(id==='playrush')go(18)
 if(id==='help'||id==='pause'){
  halt();shape='guide'
  ann('Iron Valley. '+streetHelp()+' '+(usingPad()?'Y starts a job. B goes back.':
   'C starts a job. I opens the Journal. G opens the Garage. Escape goes back.'))
 }
}
function bolt(x,y,r,col=G){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r)
 path([-3,-15,10,-15,2,-3,12,-3,-7,16,-2,3,-12,3],col)
 ctx.restore()
}
function embossedAmount(x,y,amt,col=G,align='left',z=45){
 big(amt,x+2,y+3,z,'#04101d',align)
 big(amt,x,y,z,col,align)
}
function streetDraw(){
 const dx=camera(),dy=streetY(),p=walk,near=atStation(),c=colors[near]
 const opening=firstLight(),lead=opening&&near===0
 const play=opening?(usingPad()?'Y · ':mobile?'':offerFirstLight()?'ENTER · ':'C · ')+'FIRST LIGHT   ›':
  'CAMPAIGN  '+num(career+1)+(mobile?'':'/18')
 ctx.save();ctx.translate(-dx,dy)
 im('lot',680,400)
 for(let i=1;i<=yard.expansion;i++)im('lot'+i,680+(i===3&&!reduced?Math.sin(clock*.72)*9:0),400+(i===3&&!reduced?Math.sin(clock*1.4)*4:0))
 if(!reduced){
  for(let i=0;i<48;i++){
   let x=(i*67+clock*16)%1360,y=480-((clock*(8+i%22)+i*199)%300)
   dot(x,y,1+i%3/2,i%3===0?'#ffdf8688':'#f880456f')
  }
  for(let [x,y] of [[270,189],[808,162],[422,240],[1001,225]])glow(x,y,10+7*Math.cos(4*clock+x),'#ff8852b3')
  if(yard.expansion>0)for(let i=0;i<36;i++){
   let x=i*38,a=clock*3
   path([x-6*Math.cos(a),700-6*Math.sin(a),x+6*Math.cos(a),700+6*Math.sin(a)],null,'#a2c6dc7a',3)
  }
  if(yard.expansion>=2){
   glow(674,189,98+Math.cos(clock*7)*11,'#ff993686')
   for(let i=0;i<12;i++){
    let u=(i/12+clock*.66)%1
    dot(674+u*32*Math.sin(i*4+clock),177-u*73,2.5*(1-u),'#fff9cb')
   }
  }
 }
 if(p.to&&!reduced){
  ctx.save();ctx.translate(p.to.x,p.to.y);ctx.scale(1,.32)
  dot(0,0,28+Math.sin(clock*8)*7,'#aaf8f132',C,4);ctx.restore()
 }
 for(let i=0;i<4;i++){
  let x=stationX(i),col=colors[i],on=focus==='stop'+i||p.to?.id===i||near===i&&!p.to
  if(on)glow(x,415,140,col+'56')
  rect(x-144,393,288,64,'#081831e8',on?col:'#5d7897',3,9)
  rect(x-135,402,7,46,col,null,0,2)
  big(stops[i],x+5,423,38,on?col:W,'center',227)
  if(i===0)bolt(x-110,424,.86,col)
  if(on){
   let y=466+(reduced?0:Math.sin(clock*4)*3)
   path([x-18,y,x,y+13,x+18,y],null,K,11);path([x-18,y,x,y+13,x+18,y],null,col,6)
  }
  zone('stop'+i,x-163,161,326,317,-dx,dy)
 }
 let s=(p.y-510)*.00165+.87
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(s,s)
 ctx.save();ctx.scale(1,.25);dot(0,0,53,'#03101cb5',c+'77',4);ctx.restore()
 if(!reduced&&p.moving)for(let i=0;i<5;i++){
  let a=(clock*3+i/5)%1
  dot(-p.facing*(16+48*a),-2-16*a,3+a*4,'#eab06c55')
 }
 im('worker'+(p.moving&&!reduced?1+Math.floor(p.step)%6:0),0,-68,p.facing<0)
 ctx.restore()
 if(!reduced&&clock-buildAt<2.7&&yard.expansion){
  let time=clock-buildAt
  for(let i=0;i<50;i++){
   let a=(i*29)%1360,y=120+time*(150+(i*7)%80)-i%8*16
   rect(a+Math.cos(time*7+i)*17,y,6,11,colors[i%4])
  }
 }
 ctx.restore()
 if(mobile){
  rect(0,0,w,dy+78,grad(0,dy+78,'#102a42','#07182d','#0c243d'))
  logo(30,66,true);button('office',523,21,182,96,'JOURNAL',B,36)
  tool('audio',722,27,84);tool('help',842,27,84)
  big('P I T   K I N G S',33,145,35,pink);embossedAmount(922,146,'$'+yard.cash,G,'right',54)
  rect(25,192,910,3,'#29435b')
  big('YARD  '+yard.expansion+'/3',30,246,37,S)
  big('STREAK  '+(yard.rank-1),480,246,37,C,'center');big('JACKPOTS  '+yard.pots,921,246,37,G,'right')
  rect(0,dy+704,w,1430-dy-704,grad(dy+704,1430,'#142f48','#081425'))
  big(lead?'START HERE':stops[near],32,994,55,lead?G:c)
  big(lead?'JOB 01 / 18':'BEST STREAK  '+yard.high,926,993,34,S,'right')
  label(lead?firstTip():hints[near],31,1057,33,W,'left','Ui',895)
  button('playrush',28,1111,445,116,'OVERDRIVE',opening?B:lime,48)
  button('campaign',485,1111,445,116,play,G,44)
  button('stop1',28,1243,445,99,'WORKSHOP',B,43);button('stop3',485,1243,445,99,'EXPAND   '+yard.expansion+'/3',B,43)
  button('night',28,1348,445,72,yard.wanted>=0?'MARKET   /   2×':'NIGHT MARKET',pink,36)
  button('garage',485,1348,445,72,yard.tier>=0?'RESUME CUP  ›':'PIT GARAGE  ›',C,37)
 }else{
  rect(0,0,1360,106,grad(0,106,'#071327','#112b44','#071623'));rect(0,103,1360,3,'#50718b')
  ctx.save();ctx.translate(26,48);ctx.scale(.635,.635);logo(0,0,true);ctx.restore()
  big('P I T   K I N G S',29,86,19,pink)
  for(const [x,left,desc,v,col] of [[403,331,'YARD LEVEL',yard.expansion+' / 3',W],
   [546,474,'WIN STREAK',(yard.rank-1)+'',C],[689,617,'JACKPOTS',yard.pots+'',G],[881,760,'WALLET','$'+yard.cash,G]]){
   rect(left,21,2,64,'#264057');label(desc,x,30,17,S,'center')
   big(v,x,67,41,col,'center',2*(x-left)-16)
  }
  button('office',1007,23,155,60,null,B)
  rect(1018,36,29,34,'#284560',S,2,4);big('I',1033,53,24,W,'center')
  big('JOURNAL',1104,53,29,W,'center',99)
  tool('audio',1179,23,60);tool('help',1262,23,60)
  rect(0,704,1360,96,grad(704,800,'#102b44','#081628'))
  rect(0,704,1360,3,'#375977')
  big(lead?'START HERE    /    JOB 01': 'IRON VALLEY  /  '+badges[near],25,734,26,lead?G:c,'left',300)
  label(lead?firstTip():usingPad()?'Left stick   Walk   •   A   Enter':'WASD   Walk   •   E   Enter   •   G   Garage',25,771,16,W,'left','Ui',299)
  button('campaign',340,721,221,64,play,opening?G:B,28)
  button('playrush',572,721,214,64,'OVERDRIVE   ›',opening?B:lime,31)
  button('night',797,721,237,64,yard.wanted>=0?'MARKET   /   2×':'NIGHT MARKET',pink,30)
  button('garage',1045,721,287,64,yard.tier>=0?'RESUME CUP   ›':'PIT GARAGE   ›',C,33)
 }
 if(!shape){
  if(yardFocus==='campaign'){
   const b=buttons.find(b=>b.id==='campaign')
   rect(b.x-4,b.y-4,b.w+8,b.h+8,null,W,4,8)
  }
  if(terminusReady())terminusDock()
  else freightDock()
  if(yard.expansion)lineDock()
  if(rollReady())rollDock()
 }
 if(!storageOK||saveRecovered&&clock<9){
  // On narrow screens use the stats strip above the crew and radio controls.
  const y=mobile?241:dy+145,bw=mobile?906:696,bh=mobile?64:50
  rect((w-bw)/2,y-bh/2,bw,bh,K,R,2,8)
  label(storageOK?'Recovered a previous save.':storageWarning(),w/2,y,mobile?34:26,W,'center','Ui',bw-18)
 }
 if(clock-buildAt<2.0&&yard.expansion){
  ctx.save();ctx.globalAlpha=cap((2-(clock-buildAt))*2.1,0,1)
  ctx.translate(0,127)
  rect(w/2-376,dy+131,752,79,K,lime,3,8)
  big(yard.plans[yard.expansion-1].name.toUpperCase()+' BUILT    +25%',w/2,dy+169,39,lime,'center',714)
  ctx.restore()
 }
}
function buildScreen(mid,line){
 mid('EXPAND THE YARD',66,54,purple)
 line('Overdrive base pay   '+(100+yard.expansion*25)+'%     •     Wallet   $'+yard.cash,133,G,29)
 yard.plans.forEach((p,i)=>{
  let y=178+i*148,owned=i<yard.expansion,active=i===yard.expansion
  rect(28,y,844,131,owned?'#12393f':'#142f49',active?purple:'#34536c',2,8)
  big('0'+(i+1),52,y+63,51,owned?C:active?G:S)
  big(p.name.toUpperCase(),132,y+39,38,W,'left',447)
  const note=['Sort scrap and forge parts. 12 per bin.','Forge boss parts and repair Tin. 18 per bin.','Finish Tin’s airlift. 24 per bin.'][i]
  label(note,133,y+87,23,S,'left','Ui',442)
  if(active)button('buildnow',603,y+25,243,78,'BUILD  $'+p.cost,yard.cash>=p.cost?G:B,36)
  else big(owned?'BUILT   +25%':'LOCKED   $'+p.cost,728,y+64,31,owned?C:S,'center',234)
 })
 line(clock<noticeEnd?notice:yard.expansion&&!mobile?'F or gamepad Y   Sorting line    •    +25% base pay per build':'Each build adds 25 percentage points to Overdrive pay.',649,C,25)
 button('back',30,694,840,68,'BACK TO YARD',B,35)
}
function streetHelp(){
 const pad=usingPad()
 return pad?'Move with the stick. Press A at a station.':mobile?'Tap a station to visit it.':'Walk with WASD. Press E to enter a station.'
}
function guideScreen(mid,line){
 const pad=usingPad(),m=mobile
 mid('IRON VALLEY',m?79:67,m?76:60,G)
 line(streetHelp(),m?157:135,W,m?36:28)
 for(let i=0;i<4;i++){
  const y=m?217+i*173:193+i*100
  rect(31,y,838,m?156:85,'#173550',null,0,7)
  if(m){
   rect(32,y+15,8,126,colors[i],null,0,4)
   big(stops[i],68,y+45,46,colors[i])
   label(hints[i],68,y+108,35,W,'left','Ui',773)
  }else{
   big(stops[i],48,y+42,35,colors[i])
   label(hints[i],263,y+43,23,W,'left','Ui',583)
  }
 }
 if(m){
  line(pad?'Y starts your next job.':firstLight()?'Tap FIRST LIGHT for your first job.':'Tap CAMPAIGN for your next job.',960,C,36)
  line('Build a fighter in the Pit Garage.',1023,W,35)
 }else line(pad?'Y   Campaign     •     LB   Garage     •     RB   Market':'C   Campaign     •     G   Garage     •     N   Market',625,C,25)
 const motion=motionPreference===null?'AUTO':reduced?'LOW':'FULL'
 button('motion',29,m?1095:671,411,m?116:83,(m||pad?'':'F2   ')+'MOTION   /   '+motion,B,m?40:30)
 button('back',459,m?1095:671,411,m?116:83,'BACK TO YARD',G,m?42:35)
}
function manualSteps(){
 const pad=usingPad(),custom=typeof keymap!=='undefined'&&keymap.changed('cut')
 const cuts=custom?'Use '+keymap.live.cut.slice(0,6).join(' ')+' or click a joint.':'Click a joint or press 1–6. Use every cut.'
 const flip=pad?rigTag(3)+' and '+rigTag(4)+' flip the two bumpers.':'Flip striped bumpers with a click or '+cutTag(6)+' and '+cutTag(7)+'.'
 const pull=pad?rigTag(5)+' or '+rigTag(6):cutTag(8)+' or '+cutTag(9)
 return [
  ['CUT',pad?'Pick a joint. Press '+rigTag(2)+'. Use every cut.':mobile?'Tap marked joints. Use every cut.':cuts],
  ['STEER',mobile&&!pad?'Tap a striped bumper to flip it.':flip],
  ['PULL',mobile&&!pad?'Tap LEFT or RIGHT as a part falls.':'Press '+pull+' as a part falls.'],
  ['BANK',task().goal+'. Bank $'+task().target+' in side bins.'],
  ['REBUILD','Restore a site or sell the relic for cash.']
 ]
}
function salvageManual(mid,line){
 const m=mobile,j=task()
 mid('SALVAGE MANUAL',m?69:65,m?66:56,G)
 line(j.name+'   /   '+titleOf(j),m?139:131,C,m?33:27)
 wrap(j.story,450,m?202:183,m?812:773,m?32:27,m?41:35,W)
 manualSteps().forEach(([title,s],i)=>{
  const y=m?332+i*153:287+i*65
  rect(32,m?y:y-29,836,m?139:58,'#17374d',null,0,7)
  big(num(i+1),m?57:45,m?y+41:y,m?35:29,G)
  big(title,m?120:101,m?y+41:y,m?41:29,C)
  label(s,m?57:235,m?y+99:y,m?34:24,W,'left','Ui',m?786:603)
 })
 const keys=usingPad()?'X   Jobs     •     Y   Yard     •     A   Resume':
  m?(g.job===0&&firstLight()?modeLine():'The round arrow retries this job.'):'L   Yard    •    Y   Gear    •    J   Jobs    •    R   Retry    •    M   Sound'
 line(keys,m?1143:620,m?C:S,m?33:24)
 button('jobs',32,m?1209:669,264,m?116:85,'JOBS',B,m?42:36)
 button('resume',309,m?1209:669,558,m?116:85,'RESUME',G,m?48:40)
}
// Animated fuse harness, linked parts, bonus animation and round summary.
function showLinks(){
 const j=task()
 if(!g.parts[j.fuse].alive||!g.cuts)return
 const a=g.parts[j.fuse].mark
 for(let i of j.links){
  if(!g.parts[i].alive)continue
  const b=g.parts[i].mark
  let mx=(a.x+b.x)*.5,my=Math.max(a.y,b.y)+33
  if(Math.abs(a.x-b.x)<100){mx=a.x+(a.x>480?91:-91);my=(a.y+b.y)/2}
  ctx.save()
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mx,my,b.x,b.y)
  ctx.strokeStyle='#041322';ctx.lineWidth=10;ctx.stroke()
  ctx.lineWidth=5;ctx.strokeStyle=lime;ctx.setLineDash([12,8])
  ctx.lineDashOffset=reduced?0:-t*47;ctx.stroke()
  ctx.restore()
 }
}
function potBurst(){
 let age=clock-burstAt
 if(age<0||age>2.1)return
 ctx.save()
 ctx.globalAlpha=cap((2.1-age)*3,0,1)
 if(!reduced){
  for(let i=0;i<42;i++){
   let v=age-(i%9)*.032
   if(v<=0)continue
   let x=480+Math.sin(i*2.4)*v*(115+i%7*93),y=204-v*(151+i%10*54)+v*v*620,r=10+i%6
   ctx.save();ctx.translate(x,y);ctx.rotate(v*(i%4+1));ctx.scale(.22+.78*Math.abs(Math.sin(i+v*6)),1)
   dot(0,0,r,'#fa7a17',K,3);dot(0,-2,r*.86,G,'#fff373',2);big('$',0,-3,r*1.5,'#83390b','center');ctx.restore()
  }
 }
 const rise=reduced?1:cap((age-.52)*2.4,0,1)
 ctx.translate(480,202-rise*148)
 ctx.scale(1-rise*.31,1-rise*.31)
 if(!reduced){
  let z=Math.min(1,age*9+.52)+Math.sin(age*16)*Math.exp(-age*3)*.18
  ctx.scale(z,z)
 }
 glow(0,0,248,'#ffc63faf')
 path([-297,-65,318,-65,279,61,-331,61],'#172233',K,9)
 stripe(-265,-59,553,12,G,12);stripe(-283,44,539,10,G,12)
 ctx.transform(1,0,-.1,1,0,0)
 big('JACKPOT!',-253,-7,77,G,'left',296)
 big('+$'+task().prize,239,-6,67,W,'right',180)
 ctx.restore()
}
function rushHint(){
 const j=task()
 if(g.done)return g.won?'Quota met. Cash deposited.':'Quota missed. New machine ready.'
 if(tip&&t<tipEnd)return tip
 if(g.jackpot)return g.cuts?'Jackpot! Finish your remaining cuts.':'Jackpot! Settling the haul…' 
 if(g.parts[j.fuse].alive&&g.cuts)return 'Cut green fuse '+cutRef(j.fuse)+' to start the chain.'
 if(g.balls.length&&g.ready)return 'Pulse a side to save the chain!'
 if(g.balls.length)return 'Flip a bumper to steer the drop.'
 if(!g.cuts)return 'Settling the haul…'
 if(g.score>=j.target)return 'Quota met. Spend your spare cuts!'
 return 'Salvage $'+(j.target-g.score)+' more to win.'
}
function rushCard(x,y){
 let j=task()
 bolt(x+17,y+17,1.22,lime)
 big('CHAIN   '+g.linked+'/3',x+45,y+16,30,g.jackpot?G:lime)
 big('+$'+j.prize,x+304,y+16,30,G,'right',111)
 for(let i=0;i<3;i++)rect(x+5+i*101,y+39,94,6,g.linked>i?lime:'#415268',null,0,3)
}
function rushResult(mid,line){
 let j=task(),won=g.won
 mid('OVERDRIVE     /     '+j.name.toUpperCase(),70,37,won?lime:S)
 mid(won?(g.jackpot?'JACKPOT!':'QUOTA MET'):'MISSED QUOTA',164,87,won?G:R)
 rect(36,245,828,230,'#102f44','#315570',2,11)
 let amount=g.score-(g.jackpot?j.prize:0)
 for(const [i,name,sum,c] of [[0,'Salvage at '+j.rate+'%','$'+amount,W],[1,'Linked parts   '+g.linked+' / 3',g.jackpot?'+$'+j.prize:'No bonus',g.jackpot?G:S],[2,'Quota   $'+j.target,won?'+$'+yard.paid+' PAID':'$'+g.score+' CAUGHT',won?lime:R]]){
  let y=282+i*76
  label(name,77,y,28,S)
  big(sum,822,y,41,c,'right',344)
  if(i<2)rect(74,y+37,746,2,'#305067')
 }
 mid('WALLET   $'+yard.cash+(yard.premium?'     •     GEAR BONUS  $'+yard.premium:'     •     BEST STREAK   '+yard.high),523,36,W)
 let rate=100+20*Math.min(9,yard.rank-1)+25*yard.expansion
 if(yard.wanted>=0)line('Double bounty on '+yard.contracts[yard.wanted].name+' until your next Overdrive result.',591,pink,25)
 else line(won?'Win streak   '+(yard.rank-1)+'     /     Next machine pays '+rate+'%':'No payout. Your new streak starts at '+rate+'%.',591,won?C:S,29)
 button('home',30,660,249,93,'YARD',B,38)
 button(yard.wanted>=0?'night':'yard',294,660,211,93,yard.wanted>=0?'MARKET':'GEAR',B,38)
 button('next',519,660,351,93,'NEXT RIG   ›',lime,40)
}
function rushManual(mid,line){
 mid('OVERDRIVE',80,65,lime)
 line('One cut can drop three parts. Bank all three for a bonus.',154,W,27)
 ;[['FUSE','Cut the green number to break the two linked joints.'],['STEER','Pulse left or right with A / D. Flip bars with Q / E.'],['CATCH','Get parts into either side bin. Avoid the shredder.'],['QUOTA','Spend all cuts. Meet the quota to earn the full haul.'],['STREAK','Each win adds 20 points to pay, up to 280% base.']].forEach(([head,desc],i)=>{
  let y=221+75*i
  rect(29,y-30,842,61,'#17374d',null,0,6);big(head,51,y,31,lime)
  label(desc,194,y,25,W,'left','Ui',648)
 })
 line('L   Walk the yard     •     R   Retry this rig     •     M   Sound',611,S,24)
 button('home',30,668,320,88,'YARD',B,38);button('resume',365,668,506,88,'RESUME',lime,40)
}
