// Hand drawn vector sprite plates for CUT FOR PARTS. Run with node tests/viper_art.cjs.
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
// VIPER: plasma siphon. Each plate splits off as a separate pick-up.
const lime='#9dff14', acid='#e9ff26', ven='#5cd410', leaf='#269531', jungle='#067255',
      teal='#06bcbc', cyan='#20ffec', moss='#193f36', charcoal='#192d36', pink='#ff4277',
      white='#f7ffff', zinc='#c4dad9';
let blade, shell, tank, eye, onyx, copperT, coil;
function viper(part) {
 start('viper_'+part);
 shell=grad('shell',['#e8ff6c',[.2,'#baff25'],[.55,'#79e316'],[.79,'#40b425'],jungle]);
 blade=grad('ceramic',[white,[.22,'#c7ffed'],[.6,'#65f4d1'],teal,jungle],false,true);
 onyx=grad('onyx',['#639ba1',[.18,'#33515b'],charcoal,'#102027']);
 eye=grad('eye',['#fff99c',[.25,'#ffb269'],[.6,'#ff5270'],'#f0174d','#a91540']);
 tank=grad('tank',['#12615d','#14aca5','#1ff5ce','#f8ffbd','#8bfc5a','#18a767','#135759'],false,true);
 coil=grad('coil',[jungle,ven,lime,acid,'#a6ff04',leaf,jungle],false,true);
}
function scale(x,y,size,pale=false){
 g('translate('+x+' '+y+') scale('+size+')',()=>{
  path('M0 6L7 1L14 6L12 12L7 15L2 12Z',pale?leaf:onyx,k,1.5);
  edge('M2 6L7 3L12 6',pale?acid:teal,1.4);
 });
}
viper('head');
// Split cobra cowling. Three splayed gills on each side terminate in teal fins.
path('M20 24L72 14H118L170 24L184 65L152 99L131 132H59L38 99L6 65Z',onyx,k,4.6);
pair(190,()=>{
 path('M6 44Q20 12 53 13L81 26L60 113L44 119L25 83L8 70Z',shell,k,4);
 path('M9 46Q22 17 54 16L49 27L20 47L28 87L11 69Z',leaf);
 edge('M9 45Q24 15 50 16',acid,2.7);
 path('M19 46L41 30L51 41L51 98L43 108L22 72Z',charcoal,k,2.8);
 for(let i=0;i<3;i++){
  let xx=23+3*i,yy=47+i*14;
  path('M'+xx+' '+yy+'l17 -10 2 7 -16 10Z',blade);
 }
 screw(19,35,2.8);screw(17,70,2.8);
 path('M19 79L38 91L52 125L33 119Z',shell,k,3);
 path('M24 86L39 103L44 119L36 116Z',jungle);
});
path('M36 36L60 12H130L154 36L144 83L128 101L118 130H72L62 101L46 83Z',petrol,k,4);
path('M53 90L137 90L118 132H72Z',black,k,4);
path('M67 107L89 113L95 109L101 113L123 107L114 128H76Z',onyx,k,3);
path('M92 105H98V121L106 133L95 128L84 133L92 121Z',pink,k,2);
// Piercing optical sockets
pair(190,()=>{
 path('M35 35L77 42L95 62L76 85L52 77L40 63Z',black,k,3.5);
 path('M42 37Q72 40 86 63L79 70Q54 77 42 37Z',eye,'#751029',3);
 path('M46 42Q65 44 79 59Q58 57 46 42Z','#ffdda8');
 path('M62 45L68 55L65 69L59 55Z',black);
 circ(59,50,2.7,white);
 edge('M51 65Q63 78 75 74',teal,2);
});
path('M31 34L53 14L76 8H114L137 14L159 34L129 43L106 64H84L61 43Z',shell,k,4.6);
path('M36 33L54 17L79 11L70 21L46 32Z',acid);
path('M36 34L63 34L83 43L95 59L107 43L127 34L153 34L130 41L106 60H85L61 41Z',jungle);
path('M67 14L82 6H108L123 14L112 35L95 50L78 35Z',onyx,k,3);
path('M72 15L84 10H106L118 15L111 18L95 13L79 18Z',teal);
path('M80 20L95 18L110 20L95 42Z',shell,k,2.5);
path('M90 23H100L95 33Z',k);
pair(190,()=>{
 screw(58,25,3.2);
 path('M47 79L60 74L78 87L79 112L69 134L61 107L49 96Z',steel,k,4);
 path('M53 85L74 88L76 111L69 132L64 106Z',blade,k,2.6);
 path('M58 90L68 93L69 121Z',white);
 path('M48 69L60 73L72 79L81 74L86 87L72 94L49 87Z',shell,k,3);
 screw(58,82,3.2);
});
path('M71 80L83 60L107 60L119 80L113 102L96 98L77 102Z',shell,k,3.8);
path('M76 79L85 64H105L108 70L86 70Z',acid);
path('M77 94L96 91L114 94L111 100L96 96L79 100Z',jungle);
pair(190,()=>{path('M80 78L89 81L90 89L81 85Z',k);edge('M83 82L86 84',teal,1.6)});
end(190,141);

