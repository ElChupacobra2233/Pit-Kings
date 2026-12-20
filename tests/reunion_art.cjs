// The seventh car. An Iron Valley sunrise at the end of the night shift.
// node tests/reunion_art.cjs CutForParts/art     @napi-rs/canvas 0.1.100
// Sunrise plate, two articulated arms, contact and air effects. No fonts or image inputs.
'use strict'
const fs=require('node:fs'),join=require('node:path').join
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dest=process.argv[2]
if(!dest||!fs.statSync(dest).isDirectory())throw Error('Supply the art directory.')
const W=1200,H=500,TAU=2*Math.PI
const image=createCanvas(W*2,H*2), c=image.getContext('2d')
c.scale(2,2)
c.lineCap='round'
c.lineJoin='round'
const ink='#080f23',black='#05081b',navy='#14213f',steel='#44546f',edge='#7b94ac'
const ice='#6af3ff',aqua='#41dee9',gold='#ffb93e',hot='#fff3a2',milk='#fffce7'
const iron='#2a3551', rust='#89372e', sun='#ff9253', fire='#ff5715', peach='#ffbea0'
let seed=77145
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
const p=(d,...a)=>path('M'+d+'Z',...a)
const plate=(d,f,s=ink,w=5)=>p(d,f,s,w)
const l=(d,s=ink,w=3)=>stroke('M'+d,s,w)
const glow=(x,y,w,h,color,amount=.6)=>haze(x,y,w,h,color,amount,true)
const glint=(x,y,r=5,color=milk)=>at(x,y,()=>p('-1 -1L0 -9L1 -1L6 0L1 1L0 9L-1 1L-6 0',color),r/6)
const armor=(y,v)=>vert(y,v,'#ffe88b','#ffc232','#f1811d','#b44024')
const gun=(y,v)=>vert(y,v,'#647090','#384767','#14213b','#091029')
const metal=(y,v)=>vert(y,v,'#f7ffff','#afcacc','#607396','#273452')
const tube=(x,u)=>horiz(x,u,'#1f2844','#697f9f','#d9ecf9','#698197','#242a46')
function bolt(x,y,r=4){
 dot(x,y+r*.32,r+1,ink)
 dot(x,y,r,metal(y-r,y+r),ink,1.4)
 line(x-r*.58,y+r*.25,x+r*.58,y-r*.25,ink,r*.4)
}
function stripe(x,y,w,h,col=ink,n=4,dir=1){
 layer(()=>{
  c.beginPath();c.rect(x,y,w,h);c.clip()
  const pitch=w/n,lean=dir*h*.68
  for(let i=-2;i<n+2;i++){
   const u=x+pitch*i
   p(u+' '+y+'h'+pitch*.5+'l'+lean+' '+h+'h'+(-pitch*.5),col)
  }
 })
}
function cable(d,r=6,col=steel,gloss=edge){
 stroke(d,black,r+4)
 stroke(d,col,r)
 at(0,-r*.2,()=>stroke(d,gloss,r*.24))
}
function save(key,y=0,h=H,w=W,x=0){
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(image,2*x,2*y,2*w,2*h,0,0,w,h)
 const data=canvas.toBuffer('image/png')
 fs.writeFileSync(join(dest,key+'.png'),data)
 console.log(key,data.length)
}
function cross(x,y,u,v,h,n,col,w=3){
 line(x,y,u,v,col,w+1);line(x,y-h,u,v-h,col,w+1)
 const dx=(u-x)/n,dy=(v-y)/n
 for(let j=0;j<n;j++){
  const a=x+dx*j,b=y+dy*j
  line(a,b,a+dx,b+dy-h,col,w)
  line(a,b-h,a+dx,b+dy,col,w)
 }
}
function cloud(x,y,r,fg,lit){
 at(x,y,()=>{
  p('-90 6L-24 0L-14 -6L9 -7L18 -11L34 -9L46 -4L52 -6L76 -4L88 1L144 4L182 9L72 7L37 4',fg)
  p('-80 6L7 1L41 3L91 3L150 6L179 10L62 7L34 5',lit)
  p('-30 10L41 8L24 11L-16 12',lit)
 },r)
}
function hills(){
 rect(-8,-8,W+16,405,vert(-10,302,'#112349','#444179','#bb647e','#ff9767','#ffdc86','#fff6b2'))
 for(let i=0;i<145;i++) {
  let x=rnd(356,W),y=rnd(0,156),r=rnd(.4,1.5)
  dot(x,y,r,i%3?'#fedda091':'#c4eeffe9')
  if(i%17===0)glint(x,y,3)
 }
 haze(542,206,503,249,'#ff9342',.9)
 glow(545,191,314,239,'#ffd372',.97)
 cloud(572,107,.61,'#cb7370b0','#ffe49fa0')
 cloud(789,85,.58,'#81498099','#ffb476e6')
 cloud(438,171,.84,'#ff9a5fa0','#fff9cd9c')
 cloud(641,147,.39,'#f69d5d8b','#fff3c5a6')
 dot(538,204,91,vert(113,269,'#ffffec','#fffad2','#ffe08d'))
 glow(537,190,187,146,'#ffe39d',.7)
 for(let i=0;i<4;i++) {
  let x=[454,572,618,645][i],y=[162,207,178,199][i]
  layer(()=>cloud(x,y,rnd(.22,.53),'#ffb66995','#fff6ccb3'),.75)
 }
 p('328 297L440 196L482 219L536 248L624 206L660 138L705 198L717 188L804 250L909 175L1023 216L1210 151V372H311',vert(171,321,'#cc7985','#ce6957','#ff9f65'))
 p('614 213L660 138L683 170L671 162L681 183L657 162L647 185L645 176L632 198L629 191',peach)
 p('417 239L486 263L518 283L611 230L639 248L673 213L733 250L832 179L940 254L1031 160L1141 204L1210 177V372H416',vert(180,348,'#7f526c','#9e5b69','#dd7760'))
 p('654 231L668 218L683 231L675 229L670 226L661 232L664 226',peach)
 p('374 246L466 262L492 277L537 289L630 260L690 295L735 260L805 300L910 225L1205 286V371H374',vert(210,344,'#6e405b','#74405c','#c95d4b'))
}
function skyline(){
 const far='#76415b',sil='#412746'
 // Iron Valley's water tower, furnace stacks and little cable crane.
 for(let i=0;i<75;i++) {
  const x=rnd(366,1182),h=rnd(12,59)
  rect(x,341-h,rnd(6,34),h,far)
  if(i%3===0)rect(x+4,318-h,4,30,far)
  if(i%2===0)line(x+1,347-h,x+16,347-h,'#ffbb73',2.5)
 }
 at(630,267,()=>{
  for(const x of [-18,18])line(x,0,x*1.25,76,far,5)
  line(-20,39,18,10,far,3);line(-18,10,19,41,far,3)
  rect(-22,-28,44,39,far)
  rect(-26,4,53,5,sil)
  p('-29 -26L0 -43L30 -26',sil)
  line(0,-42,0,-53,sil,2);dot(0,-54,2.5,hot)
  for(let i=-19;i<=19;i+=7)line(i,-22,i,-2,'#f59260',2)
 })
 for(let x of [436,660,698,706,846]){
  let y=rnd(183,236)
  p((x-10)+' 333L'+(x-4)+' '+y+'h9L'+(x+8)+' 330',sil)
  rect(x-7,y,14,5,sil)
  rect(x-5,y+9,10,6,'#b4615a')
  for(let k=0;k<9;k++)oval(x+k*5,y-6-k*2.3,4+k*.9,4+k*.65,'#92576540')
 }
 at(469,170,()=>{
  rect(-7,-9,14,198,sil);rect(-14,-8,32,17,sil)
  rect(-9,-4,23,7,peach)
  line(0,0,5,-41,sil,3)
  line(5,-40,50,-7,sil,1.3)
  line(-37,-15,5,-41,sil,1.8)
  for(let i=0;i<15;i++)line(-10,14+i*11,9,12+i*11,sil,2)
  cross(-36,-7,64,-7,8,10,sil,1.4)
  line(52,-7,52,15,sil,2);oval(52,17,4,5,sil)
 },.55,-.215)
 haze(540,281,207,96,'#ff9955',.76)
 cross(340,319,964,264,17,33,sil,2)
 for(let i=0;i<8;i++){
  let x=370+i*78,y=309-i*7
  line(x-3,y,x-8,357,sil,4);line(x+3,y,x+10,357,sil,4)
  for(let j=0;j<7;j++)dot(x+11*j,y-11,1.5,hot)
 }
 p('331 330L1200 274V392H331',vert(314,382,'#2c213f','#291f39'))
 for(let x=404;x<1184;x+=24){
  let y=327-(x-404)*.065
  rect(x,y-5,8,39,sil);rect(x,y,6,2,gold)
  line(x-12,y+2,x+21,y-1,ink,2)
 }
 glow(540,258,228,210,'#ff8332',.64)
}
function platform(){
 rect(0,339,W,162,vert(338,502,'#b35447','#753648','#2c223f','#131528'))
 for(let i=0;i<9;i++){
  const y=342+2.12*i*i
  line(0,y,1200,y,ink,1+i*.43)
  line(0,y+1.6,1200,y+1.6,'#ffb35e88',1)
 }
 for(let i=-8;i<=8;i++){
  const x=548+i*121
  line(551+i*6,326,x,500,'#170f29',2)
 }
 haze(536,372,157,189,'#ffb54f',.68)
 for(let i=0;i<156;i++){
  let y=rnd(341,500),x=538+rnd(-1,1)*(22+(y-340)*.33)
  oval(x,y,rnd(4,37),rnd(.27,1.4),i%4?'#ffd57553':'#ffec9e72')
 }
 for(const x of [292,425,695,920]){
  const u=543+(x-543)*.13
  p(u+' 334L'+(u+7)+' 334L'+(x+46)+' 508H'+x,navy,black,3)
  p((u+2)+' 334H'+(u+6)+'L'+(x+36)+' 504H'+(x+4),vert(332,502,'#f7ad50','#e27544','#613f4e','#31304a'))
  line(u+3,335,x+5,501,'#ffd177',2)
  line(u+7,335,x+38,502,steel,2)
 }
 // The edge of a wet platform catches the first streak of sunlight.
 p('520 502L651 340H1200V502',vert(340,502,'#a95149','#482742','#171a32'),ink,4)
 for(let i=0;i<20;i++){
  let y=339+i*i*.5
  line(650-(y-339)*.8,y,1200,y,ink,1.7)
  line(650-(y-339)*.8,y+2,1200,y+2,'#ffbf9570',1.2)
 }
 p('486 501L641 336H661L536 501',armor(337,499),ink,3)
 for(let i=0;i<10;i++){
  let y=339+Math.pow(i,1.7)*3.7
  let x=643-(y-335)*.956
  line(x,y,x+20+.14*(y-335),y,ink,2+i*.9)
 }
 line(642,334,491,500,'#ffe589',3)
 glow(534,344,112,56,'#ffb038',.8)
}
// The terminal's winged enamel clock has advanced from 05:45 to six.
function arrivalClock(x,y,z){
 at(x,y,()=>{
  rect(-39,-114,78,99,gun(-82,-28),ink,5,7)
  for(let flip of [-1,1])layer(()=>{
   c.scale(flip,1)
   cable('M-93 -102L-41 -18',5)
   plate('-173 -34L-35 -15L-33 36L-68 57L-110 49L-138 25L-160 5',gun(-25,64))
   plate('-175 -37L-86 -31L-36 -18L-49 7L-93 -3L-145 -10',armor(-34,-6),ink,4)
   l('-160 -31L-88 -23L-51 -16',milk,2.6)
   plate('-148 -2L-84 6L-49 18L-60 28L-126 15',armor(-4,29),ink,3.5)
   plate('-125 21L-66 32L-56 42L-103 38',armor(18,39),ink,3)
   bolt(-120,-22,4)
   dot(-76,45,3.6,ice)
  })
  dot(0,3,64,ink,black,4);dot(0,0,62,armor(-62,65),ink,5)
  dot(0,0,55,gun(-56,56),ink,4)
  dot(0,0,48,vert(-48,45,'#dd9040','#ffce69','#fff6ac','#ffce70','#ef8d4c'),ink,3)
  dot(0,0,30,null,'#9e4832',1.8)
  for(let i=0;i<60;i++)at(0,0,()=>{
   if(i%5===0) {
    p('-4 -45H4L2 -34L0 -31L-2 -34',navy)
    if(i%10===0)bolt(0,-55,2.8)
   }else line(0,-45,0,-42,'#9f4c2a',1.4)
  },1,i*TAU/60)
  plate('0 -43L3 -29L2 5L6 21L0 31L-6 20L-2 4L-3 -28','#492540',ink,1.6)
  dot(0,0,7,fire,ink,3)
  glow(0,0,119,116,'#ffab3b',.34)
  glint(-45,37,6)
 },z)
}
function link(x,y,z=1,r=0,bright=false){
 at(x,y,()=>{
  rect(-8,-16,16,32,null,black,11,8)
  rect(-8,-16,16,32,null,bright?steel:iron,5,8)
  l('-6 -14Q-9 -11 -8 -2M4 14L8 10',bright?hot:edge,1.8)
 },z,r)
}
function chain(x,y,u,v,height,z=1){
 const count=Math.max(2,Math.round(Math.hypot(u-x,v-y)/(23*z)))
 const point=t=>[x+(u-x)*t,y+(v-y)*t+height*t*(1-t)*4]
 for(let i=0;i<=count;i++){
  const [a,b]=point(i/count),[d,e]=point((i+.003)/count)
  let angle=Math.atan2(d-a,b-e)
  if(i%2){
   at(a,b,()=>{
    line(0,-16,0,16,black,13)
    line(0,-15,0,15,steel,6)
    line(-2,-13,-2,7,edge,1.5)
   },z,angle)
  }else link(a,b,z,angle)
 }
}
function bulb(x,y,z=1,col=gold){
 at(x,y,()=>{
  rect(-4,-7,8,10,gun(-6,3),ink,2,1)
  oval(0,4,5,7,col,ink,1.4)
  oval(-1,3,2.7,4,milk)
  glow(0,5,26,32,col,.67)
 },z)
}
function festoon(x,y,u,v,h,n,col){
 const pos=t=>[x+(u-x)*t,y+(v-y)*t+4*t*(1-t)*h]
 l(x+' '+y+'Q'+((x+u)/2)+' '+((y+v)/2+2*h)+' '+u+' '+v,ink,3.8)
 for(let i=0;i<n;i++){
  const [a,b]=pos((i+.5)/n)
  bulb(a,b,.62+.09*(i%3),col)
 }
}
function canopy(){
 // The iron train shed is open over the mountains and glazed over the platform.
 p('531 -9H1210V338L1102 332L1089 179L802 81Z','#17203a7c')
 clip('M542 0H1200V178L1094 212L814 101Z',()=>{
  for(let x=715;x<1440;x+=58)line(547,6,x,196,'#1e264689',3)
 })
 for(let x=922;x<1312;x+=82){
  rect(x,8,14,318,iron,ink,4)
  rect(x,23,2,286,'#d98565')
  line(x+9,219,x+88,134,ink,4);line(x+9,135,x+88,219,ink,4)
  rect(x+1,189,83,13,iron,ink,3)
 }
 cable('M641 13Q936 153 1189 40',5,iron,edge)
 for(let j=0;j<3;j++) {
  const y=-20+j*41
  cross(544,y,1220,y+157,18,19,'#291e34',2.6)
  line(541,y+3,1210,y+158,'#da8c60',1.6)
 }
 p('514 -30H1204V82L1028 55L886 41L652 11',navy,black,8)
 for(let i=0;i<12;i++){
  line(664+i*48,-9,679+i*49,6+i*6.3,ink,8)
  line(686+i*48,-2,695+i*49,4+i*6.3,'#49647c',2.2)
 }
 // Curved struts around the dispatch clock.
 const arc=t=>[294+664*t,118-370*t+388*t*t]
 for(let i=0;i<19;i++){
  const [x,y]=arc(i/19),[u,v]=arc((i+1)/19)
  line(x,y,u,v-32,ink,5)
  line(x,y-32,u,v,iron,4)
  line(x,y,u,v,ink,9)
  line(x,y-2,u,v-2,steel,3)
  line(x,y+4,u,v+4,'#ffb05f',1.3)
  line(x,y-32,u,v-32,ink,8)
  bolt(x,y,2.6)
 }
 p('845 5L1044 82L1196 330L1210 112L981 26',iron,ink,8)
 p('944 40L1098 96L1185 208L1178 281L1089 137L1030 85',navy,ink,4)
 line(1082,105,1204,304,'#aa694f',4)
 rect(1151,90,51,226,gun(85,288),ink,8,5)
 rect(1162,89,18,198,tube(1164,1180),ink,3)
 chain(968,-21,1210,109,34,.82)
 chain(1105,-16,1210,82,43,.74)
 festoon(367,5,741,8,71,10,gold)
 festoon(773,32,1197,11,67,13,aqua)
 festoon(800,21,1158,105,55,10,gold)
 arrivalClock(774,48,.61)
 glow(528,123,233,128,'#ff9f5c',.38)
}
function steam(x,y,z,tone,alpha=.42){
 at(x,y,()=>{
  for(let j=0;j<14;j++) {
   const t=j/14,xx=25*Math.sin(t*6.4)-61*t,yy=-t*143
   glow(xx,yy,(9+23*t),(11+23*t),tone,alpha*(1-t*.83))
   layer(()=>oval(xx+rnd(-9,9),yy,5+t*21,7+t*19,tone),alpha*.24*(1-t))
  }
 },z)
}
function tiredHands(x,y,z,style){
 at(x,y,()=>{
  const shell='#33213a',trim='#7d3c46'
  if(style!==1){
   l('-28 60L-53 30L-48 -17',shell,15)
   oval(-48,-19,12,14,shell)
   for(let k=0;k<3;k++)line(-55+6*k,-23,-61+9*k,-33-2*k,shell,4)
  }else{
   l('-20 45L-39 52L-28 23',shell,15)
  }
  rect(-42,27,84,91,shell,null,0,18)
  rect(-31,-20,62,55,shell,null,0,18)
  rect(-39,-22,78,13,shell,null,0,5)
  p('-28 -20L-21 -37H18L29 -26L30 -18',shell)
  rect(-13,-38,25,15,trim,shell,3,4)
  if(style===0){
   for(let u of [-12,12])l((u-6)+' 5q5 -12 12 -2',ice,4)
  }else if(style===2){
   oval(0,0,14,12,trim,shell,3)
   dot(0,0,8,ice)
   dot(2,-1,4,shell)
   dot(-3,-4,2,milk)
  }else dot(0,2,6,ice)
  l('-23 17L-9 24L12 24L19 19',trim,3.5)
  rect(-19,44,37,6,'#e97c56')
  glow(0,3,45,23,aqua,.44)
 },z,-.13)
}
function stowage(){
 // The retracted shutters leave a crossing behind the porter.
 clip('M-7 28L383 85L374 395L-11 447Z',()=>{
  rect(-10,34,407,394,vert(51,419,'#12132b','#352342','#8b4440','#6b303b','#321e38'))
  for(let x=22;x<420;x+=24)line(x,42,x-7,428,'#1a142a7a',5)
  p('-8 62L386 90L325 153L-7 110',iron,ink,5)
  for(let x=17;x<408;x+=53)line(x,53,x-50,146,ink,9)
  line(0,125,350,152,ink,14)
  line(0,125,350,152,'#9a5046',3)
  p('-30 147L311 161L303 335L-16 394',vert(143,315,'#fe9c50','#ffde83','#c0634a','#713c40'),ink,5)
  for(let x=0;x<338;x+=33){
   line(x,130,x-3,357,'#76334294',3)
   rect(x+3,154,9,138,'#fe8a5121')
  }
  for(let x of [54,156,255]){
   const y=117+x*.083
   rect(x-27,y-5,54,14,ink,black,2,4)
   rect(x-22,y+1,44,5,hot)
   glow(x,y+4,62,33,gold,.8)
   p((x-20)+' '+(y+6)+'h39l70 220h-190','#ffe48d26')
  }
  haze(77,208,145,104,'#ffb560',.82)
  for(let j=0;j<8;j++)tiredHands(14+j*43,rnd(201,247),rnd(.45,.62),1)
  haze(82,247,172,109,'#ff885a',.6)
  tiredHands(88,177,.78,2)
  tiredHands(77,260,1.1,0)
  p('-20 329L292 283L383 398L-14 436',gun(284,444),ink,5)
  for(let i=0;i<6;i++)line(-11,341+15*i,364,295+22*i,ink,4)
  haze(54,334,127,100,'#e67751',.45)
  for(let j=0;j<48;j++)dot(rnd(5,324),rnd(133,396),rnd(.4,1.8),j%2?hot:'#ffb565')
  cable('M32 71Q70 170 175 94',5)
  cable('M12 75Q81 145 160 84',4)
 })
}
function tire(x,y,z){
 at(x,y,()=>{
  dot(0,0,66,black,ink,5);dot(0,0,57,gun(-69,56),black,4)
  dot(0,0,46,navy,ink,5)
  for(let k=0;k<8;k++)at(0,0,()=>{
   plate('-5 -17L-9 -42L6 -42L4 -13',steel,ink,3)
   bolt(-1,-36,3.2)
  },1,k*TAU/8)
  dot(0,0,21,metal(-20,24),ink,4)
  dot(0,0,13,gun(-14,12),ink,3)
  bolt(0,0,5)
 },z)
}
function safetyLamp(x,y,z,col=gold){
 at(x,y,()=>{
  rect(-16,-38,32,76,gun(-38,39),ink,4,10)
  rect(-11,-31,22,60,ink,black,1.4,11)
  rect(-8,-26,16,51,col,null,0,8)
  rect(-4,-23,6,46,milk,null,0,3)
  for(const j of [-16,0,16])line(-13,j,13,j,ink,3.4)
  glow(0,0,47,79,col,.62)
  bolt(0,-33,3);bolt(0,33,3)
 },z)
}
function car(){
 plate('-54 -40L348 -9L430 16L450 62L449 353L424 392L375 412L306 459L-63 567',gun(-20,440),black,8)
 // Vertical handrail and the exposed rear of the carriage.
 plate('381 7L435 19L455 46L454 369L430 396L396 396',vert(0,430,'#233051','#132449','#143348','#18203c'),ink,7)
 l('441 34L451 52V337',peach,3)
 for(let y=60;y<360;y+=31)rect(422,y,30,13,'#27445a',ink,3,2)
 plate('364 51L406 74L392 380L345 400',iron,ink,7)
 plate('391 77L420 91L414 375L382 394',vert(87,380,'#597c8c','#254557','#15223b'),ink,5)
 l('396 88L409 95L401 365L388 374',edge,3)
 cable('M422 126Q441 120 439 147L436 273Q435 300 412 298',9,'#b36b3a',hot)
 plate('403 60L441 63L455 75L447 108L397 107',gun(64,108),ink,4)
 dot(428,85,16,'#70273b',ink,4)
 dot(428,85,10,'#ff5b27')
 dot(425,81,4,hot);glow(428,85,47,39,'#ff5829',.7)
 for(let x of [33,262,371])tire(x,510-x*.19,1.24-x*.00147)
 plate('-22 411L416 348L426 380L412 416L-10 501',gun(381,489),ink,5)
 l('-20 452L410 383',steel,7)
 for(let i=0;i<14;i++) {
  let x=7+i*29
  bolt(x,479-x*.18,5)
 }
 stowage()
 plate('-12 400L362 365L411 382L385 398L-11 453',armor(367,461),ink,7)
 p('-2 413L365 371L392 383L4 431','#ffca56')
 for(let x=5;x<375;x+=36){
  let y=419-x*.121
  p(x+' '+y+'l17 -2l-19 21l-16 2',ink)
 }
 // A wide yellow door frame cut from the same stock as Patch's lift.
 plate('-18 24L58 30L46 80L34 390L5 406L-21 407',gun(21,451),black,7)
 plate('-5 64L38 60L24 397L-11 406',horiz(-7,39,'#ca561c','#ffc645','#dc681e','#5d1d20'),ink,4)
 l('11 77L30 83L18 387',hot,3)
 plate('306 42L420 58L415 118L384 149L380 323L407 337L404 381L345 377L351 128L314 103',horiz(337,397,'#a1371b','#ff8918','#ffbe32','#ffe881','#dc4811'),ink,6)
 p('324 66L392 79L370 133L365 329L396 353L391 375L351 369L355 128L336 103','#914022')
 l('413 91L411 116L381 147L376 321L405 340',hot,3)
 rect(360,142,12,181,iron,ink,3,4)
 for(let i=0;i<9;i++)line(361,153+i*18,370,148+i*18,edge,2.5)
 safetyLamp(404,171,.86)
 safetyLamp(15,184,1.16,aqua)
 plate('-30 -41L351 -2L422 21L421 85L383 111L330 97L301 82L-18 52',horiz(-12,420,'#183850','#25435d','#28425d','#101e34'),black,7)
 plate('-29 -12L338 22L400 39L404 75L355 86L-14 43',vert(-20,76,'#617c91','#20465c','#183047'),ink,4)
 l('-6 -6L333 31L387 45','#82b3b1',3)
 for(let i=0;i<12;i++) {
  let x=i*33,y=7+i*3.4
  plate(x+' '+y+'l24 3l-3 22l-22 -3',i%3?'#21384d':'#36536b',ink,3)
  bolt(x+10,y+12,3.3)
 }
 cable('M-13 12L345 53Q383 57 408 74',9,'#637083','#9db7be')
 plate('-14 23L362 64L428 80L404 102L349 106L315 90L-14 64',vert(31,104,'#ffdf7e','#ff9918','#90351f'),ink,6)
 l('-9 30L352 70L399 83',hot,3)
 for(let i=0;i<13;i++){
  let x=i*29,y=35+x*.104
  p(x+' '+y+'l13 2l-14 20l-13 -2',ink)
 }
 line(4,63,317,92,ink,6)
 line(36,69,307,95,'#b76d42',3)
 // Seven lit fare lamps, one per returning crew.
 for(let i=0;i<7;i++){
  const x=81+i*35,y=67+i*3.77
  dot(x,y,8,steel,ink,3)
  dot(x,y,5,gold)
  dot(x,y,2.8,milk)
  glow(x,y,24,24,gold,.82)
 }
 chain(33,-21,135,-14,57,.76)
 chain(306,-22,430,29,46,.72)
}
function nick(x,y,z=1,turn=0){
 at(x,y,()=>{
  p('-8 2L-4 -3L1 -2L4 -4L11 -5L6 -1L8 1L0 2L-3 0L-7 5','#734033')
  p('-5 0L-3 -3L3 -1L1 1',steel)
  l('-5 4L-3 1L1 3L7 2','#ffeaa3',1.6)
  dot(-10,-3,1.4,'#965232')
 },z,turn)
}
function pinion(x,y,r=24,col=ice){
 at(x,y,()=>{
  dot(0,0,25,gun(-24,24),ink,5)
  dot(0,0,19,metal(-22,19),ink,3)
  dot(0,0,14,navy,ink,2.8)
  dot(0,0,9,col)
  dot(-2,-3,3.3,milk)
  glow(1,1,23,18,col,.38)
 },r/25)
}
function portBadge(){
 plate('-37 -69L-18 -73L17 -67L77 -77L107 -82L101 -68L91 -63L87 -55L69 -54L52 -47L3 -47L-12 -50L-19 -58L-31 -60',armor(-86,-52),ink,3.5)
 l('-30 -66L6 -61M69 -67L101 -78',milk,2)
 l('77 -60L92 -65M-15 -58L6 -54',ink,2.4)
 plate('8 -81L23 -90L45 -93L66 -87L70 -60L65 -48L49 -38L32 -39L20 -43L11 -55',armor(-87,-45),ink,4)
 plate('14 -78L25 -85L46 -87L60 -83L65 -61L59 -51L48 -45L32 -44L22 -50',gun(-81,-43),ink,3)
 // Scratched number plate from the cap seen in the lift.
 p('23 -76L37 -78L39 -74L42 -79L56 -80L57 -72L47 -51L36 -50L46 -70L25 -68',milk)
 p('40 -60L50 -65L48 -62L54 -61L41 -56',steel)
 l('16 -78L31 -86L41 -87',milk,2.3)
}
function porterEye(){
 at(39,8,()=>{
  oval(-6,0,65,66,gun(-65,69),ink,6.7)
  oval(0,0,61,65,metal(-63,64),ink,4.1)
  oval(1,0,55,57,navy,ink,3.9)
  l('47 -38Q57 -23 58 -7M-50 34Q-41 50 -22 56',ink,10)
  l('47 -38Q57 -23 58 -7M-50 34Q-41 50 -22 56',gold,4)
  for(let [x,y] of [[-51,-25],[-32,-50],[-3,59],[37,45]])bolt(x,y,3.9)
  oval(1,0,49,53,vert(-50,53,'#36829c','#154d7e','#05a5d6','#07406d'),ink,3)
  oval(4,0,44,48,vert(-46,45,'#0b617f','#00a7db','#19edf5','#06c7fc'),ice,2.7)
  oval(9,2,39,44,vert(-41,39,'#0a3067','#0084ab','#66f9ff','#4caee6'),'#0d4368',2.5)
  oval(17,6,27,33,'#061936','#06375b',4)
  oval(20,10,22,25,'#030d25')
  p('-31 -14Q-16 -54 25 -38Q13 -40 -4 -29L-10 -30L-18 -18','#adfafe')
  p('26 -36Q41 -30 44 -10L38 -17L36 -14L30 -20',ice)
  p('-31 15Q-7 44 30 33Q-2 60 -31 15','#bafefb')
  oval(7,-10,16,16.8,'#dcffff')
  dot(12,-16,10,milk)
  dot(32,1,5.2,'#86f6ff')
  dot(2,24,4.6,'#70e5e6')
  dot(27,33,2.9,milk)
  glint(-27,-30,8,milk)
  glow(-8,0,78,79,'#0bdeff',.23)
  l('24 -61L39 -55L46 -49',milk,4)
 },1,-.08)
}
function porterCab(){
 // Service handle, bent antennae and the surviving ear cup.
 cable('M-77 -55L-112 -97L-124 -98L-150 -88',8,'#597486','#c7eefe')
 l('-87 -63L-83 -77M-94 -71L-89 -83',ink,5)
 dot(-150,-88,9,fire,ink,4);dot(-153,-90,3,hot)
 glow(-150,-88,18,15,fire,.71)
 cable('M34 -79L66 -126L97 -132',7,'#879aa1',milk)
 l('52 -112L63 -106M47 -102L58 -98',ink,5)
 l('85 -129L100 -132',ink,13);l('86 -131L98 -134',gold,4)
 cable('M-75 -46L-107 -40L-120 -21L-115 22L-90 49L-63 42',10,'#637788','#cde3df')
 plate('-83 -59L-62 -71L17 -76L75 -64L100 -40L109 -4L102 45L77 71L22 86L-25 80L-81 61L-102 32L-103 -17',armor(-74,88),ink,7)
 p('-96 4L-52 -66L8 -63L-9 -47L-24 -26L-18 33L8 75L-42 67L-76 55','#bd501c')
 plate('-55 -19L-11 -28L-15 5L-9 29L-57 23',navy,ink,4)
 for(let j=0;j<3;j++){
  line(-44,-10+j*11,-22,-13+j*12,edge,5.5)
  line(-43,-11+j*11,-26,-13+j*12,'#c1e0d1',1.7)
 }
 plate('-61 -8L-54 27L-30 34L-17 31L-7 54L22 70L77 56L60 73L32 86L2 88L-39 77L-69 55L-80 20',armor(22,83),ink,4.7)
 p('-69 26L-39 47L-19 61L-7 81L-35 72L-61 56','#b34024')
 l('-38 39Q-25 63 8 67M-35 41L-43 41',ink,5)
 l('-31 54L-22 60',hot,2.2)
 nick(-50,56,.83,.26)
 nick(-16,73,.71,-.19)
 plate('-103 -23L-81 -40L-57 -30L-53 13L-61 45L-78 58L-102 41L-108 16',gun(-35,48),ink,5)
 l('-95 -24L-84 -31L-66 -27',gold,3.3)
 oval(-83,11,20,28,metal(-12,39),ink,4.5)
 oval(-82,13,13,19,navy,ink,3.4)
 l('-82 4L-81 20',gold,4.3)
 line(-103,-13,-102,20,ice,2.6)
 plate('-98 -35L-97 -59L-80 -87L-54 -98L-39 -94L-24 -103L23 -107L41 -103L59 -105L70 -91L91 -83L105 -59L92 -29L42 -32L-12 -28L-65 -12',armor(-103,-34),ink,6)
 p('-93 -59L-78 -83L-54 -94L-35 -89L-61 -83L-81 -63',hot)
 p('-43 -92L-29 -85L-42 -72L-16 -70L-18 -92L-4 -98L-26 -100','#ea801c')
 p('-52 -89L-40 -86L-47 -78L-31 -87L-46 -94','#8c3026')
 p('39 -100L58 -101L69 -88L87 -80L97 -65L86 -71L59 -88',milk)
 nick(-7,-98,.9,.21)
 nick(-73,-68,.83,-.36)
 plate('-91 -32L-87 -54Q-12 -77 58 -70L96 -56L95 -31L57 -27Q-7 -36 -75 -20',gun(-70,-24),ink,4.5)
 l('-84 -50Q-58 -61 -25 -62M77 -65L96 -54',gold,3.6)
 porterEye()
 // The leather lip shades the lens and picks up the first direct sunlight.
 plate('-80 -34Q-2 -70 84 -60L116 -48L120 -38L106 -34Q27 -52 -62 -15L-89 -22',gun(-64,-19),ink,4.6)
 p('-70 -33Q8 -66 75 -56Q18 -56 -44 -34','#89adb9')
 l('-62 -24Q28 -56 86 -43M94 -42L110 -39',gold,3.6)
 p('65 -57L63 -47L69 -44L65 -38L73 -44L68 -48L69 -57',ink)
 bolt(-74,-31,4.5)
 portBadge()
 l('-90 -63L-75 -84L-55 -91',ice,2)
 l('68 -90L90 -80L102 -61',hot,3)
 l('100 -53L113 -47L116 -40',milk,2.7)
}
function porterBody(){
 // Salvaged prizefighter shoulder, rail service jacket and a red signal scarf.
 cable('M164 320C56 283 49 419 111 454L149 439',15,steel,'#afbfcf')
 cable('M157 325Q65 323 107 421',9,'#9e451d','#ffb62a')
 plate('271 296L323 292L375 308L390 358L359 413L275 426',armor(290,388),ink,7)
 p('313 298L363 310L378 331L344 319L296 314',hot)
 l('340 346L364 328M344 357L368 340',ink,6)
 plate('117 504L108 411L144 331L212 307L322 305L371 354L377 463L358 534',gun(308,495),ink,7)
 plate('180 303L191 278L283 271L321 310L312 335L236 355L185 328',gun(274,329),ink,6)
 l('212 293L253 303L282 300M208 304L251 314L297 310',ink,5)
 plate('171 308L217 358L287 380L359 320L376 360L355 443L313 491L203 468L144 369',gun(337,486),ink,5)
 p('191 338L279 370L350 325L328 378L280 399L224 374',iron)
 plate('177 304L207 313L252 332L302 305L329 306L323 324L272 359L249 364L217 354L167 313',vert(295,369,'#ffc344','#ff6621','#d32621','#5e1d36'),ink,5)
 p('182 315L252 341L305 316L286 334L252 351L218 342','#ff9446')
 plate('171 393L201 373L249 395L290 401L331 373L351 387L369 418L349 454L313 484L199 472',gun(382,470),ink,5)
 l('283 422L342 388L351 403M238 415L202 391L189 401',edge,5)
 plate('224 389L285 391L308 407L284 431L238 435L217 413',ink,black,4)
 p('229 398H284L293 404L274 414H241',ice)
 glow(260,403,64,26,aqua,.55)
 plate('116 368L167 346L238 390L301 420L315 482L269 501L177 465L127 444',gun(357,494),ink,7)
 for(let k=0;k<3;k++){
  let x=157+k*24
  line(x,380,x+59,466,ink,17)
  line(x,383,x+57,463,edge,8)
  line(x+1,383,x+56,457,'#b6bcbe',3)
 }
 plate('103 409L89 375L96 337L127 301L174 297L208 315L233 363L212 403L191 415L176 447L132 436',armor(292,448),ink,7)
 p('97 370L103 334L129 306L167 302L146 312L119 339L115 359',hot)
 p('105 383L149 404L190 409L208 383L219 367L226 383L205 408L187 418L173 440L134 431','#bc4924')
 plate('99 363L118 330L143 311L172 311L201 328L218 361L200 387L154 411L115 394',armor(306,404),ink,4.8)
 p('111 359L123 336L146 318L169 317L187 327L148 327',milk)
 p('125 357L142 345L182 353L171 365M124 373L139 365L169 371L160 382',navy)
 l('118 402L150 421L179 425',gold,3)
 l('94 353L102 330L129 304',ice,3)
 nick(156,335,1.07,-.33);nick(125,392,.74,.27)
 nick(172,397,.88,-.61)
 bolt(205,358,5.5);bolt(112,381,5)
 // Trailing elbow leads into the same steel piston pairs as the fighting rig.
 plate('161 433L182 388L220 384L275 408L292 463L269 499L226 501L196 481',gun(392,489),ink,6)
 plate('165 428L183 395L204 391L195 437L233 475L260 469L267 483L223 491L186 466',armor(396,479),ink,4)
 for(let k=0;k<4;k++)line(199+k*8,418+k*9,224+k*9,401+k*5,ink,6)
 pinion(274,448,47,aqua)
}
function liftArm(){
 at(274,448,()=>{
  plate('-9 -27L51 -44L171 -33L219 -26L231 0L216 30L61 43L8 36',gun(-42,42),ink,7)
  for(let k=0;k<2;k++) {
   const y=k?8:-26
   rect(101,y,123,18,metal(y,y+18),ink,4,5)
   rect(174,y-4,10,26,armor(y-6,y+18),ink,3,3)
  }
  cable('M41 29C102 67 127 31 192 38',8,steel,edge)
  plate('-18 -31L12 -43L127 -47L149 -33L154 34L99 45L-8 40L-32 18',armor(-50,42),ink,6.8)
  p('-12 -29L15 -39L122 -43L139 -34L26 -33L13 -28',hot)
  plate('14 -30L93 -34L127 -26L123 14L86 32L19 26',gun(-30,32),ink,3.8)
  p('28 -24L77 -27L119 -22L113 -4L30 5',gold)
  clip('M28 -24L77 -27L119 -22L113 -4L30 5Z',()=>stripe(16,-33,116,42,ink,5,-1))
  l('30 13L81 12L117 4',ice,5.4)
  l('43 12L76 10',milk,1.9)
  rect(134,-41,24,80,gun(-42,42),ink,5,5)
  line(141,-33,142,26,edge,3)
  bolt(146,20,5)
  bolt(146,-27,5)
  plate('174 -37L190 -49L212 -49L220 39L188 45L170 34',armor(-49,43),ink,5)
  p('179 -35L192 -44L207 -44L207 -36L188 -28',hot)
  line(192,-20,195,32,rust,4)
  bolt(197,14,5)
  nick(203,-22,.75,.25)
  pinion(0,0,38)
 },1,-.715)
}
function porterHand(){
 // A closed hand offered in greeting.
 plate('425 269L445 240L462 212L489 202L521 212L532 241L513 280L478 305L453 300',gun(215,291),ink,6.8)
 plate('427 257L444 231L472 226L493 229L500 265L477 295L462 293L445 285',armor(221,296),ink,5)
 p('435 253L446 237L465 230L476 232L470 239L455 241',hot)
 nick(454,253,.6,-.24)
 bolt(456,271,4.8)
 for(const [x,y,r] of [[487,274,.37],[502,253,.31],[511,233,.23],[509,211,.07]])at(x,y,()=>{
  plate('-15 -10L10 -14L23 -10L27 6L15 14H-13L-19 5',gun(-11,13),ink,4.4)
  plate('-9 -10L12 -11L24 -6L24 5L11 9L-10 8L-14 1',armor(-11,10),ink,2.8)
  p('-8 -7H12L21 -4L7 -2H-8',hot)
  l('16 -6L19 5','#b64b29',2)
 },1,r)
 plate('432 247L441 223L470 205L496 210L500 244L483 252L462 240L451 254',armor(205,252),ink,5.1)
 p('442 232L446 225L471 210L489 214L472 216L454 228',milk)
 plate('469 221L487 218L491 237L482 244L465 232',gun(217,243),ink,3)
 bolt(477,230,4)
 l('430 259L437 242L441 227L470 207',hot,2.7)
 l('499 200L519 199L531 205',hot,3.2)
}
function porter(){
 porterBody()
 at(242,219,porterCab,1.1,.095)
}
const red=(y,v)=>vert(y,v,'#ff9462','#ff441e','#ce2335','#6d1632')
const brass=(y,v)=>vert(y,v,'#fff1bb','#ffc257','#bc5c20','#7b3728')
function happy(x,y,r,col=ice){
 at(x,y,()=>{
  l('-15 4Q-1 -17 15 4',black,10)
  l('-15 4Q-1 -17 15 4',col,6)
  l('-11 -1Q-2 -12 11 -1',milk,2)
  glow(0,2,29,19,col,.53)
 },r/16)
}
function starBadge(x,y,z=1){
 at(x,y,()=>{
  plate('-25 -13L0 -17L24 -13L21 9L0 20L-22 9',brass(-14,20),ink,3.6)
  p('-20 -9L0 -13L19 -9L17 6L0 14L-18 6',ink)
  p('0 -11L5 -4L15 -2L6 2L0 10L-5 2L-15 -2L-5 -4',milk)
 },z)
}
function nellHelm(){
 // A high-vis signal hood, torches and the all-clear expression.
 cable('M-74 -19L-78 -58L-44 -94L24 -103L63 -87L82 -46L77 9',8,'#516380','#9ec2c7')
 plate('-75 -32L-55 -57L-9 -71L48 -62L78 -25L83 15L54 62L10 73L-38 63L-65 47L-78 18',armor(-49,73),ink,6.8)
 plate('41 -46L74 -34L86 3L64 54L48 62L58 2',gun(-37,51),ink,4)
 dot(68,-10,8,fire,ink,3.6);dot(66,-12,3,milk)
 dot(70,11,8,ice,ink,3.6);dot(68,9,3,milk)
 plate('-68 -33L-35 -53L8 -50L36 -42L59 -21L58 16L44 44L11 63L-34 57L-60 40L-71 6',gun(-47,54),ink,5)
 plate('-58 -22Q-25 -37 24 -37Q49 -25 46 3Q49 33 14 45L-26 46Q-53 41 -58 21',vert(-28,50,'#3c6782','#253a57','#101e39','#091126'),ink,4)
 p('-54 -15Q-28 -32 19 -32Q2 -26 -11 -10L-18 -12L-26 -3L-30 -9L-55 3','#5791a3')
 happy(-33,8,12.4,ice);happy(9,2,19.2,ice)
 l('-26 28Q-16 40 2 27',ink,7)
 l('-24 27Q-14 37 0 26',ice,3)
 l('-48 23L-43 19M19 23L24 17M28 19L32 13',peach,2.6)
 // White bands on each side repeat the hazard-yellow station helmet.
 plate('-75 -23L-64 24L-55 43L-29 58L-41 65L-67 46L-79 13L-82 -15',armor(-8,63),ink,3.9)
 p('-77 -13L-69 -15L-68 -4L-75 -2M-73 4L-66 1L-63 12L-70 15M-68 20L-61 17L-57 29L-64 30',milk)
 plate('31 -42L49 -43L65 -24L65 8L54 41L42 49L34 42L49 19L52 -12',armor(-34,32),ink,3.7)
 p('43 -35L50 -37L60 -25L53 -23M53 -19L61 -20L62 -10L55 -10M55 -6L61 -6L60 5L55 4M54 9L61 13L56 23L49 20',milk)
 bolt(-56,46,3.5);bolt(50,35,4.2)
 plate('-76 -24L-72 -43L-47 -63L-43 -73L-19 -84L17 -84L44 -73L61 -50L67 -33L46 -28L-18 -33L-62 -17',armor(-82,-21),ink,5.3)
 p('-70 -36L-44 -59L-39 -69L-21 -76L-36 -56L-45 -52L-50 -40',milk)
 plate('-28 -81L-17 -86L5 -85L18 -80L19 -63L0 -52L-26 -56',armor(-86,-55),ink,4)
 rect(-31,-100,53,18,gun(-103,-81),ink,4,5)
 for(let u=-24;u<20;u+=9)line(u,-96,u,-86,edge,2)
 plate('-79 -27Q-26 -62 56 -47L67 -35L62 -28Q-12 -45 -75 -16L-87 -18',horiz(-74,64,'#ffd77c','#fffceb','#fffbd2','#ffb928'),ink,4.4)
 starBadge(-17,-43,.97)
 l('-72 -30L-64 -34M27 -44L49 -40',ink,2)
 l('-80 -16L-68 28',hot,3)
 nick(28,-64,.67,.21)
 glint(-44,-59,5.7)
}
function nellBody(){
 plate('649 408L666 373L713 357L776 351L811 377L808 451L775 496L698 493',gun(375,477),ink,6.4)
 plate('655 434L715 378L756 369L787 403L762 501H638',armor(392,499),ink,6)
 plate('672 397L710 375L749 370L791 395L770 450L702 482L670 461',gun(373,471),ink,4)
 plate('655 384L688 370L739 374L770 361L787 372L756 397L706 418L663 400',red(372,414),ink,4.5)
 p('667 385L702 398L760 377L734 394L709 405',gold)
 plate('743 387L797 379L821 395L795 400L809 411L791 424L745 415',red(379,424),ink,4.8)
 l('761 395L801 394L790 404M779 408L751 406',gold,2.5)
 plate('733 392L754 375L776 384L773 403L756 412L736 403',armor(379,411),ink,4.2)
 // A hand torch left in its charging cradle.
 at(793,321,()=>{
  rect(-8,-14,16,79,gun(-11,69),ink,4,4)
  rect(-10,-9,20,26,red(-8,16),ink,4,3)
  rect(-6,-16,13,13,ice,ink,3,4)
 },1,.36)
}
function nellShoulder(){
 plate('645 434L718 422L752 387L785 391L817 420L801 473L733 507L659 483',gun(413,496),ink,6.2)
 for(let i=0;i<3;i++) {
  const y=440+i*13
  line(682,y,776,y-21,ink,12)
  line(684,y,772,y-21,edge,5)
 }
 plate('719 409L759 385L792 395L815 423L796 459L773 476L734 471L711 449',armor(393,477),ink,5.2)
 p('724 411L761 390L788 398L803 419L773 407L757 404L734 417',hot)
 plate('733 425L766 409L793 426L787 444L751 463L730 450',red(409,460),ink,3.9)
 p('742 426L761 419L778 447L763 455',milk)
 l('716 433L728 461',hot,3)
 bolt(797,420,4.3)
 pinion(649,452,37,aqua)
}
function nellArm(){
 // Cuff and lower sleeve, aimed at the porter's raised glove.
 at(649,452,()=>{
  plate('-19 -26L9 -38L111 -31L180 -26L186 19L119 29L31 36L0 31',gun(-40,28),ink,6)
  rect(66,-22,111,21,metal(-22,0),ink,4,6)
  rect(71,3,102,17,metal(1,20),ink,3,4)
  cable('M22 -24Q61 -51 147 -22',7,'#c44124',gold)
  plate('-16 -30L18 -39L88 -37L112 -29L116 21L88 29L10 35L-18 20',armor(-39,36),ink,5.2)
  p('11 -34L84 -33L91 -26L13 -27',hot)
  plate('23 -22L98 -18L99 9L85 22L22 23',red(-23,22),ink,3.6)
  p('42 -18H62L80 18H61M71 -16L89 -15L96 3V15L87 15',milk)
  pinion(0,0,31)
  rect(132,-37,25,64,gun(-36,26),ink,5,5)
  rect(145,-37,21,64,red(-36,27),ink,4,3)
  bolt(155,-23,4)
  l('111 23L98 27L22 32',hot,2.7)
 },1,-1.942)
}
function nellHand(){
 plate('575 310L566 288L551 270L539 232L549 211L575 206L607 226L620 258L615 280L603 300',gun(211,310),ink,5.8)
 plate('578 284L559 254L578 226L604 236L615 265L604 291',red(237,291),ink,3.7)
 for(const [x,y,r] of [[577,267,-.36],[566,249,-.25],[559,231,-.12],[557,214,.04]])at(x,y,()=>{
  plate('-15 -9L-1 -12L17 -9L18 5L8 12L-13 10L-19 2',gun(-11,13),ink,4)
  plate('-14 -5L-4 -9L12 -6L12 4L4 8L-12 6',red(-8,10),ink,2.2)
  p('-11 -4L-4 -7L10 -5L9 -2H-8',peach)
 },1,r)
 plate('575 218L582 209L600 218L615 240L606 251L594 242L580 244L566 236',red(207,251),ink,4.6)
 l('577 217L584 212L595 218',peach,2.7)
 plate('576 223L586 219L597 233L583 239L574 234',gun(221,239),ink,2.8)
 bolt(584,229,3.7)
 l('544 207L558 205L571 208',hot,2.8)
}
function nell(){
 nellBody()
 at(708,322,nellHelm,1.07,.21)
 nellShoulder()
}
function salute(){
 glow(537,216,81,69,'#ffd96d',.71)
 glow(537,216,44,16,'#ffe197',.91)
 glint(537,216,14,milk)
 for(let [x,y,u,v] of [[522,189,512,172],[539,185,543,151],[553,188,571,170]]){
  line(x,y,u,v,'#fff7c7',7)
  line(x,y,u,v,'#ff9834',3.4)
 }
 glow(539,193,69,46,gold,.36)
}
const kiln=(y,v)=>vert(y,v,'#fffcb2','#ff9c37','#df5221','#8c2827')
const jade=(y,v)=>vert(y,v,'#9cffe1','#37c58a','#148260','#0d3946')
const ruby=(y,v)=>vert(y,v,'#ffbe5f','#fd4542','#c01848','#661138')
const sky=(y,v)=>vert(y,v,'#71eaff','#1d8ada','#105387','#123463')
const violet=(y,v)=>vert(y,v,'#e992ff','#a64ddd','#602779','#301949')
const rose=(y,v)=>vert(y,v,'#ffe0ba','#ff6d98','#e71b72','#701f5d')
function coat(base,mark){
 plate('-74 188L-87 76L-66 48L-35 40L64 41L86 76L80 189',gun(43,177))
 for(let side of [-1,1])layer(()=>{
  c.scale(side,1)
  plate('42 48L64 38L95 53L109 86L96 112L65 104L46 79',base(46,114))
  p('57 44L65 44L88 56L97 75L80 64L61 63',mark)
  l('73 72L98 87M71 84L89 95',ink,5)
  bolt(87,102,4)
 })
 plate('-74 67L-54 51L-12 73L31 66L68 49L83 81L58 154H-65',base(55,151))
 plate('-58 70L-11 87L38 73L54 78L31 124L-40 122',gun(70,116),ink,3.7)
 l('-49 77L-9 95L35 82',mark,4)
}
function stack(x,y,base,tilt=0){
 at(x,y,()=>{
  rect(-12,-60,24,95,gun(-43,45),ink,5,5)
  rect(-16,-69,32,21,base(-66,-48),ink,4,4)
  rect(-17,-48,34,11,metal(-49,-39),ink,4,2)
  rect(-10,-33,19,44,navy,ink,3.5,2)
  for(let i=0;i<4;i++)line(-5,-28+i*10,6,-28+i*10,edge,4)
  line(-10,-65,10,-65,hot,2.8)
 },1,tilt)
}
function iggy(){
 // Kiln Hands. A broken ceramic jaw and a pilot light in a crooked chimney.
 coat(kiln,peach)
 l('-48 58L36 128M37 59L-42 128',ink,17)
 l('-48 58L36 128M37 59L-42 128','#954537',8)
 stack(-71,-16,kiln,-.08)
 stack(64,-17,kiln,.13)
 plate('-21 -56L-35 -77L-16 -72L-8 -99L6 -84L12 -92L29 -56',kiln(-86,-56),rust,3)
 p('-13 -54L-16 -68L-8 -63L-5 -84L10 -58',hot)
 plate('-84 -29L-63 -58L-18 -67L49 -56L73 -28L79 28L47 62L-13 74L-73 41',kiln(-44,63),ink,6)
 plate('-79 -26L13 -43L48 -15L40 27L3 50L-62 40',vert(-41,38,'#14213a','#431a2c','#2b1127'),ink,4.7)
 plate('-91 -29L-74 -49L-19 -65L41 -59L71 -37L74 -15L48 -16L24 -24L-28 -16L-81 -12',kiln(-67,-13))
 p('-79 -32L-69 -45L-26 -59L15 -58L-27 -50L-53 -39',hot)
 plate('-54 -38L-40 -43L-20 -41L-30 -29L-42 -27',gun(-43,-29),ink,3)
 p('-39 -40L-33 -39L-39 -33L-47 -36',gold)
 l('-75 -17L-39 -20L9 -28L34 -25',hot,3)
 happy(-53,1,14,hot)
 happy(-6,-3,17,hot)
 // Cracked respirator catches a sliver of light between the cooling ribs.
 plate('-74 15L-38 24L-8 22L24 8L49 15L45 47L9 72L-25 78L-61 59',metal(9,76),ink,5)
 plate('-69 26L-24 37L21 23L24 46L-10 65L-49 58',gun(22,61),ink,4)
 for(let i=0;i<4;i++)line(-52+i*17,39+(i%2)*2,-48+17*i,50+(i%2)*3,'#ff973b',3.6)
 l('28 14L36 24L25 32L39 43L24 55',rust,5)
 l('28 14L36 24L25 32L39 43L24 55',hot,2.5)
 dot(57,-2,25,gun(-30,24),ink,5)
 dot(57,-2,18,ink,steel,3)
 for(let i=0;i<5;i++)at(57,-2,()=>oval(0,-10,4,5,kiln(-15,-6)),1,i*TAU/5)
 dot(57,-2,4,peach)
 bolt(17,-43,4)
 nick(39,-37,.7,.53)
 l('-69 17L-57 21L-41 23',hot,3.2)
 glow(-67,2,32,65,sun,.27)
}
function bourdon(){
 // Bell Riggers. The clapper now swings free of the cracked lip.
 coat(jade,'#e0fb82')
 l('-63 48Q-12 125 59 47',ink,18)
 l('-63 48Q-12 125 59 47',brass(56,89),10)
 plate('-46 -53L-37 -87L-13 -99L22 -98L41 -84L47 -54',brass(-97,-51))
 plate('-31 -72L-22 -86L19 -86L32 -68L26 -58L-31 -57',gun(-83,-55),ink,3)
 rect(-69,-78,142,19,gun(-80,-61),ink,5,5)
 for(const x of [-70,70]){
  rect(x-11,-86,24,43,gun(-86,-43),ink,4,7)
  bolt(x,-68,5.4)
 }
 plate('-89 30L-70 1L-67 -31L-57 -53L-35 -66L34 -65L58 -51L74 -27L77 7L93 37L83 53L16 68L-53 64L-91 50',jade(-58,64),ink,6.2)
 p('-68 1L-60 -30L-48 -50L-25 -60L20 -60L-18 -55L-34 -46L-50 -12L-59 6','#b1ec92')
 plate('-65 -23L-52 -44L-13 -54L34 -50L55 -40L67 -23L64 -2L-60 1',brass(-57,-3),ink,4)
 plate('-66 -16L-20 -32L25 -33L60 -23L70 -8L62 5L-52 4',gun(-33,5),ink,3.4)
 p('-59 -13L-18 -26L28 -27L52 -19L60 -9L31 -19L-20 -20',jade(-27,-8))
 plate('-30 -29L-17 -43L-2 -31L-6 -18L-22 -15',brass(-41,-16),ink,3)
 p('-18 -39L-9 -31L-16 -24L-24 -29',hot)
 plate('-68 5L-58 -6Q-7 -19 37 -11L53 0L52 25L28 45L-23 49L-57 38L-70 22',gun(-18,40),ink,5)
 p('-64 10L-47 0L12 -7L34 -4L9 -3L-33 5L-58 18',steel)
 happy(-41,16,13,'#e5fc70');happy(6,14,16,'#e4ff77')
 l('-29 34Q-20 41 -12 34',peach,3.3)
 l('-61 26L-56 28M20 28L25 25M28 27L33 23',gold,2.6)
 plate('-90 38Q-13 57 82 23L92 39L85 56Q2 81 -83 57',jade(32,68),ink,5)
 l('-81 45Q-12 64 84 34',gold,5)
 l('59 -17L53 -4L66 7L56 16L71 21L62 33',navy,5)
 l('61 -10L69 -4M72 5L77 12',edge,2.3)
 plate('-26 51L-16 37L-3 39L9 61L-3 66L-14 68',brass(37,69),ink,3.8)
 dot(-9,66,14,brass(54,78),ink,4)
 dot(-12,61,3,milk)
 glint(-42,-30,6)
 l('-78 19L-87 34L-88 43',hot,3)
}
function valveWheel(x,y,r=18){
 at(x,y,()=>{
  dot(0,0,18,gun(-17,17),ink,4)
  dot(0,0,13,null,'#d82430',3)
  for(let j=0;j<4;j++)at(0,0,()=>line(0,-5,0,-16,'#fe5536',3.3),1,.27+j*TAU/4)
  dot(0,0,5,gold,ink,2)
 },r/18)
}
function alto(){
 // Boiler Choir. The whistle sings right through a stuck pressure needle.
 coat(ruby,peach)
 stack(-65,-3,ruby,-.15);stack(67,-2,ruby,.18)
 plate('-71 -12L-66 -43L-43 -67L-9 -76L38 -65L61 -47L72 -16L70 21L51 46L10 61L-43 49L-64 36',ruby(-61,49),ink,6)
 plate('-65 -24Q-32 -53 27 -40L52 -22L49 2L30 37L-22 48L-55 32L-68 12',gun(-41,47),ink,4.7)
 p('-57 -22L-36 -34L16 -35L-7 -21L-14 -25L-49 -8',steel)
 plate('-83 -24L-73 -45L-39 -72L12 -80L40 -68L61 -47L65 -36L41 -34L22 -41L-23 -40L-56 -33',brass(-74,-24),ink,5)
 p('-63 -43L-44 -61L-6 -73L27 -69L41 -60L5 -67L-29 -58',hot)
 l('-71 -29L-47 -38L-12 -44L30 -43',milk,3)
 for(let x of [-44,1]) {
  dot(x,x<0?-3:-10,16,navy,ink,2)
  dot(x-3,x<0?-4:-11,11.4,gold)
  dot(x-6,x<0?-4:-11,6.8,ink)
  dot(x-8,x<0?-8:-15,3.8,milk)
 }
 l('16 10L21 4M24 11L27 5',peach,2.7)
 plate('25 7L55 18L45 39L5 62L-39 54L-32 35L4 31',ruby(8,61),ink,4)
 valveWheel(52,-4,25)
 at(-22,-64,()=>{
  dot(0,0,27,brass(-24,24),ink,4)
  dot(0,0,20,vert(-21,21,'#ffc765','#ffefaf'),ink,3)
  for(let i=-2;i<=2;i++)at(0,0,()=>line(0,-17,0,-13,iron,1.9),1,i*.62)
  l('0 0L10 -13','#cc2632',3)
  bolt(0,0,4)
 },1,.1)
 // Brass whistle barrel pitched toward the incoming train.
 plate('-20 14L0 25L0 41L-36 64L-61 60L-73 37L-63 11',brass(4,64),ink,4.4)
 oval(-54,34,30,32,brass(3,67),ink,5)
 oval(-56,32,24,26,ruby(4,60),ink,3)
 oval(-58,31,18,21,'#531737',ink,3)
 l('-76 22Q-69 7 -55 7',hot,3)
 bolt(38,-53,4)
}
function rearCrew(){
 steam(704,143,.79,'#ffcca3',.37)
 steam(773,131,.7,'#ffeaad',.28)
 steam(1165,138,.76,'#abecf4',.58)
 at(779,173,iggy,.8,.078)
 at(929,171,bourdon,.94,-.056)
 at(1088,207,alto,1.01,.15)
 glow(696,170,68,138,'#ff733e',.34)
}
function rill(){
 // Pump Dogs. The flotation collar made it home with a little river water.
 const foam=(y,v)=>vert(y,v,'#fffce0','#fbe6af','#b7815a','#795049')
 coat(sky,ice)
 plate('-78 59L-57 41L-21 74L3 88L49 48L64 48L87 74L29 117L-28 129L-71 92',metal(50,131),ink,6)
 plate('-81 55L-57 46L-38 61L-12 103L-42 100L-74 80',foam(46,101),ink,4)
 plate('42 55L55 39L70 44L81 57L69 85L20 115L13 94',foam(40,110),ink,4)
 plate('-47 73L2 83L45 62L40 88L12 116L-26 108',sky(64,116),ink,4)
 at(-4,104,()=>{
  dot(0,0,24,brass(-24,24),ink,5)
  dot(0,0,18,navy,ink,2)
  dot(0,-9,3,null,milk,2.7)
  l('0 -6V11M-7 -2H7M-11 3Q-8 11 0 12Q8 10 11 3',milk,2.4)
  p('-10 1L-15 5L-7 5M11 1L6 5L15 5',milk)
 },1,.11)
 // One folded ear, one that still picks up the train whistle.
 plate('-36 -69L-73 -87L-96 -55L-85 10L-60 27L-31 -28',sky(-85,29))
 plate('-72 -77L-88 -54L-78 -22L-59 -39',gun(-76,-21),ink,3.7)
 plate('13 -53L58 -92L73 -94L78 -65L64 -13L45 -9',sky(-94,-16))
 plate('35 -54L65 -82L59 -42L51 -28',gun(-82,-24),ink,4)
 p('47 -58L60 -75L54 -57L52 -61',ice)
 plate('-78 -42L-47 -68L-8 -77L37 -66L69 -41L76 2L56 45L9 68L-48 58L-78 22',sky(-67,59),ink,6.7)
 l('-68 -46L-47 -63L-11 -71L21 -66',ice,3.7)
 plate('-53 -44Q7 -67 44 -32L51 19L12 47L-35 32L-68 11L-68 -28',vert(-58,44,'#3b5a76','#142344','#0b1735'),ink,4.7)
 p('-62 -33Q-37 -56 7 -43L16 -38L-4 -35L-32 -35L-57 -16','#537d9c')
 plate('-48 -57L-37 -76L12 -82L28 -66L26 -58L-11 -62',metal(-79,-57),ink,4.3)
 plate('-44 -70L-41 -81L-34 -86L-3 -88L12 -81L14 -70',red(-85,-71),ink,4.2)
 l('-34 -81L-16 -83',hot,2.3)
 dot(-10,-79,6,brass(-84,-75),ink,2.3)
 // Brass ear unit, blue cooling fins and the little leak.
 plate('31 -27L60 -49L84 -35L94 33L69 62L49 40',sky(-45,49),ink,5)
 dot(61,-20,24,brass(-46,5),ink,5)
 dot(61,-20,18,gun(-42,-6),ink,3)
 p('61 -33Q83 -13 61 -9Q40 -12 61 -33',ice)
 dot(59,-17,3,milk)
 for(let j=0;j<3;j++)line(56,14+j*9,78,7+j*9,ice,3.3)
 p('89 31Q103 54 92 56Q80 57 89 31',aqua,ink,2.7)
 dot(92,49,2.2,milk)
 // A wink matched to the return expression from the dispatch card.
 oval(-47,-8,20,23,brass(-33,15),ink,4)
 oval(-46,-8,16,19,navy,ink,2)
 oval(-51,-11,10,13,gold)
 oval(-55,-10,6,10,ink)
 dot(-51,-18,5,milk)
 l('23 -26L3 -14L22 -8',ink,11)
 l('21 -26L3 -14L22 -8',gold,5)
 l('6 -39Q18 -45 28 -39M-59 -35L-41 -40',ice,4)
 plate('-57 12Q-76 36 -50 62L-27 68L15 53L35 30L31 7L7 1L-22 7',foam(6,65),ink,4.5)
 p('-52 39Q-33 54 7 26L3 51L-20 69L-44 57',ink)
 plate('-29 50Q-14 39 1 44Q3 77 -16 78Q-35 82 -29 50',rose(47,80),ink,3.8)
 l('-14 48L-19 62','#a52648',2.6)
 l('-25 68Q-18 77 -9 69',peach,2.4)
 plate('-32 19Q-59 5 -68 23Q-79 48 -57 48Q-41 51 -32 32Q-15 49 8 33Q23 20 11 7Q-10 -6 -32 19',foam(6,52),ink,3.7)
 plate('-56 6L-42 -3L-13 -3L-6 6L-19 17L-33 23L-48 19',gun(-4,20),ink,4.5)
 p('-45 3L-23 1L-18 6L-34 8',edge)
 dot(-46,12,3,ink);dot(-15,10,3,ink)
 for(let [x,y] of [[-53,31],[-57,38],[-44,34],[-11,22],[-8,28],[0,22]])dot(x,y,1.9,iron)
 l('-66 23Q-68 41 -58 45',milk,2)
 glint(-64,-29,5)
}
function dotMask(){
 // Night Riveters. The rivet hammer rides like a headset on the right.
 coat(violet,'#fc92ce')
 plate('-80 57L-44 39L0 72L51 35L74 43L85 73L49 86L0 110L-52 88',rose(41,97),ink,5)
 p('-54 56Q-6 88 51 55L19 84L-7 90','#ffc4e6')
 starBadge(-8,96,.95)
 at(73,-14,()=>{
  rect(-12,-34,29,114,gun(-4,60),ink,4.3,6)
  rect(-21,-52,43,87,violet(-53,33),ink,6,7)
  rect(-16,-40,32,13,gun(-40,-26),ink,2.8,3)
  rect(-24,-12,51,27,brass(-12,14),ink,4.5,4)
  for(let i=-1;i<2;i++)line(9*i,8,9*i,-5,ink,3)
  l('-10 -46H9',ice,2.7)
 },1,.2)
 plate('-73 -40L-52 -65L-1 -77L36 -66L65 -44L71 -2L61 44L30 65L-15 74L-58 54L-83 18',violet(-74,72),ink,6.6)
 plate('-66 -33L-36 -58L13 -43L42 -17L42 21L14 58L-25 64L-58 39L-76 6',gun(-49,51),ink,4.9)
 p('-50 -19L-38 -36L4 -31L35 -1L30 14L-17 -15',steel)
 // Scarf tied to the casing. Folded tails echo the pink enamel star.
 plate('6 -59L-5 -85L0 -98L28 -92L49 -67L77 -94L100 -89L84 -64L53 -50',rose(-99,-50),ink,5.6)
 p('2 -94L23 -88L34 -72L15 -87M60 -68L81 -87L94 -87L78 -78','#fff2ce')
 for(let [x,y,r] of [[18,-80,4],[32,-72,3],[74,-73,4],[86,-83,3]])dot(x,y,r,milk)
 plate('18 -65L40 -77L58 -62L58 -38L51 -20L30 -25L14 -42',rose(-76,-25),ink,4.6)
 dot(36,-62,4,milk);dot(52,-45,3,milk)
 // Hooped eye and its pink heart. A crescent smile fits below the shutter.
 at(-20,-2,()=>{
  dot(0,0,54,metal(-52,54),ink,5.2)
  dot(0,0,48,gun(-48,48),ink,3.6)
  dot(0,0,39,vert(-42,41,'#663e8b','#231b50','#47125a'),ink,3.8)
  dot(0,0,36,null,'#d98af7',3)
  dot(0,0,29,'#23173d',ink,2)
  for(let i=0;i<4;i++)at(0,0,()=>{
   rect(-4,-50,8,15,brass(-49,-35),ink,2,2)
  },1,i*TAU/4)
  p('0 -9C-14 -37 -43 -9 0 23C42 -12 13 -36 0 -9',rose(-17,21),'#ffdee9',3)
  l('-15 -9Q-10 -17 -5 -8',milk,2.8)
  glow(0,0,40,40,'#ff49a9',.52)
  glint(-27,-19,7,milk);glint(26,23,4.6,ice)
 })
 l('-29 53Q-13 65 9 51',ink,8)
 l('-29 53Q-13 65 9 51',ice,3.4)
 dot(48,-5,24,gun(-20,20),ink,5)
 dot(48,-5,17,brass(-25,15),ink,3)
 dot(48,-5,10,iron,ink,2.4)
 dot(48,-5,4,ice)
 l('30 29L57 22M30 40L51 32',ice,4)
 plate('-83 -44L-70 -58L-38 -68L-7 -71L27 -60L36 -45L19 -38L-10 -49L-48 -46L-77 -34',violet(-70,-39),ink,5)
 plate('-36 -67L-1 -72L3 -57L-13 -52L-42 -54',brass(-68,-51),ink,3.5)
 for(let i=-1;i<2;i++)dot(-19+i*11,-62,i===0?3.2:2.6,ink)
 l('-73 -54L-51 -62',milk,2.3)
}
function frontCrew(){
 at(890,370,rill,1.04,.126)
 at(1089,361,dotMask,1.095,.107)
}
function sealOfOffice(x,y,r){
 at(x,y,()=>{
  plate('-20 -4L-16 -17L13 -17L22 -4L16 13L9 13L8 20H-8L-10 13L-16 12',iron,ink,3.5)
  p('-15 -5L-3 -2L-10 4L-15 2M15 -5L3 -2L9 5L15 2',ink)
  for(let x of [-4,0,4])line(x,14,x,19,ink,2)
  plate('-19 -12L-22 -27L-7 -20L0 -32L10 -21L22 -28L17 -12',brass(-27,-11),ink,3)
 },r)
}
function brokenLock(){
 // The severed padlock bears the same crown as the ring.
 chain(8,242,46,365,5,1.02)
 at(42,390,()=>{
  cable('M-23 -20L-23 -40Q-23 -71 7 -66Q17 -65 22 -54L23 -46',14,steel,milk)
  cable('M18 -20L18 -33',14,steel,edge)
  l('13 -33L26 -34M14 -46L29 -47',fire,4)
  l('15 -34L25 -35M16 -45L27 -47',hot,1.8)
  plate('-36 -26L-27 -32H28L38 -22V33L17 45L-21 42L-38 25',gun(-28,41),ink,6)
  plate('-29 -17L-20 -24L21 -24L30 -14L28 21L13 35H-15L-29 24',horiz(-32,22,'#243552','#4c5773','#203352'),ink,3.3)
  sealOfOffice(0,10,.84)
  p('-20 33L3 -2L3 4L24 -24L14 -5L16 -8L-12 30L-7 18',fire)
  l('-24 33L-19 22M9 -6L21 -22',gold,2.4)
  for(let x of [-25,24])bolt(x,-17,4)
  l('-30 2L-30 24L-14 37',aqua,2.5)
 },.96,-.25)
 chain(47,432,154,522,45,1.08)
 glow(55,349,37,29,'#f27024',.48)
}
function ticket(){
 plate('-26 -16L-20 -13L-18 -18L-11 -13L-8 -16L-3 -12L1 -16L8 -12L13 -15L18 -11L26 -14L27 16L13 17L6 14L-15 18L-23 14',vert(-20,19,'#fffce0','#ffcb7c','#e68338'),'#6a3435',2)
 for(let x=-19;x<=20;x+=12)dot(x,11,1.7,'#9b573c')
 l('-18 -8L-11 -7M-18 -4L-3 -3M-17 1L-5 2','#aa6951',1.7)
 dot(12,-3,8,null,'#b53d36',2)
 p('1 5L22 -10L18 -4L20 -5L8 4L10 1','#ad2628')
 l('-21 -11L-19 7',milk,1.4)
}
function hands(){
 // Rill braces against the railman's shoulder, Dot squeezes his flotation collar.
 at(953,444,()=>{
  plate('0 -10L25 -20L48 -19L57 -4L46 19L17 19',gun(-23,16),ink,4)
  rect(19,-21,23,37,violet(-21,16),ink,4,5)
  for(let i=0;i<3;i++)at(4-i*8,8-i*6,()=>{
   rect(-12,-8,32,14,metal(-9,5),ink,3.6,6)
   rect(-12,-8,13,14,violet(-8,7),ink,2.5,4)
   line(8,-5,8,5,ink,2.3)
  },1,.28)
 },.96,-.2)
 at(809,439,()=>{
  plate('-15 -16L12 -8L27 0L17 23L-10 22L-22 10',gun(-23,16),ink,4.1)
  plate('4 -12L15 -7L28 1L20 19L9 25L-4 18',sky(-12,20),ink,3.5)
  for(let i=0;i<3;i++)at(-14+i*3,-9+i*12,()=>{
   rect(-21,-8,31,14,metal(-8,6),ink,3.5,6)
   rect(-20,-7,13,13,sky(-7,6),ink,2,5)
   line(-1,-6,-1,4,ink,2)
  },1,.07)
 },.92,.15)
}
function air(){
 // Backlight, wind-torn scraps and the last hot fragments of the lock.
 steam(402,495,1.11,'#c48a7f',.32)
 steam(443,469,.83,'#eed5bc',.15)
 at(642,105,ticket,.73,-.48)
 at(629,152,ticket,.27,.35)
 at(481,429,ticket,1.04,-.57)
 at(535,367,ticket,.45,.41)
 glow(617,179,69,108,gold,.24)
 glow(388,157,98,98,'#ffbd52',.15)
 glow(648,306,64,114,'#ff9d46',.18)
 glow(92,327,95,135,'#33d6eb',.19)
 glow(289,231,61,53,aqua,.19)
 for(let k=0;k<64;k++){
  const [x,y]=k<30?[rnd(31,111),rnd(228,494)]:[rnd(404,630),rnd(311,500)]
  if(k%7===1)glint(x,y,rnd(2,4),hot)
  else line(x,y,x-rnd(1,4),y+rnd(1,5),k%3?'#ffb42e9f':'#ffe5b4ca',rnd(1,2.3))
  if(k%3===1)glow(x,y,8,7,fire,.67)
 }
 vignette()
}
function vignette(){
 const shade=c.createRadialGradient(565,239,227,561,240,718)
 shade.addColorStop(0,'#0a0f2900');shade.addColorStop(.62,'#0c132924');shade.addColorStop(1,'#03071e8a')
 rect(0,0,W,H,shade)
 rect(0,410,W,90,vert(410,500,'#080a2100','#080b211e','#070a2155'))
}

