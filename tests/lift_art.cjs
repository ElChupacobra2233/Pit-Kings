// The night car under Patch's shop. Drawn entirely from local paths.
// node tests/lift_art.cjs CutForParts/art/lift.png
// @napi-rs/canvas 0.1.100. The center 1114 × 840 fits a 650 × 490 panel.
'use strict'
const fs = require('node:fs')
const { createCanvas, Path2D } = require('@napi-rs/canvas')
const dest=process.argv[2]
if (!dest?.endsWith('.png'))throw Error('Supply a PNG destination for the lift and both panels.')
const W=1440,H=900,mid=W/2,TAU=2*Math.PI
const image=createCanvas(W*2,H*2), c=image.getContext('2d')
c.scale(2,2)
c.lineCap='round'
c.lineJoin='round'
const ink='#050d1e', black='#030919', hull='#12243e', steel='#36516c', edge='#679eb2'
const ice='#66f4fa', gold='#ffad32', ember='#ff6c24', hot='#ffefae'
let seed=87199
function rnd(lo=0,hi=1) {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return lo+(hi-lo)*seed/4294967296
}
function layer(draw,alpha=1) {
  c.save()
  c.globalAlpha*=alpha
  draw()
  c.restore()
}
function at(x,y,draw,z=1,angle=0) {
  layer(()=>{c.translate(x,y); c.rotate(angle); c.scale(z,z); draw()})
}
function sides(draw) {
  for(const sign of [1,-1]) layer(()=>{
    if(sign<0){c.translate(W,0);c.scale(-1,1)}
    draw(sign)
  })
}
function clip(d,draw) {
  layer(()=>{ c.clip(new Path2D(d)); draw() })
}
function paint(p,f,s,w=3) {
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
}
const path=(d,...style)=>paint(new Path2D(d),...style)
const stroke=(d,color,w)=>path(d,null,color,w)
const line=(x,y,u,v,color,w=2)=>stroke('M'+x+' '+y+' L'+u+' '+v,color,w)
function poly(pts,...style) {
  path('M'+pts.map(([x,y])=>x+' '+y).join('L')+'Z',...style)
}
function rect(x,y,w,h,fill,stroke,weight,round=0) {
  const p=new Path2D()
  if(round)p.roundRect(x,y,w,h,round)
  else p.rect(x,y,w,h)
  paint(p,fill,stroke,weight)
}
function oval(x,y,rx,ry,...style) {
  const p=new Path2D()
  p.ellipse(x,y,rx,ry,0,0,TAU)
  paint(p,...style)
}
const dot=(x,y,r,...style)=>oval(x,y,r,r,...style)
function grad(x,y,u,v,colors) {
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
const vert=(y,v,...colors)=>grad(0,y,0,v,colors)
const horiz=(x,u,...colors)=>grad(x,0,u,0,colors)
function haze(x,y,w,h,color,opacity,add=false) {
  layer(()=>{
    if(add)c.globalCompositeOperation='screen'
    c.translate(x,y); c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color)
    g.addColorStop(.35,color+'96')
    g.addColorStop(1,color+'00')
    rect(-1,-1,2,2,g)
  },opacity)
}
const glow=(x,y,w,h,color,opacity=.45)=>haze(x,y,w,h,color,opacity,true)
function light(x,y,r,color=ice) {
  glow(x,y,r*8,r*6,color,.52)
  dot(x,y,r,color)
  dot(x,y,r*.56,'#ffffde')
}
function rivet(x,y,r=4) {
  dot(x,y+r*.22,r+1.3,ink)
  dot(x,y,r,vert(y-r,y+r,'#879aa3','#404e62','#16253a'),ink,1)
  line(x-r*.42,y+r*.29,x+r*.42,y-r*.32,ink,r*.37)
}
function scuff(x,y,w,h,n,bright='#ffdf89') {
  for(let i=0;i<n;i++)at(rnd(x,x+w),rnd(y,y+h),()=>{
    path('M-7 1L-2-2 1-1 5-2 1 0 2 1 -3 1 -6 3Z',i%3?'#12192b69':'#1913238c')
    if(i%3===0)stroke('M-6 3L-2 1H2',bright+'72',1.2)
    if(i%5===0)path('M-8 4L-11 18 -9 6Z','#1c162640')
  },rnd(.4,1.8),rnd(-.23,.26))
}
function caution(x,y,w,h,step=36) {
  rect(x,y,w,h,'#141628',ink,3)
  layer(()=>{
    c.beginPath();c.rect(x,y,w,h);c.clip()
    const sun=vert(y,y+h,'#ffd675','#e8902d','#9f4226')
    for(let u=x-step*2;u<x+w;u+=step)
      poly([[u,y+h],[u+h*.68,y],[u+h*.68+step*.5,y],[u+step*.5,y+h]],sun)
    scuff(x,y,w,h,Math.floor(w/10))
  })
}
function cable(d,w,col='#304862') {
  stroke(d,black,w+3)
  stroke(d,'#0c192d',w)
  at(-w*.09,-w*.25,()=>stroke(d,col,w*.25))
}
function pipe(d,w,colors=['#0d1e34','#193653','#315b73','#478097']) {
  stroke(d,ink,w+5)
  colors.forEach((t,i)=>at(-w*i*.11,-w*i*.11,()=>stroke(d,t,w*[1,.78,.48,.11][i])))
}
function clamp(x,y,w,angle=0) {
  at(x,y,()=>{
    rect(-w*.65,-8,w*1.3,16,horiz(-w*.6,w*.6,'#203856','#497692','#263751','#101c35'),ink,3,3)
    line(-w*.49,-6,w*.35,-6,'#729cb0')
    rect(-w*.5,8,w,5,'#03091692')
  },1,angle)
}
function rail(x,y,w,h,col,n=8,lw=3) {
  for(let i=0;i<=n;i++)line(x+w*i/n,y,x+w*i/n,y-h,col,lw)
  for(let dy of [h,h*.53])line(x,y-dy,x+w,y-dy,col,lw)
}
function truss(x,y,w,h,num,col,lw=4) {
  for(let i=0;i<num;i++){
    let u=x+w*i/num,v=x+w*(i+1)/num
    line(u,y,u,y+h,col,lw)
    line(u,i%2?y:y+h,v,i%2?y+h:y,col,lw)
  }
  for(let dy of [0,h])rect(x,y+dy-lw*.5,w,lw,col)
}

