// Original, 128px cut-metal icons for Iron Valley.
const fs=require('fs')
const k='#071525',a='#14304a',b='#335778',h='#d7f6ff',w='#fffefd',ice='#4ffaff',gold='#ffbe2d',orange='#ff7925',pink='#ff5758',vio='#d47aff'
const metal='url(#metal)',steel='url(#steel)',copper='url(#copper)',brass='url(#brass)',red='url(#red)',blue='url(#blue)',amethyst='url(#vio)',mint='url(#mint)'
let s
function grad(id,stops,x=false){
 s+='<linearGradient id="'+id+'" x1="0%" y1="0%" x2="'+(x?100:0)+'%" y2="'+(x?0:100)+'%">'+stops.map((v,i)=>'<stop offset="'+Math.round(100*i/(stops.length-1))+'%" stop-color="'+v+'"/>').join('')+'</linearGradient>'
}
function begin(){s='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><defs>'
 grad('steel',['#daefff','#7ca3c7','#426a90','#2a4666','#162e4d'])
 grad('metal',['#41678a','#a0c2db','#efffff','#7095b8','#537598','#284866','#557799'],true)
 grad('copper',['#ffbc4c','#fff78d','#ff9935','#ff6c14','#ae3020','#fc631f'],true)
 grad('brass',['#fff27c','#ffca2a','#ffac00','#d95511'])
 grad('red',['#ffaf5c','#ff6040','#ff3833','#a2183b'])
 grad('blue',['#92f8ff','#28c8ff','#227dec','#3947a6'])
 grad('vio',['#ffcfff','#d276ff','#8a53e1','#442492'])
 grad('mint',['#dfffff','#4ffae0','#09b4a2','#036473'])
 s+='</defs><g stroke-linejoin="round" stroke-linecap="round">\n'
}
function end(n){fs.writeFileSync('CutForParts/art/'+n+'.svg',s+'</g></svg>\n')}
function el(t,attrs,f,l,d=4){s+='<'+t+' '+attrs+' fill="'+(f||'none')+'"'+(l?' stroke="'+l+'" stroke-width="'+d+'"':'')+'/>\n'}
const p=(q,...r)=>el('path','d="'+q+'"',...r),c=(x,y,r,...u)=>el('circle','cx="'+x+'" cy="'+y+'" r="'+r+'"',...u),box=(x,y,ww,hh,rr,...r)=>el('rect','x="'+x+'" y="'+y+'" width="'+ww+'" height="'+hh+'" rx="'+rr+'"',...r)
const g=(rot,X=64,Y=64)=>s+='<g transform="rotate('+rot+' '+X+' '+Y+')">',close=()=>s+='</g>'
function screw(x,y,r=5){c(x,y,r,a,k,2);c(x-.7,y-1,r*.66,'#9cbcdf');p('M'+(x-r*.45)+' '+(y+r*.23)+'l'+r*.82+' '+(-r*.8),null,a,1.5)}
function gleam(x,y,r,col=w){p('M'+x+' '+(y-r)+'l'+r*.28+' '+r*.71+' '+r*.72+' '+r*.29+' '+(-r*.72)+' '+r*.29+' '+(-r*.28)+' '+r*.71+' '+(-r*.28)+' '+(-r*.71)+' '+(-r*.72)+' '+(-r*.29)+' '+r*.72+' '+(-r*.29)+'Z',col)}
// Arc coil
begin();s+='<g transform="translate(6.4 6.4) scale(0.9)">';g(34)
box(45,6,38,115,5,metal,k,5);box(34,28,60,74,6,steel,k,6)
for(let i=0;i<5;i++){
 let y=29+i*14
 box(25,y,78,16,8,copper,i===0?k:'#692421',3.5)
 p('M35 '+(y+2)+' h40',null,'#ffde6c',2)
}
for(let y of [16,96]){box(20,y,88,17,5,steel,k,5);box(30,y+5,68,5,2,ice);box(41,y+5,17,3,1,w)}close()
p('M73 24L37 70H61L49 102L94 52H68Z',ice,k,5)
p('M67 39L49 64H69L61 84L83 58H62Z',w)
p('M16 44L9 51L17 52L11 63M111 83L120 76L113 74L118 64',null,ice,4)
close();end('relic0')
// Prism gauge
begin()
box(46,81,36,40,4,copper,k,5)
for(let y of [109,116])p('M47 '+y+' h34',null,k,3)
box(29,92,70,17,5,steel,k,5)
c(64,57,51,steel,k,6);c(64,57,42,blue,k,5);c(64,57,35,a,ice,2)
for(let j=-3;j<=3;j++){g(j*30,64,57);p('M64 26v7',null,j>=2?pink:h,4);close()}
p('M32 68Q49 47 65 64T96 62Q86 95 58 91Q36 87 32 68Z',blue)
p('M35 66Q45 57 54 60',null,ice,4)
p('M58 55L85 35L68 65Z',gold,k,2);c(64,57,9,brass,k,3);c(62,55,3,w)
p('M65 60L77 74L65 88L53 74Z',ice,k,3)
p('M55 74H65V86M65 62L74 74H65Z',w)
p('M29 27Q38 16 51 14',null,w,4);gleam(102,22,14)
end('relic1')
// Cinder grip
begin()
g(-27)
box(40,7,48,36,6,metal,k,5);box(30,19,68,27,5,red,k,5)
for(let x=0;x<3;x++)p('M'+(40+17*x)+' 36l6 -10',null,k,7)
for(let j=0;j<2;j++){
 if(j)s+='<g transform="translate(128 0) scale(-1 1)">'
 p('M44 37L20 49L11 77L26 106L48 109L36 87L43 81L36 74L44 65L58 59Z',red,k,5)
 p('M42 46L25 55L18 75L30 98',null,'#ffb66a',4)
 p('M42 67L31 74L40 91L46 106L28 102L24 86L28 67Z',steel,k,3)
 screw(33,55,6)
 if(j)close()
}
c(64,48,20,steel,k,4);c(64,48,11,red,k,3);c(63,47,5,'#ffdb72')
close()
p('M47 91Q47 80 64 65Q63 79 71 79Q80 77 80 70Q92 90 80 107Q67 121 54 113Q37 107 45 81Z',red,k,4)
p('M53 102Q52 96 65 82Q63 91 71 94L76 91Q80 105 68 112Q55 114 53 102Z','#ffde37')
p('M59 107L65 97L69 107L65 111Z',w)
end('relic2')
// Ghost receiver
begin()
box(44,70,44,40,4,metal,k,5);p('M31 101H97L110 115L104 121H24L18 115Z',steel,k,5)
box(34,108,60,6,3,vio,k,1)
p('M10 26C4 87 51 121 109 87Z',amethyst,k,6)
p('M16 48Q25 84 59 91',null,'#ddacff',4)
p('M10 26Q31 2 84 38Q121 66 109 87Q94 102 42 65Q7 41 10 26Z',amethyst,k,5)
p('M19 28Q46 15 90 56Q106 70 102 81Q77 86 34 48Z','#38245f',k,3)
p('M44 53Q63 35 88 70Q83 77 70 71Z','#7735c2')
p('M50 64L82 20L90 28L68 75Z',metal,k,4)
c(86,25,12,mint,k,4);c(82,22,5,w)
p('M98 17Q105 21 105 29M104 8Q119 15 118 33',null,vio,5)
gleam(24,82,10,ice);gleam(76,15,7)
end('relic3')
// Titan jack
begin();g(-14)
box(45,21,38,53,4,metal,k,5)
box(26,11,76,21,5,steel,k,5)
p('M35 16H93',null,w,3)
box(33,49,62,58,7,mint,k,5)
box(28,42,72,18,4,steel,k,4)
p('M37 48H91',null,h,3)
for(let y of [71,84])p('M46 '+(y+7)+'L64 '+y+'L82 '+(y+7),null,'#074958',7)
box(20,95,88,19,3,steel,k,5)
box(37,99,54,10,2,brass,k,2)
for(let x of [46,61,76])p('M'+x+' 107l4 -6',null,k,5)
p('M27 36L14 48H22V64H32V48H40Z',gold,k,3)
p('M104 38L91 50H99V66H109V50H117Z',gold,k,3)
close();end('relic4')
// Sunfire core
begin()
for(let j=0;j<8;j++){
 g(j*45)
 p('M48 38L50 23L64 5L78 23L80 38Z',brass,k,4.5)
 p('M54 25L64 11L74 25L65 20Z','#fff798')
 close()
}
c(64,64,42,red,k,4);c(64,64,36,brass,'#7d3321',2);c(64,64,31,'#b62429',k,4)
for(let j=0;j<6;j++){
 g(j*60);p('M64 32Q84 43 71 55L57 53Z','#ff6230');close()
}
p('M64 29L80 52L95 60L80 77L64 99L51 79L34 67L48 53Z','#fff36d','#e53a11',2)
p('M64 31V64H42L53 53Z',w);p('M64 95V64H88L74 74Z','#ff9d07')
gleam(64,64,26);gleam(28,28,13);gleam(98,96,10)
end('relic5')
// Laser
begin()
g(-40)
box(13,44,63,40,6,steel,k,5);box(24,77,21,22,4,a,k,5)
box(10,37,19,54,4,brass,k,5)
box(27,41,35,46,3,red,k,4)
for(let x of [35,45,55])p('M'+x+' 52v23',null,k,5)
p('M59 41H78L96 52V76L78 87H59Z',metal,k,5)
box(59,36,14,56,4,brass,k,5)
box(87,49,14,30,4,red,k,4)
p('M98 64H127',null,'#ff3827',12);p('M98 64H127',null,'#ffeb3c',7);p('M98 64H127',null,w,3.5)
close()
gleam(111,24,14,'#ffb930');gleam(111,24,9,w)
p('M87 13L98 20M108 7L110 14M113 38L114 45',null,gold,3.5)
end('gear0')
// Magnet
begin();s+='<g transform="translate(4 7) scale(0.91)">';g(32)
p('M16 21H47V68A17 17 0 0 0 81 68V21H112V68A48 48 0 0 1 16 68Z',red,k,6)
p('M23 49V70Q27 102 57 107',null,'#ffb17c',5)
p('M89 50V68Q89 92 66 92',null,'#ff8561',4)
for(let x of [14,79]){box(x,15,35,30,4,metal,k,5);box(x+4,18,27,6,2,ice)}
p('M71 9L51 39H62L56 64L77 30H66Z',ice,k,3.5)
close()
gleam(20,36,9);gleam(95,78,9,ice)
close();end('gear1')
// Conveyor sorter
begin()
box(21,86,15,30,3,metal,k,4);box(91,86,15,30,3,metal,k,4)
p('M21 34L48 21L78 34L78 66L48 78L21 66Z',brass,k,5)
p('M23 34L49 46L75 34M49 47V75M38 28L63 40V51',null,'#8d3a10',4)
p('M24 38V63L46 73V49Z','#ffcc39')
p('M59 17H92V6L119 30L92 54V42H78Z',mint,k,4)
p('M88 24H99V20L110 30',null,w,3)
box(7,65,114,39,19,steel,k,5);box(13,71,102,27,13,a,k,2)
for(let x of [28,52,76,100]){c(x,84,10,metal,k,2);c(x,84,4,a,k,1)}
p('M25 66H105',null,ice,3)
end('gear2')
