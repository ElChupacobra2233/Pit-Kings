// File handling is confined to an explicit action in the yard office.
// No selected bytes are applied until the comparison is confirmed. Ignore a
// file reader that finishes after the user leaves or selects another file.
let portSerial=0,portReview=null,portInput=null,previousAvailable=null
function canTransfer(){
 return shape==='office'&&office.tab==='options'&&street&&yard.pending<0
}
function cancelCopy(){
 portSerial++;portReview=null
 if(portInput){
  portInput.onchange=portInput.oncancel=null
  portInput.remove();portInput=null
 }
}
function hasPrevious(){
 if(newerSave)return false
 if(previousAvailable===null)previousAvailable=!!SaveTransfer.decode(beforeImport())
 return previousAvailable
}
function copyBytes(){
 return SaveTransfer.encode(profileSnapshot())
}
function exportCopy(){
 if(!canTransfer()||office.pending)return
 cancelCopy()
 const raw=copyBytes()
 if(!raw){officeMessage('This save could not be verified for export.',true);return}
 let url
 try{
  const a=document.createElement('a')
  url=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
  const name=(yard.callsign||callSign(yard.fit)).replaceAll(' ','-')
  const stamp=new Date().toISOString().slice(0,19).replaceAll(':','')
  a.href=url;a.download='Pit-Kings-'+name+'-'+stamp+SaveTransfer.SUFFIX
  document.body.appendChild(a)
  try{a.click()}finally{a.remove()}
  officeMessage('Copy prepared. Check your downloads.')
 }catch{
  officeMessage('Download blocked. Check your browser settings.',true)
 }finally{
  if(url)setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
}
function reviewCopy(text,source){
 if(newerSave)return
 if(!canTransfer()||office.pending)return
 const next=SaveTransfer.decode(text)
 if(!next){officeMessage('Invalid or incomplete save. Your game is unchanged.',true);return}
 const current=copyBytes()
 if(!current){officeMessage('Could not protect this save. Import canceled.',true);return}
 // Device preferences belong to this installation. A silent transfer should
 // never enable sound or motion on the receiving machine.
 stampProfile(next);next.muted=muted;next.reduced=motionPreference
 if(current===SaveTransfer.encode(next)){officeMessage('This save is already loaded.');return}
 portReview={text,current,source}
 officeConfirm(new Yard(next.yard),source)
}
function previewPrevious(){
 if(newerSave)return
 if(!canTransfer()||office.pending)return
 cancelCopy()
 reviewCopy(beforeImport(),'previous')
}
function importCopy(){
 if(newerSave)return
 if(!canTransfer()||office.pending)return
 cancelCopy()
 const serial=portSerial
 const active=()=>serial===portSerial&&canTransfer()&&!office.pending
 const input=document.createElement('input')
 portInput=input;input.type='file';input.accept='.json,application/json';input.hidden=true
 input.oncancel=()=>{if(active())cancelCopy()}
 input.onchange=async()=>{
  const file=input.files?.[0]
  input.remove()
  if(serial===portSerial)portInput=null
  if(!file||!active())return
  if(file.size>SaveTransfer.MAX_BYTES){officeMessage('File too large. Choose a Pit Kings save.',true);return}
  try{
   const text=await file.text()
   if(active())reviewCopy(text,'file')
  }catch{
   if(active())officeMessage('Could not read that file. Try another copy.',true)
  }
 }
 try{document.body.appendChild(input);input.click()}
 catch{cancelCopy();officeMessage('Your browser could not open a file picker.',true)}
}
function commitCopy(){
 if(!canTransfer()||!office.pending||!portReview)return
 if(newerSave){cancelCopy();officeOptions();return}
 const review=portReview
 cancelCopy()
 const next=SaveTransfer.decode(review.text)
 if(!next||review.current!==copyBytes()||
    (review.source==='previous'&&beforeImport()!==review.text)){
  officeOptions();officeMessage('Save changed. Review it again before importing.',true);return
 }
 stampProfile(next);next.muted=muted;next.reduced=motionPreference
 // Use exactly the same stale-tab, backup and write checks as normal play.
 if(!writeProfile(next,review.current)){
  officeOptions();officeMessage(newerSave?storageWarning():'Import canceled. Check storage and other open tabs.',true);return
 }
 previousAvailable=true
 officeOptions()
 applyProfile(next)
 // Clear transient inputs and previews left by the previous profile. The
 // inventory, films and flags above come only from the new snapshot.
 pit=new Pit();recorder=finishingTape=sparring=film=beltFight=null
 titleCard.cup=titleCard.rival=room.cup=room.rival=0
 rackSlot=0;inspect=yard.fit[0];ringPanel='';buildAt=burstAt=-99
 walk.x=170;walk.y=613;walk.step=0;walk.facing=1
 sparks=[];floaters=[];arcs=[];lasers=[];noticeEnd=0;focus=''
 saveRecovered=false
 if(yard.pending>=0){
  ann('Save loaded. Choose what to do with your pending relic.')
 }else{
  shape='office';officeOptions()
  officeMessage('Save loaded. You can undo the import here.')
 }
 fx('install');syncMusic();draw()
}
