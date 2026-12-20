const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d',{alpha:false})
const $=id=>document.getElementById(id)
const usingPad=()=>typeof pad!=='undefined'&&pad.active
const g=new Rig(),yard=new Yard(), G='#ffbe34',C='#54f7e1',W='#fff6db',K='#071424',B='#142f48',S='#aac5da',R='#ff6951'
let art={},sounds={},audio=null,t=0,last=0,acc=0,paused=false,shape='',muted=false,focus='',shove=0,tip='',tipEnd=0,over=false,best=false,started=false,buttons=[],sparks=[],floaters=[],arcs=[],mobile=false,h=800,w=1360,scale=1,ox=400,oy=0
const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)')
let motionPreference=null,reduced=motionQuery.matches
motionQuery.addEventListener?.('change',e=>{if(motionPreference===null)reduced=e.matches})
const names=['claw','arm','head','motor','arm','claw']
const machines=['MINER','MAMMOTH','ATLAS','VIPER'],faces=['Head','Turbine','Stacks']
const num=n=>String(n).padStart(2,'0')
const task=()=>g.jobs[g.job],titleOf=j=>machines[j.machine]+'  /  DECK '+(j.deck+1)+' OF '+(j.machine+1)
const partName=n=>n==='Head'?faces[task().deck]:n
let page=0,equipped=[0,0,0],tab='work',music=null,musicGain=null,clock=0,notice='',noticeEnd=0,banked=0,discovery=false,settled='',startDeck=0,prevDeck=null,storageOK=true
let campaignReplay=false,tripReceipt=null
// Film is optional. A damaged or outdated reel cannot block access to the yard.
let lastBout={},pinnedBout={}
const sponsors=typeof Sponsors==='undefined'?null:new Sponsors()
const railSeries=typeof LastFreight==='undefined'?null:new LastFreight()
function readFilm(data){
 return data&&typeof Tape!=='undefined'?Tape.validate(data):{}
}
const firstCompletion=()=>!campaignReplay&&yard.complete()
// A current snapshot must preserve its saved state under normal loading.
// Incomplete profiles must not silently reset a wallet or duplicate a receipt.
const profileVersion=7,profileKey='cut_iron_07',backupKey=profileKey+'_bak'
const priorKey=profileKey+'_before_import',migrationKey=profileKey+'_migrated'
const legacyKey='cut_iron_06'
const profileReader=typeof SaveTransfer==='undefined'?1:SaveTransfer.READER
function stampProfile(o){
 if(o.version>profileVersion||o.reader>profileReader)return o
 o.version=profileVersion
 if(profileReader>1)o.reader=profileReader
 return o
}
// Optional fields omitted by a stock loadout must also be listed here.
const yardFields=new Set(Object.keys(yard.dump()))
const bayFields=new Set(['fit','callsign','paint'])
function foreignYard(data){
 const extra=(row,fields)=>row&&typeof row==='object'&&!Array.isArray(row)&&Object.keys(row).some(k=>!fields.has(k))
 return extra(data,yardFields)||Array.isArray(data?.builds)&&data.builds.some(b=>extra(b,bayFields))
}
let migration=null,newerSave=false,temporarySave=false
function storageWarning(){
 if(!newerSave)return 'Saving unavailable. Keep this session open.'
 return 'Newer save protected. '+(temporarySave?'Temporary game only.':saveRecovered?'Backup open read-only.':'Autosave is off.')
}
let observedSave=null,saveBlocked=false,saveRecovered=false
function sameProfileValue(saved,clean){
 if(Array.isArray(clean))return Array.isArray(saved)&&saved.length===clean.length&&
  clean.every((v,i)=>sameProfileValue(saved[i],v))
 if(clean&&typeof clean==='object')return !!saved&&typeof saved==='object'&&
  Object.keys(clean).every(k=>sameProfileValue(saved[k],clean[k]))
 return saved===clean
}
function decodeProfile(raw,version=profileVersion){
 if(raw==null)return null
 let o
 try{o=JSON.parse(raw)}catch{return null}
 if(!o||!o.yard||!Number.isSafeInteger(o.yard.cash)||o.yard.cash<0)return null
 if(o.job!=null&&(!Number.isInteger(o.job)||o.job<0||o.job>=18))return null
 if(version<6)return o.version==null||o.version===version?o:null
 if(o.version!==version||!Number.isInteger(o.job)||o.job>o.yard.unlocked||foreignYard(o.yard))return null
 if(o.reader!==undefined&&(!Number.isInteger(o.reader)||o.reader<1||o.reader>profileReader))return null
 if(o.campaignReplay!==undefined&&typeof o.campaignReplay!=='boolean')return null
 if(typeof o.muted!=='boolean'||(o.reduced!=null&&typeof o.reduced!=='boolean'))return null
 if(!Number.isSafeInteger(o.banked)||o.banked<0||typeof o.best!=='boolean'||typeof o.discovery!=='boolean')return null
 let clean
 try{clean=new Yard(o.yard).dump()}catch{return null}
 for(const key of ['cash','seed','pending','unlocked','levels','installed','seen','cleared','best',
  'wins','built','mod','deal','wanted','rank','high','expansion','spins','pots',
  'rack','fit','cups','tier','bout','spares','spare_serial']){
  if(!sameProfileValue(o.yard[key],clean[key]))return null
 }
 for(const key of ['callsign','paint','builds','cup_bounties','viper_win','route','linked','line','foreman','dispatch']){
  if(key in o.yard&&!sameProfileValue(o.yard[key],clean[key]))return null
 }
 for(const key of ['line','foreman','dispatch']){
  if(o.yard[key]&&Object.keys(o.yard[key]).length!==Object.keys(clean[key]).length)return null
 }
 return o
}
// Never treat a save from a later game as corrupt. This applies to all
// three files and is checked again just before an autosave or replacement.
function slot(key,version){
 const copies=[key,key+'_bak',key+'_before_import'].map(k=>localStorage.getItem(k)??null)
 for(const [i,raw] of copies.entries()){
  if(raw===null)continue
  let value
  try{value=JSON.parse(raw)}catch{
   // A cut-off snapshot may still have a legible version prefix.
   const n=Number(raw.match(/"version"\s*:\s*(\d+)/)?.[1])
   const prefix={version:n,reader:Number(raw.match(/"reader"\s*:\s*(\d+)/)?.[1])}
   value=i===2?{profile:prefix}:prefix
  }
  const p=i===2?value?.profile:value
  // Later builds can add Yard fields without moving the storage key.
  if(p?.version>version||p?.reader>profileReader||i===2&&value?.transfer>1||foreignYard(p?.yard)){
   newerSave=saveBlocked=true;storageOK=false
  }
 }
 return copies
}
function readProfile(){
 saveRecovered=saveBlocked=newerSave=temporarySave=false;storageOK=true;migration=null
 let skipped=false
 try{
  const copies=slot(profileKey,profileVersion)
  observedSave=copies[0]
  if(copies.some(v=>v!==null)||localStorage.getItem(migrationKey)!=null){
   const main=decodeProfile(copies[0]),backup=decodeProfile(copies[1])
   if(main)return main
   if(backup){saveRecovered=true;return backup}
   temporarySave=newerSave
   // Do not roll back to a different career when both v7 files are bad.
   saveBlocked=true;storageOK=false;return null
  }
  const old=slot(legacyKey,6)
  if(old.some(v=>v!==null)){
   const main=decodeProfile(old[0],6),backup=decodeProfile(old[1],6)
   if(!main&&!backup){saveBlocked=true;storageOK=false;temporarySave=newerSave;return null}
   saveRecovered=!main
   if(saveBlocked)return main||backup
   migration={old,backup:main&&backup&&old[0]!==old[1]?JSON.stringify(stampProfile(backup)):null,
    undo:old[2]&&typeof SaveTransfer!=='undefined'&&SaveTransfer.decode(old[2])?old[2]:null}
   return stampProfile(main||backup)
  }
  for(const key of ['cut_iron_05','cut_iron_04','cut_iron_03','cut_iron_02']){
   const raw=localStorage.getItem(key)??null
   if(raw===null)continue
   const profile=decodeProfile(raw,Number(key.slice(-2)))
   if(profile){saveRecovered=skipped;return profile}
   skipped=true
  }
 }catch{skipped=true}
 saveBlocked=skipped;storageOK=!skipped
 return skipped?null:{}
}
// Migrate only into empty slots. If a write fails, remove only bytes this
// attempt wrote. A stale tab must never replace the source or a newer copy.
function promoteProfile(next){
 const source=slot(legacyKey,6)
 if(saveBlocked||source.some((v,i)=>v!==migration.old[i]))return false
 const writes=[[profileKey,next],[backupKey,migration.backup||next]]
 if(migration.undo)writes.push([priorKey,migration.undo])
 writes.push([migrationKey,'6'])
 const created=[]
 try{
  for(const [k,v] of writes){
   if(localStorage.getItem(k)!=null)return false
   localStorage.setItem(k,v)
   created.push([k,v])
   if(localStorage.getItem(k)!==v)return false
  }
  migration=null;observedSave=next
  return true
 }finally{
  if(migration)for(const [k,v] of created.reverse()){
   try{if(localStorage.getItem(k)===v)localStorage.removeItem(k)}catch{}
  }
 }
}
function loadState(){
 const o=readProfile()
 if(!o){if(!started){paused=true;halt()}return false}
 return applyProfile(o)
}
function applyProfile(o){
 muted=!!o.muted
 motionPreference=typeof o.reduced==='boolean'?o.reduced:null
 reduced=motionPreference??motionQuery.matches
 yard.restore(o.yard||{})
 sponsors?.restore(yard,o.stamps)
 railSeries?.load_profile(yard,o.version===profileVersion?o.lastFreight:null)
 equipped=[...yard.levels]
 career=cap(o.job|0,0,yard.unlocked)
 g.reset(career,...equipped);over=false;shape='';settled='';street=true;paused=true;yardFocus='';halt()
 banked=Number.isSafeInteger(o.banked)&&o.banked>=0?o.banked:0;discovery=!!o.discovery;best=!!o.best
 campaignReplay=o.campaignReplay===true;tripReceipt=null
 lastBout=readFilm(o.lastBout)
 pinnedBout=readFilm(o.pinnedBout)
 if(yard.pending>=0){
  street=false;paused=false;over=true;shape='loot'
  g.decided=g.done=g.won=g.captured=g.settled=true;g.score=banked;g.cuts=0
  if(campaignReplay&&yard.dispatch.legs.some(Boolean))tripReceipt=restoreStop(career)
  ann(relicPrompt())
  if(Array.isArray(o.caught)&&o.caught.length<=6&&o.caught.every(n=>['Head','Motor','Arm','Claw'].includes(n)))g.caught=o.caught.slice()
 }
 return true
}
function profileSnapshot(job=saveIndex()){
 const o={version:profileVersion,muted,reduced:motionPreference,job,banked,discovery,best,yard:yard.dump()}
 if(sponsors)o.stamps=sponsors.dump()
 const rail=railSeries?.snapshot(yard)
 if(rail)o.lastFreight=rail
 if(lastBout.v)o.lastBout=lastBout
 if(pinnedBout.v)o.pinnedBout=pinnedBout
 if(yard.pending>=0){o.campaignReplay=campaignReplay;o.caught=g.caught.slice()}
 return stampProfile(o)
}
function save(job=saveIndex()){
 return writeProfile(profileSnapshot(job))
}
function beforeImport(){
 try{return localStorage.getItem(priorKey)}catch{return null}
}
function writeProfile(snapshot,prior=''){
 storageOK=false
 let undo=null,protect=false,primary=null
 if(saveBlocked)return false
 try{
  const next=JSON.stringify(snapshot)
  const copies=slot(profileKey,profileVersion)
  primary=copies[0]
  const backup=copies[1]
  // Avoid overwriting progress from another tab. Rotate only distinct,
  // verified primary snapshots so a reload never replaces a good backup.
  if(saveBlocked||primary!==observedSave||!decodeProfile(next))return false
  if(migration){
   if(prior||copies.some(v=>v!==null))return false
   storageOK=promoteProfile(next)
   return storageOK
  }
  const keep=primary!==next&&decodeProfile(primary)?primary:decodeProfile(backup)?backup:next
  if(backup!==keep){
   localStorage.setItem(backupKey,keep)
   if(localStorage.getItem(backupKey)!==keep)return false
  }
  if(prior&&primary!==next){
   undo=beforeImport();protect=true
   localStorage.setItem(priorKey,prior)
   if(beforeImport()!==prior)return false
  }
  if(primary!==next){
   localStorage.setItem(profileKey,next)
   if(localStorage.getItem(profileKey)!==next)return false
  }
  observedSave=next;storageOK=true
 }catch{storageOK=false}
 finally{
  // A quota failure on the final write must not silently consume Undo.
  // Never undo a successful import or overwrite a newer tab's snapshot.
  if(protect&&!storageOK){
   try{
    if((localStorage.getItem(profileKey)??null)===primary&&beforeImport()===prior){
     if(undo==null)localStorage.removeItem(priorKey)
     else localStorage.setItem(priorKey,undo)
    }
   }catch{} // The original save is still authoritative.
  }
 }
 return storageOK
}
function setReduced(value){
 motionPreference=typeof value==='boolean'?value:null
 reduced=motionPreference??motionQuery.matches
 return save()
}
function syncMusic(){
 if(crewCue&&shape!=='roll'&&shape!=='reunion'&&shape!=='terminus')crewCall('')
 if(shape!=='line')setLineBusy(false)
 if(!audio)return
 const now=audio.currentTime, quiet=muted||document.hidden
 musicBus.gain.setTargetAtTime(quiet?0:1,now,.005)
 effectsBus.gain.setTargetAtTime(quiet?0:1,now,.005)
 if(quiet){
  waitingFX.clear()
  for(const voice of activeFX)voice.stop(now+.03)
  return
 }
 const key=songKey()
 if(key==='terminus'&&(!music||track!==key)){
  for(const cue of railWarnings)if(!sounds[cue])requestClip(cue)
 }
 if(key==='linefloor'&&(!music||track!==key)){
  // Warm only on entering the workshop, after a successful audio gesture.
  for(const cue of ['gateplate','gatecoil','dropplate','dropcoil','binfull','stamp','tinready','linebeat']){
   if(!sounds[cue])requestClip(cue)
  }
 }
 if(!sounds[key]){requestClip(key);return}
 if(music&&track!==key){
  songOffsets[track]=(now-songStarted)%music.buffer.duration
  musicGain.gain.setTargetAtTime(0,now,.055)
  music.stop(now+.32);music=null
  if(lineBeat){lineBeat.stop(now+.32);lineBeat=lineGain=null}
 }
 if(!music){
  track=key;music=audio.createBufferSource();musicGain=audio.createGain();music.buffer=sounds[key]
  music.loop=true;music.connect(musicGain);musicGain.connect(musicBus)
  const offset=songOffsets[key]||0
  songStarted=now-offset
  musicGain.gain.value=0;music.start(now,offset)
 }
 if(key==='linefloor'&&sounds.linebeat&&!lineBeat){
  // If decoding finishes late, join the current phrase at its exact offset.
  lineBeat=audio.createBufferSource();lineBeat.buffer=sounds.linebeat;lineBeat.loop=true
  lineGain=audio.createGain();lineGain.gain.value=0
  lineBeat.connect(lineGain);lineGain.connect(musicGain)
  lineBeat.start(now,(now-songStarted)%lineBeat.buffer.duration)
  lineGain.gain.setTargetAtTime(lineActive?10**(-3/20):0,now,.05)
 }
 const dim=shape==='arena'?!!ringPanel:!!shape
 const db=shape==='freight'&&freight.page==='reveal'&&freight.time>=1.35?-31:['workbench','linefloor','platform','daybreak'].includes(key)?-18:dim?-21:-16
 musicGain.gain.setTargetAtTime(10**(db/20),now,.05)
}
let lineBeat=null,lineGain=null,lineActive=false
function setLineBusy(active){
 active=shape==='line'&&!!active
 if(active===lineActive)return
 lineActive=active
 if(lineGain)lineGain.gain.setTargetAtTime(active?10**(-3/20):0,audio.currentTime,.05)
}
let musicBus,effectsBus,songStarted=0
const loadingClips=new Set(),waitingFX=new Set(),activeFX=new Set(),songOffsets={}
const effectDB={step:-14,toggle:-5.5,hit:-10,weld:-6.5,forge:-8.5,bell:-8,sell:-7,install:-7,smash:-5}
// Tuning away cancels both a pending decode and an already playing call.
let crewCue='',crewVoice=null,crewGain=null
function crewCall(key){
 if(crewCue)waitingFX.delete(crewCue)
 if(crewVoice){
  // A picked crew can change halfway through a ringing sample.
  crewGain.setTargetAtTime(0,audio.currentTime,.002)
  crewVoice.stop(audio.currentTime+.016)
  crewVoice=crewGain=null
 }
 crewCue=key
 if(key)fx(key)
}
function songKey(){
 if(shape==='terminus'||((shape==='arena'||shape==='replay')&&typeof pit!=='undefined'&&pit.cup===3))return 'terminus'
 if(shape==='reunion')return 'daybreak'
 if(shape==='roll')return 'platform'
 if(shape==='line')return 'linefloor'
 if(['arena','fightRoom','replay','championships'].includes(shape))return 'arena'
 if(['garage','cups','spares','builds','link'].includes(shape))return 'workbench'
 return !street&&g.rush?(inFight()?'titans':'rush'):'yard'
}
function decodeBytes(url){
 const encoded=url.slice(url.indexOf(',')+1)
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded)
 const str=atob(encoded), bytes=new Uint8Array(str.length)
 for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)
 return bytes
}
function requestClip(key){
 if(loadingClips.has(key)||!asset[key]?.startsWith('data:audio'))return
 loadingClips.add(key)
 // Decode only the requested sounds, off the initial input event. A late
 // song must never replace the one chosen on a more recent screen.
 setTimeout(async()=>{
  try{
   sounds[key]=await audio.decodeAudioData(decodeBytes(asset[key]).buffer)
   if(waitingFX.delete(key))fx(key)
   if(key===songKey()||(key==='linebeat'&&shape==='line'))syncMusic()
  }catch{waitingFX.delete(key)}
  finally{loadingClips.delete(key)}
 },0)
}
// Prepare the first button, footstep and bell in parallel with the art.
// Offline decoding can run before a user gesture without starting playback.
async function warmCues(){
 const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext
 if(muted||!Offline)return
 try{
  const decoder=new Offline(1,1,44100)
  for(const key of ['toggle','step','bell']){
   if(asset[key]&&!sounds[key]&&!loadingClips.has(key)){
    const sound=await decoder.decodeAudioData(decodeBytes(asset[key]).buffer)
    if(!loadingClips.has(key))sounds[key]=sound
   }
  }
 }catch{} // First-use decoding remains available.
}
function unlockAudio(){
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)()
   musicBus=audio.createGain();musicBus.connect(audio.destination)
   effectsBus=audio.createGain();effectsBus.connect(audio.destination)
   setTimeout(syncMusic,0)
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
const railWarnings=['lfplate','lfram','lfsiphon','lfpress']
function effectDb(key){
 const db=effectDB[key]??-4
 if(shape!=='arena'||!reduced)return db
 if(railWarnings.includes(key))return db+3
 // Shortened turns can put the next hit on top of the warning.
 if(['toggle','guard','punch','smash','sever'].includes(key)){
  for(const voice of activeFX){
   if(railWarnings.some(name=>voice.buffer===sounds[name]))return db-10
  }
 }
 return db
}
function fx(key){
 if(muted||document.hidden||!audio||!asset[key])return
 if(!sounds[key]){waitingFX.add(key);requestClip(key);return}
 const a=audio.createBufferSource(),v=audio.createGain()
 a.buffer=sounds[key];v.gain.value=10**(effectDb(key)/20)
 a.connect(v);v.connect(effectsBus)
 if(key==='hit'||key==='cut'||key==='bank')a.playbackRate.value=.96+Math.random()*.12
 if(key===crewCue){crewVoice=a;crewGain=v.gain}
 activeFX.add(a)
 a.onended=()=>{activeFX.delete(a);if(crewVoice===a)crewVoice=crewGain=null}
 a.start()
}
let fullHeight=false
const tallPanel=()=>shape==='controls'||shape==='line'||shape==='roll'||shape==='terminus'||shape==='reunion'
function size(){
 const css=getComputedStyle(document.body)
 let X=document.body.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight),Y=document.body.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)
 mobile=X/Y<1.14;w=mobile?960:1360;h=mobile?1430:800;ox=mobile?0:400;oy=mobile?278:0
 fullHeight=tallPanel()
 if(shape==='line')lineDesk.dirty=true
 if(shape==='roll')rollHover=null
 if(shape==='controls')controlDesk.hover=null
 if(mobile&&fullHeight)h=Math.min(1960,Math.max(h,Math.floor(Y*w/X-pad.height())))
 let fit=Math.min(X/w,Y/(h+pad.height()))
 pad.resize(fit)
 canvas.style.width=w*fit+'px';canvas.style.height=h*fit+'px'
 scale=Math.min(2.25,Math.max(.72,window.devicePixelRatio*fit))
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
}
function ann(s){$('access').textContent=s}
function tipFor(s,time=2){tip=s;tipEnd=t+time;ann(s)}
function go(n,id=-1){
 if(id>=0&&!yard.available(id))return
 if(yard.pending!==-1||(n!==18&&n>yard.unlocked)||n<0)return
 prevDeck=over&&!g.rush&&n!==18&&n===g.job+1&&task().rig===g.jobs[n].rig?{job:task(),alive:g.parts.map(a=>a.alive)}:null
 startDeck=clock;equipped=n===18?yard.loadout():[...yard.levels]
 unsealed=-50
 if(n===18&&id>=0){
  contractPay=yard.bounty(id);firstPlan=!yard.wins[id]
  g.battle_reset(id,...equipped,yard.wins[id])
 }else if(n===18){rollRank=yard.rank;g.rush_reset(yard.seed,yard.rank,yard.expansion,...equipped)}
 else{career=n;g.reset(n,...equipped)}
 halt();street=false;shape='';settled='';paused=false;over=false;focus='';best=false;tip='';floaters=[];sparks=[];arcs=[];lasers=[]
 closeAt=0;burstAt=-99;acc=0;shove=0;save()
 tripReceipt=null
 let brief=task().goal
 if(inFight())brief+=contractPay?'. Bounty $'+contractPay:'. No bounty. Win to keep your haul.'
 else if(!g.rush)brief+='. Bank $'+task().target+'. '+modeLine()
 if(!g.rush&&yard.trip_job()===g.job)brief=crewCaption()+'. '+brief
 ann(brief)
 fx(titan()?'roar':'toggle');syncMusic()
}
function rect(x,y,w,h,c,stroke=null,lw=1,r=0){
 ctx.beginPath();if(!r)ctx.rect(x,y,w,h);else if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)
 if(c){ctx.fillStyle=c;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
}
function dot(x,y,r,c,stk,l=2){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(c){ctx.fillStyle=c;ctx.fill()}if(stk){ctx.strokeStyle=stk;ctx.lineWidth=l;ctx.stroke()}
}
function path(a,c,stroke=null,lw=2){
 ctx.beginPath();ctx.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)ctx.lineTo(a[j],a[j+1])
 if(c){ctx.closePath();ctx.fillStyle=c;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
}
function label(txt,x,y,sz,col=W,align='left',f='Ui',max=9999){
 ctx.font=sz+'px '+f+',sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(txt,x,y,max)
}
const big=(s,x,y,sz,c=W,a='left',mw=9999)=>label(s,x,y,sz,c,a,'Rig',mw)
function grad(y,end,...cols){let d=ctx.createLinearGradient(0,y,0,end);cols.forEach((c,i)=>d.addColorStop(i/(cols.length-1),c));return d}
function glow(x,y,r,col){let d=ctx.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,'rgba(0,0,0,0)');rect(x-r,y-r,2*r,2*r,d)}
function circleBolt(x,y,r=8){dot(x,y,r,'#0a1421','#41607a',1);dot(x,y-1,r*.65,'#66849f');path([x-r*.4,y-r*.36,x+r*.37,y+r*.25],null,'#132e43',r*.25)}
function stripe(x,y,w,h,c,a=15){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();for(let i=-2*a;i<w+2*a;i+=2*a)path([x+i,y+h,x+i+h*.65,y,x+i+a+h*.65,y,x+i+a,y+h],c);ctx.restore()}
function zone(id,x,y,wx,hy,dx=0,dy=0){buttons.push({id,x:x+dx,y:y+dy,w:wx,h:hy})}
function hit(mx,my){return buttons.slice().reverse().find(b=>mx>=b.x&&my>=b.y&&mx<=b.x+b.w&&my<=b.y+b.h)?.id||''}
function im(k,x,y,flip=false,mag=1){
 const a=art[k];ctx.save();ctx.translate(x,y);ctx.scale(flip?-mag:mag,mag)
 ctx.drawImage(a,-a.naturalWidth/2,-a.naturalHeight/2);ctx.restore()
}
function gear(x,y,r,ang){
 ctx.save();ctx.translate(x,y);ctx.rotate(ang)
 for(let j=0;j<12;j++){ctx.rotate(Math.PI/6);path([-10,-r*.8,0,-r-4,12,-r+1,9,-r*.7],'#af3e39','#3c1725',3)}
 dot(0,0,r*.77,'#872b2b','#ef6b43',3);dot(0,0,r*.45,'#2b1829','#bd462c',3);circleBolt(0,0,10);ctx.restore()
}
function sprite(k,j=task(),idx=-1){
 if(j.battle>=0&&j.battle<3&&k!=='frame')return 'boss'+j.battle+'_'+k
 if(j.models&&k!=='frame')return ['','mammoth_','atlas_','viper_'][idx===-1?j.machine:j.models[idx]]+k
 if(k==='frame'||!j.machine)return k
 return (j.deck&&['head','body'].includes(k)?'deck'+j.deck:j.machine===1?'mammoth':'atlas')+'_'+k
}
function bulkhead(j){
 let red=j.machine===1,edge=red?'#ff9d4a':'#80dcff',metal=red?'#973924':'#326b92',beam=red?'#8bff95':'#e291ff'
 if(j.machine===3){edge=lime;metal='#458851';beam='#6affea'}
 // The elevator carries the machine's entire spine, with a fresh bank of parts per deck.
 for(const side of [1,-1]){
  ctx.save();ctx.translate(480,0);ctx.scale(side,1)
  let reach=j.machine===2?391:330
  for(let i=0;i<2;i++){
   let x=185+i*37
   path([x,158,x,70+i*32,reach-34,70+i*32,reach+4,118+i*32,reach+4,232],null,K,30)
   path([x,158,x,70+i*32,reach-34,70+i*32,reach+4,118+i*32,reach+4,232],null,metal,17)
   path([x,158,x,68+i*32,reach-34,68+i*32],null,edge,4)
  }
  path([82,150,144,42,214,42,239,125,reach-65,125,reach-26,175,reach-26,233,251,273,191,220,99,197],metal,K,9)
  path([118,154,155,54,201,54,217,134,237,164],null,edge,12)
  for(let i=0;i<4;i++)rect(148+i*13,78,8,35,K,null,0,2)
  rect(247,150,reach-282,82,'#1d324a',K,6,8)
  for(let y of [168,188,208])rect(257,y,reach-303,7,beam,null,0,2)
  rect(reach-35,138,68,153,grad(137,295,edge,metal,'#20304a'),K,7,10)
  for(let y of [160,180,246,265])rect(reach-27,y,52,9,'#0b192d',null,0,3)
  dot(reach-2,215,23,K,edge,4);dot(reach-2,215,13,beam);circleBolt(reach-2,215,8)
  if(j.deck>0||j.machine===2){
   rect(94,-26,50,249,'#213551',K,8,7)
   for(let k=0;k<8;k++)rect(100,1+k*25,37,11,metal,K,2)
   if(j.deck===1)stripe(100,11,39,77,edge,9)
  }
  ctx.restore()
 }
}
function assembly(j,alive,shift=0){
 ctx.save();ctx.translate(0,shift)
 if(j.battle>=0&&j.battle<3)im('boss'+j.battle+'_shell',480,204)
 else if(j.machine)bulkhead(j)
 im('frame',480,235);im(sprite('body',j),480,240)
 const bob=reduced?0:Math.sin(t*1.5)*1.6
 for(let i of [1,4,0,5,2,3]){
  if(!alive[i])continue
  const a=g.parts[i]
  im(sprite(names[i],j,i),a.p.x,a.p.y+(i===2?bob:0),i>3)
 }
 if(alive[2]&&!j.machine&&!titan()){glow(480,123,80,'#21eaff42');dot(470,113+bob,5,'#eeffffcf')}
 if(!alive[3]){rect(443,244,74,59,K,'#324962',3,8);for(let i=0;i<5;i++)rect(453+i*12,258,6,30,'#354d68')}
 ctx.restore()
}
function board(){
 ctx.save();ctx.translate(ox,oy);ctx.beginPath();ctx.rect(0,0,960,800);ctx.clip()
 if(!reduced&&shove>0)ctx.translate(Math.sin(t*310)*shove,Math.cos(t*256)*shove)
 ctx.drawImage(art.foundry,-6,-33-47*task().deck,972,972)
 if(inFight())rect(0,0,960,800,grad(0,800,tinted[g.battle]+'55','#5d0e5948','#170e3366'))
 else if(g.rush)rect(0,0,960,800,grad(0,800,'#07785475','#17404837','#05152049'))
 else if(task().machine)rect(0,0,960,800,grad(0,800,...(task().machine===1?['#ab452c4a','#49292940','#1209100a']:['#5637bd66','#1d23562a','#3613543d'])))
 rect(0,0,960,800,grad(0,800,'#02132c35','#0515280d','#040f20a6'))
 for(let i=0;i<35;i++){
  let x=38+(i*113.55)%885+Math.sin(t*.68+i)*9,y=710-((i*87.75+t*(9+i%10))%700)
  dot(x,y,i%4===2?1.9:1.2,i%2?'#ffa74c99':'#ffe8a553')
 }
 for(let d of [-1,1]){
  let x=480+d*126
  path([x,-10,x,197],null,'#071321',18);path([x,-10,x,197],null,'#42526a',8)
  for(let j=0;j<10;j++)rect(x-10,j*21,20,11,'#172c41','#061225',3,2)
  rect(x-16,101,32,68,'#77502b',K,6,4);stripe(x-12,112,24,34,'#dea229',10)
 }
 let sliding=prevDeck&&!reduced&&clock-startDeck<.56&&!g.balls.length
 if(sliding){
  let k=(clock-startDeck)/.56;k=k*k*(3-2*k)
  ctx.save();ctx.beginPath();ctx.rect(0,0,960,408);ctx.clip()
  assembly(prevDeck.job,prevDeck.alive,-414*k)
  assembly(task(),g.parts.map(a=>a.alive),414*(1-k))
  ctx.restore()
 }else assembly(task(),g.parts.map(a=>a.alive))
 if(g.cuts&&!sliding)for(let i=0;i<6;i++){
  let a=g.parts[i];if(!a.alive)continue
  let dim=art[names[i]],bw=dim.naturalWidth*.85,bh=dim.naturalHeight*.85
  zone('cut'+i,a.p.x-bw/2,a.p.y-bh/2,bw,bh,ox,oy)
 }
 if(g.rescues){
  rect(337,656,286,20,'#133f54',C,2,9)
  for(let n=0;n<6;n++){
   let x=352+n*18+(reduced?0:(t*55)%18)
   for(let d of [-1,1]){
    let xx=480+d*(480-x)
    path([xx-d*5,660,xx,666,xx-d*5,672],null,C,4)
   }
  }
  rect(392,649,176,32,K,C,2,5)
  big('AUTO SORT  '+g.rescues,480,664,24,C,'center')
 }
 for(let p of g.pegs){
  dot(p.x,p.y+6,19,K);dot(p.x,p.y,16,grad(p.y-15,p.y+15,'#edffff','#567491'),K,5);dot(p.x,p.y,10,'#476783','#182a47',2);dot(p.x-3,p.y-3,5,'#add4ec')
 }
 for(let [i,b] of g.bars.entries()){
  let a=b.p,c=focus==='flip'+i?C:G
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(b.angle);ctx.scale(b.half/84,1)
  rect(-102,-15,204,41,K,null,0,20);rect(-100,-18,200,36,grad(-15,15,'#fff796',c,'#bc6224'),K,4,18)
  rect(-78,-10,156,20,'#203852',null,0,9)
  stripe(-65,-7,130,14,c,10);circleBolt(-82,0,9);circleBolt(82,0,9)
  ctx.restore()
  dot(a.x,a.y,27,K,'#657d8c',3);dot(a.x,a.y,21,'#203e58','#101b2a',2)
  ctx.beginPath();ctx.arc(a.x,a.y,12,.6,5.3);ctx.lineWidth=4;ctx.strokeStyle=W;ctx.stroke()
  path([a.x+12,a.y-3,a.x+11,a.y-17,a.x-2,a.y-10],W)
  zone('flip'+i,a.x-b.half-33,a.y-62,2*b.half+66,124,ox,oy)
 }
 for(let d of [-1,1]){
  const active=g.field>0&&g.direction===d,col=active?'#ffffff':g.ready?C:'#698191'
  ctx.save();ctx.translate(d===-1?1:959,570);ctx.scale(-d,1)
  if(active)glow(48,0,174,'#23f8ffb4')
  rect(-14,-82,68,164,'#162b42',K,6,7);rect(24,-58,40,116,'#304864',K,5,5)
  for(let j=-2;j<3;j++)rect(21,j*20-6,42,10,'#de8230',K,2,3)
  rect(52,-48,20,96,col,K,5,4)
  for(let j=0;j<3;j++){let x=85+j*12;path([x+7,-10,x,0,x+7,10],null,active||g.balls.length?col:'#6aadbd',4)}
  ctx.restore()
  zone(d===-1?'left':'right',d===-1?0:834,487,126,170,ox,oy)
 }
 // The illuminated funnels end precisely at the scoring boundaries.
 rect(-5,714,970,93,'#111929')
 for(let i of [0,1]){
  let x=i*600
  rect(x,708,360,96,grad(704,800,'#286371','#102d40','#0a1a2c'),K,6)
  for(let j=0;j<11;j++)rect(x+8+j*32,732,15,65,'#0c233548')
  rect(x+8,708,344,16,'#0d5a62',K,4,4);rect(x+14,709,332,6,C)
  glow(x+180,714,160,'#12f8cc35')
  for(let j of [55,305]){
   path([x+j-12,748,x+j,758,x+j+12,748],null,C,6)
   path([x+j-12,762,x+j,772,x+j+12,762],null,'#288686',5)}
  big('SALVAGE',x+180,758,43,C,'center')
  for(let a of [20,340])circleBolt(x+a,780,7)
 }
 rect(360,709,240,90,'#3e1927')
 glow(480,701,146,'#ff361946')
 for(let j=0;j<4;j++)gear(389+j*61,729,31,t*(j%2===1?-1.2:1.2))
 rect(353,736,254,74,'#351c2a',K,5,5)
 stripe(363,742,234,10,'#d54c39',12);big('SHREDDER',480,773,35,'#ff8469','center')
 if(g.field>0){
  let x=g.direction<0?69:891
  for(let b of g.balls){for(let k=-2;k<=2;k++){
   ctx.beginPath();ctx.moveTo(x,570+14*k)
   ctx.quadraticCurveTo((x+b.p.x)/2,(570+b.p.y)/2+60*k,b.p.x,b.p.y)
   ctx.strokeStyle=k===0?'#a1fff8':'#38f3e588';ctx.lineWidth=2+Math.cos(17*t+k);ctx.stroke()
  }}
 }
 for(let b of g.balls){
  if(b.chain){glow(b.p.x,b.p.y,89,'#beff6a99');dot(b.p.x,b.p.y,b.r+16,null,lime,2)}
  ctx.save();ctx.translate(b.p.x,b.p.y);ctx.rotate(b.angle);ctx.scale(.68,.68)
  if(b.combo)im(sprite('claw'),b.id===1?-11:11,74,b.id===4)
  im(sprite(names[b.id],task(),b.id),0,b.combo?-43:0,b.id>3);ctx.restore()
 }
 if(titan())armor()
 else if(g.rush)showLinks()
 for(let i=0;i<6;i++){
  let a=g.parts[i];if(!a.alive||!g.cuts||sliding)continue
  if(g.queue.includes(i)){glow(a.mark.x,a.mark.y,86,'#cdff3999');bolt(a.mark.x,a.mark.y,1.6,lime);continue}
  if(titan()&&(g.shields.includes(i)||i===g.core)){shieldMark(i,a.mark.x,a.mark.y,focus==='cut'+i);continue}
  let x=a.mark.x,y=a.mark.y,hot=focus==='cut'+i,important=g.rush?i===task().fuse:!g.captured&&a.name===g.needed,col=g.rush?(important?lime:task().links.includes(i)&&g.parts[task().fuse].alive?C:G):important?C:G
  if(important||hot){
   glow(x,y,77,important?'#00edd899':'#ffab22b8');dot(x,y,32+3*Math.sin(4*t),null,col,2)
  }
  dot(x,y+3,26,'#030c1c');dot(x,y,23,hot?col:'#0a1a2e',col,4)
  big(cutTag(i),x,y-1,32,hot?K:W,'center',36)
  if(important&&g.rush){dot(x+24,y-28,17,K,lime,2);bolt(x+24,y-28,.75,lime)}
  else if(important)path([x+23,y-36,x+34,y-23,x+23,y-10,x+12,y-23],G,K,3)
  if(i===3&&g.job===0&&firstLight()&&!hot){
   rect(x-50,y+34,100,32,G,K,3,6);big('CUT  '+cutTag(3),x,y+49,24,K,'center',94)
  }
  zone('cut'+i,x-54,y-53,108,i===3&&g.job===0&&firstLight()?120:106,ox,oy)
 }
 if(guidedDrop()){
  rect(216,374,207,78,G,K,4,9)
  for(let x of [241,255])path([x+7,400,x-3,413,x+7,426],null,K,5)
  big('PULL LEFT',337,412,33,K,'center');zone('left',216,374,207,78,ox,oy)
 }
 let idx=focus.startsWith('cut')?Number(focus[3]):-1
 if(idx>=0&&g.parts[idx].alive&&g.cuts){
  let p=g.parts[idx],value=!g.rush&&(idx===1&&g.parts[0].alive||idx===4&&g.parts[5].alive)?105:p.value
  let x=idx<2?130:idx>3?830:idx===3?480:697,y=idx===3?400:idx===2?84:p.mark.y
  rect(x-105,y-23,210,46,'#081425f5',G,2,5);big(partName(p.name).toUpperCase()+'  $'+value,x,y-2,30,W,'center')
 }
 if(!reduced)for(let beam of lasers){
  let start=beam.x<470?133:827
  ctx.globalAlpha=cap((beam.end-t)*7,0,1)
  for(let [z,c] of [[18,'#ff883641'],[7,equipped[0]===1?'#ff6442':'#d98bff'],[2,W]])path([start,0,beam.x,beam.y],null,c,z)
 }
 ctx.globalAlpha=1
 for(let f of sparks){
  ctx.globalAlpha=cap(f.life*4,0,1)
  path([f.x,f.y,f.x-f.dx*.028,f.y-f.dy*.028],null,f.col,f.s)
 }ctx.globalAlpha=1
 for(let a of arcs){ctx.globalAlpha=a.life*2.5;dot(a.x,a.y,8+(0.4-a.life)*103,null,a.col,4)}ctx.globalAlpha=1
 for(let f of floaters){
  ctx.globalAlpha=Math.min(1,f.life*4);rect(f.x-118,f.y-24,236,48,K,f.col,2,7)
  big(f.s,f.x,f.y-2,32,f.col,'center')
 }ctx.globalAlpha=1
 if(g.rush&&clock-burstAt<2.1)potBurst()
 ctx.restore()
}
function button(id,x,y,bw,bh,text,fill=G,z=29){
 const hot=focus===id,fg=fill===B?W:K
 if(typeof text==='string'&&usingPad())text=text.replace(/^(?:[A-Z]|ESC|ENTER|F2) {2,}/,'')
 rect(x,y+4,bw,bh,K,null,0,7);rect(x,y,bw,bh,hot?(fill===B?'#335472':W):fill,fill===B?'#486179':K,2,7)
 if(text!==null)big(text,x+bw/2,y+bh/2-1,z,fg,'center',bw-12)
 zone(id,x,y,bw,bh)
}
function tool(id,x,y,v){
 button(id,x,y,v,v,null,B)
 ctx.save();ctx.translate(x+v/2,y+v/2);ctx.scale(v/60,v/60)
 if(id==='reset'){ctx.beginPath();ctx.arc(0,0,14,-2.9,2.4);ctx.strokeStyle=W;ctx.lineWidth=4;ctx.stroke();path([-18,-15,-17,1,-3,-6],W)}
 if(id==='audio'){path([-16,-6,-9,-6,1,-14,1,14,-9,6,-16,6],W)
 if(muted){path([6,-7,18,7],null,R,4);path([6,7,18,-7],null,R,4)}
 else for(let r of [9,16]){ctx.beginPath();ctx.arc(-1,0,r,-.75,.75);ctx.lineWidth=3;ctx.strokeStyle=W;ctx.stroke()}}
 if(id==='help')big('?',0,-2,40,W,'center')
 if(id==='pause'){rect(-10,-12,7,24,W);rect(3,-12,7,24,W)}
 ctx.restore()
}
// Let a new player reach the first pull. Keep every 120 Hz step identical.
function guidedDrop(){
 return g.job===0&&firstLight()&&g.ready&&g.field<=0&&g.cuts===2+equipped[0]&&
  g.balls.length===1&&g.balls[0].id===3&&g.balls[0].age<.4
}
function haulHint(){
 const due=task().target-g.score
 return due>0?partName(g.needed)+' safe. Bank $'+due+' more.':'Quota met. Cut '+g.cuts+' more to get paid.'
}
function modeLine(){
 if(inFight())return battleHint()
 if(g.rush)return rushHint()
 if(over)return g.won?'Salvage paid into your wallet.':'Try a different cut order.'
 if(tip&&t<tipEnd)return tip
 if(g.field>0)return 'Magnet engaged!'
 if(guidedDrop())return usingPad()?rigTag(5)+'   Pull left now.':'Tap PULL LEFT or press '+cutTag(8)+'.'
 if(g.balls.length&&g.ready)return 'Pulse now to pull the falling parts.'
 if(!g.cuts||!g.parts.some(p=>p.alive))return 'Settling the haul…'
 if(g.captured)return haulHint()
 if(!g.parts.some(a=>a.alive&&a.name===g.needed)&&!g.balls.length)return 'Target lost. Retry or finish the job.'
 if(g.balls.length)return 'Tap a striped bumper to flip it.'
 if(g.job===0&&g.cuts===3+equipped[0])return firstTip()
 if(g.needed==='Claw')return 'Cut a wrist before its shoulder.'
 if(g.job===1)return 'Pull the head toward a side bin.'
 if(g.job>=3)return 'Cut one arm to shift the balance.'
 return 'Tap a marked joint to cut.'
}
function cuts(x,y,z){
 let n=3+equipped[0];z*=3/n;for(let i=0;i<n;i++){let a=x+i*(z+7)
 path([a,y+z*.52,a+9,y,a+z+9,y,a+z,y+z*.52],i<g.cuts?G:'#334861')}
}
function pulseBar(x,y,bw,bh,font){
 const active=g.ready&&g.balls.length
 for(let i=0;i<2;i++){
  let id=i?'right':'left',x1=x+i*(bw+13)
  button(id,x1,y,bw,bh,null,!i&&guidedDrop()?G:g.ready?active?C:'#1a4050':B)
  let color=g.ready?active?K:C:'#8496aa'
  if(g.ready&&!active)rect(x1+1,y+1,bw-2,bh-2,null,'#38858a',2,7)
  let f=font/36,x0=x1+bw*.5+(i?1:-1)*55*f,y0=y+bh*.5
  ctx.save();ctx.translate(x0,y0);ctx.scale(f*(i?1:-1),f)
  path([-17,-4,3,-4,3,-14,19,0,3,14,3,4,-17,4],color);ctx.restore()
  big(i?'RIGHT':'LEFT',x1+bw*.5+(i?-1:1)*19*f,y0-1,font,color,'center')
 }
}
function logo(x,y,sm=false){
 ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.095,1,0,0)
 if(sm){big('CUT FOR',0,0,83,W,'left',244);big('PARTS',261,0,83,G,'left',216)}
 else{
 big('CUT FOR',4,4,103,'#030a16','left',307);big('CUT FOR',0,0,103,W,'left',307)
 big('PARTS',1,96,130,'#040b16','left',319);big('PARTS',-3,90,130,G,'left',319)
 stripe(319,-34,26,75,'#f2ae25',7)
 }
 ctx.restore()
}
let clockAt=0,lasers=[]
function crewCaption(){
 const {active,legs}=yard.dispatch
 return yard.manifests[active].crew.toUpperCase()+'   /   '+(legs[active]+1)+' OF 3'
}
function panel(){
 const j=task(),goal=g.rush?'CHAIN  '+g.linked+'/3   +$'+j.prize:g.captured?partName(g.needed).toUpperCase()+' CAUGHT':j.goal.toUpperCase()
 const trip=!g.rush&&yard.trip_job()===g.job?crewCaption():''
 const desc=trip||'JOB '+num(g.job+1)+' / 18', money='$'+yard.cash,bank='$'+g.score+' / $'+j.target
 const prog=(x,y,width)=>{
  rect(x,y,width,10,'#263f57',null,0,4)
  if(g.score)rect(x,y,width*Math.min(1,g.score/j.target),10,g.score>=j.target?C:G,null,0,4)
 }
 if(!mobile){
  rect(0,0,400,800,grad(0,800,'#102b44','#081625','#081725'))
  rect(395,0,5,800,'#243e51');stripe(0,0,395,8,'#edaa24',10)
  ctx.save();ctx.translate(31,51);ctx.scale(.7,.7);logo(0,0,true);ctx.restore()
  label(g.rush?(yard.mod!==-1?chipName():inFight()?'N I G H T   M A R K E T':'O V E R D R I V E'):trip||'I R O N   V A L L E Y',32,99,16,inFight()?pink:g.rush?lime:trip?G:S,'left','Ui',204)
  big(money,364,99,26,G,'right',126)
  button(inFight()?'night':'home',28,126,167,51,inFight()?'CONTRACTS':'YARD',inFight()?pink:G,27);button(g.rush?'yard':'jobs',205,126,161,51,g.rush?'GEAR':'JOBS   '+num(g.job+1)+'/18',B,26)
  if(inFight())fightHUD(j)
  else{
  label(g.rush?'STREAK  '+(rollRank-1):titleOf(j),29,211,17,g.rush?lime:C,'left','Ui',244)
  label(g.rush?'PAY  '+j.rate+'%':'RIG '+num(j.rig+1),366,211,17,g.rush?G:S,'right')
  big(j.name.toUpperCase(),28,252,48,W,'left',338)
  let words='',py=297;ctx.font='18px Ui'
  for(let word of (g.rush?'Cut green fuse '+cutRef(j.fuse)+' to release three parts. Land all three in side bins to win the jackpot.':j.story).split(' ')){if(ctx.measureText(words+word).width>337){label(words,30,py,18,S);py+=24;words=''}words+=word+' '}
  label(words,30,py,18,S)
  rect(25,372,345,154,'#132f45','#325970',2,10)
  if(g.rush)rushCard(41,389)
  else im(sprite(names[{Motor:3,Head:2,Claw:0,Arm:1}[g.needed]]),68,409,false,.35)
  if(!g.rush)big(goal,108,409,32,g.captured?C:W,'left',247)
  big(bank,44,464,40,g.score>=j.target?C:G,'left',199)
  label(g.rush?'BEST  '+yard.high:'BEST $'+yard.best[g.job],351,467,15,S,'right','Ui',110)
  }
  prog(44,494,306)
  big('CUTS',30,558,26,W);cuts(92,547,34)
  big('AUTO  '+g.rescues,366,558,25,g.rescues?C:S,'right')
  rect(28,582,338,2,'#22405b')
  big('MAGNET   ×'+g.pulses,30,607,24,C);label(usingPad()?rigTag(5)+'   /   '+rigTag(6):cutTag(8)+'   /   '+cutTag(9),364,607,15,S,'right')
  pulseBar(28,629,162,61,32)
  label(modeLine(),197,716,18,W,'center','Ui',357)
  ;['help','audio','pause','reset'].forEach((a,i)=>tool(a,29+i*94,740,51))
 }else{
  rect(0,0,960,278,grad(0,278,'#15374e','#081b2b'))
  logo(26,60,true);button(inFight()?'night':'home',555,19,378,90,inFight()?'CONTRACTS':'YARD   '+money,inFight()?pink:G,47)
  if(inFight())fightHUD(j)
  else{
  big(g.rush?j.name.toUpperCase()+'    /    PAY '+j.rate+'%    /    STREAK '+(rollRank-1):desc+'    /    '+titleOf(j),29,143,37,g.rush?lime:C,'left',888)
  big(goal,28,210,56,W,'left',523);big(bank,932,209,54,g.score>=j.target?C:G,'right',358)
  }
  prog(29,255,902)
  rect(0,1078,960,352,grad(1078,1430,'#133248','#081423'))
  big('CUTS',28,1125,38);cuts(117,1109,49)
  big('AUTO  '+g.rescues,485,1125,36,g.rescues?C:S,'center')
  big('MAGNET   ×'+g.pulses,931,1125,39,C,'right')
  pulseBar(28,1168,445,91,49)
  label(modeLine(),480,1301,34,W,'center','Ui',907)
  button(g.rush?'yard':'jobs',28,1340,286,75,g.rush?'GEAR':'JOBS  /  '+num(g.job+1),B,39)
  ;['help','audio','pause','reset'].forEach((a,i)=>tool(a,401+i*151,1337,79))
 }
}
function scenery(y){
 ctx.save()
 ctx.beginPath();ctx.rect(28,y,844,289);ctx.clip()
 im('village',450,y+145,false,844/960)
 for(let i=0;i<6;i++)if(yard.installed[i]){
  const departure=i===5&&shape==='receipt'&&firstCompletion()&&!reduced
  let distance=departure?Math.min(887,Math.pow(Math.max(0,clock-clockAt-.32),1.62)*64):0
  im('village'+i,450+distance,y+145,false,844/960)
 }
 const signal='1010100011101110111000101010000000'
 if(shape==='receipt'&&firstCompletion()&&(reduced||signal[Math.floor((clock-clockAt)/.24)%signal.length]==='1')){
  const x=28+815*844/960,top=y+24*844/960
  glow(x,top,32,'#ffbd39e0');dot(x,top,7,G);dot(x,top,4,W)
 }
 if(!reduced)for(let i=0;i<24;i++)dot(40+i*34,y+12+(213*i+clock*14)%255,1.8,'#fff3b196')
 ctx.restore()
 rect(28,y,844,289,null,'#597d93',2,5)
}
const rankColor=i=>i<3?C:i<5?'#c1acff':G
let yardFocus=''
function relicChoice(id){
 const r=yard.relics[yard.pending]
 return id==='install'?'Restore '+r.building:'Sell '+r.name+' for $'+r.price
}
function relicPrompt(){
 const restore=yard.installed[yard.pending]?'':relicChoice('install')+' or '
 const keys=usingPad()?'D-pad to choose. A confirms.':'Use arrows or Tab to choose. Enter confirms.'
 return 'Job complete. $'+banked+' salvage. '+restore+relicChoice('sell')+'. '+keys
}
function yardKey(k,reverse){
 if(k==='r'&&shape==='receipt'&&firstCompletion()){act('distress');return true}
 if(shape==='yard'&&['j','t','y'].includes(k)){
  act(k==='t'?'town':k==='j'?'jobs':tab==='work'?'back':'work')
  return true
 }
 if(!['arrowleft','arrowright','arrowup','arrowdown','tab','enter',' '].includes(k))return false
 if(shape==='yard'&&tab==='jobs'&&(k==='arrowleft'||k==='arrowright')){
  act(k==='arrowleft'?'prev':'more')
  ann('Jobs page '+(page+1)+' of 3. Up or down to select a job.')
  return true
 }
 // Use the same live targets as the pointer. Locked jobs and maxed tools
 // have no button, so keyboard selection cannot reach them either.
 const all=buttons.map(b=>b.id)
 const rows=all.filter(id=>/^(job\d+|buy\d+|buildnow)$/.test(id))
 const ids=k==='tab'||!rows.length?all:rows
 const confirm=k==='enter'||k===' '
 if(confirm&&all.includes(yardFocus)){act(yardFocus);return true}
 // Never spend an unselected relic. Results still support Enter to proceed.
 if(confirm&&shape==='loot'){ann(relicPrompt());return true}
 if(confirm&&(shape==='receipt'||shape==='miss'))return false
 if(!ids.length)return true
 const dir=k==='arrowup'||k==='arrowleft'||(k==='tab'&&reverse)?-1:1
 const i=ids.indexOf(yardFocus)
 yardFocus=i<0?(dir>0||shape==='loot'?ids[0]:ids.at(-1)):ids[(i+dir+ids.length)%ids.length]
 focus=''
 const id=yardFocus
 let name={back:'Back',work:'Gear',town:'Town',jobs:'Jobs',more:'Next page',prev:'Previous page',
  distress:'Answer Roll Call',home:'Yard',yard:'Gear',again:shape==='miss'?'Retry':'Replay',garage:'Garage',
  next:tripReceipt?(tripReceipt.returned?'Roll Call':'Next stop'):g.job===17||firstCompletion()?'Browse jobs':'Next job'}[id]
 if(shape==='loot')name=relicChoice(id)
 if(id.startsWith('buy')){
  const slot=Number(id[3])
  name='Buy '+yard.gear[slot].name+' for $'+yard.cost(slot)
 }else if(/^job\d+$/.test(id)){
  const n=Number(id.slice(3))
  name='Job '+(n+1)+'. '+g.jobs[n].name+'. '+yard.relics[g.jobs[n].relic].building
 }else if(id==='buildnow'){
  const plan=yard.plans[yard.expansion]
  name='Build '+plan.name+' for $'+plan.cost
 }
 ann(name+'. Enter to confirm.')
 draw();return true
}
function yardScreen(){
 big('SCRAPYARD',35,60,57,W)
 big('$'+yard.cash,663,61,48,G,'right',270)
 button('back',697,29,172,66,'BACK',B,33)
 ;['work','town','jobs'].forEach((a,i)=>button(a,31+282*i,119,272,66,(mobile?'':['Y   ','T   ','J   '][i])+['GEAR','TOWN  '+yard.count()+'/6','JOBS  '+yard.cleared.filter(Boolean).length+'/18'][i],tab===a?C:B,33))
 const msg=clock<noticeEnd?notice:!storageOK?storageWarning():''
 if(tab==='work'){
  for(let i=0;i<3;i++){
   let y=209+i*158,k=yard.gear[i],cost=yard.cost(i),lvl=yard.levels[i]
   rect(30,y,839,143,'#163349','#305973',2,8);im('gear'+i,111,y+72,false,.95)
   big(k.name.toUpperCase(),200,y+43,40,W,'left',363)
   for(let n=0;n<2;n++)rect(204+n*44,y+110,38,9,n<lvl?C:'#456076',null,0,3)
   label(k.benefit,201,y+84,24,S)
   label('Level '+lvl,308,y+115,20,C)
   if(cost)button('buy'+i,607,y+30,233,82,'BUY  $'+cost,cost<=yard.cash?G:B,36)
   else big('MAXED',721,y+72,38,C,'center')
  }
  label(msg||(mobile?'New gear activates on your next job or retry.':'↑ ↓  Select     •     Enter  Buy     •     Equipped next run'),450,726,26,W,'center','Ui',820)
 }else if(tab==='town'){
  scenery(207)
  yard.relics.forEach((r,i)=>{
   let x=30+i%3*282,y=510+Math.floor(i/3)*94,done=yard.installed[i]
   rect(x,y,272,84,done?'#123e42':'#163047',done?'#419e96':'#39576b',2,6)
   im('relic'+i,x+40,y+42,false,.52)
   big(r.building.toUpperCase(),x+79,y+26,27,done?C:W,'left',185)
   label(done?'Restored':'Job '+num(i+1),x+79,y+58,21,done?C:S)
  })
  label(msg||'Replay a job to recover a part you sold.',450,737,26,S,'center','Ui',820)
 }else{
  for(let k=0;k<6;k++){
   let i=page*6+k,j=g.jobs[i],ok=i<=yard.unlocked,y=208+78*k,r=yard.relics[j.relic]
   rect(30,y,840,69,focus==='job'+i?'#305674':i===career?'#214660':'#153148',i===career?C:'#2b4c63',2,6)
   big(num(i+1),49,y+34,36,ok?G:S)
   big(j.name.toUpperCase(),113,y+34,32,ok?W:S,'left',285)
   im('relic'+j.relic,442,y+34,false,.46)
   label(r.building,484,y+35,23,yard.installed[j.relic]?C:S,'left','Ui',195)
   big(!ok?'LOCKED':yard.cleared[i]?'$'+yard.best[i]+'   ›':'PLAY   ›',840,y+34,30,ok?C:S,'right')
   if(ok)zone('job'+i,30,y,840,69)
  }
  button('prev',30,691,218,66,'‹  PREV',B,32);button('more',651,691,218,66,'NEXT  ›',B,32)
  label((mobile?'':'← →   ')+'Page '+(page+1)+' of 3',450,mobile?724:709,27,S,'center')
  if(!mobile)label(usingPad()?'↑ ↓  Select     •     A  Play':'↑ ↓  Select     •     Enter  Play',450,741,22,W,'center')
 }
}
function dialog(){
 rect(0,0,w,h,'#020d1dc4')
 const height=mobile&&shape==='guide'?1250:mobile&&shape==='help'&&!g.rush?1362:790
 const sw=mobile?1:.955,dx=(w-900*sw)/2,dy=(h-height*sw)/2
 ctx.save();ctx.translate(dx,dy);ctx.scale(sw,sw)
 rect(0,0,900,height,grad(0,height,'#13324d','#091b2d','#0a1d30'),'#486b83',3,14)
 stripe(14,4,872,9,G,13)
 const middle=(s,y,z=44,c=W)=>big(s,450,y,z,c,'center',820)
 const line=(s,y,col=S,z=27)=>label(s,450,y,z,col,'center','Ui',823)
 const j=task()
 if(shape==='yard')yardScreen()
 if(shape==='build')buildScreen(middle,line)
 if(shape==='guide')guideScreen(middle,line)
 if(shape==='rushResult'){if(inFight())battleResult(middle,line);else rushResult(middle,line)}
 if(shape==='help'&&g.rush){if(inFight())battleManual(middle,line);else rushManual(middle,line)}
 if(shape==='help'&&!g.rush)salvageManual(middle,line)
 if(shape==='miss'){
  middle('JOB '+num(g.job+1)+'   /   '+j.name.toUpperCase(),79,34,S)
  middle('SHORT HAUL',168,89,R)
  im(sprite(names[{Motor:3,Head:2,Claw:0,Arm:1}[g.needed]]),450,319,false,.97)
  middle(g.captured?'TARGET CAUGHT':partName(g.needed).toUpperCase()+' LOST',444,44,g.captured?C:R)
  middle('$'+g.score+'   /   $'+j.target,506,50,g.score>=j.target?C:G)
  line(firstLight()?'Cut '+cutTag(3)+' first. Pull left as the motor drops.':!g.captured?(g.needed==='Claw'?'Free a claw before you cut its arm.':'Pulse the marked part toward a side bin.'):'A motor pays $200. The upper unit pays $150.',579,W)
  line('Retry for free. Your wallet is unchanged.',619)
  button('home',30,667,195,88,'YARD',B,38)
  button('yard',240,667,195,88,'GEAR',B,38)
  button('again',450,667,420,88,'TRY AGAIN',G,41)
 }
 if(shape==='loot'){
  let idx=yard.pending,r=yard.relics[idx],owned=yard.installed[idx],c=rankColor(idx)
  middle('JOB '+num(g.job+1)+'   /   SALVAGE  +$'+banked+(best?'    •    NEW BEST':''),71,38,C)
  middle((discovery?'NEW FIND    /    ':'')+r.tier.toUpperCase(),143,47,c)
  let y=310+(reduced?0:Math.sin(clock*2.65)*6)
  glow(450,y,230,c+'50')
  for(let k=0;k<16;k++){
   let a=k*Math.PI/8+(reduced?0:clock*.07)
   path([450+Math.cos(a)*132,y+Math.sin(a)*117,450+Math.cos(a)*198,y+Math.sin(a)*140],null,c+'4a',3)
  }
  im('relic'+idx,450,y,false,1.96)
  middle(r.name.toUpperCase(),481,65,W)
  line(r.building+(owned?' is already running. Sell the spare.':' needs this part to run again.'),557,W,30)
  line(owned?'Every spare adds cash for your next upgrade.':'If you sell it, replay this job to find another.',604)
  if(!owned)button('install',30,660,491,98,(mobile?'':'I   ')+'RESTORE '+r.building.toUpperCase(),C,39)
  button('sell',owned?30:535,660,owned?840:335,98,(mobile?'':'S   ')+'SELL   +$'+r.price,G,40)
 }
 if(shape==='receipt'){
  const done=firstCompletion(),end=g.job===17
  if(tripReceipt)rollReceipt(tripReceipt,middle,line)
  else{
   middle(done?'THE LAST TRAIN HOME':'IRON VALLEY',70,61,G)
   line(settled,132,C,29)
   scenery(174)
   middle(yard.complete()?'18 JOBS COMPLETE    /    6 SITES RESTORED':yard.count()+' / 6 RESTORED    •    $'+yard.cash+' IN THE YARD',516,42,W)
   const replay=yard.complete()?'Iron Valley is restored. Replay a job to beat your best.':'Find the missing parts by replaying earlier jobs.'
   if(done)button('distress',47,190,303,71,mobile?'ROLL CALL   ›':'R   ROLL CALL   ›',C,34)
   line(done?'The crew cars are empty. A lamp flashes SOS.':end?replay:'Next up   /   '+g.jobs[g.job+1].name+'   •   '+titleOf(g.jobs[g.job+1]),mobile&&yard.fresh.length?566:594,W,27)
  }
  button('again',30,662,155,91,'REPLAY',B,35)
  button('home',200,662,142,91,'YARD',B,35)
  button('yard',357,662,142,91,'GEAR',B,35)
  button('next',514,662,356,91,tripReceipt?(tripReceipt.returned?'ROLL CALL   ›':'NEXT STOP   ›'):end||done?'BROWSE JOBS':j.rig===g.jobs[g.job+1].rig?'NEXT DECK   ›':'NEXT JOB   ›',G,38)
  if(done&&!reduced)for(let i=0;i<55;i++)dot(40+(i*173)%820,179+(i*79+clock*73)%269,2+i%3,[C,G,W][i%3])
 }
 if(g.won&&yard.fresh.length&&['receipt','rushResult'].includes(shape)){
  let n=yard.fresh.length
  const large=mobile&&shape==='receipt',by=large?622:shape==='rushResult'&&inFight()?642:630
  const bw=large?742:604,bh=large?64:40,x=450-bw/2
  rect(x,by-bh/2,bw,bh,focus==='garage'?C:'#0b2234',C,2,6)
  big('GARAGE   /   '+n+' NEW PART'+(n===1?'':'S')+'    •    '+freshName()+'   ›',450,by,large?32:23,focus==='garage'?K:C,'center',bw-18)
  zone('garage',x,by-bh/2,bw,bh)
 }
 for(let b of buttons){
  if(yardFocus===b.id)rect(b.x-3,b.y-3,b.w+6,b.h+6,null,W,4,8)
  b.x=dx+b.x*sw;b.y=dy+b.y*sw;b.w*=sw;b.h*=sw
 }
 ctx.restore()
}

