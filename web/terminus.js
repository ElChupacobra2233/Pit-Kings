// Last Freight’s platform is a read-only view of the train and the player's
// loadout. The live ring owns combat, film capture and the first-clear write.
const platform={rival:0,advance:false,film:false}
const terminusReady=()=>yard.line.stage===3&&yard.relay_unlocked()
const terminusName=i=>PITDATA.last_freight.bouts[i].name
const terminusPick=dir=>'termCar'+((platform.rival+dir+3)%3)
const terminusReturn=()=>!rollReady()?'Town':yard.crews_home()<6?'Roll Call':'Reunion'
function terminusPrimary(){
 if(yard.tier>=0)return 'Your cup'
 if(platform.rival>railSeries.cleared)return 'Show route'
 if(platform.advance)return platform.rival===2?terminusReturn():'Next rival'
 return platform.rival<railSeries.cleared?'Rematch':'Fight'
}
function platformListen(){
 const i=platform.rival,q=railSeries.offer(yard,i),card=FREIGHT.terminus[i],pad=usingPad()
 const speaker=q.cleared?'Porter 7. '+card.reply:'Gable Marr. '+card.taunt
 const next=railSeries.cleared===3?(pad?' View for ':' R for ')+terminusReturn()+'.':''
 ann('Last Freight. '+railSeries.cleared+' of 3 cleared. Free entry, no purse. '+q.name+'. '+speaker+
  ' '+card.tip+' '+(q.eligible?'':q.reason+' ')+(pad?' A to ':' Enter to ')+terminusPrimary()+'.'+next+
  (pad?' D-pad changes rival. B returns to the yard.':' Arrows change rival. Escape goes back. K for Patch.'))
}
function openTerminus(i=Math.min(2,railSeries.cleared),advanced=false){
 if(!street||!['','terminus','reunion'].includes(shape)||yard.pending>=0||!terminusReady()||
    !Number.isInteger(i)||i<0||i>2)return false
 halt();shape='terminus';focus='';yardFocus='';noticeEnd=0
 platform.rival=i
 platform.advance=advanced&&railSeries.cleared===i+1
 platform.film=!!railSeries.reel().v
 platformListen();crewCall('radio')
 return true
}
function terminusKey(k,shift){
 const dir=k==='arrowleft'||k==='arrowup'||k==='tab'&&shift?-1:1
 const id=/^[123]$/.test(k)?'termCar'+(+k-1):
  k==='tab'||k.startsWith('arrow')?terminusPick(dir):
  ({enter:'termFight',' ':'termFight',escape:'termBack',t:'termBack',l:'termBack',
   k:'termPatch',h:'termWatch',g:'termGarage',r:'termReturn',m:'audio'})[k]
 if(id)act(id)
}
function terminusAction(id){
 if(id==='termBack'){home();return}
 if(!terminusReady())return
 if(id==='termPatch'){shape='';openFreight();return}
 if(id==='termGarage'){openGarage();return}
 if(id==='termWatch'){
  if(!railWatch())ann('Finish a Last Freight fight to record it here.')
  return
 }
 if(id==='termReturn'&&railSeries.cleared===3){
  if(!rollReady())openYard('town')
  else if(yard.crews_home()<6){shape='';openRoll()}
  else openReunion()
  return
 }
 if(id==='termFight'){
  if(yard.tier>=0){openGarage();return}
  if(platform.advance&&platform.rival===2)return terminusAction('termReturn')
  if(platform.advance||platform.rival>railSeries.cleared)id='termCar'+railSeries.cleared
  else if(!railFight(platform.rival))ann(railSeries.offer(yard,platform.rival).reason)
 }
 if(/^termCar[0-2]$/.test(id)){
  platform.rival=+id.at(-1);platform.advance=false
  fx('toggle');platformListen()
 }
}
const serviceInk=['#54f7e1','#ffa462','#dda2ff']
function terminusDock(){
 const [x,y,bw,bh]=mobile?[482,283,448,110]:[1030,126,304,76]
 const done=railSeries.cleared===3,c=done?C:G,on=focus==='terminus',tx=x+bh+10
 rect(x,y+4,bw,bh,K,null,0,8)
 rect(x,y,bw,bh,on?'#234159':'#09192cf6',on?W:c,2,8)
 ctx.drawImage(art[done?'porter':'marr'],x+5,y+5,bh-10,bh-10)
 big((mobile?'':usingPad()?'R3   /   ':'T   /   ')+railSeries.cleared+' OF 3 CLEARED',tx,y+bh*.27,mobile?32:21,c,'left',bw-bh-22)
 big('LAST FREIGHT   ›',tx,y+bh*.69,mobile?39:27,W,'left',bw-bh-22)
 zone('terminus',x,y,bw,bh)
}
function platformCard(i,x,y,bw,bh){
 const m=mobile,id='termCar'+i,here=platform.rival===i,done=i<railSeries.cleared,locked=i>railSeries.cleared
 const ink=serviceInk[i],edge=focus===id?W:here?G:'#587493',mid=x+bw/2
 const lip=bh-(m?111:89)
 rect(x,y+7,bw,bh,'#030918',null,0,12)
 rect(x,y,bw,bh,grad(y,y+bh,here?'#34516c':'#173455','#09182e'),edge,here?5:2,12)
 // These busts use the full 420 × 400 rig crops, including the horns.
 ctx.save()
 ctx.beginPath();ctx.rect(x+4,y+4,bw-8,lip-4);ctx.clip()
 if(locked)ctx.globalAlpha=.58
 glow(mid,y+lip*.6,lip,ink+'80')
 const z=lip/188
 ctx.translate(mid,y+6);ctx.scale(z,z);ctx.translate(-184,0)
 for(const key of ['motor','head','arm'])plate('lf'+i+'_'+key)
 ctx.restore()
 const r=m?23:18
 dot(x+r+10,y+r+10,r,here?G:K,edge,2)
 big(String(i+1),x+r+10,y+r+10,m?34:27,here?K:W,'center')
 rect(x+3,y+lip,bw-6,3,here?G:ink)
 big(terminusName(i).toUpperCase(),mid,y+lip+(m?33:29),m?42:34,here?G:W,'center',bw-15)
 big(locked?'LOCKED':done?'CLEARED':'ON DECK',mid,y+lip+(m?79:64),m?32:24,locked?S:done?C:G,'center')
 zone(id,x,y,bw,bh)
}
function platformRadio(done,x,y,bw,bh,m){
 const card=FREIGHT.terminus[platform.rival],ink=done?C:G
 rect(x,y,bw,bh,grad(y,y+bh,'#122c46f9','#071529fc'),'#526b86',2,12)
 const size=Math.min(bh*.97,m?286:216)
 ctx.save()
 ctx.translate(x+14,y+(bh-size*5/6)/2);ctx.scale(size/384,size/384)
 ctx.drawImage(art[done?'porter':'marr'],32,32,256,256)
 ctx.drawImage(art.marr_radio,0,0)
 ctx.restore()
 const span=bw-size-54,mid=x+size+26+span/2
 big(done?'PORTER 7':'GABLE MARR',mid,y+bh*.192,m?49:34,ink,'center',span)
 wrap(done?card.reply:card.taunt,mid,y+bh*.403,span,m?32:22,m?40:28,W)
}
function terminusDraw(){
 const m=mobile,e=m?h-1430:0,i=platform.rival,card=FREIGHT.terminus[i]
 const n=railSeries.cleared,done=i<n,locked=i>n,c=serviceInk[i]
 const warned=yard.tier>=0
 const cardY=m?134:114,cardH=m?277+e*.11:248
 const floor=m?859+e*.49:562,top=m?floor+18:381
 const foot=m?h-147:688,sign=m?foot-147-e*.13:596
 rect(0,0,w,h,K)
 railStage(m?cardY+cardH-117+e*.14:0,0)
 rect(0,0,w,m?115:92,grad(0,115,'#193753','#07192c'))
 rect(0,m?112:89,w,3,'#416586')
 stripe(19,m?25:17,22,m?63:56,G,8)
 big('LAST FREIGHT',57,m?57:45,m?49:54,W)
 big(n+' / 3 CLEARED',m?400:465,m?57:45,m?32:33,n===3?C:G,'center',m?174:207)
 if(!m)label('Free entry   •   No purse',708,47,21,S,'center')
 const v=m?85:66,y=m?15:12
 tool('audio',m?497:860,y,v)
 button('termPatch',m?599:942,y,m?161:187,v,m||usingPad()?'PATCH':'K   PATCH',B,m?38:31)
 button('termBack',m?776:1143,y,m?159:192,v,m||usingPad()?'YARD':'ESC   YARD',B,m?38:31)
 const tx=m?23:704,gap=m?15:14,bw=(w-tx-23-2*gap)/3
 for(let k=0;k<3;k++)platformCard(k,tx+k*(bw+gap),cardY,bw,cardH)
 const bx=m?704:268,by=m?cardY+cardH+69+e*.02:138
 rect(m?488:19,by-(m?54:35),m?445:500,m?212:126,'#08172cea',null,0,10)
 big(terminusName(i).toUpperCase(),bx,by,m?70:63,W,'center',m?429:476)
 big(card.role,bx,by+(m?65:58),m?38:30,c,'center',m?420:460)
 let state=warned?'FINISH YOUR CUP':locked?'BEAT '+terminusName(i-1).toUpperCase()+' FIRST':done?card.result:'CAR '+num(i+1)
 if(i===0&&railSeries.memory&&!warned)state='PLATE ON '+ringTarget(railSeries.memory)
 const px=m?697:563,py=m?by+122:531
 rect(px-(m?187:125),py-(m?27:21),m?374:250,m?54:42,K,done?C:G,2,6)
 big(state,px,py,m?33:23,done?C:G,'center',m?352:233)
 if(m){
  rect(500,floor-81,427,65,'#061328e8',null,0,9)
  label('Free entry   •   No purse',714,floor-49,32,W,'center','Ui',399)
 }
 const x=m?218:227,z=m?1.05+e*.00054:.912
 ringShadow(x,floor,z,c)
 fighter(PITDATA.last_freight.bouts[i].parts,x,floor,z,1,i,{freight:i})
 platformRadio(done,tx,top,w-23-tx,sign-top-(m?16:18),m)
 rect(23,sign,w-46,foot-sign-(m?15:18),grad(sign,foot,'#19364f','#0a2037'),'#4b6a83',2,10)
 if(m){
  const center=(sign+foot-15)*.5
  wrap(card.tip,w/2,center-21,w-90,34,43,W)
 }else{
  big('CORNER TIP',47,sign+37,32,c)
  label(card.tip,223,sign+37,25,W,'left','Ui',1084)
 }
 const route=n===3&&!(platform.advance&&i===2),bh=m?118:88,small=m?42:37
 const labelKey=(k,title)=>(m||usingPad()?'':k+'   ')+title
 const slots=route?3:2,left=m?23:24,right=m?(route?612:493):route?817:637
 const width=(right-left-slots*gap)/slots
 button('termGarage',left,foot,width,bh,labelKey('G','GARAGE'),B,small)
 const filmX=left+width+gap
 if(platform.film)button('termWatch',filmX,foot,width,bh,labelKey('H','WATCH'),B,small)
 else big('KO SAVES FILM',filmX+width/2,foot+bh/2,m?31:25,S,'center',width-12)
 if(route)button('termReturn',left+2*(width+gap),foot,width,bh,labelKey('R',terminusReturn().toUpperCase()),C,m?36:31)
 const action=terminusPrimary()
 const start=platform.advance&&i<2&&!warned?'NEXT   /   '+terminusName(i+1).toUpperCase():action.toUpperCase()
 button('termFight',right,foot,w-right-23,bh,labelKey('ENTER',start),warned||locked?B:done&&!platform.advance?B:G,m?44:42)
}
