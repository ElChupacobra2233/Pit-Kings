// Foreman Tin, the shunting supervisor who trained Porter 7.
// Run node tests/foreman_art.cjs from the project root. No fonts or images.
// Use foreman0 by itself for the heap. Put foreman1 or foreman2 over
// foreman during repair. The restored portrait needs no extra layers.
'use strict'
const fs=require('node:fs')
let svg=''
const ink='#08152b',navy='#152641',storm='#31536b'
const cream='#fff9dd',mint='#6ef7e1',gold='#ffbd32',rust='#864336'
function start(){
  svg='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">\n<defs>\n'
  grad('tin','#f7fff2','#c7e1dc','#6e8ea6','#34496d')
  grad('teal','#5efbe2','#17b7ad','#0d757e','#0d3b56')
  grad('engine','#288c92','#145065','#203455')
  grad('iron','#8399b1','#50647c','#27334f','#101b36')
  grad('coal','#2b3c57','#0e1834','#102643')
  grad('brass','#fff996','#ffc224','#f18b21','#ba4224')
  grad('copper','#ffcd74','#f77b28','#9a3928')
  grad('glass','#bcfffa','#4af6f5','#13bddd','#2659bd')
  grad('red','#ffba56','#ff5836','#d8233c','#811445')
  grad('jade','#55aba6','#275969','#1e3852')
  grad('oxide','#a36b46','#684344','#524053','#19293e')
  grad('mud','#7b95a7','#625b59','#403b45','#28243b')
  svg+='</defs><g stroke-linecap="round" stroke-linejoin="round">\n'
}
function grad(id,...colors){
  const stops=colors.map((col,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+col+'"/>')
  svg+='<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+stops.join('')+'</linearGradient>\n'
}
const color=c=>!c?'none':c[0]==='#'?c:'url(#'+c+')'
function p(d,f,s,w=4,a=1){
  svg+='<path d="'+d+'" fill="'+color(f)+'"'+(s?' stroke="'+color(s)+'" stroke-width="'+w+'"':'')+(a<1?' opacity="'+a+'"':'')+'/>\n'
}
const l=(d,s=ink,w=3,a=1)=>p(d,null,s,w,a)
const oval=(x,y,r,t,...a)=>p('M'+(x-r)+' '+y+'a'+r+' '+t+' 0 1 0 '+2*r+' 0a'+r+' '+t+' 0 1 0 '+(-2*r)+' 0Z',...a)
const dot=(x,y,r,...a)=>oval(x,y,r,r,...a)
function group(transform,draw){
  svg+='<g transform="'+transform+'">\n'
  draw()
  svg+='</g>\n'
}
function paired(draw) {
  draw(-1)
  group('translate(256 0) scale(-1 1)',()=>draw(1))
}
function save(name){
  fs.writeFileSync('CutForParts/art/foreman'+name+'.svg',svg+'</g></svg>\n')
}
function bolt(x,y,r=4){
  dot(x,y,r,'tin',ink,2)
  l('M'+(x-r*.46)+' '+(y+r*.3)+'l'+r*.92+' '+(-r*.6),ink,1.6)
}
function pipe(d,w=10,col='#587682'){
  l(d,ink,w+5)
  l(d,'#283952',w)
  l(d,col,w*.35)
}
function flake(x,y,z=1,angle=0){
  group('translate('+x+' '+y+') rotate('+angle+') scale('+z+')',()=>{
    p('M-10 2L-5-3 -3-2 -1-5 11-4 3-1 5 1 -4 1 -8 6Z','#602c30')
    p('M-5 1L-2-3 5-2 0 0Z','#929aa1')
    l('M-7 5L-4 2 2 2','#ffc678',1.2)
  })
}
function tail(d,col,w=3){
  l(d,ink,w+3)
  l(d,col,w)
}
function stack(){
  // Riveted exhaust pipes and a pair of whistle handles.
  pipe('M50 124V87Q48 73 30 71L28 46',11)
  p('M19 43H38L42 53 38 62H19L15 53Z','tin',ink,4)
  p('M23 62H36V71L45 75 39 84 24 78Z','copper',ink,3)
  l('M19 50H38M19 56H38',ink,2.4)
  p('M25 101L43 93 61 101 59 140 44 152 26 142 20 122Z','iron',ink,4.6)
  p('M29 109H43V135H29Z','#0c1833',ink,2.4)
  for(let y of [112,120,128])l('M31 '+y+'h9','#aecdce',2)
}
function coat(){
  paired(()=>{
    pipe('M56 149Q28 160 34 197L45 201',10)
    p('M10 220L13 193 42 168 85 164 122 204 111 245 72 246 22 230Z','teal',ink,5.3)
    p('M16 194L42 172 74 168 60 178 44 179 23 201Z',mint)
    p('M12 217L18 200 30 210 52 191 64 195 31 227Z','engine',ink,3)
    p('M10 218L29 227 64 200 74 205 39 236 13 227Z','brass',ink,3.5)
    p('M21 193L34 190 42 183 65 178 65 184 42 193 31 204 17 207Z','tin',ink,2.5)
    bolt(26,200,4.5)
  })
  p('M56 162L87 158H169L201 163 226 216 188 249H69L30 216Z','coal',ink,5.5)
  p('M75 158H180V192L146 242H108L75 197Z','iron',ink,4.5)
  p('M82 169L128 191 178 169 149 200 128 214 100 201Z','red',ink,3.5)
  paired(()=>{
    p('M61 167L94 182 128 220 116 247H79L38 217 52 199 71 198Z','teal',ink,4.5)
    p('M70 182L101 203 121 223 83 209Z','#9dfff2')
    p('M36 205L48 185 62 183 54 195Z','brass',ink,2.4)
    p('M31 211L43 207 46 214 34 219Z',gold,ink,2.2)
    p('M104 242L66 217 75 214 117 231Z','engine')
    l('M60 208L78 207 111 230',gold,3.6)
  })
  // A station clock bolted where a button might have been.
  dot(128,220,28,'brass',ink,5)
  dot(128,220,21,navy,ink,3)
  dot(128,220,16,'tin',gold,2.4)
  for(let i=0;i<8;i++)group('rotate('+45*i+' 128 220)',()=>l('M128 206V208',ink,2))
  l('M120 216L128 221 135 211',ink,3.5)
  dot(128,221,3.6,gold,ink,2)
  p('M118 210L125 206 120 214 115 215Z',cream)
}
function beacon(on){
  p('M103 39V21Q104 8 117 8H140Q153 8 154 22V39Z',on?'red':'oxide',ink,4.5)
  p('M98 43V34H158V46Z',on?'brass':'iron',ink,4)
  if(on){
    p('M111 28V19L116 14H140L148 20V28Z','#ff871f')
    l('M119 25H141','#fff177',6.4)
    l('M111 20L118 13H125',cream,3)
    l('M100 22H89M156 22H169M94 15L87 9M164 15L171 9',gold,3.4)
  }else{
    p('M108 32V21L115 14H139L148 21V31Z',navy)
    l('M110 14L125 20 122 25 137 31M124 20L134 14','#845340',3)
    p('M133 8L141 11 138 16 143 19 133 22 135 14Z',ink)
    l('M116 15H123','#8baeb8',2)
    l('M87 9L94 15M169 9L163 15M90 22H99M157 22H169',storm,5)
  }
}
function lid(worn=false){
  // A dented shunter roof with an ivory visor and winged points badge.
  p('M41 83L54 55 78 38 101 36H158L184 39 205 55 215 83 197 97H59Z',worn?'jade':'teal',ink,5.7)
  p('M50 78L61 57 85 43H103L87 52 71 54Z',worn?'#4e716d':mint)
  p('M159 40L183 43 201 57 208 72 189 59 180 53 169 54Z',worn?rust:'#177480')
  l('M69 74L81 55 89 51M186 73L174 56 168 53',ink,3)
  p('M32 88L41 75Q130 57 215 75L224 88 212 96Q128 82 44 96Z',worn?'mud':'tin',ink,5.3)
  l('M43 82Q126 64 212 82',worn?'#aa8c73':cream,3.5)
  for(let x of [54,81,175,202])bolt(x,x===54||x===202?85:80)
  if(worn) {
    p('M86 48L102 41H149L170 54 149 61 148 77 130 85 109 78 106 60 95 60Z','oxide',ink,3)
    l('M100 54L117 55 122 76 143 66 153 54','#b47951',3)
    p('M109 60L120 62 134 55 140 63 131 69 119 70Z',navy)
    flake(188,59,.8,19)
    flake(66,68,.67,-25)
    return
  }
  p('M78 53L110 49 129 45 148 49 178 53 169 65 161 65 155 71H100L95 65H86Z','brass',ink,3.6)
  l('M88 58L110 57M145 57L166 58',cream,2.2)
  p('M105 45H151L146 68 129 82 110 68Z','brass',ink,4)
  p('M112 50H145L139 66 128 73 117 66Z',navy)
  p('M116 52L122 53 129 60 136 53 141 52 137 60 129 67 120 60Z',gold)
}
function shell(){
  p('M41 74L86 52H170L213 73V132L195 161 157 189H94L59 164 43 130Z','engine',ink,6)
  p('M52 88L81 72H172L204 88 199 132 179 155 157 167H98L72 153 57 133Z','iron',ink,4)
  p('M55 110L72 83H185L201 111 180 147 76 146Z',navy,ink,3.5)
  p('M79 156L110 141H149L177 155 160 187 143 197H110L95 186Z','tin',ink,4.6)
  p('M99 161H157L146 180 131 184 112 180Z',ink)
  l('M110 166Q127 174 145 165',cream,5)
  l('M112 185H144','#375367',2.5)
  paired(()=>{
    p('M39 104L56 101 68 119 81 148 59 158 43 136Z','teal',ink,3.8)
    l('M44 115L51 131 61 138',mint,3)
    bolt(55,125,4)
  })
}
function goggles(){
  paired(sign=>{
    dot(90,117,36,'iron',ink,4.4)
    dot(90,117,30,sign<0?'tin':'brass',ink,3.3)
    dot(90,117,24,ink)
    dot(90,116,20,'glass',ink,2.4)
    oval(92,115,12,16,navy,ink,2.5)
    dot(93,115,7,ink)
    dot(87,108,6.3,cream)
    dot(99,122,2.8,'#a2ffff')
    l('M76 122Q81 134 92 134','#94ffff',2.7)
    p('M53 89L78 83 108 91 123 105 111 109 81 99 62 100Z','tin',ink,3.8)
    p('M63 91L80 87 104 94 109 98 80 93 63 96Z',cream)
    l('M62 136L73 141',gold,3.8)
  })
  p('M117 108L128 100 140 107 138 128 127 134 117 128Z','brass',ink,4)
  l('M123 109L128 105 133 109',cream,2.3)
}
function grille(){
  // Two louvres of a plough-shaped moustache. Their vents double as
  // the whistle ports, so Tin can still call the end of a shift.
  paired(()=>{
    p('M129 134Q117 121 95 132L66 145 45 140 38 130Q27 155 60 165L52 174Q91 188 129 148Z','tin',ink,5)
    p('M46 149Q68 157 82 145L104 134 115 134 96 143 78 155 60 157Z',cream)
    p('M54 158L70 161 61 169 82 170 109 156 98 168 81 175 58 172 65 164Z','#587199')
    l('M110 145L92 157M100 144L86 154',storm,2.3)
  })
  p('M111 136L120 125H137L146 135 138 146 128 150 117 146Z','brass',ink,4)
  p('M117 136L123 129H135L142 136 132 133 126 133Z',cream)
  l('M121 141H135','#ad4320',2.2)
}
function restored(){
  start()
  coat()
  paired(stack)
  shell()
  goggles()
  beacon(true)
  lid()
  grille()
  // Brass lanyard holding the chipped monocle to the stack.
  l('M190 123C197 151 214 162 224 139',ink,7)
  l('M190 123C197 151 214 162 224 139',gold,3)
  for(let [x,y] of [[191,126],[195,138],[202,147],[212,150],[221,144]])dot(x,y,2.9,'brass',ink,1.1)
  bolt(197,118,3)
  flake(58,70,.73,-15)
  flake(86,206,.6,39)
  save('')
}
restored()
// One shattered monocle survives the first rewiring pass. Both eyes
// come back at the end, together with a running clock and beacon.
function shutter(x,faint){
  group('translate('+x+' 116)',()=>{
    dot(0,0,25,ink,ink,3)
    dot(0,0,22,faint?'jade':'iron',ink,2.5)
    dot(0,0,18,'coal',ink,3)
    p('M-11 8L-1-14 12-11 3 10Z','#32596b',null,0,.37)
    l('M-12-12L-6-6 -10 1 3 6 8 16M-9 1L-16 9M4 6L7-3 16-8',ink,2.6)
    l('M4 4L7-4 15-9M-13-11L-7-6','#84a2aa',1.5)
    if(faint)l('M-7 1L7-1','#155964',2.7)
  })
}
function clockDamage(severe){
  dot(128,220,26,severe?'oxide':'iron',ink,4)
  dot(128,220,21,ink,ink,2)
  if(severe){
    for(let i=0;i<8;i++)group('rotate('+45*i+' 128 220)',()=>l('M128 202V212','#524852',5.8))
    dot(128,220,10,'oxide',ink,2.6)
    dot(128,220,5,ink)
    tail('M116 222Q94 216 89 228T54 229','#b1542b')
    tail('M131 233Q124 253 104 243L100 237','#336f74')
    l('M53 229L43 225M56 229L46 232M101 237L100 233','#d78b49',2)
  }else{
    dot(128,220,16,'mud',ink,2.6)
    p('M119 215L132 208H138L122 220Z','#b8d0c8')
    l('M118 226L130 216 133 208M130 216L142 221M129 216L134 227 131 234',ink,3)
    l('M114 232L121 234','#c1cad2',1.7)
  }
}
function second(){
  start()
  beacon(false)
  shutter(166,false)
  // The aerial mast was ripped out with a piece of the roof.
  p('M128 13L121 23 139 24 148 16 152 32 142 41 118 40 105 29 108 15Z','coal',ink,3)
  tail('M120 30C102 6 79 21 73 36L65 43','#c96835',4)
  tail('M127 29Q145 5 165 29L196 32','#477689',3.5)
  l('M196 31L206 25 211 26M196 33L206 35M65 43L57 44 54 49','#ffb453',2.2)
  p('M83 46L109 41 128 38 147 40 166 51 148 67 129 80 106 67 92 65Z','jade',ink,4)
  p('M105 49L122 45 142 47 152 54 134 71 112 67Z','coal',ink,3)
  for(let x of [115,128,141])dot(x,55,4,'#304b59',ink,1.7)
  flake(72,61,.72,-17)
  flake(180,66,1.1,13)
  clockDamage(false)
  // A freight tag over a temporary contact plate.
  p('M178 192L205 188 214 202 192 222 178 216Z','oxide',ink,3.3)
  l('M183 199L196 195M185 205L203 200','#c4b27a',2.3)
  bolt(191,213,3.2)
  save(2)
}
function first(){
  start()
  beacon(false)
  // An old boiler shell in unpainted primer covers the bare frame.
  p('M12 220L15 191 43 170 80 165H177L215 170 239 192 245 219 214 230 181 247H77L27 229Z','mud',ink,4.7)
  paired(()=>{
    p('M34 214L51 182 78 176 113 225 98 245 70 240Z','oxide',ink,4)
    p('M19 210L24 195 44 185 52 185 33 217Z','iron',ink,3)
    p('M38 216L56 186 72 186 90 222 74 232Z',navy,ink,3)
    for(let y of [199,208,217])l('M55 '+y+'h20','#56617a',2.4)
    l('M14 219L26 226 38 222',ink,3)
    bolt(30,201,4)
    bolt(87,236,4)
  })
  p('M70 181L96 156H166L195 175 156 239H108Z','iron',ink,5)
  p('M83 178H171L152 222H110Z',navy,ink,3)
  l('M80 201L108 223M177 198L154 222','#526071',7)
  clockDamage(true)
  // Empty eye sockets, a dented whistle plate and an exposed harness.
  p('M31 108L69 62H190L227 100 221 137 181 171 148 201H106L73 177 40 164Z','oxide',ink,4)
  p('M48 105L75 75H188L202 140 163 177H81L56 151Z',navy,ink,4)
  paired(()=>{
    dot(90,117,33,'iron',ink,4)
    p('M55 99L67 82H106L123 96 111 102 74 98 64 114Z','oxide',ink,3.2)
    p('M28 105L47 98 56 113 53 148 31 143Z','mud',ink,4)
    for(let y of [114,121,128])l('M34 '+y+'l12 1','#29324b',3)
  })
  shutter(90,true)
  shutter(166,false)
  p('M38 148L76 157 98 146 120 136 135 144 130 166 102 176 64 181 47 170Z','mud',ink,4.2)
  l('M49 156L70 162 91 158M84 164L103 157','#bac0b9',2.8)
  p('M132 141L157 141 188 158 182 171 147 176 139 166Z','oxide',ink,3)
  for(let x of [146,155,164])l('M'+x+' 150l3 11',ink,4.2)
  p('M111 132H145L152 147 131 159 110 146Z','copper',ink,4)
  bolt(128,143,5)
  p('M107 176L128 164 158 177 150 188H117Z',navy,ink,3)
  for(let x=117;x<150;x+=8)l('M'+x+' 177v6','#694b48',3)
  tail('M174 160C191 206 236 177 224 136Q218 124 205 129','#be572d',5)
  tail('M157 161C157 177 173 200 192 192L201 191','#4a96a3',4)
  l('M200 190L211 185 217 189M202 192L215 193','#e09848',2)
  flake(71,173,.9,-9)
  lid(true)
  // Rusted lamp housing.
  p('M105 36L109 13 128 8 147 14 150 34Z','mud',ink,3)
  l('M115 23H143M114 30H145',ink,4)
  save(1)
}
function wreck(){
  start()
  // The damaged head lies between a dead pulley and an empty control
  // box. Its bent roof and left whistle identify it before the first lift.
  p('M7 211L20 190 18 160 39 138 74 133 80 107 127 93 172 115 221 134 237 187 248 204 227 230 188 246 81 247 40 236Z','coal',ink,5)
  pipe('M169 160C185 78 233 73 234 138Q235 182 194 208',12)
  tail('M148 122C154 60 216 70 200 108L190 144','#be6736',6)
  pipe('M76 170L39 121 35 65 59 56 70 91',10)
  p('M23 61L44 53 49 68 28 77Z','mud',ink,4)
  p('M30 80L44 75 47 81 31 88Z','copper',ink,3)
  l('M27 67L44 61',ink,2)
  // The torn control box is canted under a length of severed rail.
  group('rotate(-28 62 163)',()=>{
    p('M21 147L43 107H88L109 136V193H24Z','oxide',ink,5)
    p('M31 147L47 118H80L97 138 91 175 40 178Z',navy,ink,4)
    for(let i=0;i<5;i++)l('M46 '+(130+8*i)+'h33','#56647a',3)
    bolt(34,165,5)
  })
  group('rotate(14 125 134)',()=>{
    p('M50 122L96 67H182L207 105V169L185 202H78L53 178Z','jade',ink,5)
    p('M66 131L89 104 177 110 199 136 188 170 117 183 69 161Z','iron',ink,4)
    group('translate(4 39)',()=>{
      dot(90,117,33,'mud',ink,5)
      dot(166,117,30,'oxide',ink,4)
      shutter(90,false)
      shutter(166,false)
      lid(true)
    })
    p('M71 97L87 73 112 74 107 84 80 97Z','#5c806f')
    flake(79,102,.95,-12)
    p('M96 180L133 157 160 177 149 201 109 202Z','mud',ink,4)
    bolt(133,179,5)
    tail('M161 89L177 70 197 76 201 92','#ab542c',4)
    l('M200 92L207 95M201 93L206 102','#e0a457',2.1)
  })
  dot(205,179,36,'iron',ink,5)
  dot(205,179,30,navy,ink,3)
  for(let j=0;j<8;j++)group('rotate('+45*j+' 205 179)',()=>l('M205 155V174','#607082',6))
  dot(205,179,13,'oxide',ink,3)
  bolt(205,179,7)
  p('M12 188L48 165 94 189 124 225 68 243 20 228Z','jade',ink,5)
  p('M32 192L50 176 83 191 57 215Z','mud',ink,4)
  for(let i=0;i<3;i++)l('M'+(41+8*i)+' '+(186+4*i)+'l-5 7',ink,4)
  p('M57 216L139 176 164 179 188 208 153 243 78 242Z','oxide',ink,4.8)
  p('M88 213L129 193 147 202 111 225Z','iron',ink,3)
  l('M89 209L134 187 157 191','#d28e51',3)
  p('M168 206L219 191 247 208 236 232 188 244 154 229Z','mud',ink,4.7)
  p('M168 208L222 193 236 201 186 220Z',rust,ink,3)
  l('M194 212L220 204','#e6a560',2.5)
  bolt(221,219,5)
  tail('M26 217C48 198 63 250 101 214Q128 188 158 212L175 240','#c16e37',6)
  tail('M146 188C167 209 121 239 144 238L173 237','#4d8f94',5)
  l('M171 237L187 235M174 240L190 243','#e2a54d',2.5)
  group('rotate(-23 66 217)',()=>{
    dot(66,217,28,'oxide',ink,4)
    dot(66,217,21,'coal',ink,3)
    dot(66,217,16,'mud',ink,2)
    l('M50 212L61 217 73 210 74 220 67 229M62 217L54 226',ink,3)
    p('M55 209L70 205 63 211Z','#c3f1ee')
  })
  flake(48,186,.78,17)
  flake(110,231,.86,-17)
  flake(202,226,.78,17)
  save(0)
}
first()
second()
wreck()
