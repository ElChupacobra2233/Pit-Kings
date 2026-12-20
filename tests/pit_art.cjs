// Cut for Parts • Pit Kings arena and machine shop.
// Regenerate the two vector illustrations from the project root with Node.js.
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
const ell=(x,y,a,b,...args)=>args[0]&&args[0][0]!=='#'?path('M'+q(x-a)+' '+q(y)+'a'+a+' '+b+' 0 1 0 '+(2*a)+' 0a'+a+' '+b+' 0 1 0 '+(-2*a)+' 0Z',...args):el('ellipse','cx="'+q(x)+'" cy="'+q(y)+'" rx="'+q(a)+'" ry="'+q(b)+'"',...args)
const circ=(x,y,a,...args)=>el('circle','cx="'+q(x)+'" cy="'+q(y)+'" r="'+q(a)+'"',...args)
const path=(d,...args)=>el('path','d="'+d+'"',...args)
const line=(d,...args)=>path(d,null,...args)
const seg=(x,y,u,v,...args)=>line('M'+q(x)+' '+q(y)+'L'+q(u)+' '+q(v),...args)
const spark=(x,y,r,c=W)=>{zoom(x,y,r/10);path('M0-10L2-2L10 0L2 2L0 10L-2 2L-10 0L-2-2Z',c);end()}

