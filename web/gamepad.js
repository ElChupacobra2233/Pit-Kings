// One seat, standard browser mapping. Read inputs once per animation frame.
// No synthetic key events or independent timers. All game actions use the
// existing handlers. Reconnecting with a held button cannot confirm a menu.
const pad=(()=>{
 const codes=['A','B','X','Y','LB','RB','LT','RT','VIEW','START','L3','R3','UP','DOWN','LEFT','RIGHT']
 const groups={DIR:['LEFT','RIGHT','UP','DOWN'],H:['LEFT','RIGHT'],V:['UP','DOWN'],LR:['LB','RB']}
 const delta=k=>['LEFT','UP','LB'].includes(k)?-1:1
 const back=['B','Back','back'],home=['B','Yard','home'],roomButton=['VIEW','Fight room','fightRoom']
 let active=false,connected='',guard=true,prior=0,blocked=false,subscribed=false,off=false
 let sx=0,sy=0,stick=0,route='',pick='',legend='',bar=null
 const height=()=>active?(mobile?133:57):0
 function resize(fit){
  if(!active){if(bar)bar.style.display='none';return}
  bar=$('pad-hints')
  const dpr=Math.min(2.25,Math.max(1,window.devicePixelRatio))
  bar.style.display='block';bar.style.visibility=off?'hidden':''
  bar.style.width=w*fit+'px';bar.style.height=height()*fit+'px'
  bar.width=Math.round(w*dpr);bar.height=Math.round(height()*dpr)
  legend=''
 }
 function show(visible){
  if(active===visible)return
  active=visible;pick='';editor=null
  if(active){
   focus=''
   if(['loot','receipt','miss'].includes(shape)||yardFocus==='campaign')yardFocus=''
   if(shape==='office'&&office.pending)yardFocus='keepCopy'
   if(shape==='builds'&&overwrite)overwrite='cancel'
   if(shape==='fightRoom'&&room.replace)room.replace='keepPin'
   ann('Controller active. Controls appear below the game.')
  }
  size()
 }
 function release(){
  prior=stick=sx=sy=0;guard=true;pick=''
 }
 // Switch logical input immediately. Hide the legend without resizing
 // until the next poll so a tap uses the layout that was under its finger.
 function suspend(){
  if(active&&!off&&bar)bar.style.visibility='hidden'
  release();off=true
 }
 function observe(){
  for(const event of ['keydown','pointerdown','pointermove','wheel','blur','focus'])
   window.addEventListener(event,suspend,true)
  for(const event of ['gamepadconnected','gamepaddisconnected'])
   window.addEventListener(event,e=>{if(e.gamepad?.mapping==='standard')suspend()})
  document.addEventListener('visibilitychange',suspend)
  window.addEventListener('focus',()=>{blocked=false})
  subscribed=true
 }
 function context(){
  if(!shape)return street?'street':over?'finish':'salvage'+g.job
  switch(shape){
   case 'yard':return tab+page
   case 'arena':return 'arena'+ringPanel+pit.turn+pit.done
   case 'cups':return 'cups'+ringPanel
   case 'office':return 'office'+office.tab+!!office.pending
   case 'controls':return 'controls'+controlDesk.pad+!!controlDesk.capture
   case 'night':return 'night'+wing
   case 'builds':return editor?'name':'builds'+!!overwrite
   case 'fightRoom':return 'room'+!!room.replace
   case 'spares':return 'spares'+spareSerial
   case 'freight':return 'freight'+freight.page
   case 'line':return 'line'+lineDesk.page
   case 'terminus':return 'terminus'+platform.rival+platform.advance
   default:return shape
  }
 }
 function sync(){
  const here=context()
  if(route!==here){route=here;release()}
 }
 function read(){
  if(blocked)return null
  try{
   if(typeof navigator.getGamepads!=='function')return null
   const all=navigator.getGamepads()
   for(const p of all){
    if(p&&p.connected!==false&&p.mapping==='standard'&&p.buttons.length>=16&&p.axes.length>=2)return p
   }
  }catch{
   // A host frame can disable the Gamepad API through Permissions Policy.
   blocked=true
  }
  return null
 }
 function poll(){
  sx=sy=0
  if(typeof navigator==='undefined')return
  if(!subscribed)observe()
  if(off){show(false);off=false}
  const field=document.activeElement
  if(document.hidden||!document.hasFocus()||field?.isContentEditable||$('nameplate').open||
   ['INPUT','SELECT','TEXTAREA','BUTTON'].includes(field?.tagName)||walk.keys.size||film?.drag!=null){
   release();show(false);return
  }
  const p=read()
  if(!p){
   if(connected){connected='';release();show(false)}
   return
  }
  const identity=p.index+':'+p.id
  const joined=identity!==connected
  if(joined){release();connected=identity}
  sync()
  let bits=0
  for(let i=0;i<codes.length;i++){
   const b=p.buttons[i]
   if(b?.pressed||b?.value>=.65)bits|=1<<i
  }
  const x=p.axes[0]||0,y=p.axes[1]||0,length=Math.hypot(x,y)
  // Require a deliberate tilt. A smaller release radius avoids chattering
  // near a diagonal, which otherwise skips rows and causes phantom repeats.
  if(length<=.32)stick=0
  else if(!stick&&length>=.57)stick=Math.abs(x)>Math.abs(y)?(x<0?14:15):(y<0?12:13)
  if(stick)bits|=1<<stick
  if(!bits&&length<=.32){prior=0;guard=false;return}
  if(joined&&bits)show(true)
  if(guard)return
  const fresh=bits&~prior
  prior=bits
  if(!active){
   if(!fresh)return
   show(true)
   // The first press after switching devices shows the controls. A button
   // held through focus changes never selects a hidden or stale action.
   const mapped=typeof keymap!=='undefined'&&(!shape&&!street&&keymap.changed('rig')||
    shape==='arena'&&!ringPanel&&keymap.changed('ring'))
   if((mapped||!(bits&0xf000))&&!(shape==='controls'&&controlDesk.capture)){guard=true;return}
  }
  if(route==='street'){
   sx=stick?x:Number(!!(bits&32768))-Number(!!(bits&16384))
   sy=stick?y:Number(!!(bits&8192))-Number(!!(bits&4096))
   if(sx||sy)walk.to=null
  }
  if(!fresh||(fresh&(fresh-1)))return
  // Two simultaneous controls are useful on the floor or in combat,
  // but never a command in a menu. A direction and A cannot buy together.
  if(shape&&!(shape==='arena'&&!ringPanel)&&bits!==fresh)return
  const raw=codes[31-Math.clz32(fresh)]
  if(shape==='controls'){
   // A tilted stick can move between rows but never assigns a pad button.
   if(!stick||!controlDesk.capture)controlInput(raw,true)
   return
  }
  // A directional shortcut to cut or punch needs the actual D-pad. Drifting
  // across a diagonal on the analog stick must not commit a move.
  if(stick&&typeof keymap!=='undefined'&&(!shape&&!street&&raw===keymap.live.rig[2]||
     shape==='arena'&&!ringPanel&&keymap.live.ring.slice(0,4).includes(raw)))return
  const key=shape==='roll'?({LB:'LEFT',RB:'RIGHT',VIEW:'B',START:'A'})[raw]||raw:raw
  const entry=bindings().find(([tag])=>tag===key||groups[tag]?.includes(key))
  if(!entry)return
  const op=entry[2]
  const id=typeof op==='function'?op(key):op
  if(typeof id==='string'&&id)act(id)
 }
 const has=id=>buttons.some(b=>b.id===id)
 const choices=pattern=>[...new Set(buttons.filter(b=>pattern.test(b.id)).map(b=>b.id))]
 function next(items,current,d){
  const i=items.indexOf(current)
  return items[i<0?(d>0?0:items.length-1):(i+d+items.length)%items.length]
 }
 // Paid rows start with no focus and cannot inherit an old selection. Each
 // purchase requires an explicit direction and a separate confirm press.
 function list(rows,first,caption='Select',key='DIR'){
  if(!rows.includes(pick))pick=rows.includes(first)?first:''
  return [key,caption,k=>{pick=next(rows,pick,delta(k))||''}]
 }
 function confirm(){
  const id=pick
  pick=''
  return id&&has(id)?id:''
 }
 function visible(id,caption){
  return has(id)?['A',caption,id]:null
 }
 function salvage(){
  if(over)return []
  const cuts=choices(/^cut[0-5]$/).filter(id=>!g.queue.includes(+id[3])).sort()
  const nav=list(cuts,cuts.includes('cut3')?'cut3':cuts[0],'Joint','H')
  if(typeof keymap!=='undefined'&&keymap.changed('rig')){
   const row=keymap.live.rig
   return [[row[0],'Prev',()=>nav[2]('LEFT')],[row[1],'Next',()=>nav[2]('RIGHT')],
    has(pick)&&[row[2],'Cut',pick],[row[3],'Flip L','flip0'],[row[4],'Flip R','flip1'],
    [row[5],'Pull L','left'],[row[6],'Pull R','right'],['X',g.rush?'Gear':'Jobs',g.rush?'yard':'jobs'],
    ['START','Pause','pause'],['B','Pause','pause']]
  }
  return [nav,visible(pick,'Cut'),['V','Flip bumpers',k=>k==='UP'?'flip0':'flip1'],
   ['LR','Pull magnet',k=>k==='LB'?'left':'right'],['X',g.rush?'Gear':'Jobs',g.rush?'yard':'jobs'],
   ['START','Pause','pause'],['B','Pause','pause']]
 }
 function garage(){
  function preview(k){
   inspect=(inspect+delta(k)+7)%7
   ann(familyName(inspect)+' '+slots[rackSlot]+(yard.rack[rackSlot][inspect]?'. A to fit.':'. Locked. A to hunt.'))
  }
  pick='fit'+inspect
  const owned=yard.rack[rackSlot][inspect]
  return [['LR','Slot',k=>'slot'+((rackSlot+delta(k)+4)%4)],['DIR','Part',preview],
   ['A',owned?'Fit':'Hunt',owned?pick:'hunt'],['X','Spares','spares'],['Y','Builds','builds'],
   ['R3','Relay','link'],roomButton,['START','Cups','cups'],home]
 }
 function arena(){
  if(pit.cup===3&&ringPanel){
   const leave=['B','Platform','railLeave'],retry=['X','Retry','railRetry']
   if(ringPanel==='pause')return [['A','Resume','resume'],retry,leave]
   return [['A',pit.won?'Platform':'Retry',pit.won?'railLeave':'railRetry'],
    retry,['Y','KO replay','railKO'],leave]
  }
  if(ringPanel==='pause'){
   const leave=beltFight?'leaveTrial':sparring?'leavePractice':'home'
   return [['A','Resume','resume'],['B','Resume','resume'],['X',beltFight?'Belts':sparring?'Room':'Yard',leave]]
  }
  if(ringPanel==='result'){
   if(beltFight)return [['A','Rematch','retryTrial'],has('nextTrial')&&['X','Next rival','nextTrial'],
    ['Y','Refit','refit'],['B','Belts','leaveTrial']]
   if(sparring)return [['A','Rematch','rematch'],['B','Room','leavePractice']]
   return [['A',yard.tier>=0?'Next bout':'Cups','proceed'],has('highlight')&&['Y','KO replay','highlight'],
    has('garage')&&['X','Garage','garage'],home]
  }
  if(pit.done)return []
  const moves=choices(/^attack[0-3]$/)
  const custom=typeof keymap!=='undefined'&&keymap.changed('ring')
  const nav=list(moves,moves[0],'Move',custom?'H':'DIR')
  if(custom){
   const row=keymap.live.ring
   const direct=row.slice(0,4).map((code,i)=>code!==-1&&has('attack'+i)&&[code,pit.moves[i],'attack'+i])
   const aim=pit.severed<0
   return [nav,visible(pick,'Strike'),...direct,aim&&[row[4],'Aim −','aim'+(1+(pit.target+1)%3)],
    aim&&[row[5],'Aim +','aim'+(1+pit.target%3)],has('retryTrial')&&['X','Retry','retryTrial'],
    ['B','Pause','pause'],['START','Pause','pause']]
  }
  const target=k=>'aim'+(1+(pit.target-1+delta(k)+3)%3)
  return [nav,visible(pick,'Strike'),pit.severed<0&&['LR','Target',target],
   has('retryTrial')&&['X','Retry','retryTrial'],['B','Pause','pause'],['START','Pause','pause']]
 }
 function appointments(){
  const belt=shape==='championships',state=belt?titleCard:room
  if(!belt&&room.replace)return [['DIR','Choose','switchPin'],['A','Confirm',room.replace],['B','Keep','keepPin']]
  const cups=['0','1','2'].filter(c=>belt||yard.cup_open(+c))
  const cup=k=>(belt?'belt':'league')+next(cups,String(state.cup),delta(k))
  const rival=k=>(belt?'challenger':'rival')+((state.rival+delta(k)+3)%3)
  const rows=[['LR','Cup',cup],['DIR','Rival',rival]]
  if(belt)return [...rows,['A',beltOffer().eligible?'Challenge':yard.tier>=0||!beltOffer().open?'Cups':'Refit','challenge'],
   ['Y','Refit','refit'],back]
  return [...rows,['A','Spar','spar'],has('watchLast')&&['X','Last','watchLast'],has('pin')&&['Y','Pin','pin'],
   has('watchPin')&&['R3','Pinned','watchPin'],['VIEW','Belts','championships'],back]
 }
 function records(){
  const face=k=>officeKey('arrow'+k.toLowerCase())
  if(office.pending)return [['DIR','Choose',face],['A','Confirm',()=>officeKey('enter')],['B','Keep','keepCopy']]
  function choose(){
   // A browser file chooser needs a trusted key or pointer gesture. Never
   // simulate that gesture or read, export or replace files while polling.
   if(['exportCopy','importCopy'].includes(yardFocus)){
    officeMessage('Press Enter or tap to use browser files.');return
   }
   officeKey('enter')
  }
  return [['DIR','Select',face],['A','Confirm',choose],['LB','Journal','journal'],['RB','Options','options'],
   office.tab==='options'&&['X','Controls','controls'],
   office.tab==='journal'&&['X','Line',()=>{act('back');return 'sorting'}],['Y','Radio',()=>{act('back');return 'freight'}],
   office.tab==='journal'&&terminusReady()&&(yard.tier>=0||yard.trip_job()>=0)&&
    ['R3','Last Freight',()=>{act('back');return 'terminus'}],back]
 }
 function bindings(){
  const rows=actions().filter(Boolean)
  if(typeof keymap==='undefined'||keymap.live.ok[0]===-1||!controlConfirmable())return rows
  const key=keymap.live.ok[0]
  // Preserve access to Jobs tabs and the Gear shortcut when a shoulder
  // becomes a second confirm button. The other shoulder takes its place.
  const keys=rows.map(row=>{
   if(row[0]==='LR'&&['LB','RB'].includes(key))return [key==='LB'?'RB':'LB',...row.slice(1)]
   if(row[0]===key&&key==='LB'&&shape==='receipt')return ['RB',...row.slice(1)]
   return row
  })
  return [[key,'Confirm',()=>extraConfirm(pick)],...keys]
 }
 function actions(){
  if(!shape){
   if(!street)return salvage()
   return [['DIR','Walk'],['A','Enter','interact'],['Y',firstLight()?'First Light':'Job','campaign'],['X','Guide','help'],
    ['LB','Garage','garage'],['RB','Market','night'],['L3','Journal','office'],
    has('terminus')?['R3','Last Freight','terminus']:['R3','Radio','freight'],
    has('roll')&&['VIEW','Roll Call','roll'],['START','Rush','playrush']]
  }
  if(editor)return nameKeys()
  switch(shape){
   case 'roll':{
    const run=rollPrimary()
    const name=rollActions[run]
    return [['DIR','Crew',k=>rollMove(k.toLowerCase())],visible(run,name),
     rollPark()&&['X','Park',rollPark()],['B','Yard','rollBack']]
   }
   case 'reunion':return [['A','Platform','reunionPlatform'],['B','Yard','reunionYard']]
   case 'terminus':return [
    ['DIR','Rival',k=>terminusPick(delta(k))],['A',terminusPrimary(),'termFight'],
    has('termWatch')&&['X','Watch','termWatch'],['Y','Garage','termGarage'],
    ['R3','Patch','termPatch'],railSeries.cleared===3&&['VIEW',terminusReturn(),'termReturn'],
    ['B','Yard','termBack']]
   case 'controls':
    return controlDesk.capture?[controlDesk.pad&&controlDesk.capture.optional&&['X','Clear'],['B','Cancel']]:
     [['DIR','Select'],['A','Choose'],['LR','Tabs'],['B','Cancel']]
   case 'guide':return [['X','Motion','motion'],['A','Yard','back'],back]
   case 'help':return [['A','Resume','resume'],['B','Resume','resume'],['START','Resume','resume'],
    ['X',inFight()?'Contracts':g.rush?'Gear':'Jobs',inFight()?'night':g.rush?'yard':'jobs'],['Y','Yard','home']]
   case 'yard':{
    const tabs=['work','town','jobs']
    const keys=[['LR','Tabs',k=>next(tabs,tab,delta(k))]]
    if(tab==='jobs'){
     const jobs=choices(/^job\d+$/)
     keys.push(['H','Page',k=>k==='LEFT'?'prev':'more'],list(jobs,jobs[0],'Job','V'),visible(pick,'Play'))
    }else if(tab==='work')keys.push(list(choices(/^buy\d$/),'','Upgrade'),['A','Buy',confirm])
    return [...keys,back]
   }
   case 'build':return [yard.expansion>0&&['Y','Line','sorting'],has('buildnow')&&list(['buildnow'],'','Select'),visible(pick,'Build'),back]
   case 'loot':{
    const rows=choices(/^(install|sell)$/)
    return [['DIR','Choose',k=>{
     pick=pick?next(rows,pick,delta(k)):rows[0]
     ann(relicChoice(pick)+'. A to confirm.')
    }],['A',pick==='install'?'Restore':pick==='sell'?'Sell':'Confirm',confirm]]
   }
   case 'receipt':return [['A','Continue','next'],has('distress')&&['VIEW','Roll Call','distress'],['X','Replay','again'],['LB','Gear','yard'],has('garage')&&['Y','Garage','garage'],home]
   case 'miss':return [['A','Retry','again'],['X','Gear','yard'],home]
   case 'rushResult':return [visible('claim','Black market')||visible('again','Rematch')||visible('next','Next rig'),
    ['X',has('night')?'Contracts':'Gear',has('night')?'night':'yard'],has('garage')&&['Y','Garage','garage'],home]
   case 'night':{
    const tabs=['LR','Tabs',k=>'wing'+((wing+3+delta(k))%3)]
    if(wing===2)return [tabs,['DIR','Design',k=>'plan'+((blueprint+6+delta(k))%6)],
     visible('make',yard.built[blueprint]?'Equip':'Forge')||visible('find','Find'),back]
    const rows=choices(/^duel\d$/)
    return [tabs,list(rows,rows[0],'Contract'),visible(pick,'Enter'),back]
   }
   case 'office':return records()
   case 'line':{
    const dir=['DIR','Select',k=>lineKey('arrow'+k.toLowerCase())],ok=['A','Choose',()=>lineKey('enter')]
    const leave=['B','Back','sortBack']
    if(lineDesk.page==='receipt')return [['A',lineDesk.ticket.project?'Yard':'Garage','sortContinue'],leave]
    if(lineDesk.page!=='workshop')return [dir,ok,leave]
    return [dir,['LR','Blueprint',k=>lineKey(k==='LB'?'[':']')],['X','Plans','plans'],
     ['A',['Gate','Gate','Restore','Make'][lineDesk.focus]||'Make',()=>lineKey(' ')],
     ['Y','Restore','buildTin'],yard.line.stage>=2&&['L3','Auto','routeAuto'],leave]
   }
   case 'freight':{
    if(freight.page==='choice')return [['DIR','Choose',k=>freightKey('arrow'+k.toLowerCase())],
     ['A','Route','route'+freight.choice],['B','Yard','leaveRadio']]
    return [visible('followSignal','Continue'),has('changeRoute')&&['X','Switch','changeRoute'],
     has('returnLift')&&['Y','Replay','returnLift'],['B','Yard','leaveRadio']]
   }
   case 'garage':return garage()
   case 'link':return [['A',yard.relay_unlocked()?(yard.linked?'Disable':'Enable'):'Visit Patch','switchLink'],back]
   case 'builds':{
    if(overwrite)return [['DIR','Choose','pick'],['A','Confirm',overwrite],['B','Keep','cancel']]
    return [['LR','Paint',k=>'paint'+((yard.paint+coats.length+delta(k))%coats.length)],
     ['DIR','Bay',k=>'bay'+((bay+3+delta(k))%3)],visible('load','Load'),['X','Store','store'],['Y','Name',()=>{editor={value:yard.callsign,index:0}}],back]
   }
   case 'spares':{
    if(saleReceipt||!selectedSpare())return [visible('more','Next spare'),back]
    const choices=has('repair')?['repair','trade']:['trade']
    return [has('nextPart')&&['LR','Part',k=>k==='LB'?'prevPart':'nextPart'],list(choices,'','Select'),
     ['A',pick==='trade'?'Sell':pick==='repair'?'Repair':'Confirm',confirm],back]
   }
   case 'cups':{
    if(ringPanel==='withdraw')return [list(['cancel','retire'],'cancel','Choose'),
     ['A',pick==='retire'?'Withdraw':'Stay',pick],['B','Stay','cancel']]
    if(yard.tier>=0)return [visible('resume','Resume'),['X','Withdraw','withdraw'],roomButton,back]
    return [list(choices(/^cup\d$/),'cup0','Cup'),visible(pick,'Enter'),roomButton,back]
   }
   case 'fightRoom':case 'championships':return appointments()
   case 'replay':return [['A',film.playing?'Pause':'Play','play'],['LR','Turn',k=>k==='LB'?'previous':'nextTurn'],
    ['X','Knockout','finish'],['Y',film.slow?'Normal':'Slow','slow'],['VIEW','Restart','rewind'],['B','Exit','replayBack']]
   case 'arena':return arena()
   default:return []
  }
 }
 // The controller has its own draft. The browser's text input, paste,
 // autofocus and mobile IME remain exclusive to keyboard and touch.
 let editor=null
 const alphabet=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- ','DEL','OK']
 function nameKeys(){
  const erase=()=>{editor.value=editor.value.slice(0,-1)}
  const saveName=()=>{if(applyRingName(editor.value))editor=null}
  const enter=()=>{
   const key=alphabet[editor.index]
   if(key==='DEL')erase()
   else if(key==='OK')saveName()
   else if(editor.value.length<14)editor.value+=key
  }
  const move=k=>{
   const i=editor.index
   editor.index=groups.H.includes(k)?i-i%8+(i%8+delta(k)+8)%8:(i+delta(k)*8+40)%40
   ann((alphabet[editor.index]===' '?'Space':alphabet[editor.index])+'. '+editor.value)
  }
  return [['DIR','Select',move],['A','Enter',enter],['X','Delete',erase],
   ['Y','Clear',()=>{editor.value=''}],['START','Apply',saveName],['B','Cancel',()=>{editor=null}]]
 }
 function nameGrid(){
  // The first pointer/key after switching devices dismisses the draft.
  // Never let that press hit a store/load command behind the overlay.
  buttons=[]
  const m=mobile,x=m?20:192,y=m?161:49,bw=w-2*x,bh=h-2*y,mid=w/2
  const {value,index}=editor
  rect(0,0,w,h,'#01091ddc')
  rect(x,y,bw,bh,grad(y,y+bh,'#18314a','#081b31','#0e2840'),'#456580',3,15)
  stripe(x+16,y+6,bw-32,9,G)
  big('RING NAME',x+39,y+bh*.11,m?66:51,W)
  big(value.length+' / 14',x+bw-41,y+bh*.11,m?46:34,value.length===14?G:S,'right')
  rect(x+32,y+bh*.175,bw-64,bh*.144,K,C,3,7)
  if(value){
   const step=(bw-108)/14
   for(let i=0;i<14;i++){
    const xx=x+54+step*(i+.5)
    big(value[i]||'',xx,y+bh*.243,m?62:54,W,'center')
    rect(xx-step*.36,y+bh*.297,step*.72,4,i===value.length?G:'#354e64')
   }
  }else big('AUTO    /    '+callSign(yard.fit),mid,y+bh*.247,m?56:43,S,'center')
  const dw=(bw-58)/8,dh=bh*.122
  alphabet.forEach((letter,i)=>{
   const l=x+29+dw*(i%8),t=y+bh*.353+dh*Math.floor(i/8),on=index===i
   rect(l+5,t+5,dw-10,dh-10,on?G:i===39?C:'#19364f',on?W:'#405e79',on?4:2,8)
   big(letter===' '?'SPACE':letter,l+dw/2,t+dh/2,m?50:41,on||i===39?K:W,'center',dw-23)
  })
 }
 // A separate footer preserves the native pointer coordinate system. Draw
 // on demand as actions change. It has no hit regions and cannot take focus.
 function glyph(c,tag,x,y,s){
  const color={A:'#9fed70',B:'#ff8d7e',X:'#82c8ff',Y:'#ffd461'}[tag]
  const icon=color||tag==='L3'||tag==='R3'
  const width=tag==='LR'?1.61*s:s
  c.save();c.translate(x+width/2,y)
  c.fillStyle=color||'#284866'
  c.beginPath()
  if(icon)c.arc(0,0,s*.5,0,Math.PI*2)
  else if(c.roundRect)c.roundRect(-width/2,-s*.45,width,s*.9,s*.19)
  else c.rect(-width/2,-s*.45,width,s*.9)
  c.fill()
  c.fillStyle=color?K:W;c.strokeStyle=W;c.lineWidth=s*.065
  if(['DIR','H','V'].includes(tag)){
   c.fillStyle=tag==='H'?'#6984a0':W;c.fillRect(-s*.095,-s*.32,s*.19,s*.64)
   c.fillStyle=tag==='V'?'#6984a0':W;c.fillRect(-s*.32,-s*.095,s*.64,s*.19)
  }else if(tag==='START'){
   for(const dy of [-.2,0,.2])c.fillRect(-s*.278,(dy-.035)*s,s*.556,.07*s)
  }else if(tag==='VIEW'){
   c.strokeRect(-s*.29,-s*.24,s*.39,s*.36)
   c.fillStyle='#284866';c.fillRect(-s*.092,-s*.11,s*.4,s*.36);c.strokeRect(-s*.092,-s*.11,s*.4,s*.36)
  }else{
   c.textAlign='center';c.textBaseline='middle';c.font=Math.round(s*(color?.77:.58))+'px Rig'
   c.fillText(tag==='LR'?'LB RB':tag,0,0,width*.88)
  }
  c.restore()
  return width
 }
 function hints(rows){
  const key=rows.map(([tag,txt])=>tag+txt).join('|')
  if(legend===key)return
  legend=key
  const c=bar.getContext('2d'),bh=height(),s=mobile?42:34
  c.setTransform(bar.width/w,0,0,bar.height/bh,0,0)
  c.fillStyle='#061324';c.fillRect(0,0,w,bh)
  c.fillStyle='#355570';c.fillRect(0,0,w,2)
  const lines=mobile&&rows.length>4?2:1
  const first=Math.ceil(rows.length/lines)
  for(let n=0;n<lines;n++){
   const group=rows.slice(n*first,(n+1)*first),cy=bh*(n+.5)/lines
   c.font=(mobile?33:26)+'px Rig'
   const spans=group.map(([tag,text])=>s*(tag==='LR'?1.61:1)+10+c.measureText(text.toUpperCase()).width)
   const gap=Math.min((w-32-spans.reduce((x,y)=>x+y,0))/group.length,mobile?54:64)
   const pitch=gap<10?(w-24)/group.length:0
   let x=pitch?12:(w-spans.reduce((x,y)=>x+y,0)-gap*(group.length-1))/2
   group.forEach(([tag,txt],i)=>{
    const width=glyph(c,tag,x,cy,s)
    c.fillStyle=W;c.textAlign='left';c.textBaseline='middle'
    c.fillText(txt.toUpperCase(),x+width+9,cy,pitch?pitch-width-17:spans[i]-width)
    x+=pitch||spans[i]+gap
   })
  }
 }
 function draw(){
  if(!active||off)return
  sync()
  const rows=bindings()
  if(editor)nameGrid()
  const b=pick&&buttons.filter(b=>b.id===pick).at(-1)
  if(b){
   const {x,y,w,h}=b,d=mobile?23:17
   rect(x-4,y-4,w+8,h+8,null,K,6,9);rect(x-4,y-4,w+8,h+8,null,W,3,9)
   for(const [xx,a] of [[x,1],[x+w,-1]])for(const [yy,j] of [[y,1],[y+h,-1]]){
    const u=xx-4*a,v=yy-4*j
    path([u+a*d,v,u,v,u,v+j*d],null,G,6)
   }
  }
  hints(rows)
 }
 return {height,resize,poll,draw,get active(){return active&&!off},get naming(){return !!editor},get x(){return sx},get y(){return sy}}
})()
