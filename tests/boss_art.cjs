// Three modular boss designs. From root run node tests/boss_art.cjs.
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
function neckSockets(){
 rect(15,25,224,74,12,petrol,k,4);
 pair(254,()=>{rect(7,26,38,72,9,steel,k,4);for(let y=35;y<92;y+=11)rect(9,y,28,5,1,d,k,1.5);});
 rect(59,7,136,159,16,steel,k,5);
 rect(70,18,114,139,13,petrol,k,3);
 for(let j=0;j<4;j++)pipe(81+j*25,57,15,91);
}
function shoulder(){
 path('M84 28L130 26L132 80L97 106L74 94Z',steel,k,5);
 grid(106,36,23,43,5);
 g('rotate(7 63 100)',()=>{
  pipe(32,66,22,73);pipe(68,65,22,74);
  rect(27,116,69,24,6,petrol,k,3);rect(24,113,75,10,3,steel,k,3);
  led(39,126,47,glow);
 });
}
const P=(d,f,b=k,t=4)=>path('M'+d+'Z',f,b,t), H=(d,f,l=2.7)=>edge('M'+d,f,l), F=(d,f)=>path('M'+d+'Z',f)
const tw=(x,y,r=6,f='#fff')=>g('translate('+x+' '+y+') scale('+r/10+')',()=>F('0 -13L2 -2L12 0L2 2L0 13L-2 2L-12 0L-2 -2',f))
const sun='#fff7ac',cyan='#51fffd',white='#f7ffff',cold='#235874',slate='#18324d',coal='#171a29',iris='#ee82ff',flare='#ff682a',scarlet='#ff3d34'
let idNum=0,base,trim,lit,hi,lo,dark,metal,gem,grip,burn,ring,tint
function begin(part){
 start('boss'+idNum+'_'+part)
 const colors=[
 ['#ff9a4a','#ff462c','#d82728','#8b1531','#470f29','#fff7b0','#ffcb37','#fc7d16','#b1421f',cyan,'#760720'],
 ['#69d9ff','#3887ff','#1447da','#221889','#26044c','#efffff','#69fff8','#11c8fa','#0c67da','#93fffa','#261555'],
 ['#98979c','#51617a','#293450','#241933','#120e1b','#ffeb9c','#ff922c','#ff4614','#ac1e13','#ff771c','#430d11']
 ][idNum]
 hi=colors[5];lo=colors[8];dark=colors[4];lit=colors[9];tint=colors[6]
 base=grad('base',colors.slice(0,5));trim=grad('trim',colors.slice(5,9))
 metal=grad('metal',['#f5fbff','#aebfcd','#647b93','#324457','#171d34'])
 gem=grad('gem',[white,hi,tint,lo],true)
 grip=grad('grip',[lo,tint,hi,tint,lo],false,true)
 burn=grad('burn',['#ffffa6','#ffbb15','#ff580a','#bb1215','#530b22'],true)
 ring=grad('ring',[colors[4],colors[2],colors[1],colors[0],colors[2],colors[3],colors[4]],false,true)
}
function stud(x,y,r=6,col=trim){circ(x,y,r,col,k,2);circ(x,y,r*.43,k);circ(x-1.5,y-1.8,r*.15,hi)}
function port(x,y,r=16,c=lit){
 circ(x,y,r,metal,k,4);circ(x,y,r*.75,black,k,2)
 circ(x,y,r*.55,c);circ(x-r*.16,y-r*.19,r*.18,white)
}
function vents(x,y,num,w=34,d=10,c=lit){
 rect(x-5,y-5,w+10,num*d+7,4,petrol,k,3)
 for(let i=0;i<num;i++){rect(x,y+i*d,w,d*.61,1.5,c);rect(x+2,y+i*d,w-4,1,.4,white)}
}
function prong(x,y,r=1,angle=0){
 g('translate('+x+' '+y+') rotate('+angle+') scale('+r+')',()=>{
  P('-14 0L-13 21L0 55L13 21L14 0',trim)
  F('-10 5L0 9L0 46L-9 19',hi)
  F('0 43L0 17L10 8L10 20',lo)
 })
}
function disk(x,y,r){
 g('translate('+x+' '+y+') scale('+r/40+')',()=>{
  polygon(0,0,40,12,trim,k,4,1/24)
  circ(0,0,30,petrol,k,3)
  radial(0,0,8,i=>rect(-3,-35,6,5,1,k))
  port(0,0,23)
 })
}
function crown(x,y,sz){
 g('translate('+x+' '+y+') scale('+sz+')',()=>{
  P('-62 0L-71 -38L-39 -24L-33 -42L-17 -26L0 -57L17 -26L33 -42L39 -24L71 -38L62 0L0 18',trim,k,5)
  pair(0,()=>{
   F('-66 -32L-59 -4L-37 -2L-39 -20',hi)
   F('-35 -17L-24 -6L-13 -13L-32 -34',lo)
   H('-68 -35L-39 -21L-32 -37L-18 -24L-2 -50',hi,2.5)
   P('-51 -22L-46 -16L-51 -10L-56 -16',base,k,1.8)
  })
  P('-64 -7Q0 -19 64 -7V4L0 19L-64 4',grip,k,4)
  H('-60 -4Q0 -15 60 -4',sun,2)
  P('0 -39L18 -15L0 17L-18 -15',k,hi,2.6)
  P('0 -31L12 -14L0 9L-12 -14',burn,k,2)
  F('0 -28L-8 -14L0 -2',sun)
  for(let x of [-47,-31,31,47])circ(x,0,3,k)
 })
}
// CROWNJAW • a lion housed in a gilded fan of serrated turbine vanes
begin('shell')
pair(960,()=>{
 P('257 95L347 19L425 61L472 164L364 220L238 253L122 180',dark,k,9)
 for(let i=0;i<5;i++){
  g('rotate('+(-7-i*17)+' 332 174)',()=>{
   P('279 159L272 52L291 11L317 67L319 161',base,k,6)
   P('273 53L291 11L305 40L283 114',trim,k,4)
   H('279 53L290 24',hi,3)
   F('294 85L309 64L311 119L304 123',tint)
  })
 }
 // Shoulder trusses and twin pennants
 P('68 116L215 82L358 164L247 227L108 215',metal,k,8)
 P('110 154H196L225 285L196 368L158 333L120 382L96 288',base,k,7)
 P('115 231H198L204 262L182 321L155 305L131 339L115 286',dark,k,4)
 H('115 249L136 319L155 299L181 310L200 252',tint,5)
 H('127 229L156 272L187 222',trim,7)
 // Main outer plate
 P('52 102L34 49L162 86L201 68L284 131L265 230L165 211L90 251L104 192L50 209L73 159L24 150',base,k,8)
 P('35 49L161 87L201 68L266 119L251 146L193 111L143 120L54 100',trim,k,6)
 F('42 57L165 94L198 77L246 113L191 91L143 112L59 96',hi)
 P('25 150L50 113L132 148L104 172L64 161',trim,k,5)
 F('38 145L52 122L111 149L85 148',hi)
 P('51 208L75 166L124 183L134 211L101 196',trim,k,5)
 P('90 252L112 195L159 218',trim,k,5)
 P('139 100L189 91L235 116L246 169L218 218L160 226L120 189L117 139',base,k,6)
 disk(181,159,58)
 for(let [x,y] of [[126,140],[214,111],[164,213],[222,202]])screw(x,y,4)
 tw(58,63,12,sun)
})
P('345 69L337 14L403 38L443 11L480 35L517 11L557 38L623 14L615 69L480 138',trim,k,7)
pair(960,()=>{F('344 23L400 47L378 64L355 60',hi);P('350 48L395 65L384 93L361 79',base,k,3.4)})
end(960,408)
begin('head')
P('8 41L51 20L139 20L182 41L160 102L109 136H81L30 102',base,k,5)
pair(190,()=>{
 P('9 21L42 30L48 70L17 64',trim,k,4)
 P('7 46L44 43L71 93L33 123L34 95L11 100L18 75L4 73',base,k,4)
 H('11 51L21 65L13 66M19 83L25 77L33 80M41 93L38 106',tint,3)
})
P('37 50L95 61L153 50L146 104L119 132L95 138L71 132L44 104',trim,k,4)
P('42 58L95 75L148 58L136 104L115 125H75L54 104',black,k,4)
P('62 106H128L108 119H82',base)
pair(190,()=>{
 P('36 41L95 47L95 72L65 86L38 65',petrol,k,4)
 P('42 47L86 62L78 73L54 70',cyan,k,2)
 H('50 53L78 63',white,2)
 P('18 53L36 41L57 80L38 92',trim,k,3)
 stud(32,58,4)
 prong(64,86,.67,5);prong(78,91,.39)
 prong(75,118,.37,179)
 P('44 68L76 72L95 84L90 95L55 91',metal,k,3.5)
 H('54 75L72 78',white,2)
 circ(62,83,2,k);circ(70,85,2,k)
 H('43 99L55 114',hi,3)
})
crown(95,46,.744)
P('76 75L95 72L114 75L108 84L95 92L82 84',k,k,2)
F('83 77L95 75L107 77L95 83',s)
tw(93,30,6,white)
end(190,141)
begin('body')
neckSockets()
pair(254,()=>{
 P('9 45L31 11L111 40L127 91L82 170L57 152L58 133L35 141L32 114L9 105',base,k,5)
 P('17 80L65 97L90 165L63 155L59 130L40 135L34 109L20 106',trim,k,4)
 P('19 92L59 107L48 123L39 107',dark,k,3)
 H('44 109L55 114',tint,2)
 H('31 42L45 32L88 51',scarlet,4)
 stud(30,70);stud(59,87)
})
P('28 9L83 28L127 60L171 28L226 9L213 50L127 88L41 50',trim,k,5)
pair(254,()=>{
 F('34 16L85 34L95 49L39 31',hi)
 F('44 45L104 60L119 75',lo)
 P('51 26L87 43L59 42',base,k,2)
})
P('127 31L154 58L127 85L100 58',coal,k,4);P('127 41L144 58L127 74L110 58',gem,k,2)
end(254,176)
begin('arm')
shoulder()
P('7 6L53 17L72 7L108 32L118 68L87 106L54 93L15 114L22 85L7 91L14 53',base,k,5)
P('7 5L52 15L77 7L110 27L116 53L84 36L62 49L23 43',trim,k,4)
F('13 10L53 20L76 12L103 28L73 23L54 31L23 36',hi)
P('6 84L22 60L54 79L87 77L105 72L87 103L51 93L15 114L26 87',trim,k,4)
disk(54,57,30);stud(23,49,4);stud(87,88,4);tw(28,20,7,sun)
end(138,146)
begin('claw')
rect(23,6,76,50,9,metal,k,5)
for(let i=-1;i<=1;i++){
 let x=61+i*34
 g('translate('+x+' '+(i===0?64:54)+')',()=>{
  P('-17 -7L17 -7L14 30L6 39L-15 27',base,k,4)
  P('-13 19L12 19L13 43L0 65L-11 45',trim,k,4)
  F('-8 23L0 24L0 54L-7 43',hi);stud(0,5,5)
 })
}
P('6 21L29 13L61 28L93 13L116 21L110 61L61 70L12 61',base,k,4)
pair(122,()=>{P('6 19L28 13L56 27L41 50L14 43',trim,k,3);stud(24,31,5);screw(22,54,3)})
crown(61,49,.37)
end(122,137)
begin('motor')
polygon(64,59,57,8,base,k,5,1/16)
pair(128,()=>{rect(8,21,25,75,9,trim,k,4);vents(16,36,5,9,10,cyan)})
disk(64,59,48)
circ(64,59,29,base,k,3)
crown(64,67,.35)
end(128,118)

