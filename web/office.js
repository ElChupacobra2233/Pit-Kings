// Yard journal, local preferences and the review step for portable saves.
// The staged file belongs to port.js. This view only keeps the display copy.
const office={tab:'journal',message:'',warning:false,pending:null}
function officeMessage(message,warning=false){
 if(shape!=='office')return
 office.message=message;office.warning=warning
 ann(message);draw()
}
function officeOptions(){
 office.tab='options';office.pending=null;office.message='';office.warning=false
 focus='';yardFocus='options'
}
function openOffice(){
 if(!street||shape||yard.pending>=0)return
 halt();shape='office';focus='';yardFocus='follow'
 office.tab='journal';office.pending=null;office.message='';office.warning=false
 const card=journalPage()
 ann('Journal. '+card.title+'. '+card.goal+' '+card.hint+' Enter to '+card.action+'. O opens Options. Escape returns to the yard.')
 fx('toggle')
}
function officePaint(y){
 const count=y.builds.filter(b=>b.fit).length
 return coats[y.paint].name+'   /   '+count+(count===1?' build':' builds')
}
function officeRecord(y){
 if(y.pending>=0)return 'Unclaimed relic'
 if(y.tier>=0)return pit.cups[y.tier].name+' / Bout '+(y.bout+1)
 const n=y.cups.reduce((a,b)=>a+b,0)
 return n===1?'1 cup won':n+' cups won'
}
function sortingSummary(y){
 if(!y.expansion)return ['Conveyor offline','']
 const a=y.foreman,gate=y.line.gates.map(i=>i?'winding':'plate')
 let routes='Claw to '+gate[0]+'   /   Head to '+gate[1]
 if(a.mode!=='off')routes='Auto   /   '+(a.mode==='part'?lineName(a.family*4+a.slot):a.mode==='project'?'Airlift':'Balance')
 return [lineAmount(y.line.stock[0],0)+'   ·   '+lineAmount(y.line.stock[1],1)+'   ·   Tin '+y.line.stage+'/3',routes]
}
function officeConfirm(incoming,source){
 if(shape!=='office'||office.tab!=='options'||office.pending)return
 office.pending={yard:incoming,source};focus='';yardFocus='keepCopy'
 const summary=y=>buildName(y)+', '+officePaint(y)+', $'+y.cash+', '+y.cleared.filter(Boolean).length+' jobs, '+y.rack.flat().filter(Boolean).length+' parts. '+officeRecord(y)+'. '+sortingSummary(y).join('. ')+'.'
 ann((source==='previous'?'Undo last import? ':'Replace your save? ')+
  'Current game. '+summary(yard)+' Incoming game. '+summary(incoming)+
  ' Enter keeps the current game. Right arrow selects replacement. Escape cancels.')
 draw()
}
function officeAction(id){
 if(office.pending){
  if(id==='keepCopy'){
   cancelCopy();officeOptions();officeMessage('Current game kept.');fx('toggle')
  }else if(id==='replaceCopy')commitCopy()
  return
 }
 if(id==='back'||id==='journal'||id==='options'||id==='follow'){
  cancelCopy()
  if(id==='follow'){
   if(office.tab==='journal')followLead()
  }else if(id==='options'){
   officeOptions();fx('toggle')
   ann(newerSave?storageWarning()+' Export copies this session only.':'Options. C opens Controls. M changes sound. F2 changes motion. Use arrows or Tab to choose Export, Import or a setting. Enter to confirm.')
  }else{
   shape='';halt()
   if(id==='journal')openOffice()
   else{fx('toggle');ann('Iron Valley. I opens the Journal.')}
  }
 }else if(office.tab==='options'){
  if(id==='controls')openControls()
  if(id==='exportCopy')exportCopy()
  if(id==='importCopy')importCopy()
  if(id==='undoImport'&&hasPrevious())previewPrevious()
 }
}
// Navigate only the visible buttons. Up and down preserve the nearest column.
// Moving the pointer clears yardFocus, so Enter never confirms a hover.
function officeKey(k,reverse){
 if(!office.pending&&office.tab==='journal'&&['f','k'].includes(k)){act('back');act(k==='f'?'sorting':'freight');return}
 const fallback=office.pending?'keepCopy':office.tab==='journal'?'follow':'options'
 const current=buttons.find(b=>b.id===yardFocus)||buttons.find(b=>b.id===fallback)
 if(!current)return
 if(['arrowleft','arrowright','arrowup','arrowdown','tab'].includes(k)){
  const dir=k==='arrowleft'||k==='arrowup'||(k==='tab'&&reverse)?-1:1
  const rows=[...new Set(buttons.map(b=>b.y))]
  const adjacent=items=>items[(items.indexOf(current)+dir+items.length)%items.length]
  const row=buttons.filter(b=>b.y===current.y)
  let next
  if(k==='tab'||office.pending)next=adjacent(buttons)
  else if(k==='arrowleft'||k==='arrowright')next=adjacent(row.length===1?buttons:row)
  else{
   const y=rows[(rows.indexOf(current.y)+dir+rows.length)%rows.length]
   const distance=b=>Math.abs(b.x+b.w/2-current.x-current.w/2)
   next=buttons.filter(b=>b.y===y).sort((a,b)=>distance(a)-distance(b))[0]
  }
  yardFocus=next.id;focus='';ann(next.spoken+'. Press Enter to confirm.');draw()
  return
 }
 let id
 if(k==='enter'||k===' ')id=current.id
 else if(office.pending){if(k==='escape')id='keepCopy'}
 else id=({i:office.tab==='journal'?'back':'journal',o:'options',escape:'back',m:'audio',f2:'motion',c:office.tab==='options'?'controls':''})[k]
 if(!id)return
 if(id==='audio'||id==='motion'){
  act(id);yardFocus=current.id
  if(id==='audio')ann(muted?'Sound off.':'Sound on.')
 }else act(id)
}
function officeArtwork(key,x,y,side=194){
 glow(x,y,145,'#eeb65261')
 const part=/^f([0-6])_(head|claw)$/.exec(key)
 if(part)partThumb(part[2]==='head'?0:3,+part[1],x,y,186)
 else if(/^belt[0-2]$/.test(key))beltArt(+key[4],x,y,249)
 else im(key,x,y,false,side/Math.max(art[key].naturalWidth,art[key].naturalHeight))
}
function officeJournal({row,body,action}){
 const m=mobile,card=journalPage(),values=journalTotals()
 rect(29,row(143),842,row(375),'#102941','#496986',3,10)
 big(card.index,64,row(185),m?37:29,C,'left',531)
 if(card.tag==='terminus'){
  big(card.title,64,row(228),m?75:58,W,'left',527)
  body(card.hint,65,279,W,548)
  officeArtwork(card.art,751,row(226),m?176:132)
  wrap(card.goal,450,row(329),783,m?32:23,m?41:28,C)
 }else{
  big(card.title,64,row(250),m?84:67,W,'left',531)
  body(card.goal,65,313,W,560);body(card.hint,65,358,W,560)
  officeArtwork(card.art,738,row(267))
 }
 action('follow',55,397,790,92,card.action+'    ›',G,card.action)
 ;[['JOBS',18],['TOWN',6],['PARTS',28],['BELTS',3]].forEach(([tag,max],i)=>{
  const x=130+213*i
  if(i)rect(x-107,row(557),2,row(107),'#385671')
  big(tag,x,row(577),m?34:26,S,'center')
  big(values[i]+' / '+max,x,row(635),m?56:49,values[i]===max?C:W,'center')
 })
}
function officeSettings({row,body,action}){
 const m=mobile,undo=hasPrevious(),sound=muted?'OFF':'ON'
 const motion=motionPreference===null?'AUTO':reduced?'LOW':'FULL'
 action('audio',29,154,253,84,'SOUND   /   '+sound,B,'Sound '+sound)
 action('motion',296,154,298,84,'MOTION   /   '+motion,B,'Motion '+motion)
 action('controls',608,154,263,84,'CONTROLS',B,'Change controls')
 const top=undo?261:280
 rect(29,row(top),842,row(678-top),'#102941','#496986',3,10)
 if(newerSave){
  big('NEWER SAVE PROTECTED',65,row(339),m?52:46,G)
  body('Open a newer build to resume your latest progress.',65,410)
  body('Export copies only the yard open in this session.',65,460)
  action('exportCopy',60,535,781,94,'EXPORT COPY',G)
  return
 }
 big('PORTABLE SAVE',65,row(undo?307:339),m?57:47,C)
 body('Export a copy before switching devices.',65,undo?365:410)
 body('Review an imported file before replacing your save.',65,undo?413:460)
 // All file buttons end above the confirmation row. A double tap on
 // Undo or Import can never land on Replace in the new panel.
 action('exportCopy',60,undo?458:535,379,undo?80:94,'EXPORT COPY',G)
 action('importCopy',462,undo?458:535,379,undo?80:94,'IMPORT FILE',B)
 if(undo)action('undoImport',60,557,781,83,'UNDO LAST IMPORT',B)
}
function officeComparison({row,body,action}){
 const m=mobile,previous=office.pending.source==='previous',incoming=office.pending.yard
 big(previous?'UNDO LAST IMPORT?':'REPLACE YOUR SAVE?',450,row(77),m?64:55,W,'center')
 ;[yard,incoming].forEach((y,i)=>{
  const x=235+i*430
  rect(x-204,row(114),408,row(407),'#102941','#496986',3,10)
  big(!i?'CURRENT':previous?'BEFORE IMPORT':'FROM FILE',x,row(142),m?33:28,i?C:G,'center')
  big(buildName(y),x,row(189),m?51:42,W,'center',371)
  body(officePaint(y),x,229,S,378,'center')
  big('$'+y.cash,x,row(274),m?48:43,W,'center',371)
  body(y.cleared.filter(Boolean).length+' / 18 jobs',x,317,W,382,'center')
  body(y.rack.flat().filter(Boolean).length+' / 28 parts',x,353,W,382,'center')
  body(officeRecord(y),x,389,S,382,'center')
  rect(x-179,row(413),358,2,'#476782')
  const [stock,mode]=sortingSummary(y)
  label(stock,x,row(mode?446:466),m?31:24,y.expansion?W:S,'center','Ui',382)
  if(mode)label(mode,x,row(486),m?29:22,S,'center','Ui',382)
 })
 body(previous?'Restore progress from before your last import?':'Importing replaces your current progress.',450,549,W,805,'center')
 body('Sound, motion and controls stay on this device.',450,596,S,805,'center')
 const replace=yardFocus==='replaceCopy'
 action('keepCopy',29,655,411,96,'KEEP CURRENT',replace?B:C)
 action('replaceCopy',459,655,412,96,previous?'RESTORE SAVE':'REPLACE SAVE',replace?G:B)
}
const officeShortcuts={options:'O',back:'ESC',follow:'ENTER',audio:'M',motion:'F2',controls:'C'}
function officeDraw(){
 const m=mobile,H=m?1110:790,sw=m?1:.955,dx=(w-900*sw)/2,dy=(h-H*sw)/2
 const row=n=>n*H/790
 const body=(s,x,y,col=W,width=773,align='left')=>label(s,x,row(y),m?34:26,col,align,'Ui',width)
 function action(id,x,y,bw,bh,title,color,spoken=title){
  const shortcut=!m&&(id!=='follow'||!yardFocus||yardFocus==='follow')&&officeShortcuts[id]
  button(id,x,row(y),bw,row(bh),shortcut?null:title,color,m?44:36)
  buttons.at(-1).spoken=spoken
  if(shortcut){
   const ink=color===B?W:K,mid=row(y+bh/2)-1,size=24+shortcut.length*13
   const offset=id==='follow'?0:(size+12)/2
   rect(x+15,mid-19,size,38,color===B?'#23435e':'#00051416',ink,2,4)
   big(shortcut,x+15+size/2,mid,25,ink,'center')
   big(title,x+bw/2+offset,mid,36,ink,'center',bw-size-27)
  }
 }
 rect(0,0,w,h,'#020d1dc4')
 ctx.save();ctx.translate(dx,dy);ctx.scale(sw,sw)
 rect(0,0,900,H,grad(0,H,'#13324d','#091b2d','#0a1d30'),'#486b83',3,14)
 stripe(14,4,872,9,G,13)
 const layout={row,body,action}
 if(office.pending)officeComparison(layout)
 else{
  const book=office.tab==='journal'
  action('journal',29,34,317,78,'JOURNAL',book?C:B)
  action('options',361,34,316,78,'OPTIONS',book?B:C)
  action('back',692,34,179,78,m?'YARD':'BACK',B,'Return to yard')
  if(book)officeJournal(layout)
  else officeSettings(layout)
  const note=!storageOK?(newerSave?storageWarning():'Autosave unavailable. Export a copy to keep progress.'):saveRecovered&&clock<9?'Recovered a previous save.':
   book?'Saved in this browser. Back up in Options.':'Autosave is on for this browser.'
  body(office.message||note,450,730,(office.message?office.warning:!storageOK)?R:S,809,'center')
 }
 for(const b of buttons){
  if(yardFocus===b.id)rect(b.x-3,b.y-3,b.w+6,b.h+6,null,W,4,8)
  b.x=dx+b.x*sw;b.y=dy+b.y*sw;b.w*=sw;b.h*=sw
 }
 ctx.restore()
}