function wrap(txt,x,y,m,z,step,c){
 let line='';ctx.font=z+'px Ui'
 for(let word of txt.split(' ')){if(ctx.measureText(line+word).width>m){label(line,x,y,z,c,'center');line='';y+=step}line+=word+' '}
 label(line,x,y,z,c,'center')
}
function consume(){
 // Persist on the last landing, before any retry, close or focus change.
 if(g.decided&&!g.settled){
  if(!g.rush){
   best=g.score>yard.best[g.job]
   discovery=!yard.seen[task().relic];banked=g.score
   campaignReplay=yard.complete()
  }
  yard.finish(g)
  if(!g.rush)tripReceipt=yard.trip_result.leg?yard.trip_result:null
  save()
 }
 for(let e of g.events){
  if(e.kind!=='win'||g.rush)fx(e.kind)
  if(e.kind==='win'||e.kind==='miss'){
   if(g.rush){
    over=true;clockAt=clock;focus=''
    closeAt=Math.max(clock+.27,burstAt+2.08)
    if(inFight()&&g.won&&firstPlan)fx('plan')
    const result=g.won?'Salvage paid $'+yard.paid:'Missed quota'
    ann(result+(inFight()?'. '+(g.won?rematchOffer(g.battle):'Free retry.'):''))
    continue
   }
   over=true;shape=g.won?'loot':'miss';clockAt=clock;syncMusic()
   if(g.won)fx(tripReceipt?.returned&&yard.crews_home()===6?'homesix':'win')
   focus='';yardFocus='';ann(g.won?relicPrompt():'Job missed. $'+g.score+' of $'+task().target+'. Enter to retry.');continue
  }
  if(e.kind==='unlock'){unsealed=t;shove=5;tipFor(task().trick,1.3)}
  if(e.kind==='jackpot'){burstAt=clock;shove=5;ann(e.text);continue}
  let c=e.kind==='unlock'?C:e.kind==='chain'?lime:e.kind==='crunch'?R:e.kind==='bank'||e.kind==='pulse'?C:G
  if((e.kind==='cut'&&equipped[0])||e.kind==='chain')lasers.push({x:e.p.x,y:e.p.y,end:t+.2})
  if(!reduced&&e.kind!=='toggle'){
   if(e.kind==='crunch'||e.kind==='cut')shove=e.kind==='crunch'?4:2.5
   if(e.kind==='chain')shove=5
   let m=e.kind==='hit'?6:e.kind==='chain'?44:22
   for(let k=0;k<m;k++){
    let a=Math.random()*6.283,F=120+Math.random()*360
    sparks.push({x:e.p.x,y:e.p.y,dx:Math.cos(a)*F,dy:Math.sin(a)*F-160,col:k%4===0?W:c,s:2+Math.random()*4,life:.21+Math.random()*.33})
   }
   arcs.push({x:e.p.x,y:e.p.y,col:c,life:.39})
  }
  if(e.text){let fy=660;for(let f of floaters.slice().reverse())if(Math.abs(f.x-cap(e.p.x,126,834))<242&&Math.abs(f.y-fy)<53)fy=f.y-53
    floaters.push({x:cap(e.p.x,126,834),y:fy,s:e.text,life:1.28,col:c})
    ann(e.text+(!g.rush&&g.captured&&g.cuts?'. '+haulHint():''))}
 }g.events.length=0
}
function draw(){
 if(fullHeight!==tallPanel())size()
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 rect(0,0,w,h,K);buttons=[]
 if(shape==='controls')controlsDraw()
 else if(inPit())pitDraw()
 else if(shape==='night')nightDraw()
 else if(shape==='freight')freightDraw()
 else if(shape==='line')lineDraw()
 else if(shape==='roll')rollDraw()
 else if(shape==='terminus')terminusDraw()
 else if(shape==='reunion')reunionDraw()
 else{
  if(street)streetDraw();else{board();panel()}
  if(shape){
   buttons=[]
   if(shape==='office')officeDraw()
   else dialog()
  }
 }
 if(shape!=='office'&&shape!=='controls'&&(!storageOK||saveRecovered&&clock<9)&&(shape||!street)){
  const y=mobile?126:108
  rect(w/2-345,y,690,44,K,storageOK?C:R,2,6)
  label(storageOK?'Recovered a previous save.':storageWarning(),w/2,y+22,mobile?29:21,W,'center','Ui',665)
 }
 if(shape==='arena'&&ringPanel&&yardFocus){
  const b=buttons.find(b=>b.id===yardFocus)
  if(b)rect(b.x-3,b.y-3,b.w+6,b.h+6,null,W,4,8)
 }
 pad.draw()
}
function frame(now){
 let dt=last?Math.min((shape==="arena"||shape==="replay")?.20:.07,(now-last)/1000):0;last=now
 clock+=dt
 pad.poll()
 if(shape==="arena"||shape==="replay"){
  const previousPanel=ringPanel
  ringTick()
  if(previousPanel!==ringPanel)syncMusic()
 }
 if(shape==='freight')freightTick(now)
 if(shape==='reunion')reunionTick()
 // Keep polling controllers and audio without repainting idle machinery.
 const repaint=shape==='controls'?controlDesk.hover!==focus:
  shape==='roll'?rollHover!==focus||saveRecovered&&clock-dt<9&&clock>=9:
  shape!=='line'||lineTick(dt)
 if(street&&!shape&&!document.hidden)move(dt,pad.x,pad.y)
 if(!street&&over&&g.rush&&!shape&&clock>=closeAt){shape='rushResult';syncMusic()}
 if(!street&&!paused&&!over){
 t+=dt;acc+=dt*(guidedDrop()?.25:1);shove*=Math.pow(.001,dt)
 while(acc>=1/120){g.step(1/120);acc-=1/120}
 consume()
 for(let a of sparks){a.life-=dt;a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=850*dt}
 for(let a of floaters){a.life-=dt;a.y-=62*dt}
 for(let a of arcs)a.life-=dt
 lasers=lasers.filter(b=>b.end>t);sparks=sparks.filter(a=>a.life>0);floaters=floaters.filter(a=>a.life>0);arcs=arcs.filter(a=>a.life>0)
 }
 if(repaint)draw()
 requestAnimationFrame(frame)
}
function saveIndex(){
 if(street||g.rush)return career
 if(over&&settled&&tripReceipt&&!tripReceipt.returned&&tripReceipt.id===yard.dispatch.active&&yard.trip_job()>=0)return yard.trip_job()
 return over&&settled?Math.min(g.job+1,yard.unlocked):g.job
}
function openYard(which){
 halt();tab=which;page=Math.floor(career/6);shape='yard';paused=true;noticeEnd=0
}
function leaveMenu(){
 if(street){shape='';paused=true;return}
 shape=over?(g.rush?'rushResult':settled?'receipt':'miss'):''
 paused=false
 if(!over&&liveSet().some((a,i)=>a!==equipped[i])){
  if(g.parts.every(a=>a.alive))rematch()
  else tipFor('Gear ready on retry or next job.',3)
 }
}
function act(id){
 unlockAudio()
 yardFocus=''
 if(!id)return
 focus=''
 if(shape==='controls')controlAction(id)
 else if(id==='audio'){muted=!muted;save(saveIndex());fx('toggle')}
 else if(id==='motion'){
  setReduced(motionPreference===null?!reduced:motionPreference!==motionQuery.matches?motionQuery.matches:null)
  ann('Motion '+(reduced?'reduced':'full')+(motionPreference===null?' from system preferences':''))
  fx('toggle')
 }
 else if(!street&&!over&&g.settled)return
 else if(shape==='office')officeAction(id)
 else if(shape==='freight')freightAction(id)
 else if(shape==='line')lineAction(id)
 else if(shape==='roll')rollAction(id)
 else if(shape==='terminus')terminusAction(id)
 else if(shape==='reunion')reunionAction(id)
 else if(id==='sorting')openLine()
 else if(inPit())pitAction(id)
 else if(id==='garage')openGarage()
 else if(shape==='loot'){
  if(id!=='sell'&&id!=='install')return
  let i=yard.pending,r=yard.relics[i],inst=id==='install'
  if(!yard.resolve(inst))return
  settled=inst?r.building+' restored   •   +$'+banked+' salvage':r.name+' sold for $'+r.price+'   •   +$'+banked+' salvage'
  shape='receipt';clockAt=clock;fx(inst?'install':'sell');save(saveIndex())
  ann(settled+(tripReceipt?'. '+rollStatus(tripReceipt):''))
  if(firstCompletion())fx('train')
 }else if(shape==='receipt'&&id==='distress'&&firstCompletion()){
  home();openRoll()
 }else if(shape==='night')nightAction(id)
 else if(id==='night')night(inFight()&&!street?Math.floor(g.battle/3):0)
 else if(id==='home')home()
 else if(shape==='guide'||shape==='build'){
  if(['back','resume','pause','help'].includes(id))leaveMenu()
  else if(shape==='build'&&id==='buildnow'){
   if(yard.expand()){buildAt=clock;save();fx('expand');leaveMenu()}
   else if(yard.expansion<3){notice='Earn $'+(yard.plans[yard.expansion].cost-yard.cash)+' more to build this.';noticeEnd=clock+2.6}
  }
 }else if(id==='jobs'||id==='yard'||id==='town'||id==='work'){
  if(shape==='yard'&&id==='yard')leaveMenu()
  else openYard(id==='yard'?'work':id)
  fx('toggle')
 }else if(shape==='yard'){
  if(id==='back'||id==='resume'||id==='pause')leaveMenu()
  else if(id==='more'||id==='prev')page=(page+(id==='more'?1:2))%3
  else if(tab==='jobs'&&/^job\d+$/.test(id))go(Number(id.slice(3)))
  else if(tab==='work'&&/^buy[012]$/.test(id)){
   let i=Number(id[3]),cost=yard.cost(i)
   if(yard.buy(i)){
    notice=yard.gear[i].name+' upgraded! Ready '+(street||over||g.parts.some(a=>!a.alive)?'on your next run.':'when you resume.')
    fx('buy');save(saveIndex())
   }else{notice=cost?'Earn $'+(cost-yard.cash)+' more to upgrade.':'Fully upgraded.';fx('toggle')}
   noticeEnd=clock+2.4;ann(notice)
  }
 }else if(street)streetAction(id)
 else if(shape==='rushResult'){
  if(id==='claim'&&inFight()&&g.won)night(2,g.battle)
  else if(['next','reset','again'].includes(id))rematch()
  else if(id==='back')home()
 }else if(shape==='help'){
  if(['resume','help','back','pause'].includes(id)){leaveMenu();fx('toggle')}
  else if(id==='reset')rematch()
 }else if(over){
  if(id==='again'||id==='reset')rematch()
  if(id==='next'&&shape==='receipt'){
   if(tripReceipt)nextStop(tripReceipt)
   else if(g.job===17||firstCompletion())openYard('jobs')
   else go(g.job+1)
  }
 }else if(['pause','help','back'].includes(id)){
  shape='help';paused=true;fx('toggle')
  if(!g.rush)ann('Salvage paused. '+manualSteps().map(row=>row[1]).join(' ')+
   (usingPad()?' A resumes.':' Enter resumes. L for the yard. Y for gear.'))
 }else if(id==='reset')rematch()
 else if(id.startsWith('cut')){g.cut(Number(id[3]));tip=''}
 else if(id.startsWith('flip')){g.toggle(Number(id[4]));tipFor('Bumper flipped.',1)}
 else if(id==='left'||id==='right'){
  if(!g.pulse(id==='left'?-1:1))tipFor(g.ready?'Cut first. Pulse as the part falls.':'Out of pulses. Flip a bumper.')
  else tip=''
 }
 consume();syncMusic();draw()
}

