// Cut for Parts • Night market warehouse and blueprint stamps.
// Regenerate the seven vector illustrations from the project root with Node.js.
const fs=require('node:fs')
const K='#080e29',SH='#141635',W='#eaffff',C='#1afbf8',P='#ff349d',L='#af71ff',Y='#ffdf4a',B='#1550a2',ICE='#72eeff'
let s='',seed=97871
const q=x=>+x.toFixed(2)
const rnd=(a,b)=>a+Math.floor((b-a+1)*(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const col=c=>c?(c[0]==='#'?c:'url(#'+c+')'):'none'
function start(w=160,h=w){s='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n<defs>'}
function grad(id,cs,dir=0){
 let typ=dir===2?'radialGradient':'linearGradient'
 let d=dir===2?' cx="50%" cy="50%" r="50%" fx="50%" fy="50%"':dir===1?' x1="0%" y1="0%" x2="100%" y2="0%"':' x1="0%" y1="0%" x2="0%" y2="100%"'
 s+='<'+typ+' id="'+id+'"'+d+'>'+cs.map((c,i)=>'<stop offset="'+Math.round(i*100/(cs.length-1))+'%" stop-color="'+c.slice(0,7)+'"'+(c.length>7?' stop-opacity="'+(+c.slice(7))+'"':'')+'/>').join('')+'</'+typ+'>\n'
}
function defs(){s+='</defs>\n<g stroke-linecap="round" stroke-linejoin="round">\n'}
function save(key){fs.writeFileSync('CutForParts/art/'+key+'.svg',s+'</g></svg>\n')}
function el(tag,attr,f,stroke,d=3,o=1){
 s+='<'+tag+' '+attr+' fill="'+col(f)+'"'+(stroke?' stroke="'+col(stroke)+'" stroke-width="'+d+'"':'')+(o<1?' opacity="'+o+'"':'')+'/>\n'
}
function group(t){s+='<g transform="'+t+'">\n'}
function zoom(x,y,m=1,a=0){group('translate('+x+' '+y+') rotate('+a+') scale('+m+')')}
function end(){s+='</g>\n'}
const rect=(x,y,w,h,r,...args)=>el('rect','x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'"',...args)
const ell=(x,y,a,b,...args)=>el('ellipse','cx="'+q(x)+'" cy="'+q(y)+'" rx="'+q(a)+'" ry="'+q(b)+'"',...args)
const circ=(x,y,a,...args)=>el('circle','cx="'+q(x)+'" cy="'+q(y)+'" r="'+q(a)+'"',...args)
const path=(d,...args)=>el('path','d="'+d+'"',...args)
const line=(d,...args)=>path(d,null,...args)
const seg=(x,y,u,v,...args)=>line('M'+q(x)+' '+q(y)+'L'+q(u)+' '+q(v),...args)
const spark=(x,y,r,c=W)=>{zoom(x,y,r/10);path('M0-10L2-2L10 0L2 2L0 10L-2 2L-10 0L-2-2Z',c);end()}

function draft(){
 start()
 grad('sheet',['#124c9c','#113f8b','#072564'])
 grad('core',['#1b95e9','#2552b0','#101e66'])
 grad('blue',['#3e96f3','#1b61b4','#113781'])
 grad('yellow',['#fff776','#ffbd20'])
 defs()
 rect(0,0,160,160,8,'sheet')
 for(let i=0;i<17;i++){
  let c=i%4===0?.24:.10
  line('M0 '+i*10+'H160M'+i*10+' 0V160',ICE,1,c)
 }
 rect(3,3,154,154,6,null,ICE,1,.6)
 for(let i=0;i<4;i++){
  group('rotate('+(90*i)+' 80 80)')
  line('M10 28V10H28',ICE,2.5)
  line('M71 9H89M80 5V15',ICE,2,.8)
  line('M39 8H59M101 8H121',ICE,1,.5)
  end()
 }
 for(let i=0;i<4;i++)seg(104+i*5,145,108+i*5,138,ICE,1.8,.9)
}
function note(d,x,y){line(d,ICE,1.6);circ(x,y,3.2,Y,B,1)}
function light(d){line(d,ICE,2.3)}
function plans(){
 // 0. Fork-shaped induction magnet, north and south tips, winding ribs.
 draft()
 zoom(79,83,1,30)
 path('M-48-46H-19V6A19 19 0 0 0 19 6V-46H48V6A48 48 0 0 1-48 6Z','blue',W,4)
 light('M-39-23V8A39 39 0 0 0 39 8V-23')
 for(let side of [-1,1]){
  let x=side===1?19:-48
  rect(x-2,-53,33,23,2,'yellow',W,3)
  seg(x+5,-46,x+24,-46,W,2.5)
  for(let y=-19;y<12;y+=10)seg(x+4,y,x+24,y,ICE,2)
 }
 path('M2-42L-13-10H-4L-10 15L16-20H5L14-42Z',Y,W,1.3)
 end()
 note('M16 41H30L52 57',52,57);note('M145 117H116L105 103',105,103)
 spark(87,28,7);spark(116,62,5);save('plan0')
 // 1. Conveyor with a spectral package catch.
 draft()
 rect(19,85,122,45,20,'blue',W,4)
 rect(25,91,110,33,15,null,ICE,1.5)
 for(let x of [42,80,118]){
  circ(x,107.5,11,'core',W,3)
  circ(x,107.5,4,ICE)
 }
 path('M35 85V74H49L63 60H96L110 74H125V85','blue',W,3)
 path('M54 44L80 29L106 44V67L80 80L54 67Z','core',W,3)
 path('M54 44L80 29L106 44L80 57Z','blue',W,2.7)
 light('M80 57V78')
 path('M65 37L71 33L97 46V60L90 64V50Z',Y)
 for(let x of [19,32,119,132])line('M'+x+' 56l8 7-8 7',Y,3.5)
 note('M16 31H33L54 44',54,44);note('M144 36H130L106 46',106,46)
 save('plan1')
 // 2. Handheld plasma splitter with prism and twin outgoing rays.
 draft()
 zoom(76,81,.90,-33)
 path('M-45-20H13L27-10V11L13 20H-45L-54 8V-9Z','blue',W,3.4)
 path('M-37 20H-10L-16 52Q-19 60-26 59H-43L-39 47Z','core',W,3.5)
 light('M-31 26L-34 46M-18 32H-4L2 20')
 rect(-48,-24,13,48,2,'core',W,3)
 for(let i=-24;i<-4;i+=8)line('M'+i+' -11v21',ICE,3)
 rect(4,-24,11,48,2,'core',W,3)
 rect(25,-14,12,28,2,'blue',W,3)
 path('M35 0L51-13L60 0L51 13Z','yellow',W,2.8)
 for(let a of [-1,1]){
  seg(56,a*6,79,a*28,Y,5.5);seg(56,a*6,79,a*28,W,1.5)
 }
 end()
 note('M18 50H40L58 74',58,74);note('M142 105H122L101 87',101,87)
 spark(117,53,10);spark(127,27,5)
 save('plan2')
 // 3. Perforated ore classifier above a collection cup.
 draft()
 for(let [x,y,r] of [[61,46,9],[78,33,7],[101,45,11]]){
  zoom(x,y,r/10,-17)
  path('M-10 1L-6-8L4-10L10-4L7 8L-5 9Z','yellow',W,2)
  line('M-5 0L0-4H4',W,1.7);end()
 }
 path('M34 64H126L98 99H63Z','core',W,3)
 for(let i=0;i<5;i++)seg(50+15*i,68,68+6*i,95,ICE,1.6)
 for(let i=0;i<3;i++)seg(44+i*6,75+i*8,116-i*6,75+i*8,ICE,1.8)
 rect(18,56,124,14,4,'blue',W,3.4)
 line('M31 62H130',ICE,2)
 rect(58,95,44,10,2,'blue',W,2.8)
 path('M43 117L53 134H107L117 117Z','blue',W,3)
 for(let i=0;i<3;i++)circ(69+11*i,111+(i%2)*8,3.4,Y)
 note('M14 105H32L51 83',51,83);note('M146 98H129L110 80',110,80)
 spark(113,30,9);save('plan3')
 // 4. Charged cell with mirrored power contacts.
 draft()
 rect(63,21,34,13,2,'blue',W,3.2)
 path('M47 43L60 32H100L113 43V119L102 133H58L47 119Z','blue',W,3.6)
 for(let i of [41,118])rect(39,i,82,10,2,'core',W,3)
 for(let x of [33,108]){
  rect(x,65,19,36,3,'core',W,2.6)
  for(let i=0;i<3;i++)rect(x-1,69+11*i,21,5,1,ICE)
 }
 rect(55,56,50,57,8,'core',ICE,2)
 path('M82 54L59 89H76L68 115L102 77H84L95 54Z','yellow',W,2)
 note('M15 38H28L45 47',45,47);note('M146 34H134L118 46',118,46)
 line('M24 116L33 110M31 126L38 119M127 57L138 50',Y,2.4)
 save('plan4')
 // 5. Deposit lock with five-spoke handle and locking bolts.
 draft()
 rect(29,31,105,104,10,'core',W,3.6)
 rect(24,26,103,103,9,'blue',W,3.6)
 rect(32,34,87,87,6,null,ICE,2)
 for(let y of [44,90])rect(19,y,15,23,2,'core',W,2.6)
 circ(76,77,34,'core',W,3.5)
 circ(76,77,26,null,ICE,2)
 for(let i=0;i<5;i++){
  zoom(76,77,1,i*72)
  rect(-4,-24,8,21,3,'yellow',W,1.4);end()
 }
 circ(76,77,12,'blue',W,3)
 circ(76,77,5,Y)
 for(let x of [40,111])for(let y of [43,112])circ(x,y,3,ICE)
 note('M143 15V29L125 41',125,41);note('M18 146H41L58 130',58,130)
 spark(117,41,10);spark(135,52,6)
 save('plan5')
}
plans()

function halo(x,y,r,n,o=.8,ry=r){
 // Nested ellipses keep light diffusion consistent on all SVG decoders.
 const steps=r>115?16:r>40?11:7
 for(let j=steps;j>0;j--){
  let ratio=j/steps
  ell(x,y,r*ratio,ry*ratio,lamps[n],null,0,+(.1*o*(1.05-ratio)*25/steps).toFixed(4))
 }
}
const lamps=[P,C,'#ff783a',L]
function neon(d,i,z=4){
 let c=lamps[i]
 line(d,c,z*5,.10);line(d,c,z*2.5,.32);line(d,c,z+2)
 line(d,i===0?'#ffe8ff':i===1?'#e7ffff':i===2?'#fff6a6':'#ede3ff',z*.45)
}
function rivet(x,y,r=4){circ(x,y,r,'metal',K,1.5);seg(x-r*.38,y-r*.38,x+r*.38,y+r*.38,K,1.7)}
function pipe(d,w,t='#554885'){
 line(d,K,w+6);line(d,t,w);line(d,'#bc8fff',w*.25,.47)
}
function lamp(x,y,i,r=3){halo(x,y,r*8,i,.77);circ(x,y,r*1.6,lamps[i]);circ(x,y,r,W)}
function lantern(x,y,i,m=1){
 seg(x,-5,x,y,K,3);zoom(x,y,m)
 halo(0,20,79,i,.6)
 rect(-16,0,32,11,3,'metal',K,3)
 rect(-23,9,46,58,16,'shade'+i,K,3)
 for(let j=1;j<=5;j++)seg(-20,8+j*10,20,8+j*10,'#330f54',1.7,.48)
 rect(-14,66,28,10,2,'metal',K,2)
 seg(0,77,0,94,lamps[i],3)
 path('M-8 100L-3 87H3L8 100Z',i===0?'#992446':'#276c97',K,2)
 rect(-12,13,5,44,3,W,null,0,.55)
 end()
}
function city(){
 rect(0,0,1360,800,0,'city')
 halo(697,205,395,3,.73)
 circ(697,213,123,'moon')
 for(let i=0;i<7;i++)rect(547,225+i*16,294,3+i,0,'#773691')
 let stars=''
 for(let i=0;i<115;i++){let x=rnd(95,1265),y=rnd(5,280);if(Math.hypot(x-697,y-213)>121)stars+='M'+x+' '+y+'h1'}
 line(stars,'#f9d6ff',2,.67)
 for(let i=0;i<9;i++)spark(rnd(280,1050),rnd(30,158),rnd(2,5),W)
 for(let layer=0;layer<3;layer++){
  const shade=['#62318d','#342165','#19173c'][layer],window=['#d98cff','#f170bc','#9d7aff'][layer]
  let wA='',wB=''
  for(let x=42;x<1310;){
   let w=rnd(42,101),y=rnd(120,245)+Math.round(135-Math.abs(x-685)*.22)+layer*71
   if(rnd(0,3)<2){
    rect(x+10,y-23,w*.57,36,2,shade)
    seg(x+21,y-20,x+21,y-71,shade,4)
    if(layer>0)lamp(x+21,y-71,0,1.2)
   }
   rect(x,y,w,630-y,0,shade)
   if(layer>0){
    seg(x+2,y,x+w-1,y,window,2,.47)
    if(rnd(0,4)===2)rect(x+7,y+7,6,617-y,0,'neon',null,0,.67)
   }
   for(let u=x+9;u<x+w-10;u+=15)for(let v=y+14;v<Math.min(y+117,544);v+=17){
    if(rnd(0,3)<2)continue
    let win='M'+u+' '+v+'h7'
    if(rnd(0,3)<2)wA+=win;else wB+=win
   }
   x+=w+rnd(1,5)
  }
  line(wA,window,4,.65);line(wB,layer===0?'#ffb8db':C,4,.46)
 }
 // An industrial viaduct and the street behind the hidden warehouse.
 path('M0 456L355 450L1009 422L1360 415V450L1009 454L355 483L0 486Z','#101835',K,3)
 seg(210,459,1153,420,L,3)
 for(let x=175;x<=1210;x+=118){
  let y=468-Math.round(x*.043)
  path('M'+x+' '+y+'h33l-16 22v119h-12V490Z',K)
  lamp(x+6,y+5,1,2.2)
 }
 halo(695,544,330,0,.36,122)
 for(let i=0;i<2;i++){
  let x=i===0?412:883
  rect(x,487,140,96,0,SH,K,3)
  rect(x+9,495,122,71,0,i?'shade0':'shade1',K,5)
  for(let u=1;u<5;u++)seg(x+9+20*u,496,x+9+20*u,567,K,3)
  seg(x+9,521,x+132,521,K,4)
  path('M'+(x-6)+' 490l9-24h131l14 24Z','roof',K,2)
 }
 let rain=''
 for(let i=0;i<260;i++)rain+='M'+rnd(85,1300)+' '+rnd(52,590)+'l-4 19'
 line(rain,'#dabdff',1.3,.21)
}
function paving(){
 rect(0,578,1360,222,0,'floor')
 for(let [x,i] of [[93,0],[218,1],[468,1],[679,0],[954,0],[1130,0],[1254,1]]){
  const sx=x,j=[0,2].includes(i)?P:C
  halo(x,600,125,i,.34,62)
  for(let k=0;k<32;k++){
   let off=rnd(0,217),shift=(sx-680)*off/614
   let x2=sx+shift+rnd(-64,44),y=580+off
   seg(x2,y,x2+rnd(10,74),y,j,rnd(1,5),q((1-off/320)*.55))
  }
 }
 for(let i=0;i<7;i++)seg(-495+i*385,801,315+i*123,578,'#09112f',4,.7)
 for(let y of [600,638,696,780]){seg(0,y,1360,y,K,3,.6);seg(0,y+3,1360,y+3,L,1.5,.38)}
 let glints=''
 for(let i=0;i<80;i++)glints+='M'+rnd(10,1330)+' '+rnd(580,795)+'h'+rnd(4,30)
 line(glints,W,1.7,.24)
}
function cablework(){
 for(let i=0;i<3;i++){
  let d='M'+(158+i*25)+' -20Q'+(491+i*137)+' '+(174+i*68)+' '+(1160+i*17)+' -25'
  line(d,K,6-i)
 }
 for(let i=0;i<2;i++){
  if(i)group('translate(1360 0) scale(-1 1)');else group('scale(1)')
  path('M0 60H434L28 266H0Z','#221336')
  for(let a=0;a<5;a++){
   let x=40+a*65,y=203-a*33
   line('M'+x+' 54l'+28+' '+(y-54)+'L'+(x+55)+' 54','#573875',9)
  }
  line('M0 250L413 48',K,29);line('M0 242L413 40','#4b3271',9)
  line('M0 261L413 59',i?P:C,2.6)
  end()
 }
 for(let x=-65;x<1360;x+=113)line('M'+x+' 8l57 46 56-46','#472b65',9)
 rect(-5,0,1370,16,0,'metal',K,3)
 rect(-5,47,1370,18,0,'metal',K,4)
 for(let x=29;x<1360;x+=80)rivet(x,56,4)
 for(let x of [48,392,875,1194])neon('M'+x+' 58h121',x===392||x===1194?0:1,3)
 for(let [x,y,i,m] of [[48,105,0,.84],[263,156,1,.75],[337,87,0,.49],[398,173,2,.42],[455,139,1,.35],[928,111,2,.57],[1016,170,0,.49],[1099,104,0,.92],[1288,127,1,.76],[1322,89,0,.56]])lantern(x,y,i,m)
}
function energyTank(x,y,i){
 zoom(x,y)
 rect(-69,-93,138,198,19,'metal',K,6)
 rect(-61,-77,122,174,13,i?'glass1':'glass0',K,4)
 halo(0,10,85,i,.76)
 for(let u of [-63,63])rect(u-3,-69,7,163,4,'metal',K,1.4)
 for(let j=0;j<19;j++)circ(rnd(-50,49),rnd(-61,88),rnd(1,3),lamps[i],null,0,.78)
 zoom(0,10,.88,-13)
 if(!i){
  // Suspended plasma reactor core
  for(let u of [-58,42])rect(u,-31,16,62,4,'metal',K,4)
  path('M-43-24L-25-44H25L43-24V24L25 44H-25L-43 24Z','steel',K,5)
  circ(0,0,39,'metal',K,3)
  circ(0,0,30,'glass0',P,3)
  for(let j=0;j<8;j++){
   group('rotate('+j*45+')');rect(-4,-44,8,11,1,'steel',K,2);end()
  }
  path('M-5-22H17L1-3H13L-12 24L-5 3H-13Z','#fff5ae')
 }else{
  // Prototype hydraulic gauntlet
  rect(-35,-22,69,56,14,'metal',K,5)
  for(let j=0;j<4;j++){
   let h=24+(j===1?13:j===2?8:0),x=-38+j*20
   rect(x,-19-h,16,h,5,'steel',K,3)
   rect(x,-18-h,16,9,3,'shade1',K,2)
   seg(x+3,-30,x+11,-30,K,2)
  }
  path('M-28 23L-52 0L-50-12L-35-14L-13 9Z','steel',K,4)
  rect(-31,29,65,18,4,'steel',K,4)
  rect(-25,36,53,4,2,C)
  circ(3,5,17,'metal',K,3);circ(3,5,10,'shade1',C,2)
 }
 end()
 path('M-52-69H-33L-48 73H-52Z',W,null,0,.27)
 path('M26-69H35L15 85H5Z',W,null,0,.15)
 for(let v of [-96,89]){
  rect(-73,v,146,24,5,'metal',K,4)
  neon('M-48 '+(v+12)+'H48',i,3)
  for(let u of [-64,64])rivet(u,v+12)
 }
 end()
}
function sign(i){
 // Hot pink magnet and cyan mechanical eye marquees.
 zoom(i?1238:115,i?225:237,1,i?6:-6)
 rect(-80,-69,160,138,16,'metal',K,5)
 rect(-73,-61,146,122,13,'#0d112e',lamps[i],3)
 halo(0,0,120,i,.51,106)
 if(i){
  neon('M-54 0Q0-64 54 0Q0 64-54 0Z',1,4)
  circ(0,0,19,null,C,5);circ(0,0,7,C)
  for(let j=-1;j<=1;j++)seg(j*22,-36+Math.abs(j)*5,j*25,-47+Math.abs(j)*4,C,4)
 }else{
  zoom(0,2,1,24)
  neon('M-34-36V4A34 34 0 0 0 34 4V-36H16V4A16 16 0 0 1-16 4V-36Z',0,4)
  seg(-32,-19,-17,-19,W,4);seg(17,-19,32,-19,W,4)
  path('M-1-44L-11-12H-1L-6 5L11-26H2L8-44Z',Y)
  end()
 }
 for(let x of [-63,63])for(let y of [-51,51])rivet(x,y,3)
 end()
}
function kiosk(i){
 if(i)group('translate(1360 0) scale(-1 1)');else group('scale(1)')
 rect(-10,270,272,319,4,'roof',K,6)
 rect(15,375,183,173,5,'#190e32',K,4)
 for(let x of [8,215,248])pipe('M'+x+' 302V608',13)
 for(let v=0;v<4;v++){
  rect(205,358+v*52,58,28,5,'metal',K,3)
  for(let j=0;j<5;j++)rect(211+j*9,364+v*52,5,14,2,K)
 }
 rect(-10,578,290,60,5,'metal',K,5)
 for(let x=0;x<270;x+=34)rect(x,594,20,34,2,K)
 for(let x=0;x<260;x+=26)seg(x,586,x+4,586,lamps[1-i],4)
 path('M-8 284L201 292L296 351L-10 339Z','roof',K,6)
 for(let j=0;j<5;j++)path('M'+(9+j*44)+' '+(289+j*1.8)+'l24 1 58 48-36-1Z',i?'#533870':'#772b74')
 line('M-2 342L296 353',K,20);neon('M0 342L291 353',i,4)
 seg(277,386,277,579,K,10);seg(280,399,280,546,lamps[1-i],2.6)
 for(let x of [67,153])pipe('M'+x+' 73V276',9)
 end()
 sign(i)
 energyTank(i?1254:107,465,i)
 lantern(i?1089:269,360,1-i,.72)
}
function crate(x,y,m,i,turn=0){
 zoom(x,y,m,turn)
 rect(0,0,139,83,5,'metal',K,5)
 rect(13,12,113,59,3,SH,K,3)
 line('M15 14L124 70M124 14L15 70','#453a63',6)
 for(let u of [9,106])rect(u,0,21,83,3,'steel',K,3)
 for(let u of [19,117])for(let v of [12,71])rivet(u,v,4)
 rect(48,22,46,38,5,K,'#564571',3)
 for(let u=0;u<3;u++)seg(54+10*u,47,61+10*u,33,lamps[i],5)
 seg(12,3,128,3,lamps[i],2.2,.71)
 end()
}
function market(){
 start(1360,800)
 grad('city',['#100d3a','#4b247c','#8b3a99','#ef62b0','#531970'])
 grad('moon',['#ffe8db','#ff83bc','#ff3b92'])
 grad('floor',['#512c69','#29254f','#141732','#0e1027'])
 grad('roof',['#5e357a','#29224e','#171836'])
 grad('metal',['#8f699f','#402e62','#1d1b40','#0a102c'])
 grad('steel',['#988cb9','#655283','#302f54','#201435','#563077'],1)
 grad('shade0',['#ed276d','#ff77ac','#ffa97e','#ff5f8a','#d91a66'],1)
 grad('shade1',['#1474a8','#07f9f3','#adffff','#1be9ef','#158aa2'],1)
 grad('shade2',['#e23a59','#ff893d','#ffe692','#ff8a4e','#c53141'],1)
 grad('glass0',['#571451','#d9318f','#661d88','#271339'])
 grad('glass1',['#113b71','#0f8abe','#1fbcca','#07576b'])
 grad('neon',['#da39b9','#e954c5','#92339b','#3a235c'])

 defs()
 city()
 paving()
 cablework()
 kiosk(0);kiosk(1)
 for(let i=0;i<2;i++){
  let x=i===0?324:1004
  rect(x,545,34,86,5,'metal',K,4)
  for(let j=0;j<3;j++)rect(x+4,554+j*18,26,7,2,lamps[i],K,1)
  lamp(x+17,546,i,3)
 }
 crate(118,582,.88,1);crate(4,611,1.10,0,-3);crate(-52,692,1.42,1,3)
 crate(1106,581,1.06,0,3);crate(1237,611,1.14,1,-1);crate(1172,701,1.53,0)
 for(let i=0;i<4;i++){
  zoom(195+i*323,771,1)
  seg(0,0,170,0,lamps[i%2],2,.64)
  for(let j=0;j<5;j++)seg(50+j*15,-10,58+j*15,-10,lamps[i%2],2,.57)
  end()
 }
 save('market')
}
market()
