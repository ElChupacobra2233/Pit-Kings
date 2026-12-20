// Original scenery for Cut for Parts, Night Shift. Run from the source root.
// Restore by drawing any of village0.svg through village5.svg over village.svg.
const fs=require('fs'), out='CutForParts/art/';
const W=960,H=330, ink='#081528', line='#102039', steel='#415470', gold='#ffa23a', lit='#ffef9f', aqua='#6cffee',cyan='#2cdace';
let s='',seed=22481;
const rr=(a=0,b=1)=>Math.floor(a+(b-a+1)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
const fmt=n=>Number(n.toFixed(2));
function start(i=''){
 s='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="330" viewBox="0 0 960 330">\n<defs>\n';
 grad('honey','#fff8bd','#ffb732','#e6591e');
 grad('wall','#75859b','#39506c','#182b45');
 grad('ice','#8ef9ff','#2fc6cc','#1e6081');
 grad('rail','#6c8aa4','#243952','#102039');
 grad('roof','#fbab68','#aa4e38','#662c3e');
 grad('dark','#324459','#172943','#102038');
 if(i===''){
 grad('sky','#103464','#375692','#8460a4','#e78296','#ffa06e','#ffd684');
 grad('sunset','#fffce4','#fffabf','#ffc573');grad('far','#966a92','#e58c89');grad('peaks','#514381','#916193','#d08086');
 grad('water','#f7a079','#936b97','#3d5790','#195683','#116082','#142c4f');
 grad('forest','#314677','#322f53','#1d3456');grad('lake','#ffda79','#ff8771','#5a6291');
 }
 s+='</defs>\n';
}
function save(i=''){fs.writeFileSync(out+'village'+i+'.svg',s+'</svg>\n')}
function grad(id,...colors){s+='<linearGradient id="'+id+'" x1="0%" y1="0%" x2="0%" y2="100%">'+colors.map((c,i)=>'<stop offset="'+fmt(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>\n'}
const color=c=>c.startsWith('#')||c==='none'?c:'url(#'+c+')';
function attr(c,st,w,o){return ' fill="'+color(c)+'"'+(st?' stroke="'+color(st)+'" stroke-width="'+w+'" stroke-linejoin="round"':'')+(o<1?' opacity="'+o+'"':'')}
function p(d,c,st,w=2,o=1){s+='<path d="'+d+'"'+attr(c,st,w,o)+'/>\n'}
function l(d,c,w=2,o=1){p(d,'none',c,w,o)}
function r(x,y,w,h,c,st,sw=2,o=1){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+attr(c,st,sw,o)+'/>\n'}
function e(x,y,a,b,c,st,w=2,o=1){
 const glow={light:'#ff9e2e',blue:'#0cd4ed',coal:'#ff541f',sun:'#ff985e',beam:'#ffe99d'}[c];
 if(glow){let n=c==='sun'?38:9;for(let k=0;k<n;k++){let m=(n-k)/n;e(x,y,fmt(a*m),fmt(b*m),glow,null,0,Number((o*(.20+(1-m)*1.75)/n).toFixed(4)))}return}
 s+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+attr(c,st,w,o)+'/>\n'}
function lamp(x,y,c='light',radius=3){e(x,y,radius*6,radius*6,c);e(x,y,radius+1,radius+1,c==='blue'?cyan:c==='coal'?'#ff4627':gold);e(x,y,radius,radius*.9,c==='blue'?'#bcfffa':lit)}
function fir(x,y,h,c){let a=h*.205;
 const pts=[[0,-1],[.55,-.6],[.28,-.65],[.85,-.37],[.46,-.42],[1.09,-.1],[.06,-.15],[.09,0],[-.09,0],[-.08,-.15],[-1.1,-.09],[-.49,-.43],[-.9,-.375],[-.29,-.65],[-.55,-.59]];
 p('M'+pts.map(([i,j])=>Math.round(x+i*a)+' '+Math.round(y+j*h)).join('L')+'Z',c)
}
function wood(x1,x2,fn,a,b,c){let d='';for(let x=x1;x<x2;x+=rr(4,8)){let h=rr(a,b),v=Math.round(fn(x));d+='M'+x+' '+(v-h)+'l'+Math.round(h*.32)+' '+h+'h-'+Math.round(h*.64)+'z'}p(d,c)}
function home(x,y,w,h,c,light=false){
 if(!light){r(x,y-h,w,h,c);p('M'+(x-3)+' '+(y-h)+'l'+Math.round(w*.6)+' -'+Math.round(w*.38)+'L'+(x+w+2)+' '+(y-h)+'z',c);r(x+w-8,y-h-6,4,6,c)}
 else{for(let k=x+3;k<x+w-4;k+=6)r(k,y-h+2,3,4,(k%3)?lit:gold);e(x+w*.5,y-h+3,w*.78,h,'light',null,0,.35)}
}
function roofPlant(loaded){
 if(!loaded){
 p('M49 212V163H86V151H126V139H178V157H206V217Z','dark',ink,3);
 p('M44 163L65 144H115L131 162Z','#3b4565',ink);p('M45 162L65 144H114','#3f5171','#9b6371',1.8);
 r(95,114,14,39,'dark',ink,3);r(91,111,22,7,'#5c5572',ink,2);
 r(110,146,72,70,'#233650',ink,3);r(104,137,82,13,'rail',ink,3);
 for(let y of [157,185])r(51,y,61,5,'#132943',ink,1);
 for(let y of [165,193])for(let x of [59,75,91])r(x,y,11,15,ink);
 for(let j=0;j<3;j++){let x=181+j*10;r(x,166,8,39,'wall',ink,2);r(x-1,171,10,6,'#314c66',ink,1)}
 p('M45 217V202H67V215H168V209H217V222Z',ink);
 l('M176 141H184V154H204V168','#d17e59',2);
 r(121,157,48,49,'#192e47',ink,3);e(145,181,20,20,'#203858',ink,3);e(145,181,14,14,ink);
 for(let j=0;j<6;j++)r(112+j*12,141,7,4,ink);
 }else{
 for(let y of [165,193])for(let x of [59,75,91]){r(x+1,y+1,9,13,'honey');r(x+1,y+5,9,2,'#ae5d38')}
 e(82,180,53,48,'light',null,0,.44);
 for(let j=0;j<6;j++)r(112+j*12,141,7,4,aqua);
 for(let j=0;j<3;j++){r(181+j*10,172,8,3,cyan);r(181+j*10,201,8,3,gold)}
 e(145,181,43,47,'blue');e(145,181,24,24,'#082c4b',aqua,3);
 p('M148 162L131 183H143L140 201L158 177H147L152 162Z','#a3fffb');
 lamp(102,111,'coal',2.4);lamp(51,162,'light',2.2);
 l('M167 181H197V157H209V138H234M117 181H114V132H91V103H65',aqua,2);
 lamp(234,138,'blue',2.3);lamp(65,103,'blue',2.3)
 }
}
function tower(on){
 if(!on){
 for(let q of [-1,1]){
 let x=266+q*19;
 l('M'+x+' 146L'+(266+q*34)+' 224',ink,8);
 l('M'+(x+1)+' 146L'+(267+q*34)+' 224','#4e536c',2)}
 l('M243 159L297 201M290 159L235 201M240 179H293M234 203H298',line,4);
 l('M239 182H294M233 205H298','#4d546d',1.8);
 p('M234 106H298V148L282 162H251L234 147Z','dark',ink,3);
 for(let x=241;x<=296;x+=9)r(x,108,2,36,'#43516e');
 for(let y of [111,135,146])r(232,y,68,5,'#535976',ink,2);
 l('M296 110V145L283 158','#ee9264',2);
 p('M226 107L266 87L305 107Z','#363852',ink,3);l('M265 87L303 106','#ef9f69',3);
 r(262,78,8,13,ink);r(259,78,14,4,'#273855',ink);
 l('M230 158H306V211M303 162V111M310 157V110M303 116H310M303 124H310M303 132H310M303 140H310M303 148H310',ink,2)
 }else{
 p('M228 106L266 88L303 106Z','roof',ink,2);l('M266 88L242 106M266 88L289 106M266 88V106','#f29055',1.6);
 e(265,126,65,54,'blue',null,0,.52);
 r(235,117,62,17,'ice');for(let x=239;x<=295;x+=9)r(x,117,2,17,'#1b5b7b');
 r(236,139,61,4,cyan);r(235,110,62,4,gold);
 e(266,125,16,16,'#102d50',aqua,2);p('M266 113Q251 129 266 136Q281 129 266 113Z',aqua);
 l('M261 162V187H252V206H226V218M271 161V184H289V195H319V214',cyan,3);
 lamp(266,78,'light',3);lamp(299,151,'blue',2.7);lamp(235,151,'blue',2.7);
 }
}
function plant(on){
 if(!on){
 for(let [x,y,w] of [[355,120,17],[389,82,21],[430,101,18]]){
 p('M'+x+' '+y+'h'+w+'l5 '+(187-y)+'h-'+(w+10)+'z','dark',ink,2.7);
 r(x-3,y-4,w+6,8,'#5a5269',ink,2);r(x,y+10,w,8,'#56516c');r(x,y+28,w,6,'#54536e');
 l('M'+(x+w-1)+' '+(y+4)+'l3 '+(166-y),'#c67362',1.8)}
 p('M318 226V169L356 151H376V138H424V148H458V164H486V220Z','dark',ink,3);
 p('M308 172L343 149L377 172Z','#314365',ink,3);
 l('M311 172L343 149L376 172M376 137H427V147H457V163H486','#aa7265',2);
 r(384,143,31,8,ink);r(458,170,22,50,ink);
 for(let i=0;i<4;i++)r(323+i*12,179,8,18,ink);
 r(378,169,75,52,'wall',ink,2.5);
 p('M389 221V194Q414 165 441 194V221Z',ink);
 r(374,157,81,13,ink);r(349,205,30,21,'#27374f',ink);
 l('M360 151V139H377M424 137V120H456V135H433M491 186V145H487V135H472V155H458M397 136V121H408V136',line,3);
 for(let j=0;j<4;j++)r(466,176+j*10,11,5,'#293e57');
 for(let j=0;j<4;j++)r(381+j*18,160,13,7,'#24344e');
 r(315,217,172,10,ink)
 }else{
 for(let i=0;i<4;i++){r(323+i*12,179,8,18,'honey');r(323+i*12,187,8,2,'#a45235')}
 e(346,185,39,38,'light',null,0,.53);r(384,143,31,8,lit);
 for(let j=0;j<4;j++){r(466,176+j*10,11,5,gold);r(381+j*18,160,13,7,lit)}
 e(416,197,85,64,'coal');p('M391 217V195Q415 168 439 195V217Z','honey','#f09535',3);
 p('M401 217Q390 208 400 195L407 208Q417 197 412 186Q427 195 426 207L432 197Q436 211 431 217Z','#fff8a2');
 for(let [x,y,w] of [[355,120,17],[389,82,21],[430,101,18]]){
 r(x,y+10,w,8,'#ce5c42');r(x,y+28,w,6,'#bb5a41');
 r(x-2,y-3,w+4,3,'#ffaf3f');lamp(x+w*.5,y-3,'coal',2.8);
 }
 p('M390 78Q384 69 398 63Q397 52 384 52Q374 43 360 46Q348 34 320 40Q306 34 294 33Q315 32 334 26Q352 20 362 31Q376 27 388 37Q411 36 411 52Q421 59 405 69L406 78Z','#f7c7ba',null,0,.66);
 p('M434 97Q425 86 438 81Q456 65 409 58Q419 55 443 59Q459 63 459 73Q464 80 445 97Z','#ffe2bc',null,0,.53)
 lamp(488,167,'light',3.4);lamp(329,171,'light',2.7);
 }
}
function radio(on){
 if(!on){
 l('M785 149L815 29L845 149M795 108H836M800 88H829M804 71H825M788 130H841',ink,4);
 l('M815 26V14M792 55H838M788 73H842M791 127L833 108L801 88L827 72L811 53M839 129L796 108L828 88L804 71L820 53',line,2.8);
 l('M810 45L755 137M821 48L891 146',line,1.5);
 r(791,54,7,13,'#334966',ink);r(832,54,7,13,'#334966',ink);r(813,12,4,17,ink)
 p('M789 151V131H840V151Z','dark',ink,3);
 }else{
 l('M790 130L815 31L840 130',gold,2);l('M801 88H829M787 73H843M793 55H838M794 108H836',aqua,3);
 for(let k of [13,23])l('M'+(815-k*.75)+' '+(25-k*.7)+'q-'+Math.round(k*.83)+' '+Math.round(k*.7)+' 0 '+Math.round(k*1.4)+'M'+(815+k*.75)+' '+(25-k*.7)+'q'+Math.round(k*.83)+' '+Math.round(k*.7)+' 0 '+Math.round(k*1.4),aqua,2.1,.8);
 lamp(815,24,'coal',5);lamp(789,73,'blue',3);lamp(841,73,'blue',3);
 for(let x of [795,809,823])r(x,137,9,9,'honey');
 e(816,142,47,23,'light',null,0,.56);
 }
}
const town=[[18,185,26,19,0],[42,197,17,16,0],[202,185,27,15,0],[204,205,25,13,1],[297,207,21,15,1],[493,211,25,19,2],[516,206,22,12,2],[541,203,13,9,2],[702,188,24,18,3],[730,178,26,16,3],[761,177,27,17,3],[793,180,30,17,3],[837,195,34,25,3],[863,189,24,16,3],[888,201,44,24,3],[752,215,34,20,4],[790,220,28,18,4],[830,226,52,26,4]];
start();r(0,0,W,182,'sky');
for(let j=0;j<55;j++){let x=rr(0,960),y=rr(1,85);r(x,y,j%3?1:2,j%3?1:2,'#fff5cd',null,0,rr(35,93)/100)}
for(let [x,y] of [[239,24],[55,50],[667,34],[502,65],[895,32]]){p('M'+x+' '+y+'l1 5 4 1-4 1-1 6-1-6-4-1 4-1z','#fff2c2')}
e(608,125,202,180,'sun');e(608,118,51,51,'#fff7c3');
p('M0 37L56 39L83 45L118 44L141 49L246 51L190 54L158 52L90 55L83 51L0 46ZM326 73H544L498 68H470L452 62H407L390 67L346 68ZM625 75L743 74L764 67L822 64L799 58L750 60L724 68L663 69ZM503 96L591 98L544 100L511 99ZM648 103H780L743 98L669 99Z','#ffa289',null,0,.7);
p('M561 114H671L719 120H621L614 117H565ZM565 130H655V133H565ZM576 140H652V144H576Z','#ffaf6d');
p('M282 142L408 89L460 102L482 91L511 115L526 111L577 149L590 144L603 154L635 138L659 134L688 117L699 120L739 99L820 153V192H282Z','far');
p('M0 77L89 30L107 44L142 18L170 43L183 39L205 58L222 52L255 76L293 69L310 85L331 81L366 105L385 99L420 122L445 108L484 126L520 134L548 155L568 163L585 176H0Z','peaks');
p('M142 18L170 43L183 39L205 58L222 52L255 76L220 66L222 60L203 71L184 60L170 62L143 37L140 52L126 40L107 60L113 42Z','#fb9e93');
p('M142 18L158 34L149 30L170 56L146 42L138 34L127 39ZM183 39L202 56L188 50L181 53ZM294 69L330 81L366 105L330 92L325 86L316 92Z','#ffd2ae');
p('M89 32L110 47L86 40L55 52ZM422 122L445 108L484 126L455 121L444 116L425 124Z','#fea999');
p('M0 61L89 48L110 65L129 69L143 54L166 79L186 84L216 110L267 123L285 119L320 129L373 142L447 156L488 149L549 182H0Z','forest');
p('M611 185L668 144L691 132L721 99L733 100L773 68L793 77L835 54L853 63L898 28L920 44L960 28V197Z','peaks');
p('M660 150L694 130L721 99L733 100L773 68L790 76L757 91L742 111L720 102L717 116L706 117L708 125ZM798 81L835 54L856 62L898 28L925 46L901 40L887 67L874 63L843 83L849 67L839 70L834 60Z','#ec9892');
p('M866 53L898 28L919 44L900 37L890 49L892 40ZM755 84L773 68L793 77L774 73L768 81Z','#ffca9e');
p('M609 187L692 157L718 140L736 125L754 130L785 107L837 100L872 78L899 85L942 57L960 77V213Z','forest');
wood(618,965,x=>187-(x-618)*.26,7,25,'#30375f');
p('M0 91L83 82L201 149L280 159L406 157L545 174L566 193H0Z','#33426a');
wood(0,552,x=>Math.min(176,114+x*.14),9,41,'#303e64');
p('M0 88L71 127L150 138L207 133L261 157L330 152L479 167L563 183L591 218H0Z','#1d3250');
r(0,176,960,154,'water');
p('M571 176L650 176L673 244L565 283L508 329H430L559 217Z','lake',null,0,.5);
for(let i=0;i<70;i++){
 let y=rr(176,330),x=rr(448,819);
 r(x,y,rr(2,47),rr(1,3),Math.abs(x-610)<60?['#ffe799','#ffb468','#ffb590'][i%3]:'#8fc8d5',null,0,rr(22,78)/100)}
p('M0 173L519 168L583 177L556 183L580 188L535 197L576 207L500 219L543 228L525 239L411 274H0Z','#20344d');
p('M960 117L886 136L854 128L786 145L742 157L715 168L669 177L691 185L654 191L705 197L674 206L743 218L717 232L819 256L960 268Z','#182d4d');
p('M642 193L710 197L675 206L740 216L666 208L686 198ZM527 211L576 207L534 197L580 188L541 197L581 207Z','#e89787',null,0,.6);
for(let i=0;i<9;i++)fir(968-i*11,180-i*3,rr(47,116),'#102842');
for(let i=0;i<6;i++)fir(727+i*10,165-i*3,rr(22,45),'#1b2d50');
for(let i=0;i<5;i++)fir(520+i*10,195,rr(23,52),'#1c304c');
for(let i=0;i<7;i++)fir(300-i*19,188,rr(29,56),'#152c4d');
radio(false);
for(let item of town)home(...item.slice(0,4),item[0]<650?'#163050':'#0c223d');
p('M714 206L780 197L802 207L884 189L960 182V265L860 252L810 237L732 230L747 213Z','#102543');
for(let a of town.filter(a=>a[4]===4))home(...a.slice(0,4),ink);
for(let j=0;j<4;j++)fir(783+j*39,229,rr(32,67),'#0e2038');
for(let i=0;i<8;i++)fir(rr(898,975),rr(236,265),rr(50,127),ink);
for(let i=0;i<5;i++)fir(25-i*9,207,rr(60,120),ink);
l('M-2 61Q75 130 91 105T191 115L239 131Q262 148 361 134',ink,2);
l('M-1 78Q60 127 91 119Q199 170 246 141',ink,2);
roofPlant(false);tower(false);plant(false);
p('M0 207L364 222L464 216L540 228L507 240L449 247L421 280H0Z','#101f37');
p('M0 239L358 223L504 221L525 226L420 229L404 235L0 254Z','#56617c');
p('M0 249L353 230L446 229L428 236L454 241L414 264L0 274Z','#122744');
p('M754 233L813 229L874 241L960 219V267L819 263Z',ink);
function track(x,end){r(x,267,end-x,12,'rail',ink,2);r(x,266,end-x,3,'#91a1ba');for(let i=x+5;i<end-8;i+=19)r(i,271,9,6,'#0b1428')}
p('M0 270H447V304L402 308L389 330H0ZM772 269H960V330H803L787 299L772 298Z','dark',ink,3);
p('M0 287L46 291L71 305L176 283L207 294L218 288L277 295L367 287L409 297L396 317L375 330H0ZM793 298L827 302L851 286L897 300L960 275V330H812Z',ink);
for(let i=0;i<60;i++){let x=i%2?rr(-5,394):rr(840,960);fir(x,345,rr(21,65),'#061828')}
for(let [x,w] of [[0,451],[770,190]])track(x,x+w);
for(let x of [415,770]){
 r(x,277,39,18,'rail',ink);r(x+2,281,35,8,ink);for(let j=0;j<4;j++)p('M'+(x+2+j*9)+' 289l5-8h4l-5 8z','#775b48')}
save();
for(let i=0;i<6;i++){
 start(i)
 if(i===0)roofPlant(true);
 if(i===1)tower(true);
 if(i===2)plant(true);
 if(i===3)radio(true);
 if(i<5)for(let item of town.filter(k=>k[4]===i))home(...item.slice(0,4),null,true);
 if(i===4){
 for(let x of [456,729]){
  p('M'+x+' 276h30l6 54h-42Z','dark',ink,3);r(x-5,278,40,14,'rail',ink,3);r(x,283,30,3,cyan)
 }
 l('M477 324Q608 231 748 324',ink,16);l('M477 324Q608 231 748 324','#44698c',7);
 for(let i=0;i<9;i++)l('M'+(480+i*33)+' 275v'+Math.round(4+Math.pow(i-4,2)*2.7),line,6);
 p('M436 266L493 216H723L783 266Z','none',ink,14);p('M436 266L493 216H723L783 266Z','none','#a24f3e',7);
 for(let i=0;i<5;i++){let x=493+i*46;l('M'+x+' 218V266l46-48M'+x+' 218l46 47M'+(x+46)+' 218V266',line,5)}
 l('M440 262L493 212H723L779 262','#ffb453',3);track(447,778);
 for(let j=0;j<7;j++){let x=469+j*47;r(x,270,23,3,aqua);e(x,265,40,15,'blue',null,0,.54)}
 for(let x of [491,565,648,724])lamp(x,215,'light',3.5);
 }
 if(i===5){
 p('M380 246L551 220V268L380 257Z','#ffe99a',null,0,.22);e(393,250,131,33,'beam')
 for(let x of [14,126]){
  r(x+3,226,101,26,'rail',ink,3);r(x,223,108,8,'wall',ink,2);r(x,249,108,9,'roof',ink,2);
  for(let k=0;k<7;k++){r(x+10+k*13,233,9,11,'honey',ink,1)}
  r(x,246,108,3,'#ffd166');e(x+48,239,60,20,'light',null,0,.32);
  for(let k of [19,33,75,89])e(x+k,260,6,6,'#304964',ink,3)
  r(x+108,246,6,7,ink);
 }
 p('M237 254V220H292L311 231H362L379 244L389 262H243Z','honey',ink,4);
 p('M231 221L240 213H294L308 221Z','roof',ink,3);
 r(249,225,23,17,'ice',ink,2.8);
 p('M277 225H294L309 241H277Z','ice',ink,2.8);
 p('M323 231L319 214H344L339 231Z','rail',ink,3);r(317,212,29,6,'dark',ink,2);
 p('M239 250H371L380 260H236Z','#d64b30',ink,2.5);
 p('M242 249H369V252H242Z','#fff4ac');
 for(let j=0;j<5;j++)r(316+j*8,236,5,9,'#233751');
 for(let x of [254,276,313,337,363]){e(x,257,11,11,'#395575',ink,3);e(x,257,5,5,ink,'#7996a7',2)}
 l('M252 259H276M313 256H364','#e9a869',3);
 lamp(377,246,'light',5);
 p('M332 210Q350 199 334 192Q341 181 318 184Q312 171 287 179L256 179Q264 187 280 186Q265 194 303 192Q309 198 324 197Q333 202 327 210Z','#c7d7ed',null,0,.78)
 }
 save(i)
}
