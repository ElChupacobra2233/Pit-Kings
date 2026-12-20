// A portable snapshot is a candidate for replacement. Only the UI can confirm
// it and only the normal storage path can commit it. No merges or payouts.
const TransferYard=typeof module==='undefined'?Yard:require('./yard.js')
const TransferTape=typeof module==='undefined'?Tape:require('./tape.js')
const TransferSponsors=typeof module==='undefined'?Sponsors:require('./sponsors.js')
const TransferRail=typeof module!=='undefined'?require('./lastfreight.js'):typeof LastFreight==='undefined'?null:LastFreight
const transferJobs=typeof ORDERS==='undefined'?require('../CutForParts/orders.json'):ORDERS

class SaveTransfer{
 // Raise this before introducing values older games might erase.
 static READER=1
 static MAX_BYTES=65536
 static SUFFIX='.pitking.json'

 // Godot sorts dictionary keys. Current strings and field names are all ASCII.
 static _json(data){
  return JSON.stringify(data,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
   Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
 }
 static _wire(profile){
  const text=SaveTransfer._json(profile)
  // Adler-32 detects accidental damage. The player owns the editable file.
  let a=1,b=0
  for(let i=0;i<text.length;i++){
   a=(a+text.charCodeAt(i))%65521
   b=(b+a)%65521
  }
  return SaveTransfer._json({format:'pit-kings',transfer:1,adler32:b*65536+a,profile})
 }
 static _profile(p){
  if(![6,7].includes(p?.version)||!Number.isInteger(p.job)||p.job<0||p.job>=18||
     typeof p.muted!=='boolean'||(p.reduced!=null&&typeof p.reduced!=='boolean')||
     !Number.isSafeInteger(p.banked)||p.banked<0||typeof p.best!=='boolean'||typeof p.discovery!=='boolean')return null
  if(!p.yard||typeof p.yard!=='object'||Array.isArray(p.yard))return null
  const y=new TransferYard(p.yard),yard=y.dump()
  // Fields added after v6 shipped take their Yard defaults only if absent.
  // Reject unknown keys and losses even inside individual builds and spares.
  if(p.job>y.unlocked||!Number.isSafeInteger(y.cash))return null
  for(const key of ['cash','seed','pending','unlocked','levels','installed','seen','cleared','best',
   'wins','built','mod','deal','wanted','rank','high','expansion','spins','pots',
   'rack','fit','cups','tier','bout','spares','spare_serial']){
   if(!Object.hasOwn(p.yard,key))return null
  }
  for(const key of Object.keys(p.yard)){
   if(!Object.hasOwn(yard,key)||SaveTransfer._json(p.yard[key])!==SaveTransfer._json(yard[key]))return null
  }
  const sponsors=new TransferSponsors()
  sponsors.restore(y,p.stamps)
  const out={version:p.version,job:p.job,muted:p.muted,reduced:p.reduced??null,banked:p.banked,
   best:p.best,discovery:p.discovery,yard,stamps:sponsors.dump()}
  if(Object.hasOwn(p,'reader')){
   if(p.version!==7||!Number.isInteger(p.reader)||p.reader<1||p.reader>SaveTransfer.READER)return null
   out.reader=p.reader
  }
  if(Object.hasOwn(p,'lastFreight')){
   if(!TransferRail)return null
   const series=new TransferRail()
   series.load_profile(y,p.lastFreight)
   out.lastFreight=series.snapshot(y)
   if(!out.lastFreight)return null
  }
  if(y.pending>=0){
   // Cash was already banked. Only a matching won job may present a choice.
   const job=transferJobs[p.job]
   if(y.pending!==job.relic||!y.cleared[p.job]||!y.seen[y.pending]||
      p.banked<job.target||p.banked>y.best[p.job]||y.unlocked<Math.min(17,p.job+1))return null
   const caught=p.caught===undefined?[]:p.caught
   if(!Array.isArray(caught)||caught.length>6||(caught.length&&!caught.includes(job.needed)))return null
   const available=['Head','Motor','Arm','Arm','Claw','Claw']
   for(const name of caught){
    const i=available.indexOf(name)
    if(i<0)return null
    available.splice(i,1)
   }
   out.caught=caught.slice()
   out.campaignReplay=p.campaignReplay===true
   if(out.campaignReplay&&(!y.cleared.every(Boolean)||!y.installed.every(Boolean)))return null
  }
  for(const key of ['lastBout','pinnedBout']){
   if(!Object.hasOwn(p,key))continue
   const tape=TransferTape.validate(p[key])
   if(!tape.v||!y.cup_open(tape.cup)||!tape.fit.every((f,i)=>y.rack[i][f]))return null
   out[key]=tape
  }
  for(const key of Object.keys(p)){
   if(!Object.hasOwn(out,key)||(key!=='yard'&&SaveTransfer._json(p[key])!==SaveTransfer._json(out[key])))return null
  }
  return out
 }
 static encode(profile){
  try{
   const p=SaveTransfer._profile(profile)
   if(!p)return ''
   const text=SaveTransfer._wire(p)
   return text.length<=SaveTransfer.MAX_BYTES?text:''
  }catch{return ''}
 }
 static decode(text){
  if(typeof text!=='string'||!text.length||text.length>SaveTransfer.MAX_BYTES||/[^ -~]|\\/.test(text))return null
  // No valid name contains brackets. Bound parser depth before parsing.
  let depth=0,quoted=false
  for(const ch of text){
   if(ch==='"')quoted=!quoted
   if((ch==='['||ch==='{')&&(quoted||++depth>8))return null
   if((ch===']'||ch==='}')&&(quoted||--depth<0))return null
  }
  if(depth||quoted)return null
  try{
   const p=JSON.parse(text)?.profile
   // Check the original bytes before migrating optional fields. Canonical
   // encoding also rejects duplicate keys and ambiguous numbers.
   return p&&SaveTransfer._wire(p)===text?SaveTransfer._profile(p):null
  }catch{return null}
 }
}
if(typeof module!=='undefined')module.exports=SaveTransfer
