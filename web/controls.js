// Local input preferences, edited in an isolated screen. Only Apply publishes
// the working copy. The screen never issues a gameplay command or file action.
const keymap=new ControlMap()
const controlDesk={hover:null,pad:false,draft:null,choice:'',capture:null,note:'',warning:false,held:new Set()}
const controlGroups=()=>controlDesk.pad?['rig','ring','ok']:['cut','fight','pick']
const controlRows=()=>controlGroups().flatMap(g=>ControlMap.names[g].map((_,i)=>'bind-'+g+'-'+i))
function controlNote(text,warning=false){
 controlDesk.note=text;controlDesk.warning=warning
 ann(text)
}
function openControls(){
 if(shape!=='office'||office.pending||office.tab!=='options')return
 cancelCopy();halt();shape='controls';yardFocus='';focus=''
 Object.assign(controlDesk,{pad:usingPad(),capture:null,draft:ControlMap.copy(keymap.live)})
 controlDesk.choice=controlRows()[0]
 if(keymap.damaged)controlNote('Could not read local controls. Using defaults.',true)
 else{
  controlDesk.note='';controlDesk.warning=false
  ann('Controls. '+(controlDesk.pad?'Gamepad.':'Keyboard.')+' Choose a row to change it. Apply saves on this device only.')
 }
 fx('toggle')
}
function leaveControls(apply){
 if(apply&&!keymap.apply(controlDesk.draft)){
  controlNote('Could not save. Check browser storage or cancel to keep previous controls.',true)
  return
 }
 controlDesk.draft=null;controlDesk.capture=null
 shape='office';officeOptions();yardFocus='controls'
 if(apply)officeMessage('Controls saved on this device.')
 else ann('Changes cancelled. Back in Options.')
 fx('toggle')
}
function controlCancel(){
 if(!controlDesk.capture)return
 controlDesk.capture=null;controlDesk.note='';controlDesk.warning=false
 ann('Assignment cancelled.');fx('toggle')
}
function controlAssign(value){
 const c=controlDesk,a=c.capture
 const {error,message}=ControlMap.bind(c.draft,a.group,a.i,value)
 if(error){controlNote(error,true);return}
 c.capture=null;controlNote(message);fx('toggle')
}
function controlAction(id){
 const c=controlDesk
 if(c.capture){
  if(id==='cancelControls')controlCancel()
  else if(id==='clearControl'&&c.capture.optional)controlAssign(-1)
  else if(id.startsWith('input-'))controlAssign(id.slice(6))
  return
 }
 if(id==='applyControls'||id==='cancelControls'){leaveControls(id==='applyControls');return}
 c.note='';c.warning=false
 if(id==='keyboardControls'||id==='padControls'){
  c.pad=id==='padControls';c.choice=controlRows()[0]
  ann((c.pad?'Gamepad':'Keyboard')+'. Select a control.')
 }else if(controlRows().includes(id)){
  const [,group,index]=id.split('-'),i=+index
  c.choice=id
  c.capture={group,i,optional:ControlMap.defaults[group][i]===-1}
  ann('Assign '+ControlMap.names[group][i]+'. Press one '+(c.pad?'gamepad button':'key')+' or tap a choice. Escape or pad B cancels.')
 }else if(['defaultControls','leftHand','rightHand'].includes(id)){
  const reset=id==='defaultControls'
  if(!reset&&c.pad)return
  const preset=reset?ControlMap.defaults:id==='leftHand'?ControlMap.left:ControlMap.right
  for(const group of controlGroups())c.draft[group]=preset[group].slice()
  c.choice='applyControls'
  controlNote(reset?'Default '+(c.pad?'gamepad':'keyboard')+' restored. Apply to save.':
   (id==='leftHand'?'Left':'Right')+' hand preset ready. Apply to save.')
 }
 fx('toggle')
}
function controlMove(key,reverse){
 const current=buttons.find(b=>b.id===controlDesk.choice)||buttons[0]
 let next
 if(key==='tab')next=buttons[(buttons.indexOf(current)+(reverse?-1:1)+buttons.length)%buttons.length]
 else{
  const vertical=key==='up'||key==='down',dir=key==='up'||key==='left'?-1:1
  const midX=b=>b.x+b.w/2,midY=b=>b.y+b.h/2
  let best=Infinity
  for(const b of buttons){
   const x=midX(b)-midX(current),y=midY(b)-midY(current)
   const along=dir*(vertical?y:x),score=along+3*Math.abs(vertical?x:y)
   if(along>2&&score<best){next=b;best=score}
  }
 }
 if(!next)return
 controlDesk.choice=next.id;focus=''
 ann(next.spoken+'. '+(usingPad()?'A':'Enter')+' to choose.');draw()
}
function controlInput(key,fromPad=false,event=null){
 const c=controlDesk
 if(key==='escape'||fromPad&&(key==='B'||key==='VIEW')){act('cancelControls');return}
 if(c.capture){
  if(c.capture.optional&&(!fromPad&&key==='delete'||fromPad&&c.pad&&key==='X')){act('clearControl');return}
  if(c.pad!==fromPad)controlNote('Waiting for a '+(c.pad?'gamepad button':'keyboard key')+'. Escape or pad B cancels.',true)
  else if(!fromPad&&(event.shiftKey||event.ctrlKey||event.altKey||event.metaKey))controlNote('Use a single key without modifiers.',true)
  else controlAssign(fromPad?key:ControlMap.token(event))
  draw();return
 }
 if(fromPad)key=({A:'enter',LB:'pageup',RB:'pagedown',LEFT:'left',RIGHT:'right',UP:'up',DOWN:'down'})[key]
 else key=key.replace(/^arrow/,'')
 if(key==='enter'||key===' ')act(c.choice)
 else if(key==='pageup'||key==='pagedown')act(key==='pageup'?'keyboardControls':'padControls')
 else if(['tab','left','right','up','down'].includes(key))controlMove(key,event?.shiftKey)
}
function controlInterrupted(){
 controlDesk.held.clear()
 if(shape==='controls'&&controlDesk.capture){controlCancel();draw()}
}
// The extra shortcut may focus/confirm a safe visible destination. Never alias
// Enter globally: purchases, selling, imports and cup withdrawal are excluded.
function controlConfirmable(){
 return ['help','guide','receipt','miss','rushResult'].includes(shape)||shape==='yard'&&tab==='jobs'||
  shape==='arena'&&(ringPanel==='pause'||ringPanel==='result')
}
function extraConfirm(selection=''){
 const all=buttons.map(b=>b.id)
 const action=selection||yardFocus
 if(action&&all.includes(action)){act(action);return}
 const primary=['resume','railLeave','proceed','next','again','retryTrial','rematch','claim','back']
 if(shape==='arena'&&pit.cup===3&&ringPanel==='result'&&!pit.won)primary.unshift('railRetry')
 yardFocus=shape==='yard'?all.find(id=>/^job\d+$/.test(id)):primary.find(id=>all.includes(id))
 if(!yardFocus)yardFocus=''
 ann(yardFocus?'Action selected. Press again to confirm.':'Choose an action first.')
 draw()
}
function controlKey(event){
 const held=controlDesk.held,id=event.code||event.key
 if(held.has(id)){event.preventDefault();return true}
 if(shape==='controls'){
  event.preventDefault()
  if(!event.repeat){
   held.add(id)
   if(controlDesk.capture||!(event.altKey||event.ctrlKey||event.metaKey))controlInput(event.key.toLowerCase(),false,event)
  }
  return true
 }
 if(event.altKey||event.ctrlKey||event.metaKey||event.repeat)return false
 const name=ControlMap.token(event)
 if(name===keymap.live.pick[0]&&controlConfirmable()){
  event.preventDefault();extraConfirm();return true
 }
 const group=shape==='arena'&&!ringPanel?'fight':!shape&&!street&&!over?'cut':''
 if(!group)return false
 const row=keymap.live[group]
 let i=row.indexOf(name)
 // Retain the browser's numpad aliases until the player edits this group.
 if(i<0&&/^N\d$/.test(name)&&!keymap.changed(group))i=row.indexOf(name[1])
 if(i>=0){
  event.preventDefault()
  if(group==='fight')act(i===4?'aim'+(pit.target%3+1):'attack'+i)
  else act(i<6?'cut'+i:['flip0','flip1','left','right'][i-6])
  return true
 }
 if(ControlMap.defaults[group].includes(name)||/^N\d$/.test(name)){
  event.preventDefault();return true
 }
 return false
}
function controlHint(tag,fallback){
 if(!keymap.changed('cut'))return fallback
 const row=keymap.live.cut
 if(tag==='motor')return 'Cut the motor with '+row[3]+'. Pull left with '+row[8]+'.'
 if(tag==='hunt')return 'Cut '+row[1]+', then '+row[4]+'. Bank the exposed motor.'
 return fallback
}

