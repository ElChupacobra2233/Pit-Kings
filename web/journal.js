// Read-only suggestions mirror Journal.lead in Godot. Follow exactly the
// same actions as the yard, garage and Fight Room to keep their guardrails.
function journalLead(y=yard,belts=sponsors,series=typeof railSeries==='undefined'?null:railSeries){
 if(y.tier>=0)return y.tier===0&&y.bout===1&&!y.rack[3][3]?'claw':'resume'
 if(y.trip_job()>=0)return 'crew'
 if(series&&y.line.stage===3&&y.relay_unlocked()){
  if(series.cleared<3)return 'terminus'
  if(!y.complete()||y.unlocked!==17)return 'campaign'
  return y.crews_home()===6?'reunion':'crew'
 }
 if(!y.cleared[0])return 'motor'
 if(!y.rack[3][3])return 'claw'
 if(!y.expansion){
  if(y.fit[3]!==3)return 'fit'
  return y.cash<y.plans[0].cost?'purse':'conveyor'
 }
 if(!y.wins[0])return 'hunt'
 if(!y.wins[3])return 'contract'
 if(y.cups.some((n,i)=>n>0&&belts.count(i)<3))return 'belts'
 if(!y.complete())return 'campaign'
 if(!y.cups[2])return 'garage'
 return y.unlocked===17&&y.crews_home()<6?'crew':'endless'
}
function journalPage(){
 const tag=journalLead(),card={...JOURNAL[tag],tag}
 if(tag==='terminus'){
  const i=railSeries.cleared
  card.index=card.index.replace('{n}',i)
  card.title=PITDATA.last_freight.bouts[i].name.toUpperCase()
  card.goal=FREIGHT.terminus[i].tip
 }else if(tag==='resume'){
  const foe=pit.cups[yard.tier].bouts[yard.bout]
  card.index=card.index.replace('{bout}',yard.bout+1)
  card.title=foe.name.toUpperCase()
  card.art='f'+foe.parts[0]+'_head'
 }else if(tag==='crew'){
  const id=yard.dispatch.active>=0?yard.dispatch.active:yard.dispatch.legs.findIndex(n=>n<3)
  const job=g.jobs[yard.trip_job()]
  card.art='crew'+id
  card.index=card.index.replace('{home}',yard.crews_home())
  card.title=yard.manifests[id].crew.toUpperCase()
  if(job){
   card.goal='Next stop    /    '+job.name
   card.hint=job.goal+' and bank $'+job.target+'.'
  }
 }else if(tag==='belts'){
  const i=yard.cups.findIndex((n,i)=>n>0&&sponsors.count(i)<3)
  card.art='belt'+i;card.title=sponsors.offer(yard,i,0).belt.toUpperCase()
 }else if(tag==='claw'){
  if(yard.tier>=0)card.action='FACE RATCHET'
  else{
   card.goal='Beat Tin Lizzy. Take Ratchet’s claw next.'
   card.hint='On bout 2 aim for the claw, then win.'
  }
 }
 if(typeof keymap!=='undefined')card.hint=controlHint(tag,card.hint)
 return card
}
function journalTotals(){
 return [yard.cleared.filter(Boolean).length,yard.installed.filter(Boolean).length,
  owned(),[0,1,2].filter(i=>sponsors.count(i)===3).length]
}
function followLead(){
 if(shape!=='office'||!street||yard.pending>=0||office.pending)return
 const tag=journalLead()
 shape='';focus='';halt()
 switch(tag){
  case 'motor':go(0);break
  case 'resume':case 'claw':case 'purse':
   if(yard.tier>=0||yard.enter(0))openRing()
   break
  case 'fit':
   openGarage();rackSlot=3;inspect=3
   ann('Claw selected. Choose Viper to fit it for free.')
   break
  case 'conveyor':enterStation(3);break
  case 'hunt':night(0);break
  case 'contract':night(1);break
  case 'belts':{
   const i=yard.cups.findIndex((n,i)=>n>0&&sponsors.count(i)<3)
   openGarage();openFightRoom();openBelts();beltAction('belt'+i)
   break
  }
  case 'campaign':openYard('jobs');break
  case 'garage':openGarage();break
  case 'crew':openRoll();break
  case 'terminus':openTerminus();break
  case 'reunion':if(openTerminus(2))openReunion();break
  case 'endless':go(18);break
 }
}
if(typeof module!=='undefined')module.exports=journalLead
