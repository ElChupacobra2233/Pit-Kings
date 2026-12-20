// Iron Valley • the old transfer hall. All shapes are drawn here, no assets read.
// node tests/foundry_art.cjs build/foundry.png   (@napi-rs/canvas 0.1.100)
'use strict'
const fs = require('node:fs')
const { createCanvas, Path2D } = require('@napi-rs/canvas')
const output = process.argv[2]
if (!output || !output.endsWith('.png')) throw Error('Pass a destination PNG path.')

// The web camera starts at y=33, 79 or 125. Godot can show y=0 on the lift.
// Keep the hot equipment on the banks, away from the pegs and falling pickups.
const N = 960, size = 1440
const art = createCanvas(size * 2, size * 2)
const c = art.getContext('2d')
c.scale(art.width/N, art.height/N)
c.lineCap = 'round'
c.lineJoin = 'round'
const INK = '#061326', BLACK = '#070e20', NAVY = '#102039', SHADOW = '#101c32'
const BLUE = '#294663'
const ICE = '#5dcad6', AMBER = '#ffb24d', CREAM = '#fff3b9'
let seed = 19771104
function random(lo=0, hi=1) {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
  return lo + (hi-lo)*seed/4294967296
}
function layer(draw, alpha=1) {
  c.save()
  c.globalAlpha *= alpha
  draw()
  c.restore()
}
function local(x,y,draw,z=1,angle=0) {
  layer(() => {
    c.translate(x,y)
    c.scale(z,z)
    c.rotate(angle)
    draw()
  })
}
function reflect(draw) {
  layer(() => { c.translate(N,0); c.scale(-1,1); draw() })
}
function paint(p, fill, stroke, width=2) {
  if (fill) { c.fillStyle=fill; c.fill(p) }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p) }
}
const path = (d,...style) => paint(new Path2D(d),...style)
const edge = (d,s,w) => path(d,null,s,w)
const line = (x,y,u,v,s,w) => edge('M'+x+' '+y+'L'+u+' '+v,s,w)
function rect(x,y,w,h,fill,stroke,width=2,r=0) {
  const p = new Path2D()
  if (r) p.roundRect(x,y,w,h,r)
  else p.rect(x,y,w,h)
  paint(p,fill,stroke,width)
}
function oval(x,y,w,h,...style) {
  const p = new Path2D()
  p.ellipse(x,y,w,h,0,0,Math.PI*2)
  paint(p,...style)
}
const circle = (x,y,r,...style) => oval(x,y,r,r,...style)
function gradient(g, stops) {
  stops.forEach((color,i) => g.addColorStop(i/(stops.length-1),color))
  return g
}
const vertical = (top,bottom,...colors) => gradient(c.createLinearGradient(0,top,0,bottom),colors)
const horizontal = (left,right,...colors) => gradient(c.createLinearGradient(left,0,right,0),colors)
function mist(x,y,rx,ry,color,opacity) {
  layer(() => {
    c.translate(x,y)
    c.scale(rx,ry)
    const g = c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color)
    g.addColorStop(.48,color+'76')
    g.addColorStop(1,color+'00')
    rect(-1,-1,2,2,g)
  },opacity)
}
function glow(x,y,rx,ry,color,opacity=.5) {
  layer(() => { c.globalCompositeOperation='screen'; mist(x,y,rx,ry,color,opacity) })
}
function light(x,y,r,color=AMBER) {
  glow(x,y,r*7,r*5,color,.47)
  circle(x,y,r,color)
  oval(x,y-.2,r*.65,r*.46,CREAM)
}
function rail(x,y,w,h,s,weight=1.5) {
  const m = Math.ceil(w/(h*1.3))
  for(let i=0;i<=m;i++) line(x+w*i/m,y,x+w*i/m,y-h,s,weight)
  for(let v of [1,.48]) line(x,y-h*v,x+w,y-h*v,s,weight)
}
function truss(x,y,w,h,count,s,width) {
  for(let i=0;i<count;i++) {
    const u = x+w*i/count, v = x+w*(i+1)/count
    line(u,y,v,y+h,s,width)
    if (i%2) line(u,y+h,v,y,s,width)
    line(u,y,u,y+h,s,width*.65)
  }
  for(const k of [y,y+h]) rect(x,k-width*.6,w,width*1.2,s)
}

