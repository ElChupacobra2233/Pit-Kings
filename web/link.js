// The garage previews the potential pair, including when the relay is off.
// Once a bout starts the Pit (or the recorded Pit) owns its rule set.
const relayEffects=PITDATA.pairs.map(r=>r.description.replace('{n}',r.value))
function openRelay(){
 if(shape!=='garage'||yard.pending>=0||yard.tier>=0)return
 shape='link';focus='';fx('toggle');announceRelay()
}
function announceRelay(){
 const pair=pit.pair(yard.fit)
 const effect=pair.family<0?'No matching standard parts.':
  pair.name+' '+pair.slots.map(i=>slots[i]).join(' and ')+'. '+pair.description
 const mode=!yard.relay_unlocked()?'Locked. Enter visits Patch’s lift.':
  yard.linked?'On. Enter to disable.':'Off. Enter to enable.'
 ann('Family relay. '+mode+' '+effect+' One matching pair. The head wins a tie. Z returns to the garage.')
}
function relayAction(id){
 if(id==='home'){home();return}
 if(id==='back'){
  shape='garage';fx('toggle');ann('Pit garage. Z for the family relay.')
  return
 }
 if(id!=='switchLink'||yard.pending>=0||yard.tier>=0)return
 if(!yard.relay_unlocked()){home();openFreight();return}
 if(!yard.switch_link())return
 save();fx(yard.linked?'install':'toggle');announceRelay()
}
function relayIcon(x,y,size,col,charge=false){
 ctx.save();ctx.translate(x,y);ctx.scale(size/20,size/20);ctx.lineJoin='round'
 if(charge)path([-6,-18,11,-18,3,-4,15,-4,-7,19,-3,5,-15,5],col)
 else{
  path([-15,-12,0,-18,15,-12,14,4,10,11,0,18,-10,11,-14,4],null,col,4)
  path([-8,-1,-2,5,9,-6],null,col,4)
 }
 ctx.restore()
}
function garageRelay(pair){
 const m=mobile,on=yard.linked,ready=yard.relay_unlocked()
 const x=m?305:765,y=m?14:15,bw=m?188:168,bh=m?76:57,cy=y+bh/2
 const tint=on?(familyInk[pair.family]||C):B
 button('link',x,y,bw,bh,null,tint)
 const ink=on?K:W
 big(m?'RELAY':'Z   RELAY',x+15,cy,m?37:26,ink,'left',bw-68)
 if(!ready){
  rect(x+bw-44,cy-15,17,17,null,S,4,7)
  rect(x+bw-50,cy-4,29,19,S,null,0,4)
  dot(x+bw-35,cy+5,4,K)
 }else big(on?'ON':'OFF',x+bw-12,cy,m?30:23,on?ink:S,'right',45)
}
function relaySockets(pair){
 const m=mobile,x=22,y=m?132:111,bw=m?916:534,bh=m?370:513,cx=x+bw/2,cy=m?454:396
 const on=yard.linked,state=!yard.relay_unlocked()?'LOCKED':on?'ON':'OFF'
 const ink=familyInk[pair.family]||S,lit=on&&pair.family>=0
 rect(x,y,bw,bh,grad(y,y+bh,'#142f46','#071524','#0f2438'),'#46637e',2,11)
 stripe(x+10,y+6,bw-20,6,lit?ink:'#345676')
 big(buildName(yard),x+23,y+(m?45:43),m?47:36,W,'left',m?596:323)
 big('RELAY   /   '+state,x+bw-22,y+(m?45:43),m?35:26,lit?ink:S,'right',m?258:163)
 // Draw the live traces last so crossing wires stay lit along the entire path.
 const sockets=[0,1,2,3].sort((a,b)=>Number(pair.slots.includes(a))-Number(pair.slots.includes(b)))
 for(const i of sockets){
  const family=yard.fit[i],id=m?i:i%2
  const left=m?42+id*222:43+id*255,top=m?220:i<2?193:441
  const width=m?209:237,height=m?171:159,mid=left+width/2
  const paired=pair.slots.includes(i),wire=paired?ink:'#3c566e'
  const start=m||i<2?top+height:top
  const trace=[mid,start,mid,cy+(start<cy?-13:13),mid+(mid<cx?13:-13),cy,cx,cy]
  path(trace,null,K,10);path(trace,null,wire,paired?5:3)
  if(paired&&on&&!reduced){
   const pulse=(clock*.77+i*.5)%1,px=mid+(cx-mid)*pulse
   if(Math.abs(px-mid)>16){glow(px,cy,27,ink+'cc');dot(px,cy,4,W)}
  }
  rect(left,top,width,height,paired?ink+'1c':'#132439',paired?ink:'#38516a',paired?3:2,9)
  if(paired)glow(mid,top+height*.47,98,ink+'44')
  big(slots[i],mid,top+(m?24:20),m?28:22,paired?ink:S,'center')
  partThumb(i,family,mid,top+height*.49,m?107:102)
  big(familyName(family),mid,top+height-(m?25:21),m?31:24,W,'center',width-10)
  dot(mid,start,7,wire,K,3)
 }
 if(lit)glow(cx,cy,68,ink+'ac')
 dot(cx,cy,34,K,lit?ink:'#66809b',4)
 dot(cx,cy,26,lit?ink:'#193551')
 relayIcon(cx,cy,21,lit?K:S,pair.family===3)
}
function relayList(pair){
 const m=mobile,x=m?22:573,bw=m?916:765,bh=m?124:117
 for(let i=0;i<4;i++){
  const y=(m?522:111)+i*(m?139:132),selected=i===pair.family,col=familyInk[i]
  const quantity=yard.fit.filter(f=>f===i).length
  const badge=selected?yard.linked?'ACTIVE':'MATCH':quantity>=2?'STANDBY':quantity+' / 2'
  rect(x,y,bw,bh,selected?grad(y,y+bh,'#22354a','#0d2235'):'#0b1b30f5',selected?col:'#3a536e',selected?4:2,10)
  const sx=x+(m?151:137),mid=y+bh/2
  if(selected)glow(x+72,mid,83,col+'42')
  partThumb(0,i,x+(m?74:67),mid,m?103:95)
  big(familyName(i),sx,y+(m?37:34),m?41:33,col)
  const labelWidth=m?165:143,bx=x+bw-labelWidth-20
  rect(bx,y+13,labelWidth,m?44:38,selected?col:'#203650',null,0,5)
  big(badge,bx+labelWidth/2,y+(m?35:32),m?30:24,selected?K:S,'center')
  label(relayEffects[i],sx,y+(m?88:81),m?30:22,W,'left','Ui',bw-(sx-x)-17)
 }
}
function relayDraw(){
 const m=mobile,pair=pit.pair(yard.fit),unlocked=yard.relay_unlocked()
 rect(0,0,w,h,K);plate('garage',(w-1360)/2,m?180:0);rect(0,0,w,h,'#030b1dc9')
 pitHeader('FAMILY RELAY','Match two standard parts for one perk.')
 relaySockets(pair);relayList(pair)
 const center=m?480:584,top=m?1276:668,height=m?120:105
 rect(0,m?1085:647,w,m?345:153,'#08162af9','#354f68',2)
 const status=!unlocked?'UNLOCK AT PATCH’S LIFT':pair.family<0?'NO MATCHING PAIR':
  pair.name.toUpperCase()+'    /    '+pair.slots.map(i=>slots[i]).join(' + ')
 big(status,center,m?1142:695,m?42:32,!unlocked?G:familyInk[pair.family]||S,'center',m?908:536)
 label('Head wins ties. Boss parts do not pair.',center,m?1210:743,m?32:22,W,'center','Ui',m?908:544)
 button('back',22,top,m?324:272,height,'Z   GARAGE',B,m?43:35)
 const action=!unlocked?'PATCH’S LIFT':yard.linked?'DISABLE RELAY':'ENABLE RELAY'
 button('switchLink',m?364:877,top,m?574:461,height,'ENTER   '+action,yard.linked?B:unlocked?C:G,m?43:35)
}
// The simulation suppresses a trigger if the attack would deal no damage,
// a KO prevents retaliation, or the Viper window has already elapsed.
function relayHint(){
 if(pit.rules!==2)return ''
 const i=pit.trait_family
 return i<0?'Relay on. No standard parts match.':familyName(i)+'   /   '+relayEffects[i]
}
function relayIntro(){
 return pit.rules===2?' '+relayHint()+(shape==='replay'?'':relayForecast()):''
}
function relayForecast(){
 if(pit.rules!==2||pit.trait_family<0||pit.done)return ''
 for(let i=0;i<4;i++){
  const r=pit.preview(i)
  if(r.trait>=0)return ' '+pit.moves[i]+(r.refund?' refunds '+r.refund+' charge.':' blocks '+r.absorbed+'. Take '+r.taken+' damage.')
 }
 return ''
}
function relayOutcome(){
 const a=pit.last
 if(pit.rules!==2||!(a.trait>=0))return ''
 return ' '+familyName(a.trait)+(a.refund?' restored '+a.refund+' charge.':' blocked '+a.absorbed+' damage.')
}
function relayMove(move,x,y){
 if(pit.trait_family<0)return ''
 const r=pit.preview(move)
 if(r.trait<0)return ''
 relayIcon(x,y,mobile?24:18,K,r.refund>0)
 return r.refund?'Strike   •   +'+r.refund+' charge':'Block '+r.absorbed+'   •   Take '+r.taken
}
function relayMeter(n){
 const m=mobile,i=pit.trait_family,a=pit.last,ink=familyInk[i]||S
 const age=n-(a.refund ? .27 : counterTime(a))
 const active=a.trait>=0&&age>=0
 const name=i<0?'NO PAIR':familyName(i)
 const result=a.refund?'+'+a.refund+' CHARGE':'BLOCKED '+a.absorbed
 const full=pit.energy===3&&!m
 const text=active?result:name
 const x=m?340:328,y=m?342:117
 if(i>=0)relayIcon(x,y,m?17:13,ink,i===3)
 big(text,x+(i>=0?(m?23:19):0),y,m?32:23,ink,'left',m?240:full?126:183)
 if(full)big('READY',493,y,23,G)
 if(!active)return
 // Leave the outcome by the meter for the whole turn, including static
 // replay frames. The larger payoff sits over the empty center of the ring.
 if(!reduced&&age>1.05)return
 const cx=w/2,cy=(m?418:179)-(reduced?0:8*smooth(age/.35)),bw=m?399:349,bh=m?59:48
 ctx.save()
 if(!reduced)ctx.globalAlpha=1-smooth((age-.76)/.29)
 rect(cx-bw/2,cy-bh/2,bw,bh,'#061427f7',ink,3,7)
 relayIcon(cx-bw/2+bh*.55,cy,bh*.34,ink,i===3)
 big(name+'   /   '+result,cx+bh*.4,cy,m?35:29,W,'center',bw-bh-17)
 ctx.restore()
}
