// Gable Marr, on the payroll office intercom.
// Run node tests/marr_art.cjs in the project root. No input assets.
// The 256 × 256 standalone portrait sits behind the 384 × 320 receiver
// at (32,32). Its open screen is transparent except for tinted glass.
'use strict'
const fs=require('node:fs')
const ink='#0a1024',night='#17213b',graphite='#283451',plum='#412657'
const red='#e52539',snow='#fcfff4',sun='#fff5b5',gold='#ffbe36'
const skin='#e79a5e',light='#ffc67c',shadow='#a45240',wine='#6c3039'
let svg=''
function start(w,h=w){
  svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n<defs>\n'
}
function grad(id,colors,horizontal=false){
  svg+='<linearGradient id="'+id+'" x1="0" y1="0" '+(horizontal?'x2="1" y2="0"':'x2="0" y2="1"')+'>'
  colors.forEach((col,i)=>{svg+='<stop offset="'+i/(colors.length-1)+'" stop-color="'+col+'"/>'})
  svg+='</linearGradient>\n'
}
function draw(){
  svg+='</defs><g stroke-linejoin="round" stroke-linecap="round">\n'
}
function finish(key){
  fs.writeFileSync('CutForParts/art/'+key+'.svg',svg+'</g></svg>\n')
}
const col=v=>!v?'none':v[0]==='#'?v:'url(#'+v+')'
function path(d,f,s,w=3,a=1){
  svg+='<path d="M'+d+'" fill="'+col(f)+'"'+(s?' stroke="'+col(s)+'" stroke-width="'+w+'"':'')+(a<1?' opacity="'+a+'"':'')+'/>\n'
}
const p=(d,f,s=ink,w=4)=>path(d+'Z',f,s,w)
const fill=(d,f,a=1)=>path(d+'Z',f,null,0,a)
const line=(d,s=ink,w=3,a=1)=>path(d,null,s,w,a)
const box=(x,y,w,h,...style)=>p(x+' '+y+'h'+w+'v'+h+'h-'+w,...style)
const oval=(x,y,r,t,...style)=>path((x-r)+' '+y+'a'+r+' '+t+' 0 1 0 '+(r*2)+' 0a'+r+' '+t+' 0 1 0 '+(-r*2)+' 0Z',...style)
const dot=(x,y,r,...style)=>oval(x,y,r,r,...style)
function at(t,draw){
  svg+='<g transform="'+t+'">\n'
  draw()
  svg+='</g>\n'
}
function glint(x,y,z=1){
  at('translate('+x+' '+y+') scale('+z+')',()=>fill('-10 0L-2-2 0-12 2-2 10 0 2 2 0 12-2 2',snow))
}
function pins(){
  grad('brass',['#fffbbe','#ffdb52','#ff9a28','#a5451e'])
  grad('steel',['#f4fffe','#92b9cb','#5b7294','#293b5c'])
  grad('seal',['#ffb92e','#fe3f2f','#bd1738','#6e1634'])
}
function backdrop(){
  box(0,0,256,256,'sky',null)
  for(let j=-260;j<274;j+=31)fill(j+' 0h13l249 256h-14',plum,.22)
  dot(129,130,113,'disc','#ffd16b',2)
  dot(129,130,105,null,'#fff1a8',1.4,.4)
  for(let i=0;i<60;i++)at('rotate('+i*6+' 129 130)',()=>{
    line('129 11V'+(i%5?7:4),sun,i%5?2:3,.64)
  })
  glint(11,49,.56)
  glint(236,15,.68)
  glint(225,144,.44)
}
function suit(){
  // Stiff ivory coat, pointed purple lapels and an embossed wax seal.
  p('-13 272L-2 218 25 188 84 167 180 159 244 195 271 226 271 272','cloth',ink,6.2)
  p('-12 265L0 207 24 189 44 195 22 214-4 260','#a6939d')
  fill('4 226L28 192 41 193 30 208 22 205',snow)
  p('41 263L20 203 58 182 79 182 116 224 157 205 205 165 235 190 184 267','lapel',ink,6)
  p('86 155L169 109 193 136 184 181 129 218 99 197',shadow,ink,5)
  fill('91 173L163 137 144 182 126 205 107 199',wine)
  fill('143 173L169 128 181 142 163 168 148 185',skin)
  p('73 176L117 199 127 214 173 175 187 175 146 253H98','cloth',ink,4.4)
  p('41 170L80 140 94 181 115 219 89 208 69 209 63 185','lapel',ink,5.5)
  p('266 246L245 218 232 218 187 193 207 180 247 193 266 215','cloth',ink,4.4)
  fill('220 189L242 196 257 214 239 205 229 207',snow)
  p('111 264L99 227 115 209 134 208 154 268',night,ink,4.5)
  p('42 168L68 188 100 215 125 262H84L39 219 58 211 27 204','lapel',ink,5.4)
  line('46 181L88 219 112 258',gold,3.3)
  fill('50 221L69 215 90 247','#ac72b5')
  p('133 265L144 215 166 187 187 144 222 127 208 184 190 200 210 204 172 264','lapel',ink,6.2)
  line('145 247L166 207 194 182 211 148',gold,3.8)
  line('194 219L171 250','#9854ac',3.7)
  fill('177 184L194 146 214 134 196 150','#bb85ba')
  p('112 218L114 250 128 241 138 256 148 225','seal',ink,3.5)
  dot(126,219,23,'brass',ink,4.6)
  dot(126,219,18,'seal',ink,2.7)
  fill('112 213L118 214 125 205 134 215 139 212 136 222 130 219 126 230 121 219 115 222',sun)
  line('116 210Q125 202 135 211',snow,1.7)
  glint(109,214,.47)
  // The rank tabs echo the payroll tags on the press arm.
  for(let i=0;i<3;i++)at('translate('+(207+10*i)+' '+(216+4*i)+') rotate(22)',()=>{
    p('0 0H9V16L5 21 0 16','brass',ink,2.7)
    line('2 3H6',sun,1.6)
  })
  line('225 266L249 223',ink,4.2)
}
function face(){
  // Angular profile and the turned-down far cheek.
  p('59 48L94 28 150 25 191 51 202 94 190 133 171 162 135 178 110 191 89 188 75 171 70 156 58 145 49 116 48 81',skin,ink,6)
  fill('58 52L113 34 163 53 175 99 159 116 164 126 143 136 133 159 108 169 88 174 74 160 60 143 50 115 55 72',light)
  fill('53 95L71 107 85 118 77 127 73 140 76 150 56 135',skin)
  fill('155 53L187 70 186 127 172 156 142 174 117 185 137 159 149 144 166 113 154 105 145 90',shadow)
  fill('178 136L166 155 147 168 152 154 166 138',wine)
  fill('78 169L98 176 123 169 112 181 93 182',skin)
  fill('79 164L95 169 107 179 91 174',light)
  fill('101 79L136 57 155 68 130 73 115 85',skin)
  line('87 78L110 74 127 66M107 80L129 74',shadow,1.6)
  line('58 91L72 89 82 96M126 92L149 81',shadow,3)
  // Long bridge. The amber plane stops short of the dark lip line.
  fill('91 98L93 110 86 132 99 134 114 132 117 142 92 143 78 135',skin)
  fill('96 103L111 134 88 140 77 133 91 128',shadow)
  line('91 108L84 124 76 132 94 139',ink,2.7)
  line('104 134L110 131 115 134',wine,2.6)
  fill('87 131L94 112 99 128',light)
  fill('120 130L139 120 157 118 148 125',skin)
  line('142 121L157 115M149 125L164 120',shadow,1.9)
  // A practiced smile. One tooth is plated in the rail office's brass.
  p('77 148Q101 156 142 133Q135 155 117 162Q91 175 77 148',wine,ink,3.8)
  fill('81 151Q104 156 137 138L131 148Q104 162 88 158',snow)
  p('112 147L124 143 122 153 113 156','brass','#b96a24',1.5)
  line('115 149L121 147',sun,1.7)
  line('135 131Q143 130 146 139M77 144L74 152',shadow,2.4)
  line('102 171L118 168',shadow,2.5)
  glint(121,147,.43)
  for(let i=0;i<4;i++)line((132+i*5)+' '+(168-i*3)+'l2-5',shadow,1.4)
}
function eyes(){
  // The eyes sit just above the reading glasses.
  p('56 95L72 97 88 105 74 110 62 106',snow,ink,3.3)
  oval(72,103,5.2,6.6,'iris',ink,2.2)
  dot(72,104,2.7,ink)
  dot(70,100,1.9,snow)
  p('111 105L130 92 153 89 143 104 126 110',snow,ink,3.8)
  oval(129,101,7,8.6,'iris',ink,2.4)
  dot(129,102,3.5,ink)
  dot(126,98,2.4,snow)
  p('48 84L59 81 75 87 92 99 75 94 57 89',graphite,ink,2.8)
  p('108 97L121 79 165 72 146 83 132 84',graphite,ink,3.3)
  fill('115 88L123 78 153 75 133 79',snow)
  line('60 80L74 84',snow,1.8)
  line('159 91L169 87M151 98L163 97',shadow,2.3)
  // Fine brass half-rims and an angled reflection on one lens.
  const far='49 102L85 111 82 124 77 129 56 123Z'
  const near='106 112L158 100 154 117 140 124 116 126 109 122Z'
  path(far,'glass',null,0,.25)
  path(near,'glass',null,0,.28)
  for(let d of [far,near,'84 113Q95 106 107 114','156 103L189 94']){
    line(d,ink,5.7)
    line(d,gold,2.9)
  }
  line('111 112L151 103M49 101L68 106',sun,1.4)
  fill('121 113L136 109 118 123 114 122',snow,.76)
  fill('61 109L68 111 58 118',snow,.6)
}
function hair(){
  // Swept silver roll over a hard, dark undercut.
  p('52 94L35 69 39 44 60 24 106 23 142 16 185 28 207 46 222 76 213 73 218 117 186 138 164 129 174 113 164 93 170 74 149 53 101 58 87 70 67 57 55 73',graphite,ink,5.9)
  p('181 56L209 46 216 63 225 69 212 72 216 101 196 134 170 120 181 88','hair',ink,3.5)
  fill('189 84L213 67 197 73 211 55 189 63','#92a7c9')
  p('162 48L190 39 200 64 191 81 173 112 164 106 165 84 151 60','hair',ink,4.7)
  fill('173 64L191 58 171 92','#69859f')
  lobe()
  p('27 49Q61 7 104 20Q166-1 199 20L224 42 211 41 234 56 207 61 172 55 152 62 122 52 104 61 90 58 83 70 73 61 55 66 39 59 23 69 34 52','hair',ink,5.9)
  fill('26 52Q74 22 108 38Q127 25 152 23Q122 23 103 31Q63 21 26 52',snow)
  fill('96 51L112 38 131 35Q163 39 171 26Q160 50 128 46L110 52 100 58','#7d91ae')
  fill('145 12Q175 9 192 19L213 35Q185 19 168 24','#f2ffff')
  fill('159 48Q182 47 181 30L201 44 221 52 194 48 211 56 185 54 165 52','#6682a4')
  line('49 47Q75 30 99 45M126 36Q165 39 167 20',graphite,3)
  fill('38 58L67 47 58 57 83 53 83 63 68 57 53 63',graphite)
  line('62 30L82 24M144 17L156 16',snow,2.7)
}
function lobe(){
  p('172 112Q181 93 199 104Q212 116 194 136L175 144 167 135',skin,ink,4.1)
  line('180 121Q190 104 196 114L188 129',shadow,3.7)
}
function receiver(){
  // A relay clipped to the ear feeds a short goose-neck microphone.
  p('192 77L209 81 216 102 213 127 198 148 177 144 171 133 188 109','steel',ink,4.2)
  dot(197,112,20,graphite,ink,4.6)
  dot(197,112,14,'brass',ink,3)
  dot(197,112,8,'seal',ink,2.4)
  dot(195,109,2.5,snow)
  line('195 135Q197 155 163 156',ink,10)
  line('195 135Q197 155 163 156','#8da2be',3.4)
  p('145 151L155 145 171 148 172 159 157 166 145 163',graphite,ink,4)
  for(let i=0;i<3;i++)line((151+6*i)+' 153l1 6',gold,2.2)
  glint(203,100,.47)
}
function marr(){
  start(256)
  pins()
  grad('sky',['#5b164d','#ba3950','#f3863c'])
  grad('disc',['#a32b51','#ef5e34','#ffaf32'])
  grad('cloth',['#fffdea','#f2ede2','#c0c5cc','#887693'])
  grad('lapel',['#ad6799','#6b3976','#401d5d','#241737'])
  grad('iris',['#d43726','#ff722a','#f9c353'])
  grad('glass',['#e4fffa','#a6e9fb','#068caa'])
  grad('hair',['#ffffff','#e2ecf1','#a1b8ce','#6982a2'])
  draw()
  backdrop()
  suit()
  face()
  eyes()
  hair()
  receiver()
  finish('marr')
}
marr()