function cursor(e){let r=canvas.getBoundingClientRect();return hit((e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height)}
// Tabbing into a fresh yard gives the highlighted job an explicit focus.
// Walking or using E still activates the station beneath the driver.
canvas.addEventListener('focus',()=>{
 if(!started||!street||shape||!firstLight()||!canvas.matches?.(':focus-visible'))return
 yardFocus='campaign';ann('First Light. Enter to start. '+firstTip());draw()
})
canvas.addEventListener('blur',()=>{if(yardFocus==='campaign')yardFocus=''})
let relicTap=null,rollTap=null,priorTap=null,sparesOpenedUntil=0
// Compare the time of contact against when the previous screen became
// visible. This catches buffered taps even when painting the new card stalls.
const commitsOnTap=id=>/^(buy[012]|buildnow|make|makeSocket|buildTin|repair|trade|sell|install)$/.test(id)
canvas.addEventListener('pointermove',e=>{yardFocus='';focus=cursor(e);canvas.style.cursor=focus?'pointer':'default'})
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();focus='';canvas.focus({preventScroll:true});let id=cursor(e)
 // The next gear level, a new spare or an expansion quote can appear
 // under the finger that opened it. Distinct controls remain responsive.
 if(priorTap&&commitsOnTap(id)&&e.timeStamp<priorTap.until&&
    (id===priorTap.id||Math.hypot(e.clientX-priorTap.x,e.clientY-priorTap.y)<22))return
 if(shape==='line'&&(/^sortGate[0-5]$/.test(id)||['buildTin','makeSocket'].includes(id))){
  const now=performance.now(),pressedAt=Math.min(e.timeStamp||now,now)
  if(pressedAt<lineDesk.ignoreSpend)return
 }
 // Block a repeated tap from activating a different button under the
 // same finger after a relic choice or a Roll Call screen transition.
 const lastTap=rollTap||(shape==='receipt'&&relicTap)
 if(lastTap&&e.timeStamp-lastTap.at<350&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<22)return
 if(!id)walkClick(e)
 const tap={at:e.timeStamp,x:e.clientX,y:e.clientY}
 relicTap=shape==='loot'&&(id==='install'||id==='sell')?tap:null
 rollTap=shape==='controls'||id==='controls'||id.startsWith('roll')||id==='termFight'||id==='distress'||shape==='receipt'&&tripReceipt&&id==='next'?tap:null
 act(id)
 priorTap={...tap,id,until:performance.now()+400}
})
canvas.addEventListener('pointerleave',()=>focus='')
window.addEventListener('keydown',e=>{
 if(typeof keymap!=='undefined'&&controlKey(e))return
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||typeof pad!=='undefined'&&pad.naming)return
 let k=e.key.toLowerCase()
 if(shape==='office'){e.preventDefault();officeKey(k,e.shiftKey);return}
 if(k==='f2'&&shape!=='arena'){e.preventDefault();act('motion');return}
 if(shape==='freight'){e.preventDefault();freightKey(k);return}
 if(shape==='line'){e.preventDefault();lineKey(k,e.timeStamp);return}
 if(shape==='roll'){e.preventDefault();rollKey(k,e.shiftKey);return}
 if(shape==='terminus'){e.preventDefault();terminusKey(k,e.shiftKey);return}
 if(shape==='reunion'){e.preventDefault();reunionKey(k);return}
 if(street&&(!shape||shape==='build')&&k==='f'){e.preventDefault();act('sorting');return}
 if(inPit()){
  e.preventDefault()
  // S opens the bench in the garage but sells the newest spare there.
  const opening=shape==='garage'&&k==='s'
  if(shape==='spares'&&k==='s'&&e.timeStamp<sparesOpenedUntil)return
  pitKey(k)
  sparesOpenedUntil=opening&&shape==='spares'?performance.now()+400:0
  return
 }
 if(['yard','build','loot','receipt','miss'].includes(shape)&&yardKey(k,e.shiftKey)){e.preventDefault();return}
 if(k==='g'&&(street||over)&&yard.pending<0){e.preventDefault();act('garage');return}
 if(k==='n'){e.preventDefault();act('night');return}
 if(shape==='night'){
  let cmd=({m:'audio',escape:'back',l:'home',arrowleft:'wing'+((wing+2)%3),arrowright:'wing'+((wing+1)%3),b:'wing0',v:'wing1',x:'wing2'})[k]
  if(/^[1-6]$/.test(k))cmd=wing===2?'plan'+(+k-1):+k<=3?'duel'+(wing*3+Number(k)-1):''
  if(k==='enter'&&wing===2)cmd=yard.wins[blueprint]?'make':'find'
  if(cmd){e.preventDefault();act(cmd)}
  return
 }
 if(street&&!shape){
  if(k==='t'&&terminusReady()){e.preventDefault();act('terminus');return}
  if(k==='r'&&rollReady()){e.preventDefault();act('roll');return}
  if(k==='k'){e.preventDefault();act('freight');return}
  if(k==='i'){e.preventDefault();act('office');return}
  if(k==='o'||k==='c'){e.preventDefault();act(k==='o'?'playrush':'campaign');return}
  if(k==='escape'){e.preventDefault();yardFocus='';halt();return}
  if(streetKeys.includes(k)){e.preventDefault();yardFocus='';unlockAudio();walk.to=null;walk.keys.add(k);return}
  if(k==='enter'&&offerFirstLight()||yardFocus==='campaign'&&(k==='enter'||k===' ')){e.preventDefault();act('campaign');return}
  if(['e','enter',' '].includes(k)){e.preventDefault();act('interact');return}
  if(/^[1-4]$/.test(k)){e.preventDefault();act('stop'+(Number(k)-1));return}
 }
 let id=({l:'home',m:'audio',i:'install',s:'sell',escape:'back',p:'pause',h:'help',y:'yard',j:'jobs',r:'reset',
   a:'left',d:'right',arrowleft:'left',arrowright:'right',q:'flip0',e:'flip1',
   enter:shape==='rushResult'?'next':shape==='guide'?'back':shape==='miss'?'again':shape==='receipt'?'next':shape==='help'?'resume':''})[k]||(/^[1-6]$/.test(k)?'cut'+(Number(k)-1):'')
 if(id){e.preventDefault();act(id)}
})
window.addEventListener('keyup',e=>{
 walk.keys.delete(e.key.toLowerCase())
 if(typeof controlDesk!=='undefined')controlDesk.held.delete(e.code||e.key)
})
window.addEventListener('blur',()=>{
 halt();if(shape==='loot')yardFocus=''
 if(typeof controlDesk!=='undefined')controlInterrupted()
})
document.addEventListener('visibilitychange',()=>{
 halt()
 if(document.hidden&&typeof controlDesk!=='undefined')controlInterrupted()
 if(shape==='freight')freight.frame=performance.now()
 if(document.hidden&&!street&&!shape&&!over&&g.balls.length){paused=true;shape='help'}
 last=0;syncMusic()
})
window.addEventListener('resize',()=>{size();if(started)draw()})
async function boot(){
 if(typeof keymap!=='undefined')keymap.load()
 size();loadState();save();warmCues()
 await Promise.all([...Object.entries(asset).filter(([k,u])=>u.startsWith('data:image')).map(([k,u])=>new Promise((resolve,reject)=>{let im=new Image();art[k]=im;im.onload=resolve;im.onerror=()=>reject(new Error(k));im.src=u})),document.fonts.load('19px Rig'),document.fonts.load('19px Ui')])
 $('load').style.display='none';started=true;draw()
 if(street&&!shape&&offerFirstLight())ann('First Light. Press Enter to start. '+firstTip()+' H opens help.')
 requestAnimationFrame(frame)
}
boot().catch(err=>{$('load').textContent='Could not load '+err.message+'. Open the downloaded HTML in a browser.'})
