// Iron Valley industrial district. Run node tests/lot.cjs from the project root.
// Draw the 1360 x 800 plates in numeric order. No fonts, external files or filters.
const fs=require('fs');
const W=1360,H=800,K='#07182c',D='#112642',T='#223952',F='#425773',S='#86a1b2',WHT='#fff9d0',Y='#ffc13b',O='#ff7835',C='#48eee8',V='#c98bff';
let s='',seed=4635;
const rnd=(min,max)=>Math.floor(min+(max-min+1)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
const n=v=>Number(v.toFixed(2)),color=c=>c==='none'||c.startsWith('#')?c:'url(#'+c+')';
function grad(id,...cols){s+='<linearGradient id="'+id+'" x1="0%" y1="0%" x2="0%" y2="100%">'+cols.map((c,i)=>'<stop offset="'+n(i/(cols.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>\n'}
function start(){s='<svg xmlns="http://www.w3.org/2000/svg" width="1360" height="800" viewBox="0 0 1360 800">\n<defs>\n';
 grad('night','#09172f','#113464','#4c6098','#9b709d','#ee9293','#ffbc85');
 grad('peaks','#3f568e','#766695','#a76f8b');grad('hills','#2d4872','#4b5279','#875f78');grad('haze','#2c3d60','#3c4668','#575372');
 grad('road','#344561','#2f4661','#1c344f','#101e38');grad('deck','#445679','#172b49','#0c1d37');grad('steel','#738eac','#344d6b','#152d4a');grad('dark','#334a69','#132740','#0a1a31');grad('window','#fffeb3','#ffa743','#db4b30');
 grad('brass','#ffe687','#f8b62f','#ba571c');grad('ember','#ffb663','#e9662c','#a73330');grad('mint','#a2fff6','#2cd0d2','#156196');grad('violet','#e4b1ff','#9c6be0','#5b3d97');grad('glass','#b8fffc','#3abbe3','#2286af','#17446f');grad('hull','#ece4c9','#88979e','#4a617b','#203559');
 s+='</defs>\n'}
function write(i=''){fs.writeFileSync('CutForParts/art/lot'+i+'.svg',s+'</svg>\n')}
function attr(c,st,z,o){return ' fill="'+color(c)+'"'+(st?' stroke="'+color(st)+'" stroke-width="'+z+'" stroke-linejoin="round"':'')+(o<1?' opacity="'+o+'"':'')}
function p(d,c,st,z=3,o=1){s+='<path d="'+d+'"'+attr(c,st,z,o)+'/>\n'}
function path(pts,c,st,z=3,o=1){p('M'+pts.map(([x,y])=>n(x)+' '+n(y)).join('L')+'Z',c,st,z,o)}
function l(d,st,z=3,o=1){p(d,'none',st,z,o)}
function r(x,y,w,h,c,st,z=3,o=1,rad=0){s+='<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'"'+(rad?' rx="'+rad+'"':'')+attr(c,st,z,o)+'/>\n'}
function e(x,y,a,b,c,st,z=3,o=1){s+='<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(a)+'" ry="'+n(b)+'"'+attr(c,st,z,o)+'/>\n'}
function dot(x,y,a,c,st,z,o){e(x,y,a,a,c,st,z,o)}
function g(t){s+='<g transform="'+t+'">\n'}
function close(){s+='</g>\n'}
function glow(x,y,a,b,c,amount=.62,steps=7){for(let i=steps;i>0;i--) e(x,y,a*i/steps,b*i/steps,c,null,0,+((1-i/steps+.14)*amount*1.85/steps).toFixed(4))}
function lamp(x,y,c,z=3){glow(x,y,z*6,z*6,c,.74,6);dot(x,y,z+1.4,c);dot(x,y,z*.75,WHT)}
function bolt(x,y,z=4){dot(x,y,z+1,K);dot(x,y-.5,z*.8,S);l('M'+(x-z*.48)+' '+(y-z*.45)+'l'+z+' '+z,D,1.5)}
function stripes(x,y,w,h,c=Y,step=20){r(x,y,w,h,K);for(let i=x;i+step<=x+w;i+=step)path([[i,y+h],[i+step*.4,y],[i+step*.91,y],[i+step*.51,y+h]],c)}
function pipe(d,z=11,mid=F){l(d,K,z+5);l(d,mid,z);l(d,'#8399a9',z*.25,.65)}
function pane(x,y,w,h,num=3,c='window',st=K){
 r(x,y,w,h,c,st,3);p('M'+(x+4)+' '+(y+1)+'h'+(w*.27)+'l-'+(w*.18)+' '+(h-2)+'h-'+(w*.14)+'Z','#ffecc0',null,0,.24)
 for(let i=1;i<num;i++)r(x+w*i/num-1.5,y+1,3,h-2,st);
 if(h>19)r(x+1,y+Math.floor(h*.38),w-2,2,st);
 r(x-1,y+h,w+2,3,F);r(x,y+h+3,w,2,K)}
function fir(x,y,h,c){const pts=[[0,-1],[.58,-.58],[.3,-.64],[.84,-.35],[.47,-.39],[1.04,-.07],[.09,-.13],[.07,0],[-.08,0],[-.12,-.15],[-1.1,-.06],[-.45,-.4],[-.9,-.33],[-.32,-.64],[-.62,-.57]];path(pts.map(([i,j])=>[Math.round(x+i*h*.21),Math.round(y+j*h)]),c)}
function pole(x,y,z){
 g('translate('+x+' '+y+') scale('+z+')');r(-6,0,12,214,D);r(-4,0,2,215,F);for(let y of [5,31]){
 r(-45,y,90,6,D);for(let x of [-39,-27,27,39])r(x-2.5,y-8,5,10,D);
 l('M-27 '+(y+6)+'l27 24 27-24',D,3)}
 r(-18,51,14,30,D);r(-20,53,17,4,K);close()}
function railing(x,y,w,c=T,post=20){let d='M'+x+' '+y+'h'+w+'M'+x+' '+(y+8)+'h'+w;for(let i=0;i<=w;i+=post)d+='M'+(x+i)+' '+y+'v17';l(d,c,2.7)}
function girder(x,y,w,h,c,z=5,num=4,diag=true){
 let d='M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'ZM'+x+' '+(y+h);
 for(let i=0;i<num;i++)d+='l'+n(w/num)+' '+(i%2===0?-h:h);
 if(diag)for(let i=1;i<num;i++)d+='M'+n(x+i*w/num)+' '+y+'v'+h;
 l(d,K,z+4);l(d,c,z)}
function gear(x,y,size,c,teeth=12,st=K,z=3){
 let a=[];for(let j=0;j<teeth;j++)for(let [t,d] of [[-.37,.84],[-.26,1],[.26,1],[.37,.84]]){
 let th=(j+t)*Math.PI*2/teeth;a.push([x+Math.cos(th)*size*d,y+Math.sin(th)*size*d])}
 path(a,c,st,z);dot(x,y,size*.49,D,st,z);dot(x,y,size*.29,K,st,1)}
function heap(x,y,w,z){
 g('translate('+x+' '+y+')');
 p('M0 0L'+Math.round(w*.25)+' -'+Math.round(z*.68)+'L'+Math.round(w*.66)+' -'+z+'L'+w+' 0Z',D)
 for(let i=0;i<25;i++){
 let a=rnd(0,w),m=Math.round((1-Math.abs(a/w-.5)*1.55)*z),b=-rnd(0,m);
 g('translate('+a+' '+b+') rotate('+rnd(-57,57)+')');let c=[D,'#233652','#2d4360','#3d4766'][i%4];
 if(i%4===0){dot(0,0,13,c,'#142844',3);dot(0,0,6,D)}
 else{let d=rnd(27,56);r(-d*.5,-8,d,17,c,D,2);r(-d*.5,-7,d,2,'#58617c')}
 close()}close()}
function sky(){
 r(0,0,W,390,'night');
 for(let i=0;i<126;i++){let x=rnd(2,1360),y=rnd(3,218),z=i%4?1:2;r(x,y,z,z,'#d4e9ff',null,0,rnd(35,89)/100)}
 for(let [x,y] of [[43,125],[317,158],[477,117],[531,165],[794,142],[884,121],[1126,173],[1308,130]])p('M'+x+' '+y+'l1 6 5 1-5 1-1 5-1-5-5-1 5-1Z','#c6ecff');
 glow(990,170,148,136,'#ffefce',.45,30);dot(990,170,39,'#fff0be');
 p('M0 183L69 177H150L210 181H293L225 191L85 187L0 192ZM288 207L452 198L508 204L578 202L640 210L446 216ZM795 207L862 195H916L965 190L1084 188L1128 196H1198L1242 198L1207 203H994L942 208ZM1175 144L1248 140H1322L1360 135V144L1288 149Z','#eea5a8',null,0,.6);
 p('M0 215L141 232H249L177 240H70L0 228ZM450 240H600L626 234L676 239L826 242L680 248H549ZM966 166H1051L1088 169L1027 172H975Z','#ffc0a5',null,0,.65);
 p('M0 174L124 245L187 191L255 238L342 155L402 205L417 194L512 230L565 217L693 274L782 213L834 231L902 177L957 218L1030 194L1060 216L1121 169L1195 227L1242 201L1360 245V416H0Z','peaks');
 p('M243 251L342 155L401 204L416 194L439 207L419 204L402 218L377 203L361 210L366 193L343 175L335 191L322 188L310 209L300 203ZM838 229L902 177L958 218L902 190L882 211L886 198ZM1057 219L1121 169L1196 227L1147 198L1144 207L1121 179L1107 199L1107 188Z','#dfa1ad');
 p('M342 155L380 187L359 179L340 168L318 186ZM902 177L936 203L916 193L902 186L885 196ZM1121 169L1155 196L1120 178L1102 187Z','#ffcfbb');
 p('M0 216L67 196L171 264L229 237L276 260L325 231L393 288L409 265L473 312L570 272L636 303L697 272L721 290L815 260L870 276L942 232L969 246L1016 201L1143 272L1186 249L1244 263L1336 194L1360 213V425H0Z','hills');
 p('M0 252L76 250L230 312L279 288L339 317L438 301L551 345L674 339L735 326L828 335L980 258L1110 296L1298 240L1360 272V495H0Z','haze');
 for(let i=0;i<61;i++){let x=rnd(-20,1380),y=Math.round(330-49*Math.cos(x/170));fir(x,y+34,rnd(19,77),'#2e4364')}
 // a distant refinery and two tiers of scrap
 for(let i=0;i<31;i++){let x=rnd(-10,1340),y=rnd(326,395),w=rnd(18,62);
 r(x,y,w,152,'#253c60');r(x-4,y,w+8,5,'#394c67');
 if(i%3===1){r(x+5,y-44,10,48,'#233453');r(x+2,y-44,16,4,'#445270');r(x+7,y-49,4,4,'#ffa06b')}
 for(let k=5;k<w-4;k+=7)r(x+k,y+11,4,4,i%2?'#ff9774':'#65c1d5')}
 r(0,416,1360,119,'#172943');
 for(let x of [-55,197,556,913,1240])heap(x,467,224,97);
 for(let [x,y,m] of [[53,235,.85],[323,213,1],[709,251,.88],[1010,239,.9],[1335,190,1.1]])pole(x,y,m)
 for(let k of [0,9,25]){
 l('M-8 '+(145+k)+'Q126 '+(391+k)+' 297 '+(214+k)+'Q537 '+(346+k)+' 718 '+(252+k)+'Q893 '+(369+k)+' 1039 '+(238+k)+'Q1206 '+(339+k)+' 1376 '+(187+k),D,k===0?4:2)}
 l('M331 234Q373 271 423 273M962 239Q998 299 1050 292',D,3)
}
function gate(x,c,z){
 g('translate('+x+' 0)');
 r(-103,367,206,128,'dark',K,5);
 r(-85,385,170,112,K,K,4);
 r(-74,403,148,92,'deck');
 for(let j=0;j<5;j++)r(-73,410+j*13,146,6,'#0d223a');
 r(-74,477,148,18,K);
 for(let q of [-1,1]){
 let a=q*87;
 r(a-10,384,20,111,'steel',K,3);
 r(a-7,393,14,84,K);r(a-4,406,8,59,c);r(a-4,468,8,8,c);
 glow(a,458,24,55,c,.48);
 bolt(a,487,3);r(a-14,489,28,8,'steel',K,2)}
 r(-119,379,238,14,z,K,4);
 r(-73,490,146,4,c);r(-66,470,132,3,'#526881');
 for(let i=0;i<4;i++){let x=-68+i*38;r(x,457,21,4,'#75879a')}
 close()
}
function crate(x,y,z,c=F){
 g('translate('+x+' '+y+') scale('+z+')');r(-19,-34,38,34,c,K,3);r(-14,-30,28,24,T,K,2);
 l('M-13 -29L13 -7M13 -29L-13 -7',K,5);l('M-14 -29L12 -7M12 -29L-14 -7',c,3);
 r(-20,-35,40,4,S,K,1);r(-15,-5,30,4,K);close()
}
function yard(){
 // riveted dock and central jib
 r(18,362,290,130,'dark',K,4);r(26,376,281,119,'deck',K,4);
 for(let x of [37,281]){r(x,383,14,104,F,K,2);for(let y=393;y<=484;y+=16)bolt(x+7,y,3)}
 r(66,316,79,64,'brass',K,5);r(73,319,63,45,D,K);for(let x=78;x<=124;x+=11)r(x,323,5,37,K);
 r(56,302,76,23,'brass',K,4);r(64,306,56,11,F,K);
 p('M47 292V211L98 133L145 133L218 159L220 183L129 160L92 244V293Z','brass',K,5);
 l('M64 215L108 147L129 154L80 244ZM142 150L201 170',K,6);
 l('M36 236L96 124L108 117L225 141L266 176M112 127L220 155',D,3);
 g('translate(97 132) rotate(11)');girder(0,0,185,36,'#e8982c',7,6);
 for(let x of [0,63,123,185])bolt(x,1,4);
 r(-5,-2,196,6,Y,K,1.6);close()
 r(227,184,51,15,'brass',K);stripes(233,186,39,9,Y,13);lamp(272,184,'#ff8045',3.2);
 l('M236 199V232M264 199V232',K,4);
 p('M228 229H271L285 247V254H215V246Z','brass',K,4);stripes(222,244,56,9,Y,14);lamp(250,235,C,2);
 p('M239 254V264L223 274M260 254V264L277 276','none',K,6);
 // suspended machine head, insulated cables, cockpit
 g('translate(249 296) rotate(10)');
 l('M-27 19Q-38 42 -29 54M24 9Q31 26 16 42L2 48M0 18L-4 41',K,4);
 r(-58,-14,116,30,'steel',K,4,1,6);
 p('M-43-17L-25-29H22L40-14L39 20L23 28H-31L-44 15Z','brass',K,5);
 l('M-36-15L-23-24H15',''+WHT,3);r(-41,-8,80,21,T,K,3,1,3);
 dot(-2,2,23,'steel',K,4);dot(-2,2,17,K);dot(-2,2,12,C);glow(-2,2,28,28,C,.83);dot(-5,-1,5,WHT);
 for(let i=0;i<3;i++)r(24,-6+i*6,11,3,Y);
 for(let x of [-49,48])bolt(x,0,4);close();
 p('M27 306V248L46 218H100L129 260V304Z','brass',K,5);
 p('M36 260L52 228H91L116 260L113 272H36Z','glass',K,4);l('M66 228V272M91 228V270',D,4);
 r(15,273,55,28,'steel',K,4);r(20,278,43,15,D,K,1);for(let j=0;j<4;j++)r(25+j*9,277,4,19,F);
 dot(104,286,13,F,K,3);bolt(104,286,6);lamp(38,225,'#ff5b32',4);
 railing(10,335,187);r(13,353,210,12,'steel',K,3);
 r(28,366,281,20,'brass',K,4);stripes(44,369,249,12,Y,24);gate(170,Y,'brass');
 crate(35,496,1.4,'#93663b');crate(291,496,1.03,'#986a30');lamp(49,383,Y,3);lamp(286,383,Y,3);
}
function shop(){
 // sawtooth workshop + gear and spanner
 r(368,320,281,175,'dark',K,5);
 for(let x of [373,426]){let y=x===373?221:247;
  p('M'+x+' '+y+'h26l6 114h-38Z','steel',K,4);
  r(x-4,y-5,34,10,'ember',K,3);r(x,y+9,25,9,'#9d5147');r(x,y+28,28,10,'#a84a40');
  r(x+19,y+8,3,70,'#ed9978');lamp(x+12,y-6,'#ee6d38',3)}
 p('M366 338V299L435 265V295L506 257V299L585 266V302L641 277V345Z','ember',K,5);
 for(let x of [366,438,512,582])p('M'+(x+10)+' 299l44-21v21Z','window',K,2);
 r(361,307,292,24,'dark',K,3);r(358,326,294,49,'steel',K,4);
 for(let x of [374,561])pane(x,334,72,29,4);
 pipe('M365 368H409V396M627 369H608V421H638V483',12,'#9b5740');
 r(360,373,293,17,'ember',K,4);
 for(let x of [360,623]){r(x,381,32,110,'dark',K,4);for(let j=0;j<6;j++)r(x+6,388+j*15,20,6,'#566477')}
 dot(510,322,61,'steel',K,6);dot(510,322,54,D,O,4);glow(510,322,87,77,O,.44);
 gear(510,322,45,'ember',11,K,4);
 p('M475 350L517 308Q513 296 527 288L527 301L538 305L545 293Q556 313 529 322L488 364Z','hull',K,3.5);
 dot(486,353,4,K);lamp(385,374,O,3);lamp(631,374,O,3);
 gate(510,O,'ember');r(385,490,247,8,'steel',K,3);
 for(let x of [383,409,625,644]){r(x-9,456,16,38,D,K,3);r(x-10,453,18,6,'ember',K,2);r(x-9,463,16,8,O);r(x-9,477,16,7,'#986045')}
}
function station(){
 r(715,355,265,137,'dark',K,5);
 for(let x of [722,936]){r(x,366,42,114,'steel',K,4);pane(x+7,383,27,94,2,'window')}
 p('M704 349L765 301H935L994 349Z','mint',K,5);
 l('M713 341H985M728 330H971M742 319H956','#195574',3);
 r(699,348,298,19,'dark',K,4);r(705,349,289,4,C);
 for(let x of [713,931])pane(x,358,49,16,3,'window');
 // signal tower
 l('M809 236V164M798 179H822M802 186H817M827 224V198M898 216V177M894 190H902',K,3);
 lamp(809,162,'#ff6956',3.7);lamp(898,177,C,3.4);
 p('M788 363L804 229H896L912 363Z','steel',K,6);
 for(let x of [808,831,856,879])r(x,252,15,110,D,K,2);
 r(788,215,124,43,'steel',K,4);pane(795,219,110,33,6,'glass');
 p('M768 217L813 189H886L931 217Z','mint',K,4);
 r(776,214,148,6,C,K,2);
 railing(779,241,143,K,18);r(772,257,155,10,'steel',K,3);
 dot(849,309,52,'dark',K,4);dot(849,309,45,D,C,4);dot(849,309,36,'#143656',K,2);
 glow(849,309,61,61,C,.43);
 for(let i=0;i<12;i++){g('translate(849 309) rotate('+(30*i)+')');r(-2,-38,4,i%3?5:10,'#ccfff8');close()}
 l('M828 291L849 309L875 289',K,8);l('M828 291L849 309L875 289',WHT,5);dot(849,309,5,Y);
 r(752,366,195,20,'mint',K,4);r(768,371,163,8,C);
 gate(850,C,'mint');
 for(let x of [729,963]){
  r(x-4,411,8,83,'steel',K,2);r(x-11,402,22,61,'dark',K,3,1,8);
  for(let i=0;i<3;i++)dot(x,415+i*17,6,i===0?C:'#314660',K,2);glow(x,415,18,18,C,.7);
  r(x-13,485,26,10,F,K)}
}
function office(){
 // purple construction office + high scaffolds
 r(1067,340,242,147,'deck',K,4);
 l('M1070 365V246L1111 199H1248V227L1290 271H1322V486M1248 201V355M1109 202V373M1066 301H1325',K,13);
 l('M1070 365V246L1111 199H1248V227L1290 271H1322V486M1248 201V355M1109 202V373M1066 301H1325','#695886',6);
 l('M1274 252V216M1093 219V175M1104 219V165M1116 219V179M1130 215V187M1194 219V176M1201 216V186M1240 223V171M1249 215V174M1281 245V204',K,3);
 girder(1098,200,153,30,'#8764ae',5,5);
 girder(1064,259,265,36,'#71628b',4,8);
 for(let x of [1074,1237]){r(x,230,12,139,'violet',K,3);for(let j=0;j<5;j++)bolt(x+6,244+j*26,2)}
 p('M1093 325V247H1230V282H1303V370H1093Z','dark',K,4);
 pane(1103,254,115,32,7,'window');pane(1248,300,47,32,3,'window');
 r(1083,239,156,13,'violet',K,4);
 r(1059,330,253,36,'steel',K,3);
 for(let x of [1070,1254])pane(x,336,48,21,3,'window');
 // Construction hard hat on a blueprint medallion
 r(1127,282,124,93,'dark',K,5,1,11);
 for(let x=1141;x<1249;x+=15)r(x,289,1,78,'#394764');
 for(let y=291;y<374;y+=15)r(1131,y,116,1,'#394764');
 r(1133,288,112,81,'none',V,2,1,8);glow(1189,325,72,69,'#a878ff',.4);
 p('M1151 343Q1153 303 1189 303Q1226 303 1227 343Z','brass',K,4);
 p('M1178 302L1182 330H1196L1201 302Z','brass',K,3);
 p('M1145 341H1233L1235 350H1144Z','brass',K,3);
 l('M1158 333Q1159 319 1173 315',WHT,4);
 r(1058,367,262,29,'violet',K,4);stripes(1064,371,249,11,V,22);
 gate(1190,V,'violet');
 // Riveted supporting pillars
 for(let x of [1058,1294]){
  r(x,385,27,107,'steel',K,4);l('M'+(x+4)+' 391l18 44-18 42V391',K,4);l('M'+(x+22)+' 391l-18 44 18 42V391','#b694f9',4);
  r(x-3,484,32,12,'violet',K,2);lamp(x+14,381,V,3.3)}
 crate(1318,492,1.1,'#7e6299');crate(1342,501,.87,'#a5784a');
 for(let x of [1077,1216,1318])lamp(x,x===1318?259:239,V,3.4)
}
function asphalt(){
 r(0,498,W,302,'road');r(0,499,1360,4,K);
 for(let x=0;x<1360;x+=93){l('M'+x+' 502l'+Math.round((x-680)*.034)+' 23',D,2)}
 r(0,521,W,9,'steel');r(0,530,W,3,K);
 for(let x=10;x<1360;x+=45)r(x,524,31,2,'#7d8ca3');
 for(let j=0;j<80;j++){
  let x=rnd(-23,1330),y=rnd(539,695),w=rnd(13,100),h=rnd(2,7);
  p('M'+x+' '+y+'l12 -'+h+'h'+w+'l-16 '+h+'Z',j%2?'#46647e':'#132c49',null,0,.27)}
 for(let i=0;i<4;i++){
  let x=170+340*i,c=[Y,O,C,V][i];
  glow(x,499,138,26,c,.29,9);
  p('M'+(x-75)+' 492h150l31 52h-212Z',c,null,0,.085);
  for(let j=0;j<22;j++){
   let u=rnd(-106,75),y=rnd(506,585);
   r(x+u,y,rnd(7,57),rnd(1,3),c,null,0,rnd(6,24)/100)}
  for(let v of [-1,1]){
   let s=x+v*92;
   l('M'+s+' 541l'+v*25+' 35h'+(-v*33),c,4,.55);
   l('M'+(s+v*8)+' 540l'+v*26+' 36',K,3,.5)
  }
  for(let j=0;j<2;j++)p('M'+(x-27)+' '+(558+j*14)+'l27 -10 27 10v-6l-27-10-27 10Z',c,null,0,.72);
 }
 for(let x of [8,325,670,1009,1318]){r(x,507,34,12,D,K,1.5);for(let i=0;i<5;i++)r(x+3+i*6,509,3,8,F)}
 for(let x=0;x<1360;x+=98){p('M'+x+' 612h52l3-5h-52Z','#a79368',null,0,.42)}
 r(0,672,W,6,'#796552',null,0,.69);r(0,684,W,2,'#988061');
 for(let x=8;x<1360;x+=52){path([[x,699],[x+9,692],[x+36,692],[x+27,699]],'#44556a')}
 r(0,701,W,99,'dark');r(0,701,W,6,K);
 for(let i=0;i<16;i++)bolt(24+i*86,717,4)
}
function conveyor(){
 for(let x of [0,410,860,1268]){g('translate('+x+' 0)');r(-23,637,53,59,'steel',K,3);r(-18,634,44,11,'brass',K,3);stripes(-14,648,38,28,Y,17);lamp(4,641,'#54ffe0',4);close()}
 for(let i=0;i<21;i++){let x=6+i*67;g('translate('+x+' 667) rotate('+rnd(-12,12)+')');
  if(i%5===2)gear(6,-3,24,'steel',11,K,3);
  else if(i%5===4){r(-10,-26,48,24,'brass',K,3,1,6);r(-3,-20,35,11,D,K,2);dot(14,-15,8,C,K,3)}
  else {r(-10,-13,47,13,'steel',K,3);r(-2,-19,30,8,['ember','brass','steel'][i%3],K,2)}
  close()}
 r(0,665,W,45,'steel',K,5);r(0,668,W,4,Y);
 for(let i=0;i<37;i++){let x=i*38;dot(x,691,14,D,K,3);dot(x,691,8,F,S,2);dot(x,691,4,K)}
 for(let x of [63,499,961,1291]){r(x,676,86,27,'brass',K,3,1,4);stripes(x+4,680,78,19);lamp(x+73,690,C,2.5)}
 for(let i=0;i<6;i++){let x=i*270+72;l('M'+x+' 670V651H'+(x+157)+'V670',K,9);l('M'+x+' 670V651H'+(x+157)+'V670',Y,4)}
}
function smelter(){
 // Free-standing plasma furnace in gap between workshop and station.
 p('M645 319L654 206H691L701 319Z','steel',K,5);
 for(let j=0;j<4;j++){let x=651-j*1.8,y=219+j*23;r(x,y,43+j*3.6,16,'dark',K,3);r(x+3,y+4,37+j*3.6,8,j<3?'ember':'brass');r(x+8,y+4,22+j*3.6,3,'#ffd375')}
 r(647,199,53,16,'ember',K,4);r(652,196,43,6,litOr());glow(674,192,71,46,'#ff6318',.88);
 p('M655 196Q642 181 653 156Q660 169 667 167Q661 142 681 128Q672 156 687 163Q701 179 693 196Z','#ff7836');
 p('M662 196Q651 185 660 172Q671 181 675 155Q683 177 687 177Q694 182 687 196Z','#ffe47c');
 p('M667 196Q662 183 673 179Q674 189 681 184L683 196Z',WHT);
 for(let i=0;i<17;i++){let x=rnd(630,706),y=rnd(113,190);r(x,y,2,rnd(2,6),i%2?Y:WHT)}
 pipe('M630 337H612V314H649M727 339H708V295H692',11,'#ac5632');
 p('M624 365V323L639 303H704L719 323V363L704 387H641Z','ember',K,5);
 dot(673,344,39,D,K,5);dot(673,344,31,'#bd3229',O,4);dot(673,344,24,'#ffe392',Y,2);
 glow(674,344,87,87,'#ff6831',.64,10);
 for(let i=0;i<4;i++){g('translate(673 344) rotate('+(45*i)+')');l('M0 -29V29','#743742',4);close()}
 dot(673,344,13,K,Y,3);dot(673,344,8,C);glow(673,344,21,21,C,.92);
 r(653,381,55,115,'steel',K,4);
 r(660,391,41,94,'dark',K,3);
 for(let i=0;i<6;i++)r(665,396+i*15,31,10,'window');
 glow(681,423,29,60,O,.52);r(648,482,63,16,'ember',K,3);stripes(652,485,54,9,Y,13);
 for(let x of [654,704])lamp(x,389,'#ff9a3c',2.6)
}
function litOr(){return '#ffe095'}
function ship(){
 // Industrial gasbag and two nacelles.
 g('translate(278 109)');
 p('M57 64L12 9L46 9L125 48L98 79L26 92H11Z','brass',K,4);
 l('M31 16L81 56L35 85',K,5);
 p('M55 56Q74 11 210 7Q301 6 347 30Q383 57 346 83Q316 101 229 100Q120 101 55 56Z','hull',K,5);
 p('M56 56Q80 34 130 23L153 94Q91 84 56 56Z','brass',K,4);
 p('M271 11Q335 16 352 35Q375 61 352 79Q333 94 288 97L308 72L309 34Z','brass',K,4);
 p('M60 56Q142 48 199 49H361Q361 62 354 66H191Q117 66 62 59Z','dark',K,2);
 l('M79 47Q208 37 305 42','#e1e0cc',4);
 l('M118 35Q193 15 275 22',WHT,3);
 for(let d of [129,176,230,267]){l('M'+d+' 15q23 42 1 79',K,3,.8)}
 for(let i=0;i<7;i++)r(193+i*14,52,8,8,C);glow(238,58,77,14,C,.62);
 p('M196 96L216 117H275L304 94Z','steel',K,5);
 p('M226 100H286L273 111H231Z','window',K,2.5);
 for(let x of [240,253,265])r(x,98,3,15,K)
 for(let x of [107,305]){r(x-12,65,40,21,'steel',K,4,1,4);r(x-17,64,12,23,'brass',K,3);r(x+18,67,10,17,D,K,2);lamp(x-18,75,C,4);l('M'+(x-22)+' 69l-34 5 34 5',C,2,.6)}
 lamp(359,54,'#ff7741',3.6);lamp(30,11,'#ff7236',2.6);
 g('translate(0 -18)');l('M187 113V122L169 139M207 118V122L221 139',K,3);
 r(158,134,70,26,'steel',K,4);r(164,140,58,15,'brass',K,2);
 stripes(173,142,41,10,Y,13);lamp(160,147,C,2.7);lamp(226,147,C,2.7);close();
 close()
}
start();sky();yard();shop();station();office();asphalt();write();
start();g('translate(0 9)');conveyor();close();write(1);start();smelter();write(2);start();ship();write(3);