function valley() {
  // The twilight ridge is the same one that can be seen above Dispatch.
  rect(0,0,N,N,vertical(0,830,'#133e62','#1b456a','#163656','#10203d','#0b172e'))
  rect(0,0,960,145,vertical(0,144,'#184779','#4695b1','#9dcdd1','#c8af9a'))
  mist(280,63,133,69,'#c1fffc',.8)
  circle(271,62,19,'#dfefd3')
  path('M119 53L251 55 275 58 304 57 363 62H189Z M570 44L635 37H697L755 41 673 44Z','#addadd7a')
  path('M80 122L153 93 163 98 203 73 229 95 261 77 277 89 310 60 353 100 369 90 424 123 459 94 536 79 580 93 654 68 677 90 719 48 751 76 758 70 801 101 847 81 883 116V155H80Z','#345d7c')
  path('M277 89L310 60 336 85 313 72 310 82 303 75 292 83 291 79Z M677 90L719 48 751 76 729 64 725 68 716 56 705 73 700 70Z M184 90L203 73 229 95 204 81 200 86 196 83Z','#81b5c5')
  path('M92 126L137 112 183 118 246 98 269 107 312 85 358 117 412 107 485 68 531 111 553 103 578 109 642 93 664 95 692 71 759 103 801 77 824 104 854 92V144H92Z','#22496b')
  for(let i=0;i<35;i++) {
    const x=random(76,898), y=random(103,136)
    rect(x,y,random(6,33),142-y,'#163556')
    if(i%4) continue
    rect(x+1,y-19,4,23,'#163556')
    rect(x,y-19,6,2,'#355276')
    if(i%8===0) light(x+2,y-21,.95,'#e9885d')
  }
  for(let x=0;x<960;x+=32) {
    rect(x,0,3,145,'#123251')
    rect(x+3,0,1,145,'#b5eafb60')
    for(let y of [39,79,119]) if(random()<.19) {
      rect(x+3,y-36,29,36,random()<.5?'#6eeaff30':'#15325648')
    }
  }
  for(let y of [0,38,78,118,136]) {
    rect(0,y,960,4,'#102c4b')
    rect(0,y,960,1,'#48819e')
  }
  for(let x=50;x<960;x+=172) {
    rect(x-14,-1,28,153,SHADOW)
    rect(x+10,-1,4,150,'#274a64')
    path('M'+(x-45)+' 134l34-37h22l34 37Z',NAVY)
  }
  rect(0,0,960,143,vertical(0,143,'#0b1f45a0','#2c5b8622','#13335577'))
  rect(0,135,960,19,'#0c203d')
  rect(0,134,960,4,'#29516b')
  truss(0,153,960,42,20,'#102747',5)
  rect(0,195,960,8,'#132845')
  rail(0,134,960,12,'#142f4a')
}

