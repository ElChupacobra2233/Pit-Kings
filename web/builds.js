// Paint stays on the active robot and its presets. Salvage icons and rivals
// always use the original family art, including in a mirror match.
const buildName=build=>build.callsign||callSign(build.fit)
const coats=PITDATA.paint.coats
const coatCache=new Map()
function coatedPlate(key,paint,zoom){
 const id=paint+'/'+key
 let entry=coatCache.get(id)
 if(entry){
  coatCache.delete(id);coatCache.set(id,entry)
  return entry.cv
 }
 // Four visible robots use at most 20 unique plates. Keep one more set
 // warm for a quick paint comparison. Only the cropped rasters survive.
 if(coatCache.size>=25)coatCache.delete(coatCache.keys().next().value)
 entry={cv:null}
 coatCache.set(id,entry)
 const from=PITDATA.paint.stock[+key[1]],to=coats[paint].colors
 const raw=atob(asset[key].split(',')[1])
 const svg=raw.replace(/#[\da-f]{6}\b/gi,hex=>to[from.indexOf(hex.toLowerCase())]||hex)
 const image=new Image()
 image.onload=()=>{
  // A new resolution or paint selection can evict this request in flight.
  if(coatCache.get(id)===entry)entry.cv=rasterPlate(image,key,zoom)
 }
 image.src='data:image/svg+xml;base64,'+btoa(svg)
 return null
}
let bay=0,overwrite='',buildNote='',noteUntil=0
const sameBuild=b=>b.fit&&b.paint===yard.paint&&b.callsign===yard.callsign&&b.fit.every((f,i)=>f===yard.fit[i])
function bayLabel(){
 const b=yard.builds[bay],title='Bay '+(bay+1)+'. '
 if(!b.fit)return title+'Empty.'
 const s=pit.stats(b.fit)
 return title+buildName(b)+', '+coats[b.paint].name+'. '+s.hp+' HP, '+s.power+' power, '+s.guard+' guard.'
}
function openBuilds(){
 if(yard.tier>=0||yard.pending>=0)return
 shape='builds';overwrite='';noteUntil=0
 fx('toggle')
 ann('Builds. '+buildName(yard)+'. '+coats[yard.paint].name+' paint. N to rename. Left and right change paint. 1 to 3 choose a bay. S stores, Enter loads, Escape returns. '+bayLabel())
}
function buildFeedback(note,announcement,sound='toggle'){
 buildNote=note;noteUntil=clock+2.6
 ann(announcement+(storageOK?'':' Saving unavailable. Keep this session open.'));fx(sound)
}
function applyRingName(name){
 if(!yard.brand(name,yard.paint))return false
 save()
 buildFeedback(yard.callsign?'RENAMED':'AUTO NAME','Ring name set to '+buildName(yard)+'.','forge')
 return true
}
function nameFighter(){
 const popup=$('nameplate'),field=$('callsign'),apply=$('apply-name')
 const validate=()=>{
  apply.disabled=/[^a-zA-Z0-9 -]/.test(field.value)
  field.setAttribute('aria-invalid',apply.disabled)
  $('name-help').textContent=apply.disabled?'Use A–Z, numbers, spaces and hyphens only.':
   'A–Z, 0–9, spaces or hyphens. '+field.value.length+' / 14'
 }
 // Chromium can leave an autofocus field active until its next paint when
 // a modal opened from the document body closes. Restore the canvas now,
 // including for Esc, so a quick Save or Back reaches the garage.
 const closeName=()=>{
  popup.close()
  canvas.focus({preventScroll:true})
 }
 const setName=name=>{if(applyRingName(name))closeName()}
 field.value=yard.callsign;field.placeholder=callSign(yard.fit)
 field.oninput=validate;validate()
 popup.onkeydown=e=>{if(popup.open)e.stopPropagation()}
 popup.oncancel=e=>{e.preventDefault();closeName()}
 popup.querySelector('form').onsubmit=e=>{e.preventDefault();setName(field.value)}
 // The game opens the modal on pointerdown. Mobile Chromium retargets
 // the same tap's closing click to the newly exposed Apply button.
 // Accept presses begun here and keyboard or assistive activations.
 let pressedHere=false
 popup.onpointerdown=()=>{pressedHere=true}
 popup.onclick=e=>{
  if(e.detail&&!pressedHere){e.preventDefault();field.focus();return}
  if(e.target.id==='cancel-name')closeName()
  if(e.target.id==='auto-name')setName('')
 }
 popup.showModal();field.select()
}
function buildKey(k){
 if(overwrite)return ({escape:'cancel',enter:overwrite,arrowleft:'pick',arrowright:'pick',tab:'pick'})[k]
 if(/^[123]$/.test(k))return 'bay'+(+k-1)
 if(k==='arrowup'||k==='arrowdown')return 'bay'+((bay+(k==='arrowup'?2:1))%3)
 if(k==='arrowleft'||k==='arrowright')return 'paint'+((yard.paint+(k==='arrowleft'?coats.length-1:1))%coats.length)
 return ({n:'rename',s:'store',enter:'load',escape:'back',b:'back',g:'back',l:'home'})[k]
}
function buildAction(id){
 if(overwrite){
  if(id==='cancel'){overwrite='';fx('toggle');ann('Build kept. '+bayLabel())}
  else if(id==='pick'){
   overwrite=overwrite==='cancel'?'replace':'cancel'
   fx('toggle');ann(overwrite==='cancel'?'Keep old build.':'Replace this build.')
  }
  else if(id==='replace')storeBuild()
  return
 }
 if(id==='home'){home();return}
 if(id==='back'){shape='garage';fx('toggle');ann('Pit garage. '+buildName(yard)+' fitted.');return}
 if(id==='rename'){nameFighter();return}
 if(/^paint[0-5]$/.test(id)&&yard.brand(yard.callsign,+id[5])){
  save();buildFeedback(coats[yard.paint].name,coats[yard.paint].name+' paint applied.')
 }
 if(/^bay[0-2]$/.test(id)){
  bay=+id[3];noteUntil=0;fx('toggle')
  ann(bayLabel()+' S to store.'+(yard.builds[bay].fit?' Enter to load.':''))
 }
 const target=yard.builds[bay]
 if(id==='load'){
  if(yard.load_build(bay)){
   inspect=yard.fit[rackSlot];mountedAt=clock;save()
   buildFeedback('LOADED   /   '+num(bay+1),buildName(yard)+' loaded. '+coats[yard.paint].name+' paint.','forge')
  }else buildFeedback('EMPTY BAY','Choose a stored build to load.')
 }
 if(id==='store'){
  if(sameBuild(target))buildFeedback('ALREADY STORED',bayLabel()+' Already matches your fighter.')
  else if(!target.fit)storeBuild()
  else{
   overwrite='cancel';fx('toggle')
   ann('Replace '+buildName(target)+' in bay '+(bay+1)+' with '+buildName(yard)+'? Keep selected. Left or right to change choice. Enter to confirm or Escape to cancel.')
  }
 }
}
function storeBuild(){
 overwrite=''
 if(!yard.store_build(bay))return
 save()
 buildFeedback('STORED   /   '+num(bay+1),buildName(yard)+' stored in bay '+(bay+1)+'.','forge')
}
// The rack shows saved machines alongside the active fighter. Selecting
// a bay is a comparison only. Loading or storing is always a second action.
function paintStrip(x,y,bw,bh){
 const m=mobile
 rect(x,y,bw,bh,'#07182bf5','#375a76',2,11)
 big('PAINT',x+23,y+(m?36:30),m?38:32,W)
 big(m?'TAP A FINISH':'LEFT  /  RIGHT   TO PAINT',x+bw-23,y+(m?36:30),m?26:20,S,'right')
 const pitch=(bw-24)/coats.length
 for(let i=0;i<coats.length;i++){
  const active=i===yard.paint,id='paint'+i
  const l=x+17+i*pitch,t=y+(m?70:56),width=pitch-10,height=bh-(t-y)-15
  const col=active?G:focus===id?W:'#3c5c7a'
  rect(l,t,width,height,active?'#352918':'#142b43',col,active?4:2,7)
  const left=l+9,right=l+width-9,top=t+10,bottom=t+height-(m?44:38)
  ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip()
  const finish=i?coats[i].colors:PITDATA.paint.stock[yard.fit[1]]
  rect(left,top,right-left,bottom-top,grad(top,bottom,finish[0],finish[1],finish[2],finish[3]))
  const edge=right-width*.28
  path([edge+12,top,edge-16,bottom,right,bottom,right,top],grad(top,bottom,finish[5],finish[6],finish[7]))
  path([edge+12,top,edge-16,bottom],null,K,4)
  if(!i)for(let j=0;j<3;j++){
   const c=PITDATA.paint.stock[yard.fit[[0,2,3][j]]],p=left+(right-left)*j/4
   path([p+10,top,p-12,bottom,p+10,bottom,p+32,top],grad(top,bottom,c[0],c[2],c[3]))
  }
  rect(left,top,right-left,3,'#ffffff88');rect(left,bottom-3,right-left,3,'#07122355')
  ctx.restore()
  if(active){
   const cx=(left+right)/2,cy=(top+bottom)/2
   dot(cx,cy,m?21:16,K,G,2)
   path([cx-9,cy,cx-2,cy+7,cx+10,cy-7],null,W,5)
  }
  big(coats[i].name,l+width/2,bottom+(m?22:19),m?26:19,active?G:W,'center',width-7)
  zone(id,l,t,width,height)
 }
}
function buildStats(fit,x,y,bw,bh,large=false){
 const m=mobile,st=pit.stats(fit),current=large?st:pit.stats(yard.fit),vertical=m&&large
 const pitch=(vertical?bh:bw)/3
 ;[['HP',st.hp,C],['POWER',st.power,G],['GUARD',st.guard,'#95bdff']].forEach(([name,value,col],i)=>{
  if(vertical){
   const mid=y+(i+.5)*pitch
   if(i)rect(x+21,mid-pitch/2,bw-42,2,'#34516d')
   big(name,x+26,mid,34,col)
   big(''+value,x+bw-26,mid,53,W,'right')
  }else{
   const cx=x+(i+.5)*pitch
   if(i)rect(cx-pitch/2,y+12,2,bh-24,'#34516d')
   big(name,cx,y+bh*.29,large?24:m?25:18,col,'center')
   const delta=value-current[name.toLowerCase()]
   if(!delta)big(''+value,cx,y+bh*.68,large?44:m?40:31,W,'center')
   else{
    big(''+value,cx-pitch*.18,y+bh*.68,m?38:28,W,'center',pitch*.50)
    big((delta>0?'+':'')+delta,cx+pitch*.26,y+bh*.68,m?28:20,delta>0?lime:'#ff9076','center',pitch*.39)
   }
  }
 })
}
function buildRack(x,y,bw,bh){
 const m=mobile
 rect(x,y,bw,bh,'#07182bf5','#375a76',2,11)
 const top=y+(m?36:29),feedback=clock<noteUntil
 big('SAVED BUILDS',x+23,top,m?38:32,W)
 big(feedback?buildNote:m?'SELECT A BAY':'1 – 3   SELECT BAY',x+bw-23,top,m?29:21,feedback?G:S,'right',bw*.5)
 for(let i=0;i<3;i++){
  const b=yard.builds[i],active=i===bay,id='bay'+i,hot=focus===id
  const left=x+17,width=bw-34,t=y+(m?72:56)+i*(m?125:100),height=m?116:92,mid=t+height/2
  const ink=active?C:hot?W:'#385773'
  rect(left,t,width,height,active?'#124047':hot?'#1d3c56':'#10243a',ink,active?4:2,8)
  rect(left+13,t+12,m?58:45,height-24,active?C:'#29435d',null,0,5)
  big(''+(i+1),left+(m?42:35),mid,m?44:36,active?K:W,'center')
  const px=left+(m?135:106),text=left+(m?220:179)
  if(b.fit){
   const size=m?.26:.204,foot=t+height-8
   ringShadow(px,foot,size,ink)
   ctx.save();ctx.imageSmoothingQuality='high'
   fighter(b.fit,px,foot,size,1,i,{paint:b.paint})
   ctx.restore()
   const stats=m?334:218,span=left+width-stats-text-22
   big(buildName(b),text,mid-(m?20:16),m?39:29,W,'left',span)
   big(coats[b.paint].name+(sameBuild(b)?'   /   FITTED':''),text,mid+(m?23:18),m?28:20,sameBuild(b)?C:S,'left',span)
   buildStats(b.fit,left+width-stats-12,t+6,stats,height-12)
  }else{
   dot(px+11,mid,m?35:26,null,active?C:'#3d5d78',3)
   for(const axis of [0,1])rect(px+11-(axis?3:14),mid-(axis?14:3),axis?6:28,axis?28:6,active?C:'#567893')
   big('EMPTY BAY',text,mid,m?35:27,active?W:S)
   if(active)label('Store your fighter here.',left+width-23,mid,m?28:20,C,'right','Ui',width*.44)
   else stripe(left+width*.64,mid-5,width*.32,10,'#2a4057',8)
  }
  zone(id,left,t,width,height)
 }
}
function buildDraw(){
 const m=mobile,selected=yard.builds[bay]
 rect(0,0,w,h,'#071428')
 plate('garage',m?-434:-363,m?-23:5)
 if(m)rect(0,510,w,280,grad(510,766,'#07142800','#071428'))
 const shade=ctx.createLinearGradient(m?418:533,0,m?863:943,0)
 shade.addColorStop(0,'#07142800');shade.addColorStop(1,'#071428')
 rect(0,0,w,h,shade)
 rect(0,0,w,h,'#050f2450')
 pitHeader('BUILDS','Store your parts, name and paint.')
 const px=m?509:23,py=m?132:111,pw=m?428:615
 const accent=yard.paint?coats[yard.paint].colors[1]:C
 rect(px,py,pw,m?443:83,'#07182bf5','#385b77',2,11)
 if(m){
  big(buildName(yard),px+pw/2,py+55,50,C,'center',pw-42)
  button('rename',px+20,py+105,pw-40,85,'N   RENAME',B,36)
  buildStats(yard.fit,px,py+201,pw,231,true)
 }else{
  big(buildName(yard),px+25,py+42,47,C,'left',365)
  button('rename',px+400,py+12,201,58,'N   RENAME',B,27)
  rect(px,675,pw,102,'#07182bf5','#385b77',2,11)
  buildStats(yard.fit,px,675,pw,102,true)
 }
 zone('rename',px,py,pw,m?194:83)
 const cx=m?194:270,foot=m?552:637,sz=m?1.03:1.12
 glow(cx+45,foot-193,295,accent+'47')
 ringShadow(cx,foot,sz,accent)
 fighter(yard.fit,cx,foot,sz,1,1,{paint:yard.paint})
 const right=m?22:659,bw=w-right-(m?22:24)
 paintStrip(right,m?598:111,bw,m?196:177)
 buildRack(right,m?813:304,bw,m?454:363)
 const top=m?1289:689,bh=m?114:88
 button('back',right,top,m?258:188,bh,m?'‹   GARAGE':'ESC   GARAGE',B,m?37:29)
 button('store',right+(m?274:202),top,m?300:205,bh,'S   STORE   '+(bay+1),G,m?39:31)
 const lx=right+(m?590:421),lw=right+bw-lx
 const load='ENTER   LOAD   '+(bay+1)
 if(selected.fit)button('load',lx,top,lw,bh,load,C,m?39:31)
 else{
  rect(lx,top,lw,bh,'#10253c','#32506b',2,8)
  big(load,lx+lw/2,top+bh/2,m?39:31,'#7898b1','center')
 }
 if(!overwrite)return
 buttons=[]
 rect(0,0,w,h,'#020b1cda')
 const height=m?678:516,width=m?906:784,x=(w-width)/2,y=(h-height)/2
 rect(x,y,width,height,grad(y,y+height,'#1b3453','#0b192e'),'#6686a1',3,16)
 stripe(x+19,y+9,width-38,9,G)
 big('REPLACE BUILD   '+(bay+1)+'?',w/2,y+height*.15,m?57:47,G,'center')
 for(const [i,b] of [selected,yard].entries()){
  const anchor=x+width*(.25+.5*i)
  fighter(b.fit,anchor-(m?31:22),y+height*.53,m?.51:.38,1,1,{paint:b.paint})
  big(buildName(b),anchor,y+height*.60,m?40:33,i?C:W,'center',width*.44)
  big(coats[b.paint].name,anchor,y+height*.665,m?28:23,S,'center')
 }
 big('›',w/2,y+height*.405,m?102:73,G,'center')
 label(m?'Tap a choice or switch with the arrow keys.':'Left or right to choose. Escape keeps the old build.',w/2,y+height*.743,m?28:20,W,'center')
 const buttonY=y+height-bh-19,span=(width-65)/2,keep=overwrite==='cancel'
 button('cancel',x+24,buttonY,span,bh,keep?'ENTER   KEEP OLD':'KEEP OLD',keep?C:B,m?38:31)
 button('replace',x+41+span,buttonY,span,bh,keep?'REPLACE':'ENTER   REPLACE',keep?B:G,m?38:31)
}
