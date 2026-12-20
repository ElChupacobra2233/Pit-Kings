// Logical coordinates are 1360×800 landscape and 960×1430 portrait.
// Moving visuals have no input zones. Physical levers keep stable targets.
const binInk=['#70e4ff','#ff9d4e'],binArt=['line_plate','line_winding'],binText=['PLATES','WINDINGS']
function lineImage(key,x,y,size,mirrored=false){
 const a=art[key],height=size*a.naturalHeight/a.naturalWidth
 ctx.save();ctx.translate(x,y)
 if(mirrored)ctx.scale(-1,1)
 ctx.drawImage(a,-size/2,-height/2,size,height);ctx.restore()
}
function lineTin(stage,x,y,size){
 lineImage(stage?'foreman':'foreman0',x,y,size)
 if(stage===1||stage===2)lineImage('foreman'+stage,x,y,size)
}
function lineFrame(x,y,dx,dy,col='#476782'){
 const r=16
 path([x+r,y,x+dx-r,y,x+dx,y+r,x+dx,y+dy-r,x+dx-r,y+dy,x+r,y+dy,x,y+dy-r,x,y+r],
  grad(y,y+dy,'#1d3854','#10233a'),col,2.5)
}
function lineDock(){
 const x=mobile?202:475,y=mobile?837:627,width=mobile?556:410,height=mobile?80:64,mid=y+height/2
 lineFrame(x,y,width,height,focus==='sorting'?W:'#54749a')
 big(mobile?'SORTING LINE':'F    SORTING LINE',x+21,mid,mobile?34:25,G,'left',width*.38)
 for(let i=0;i<2;i++){
  const col=binInk[i],cx=x+width*(.51+i*.26),gain=yard.delivery?.gain?.[i]
  lineImage(binArt[i],cx,mid,mobile?60:48)
  big(yard.line.stock[i],cx+(mobile?32:26),mid,mobile?37:28,W)
  if(gain)big('+'+gain,cx+(mobile?75:58),mid,mobile?27:19,col)
  else if(yard.line.stock[i]===yard.line_cap())rect(cx+26,mid+19,32,3,col)
 }
 zone('sorting',x,y,width,height)
}
function lineStatus(){
 const d=lineDesk
 if(d.tipEnd>clock)return d.tip
 if(d.page==='catalogue')return 'Choose a blueprint to see what it needs.'
 if(d.page==='priority')return 'Tin routes mixed parts as they arrive.'
 if(d.page==='receipt')return storageOK?'Stock updated. Your progress is saved.':'Stock updated for this session.'
 if(yard.tier>=0)return 'Finish your tournament to change the line.'
 if(d.delivery&&d.elapsed<9&&!lineBand()){
  const {gain,full}=d.delivery
  return 'Last shift    +'+lineAmount(gain[0],0)+'   /   +'+lineAmount(gain[1],1)+(full?'   /   '+full+' lost to full bins':'')
 }
 if(yard.foreman.mode!=='off')return 'Predicted routes. Moving a gate turns auto off.'
 if(yard.line.stock.includes(yard.line_cap()))return 'Full bin. Spend stock before the next shift.'
 return 'Set the gates, then win a shift to fill your bins.'
}
function lineTop(){
 const m=mobile,mid=m?49:51
 for(let i=0;i<3;i++){
  const x=(m?32:24)+13*i
  path([x,mid+20,x+13,mid-20],null,G,7)
 }
 big('SORTING LINE',m?86:82,mid,m?57:53,W,'left',m?325:286)
 if(!m)rect(380,29,2,44,'#476782')
 label(lineStatus(),m?30:405,m?105:51,m?26:21,lineDesk.tipEnd>clock?G:S,'left','Ui',m?900:458)
 big('$'+yard.cash,m?608:1041,mid,m?48:44,G,'right',m?197:162)
 tool('audio',m?629:1068,m?10:20,m?76:60)
 button('sortBack',m?722:1150,m?10:20,m?208:186,m?76:60,
  (m?'':usingPad()?'B    ':'ESC    ')+(lineDesk.page==='workshop'?'YARD':'BACK'),B,m?36:24)
}
function lineRow(i,to,dx,dy,active){
 const y=176+i*162,col=binInk[to],time=reduced?2:lineDesk.gateTime[i]
 const phase=Math.min(1,time/.18),travel=(to?-1:1)*(62*(1-phase)**3-7*Math.sin(Math.PI*phase))
 let selected=lineDesk.focus===i
 for(let j=0;j<3;j++){
  const id='sortGate'+(3*i+j)
  if(active)zone(id,[44,313,587][j]+dx,y-58+dy,[269,274,269][j],116)
  if(focus===id)selected=true
 }
 for(let j=0;j<2;j++){
  const x=j?803:97
  ctx.save()
  if(j===to){
   glow(x,y,74,col+'70');dot(x,y,29,K,col,3)
   if(time<.55){
    for(const u of i?[391]:[224,244,264,391]){
     const alpha=Math.max(0,1-Math.abs((time-(u-y)/970-.11)/.09))
     if(alpha<.01)continue
     ctx.save();ctx.globalAlpha=alpha
     glow(x,u+7,48,col+'80')
     path([x-17,u+4,x,u+13,x+17,u+4],null,W,4);ctx.restore()
    }
   }
  }else ctx.globalAlpha=.31
  lineImage(binArt[j],x,y,50);ctx.restore()
 }
 ctx.save()
 ctx.beginPath();ctx.rect(to?587:120,y-52,193,104);ctx.clip()
 lineImage('line_gate',(to?677:223)+travel,y,180,!!to);ctx.restore()
 rect(313,y-47,274,94,selected?'#203950':null,selected?W:col,3,9)
 rect(329,y-24,39,48,'#23395b','#6489ad',2,6)
 big(i+1,349,y,36,W,'center')
 lineImage(i?'head':'claw',418,y,i?85:72)
 big(i?'HEADS':'CLAWS',471,y-16,34,W,'left',107)
 big(binText[to],471,y+18,25,col,'left',107)
}
function lineHopper(i){
 const x=211+i*478,col=binInk[i],stock=yard.line.stock[i],limit=yard.line_cap(),d=lineDesk
 const pulse=!reduced&&d.previousDrop>=0&&d.delivery?.path[d.previousDrop]===i?
  Math.max(0,1-(d.elapsed-.24*(d.previousDrop+1))/.24):0
 lineImage(i?'motor':'arm',x-111,434,45)
 big(i?'MOTORS':'ARMS',x-29,435,30,W,'center',110)
 big('FIXED',x+95,434,24,col,'center')
 if(pulse)glow(x-92,549,55+22*pulse,col+'a0')
 lineImage(binArt[i],x-92,549,96+9*pulse)
 big(binText[i],x+50,525,32,col,'center',175)
 big(stock+' / '+limit,x+50,564,41,W,'center')
 for(let j=0;j<limit;j++)rect(x-122+244*j/limit,596,244/limit-2,11,j<stock?col:'#2d3c56')
}
function linePriorityName(){
 const a=yard.foreman
 if(a.mode==='part')return 'AUTO   /   '+lineName(a.family*4+a.slot)
 if(a.mode==='project')return 'AUTO   /   AIRLIFT'
 if(a.mode==='balance')return 'AUTO   /   BALANCE'
 return 'MANUAL   /   AUTO SETUP'
}
function lineCost(cx,cy,q){
 const width=mobile?160:96,height=mobile?64:50
 for(let i=0;i<2;i++){
  const x=cx+(i-.5)*(width+(mobile?18:6)),n=i?q.winding:q.plate,enough=yard.line.stock[i]>=n
  rect(x-width/2,cy-height/2,width,height,enough?'#081729':'#471c2a',enough?'#365674':'#ec6551',2,6)
  lineImage(binArt[i],x-(mobile?30:20),cy,mobile?59:42)
  big(n,x+(mobile?31:21),cy,mobile?42:32,enough?W:'#ff987a','center')
 }
}
// Tall phones have room to show the path of each physical catch. If the
// player hasn't delivered a load yet, show the next four gate forecasts.
function lineReceiptRail(){
 const d=lineDesk.delivery,plan=Fabrication.priority(yard)
 // Forecast each shape alone, including full bins and fallback routing.
 const bins=d?d.path:['Claw','Head','Arm','Motor'].map(name=>Fabrication.route([name],yard.line,yard.line_cap(),plan).path[0])
 const shapes=d?d.shift:'CHAM',n=bins.length
 const stride=Math.min(200,846/n)
 lineFrame(30,822,900,186)
 big(d?'LAST SHIFT':'NEXT CATCH',56,859,34,G)
 let text=d?'+'+lineAmount(d.gain[0],0)+'     +'+lineAmount(d.gain[1],1):'Where each part would go now.'
 if(d?.full)text+='     '+d.full+' lost'
 label(text,903,859,27,S,'right','Ui',599)
 rect(52,889,856,2,'#476782')
 for(let j=0;j<n;j++){
  const x=480+stride*(j-(n-1)/2),to=bins[j]
  lineImage(({C:'claw',A:'arm',H:'head',M:'motor'})[shapes[j]],x-39,945,53)
  path([x-5,934,x+5,945,x-5,956],null,W,5)
  if(to===-1)big('FULL',x+37,945,26,R,'center')
  else lineImage(binArt[to],x+39,945,56)
  if(j<n-1)rect(x+stride/2,906,2,76,'#37516b')
 }
}
function lineCard(part){
 const band=lineBand(),more=lineExtra()-band
 const d=lineDesk,m=mobile,dx=m?440:392,dy=m?578+more:326,x=m?(part?490:30):944,y=m?824+band:part?450:104
 const tint=part?G:C,stage=yard.line.stage,q=part?yard.recipe(...lineSocket(d.selection)):yard.project_quote()
 const complete=part?owned()===28:stage===3,ready=!complete&&q.ready
 lineFrame(x,y,dx,dy,d.focus===(part?3:2)?W:undefined)
 rect(x+17,y+1,dx-34,4,tint)
 rect(x+18,y+(m?87+more*.12:73),dx-36,2,'#37516b')
 if(part){
  button('plans',x+17,y+13,m?406:230,m?64+more*.12:50,m?'BLUEPRINTS':'X    BLUEPRINTS',B,m?37:26)
  for(let j=0;j<2;j++){
   const left=x+(m?16+j*319:262+j*60),top=y+(m?154+more*.30:13),dim=m?89:50
   button(j?'planNext':'planPrev',left,top,dim,m?108+more*.14:50,null,B)
   const cx=left+dim/2,cy=top+(m?54+more*.07:25),sign=j?1:-1,a=m?15:9
   path([cx-sign*a*.5,cy-a,cx+sign*a*.5,cy,cx-sign*a*.5,cy+a],null,W,m?7:5)
  }
 }else{
  big('FOREMAN TIN',x+19,y+(m?46+more*.06:38),m?40:34,tint,'left',m?242:220)
  for(let i=0;i<3;i++)rect(x+dx-(m?158:143)+i*(m?21:18),y+(m?33+more*.06:26),m?14:12,m?26:24,i<stage?tint:'#37536d')
  big(stage+' / 3',x+dx-20,y+(m?45+more*.06:38),m?32:29,W,'right')
 }
 const cx=x+(m?220:89),cy=y+(m?203+more*.35:153),tx=x+(m?220:271),limit=m?401:201
 if(part){
  const r=m?104+more*.045:71
  dot(cx,cy,r,K,'#426488',2.5)
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2
   dot(cx+r*.89*Math.cos(a),cy+r*.89*Math.sin(a),3,tint)
  }
  partThumb(...lineSocket(d.selection),cx,cy,m?179+more*.08:119)
 }else lineTin(stage,cx,cy,m?227+more*.39:150)
 const title=part?lineName(d.selection):complete?'ON DUTY':q.name.toUpperCase()
 big(title,tx,y+(m?344+more*.58:107),m?43+more*.035:32,W,'center',limit)
 if(complete){
  label(part?'Every part is':'Repairs complete.',tx,y+(m?396+more*.65:154),m?30:20,S,'center','Ui',limit)
  label(part?'in the garage.':'Ready for a shift.',tx,y+(m?434+more*.71:184),m?30:20,S,'center','Ui',limit)
 }else{
  label(lineReason(q.reason,!part),tx,y+(m?381+more*.635:140),m?27+more*.025:18,S,'center','Ui',limit)
  lineCost(tx,y+(m?435+more*.73:196),q)
 }
 const key=m?'':part?usingPad()?'A    ':'ENTER    ':'Y    '
 let caption=complete?(part?'ALL PARTS BUILT':'FOREMAN RESTORED'):key+(part?'FABRICATE':'RESTORE')+'    $'+q.cost
 if(!complete&&q.reason==='owned')caption='IN THE GARAGE'
 button(part?'makeSocket':'buildTin',x+18,y+(m?485+more*.83:246),dx-36,m?77+more*.17:62,caption,ready?tint:B,m?38:29)
}
function lineReceipt(){
 const d=lineDesk,q=d.ticket,m=mobile,stage=yard.line.stage,ink=q.project?C:G
 const pop=reduced?0:Math.sin(Math.min(1,d.pressed/.23)*Math.PI)*12
 const x=m?480:455,y=m?515:389
 lineFrame(m?40:290,m?219:164,m?880:780,m?995:480,ink)
 big(q.project?'FOREMAN TIN    /    REPAIR '+stage+' OF 3':'NEW PART    /    GARAGE',w/2,m?278:214,m?43:31,ink,'center')
 rect(m?80:335,m?327:246,m?800:690,2,'#476782')
 if(q.project)lineTin(stage,x,y,(m?350:245)+pop)
 else partThumb(...lineSocket(d.selection),x,y,(m?315:218)+pop)
 const title=q.project?['','FRAME FITTED','SWITCHGEAR LIVE','AIRLIFT COMPLETE'][stage]:lineName(d.selection)
 const tx=m?480:605,align=m?'center':'left',max=m?790:420
 big(title,tx,m?740:306,m?63:48,W,align,max)
 const words=[['On the rack. Fit it when you’re ready.','Your current build is unchanged.'],
  ['“That’s my back sorted.','Now, about my back pay.”'],['“I can run those gates for you.”','Use Auto Setup on the line.'],
  ['“Lift’s clear. I’ve got the yard.”','Foreman Tin is back on shift.']][q.project?stage:0]
 words.forEach((s,i)=>label(s,tx,(m?815:369)+i*(m?50:32),m?34:23,i?S:W,align,'Ui',max))
 big('−'+q.plate+' PLATES     −'+q.winding+' WINDINGS     −$'+q.cost,tx,m?965:470,m?37:24,ink,align,max)
 const left=m?80:336,width=m?381:328,top=m?1054:542,height=m?104:64
 button('sortAgain',left,top,width,height,(m?'':usingPad()?'B    ':'ESC    ')+'BACK TO LINE',B,m?36:24)
 button('sortContinue',w-left-width,top,width,height,(m?'':usingPad()?'A    ':'ENTER    ')+(q.project?'YARD':'OPEN GARAGE'),ink,m?36:24)
}
function lineCatalogue(){
 const m=mobile,d=lineDesk,room=lineExtra()/7
 lineFrame(m?26:46,m?141:105,m?908:1268,m?1260+room*7:671)
 big('BLUEPRINTS',m?51:68,m?195:141,m?45:33,G)
 label(m?'Choose a part':'GOLD    Ready        WHITE    Known        GREY    Locked        TEAL    Owned',
  m?909:1290,m?194:143,m?30:20,S,'right')
 const tileW=m?172:168,tileH=m?151+room:124
 for(let j=0;j<7;j++){
  const name=familyName(j)
  if(m)big(name,52,325+room/2+j*(163+room),30,W,'left',139)
  else big(name,152+j*176,186,23,W,'center',154)
 }
 for(let i=0;i<28;i++){
  const q=yard.recipe(...lineSocket(i)),locked=['boss','smelter','model'].includes(q.reason)
  const color=q.reason==='owned'?C:q.ready?G:locked?'#476782':W
  const id='socket'+i,selected=focus===id||d.cursor===i
  const x=m?203+i%4*178:68+(i>>2)*176,y=m?245+(i>>2)*(163+room):207+i%4*134,cx=x+tileW/2
  rect(x,y,tileW,tileH,selected?B:K,color,selected?5:1.5,7)
  ctx.save();if(locked)ctx.globalAlpha=.52
  partThumb(...lineSocket(i),cx,y+(m?50+.38*room:47),m?89+.6*room:80);ctx.restore()
  const state=q.reason==='owned'?'OWNED':q.ready?'READY':locked?'LOCKED':'KNOWN'
  if(m){
   big(slots[i%4],cx,y+107+.73*room,26+.08*room,W,'center')
   big(state,cx,y+132+.88*room,23+.08*room,locked?S:color,'center')
  }else big(slots[i%4]+'   /   '+state,cx,y+104,20,locked?S:color,'center',156)
  zone(id,x,y,tileW,tileH)
 }
}
function linePriority(){
 const d=lineDesk,a=yard.foreman,m=mobile
 let current=lineModes.indexOf(a.mode)
 if(current===3&&a.family*4+a.slot!==d.selection)current=-1
 lineFrame(m?38:324,m?225:129,m?884:712,m?971:550,C)
 big('FOREMAN TIN    /    GATE CONTROL',w/2,m?326:181,m?48:37,C,'center')
 for(let i=0;i<4;i++){
  const id='choose'+i,lit=focus===id||d.autoCursor===i
  const x=m?75:362,y=m?417+i*184:240+i*102,max=m?755:571
  rect(x,y,m?810:636,m?160:92,lit?B:K,lit?G:current===i?C:'#476782',3,8)
  let title=['MANUAL','BALANCE BINS','FINISH AIRLIFT','MAKE    /    '+lineName(d.selection)][i]
  if(i===current)title+='     •     ACTIVE'
  big(title,x+28,y+(m?55:30),m?40:28,current===i?C:W,'left',max)
  const detail=['Use my last two gate settings.','Send mixed parts to the emptier bin.','Favor what Tin still needs for his final repair.','Favor missing materials for this blueprint.'][i]
  label(detail,x+28,y+(m?112:62),m?29:20,S,'left','Ui',max)
  zone(id,x,y,m?810:636,m?160:92)
 }
}
function lineDraw(){
 lineDesk.hover=focus;lineDesk.dirty=false
 const m=mobile,d=lineDesk,dx=m?30:24,dy=m?132:104,active=d.page==='workshop'
 if(d.page==='catalogue')lineCatalogue()
 else{
  ctx.save();ctx.translate(dx,dy);ctx.drawImage(art.line_shop,0,0,900,672)
  const bins=yard.gate_preview()
  for(let i=0;i<2;i++){lineRow(i,bins[i],dx,dy,active);lineHopper(i)}
  ctx.restore()
  if(yard.line.stage>=2){
   button('routeAuto',dx+287,dy+9,326,58,(m?'':usingPad()?'L3    ':'T    ')+linePriorityName(),B,m?28:24)
   if(m)zone('routeAuto',dx+275,dy-6,350,88)
  }
  if(lineBand())lineReceiptRail()
  lineCard(false);lineCard(true)
  if(!active){
   buttons=[]
   rect(0,m?132:96,w,h,'#071424dd')
   // Center the overlay and its hit regions together on taller screens.
   const dy=lineExtra()/2
   ctx.save();ctx.translate(0,dy)
   if(d.page==='priority')linePriority()
   else lineReceipt()
   ctx.restore()
   for(const btn of buttons)btn.y+=dy
  }
 }
 lineTop()
}
