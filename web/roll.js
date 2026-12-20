// Roll Call routes the existing salvage jobs. Only Yard.finish advances
// a stop, and the standard relic receipt is still the only settlement.
let rollCrew=0,rollHover=null
const porterClue='Seven on the books. None in the yard. Someone sold Car 7 with the crew inside.'
const porterReturned=()=>yard.crews_home()===6&&railSeries.cleared===3
const rollTotal=()=>porterReturned()?'7 / 7 HOME':yard.crews_home()+' / 6 HOME'
const porterReport=()=>porterReturned()?'Six whistles. Mine made seven. You can strike the last shift off the books.':porterClue
const rollActions={rollRun:'Launch',rollOther:'Next crew',rollBack:'Back to yard',rollCup:'Resume cup',
 rollClue:'Car 7',rollTin:'Sorting line',rollPatch:'Patch radio',rollPlatform:'Last Freight',rollReunion:'Reunion'}
const rollReady=()=>yard.unlocked===17&&yard.complete()
const rollGoal=i=>g.jobs[i].needed==='Head'?faces[g.jobs[i].deck]:g.jobs[i].needed
function restoreStop(job){
 // A transferred or reloaded win has no ephemeral trip_result. Show the
 // recorded status only. A replay can match the same stop after it was won.
 if(g.jobs[job].relic!==yard.pending)return null
 const {legs,active}=yard.dispatch
 const id=yard.manifests.findIndex((m,i)=>m.jobs[legs[i]-1]===job&&
  (i===active||active===-1&&legs[i]===3))
 return id<0||yard.tier>=0?null:{id,leg:legs[id],returned:legs[id]===3}
}
function rollStatus(r){
 return yard.manifests[r.id].crew+(r.returned?' is home. Roll Call.':
  '. '+r.leg+' of 3 stops. '+(usingPad()?'A':'Enter')+' to continue to job '+(yard.trip_job()+1)+'.')
}
function nextStop(r){
 const job=yard.trip_job()
 if(!r.returned&&r.id===yard.dispatch.active&&r.leg===yard.dispatch.legs[r.id]&&job>=0)go(job)
 else{
  home()
  openRoll(r.id)
 }
}
function rollListen(){
 const i=rollCrew,m=yard.manifests[i],n=yard.dispatch.legs[i]
 if(i===6){
  ann('Roll Call. Porter 7. '+porterReport()+' '+porterStatus()+'. '+(usingPad()?'A':'Enter')+' for '+rollActions[rollPrimary()]+'.')
  return
 }
 let line='Roll Call. '+m.crew+'. '+n+' of 3 stops. '
 if(n===3)line+='Home. '+m.slip+' '+(usingPad()?'A':'Enter')+' for '+rollActions[rollPrimary()]+'.'
 else{
  line+=m.brief+' '
  if(yard.tier>=0)line+='Tracking paused during a tournament. '+(usingPad()?'A':'Enter')+' to resume cup.'
  else{
   const job=m.jobs[n]
   line+='Job '+(job+1)+'. '+g.jobs[job].goal+'. $'+g.jobs[job].target+'. '
   line+=usingPad()?'A to launch.':'Enter to launch.'
   if(yard.dispatch.active===i)line+=usingPad()?' X to park.':' P to park.'
  }
 }
 ann(line+(usingPad()?' D-pad to select a crew. B for yard.':' Arrows to select a crew. Escape for yard.'))
}
function openRoll(crew=yard.dispatch.active){
 if(!street||shape||!rollReady())return
 halt();focus='';shape='roll';noticeEnd=0
 rollCrew=crew>=0?crew:yard.crews_home()===6?6:yard.dispatch.legs.findIndex(n=>n<3)
 rollListen();crewCall(rollCrew<6?'roll'+rollCrew:'radio')
}
function rollMove(k){
 const i=rollCrew
 const all=yard.crews_home()===6
 if(k==='up'||k==='down'){
  if(i===6)return k==='up'?'crew4':'crew1'
  if(all&&i>=3&&k==='down')return 'crew6'
  return 'crew'+((i+3)%6)
 }
 if(all)return 'crew'+((i+(k==='prev'||k==='left'?6:1))%7)
 if(k==='left'||k==='right')return 'crew'+(i-i%3+(i+(k==='left'?2:1))%3)
 return 'crew'+((i+(k==='prev'?5:1))%6)
}
function rollPrimary(){
 if(rollCrew===6&&porterReturned())return 'rollReunion'
 if(rollCrew===6)return yard.line.stage<3?'rollTin':!yard.relay_unlocked()?'rollPatch':'rollPlatform'
 if(yard.dispatch.legs[rollCrew]===3)return yard.crews_home()===6?'rollClue':'rollOther'
 return yard.tier>=0?'rollCup':'rollRun'
}
function rollPark(){
 return yard.tier<0&&yard.dispatch.active===rollCrew?'rollPark'+rollCrew:''
}
function rollKey(k,shift){
 const id=/^[1-7]$/.test(k)?'crew'+(+k-1):k.startsWith('arrow')?rollMove(k.slice(5)):
  k==='tab'?rollMove(shift?'prev':'next'):({r:'rollBack',l:'rollBack',escape:'rollBack',m:'audio',
   p:rollPark(),enter:rollPrimary(),' ':rollPrimary()})[k]
 if(id)act(id)
}
function rollAction(id){
 if(id==='rollBack'){home();return}
 if(!rollReady())return
 if(id==='rollOther'&&id===rollPrimary()){
  for(let j=1;j<6;j++){
   const i=(rollCrew+j)%6
   if(yard.dispatch.legs[i]<3){id='crew'+i;break}
  }
 }
 if(id==='rollClue'&&id===rollPrimary())id='crew6'
 if(/^seal[0-5]$/.test(id))id='crew'+id[4]
 if(id==='crew6'&&yard.crews_home()!==6)return
 if(/^crew[0-6]$/.test(id)){
  if(rollCrew===+id[4])return
  rollCrew=+id[4];crewCall(rollCrew<6?'roll'+rollCrew:'radio');rollListen()
 }else if(['rollTin','rollPatch','rollPlatform','rollReunion'].includes(id)&&id===rollPrimary()){
  shape=''
  if(id==='rollTin')openLine()
  else if(id==='rollPlatform')openTerminus()
  else if(id==='rollReunion'){if(openTerminus(2))openReunion()}
  else openFreight()
 }else if(id==='rollCup'&&id===rollPrimary())openGarage()
 else if(id===rollPark()&&yard.park_trip(rollCrew)){
  save();fx('toggle');ann(yard.manifests[rollCrew].crew+' parked. All completed stops kept.')
 }else if(id==='rollRun'&&id===rollPrimary()){
  if(yard.dispatch.active!==rollCrew&&!yard.start_trip(rollCrew))return
  const job=yard.trip_job()
  if(job>=0)go(job)
 }
}
function rollSeal(i,x,y,d){
 const lit=i===6?porterReturned():yard.dispatch.legs[i]===3
 ctx.drawImage(art.crew_seals,i*88,lit?88:0,88,88,x-d/2,y-d/2,d,d)
}
function rollDock(){
 const [x,y,bw,bh]=mobile?[30,283,438,110]:[26,126,287,76]
 const {active}=yard.dispatch,job=yard.trip_job(),count=yard.crews_home()
 const ink=active>=0?G:C,left=x+bh+10
 rect(x,y+4,bw,bh,K,null,0,8)
 rect(x,y,bw,bh,focus==='roll'?'#234159':'#09192cf6',focus==='roll'?W:ink,2,8)
 rollSeal(active>=0?active:count===6?6:Math.max(0,yard.dispatch.legs.findIndex(n=>n<3)),x+bh*.55,y+bh/2,bh*.92)
 big((mobile||usingPad()?'':'R   /   ')+'ROLL CALL',left,y+bh*.29,mobile?35:23,ink)
 const text=job>=0?yard.manifests[active].crew.toUpperCase()+'   /   '+num(job+1):rollTotal()
 big(text,left,y+bh*.7,mobile?38:27,W,'left',bw-bh-21)
 zone('roll',x,y,bw,bh)
}
function rollPortrait(i,x,y,n){
 ctx.drawImage(art[i===6?'porter':'crew'+i],x,y,n,n)
 if(i<6&&yard.dispatch.legs[i]===3)ctx.drawImage(art.crew_home,i%3*256,Math.floor(i/3)*256,256,256,x,y,n,n)
}
function rollRadio(i,x,y,width){
 const s=width/384
 ctx.save();ctx.translate(x,y);ctx.scale(s,s)
 rect(32,32,256,256,grad(32,288,'#102040','#55c9d7'))
 rollPortrait(i,32,32,256)
 ctx.drawImage(art.marr_radio,0,0)
 ctx.restore()
}
function rollCard(i){
 const x=88+i%3*271,y=225+Math.floor(i/3)*222,id='crew'+i
 const n=yard.dispatch.legs[i],here=rollCrew===i,tracked=yard.dispatch.active===i
 ctx.drawImage(art.dispatch_card,here?232:0,0,232,206,x,y,232,206)
 ctx.globalAlpha=here||n===3?1:.81
 rollPortrait(i,x+59,y+22,114)
 ctx.globalAlpha=1
 big(yard.manifests[i].crew.toUpperCase(),x+116,y+153,28,here?G:W,'center',196)
 for(let j=0;j<n;j++)rect(x+60+j*40,y+174,32,10,n===3?C:G)
 dot(x+37,y+48,19,K,here?G:S,2)
 big(String(i+1),x+37,y+48,25,W,'center')
 if(tracked||n===3){
  dot(x+192,y+48,21,K,n===3?C:G,2)
  const u=x+192,v=y+48
  if(n===3)path([u-11,v-1,u-3,v+7,u+11,v-8],null,C,6)
  else path([u-6,v-11,u+11,v,u-6,v+11],G)
 }
 if(focus===id||focus==='seal'+i)rect(x+3,y+12,226,189,null,W,3,16)
 zone(id,x,y,232,206)
}
function rollStops(i,x,y,width,height){
 const n=yard.dispatch.legs[i],wide=width>700,step=(width+12)/3
 yard.manifests[i].jobs.forEach((job,j)=>{
  const left=x+j*step,bw=step-12,mid=left+bw/2,done=j<n,live=j===n
  const ink=done?C:live?G:S
  rect(left,y,bw,height,live?'#49351d':done?'#0a363c':'#10233b',live?G:done?C:'#476681',live?4:2,8)
  const z=wide?(mobile?37:32):24
  if(done){
   const u=mid-z*.62,v=y+height*.31
   path([u-z*.3,v,u-z*.11,v+z*.2,u+z*.26,v-z*.23],null,C,z*.15)
  }
  big((done?'':'JOB  ')+num(job+1),mid+(done?z*.34:0),y+height*.3,z,ink,'center',bw-10)
  big(rollGoal(job).toUpperCase(),mid,y+height*.7,z,done?C:W,'center',bw-10)
 })
}
function porterStatus(){
 return yard.line.stage<3?'Restore Foreman Tin at the sorting line':
  !yard.relay_unlocked()?'Follow Patch’s signal to unlock the relay':porterReturned()?'Meet Nell and Porter on the platform':'Tin found the platform'
}
function porterPanel(x,y,width,height){
 const step=(width+12)/2
 for(const [j,name] of ['TIN','RELAY'].entries()){
  const left=x+j*step,bw=step-12,mid=left+bw/2
  const ok=j?yard.relay_unlocked():yard.line.stage===3,ink=ok?C:G
  rect(left,y,bw,height,ok?'#0a363c':'#49351d',ink,2,8)
  big(name,mid,y+height*.3,mobile?35:23,W,'center')
  big(ok?'READY':j?'OFFLINE':yard.line.stage+' / 3',mid,y+height*.7,mobile?38:26,ink,'center')
 }
}
function rollReadout(){
 const m=mobile,i=rollCrew,manifest=yard.manifests[i],n=yard.dispatch.legs[i],done=n===3
 const {active}=yard.dispatch,other=active>=0&&active!==i
 const clue=i===6
 const [stamp,copy]=clue?['CAR 7   /   '+(porterReturned()?'RETURNED':'SEALED'),porterReport()]:done?manifest.slip.split('  /  '):[
  yard.tier>=0?'CUP IN PROGRESS':active===i?'TRACKING    /    '+n+' OF 3':n?'PARKED    /    '+n+' OF 3':'INCOMING',manifest.brief]
 const tall=m?h-1430:0,sz=m?285+tall*.19:270
 const left=m?sz+50:948,room=w-left-24,cx=left+room/2
 if(m)rect(0,800,w,h-800,grad(800,h,'#16334c','#07182c'))
 rollRadio(i,m?22:1008,m?821+tall*.09:120,sz)
 const top=m?855+tall*.1:374
 big(clue?'PORTER 7':manifest.crew.toUpperCase(),cx,top,m?54:45,W,'center',room)
 big(stamp,cx,top+(m?61:43),m?35:25,done?C:G,'center',room)
 wrap(copy,cx,top+(m?119:85),room-16,m?32:20,m?39:25,W)
 const y=m?1090+tall*.34:548,dh=m?112+tall*.09:76
 if(clue)porterPanel(m?29:952,y,m?902:374,dh)
 else rollStops(i,m?29:952,y,m?902:374,dh)
 const action=rollPrimary(),key=usingPad()||m?'':'ENTER   '
 const caption=action==='rollRun'?(active===i?'CONTINUE':n?'RESUME':other?'SWITCH':'START')+'    /    JOB '+num(manifest.jobs[n]+1):
  rollActions[action].toUpperCase()
 const hint=clue?porterStatus()+'.':done?(yard.crews_home()===6?'Porter 7 is calling.':'Payroll slip recovered.'):
  yard.tier>=0?'Finish the cup to track a crew.':other?'Switch crews. Keep completed stops.':
   active===i?'Park to pause. Keep every stop.':'Win the three jobs in order.'
 const baseline=m?h-91:733
 if(m&&tall>180){
  const at=(y+dh+baseline-145)*.5
  big(clue?'LAST FREIGHT':done?'PAYROLL   /   '+(porterReturned()?'7 OF 7':yard.crews_home()+' OF 6'):g.jobs[manifest.jobs[n]].name.toUpperCase(),480,at-28,51,done?C:G,'center',858)
  if(!done&&!clue){
   const job=g.jobs[manifest.jobs[n]]
   label(job.goal+' and bank $'+job.target+'.',480,at+31,37,W,'center','Ui',888)
  }
 }
 label(hint,m?480:1139,m?baseline-112:658,m?35:20,S,'center','Ui',m?900:390)
 button(action,m?28:945,baseline-(m?60:41),m?904:390,m?120:82,key+caption,done?C:G,m?47:31)
}
function rollDraw(){
 rollHover=focus
 const m=mobile
 rect(0,0,w,96,grad(0,96,'#193755','#07192d'))
 stripe(18,19,29,58,G,9)
 big('ROLL CALL',64,47,m?53:55,W)
 big(rollTotal(),m?385:392,48,m?36:35,C,'center',156)
 if(!m)label(porterReturned()?'All seven crews are home.':yard.crews_home()===6?'Six crews home. One car still sealed.':'Bring each crew home in three jobs.',668,49,22,S,'center','Ui',358)
 tool('audio',w-483,12,72)
 const park=rollPark()
 if(park)button(park,w-399,11,179,74,m?'PARK':'P    PARK',B,m?36:31)
 button('rollBack',w-203,11,175,74,m?'YARD':'ESC   YARD',B,m?36:31)
 ctx.drawImage(art.dispatch,0,96)
 for(let i=0;i<6;i++)rollCard(i)
 for(let i=0;i<7;i++){
  const x=139+112*i
  rollSeal(i,x,728,72)
  if(i<6)zone('seal'+i,x-45,683,90,90)
 }
 if(yard.crews_home()===6){
  const hot=rollCrew===6||focus==='crew6'
  if(hot)rect(762,679,98,98,null,W,4,16)
  dot(867,693,18,K,G,2)
  big('7',867,693,25,G,'center')
  zone('crew6',753,670,134,116)
 }
 rollReadout()
}
function rollReceipt(r,middle,line){
 const m=yard.manifests[r.id],next=yard.trip_job()
 const title=m.crew.toUpperCase()+'    /    '+(r.returned?'HOME':r.leg+' OF 3 STOPS')
 middle(title,72,54,r.returned?C:G)
 line(settled,135,W,29)
 rollRadio(r.id,39,181,300)
 const [tag,desc]=r.returned?m.slip.split('  /  '):[
  g.jobs[next].name.toUpperCase(),g.jobs[next].goal+' and bank $'+g.jobs[next].target+'.']
 big(r.returned?'PAYROLL SLIP    /    '+yard.crews_home()+' OF 6':'NEXT   /   JOB '+num(next+1),596,227,31,C,'center')
 big(tag,596,283,45,G,'center',505)
 wrap(desc,596,341,493,29,35,W)
 rollStops(r.id,37,467,826,103)
 if(!yard.fresh.length)middle(yard.crews_home()+' / 6 HOME     •     YARD   $'+yard.cash,615,31,S)
}
