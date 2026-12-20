// One settled delivery is displayed on first entry. Opening a screen,
// routing a gate or replaying the animation never creates materials.
let lineDesk={}
const lineAmount=(n,i)=>n+(i?' winding':' plate')+(n===1?'':'s')
const lineSocket=i=>[i%4,i>>2]
const lineName=i=>familyName(i>>2)+' '+slots[i%4]
const lineExtra=()=>mobile?Math.max(0,h-1430):0
const lineBand=()=>lineExtra()>=300?208:0
const lineModes=['off','balance','project','part']
const linePlans=()=>Array.from({length:28},(_,i)=>i).filter(i=>!yard.rack[i%4][i>>2])
function lineSuggest(){
 let best=0,weight=Infinity
 for(const i of linePlans()){
  const q=yard.recipe(...lineSocket(i))
  let score=Math.max(0,q.plate-yard.line.stock[0])+Math.max(0,q.winding-yard.line.stock[1])
  if(q.reason==='cash')score+=40
  if(!['cash','ready','stock'].includes(q.reason))score+=100
  score=score*5-yard.rack.filter(row=>row[i>>2]).length
  if(score<weight){best=i;weight=score}
 }
 return best
}
function lineReport(){
 const [p,w]=yard.line.stock,[a,b]=yard.gate_preview()
 const names=['plates','windings'],d=lineDesk.delivery
 return (d?.full?d.full+' lost to full bins. ':'')+lineAmount(p,0)+', '+lineAmount(w,1)+'. '+
  (yard.foreman.mode==='off'?'Manual. ':'Auto. Next predicted destinations. ')+
  'Claws to '+names[a]+', heads to '+names[b]+'.'
}
function openLine(){
 if(!street||!['','build'].includes(shape)||yard.pending!==-1)return
 halt()
 if(!yard.expansion){
  enterStation(3);notice='Build the conveyor to open your sorting line.';noticeEnd=clock+4;ann(notice);return
 }
 shape='line';noticeEnd=0
 lineDesk={page:'workshop',selection:lineSuggest(),cursor:-1,focus:-1,ticket:null,ignoreSpend:0,ignoreConfirm:0,
  tip:'',tipEnd:0,elapsed:0,pressed:9,gateTime:[3,3],previousDrop:-1,
  delivery:yard.delivery?.gain?yard.delivery:null}
 yard.delivery={}
 fx('toggle')
 ann('Sorting line. '+lineReport()+' 1 changes claws. 2 changes heads. X opens blueprints. Y repairs Tin. Escape returns to the yard.')
}
function lineBusy(){
 const d=lineDesk
 return d.pressed<2.1||Math.min(...d.gateTime)<1.5||!!(d.delivery&&d.elapsed<.9+.24*d.delivery.path.length)
}
function lineTick(dt){
 if(document.hidden)return false
 const d=lineDesk
 const moving=!reduced&&(d.pressed<.24||Math.min(...d.gateTime)<.56||d.delivery&&d.elapsed<=.24*(d.delivery.path.length+1))
 const clears=d.tipEnd>clock-dt&&d.tipEnd<=clock||d.delivery&&d.elapsed<9&&d.elapsed+dt>=9||saveRecovered&&clock-dt<9&&clock>=9
 d.elapsed+=dt;d.pressed+=dt
 for(let i=0;i<2;i++)d.gateTime[i]+=dt
 if(d.delivery){
  const path=d.delivery.path,drop=Math.min(path.length-1,Math.floor(d.elapsed/.24)-1)
  if(drop>d.previousDrop){
   d.previousDrop=drop
   if(d.page==='workshop')fx(path[drop]===-1?'binfull':['dropplate','dropcoil'][path[drop]])
  }
 }
 setLineBusy(lineBusy())
 return moving||clears||d.hover!==focus||d.dirty
}
function lineReason(reason,project=false){
 const note={locked:'Finish your cup first.',model:'Collect 2 in this family.',owned:'Already in the garage.',
  boss:'Beat '+pit.families[lineDesk.selection>>2]+'.',smelter:'Build the smelter.',airship:'Build the airship.',cash:'Earn more cash.'}
 return note[reason]||(project?['Fit a new spine.','Unlock auto sorting.','Get Tin on the lift.'][yard.line.stage]:
  reason==='ready'?'Send to garage.':'Route more scrap.')
}
function lineHint(msg){
 lineDesk.tip=msg;lineDesk.tipEnd=clock+3.5
 ann(msg);fx('toggle')
}
function lineGate(row,to){
 const d=lineDesk
 // An intentional gate choice ends the selector repeat. Taps on the
 // covered action keep their independent double-tap protection.
 d.ignoreConfirm=0
 d.focus=row
 if(yard.tier!==-1)return lineHint('Finish your tournament to change the line.')
 if(yard.set_gate(row,to)){
  d.gateTime[row]=0
  save();fx(['gateplate','gatecoil'][to]);d.tipEnd=0
  ann(lineReport())
 }
}
function lineDescribe(){
 const i=lineDesk.selection,q=yard.recipe(...lineSocket(i))
 ann(lineName(i)+'. '+q.plate+' plates, '+q.winding+' windings and $'+q.cost+'. '+lineReason(q.reason))
}
function lineBrowse(dir){
 const list=linePlans(),d=lineDesk,index=list.indexOf(d.selection)
 if(!list.length)return
 d.selection=list[index===-1?0:(index+dir+list.length)%list.length]
 d.focus=3
 fx('toggle');lineDescribe()
}
function lineReturn(confirmed=false){
 const d=lineDesk
 if(d.page==='catalogue'||d.page==='priority')d.ignoreSpend=performance.now()+400
 // A quick second A / Enter after selecting a blueprint or a priority
 // would otherwise authorize Fabricate on the newly revealed screen.
 d.ignoreConfirm=confirmed?d.ignoreSpend:0
 if(d.page==='receipt'&&!d.ticket.project)d.selection=lineSuggest()
 d.page='workshop';d.ticket=null;d.focus=-1;d.tipEnd=0;fx('toggle');ann(lineReport())
}
function lineAuto(i){
 const socket=lineSocket(lineDesk.selection)
 if(yard.tier!==-1)return lineHint('Finish your tournament to change the line.')
 if(i===2&&yard.line.stage===3)return lineHint('Foreman Tin has all three repairs.')
 if(i===3){
  const q=yard.recipe(...socket)
  if(['model','owned','boss','smelter'].includes(q.reason))return lineHint(lineReason(q.reason))
 }
 if(yard.set_auto(lineModes[i],...(i===3?socket:[]))){
  save();lineDesk.gateTime=[0,0]
 }
 lineReturn(true)
}
function lineBuy(project){
 const d=lineDesk,slot=lineSocket(d.selection),q=project?yard.project_quote():yard.recipe(...slot)
 if(!q?.reason)return lineHint('Foreman Tin is on the clock.')
 if(!q.ready){
  if(q.reason==='stock'){
   const needs=[q.plate,q.winding].map((n,i)=>n-yard.line.stock[i]).map((n,i)=>n>0?lineAmount(n,i):'').filter(Boolean)
   return lineHint('Short by '+needs.join(' and ')+'.')
  }
  if(q.reason==='cash')return lineHint('Earn another $'+(q.cost-yard.cash)+'.')
  return lineHint(lineReason(q.reason,project))
 }
 if(!(project?yard.restore_stage(q.stage):yard.fabricate(...slot)))return
 save()
 d.page='receipt';d.ticket={...q,project};d.delivery=null;d.pressed=0;d.tipEnd=0
 fx(project&&yard.line.stage===3?'tinready':'stamp')
 ann((project?q.name+' restored.':lineName(d.selection)+' added to the garage.')+' '+lineReport())
}
function lineAction(id){
 const d=lineDesk
 if(id==='sortBack'){
  if(d.page==='workshop')home()
  else lineReturn()
 }else if(d.page==='catalogue'){
  if(/^socket([0-9]|1[0-9]|2[0-7])$/.test(id)){
   d.selection=Number(id.slice(6))
   lineReturn(true);d.focus=3;lineDescribe()
  }
 }else if(d.page==='priority'){
  if(/^choose[0-3]$/.test(id))lineAuto(Number(id.at(-1)))
 }else if(d.page==='receipt'){
  if(id==='sortAgain')lineReturn()
  if(id==='sortContinue'){
   if(d.ticket.project)home()
   else{
    openGarage()
    rackSlot=d.selection%4;inspect=d.selection>>2
    ann(lineName(d.selection)+' ready to fit. Your previous build is unchanged.')
   }
  }
 }else if(/^sortGate[0-5]$/.test(id)){
  const n=Number(id.at(-1)),row=Math.floor(n/3)
  lineGate(row,n%3===1?1-yard.gate_preview()[row]:Number(n%3===2))
 }else if(id==='makeSocket'||id==='buildTin')lineBuy(id==='buildTin')
 else if(id==='planPrev'||id==='planNext')lineBrowse(id==='planPrev'?-1:1)
 else if(id==='plans'){
  d.page='catalogue';d.cursor=d.selection;d.tipEnd=0
  fx('toggle');ann('Blueprints. '+(mobile?'Choose a slot with left and right and a family with up and down.':'Choose a family with left and right and a slot with up and down.')+' Enter to inspect.')
 }else if(id==='routeAuto'&&yard.line.stage>=2){
  d.page='priority';d.autoCursor=lineModes.indexOf(yard.foreman.mode);d.tipEnd=0
  fx('toggle');ann('Gate control. Manual, balance, finish Airlift or focus on '+lineName(d.selection)+'.')
 }
}
function lineKey(k,pressedAt=performance.now()){
 const d=lineDesk,ok=['enter',' '].includes(k)
 if(ok&&d.page==='workshop'&&pressedAt<d.ignoreConfirm)return
 if(['escape','f','l'].includes(k))return act('sortBack')
 if(k==='m')return act('audio')
 if(d.page==='catalogue'){
  if(ok)return act('socket'+d.cursor)
  if(k==='x')return act('sortBack')
  const previous=mobile?'arrowup':'arrowleft',next=mobile?'arrowdown':'arrowright'
  if(k===previous||k==='[')d.cursor=(d.cursor+24)%28
  else if(k===next||k===']')d.cursor=(d.cursor+4)%28
  else if(k.startsWith('arrow'))d.cursor=(d.cursor&~3)+(d.cursor+(['arrowup','arrowleft'].includes(k)?3:1))%4
  ann(lineName(d.cursor))
 }else if(d.page==='receipt'){
  if(ok)act('sortContinue')
 }else if(d.page==='priority'){
  if(k==='t')return act('sortBack')
  if(ok)return act('choose'+d.autoCursor)
  if(['arrowleft','arrowup','arrowright','arrowdown'].includes(k)){
   d.autoCursor=(d.autoCursor+(['arrowleft','arrowup'].includes(k)?3:1))%4
   ann(['Manual','Balance','Finish Airlift','Focus on '+lineName(d.selection)][d.autoCursor])
  }
 }else if(k==='enter')act('makeSocket')
 else if(ok)act(['sortGate1','sortGate4','buildTin','makeSocket'][d.focus]||'makeSocket')
 else if(['arrowup','arrowdown','tab'].includes(k)){
  d.focus=d.focus<0?(k==='arrowup'?1:0):(d.focus+(k==='arrowup'?3:1))%4
  ann(['Claws','Heads','Restore','Fabricate'][d.focus])
 }else if(['arrowleft','arrowright'].includes(k)&&[0,1].includes(d.focus)){
  act('sortGate'+(3*d.focus+(k==='arrowleft'?0:2)))
 }else{
  const cmd=({x:'plans',y:'buildTin',t:'routeAuto','1':'sortGate1','2':'sortGate4',arrowleft:'planPrev',arrowright:'planNext','[':'planPrev',']':'planNext'})[k]
  if(cmd)act(cmd)
 }
 draw()
}