viper('body');neckSockets();
path('M18 28L48 8L79 24L93 38H161L175 24L206 8L236 28L246 77L218 146L174 168L127 149L80 168L36 146L8 77Z',onyx,k,5);
path('M61 64L127 53L193 64L184 145L127 161L70 145Z',petrol,k,3);
for(let a=0;a<4;a++)for(let b=0;b<7;b++)scale(65+b*16+7*(a%2),78+a*14,1);
pair(254,()=>{
 cable('M41 63Q24 124 68 152',12,teal);
 cable('M49 70Q31 117 67 135',7,acid);
 path('M13 35L41 11L74 21L94 58L67 89L50 79L27 98L17 77Z',shell,k,4.7);
 path('M17 45L34 31L39 55L64 81L49 76L26 91Z',leaf);
 path('M19 34L43 14L69 23L59 27L42 22Z',acid);
 path('M23 51L42 40L55 51L36 67Z',onyx,k,2.5);
 edge('M30 53L42 45L48 51',cyan,2);
 nut(34,75,5);
 path('M19 85L44 92L65 82L59 109L47 120L27 113Z',shell,k,3.5);
 path('M27 112L51 117L59 107L69 129L53 145L37 139Z',shell,k,3.5);
 path('M39 137L52 140L68 129L82 152L76 168L51 155Z',shell,k,3.5);
 edge('M25 91L42 96L57 90M35 119L51 122L58 116M50 145L65 138',acid,2.3);
 screw(39,105);screw(47,132);screw(66,152);chip(52,32,.61,jungle);
});
path('M45 22L98 40L127 46L156 40L209 22L192 58L173 73L147 65L127 80L107 65L81 73L62 58Z',shell,k,4);
pair(254,()=>{
 path('M57 31L115 52L105 59L79 64Z',onyx,k,2.4);
 path('M67 40L98 52L80 53Z',cyan);
 screw(88,58,2.6);
});
polygon(127,57,18,6,steel,k,3);
polygon(127,57,12,6,black,teal,2);
path('M119 53L127 56L135 53L127 66Z',pink);
end(254,176);

