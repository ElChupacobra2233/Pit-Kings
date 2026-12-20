// Last Freight. The midnight arrivals hall and its live layers.
// node tests/freight_stage.cjs CutForParts/art     @napi-rs/canvas 0.1.100
// The mobile ring uses a 960 pixel wide center crop from x = 200.
// Draw the crowd and the power arcs over the stage before both fighters.
'use strict'
const fs=require('node:fs'),join=require('node:path').join
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dest=process.argv[2]
if(!dest||!fs.statSync(dest).isDirectory())throw Error('Supply the art directory for the arena layers.')
const W=1360,H=800,mid=W/2,TAU=2*Math.PI
const image=createCanvas(W*2,H*2), c=image.getContext('2d')
c.scale(2,2)
c.lineJoin='round'
c.lineCap='round'
const ink='#070d22',black='#04081a',navy='#111a36',steel='#384968',edge='#6686a1'
const ice='#65e9ff',gold='#ffae37',hot='#fff2b8',white='#f7ffec'
const aqua='#39ddf6',rose='#ff6054'
let seed=714115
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
function save(key,y=0,h=H) {
  const layer=createCanvas(W,h),ctx=layer.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,0,2*y,2*W,2*h,0,0,W,h)
  const bytes=layer.toBuffer('image/png')
  fs.writeFileSync(join(dest,key+'.png'),bytes)
  console.log(key,bytes.length)
  c.clearRect(0,0,W,H)
}
function wire(d,w=6,tint='#415176') {
  stroke(d,black,w+4)
  stroke(d,navy,w)
  at(-.5,-w*.2,()=>stroke(d,tint,w*.26))
}
function beam(x,y,u,v,width,col,hi) {
  line(x,y,u,v,ink,width+3)
  line(x,y,u,v,col,width)
  line(x,y-width*.36,u,v-width*.36,hi||steel,width*.16)
}
function grill(x,y,u,v,h,n,col=ink,w=4) {
  for(let i=0;i<n;i++) {
    const a=x+(u-x)*i/n,b=y+(v-y)*i/n,dx=(u-x)/n,dy=(v-y)/n
    line(a,b,a+dx,b+dy-h,col,w)
    line(a,b-h,a+dx,b+dy,col,w)
  }
  line(x,y,u,v,col,w*1.4)
  line(x,y-h,u,v-h,col,w*1.4)
}
function hatch(x,y,w,h,color,step=22,inverse=false) {
  layer(()=>{
    c.beginPath();c.rect(x,y,w,h);c.clip()
    const r=inverse?-h*.7:h*.7
    for(let u=x-step*2;u<x+w+step*2;u+=step)
      poly([[u,y+h],[u+r,y],[u+r+step*.5,y],[u+step*.5,y+h]],color)
  })
}
function billboard(x,y,w,h,color,tint) {
  rect(x,y,w,h,ink,black,4,2)
  rect(x+3,y+3,w-6,h-6,color,null,0,1)
  for(let i=x+13;i<x+w-6;i+=17) {
    line(i,y+4,i,y+h-4,tint,3)
    if(rnd()>.5)rect(i+2,y+4,13,h*.47,'#10102e64')
  }
  line(x,y+h*.48,x+w,y+h*.48,tint,3)
  rect(x,y+h,w,6,black)
}
// A pair of station platforms recede toward a common entrance. All of
// the leaning roof beams lead to the central vanishing point at the lamp.
function gallery() {
  rect(0,0,W,H,vert(75,550,'#090b23','#192244','#382448','#151832'))
  sides(sign=>{
    const cold=sign>0,lit=cold?'#345782':'#7e3d52',neon=cold?aqua:rose
    const glass=cold?['#12375d','#48a8af','#4c6c9d']:['#512d51','#e66a52','#99495b']
    const post=cold?'#111e42':'#241836'
    const ceiling=cold?'#246484':'#763b5d'
    path('M-15-12H670V426H-15Z',vert(67,407,ceiling,lit,'#323357','#101933'))
    for(let i=0;i<5;i++) {
      const x=i*117,y=124+9*i
      rect(x,y-107,110,356,post)
      billboard(x+8,y,95,75-i*5,vert(y,y+78,...glass),post)
      rect(x+11,y+5,34,65-i*5,'#2a274966')
      rect(x+15,y+95-i*6,83,70,lit,ink,3)
      for(let j=0;j<4;j++)line(x+20,y+100+j*10,x+91,y+100+j*10,post,5)
      beam(x+58,y-92,x+58,y,9,post)
    }
    for(let i=0;i<7;i++) {
      let y=206+i*38
      line(-30,y,613,y+43,'#121530',11)
      line(-30,y-6,613,y+37,ceiling,2)
      line(-30,y+11,613,y+54,'#111e31',4)
      for(let x=0;x<560;x+=29)line(x,y,x,y+12,ink,3)
    }
    for(let i=0;i<5;i++) {
      const x=39+116*i
      const col=horiz(x-9,x+12,post,lit,'#283154',post)
      path('M'+(x-16)+'-4h32l-7 241 9 172h-36l9-173Z',col,ink,4)
      line(x-9,8,x-7,223,ceiling,3)
      for(let y of [90,209,327])rect(x-16,y,32,18,post,ink,3)
    }
    path('M-11-9H644L665 162 472 150 250 100-11 98Z','#0e1232')
    for(let i=0;i<5;i++) {
      let v=116*i
      grill(v-123,0,v+97,226,22,5,ink,4)
      beam(v-123,0,v+97,226,10,'#24324d',ceiling)
    }
    grill(-10,117,610,210,40,12,ink,5)
    beam(-10,117,610,210,10,'#303052',ceiling)
    beam(-10,80,610,173,6,lit)
    for(let i=0;i<4;i++) {
      let x=30+i*105,y=148+i*10
      line(x,0,x,y,ink,4)
      at(x,y,()=>{
        rect(-29,-5,58,10,'#35426a',ink,3)
        line(-25,5,25,5,neon,3)
        haze(0,5,80,50,neon,.34,true)
      },1,.11)
    }
    haze(164,209,474,177,neon,.2,true)
    path('M-15 106L532 195V442H-15Z',vert(96,443,'#05132e11','#080c2b49','#080e2bbc'))
  })
}
// A cast iron tunnel and illuminated ribs behind the waiting shunter.
function portal() {
  const stack=(r,col,w)=>stroke('M'+(680-r)+' 448V328a'+r+' '+r+' 0 0 1 '+(2*r)+' 0V448',col,w)
  path('M433 440V328a247 247 0 0 1 494 0V440Z',vert(100,435,'#151836','#0e1532',black),ink,10)
  for(let i=0;i<=28;i++)at(680,328,()=>{
    line(0,-244,0,-204,steel,5)
    line(0,-242,23,-206,'#455274',4)
  },1,(i-14)*Math.PI/28)
  stack(245,ink,18)
  stack(249,'#475573',2)
  stack(237,'#374568',4)
  stack(207,ink,20)
  stack(209,'#465479',6)
  stack(196,'#111436',8)
  stack(190,'#725461',3)
  stack(179,'#202344',13)
  stack(166,black,9)
  stack(157,'#623a50',4)
  stack(145,ink,16)
  stack(148,'#943e3a',5)
  stack(137,'#382138',7)
  stack(119,'#7c3630',3)
  for(let i=-8;i<=8;i++)at(680,328,()=>{
    rect(-16,-221,31,17,'#343658',ink,3,2)
    line(-10,-219,10,-219,'#70829c',1.6)
    for(let z of [-10,10])rivet(z,-213,2.7)
    rect(-13,-186,26,9,black)
    line(-10,-182,10,-182,i%3?'#f26c37':'#733448',4.5)
    if(i%3)glow(0,-181,33,26,'#ff7026',.38)
    path('M-3-155L-1-122 5-119 4-155Z','#151637')
  },1,i*Math.PI/16)
  sides(sign=>{
    const tint=sign>0?ice:rose
    rect(456,325,29,123,horiz(459,481,'#13213c','#313c5e','#13213c'),ink,4)
    rect(452,330,41,15,steel,ink,3)
    for(let j=0;j<3;j++)rect(461,351+23*j,12,13,j===0?tint:navy,ink,2)
    stroke('M520 434V325Q521 302 525 290','#9d573c',4)
    line(543,347,543,432,'#9e3e34',3)
  })
  haze(680,360,251,217,'#f94419',.56,true)
  haze(680,361,175,145,'#ff9c26',.73,true)
  for(let i=0;i<95;i++){
    const x=rnd(527,833),y=rnd(239,427),s=rnd(-15,14)
    line(x,y,x+s*.4,y+rnd(-5,2),i%4?'#ff972763':'#ffebb490',rnd(.8,2))
  }
}
// Vented steam uses a broken ink contour, cold rim light and a reflected
// amber underside. Leave a notch over the lens to separate the silhouette.
function vapor(cold) {
  const cool=cold?'#7dcee4':'#ff9d83',steam=cold?'#568fb6':'#a5637a'
  const mist='M629 356Q593 367 560 350Q548 362 527 351Q513 359 493 348Q470 355 453 337Q438 333 444 320Q425 301 448 292Q443 273 464 271Q467 249 490 252Q520 239 527 263Q550 251 557 276Q567 276 571 287Q593 282 599 310L629 322Z'
  path(mist,grad(498,252,545,354,[cool+'73',steam+'92','#fc9c6482','#ff802dba']))
  path('M448 296Q447 278 470 277Q476 250 507 257Q524 262 524 281Q510 264 493 273Q487 287 480 287Q458 281 448 296Z',cool+'5f')
  path('M491 317Q500 295 516 307Q531 270 546 286Q559 285 566 301Q546 288 535 304Q528 303 515 318Q503 308 491 317Z',cool+'59')
  path('M451 311Q458 297 472 304Q475 290 496 297Q468 299 481 315Q468 304 451 311Z',cool+'61')
  path('M454 331Q471 344 484 328Q498 344 516 336Q521 346 542 340L603 357Q582 359 559 347Q544 356 527 346Q501 353 488 342Q461 351 454 331Z','#ffc07361')
  path('M619 301Q586 288 566 265Q545 254 539 234Q523 229 531 212Q514 208 517 190Q520 176 543 186Q552 191 549 201Q563 198 573 217Q583 218 596 225Z',steam+'45')
  stroke('M435 304Q433 298 445 295M475 257Q492 248 509 256M548 262Q560 268 555 281',cool+'7f',2.5)
  stroke('M469 349Q483 352 494 343M518 349Q531 350 540 346M568 307L592 321','#ffcc7977',2)
}
// The locomotive is a third character. A live amber eye sits between
// the boxers, beneath the incoming-move plaque at y = 174…236.
function shunter(){
  sides(sign=>{
    const cold=sign>0
    vapor(cold)
    haze(547,334,85,98,cold?'#87d5ff':'#fb876e',.17,true)
    // Two narrow beams in the steam around the wheels.
    path('M634 361L429 316 413 373 633 373Z',horiz(446,635,'#ffc04600','#ffdf8031','#fff48b94'))
    path('M631 364L434 334 422 346 633 371Z',horiz(435,634,'#ffffce00','#fffec052'))
    rect(586,368,53,57,'#111225',black,4,8)
    rect(593,366,19,56,'#8e4937',black,4,4)
    for(let y=373;y<415;y+=9)line(595,y,609,y,ink,5)
  })
  // The sides of the roof are darker than the nose so the rear fists
  // retain a clear contour when they cross it during the wind-up.
  path('M581 383L598 266 628 226H732L762 266 779 383Z',vert(225,385,'#925133','#402044','#14213c'),black,7)
  path('M591 260L608 221 624 212H736L752 221 769 260Z',vert(214,262,'#d47838','#8a3528','#331d36'),ink,5)
  sides(()=>{
    path('M609 264L624 229H674V294L609 301Z',vert(237,300,'#38435a','#112336','#090c20'),ink,5)
    path('M613 265L625 236H657L636 269Z','#64d1ed49')
    line(628,232,618,259,'#9ab29e',2.5)
    line(652,233,652,273,ink,5)
    rect(594,264,12,63,'#915034',ink,4,3)
    rect(591,273,18,12,'#e58136',ink,3,2)
    rect(607,216,29,11,'#5e3e37',ink,4,3)
    path('M626 204H645L649 233H623Z','#592e33',ink,4)
    rect(622,202,28,8,'#c56d31',ink,3,3)
  })
  path('M599 335L616 272 641 252H719L744 272 761 335 748 382H612Z',vert(253,387,'#ffbb42','#f77711','#b0341f','#3e1a2e'),ink,6)
  sides(()=>{
    path('M614 304L623 277 652 259 631 299Z','#ffdd80')
    path('M591 324L614 307 653 329 666 359 653 381H593Z',vert(311,377,'#673934','#302336','#12203b'),ink,4)
    path('M596 329L612 316 666 345 666 358Z','#fa8c22')
    line(601,326,615,319,hot,2.2)
    line(613,328,667,356,'#ffe276',3.7)
    path('M616 357L656 365 660 381H602L597 366Z','#1b213b',ink,4)
    for(let i=0;i<3;i++)line(606,337+i*6,624,346+i*6,black,3)
  })
  // An old pressure dial and brass boiler ring around the headlight.
  dot(680,312,60,vert(250,374,'#774126','#3d2537','#19152e'),ink,6)
  dot(680,312,54,vert(260,366,'#ffec8c','#ed891e','#bf3a24','#632529'),ink,4)
  dot(680,312,44,'#332238',ink,4)
  for(let i=0;i<16;i++)at(680,312,()=>{
    dot(0,-49,2.5,'#862d26')
    line(-1,-50,1,-50,'#ffd57c',1.6)
    line(0,-41,0,-36,'#db5524',3)
  },1,i*TAU/16)
  dot(680,312,35,'#f0651d',ink,3)
  dot(680,312,29,vert(284,340,'#ffcb29','#ff9e16','#f35216'),'#ffdf5c',3)
  dot(680,312,22,gold)
  dot(680,312,20,hot)
  dot(680,312,15,white)
  glow(680,311,89,67,'#ffa91a',.43)
  line(620,312,740,312,'#fff29380',1.7)
  // An iron pilot. The paired handrails form a pointed chevron.
  rect(581,380,198,23,vert(380,403,'#db5625','#7a2422','#3e1830'),ink,5,4)
  line(589,384,771,384,'#ffa32f',3)
  path('M599 398H761L782 425 750 435H610L578 425Z',vert(397,435,'#7d322a','#242038','#0d1328'),ink,5)
  sides(()=>{
    path('M590 388H657L680 406V433L581 421Z',vert(388,430,'#442231','#181329'),ink,4)
    for(let i=0;i<5;i++) {
      const x=595+i*16,y=395+i*2
      line(x,y,x-7,418+i*2,'#a84023',6)
      line(x-1,y,x-7,417+i*2,'#ff9c26',2)
    }
    line(583,419,680,432,'#cb6233',4)
    path('M619 390L641 380 678 383V405L655 393Z','#ffad31',ink,3)
    rect(580,371,16,35,'#212139',ink,4,3)
    rect(568,371,13,35,'#4b3141',ink,3,2)
    rect(606,364,22,20,'#864231',ink,3,2)
    dot(621,365,16,'#b96a2f',ink,5)
    light(621,365,10,'#ffd353')
    dot(621,365,5,white)
  })
  rect(664,389,32,27,horiz(663,698,'#6d463c','#ca7b38','#573445'),ink,4,3)
  rect(671,395,18,13,ink,null,0,3)
  glow(680,422,161,30,'#f34a21',.34)
}
// The cheap seats. Lenses, hard hats, raised spanners and glow sticks
// replace individual faces in the last few rows.
function fan(x,y,scale,tint,body,near=false,gesture=0) {
  const rim=tint+(near?'59':'2d')
  const cut=near?ink:'#11132c'
  const kind=Math.floor(rnd(0,6))
  const lamp=rnd()>.83?gold:tint
  const eye=lamp+(near?'bf':'88')
  const angle=rnd(-.21,.22)
  at(x,y,()=>{
    const sleeve=(side)=>{
      layer(()=>{
        if(side<0)c.scale(-1,1)
        const up=gesture*(side>0?1:-1)>0||gesture===3
        if(!up) {
          path('M13 21L25 15 39 23 38 47H22Z',body,cut,3)
          line(22,20,31,23,rim,2.5)
          return
        }
        const a=rnd(-.46,.11)
        at(19,22,()=>{
          const tool=Math.floor(rnd(0,6))
          path('M-4 0L11-15 16-34 29-33 30-13 13 9 1 10Z',body,cut,4)
          line(0,-2,15,-15,rim,3)
          line(18,-20,19,-32,rim,2)
          path('M12-34L16-43 29-45 38-36 34-25 24-21 14-26Z',body,cut,3)
          line(15,-40,26,-42,rim,2)
          if(tool<2){
            line(23,-42,23,-80,cut,8)
            line(23,-54,23,-78,lamp+'ae',5)
            line(23,-54,23,-76,white+'90',1.5)
            glow(23,-68,14,32,lamp,.24)
          }else if(tool===2){
            line(24,-40,24,-69,cut,7)
            path('M22-62L11-69 14-79 21-73 27-74 32-83 36-72 28-61Z',body,cut,3)
            line(13,-78,19,-72,rim,3)
          }else if(tool===3){
            line(20,-40,17,-61,cut,7)
            line(26,-41,30,-59,cut,7)
          }else{
            for(let i=0;i<3;i++)line(19+6*i,-45,18+6*i,-36,cut,3)
          }
        },1,a)
      })
    }
    sleeve(-1)
    sleeve(1)
    path('M-31 42V25L-17 13H12L29 22V54H-31Z',body,cut,4)
    path('M-21 22L-6 27 8 27 21 20 11 35-12 35Z',navy,cut,3)
    if(rnd()>.42)line(-12,33,11,33,rim,2)
    if(kind===0||kind===4) {
      dot(0,-2,19,body,cut,3)
      dot(0,-2,12,cut,rim,2)
      dot(2,-2,7,eye)
      dot(4,-5,2,white+'a0')
      if(kind===4){
        line(-9,-18,-14,-28,cut,4)
        dot(-14,-29,3,tint,cut,2)
      }
    }else{
      path('M-21-9L-16-20H14L21-8V9L11 17H-13L-21 8Z',body,cut,4)
      line(-13,-17,10,-17,rim,2)
      rect(-16,-6,33,13,cut,null,0,4)
      if(kind===1||kind===5)line(-10,0,12,0,eye,5)
      else {
        dot(-6,0,4,eye)
        dot(9,0,4,eye)
      }
      if(kind===1) {
        path('M-21-9L-17-18-8-23H15L21-13 27-11 22-7H-21Z',body,cut,3)
        line(-16,-15,10,-20,rim,2)
      }
      if(kind===3){
        line(-14,-17,-24,-29,cut,5)
        line(15,-16,22,-26,cut,5)
      }
      if(kind===5){
        path('M-22-10L-17-21H11L18-12H23V-9Z',tint+'80',cut,2)
      }
    }
    if(near&&rnd()>.61)glow(3,-1,24,13,lamp,.38)
  },scale,angle)
}
function stands() {
  sides(sign=>{
    const tint=sign>0?aqua:rose
    const body=sign>0?'#1b3459':'#3e2649'
    for(let row=0;row<4;row++) {
      let x=-24
      const y=247+row*40
      while(x<445) {
        const z=(.39+row*.077)*rnd(.8,1.16)
        fan(x,y+19*x/450+rnd(-6,6),z,tint,body,false,Math.floor(rnd(-3,4)))
        x+=z*rnd(52,64)
      }
      beam(-20,y+17,449,y+38,row===3?13:8,'#151d39')
      line(-6,y+12,449,y+33,tint+'4c',2)
      for(let x=0;x<440;x+=56)line(x,y-10+x*.04,x,y+16+x*.04,ink,3)
    }
    path('M-8 219L445 237 465 441H-8Z',vert(218,449,'#11162b6b','#0e143264','#0e123893'))
    haze(267,331,339,145,'#090e2c',.48)
  })
}
function frontSeats() {
  sides(sign=>{
    const tint=sign>0?aqua:rose
    const body=sign>0?'#182b49':'#332344'
    let x=-23
    while(x<501){
      let scale=rnd(.72,.94)
      fan(x,405+rnd(-12,5),scale,tint,body,true,Math.floor(rnd(-3,4)))
      x+=scale*rnd(43,71)
    }
    // A long scarf above the front row and a lone pennant by the tunnel.
    at(144,361,()=>{
      path('M-32 1H38L43 9V16L21 12H-25L-41 19Z',tint+'a9',ink,4)
      for(let p=-29;p<29;p+=19)line(p,4,p+9,10,navy,3)
      for(let p of [-29,31]){
        line(p+4,16,p+9,44,ink,8)
        rect(p-3,9,14,14,navy,ink,3,4)
      }
    },1,sign*.1)
    at(471,405,()=>{
      line(0,0,0,-77,ink,6)
      path('M0-77Q30-83 59-61L1-47Z',sign>0?'#12738e':'#9b3357',ink,3)
      line(5,-73,24,-70,tint,3)
      line(8,-65,26,-61,tint,3)
      dot(0,-77,4,gold,ink,2)
    },1,.16)
    path('M-5 395L527 400V447H-5Z',vert(398,447,'#0e113000','#0c112bd6',ink))
  })
}
function insignia(x,y,z,tint,shade) {
  at(x,y,()=>{
    path('M-27-13L0-29 27-13 23 11 0 34-23 11Z',shade,tint,3)
    path('M-21-10H-8L0-21 7-10H21L15 1H8L3 15 0 23-4 15-8 1H-15Z',tint)
    path('M-14-6H-6L0-14 6-6H14L8-2 0-7-8-2Z',shade)
    path('M2-5L-5 5H0L-2 14 6 2H1Z',shade)
    for(let side of [-1,1])layer(()=>{
      c.scale(side,1)
      path('M26-7L43-16 40-2 25 3ZM24 6L37 0 33 9 22 14Z',tint)
    })
  },z)
}
function banner(x,y,z,tint,lightCol,shadow) {
  at(x,y,()=>{
    const cloth='M-53 8L-16 11 44 2Q50 36 35 69Q27 102 46 145L31 137 34 151 13 160-5 176-28 153-47 149-39 122-48 133Q-40 97-48 82Q-61 52-53 8Z'
    path(cloth,vert(9,168,tint,shadow,tint),ink,5)
    clip(cloth,()=>{
      path('M-52 20Q-56 88-29 115Q-46 132-41 158L-14 172Q-36 112-29 16Z',shadow+'9a')
      path('M32 8Q34 32 15 63Q3 97 22 132L39 138Q13 118 38 16Z',lightCol+'21')
      path('M-7 11L7 19-17 63Z',lightCol+'26')
      stroke('M-48 14Q-51 55-40 89Q-36 121-43 148M39 9Q42 40 29 77Q23 107 38 134',lightCol+'90',3)
      stroke('M-32 113L-4 135 22 114M-33 126L-5 149 24 129',lightCol+'95',4)
      insignia(-6,76,.94,lightCol,shadow)
      scuff(-43,28,78,126,16,lightCol)
      rect(-49,8,94,29,vert(8,39,'#080d24bc','#080d2400'))
    })
    beam(-67,2,59,-5,10,'#28354c')
    for(let x of [-49,-30,15,34]) {
      rect(x,-5,10,22,shadow,ink,2,3)
      rivet(x+5,4,2.8)
    }
    for(let x of [-52,45])line(x,-46,x,-4,ink,4)
  },z,.015)
}
function fixtures() {
  sides(sign=>{
    const left=sign>0,neon=left?aqua:rose
    const colors=left?['#18658b','#54ced6','#172d5b']:['#9d2544','#fc8b58','#531339']
    banner(49,131,1.22,...colors)
    banner(294,107,.83,...colors)
    banner(447,129,.68,...colors)
    wire('M-21 81C168 180 213 72 413 161Q470 183 559 116',7)
    wire('M-17 99Q113 215 267 146Q346 112 411 158',4)
    wire('M256 68Q367 201 504 139',5)
    // The crowded stands are deliberately less bright than the two fighters.
    at(174,186,()=>{
      rect(-81,-21,162,45,steel,ink,5,6)
      rect(-75,-15,150,32,'#172844',black,3,4)
      for(let x=-60;x<=60;x+=20)for(let y of [-7,7]){
        dot(x,y,6,neon,ink,1.5)
        dot(x,y,3,white)
      }
      glow(2,0,143,54,neon,.48)
      path('M-68 14L-183 246H98L68 14Z',vert(12,204,neon+'33',neon+'00'))
      for(let x of [-45,45]){
        line(x,-21,x,-49,ink,6)
        rect(x-6,-31,12,13,steel,ink,2)
      }
    },.91,.12)
    at(369,176,()=>{
      rect(-46,-16,92,32,steel,ink,4,4)
      for(let x=-35;x<41;x+=14)for(let y of [-6,6])dot(x,y,4.5,neon,ink,1.4)
      line(-31,-17,-31,-43,ink,5)
      line(31,-17,31,-43,ink,5)
      glow(2,0,83,41,neon,.49)
      path('M-38 9L-74 165H139L32 10Z',vert(12,154,neon+'30',neon+'00'))
    },.91,-.16)
    haze(338,327,264,165,'#060e23',.4)
  })
}
// High tension brackets lie beyond the central HUD, so charge arcs are
// still visible when the move preview is on top of the arena.
function catenary() {
  sides(sign=>{
    const col=sign>0?ice:'#ff709a'
    wire('M-21 22L316 58Q379 179 428 184',8)
    wire('M237 9Q373 86 428 184',5)
    wire('M346 1Q430 64 492 133',6)
    at(425,185,()=>{
      path('M-20-34H6L16-16V18L-25 13-14-2Z',vert(-28,18,'#555373','#111931'),ink,4)
      rect(-8,-29,20,35,steel,ink,3,3)
      rivet(2,-19)
      rect(1,-6,46,13,edge,ink,3,2)
      for(let i=1;i<=4;i++)rect(5+i*6,-10,5,20,horiz(5+i*6,10+i*6,'#5a657b','#bcd5cf'),ink,1.8,2)
      dot(39,0,8,'#25486a',ink,3)
      light(41,0,4.8,col)
    },1,.48)
    path('M594 229L581 185 592 159 606 154 593 190 607 229Z','#4b3752',ink,4)
    wire('M581 236L574 258 608 274',6)
    path('M618 241L570 257 544 245 547 235 571 240 608 225Z','#483645',ink,4)
    line(579,245,599,237,'#ea823d',3)
    dot(549,241,9,'#3e4b6a',ink,4)
    light(547,238,5,col)
    wire('M580 237L576 199 610 167 659 166',5)
    line(594,204,632,187,ink,6)
    line(632,187,680,207,steel,4)
    line(619,210,670,178,'#70565a',5)
  })
  rect(617,177,126,8,steel,ink,3,2)
}
function discharge(x,y,u,v,col,z=1) {
  const points=[[x,y]],segments=10
  for(let i=1;i<segments;i++){
    const t=i/segments
    points.push([x+(u-x)*t+rnd(-4,4),y+(v-y)*t+rnd(-12,12)*z])
  }
  points.push([u,v])
  const d='M'+points.map(p=>p.join(' ')).join('L')
  stroke(d,col+'1c',22*z)
  stroke(d,col+'5d',8*z)
  stroke(d,col,4.1*z)
  stroke(d,white,1.7*z)
  for(let i=2;i<segments;i+=3){
    const [x,y]=points[i],dir=rnd()>.5?1:-1
    const twig='M'+x+' '+y+'l7 '+(dir*8)+' -2 '+(dir*7)+' 11 '+(dir*5)
    stroke(twig,col+'65',4*z)
    stroke(twig,col,1.5*z)
  }
  for(let [a,b] of [[x,y],[u,v]]) {
    glow(a,b,64*z,54*z,col,.83)
    light(a,b,4*z,col)
    for(let i=0;i<13;i++){
      let p=rnd(0,TAU),r=rnd(12,52)*z,t=rnd(.38,.76)
      let dx=Math.sin(p)*r,dy=Math.cos(p)*r
      line(a+dx,b+dy,a+dx*t,b+dy*t,i%3?col:white,rnd(.7,2.4))
    }
  }
}
function live() {
  sides(sign=>{
    const col=sign>0?'#56f7ff':'#fa75ea'
    discharge(461,204,547,238,col,1)
    discharge(548,239,591,262,col,.55)
    glow(513,232,109,70,col,.32)
    glow(176,187,142,45,col,.18)
    // Reflections in the insulators and the tunnel's rolled iron ribs.
    at(680,328,()=>{
      line(-180,-83,-195,-102,col+'9e',2)
      line(-145,-115,-157,-123,col+'94',2)
    })
    for(let i=0;i<39;i++) {
      let x=rnd(439,569),y=rnd(203,297)
      line(x,y,x+rnd(-3,3),y+rnd(-6,2),col+'ab',rnd(.6,1.8))
    }
  })
  glow(680,312,133,62,'#ffb62a',.55)
  line(598,312,762,312,'#fffbd45c',2)
  path('M625 312L676 310 680 288 684 310 735 312 684 314 680 338 676 314Z','#ffffedbc')
  for(let x of [621,739]) {
    glow(x,366,57,38,'#ffcf36',.66)
    line(x-27,365,x+27,365,'#ffef9080',2)
  }
}
function deck() {
  rect(0,445,W,355,vert(445,798,'#142039','#343251','#161c3a','#090e25'))
  // Two old center rails come out of the tunnel underneath the ring.
  sides(sign=>{
    const left=sign>0,col=left?aqua:rose
    const side=left?'#246a86':'#88374e'
    const floor=left?'#123859':'#572640'
    const glint=left?'#77fdff':'#ff9b76'
    path('M0 449H680V750H0Z',horiz(0,680,floor,'#202741','#1e263e','#242441'))
    for(let i=0;i<12;i++){
      let x=i*61+2
      const u=680+(x-680)*5
      line(x,453,u,774,ink,2.2)
      line(x+6,453,u+12,771,'#65789831',1.4)
    }
    for(let j=0;j<6;j++){
      let y=473+j*29+j*j*4
      line(0,y,680,y,navy,2)
      line(0,y+4,680,y+4,'#6881992f',2)
    }
    path('M624 427L354 788H393L636 427Z',steel,ink,5)
    line(626,429,361,781,'#bcb3b057',5)
    glow(591,462,129,53,gold,.32)
    // Raised iron lip, anti-skid strips and indicator tracks.
    path('M-8 442H554L579 458 553 486H-8Z',vert(440,488,'#4c6076','#1c2841','#15172c'),ink,5)
    rect(0,441,554,13,vert(441,454,side,navy),ink,2)
    line(4,442,550,442,glint,2.3)
    for(let i=0;i<9;i++) {
      let x=73*i
      line(x,452,x-13,484,ink,3)
      line(x+3,457,x-7,481,'#556b81',1.1)
      if(i<7) {
        for(let j=0;j<2;j++) {
          const p=x+20+j*13
          path('M'+p+' 461l9 8-9 8h8l9-8-9-8Z',side)
        }
        rivet(x+51,465,3)
      }
    }
    rect(443,448,102,8,ink,black,2,2)
    hatch(449,449,93,6,'#db8e31',17)
    rect(544,439,12,34,steel,ink,3,2)
    light(550,447,3,gold)
    // A paired signal box frames the wide view. The middle lights
    // remain visible in the narrower portrait crop.
    path('M-8 301L12 280H57L82 303V458L65 477H-8Z',horiz(0,72,'#142343','#576d82','#182548'),ink,6)
    rect(11,297,53,147,ink,black,4,3)
    rect(17,304,40,132,side)
    for(let j=0;j<5;j++)path('M20 '+(312+j*23)+'l17 8 17-8v9l-17 9-17-9Z',glint)
    for(let y of [283,355,439]){
      rect(0,y,75,18,steel,ink,4,2)
      rect(13,y+2,48,14,ink)
      hatch(15,y+3,45,11,col,14)
      for(let x of [6,68])rivet(x,y+8,3)
    }
    glow(38,368,57,127,col,.2)
    glow(246,443,204,31,col,.26)
  })
  // The ring is a foreshortened turntable. The luminous safety line
  // traces its outline behind the feet without crossing a fighter.
  oval(680,578,620,90,ink,black,6)
  oval(680,574,615,87,vert(492,672,'#445273','#1c233c','#253650'),ink,4)
  const inside='M73 574a607 83 0 1 0 1214 0a607 83 0 1 0-1214 0Z'
  clip(inside,()=>{
    sides(sign=>{
      const left=sign>0,col=left?ice:rose
      const near=left?'#144761':'#593043'
      rect(54,488,626,183,horiz(69,680,near,'#1f3351','#202842',navy))
      line(678,492,678,658,'#414865',3)
      for(let i=0;i<18;i++){
        let a=Math.PI*i/18+Math.PI*.5
        line(680,574,680+625*Math.cos(a),574+93*Math.sin(a),'#0c153362',1.6)
      }
      for(let i=0;i<3;i++)oval(680,574,555-122*i,69-17*i,null,'#8492c01c',1.7)
      for(let i=0;i<65;i++){
        let x=rnd(32,672),y=rnd(491,656)
        line(x,y,x+rnd(4,43),y+rnd(-1,1),i%3?'#0a112837':'#9aaddf10',rnd(.6,2))
      }
      clip('M0 480H680V675H0Z',()=>{
        oval(680,574,594,80,null,col+'42',11)
        oval(680,574,595,80,null,col,2.6)
        oval(680,574,567,74,null,col+'77',1.5)
        for(let j=-29;j<30;j++){
          let a=Math.PI+j/60*Math.PI
          const p=z=>[680+(594-z)*Math.cos(a),574+(80-z*.15)*Math.sin(a)]
          line(...p(3),...p(j%4?12:22),col+'93',1.55)
        }
      })
    })
    sides(()=>{
      path('M601 495L549 657H570L607 495Z',vert(495,660,'#ba9e743d','#98737421','#9d73982e'))
      line(601,496,549,656,'#14173397',2)
      for(let n=0;n<6;n++){
        let y=508+20*n
        line(608-n*6,y,673,y,'#09102359',4)
        line(613-n*6,y+2,666,y+2,'#af718c27',1.6)
      }
    })
  })
  glow(680,507,155,24,'#ffa444',.22)
  sides(sign=>{
    const col=sign>0?ice:rose
    for(let i=0;i<3;i++)path('M'+(14+i*19)+' 537l20 20-20 20h11l20-20-20-20Z',col+'87')
    glow(39,556,122,90,col,.26)
  })
  oval(680,591,85,34,'#0c172c',ink,5)
  oval(680,591,78,28,'#313957','#4b5979',2)
  path('M640 586L665 594 680 579 695 594 720 586 704 603H656Z','#726c7d',ink,3)
  rect(0,617,W,184,vert(616,794,'#090f2800','#090d22','#060b21'))
}
function finish() {
  rect(0,0,W,149,vert(0,145,'#050d21','#060e24ed','#080c2200'))
  rect(0,644,W,156,vert(645,800,'#060e2600','#070c1c'))
}
gallery()
portal()
stands()
fixtures()
catenary()
shunter()
deck()
finish()
save('freight_pit')
clip('M82 283H1278V440H82Z',frontSeats)
save('freight_crowd',288,152)
live()
save('freight_voltage',138,282)