// The shaft carries on a long way above the landing. Repeated walkways,
// broken windows and pipe silhouettes set the scale in the far blue mist.
function shaft(){
  rect(0,0,W,H,vert(0,720,'#08152b','#113958','#145570','#187085','#103550','#10233c'))
  sides(()=>{
    haze(188,392,400,340,'#2babb8',.63)
    for(let i=0;i<9;i++){
      const x=rnd(-30,500),y=rnd(75,376),w=rnd(19,81)
      rect(x,y,w,600,'#134364')
      rect(x-3,y-7,w+6,9,'#153959')
      for(let k=0;k<4;k++)rect(x+3,y+13+12*k,w*.75,6,k%2?'#338393':'#1b5977')
      stroke('M'+(x+5)+' '+y+'v-40q0-23 24-23h38v-66','#143758',8)
    }
    for(let x of [52,223,400]){
      rect(x,0,23,648,'#103453')
      rect(x+17,0,3,641,'#276d88')
      rect(x-32,0,8,640,'#0f3656')
      for(let y=0;y<600;y+=89)
        stroke('M'+x+' '+y+'l-29 45 29 44','#12354f',6)
    }
    for(let y of [119,344,540]){
      rail(0,y,548,20,'#0d3352',19,2)
      truss(0,y+5,581,29,16,'#103353',5)
      rect(-2,y-2,559,8,'#133450')
      line(0,y,543,y,'#438294',2)
    }
    for(let n=0;n<17;n++){
      const x=n*11+74,y=540-n*11
      rect(x,y,18,4,'#103b56')
      if(n%4===0)line(x,y,x,y-25,'#10334d',2)
    }
    stroke('M74 514L242 345M74 545L255 362','#0c3654',3)
    stroke('M5 112Q119 267 221 110Q299 194 390 118','#0e3152',5)
    stroke('M-7 117Q93 201 223 116Q375 301 459 68','#0e3152',2.5)
    haze(215,439,352,326,'#29a9b2',.58)
    haze(291,226,255,175,'#227b9d',.53)
    for(const x of [207,314]){
      rect(x,95,40,9,'#0a1d35')
      line(x+4,104,x+36,104,ice,4)
      glow(x+22,102,66,37,'#36b9d9',.6)
      poly([[x+2,106],[x+37,106],[x-44,429],[x-182,420]],vert(106,420,'#76eefb32','#4ab2c600'))
    }
  })
  // The head of the shaft is lost in darkness behind the hoists.
  rect(354,0,730,580,horiz(354,1084,'#0c274500','#06132d','#07132d','#0c274500'))
  for(let x=365;x<=1100;x+=83) {
    rect(x,-4,18,308,'#0a1931')
    rect(x+14,0,4,184,'#1b3651')
  }
  truss(42,31,1357,71,23,'#0c223c',10)
  rect(0,0,W,217,vert(0,217,'#040a1ada','#05112700'))
}
function wing(){
  const beam='#0a203a'
  // A service balcony above each fan, dropping into the fog at the rail bed.
  rail(-24,279,359,45,beam,7,5)
  truss(-26,295,361,42,10,beam,8)
  rect(-12,279,364,18,beam)
  line(0,279,345,279,'#355f76',3)
  path('M16 509V313H115L286 484 270 496 119 371V611Z','#0b2b43')
  for(let x of [28,84,274,311]){
    rect(x,0,17,633,'#091c33')
    rect(x+13,11,3,617,'#254f64')
  }
  for(let m=0;m<6;m++)stroke('M273 '+m*108+'l48 54 -48 54','#0b1a32',9)
  pipe('M57-27V104Q57 142 95 142H136V270',21)
  pipe('M21-27V109Q21 177 89 177H104V270',12)
  clamp(57,83,21)
  clamp(135,201,21)
  cable('M14 221Q159 359 309 106',7)
  cable('M0 235Q155 400 345 52',4)
  haze(167,521,328,250,'#118399',.38)
}
function rotor(x,y,r){
  at(x,y,()=>{
    const shell=vert(-90,87,'#32637b','#1c3c59','#0e2137')
    path('M-62-89H62L89-62V62L62 89H-62L-89 62V-62Z',shell,ink,5)
    dot(0,0,79,ink,'#40788d',4)
    dot(0,0,70,vert(-69,66,'#0b2f52','#178ca6','#86e8df'))
    for(let i=0;i<7;i++)at(0,0,()=>{
      path('M-7-11L-31-50Q-28-64 -2-66Q14-64 23-54L3-13Z',vert(-65,-12,'#133957','#0b243d','#04192d'),ink,2)
      stroke('M-27-52Q-19-64 2-63','#446d80',2)
    },1,TAU*i/7)
    dot(0,0,21,shell,ink,4)
    dot(0,0,12,ink,edge,2)
    rivet(0,0,7)
    for(let i=0;i<12;i++)at(0,0,()=>rivet(0,-78,3),1,TAU*i/12)
    for(let y=-56;y<=56;y+=14) {
      const u=Math.sqrt(70**2-y**2)
      line(-u,y,u,y,'#07172ac4',3)
      line(-u,y-2,u,y-2,'#62bccc5b',1)
    }
    glow(6,22,125,129,'#1990b7',.3)
  },r/89)
}
function serviceLamp(x,y,z=1) {
  at(x,y,()=>{
    path('M-33 9L-25-7H25L33 9Z',steel,ink,4)
    rect(-17,-15,34,9,hull,ink,3,1)
    rect(-30,9,60,9,'#358ba8',ink,2,3)
    path('M-29 18H29L119 362H-144Z',vert(18,359,'#82fafa59','#3fc8de29','#28c6ce00'))
    path('M-12 17H-3L-35 254H-72Z',vert(17,254,'#8af9ff3c','#24bfc300'))
    line(-26,14,27,14,ice,6)
    line(-22,15,22,15,'#e2fff4',3)
    glow(0,16,137,73,'#32dff3',.56)
    glow(0,24,68,81,'#89fcfc',.38)
    glow(0,134,115,203,'#17c5dd',.21)
  },z)
}
// The old spur enters the car on two steel rails. All edges use the
// perspective of the deck. Puddles in the worn joints catch the work lamps.
const deck=(x,y)=>mid+(x-mid)*(y-494)/151
function paving(x,u,y,v,...style) {
  poly([[deck(x,y),y],[deck(u,y),y],[deck(u,v),v],[deck(x,v),v]],...style)
}
function tracks(){
  rect(0,616,W,284,vert(616,900,'#195668','#203d50','#17304b','#091831'))
  sides(()=>{
    for(let x of [144,242,349,422,505,581]){
      paving(x,x+1.5,616,915,ink)
      paving(x+2,x+3,616,915,'#6998a137')
    }
    for(let y of [632,662,702,766,861]){
      const w=(y-494)/65
      rect(0,y,mid,w,'#07142c')
      rect(0,y+w,mid,w*.38,'#36607b')
    }
    for(let i=0;i<10;i++){
      let x=349,y=646+i*6
      paving(x,x+55,y,y+2.7,'#0c1a2e')
    }
    haze(224,651,209,160,'#0b939e',.37)
    for(let i=0;i<80;i++){
      let y=rnd(635,825)
      let x=252-(y-650)*.33+rnd(-1,1)*(y-510)*.25
      line(x,y,x+rnd(3,63),y,'#51f5fa36',rnd(.4,3))
    }
  })
  // Sleepers on a bed of iron filings. The orange light breaks up
  // into narrow ripples as it stretches towards the viewer.
  paving(592,848,614,906,'#080f21')
  for(let i=0;i<570;i++){
    let y=rnd(621,900),x=deck(rnd(591,848),y)
    oval(x,y,rnd(.6,5),rnd(.6,2),i%2?'#1c2940':'#39475b')
  }
  for(let y of [637,651,668,688,712,743,783,835,905]){
    const w=(y-494)/11.5
    paving(604,836,y-w,y,'#18243a',ink,2)
    paving(604,836,y-w,y-w*.76,'#405060')
    paving(604,836,y-2,y,'#0d1829')
  }
  haze(mid,641,361,67,'#ff812b',.47)
  haze(mid,722,190,270,'#f77922',.31)
  for(let i=0;i<350;i++){
    const y=rnd(637,913),pow=Math.max(0,(917-y)/282)
    const x=mid+rnd(-1,1)*(167-pow*89)
    let t=rnd(1,49)
    layer(()=>line(x-t*.4,y,x+t*.4,y,i%4?gold:hot,rnd(.65,3.3)),pow*rnd(.07,.63))
  }
  sides(()=>{
    paving(627,646,626,910,ink,ink,3)
    paving(635,644,616,909,'#41506a',ink,3)
    paving(635,642,638,909,vert(625,880,'#31647a','#424659','#24273d','#11192b'))
    for(let y of [649,672,717,781,874]){
      const w=(y-494)/20
      paving(622,649,y-w,y,'#132036',ink,2)
      paving(623,647,y-w,y-w*.72,'#3d4d5e')
      rivet(deck(626,y),y-w*.45,w*.25)
      rivet(deck(645,y),y-w*.45,w*.23)
    }
    paving(628,638,619,905,vert(619,903,'#a87d59','#8f8b86','#30445d','#212e46'),ink,2)
    paving(635,638,619,905,vert(619,903,hot,'#ffb453','#da7545','#6c4851'))
    paving(628,629,619,905,'#62809f')
    for(let y of [743,850])paving(628,638,y,y+2,ink)
    for(let i=0;i<131;i++){
      const x=rnd(0,597),y=rnd(630,906)
      line(x,y,x+rnd(2,25),y,i%3?'#05132750':'#8eb7bb38',rnd(.45,2.5))
    }
    for(let y of [672,714,782,896]){
      const w=(y-494)/7
      paving(541,557,y-w,y,'#ab582c')
      paving(541,544,y-w,y,'#ec962f')
    }
  })
}
function car(){
  // Beyond the grilles, an incandescent service passage and a second
  // landing are just visible against the backlight.
  rect(425,207,590,426,vert(218,626,'#481d2d','#8a3023','#ef6b1a','#ffbc38','#ffec92'))
  haze(720,519,221,261,'#ffffaa',.77)
  sides(()=>{
    for(let x of [562,583,609,659]){
      rect(x,241,5,341,'#bf501937')
      line(x+4,251,x+4,531,'#ffe16834',2)
    }
    path('M573 319V599H655V570H601V471L668 397V259H644L581 320Z','#822c1742')
    line(601,448,650,395,'#ffe58166',2)
    for(let y=311;y<528;y+=28)line(577,y,612,y,'#6e332321',2)
    rail(572,587,148,60,'#a64a224d',4,3)
    path('M557 578L646 532 670 552H724V614H558Z','#ad39132e')
    path('M559 546H634L652 562V585H559Z','#d0501821')
    line(644,567,601,628,'#f0762479',6)
    line(643,567,600,628,'#ffdb6e93',2)
  })
  glow(mid,555,215,217,'#ffdf71',.71)
  rect(508,598,420,40,vert(599,636,'#fab348','#de7628','#ffcb42','#9b3d22'))
  for(let i=0;i<62;i++){
    const x=rnd(580,851),y=rnd(606,634)
    line(x,y,x+rnd(1,26),y,i%2?'#fff88682':'#64222072',rnd(.6,1.9))
  }
}
function passenger() {
  // Intentionally unreadable serial and one live lens. The shape is
  // heavy at the shoulders, with a bent salvage pincer and stranded cable.
  at(720,522,()=>{
    const bronze='#ab522e', shadow='#231a28', body='#110f22'
    oval(0,82,82,7,'#a3402582')
    path('M-58 81L-84 106H-48L-15 81Z M20 81L41 106H77L57 81Z','#8e3c278b')
    stroke('M-54-28Q-101-53-88 5T-66 47 M52-24 Q99-27 78 23',shadow,4)
    for(let sign of [1,-1])layer(()=>{
      c.scale(sign,1)
      const dy=sign<0?6:0
      path('M9 22L41 17 51 47 45 61 56 68V80H12L15 59 5 39Z',body,shadow,4)
      path('M14 39L22 29 43 34 47 43 41 58 18 56Z','#27202a')
      stroke('M43 33L48 44 44 56 M43 62L54 70V76',bronze,2.1)
      path('M16 65L41 62 48 68H16Z','#463037')
      at(0,dy,()=>{
        path('M32-35L48-55 68-48 76-28 64-9 48-13Z',shadow,body,4)
        path('M40-40L51-50 64-44 68-33 58-23H48Z','#33232c')
        stroke('M47-51L66-46 72-31',bronze,2)
        path('M56-16L71-19 84 8 76 26 69 25 54 7Z',body,body,3)
        dot(71,8,12,shadow,body,3)
        dot(71,8,7,body,bronze,1)
        path('M62 19L76 18 86 30 80 48 74 53 77 36 69 31 62 37 61 47 56 44 55 31Z',body,shadow,3)
        stroke('M79 26L84 32 81 44',bronze,1.8)
      })
    })
    path('M-47-32L-33-42H31L47-31 37 9 27 25H-26L-39 6Z',shadow,body,4)
    path('M-40-19L-28-31H27L38-17 19 6H-21Z',body)
    path('M-19-10L-13-18H13L19-11 11-3H-9Z','#31252c')
    stroke('M-37-27L-22-10M33-23L18-7','#694036',2)
    for(let y of [9,16])rect(-17,y,34,4,body)
    stroke('M-4-65L-15-80H-26M10-74L21-90V-95',shadow,4)
    path('M-33-48L-26-65-9-73H18L31-58 30-39 15-32H-20Z',body,shadow,4)
    stroke('M-30-58L-21-66 -8-71H17L29-58',bronze,2)
    path('M-28-50L-20-61H26L29-45 15-38H-25Z','#211b2a')
    dot(-10,-51,15,shadow,body,3)
    dot(-10,-51,10,'#261b24',bronze,2)
    light(-10,-51,7.8,ice)
    line(9,-51,21,-51,'#935137',2)
    line(10,-47,19,-47,'#543237',1.5)
    stroke('M-34-5Q-60 9-50 38L-55 51',shadow,3)
    line(-55,51,-50,55,ember,2)
    glow(0,-82,109,37,'#ed6926',.16)
    glow(0,80,146,36,'#ffae37',.14)
  })
}
function leaf(){
  // Outward-sliding side of the cage. Local x=0 is the leading edge.
  path('M-267 238H-14L0 251V625H-267Z',horiz(-246,2,'#33202e','#b34c19','#d06e16','#74301f'),ink,6)
  path('M-247 252H-30L-15 268V594L-30 610H-247Z',vert(259,615,'#6d3028','#ffac1f','#eba018','#d45a15','#762b23'),ink,4)
  path('M-252 279H-55L-40 295V412L-88 456H-256Z',vert(278,454,'#eb8416','#ffbd2c','#ff8f18'),ink,4)
  path('M-250 296H-63L-55 305V392L-102 432H-250Z',vert(297,431,'#2c1e27','#472526','#5f3021'),ink,4)
  path('M-251 306H-72L-65 313V383L-109 421H-251Z',vert(302,424,'#15182a','#2d2230','#543025'),ink,2)
  for(let i=0;i<6;i++){
    const y=318+i*16,x=i<4?-79:-80-(i-3)*16
    line(-249,y,x,y,'#12131f',9)
    line(-249,y-3,x,y-3,'#74402b',2.2)
    line(-247,y+3,x,y+3,'#ff913239',1.5)
  }
  path('M-249 468H-81L-40 435V566L-57 585H-249Z',vert(439,586,'#c66118','#e18620','#9c421f'),ink,4)
  stroke('M-247 472H-80L-45 442 M-241 283H-59L-43 299','#ffe97a',3)
  // Warped protective ribs, spare enamel and battered bottom bumper.
  path('M-248 493H-135L-55 424V469L-125 528H-246Z',vert(427,532,'#c64d11','#ffb62e','#f79717','#97431c'),ink,4)
  stroke('M-196 496H-134L-59 432','#ffe98e',3)
  for(let x of [-129,-75])rivet(x,x<-90?509:463,5)
  caution(-252,545,186,24,36)
  rect(-26,262,13,331,horiz(-26,-11,'#501f28','#2b1826','#160f1d'),ink,2)
  line(-11,267,-11,597,'#f98c28',4)
  line(-4,266,-4,625,'#ffdf6d',3)
  for(let y of [270,401,585])rivet(-33,y,4)
  scuff(-228,267,218,340,71)
  glow(-2,437,29,224,'#ff9a16',.5)
}
// Cable drums, geared reduction hubs and the cable fall behind the lintel.
function drum(x,y,z) {
  at(x,y,()=>{
    for(let u of [-77,-57,57,77]){
      line(u,-163,u,34,ink,16)
      line(u-2,-163,u-2,32,'#31516c',6)
      for(let y=-143;y<8;y+=9)line(u-4,y,u+3,y-4,'#132f49',2.1)
    }
    dot(0,0,91,'#10233e',ink,6)
    dot(0,0,83,vert(-96,93,'#79a0ac','#30506a','#0a1735'),ink,3)
    dot(0,0,68,ink,ink,3)
    for(let i=0;i<8;i++)at(0,0,()=>{
      path('M-12-64H12L6-27H-6Z',vert(-58,-16,'#3e5367','#13283e'),ink,2)
      rivet(0,-74,4.5)
    },1,i*TAU/8)
    dot(0,0,35,'#984220',ink,4)
    dot(0,0,29,vert(-33,26,'#ffc031','#8b391e'),ink,3)
    dot(0,0,17,'#2f4052',ink,4)
    rivet(0,0,10)
    path('M-59 59L-25-13 -3-22H8L27-10 61 59Z',vert(-15,59,'#e38b28','#723422'),ink,4)
    dot(0,0,17,hull,ink,3)
    rivet(0,0,10)
  },z)
}
function elevatorBack(){
  sides(()=>{
    path('M362-6H477V650H330V229L362 168Z',horiz(330,478,'#07192b','#203b55','#071326'),ink,4)
    rect(372,-5,30,566,horiz(372,401,'#224763','#598a9e','#1d3b59','#102842'),ink,4)
    for(let y=12;y<625;y+=57){
      rect(353,y,61,13,'#163148',ink,3)
      line(356,y+1,396,y+1,'#3c6a81')
    }
    cable('M415 164Q424 89 536 112T633 62L649-11',10)
    cable('M375 160C573 19 477 202 634 92L670-6',6)
    rect(404,186,328,472,'#0c162b',ink,6)
    drum(501,110,.89)
    // The rear rams take the force of a loaded car.
    rect(313,237,63,382,horiz(309,381,'#173053','#396881','#193652','#081529'),ink,5)
    rect(322,256,28,286,horiz(322,350,'#21445a','#6da7af','#2c4e67','#10273d'),ink,3)
    rect(322,370,36,228,horiz(322,358,'#16253a','#914e2a','#4a2831'),ink,4)
    for(let y of [268,374,533])clamp(340,y,40)
    pipe('M309 619V462Q309 441 330 441H381',14)
    cable('M370 323C239 383 331 557 304 600Q271 658 394 629',10)
  })
  path('M307 652L360 606H1080L1134 652Z',vert(606,652,'#2f424f','#111b2d'),ink,4)
}
function jamb(){
  path('M347 223L395 178H450L509 247V558L468 620H345Z',horiz(345,504,'#08142a','#2e4456','#172841','#081221'),ink,6)
  path('M450 221L516 255V571L472 622H442Z','#0d192a',ink,4)
  path('M505 262H517V571L493 594H482L506 563Z',vert(262,599,'#712627','#ffc039','#ff942b'),ink,3)
  // Guide rail and the orange cover.
  rect(396,261,53,312,horiz(396,449,'#1a2a3f','#52718a','#9db6bb','#4a5e75','#142235'),ink,4)
  rect(418,262,8,303,'#f9e3bd53')
  path('M350 237H450L479 266V372L447 399H350Z',vert(231,397,'#9a3b1e','#fc9916','#ffbc2a','#ce6219'),ink,5)
  path('M349 241H375V397H349Z','#633027',ink,3)
  path('M378 273H442L455 286V342L431 363H378Z',vert(273,358,'#854126','#562825'),ink,4)
  path('M386 283H435L445 293V337L427 352H386Z',vert(280,356,'#080f21','#14203a'),ink,2)
  for(let k=0;k<4;k++){
    let y=294+13*k
    line(394,y,k<3?434:427,y,'#334359',7)
    line(394,y-3,k<3?434:427,y-3,'#617087',1.3)
  }
  stroke('M378 270H446L459 283 M382 392H442L473 369','#ffde5b',3)
  scuff(356,247,108,146,17)
  for(let x of [361,461])for(let y of [270,359])rivet(x,y,5)
  // An armoured harness bends around the two retaining shoes.
  path('M355 413H393L405 429V502L391 522H355Z',vert(417,517,'#385b71','#20273c','#162139'),ink,5)
  cable('M371 398C315 419 394 504 370 561',9)
  cable('M381 397C338 432 402 504 382 565',5,'#95583a')
  path('M448 382L494 344V565L444 613Z',horiz(445,495,'#5b2421','#e38114','#fb991e','#ba531b'),ink,5)
  stroke('M453 391L490 359V400M452 419V552','#ffdb52',3)
  path('M461 410L482 394V533L461 554Z',hull,ink,4)
  line(471,418,471,519,ember,7)
  line(471,419,471,519,hot,3)
  glow(471,469,35,107,'#ff9c2a',.48)
  path('M345 538L397 501H432L466 531V580L431 614H345Z',vert(502,615,'#ffbe30','#de7117','#87371f'),ink,5)
  path('M347 539H372V613H347Z','#713723',ink,3)
  stroke('M374 533L398 508H429L458 534','#ffea90',3)
  path('M336 577H459L482 598V638H328V597Z',vert(576,642,'#39506b','#1c324c','#0a1428'),ink,5)
  caution(350,593,106,26,33)
  for(let x of [387,437])rivet(x,548,6)
  scuff(373,515,83,71,13)
  for(let k=0;k<4;k++) {
    const y=288+k*73
    rect(478,y,22,32,horiz(476,501,'#335068','#2b354f','#0a1d32'),ink,3,4)
    rivet(490,y+15,5)
  }
}
function lintel(){
  path('M316 198L368 148H1072L1124 198V247L1093 273H984L936 249H504L456 273H347L316 247Z',vert(142,270,'#475e74','#213650','#0a1728'),ink,7)
  path('M345 200L378 164H1062L1096 200V232H345Z',vert(167,230,'#ffd745','#f58d17','#af4317'),ink,5)
  stroke('M352 203L382 170H1059L1088 202','#fff09b',4)
  rect(446,231,548,26,vert(227,264,'#a24620','#58342c','#100f24'),ink,5,4)
  rect(443,253,553,12,'#0c1728',ink,4,5)
  sides(()=>{
    path('M336 203L396 145H520L477 190H416L382 225H336Z',vert(146,225,'#d0661c','#f5991e','#783221'),ink,4)
    stroke('M346 201L399 152H509','#ffdf64',3)
    path('M418 187H627L661 209V231H397V208Z',vert(184,235,'#e38318','#ffb62a','#bd4e16'),ink,4)
    stroke('M407 208L421 194H615','#ffe377',2.8)
    caution(450,200,145,23,34)
    path('M388 119L436 119 449 150H373Z','#0f2137',ink,4)
    rect(380,101,63,30,'#162940',ink,4,5)
    rect(387,105,49,17,'#ab4430',ink,2,4)
    for(let x=391;x<=430;x+=10)line(x,109,x,118,'#ffc564',5)
    glow(410,113,84,37,'#ff782c',.47)
    rect(354,220,83,25,'#0b1c35',ink,4,4)
    rect(361,226,69,11,'#ff882b',ink,1,3)
    line(366,231,424,231,hot,4)
    glow(393,231,97,42,'#ff8a1d',.38)
    for(let x of [425,606])rivet(x,213,6)
    for(let x of [540,584,629])rivet(x,178,4)
    rect(609,130,124,44,vert(130,178,'#597185','#102438'),ink,5)
    path('M627 199L571 127 589 116H654L702 169V212Z',vert(118,216,'#f3af30','#b95317','#7c381d'),ink,4)
    stroke('M580 128L593 122H642','#ffe17a',3)
    scuff(370,165,246,62,19)
    for(let x of [541,584])light(x,250,3.5,gold)
  })
  // The indicator is legible even at a 650 px crop.
  at(720,178,()=>{
    for(let i=0;i<12;i++)at(0,0,()=>{
      rect(-14,-88,28,22,'#30425b',ink,4,4)
      line(-10,-84,10,-84,edge,2)
    },1,i*TAU/12)
    dot(0,0,82,vert(-85,80,'#7794a6','#28445f','#102039'),ink,6)
    dot(0,0,67,vert(-69,61,'#ffca44','#ff8e1f','#8d3721'),ink,4)
    dot(0,0,57,vert(-57,57,'#0d1423','#3d2024','#6c3126'),ink,4)
    for(let i=0;i<10;i++)at(0,0,()=>rivet(0,-75,4.6),1,TAU*i/10)
    for(let y of [-12,13])at(0,y,()=>{
      path('M-33-22L0-3 33-22V-4L0 16 -33-4Z',gold,ink,4)
      stroke('M-28-14L0 3 28-14',hot,5)
    })
    glow(0,-4,77,75,'#ff8f19',.49)
    glow(0,5,139,106,'#ff6419',.15)
  })
}
function sill() {
  path('M332 626H1108L1139 647H301Z',vert(625,647,'#a78862','#606577','#1a2439'),ink,4)
  rect(307,642,826,14,'#071327',ink,3)
  sides(()=>{
    caution(317,642,278,14,32)
    rect(447,623,166,11,'#3b4654',ink,3,2)
    at(584,630,()=>rivet(0,0,3))
    line(445,622,603,622,'#faad35',2)
    // Breaks in the sill accept the flanges on both rails.
    rect(615,627,35,31,'#050d1a')
    paving(628,638,625,662,'#86725e')
    paving(634,638,625,662,'#ffdd84')
  })
  rect(652,627,136,14,'#8a5434')
  line(657,631,783,631,'#ffec80',3)
  for(let x=661;x<785;x+=14)line(x,636,x+5,636,'#261f2c',3)
  glow(720,627,204,66,'#ffad24',.62)
  line(mid-100,620,mid+100,620,'#fff899',3)
}
// A second service crane passes in front of the lit balconies. Worn
// chains and the short, empty hook frame the shot from above.
function chain(x,y,count,z=1,angle=0) {
  at(x,y,()=>{
    for(let i=0;i<count;i++)at(0,i*22,()=>{
      if(i%2){
        rect(-4,-13,8,27,'#132a42',black,3,4)
        line(2,-8,2,7,'#42526d',1.6)
      }else{
        rect(-9,-15,18,30,null,black,9,9)
        rect(-9,-15,18,30,null,'#12243a',4,9)
        stroke('M1-14Q9-13 9-6V8','#3a5366',1.8)
      }
    })
  },z,angle)
}
function hook(){
  at(130,305,()=>{
    for(let x of [-18,18]){
      line(x,-356,x,-34,ink,11)
      line(x+2,-356,x+2,-34,'#25465b',2.5)
      for(let y=-330;y<-36;y+=9)line(x-2,y,x+3,y-3,'#30516a',1.4)
    }
    path('M-8 16H9V64C9 79-16 78-16 96C-16 119 14 124 21 101L25 83 34 92C43 147-34 152-34 95C-34 74-8 70-8 58Z',
      horiz(-38,37,'#0d2238','#273e55','#284b5e','#101f36'),black,5)
    stroke('M1 78Q-19 83-17 99T3 117 M32 96Q33 110 21 121','#5d97a3',2.4)
    line(-4,67,25,95,ink,6)
    line(-4,66,24,94,'#3f6578',2)
    rect(-14,35,28,20,steel,black,4,3)
    path('M-36-27L-22-44H22L36-27V10L17 36H-17L-36 10Z',vert(-44,34,'#7e552e','#a06326','#64402a','#352437'),black,5)
    stroke('M-31-22L-18-39H19L30-25','#da9544',3)
    dot(0,-10,24,hull,black,4)
    dot(0,-10,16,'#263950',black,3)
    rivet(0,-10,9)
    path('M-26 14H-14L-19 26Z M-11 28L-1 14H11L2 28Z M11 28L20 14H27L16 28Z',ink)
    scuff(-25,-34,48,53,11)
    glow(29,7,31,119,'#0db3ca',.24)
  },.88)
}
function overhead(){
  cable('M-23 50C235 286 253-82 490-22',16)
  cable('M-23 68C246 288 266-54 451-33',6,'#905538')
  cable('M47-23Q121 167 326 31T562-21',8)
  cable('M84-46C69 55 285 49 297-41',9)
  at(205,111,()=>clamp(0,0,22),1,1.15)
  chain(46,-7,17,.97,-.06)
  chain(90,-4,15,.71,.02)
  hook()
  sides(sign=>{
    const y=sign>0?15:69
    at(0,y,()=>{
      path('M-38-110H350L172-26 0 164H-26Z',black)
      path('M0 120L166-56 192-48 0 145Z',ink)
      stroke('M4 140L179-48','#163753',4)
    })
  })
  cable('M1432 25C1250 307 1197-72 958-34',18)
  cable('M1364-32C1263 175 1214 90 1077-29',9,'#91402e')
  cable('M1435 16C1285 209 1214 28 1196 171Q1184 256 1325 268',6)
  chain(1340,-7,23,.88,.015)
  chain(1306,-21,14,.74,.038)
  chain(1413,-27,21,1.12,-.004)
  at(1294,192,()=>{
    cable('M-1-4Q-14 64-9 100',6)
    cable('M2 0C28 76-35 91 13 148',4,'#ab673a')
    rect(-11,-18,22,42,steel,ink,4,4)
    for(let y of [-15,-7,2,12])rect(-14,y,28,7,hull,ink,2,2)
    stroke('M12 147L17 153 9 161M13 149L28 155','#ca7340',2.4)
    stroke('M-9 101L-6 111 -10 118','#5bc2ca',2)
  })
}
function capstan(){
  // The landing controls are bolted to the cold side of the frame.
  cable('M281 623C286 689 323 564 268 548Q254 506 272 504',6)
  cable('M273 611Q307 669 328 534L304 455',5)
  rect(245,505,43,121,horiz(245,291,'#122238','#2d5367','#131d35'),ink,4)
  rect(238,606,59,22,steel,ink,4)
  path('M239 428H293L306 444V544L294 556H237L226 544V441Z',vert(426,552,'#264562','#163048','#081628'),ink,5)
  stroke('M234 440L243 433H292L300 442','#5d8fa1',2)
  rect(238,444,56,31,'#081727',ink,3,4)
  line(246,456,276,456,ice,4)
  line(246,463,260,463,'#38aab2',2)
  light(285,461,2,ice)
  dot(261,510,23,'#30465a',ink,3)
  dot(261,510,16,'#732a23',ink,3)
  dot(261,508,12,vert(495,521,'#ef7055','#b2373c','#862133'),ink,2)
  stroke('M252 505Q263 493 269 505','#ffbd72',2)
  rivet(291,543,3.8)
  rivet(241,543,3.8)
}
function shadowCast(){
  rect(0,0,W,H,horiz(0,W,'#02112c9c','#040f230d','#070e1e00','#0610240d','#0109219c'))
  rect(0,0,W,215,vert(0,215,'#030819b1','#06102b00'))
  rect(0,581,W,319,vert(581,900,'#050b2100','#040e2428','#02081d94'))
  haze(720,608,330,142,'#f88c24',.1)
  sides(()=>{
    path('M0 405L372 614 232 711H0Z',vert(408,688,'#103b5d00','#08142c93'))
    haze(197,562,208,145,'#16b2cd',.38)
    haze(89,641,297,52,'#0d637a',.64)
    glow(303,594,182,87,'#12768c',.35)
    // Cold edges catch the light immediately outside the hoist frame.
    stroke('M313 291V369M302 480V531M317 201L356 159','#49c8da95',3)
    stroke('M341 245L359 263H416M328 575V621','#33aec77d',2)
    path('M312 458L401 298H452L328 547Z','#43aad20d')
    path('M319 440L387 317H393L324 452Z','#48bbe319')
    glow(386,276,120,147,'#277fc6',.14)
    // Warm and cool spill meet on wet metal below each shoe.
    for(let i=0;i<45;i++){
      let x=rnd(294,466),y=rnd(660,738)
      let t=(738-y)/82
      layer(()=>line(x-(y-660)*1.3,y,x-(y-660)*1.3+rnd(3,32),y,i%3?'#faa847':'#5edee7',rnd(.5,2.2)),t*.43)
    }
    haze(347,655,234,78,'#ec7829',.13)
  })
}
function scrapHeap(x,y,z=1) {
  at(x,y,()=>{
    path('M-198 67L-159-68 -115-84 -48-104 69-73 126-36 208 36 200 122H-198Z',black)
    for(let i=0;i<28;i++){
      let x=rnd(-192,187),y=Math.abs(x)*.47+rnd(-128,37)
      at(x,y,()=>{
        const w=rnd(30,99),h=rnd(13,34)
        if(i%3){
          rect(-w*.5,-h*.5,w,h,i%4?'#10233a':'#22324a',black,4,2)
          line(-w*.4,-h*.5+2,w*.43,-h*.5+2,'#355571',2)
          for(let u of [-1,1])dot(u*(w*.5-6),0,3,black)
        }else{
          dot(0,0,h,'#172c43',black,4)
          dot(0,0,h*.68,'#071427',black,4)
        }
      },1,rnd(-1.4,1.1))
    }
  },z)
}
function abandonedHead() {
  // A discarded scanner, not quite the same model as the one inside.
  // The fractured lens and loose leads survive the story panel crop.
  at(196,727,()=>{
    cable('M14 24C93 129 83-100 185 49Q222 102 274 44',12)
    cable('M15 30C121 161 225 45 279 63',7,'#ac502d')
    stroke('M276 44L293 36 306 40M277 47L289 48 295 54','#c36a37',3)
    stroke('M280 63L291 63 302 72','#4fb0b0',3)
    at(0,0,()=>{
      cable('M-80 25Q-150-91-73-131',15)
      cable('M-88-6C-163-56-113-149-55-93',8,'#925335')
      path('M-147-53V36L-91 85 64 86 128 38V-21L85-62 53-109H-37L-87-86Z',vert(-107,86,'#26415a','#182b42','#0a182a'),black,7)
      path('M-70-81L-46-106H42L77-83 106-45 40-60H-38Z',vert(-112,-44,'#824b36','#633439','#342333'),black,4)
      stroke('M-64-87L-43-103H37L58-90','#d8803d',3)
      path('M-109-86H-45L-24-50 -33-16 -89 36 -135 12 -140-53Z','#143047',black,5)
      path('M-35-83L-5-90 72-89 123-36 143-3 129 31 70 77H-14L-62 32 -66-20Z',vert(-84,76,'#29485d','#162736','#152039'),black,6)
      path('M-36-81L-6-87H73L114-46 50-39 8-55 -44-35Z',vert(-86,-25,'#815441','#412936'),black,4)
      stroke('M-35-78L-5-84H72L100-57','#d28e54',3)
      path('M-43-29L7-48H94L123-25V13L99 45H-5L-42 21Z','#0a1327',black,6)
      stroke('M-40-28L9-45H84L109-39','#456277',2)
      for(let y of [-23,-9,5,19]){
        line(88,y,109,y,steel,6)
        line(88,y-2,107,y-2,edge,1)
      }
      dot(26,0,64,'#182c42',black,7)
      dot(26,0,54,'#34475b',black,5)
      dot(26,0,42,vert(-44,40,'#145065','#102940','#060c1a'),black,6)
      path('M-7-15Q13-42 38-33L2-9 1 1 -7 8Z','#4b8e9e6d')
      path('M9 12L34-10 54-22 46-9 12 20Z','#4592a236')
      stroke('M60-19L38-14 33-3 15 9 26 13 19 38 M32-3L19-11 5-8 M16 10L10 7 -9 13',black,3)
      stroke('M60-22L38-17 34-7 16 5M30-3L19-13 9-10','#529db1',1.4)
      for(let i=0;i<8;i++)at(26,0,()=>rivet(0,-49,4),1,i*TAU/8)
      dot(-94,-14,37,'#242f43',black,5)
      dot(-94,-14,24,'#102237',black,4)
      rivet(-94,-14,13)
      scuff(-39,-80,127,34,21)
      stroke('M83-80L117-44M126-31L141-4 132 26','#d58439',3)
      stroke('M-28-39Q16-86 73-52','#508a99',3)
    },.93,-.16)
  })
}
function pincer(){
  at(1268,744,()=>{
    cable('M99 68C203-136 67-282-31-156',14)
    cable('M99 69C230-78 114-314-61-130',8,'#823e2a')
    cable('M86 53Q232-58 152-244',21)
    path('M105 109L-79 66 -71-39 5-126 117-95 199-15 192 111Z','#15283f',black,7)
    for(let i=0;i<5;i++)at(85+i*27,-87+i*18,()=>{
      rect(-33,-14,66,132,steel,black,5,8)
      rect(-18,-10,34,129,ink,black,3,3)
    },1,.57)
    at(-12,-48,()=>{
      path('M38-43L-21-87 -111-93 -177-44 -192 4 -133-26 -84-45 -47-8Z',vert(-90,-12,'#345769','#1c324b','#142438'),black,6)
      path('M-173-41L-103-84 -36-79 -53-60 -104-61Z','#793f2b',black,3)
      stroke('M-183-6L-172-40 -106-90 -36-85','#cf7335',3)
      path('M-38 26L-87 70 -154 76 -202 47 -183 97 -91 125 -18 95 26 51Z',vert(49,125,'#2a465e','#122137','#09162c'),black,7)
      stroke('M-199 51L-156 78 -86 72 -42 33','#b16b40',3)
      dot(17,0,77,hull,black,7)
      dot(17,0,65,'#4b3636',black,4)
      dot(17,0,54,'#14263d',black,3)
      for(let i=0;i<9;i++)at(17,0,()=>{
        line(0,-44,0,-19,'#2c4359',13)
        rivet(0,-59,4)
      },1,i*TAU/9)
      dot(17,0,31,'#354456',black,5)
      rivet(17,0,15)
    },1,.24)
    stroke('M-168-133L-98-160 -45-142','#5e7b8599',2)
    cable('M-21 55Q-27 139-200 66L-230 51Q-255 41-278 63',12)
    cable('M-29 51C-41 187-128 146-237 115L-319 119',18)
    cable('M-51 35Q-65 146-235 95L-335 88',8,'#91402e')
    clamp(-258,116,20,1.52)
    clamp(-233,97,11,1.67)
  })
}
function nearField(){
  scrapHeap(48,703,1.06)
  scrapHeap(1341,714,1.19)
  abandonedHead()
  pincer()
  // Off-frame scrap gives a hard foreground silhouette and a quiet corner
  // for the mechanic portrait. Leave a broad dry strip between the rails.
  path('M-2 701L88 736 74 758 127 802 197 780 212 798 311 814 335 854 420 849 445 893 468 900H-2Z',ink)
  path('M1444 640L1378 703 1367 759 1267 781 1251 834 1213 820 1170 875 1115 862 1039 901H1444Z',ink)
  cable('M-11 745Q129 865 304 839L479 922',28)
  cable('M-14 808Q210 909 301 866L373 907',13)
  cable('M1478 762Q1345 858 1187 832L1017 921',33)
  cable('M1478 813Q1254 878 1168 866L1099 918',15,'#793728')
  rect(0,600,W,300,vert(600,915,'#04092300','#040a2029','#03091aa1'))
  rect(0,0,W,H,horiz(0,W,'#0409228f','#07152900','#06142200','#08152700','#0409228f'))
}

