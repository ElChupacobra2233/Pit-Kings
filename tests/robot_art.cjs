// Hand drawn vector sprite plates for CUT FOR PARTS. Run with node tests/robot_art.cjs.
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
function end(w,h){fs.writeFileSync(root+'robot_'+id+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n<defs>\n'+defs+'</defs>\n<g stroke-linejoin="round" stroke-linecap="round">\n'+out+'</g>\n</svg>\n')}
start('head');
// Floating helmet, armoured cheek pods & lower breather
path('M33 77H155L149 116L133 135H57L41 116Z',tube,k,5);
rect(59,117,72,18,6,steel,k,4);
for(let x=67;x<127;x+=8)rect(x,121,4,10,2,k)
pair(190,()=>{
 path('M27 40L12 44L6 54V84L12 94L32 97L47 75Z',steel,k,5);
 rect(7,56,12,26,3,orange,k,2);
 edge('M8 59H16',shine,2);
 for(let y=65;y<83;y+=6)edge('M8 '+y+'H15',burnt,1.5);
});
// Upper shell, mane ridge and bright top light
path('M19 61L22 45Q31 12 68 9Q94 5 123 9Q156 11 167 45L171 63V90L160 110L136 120H54L30 110L19 90Z',yellow,k,5);
path('M21 74L28 52L33 42L36 94L57 111H133L152 93L151 43L164 35L169 57L169 89L158 108L135 117H55L32 108L21 89Z',orange);
path('M36 33Q48 16 73 15Q114 11 131 17L145 24L126 20L85 19L48 27Z',w);
path('M122 14Q153 19 160 47L145 28Z',shine);
path('M82 26L84 8L106 8L108 26Z',orangeY,k,2.2);
edge('M87 10L103 10',w,2);
pair(190,()=>{
 edge('M35 38L47 32L69 31',burnt,3);edge('M37 40L47 34L65 33',shine,1.6);
 path('M20 59L38 48L50 49L41 93L45 112L32 108L20 89Z',orangeY,k,2.4);
 path('M22 63L29 57L29 91L38 108L32 105L22 88Z',o);
 edge('M23 60L39 51L44 51',shine,2.4);
 path('M27 71L33 68L33 81L27 84Z',k);edge('M28 73L31 71',s,1.3);
 screw(35,94,3);screw(42,40,2.5);
});
chip(49,24,.71);chip(133,41,.64);chip(33,54,.52);chip(147,94,.55);chip(112,22,.45);chip(43,103,.42);
// Lens barrel
circ(95,77,51,k,k,3.5);
circ(95,75,50,orangeY,k,3);
circ(95,77,45,steel,k,3);circ(95,77,39,k,k,1);
edge('M54 61A44 44 0 0 1 132 54',l,2.1);
for(let i=0;i<8;i++)g('rotate('+(i*45+22.5)+' 95 77)',()=>{circ(95,35,2.1,k);rect(92,27,6,3,1,ink)});
circ(95,77,35,'#095575','#238bb6',2);circ(95,77,31,'#032439','#142034',3);
path('M63 80A32 32 0 0 0 124 90L121 79Q90 100 63 80Z','#007ea2');
circ(95,77,26,sky,'#01ebff',1.8);
path('M74 66C78 53 99 48 111 61Q97 56 85 66L79 73Z','#a8fbff');
ell(84,65,7,5,'#f4ffff');circ(96,59,2.6,'#ffffff');
path('M79 91Q94 102 114 86Q111 98 94 101Q85 100 79 91Z','#23f6ff');circ(111,89,3.1,'#e6ffff');
end(190,141);

start('body');
// Main pressure shell
path('M47 18L78 12H176L207 18L233 31V114L210 159L186 170H68L44 159L21 114V31Z',steel,k,5);
pair(254,()=>{
 path('M27 25L45 14L54 29V131L37 143L20 124V97H6V40Z',tube,k,4);
 for(let h=33;h<123;h+=12)rect(17,h,24,9,2,steel,k,2);
 path('M44 17L57 6L85 8L84 45L52 49Z',orangeY,k,3);
 edge('M50 17L58 9H74',shine,2);
});
path('M38 25L55 28L69 41H185L199 28L216 25L225 40V119L200 161L178 169L158 152H96L76 169L54 161L29 119V40Z',yellow,k,5);
path('M30 92L40 84L55 136L78 155L95 143H159L176 155L198 136L215 84L224 92L223 117L199 158L179 166L158 149H96L75 166L55 159L31 118Z',o);
rect(58,48,138,105,15,petrol,k,4);
rect(65,56,124,92,13,black,s,2);
for(let x=79;x<=176;x+=14)rect(x,62,7,55,2,d);
pair(254,()=>{
 path('M30 46L36 40H61V104L44 133L31 117Z',orangeY,k,2.5);
 edge('M34 49L38 43H57',shine,2);
 path('M35 72H56V93L42 110H35Z',steel,k,3);
 for(let y=76;y<=96;y+=6)rect(38,y,y<=88?14:7,3,1,k);
 nut(47,58,4.5);screw(41,115);
 path('M63 126L74 151L69 159L56 155L47 138Z',burnt,ink,2.6);
 edge('M49 138L60 131',gold,2);
 nut(60,142,4.3);
});
// Collar block and warning stripes
path('M50 32L71 37H183L204 32L199 66L161 65L151 61H103L93 65L55 66Z',yellow,k,3.5);
edge('M54 35L73 40H182L201 35',shine,2);
pair(254,()=>{
 for(let x=64;x<90;x+=12)path('M'+x+' 46l7 0 -6 13 -7 0Z',ink)
 screw(96,54,3);screw(194-127,40,2.2);
});
chip(102,49,.56);chip(173,42,.64);chip(45,66,.52);chip(202,111,.65);
end(254,176);
start('arm');
// Cast upper arm bearing behind the yellow bucket
path('M78 31L97 24L130 29L133 79L105 102L80 98Z',steel,k,4);
g('rotate(8 105 51)',()=>{
 rect(108,27,18,63,4,petrol,k,3);
 for(let i=35;i<88;i+=9)rect(113,i,14,4,1,s,k,1)
});
g('rotate(6 65 90)',()=>{
 rect(36,54,55,86,6,chrome,k,4);
 rect(30,68,67,24,5,steel,k,3);
 rect(27,76,73,11,4,chrome,k,2.5);
 rect(34,108,59,24,4,chrome,k,4);
 rect(30,116,66,15,4,petrol,k,2);
 edge('M39 131V139M56 131V139M75 131V139',d,3);
 edge('M40 96H85',ink,1.5);
 edge('M54 98V105',w,1.4);
 for(let x=41;x<91;x+=12)rect(x,120,6,7,1,steel);
 cable('M85 76C110 102 84 94 88 120',5,orange);
});
path('M10 56Q14 19 53 10L77 6Q102 7 106 29L114 76L104 85L85 82L17 78L6 72Z',yellow,k,5);
path('M8 66Q39 39 107 54L112 75L103 82L18 75L9 71Z',orange);
path('M11 60L26 39L38 21L48 16L32 47Z',shine);
path('M13 55Q28 22 57 17L83 12L91 15L56 22Q30 30 13 55Z',w);
path('M60 10L74 7L82 9Q69 33 71 72L54 70Q49 39 60 10Z',gold,burnt,2);
edge('M63 12L68 12L62 20L57 41',shine,2);
path('M6 63Q50 53 112 66L114 80L103 85Q49 75 13 80L6 75Z',orangeY,k,3.5);
edge('M10 66Q50 57 109 69',shine,2);
screw(19,70);screw(54,69);screw(99,74);
nut(88,34,5);nut(31,48,3.8);
chip(40,31,.7);chip(51,48,1);chip(81,15,.54);chip(89,54,.6);chip(26,71,.74);
edge('M73 49L82 43M78 49L85 43',shine,1.8);
end(138,146);

start('claw');
// Heavy three-pivot gripper
rect(46,40,30,39,5,chrome,k,4);
path('M25 72L36 51H86L97 72L87 86L71 82H51L35 86Z',steel,k,4);
rect(47,66,28,21,3,tube,k,3);nut(61,76,5.5);
pair(122,()=>{
 path('M28 62L48 70L41 89L28 97L33 111L18 115L9 92Z',steel,k,4);
 path('M25 65L38 75L27 94L14 95L9 88Z',s,ink,1.5);
 edge('M14 86L25 71',l,2);edge('M19 93L33 76',d,3);
 path('M7 91L24 88L33 96L29 107L43 123L40 131L20 123L6 105Z',yellow,k,4.5);
 path('M9 95L14 104L26 118L40 125L39 129L21 121L9 104Z',orange);
 edge('M10 94L24 92L29 97',w,1.8);
 nut(20,102,4);
 plate(34,73,13);
 chip(21,113,.45);
});
rect(25,6,72,26,5,chrome,k,4);
rect(17,14,88,44,5,orangeY,k,4.5);
path('M19 40H104V56H19Z',o);rect(10,8,101,15,5,yellow,k,3.5);
rect(11,49,100,14,4,orangeY,k,3.5);
edge('M16 11H105M17 52H97',shine,2);
rect(42,23,38,26,1,gold,burnt,2);
for(let x=52;x<79;x+=12)path('M'+x+' 26h7l-9 20h-7Z',ink);
for(let x of [22,61,100]){screw(x,16,2.6);screw(x,56,2.6)}
chip(23,31,.65);chip(84,40,.65);chip(72,13,.77);
end(122,137);
start('motor');
// Iridescent motor barrel and copper wire
path('M18 15L40 10H88L110 15L118 32V84L107 100L79 107H48L21 100L10 83V31Z',tube,k,4);
rect(20,14,88,90,16,steel,k,4);
rect(35,9,58,9,3,chrome,k,2);
rect(38,99,52,13,4,chrome,k,2);
rect(6,30,116,58,7,chrome,k,4.7);
rect(17,24,94,70,9,petrol,k,3);
rect(29,31,70,56,6,glass,black,3);
for(let y=37;y<=82;y+=10) {
 edge('M30 '+y+'h68','#08688a',2);edge('M30 '+(y+2)+'h68','#c3fffe',1.5)
}
pair(128,()=>{
 for(let x=21;x<41;x+=6){
  const off=(x-21)*.28;
  rect(x,24+off,9,70-2*off,4.2,copper,'#712d18',1.6);
  edge('M'+(x+3)+' 36v9',w,1.3);
 }
 rect(13,20,12,78,6,steel,k,3);rect(15,29,8,11,2,e);
 rect(5,36,13,46,5,tube,k,3);rect(6,46,6,24,2,glass,ink,1);
 screw(19,86,2.6);screw(19,27,2.6);
 rect(44,23,5,72,2,chrome,k,2);
});
edge('M48 23H80M48 95H80',glow,2.5);
rect(45,34,38,50,8,petrol,k,2.5);
path('M64 38L80 46V72L64 80L48 72V46Z',ink,glow,2);
path('M66 42L53 61L62 61L58 75L75 54L66 55L71 42Z','#befeff',glow,1.6);
end(128,118);

start('frame');
rect(35,23,140,79,13,petrol,k,4);
rect(24,15,162,49,6,d,k,4);
rect(5,27,200,17,5,chrome,k,4);
pair(210,()=>{
 rect(42,8,24,121,5,chrome,k,5);
 rect(34,30,35,24,6,steel,k,3);
 for(let y of [26,39,90,115])rect(37,y,35,9,3,tube,k,2);
 rect(62,35,30,100,10,steel,k,3);
 for(let y=47;y<124;y+=12)rect(65,y,22,7,2,d,k,2);
 cable('M26 35Q6 115 75 103',7,n);cable('M14 36Q5 118 66 115',4,s);
 cable('M53 64L94 78Q79 107 101 118',6,s);
 plate(42,50,13);
});
for(let j=0;j<5;j++)rect(76,16+18*j,58,16,5,tube,k,3);
plate(105,52,26);
end(210,140);
