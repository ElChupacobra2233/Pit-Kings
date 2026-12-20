// Controls belong to this browser. Keep the profile and portable saves free of
// device preferences. Standard pad positions are independent of vendor labels.
class ControlMap{
 static storageKey='cut_iron_controls'
 static defaults={
  cut:['1','2','3','4','5','6','Q','E','A','D'],
  fight:['1','2','3','4','T'],
  pick:[-1],
  rig:['LEFT','RIGHT','A','UP','DOWN','LB','RB'],
  ring:[-1,-1,-1,-1,'LB','RB'],
  ok:[-1]
 }
 static names={
  cut:['Left claw','Left arm','Head','Motor','Right arm','Right claw','Flip left','Flip right','Pull left','Pull right'],
  fight:['Jab','Smash','Guard','Overdrive','Aim next'],
  pick:['Extra confirm'],
  rig:['Previous joint','Next joint','Cut joint','Flip left','Flip right','Pull left','Pull right'],
  ring:['Jab','Smash','Guard','Overdrive','Aim back','Aim next'],
  ok:['Extra confirm']
 }
 static left={cut:[...'123QWEADZC'],fight:[...'QWEDA'],pick:['Z']}
 static right={cut:[...'789UIO60HK'],fight:[...'UIOKH'],pick:['K']}
 static pad=['A','Y','LB','RB','L3','R3','LEFT','RIGHT','UP','DOWN']
 static keys=[...'1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ',...[...'1234567890'].map(n=>'N'+n),'SPC']
 static copy(data=this.defaults){
  return Object.fromEntries(Object.keys(this.defaults).map(k=>[k,data[k].slice()]))
 }
 static allowed(group,i,n){
  if(n===-1)return this.defaults[group][i]===-1
  if(group==='rig')return this.pad.includes(n)&&n!=='Y'
  if(group==='ring')return this.pad.includes(n)&&!['A','LEFT','RIGHT'].includes(n)
  if(group==='ok')return ['L3','R3','LB','RB'].includes(n)
  if(!this.keys.includes(n))return false
  if(n==='SPC')return group==='cut'
  if(group==='fight')return !'CGRFMP'.includes(n)
  if('GJLMNPRY'.includes(n))return false
  return group==='cut'||!'CHIS'.includes(n)
 }
 static valid(data){
  if(!data||typeof data!=='object'||Array.isArray(data))return false
  return Object.keys(this.defaults).every(group=>{
   const row=data[group]
   return Array.isArray(row)&&row.length===this.defaults[group].length&&
    this.defaults[group].every((_,i)=>this.allowed(group,i,row[i])&&(row[i]===-1||row.indexOf(row[i])===i))
  })
 }
 static token(event){
  if(/^Numpad\d$/.test(event.code))return 'N'+event.code.at(-1)
  if(event.key===' ')return 'SPC'
  return /^[a-zA-Z0-9]$/.test(event.key)?event.key.toUpperCase():''
 }
 constructor(){
  this.live=ControlMap.copy()
  this.damaged=false
 }
 load(){
  this.live=ControlMap.copy()
  this.damaged=false
  try{
   const raw=localStorage.getItem(ControlMap.storageKey)
   if(raw==null)return
   this.damaged=true
   if(raw.length>4096||new TextEncoder().encode(raw).length>4096)return
   const data=JSON.parse(raw)
   if(data?.version!==1||!ControlMap.valid(data))return
   this.live=ControlMap.copy(data)
   this.damaged=false
  }catch{this.damaged=true}
 }
 apply(draft){
  if(!ControlMap.valid(draft))return false
  const settings=ControlMap.copy(draft)
  try{localStorage.setItem(ControlMap.storageKey,JSON.stringify({version:1,...settings}))}
  catch{return false}
  this.live=settings
  this.damaged=false
  return true
 }
 changed(group){
  return this.live[group].some((value,i)=>value!==ControlMap.defaults[group][i])
 }
 // Reusing a key swaps assignments within this column. An unbound shortcut
 // cannot displace a mandatory action (in particular either aim direction).
 static bind(draft,group,i,key){
  const row=draft[group],names=this.names[group]
  if(!this.allowed(group,i,key))return {error:'Reserved. Choose one of the controls shown.'}
  const old=key===-1?-1:row.indexOf(key)
  if(old>=0&&old!==i){
   if(!this.allowed(group,old,row[i]))return {error:'Used by '+names[old]+'. Change that control first.'}
   row[old]=row[i];row[i]=key
   return {message:'Swapped '+names[old]+' and '+names[i]+'. Apply to save.'}
  }
  row[i]=key
  return {message:names[i]+(key===-1?' cleared.':' updated.')+' Apply to save.'}
 }
}
if(typeof module!=='undefined')module.exports=ControlMap