// Cool work lamps are the last highlights on the crane. Keep the sides
// below the lift in value so the silhouette remains the first read.
function rimLights() {
  sides(()=>{
    glow(209,230,122,84,'#20e7f8',.34)
    line(189,230,231,230,'#6deff5',5.5)
    line(194,230,226,230,'#edfffb',2.5)
    path('M190 234H230L283 474H98Z',vert(234,462,'#63e9fa39','#46d5e900'))
    glow(255,334,68,48,'#32fdf9',.33)
    line(241,334,271,334,'#91ffff',4)
    for(let x=391;x<=430;x+=10)line(x,110,x,117,'#ffcf75',4)
    glow(410,114,79,38,'#ff771a',.56)
    glow(393,231,86,31,'#ff8d16',.35)
    glow(479,429,37,226,'#ff711c',.16)
    glow(634,631,85,44,'#ff8d17',.43)
    glow(645,189,86,120,'#ff7212',.12)
  })
  glow(mid,178,90,84,'#ff9622',.27)
  stroke('M138 651L158 637 226 626 263 645','#9cd3bc7a',1.8)
  line(223,634,252,647,'#81c7be8c',2)
  glow(177,668,169,111,'#2485ac',.18)
  glow(1264,568,193,109,'#129ec1',.16)
  glow(720,641,206,104,'#ff981c',.18)
}
function landing() {
  shaft()
  sides(sign=>{
    wing()
    if(sign<0)rotor(165,423,89)
    serviceLamp(210,218,.86)
    serviceLamp(256,326,.59)
  })
  tracks()
  elevatorBack()
  car()
  passenger()
  glow(720,394,250,266,'#ff7922',.13)
  sides(()=>{
    // The covered lower guides extend behind the sill, outside panel travel.
    path('M459 518H518V630H451Z',horiz(464,518,'#112840','#415066','#16253b'),ink,4)
    jamb()
    stroke('M485 614L511 584V613',ink,4)
    rivet(501,609,4)
  })
  lintel()
  rect(516,264,408,4,ink)
  sill()
  shadowCast()
  capstan()
  overhead()
  nearField()
  rimLights()
}
// Registration is in final pixels. The lower frame, hoist indicator and
// floor never move. At full travel, both crops are baked into the plate
// so reduced-motion and static views can omit the draw calls entirely.
const width=1344,height=840,scale=width/W
const dx=482,dy=250,pw=190,ph=328,travel=104
function downsample(x,y,w,h) {
  const out=createCanvas(w,h), ctx=out.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,x*2/scale,y*2/scale,w*2/scale,h*2/scale,0,0,w,h)
  return out
}
function write(canvas,file) {
  const png=canvas.toBuffer('image/png')
  fs.writeFileSync(file,png)
  console.log(file,canvas.width,canvas.height,png.length)
}
landing()
const plate=downsample(0,0,width,height)
rect(0,0,W,H,ink)
sides(()=>{
  at(mid,0,leaf)
  rect(510,260,210,368,vert(260,628,'#160f23bf','#27162915','#7b380407','#8a350d20','#34152a67'))
  line(715,269,715,617,'#ffe892',2)
  glow(716,454,34,257,'#ff9622',.42)
})
const left=downsample(dx,dy,pw,ph)
const right=downsample(dx+pw,dy,pw,ph)
const frame=plate.getContext('2d')
const remain=pw-travel
frame.putImageData(left.getContext('2d').getImageData(travel,0,remain,ph),dx,dy)
frame.putImageData(right.getContext('2d').getImageData(0,0,remain,ph),dx+pw+travel,dy)
write(plate,dest)
write(left,dest.slice(0,-4)+'_left.png')
write(right,dest.slice(0,-4)+'_right.png')