// Left arm region 0,0,320,320 uses pivot (50,264) at (274,448).
// Right arm region 320,0,192,320 uses pivot (137,268) at (649,452).
// Both arms are painted in the contact pose. Hold this pose in reduced motion.
function arms(){
 c.clearRect(0,0,W,H)
 function cell(x,width,pivot,draw){
  layer(()=>{
   c.beginPath();c.rect(x,0,width,320);c.clip()
   c.translate(x-pivot,-184)
   draw()
   c.globalCompositeOperation='source-atop'
   vignette()
  })
 }
 cell(0,320,224,()=>{liftArm(); porterHand()})
 cell(320,192,512,()=>{nellArm(); at(-2,0,nellHand)})
 save('reunion_arms',0,320,512)
}
// All cells use straight alpha in normal blend. The glow and rays are drawn
// only on contact. No spark, haze or punch slips obstruct the greeting.
function ambient(){
 c.clearRect(0,0,W,H)
 for(let i=0;i<2;i++) {
  const col=i?aqua:gold, y=32+64*i
  haze(32,y,30,29,col,.81)
  haze(32,y,17,10,hot,.53)
  oval(32,y,4,4,milk)
 }
 // Gloves meet at (537,216). Cell (64,0,176,192), anchor (88,96).
 at(152-537,96-216,salute)
 // Steam cell (240,0,192,192), nozzle anchor (144,156).
 for(let i=0;i<19;i++) {
  const t=i/18,x=384-91*t+Math.sin(t*6)*20,y=146-t*89
  const r=12+t*22,col=i%2?'#9dbde8':'#fff3ed'
  haze(x,y,r*1.15,r*1.23,col,.26*(1-t*.68))
  layer(()=>oval(x-9,y-6,r*.62,r*.65,'#dce2ed'),.12*(1-t*.78))
  if(i%5===3)haze(x-19,y,r*.7,r*.82,milk,.19)
 }
 at(472,40,ticket,1.19,-.10)
 haze(32,160,22,22,gold,.64)
 glint(32,160,12,milk)
 save('reunion_air',0,192,512)
}
function dawn(){
 hills()
 skyline()
 platform()
 canopy()
 car()
 rearCrew()
 haze(924,186,337,186,'#704463',.13)
 glow(860,137,165,93,'#ed8d4b',.24)
 frontCrew()
 porter()
 nell()
 hands()
 brokenLock()
 air()
 save('reunion')
}
dawn()
arms()
ambient()
