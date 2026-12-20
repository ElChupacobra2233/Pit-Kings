// PIT KINGS • seven registered interchangeable fighting mechs. Run node tests/fighter_art.cjs from project root.
const fs=require('fs');
const root='CutForParts/art/';
const k='#081322', ink='#101e2c', d='#1c2f44', n='#345271', s='#577796', e='#90afc5', l='#dbeff5', w='#fff7c5', glow='#12ecff';
const burnt='#87351c', o='#de580b', orange='#f3900a', gold='#ffbb0f', y='#ffcb24', shine='#ffe775', black='#050c15';
let out='', defs='', id='';
function grad(name, stops, radial=false, hz=false) {
 const tag = radial?'radialGradient':'linearGradient', direction=radial?'':' x1="0%" y1="0%" x2="'+(hz?'100%':'0%')+'" y2="'+(hz?'0%':'100%')+'"';
 defs+='<'+tag+' id="'+id+name+'"'+direction+'>'+stops.map((stop,i)=>{let [pos,col]=Array.isArray(stop)?stop:[i/(stops.length-1),stop];return '<stop offset="'+Math.round(100*pos)+'%" stop-color="'+col+'"/>'}).join('')+'</'+tag+'>\n'
 return 'url(#'+id+name+')';
}
let yellow, orangeY, chrome, steel, petrol, tube, copper, sky, glass;
function start(name){
 id=name;out='';defs='';
 yellow=grad('Y',[shine,[.15,y],[.6,gold],orange]);
 orangeY=grad('O',[orange,gold,[.5,y],[.82,orange],o],false,true);
 chrome=grad('T',[d,[.2,n],[.3,e],[.4,l],[.47,s],[.73,n],[.92,d],s],false,true);
 steel=grad('S',[e,[.18,s],[.4,n],d,'#101f35']);
 petrol=grad('D',[n,d,k]);tube=grad('B',[s,n,d,d,k]);
 copper=grad('C',['#ff9c3d',[.24,'#ffdd79'],[.37,'#ff8a30'],[.62,'#d74812'],[.83,'#8c2b18'],'#f28524']);
 sky=grad('A',['#cffffc','#28ffff','#00c4ea','#057abe'],true);
 glass=grad('G',['#064277','#0bf3ff','#cfffff','#11f9f5','#01b8dc','#12557b']);
}
const put=(name,attrs,fill='none',stroke='',sw=0)=>{out+='<'+name+' '+attrs+' fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+sw+'"':'')+'/>\n'};
function path(a,f,b='',t=0){put('path','d="'+a+'"',f,b,t)}
function edge(a,b=k,t=2){path(a,'none',b,t)}
function rect(x,y,w,h,r,f,b='',t=0){put('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"',f,b,t)}
function circ(x,y,r,f,b='',t=0){put('circle','cx="'+x+'" cy="'+y+'" r="'+r+'"',f,b,t)}
function ell(x,y,rx,ry,f,b='',t=0){put('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"',f,b,t)}
function g(tr,fn){out+='<g transform="'+tr+'">\n';fn();out+='</g>\n'}
function pair(a,fn){fn();g('translate('+a+' 0) scale(-1 1)',fn)}
function screw(x,y,r=3){circ(x,y+.6,r+.9,k);circ(x,y,r,steel);edge('M'+(x-r*.64)+' '+(y+.6)+'l'+(r*1.28)+' -1.4',ink,r*.62);circ(x-.65,y-r*.57,r*.24,l)}
function nut(x,y,r=4){
 let vertices=Array.from({length:6},(_,i)=>[(x+r*Math.sin(i*Math.PI/3)).toFixed(2),(y+r*Math.cos(i*Math.PI/3)).toFixed(2)]).map(a=>a.join(' ')).join('L');
 path('M'+vertices+'Z',steel,k,1.8);circ(x,y,r*.37,k);edge('M'+(x-r*.78)+' '+(y-r*.46)+'l'+r*.7+' '+(-r*.43),e,1.3)
}
function chip(x,y,a=1,f=burnt){g('translate('+x+' '+y+') scale('+a+')',()=>{
 path('M0 1L8 -2 7 1 14 -1 7 4 5 3 1 5Z',shine);
 path('M0 1L8 -2 7 1 14 -1 7 3.3 5 2 1 4Z',f);path('M1 1L8 -2 6 0 4 1Z',d);rect(14,2,2,2,0,f);rect(-2,4.5,1.5,1.5,0,f);
})}
function plate(x,y,r){circ(x,y,r,tube,k,3);circ(x,y,r-4,steel,k,1.5);nut(x,y,r*.5)}
function cable(str,th,accent=s){edge(str,k,th+4);edge(str,d,th);edge(str,accent,th*.36)}
function end(w,h){fs.writeFileSync(root+id+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n<defs>\n'+defs+'</defs>\n<g stroke-linejoin="round" stroke-linecap="round">\n'+out+'</g>\n</svg>\n')}
const ice='#b7edff', iceHi='#efffff', iceMid='#5aabdc', iceLo='#36649a', indigo='#252456', lilac='#bc9bff', purple='#7545dd', magenta='#ec8bff';
function band(x,y,h,num,fill=k){for(let i=0;i<num;i++)path('M'+(x+i*h*.9)+' '+y+'h'+h*.46+'l'+(-h*.5)+' '+h+'h'+(-h*.46)+'Z',fill)}
function pipe(x,y,w,h){rect(x,y,w,h,4,chrome,k,3);for(let t of [y+2,y+h-11])rect(x-3,t,w+6,8,2,steel,k,2)}
function led(x,y,width,color){rect(x,y,width,6,2,k);rect(x+1,y+1,width-2,3,1,color);edge('M'+(x+3)+' '+(y+2)+'h'+(width-7),iceHi,1)}
function grid(x,y,w,h,ct,bg=petrol){rect(x,y,w,h,3,bg,k,2);for(let i=0;i<ct;i++){let t=y+3+i*(h-4)/ct;rect(x+3,t,w-6,(h-4)/ct*.6,1,black);edge('M'+(x+3)+' '+(t+(h-4)/ct*.61)+'h'+(w-6),s,1)}}
function polygon(x,y,r,n,fill,stroke=k,t=3,offset=0){
 let coords=[];
 for(let i=0;i<n;i++){let a=Math.PI*2*(i/n+offset); coords.push((x+Math.sin(a)*r).toFixed(2)+' '+(y-Math.cos(a)*r).toFixed(2))}
 path('M'+coords.join('L')+'Z',fill,stroke,t)
}
function radial(x,y,n,draw){for(let i=0;i<n;i++)g('rotate('+360*i/n+' '+x+' '+y+')',()=>draw(i))}
// The profile faces right. The far arm uses the exact same rig as the near arm.
const P=(d,f,b=k,t=4.6)=>path('M'+d+'Z',f,b,t), H=(d,f,l=3)=>edge('M'+d,f,l), F=(d,f)=>path('M'+d+'Z',f)
const tr=(x,y,a,z,fn)=>g('translate('+x+' '+y+') rotate('+a+') scale('+z+')',fn)
const tw=(x,y,r=6,f='#fff')=>tr(x,y,0,r/10,()=>F('0 -13L2 -2L12 0L2 2L0 13L-2 2L-12 0L-2 -2',f))
const sun='#fff7ac',cyan='#51fffd',white='#f7ffff',coal='#171a29',iris='#ee82ff',scarlet='#ff3d34',pink='#ff3167'
const palettes=[
 ['#fff6a0','#ffcd27','#ffa417','#db6104','#9e350d','#fff8ca','#ffdf64','#ffa517','#c15c00','#32edff','#0068cb'],
 ['#ffca66','#ff7824','#fa4016','#ae1711','#650d26','#fffef6','#ffedca','#d7bf8e','#765640','#5aff88','#007837'],
 ['#ffffff','#c7f3ff','#60b9f7','#3e71bf','#343373','#fffab4','#ffca2c','#e78208','#592831','#ef86ff','#7124cb'],
 ['#f6ffa0','#c0ff24','#65dd14','#159346','#0e493a','#edffff','#67ffef','#15d8c7','#065579','#ff476c','#cf0e59'],
 ['#ffba71','#ff462c','#d82728','#8b1531','#470f29','#fff7b0','#ffcb37','#fc7d16','#b1421f','#56fdff','#056bb5'],
 ['#69d9ff','#3887ff','#1447da','#221889','#26044c','#efffff','#69fff8','#11c8fa','#0c67da','#93fffa','#0164eb'],
 ['#abb2c0','#60718c','#293450','#241933','#120e1b','#ffeb9c','#ff922c','#ff4614','#ac1e13','#ff771c','#c81f0b']
]
let family,base,trim,lit,hi,lo,dark,metal,gem,grip,burn,ring,tint,edgeTint,power,eye
function begin(part){
 start('f'+family+'_'+part)
 const colors=palettes[family]
 hi=colors[5];lo=colors[8];dark=colors[4];lit=colors[9];tint=colors[6];edgeTint=colors[0]
 base=grad('base',colors.slice(0,5));trim=grad('trim',colors.slice(5,9))
 metal=grad('metal',['#f5fbff','#aebfcd','#647b93','#324457','#171d34'])
 gem=grad('gem',[white,hi,tint,lo],true)
 grip=grad('grip',[lo,tint,hi,tint,lo],false,true)
 burn=grad('burn',['#ffffa6','#ffbb15','#ff580a','#bb1215','#530b22'],true)
 ring=grad('ring',[colors[4],colors[2],colors[1],colors[0],colors[2],colors[3],colors[4]],false,true)
 eye=grad('eye',[white,lit,colors[10]],true)
 power=grad('power',[colors[10],lit,white,lit,colors[10]],false,true)
}
function stud(x,y,r=5,col=trim){circ(x,y,r,col,k,2);circ(x,y,r*.43,k);circ(x-1.5,y-1.8,r*.15,hi)}
function vent(x,y,num,w=34,d=10,c=lit){
 rect(x-5,y-5,w+10,num*d+7,4,petrol,k,3)
 for(let i=0;i<num;i++){rect(x,y+i*d,w,d*.61,1.5,c);rect(x+2,y+i*d,w-4,1,.4,white)}
}
function port(x,y,r=16,c=lit){
 circ(x,y,r,metal,k,4);circ(x,y,r*.75,black,k,2)
 circ(x,y,r*.55,c);circ(x-r*.16,y-r*.19,r*.18,white)
}
function crack(s,sz=3){H(s,k,sz*2.3);H(s,'#ff4410',sz*1.5);H(s,hi,sz*.6)}
function coil(x,y,z=1,a=-20){tr(x,y,a,z,()=>{
 rect(-14,-80,28,92,6,ring,k,4)
 for(let i=0;i<5;i++)rect(-22,-58+i*12,44,10,4,trim,k,3)
 port(0,-78,18);tw(-5,-83,10)
})}
function orb(x,y,r=21,col=eye){
 circ(x,y,r+7,metal,k,4);circ(x,y,r+3,black,k,2)
 circ(x,y,r,col,lit,2)
 H((x-r*.65)+' '+(y+r*.15)+'Q'+(x-r*.8)+' '+(y-r*.75)+' '+(x+r*.24)+' '+(y-r*.71),white,2.6)
 circ(x-r*.41,y-r*.35,r*.22,white);circ(x+r*.54,y+r*.33,r*.1,white)
}
function badge(x,y,z=1){
 tr(x,y,0,z,()=>{
  polygon(0,0,26,8,metal,k,3.5,1/16)
  polygon(0,0,21,8,black,k,2,1/16)
  if(family===4){
   P('-16 -10L-7 -4L0 -15L7 -4L16 -10L12 9L0 13L-12 9',trim,sun,1.8)
   P('0 -5L4 0L0 5L-4 0',base,k,1)
  }else if(family===6){
   P('-16 -8L-10 -15H10L16 -8V2L10 8L7 15H-7L-10 8L-16 2',burn,tint,2)
   F('-13 -6L-2 -3L-9 2L-13 0M13 -6L2 -3L9 2L13 0',k)
   for(let xx of [-4,0,4])H(xx+' 9v6',k,2)
  }else if(family===3){
   P('-14 -8L-4 -14H4L14 -8L10 4L3 15L0 6L-3 15L-10 4',base,edgeTint,1.7)
   F('-11 -5L-3 -2L-6 1M11 -5L3 -2L6 1',k)
  }else if(family===2){
   P('0 -18L14 0L0 18L-14 0',power,lit,1.6)
   F('0 -10L8 0L0 10L-4 0',indigo)
  }else{
   P('1 -15L-13 3H-2L-7 15L13 -5H3L9 -15',power,lit,1.8)
  }
 })
}
function finish(){end(420,400)}
function leg(){
 begin('leg')
 // Hip trunnion, offset hydraulic linkage and ankle.
 P('107 249L153 241L176 286L167 319L121 322L102 295',steel,k,5)
 circ(140,267,24,petrol,k,5);circ(140,267,14,chrome,k,3)
 P('121 279L174 278L160 320L124 360L78 356L66 330',petrol,k,6)
 tr(107,282,36,1,()=>{pipe(-14,-4,22,74);pipe(15,-4,16,67)})
 P('78 287L127 291L131 315L102 353L59 351L66 330L55 324',base,k,5)
 P('61 324L72 300L118 300L101 312L84 339L70 338L80 321',trim,k,3.2)
 H('69 318L77 306L103 305',hi,2.4)
 if(family===6)crack('62 323L78 317L81 327L102 306L118 311',2.9)
 if(family===4||family===2||family===3)P('84 295L42 277L62 311L92 319',trim,k,4)
 if(family===5){H('60 288L94 314L80 318L101 346',lit,4);tw(78,315,6)}
 P('111 276L155 272L175 290L165 313L135 320L114 306',base,k,4)
 P('138 278L155 278L169 290L151 300L142 294',trim,k,3)
 H('117 281L135 278',edgeTint,3);nut(128,299,5)
 // Broad heel with eight tread teeth.
 P('60 340H121L132 355L160 357L178 372L177 385L165 388H49L43 372L51 351',tube,k,5)
 for(let x=50;x<168;x+=17){rect(x,376,14,13,1,d,k,2);rect(x+1,380,11,2,0,s)}
 P('48 348L73 328L119 333L132 350L163 354L178 369L176 377L147 379L111 373H45',base,k,4.5)
 P('128 353L161 356L175 369H123L112 365',trim,k,3.5)
 F('134 356L159 359L166 363L126 362',hi)
 P('51 347L73 333L109 337L117 346L91 360L52 357',base,k,3.8)
 H('58 346L75 336L101 339',edgeTint,2.4)
 plate(83,349,15);led(56,363,44,lit);stud(147,362,3)
 if(family===0||family===1)band(133,357,10,3)
 if(family===4||family===3||family===6)for(let i=0;i<3;i++)P((129+i*16)+' 362l12 -1l8 17l-17 -3',trim,k,2.3)
 if(family===2||family===5)H('130 361L163 364',white,3)
 finish()
}
function motor(){
 begin('motor')
 // Fin, radiator or upstream battery vent. Open back contour behind the helmet.
 if(family===0||family===1||family===6){
  for(const [x,y,h] of [[90,156,65],[113,136,75]]){
   tr(x,y,-18,1,()=>{
    pipe(-15,-h,31,h+60)
    rect(-19,-h,39,18,5,base,k,4);rect(-15,-h+4,31,5,2,lit)
    vent(-8,-h+26,3,17,8,family===6?tint:dark)
    if(family===6){P('-13 -76L-19 -93L-9 -88L-7 -116L11 -92L17 -103L11 -75',trim,'#761222',2.8);F('-7 -76L-5 -91L5 -84L8 -77',sun)}
   })
  }
 }else if(family===5){
  coil(92,149,.85,-28);coil(124,137,1,-20)
  H('40 74L59 45L71 59L105 50',lit,4)
 }else{
  for(let i=0;i<2;i++)tr(111+i*25,151,-32+i*14,1,()=>{
   P('-21 7L-25 -70L-8 -99L14 -55L21 18',base,k,5)
   P('-16 -4L-17 -62L-7 -86L3 -53L4 2',trim,k,3)
  })
 }
 rect(88,105,88,122,19,steel,k,6)
 rect(149,83,78,74,12,chrome,k,6)
 for(let y=97;y<152;y+=16)rect(142,y,90,10,4,tube,k,2)
 P('108 149L146 114L221 115L254 132L264 191L234 246L226 282L134 286L115 229',steel,k,6)
 rect(129,195,108,87,18,petrol,k,4)
 for(let i=0;i<3;i++)rect(137,216+i*15,96,11,3,metal,k,3)
 P('115 240L153 253L224 245L244 259L233 283L174 296L120 278',base,k,5)
 P('146 250L179 257L213 251L227 273L176 286L149 275',metal,k,3.7)
 led(169,264,40,lit);screw(132,262,4);screw(231,260,4)
 // Main armor shell and side envelope around a high output turbine.
 P('92 147L115 110L181 129L234 115L258 147L250 199L221 231L169 238L112 207',base,k,6)
 P('111 110L171 122L217 132L240 118L261 141L243 163L177 173L111 154',base,k,4.6)
 H('121 116L171 127L217 137L237 125',edgeTint,3.3)
 P('156 152L209 154L248 139L238 159L210 169L176 166',trim,k,3.5)
 if(family===0||family===1)band(173,154,10,4)
 if(family===6)crack('153 143L176 134L185 151L207 145L216 163',2.8)
 if(family===4)for(let i=0;i<3;i++)P((154+i*18)+' 149l15 3l-8 30',trim,k,2.5)
 vent(120,174,4,34,9,lit)
 polygon(208,194,39,8,metal,k,4.6,1/16)
 polygon(208,194,33,8,power,k,3.2,1/16)
 badge(208,194,1.04)
 stud(133,137);stud(240,139,4)
 finish()
}
function arm(){
 begin('arm')
 // Flex gaps are occupied by two steel pistons and a separate cable loom.
 cable('M99 172Q43 189 80 249',10,tint)
 P('81 137L133 133L145 194L128 253L78 257L69 215',petrol,k,5)
 tr(97,165,8,1,()=>{pipe(-12,0,25,81);pipe(22,0,17,82)})
 cable('M128 159Q162 192 124 241',9,lit)
 P('84 227L133 214L177 222L229 206L246 247L206 269L126 281L85 263',steel,k,6)
 circ(106,246,33,metal,k,5)
 P('97 224L142 212L158 222L220 204L238 249L194 272L134 283L96 270',base,k,5)
 P('133 224L187 222L219 211L207 235L153 251L128 242',trim,k,3.2)
 H('139 229L180 227L207 220',hi,2.7)
 P('139 257L192 244L209 250L182 264L137 275',petrol,k,3)
 H('147 263L186 252',lit,4)
 if(family===0||family===1)band(149,228,14,4)
 if(family===3||family===4)P('78 227L53 192L67 244L112 255',trim,k,4)
 if(family===5)H('144 225L172 231L161 238L194 228',ink,5)
 if(family===6)crack('133 252L141 230L169 242L174 220L195 228',3)
 port(104,246,23,lit)
 stud(134,262);screw(198,226,4)
 rect(210,215,36,44,8,chrome,k,4)
 // Each pauldron has a unique silhouette and marking.
 if(family===0){
  P('60 171Q57 117 118 111Q161 113 165 179L115 189L59 187',base,k,5)
  P('55 166Q114 150 167 168L168 186L124 179L56 185',trim,k,4)
  H('69 151Q81 121 112 119',hi,4)
  H('106 114L100 155',o,5);chip(78,149,.66)
  for(let x of [70,111,152])screw(x,x===111?170:174,4)
  nut(138,140,6)
 }else if(family===1){
  P('59 170L70 127L101 112L147 113L167 134L159 194L75 198L53 186',base,k,6)
  P('60 162L76 129L111 117L129 121L114 155',trim,k,3.6)
  for(let i=0;i<3;i++)F((77+i*14)+' '+(136-i*5)+'l9 -4l10 22l-10 2',scarlet)
  P('54 172L157 161L162 189L73 196L56 188',base,k,4)
  rect(83,172,54,14,3,y,k,2);band(92,172,14,4);nut(146,141,6)
 }else if(family===2){
  P('44 184L58 146L81 100L132 111L169 146L158 200L114 186L73 199',base,k,6)
  P('47 176L95 139L164 163L160 176L95 155L45 191',trim,k,4)
  P('68 145L88 111L126 121L155 150L93 131',indigo,k,3)
  H('89 119L121 128',iris,5)
  H('83 175L95 166L133 179',lit,4)
 }else if(family===3){
  P('47 191L53 135L95 103L145 121L164 161L137 191L94 184L60 206',base,k,5)
  P('47 173L82 136L123 132L161 161L126 148L88 156',petrol,k,4)
  P('75 148L87 137L117 136L90 143',lit,k,1.8)
  H('58 136L96 109L124 119',edgeTint,4)
  H('64 189L95 168L139 174',trim,6)
 }else if(family===4){
  P('40 104L93 125L131 111L163 126L165 182L121 202L58 195L31 204L54 173L28 164L49 146',base,k,6)
  P('40 104L93 125L131 111L159 129L83 147L52 136',trim,k,4)
  P('28 164L52 142L104 166L70 188L30 203L49 173',trim,k,4)
  F('52 116L88 131L67 133M40 162L59 153L76 168',hi)
  badge(116,162,1.26)
 }else if(family===5){
  P('53 176L62 129L97 104L153 119L172 153L147 182L91 199L68 191',base,k,5)
  P('54 159L36 115L66 129L120 108L163 123L157 137L104 128',trim,k,4)
  H('52 134L87 149L66 163L96 179',lit,5)
  orb(125,151,24);tw(110,136,8)
 }else{
  P('37 136L72 99L118 103L161 133L164 166L124 193L66 189L42 168L58 157',base,k,6)
  H('47 135L76 106L112 109',edgeTint,3)
  crack('47 146L73 133L73 153L101 144L113 116L127 133L149 127',4)
  badge(106,155,1.18)
 }
 finish()
}
function head(){
 begin('head')
 P('134 64L155 28L211 25L239 49L242 109L212 130L151 115',steel,k,5)
 if(family===0){
  rect(125,58,53,50,9,tube,k,5);vent(133,67,4,19,9,orange)
  P('141 75Q137 24 189 25L220 26Q259 30 253 83L245 111L207 125L158 113L141 88',base,k,6)
  H('149 57Q164 24 214 33',hi,4)
  P('136 67L146 55L249 47L271 58L266 67L154 80L138 79',trim,k,4)
  P('167 53L177 24L199 21L205 50',base,k,4)
  H('176 46L181 28L194 27',hi,3)
  nut(161,96,6);chip(154,79,.71)
  orb(224,85,31);tw(237,70,7)
 }else if(family===1){
  P('129 59L153 27L235 22L266 40L251 104L221 127L158 108',base,k,5)
  P('154 50L233 43L264 54L247 93L182 98',k)
  orb(196,71,18);orb(246,65,12)
  P('130 58L143 31L180 21L246 21L268 40L229 49L206 46L154 60',base,k,5)
  H('142 47L149 35L178 28L239 26',edgeTint,4)
  P('208 23L240 23L227 47',trim,k,3);port(154,76,17)
  P('186 101L216 83H241L253 104L243 132H211',base,k,4)
  grid(215,99,29,27,4)
  P('191 89Q171 115 129 89Q153 141 202 112L207 98',trim,k,4)
  H('192 98L176 109L149 105',hi,4);stud(194,98,6)
 }else if(family===2){
  P('128 28L158 38L210 14L258 40L248 103L222 130L170 115L131 87',base,k,5)
  P('137 47L99 17L114 71L163 105L164 57',base,k,5)
  P('169 59L222 39L265 48L258 93L225 117L180 97',petrol,k,5)
  for(let i=0;i<3;i++)H((174+i*8)+' '+(58+i*16)+'L228 '+(71+i*15)+'L'+(259-2*i)+' '+(51+i*17),lit,6)
  P('142 52L167 29L227 18L262 33L232 59L186 45',base,k,4)
  H('176 40L228 54L259 33',tint,5)
  P('208 11L228 16L247 9L235 48',trim,k,4)
  F('219 18L237 15L232 35',iris)
  P('141 73L177 83L224 125L185 119L141 102',base,k,4)
  stud(159,88,6)
 }else if(family===3){
  P('115 47L150 20L222 24L258 44L251 87L209 114L148 128L113 95',base,k,5)
  P('117 57L153 32L181 55L169 118L133 100',petrol,k,4)
  for(let i=0;i<3;i++)P((126+i*4)+' '+(61+i*13)+'l26 -17l9 7l-30 18',trim,k,2)
  P('162 44L205 23L244 34L264 49L257 91L189 106',petrol,k,4)
  P('171 50Q194 106 229 77L220 48',lit,k,4)
  F('191 55L210 58L206 81',k);tw(193,68,6)
  P('245 66L264 44L255 78L243 80',lit,k,2)
  P('144 34L170 18L225 21L264 37L238 74L191 54',base,k,5)
  H('158 33L184 23L223 27',edgeTint,4)
  P('182 77L217 81L209 102L216 132L189 110',trim,k,4)
  P('240 80L261 81L253 100L259 124L241 109',trim,k,3)
  P('215 85L231 63L249 63L271 88L266 102H219',base,k,4)
  F('239 82L250 89L248 97L239 91M258 84L264 88L260 94',k)
 }else if(family===4){
  P('119 46L140 36L151 11L178 38L236 26L266 56L250 105L205 120L141 132L149 110L120 106L135 79L106 69',base,k,5)
  P('126 51L150 19L170 55L150 100L123 104L140 72',trim,k,4)
  P('172 47L228 39L266 45L257 90L225 101L177 85',petrol,k,4)
  P('175 58L229 69L218 79L194 78',lit,k,2.8)
  P('249 67L265 55L260 74L245 79',lit,k,2)
  P('148 16L189 32L202 5L224 27L244 6L256 31L279 18L268 53L210 64L162 51',trim,k,5)
  P('155 41L221 50L271 40L269 56L221 63L159 54',grip,k,4)
  P('220 42L233 22L251 39L241 60',base,k,3);tw(234,36,6)
  P('176 88L218 86L267 97L264 116L236 134L195 121',trim,k,5)
  F('184 92L259 99L255 112L235 124L199 114',black)
  P('199 87L219 93L210 123',hi,k,3);P('246 92L263 95L252 120',hi,k,3)
  P('194 88L217 74L259 75L276 91L259 103L216 98',metal,k,3.4)
  P('237 81L268 83L258 96L249 96',k)
  stud(175,72,6)
 }else if(family===5){
  P('130 71L114 34L153 43Q169 9 215 22L249 33L264 63L247 107L173 109',base,k,5)
  H('159 44Q178 16 223 32',lit,4)
  P('162 57L253 39L266 73L221 91L180 86',k)
  P('176 57L227 66L208 79L189 72',trim,lit,3)
  P('244 64L262 54L258 71L242 76',trim,lit,3)
  P('143 48L214 34L249 32L270 46L223 60L147 61',metal,k,5)
  orb(229,36,15)
  for(let i=0;i<3;i++){
   let x=187+i*24
   let s=x+' 86q-12 19 3 27q16 10 -4 15q-13 2 -17 -8'
   H(s,k,18);H(s,base,11);H(s,lit,3.6)
  }
  P('212 80L235 70L251 77L247 111L222 97',trim,k,4)
  port(150,78,17)
 }else{
  P('135 22L179 39L202 16L239 27L265 19L249 74L233 114L151 97',trim,k,5)
  P('126 36L172 16L228 11L261 40L257 84L244 102L236 130L184 117L173 99L134 87',base,k,5)
  P('159 42L224 55L265 38L260 77L233 102L185 95',black,k,5)
  P('174 51L220 68Q185 84 174 51',trim,scarlet,2)
  P('242 63L266 44L258 69L243 72',trim,scarlet,2)
  H('185 58L207 67M248 65L257 55',sun,3.4)
  P('154 69L168 73L194 89L222 84L211 110L175 106',metal,k,4)
  P('196 99L229 65L248 82L253 116L230 135L199 119',base,k,4)
  F('232 75L221 90L240 89',k)
  for(let i=0;i<5;i++)rect(210+i*8,95-Math.abs(i-2)*2,6,23,2,trim,k,1.7)
  crack('145 33L176 40L194 19L213 38L226 30L235 48',3)
  stud(158,53,7)
 }
 finish()
}
function claw(){
 begin('claw')
 rect(212,196,59,70,12,metal,k,5)
 P('213 201L226 185L273 169L305 184L325 219L313 254L262 275L229 264',base,k,5)
 if(family===2){
  P('272 166L346 202L349 211L292 260L266 254',indigo,k,5)
  for(let i=0;i<3;i++)P((278+20*i)+' '+(171+i*11)+'l'+(36-i*7)+' '+(24-i*6)+'l-12 '+(46-i*12)+'l-15 10l6 '+(-44+i*10),base,k,3)
  H('280 184L305 199L294 242',white,3)
  H('314 203L311 225',lit,4)
 }else if(family===3){
  P('257 181L301 156L337 164L347 199L329 186L309 186L278 213',trim,k,4)
  P('260 243L305 261L337 249L345 218L320 234L284 222',trim,k,4)
  P('270 189L331 210L286 226',lit,k,4)
 }else if(family===5){
  P('267 184L305 157L345 171L354 206L340 221L326 185L302 190L294 209',trim,k,4)
  P('264 251L313 255L346 236L347 212L316 225L294 209',base,k,4)
  H('308 198L348 184L323 211L354 213L314 235',lit,5);tw(329,212,8)
 }else{
  for(let i=0;i<3;i++){
   let zz=i-1
   tr(299-zz*zz*6,208+zz*27,-9,1,()=>{
    P('-20 -13L16 -17L31 -8L34 8L19 14L-20 15',family===1?metal:base,k,4)
    P('2 -12L19 -12L28 -6L30 6L2 10',trim,k,2.6)
    H('8 -8L17 -8L24 -4',hi,2)
    if(family===4)P('16 -10L48 0L20 11',trim,k,3)
    if(family===6)crack('0 -8L11 3L16 -3L29 2',2.1)
   })
  }
 }
 P('211 205L226 186L270 172L294 189L288 233L260 256L222 256',base,k,5)
 P('206 202L222 193L241 262L220 269',trim,k,4)
 H('215 205L229 255',hi,3)
 P('240 250L253 237L277 227L310 237L309 256L270 273L246 264',base,k,4)
 H('254 245L279 233L300 240',edgeTint,3)
 stud(286,249,5);stud(227,249,4)
 if(family===0||family===1){
  tr(231,204,-14,1,()=>{
   rect(0,0,53,28,4,family===0?tint:hi,k,3);band(11,3,21,2);screw(44,14,4)
  });nut(251,190,4)
 }else badge(260,207,1)
 finish()
}
for(family=0;family<7;family++){leg();motor();arm();head();claw()}