// Metalwork beyond the service floor uses low local contrast. Leave enough
// distance haze for a loose claw to remain visible across the entire chute.
function plant() {
  const far = '#143151', dark = '#0d2744'
  for(let i=0;i<17;i++) {
    const x=random(88,850), y=random(355,524)
    local(x,y,()=>{
      let width=random(48,102)
      if(i%3===0) {
        edge('M12 58V-18 Q12-37 31-37H78Q91-37 91-53V-96',far,8)
        rail(-6,-5,width+10,13,far)
      }
      rect(0,0,width,635,far)
      rect(-4,-7,width+8,8,far)
      for(let k=7;k<width-8;k+=9) {
        rect(k,10,5,9,i%3===1?'#a0766442':'#28769745')
      }
    })
  }
  for(const x of [156,756]) {
    local(x,0,()=>{
      rect(0,120,27,840,dark)
      rect(67,120,18,840,dark)
      for(let y=141;y<628;y+=110) edge('M27 '+y+'l40 53-40 57',dark,7)
      rect(24,142,2,471,'#2b6083')
    })
  }
  for(let x of [259,692]) {
    local(x,399+(x>400?-62:32),()=>{
      path('M-46 640V34 Q-46-6 0-10 Q46-6 46 34V640Z',dark)
      rect(-14,-24,29,18,dark)
      rect(-25,-29,50,6,dark)
      rail(-22,-29,44,15,dark)
      edge('M34 57H62Q77 57 77 70V296 M-38 94H-69Q-82 94-82 74V14',dark,10)
      for(let y=47;y<263;y+=66) rect(-51,y,102,7,'#142f4d')
      rail(-58,50,117,16,dark)
      for(let x=-42;x<36;x+=11) rect(x,102,7,11,'#9a77572d')
    })
  }
  truss(0,484,960,19,32,dark,3)
  // Maintenance carts with uprights and air bottles on the far gantry.
  for(const x of [310,601]) local(x,480,()=>{
    rect(-24,-13,48,12,dark)
    for(const xx of [-16,16]) circle(xx,-1,5,dark)
    for(const xx of [-13,-1]) {
      rect(xx,-34,10,24,dark,null,0,5)
      rect(xx+3,-36,4,5,dark)
      rect(xx+1,-28,8,4,'#b18b6741')
    }
    edge('M20-13V-25H28',dark,3)
  },x < 500 ? .8 : 1)
  rail(0,482,960,16,dark,2)
  for(let x of [173,300,600,796]) {
    local(x,484,()=>{
      rect(-6,14,12,470,dark)
      edge('M-53 22L0 57 52 22',dark,7)
      rect(-11,2,22,4,'#57889c')
      glow(0,6,36,18,'#599eb9',.32)
    })
  }
  rect(0,180,960,780,vertical(180,720,'#326a952c','#2768985a','#17355c77','#122747a0'))
  mist(504,360,411,379,'#317ba4',.37)
  mist(363,270,216,120,'#2d7c99',.17)
  mist(626,520,395,82,'#215983',.39)
  glow(480,74,438,257,'#42a5cb',.19)
  // Shafts fall through the dusty clerestory, segmented by the window mullions.
  for(let [x,w,end] of [[205,28,329],[259,58,475],[389,32,411],[608,91,481],[715,27,369],[757,45,453]]) {
    layer(()=>{
      const shift=(end-43)*.37
      path('M'+x+' 43h'+w+'l'+(-shift+9)+' '+(end-43)+'h-'+(w+20)+'Z',
           vertical(43,end,'#94f8ff05','#6bdbff1d','#55caff00'))
    })
  }
  for(let i=0;i<131;i++) {
    const x=random(106,859), y=random(91,462)
    circle(x,y,random(.25,.97),i%2?'#78cddd67':'#87f0ff54')
  }
}