// STORMBELL • a deep ocean salvage automaton with electrostatic harpoon arms
idNum=1
function link(s,sz=20){
 H(s,k,sz+8);H(s,base,sz);H(s,'#39d8ff',sz*.4);H(s,white,sz*.13)
}
function spark(s){
 H(s,'#135ffb',10);H(s,cyan,5.5);H(s,white,2.2)
}
function octo(){
 const s='270 183Q193 143 120 160Q18 171 51 92Q86 33 165 81C250 135 159 259 105 269Q36 286 79 334Q140 393 176 329C206 267 118 267 129 310Q134 329 152 315'
 H(s,k,49);H(s,'#242872',40);H(s,'#257afb',28);H(s,'#85dcff',9)
 for(const [x,y,a] of [[217,167,14],[177,159,6],[75,150,38],[45,110,96],[72,76,136],[115,66,-4],[158,80,24],[192,108,58],[198,149,96],[178,202,121],[150,233,129],[103,268,155],[64,293,118],[78,332,40],[120,354,8],[164,340,-43],[181,306,-91],[155,287,4]]){
  g('translate('+x+' '+y+') rotate('+a+')',()=>{
   rect(-11,-22,22,43,9,metal,k,3)
   rect(-6,-17,12,29,5,tube,k,1.4);H('-1 -13V9',cyan,4.5)
   circ(0,-10,2,white)
  })
 }
 port(150,310,15,iris)
}
function coil(x,y,angle=0,z=1){
 g('translate('+x+' '+y+') rotate('+angle+') scale('+z+')',()=>{
  rect(-27,-101,54,121,5,ring,k,6)
  rect(-9,-125,18,52,5,chrome,k,4)
  for(let i=0;i<5;i++){
   let y=-95+18*i
   rect(-34,y,68,13,6,trim,k,3);H('-28 '+(y+4)+'H25',white,2)
  }
  rect(-39,-9,78,34,5,metal,k,4)
  for(let x of [-29,-16,16,29]){rect(x-3,-4,6,20,2,k)}
  port(0,7,11,iris)
  port(0,-123,26,cyan);tw(-6,-130,12)
 })
}
begin('shell')
pair(960,()=>{
 // Crown rises from the abyss
 P('256 142L319 49L339 65L398 9L466 115L388 160',base,k,6)
 P('303 94L397 10L368 93L399 61L374 121',trim,k,5)
 F('314 90L387 24L350 86',white)
 link('221 210L240 116L310 88L373 174',31)
 link('300 177Q322 72 390 103',18)
 P('140 134L317 169L300 231L212 250L160 236',metal,k,6)
 link('219 189C117 217 238 275 119 331',21)
 octo()
 P('173 200L231 180L252 218L219 276L187 279L156 253',base,k,5)
 disk(204,232,36)
 coil(243,167,6)
 spark('252 40L207 20L217 49L148 34L170 66L117 68')
 spark('251 46L308 20L293 56L323 43L348 65L376 43')
 tw(255,48,15)
 tw(170,65,8)
 spark('52 217L33 248L60 234L39 272')
})
end(960,408)
begin('head')
P('9 68Q7 12 95 8Q183 12 181 68L154 86L143 116L91 132L47 116L36 84',base,k,5)
pair(190,()=>{
 P('5 54L12 25L37 38L39 83L9 102L13 69',trim,k,4)
 F('15 32L33 44L11 59',white)
 P('27 61L24 43Q38 7 93 6L94 66',base,k,4)
 H('33 41Q47 16 83 13',lit,3.5)
 H('44 38L60 25L81 18L80 35',dark,4)
 P('43 71L24 68L36 113L58 103',metal,k,3.5)
 stud(37,82,5)
 link('72 70Q88 116 55 124Q26 127 30 102',14)
 link('86 80Q79 98 93 106Q106 121 83 128',11)
})
rect(29,46,132,39,14,k,k,5)
pair(190,()=>{
 P('34 44L92 61L80 78L54 76L36 63',trim,k,2.5)
 P('44 52L78 63L75 69L52 66',white,cyan,1.4)
 H('40 73L54 81L73 79',iris,3)
})
P('21 41L69 31L95 24L121 31L169 41L165 57L127 54L95 69L63 54L25 57',metal,k,4)
pair(190,()=>{F('26 44L68 36L62 42L26 51',white);screw(54,45,3.6)})
disk(95,33,27)
P('74 74L95 65L116 74L104 98L95 110L86 98',trim,k,4)
F('78 77L94 72L94 99',white)
P('81 78L95 85L109 78L95 102',base,k,2.6)
tw(89,30,7)
end(190,141)
begin('body')
neckSockets()
P('14 26L44 11L122 48L208 10L242 26L243 92L207 149L176 165H78L47 150L10 91',base,k,5)
pair(254,()=>{
 link('72 48Q24 52 23 89Q24 133 78 145',17)
 P('40 47L88 46L77 148L43 143L27 119L36 80L21 72',metal,k,4)
 vents(46,75,5,20,10,iris)
 P('8 34L41 10L93 34L91 52L52 47L28 73L11 68',base,k,4)
 F('12 35L43 15L79 34L41 24',lit)
 P('19 113L57 136L81 129L69 165L41 156',base,k,4)
 H('25 121L52 138L63 137',cyan,3)
 port(27,50,11);stud(54,148,5)
})
P('29 42L93 44L127 58L161 44L225 42L172 67L127 75L82 67',trim,k,3.8)
H('62 47L93 48L127 62L161 48L192 47',white,3)
polygon(127,52,19,6,base,k,4)
F('127 38L115 53H126L122 67L139 48H128L136 38',white)
end(254,176)
begin('arm')
shoulder()
link('31 53C3 85 36 88 22 125',13)
link('97 60Q133 98 97 128',13)
P('5 58Q13 15 68 12L102 25L115 62L82 95L42 94L13 110',base,k,5)
pair(122,()=>{H('30 43L24 79L36 88',lit,4)})
P('5 31L16 11L36 19L63 7L88 22L105 20L119 49L79 37L53 35L32 45L11 58',trim,k,4)
F('11 30L18 17L30 23L15 44',white)
P('12 80L30 72L62 81L103 65L76 93L32 95L12 109',trim,k,4)
disk(62,58,36)
F('64 36L42 60H61L55 78L79 52H65L73 36',white)
tw(67,38,7)
end(138,146)
begin('claw')
rect(25,9,72,56,12,chrome,k,4)
link('47 45Q-3 80 34 111Q71 133 82 100Q88 83 68 82',18)
link('81 42Q124 58 95 94',17)
for(let [x,y] of [[21,78],[25,104],[48,119],[75,109],[96,56],[104,81]])stud(x,y,10)
P('79 60L97 74L99 92L80 132L76 105L88 89',trim,k,4)
P('68 69L77 81L60 106L56 96L35 100',trim,k,3)
P('6 27L23 9H99L116 26L106 61H76L61 70L46 61H15',base,k,5)
vents(17,26,3,17,9);vents(88,26,3,17,9)
disk(61,37,26)
end(122,137)
begin('motor')
polygon(64,59,54,10,base,k,4)
pair(128,()=>{coil(26,84,-2,.48);stud(28,95,6)})
rect(39,7,50,104,12,metal,k,4)
rect(46,12,36,93,9,dark,k,3)
for(let y=18;y<99;y+=11)rect(48,y,32,5,2,cyan)
disk(64,59,39)
circ(64,59,23,dark,k,3)
P('68 36L45 62H60L52 83L83 53H67L78 36',white,iris,2)
tw(83,38,10)
end(128,118)