const R='#ff563c', OR='#ff8c36',M='#373659',D='#101232',A='#7aefff'
const side=(i,fn)=>{group(i?'translate(1360 0) scale(-1 1)':'scale(1)');fn(i?R:C,i?OR:A);end()}
const box=(x,y,w,h,c,l=K,z=3)=>rect(x,y,w,h,3,c,l,z)
function haze(x,y,a,b,c,o=.7,n=9){
 for(let i=n;i>0;i--)ell(x,y,a*i/n,b*i/n,c,null,0,q(o*(1.15-i/n)*1.6/n))
}
function lamp(x,y,c=Y,r=3){haze(x,y,r*6,r*5,c,.85,5);circ(x,y,r+1,c);circ(x,y,r*.63,W)}
function screw(x,y,r=4){circ(x,y,r,'steel',K,1.4);seg(x-1.5,y-1.5,x+1.5,y+1.5,K,1.1)}
function dual(d,c,z){line(d,c,z*4,.15);line(d,c,z+2,.87);line(d,W,z*.55,.87)}
function plate(x,y,w,h,c=Y,d=24){
 rect(x,y,w,h,1,K)
 let s=''
 for(let u=x;u+d<=x+w;u+=d)s+='M'+u+' '+(y+h)+'l'+d*.37+'-'+h+'h'+d*.47+'l-'+d*.37+' '+h+'Z'
 path(s,c)
}
function pipe(d,w,t='#464574'){
 line(d,K,w+6);line(d,t,w);line(d,'#b5d0ff',w*.23,.36)
}
function startScene(){
 start(1360,800)
 grad('dusk',['#110e27','#2e1f4e','#513473','#361c44','#1f2237','#172036'])
 grad('deck',['#343757','#222244','#251e39','#161026'])
 grad('face',['#59536b','#383953','#242545','#171a34'])
 grad('hard',['#635d85','#393856','#211e38','#13102b'])
 grad('steel',['#b2b9dc','#727994','#4a5174','#27284b'])
 grad('rails',['#282745','#655d8a','#363457','#222643','#161835'],1)
 grad('alloy',['#635b75','#a8a7bc','#3e4462','#2b2745'],1)
 grad('dark',['#3a375b','#1f2046','#0e1635'])
 grad('city',['#312348','#704363','#cf5944','#ffd66a'])
 grad('ramp',['#265a78','#35526e','#424463','#70444a','#8e413a'],1)
 grad('plate',['#2b4269','#262b4d','#2a243b','#542c3f'],1)
 grad('head',['#546290','#2d3050','#1d1c37'])
 grad('head2',['#604568','#442842','#211c36'])
 grad('pipe',['#646784','#303550','#1c1b35'],1)
 grad('fire',['#edf3ae','#ffbd52','#ff641f','#981346'])
 grad('aqua',['#ebffff','#85fcf8','#13d5e8','#1279a9'])
 grad('blue',['#ccfdff','#47cdff','#2c99d1','#23477a'])
 grad('rust',['#e59138','#c76527','#943d2d','#4c2947'])
 grad('garage',['#0d152e','#263d5d','#29465e','#1b2039','#1d1537'])
 grad('panel',['#57728b','#31435d','#1a2c4c'])
 grad('tube',['#2b3c5a','#6793a8','#4a7291','#283f5e','#142540'],1)
 grad('tarmac',['#425572','#233353','#122341'])
 defs()
}
function audience(x,y,m,right,dist){
 let style=rnd(0,6),cool=right?'#ec6853':'#5dcde9',visor=[cool,cool,cool,Y,'#ff88dd','#929bff'][rnd(0,5)],f=right?'head2':'head'
 zoom(x,y,m,rnd(-11,11))
 if(!dist){
  for(let i of [-1,1]){
   if(rnd(0,2))continue
   group('scale('+i+' 1)')
   let h=rnd(-31,-13)
   line('M11 13L26 4L30 '+h,K,10)
   line('M11 13L26 4L30 '+h,'#453e64',5)
   rect(23,h-9,14,16,3,f,K,2)
   line('M26 '+(h-5)+'h7',cool,1.5)
   end()
  }
  path('M-21 16L-18 7L-6 1H6L18 7L21 16V28H-21Z',f,K,2.6)
  if(style%2===0)rect(-6,12,12,5,1,visor,K,1,.68)
 }
 if(style===6||style===1){
  seg(-9,-12,-6,-29,K,3)
  circ(-6,-29,2.5,visor)
 }
 if(style===2)path('M-24-23L-21 2H21L24-23L11-9H-11Z',f,K,2.6)
 if(style===5)path('M-5-16L0-29L8-16Z',visor)
 rect(-18,-19,36,27,style===0?12:5,f,K,2.5)
 line('M-12-17H11',cool,1.8,.68)
 if(style===0){
  circ(0,-4,9,K);circ(0,-4,5.5,visor);circ(-1,-6,2,W)
 }else if(style===3||style===6){
  rect(-16,-10,32,10,4,K);rect(-12,-7,24,4,2,visor)
 }else{
  line('M-12-5H12',K,12)
  if(style===4)path('M-12-9L-3-3V-1H-12ZM12-9L3-3V-1H12Z',visor)
  else{circ(-7,-5,3.5,visor);circ(7,-5,3.5,visor)}
 }
 end()
}
function scaffold(x,y,w,h){
 rect(x,y,w,h,0,'#161231')
 let d=''
 for(let u=x;u<x+w;u+=h*1.6)d+='M'+q(u)+' '+y+'l'+q(h*.8)+' '+h+' '+q(h*.8)+'-'+h
 line(d,'#494170',6)
 for(let t of [y,y+h])rect(x,t-4,w,8,1,'steel',K,2)
}
function spotlight(x,y,c,r=1){
 zoom(x,y,r,13)
 box(-68,-26,136,52,'hard')
 for(let col=-54;col<=56;col+=18){
  for(let row of [-10,10]){
   circ(col,row,8,K)
   circ(col,row,6,c)
   circ(col,row,4,W)
  }
 }
 haze(0,1,104,54,c,.8)
 seg(-64,24,64,24,c,3)
 end()
}
function cage(){
 let mesh=''
 for(let x=-340;x<1510;x+=56){
  mesh+='M'+x+' 209l273 260M'+x+' 209l-273 260'
 }
 line(mesh,'#090e23',2.1,.66)
 for(let x of [13,228,502,852,1132,1347]){
  rect(x-7,205,14,267,0,'rails',K,3)
  rect(x-9,384,18,91,3,'dark',K,3)
  seg(x-5,390,x-5,458,x<680?C:R,1.5,.63)
 }
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  rect(0,464,680,66,0,'dark',K,5)
  for(let x=4;x<644;x+=105){
   path('M'+x+' 475h95l-9 33H'+(x+10)+'Z','hard',K,3)
   line('M'+(x+20)+' 478h55',c,3,.8)
   line('M'+(x+38)+' 486l8 7-8 7m11-14l8 7-8 7',c,3.5,.64)
  }
  dual('M0 464H626L650 469H680',c,2)
  box(-20,210,103,297,'hard',K,5)
  rect(2,219,64,271,5,'dark',K,3)
  for(let x of [8,59])dual('M'+x+' 231V468',c,3)
  for(let y=237;y<455;y+=26)line('M18 '+y+'l14 12 14-12',c,6,.88)
  for(let y of [205,317,454]){
   rect(-3,y,95,23,4,'steel',K,4);plate(7,y+3,70,16,c,16);screw(84,y+12)
  }
  for(let y of [253,354,427]){
   line('M83 '+y+'l90 3',K,11)
   line('M83 '+y+'l90 3',c,4,.32)
  }
 })
}
function arenaDeck(){
 rect(0,511,1360,300,0,'plate')
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  path('M0 514H675L656 739L0 751Z',c,null,0,.05)
  for(let x=20;x<670;x+=125)seg(x,514,2*x-680,764,K,2.5,.58)
  for(let y of [557,613,701,768])seg(0,y,680,y,K,2,.55)
  haze(21,577,196,112,c,.43)
  for(let k=0;k<5;k++){
   let x=12+k*32
   line('M'+x+' 571l23 21-23 21',c,8,.7-k*.1)
  }
 })
 ell(680,611,595,105,K)
 ell(680,599,595,105,'ramp',K,4)
 ell(680,591,585,97,'plate',K,5)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  const arc=(a,b)=>'M679 '+(592-b)+'A'+a+' '+b+' 0 0 0 679 '+(592+b)
  dual(arc(576,97),c,4)
  line(arc(540,83),c,3,.52)
  line(arc(274,61),c,4,.38)
  for(let j of [-1,1])for(let k=0;k<14;k++){
   let a=Math.PI*.5*(k+.5)/14
   seg(680-554*Math.sin(a),592+j*89*Math.cos(a),680-572*Math.sin(a),592+j*96*Math.cos(a),c,2.6,.73)
  }
  for(let k=0;k<2;k++)line('M'+(540+k*26)+' 575l27 17-27 17',c,6,.56)
  ell(359,594,178,27,c,null,0,.07)
  haze(360,592,190,43,c,.29)
 })
 rect(675,498,10,196,2,'#9792ab',K,1,.38)
 ell(680,592,105,39,'hard',K,4)
 ell(680,592,91,30,'plate','#aa92c8',2,.58)
 path('M640 579L663 583L680 572L697 583L720 579L707 600H653ZM655 604H705L701 609H660Z','#ac9ad6',K,2,.54)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  path('M0 677L110 692L319 735L680 746V800H0Z','hard',K,4)
  path('M0 700L316 754L680 766V800H0Z','dark',K,3)
  dual('M0 686L301 740L680 756',c,3)
 })
}
function pit(){
 startScene()
 rect(0,0,1360,800,0,'dusk')
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  haze(158,254,620,222,c,.45)
  for(let x=48;x<=600;x+=127){
   box(x-39,54,79,334,'hard');box(x-25,54,50,328,K)
   seg(x-18,70,x-18,310,c,3,.6)
   for(let y=99;y<247;y+=37)rect(x-20,y,37,13,1,'steel',K,1)
  }
 })
 for(let row=0;row<3;row++){
  const y=240+row*75
  let step=[36,46,60][row]
  for(let x=24;x<1360;x+=step){
   audience(x+rnd(-4,4),y+rnd(-10,5),[.72,.90,1.20][row],x>680,row===0)
  }
  rect(-5,y+17,1370,24,1,'hard',K,4)
  for(let i=0;i<2;i++)side(i,(c,t)=>{
   for(let x=45;x<=638;x+=110){
    seg(x,y+25,x+75,y+25,c,3,.72);rect(x+84,y+21,14,12,1,K)
   }
  })
 }
 rect(0,210,1360,265,0,'#100f36',null,0,.42)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  path('M141 173H246L678 510H309Z',c,null,0,.09)
  path('M343 190H403L583 511H430Z',t,null,0,.085)
  path('M40 180H106L233 523H20Z',c,null,0,.07)
  haze(49,345,241,249,c,.23)
 })
 scaffold(0,119,1360,78)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  spotlight(196,174,c,1.19);spotlight(403,170,c,.68)
  for(let x=50;x<665;x+=132)lamp(x,197,c,2.7)
  line('M13 0Q199 142 303 25L347-5',K,11)
  line('M375-10Q430 162 540 69L594-6',K,6)
 })
 cage()
 // Skull and spanners mark the center of the cage.
 path('M577 147H783V281L678 329L577 281Z','hard',K,6)
 path('M586 157H774V275L678 319L586 275Z','dark',K,4)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  line('M593 168V269L676 308',c,3)
  line('M621 274L721 188','#705789',9)
  line('M731 187L722 196L715 190L721 181','#705789',7)
 })
 path('M640 201L650 211L680 184L710 211L720 201V229L714 240V256L698 256V268H662V256H646V240L640 229Z','#362454',K,4)
 path('M636 183L658 195L680 174L702 195L724 183L714 209H646Z','#fcab43',K,3)
 path('M651 225L674 233L669 241H654Z',C);path('M709 225L686 233L691 241H706Z',R)
 for(let x=669;x<696;x+=11)seg(x,251,x,263,'#de96ea',4)
 haze(680,227,90,100,L,.2)
 for(let i=0;i<158;i++){
  const x=rnd(0,1360),y=rnd(176,505)
  if(x>584&&x<780&&y<306)continue
  seg(x,y,x+rnd(0,3),y-rnd(0,5),rnd(0,1)?Y:x<680?A:R,rnd(1,3),rnd(4,9)*.1)
 }
 arenaDeck()
 save('pit')
}
pit()
function gantry(){
 rect(0,0,1360,800,0,'garage')
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  // service pillars, reel gear and storage bays
  for(let x=10;x<621;x+=120){
   box(x,-10,110,550,'panel')
   box(x+7,43,96,461,'dark')
   for(let y=72;y<489;y+=79)rect(x+7,y,96,16,2,'panel',K,2)
   seg(x+7,36,x+7,493,'#5891af',2,.83)
  }
  for(let x of [70,186,273])pipe('M'+x+' 50V523',25)
  for(let v=0;v<3;v++)pipe('M0 '+(v*23+80)+'H'+(160+v*43)+'L'+(189+v*43)+' '+(v*23+112)+'V536',13,'#42688a')
  seg(112,363,112,467,A,4,.7)
  rect(12,187,230,188,6,'panel',K,5)
  rect(23,200,207,165,3,'#0e1c33',K,3)
  for(let x=36;x<222;x+=24){
   for(let y=210;y<352;y+=23)circ(x,y,3,'#345772')
  }
  // Pegboard with large wrenches, sockets and pliers.
  for(let j=0;j<4;j++){
   zoom(55+j*44,246+(j%2)*3,1-j*.1,j*4-4)
   path('M-8-19L-8-4L0 0L8-4V-19Q26-6 14 8L8 15L7 77L13 83Q17 103 0 104Q-18 103-13 83L-7 77L-8 15L-14 8Q-26-7-8-19Z','tube',K,3)
   circ(0,92,7,D,K,2);seg(-3,16,-3,73,'#7694ac',2.1)
   end()
  }
  box(12,169,230,31,'pipe')
  dual('M36 186H212',i?Y:A,3)
  // Rack
  box(-30,387,308,144,'hard',K,5)
  for(let j=0;j<3;j++){
   box(-10,399+j*41,176,37,'panel')
   box(18,403+j*41,119,13,'steel')
   seg(28,428+j*41,134,428+j*41,K,2)
  }
  for(let x of [183,205,227])box(x,402,17,103,'pipe',K,2)
  box(-12,371,285,19,'steel',K,5)
  // Layered archive of replacement microprocessors.
  for(let j=0;j<2;j++){
   let x=34+116*j
   box(x,354,79,16,'pipe',K,2)
   for(let k=0;k<4;k++)rect(x+11+k*15,356,9,9,2,k===i?C:'#23486a')
  }
  for(let x of [268,384]){
   box(x,15,56,514,'tube',K,5)
   rect(x+9,48,40,450,2,'dark',K,4)
   for(let y=89;y<458;y+=55){
    rect(x+12,y,34,41,5,'pipe',K,3)
    if(y%3)rect(x+19,y+4,20,24,2,i?'rust':'blue')
   }
   for(let y of [35,142,350,480]){
    box(x-13,y,83,29,'steel')
    plate(x-2,y+6,62,16,'#e09c46',15)
   }
  }
  // Upgrade vats with fill gauge
  box(317,255,78,262,'hard',K,5)
  rect(322,260,68,244,24,'tube',K,3)
  rect(333,288,46,183,6,K)
  rect(340,293,32,173,6,i?'fire':'aqua')
  for(let y=303;y<460;y+=17)rect(337,y,22,3,1,K)
  for(let y of [227,274,400,471])box(311,y,90,20,'panel',K,3)
  haze(356,365,61,116,i?OR:C,.31)
  box(310,179,89,62,'panel')
  circ(354,208,23,K,'#5786a8',3);circ(354,208,19,'#173556')
  line('M342 209A12 12 0 0 1 366 209',A,4)
  seg(354,208,360,195,Y,2.3)
  circ(354,208,3,OR)
 })
}
function pressureDoor(){
 path('M371 539V150L485 38H875L989 150V539Z','dark',K,5)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  path('M396 513V164L488 72H671V513Z','panel',K,4)
  box(413,168,31,308,'pipe')
  dual('M428 190V452',A,3.4)
  box(385,451,69,70,'panel')
  rect(395,468,49,44,4,K)
  for(let k=0;k<4;k++)seg(404,475+k*9,435,475+k*9,'#496583',3)
 })
 zoom(680,310)
 for(let j=0;j<24;j++){
  group('rotate('+j*15+')')
  path('M-33-197L-24-233H24L33-197Z','panel',K,5)
  screw(0,-217,5)
  end()
 }
 circ(0,0,215,'#324864',K,5)
 circ(0,0,208,'#102139','#66859b',2)
 circ(0,0,191,'#28405b','#152338',7)
 circ(0,0,181,'#223955','#617690',2)
 for(let j=0;j<36;j++){
  group('rotate('+j*10+')')
  if(j%3!==0){
   seg(-12,-199,12,-199,A,4,.73)
   seg(-11,-198,12,-198,C,11,.13)
  }else{
   rect(-16,-207,32,15,1,'steel',K,2)
   screw(0,-199,4)
  }
  end()
 }
 // Interlocking center door.
 for(let j=0;j<12;j++){
  group('rotate('+j*30+')')
  path('M-42-169H42L0-50H-14Z','#1b314c','#263c5b',2)
  path('M-38-160H21L-7-74Z','#243853')
  end()
 }
 circ(0,0,91,'#223451','#15223d',3)
 circ(0,0,75,'#1f2c47','#465973',5)
 circ(0,0,57,'#172b47',K,4)
 line('M0-186V185',K,8)
 line('M5-182V182','#30435c',2)
 end()
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  for(let y of [194,278,362]){
   rect(439,y,53,78,5,'tube',K,4)
   rect(446,y+5,39,67,5,'dark',K,3)
   for(let k=0;k<3;k++)rect(455,y+13+k*18,20,12,2,'#5e7897')
   seg(445,y+12,445,y+58,'#adbcbd',2)
  }
 })
 haze(680,313,248,325,A,.12)
}
function plinth(){
 rect(0,524,1360,283,0,'tarmac')
 for(let i=0;i<14;i++)seg(46+i*100,524,-1024+260*i,800,K,3,.56)
 for(let y of [542,602,675,759]){
  seg(0,y,1360,y,K,4,.72);seg(0,y+3,1360,y+3,A,1,.26)
 }
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  haze(350,532,124,72,i?OR:C,.24)
  for(let j=0;j<23;j++){
   let x=rnd(250,422),y=rnd(529,554)
   seg(x,y,x+rnd(4,31),y,i?Y:A,2,.24)
  }
  line('M333 554L97 788',Y,7,.37)
  line('M335 566L131 779',Y,3,.37)
 })
 ell(680,655,520,87,K,null,0,.63)
 ell(680,642,484,89,'panel',K,6)
 rect(196,603,968,40,2,'panel',K,5)
 for(let j=0;j<42;j++){
  let angle=(j+.5)*Math.PI/42,x=680+474*Math.cos(angle),y=636+86*Math.sin(angle)
  seg(x,y-18,x,y+3,K,6)
 }
 ell(680,618,479,91,'steel',K,5)
 ell(680,610,480,90,'panel',K,4)
 ell(680,610,446,72,'dark',K,3)
 ell(680,610,421,64,'tarmac','#172640',4)
 ell(680,610,410,61,null,A,2,.67)
 for(let j=0;j<64;j++){
  let a=j*Math.PI/32
  seg(680+452*Math.cos(a),610+76*Math.sin(a),680+472*Math.cos(a),610+84*Math.sin(a),j%4===0?A:Y,4.2,.86)
 }
 ell(680,607,303,49,'panel',K,3)
 ell(680,606,287,45,'tarmac','#6483a0',2)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  let x=390
  line('M397 591L366 605L397 619M377 591L344 605L377 619',Y,5)
  box(461,685,227,42,'tube',K,6)
  plate(480,694,182,24,Y,26)
  screw(472,707,5)
 })
 box(660,685,40,43,'dark',K,4)
 lamp(680,706,A,6)
 haze(680,605,303,57,C,.32)
}
function serviceLights(){
 scaffold(0,23,1360,52)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  line('M43-5Q151 148 345-3M165-3Q372 215 514 27M143 0Q246 267 484 64',K,5)
  box(20,44,252,27,'panel',K,4)
  dual('M38 63H255',A,2)
  for(let x of [82,216]){
   seg(x,54,x,97,K,8)
   path('M'+(x-21)+' 122l10-25h22l10 25Z','rust',K,3)
   seg(x-18,123,x+18,123,Y,6)
   haze(x,130,72,51,Y,.35)
   path('M'+(x-18)+' 126h36l57 218h-150Z',Y,null,0,.06)
  }
  // Flexible service arms flank the turntable.
  zoom(374,100,i?1:1)
  path('M-35-66H35V-10L20 3V36H-14V6L-35-10Z','rust',K,5)
  line('M9 12L83 61L61 109',K,36)
  line('M9 12L83 61L61 109','#be772b',27)
  line('M11 9L86 58L79 79','#ffd78b',5)
  for(let [x,y] of [[0,12],[83,62],[61,109]]){
   circ(x,y,21,'#536480',K,5);circ(x,y,11,D,K,2)
   screw(x,y,6)
  }
  line('M45 114L28 144L37 161M76 121L89 141L76 161',K,13)
  line('M45 114L28 144L37 161M76 121L89 141L76 161','#ac93a5',7)
  end()
 })
 for(let x of [509,851])pipe('M'+x+' 0V95',16)
 path('M460 108L495 63H865L900 108L848 132H512Z','hard',K,6)
 box(495,97,370,28,'dark',K,4)
 for(let i=0;i<3;i++){
  const x=511+i*118
  rect(x,104,100,15,4,A);seg(x+7,111,x+92,111,W,6)
  haze(x+50,119,94,36,A,.52)
 }
 path('M511 123H849L1091 607H269Z',A,null,0,.06)
 path('M557 123H803L949 607H411Z',A,null,0,.05)
 haze(680,164,237,141,A,.12)
 for(let i=0;i<114;i++){
  let y=rnd(132,610),x=680+rnd(-120-y*.25,120+y*.25)
  circ(x,y,rnd(1,2),i%4===0?Y:W,null,0,rnd(2,5)*.1)
 }
}
function toolbox(x,y,m){
 zoom(x,y,m)
 box(1,4,193,100,'panel',K,5)
 box(7,17,177,74,'dark',K,3)
 line('M22 20L172 87M172 20L22 87','#495576',7)
 for(let x of [12,153]){
  box(x,-6,25,114,'steel',K,4)
  for(let y of [5,96])screw(x+13,y,5)
 }
 box(66,29,61,48,'tube',K,4)
 plate(73,38,49,25,OR,16)
 end()
}
function garage(){
 startScene()
 gantry()
 pressureDoor()
 plinth()
 serviceLights()
 toolbox(-9,468,1.3);toolbox(89,566,.82);toolbox(5,637,1)
 toolbox(1192,472,1.14);toolbox(1156,584,1.31)
 for(let i=0;i<2;i++)side(i,(c,t)=>{
  pipe('M-9 584Q75 587 73 667T185 738H380L452 802',14)
  pipe('M-10 599Q60 607 53 679T164 765H314L365 810',10,'#a45638')
  lamp(73,666,OR,4)
 })
 save('garage')
}
garage()
