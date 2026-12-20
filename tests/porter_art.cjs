// Porter 7, the night car's missing station porter.
// Run node tests/porter_art.cjs from the repository root. No fonts or images.
// Place porter_lid at (59,89) over the 256 square portrait for a closed eye.
'use strict'
const fs=require('node:fs')
const ink='#08152a', night='#14223b', gold='#ffc32b', milk='#fffce2', cyan='#64fff7'
let svg=''
function start(size){
  svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">\n<defs>\n'
}
function grad(id,...colors){
  const stops=colors.map((col,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+col+'"/>')
  svg+='<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+stops.join('')+'</linearGradient>\n'
}
const color=c=>!c?'none':c[0]==='#'?c:'url(#'+c+')'
function shape(tag,attr,fill,stroke,w=4,alpha=1){
  svg+='<'+tag+' '+attr+' fill="'+color(fill)+'"'+(stroke?' stroke="'+color(stroke)+'" stroke-width="'+w+'"':'')+(alpha<1?' opacity="'+alpha+'"':'')+'/>\n'
}
const p=(d,...style)=>shape('path','d="'+d+'"',...style)
const l=(d,s=ink,w=3,a=1)=>p(d,null,s,w,a)
// Canvas SVG decoders disagree on gradient ellipses. Two arcs give
// the same silhouette in imported textures and the offline browser.
const ellipse=(x,y,r,t,...a)=>p('M'+(x-r)+' '+y+'a'+r+' '+t+' 0 1 0 '+2*r+' 0a'+r+' '+t+' 0 1 0 '+(-2*r)+' 0Z',...a)
const dot=(x,y,r,...style)=>ellipse(x,y,r,r,...style)
function group(t,draw){
  svg+='<g transform="'+t+'">\n'
  draw()
  svg+='</g>\n'
}
function save(name){
  fs.writeFileSync('CutForParts/art/'+name+'.svg',svg+'</g></svg>\n')
}
function shell(){
  grad('plate','#fff68d','#ffcb1a','#ff9514','#d05019')
  grad('cab','#fee571','#f79d16','#cb5016','#79322b')
  grad('cap','#586982','#2c415f','#17263f')
  grad('steel','#eafff7','#91afc6','#50668a','#283858')
  grad('joint','#344360','#142440','#20335a')
}
function bolt(x,y,z=1){
  group('translate('+x+' '+y+') scale('+z+')',()=>{
    dot(0,0,5.6,'steel',ink,2.4)
    l('M-2 2L2-2',ink,2)
    dot(-1.5,-3,1,milk)
  })
}
function chip(x,y,z=1,angle=0){
  group('translate('+x+' '+y+') rotate('+angle+') scale('+z+')',()=>{
    p('M-9 1L-4-3 0-2 2-4 9-3 3-1 4 1 -5 1 -8 4Z','#583335')
    p('M-6 0L-2-2 3-2 0 0Z','#7095a2')
    l('M-6 3L-4 1.5 3 1.5','#ffdc73',1.2)
  })
}
function harness(d,w=9,col='#62768a'){
  l(d,ink,w+5)
  l(d,'#263655',w)
  l(d,col,w*.35)
}
// Brass railway badge. The notch through the top bar and the missing tip
// are part of the enamel design, so even its little 7 needs no font.
function badge(){
  p('M74 46L44 42 51 55 60 56 66 63H86L100 56 119 61H136L144 53 154 52 160 41 119 46Z','cab',ink,3.5)
  l('M50 46L74 49M126 49L154 45',milk,2.1)
  l('M64 55L79 56M119 55L140 54',ink,2.6)
  p('M75 32L91 25H111L124 33V55L113 66 98 71 83 65 75 56Z','plate',ink,4)
  p('M81 36L92 31H109L118 36V53L109 61 99 65 88 60 81 53Z',night,ink,2)
  p('M86 36H98L99 39 102 36H114V42L103 59H94L105 43H86Z',milk)
  p('M95 50L104 47 99 49 101 51 96 52Z','#364057')
  p('M95 58L100 55 102 56 101 59H95Z',gold)
  l('M79 34L90 29H96',milk,2)
}
function body(){
  // A loose return cable follows the loop on the left of the lift silhouette.
  harness('M73 224C-11 211-1 143 52 152Q76 159 64 185',8)
  l('M29 154Q16 158 14 177','#95bfd1',2.2)
  l('M15 176L5 180M15 184L6 189',ink,5)
  l('M14 177L7 180M15 185L8 189','#d48444',2.3)
  p('M49 178L108 166 189 165 208 194 230 224 209 247 159 253 84 253 42 238 23 210Z','joint',ink,6)
  p('M64 179L91 157 168 159 193 181 162 218H91Z',ink,ink,4)
  p('M81 169H171V190L151 205H97L81 195Z','cap',ink,4)
  l('M90 181L118 189 157 186M92 191L118 199 157 195',ink,4)
  // The nearer shoulder has a reinforced guard salvaged from the ring.
  p('M6 221L15 199 35 183 66 180 82 214 57 240 30 240Z','cab',ink,5)
  p('M13 216L23 200 36 191 57 186 40 199 36 208Z','#fff06d')
  p('M8 218L22 211 37 223 51 218 58 231 38 238 26 237Z','#993d28',ink,3.2)
  bolt(25,207,.84)
  chip(44,201,.8,-20)
  p('M21 195L32 189 30 193 26 195 25 201 21 200Z','#77412e')
  p('M154 193L181 174 211 177 241 197 251 223 225 242 197 244 175 226Z','plate',ink,5.4)
  p('M193 193L212 185 234 199 243 215 218 201Z','#fff188')
  p('M237 200L248 219 226 239 200 240 187 223 211 228Z','#b8581a')
  p('M200 211L215 218 222 211 207 205Z M211 202L226 208 232 202 217 197Z',night)
  bolt(235,221,.84)
  chip(217,224,.74,-18)
  p('M203 185L208 179 213 181 210 184 211 187 203 190Z','#643734')
  l('M205 188L209 185','#a3b9be',1.7)
  l('M188 182L199 184','#fff8ba',2.8)
  // Two lapels of steel and a red signal band, cinched at the collar.
  p('M52 191L83 194 116 215 170 185 193 191 213 230 192 249 169 252H76L51 240 34 221Z','cap',ink,5.5)
  p('M59 192L89 204 116 220 163 196 173 196 143 234 115 240 91 230Z',night,ink,3)
  p('M58 193L71 181 113 199 169 176 180 185 159 204 145 207 119 219 91 214Z','signal',ink,4)
  p('M81 190L116 205 164 186 146 199 113 211Z','#ffa047')
  p('M41 215L65 209 102 239H133L174 211 199 216 208 235 190 248 162 252H76L53 243Z','joint',ink,4)
  p('M49 217L64 215 80 231 61 225 53 232Z','#546e8d')
  p('M150 239L186 217 199 224 180 223Z','#6d8bad')
  p('M88 226H143L134 244H99Z',ink,ink,4)
  p('M94 228H137L126 236H101Z',cyan)
  l('M107 241H123','#538eb7',2.3)
  bolt(187,234,.92)
}
// The antennae are bent in different places, as on the car in lift_art.cjs.
function aerials(){
  harness('M86 61L61 19 31 19',6,'#bbd5dc')
  l('M71 38L63 42M75 44L67 48',ink,5)
  l('M31 19H45',ink,11)
  l('M32 17H42',gold,3)
  harness('M162 53L192 24V20',6,'#c1d6df')
  dot(192,21,7,'signal',ink,3.5)
  dot(190,19,2.6,milk)
  l('M177 29L185 37M171 34L179 43',ink,4.5)
}
function cab(){
  // Rear handle, bronze earphone and a service plug in the far cheek.
  harness('M182 76L213 74 226 90V144L214 158H192',7,'#b7e5e4')
  p('M35 99L22 108 19 138 33 157 70 152V95Z','steel',ink,4.5)
  bolt(30,130)
  p('M33 107L45 70 86 50 179 54 210 89 211 147 178 176 140 193 75 189 47 167 34 139Z','cab',ink,6)
  p('M47 73L170 66 190 87 174 127 185 158 135 180H75L48 163 36 133Z','plate',ink,4)
  p('M43 88L48 78 163 69 187 84 182 104 78 115Z','#9c3618')
  p('M156 95L180 86 194 105 187 144 165 162 131 173Z','cab')
  p('M163 107L182 104 189 116 185 137 161 146Z',ink,ink,3)
  for(let i=0;i<3;i++){
    l('M166 '+(115+i*11)+'l16 -4','#668695',4.4)
    l('M166 '+(114+i*11)+'l13 -3','#b1d8cf',1.6)
  }
  // The lowest air intake curls up at one end like a half-smile.
  p('M48 150L64 172 111 180 167 155 187 142 184 161 146 185 114 194 76 189 53 174Z','plate',ink,4.5)
  l('M130 178Q161 167 171 155L169 151',ink,4.6)
  l('M156 169L164 164','#ffed83',2)
  p('M193 85L213 86 223 99V141L208 154 193 148 188 129Z','joint',ink,4)
  p('M199 93L212 94 217 100 200 109Z','#698eaa')
  l('M196 97L197 139L201 146',gold,2.7)
  ellipse(206,125,14,20,'steel',ink,3.5)
  ellipse(207,125,8,13,night,ink,2.6)
  l('M207 120V129',gold,3.5)
  l('M201 153L192 164 184 166',ink,4)
  chip(175,98,.6,7)
  chip(144,181,.65,-19)
  l('M165 151L179 145','#fff48d',2.4)
  p('M191 149L194 157 187 164 180 160Z','#643733')
  p('M184 166L195 158 187 168 169 177Z','#ffbd39')
}
function cap(){
  // A dent in the soft outer lip, two repairs and a station badge. The
  // dark brim is separate from the headlight to leave room for the blink.
  p('M42 86L35 60 48 47 65 42 76 28 101 20 128 23 151 23 163 30 172 28 192 40 204 59 194 83 152 90Z','plate',ink,5.6)
  p('M42 63L52 52 67 48 80 34 93 31 65 61Z',milk)
  p('M111 24L134 25 151 27 163 35 173 32 185 41 182 52 173 55 161 49 151 56 130 48Z','#e77816')
  p('M148 29L159 39 172 33 162 44Z','#81372a')
  p('M172 36L181 40 189 47 180 43 172 48 165 45Z','#ffda47')
  l('M48 63L69 56M129 29L147 32',milk,3.1)
  p('M44 71Q105 46 179 62L198 70 194 91 143 89 52 99Z','cap',ink,4.6)
  l('M134 62Q165 62 187 70',gold,3.6)
  l('M45 77L72 67',gold,2.6)
  // An overhanging visor. A split interrupts its brass underside.
  p('M34 82Q90 50 159 75L177 87 162 97Q114 83 72 91L39 98Q14 102 22 91Z','joint',ink,4.7)
  p('M25 93Q87 60 155 79Q94 67 53 90Z','#537488')
  l('M28 95L52 91M65 87Q111 78 162 93',gold,3)
  p('M57 77L56 84 61 87 58 94 63 87 60 83 61 77Z',ink)
  bolt(185,77,1.08)
  l('M181 84L171 94',ink,3)
  chip(55,57,.65,-11)
  p('M124 24L129 31 134 30 136 37 144 38 141 30 147 29 150 25Z','#6b3d37')
  p('M128 25L130 29 134 28 137 33 142 34 139 28 146 26Z','#698395')
  l('M129 33L133 32 134 36',milk,1.5)
  l('M145 34L152 41','#aa4c1c',1.5)
  badge()
}
function bezel(){
  dot(100,130,56,'joint',ink,5.5)
  dot(100,130,52,'steel',ink,3.2)
  dot(100,130,46,night,ink,3.5)
  // Short brass lock runs and a missing retaining screw.
  l('M55 114Q59 98 78 87M141 152Q135 166 120 173',ink,8)
  l('M55 114Q59 98 78 87M141 152Q135 166 120 173',gold,3.5)
  l('M107 82Q124 84 132 93',milk,2.3)
  for(let a of [-91,-30,92,151]){
    group('rotate('+a+' 100 130)',()=>bolt(100,81,.74))
  }
  dot(100,179,4,ink)
  dot(100,178,2,'#593b3b')
  l('M102 181L98 184',ink,2)
}
function lens(){
  group('translate(100 130)',()=>{
    dot(0,0,41,'glass',ink,3.7)
    dot(0,0,36,null,cyan,2.2)
    dot(0,0,30,'iris','#075994',1.9)
    // The pupil looks slightly up and towards the speaker.
    ellipse(-4,-3,19,22,'pupil',ink,3)
    ellipse(-5,-4,13,17,'#041932')
    p('M-28-17Q-12-42 13-30L-4-20 -9-25Z','#e5ffff',null,0,.7)
    p('M-28 14Q-10 34 20 18L9 26Q-8 34-28 14Z','#a9fff8')
    p('M18-27Q30-18 33-6L22-13 21-9 15-12Z',cyan)
    dot(-14,-14,10,milk)
    dot(-11,-17,6,'#ffffff')
    dot(7,8,4.6,'#82faff')
    dot(20,19,2.7,'#edffff')
    p('M23-26L24-21 30-19 24-18 23-12 21-17 16-19 21-20Z',milk)
    l('M-36-4Q-36 6-32 12','#b7ffff',2.6)
  })
}
function portrait(){
  start(256)
  shell()
  grad('signal','#ffbc51','#ff5b28','#b81f36')
  grad('glass','#103d75','#14cde8','#04feff','#2064cc')
  grad('iris','#035994','#27d5ef','#53ffe7')
  grad('pupil','#040d21','#0c3761','#17699e')
  svg+='</defs><g stroke-linejoin="round" stroke-linecap="round">\n'
  group('translate(2.5 -4) scale(.98 1)',body)
  group('rotate(-5 100 130)',()=>{
    aerials()
    cab()
    bezel()
    cap()
    lens()
  })
  save('porter')
}
function shutter(){
  start(82)
  grad('lid','#7e99b3','#3b526e','#21334f')
  grad('lower','#1e324e','#395470','#688ba7')
  svg+='</defs><g stroke-linejoin="round" stroke-linecap="round">\n'
  group('translate(41 41) rotate(-5)',()=>{
    // Mechanical lids meet edge to edge in a smiling seam.
    dot(0,0,41,ink)
    p('M-38 4Q-40-29-13-36Q12-44 29-25Q40-13 38 4Q1-29-38 4Z','lid')
    p('M-37 12Q0-16 37 12Q29 38 0 38Q-27 38-37 12Z','lower')
    l('M-32 4Q-2-21 32 4',cyan,4.7)
    l('M-26-22Q-14-35 3-34','#b8d9da',2.5)
    l('M-13 27H13','#182644',3.3)
  })
  save('porter_lid')
}
portrait()
shutter()