function furnace() {
  // The service stacks catch a little cool light from the windows.
  for(const x of [164,738]) local(x,0,()=>{
    const y=x<500?443:413
    const elbow='M-43 587V541Q-43 520-20 520H7Q25 520 25 501V'+y
    edge(elbow,'#102944',19)
    layer(()=>{ c.translate(5,-4); edge(elbow,'#1e415f',2.3) })
    for(let h of [y+32,490]) rect(12,h,26,6,'#112944')
    rect(12,y-7,26,14,'#0f2644')
    for(let k=15;k<37;k+=5) rect(k,y-5,2,8,'#294966')
    rect(10,y-9,30,4,'#0f2644')
    rect(11,y-10,28,1,'#2e5674')
    // Warm air diffuses sharply near the cap, wider as it rises.
    mist(25,y-20,15,22,'#8eb9c8',.17)
    mist(23,y-36,24,30,'#76cbe0',.09)
    mist(36,y-60,37,38,'#8abfcc',.08)
    rect(-62,570,137,391,'#0e2441')
    rail(-50,570,114,20,'#0d2340',2)
    for(let dx=-30;dx<=54;dx+=11)rect(dx,592,5,12,'#39749447')
  })
  // Two cast ladles behind the shredder. Their reflections feather out
  // under the dark chutes and never share the active surface.
  mist(480,720,390,190,'#6f3e57',.31)
  mist(480,700,229,127,'#de6540',.36)
  for(let x of [389,570]) local(x,700,()=>{
    path('M-63-34H63L49 30 24 48H-28L-51 31Z','#122344')
    path('M-63-34H63L58-12H-59Z',vertical(-34,-12,'#87383588','#86343a00'))
    rect(-65,-34,129,7,'#724452')
    oval(0,-34,65,6,'#db653fa6')
    oval(0,-35,49,3.4,'#ff893bbe')
    glow(0,-32,94,43,'#ef643d',.38)
    edge('M-40-29L-27 31M38-29L24 31','#24324e',6)
    for(let u of [-54,54]) {
      rect(u-7,-62,14,69,'#122343')
      edge('M'+u+' -63v-35h24','#122343',6)
      rect(u+(u<0?4:-7),-48,3,20,'#be573668')
      circle(u,-13,13,'#0b1d39')
      circle(u,-13,7,'#34415b')
    }
  })
  rect(320,582,320,29,'#132946')
  truss(185,584,581,21,20,'#0e223b',4)
  rail(185,582,581,15,'#102949')
  for(let x of [407,552]) local(x,0,()=>{
    path('M-32 594H31L18 611H-15Z','#111e3a')
    rect(-10,609,19,7,'#653d48')
    path('M-7 615H7L5 634 5 649 3 657 9 664H-8L-3 656-6 640Z',
         vertical(615,664,'#bc5136','#f28b50','#ff773c'))
    edge('M-2 618L0 635-1 652 0 661','#ffcd64a3',3.8)
    oval(0,664,19,2.6,'#ffb35d')
    for(let k=0;k<13;k++) {
      const dx=random(-26,26), y=random(651,664)
      line(dx,y,dx*.88,y+random(.8,3),'#ffad54b2',random(.5,1.4))
    }
    glow(0,649,57,76,'#e86942',.43)
  })
  rect(0,535,960,425,vertical(535,838,'#10234300','#14234177','#0a1d3c6d','#0a1936b0'))
  mist(493,812,396,109,'#0c1e38',.77)
  for(let x of [182,779]) glow(x,755,218,102,'#177b89',.28)
}