viper('arm');shoulder();
cable('M28 58Q2 89 32 117',8,teal);
cable('M81 70Q122 96 79 123',9,lime);
pipe(50,75,17,62);
path('M12 53L31 15L77 7L109 22L116 56L90 87L58 80L19 105L6 86Z',onyx,k,4);
for(let a=0;a<3;a++)for(let b=0;b<5;b++)scale(18+b*16-a*3,44+a*13,1.15);
path('M8 57Q15 6 64 6L92 11L113 34L99 50L70 44L43 50L6 77Z',shell,k,5);
path('M12 51Q27 10 64 10L85 13L52 18L26 34Z',acid);
path('M10 60Q48 31 71 35L100 40L96 48L69 42L40 49L9 72Z',jungle);
path('M18 47L37 27L61 21L58 31L40 36Z',onyx,k,2.8);
path('M31 39L42 30L55 27L48 31Z',pink);screw(63,15);screw(81,28);
path('M7 78L34 61L67 61L97 69L72 85L50 81L15 110Z',shell,k,4);
path('M12 80L34 65L67 66L40 69L16 89Z',acid);
path('M17 99L45 74L79 74L72 82L49 79L16 106Z',jungle);
nut(35,79,4.4);chip(58,70,.61,jungle);
end(138,146);

viper('claw');
// A pair of toxin-harvesting hooks that fold around a narrow piercing spindle.
rect(24,7,74,53,8,chrome,k,4.5);
path('M39 39H83L100 60L74 87H48L22 60Z',onyx,k,4);
path('M52 79H70L60 118Z',teal,k,3);
edge('M57 83L60 104',cyan,2);
pair(122,()=>{
 path('M8 49L21 39L44 51L49 78L29 95L34 111L48 130L24 122L10 101Z',onyx,k,4.5);
 path('M7 78L19 80L38 76L27 94Q27 106 48 131L24 120L10 100Z',shell,k,4);
 path('M30 82L24 95L29 109L15 100L12 87Z',jungle);
 path('M29 92L36 82L43 82L39 99L54 126L45 132Q24 112 29 92Z',blade,k,3.1);
 edge('M35 87Q26 105 48 126',white,2.1);
 edge('M12 85L15 99L24 111',acid,2);
 plate(28,66,14);screw(20,96);
});
path('M15 11H106L116 27L109 51L93 61L73 55L61 67L49 55L29 61L13 51L6 27Z',shell,k,4.5);
path('M16 34L32 45L49 44L61 55L73 44L90 45L111 34L107 47L93 58L73 52L61 63L49 52L28 58L15 49Z',jungle);
edge('M13 25L19 15H103L109 25',acid,3);
pair(122,()=>{
 path('M14 29L46 21L46 39L28 45Z',onyx,k,2.4);
 path('M19 30L39 28L28 38Z',pink);
 screw(32,51,3);
});
for(let a=-1;a<=1;a++)scale(52+17*a,17,1.28);
end(122,137);

viper('motor');
// Prism-pressurized vial with high-contrast hazard bolt
polygon(64,60,54,8,onyx,k,4.5,1/16);
pair(128,()=>{
 pipe(16,19,18,79);
 path('M8 22L24 14L36 27L30 48L36 80L21 101L6 92L11 65Z',shell,k,4);
 path('M11 24L22 20L23 54L14 70Z',acid);
 rect(13,32,14,47,5,onyx,k,2.5);
 for(let y=38;y<75;y+=10)rect(16,y,8,6,2,cyan);
 nut(20,89);
});
rect(30,7,68,103,11,onyx,k,4.5);
rect(34,15,60,90,6,tank,k,3.7);
path('M36 40Q51 33 64 39Q77 45 92 35V90H36Z',coil);
edge('M36 40Q51 33 64 39Q77 45 92 35',acid,2.2);
for(let a of [[42,52,3.5],[44,66,1.4],[79,77,3],[87,62,2],[81,47,1.7],[56,30,4],[82,29,2.4],[43,78,3.3]])circ(...a,'none',white,1.45);
edge('M38 27V42M38 48V56',white,2.2);
for(let h of [10,87]){
 rect(24,h,80,19,5,onyx,k,4);
 rect(37,h+3,54,11,3,coil,k,2);
 screw(31,h+9,2.6);screw(97,h+9,2.6);
 led(51,h+6,26,cyan);
}
path('M65 33L46 63H61L55 83L82 50H67L76 33Z',ink,white,2.4);
path('M65 40L54 58H64L63 64L76 53H64L70 40Z',pink);
end(128,118);