// Long phone screens grow the actual hit targets. Touch can select any valid
// key or pad position without opening a system text field or requiring a pad.
function controlsDraw(){
 controlDesk.hover=focus
 const m=mobile,c=controlDesk,a=c.capture,e=m?h-1430:0
 const [left,right,extra]=controlGroups(),edge=m?23:87,wide=w-edge*2
 const aqua='#55e5d9',edgeInk='#37607a',col=(wide-(m?18:32))/2,x2=w-edge-col
 const bottom=h-(m?135:118),preset=bottom-(m?110:0)
 rect(0,0,w,h,grad(0,h,'#133452','#071424','#061120'))
 stripe(0,0,w,9,G,9)
 rect(0,m?131:109,w,3,edgeInk)
 const card=(id,x,y,bw,bh,txt,color=B,z=m?41:29)=>{
  button(id,x,y,bw,bh,txt,color,z)
  buttons.at(-1).spoken=txt
  if(!a&&id===c.choice)rect(x-4,y-4,bw+8,bh+8,null,W,3,8)
 }
 const desc=(title,x,y,bw=col)=>{
  big(title,x,y,m?38:28,C,'left',bw-7)
  const end=x+Math.min(bw,ctx.measureText(title).width+20)
  if(x+bw-end>14)rect(end,y-1,x+bw-end,2,edgeInk)
 }
 const note=(defaultText,yy)=>{
  const s=c.note||defaultText,ink=c.warning?G:W
  if(m)wrap(s,w/2,yy-13,wide-26,32,39,ink)
  else label(s,w/2,yy,23,ink,'center','Ui',wide-10)
 }
 const headerY=m?70:62
 stripe(edge,headerY-(m?32:28),22,m?65:57,G,7)
 big(a?'ASSIGN':'CONTROLS',edge+36,headerY,m?63:57,W)
 if(!m)big('THIS DEVICE',edge+331,headerY,25,G)
 if(a){
  const {group,i,optional}=a,row=c.draft[group],old=row[i],title=ControlMap.names[group][i]
  const question=c.pad?'Press a pad button or tap below.':'Press a key or tap below.'
  big(c.pad?'GAMEPAD':'KEYBOARD',w-edge,headerY,m?41:32,C,'right')
  big(title.toUpperCase(),w/2,m?225:180,m?72:62,W,'center',wide-22)
  label(question,w/2,m?297:244,m?35:26,C,'center','Ui',wide-24)
  const keys=(c.pad?ControlMap.pad:ControlMap.keys).filter(key=>ControlMap.allowed(group,i,key))
  const columns=c.pad?Math.min(m?3:5,keys.length):m?8:10,rows=Math.ceil(keys.length/columns)
  const gap=m?11:12,top=m?373:293,available=bottom-top-(m?200:107)
  const bw=(wide-(columns-1)*gap)/columns,bh=Math.min(c.pad?(m?169:117):m?142:68,(available-(rows-1)*gap)/rows)
  const y0=top+(available-rows*bh-(rows-1)*gap)*.5
  keys.forEach((key,k)=>{
   const y=y0+Math.floor(k/columns)*(bh+gap),n=Math.min(columns,keys.length-Math.floor(k/columns)*columns)
   const x=edge+(k%columns+(columns-n)/2)*(bw+gap)
   const previous=row.indexOf(key),here=key===old,used=previous>=0&&!here
   const locked=used&&!ControlMap.allowed(group,previous,old)
   const fill=here?C:used&&!locked?G:B,dx=x+(m?13:11),dy=y+(m?12:10)
   card('input-'+key,x,y,bw,bh,key,fill,m?46:33)
   if(here)path([dx-4,dy,dx+2,dy+6,dx+13,dy-4],null,K,3)
   else if(locked){
    rect(dx-2,dy+3,15,11,S,null,0,2);rect(dx,dy-4,11,12,null,S,3,5)
   }else if(used){
    path([dx-3,dy,dx+15,dy,dx+9,dy-5],null,K,3)
    path([dx+15,dy+8,dx-3,dy+8,dx+3,dy+13],null,K,3)
   }
   if(c.pad&&previous>=0&&bh>90)label(ControlMap.names[group][previous],x+bw/2,y+bh*.8,m?28:17,fill===B?S:K,'center','Ui',bw-18)
  })
  note(group==='ring'&&old===-1?'Change a locked button’s assignment first.':'The check shows your current key. Arrows swap actions.',bottom-(m?92:57))
  card('cancelControls',edge,bottom,optional?col:wide,m?108:84,'CANCEL')
  if(optional)card('clearControl',x2,bottom,col,m?108:84,(m?'':c.pad?'X    ':'DEL    ')+'CLEAR',G)
  return
 }
 const tabW=m?259:251
 card('keyboardControls',w-edge-2*tabW-14,m?25:27,tabW,m?88:68,'KEYBOARD',c.pad?B:C)
 card('padControls',w-edge-tabW,m?25:27,tabW,m?88:68,'GAMEPAD',c.pad?C:B)
 const start=m?215:169,step=m?85+e*.078:44.3,bh=step-(m?9:6)
 const rowY=i=>start+i*step
 desc('SALVAGE',edge,start-(m?40:31));desc('PIT KINGS',x2,start-(m?40:31))
 function binding(group,i,x,y){
  const id='bind-'+group+'-'+i,choice=id===c.choice,key=c.draft[group][i]
  const name=ControlMap.names[group][i],value=key===-1?'—':key,ink=key===keymap.live[group][i]?aqua:G
  const cw=m?112:139,mid=y+bh/2
  rect(x,y,col,bh,choice?'#25506b':focus===id?'#234764':'#142e47',choice?W:null,choice?3:0,7)
  if(key!==keymap.live[group][i])rect(x+4,y+6,5,bh-12,G)
  label(name,x+(m?16:22),mid,m?33:22,W,'left','Ui',col-cw-37)
  rect(x+col-cw-5,y+4,cw,bh-8,choice?G:'#061527',null,0,5)
  big(value,x+col-cw/2-5,mid,m?38:24,choice?K:ink,'center',cw-13)
  zone(id,x,y,col,bh);buttons.at(-1).spoken=name+', '+(key===-1?'unset':key)
 }
 for(const [group,x] of [[left,edge],[right,x2]]){
  ControlMap.names[group].forEach((_,i)=>binding(group,i,x,rowY(i)))
 }
 desc('PAUSE   /   RESULTS   /   JOBS',x2,rowY(6.79))
 binding(extra,0,x2,rowY(7.3))
 const hint=(s,x,i)=>label(s,x,rowY(i),m?30:20,S,'left','Ui',col-12)
 hint('Select first. '+(c.pad?'A':'Enter')+' still confirms.',x2,8.82)
 if(c.pad){
  desc('PAD POSITIONS',edge,rowY(7.6))
  hint('A bottom   ·   Y top   ·   B right',edge,8.34)
  hint('LB / RB shoulders',edge,9.03)
  hint('L3 / R3 stick clicks',edge,9.66)
  hint('Start still pauses.',x2,9.55)
 }else{
  hint('N0–N9 use the number pad.',x2,5.49)
  hint('SPC means Space.',x2,6.06)
  hint('Esc or pad B cancels.',x2,9.55)
 }
 const line=rowY(10)+7
 rect(edge,line,wide,2,edgeInk)
 const tip=m?'Tap a row, then choose a control. Gold marks edits.':
  c.pad?'Move with the D-pad. A changes a control. LB and RB switch tabs.':'Choose a row with arrows and Enter. Page Up or Page Down switches tabs. Gold marks edits.'
 note(tip,(line+preset)*.5)
 if(m){
  const third=(wide-28)/3
  card('defaultControls',edge,preset,c.pad?wide:third,93,'DEFAULTS')
  if(!c.pad){
   card('leftHand',edge+third+14,preset,third,93,'LEFT HAND')
   card('rightHand',edge+2*third+28,preset,third,93,'RIGHT HAND')
  }
  card('cancelControls',edge,bottom,col,108,'CANCEL')
  card('applyControls',x2,bottom,col,108,'APPLY',G)
 }else{
  const gap=17,width=(wide-4*gap)/5
  card('cancelControls',edge,bottom,width,79,'CANCEL')
  card('defaultControls',edge+width+gap,bottom,width,79,'DEFAULTS')
  if(c.pad)label('Left, right and A always select a move.',w/2+(width+gap)/2,bottom+40,21,S,'center','Ui',width*2-10)
  else{
   card('leftHand',edge+2*(width+gap),bottom,width,79,'LEFT HAND')
   card('rightHand',edge+3*(width+gap),bottom,width,79,'RIGHT HAND')
  }
  card('applyControls',w-edge-width,bottom,width,79,'APPLY',G)
 }
}