function bolt(x,y,r=3.4) {
  circle(x,y+1,r+.9,INK)
  circle(x,y,r,vertical(y-r,y+r,'#5f7890','#354c65','#182941'),INK,.8)
  line(x-r*.48,y+r*.25,x+r*.45,y-r*.37,INK,r*.48)
  circle(x-1,y-r*.55,r*.2,'#8191a4')
}
function scars(x,y,w,h,n) {
  for(let i=0;i<n;i++) local(random(x,x+w),random(y,y+h),()=>{
    path('M-3 0L4-2 1 .5H-1L-5 3Z',i%2?'#050e206b':'#0e162941')
    if(i%3===0) edge('M-3 1.7L2-.4','#bfb8a552',.7)
  },random(.36,1.32),random(-.29,.4))
}
function stripes(x,y,w,h) {
  rect(x,y,w,h,'#122139',INK,2)
  layer(()=>{
    c.beginPath(); c.rect(x,y,w,h); c.clip()
    for(let i=x-18;i<x+w;i+=19) {
      const col=vertical(y,y+h,'#e6ac51','#b17936','#73452a')
      path('M'+i+' '+(y+h)+'l'+(h*.72)+'-'+h+'h9l-'+(h*.72)+' '+h+'Z',col)
    }
    scars(x,y,w,h,Math.ceil(w/12))
  })
}
function harness(d,weight=5,tint='#32445e') {
  edge(d,INK,weight+3)
  edge(d,'#142441',weight)
  layer(()=>{ c.translate(-.6,-weight*.21); edge(d,tint,weight*.32) })
}
function conduit(d,w,brass=false) {
  // Nested strokes give the elbows a cylindrical reflection, too.
  const cols = brass ? ['#412c34','#834e34','#895c42','#bf8961'] :
                       ['#12233c','#223956','#324d6b','#537089']
  edge(d,BLACK,w+4)
  edge(d,cols[0],w)
  for (let i=1;i<=3;i++) layer(()=>{
    c.translate(-w*.11*i,-w*.105*i)
    edge(d,cols[i],w*[1,.78,.46,.10][i])
  })
}
function clamp(x,y,w,turn=false) {
  local(x,y,()=>{
    rect(-w/2-3,-5,w+6,12,horizontal(-w/2,w/2,'#1e324c','#526983','#2e4161','#15253d'),BLACK,2,2)
    line(-w/2+1,-3,w*.3,-3,'#688599',1.2)
    rect(-w/2,5,w,5,'#0913238c')
  },1,turn?Math.PI/2:0)
}
function pillar() {
  rect(0,-4,83,970,vertical(0,960,'#0f2140','#061124','#0b1930'),INK,4)
  edge('M16 0V971M42 0V971M63 0V971','#152d4a',6)
  for(let y=-42;y<=960;y+=153) {
    local(0,y,()=>{
      edge('M0 0L71 71 0 153M77-21L0 59 78 152',BLACK,16)
      edge('M0 0L71 71 0 153M77-21L0 59 78 152','#192d49',10)
      edge('M78-23L1 57 78 150','#34506a',1.6)
    })
  }
  rect(66,0,22,960,horizontal(66,88,'#21314e','#1c3551','#0f2038'),BLACK,3)
  line(85,0,85,960,'#345979',1.35)
  rect(0,0,27,960,vertical(0,840,'#1b3657','#152644','#162b43'),INK,3)
  line(23,0,23,956,'#334e6c',2)
  scars(1,2,22,897,65)
  for(let y of [21,122,295,478,683,891]) {
    local(0,y,()=>{
      rect(-6,-5,49,32,vertical(-5,26,'#324e6d','#263c5d','#1a2b47'),BLACK,2.6,3)
      edge('M0-3H39','#547996',1.6)
      for(let x of [13,32]) for(let k of [4,19]) bolt(x,k,3.1)
      rect(59,0,35,24,BLUE,BLACK,2,2)
      for(let x of [66,86]) bolt(x,12)
    })
  }
}
function socket(x,y,z=1) {
  local(x,y,()=>{
    rect(-28,-37,56,74,vertical(-35,37,'#38536e','#273951','#1f2e49'),INK,3,5)
    rect(-23,-31,46,60,NAVY,BLACK,1.6,2)
    for(let yy=-23;yy<4;yy+=6) {
      line(-16,yy,16,yy,BLACK,4.8)
      line(-15,yy+2.5,16,yy+2.5,'#3e5874',1)
    }
    for (let xx of [-23,23]) for(let yy of [-32,32]) bolt(xx,yy,2.1)
    rect(-19,7,14,16,INK,BLUE,1.4,2)
    rect(-16,10,8,9,'#ac6936')
    light(-12,14,2)
    rect(3,5,15,18,INK,BLUE,1.3,1)
    rect(6,7,9,6,'#63758a')
    rect(6,13,9,6,'#354469')
  },z)
}
function cageLamp(x,y,scale) {
  local(x,y,()=>{
    edge('M-33-7V-29L-24-38H-4L0-33V-21',BLACK,7)
    edge('M-32-7V-29L-23-37H-4L0-33V-21',BLUE,3)
    path('M-9-15L-5-25H6L9-15Z','#3d3940',BLACK,2.5)
    path('M-16-11L-11-19H11L17-11Z','#443844',INK,2)
    glow(0,11,85,98,'#fb8634',.39)
    rect(-10,-11,20,34,vertical(-11,23,'#b66a2c','#ffcb6b','#f99a34','#cf6128'),'#3f292a',2,9)
    rect(-5,-9,10,28,CREAM,null,0,5)
    for(let k of [-1,1]) local(0,0,()=>{
      c.scale(k,1)
      edge('M6-12Q11 4 6 18','#6d3c24',2)
      edge('M11-10Q16 6 9 18','#352432',2)
    })
    for(let yy of [-5,11,19]) line(-11,yy,11,yy,'#562d20',2.1)
    line(-6,22,6,22,'#543123',3.1)
    glow(0,1,41,37,'#ff932d',.35)
    path('M-10 23H10L46 151H-37Z',vertical(23,151,'#ff963013','#ff943000'))
  },scale)
}
function platform(x,y,width,h=31) {
  local(x,y,()=>{
    const end=width-8
    path('M0-3H'+end+'l-11 26H0Z',SHADOW,BLACK,2)
    edge('M'+(width-16)+' 16L0 85',BLACK,14)
    edge('M'+(width-16)+' 16L0 85','#233a52',9)
    line(0,80,width-19,14,'#425e74',1.6)
    for(let v of [0,.52]) {
      const y=-h+v*h
      line(5,y,end,y,INK,4.9)
      line(5,y,end,y,'#99622f',2.5)
      line(6,y-1,end-1,y-1,'#d6a05a',1)
    }
    for(let i=0;i<=4;i++) {
      let dx=5+(end-5)*i/4
      line(dx,-h,dx,0,INK,5)
      line(dx,-h,dx,0,'#875832',2.3)
      line(dx-.5,-h,dx-.5,-h*.48,'#d69a4a',1)
    }
    rect(-4,-3,width+5,21,'#21304a',BLACK,3,3)
    rect(-3,-2,width+2,2,'#7994a9')
    stripes(3,2,width-12,11)
    bolt(width-4,8,3)
  })
}
function diverter(x,y) {
  local(x,y,()=>{
    rect(-22,-30,44,60,vertical(-26,30,'#35516d','#192e4b','#172b44'),INK,3,4)
    for(const xx of [-15,15]) for(const yy of [-24,24]) bolt(xx,yy,2.3)
    circle(0,0,16,SHADOW,INK,2)
    circle(0,0,11,BLUE,'#547087',2)
    edge('M0 0L-12-17',INK,9)
    edge('M0 0L-12-17','#8b9698',5)
    edge('M-8-12L-16-24',INK,11)
    edge('M-8-12L-16-24','#ae5833',7)
    edge('M-8-13L-15-24','#e69854',1.7)
    bolt(0,0,5.6)
    for(let xx of [-7,0,7]) line(xx-1,24,xx+1,20,'#8c633f',3)
  })
}
function coolant(right=false) {
  // The paired magnetic injectors are bolted onto these risers in the game.
  harness('M33 309Q54 383 109 344T97 266',4)
  harness('M16 272Q29 423 115 372T85 230',7)
  conduit('M67 378H104Q135 378 135 409V462Q135 493 104 493H85Q66 493 66 512V603',13,true)
  clamp(134,411,13)
  clamp(134,455,13)
  conduit('M-23 408H77Q107 408 107 443V584Q107 608 84 608H44V827',27)
  clamp(45,408,27,true)
  for(let y of [450,562]) clamp(107,y,27)
  clamp(44,732,27)
  harness('M30 641C38 808 134 826 76 642',6)
  harness('M27 641C47 761 112 840 64 641',4,'#815d43')
  conduit('M96 982V889Q96 859 71 859H54Q29 859 29 832V696',25)
  if(right) {
    for(const y of [771,782]) {
      rect(17,y,24,7,horizontal(17,41,'#543033','#a46b3f','#684638','#3d2836'))
    }
  }
  for(let k of [751,822]) clamp(29,k,25)
  clamp(96,889,25)
  socket(55,705,.84)
  platform(-12,641,155,38)
  if(right) diverter(51,469)
  else socket(51,467,.9)
  glow(64,620,86,169,'#2d8fba',.16)
}
function idleCrane(x,y,z) {
  local(x,y,()=>{
    // A two-fall block with an empty C-hook. It cannot be mistaken for the
    // angular cut points on the live machine.
    for(let side of [-1,1]) {
      const dx=side*10
      line(dx,-430,dx,-12,INK,4.8)
      line(dx-1,-430,dx-1,-12,'#3e546d',1.2)
      for(let v=0;v<55;v++)line(dx-1,-12-v*7,dx+1,-14-v*7,'#25415c',1)
    }
    edge('M0 8V33C-1 44-15 44-15 56C-15 78 19 75 18 52L14 48',INK,11)
    edge('M0 8V33C-1 44-15 44-15 56C-15 78 19 75 18 52L14 48','#2a405b',6)
    edge('M-2 28C1 42-21 43-16 61','#57728a',1.4)
    path('M-17-11L-9-21H10L17-12V7L9 18H-9L-17 7Z',
         vertical(-18,18,'#875c34','#624237','#3c3037'),INK,3)
    circle(0,-4,11,'#263b54',INK,2)
    bolt(0,-4,6)
    rect(-7,18,14,9,BLUE,INK,2,2)
    for(let xx of [-7,1,9]) line(xx-3,13,xx+1,7,'#17233b',3.7)
    line(-6,-19,6,-19,'#b17b42',1.4)
  },z)
}
function fan(x,y,z) {
  // Shuttered exhaust, belt drive at the hub.
  local(x,y,()=>{
    const shell=vertical(-64,66,'#4b6b80','#1c334f','#213553','#101d35')
    path('M-42-63H42L64-41V41L43 64H-43L-64 42V-41Z',shell,INK,4)
    path('M-40-58H39L60-38V40L39 59H-39L-60 38V-38Z',NAVY,INK,2)
    circle(0,0,55,INK,'#52657a',3)
    circle(0,0,48,vertical(-52,38,'#1a354f','#2b6887','#478b9f'))
    for(let i=0;i<8;i++)local(0,0,()=>{
      path('M-6-9L-28-36Q-18-47-5-46L7-37 2-9Z',
           vertical(-47,-10,'#274862','#132945','#0c1f36'),INK,1.7)
      edge('M-20-39Q-11-44-5-44L4-36','#568aad',1.8)
    },1,i*Math.PI/4)
    circle(0,0,17,shell,INK,3)
    circle(0,0,12,NAVY,BLACK,2)
    bolt(0,0,7)
    for(let i=0;i<12;i++)local(0,0,()=>bolt(0,-56,2.7),1,i*Math.PI/6)
    for(let xx of [-39,39])for(let yy of [-45,45])bolt(xx,yy,3.4)
    for(let i=-3;i<=3;i++) {
      const dx=Math.sqrt(48*48-i*i*121)
      line(-dx,11*i,dx,11*i,'#0c1a31ac',2.3)
      line(-dx,11*i-1,dx,11*i-1,'#50788a93',.8)
    }
    glow(-10,2,57,57,'#5bbed1',.09)
  },z)
}

