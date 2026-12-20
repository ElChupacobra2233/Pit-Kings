// Iron Valley field worker, facing right. The origin stays at (64,140).
// Run from the project root with node tests/worker.cjs.
const fs=require('fs')
const k='#071625',shade='#14263a',d='#213c56',b='#407197',ice='#3ff9ff',w='#fffdf5',gold='#ffba1b',orange='#ed6e13',ruby='#e04234',butter='#ffeb73',skin='#ffc384',rust='#9c4928',tan='#e69949',leather='#844128',purple='#342032'
const blend=name=>'url(#wrk'+name+')'
const metal=blend('metal'),yellow=blend('yellow'),visor=blend('visor'),denim=blend('denim'),bronze=blend('bronze'),amber=blend('amber')
let s=''
function gradient(name,colors){
 s+='<linearGradient id="wrk'+name+'" x1="0%" y1="0%" x2="0%" y2="100%">'+colors.map((v,i)=>'<stop offset="'+Math.round(100*i/(colors.length-1))+'%" stop-color="'+v+'"/>').join('')+'</linearGradient>'
}
function el(t,attr,fill,stroke,weight=3){s+='<'+t+' '+attr+' fill="'+(fill||'none')+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+weight+'"':'')+'/>\n'}
const path=(u,...r)=>el('path','d="'+u+'"',...r)
const dot=(x,y,r,...q)=>el('circle','cx="'+x+'" cy="'+y+'" r="'+r+'"',...q)
const box=(x,y,z,h,r,...q)=>el('rect','x="'+x+'" y="'+y+'" width="'+z+'" height="'+h+'" rx="'+r+'"',...q)
const group=(transform)=>s+='<g transform="'+transform+'">\n'
const end=()=>s+='</g>\n'
const move=(x,y,r=0)=>group('translate('+x+' '+y+') rotate('+r+')')
const rotate=(r,x,y)=>group('rotate('+r+' '+x+' '+y+')')
const line=(d,stroke,sz)=>path(d,null,stroke,sz)
function begin(){
 s='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="144" viewBox="0 0 128 144"><defs>'
 gradient('metal',['#eefaff','#8ab3cf','#526e97'])
 gradient('yellow',['#ffec83','#ffcf27','#ffac0c','#f9820f'])
 gradient('visor',['#048bba','#14e3ef','#1b7ccb','#014779'])
 gradient('denim',['#38aff5','#1c78cf','#234b9b'])
 gradient('bronze',['#ed9f49','#b45c29','#793327'])
 gradient('amber',['#ffd942','#eb8122','#b24512'])
 s+='</defs><g stroke-linecap="round" stroke-linejoin="round">\n'
}
function finish(j){end();fs.writeFileSync('CutForParts/art/worker'+j+'.svg',s+'</svg>\n')}
// Each boot hinges at the ankle. Drop it to the ground on heel strike and toe-off.
function leg(near,foot,bounce){
 const [toeX,lift,angle,kneeX]=foot
 const hipX=near?56:72,hipY=105+bounce
 const th=angle*Math.PI/180
 const contact=Math.max(-9*Math.sin(th),17*Math.sin(th))+12*Math.cos(th)
 const ankleY=Math.round((138-lift-contact)*10)/10
 const kneeY=Math.round((hipY+ankleY)/2)-1
 const seg='M'+hipX+' '+hipY+'L'+kneeX+' '+kneeY+'L'+toeX+' '+ankleY
 line(seg,k,23);line(seg,near?'#1c6ac0':'#25467e',17)
 line('M'+(hipX-4)+' '+hipY+'L'+(kneeX-4)+' '+kneeY+'L'+(toeX-4)+' '+ankleY,near?'#52bffe':'#3366ad',3.4)
 move(toeX,ankleY,angle)
 box(-10,-6,21,7,2,near?denim:'#477196',k,2.4)
 path('M-9 -2H9L11 2Q19 2 19 7V11Q14 13 -10 11Z',near?bronze:'#824431',k,3.5)
 path('M-10 7H19V11L16 12H2L0 10L-2 12H-10Z',shade,k,2)
 line('M7 4L2 4M6 0L2 0',near?butter:'#e99642',2)
 line('M12 4H15',near?'#fdce73':'#ba8053',2.5)
 end()
}
function glove(x,y,r,near){
 move(x,y,r)
 path('M-8 -6L1 -10Q6 -10 8 -6L9 2Q9 8 4 9H-5Q-10 8 -10 3L-8 -2Z',near?bronze:'#9e522b',k,3)
 path('M3 -6Q8 -11 11 -7Q13 -2 9 0L4 1L1 -1Z',tan,k,2.3)
 line('M-6 1V5M-1 1V5M4 1V5','#673127',1.8)
 line('M-5 -4L-2 -6','#ffd075',2.8)
 end()
}
function arm(near,pose,bounce){
 const [x,y,r]=pose
 const shoulderX=near?45:78,shoulderY=83+bounce
 const elbowX=Math.round((x+shoulderX)/2)-3,elbowY=Math.max(93+bounce,y-9)
 const sleeve='M'+shoulderX+' '+shoulderY+'L'+elbowX+' '+elbowY+'L'+x+' '+y
 line(sleeve,k,21);line(sleeve,near?'#ef7522':'#b85428',15)
 line('M'+(shoulderX-3)+' '+shoulderY+'L'+(elbowX-3)+' '+elbowY,near?'#ffc342':'#e89137',4)
 const angle=Math.atan2(x-elbowX,y-elbowY)
 move(x-9*Math.sin(angle),y-9*Math.cos(angle),-Math.round(180*angle/Math.PI))
 box(-10,-3,20,7,2,'#efaa36',k,2)
 line('M-7 -1H2',butter,2.4)
 end()
 if(!near){
  // Forged spanner with open jaw and socket end.
  move(x,y,r)
  path('M-4 9V-12Q-15 -20 -5 -31L-3 -22L4 -21L8 -26Q16 -14 4 -11V9Q10 17 1 18Q-8 18 -4 9Z',metal,k,3)
  dot(0,13,2.5,d)
  line('M-2 -16L2 -15',w,2)
  end()
 }
 glove(x,y,near?r:r*.3,near)
}
function torso(n){
 move(n.lean,n.bounce)
 // Back-mounted tool roll and handle.
 box(28,81,27,27,5,d,k,4)
 box(28,85,7,17,3,amber,k,2.5)
 path('M48 75L71 74Q82 76 83 88L85 104L79 111H45L40 101L40 85Z',denim,k,4)
 path('M49 77H78L73 90H57Z','#f98a26',k,2)
 path('M46 78L53 76L60 88H74L78 78L82 82L81 100H53Z',denim,k,2)
 line('M49 79L56 91M79 82L77 89','#6cdcf8',2)
 dot(57,89,2.8,gold,k,1.5);dot(77,89,2.8,gold,k,1.5)
 path('M61 93H73V99L67 103L61 99Z','#1a5eab','#82cee4',1.4)
 // Strap, buckle and side pouches.
 box(40,99,46,10,3,leather,k,3)
 box(47,98,14,13,2,bronze,k,2)
 box(48,99,12,5,2,tan,k,1.3)
 dot(54,103,1.2,butter)
 box(68,99,13,10,1.8,yellow,k,2)
 box(71,102,6,4,.5,d)
 // Scarf and short fluttering ends.
 path('M52 74L30 '+(69+n.wind)+'L16 '+(74+n.wind)+'L23 '+(78+n.wind)+'L18 '+(84+n.wind)+'L40 79L49 83Z',ruby,k,3)
 line('M23 '+(75+n.wind)+'L34 '+(74+n.wind),'#ff8968',2.2)
 path('M46 69Q63 76 79 70L81 79Q65 89 44 78Z',ruby,k,3)
 line('M48 76L59 80','#ffa66a',2.5)
 end()
}
function head(n){
 move(n.lean,n.bounce)
 rotate(n.nod,62,73)
 // Close-cropped hair, chin and grin.
 path('M30 37Q19 43 25 58L20 60L29 64L27 69L40 70Q47 77 64 72L66 32Z','#6f3726',k,4)
 path('M38 42L92 42Q98 48 94 59L97 61L94 66Q92 77 76 77Q51 78 40 68Z',skin,k,3.7)
 path('M43 48L80 46L66 62L55 64Q56 71 69 75Q45 74 43 63Z','#e47e47')
 path('M62 48L92 44V57Q88 67 73 62Q59 70 50 62Z','#e08749')
 line('M73 68Q79 72 84 67','#57252a',2.8)
 line('M62 67H66','#ef7753',3)
 dot(89,65,1.6,'#b45c3c')
 // Welding glasses, their strap and cheek guard.
 path('M24 43H89V54L39 60H26Z',d,k,3.3)
 line('M29 50H58',b,3)
 for(const [x,y,r] of [[87,50,13],[62,50,16]]){
   dot(x,y,r,metal,k,3.5);dot(x,y,r-4,visor,k,2.7)
   path('M'+(x-r*.58)+' '+y+'Q'+x+' '+(y-r)+' '+(x+r*.52)+' '+(y-r*.29)+'Q'+x+' '+y+' '+(x-r*.52)+' '+(y+r*.25)+'Z',ice)
   line('M'+(x-6)+' '+(y+1)+'l4 -5',w,2.8)
   dot(x+4,y+1,2,ice)
 }
 dot(36,52,12,amber,k,3.3);dot(35,52,7,d,k,2)
 box(32,48,5,8,1,'#76a5b8')
 // Hard hat, inset safety stripes, and upturned visor.
 path('M23 39Q26 7 57 7Q90 5 99 38L97 42H25Z',yellow,k,4.5)
 path('M25 36Q29 14 49 11L41 19L36 32L46 39Z','#ff980e')
 path('M53 27Q53 12 60 7Q68 3 74 8Q77 16 78 30L71 32L65 10L60 28Z',yellow,k,3)
 path('M83 17Q92 23 94 34L85 33Z',orange)
 line('M36 22Q40 15 48 14','#fff5b2',4.5)
 line('M58 22L61 11L68 10',butter,2)
 path('M29 32L47 30L44 36H28Z',orange)
 line('M33 30L32 34M40 29L39 33',rust,2.8)
 path('M22 36Q65 29 94 31L109 34Q116 40 106 42L28 45Q16 46 18 40Z',yellow,k,3.7)
 line('M27 38L51 35L89 34',butter,2)
 path('M72 19L82 18L88 26L85 38L67 38L65 30Z',metal,k,3)
 dot(77,28,7,ice,k,2.6);dot(76,27,3.2,w)
 end();end()
}
const frames=[
 // Back foot, front foot, tool hand, near hand, torso bob, head nod, scarf flutter, lean.
 [[73,0,0,75],[50,0,0,51],[93,98,35],[40,105,1],0,0,0,0],
 [[51,0,16,67],[79,0,-9,70],[85,100,33],[29,99,24],0,2,0,1],
 [[56,6,21,72],[68,0,0,69],[88,98,32],[35,105,16],2,4,2,1],
 [[77,4,-8,83],[54,0,0,59],[94,93,26],[49,102,-12],-2,1,-3,2],
 [[88,0,-9,85],[38,0,16,53],[101,91,23],[61,97,-27],0,2,-1,2],
 [[76,0,0,79],[45,6,21,64],[98,94,24],[55,102,-18],2,4,2,1],
 [[62,0,0,69],[66,4,-8,72],[92,97,28],[41,101,12],-2,1,-3,2]
]
for(let i=0;i<frames.length;i++){
 begin()
 const [far,near,fhand,nhand,bounce,nod,wind,lean]=frames[i],n={bounce,nod,wind,lean}
 arm(false,fhand,bounce);leg(false,far,bounce);leg(true,near,bounce);torso(n);arm(true,nhand,bounce);head(n)
 finish(i)
}