function screw(x,y,a=45){
  dot(x,y,6.3,'steel',ink,2.5)
  at('rotate('+a+' '+x+' '+y+')',()=>line((x-3.5)+' '+y+'h7',ink,2.5))
}
function casing(){
  // Back shell, shock caps, then a raised steel lip. Reverse-wound
  // subpaths leave the tube aperture open for a separate portrait.
  const tube=' M59 39Q39 39 39 59V261Q39 281 59 281H261Q281 281 281 261V59Q281 39 261 39Z'
  p('25 8H358L376 23V295L358 313H27L8 296V25Z'+tube,graphite,ink,6)
  p('41 19H356L368 33V291L355 304H30L19 293V32Z'+tube,night,ink,3.2)
  p('35 14H280L306 35V277L282 305H39L16 282V37Z'+tube,'alloy',ink,4)
  p('51 23H267L296 47V273L270 297H52L23 270V51Z'+tube,'lip',ink,3.5)
  p('56 31H264L289 55V266L266 289H55L31 265V55Z'+tube,ink,null)
  // Two cast bars make this read as a dispatch console at small size.
  p('5 22L21 5H276L291 19 280 33H41L32 46H5','yellow',ink,5)
  p('5 286H34L46 292H278L292 302 280 315H21L5 301','yellow',ink,5)
  fill('21 8H266L256 13H37L16 31H9',sun)
  fill('13 294H34L51 300H280L271 306H50L29 300H13',gold)
  p('50 9H141L133 24H62',graphite,ink,2.8)
  for(let i=0;i<5;i++)line((68+i*13)+' 14l-2 5',ink,5)
  line('68 24H128','#e5ac45',2)
  p('169 8H242L232 24H160',night,ink,2.8)
  for(let i=0;i<4;i++)fill((176+i*16)+' 10h9l-8 12h-9',gold)
  p('21 273L32 287 18 304 5 295V249H17',graphite,ink,4)
  fill('7 253H15L18 273 24 281 17 284 8 277','#6e80a0')
  p('298 26L306 7H359L378 25V42H366L356 29',graphite,ink,4.4)
  fill('307 12H354L366 21H304','#6e80a0')
  p('293 296L357 293 368 276H378V299L365 314H304',graphite,ink,4.4)
  fill('306 299H362L355 304H309','#6e80a0')
  line('9 88V215',ink,6)
  line('16 57V88M16 226V238','#cadbe7',2.5)
  for(let i=0;i<8;i++)line('7 '+(93+i*16)+'h9',ink,3.5)
  // Bow the glass slightly on each edge.
  p('59 39Q39 39 39 59Q35 158 39 261Q39 281 59 281Q161 285 261 281Q281 281 281 261Q285 158 281 59Q281 39 261 39Q161 35 59 39',null,ink,5)
  screw(25,23)
  screw(266,18,-24)
  screw(20,290,-30)
  screw(267,303,67)
  screw(330,305,-39)
  screw(331,17,76)
  line('78 304L72 311M86 307L81 313M242 32L247 24M104 28L101 32','#98542f',2.2)
  fill('56 299L75 303 57 306 48 303',sun)
}
function meter(){
  p('301 44L308 34H353L365 44V85L357 94H309L300 85','alloy',ink,4.5)
  p('307 47L312 42H352L358 48V80L354 85H312L307 79','dial',ink,3.6)
  fill('310 49L314 45H350L354 49 342 47 324 47 310 58','#bc7843')
  line('311 59Q331 44 352 59',ink,1.8)
  line('342 54Q347 55 353 60',red,3.8)
  for(let i=-3;i<4;i++)at('rotate('+i*13+' 332 80)',()=>{
    line('332 53V'+(i%2?57:59),i<2?ink:red,1.8)
  })
  // The moving end of the needle can carry a small voice glint.
  line('332 80L343 56','#af2934',2.7)
  line('332 80L340 62',red,1.4)
  dot(332,80,5,graphite,ink,2.5)
  line('320 85H345',ink,3)
  fill('309 60L329 44H337L309 71',snow,.37)
}
function speaker(){
  p('303 108L310 100H355L363 108V186L355 193H310L303 186','alloy',ink,4.5)
  for(let i=0;i<7;i++){
    const y=115+i*10.5,x=i&&i<6?313:317
    line(x+' '+(y+2.4)+'H'+(666-x),'#a5b6c4',6)
    line(x+' '+y+'H'+(666-x),ink,6.5)
  }
  line('301 128V161M365 131V163',ink,4)
}
function tuning(){
  dot(333,242,34,'lip',ink,4.5)
  for(let i=-4;i<=4;i++)at('rotate('+i*30+' 333 242)',()=>{
    line('333 212V215',i>=3?red:gold,2)
  })
  dot(333,242,25,'steel',ink,3.2)
  dot(333,242,18,graphite,ink,3)
  dot(333,242,11,night,ink,2.2)
  at('rotate(-43 333 242)',()=>{
    p('329 221L333 218 337 221 335 236 331 236','brass',ink,2.4)
    line('333 221V229',sun,1.8)
  })
  // On-air lamp at (333,284), clear of the tuning wheel.
  line('321 284H345',ink,15)
  line('321 284H345','#a61b35',8)
  line('322 282H344','#ff6631',4.4)
  line('322 282H337',sun,2.2)
}
function crystal(){
  const glass='59 39Q39 39 39 59V261Q39 281 59 281H261Q281 281 281 261V59Q281 39 261 39'
  fill(glass,'tint',.14)
  fill('39 73V59Q39 39 59 39H261Q281 39 281 59V72L269 57Q155 48 52 57',ink,.35)
  fill('41 115V60Q41 42 59 42H140L91 60','#d1fcff',.23)
  fill('41 125L121 50 137 48 41 142',snow,.12)
  fill('260 272L274 251 279 202V257Q279 276 260 279H150',snow,.09)
  for(let y=44;y<281;y+=4){
    const k=Math.max(0,Math.abs(y-160)-100)
    const x=60-Math.round(Math.sqrt(20*20-k*k))
    line(x+' '+y+'H'+(320-x),night,.9,.22)
  }
  line('45 66Q43 45 64 45H93',snow,3.3,.64)
  line('272 254Q275 272 257 272H233','#a3fdff',3,.39)
}
function intercom(){
  start(384,320)
  pins()
  grad('yellow',['#fdea70','#ffb631','#e17828','#833821'])
  grad('alloy',['#b9cdd6','#7a8fab','#445679','#293c61'])
  grad('lip',['#19223d','#32405d','#4c6e86'])
  grad('tint',['#aafaff','#23d6de','#429ba5'])
  grad('dial',['#bf813e','#ffda7c','#fff1b2'])
  draw()
  casing()
  meter()
  speaker()
  tuning()
  crystal()
  finish('marr_radio')
}
intercom()