function operatorCab() {
  // A little cutter on watch in the bridge, with the same hard hat and
  // eyepieces as the yard worker. Silhouette first, reflected glass last.
  local(-8,143,()=>{
    path('M-7 10H120L140 35 128 108 107 129H0Z',
          vertical(0,130,'#455673','#293857','#16243e'),INK,4)
    path('M-2 18H119L132 34 123 86H1Z',INK)
    path('M-2 23H79L81 80H0Z',vertical(20,80,'#665453','#b0673a','#ef9a40'))
    path('M84 23H118L127 34 118 80H86Z',vertical(25,80,'#553d42','#a95c39','#db873d'))
    for(let xx of [13,28,39,94]) {
      rect(xx,22,4,57,'#47374367')
      rect(xx-1,22,1,57,'#e9944342')
    }
    glow(72,39,70,50,'#ff8d2e',.39)
    rect(20,27,38,4,'#ffbf60',null,0,1.4)
    // The operator is looking at the incoming machine.
    path('M38 82L42 62 49 58 60 58 66 69 79 66 89 76V85Z',SHADOW,INK,2)
    path('M48 62L59 61 63 64 57 69 47 66Z','#7d3834',INK,1.8)
    path('M39 47Q40 35 54 35T69 50L66 57Q54 64 44 57Z',SHADOW,INK,1.8)
    path('M39 45Q39 32 51 32Q63 29 68 43L74 45 73 48H38Z','#835036',INK,2)
    edge('M41 41Q45 30 56 33L64 39','#c9843c',1.8)
    rect(52,31,5,13,'#b47437',INK,1,1)
    rect(50,47,20,8,INK,BLACK,1.2,3)
    rect(56,48,6,5,'#51bec8',null,0,2)
    rect(65,48,4,5,'#57bcc2',null,0,1.6)
    circle(45,50,5,'#35455e',INK,1.8)
    edge('M46 51L50 57H61',INK,1.6)
    path('M69 80L83 70H97L108 62H118L121 80Z',INK)
    line(93,70,100,69,AMBER,2)
    line(80,73,88,73,ICE,2)
    rect(15,66,19,15,'#242039')
    path('M0 23H30L11 77H0Z M32 23H36L20 79H16Z M78 23L52 79H44L67 23Z M104 24H117L92 78H87Z','#ffe6a21b')
    rect(5,84,112,5,'#b97642',INK,1)
    rect(-7,2,125,15,vertical(1,17,'#506880','#24334c','#171f39'),INK,2.5,3)
    rect(8,3,104,2,'#738a96')
    path('M118 2L139 30 148 28V22L129 4Z','#20304a',INK,2)
    for(let i=0;i<5;i++) line(19+9*i,99,22+9*i,94,INK,4)
    for(const x of [18,71,108]) bolt(x,10,2.7)
    light(114,98,2.4)
    glow(82,59,100,69,'#ee913b',.18)
    scars(6,88,92,15,13)
  })
  platform(-5,271,148,30)
  cageLamp(57,332,.77)
}
function hangers() {
  // Two layers of service cables cross between the crane rail and the wall.
  harness('M-6-9C75 136 141 155 222-8',7)
  harness('M12-51C109 174 164 128 235-5',4,'#745141')
  harness('M9 73C30 126 82 155 102 175',5)
  idleCrane(178,204,.91)
  reflect(()=>{
    harness('M26-41C41 67 182 145 253-14',7)
    harness('M36-41C58 85 163 193 262-41',4,'#6f4a42')
    harness('M38-12C132 164 199 114 193 226Q193 285 104 273',4)
    harness('M53-24C121 118 168 141 168 204Q168 261 78 250',7)
    harness('M162 99L163-16',5)
    rect(143,94,40,16,BLUE,INK,2,2)
    rect(149,109,27,37,vertical(108,145,'#385877','#102842'),INK,3,5)
    for(let y of [111,121,133])rect(146,y,31,6,BLUE,INK,2,2)
    rect(157,140,12,13,SHADOW,INK,2,2)
    harness('M163 152V198Q163 222 148 222H117',7)
  })
}
function exhaust() {
  reflect(()=>{
    conduit('M30-24V97Q30 121 55 121H92Q114 121 114 146V177',19)
    for(let yy of [26,92])clamp(30,yy,19)
    clamp(114,158,19)
    rect(12,145,94,43,SHADOW,INK,3,3)
    stripes(19,150,81,12)
    fan(69,222,.91)
    // Old, worn crown stencilled on the pulley casing.
    local(18,264,()=>{
      path('M-9-8L-4-3 0-9 4-3 9-8 7 2H-7Z M-7 4H7V6H-7Z','#ad7740')
      scars(-6,-4,12,6,3)
    },.83,-.17)
    platform(-7,302,149,32)
    cageLamp(81,360,.73)
  })
}
function deepWall() {
  // Service bollards extend through the bottom of the longest camera crop.
  for(let i=0;i<2;i++) {
    const draw=()=>{
      harness('M127 657V739Q127 795 73 796V944',6)
      harness('M116 657V730Q116 782 73 782V944',4)
      cageLamp(78,782,.69)
      platform(-35,929,162,45)
    }
    if(i)reflect(draw)
    else draw()
  }
}
function grade() {
  rect(0,0,960,960,horizontal(0,960,'#040c1e46','#080e1e08','#050d1e00','#07102808','#040b2045'))
  rect(0,510,960,450,vertical(510,960,'#06112500','#0a162d1f','#060e2462'))
  glow(481,303,380,210,'#1068b2',.16)
  // Keep tiny highlights warm through both the desktop and web camera tints.
  for(const [x,y] of [[57,332],[879,360],[78,782],[882,782]]) {
    glow(x,y+3,47,38,'#ff892d',.25)
    glow(x,y+3,12,15,'#ffaf41',.6)
    rect(x-2,y-2,4,9,'#fff8b5de',null,0,1.2)
  }
  line(15,172,39,172,'#ffcf80',2.7)
  glow(32,171,39,15,'#ffb53d',.27)
  glow(54,193,14,8,'#24c5dc',.3)
  line(50,192,52,192,'#84eff7',1.7)
  circle(59,192,.96,'#77daee')
}
function foundry() {
  valley()
  plant()
  furnace()
  hangers()
  pillar()
  reflect(pillar)
  coolant()
  reflect(()=>coolant(true))
  deepWall()
  operatorCab()
  exhaust()
  grade()
}

foundry()
const final = createCanvas(size,size)
const out = final.getContext('2d')
out.imageSmoothingQuality='high'
out.drawImage(art,0,0,size,size)
fs.writeFileSync(output,final.toBuffer('image/png'))
console.log(output,fs.statSync(output).size)
