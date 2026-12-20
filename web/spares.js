// The permanent rack never enters this shop. Quoted serials survive a reload.
// Keep the receipt open until an explicit action selects another spare.
let spareSerial=0,saleReceipt=null,benchNote='',weldAt=-10
const selectedSpare=()=>yard.spares.find(p=>p.id===spareSerial)
function selectSpare(step=0){
 const items=yard.spares,n=items.length
 let i=step?items.findIndex(p=>p.id===spareSerial):n-1
 spareSerial=n?items[(i+n+step)%n].id:0
 saleReceipt=null;benchNote='';weldAt=-10
 fx('toggle')
 const item=selectedSpare()
 if(!item){ann('No spares yet. Win after breaking a part you already own. Escape to return.');return}
 const q=yard.quote(item.id)
 ann(prizeGrade(item)+' '+prizeName(item)+', '+item.condition+'%. '+q.buyer+' offers $'+q.price+
  (q.cost?'. R repairs for $'+q.cost+' to sell for $'+q.restored:'')+'. S sells. Left and right change spare. Escape to return.')
}
function spareAction(id){
 if(id==='home'){home();return}
 if(id==='back'){shape='garage';fx('toggle');return}
 if(saleReceipt){
  if(id==='more'&&yard.spares.length)selectSpare()
  return
 }
 const item=selectedSpare()
 if(!item)return
 if(id==='prevPart'||id==='nextPart'){selectSpare(id==='prevPart'?-1:1);return}
 const q=yard.quote(item.id)
 if(id==='repair'&&q.cost){
  if(yard.repair(item.id)){
   weldAt=clock;save();fx('weld')
   benchNote='Bench tested. Ready for full price.'
  }else benchNote='Need $'+(q.cost-yard.cash)+' more for repair.'
  ann(benchNote+' Offer $'+yard.quote(item.id).price)
 }else if(id==='trade'&&yard.sell(item.id)){
  saleReceipt=q;spareSerial=0
  save();fx('sell');ann('Sold for $'+q.price+'. Balance $'+yard.cash+'. Escape for garage. N for next spare.')
 }
}
function spareDraw(){
 const m=mobile,cx=w/2,top=m?143:112,low=m?1259:671
 rect(0,0,w,h,K)
 ctx.drawImage(art.garage,(w-1360)/2,(h-800)/2,1360,800)
 rect(0,0,w,h,'#030b1db8')
 pitHeader('SPARE PARTS','Only spare copies can be sold.')
 const x=m?22:134,bw=w-2*x,n=yard.spares.length
 rect(x,top,bw,low-top+(m?144:104),'#08162bf7','#45647e',3,14)
 stripe(x+14,top+8,bw-28,9,'#41617e',14)
 button('back',x+25,low,m?238:242,m?108:78,'‹  GARAGE',B,m?37:30)
 const item=selectedSpare()
 if(!item){
  const y=top+(low-top)*.43
  glow(cx,y-78,213,'#3ec7e465')
  gear(cx,y-78,86,reduced?.3:clock*.21)
  big(saleReceipt?'SOLD   +$'+saleReceipt.price:'NO SPARES YET',cx,y+84,m?73:58,G,'center',bw-74)
  label(saleReceipt?saleReceipt.buyer+' took the spare. Your fitted parts are safe.':'Break a part you already own, then win the bout.',cx,y+158,m?32:26,W,'center','Ui',bw-65)
  if(n)button('more',m?300:x+292,low,m?283:343,m?108:78,'N   NEXT SPARE',C,m?34:32)
  return
 }
 const q=yard.quote(item.id),ink=[C,'#d394ff',G][item.rarity]
 const center=m?cx:x+262,bar=top+(m?86:64)
 if(n>1){
  button('prevPart',center-(m?403:222),bar-(m?43:29),m?119:81,m?86:58,'‹',B,m?61:41)
  button('nextPart',center+(m?284:141),bar-(m?43:29),m?119:81,m?86:58,'›',B,m?61:41)
 }
 big('PART   '+num(yard.spares.indexOf(item)+1)+' / '+num(n),center,bar,m?43:32,S,'center')
 const panelY=top+(m?156:119),pw=m?806:447,ph=m?389:402
 rect(center-pw/2,panelY,pw,ph,'#102640','#385a76',2,11)
 const partY=panelY+ph*.42
 for(const r of [110,138,157])dot(center,partY,r,null,ink+'24',2)
 partThumb(item.slot,item.family,center,partY,m?292:276)
 let elapsed=clock-weldAt
 if(!reduced&&elapsed<.54)for(let i=0;i<26;i++){
  let a=i*2.4,d=(elapsed+i*.015)%.29*(125+i%6*61)
  dot(center-48+elapsed*188+Math.cos(a)*d,partY+Math.sin(a)*d,4,i%2?W:G)
 }
 big('CONDITION',center-pw/2+23,panelY+ph-55,m?32:25,S)
 big(item.condition+'%',center+pw/2-23,panelY+ph-55,m?38:30,ink,'right')
 rect(center-pw/2+23,panelY+ph-28,pw-46,8,'#38516b')
 rect(center-pw/2+23,panelY+ph-28,(pw-46)*item.condition/100,8,ink)
 const left=m?77:x+533,right=x+bw-(m?55:45),y=top+(m?588:64)
 big(prizeGrade(item)+'   /   #'+String(item.id).padStart(4,'0'),left,y,m?31:26,ink)
 big(prizeName(item),left,y+(m?70:56),m?65:52,W,'left',right-left)
 const offer=y+(m?139:112),face=m?136:122
 ctx.drawImage(art['rival'+item.rarity],left,offer,face,face)
 big(q.buyer.toUpperCase()+' OFFERS',left+face+26,offer+face*.22,m?35:27,S,'left',right-left-face-30)
 big('$'+q.price,left+face+26,offer+face*.71,m?64:56,G)
 const rule=offer+face+23
 rect(left,rule,right-left,2,'#395572')
 if(q.cost){
  for(const [i,k,v] of [[0,'Repaired price','$'+q.restored],[1,'Extra profit after fee','+$'+(q.restored-q.cost-q.price)]]){
   const row=rule+(i+1)*(m?61:54)
   label(k,left,row,m?33:24,i?S:W)
   big(v,right,row,m?39:30,i?C:W,'right')
  }
  button('repair',m?300:x+292,low,m?283:343,m?108:78,'R  REPAIR  $'+q.cost,yard.cash>=q.cost?C:B,m?36:30)
 }else big('FULLY RESTORED',left,rule+67,m?41:33,C)
 label(benchNote||'Only the spare leaves your garage.',left,low-(m?42:57),m?31:22,benchNote?G:S,'left','Ui',right-left)
 button('trade',m?601:x+bw-417,low,m?313:392,m?108:78,'S  SELL  +$'+q.price,G,m?36:33)
}
