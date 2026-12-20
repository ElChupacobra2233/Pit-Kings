// The night switchboard at Iron Valley. All shapes and lettering guides
// are drawn locally. The game supplies live labels, materials and gates.
// node tests/line_art.cjs CutForParts/art/line_shop.png  (@napi-rs/canvas 0.1.100)
'use strict'
const fs = require('node:fs')
const { createCanvas, Path2D } = require('@napi-rs/canvas')
const dest=process.argv[2]
if (!dest?.endsWith('.png'))throw Error('Supply a PNG destination for the sorting workshop.')
const W=900,H=672,mid=W/2,TAU=2*Math.PI
const image=createCanvas(W*2,H*2), c=image.getContext('2d')
c.scale(2,2)
c.lineCap='round'
c.lineJoin='round'
const ink='#050d1e', black='#030919', hull='#12243e', steel='#36516c', edge='#679eb2'
const ice='#66f4fa', gold='#ffad32', ember='#ff6c24', hot='#ffefae'
let seed=64137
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

const plate=['#082239','#174975','#268aaf','#6ddaf5','#c1f6ff']
const copper=['#361d30','#783a2b','#c05b20','#ff9952','#ffe4a3']
// High windows above the service gallery are cool on the receiving side.
// A warm glow from the old annealing oven picks out the copper side.
function gallery(){
  rect(0,0,W,H,vert(0,448,'#0d1d3a','#175264','#25416a','#121937','#0e1932'))
  sides(sign=>{
    const left=sign>0
    const dark=left?'#0f3852':'#382b4d',tint=left?'#25ded6':'#ff7840'
    const panes=vert(0,102,...(left?['#112d58','#2585a1','#48b4b4']:['#40294c','#8e4250','#ec7941']))
    rect(0,0,450,104,panes)
    for(let x=0;x<440;x+=31){
      rect(x,0,5,110,dark)
      for(let y=14;y<89;y+=24) {
        if(rnd()<.3)rect(x+5,y+1,26,23,rnd()<.5?'#ffffff19':'#080e262e')
      }
    }
    for(let y=14;y<89;y+=24)rect(0,y,450,3,dark)
    for(let i=0;i<15;i++){
      let x=rnd(-42,410),y=rnd(69,109)
      rect(x,y,37,162,dark)
      if(i%3) {
        rect(x+7,y-29,8,34,dark)
        rect(x+4,y-28,14,3,dark)
      }
    }
    for(let i=0;i<9;i++){
      const x=14+i*49,y=rnd(148,309)
      rect(x,y,74,293,'#0c243f')
      for(let t=7;t<66;t+=9)rect(x+t,y+10,6,8,tint+'45')
    }
    rail(-19,107,461,16,'#10223e',15,2.4)
    truss(-17,108,471,27,17,'#0c2138',5)
    rect(0,103,445,6,'#0c1835')
    truss(-30,253,416,23,22,'#0a1732',4)
    rail(0,249,385,18,'#091b35')
    for(let x of [25,113,231,328]) {
      rect(x,10,18,453,'#0b2240')
      rect(x+16,12,2,413,'#224566')
    }
    glow(183,79,186,177,tint,.2)
    glow(164,225,175,85,tint,.23)
    cable('M0 30Q148 163 264 19T432 4',4)
    cable('M0 42Q137 172 260 23T401 2',2)
    truss(0,0,455,26,12,'#0b1a34',6)
    rect(-4,-7,462,20,vert(0,14,'#415a71','#11233a','#0c1429'),ink,4)
    line(4,12,442,12,'#355671')
    rect(0,99,450,336,vert(101,421,'#08162e22','#0610289b','#060e21ae'))
    path('M88 25H166L97 184H-18Z',vert(29,162,tint+'24',tint+'00'))
    path('M192 27H236L151 233H98Z',vert(29,206,tint+'22',tint+'00'))
  })
}
function sheave(x,y,r){
  at(x,y,()=>{
    dot(0,0,43,'#213859',ink,5)
    dot(0,0,37,vert(-42,39,'#7092ab','#355670','#1c2b4b'),ink,3)
    dot(0,0,30,ink)
    for(let i=0;i<7;i++)at(0,0,()=>{
      path('M-6-30H6L3-10H-3Z','#35566d')
      rivet(0,-34,2)
    },1,i*TAU/7)
    dot(0,0,15,steel,black,3)
    dot(0,0,10,hull,black,2)
    rivet(0,0,5)
  },r/43)
}
function crane(x,y,z,load){
  at(x,y,()=>{
    rect(-55,-26,110,25,vert(-27,-2,'#e7a037','#ac5118','#833023'),ink,4,4)
    caution(-33,-20,66,12,16)
    rivet(-43,-13)
    rivet(43,-13)
    rect(-34,0,68,14,hull,ink,3,3)
    for(let w of [-15,15]){
      line(w,8,w,48,ink,5)
      line(w-1,11,w-1,47,steel,1.7)
    }
    path('M-37 60L-22 38H22L37 60V69H-37Z',vert(37,71,'#ffc551','#c66824','#63302a'),ink,4)
    line(-19,44,19,44,'#ffdd85',2.2)
    for(let u=-24;u<24;u+=13)line(u,64,u+4,56,ink,6)
    dot(0,43,7,steel,ink,3)
    light(0,43,3)
    if(load){
      for(let y=69;y<109;y+=12){
        rect(-56,y,112,11,vert(y,y+11,'#7aaec3','#456988','#1c334e'),ink,3,2)
        line(-54,y+1,42,y+1,'#a2c3cf')
      }
      for(let x of [-34,31]){
        rect(x,69,9,46,'#57392b',ink,2)
        line(x+2,72,x+2,112,'#bd8444',2)
      }
    }else{
      stroke('M0 73V85C-26 99-3 128 15 104L17 99',ink,12)
      stroke('M0 73V85C-26 99-3 128 15 104L17 99','#66849b',5)
      rect(-8,70,16,11,steel,ink,2)
    }
  },z)
}
function stock(){
  // Steel bars on a lifting magnet, spare motors and a rack of bobbins.
  crane(151,22,.75,true)
  crane(768,25,.74,false)
  for(let x of [244,283]){
    line(x,0,x,54,ink,6)
    rect(x-13,32,26,26,hull,ink,2,4)
    rect(x-17,39,34,10,steel,ink,3,3)
    at(x,71,()=>{
      path('M-15-21H12L22-11V12L9 21H-11L-21 11V-13Z',vert(-22,22,'#537f91','#1d3a51','#0c1732'),ink,3)
      dot(0,0,13,ink,edge,1.5)
      for(let a=0;a<8;a++)at(0,0,()=>line(0,-11,0,-6,'#64b5c2',3),1,a*TAU/8)
      rivet(0,0,4)
    })
  }
  for(let x of [600,649,696]){
    at(x,46,()=>{
      path('M-14-48V0H14V-48',null,ink,6)
      rect(-19,-7,38,41,horiz(-18,18,'#582832','#ff9d36','#d5581f','#6e2821'),ink,3)
      for(let y=-4;y<=33;y+=5)line(-17,y,17,y,'#602021b2',2)
      for(let y of [-13,31])rect(-23,y,46,10,steel,ink,3,2)
      line(-6,-2,-6,29,'#ffdf7885',3)
    },.91,x===649?.09:-.08)
  }
  cable('M-4 31Q28 109 76 48T170-9',7)
  cable('M-6 38Q49 150 91 39T270-39',4,'#895a3b')
  cable('M724-14Q755 57 812 38T928 112',7)
  cable('M742-11Q781 89 814 43T907 81',4)
  sides(sign=>{
    const tone=sign>0?'#3ef2ff':'#ff9246'
    pipe('M17-12V69Q17 90 37 90H100V129',20)
    clamp(17,41,20)
    clamp(51,90,20,Math.PI/2)
    sheave(57,56,28)
    rect(42,13,39,12,hull,black,3,2)
    line(46,23,75,23,tone,4)
    glow(59,22,68,37,tone,.5)
    for(let k of [206,217]){
      rect(k,0,4,101,ink)
      rect(k-1,40,6,31,'#3e4561',ink,1)
    }
  })
  rect(0,0,W,121,vert(0,120,'#060e2623','#0713290c','#0a183449'))
}
function bankComputer(){
  // One reel-to-reel machine on the steel end. Wound cable sits on
  // the other side. Nothing here shares the silhouette of a switch.
  at(233,257,()=>{
    path('M-57-26H45L55-15V19L46 26H-54L-61 16V-19Z',vert(-28,29,'#466d87','#112442','#16243c'),ink,4)
    line(-48,-24,36,-24,edge)
    rect(-53,-17,58,36,vert(-18,19,'#0b1831','#0b4145'),ink,3,7)
    for(let x=-45;x<-1;x+=9)line(x,-14,x,15,'#487e8252',1)
    for(let y=-10;y<14;y+=7)line(-49,y,1,y,'#487e8252',1)
    stroke('M-48 1H-41L-36-3 -32 9 -27-12 -23 9 -19-5 -14 1H-2','#68efc7',2.5)
    path('M-48-14H-31L-46 1H-49Z','#bafff72b')
    glow(-28,3,57,41,'#39ecb0',.22)
    for(let x of [17,36]){
      dot(x,-6,9,'#253d57',ink,2)
      for(let i=0;i<3;i++)at(x,-6,()=>dot(0,-5,2.6,ink),1,i*TAU/3)
      dot(x,-6,2,'#9dc4ce')
    }
    stroke('M9-2L18 7H37L45-4',ink,2)
    for(let x of [13,21,29,37])light(x,15,1.8,x===21?gold:ice)
    rivet(-56,-21,2.2)
    rivet(48,17,2.2)
  })
  at(667,256,()=>{
    rect(-53,-24,106,49,vert(-24,25,'#3b516c','#112039'),ink,4,5)
    for(let x of [-31,1]){
      dot(x,-1,14,'#2c3a56',ink,3)
      dot(x,-1,10,'#cfaa65',ink,1.2)
      stroke('M'+(x-7)+' -3q8-11 14 0','#8c462a',1.2)
      line(x,3,x+(x>0?-6:5),-6,'#8c261e',2)
      dot(x,3,2,ink)
    }
    for(let y of [-11,-4,3,10])line(24,y,41,y,ink,4)
    light(39,16,2,ember)
    glow(-12,1,67,45,'#e58f32',.18)
  })
  cable('M182 273L117 242M718 270L787 243',5)
}
function inlet(){
  // The center belt emerges from a wide reinforced inlet in the wall.
  path('M297 129V42L341 0H560L603 42V130Z',vert(0,134,'#557388','#223657','#0b152e'),ink,5)
  path('M314 127V48L349 13H552L586 48V127Z',ink,black,4)
  path('M332 111V49L357 25H543L568 49V112Z',vert(17,106,'#07142a','#205169','#061329'),ink,4)
  path('M321 42L344 11H557L582 42 550 50H347Z',vert(10,49,'#ffcc51','#f19621','#963c1c'),ink,4)
  line(348,15,553,15,hot,2)
  caution(371,23,158,18,29)
  for(let x of [352,548])rivet(x,28,5)
  rect(280,103,340,44,hull,ink,5,9)
  sides(()=>{
    path('M307 47L320 35 354 55 342 130H293Z',horiz(294,352,'#25445c','#577084','#1a2d41'),ink,4)
    path('M298 97L310 50 333 61 328 105Z',hull,ink,3)
    line(312,62,306,91,gold,5)
    line(319,65,313,94,gold,3)
    rivet(328,48,4)
    rect(344,49,57,13,ink,black,1,3)
    line(350,55,393,55,gold,6)
    line(354,55,389,55,hot,2.5)
    glow(369,54,69,43,'#ff9a26',.48)
  })
}
function mainBelt(){
  // The tread widens toward the viewer. The physical rollers are visible
  // between the two static control rows, never underneath their lettering.
  const belt='M355 63H545L633 434H267Z'
  path(belt,ink,black,4)
  clip(belt,()=>{
    for(let y=65;y<444;){
      let h=13+(y-62)*.04
      rect(270,y,364,h-2,vert(y,y+h,'#51657a','#253b51','#142841','#0e192e'),black,2,3)
      for(let x of [306,346,387,428,469,510,551,592]) {
        path('M'+x+' '+(y+h*.3)+'l8 -3h21l-6 3Z','#8697a341')
        line(x,y+h*.58,x+22,y+h*.58,'#0e182e',2)
      }
      scuff(350,y,200,h,7,'#96cce0')
      y+=h
    }
    for(let y of [83,101,243,263,409,429]){
      path('M414 '+y+'l36 12 36 -12v7l-36 13 -36-13Z','#9badb762')
    }
    rect(270,65,368,368,horiz(278,629,'#030b1e9c','#050c1d11','#06102321','#040e2495'))
    rect(330,61,235,81,vert(61,142,'#0b102ad9','#0b102a00'))
  })
  sides(()=>{
    path('M341 59H362L283 433H248Z',horiz(280,345,'#12233b','#4d6273','#243952'),ink,4)
    stroke('M351 63L268 423','#82abc1',3)
    stroke('M340 64L255 419','#d4842a',6)
    for(let y of [81,113,212,247,279,384,409]){
      const x=347-(y-81)*.24
      at(x,y,()=>{
        rect(-13,-7,27,14,steel,ink,2,2)
        rivet(0,0,4)
      },1,.21)
    }
  })
}
// Each landing chute has a permanent color and a material glyph in the
// live layer. The selector color comes from the moving paddle and lamp.
function downfeed(colors){
  const [deep,body,side,bright]=colors
  pipe('M26 127V231Q26 255 51 255H87',21)
  pipe('M17 400H47Q62 400 62 376V310',17)
  clamp(26,217,21)
  clamp(26,137,21)
  cable('M76 157C-13 291 42 370 13 413',8)
  cable('M56 165C-27 268 95 349 15 405',4,'#915632')
  rect(47,121,101,351,vert(129,437,'#29384e','#122036','#364960'),ink,5,8)
  rect(59,127,76,337,ink,black,3)
  for(let y=133;y<457;y+=18){
    rect(63,y,68,16,vert(y,y+16,steel,hull,ink),black,1,2)
  }
  for(let x of [50,144]){
    rect(x-7,129,14,302,horiz(x-7,x+7,body,side,deep),ink,3,4)
    line(x-3,173,x-3,413,bright,1.8)
  }
  for(let y of [224,244,264,373,391]){
    path('M76 '+y+'l21 10 21-10v8l-21 12 -21-12Z',side,ink,2)
    stroke('M78 '+(y+1)+'l19 10 19-10',bright,1.7)
  }
  glow(98,248,68,103,bright,.19)
  for(let y of [176,338]){
    at(97,y,()=>{
      path('M-57-32L-37-53H33L59-30V30L32 52H-36L-57 25Z',vert(-58,51,bright,side,body,deep),ink,5)
      stroke('M-50-30L-33-48H29L46-32',bright,3)
      path('M-43-18L-26-36H39V35H-25L-43 18Z',deep,ink,3)
      dot(0,0,39,vert(-42,42,'#657b8c','#22344a','#162137'),ink,4)
      dot(0,0,32,'#071428',ink,3)
      dot(0,0,27,deep,'#34475d',2)
      path('M-23 1A23 23 0 0 1 10-21L-16 0Z','#accfe022')
      for(const x of [-35,35])for(const y of [-31,31])rivet(x,y,3.9)
    })
  }
}
function branch(y,colors){
  const [deep,body,side,bright]=colors
  at(0,y,()=>{
    rect(130,-44,204,88,vert(-47,44,'#445a72','#1d3046','#121933'),ink,4,9)
    rect(134,-36,173,72,ink,black,1,6)
    for(let i=144;i<311;i+=17){
      rect(i,-35,15,70,horiz(i,i+15,'#405672','#253e53','#112137','#0a182b'),ink,1,2)
      line(i+3,-30,i+3,-21,'#537381',1.4)
      line(i+3,22,i+3,29,'#54748e',1.4)
    }
    for(let u=167;u<300;u+=39){
      path('M'+(u+18)+'-20l-18 20 18 20h10l-18-20 18-20Z',deep,ink,1)
      stroke('M'+(u+24)+'-18l-17 18 17 18',side+'74',2.4)
    }
    for(let y of [-48,35]){
      rect(140,y,176,13,vert(y,y+14,side,body,deep),ink,3,2)
      line(149,y+2,308,y+2,bright,1.7)
      for(let x=152;x<310;x+=24)rivet(x,y+6,3.5)
    }
    rect(140,-44,8,87,steel,ink,2,2)
    line(142,-40,142,39,edge)
    rect(124,-28,20,56,horiz(125,144,'#14213f','#536881','#21354c'),ink,3,3)
    for(let y of [-14,14])rivet(135,y)
  })
}
function switchBed(y) {
  at(450,y,()=>{
    path('M-169-41L-141-61H141L169-41V41L144 61H-144L-169 41Z',vert(-59,60,'#8ea8b7','#344b66','#16304a','#111c35'),ink,5)
    for(let s of [-1,1])layer(()=>{
      c.scale(s,1)
      rect(139,-31,32,62,vert(-27,34,'#243e53','#5e7a88','#203853'),ink,4,6)
      for(let y of [-38,38])rivet(151,y,5)
      dot(152,0,18,'#10213b',black,3)
      dot(152,0,13,steel,black,2)
      rivet(152,0,7)
      path('M82-60H138L151-48H84Z','#404d57',ink,2)
      line(92,-54,133,-54,'#87a7ae',2)
    })
    rect(-146,-56,292,112,vert(-54,54,'#41718c','#27425a','#0b192e'),ink,4,12)
    rect(-138,-47,276,94,vert(-44,46,'#142c48','#10253f','#09162a'),ink,3,9)
    line(-128,-45,128,-45,'#42647c')
    line(-125,45,127,45,'#213951')
    for(let x of [-130,130])for(let y of [-35,35])rivet(x,y,2.7)
    for(let x=-43;x<50;x+=12)line(x,-59,x+6,-59,gold,5)
  })
}
function autoBay(colors) {
  // Arm and motor bypasses feed directly into the two bins. Each lower
  // placard is blank for live localized copy and its fixed input sprite.
  const [deep,body,side,bright]=colors
  path('M34 439L56 410H375L406 433V482L389 498H42L30 472Z',vert(406,492,'#52687e','#354359',ink),ink,5)
  path('M47 431L63 414H363L385 430V475H47Z',vert(411,463,body,deep,ink),ink,3)
  rect(55,414,313,56,'#09192d',ink,3,9)
  line(72,416,345,416,side,2)
  for(let x of [49,376])rivet(x,438,4)
  // Open lip, then two large caster shoes outside the display.
  rect(24,465,372,187,horiz(28,400,hull,'#3e5167',hull),ink,5,8)
  path('M20 476L42 456H377L404 476V492H20Z',vert(456,495,side,deep,'#091429'),ink,3)
  path('M32 476L56 461H366L390 476Z',black,ink,3)
  for(let x of [29,365]){
    rect(x,622,39,41,vert(622,663,'#3a526a','#15273e','#081327'),ink,3,5)
    line(x+9,658,x+30,658,side,3)
    for(let k of [10,29])rivet(x+k,649)
  }
  rect(63,638,299,22,vert(637,661,'#262f41','#0c132a'),ink,3,3)
  caution(124,640,172,15,25)
  path('M28 481H394V595L370 641H52L28 595Z',vert(480,640,bright,side,body,deep),ink,5)
  path('M48 499H374V599L353 625H68L48 599Z',deep,ink,4)
  path('M54 505H368V596L347 615H73L54 596Z',vert(492,619,'#162c47','#0b1c36','#081427'),ink,3)
  // Steel lips run slightly over each counter. The pile and numerical
  // fill bar are drawn by the game to the same scale on both layouts.
  rect(17,472,388,26,vert(471,498,bright,side,body),ink,4,6)
  line(24,475,394,475,bright,3)
  for(let x of [28,365]){
    rect(x,462,29,58,vert(468,521,'#788a96','#39546f','#142239'),ink,4,4)
    rivet(x+14,474,5)
    rivet(x+14,508,5)
  }
  for(let x of [66,281]){
    rect(x,479,70,11,ink,ink,2,3)
    line(x+7,484,x+63,484,bright,3)
    glow(x+35,484,72,26,side,.4)
  }
  line(152,479,265,479,bright,2)
  for(let x of [161,179,197,215,233,251])line(x,485,x+7,485,deep,3)
  for(let x of [39,382]){
    for(let y=533;y<589;y+=13)line(x-5,y,x+4,y-5,deep,4.5)
  }
  for(let x of [55,364]){
    rivet(x,626,5)
    scuff(x-8,585,12,38,4)
  }
  rect(87,594,248,15,'#040e20',ink,3,5)
  line(90,609,330,609,body,2)
  glow(108,542,90,73,side,.15)
}
function separator() {
  // A central service panel conceals the belt return between the hoppers.
  rect(398,439,104,230,vert(436,666,'#374960','#0b1932','#1f3549'),ink,5,9)
  sides(()=>{
    rect(410,444,18,217,horiz(410,429,'#142439','#416280','#25445b','#08132a'),ink,3,3)
    for(let y of [462,527,585,644])clamp(419,y,18)
    line(430,479,450,512,ink,9)
    line(430,479,450,512,steel,4)
    cable('M437 454Q449 508 431 591T455 651',6)
    cable('M425 458Q433 511 442 570T447 665',3,'#b65e35')
  })
  path('M380 410L399 396H501L520 410V448L495 468H405L380 448Z',vert(396,469,'#e7b349','#e39220','#8d3a19'),ink,5)
  caution(391,415,118,24,25)
  stroke('M402 401H498','#fadc70',3)
  for(let x of [399,501])rivet(x,448,4)
  sheave(450,449,31)
  rect(431,508,38,101,vert(502,611,'#486784','#273e53','#09152b'),ink,3,5)
  for(let y=520;y<574;y+=10)line(439,y,461,y,ink,5)
  rect(437,580,26,17,ink,ink,3,2)
  light(444,588,3,gold)
  light(456,588,3,ice)
  rect(405,626,90,21,vert(626,649,'#526e89','#1e3855'),ink,3,4)
  for(let x of [413,487])rivet(x,637)
}
function workshop() {
  gallery()
  stock()
  inlet()
  mainBelt()
  bankComputer()
  sides(sign=>{
    const mat=sign>0?plate:copper
    downfeed(mat)
    branch(176,mat)
    branch(338,mat)
  })
  switchBed(176)
  switchBed(338)
  rect(0,448,W,224,vert(448,672,'#183147','#080f28'))
  separator()
  sides(sign=>autoBay(sign>0?plate:copper))
  rect(0,0,W,H,horiz(0,W,'#020d203c','#02091905','#02091900','#03091806','#04142741'))
}
workshop()
const output=createCanvas(W,H),canvas=output.getContext('2d')
canvas.imageSmoothingQuality='high'
canvas.drawImage(image,0,0,W,H)
fs.writeFileSync(dest,output.toBuffer('image/png'))
console.log(dest,fs.statSync(dest).size)
