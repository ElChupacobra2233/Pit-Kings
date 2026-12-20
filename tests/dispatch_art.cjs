// The first morning train at Iron Valley. Render the terminal under a 96 px
// header. The portrait view crops x = 0..960, then moves the radio below it.
// node tests/dispatch_art.cjs CutForParts/art/dispatch.png   @napi-rs/canvas 0.1.100
'use strict'
const fs=require('node:fs')
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dest=process.argv[2]
if(!dest?.endsWith('.png'))throw Error('Supply a PNG path for the terminal.')
const W=1360,H=704,X=475,Y=304,TAU=Math.PI*2
const canvas=createCanvas(W*2,H*2), c=canvas.getContext('2d')
c.scale(2,2)
c.lineCap='round'
c.lineJoin='round'
const ink='#060f23',black='#030919',navy='#0b1c32',steel='#42516e',teal='#1c4c59'
const brass='#c17a35',gold='#ffb832',milk='#fff3b9',ice='#80feff'
let seed=61531
function rnd(lo=0,hi=1){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return lo+(hi-lo)*seed/4294967296
}
function layer(draw,opacity=1){
  c.save()
  c.globalAlpha*=opacity
  draw()
  c.restore()
}
function at(x,y,draw,z=1,r=0){
  layer(()=>{c.translate(x,y);c.rotate(r);c.scale(z,z);draw()})
}
function pair(draw){
  draw(false)
  layer(()=>{c.translate(X*2,0);c.scale(-1,1);draw(true)})
}
function clip(d,draw){
  layer(()=>{c.clip(new Path2D(d));draw()})
}
function paint(p,f,s,w=3){
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
}
const path=(d,...a)=>paint(new Path2D('M'+d),...a)
const p=(d,...a)=>path(d+'Z',...a)
const line=(d,f=ink,w=3)=>path(d,null,f,w)
function rect(x,y,w,h,f,s,n=3,r=0){
  const q=new Path2D()
  if(r)q.roundRect(x,y,w,h,r)
  else q.rect(x,y,w,h)
  paint(q,f,s,n)
}
function oval(x,y,rx,ry,...a){
  const q=new Path2D()
  q.ellipse(x,y,rx,ry,0,0,TAU)
  paint(q,...a)
}
const dot=(x,y,r,...a)=>oval(x,y,r,r,...a)
function grad(x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
const vert=(y,v,...a)=>grad(0,y,0,v,a)
const horiz=(x,u,...a)=>grad(x,0,u,0,a)
function halo(x,y,w,h,color,alpha=.5,add=true){
  layer(()=>{
    if(add)c.globalCompositeOperation='screen'
    c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color)
    g.addColorStop(.42,color+'90')
    g.addColorStop(1,color+'00')
    rect(-1,-1,2,2,g)
  },alpha)
}
function lamp(x,y,r,color=ice){
  halo(x,y,r*8,r*5,color,.52)
  dot(x,y,r,color)
  dot(x,y,r*.6,'#fffbe2')
}
function bolt(x,y,r=4){
  dot(x,y+1,r+1.3,ink)
  dot(x,y,r,vert(y-r,y+r,'#9daea9','#505b70','#152339'),ink,1)
  line((x-r*.39)+' '+(y+r*.34)+'l'+r*.8+' '+(-r*.69),ink,r*.35)
}
function wire(d,w=4,hi='#486177'){
  line(d,black,w+3.5)
  line(d,navy,w)
  at(-.4,-w*.21,()=>line(d,hi,w*.23))
}
function scuff(x,y,w,h,n,hi='#f0d78a'){
  for(let i=0;i<n;i++)at(rnd(x,x+w),rnd(y,y+h),()=>{
    p('-8 1L-4-2 0-1 4-3 7-2 2 0 3 1 -4 2 -7 4','#10152982')
    if(i%3===0)line('-7 4L-3 2H1',hi+'80',1)
    if(i%8===0)p('-3 2L-6 21 -2 7','#0c112437')
  },rnd(.33,1.4),rnd(-.18,.26))
}
function sky(){
  // Sunlight through the south windows. The long gaps between posters
  // frame the silhouettes of stacks, water towers and signal ladders.
  rect(0,0,W,H,vert(0,385,'#2f3a71','#ce6564','#ffc978','#745274','#142444'))
  halo(697,100,390,176,'#ffcc68',.52)
  for(let i=0;i<44;i++)at(rnd(0,W),rnd(4,170),()=>{
    p('-80 6L-33 3Q-23-6-13-2Q3-17 24-4L30-2Q41-8 54 0L93 2 23 5',i%2?'#533f6b4a':'#fcbe8e62')
  },rnd(.38,1.7))
  dot(697,69,36,'#ffebb2')
  halo(697,69,124,120,'#ffb45c',.64)
  line('605 98Q677 86 751 95L812 99','#ffe19a7a',3.3)
  line('589 102L690 100 788 104','#fffad583',1.4)
  for(let i=0;i<8;i++)at(rnd(544,650),rnd(30,103),()=>{
    line('-6-3Q-3-4 0 0Q3-4 7-2','#542f55',1.3)
  },rnd(.48,1.25),rnd(-.4,.4))
  for(let depth=0;depth<3;depth++){
    const tin=['#855472','#533f65','#253755'][depth]
    const hi=['#d89170','#916174','#576181'][depth]
    let x=-14
    while(x<W){
      const w=rnd(28,97),y=rnd(98,155)+depth*49
      rect(x,y,w,290,tin)
      if(rnd()>.33)p(x+' '+y+'l'+w*.73+' -18v18',tin)
      if(rnd()>.32){
        const h=rnd(22,69)
        rect(x+9,y-h,10,h,tin)
        rect(x+6,y-h,17,6,tin)
        line((x+18)+' '+(y-h+7)+'v'+(h-5),hi,1.8)
        lamp(x+14,y-h-1,1.1,'#ff7c4b')
        if(rnd()>.44)at(x+10,y-h-1,()=>{
          p('0 0Q6-17 39-21Q58-32 76-30L141-31Q104-28 74-21Q55-12 38-13L7 0',tin+'76')
        })
      }
      for(let wx=x+7;wx<x+w-8;wx+=9)for(let wy=y+10;wy<y+54;wy+=11){
        if(rnd()>.55)rect(wx,wy,4,5,rnd()>.8?'#ffe597':hi)
      }
      x+=w-1
    }
  }
  // Water tank, roof truss and moonlit steel crane.
  at(222,101,()=>{
    for(let x of [-14,14])line(x+' 2v68','#3e3456',4)
    line('-14 42L14 14M-14 14L14 42','#47375a',2.5)
    p('-20-36L0-46 20-36V-2L0 5 -20-2','#373256')
    oval(0,-3,20,4,'#45345a')
    line('-19-34H19M-19-11H19','#976674',2.4)
    line('18-34V-12','#ffb16d',1.3)
  })
  at(811,117,()=>{
    line('0 79V-51M14 79V-42M-20-32L-110-9 66-44 54-48 8-44 0-51 -36-29','#533458',4)
    line('-96-12V19L-92 23 -90 16M-94-12V18M0-51L-76-23','#533458',1.5)
    for(let i=0;i<5;i++)line('0 '+(-30+i*20)+'l14 18m-14 0l14-18','#453355',2.8)
    rect(8,-33,30,21,'#4a3556')
    rect(12,-30,22,7,'#ee9364')
    lamp(1,-53,1.8,'#ff5751')
  })
  rect(0,176,W,174,vert(176,350,'#f8a68900','#ffd1a360','#51487820','#1f2647'))
}
function exterior(){
  // The vaulted glass front, brass sash bars, grilles and cables.
  for(let i=-460;i<=910;i+=65){
    const x=X+i
    line(x+' -24v357','#373052',4.3)
    line((x+2)+' -24v357','#df847860',1.5)
    p(x+' 0l31 0-31 76','#ffe7b52c')
  }
  for(let y of [112,173,234,291]){
    rect(0,y,W,7,'#372d4e')
    rect(0,y,W,1.5,'#f3a378')
  }
  pair(()=>{
    line('35 268Q104-6 479-21','#192341',19)
    line('39 268Q109-4 480-15','#a35c56',3)
    line('90 254Q154 13 479 7','#593653',7)
    const arc=(a,b,d,t)=>a*(1-t)*(1-t)+b*2*t*(1-t)+d*t*t
    const outer=t=>arc(35,104,479,t)+' '+arc(268,-6,-21,t)
    const inner=t=>arc(90,154,479,t)+' '+arc(254,13,7,t)
    for(let i=0;i<12;i++){
      const t=i/12
      line(outer(t)+'L'+inner(t+1/24)+' '+outer(t+1/12),'#322845',4.5)
    }
    line('0 1Q154 152 478 60M73 0Q189 163 348 73L480 23','#30243e',2.6)
    line('2 15Q219 143 479 69','#352945',1.7)
    for(let i=1;i<=4;i++)at(arc(0,154,478,i/5),arc(1,152,60,i/5),()=>{
      line('0 0V21','#342b49',2.6)
      p('-10 23L-6 19H6L10 23V26H-10','#342b49')
      oval(0,26,7,2.8,'#ffbe79')
      halo(0,28,30,23,'#ffbd6b',.55)
    })
  })
  rect(0,274,W,52,vert(274,326,'#22223d','#16233c','#242941'))
  for(let x=10;x<W;x+=56){
    rect(x,285,44,27,'#111c35','#344362',2)
    for(let i=0;i<3;i++)rect(x+5+i*13,290,9,12,rnd()>.45?'#a47257':'#4a5770')
  }
  halo(698,72,170,83,'#ffb535',.43)
  halo(641,201,411,202,'#ff9d51',.21)
}
function track(){
  rect(0,314,W,H-314,vert(312,640,'#655676','#333952','#1a263e','#0d1427'))
  for(let i=-13;i<=24;i++){
    line(X+' 311L'+(X+i*88)+' 700','#11182da8',2.4)
  }
  for(let i=0;i<=14;i++){
    const y=321+i*i*2
    line('0 '+y+'H1360','#0b1632aa',i*.18)
  }
  pair(()=>{
    p('455 314L-557 704H-141L465 314','#131d35')
    for(let i=0;i<15;i++){
      const y=320+i*i*1.8
      const x=X-(y-Y)*2.05
      line((x-(y-Y)*.41)+' '+y+'h'+(y-Y)*.82,'#495571',2+i*.5)
    }
    for(let k of [1.81,2.33]){
      const d=X+' '+Y+'L'+(X-k*400)+' 704'
      line(d,black,9);line(d,'#7b7081',5);line(d,'#ffb770',1.5)
    }
    p('464 314L-136 704H-86L467 314','#b97941')
    line('466 314L-82 704',ink,3)
  })
}
function train(x,y,size,flip=false){
  // An overnight local pulls in across the concourse.
  at(x,y,()=>{
    if(flip)c.scale(-1,1)
    const vx=-Math.abs(X-x)/size,vy=(Y-y)/size
    const side=(a,b,t)=>(a+(vx-a)*t)+' '+(b+(vy-b)*t)
    p('-74-71L'+side(-74,-71,.94)+' '+side(-74,89,.94)+' -74 89',vert(-80,82,'#213c55','#25656c','#101f37'),ink,4)
    for(let i=0;i<12;i++){
      const t=1-1/(1+i*.32),u=1-1/(1+(i+.79)*.32)
      p(side(-74,-56,t)+'L'+side(-74,-56,u)+' '+side(-74,-5,u)+' '+side(-74,-5,t),vert(vy,5,'#ffbe67','#fc7e42','#763f4c'),ink,3*(1-t))
    }
    p('-74 12L'+side(-74,12,.88)+' '+side(-74,26,.88)+' -74 26',brass,ink,1.8)
    p('-91 70L-95-45 -72-72 -46-82H56L93-52 99 37 81 80 45 99H-49',vert(-88,102,'#976353','#18485a','#0b2336'),ink,5)
    p('-70-37L-49-62H54L73-35V4H-67',vert(-58,9,'#ffab5f','#dd6751','#714755'),ink,5)
    line('0-61V4M-62-10H68',ink,6)
    p('-83 21L-11 37 82 14 79 31 0 54 -83 33','#946333',ink,3.4)
    for(let d of [-64,65]){
      dot(d,46,12,'#6c453b',ink,4)
      lamp(d,46,7,'#ffbc70')
    }
    dot(0,36,27,ink,brass,4)
    lamp(0,36,18,'#ff9f61')
    line('-78 73H71',ink,15)
    line('-78 70H71',steel,4)
  },size)
}
function service(){
  train(124,369,1.08,true)
  train(808,376,1)
  // Distant travelers stand on the center platform.
  for(let i=0;i<36;i++){
    const y=rnd(351,519)
    at(X+(y-Y)*rnd(-1.27,1.27),y,()=>{
      const width=rnd(13,22)
      p('-14-45L-11-57 -6-59H7L12-55 15-44 14-22 8-18 7-2H1V-24H-3V-2H-10L-11-19 -16-27','#131f36',ink,2.7)
      rect(-width*.5,-74,width,16,'#192844',ink,2.6,4)
      line('-5-68H4',i%3?'#6698ab':'#c8895c',2.8)
      if(i%4)rect(9,-25,17,19,'#151e39',ink,2,2)
    },(y-Y)*rnd(.0035,.0043))
  }
  rect(0,213,W,510,vert(230,613,'#34183400','#3932524d','#111b384d','#061327af'))
  halo(467,369,343,100,'#e59160',.3)
}
function bronze(y,h){
  return vert(y,y+h,'#fff2a0','#e2a34b','#a9532b','#623237','#bc763e')
}
function litSteel(y,h){
  return vert(y,y+h,'#9cc8cb','#496982','#253c57','#14263e','#2c465a')
}
function enamel(y,h){
  return vert(y,y+h,'#3c8585','#215763','#113747','#0e243b')
}
function post(){
  // Fluted enamel columns brought up from the old south concourse.
  rect(-8,-6,73,719,horiz(0,65,'#10102b','#375064','#142d42','#10273d'),ink,6)
  rect(14,51,33,577,horiz(14,47,'#114554','#287276','#144455','#0c263d'),ink,4,5)
  rect(21,64,9,502,horiz(20,30,'#ab773f','#e4993e','#694130'),ink,2.6,4)
  rect(34,69,5,493,'#207580',ink,2.3,3)
  rect(48,54,12,529,horiz(48,60,'#1a4056','#599aa2','#1b3f4f'),ink,3,5)
  for(let y of [30,176,311,427,551]){
    rect(9,y-6,58,31,litSteel(y-5,30),ink,3.8,4)
    rect(13,y-2,48,7,bronze(y-2,7),ink,1.7,2)
    bolt(20,y+14,4)
    bolt(54,y+14,4)
  }
  scuff(11,203,45,99,13)
  scuff(13,391,44,126,11)
  for(let y of [247,486])at(36,y,()=>{
    p('-23-30L-16-39H14L23-30V30L15 40H-17L-23 31',enamel(-38,78),ink,4)
    p('-16-26L-12-31H11L16-26V25L11 30H-11L-16 25',bronze(-30,61),ink,3)
    rect(-10,-24,20,47,vert(-24,23,'#f89a4a','#ffedaf','#f5803a'),ink,2.8,8)
    line('-8-7H8M-8 10H8M0-24V23','#95532e',2.5)
    halo(0,0,63,89,'#ff8f40',.57)
    bolt(0,-34,2.5)
    bolt(0,34,2.5)
  })
}
function corner(){
  p('-12-14H223L166 18 83 52 67 103 46 124H-12',enamel(-2,126),ink,5)
  p('1-6H188L160 14 67 43 50 93H10',litSteel(-10,111),ink,4.3)
  p('17-3H136L112 14 56 36 41 80 18 86',enamel(2,86),ink,3.4)
  p('19 1H111L91 15 42 31 27 65 19 66',bronze(-1,67),ink,2.8)
  line('27 9H80L36 22 27 41','#683b2b',2.8)
  line('5 105H55L76 46 140 25',brass,3.6)
  p('50 52L72 54 64 86 48 88',bronze(50,40),ink,3)
  for(let [x,y] of [[12,11],[31,77],[67,43],[134,9],[12,104]])bolt(x,y,4.5)
  scuff(48,12,51,20,7)
}
function desk(){
  // Dispatcher's wall, mostly covered by the live radio and controls.
  rect(939,0,421,H,vert(0,472,'#0e2d4845','#06162c93','#061227be','#0a1325f8'))
  rect(943,-4,60,716,horiz(943,1003,'#0b172e','#255161','#1e334b','#161a2e'),ink,5)
  for(let x of [950,965,980]){
    rect(x,0,9,H,horiz(x,x+9,'#1b2b3e','#3e6074','#1b293d'),ink,2)
  }
  rect(991,10,352,42,litSteel(8,45),ink,4,6)
  for(let x of [1010,1262]){
    wire(''+x+' -22V72L'+(x+20)+' 112V246',9)
    wire(''+(x+12)+' -17V53L'+(x+47)+' 112V227',5)
    rect(x-7,32,39,15,bronze(31,18),ink,3,3)
  }
  wire('971 -31Q1155 177 1368-40',7,'#6b5052')
  wire('983 -34Q1168 220 1378-6',4)
  rect(975,92,384,255,enamel(92,257),ink,6,12)
  rect(985,108,359,223,navy,ink,3,6)
  for(let x=1002;x<1322;x+=22){
    rect(x,117,12,204,'#264059',ink,2.7,5)
  }
  rect(954,335,419,39,litSteel(335,40),ink,4,8)
  rect(995,340,321,14,bronze(340,16),ink,2.7,2)
  rect(962,382,393,246,'#173047',ink,4.6,8)
  for(let x=997;x<1310;x+=57)wire(x+' 378q23 46 4 79v114q-31 51 16 115',8)
  rect(954,602,462,124,vert(601,713,'#222b41','#10172c','#070e21'),ink,4.6,9)
  p('1275-13H1377V727H1313L1325 647V100L1292 62',enamel(21,690),ink,4.5)
  rect(1328,24,19,566,horiz(1327,1347,'#121831','#6b584c','#312c41'),ink,3)
  for(let y of [54,352,611]){
    rect(948,y,43,19,litSteel(y,18),ink,3.2,3)
    rect(1314,y,52,28,litSteel(y,27),ink,3.2,3)
    bolt(961,y+7)
    bolt(1336,y+13)
  }
  rect(924,0,446,H,horiz(931,1356,'#03132831','#031328a8','#020f2698','#05142b96'))
}
function rail(y){
  at(0,y,()=>{
    rect(39,-13,873,30,litSteel(-14,34),ink,4,7)
    rect(53,-7,844,14,bronze(-7,13),ink,2.6,4)
    line('59-5H883','#ffde956b',1.6)
    for(let x of [67,339.5,610.5,883]){
      at(x,0,()=>{
        p('-19-8L-13-17H12L18-8V9L12 18H-13L-19 11',enamel(-17,33),ink,3.6)
        dot(0,0,12,litSteel(-11,22),ink,2.3)
        bolt(0,0,6.3)
        line('-11-13H11',brass,2)
      })
    }
    for(let x of [204,475,746]){
      for(let u of [x-69,x+69])rect(u-15,-11,30,20,litSteel(-11,20),ink,3.3,4)
      rect(x-115,20,233,185,'#030b1a96',null,0,12)
      rect(x-109,201,219,5,'#080d1e66',null,0,3)
    }
  })
}
function marbleClock(){
  // At the first post-night shift whistle the clock will read 05:45.
  const cx=475,cy=66
  rect(cx-49,-25,98,64,litSteel(-10,61),ink,4)
  pair(()=>{
    wire('395 -6L433 44',6)
    p('303 45L338 42 448 48 458 108 425 126 383 119 366 105 342 95 325 73',enamel(34,90),ink,5)
    p('304 37L350 40 398 44 451 57 437 78 399 68 334 60',bronze(34,42),ink,4.2)
    line('320 43L392 50 424 59',milk,2.2)
    p('326 63L400 71 438 86 426 93 399 87 349 81',bronze(62,30),ink,3.7)
    p('346 84L395 90 433 98 421 112 376 102',bronze(83,27),ink,3.5)
    p('372 106L423 116 427 125 398 121',litSteel(105,20),ink,2.5)
    scuff(339,47,66,9,11)
    bolt(353,55,3.8)
    lamp(395,112,2.6,ice)
  })
  at(cx,cy,()=>{
    dot(0,3,63,ink,black,4)
    dot(0,0,62,bronze(-62,123),ink,4.2)
    dot(0,0,56,enamel(-56,112),ink,3.5)
    dot(0,0,49,vert(-47,50,'#dca454','#ffebaf','#fff1bc','#d08d4c'),ink,3.8)
    dot(0,0,33,null,'#ae6b3c',1.6)
    dot(0,0,28,null,'#fffbdb',1.4)
    for(let i=0;i<60;i++)at(0,0,()=>{
      if(i%5===0){
        if(i%15===0)p('-4-46H4L2-35 0-31 -2-35',navy)
        else line('0-45V-37','#39283b',3.3)
        if(i%10===0)bolt(0,-55,2.7)
      }else line('0-45V-42','#87513c',1.6)
    },1,i*TAU/60)
    p('7 2L-36 2 -42 0 -36-2 4-2',navy,ink,1.5)
    p('2-6L6 19 3 29 0 19 -3-5',navy,ink,1.4)
    line('-4 7L19-28','#ba3d2f',1.8)
    dot(0,0,6,'#b84c2e',ink,2.7)
    dot(0,-1,2,milk)
    line('-42-32Q-30-52 1-53','#fffabf',2.5)
    halo(-38,-35,47,46,'#ffd27c',.54)
    halo(5,0,91,85,'#ffb63f',.15)
  })
}
function shelf(){
  // Seven physical switches. The game stamps each in 72 × 72 at y = 632.
  rect(0,603,W,112,vert(604,704,'#11213a','#090f21','#050b19'),ink,6)
  p('11 593L28 570 62 561H884L926 570 941 597V665L919 699H41L10 671',litSteel(557,144),ink,6)
  p('19 599L45 571H900L931 594V662L909 687H45L19 664',enamel(571,122),ink,4.8)
  p('30 604L47 581H902L919 599V654L901 677H45L30 660',bronze(584,98),ink,3.6)
  p('36 608L52 587H895L914 602V650L897 670H51L36 655',enamel(580,100),ink,3.7)
  line('80 629H871',ink,15)
  line('84 629H866','#596a6f',6)
  line('85 628H863','#798d91',1.6)
  for(let i=0;i<7;i++)at(139+i*112,632,()=>{
    p('-27-43H24L43-23V20L29 42H-30L-43 23V-23',litSteel(-43,86),ink,3.8)
    p('-23-37H23L38-23V20L25 36H-25L-38 21V-22','#061329',ink,3.2)
    if(i<6){
      p('48-9L57-2 49 5 58 6 67-2 59-9',i===5?gold:'#799598',ink,2.4)
    }else{
      line('-27-40H25L41-24V19L30 40H-30L-42 21V-23Z',gold,3.4)
      p('41-12L71-17 64-4 45-1',bronze(-18,18),ink,2.4)
      p('43 2L62-1 55 10 42 12',bronze(1,13),ink,2.5)
    }
  })
  for(let x of [34,915]){
    for(let y of [594,665])bolt(x,y,6)
  }
  for(let x of [59,892]){
    rect(x-9,605,18,48,litSteel(604,49),ink,3.6,7)
    for(let y of [614,624,635,645])line((x-5)+' '+y+'h10',ink,4.2)
  }
  scuff(76,569,799,17,35)
  rect(122,685,706,11,ink,black,2,4)
  for(let i=0;i<7;i++)rect(137+103*i,688,76,4,'#4a6675')
}
function cabinet(){
  // Darken the picture behind the roster, leaving the sunrise in view.
  rect(0,106,W,512,vert(106,596,'#0a193300','#0a18363a','#05142c48','#040e2378'))
  rect(0,0,W,H,horiz(0,W,'#0b112866','#090c2400','#0c112333','#090d1a84'))
  desk()
  pair(()=>{
    post()
    corner()
  })
  rail(141)
  rail(363)
  marbleClock()
  halo(667,75,259,112,'#ffb343',.28)
  halo(208,76,191,105,'#f07152',.16)
  shelf()
  rect(0,0,W,H,vert(0,704,'#0c11221b','#02091a00','#02091a00','#02091a00','#02091a00','#02091918'))
}
function station(){
  sky()
  exterior()
  track()
  service()
  cabinet()
}
station()
const output=createCanvas(W,H),ctx=output.getContext('2d')
ctx.imageSmoothingQuality='high'
ctx.drawImage(canvas,0,0,W,H)
fs.writeFileSync(dest,output.toBuffer('image/png'))
console.log(dest,fs.statSync(dest).size)
