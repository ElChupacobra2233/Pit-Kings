// Hand drawn vector sprite plates for CUT FOR PARTS. Run with node tests/heavy_art.cjs.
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
const coral='#ff5124', red='#c6221b', wine='#6f161c', fire='#ff993d', pearl='#fff6da', pebble='#bba98d', mint='#4bff88';
let arctic, purpleMetal, ultraviolet, core, ember, signal, brass, ivory, deepBlue;
function heavy(dataset){
 start(dataset);
 arctic=grad('ice',[iceHi,[.28,ice],[.72,'#76c9f8'],iceLo]);
 purpleMetal=grad('violet',[lilac,[.17,'#7566b3'],[.45,'#413875'],indigo,ink]);
 deepBlue=grad('deep',['#405b9c',[.35,indigo],ink]);
 ultraviolet=grad('light',['#4f0cba','#9d34f2','#f08dff','#fcf7ff','#ce56ff','#811df2','#481193']);
 core=grad('core',['#f5ffea','#ccffab',mint,'#08ad6d','#13724c'],true);
 ember=grad('red',[fire,[.23,coral],[.63,'#f13d12'],red,'#931421']);
 signal=grad('signal',[wine,red,coral,[.53,'#ff6131'],red,wine],false,true);
 brass=grad('gold',[shine,gold,'#ed961b','#b05c14','#ffe169']);
 ivory=grad('ivory',['#fffdf6',pearl,'#e9d8b6','#967c72']);
}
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
// MAMMOTH / secondary crusher and foundry excavator
heavy('mammoth_head');
rect(55,68,80,63,9,chrome,k,4);
path('M30 21L50 11H140L161 22L181 65L126 113L111 134H79L63 113L10 65Z',petrol,k,5);
pair(190,()=>{
 rect(13,29,29,56,7,steel,k,4);
 grid(15,38,14,36,4);
 path('M26 56L38 78L68 87L52 120L23 99L9 74Z',ember,k,4);
 path('M14 73L28 100L48 112L33 90L36 77Z',wine);
 nut(28,86,5);
});
path('M36 30L154 30L173 51L148 87L121 105H69L42 87L17 51Z',ivory,k,4.5);
path('M36 38H154L162 54L143 79L108 99H82L47 79L28 54Z',ink,k,3);
pair(190,()=>{
 path('M31 46H69L89 56V85L72 88L42 75Z',black);
 circ(63,63,23,steel,k,3);circ(63,63,19,'#062b28',k,2);
 circ(63,63,15,core,mint,1.5);ell(59,56,6,3.6,'#ffffff');circ(69,69,2,iceHi);
 edge('M45 69Q53 89 76 79',mint,1.35);
});
path('M7 28L29 13L75 10L95 6L115 10L161 13L183 28L174 52L144 43H117L95 56L73 43H46L16 52Z',ember,k,5);
path('M9 30L33 18L70 14L52 21L18 38Z',fire);edge('M17 27L34 17L64 14',pearl,2.3);
path('M15 42L48 35H76L95 46L114 35H142L175 42L173 48L143 40H115L95 53L75 40H46L17 48Z',wine);
path('M76 9L95 6L114 9L108 34L95 44L82 34Z',ivory,k,2.5);
path('M84 15H106L95 33Z',red,ink,2);edge('M93 20H98L95 25Z',gold,1.6);
pair(190,()=>{screw(32,34);screw(67,23);chip(43,28,.8);});
path('M62 91L83 80H107L128 91L119 116L107 134H83L71 116Z',ember,k,4.5);
path('M84 81H106L98 92H92Z',fire);
grid(79,95,32,30,4);
pair(190,()=>{
 path('M56 84L71 91L62 103L47 119L27 123L13 113L8 94L21 102L34 101Z',ivory,k,4);
 path('M18 111L35 107L55 93L47 112L28 119Z',pebble);
 edge('M26 104L35 103L54 89',iceHi,2);
 plate(60,92,11);
});
end(190,141);
function neckSockets(){
 rect(15,25,224,74,12,petrol,k,4);
 pair(254,()=>{rect(7,26,38,72,9,steel,k,4);for(let y=35;y<92;y+=11)rect(9,y,28,5,1,d,k,1.5);});
 rect(59,7,136,159,16,steel,k,5);
 rect(70,18,114,139,13,petrol,k,3);
 for(let j=0;j<4;j++)pipe(81+j*25,57,15,91);
}
heavy('mammoth_body');
neckSockets();
pair(254,()=>{
 path('M23 33L40 8L72 7L88 38L66 92L70 171L29 157L18 121Z',ember,k,5);
 path('M25 38L43 11L67 10L46 20Z',fire);
 path('M21 119L39 144L67 156V168L31 154Z',wine);
 path('M24 76L42 77L62 92L60 110L23 95Z',ivory,k,2);
 grid(34,109,21,31,4);screw(33,90);nut(51,152,5);
 chip(45,26,.95);chip(25,105,.5);
});
path('M31 29L84 35L104 44H150L170 35L223 29L218 69L184 85L171 67H83L70 85L36 69Z',ember,k,4.6);
edge('M37 33L80 39L101 48H149L174 39L216 33',fire,2.3);
pair(254,()=>{
 path('M44 40L88 46L77 65L45 61Z',gold,k,2);
 g('rotate(6 50 50)',()=>band(53,42,18,2));
 nut(97,56,5);screw(48,70,3.4);
});
led(110,54,34,mint);chip(151,54,.85);
end(254,176);
function shoulder(){
 path('M84 28L130 26L132 80L97 106L74 94Z',steel,k,5);
 grid(106,36,23,43,5);
 g('rotate(7 63 100)',()=>{
  pipe(32,66,22,73);pipe(68,65,22,74);
  rect(27,116,69,24,6,petrol,k,3);rect(24,113,75,10,3,steel,k,3);
  led(39,126,47,glow);
 });
}
heavy('mammoth_arm');shoulder();
cable('M34 69C1 97 26 105 28 125',8,red);
cable('M86 71Q116 90 93 111',8,pebble);
path('M6 45L23 16L65 7L98 8L116 23L111 77L95 90L19 94L6 80Z',ember,k,5);
path('M9 46L26 19L70 11L96 12L103 18L46 22Z',fire);
edge('M14 42L27 20L75 11',pearl,2);
path('M12 44L28 25L66 20L57 55L12 65Z',ivory,k,2.5);
path('M12 49L21 40L33 58L23 61Z M27 32L37 29L49 54L39 57Z M45 27L56 24L60 33L56 49Z',red);
path('M65 12L77 12L72 66L56 66Z',signal,wine,2.6);
path('M6 67L110 57L110 78L94 90L18 94L6 83Z',signal,k,3);
edge('M12 70L105 61',fire,2.5);
g('rotate(-4 57 77)',()=>{rect(24,68,65,16,3,gold,k,2);band(34,69,14,5);});
screw(15,78);screw(98,72);chip(35,18,.62);chip(77,55,.66);
end(138,146);
heavy('mammoth_claw');
rect(24,6,74,73,8,chrome,k,4);
pair(122,()=>{rect(12,16,30,60,4,ember,k,4);plate(26,61,14);screw(21,27);});
rect(14,10,94,30,7,signal,k,4);
edge('M21 15H102',fire,2.4);screw(25,26);screw(97,26);
path('M10 64L24 52H98L112 64L116 99L104 112H18L6 99Z',ember,k,5);
path('M10 81L26 90H98L112 81L114 97L101 109H21L8 97Z',wine);
path('M23 60H99L91 90H31Z',petrol,k,3.5);
path('M29 65H94L88 76H35Z',d);
for(let x=35;x<95;x+=13)edge('M'+x+' 67l3 17',k,3);
rect(9,91,104,18,4,ivory,k,3);band(22,94,12,8);
for(let x=11;x<=94;x+=26){
 path('M'+x+' 106h22l-2 17 -8 7h-9Z',steel,k,3.5);
 path('M'+(x+3)+' 110h14l-8 16h-3Z',e);screw(x+10,114,2.4);
}
chip(12,74,.4);chip(91,85,.73);end(122,137);
heavy('mammoth_motor');
rect(6,37,116,47,6,chrome,k,4.5);
rect(27,9,74,100,8,signal,k,4);
pair(128,()=>{pipe(15,21,17,76);rect(22,15,15,87,6,petrol,k,3);for(let h=24;h<95;h+=10)rect(20,h,20,7,2,copper,k,1.8);});
polygon(64,59,51,8,steel,k,4,1/16);
polygon(64,59,44,8,gold,k,2.5,1/16);
radial(64,59,8,()=>{path('M48 24L51 20L67 19L62 29L55 33Z',ink);screw(74,24,2.7);});
circ(64,59,30,petrol,k,3);circ(64,59,24,core,mint,2.3);
path('M67 39L49 63H61L56 80L79 53H66L73 39Z',ink,'#e9ffed',1.2);
end(128,118);
// ATLAS / high-voltage rail drill
heavy('atlas_head');
path('M34 18L76 26L95 17L114 26L156 18L178 54L157 101L119 130H71L33 101L12 54Z',purpleMetal,k,5);
pair(190,()=>{
 path('M41 50L9 14L6 50L29 91L40 98Z',arctic,k,4);
 path('M10 27L27 58L23 69L9 49Z',iceLo);
 path('M19 51L33 63L38 95L25 87Z',brass,k,2);
 plate(32,72,9);
});
path('M30 42L49 20L95 10L141 20L160 42L148 94L114 135H76L42 94Z',arctic,k,5);
path('M35 54L49 38L95 47L141 38L155 54L140 91L112 123H78L50 91Z',deepBlue,k,4.5);
pair(190,()=>{
 path('M24 44L33 24L63 18L86 39L83 58L47 45L35 58Z',arctic,k,4);
 edge('M29 43L36 28L62 22',iceHi,2.8);
 path('M40 37L62 31L82 50L66 44Z',iceMid);
 path('M34 49L48 42L85 55L80 61L49 50L36 58Z',brass,k,2.1);
 screw(56,31);
 path('M24 81L41 71L76 101L70 123L50 109Z',arctic,k,4);
 path('M32 83L51 93L66 117L53 107Z',iceLo);
 edge('M35 81L42 78L62 98',iceHi,2);
 nut(50,92,4.2);
});
path('M45 54L95 67L145 54L133 83L107 107H83L57 83Z',black,k,2);
for(let i=0;i<3;i++){
 const x=45+i*8, dy=56+14*i;
 path('M'+x+' '+dy+'L95 '+(dy+7)+'L'+(190-x)+' '+dy+'L'+(185-x)+' '+(dy+8)+'L95 '+(dy+15)+'L'+(x+5)+' '+(dy+8)+'Z',ultraviolet,'#5123a8',2);
 edge('M'+(x+5)+' '+(dy+4)+'L95 '+(dy+11)+'L'+(185-x)+' '+(dy+4),'#f5caff',2.3);
}
path('M67 103L84 110H106L123 103L112 132H78Z',purpleMetal,k,3.5);
grid(81,113,28,15,2);edge('M70 106L80 128M120 106L110 128',gold,2);
path('M61 7L84 13H106L129 7L115 37L95 59L75 37Z',arctic,k,4);
path('M67 12L83 17L95 49L102 31L107 16L122 12L113 34L95 56L77 34Z',iceLo);
path('M95 7L110 26L95 50L80 26Z',brass,k,3.5);
path('M95 14L103 26L95 42L87 26Z',ultraviolet,indigo,2.4);
edge('M94 20V29',iceHi,2);
end(190,141);
heavy('atlas_body');
neckSockets();
path('M33 8L80 27L98 36H156L174 27L221 8L246 59L223 135L194 167L151 157H103L60 167L31 135L8 59Z',purpleMetal,k,5);
path('M71 55L127 65L183 55L205 115L167 161H87L49 115Z',deepBlue,k,4);
for(let x=85;x<182;x+=14)rect(x,71,8,77,3,chrome,k,1.8);
pair(254,()=>{
 path('M19 12L73 26L99 48L66 94L64 135L32 118L12 64Z',arctic,k,4.4);
 path('M15 37L33 64L50 66L63 128L33 115L14 62Z',iceLo);
 path('M15 30L32 48L60 51L47 35L20 20Z',iceHi);
 path('M24 52L57 60L68 84L38 71Z',brass,k,3);
 path('M28 77L55 88L63 116L37 103Z',deepBlue,k,3);
 edge('M36 85L50 91M40 94L53 100',magenta,3);
 path('M30 113L56 125L75 153L65 169L45 158Z',arctic,k,3.2);
 path('M41 127L62 142L67 154L52 150Z',iceMid);
 nut(55,148,4.5);screw(32,29);
});
path('M53 33L103 39L127 47L151 39L201 33L181 65L147 62L127 77L107 62L73 65Z',arctic,k,4);
pair(254,()=>{
 path('M60 42L96 46L112 55L73 54Z',purpleMetal,k,2);
 edge('M71 47L98 51',magenta,2.8);
 edge('M76 60L108 58L127 70',gold,3);
});
path('M127 36L140 48L127 65L114 48Z',brass,k,3);
path('M127 41L133 49L127 57L121 49Z',indigo);end(254,176);
heavy('atlas_arm');
shoulder();
path('M37 52L104 42L102 93L86 116L30 128L18 107Z',purpleMetal,k,4);
for(let x=35;x<86;x+=17){path('M'+x+' 74h11l-5 31h-11Z',ultraviolet,k,2);edge('M'+(x+5)+' 80l-4 23',lilac,2.3);}
path('M10 55L33 6L81 17L115 54L104 91L52 79L14 97L6 85Z',arctic,k,5);
path('M13 53L35 10L79 20L58 24L41 21L24 59Z',iceHi);
path('M41 25L86 44L106 72L53 58L15 84L24 65Z',iceLo);
path('M6 67L50 46L105 65L110 90L49 74L12 100Z',purpleMetal,k,4);
path('M8 71L50 51L104 68L105 76L50 60L9 81Z',brass,k,2.7);
path('M8 85L48 67L42 85L16 102Z',arctic,k,2.5);
path('M48 66L82 76L101 88L69 88L54 84Z',arctic,k,2.5);
path('M42 32L48 19L72 29L80 45Z',deepBlue,k,2.5);
edge('M49 29L69 37',magenta,3);
path('M96 93L82 118L43 123L29 114L75 109Z',brass,k,3);
screw(29,52,3.5);screw(80,58);chip(59,47,.55,iceLo);end(138,146);
heavy('atlas_claw');
// Titanium spiral cutting bit
path('M11 50L108 50L100 79L61 131L22 84Z',purpleMetal,k,5);
path('M29 61H87L61 130L51 106Z',chrome,k,2);
for(let i=3;i>=0;i--){
 const x=11+i*10, yy=40+i*21;
 path('M'+x+' '+yy+'Q61 '+(yy+18)+' '+(122-x)+' '+(yy+14)+'L'+(117-x)+' '+(yy+29)+'Q61 '+(yy+35)+' '+(x+3)+' '+(yy+17)+'Z',arctic,k,3.7);
 path('M'+(x+4)+' '+(yy+11)+'Q61 '+(yy+28)+' '+(117-x)+' '+(yy+21)+'L'+(115-x)+' '+(yy+27)+'Q61 '+(yy+31)+' '+(x+5)+' '+(yy+16)+'Z',iceLo);
 edge('M'+(x+4)+' '+(yy+5)+'Q61 '+(yy+22)+' '+(117-x)+' '+(yy+18),iceHi,2);
}
rect(12,7,98,45,8,purpleMetal,k,4);
path('M9 22L22 12H100L113 22L116 47L104 58H18L6 47Z',arctic,k,4.5);
path('M9 40L113 40L104 55H19Z',iceLo);
rect(11,28,100,15,5,deepBlue,k,2.5);
for(let x=16;x<100;x+=13)rect(x,31,10,9,2,ultraviolet,k,1);
rect(10,48,102,10,3,brass,k,3);
screw(20,21);screw(102,21);end(122,137);
heavy('atlas_motor');
// Suspended electromagnetic flywheel
rect(6,32,116,52,7,purpleMetal,k,4);
polygon(64,59,53,8,arctic,k,4.5,1/16);polygon(64,59,47,8,deepBlue,k,2.8,1/16);
circ(64,59,41,ultraviolet,k,2.7);
circ(64,59,32,deepBlue,k,2.5);
radial(64,59,8,()=>{
 path('M55 13H73L70 35H58Z',brass,k,2.5);screw(64,19,2.7);
 edge('M77 24L80 26',iceHi,2.7);
});
polygon(64,59,27,6,purpleMetal,lilac,2.4);
path('M64 35L81 59L64 83L47 59Z',ultraviolet,magenta,2.8);
path('M65 41L52 62L63 61L59 75L77 54H65L71 41Z',iceHi,indigo,2.3);end(128,118);
// Lower deck 1 / compressor bank
heavy('deck1_head');
rect(6,36,178,72,11,steel,k,4.5);
pair(190,()=>{
 rect(14,22,38,98,7,chrome,k,4.3);
 for(let y=29;y<=110;y+=10)rect(11,y,36,8,3,copper,k,2.6);
 rect(14,45,32,46,6,petrol,k,3);grid(17,48,24,39,5);
 screw(28,38);screw(28,102);
});
polygon(95,70,68,8,steel,k,4,.0625);
circ(95,70,59,copper,k,4);
circ(95,70,52,petrol,k,3);
circ(95,70,48,black,s,2);
radial(95,70,10,()=>{
 path('M88 55Q89 30 111 26L128 38Q106 34 100 55L96 60Z',steel,k,2.1);
 path('M91 50Q92 31 111 28L119 34L106 34Z',e);
 edge('M93 43Q99 30 112 30',iceHi,1.3);
 edge('M103 47L111 42',glow,1.7);
});
radial(95,70,8,()=>{screw(95,15,2.4);edge('M85 16L88 15',shine,1.6)});
circ(95,70,19,chrome,k,3.5);
polygon(95,70,13,6,petrol,k,2);
circ(95,70,7,sky,k,2);
end(190,141);
heavy('deck1_body');neckSockets();
rect(21,18,212,121,11,steel,k,4.5);
pair(254,()=>{
 rect(44,9,26,155,9,chrome,k,3);pipe(28,15,22,98);
 for(let y=19;y<=144;y+=13)rect(39,y,36,10,4,copper,k,2);
 path('M16 34L26 23L77 41L73 66L57 93L57 149L34 161L19 123Z',tube,k,4);
 path('M22 43L63 60L48 81V134L39 144L25 116Z',steel,k,2.8);
 grid(30,72,17,45,6);screw(39,126);
 edge('M23 48L56 61',ice,2.8);plate(43,49,11);
 cable('M68 50Q52 68 65 87L64 131Q62 142 71 149',7,orange);
});
rect(64,28,126,43,8,petrol,k,3.5);
rect(69,34,116,31,6,steel,k,3);
for(let x=78;x<177;x+=11)rect(x,38,6,23,2,black);
led(92,47,70,glow);
end(254,176);
// Lower deck 2 / triple exhaust manifold
heavy('deck2_head');
rect(28,72,134,63,9,petrol,k,4);
pair(190,()=>{
 g('rotate(-9 50 110)',()=>{
  rect(26,24,44,97,6,chrome,k,4.5);
  for(let y=51;y<106;y+=12)rect(23,y,50,10,3,copper,k,3);
  rect(20,34,56,12,4,steel,k,3);
  rect(21,25,54,12,4,tube,k,3);
  ell(48,25,27,8,steel,k,3.5);
  ell(48,26,20,5,black);ell(48,28,13,2,coral);
  nut(33,40);
 });
});
rect(64,15,62,107,8,chrome,k,4);
rect(58,14,74,16,5,steel,k,4);
ell(95,15,37,9,steel,k,4);ell(95,15,29,6,black,k,1.7);ell(95,18,20,2.8,coral);
rect(61,32,68,14,4,copper,k,3);
rect(64,47,62,41,6,petrol,k,4);
for(let x=71;x<=115;x+=10){rect(x,51,7,35,2,black);rect(x+1,56,5,25,2,copper);}
path('M13 86L45 91L65 78H125L145 91L177 86L172 122L138 128L119 135H71L52 128L18 122Z',steel,k,4);
pair(190,()=>{grid(24,96,25,23,3);nut(58,109,6);});
rect(69,85,52,42,6,brass,k,4);grid(77,92,36,27,4);
end(190,141);
heavy('deck2_body');neckSockets();
path('M33 10L86 23H168L221 10L240 51L226 136L193 169L160 151H94L61 169L28 136L14 51Z',tube,k,5);
for(let j=0;j<8;j++)rect(72,66+12*j,110,9,3,steel,k,2);
pair(254,()=>{
 pipe(29,23,18,109);pipe(48,15,16,138);
 for(let h of [43,119])rect(24,h,44,11,4,copper,k,2.8);
 path('M16 46L30 30L72 35L80 68L44 79L22 73Z',steel,k,4);
 edge('M24 50L34 36L66 39',e,2.3);
 plate(46,53,17);
 rect(20,81,51,29,6,petrol,k,4);grid(27,84,37,22,3);
 plate(53,143,12);
});
rect(74,32,106,35,6,chrome,k,4);
rect(71,37,112,25,5,copper,k,3);
rect(80,39,94,20,3,gold,k,2.5);band(92,41,16,6);
end(254,176);
