// Sponsor trials live off the regular bracket. They can save a stamp, never
// a wallet transaction, inventory item, knockout reel or cup result.
const titleCard={cup:0,rival:0}
const trophyLines=[
 '“Three arms. Barely a scratch on the threads.”',
 '“I’ve seen fuses last longer than those three.”',
 '“The lights went out. The crowd didn’t.”'
]
let beltFight=null
const beltOffer=()=>sponsors.offer(yard,titleCard.cup,titleCard.rival)
const titleRival=()=>pit.cups[titleCard.cup].bouts[titleCard.rival]
function nextTrial(cup,rival){
 for(let step=1;step<=3;step++){
  const i=(rival+step)%3
  if(!sponsors.stamped(cup,i))return i
 }
 return -1
}
function chooseBelt(cup,rival,intro=''){
 titleCard.cup=cup
 titleCard.rival=rival
 const o=beltOffer()
 ann(intro+o.belt+' belt. '+sponsors.count(cup)+' of 3 stamps. '+titleRival().name+(o.stamped?', stamped. ':'. ')+
  o.gear+'. '+o.goal+'. '+(o.eligible?'Enter starts the trial.':o.reason+' '+(o.open&&yard.tier<0?'G to refit.':'Enter for tournaments.')))
 fx('toggle')
}
function openBelts(){
 if(shape!=='fightRoom'||yard.pending>=0)return
 shape='championships';focus=''
 chooseBelt(titleCard.cup,titleCard.rival,'Championships. Q W E choose a belt, 1 to 3 select a rival, C returns. ')
}
function beltKey(k){
 if(/^[qwe]$/.test(k))return 'belt'+'qwe'.indexOf(k)
 if(/^[123]$/.test(k))return 'challenger'+(+k-1)
 if(k==='arrowleft'||k==='arrowright')return 'belt'+((titleCard.cup+(k==='arrowleft'?2:1))%3)
 if(k==='arrowup'||k==='arrowdown')return 'challenger'+((titleCard.rival+(k==='arrowup'?2:1))%3)
 return ({escape:'back',c:'back',l:'home',g:'refit',enter:'challenge',' ':'challenge'})[k]
}
function beltAction(id){
 if(id==='home'){home();return}
 if(id==='back'){shape='fightRoom';fx('toggle');ann('Fight Room. C for Championships.');return}
 if(/^belt[0-2]$/.test(id)){
  const c=+id[4]
  chooseBelt(c,Math.max(0,nextTrial(c,2)))
 }
 if(/^challenger[0-2]$/.test(id))chooseBelt(titleCard.cup,+id[10])
 if(id==='challenge'||id==='refit'){
  const o=beltOffer()
  if(yard.pending>=0)return
  if(yard.tier>=0||(!o.open&&id==='challenge')){
   shape='cups';fx('toggle')
   ann(yard.tier>=0?'Finish the tournament before attempting a trial.':'Win '+pit.cups[titleCard.cup].name+' to open its trials.')
  }else if(id==='refit'||!o.eligible){
   shape='garage';inspect=yard.fit[rackSlot];fx('toggle')
   ann('Build rule. '+o.gear+'. Press F then C to return to this trial.')
  }else startTrial()
 }
}
function startTrial(){
 const {cup,rival}=titleCard,offer=beltOffer()
 const p=sponsors.start(yard,cup,rival,yard.rules())
 if(!p)return
 const status=sponsors.progress()
 beltFight={previous:pit,offer,status,prior:status,earned:false,belt:'',ended:0}
 pit=p;shape='arena';ringPanel='';ringSound=0;turnAt=-10;focus=''
 // Preselect only a required target. Showstopper accepts either limb.
 if(cup<2)pit.aim(cup+2)
 fx('bell')
 ann(offer.belt+' trial against '+pit.enemy.name+'. '+offer.goal+'. '+
  (cup<2?ringTarget(pit.target)+' targeted.':'Press '+fightTag(4)+' to aim at either limb.')+' Incoming '+pit.moves[pit.intent]+'. C leaves.'+relayIntro())
}
function scoreTrial(){
 const trial=beltFight
 trial.prior=trial.status
 if(!sponsors.record(pit)){
  sponsors.cancel()
  trial.status={possible:false,success:false,reason:'Trial expired.',detail:'Retry for a new attempt.'}
  return
 }
 if(pit.done){
  trial.earned=sponsors.finish(yard,pit)
  if(trial.earned){
   trial.belt=sponsors.belt(pit.cup)
   save()
  }
 }
 trial.status=sponsors.progress()
}
function trialEnd(){
 ringPanel='result';beltFight.ended=clock
 const t=beltFight
 fx(t.belt?'champ':t.earned?'install':t.status.success?'win':'miss')
 const result=t.belt?t.belt+' belt won! '+trophyLines[pit.cup]:t.earned?'New stamp. '+sponsors.count(pit.cup)+' of 3.':t.status.success?'Already stamped.':t.status.reason
 ann(result+' '+t.status.detail+'. Enter for a rematch, C returns to Championships.'+
  (t.status.success&&nextTrial(pit.cup,pit.bout)>=0?' N for the next rival.':''))
}
function leaveTrial(){
 sponsors.cancel()
 pit=beltFight.previous;beltFight=null
 shape='championships';ringPanel='';ringSound=0;turnAt=-10;focus=''
}
function trialKey(k){
 if(k==='c'||(k==='escape'&&ringPanel!=='pause'))return 'leaveTrial'
 if(ringPanel==='result')return ({n:'nextTrial',enter:'retryTrial',r:'retryTrial',g:'refit'})[k]
 if(k==='r'&&!ringPanel&&!beltFight.status.possible&&!pit.done)return 'retryTrial'
 return ''
}
function trialAction(id){
 const complete=ringPanel==='result'
 if(id==='leaveTrial'||id==='home'){
  leaveTrial();fx('toggle');ann('Championships. Enter to retry. C for the Fight Room.')
  return true
 }
 if(id==='retryTrial'&&(complete||!beltFight.status.possible&&!pit.done)){
  leaveTrial();startTrial()
  return true
 }
 if(!complete)return false
 if(id==='nextTrial'&&beltFight.status.success){
  const next=nextTrial(pit.cup,pit.bout)
  if(next>=0){leaveTrial();titleCard.rival=next;startTrial()}
 }else if(id==='refit'){leaveTrial();beltAction('refit')}
 return true
}
function trialMeter(before,running){
 const m=mobile,t=beltFight,status=before?t.prior:t.status
 const retry=!status.possible&&!pit.done&&!running
 const heading=status.possible?t.offer.goal:status.reason
 const span=m?(retry?649:907):(retry?303:450)
 const x=m?24+span/2:22
 big(heading.toUpperCase(),x,m?869:593,m?36:27,status.possible?status.clean?C:W:ringRed,m?'center':'left',span)
 label(status.detail,x,m?910:627,m?28:20,status.clean?C:G,m?'center':'left','Ui',span)
 if(retry)button('retryTrial',m?701:339,m?851:578,m?235:133,m?78:66,'R   RETRY',G,m?34:25)
}
// Brass and enamel take their accent from the cup. Draw the belt under a
// single rig transform so the trophy is identical on the board and receipt.
function beltArt(cup,cx,cy,width){
 ctx.save();ctx.translate(cx,cy);ctx.scale(width/600,width/600)
 ctx.imageSmoothingQuality='high';plate('belt'+cup,-300,-120)
 ctx.restore()
}
function stampIcon(x,y,r,ink,won){
 const points=[]
 for(let i=0;i<6;i++)points.push(x+r*Math.sin(i*Math.PI/3),y-r*Math.cos(i*Math.PI/3))
 path(points,won?ink:'#0a1729',won?W:'#55708b',2)
 if(won)path([x-r*.51,y-r*.05,x-r*.12,y+r*.36,x+r*.53,y-r*.38],null,K,r*.26)
}
function beltCard(cup,x,y,bw,bh){
 const m=mobile,cx=x+bw/2,id='belt'+cup,on=titleCard.cup===cup
 const o=sponsors.offer(yard,cup,0),ink=cupInk[cup],count=sponsors.count(cup)
 const edge=on?ink:focus===id?W:'#426080'
 rect(x,y,bw,bh,grad(y,y+bh,on?'#274058':'#172b45','#0c172d',on?'#18334b':'#0b182b'),edge,on?4:2,10)
 if(on)stripe(x+12,y+6,bw-24,6,ink+'b0',11)
 const top=y+(m?40:36),key=m?41:32,offset=m?31:34
 rect(x+offset-key/2,top-key/2,key,key,on?ink:'#35516c',null,0,5)
 big('QWE'[cup],x+offset,top,m?32:24,on?K:W,'center')
 big(o.belt.toUpperCase(),x+(m?65:66),top,m?37:33,on?ink:W,'left',m?bw-77:bw-194)
 const title=!o.open?'LOCKED':count===3?'BELT WON':count+' / 3 STAMPS'
 big(title,x+bw-(m?17:18),m?y+bh-32:top,m?26:21,count===3?G:!o.open?S:ink,'right',m?bw-138:118)
 const cy=y+(m?132:135)
 glow(cx,cy,m?130:181,ink+(on?'60':'24'))
 beltArt(cup,cx,cy,bw-(m?14:34))
 big(pit.cups[cup].name.toUpperCase(),m?cx:x+22,y+bh-(m?78:31),m?32:26,W,m?'center':'left',bw-38)
 for(let i=0;i<3;i++)stampIcon(m?x+34+37*i:x+bw-111+39*i,y+bh-32,m?16:15,ink,sponsors.stamped(cup,i))
 zone(id,x,y,bw,bh)
}
function sponsorPanel(o,x,y,bw,bh){
 const c=titleCard.cup,m=mobile,ink=cupInk[c],side=m?128:96
 rect(x,y,bw,bh,'#09182df6','#395b77',2,11)
 ctx.drawImage(art['rival'+c],x+18,y+17,side,side)
 const tx=x+side+37,span=x+bw-tx-12
 big(o.sponsor.toUpperCase(),tx,y+(m?51:45),m?46:35,ink)
 const line=['Counter cleanly. Trade hits and you dent the arm.','Counter the claw first. Seven turns, tops.','Counter either limb. Save Overdrive for the finish.'][c]
 label(line,tx,y+(m?108:86),m?27:20,W,'left','Ui',span)
 const top=y+side+34,third=(bw-18)/3
 rect(x+20,top,bw-40,2,'#385571')
 const [cut,win]=o.goal.toUpperCase().split(' · ')
 const count=yard.fit.filter(f=>c?f>=4:f===0).length
 const fitted=(c?'BOSS':'MINER')+' FITTED    /    '+count
 for(const [i,tag,value] of [[0,fitted,o.gear.toUpperCase()],[1,'CLEAN CUT',cut],[2,'WIN',win]]){
  const cx=x+9+third*(i+.5)
  if(i)rect(cx-third/2,top+14,2,y+bh-top-31,'#2d495f')
  big(tag,cx,top+(m?39:34),m?26:19,S,'center',third-20)
  big(value,cx,top+(m?88:79),m?36:25,!i&&o.open&&yard.tier<0&&!o.eligible?ringRed:W,'center',third-14)
 }
}
function beltRival(index,x,y,bw,bh){
 const m=mobile,cup=titleCard.cup,on=titleCard.rival===index,id='challenger'+index
 const foe=pit.cups[cup].bouts[index],won=sponsors.stamped(cup,index),cx=x+bw/2
 const ink=on?C:focus===id?W:'#3e5b78'
 rect(x,y,bw,bh,grad(y,y+bh,on?'#194954':'#1d334e','#09172c',on?'#17434c':'#0d1c35'),ink,on?4:2,10)
 const head=y+(m?36:28)
 rect(x+12,head-(m?21:16),m?42:32,m?42:32,on?C:'#34516b',null,0,5)
 big(String(index+1),x+(m?33:28),head,m?30:24,on?K:W,'center')
 big(foe.name.toUpperCase(),cx+(m?24:18),head,m?34:26,on?C:W,'center',bw-(m?80:61))
 const s=m?.50:.363,foot=y+bh-(m?70:52),anchor=cx+54*s
 glow(anchor-17,foot-186*s,220*s,cupInk[cup]+'42')
 ringShadow(anchor,foot,s,cupInk[cup])
 fighter(foe.parts,anchor,foot,s,-1,index)
 const low=y+bh-(m?32:23)
 stampIcon(cx-(m?83:64),low,m?18:14,G,won)
 big(won?'STAMPED':'UNSTAMPED',cx+(m?20:17),low,m?30:22,won?G:S,'center')
 zone(id,x,y,bw,bh)
}
function beltDraw(){
 const m=mobile,o=beltOffer()
 rect(0,0,w,h,'#08152b');plate('pit',(w-1360)/2,m?186:0)
 rect(0,0,w,h,'#071023b6')
 pitHeader('CHAMPIONSHIPS','Earn three rival stamps to claim a belt.')
 for(let c=0;c<3;c++)beltCard(c,22+c*(m?309:444),m?131:111,m?297:428,m?277:272)
 sponsorPanel(o,22,m?430:402,m?916:554,m?298:250)
 for(let i=0;i<3;i++)beltRival(i,(m?22:595)+i*(m?309:252),m?750:402,m?297:239,m?347:250)
 const held=yard.tier>=0,needsCup=held||!o.open,refit=!needsCup&&!o.eligible
 const note=held?'Finish your active tournament first.':!o.open?'Win the '+pit.cups[titleCard.cup].name+' cup to unlock trials.':
  refit?['Fit at least two Miner parts.','Remove all boss parts.','Keep at most two boss parts.'][titleCard.cup]:o.stamped?'Stamp secured. Try another build.':'Win the trial to stamp this rival.'
 const top=m?1280:677,height=m?123:99
 rect(0,m?1118:670,w,m?322:130,'#061429f5')
 const left=m?480:342
 big(buildName(yard),left,m?1166:705,m?41:31,C,m?'center':'left',m?893:420)
 label(note,left,m?1227:749,m?31:21,refit?ringRed:W,m?'center':'left','Ui',m?906:463)
 button('back',22,top,m?337:291,height,'C   FIGHT ROOM',B,m?41:32)
 const action=needsCup?'ENTER   TOURNAMENTS':refit?'G   REFIT IN GARAGE':o.stamped?'ENTER   REMATCH':'ENTER   START TRIAL'
 button('challenge',m?377:828,top,m?561:510,height,action,G,m?44:36)
}
function trialTip(t){
 if(t.belt)return trophyLines[pit.cup]
 if(t.status.success)return t.earned?'A new stamp on your '+t.offer.belt+' belt.':'This rival already carries your stamp.'
 if(!pit.won)return 'Watch their move and choose the counter.'
 if(t.status.reason.includes('90%'))return 'Counter on the joint. Aim at the body for Overdrive.'
 if(t.status.reason.includes('HP'))return 'Snap the arm early to reduce their power.'
 if(t.status.reason.includes('turn'))return 'Break the claw first, then spend your charges.'
 if(t.status.reason.includes('Overdrive'))return 'Save three charges to finish with Overdrive.'
 return t.offer.goal
}
function trialResult(x,y,bw,bh){
 const m=mobile,t=beltFight,good=t.status.success,trophy=!!t.belt
 const mid=x+bw/2,row=k=>y+bh*k,col=good?cupInk[pit.cup]:ringRed
 const headline=trophy?t.belt.toUpperCase()+' BELT':t.earned?'STAMP EARNED':good?'ALREADY STAMPED':'TRIAL MISSED'
 big(t.offer.sponsor.toUpperCase()+'   /   '+pit.enemy.name.toUpperCase(),mid,row(.085),m?40:32,col,'center')
 big(headline,mid,row(.188),m?81:65,W,'center',bw-44)
 const cy=row(.43),elapsed=clock-t.ended
 glow(mid,cy,m?316:256,col+(good?'86':'48'))
 if(trophy){
  if(!reduced)for(let i=0;i<44;i++){
   const xx=x+54+(137*i)%(bw-108),yy=row(.26)+((i*91+elapsed*114)%(bh*.34))
   ctx.save();ctx.translate(xx,yy);ctx.rotate(i*1.54+elapsed*3)
   rect(-3,-6,6,12,[W,G,col][i%3]);ctx.restore()
  }
  beltArt(pit.cup,mid,cy,(m?794:615)*(reduced?1:.90+.10*smooth(elapsed/.24)))
 }else{
  const s=m?.74:.54,foot=row(.585)
  ringShadow(mid-65,foot,s,col)
  fighter(pit.won?pit.parts:pit.enemy.parts,mid-65,foot,s,1,1,pit.won?{paint:yard.paint}:{lost:pit.severed})
  if(good){
   const stamped=mid+(m?189:138)
   stampIcon(stamped,cy,m?62:48,G,true)
   big(sponsors.count(pit.cup)+' / 3',stamped,cy+(m?90:70),m?36:28,G,'center')
  }
 }
 big((good?t.status.detail:t.status.reason).toUpperCase(),mid,row(.67),m?45:37,col,'center',bw-62)
 label(trialTip(t),mid,row(.752),m?33:25,W,'center','Ui',bw-55)
 const top=row(.823),height=m?111:87,next=good&&nextTrial(pit.cup,pit.bout)>=0
 button('leaveTrial',x+22,top,221,height,'C   BELTS',B,m?40:34)
 button('retryTrial',x+256,top,next?272:bw-278,height,'ENTER   REMATCH',next?B:G,m?40:33)
 if(next)button('nextTrial',x+541,top,bw-563,height,'N   NEXT RIVAL',G,m?37:32)
}