// KILNHEART • an iron foundry on legs, its blast chambers cast into a skull
idNum=2
function crack(s,sz=3){
 H(s,k,sz*2.3);H(s,'#ff4410',sz*1.5);H(s,hi,sz*.6)
}
function blaze(x,y,z=1){
 g('translate('+x+' '+y+') scale('+z+')',()=>{
  P('-47 2Q-67 -32 -39 -80Q-39 -52 -24 -48Q-8 -69 -35 -114Q-4 -102 -4 -76Q19 -90 10 -142Q49 -112 29 -70Q55 -75 56 -90Q65 -58 44 -41Q63 -26 50 5',trim,'#6c1412',3)
  F('-38 1Q-52 -26 -35 -39Q-33 -20 -19 -41Q1 -55 -9 -84Q13 -67 6 -41Q21 -49 22 -82Q46 -61 31 -38Q51 -32 41 4',hi)
  F('-25 2Q-28 -19 -13 -24Q-16 -10 -2 -11Q16 -23 19 -55Q33 -34 22 -12L25 1',white)
 })
}
function stack(x,y,z=1,angle=0){
 g('translate('+x+' '+y+') rotate('+angle+') scale('+z+')',()=>{
  blaze(0,-91,.78)
  P('-38 -90H38L47 41H-47',ring,k,6)
  rect(-49,-99,98,21,5,metal,k,5)
  H('-42 -93H42',tint,4)
  for(let i=0;i<3;i++){
   rect(-37,-69+i*26,74,18,5,coal,k,3)
   rect(-33,-66+i*26,66,12,3,grip)
  }
  rect(-49,14,98,26,3,steel,k,5)
  stud(-34,27);stud(34,27)
 })
}
function rune(x,y,z=1){
 g('translate('+x+' '+y+') scale('+z+')',()=>{
  polygon(0,0,40,8,base,k,5,1/16)
  polygon(0,0,31,8,burn,k,3.5,1/16)
  P('-23 -13L-12 -23H12L23 -13V2L14 10L10 22H-10L-14 10L-23 2',k,hi,2)
  pair(0,()=>{F('-19 -9L-4 -4L-12 2L-19 -2',hi);H('-6 13V20',tint,2.5)})
  F('0 2L-4 9H4',tint)
 })
}
begin('shell')
pair(960,()=>{
 stack(359,176,.78,9)
 stack(107,212,.86,-17)
 stack(217,238,1.12,-5)
 P('96 154H312L347 187L436 119L414 231L231 238L159 314L58 274',base,k,8)
 P('172 152L290 106L341 151L393 120L403 174L291 218L207 240',trim,k,7)
 H('185 160L288 120L332 156',hi,4)
 // Reinforced exhaust casting
 P('82 134L174 162L217 134L258 197L232 250L208 311L177 329L168 393L100 357L66 313L72 254L35 223L32 162',base,k,8)
 P('155 172L207 149L237 187L224 297L178 363L124 319L81 270L89 184',burn,k,6)
 P('140 170L194 154L217 196L156 229L103 207',base,k,5)
 P('42 156L98 170L124 205L99 246L51 220',base,k,5)
 H('45 162L95 177L116 201',s,5)
 P('46 223L80 234L141 292L168 383L100 337L73 307L78 260',base,k,6)
 P('85 301L112 320L162 366L167 392L103 358',trim,k,4)
 P('219 256L254 226L218 314L179 354L165 326',base,k,5)
 crack('42 180L64 201L80 189L93 217L113 218',4)
 crack('80 189L78 172',3)
 crack('79 264L99 299L113 297L138 336L148 339',4)
 crack('190 338L198 312L216 303L222 271',3)
 polygon(159,247,77,8,base,k,7,1/16)
 polygon(159,247,59,8,trim,k,5,1/16)
 circ(159,247,45,coal,k,6)
 circ(159,247,36,burn,k,4)
 for(let i=-1;i<=1;i++)rect(155+18*i,209,9,76,3,d,k,3)
 radial(159,247,8,()=>stud(159,182,5))
 for(let [x,y] of [[45,123],[88,97],[174,70],[138,61],[262,55],[289,31],[323,73],[389,16],[77,381],[45,330],[213,361]]){
  F(x+' '+y+'l4 -9l4 7l-4 5',tint)
 }
})
end(960,408)
begin('head')
P('10 42L46 48L38 17L74 33L95 11L116 33L152 17L144 48L180 42L156 85L130 114H60L34 85',trim,k,5)
pair(190,()=>{
 P('9 13L24 36L68 49L61 81L28 68L6 39',base,k,4)
 F('12 22L27 40L59 52L53 59L28 49',tint)
 crack('10 44L26 50L29 62L47 67',2.2)
})
P('35 44L59 17L95 7L131 17L155 44L151 79L133 95L125 126L95 136L65 126L57 95L39 79',base,k,5)
P('44 41L75 26L95 33L115 26L146 41L136 86L121 98L112 121H78L68 98L54 86',burn,k,4)
P('55 52L95 58L135 52L128 88L116 100L110 121H80L74 100L62 88',coal,k,4)
pair(190,()=>{
 P('34 46L65 31L97 54L89 74L61 80L42 66',black,k,4)
 P('44 46L86 61Q58 84 44 46',trim,'#ff5814',3)
 F('52 52L77 61L61 64',white)
 P('38 68L66 81L80 75L74 92L54 95L40 86',metal,k,4)
 H('43 74L66 86',hi,2)
 P('59 93L76 90L74 106L93 128L79 134L59 119',base,k,4)
 crack('60 100L70 108L69 118L79 123',2)
})
P('30 38L56 12L95 6L134 12L160 38L117 53L95 75L73 53',base,k,4)
crack('48 39L72 30L78 36L92 22L99 29L112 13',2.8)
crack('78 36L92 46L93 60',2.3)
P('76 93L95 65L114 93L118 127L95 135L72 127',base,k,4)
F('95 77L85 92L95 89L105 92',tint)
for(let i=-2;i<=2;i++){let y=103-Math.abs(i)*2;rect(92+i*8,y,6,23,2,trim,k,1.5)}
end(190,141)
begin('body')
neckSockets()
P('11 24L62 10L127 40L192 10L243 24L238 117L188 164L126 150L66 164L16 117',burn,k,5)
pair(254,()=>{
 P('8 31L34 10L104 46L74 87L31 78L35 58L10 62',base,k,5)
 P('15 75L54 83L65 117L40 130L14 105',base,k,4)
 P('39 133L64 120L98 144L72 168',base,k,4)
 H('29 20L82 46',e,3)
 crack('19 29L39 40L48 34L65 59L94 52',3)
 crack('26 88L39 90L40 108L54 111',2.8)
 stud(23,49,5);stud(66,141,6)
})
P('55 27L127 51L199 27L178 69H76',base,k,4)
pair(254,()=>{F('67 38L109 53L84 61',tint)})
rune(127,51,.68)
end(254,176)
begin('arm')
shoulder()
P('9 56L20 18L60 9L98 25L112 69L79 105L16 118',burn,k,5)
P('6 11L30 24L62 6L85 13L108 6L99 34L117 53L96 86L71 74L34 93L11 73L24 61L8 43',base,k,4)
H('15 19L30 31L64 12L84 19',s,3)
crack('10 39L34 43L54 25L65 34L85 23L100 31',3)
P('9 86L28 95L72 87L92 104L12 121',base,k,4)
H('18 109L45 111L81 102',tint,3)
rune(56,65,.83)
end(138,146)
begin('claw')
rect(26,6,70,67,8,ring,k,4)
P('12 45L47 33L82 41L106 80L101 119L72 129L36 122L17 101',burn,k,4)
for(let i=0;i<4;i++){
 g('translate('+(9+i*26)+' '+(i===1||i===2?63:56)+')',()=>{
  P('0 0L23 -6L22 31L14 51L2 48',base,k,3.7)
  P('0 35L22 30L18 57L3 66',trim,k,3.6)
  H('4 40L16 36L8 57',hi,2.5)
  stud(11,16,5)
 })
}
P('7 22L29 10L63 18L99 10L115 27L108 59L75 71L21 60',base,k,4)
P('8 37L32 34L41 61L24 84L8 74',base,k,4)
crack('12 24L42 21L56 46L67 35L88 59L109 54',3.5)
stud(21,61);stud(94,26)
end(122,137)
begin('motor')
polygon(64,59,57,8,base,k,5,1/16)
pair(128,()=>{vents(14,32,6,14,10);crack('17 20L41 14L56 25',2.2);screw(28,93,5)})
rune(64,59,1.18)
tw(43,33,7)
end(128,118)
