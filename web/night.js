// After-hours contracts. The yard owns inventory, the rig owns the fight.
let wing=0,blueprint=0,unsealed=-50,firstPlan=false,contractPay=0,forgeAt=-50
const inkV='#150f28',pink='#ff86d4',aqua='#66ecf5'
const tinted=['#ffbd45','#5de6ff','#ff7652','#ff9a77','#62f4dd','#e39bff']
const inFight=()=>g.battle>=0
const titan=()=>g.battle>=0&&g.battle<3
const locked=()=>titan()&&g.shields.some(i=>g.parts[i].alive)
const chipName=()=>yard.mod>=0?yard.designs[yard.mod].name.toUpperCase():'NO PROTOTYPE'
const haveCount=()=>yard.wins.filter(n=>n>0).length
const showScore=()=>g.done?g.ghost[2]:(g.ghost[Math.min(2,3+equipped[0]-g.cuts-1)]||0)
const liveSet=()=>g.rush?yard.loadout():yard.levels
function night(page=0,choice=-1){
 if(yard.pending>=0)return
 if(!street&&!g.rush)career=saveIndex()
 halt();street=true;paused=true;over=false;settled='';shape='night'
 noticeEnd=0;wing=page;focus='';burstAt=-99
 if(choice>=0)blueprint=choice
 else if(page===2&&yard.mod>=0)blueprint=yard.mod
 save();fx('toggle');syncMusic()
}
function rematch(){
 go(g.job,g.rush?g.battle:-1)
}
function nightAction(id){
 if(id==='back'||id==='home'||id==='night'){home();return}
 if(/^wing[012]$/.test(id)){night(+id[4]);return}
 if(/^duel[0-5]$/.test(id)&&wing===Math.floor(+id[4]/3)&&yard.available(+id[4])){
  go(18,+id[4]);return
 }
 if(wing!==2)return
 if(/^plan[0-5]$/.test(id)){blueprint=+id[4];noticeEnd=0;fx('toggle');return}
 if(id==='find'){
  wing=Math.floor(blueprint/3);fx('toggle');return
 }
 if(id==='make'){
  let k=blueprint,made=yard.built[k]
  if(yard.forge(k)){
   save();fx(made?'toggle':'forge');if(!made)forgeAt=clock
   notice=yard.mod===k?yard.designs[k].name+' equipped.':'Prototype removed.'
  }else{notice='Earn $'+Math.max(0,yard.price(k)-yard.cash)+' more to build it.';fx('toggle')}
  noticeEnd=clock+2.6;ann(notice)
 }
}
function portrait(i,x,y,size){
 const key=i<3?'boss'+i+'_head':'rival'+(i-3)
 if(i<3){
  glow(x,y,size*.82,tinted[i]+'96')
  ctx.save();ctx.translate(x,y);ctx.rotate(-.06)
  im(key,0,0,false,size/190);ctx.restore()
 }else{
  rect(x-size/2-3,y-size/2-3,size+6,size+6,K,tinted[i],3,7)
  im(key,x,y,false,size/256)
 }
}
function neonTag(s,x,y,bw,z,col){
 rect(x,y,bw,z+15,col,null,0,5)
 big(s,x+bw/2,y+z*.5+6,z,inkV,'center',bw-14)
}
function doors(){
 let top=mobile?162:110,bw=mobile?293:293,xx=mobile?27:228
 ;['BOSSES','RIVALS','BLACK MARKET'].forEach((title,i)=>{
  button('wing'+i,xx+(bw+13)*i,top,bw,mobile?87:61,title,wing===i?[G,C,pink][i]:B,mobile?40:32)
 })
}
function rematchOffer(i){
 if(i<3)return 'Every fourth Overdrive run posts a double boss bounty.'
 let amount=yard.contracts[i].bounty
 if(yard.cup_bounties[i-3])return 'Win the rematch for an extra $'+amount+'.'
 return 'Win '+pit.cups[i-3].name+' to add a $'+amount+' bounty.'
}
function contracts(){
 for(let k=0;k<3;k++){
  let i=wing*3+k,c=yard.contracts[i],d=yard.designs[i],open=yard.available(i),complete=yard.wins[i]>0,hot=focus==='duel'+i
  let color=tinted[i],x=mobile?26:80+k*404,y=mobile?282+333*k:197,bw=mobile?908:392,bh=mobile?314:500
  let amount=yard.bounty(i),payout=amount?'+$'+amount:'NO BOUNTY'
  let heading=yard.wanted===i?'2× BOUNTY':!complete?'FIRST WIN':amount?'CUP BOUNTY':'WINS  '+yard.wins[i]
  let subtitle=wing&&(complete||yard.cup_bounties[k])?rematchOffer(i):c.tag
  let action=complete?'REMATCH':wing?'CHALLENGE':'HUNT'
  if(wing&&complete)action+='   /   BOARD '+(1+yard.wins[i]%3)
  rect(x+1,y+7,bw,bh,'#06071ad9',null,0,13)
  rect(x,y,bw,bh,grad(y,y+bh,color+'42','#201634f4','#0a1328fa'),hot?W:open?color:'#807994',hot?4:2,12)
  if(mobile){
   portrait(i,x+147,y+155,i<3?255:222)
   neonTag(heading,x+289,y+20,211,27,color)
   big(payout,x+873,y+39,37,amount?G:S,'right',343)
   big(c.name.toUpperCase(),x+286,y+100,55,W,'left',590)
   label(subtitle,x+289,y+154,28,S,'left','Ui',592)
   im('plan'+i,x+316,y+242,false,.48)
   big(d.name.toUpperCase(),x+369,y+239,30,aqua,'left',230)
   if(open)button('duel'+i,x+611,y+202,272,87,action,color,36)
   else big('BEAT '+yard.contracts[i-1].name.toUpperCase(),x+742,y+246,29,S,'center',276)
  }else{
   neonTag(heading,x+20,y+15,147,21,color)
   big(payout,x+bw-22,y+31,30,amount?G:S,'right',185)
   portrait(i,x+196,y+161,i<3?250:182)
   big(c.name.toUpperCase(),x+196,y+288,46,W,'center',350)
   label(subtitle,x+196,y+331,21,color,'center','Ui',356)
   im('plan'+i,x+67,y+380,false,.32)
   big(d.name.toUpperCase(),x+104,y+379,26,aqua,'left',245)
   if(open)button('duel'+i,x+19,y+419,bw-38,61,action+'   ›',color,31)
   else{
    rect(x+19,y+419,bw-38,61,'#24203a','#544663',2,6)
    big('BEAT '+yard.contracts[i-1].name.toUpperCase(),x+196,y+449,27,S,'center',327)
   }
  }
  if(open)zone('duel'+i,x,y,bw,bh)
 }
 const info=wing?'Beat their haul to bank yours. Each win rotates the board. One cup bounty per rival.':yard.wins[0]?'Win to bank your haul. Every fourth Overdrive run posts a double boss bounty.':'Cut both shields, catch the core and meet the quota.'
 const bottom=mobile?1304:719
 rect(0,bottom,w,h-bottom,'#0c0b20e8')
 label(info,w/2,bottom+(mobile?35:22),mobile?29:22,W,'center','Ui',w-50)
 big((yard.mod<0?'NO PROTOTYPE EQUIPPED':'EQUIPPED   /   '+chipName())+'      •      BLUEPRINTS   '+haveCount()+'/6',w/2,bottom+(mobile?88:56),mobile?32:23,pink,'center',w-60)
}
function market(){
 const idx=blueprint,d=yard.designs[idx],have=yard.wins[idx]>0,built=yard.built[idx],equip=yard.mod===idx
 const gap=mobile?13:15,cw=mobile?294:240,ch=mobile?243:223
 const left=mobile?26:47,top=mobile?277:208
 for(let i=0;i<6;i++){
  let x=left+(cw+gap)*(i%3),y=top+(ch+gap)*Math.floor(i/3),picked=i===idx
  let status=yard.mod===i?'EQUIPPED':yard.built[i]?'OWNED':!yard.wins[i]?'LOCKED':yard.deal===i?'25% OFF':'READY'
  const c=yard.mod===i?C:!yard.wins[i]?S:yard.deal===i?G:W
  rect(x,y,cw,ch,picked?'#2c2452fa':'#100e26ef',picked?pink:focus==='plan'+i?W:'#68527d',picked?4:2,12)
  ctx.save()
  if(!yard.wins[i])ctx.globalAlpha=.62
  im('plan'+i,x+cw/2,y+(mobile?78:72),false,mobile?.8:.74)
  ctx.restore()
  big(yard.designs[i].name.toUpperCase(),x+cw/2,y+(mobile?171:155),mobile?36:29,W,'center',cw-18)
  big(status,x+cw/2,y+(mobile?213:194),mobile?28:22,c,'center')
  zone('plan'+i,x,y,cw,ch)
 }
 let x=mobile?27:827,y=mobile?799:208,bw=mobile?907:484,bh=mobile?506:461
 rect(x,y,bw,bh,grad(y,y+bh,'#251839f5','#0c1026fa'),pink,2,12)
 const s=mobile?153:103
 im('dealer',x+25+s/2,y+21+s/2,false,s/256)
 big('PATCH',x+s+49,y+(mobile?57:44),mobile?48:35,C)
 big('BLACK MARKET   /   '+haveCount()+' OF 6',x+s+49,y+(mobile?111:89),mobile?34:23,pink,'left',bw-s-67)
 rect(x+22,y+(mobile?197:146),bw-44,2,'#584361')
 big(d.name.toUpperCase(),x+24,y+(mobile?240:183),mobile?49:41,W,'left',bw-45)
 label(d.detail,x+25,y+(mobile?298:230),mobile?32:24,C,'left','Ui',bw-43)
 let note=!have?'Win against '+yard.contracts[idx].name+' to unlock.':built?'Switch prototypes for free.':idx===yard.deal?'25% off until your next round.':'Available from your blueprint.'
 label(clock<noticeEnd?notice:note,x+25,y+(mobile?347:286),mobile?30:21,G,'left','Ui',bw-42)
 let msg=!have?'VIEW '+(idx<3?'BOSSES':'RIVALS'):equip?'UNEQUIP':built?'EQUIP':'BUILD    $'+yard.price(idx)
 button(have?'make':'find',x+21,y+bh-(mobile?116:107),bw-42,mobile?94:84,msg,!have||equip?B:pink,mobile?44:37)
 const bottom=mobile?1323:691
 rect(0,bottom,w,h-bottom,'#0c0b20ec')
 big('ACTIVE   /   '+chipName(),w/2,bottom+(mobile?31:30),mobile?32:28,C,'center',w-50)
 label('One prototype works in Overdrive, boss hunts and duels.',w/2,bottom+(mobile?78:72),mobile?28:21,W,'center','Ui',w-54)
 if(!reduced&&clock-forgeAt<.8){
  let dt=clock-forgeAt
  ctx.save();ctx.globalAlpha=1-dt/.8
  for(let k=0;k<36;k++){
   let a=k*2.4
   dot(x+bw*.5+dt*313*Math.sin(a),y+bh-85+dt*201*Math.cos(a)-dt*211,4,k%2?G:C)
  }
  ctx.restore()
 }
}
function nightDraw(){
 let scale=Math.max(w/1360,h/800)
 im('market',w/2,h/2,false,scale)
 rect(0,0,w,h,'#08071e42')
 if(!reduced)for(let k=0;k<36;k++)dot((k*183.5+clock*14)%w,h-(k*139+clock*26)%h,1+k%3*.6,k%2?'#ed58cb91':'#57d6ef77')
 rect(0,0,w,mobile?141:91,'#0b0c22f2')
 rect(0,mobile?139:89,w,2,'#cb67ed')
 if(mobile){
  big('NIGHT MARKET',29,67,66,pink,'left',445)
  big('$'+yard.cash,699,69,53,G,'right',212)
  button('back',732,24,204,87,'YARD',B,38)
 }else{
  big('NIGHT MARKET',37,43,55,pink)
  label('I R O N   V A L L E Y   /   AFTER HOURS',452,45,17,S)
  big('$'+yard.cash,1103,43,42,G,'right',219)
  button('back',1136,16,191,57,'‹   YARD',B,29)
 }
 doors()
 if(wing<2)contracts()
 else market()
}
function armor(){
 if(locked()){
  let m=g.parts[g.core].mark
  for(let i of g.shields)if(g.parts[i].alive){
   let p=g.parts[i].mark
   path([p.x,p.y,m.x,m.y],null,K,10)
   ctx.save();ctx.setLineDash([9,7]);ctx.lineDashOffset=reduced?0:t*38
   path([p.x,p.y,m.x,m.y],null,R,5);ctx.restore()
  }
 }
 if(!reduced&&t-unsealed<.6){
  let a=(t-unsealed)/.6
  ctx.save();ctx.globalAlpha=1-a
  let p=g.parts[g.core].mark
  dot(p.x,p.y,38+a*304,null,C,8*(1-a))
  glow(p.x,p.y,176,'#30ffe291')
  ctx.restore()
 }
}
function shieldMark(i,x,y,hot){
 const isCore=i===g.core,blocked=isCore&&locked(),c=isCore?blocked?R:C:G
 if(isCore){
  dot(x,y,35,'#0f1427',c,4)
  if(blocked){
   ctx.beginPath();ctx.arc(x,y-4,11,Math.PI,2*Math.PI);ctx.lineWidth=5;ctx.strokeStyle=c;ctx.stroke()
   rect(x-16,y-5,32,24,c,null,0,4);dot(x,y+5,4,K);rect(x-2,y+6,4,8,K)
  }else{
   dot(x,y,42+Math.sin(t*6)*4,null,C,2)
   big(cutTag(i),x,y-1,44,C,'center',51)
  }
 }else{
  glow(x,y,68,'#ff673899')
  path([x,y-34,x+32,y-23,x+28,y+13,x,y+40,x-28,y+13,x-32,y-23],hot?G:K,G,5)
  big(cutTag(i),x,y-2,39,hot?K:G,'center',46)
 }
 zone('cut'+i,x-54,y-53,108,106,ox,oy)
}
function battleHint(){
 if(over)return g.won?'Contract paid.':'Retry this contract for free.'
 if(tip&&t<tipEnd)return tip
 if(g.balls.length&&g.ready)return 'Pulse to steer the falling parts.'
 if(!g.cuts)return 'Settling the haul…'
 if(!titan())return rushHint()
 if(locked())return 'Cut the gold shield joints first.'
 if(g.parts[g.core].alive)return 'Core exposed! Cut '+cutRef(g.core)+' now.'
 if(g.captured)return 'Core safe. Use any spare cuts.'
 if(!g.balls.length)return 'Core lost. Retry to restore it.'
 return 'Guide the core into a side bin.'
}
function fightHUD(j){
 const i=g.battle,c=tinted[i],boss=titan()
 const shields=g.shields.filter(id=>g.parts[id].alive).map(cutRef).join(' + ')
 const status=boss?(locked()?'SHIELDS  '+shields:g.captured?'CORE SAVED':g.parts[g.core].alive?'CUT CORE  '+cutRef(g.core):'CATCH CORE'):'BEAT  $'+g.ghost[2]
 const bounty=contractPay?'+$'+contractPay+' BOUNTY':'NO BOUNTY'
 if(mobile){
  big(j.name.toUpperCase()+'   /   '+(boss?j.trick.toUpperCase():'RIVAL  $'+showScore()+'    •    FUSE '+cutRef(j.fuse)),29,146,35,c,'left',646)
  big(bounty,932,146,30,contractPay?G:S,'right',241)
  big(status,28,210,49,W,'left',504);big('$'+g.score+' / $'+j.target,932,209,53,g.score>=j.target?C:G,'right',366)
  return
 }
 label(boss?'BOSS HUNT':'RIVAL   /   BOARD '+j.board,29,211,18,c)
 label(bounty,365,211,17,contractPay?G:S,'right')
 if(boss){
  big(j.name.toUpperCase(),28,256,52,W,'left',336)
  label('Break the shields, then catch core '+cutRef(g.core)+'.',29,308,18,S,'left','Ui',337)
  label(j.trick,29,338,19,c,'left','Ui',337)
 }else{
  portrait(i,86,292,103)
  big(j.name.toUpperCase(),157,257,37,W,'left',212)
  label(yard.contracts[i].tag,157,293,18,c,'left','Ui',213)
  big('RIVAL   $'+showScore(),157,327,31,G,'left',215)
 }
 rect(25,372,345,154,'#1a2039','#514068',2,10)
 big(status,43,401,33,boss&&g.captured?C:W,'left',299)
 if(!boss)label('Fuse '+cutRef(j.fuse)+'    •    Chain '+g.linked+'/3    •    +$'+j.prize,45,434,17,lime,'left','Ui',300)
 else label('Salvage quota',45,434,18,S)
 big('$'+g.score+' / $'+j.target,43,466,36,g.score>=j.target?C:G,'left',300)
}
function battleManual(mid,line){
 let i=g.battle,j=task()
 mid(titan()?'BOSS HUNT':'RIVAL DUEL',63,48,tinted[i])
 portrait(i,450,197,titan()?211:156)
 mid(j.name.toUpperCase(),320,50,W)
 line('“'+yard.contracts[i].quote+'”',377,pink,25)
 line(titan()?'Cut both gold shields to unlock joint '+cutRef(g.core)+'.':'Beat $'+g.ghost[2]+' on the same machine as '+j.name+'.',442,W)
 line(titan()?'Catch the core and reach $'+j.target+' to win.':'Cut fuse '+cutRef(j.fuse)+' first. '+j.trick,486,W)
 line('Q / E flip bumpers. A / D pull falling parts.',541,C)
 line('Active prototype   /   '+chipName(),594,S,24)
 button('night',31,669,336,86,'NIGHT MARKET',B,36)
 button('resume',384,669,485,86,'RESUME',tinted[i],39)
}
function battleResult(mid,line){
 let i=g.battle,k=yard.contracts[i],d=yard.designs[i],won=g.won,accent=won?C:R
 mid(k.name.toUpperCase()+'    /    '+(won?'DEFEATED':'TRY AGAIN'),69,46,accent)
 if(won){
  glow(450,247,242,'#2479fa9d')
  if(!reduced){
   for(let n=0;n<53;n++){
    const a=n*19.312+(clock-clockAt)*.48,r=178+Math.cos(6*n+clock*1.4)*44
    dot(450+Math.cos(a)*r*1.55,235+Math.sin(a)*r*.63,1+n%4,[C,G,pink][n%3])
   }
  }
  if(firstPlan){
   ctx.save();ctx.translate(450,218);if(!reduced)ctx.rotate(.04*Math.sin(clock*2))
   im('plan'+i,0,0,false,1.34);ctx.restore()
   mid('BLUEPRINT RECOVERED',353,36,aqua)
   mid(d.name.toUpperCase(),404,51,W)
   line(d.detail,450,pink,25)
  }else{
   portrait(i,450,213,titan()?215:188)
   mid(contractPay?'BOUNTY COLLECTED':'SALVAGE BANKED',353,36,aqua)
   mid(titan()?'CORE SAVED':'WON BY $'+(g.score-g.ghost[2]),404,51,W)
   line('Your haul   $'+g.score+'    /    '+(titan()?'Quota   $'+task().target:'Rival   $'+g.ghost[2]),450,pink,25)
  }
  line('$'+g.score+' salvage'+(contractPay?'   +   $'+contractPay+' bounty':'')+(yard.premium?'   +   $'+yard.premium+' gear':''),497,S,25)
  mid('PAID  $'+yard.paid+'      /      WALLET  $'+yard.cash,548,37,G)
  line((titan()?'':'Board '+(1+yard.wins[i]%3)+' next. ')+rematchOffer(i),592,C,24)
 }else{
  portrait(i,450,222,titan()?245:189)
  mid(titan()?(g.captured?'QUOTA MISSED':'CORE LOST'):'OUTSALVAGED',382,55,W)
  line(titan()?'Salvage   $'+g.score+' / $'+task().target:'You   $'+g.score+'       •       '+k.name+'   $'+g.ghost[2],454,G,32)
  line(titan()?'Save one cut for the core. '+task().trick:'Try cutting fuse '+cutRef(task().fuse)+' first. '+task().trick,523,S,26)
  line('Free retry. '+(contractPay?'The $'+contractPay+' bounty is still open.':'Your wallet and streak are safe.'),585,C,25)
 }
 button('night',30,671,267,85,'CONTRACTS',B,34)
 button('home',311,671,224,85,'YARD',B,34)
 button(won?'claim':'again',550,671,319,85,won?'BLACK MARKET':'REMATCH',won?pink:G,36)
}
