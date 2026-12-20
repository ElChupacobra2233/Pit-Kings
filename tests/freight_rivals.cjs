// Last Freight. Original 420 × 400 profile plates, facing right.
// Run node tests/freight_rivals.cjs in the project root. No input files.
// Art ids are independent of pit families, part unlocks and paint.
// The same shoulder (121,161), wrist (232,235) and ankle (176,389)
// anchors work in the web and desktop rigs, including detached parts.
'use strict'
const fs=require('node:fs')
const ink='#071226',black='#030b19',navy='#172944',slate='#435c7c'
const cold='#96e6ff',white='#f7fff3',cream='#fff7c9',honey='#ffc847'
const danger='#ff4a3a',signal='#ff2858',ice='#56ffff',yellow='#ffec5f'
const rose='#ff619f',rust='#914128',brass='#a45426',plum='#321945'
const gradients={
  iron:['#a4bad0','#6685a0','#354e6f','#233658','#112037'],
  night:['#50667e','#283855','#152744','#0b142c'],
  steel:['#ffffff','#bdd4e1','#6b8da5','#364861','#a6bcc8'],
  chrome:['#354961','#a1b9d0','#f6fff7','#708ca8','#2f3c60','#68859a'],
  gold:['#fffcc7','#ffde51','#ffa527','#d06118','#7e3222'],
  yellow:['#a0441a','#ef951c','#fff883','#ffb529','#a34617'],
  copper:['#ffc98b','#ff9033','#ba441c','#872336','#421b33'],
  paper:['#fffce9','#fff2b4','#d2ab60','#995437'],
  red:['#ffbb71','#ff4e2e','#bc1829','#7e1631','#490f2a'],
  lens:['#682031','#fb2448','#fff7b7','#ff4055','#9a084b'],
  glass:['#0f4190','#00d6f4','#faffff','#16f7ef','#116bc1'],
  jade:['#b0ffdc','#37ebbf','#00a08f','#0c6266','#123949'],
  teal:['#2a9d93','#156970','#143f54','#0a2237'],
  emerald:['#09354d','#13b99a','#9afad3','#10b99d','#123b52'],
  enamel:['#ff9651','#ff4725','#d12225','#91122e','#510e2c'],
  coal:['#776172','#4c3b50','#251f39','#101530'],
  ivory:['#ffffff','#f4f3dd','#ddd7ba','#a5918b','#635275'],
  violet:['#e0b1ff','#9761ea','#713ed4','#452777','#221a4d'],
  velvet:['#765495','#533074','#39214f','#1e163b'],
  orchid:['#73104b','#ff48ac','#ffcae6','#ff50b1','#781157'],
  arc:['#1062ba','#00f1ff','#f0fffb','#5bffc3','#0b6bc7']
}
const horizontal=new Set(['chrome','yellow','lens','glass','emerald','orchid','arc'])
const used=new Set()
let svg,id
const n=x=>+x.toFixed(2)
function make(name,draw,w=420,h=400){
  svg='';id=name;used.clear()
  draw()
  let defs=''
  for(let key of used) {
    const colors=gradients[key],to=horizontal.has(key)?'x2="1" y2="0"':'x2="0" y2="1"'
    const stops=colors.map((col,i)=>'<stop offset="'+n(i/(colors.length-1))+'" stop-color="'+col+'"/>')
    defs+='<linearGradient id="'+id+key+'" x1="0" y1="0" '+to+'>'+stops.join('')+'</linearGradient>\n'
  }
  const head='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n'
  const body='<g stroke-linecap="round" stroke-linejoin="round">\n'+svg+'</g></svg>\n'
  fs.writeFileSync('CutForParts/art/'+id+'.svg',head+'<defs>\n'+defs+'</defs>\n'+body)
}
function color(v){
  if(!v)return 'none'
  if(v[0]==='#')return v
  if(!gradients[v])throw Error(id+' unknown paint '+v)
  used.add(v)
  return 'url(#'+id+v+')'
}
function path(d,fill,stroke,width=4,opacity=1){
  svg+='<path d="M'+d+'" fill="'+color(fill)+'"'+(stroke?' stroke="'+color(stroke)+'" stroke-width="'+n(width)+'"':'')+(opacity<1?' opacity="'+opacity+'"':'')+'/>\n'
}
const p=(d,f,s=ink,w=4.6)=>path(d+'Z',f,s,w)
const f=(d,fill,opacity=1)=>path(d+'Z',fill,null,0,opacity)
const l=(d,s=ink,w=3,opacity=1)=>path(d,null,s,w,opacity)
const line=(x,y,u,v,...style)=>l(n(x)+' '+n(y)+'L'+n(u)+' '+n(v),...style)
function oval(x,y,a,b,...style){
  path(n(x-a)+' '+y+'a'+a+' '+b+' 0 1 0 '+n(2*a)+' 0a'+a+' '+b+' 0 1 0 '+n(-2*a)+' 0Z',...style)
}
const dot=(x,y,r,...style)=>oval(x,y,r,r,...style)
function box(x,y,w,h,paint,stroke=ink,width=3,r=0){
  x=n(x);y=n(y)
  if(!r){p(x+' '+y+'h'+w+'v'+h+'h-'+w,paint,stroke,width);return}
  svg+='<rect x="'+x+'" y="'+y+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+r+'" fill="'+color(paint)+'"'+(stroke?' stroke="'+color(stroke)+'" stroke-width="'+width+'"':'')+'/>\n'
}
function group(transform,draw){
  svg+='<g transform="'+transform+'">\n'
  draw()
  svg+='</g>\n'
}
const at=(x,y,draw,a=0,z=1)=>group('translate('+x+' '+y+')'+(a?' rotate('+a+')':'')+(z!==1?' scale('+z+')':''),draw)
const spin=(x,y,segments,draw)=>{for(let i=0;i<segments;i++)group('rotate('+n(360*i/segments)+' '+x+' '+y+')',()=>draw(i))}
function stud(x,y,r=4,paint='steel'){
  dot(x,y,r,paint,ink,1.8)
  line(x-r*.46,y+r*.38,x+r*.46,y-r*.38,ink,1.6)
}
function hub(x,y,r=17,tint='iron',light=ice){
  dot(x,y,r,'night',ink,4)
  dot(x,y,r*.75,tint,ink,2.8)
  dot(x,y,n(r*.45),light,ink,2.4)
  dot(n(x-r*.11),n(y-r*.16),n(r*.13),white)
}
function hose(d,w,tint=slate){
  l(d,ink,w+4.5)
  l(d,navy,w)
  l(d,tint,w*.42)
}
function rod(x,y,w,h,tip='iron'){
  box(x,y,w,h,'chrome',ink,3.5,4)
  for(let v of [y+2,y+h-13])box(x-3,v,w+6,11,tip,ink,2.7,3)
}
function gleam(x,y,r=6,col=white){
  at(x,y,()=>f('-10 0L-2-2 0-11 2-2 10 0 2 2 0 11-2 2',col),0,r/10)
}
function chip(x,y,r=1,a=0,hi=cream) {
  at(x,y,()=>{
    f('-8 4L-4-2 3-4 3-2 9-3 1 4 0 1-3 3',hi)
    f('-8 3L-4-3 3-5 3-3 9-4 1 2 0 0-3 2',rust)
    f('-3-3L3-5 3-3 0-1',navy)
  },a,r)
}
function grate(x,y,w,n,gap=8,col=black){
  box(x-4,y-4,w+8,n*gap+5,'night',ink,2.6,3)
  for(let i=0;i<n;i++){
    box(x,y+i*gap,w,gap*.6,col,null,0,1)
    line(x+2,y+i*gap+gap*.68,x+w-2,y+i*gap+gap*.68,slate,1.3)
  }
}
// Each boot rides on its own tracked bogie so losing balance never
// separates a foot from the hip as the ankle rotates in a knockout.
function bogie(x,y,w,h,rail,trim,count) {
  at(x,y,()=>{
    const r=h/2
    box(0,0,w,h,'night',ink,5,r)
    box(5,5,w-10,h-10,'iron',ink,3,r-5)
    box(9,9,w-18,h-18,black,ink,3,r-9)
    for(let j=0;j<count;j++){
      let xx=n(r+j*(w-2*r)/(count-1)),rr=n(r-11)
      dot(xx,r,rr,rail,ink,3)
      dot(xx,r,n(rr*.72),'night',ink,1.7)
      dot(xx,r,n(rr*.47),trim,ink,1.7)
      line(xx-3,r+2,xx+3,r-2,ink,1.9)
    }
    for(let u=13;u<w-21;u+=16){
      box(u,h-9,13,9,'iron',ink,2,2)
      line(u+3,h-5,u+10,h-5,slate,1.5)
    }
    for(let u of [6,w-7])line(u,r-7,u,r+6,navy,3)
  })
}
function waist(base,trim,lit){
  p('117 202H238L246 224 226 283 181 297 131 281 114 244','night',ink,5)
  for(let j=0;j<3;j++){
    const y=214+j*14
    p('123 '+y+'h111l-5 11h-95','iron',ink,2.8)
    line(148,y+5,222,y+5,lit,2.7)
  }
  p('115 238L158 252 212 244 239 249 232 276 195 290 166 292 122 277',base,ink,5)
  p('138 249L176 260 225 250 215 273 177 281 145 271',trim,ink,3.5)
  p('161 259H202L196 273 174 275',navy,ink,2)
  l('169 265H194',lit,3)
  stud(129,259)
  stud(225,263)
}
function neck(){
  box(154,89,75,62,'chrome',ink,5,8)
  for(let y of [101,117,133])box(146,y,89,11,'iron',ink,3,4)
}
function wrist(trim){
  at(231,233,()=>{
    box(-22,-21,38,45,'chrome',ink,5,8)
    box(-23,-24,12,52,trim,ink,3,3)
    box(5,-22,9,45,'iron',ink,3,3)
  },-18)
}

// TURNSTILE. A small railway official who has promoted himself to judge.
// Bottle-green enamel, brass buttons, paper streamers and a punch as big
// as the inspector. A crossed shield identifies a shot he can rebound.
function inspectorHead() {
  // Cylindrical lens case, segmented chin and the red glass under the peak.
  p('136 47L222 41 251 65 264 110 244 134 209 140 166 123 126 102 119 71','teal',ink,5.7)
  p('144 71L185 62 207 86 201 108 219 134 186 123 145 112','jade',ink,4)
  p('168 108L217 104 252 97 265 110 250 134 218 141 182 132','gold',ink,4)
  p('197 114L246 116 265 105 259 125 250 136 218 143 195 136','teal',ink,4.3)
  l('208 129L226 134 247 129',cream,2.7)
  for(let i=0;i<3;i++)line(213+i*12,118,215+i*12,126,ink,3)
  dot(153,84,24,'iron',ink,4.5)
  dot(153,84,16,'gold',ink,3.4)
  dot(153,84,9,navy,ink,2)
  for(let j=0;j<3;j++)line(147,80+j*4,159,80+j*4,honey,2)
  dot(224,82,44,'teal',ink,5)
  dot(224,82,39,'steel',ink,3.6)
  dot(224,82,33,'night',ink,4)
  dot(227,82,27,black)
  p('203 76Q226 89 254 62Q257 85 245 97Q224 111 207 90','lens','#aa143b',2)
  oval(233,83,7,12,'red',ink,2)
  dot(237,81,4,white)
  l('214 97Q228 108 244 94',signal,2.5)
  f('191 73L202 93 201 78 232 82 260 62 233 69',ink)
  stud(184,84,4,'gold')
  // Tall shako. The wing cut into the badge repeats the station pennants.
  p('117 54L112 23 162 8 216 7 256 23 247 53 217 62 152 64','jade',ink,5.6)
  p('113 30L119 16 162 8 217 7 252 17 260 29 246 25 194 18 149 23','gold',ink,4.3)
  l('124 18L166 11 207 11',cream,3.2)
  p('117 34L150 24 174 25 160 47 133 52','teal',ink,2.6)
  f('133 32L148 29 139 45 126 47','#87ebc2')
  p('120 49L158 39 239 32 258 45 249 59 188 55 143 69 123 64','night',ink,4.6)
  l('130 54L164 44 241 37',honey,4.3)
  p('167 56L226 42 257 44 283 55 270 65 239 63 227 69 196 67','teal',ink,5.2)
  l('189 57L226 48 257 50 273 56',cream,3.3)
  p('186 31L211 32 228 22 241 32 256 29 249 43 237 48 227 59 212 48 197 45','gold',ink,3.5)
  p('210 32L226 20 242 32 235 47 227 55 216 48',navy,ink,2.4)
  f('217 32L228 27 234 32 228 35 231 44 225 47 223 36',honey)
  for(let j=0;j<2;j++)line(191+6*j,35+5*j,208,36+5*j,cream,2)
  stud(139,59,4,'gold')
  gleam(244,22,6)
  chip(150,44,.61,5)
}
function ticket(x,y,z,angle,shade='paper'){
  at(x,y,()=>{
    p('0 0H49V13Q41 19 49 25V50Q41 56 49 62V76H0V62Q8 56 0 50V25Q8 19 0 13',shade,ink,3.6)
    l('9 9H39M9 67H39',brass,2.5)
    for(let j=0;j<5;j++)line(8+7*j,51,11+7*j,51,ink,2.1)
    for(let j=0;j<4;j++)dot(11+j*9,58,2.2,navy)
    dot(24,29,14,rust)
    path('13 29H19L23 19 28 27 37 29 30 32 27 41 23 36 17 40 19 33Z',cream)
  },angle,z)
}
function inspectorMotor(){
  // A ticker emerging from the two cylinders behind his shoulder.
  p('78 155L62 85 93 58 135 78 151 123 138 211 82 191','night',ink,6)
  hose('78 134Q31 96 43 65T83 65',8,honey)
  at(81,99,()=>{
    rod(-14,-56,31,106,'gold')
    box(-22,-57,45,29,'teal',ink,4,5)
    box(-25,-56,51,12,'gold',ink,3.6,3)
    l('-15-40H13','#87ffcc',3)
    for(let i=0;i<4;i++)box(-19,-25+i*12,42,7,'jade',ink,2.5,1.5)
  },-17)
  p('79 111L95 72H135L155 127 134 171 72 166','jade',ink,5)
  ticket(95,48,.69,-8)
  p('92 84L134 74 141 101 100 115','teal',ink,3.5)
  l('100 89L131 82',honey,3)
  neck()
  waist('jade','gold','#63ffec')
  p('95 148L124 109 168 122 208 140 248 119 270 155 262 198 235 236 161 240 103 202','teal',ink,5.5)
  p('118 114L167 113 202 139 247 126 264 139 255 169 200 180 151 163','jade',ink,5)
  p('149 119L193 135 201 168 173 150 163 155','gold',ink,3.2)
  p('247 124L260 137 242 163 218 172','gold',ink,3.4)
  l('162 126L187 138 192 147M245 135L234 154',cream,2.6)
  dot(209,177,30,'gold',ink,4)
  dot(209,177,23,'teal',ink,3)
  // Three turnstile bars arranged around their spindle.
  spin(209,177,3,()=>{
    p('204 166L209 158 214 165 212 177H206','gold',ink,1.7)
  })
  dot(209,177,6.7,'steel',ink,2.2)
  p('136 172L174 206 222 219 242 208 232 232 188 241 144 231','jade',ink,4)
  l('160 203L178 216 219 227',cold,2.6)
  for(let x of [163,175])stud(x,181,4,'gold')
  grate(121,187,21,4)
}
function inspectorBoot(){
  p('107 269L121 240 162 249 178 283 165 312 110 323 74 302','night',ink,5)
  at(123,272,()=>{
    rod(-20,0,19,78,'gold')
    rod(7,5,16,82,'teal')
  },29)
  hose('151 285Q172 300 126 352',8,honey)
  p('58 307L97 280 124 287 108 347 62 360 45 332','teal',ink,5)
  p('49 301L84 276 115 286 118 303 81 325 45 320','jade',ink,4.5)
  p('47 307L84 295 103 300 80 308 49 318','gold',ink,3)
  dot(145,286,25,'gold',ink,4.4)
  dot(145,286,18,'iron',ink,3)
  for(let j=-1;j<=1;j++)line(134,286+j*6,156,286+j*6,honey,2.7)
  bogie(42,337,144,53,'gold','steel',4)
  p('43 357L56 328 91 313 131 321 151 339 178 343 185 356 143 350 119 342 67 345','jade',ink,5)
  p('48 342L55 326 80 314 101 317 79 337','gold',ink,3.4)
  l('87 318L116 323 132 335','#98ffe1',2.5)
  hub(78,338,14,'teal',cream)
  stud(132,331,4,'gold')
}
function inspectorArm(){
  hose('87 145Q35 158 58 215L89 248',11,honey)
  p('64 157L134 133 159 183 127 260 79 254 64 224','night',ink,5)
  at(96,162,()=>{
    rod(-15,0,22,81,'gold')
    rod(13,3,13,66,'teal')
  },7)
  hose('132 175Q148 196 123 232',8,ice)
  // The broad handrail on top of a brass ticket dispenser.
  p('99 221L137 201 179 215 220 196 251 211 245 251 187 272 127 284 82 269 73 251','teal',ink,5.2)
  p('80 237L111 216 146 217 199 203 218 218 223 252 157 272 100 270','jade',ink,4.6)
  p('125 225L193 209 214 215 206 238 140 256 122 244','gold',ink,3.7)
  p('140 229L194 217 199 228 144 244','teal',ink,2)
  for(let j=0;j<4;j++)line(149+j*13,232-j*3,150+j*13,237-j*3,cream,2.5)
  l('138 261L204 244',navy,5)
  l('142 261L198 247',cold,2)
  hub(101,245,26,'gold',ice)
  wrist('gold')
  // A pressure clock ticks down on the pauldron.
  p('45 183L56 130 97 101 133 105 160 126 166 173 152 191 99 177 60 196','jade',ink,5.6)
  p('48 164L62 127 92 108 132 108 154 125 109 119 70 139 64 163','gold',ink,3.3)
  p('48 166L83 156 148 161 166 179 157 193 100 184 59 197 43 185','teal',ink,4)
  l('54 175L72 169 142 174 157 181','#5cffe5',3)
  dot(111,147,38,'gold',ink,4.5)
  dot(111,147,30,'night',ink,3.3)
  dot(111,147,24,'paper',ink,3)
  spin(111,147,8,()=>l('111 127V131',ink,2.6))
  l('100 142L111 148 120 135',ink,4)
  line(110,147,123,157,danger,2.7)
  dot(111,147,5,'gold',ink,2)
  l('112 122Q131 124 136 141',white,2.8)
  stud(58,184)
  stud(152,181)
  chip(88,113,.9,-24)
}
function inspectorClaw(){
  // One ticket caught between an offset punch and its slotted die.
  p('216 212L246 176 297 167 327 181 299 207 267 235 297 266 249 273 218 252','night',ink,5)
  p('249 229L280 237 332 218 348 228 337 248 287 271 259 267','gold',ink,4.5)
  p('271 246L316 229 347 225 325 244 292 255 269 256','iron',ink,3)
  l('302 240L323 233',black,5)
  // A bright ticket sticks out past the die with two punched holes.
  p('292 222L355 206 359 210 357 214 362 217 360 220 364 224 359 227 363 230 302 246','paper',ink,3.8)
  l('310 225L353 213M331 232L357 225',brass,1.8)
  for(let j=0;j<3;j++)dot(320+j*13,228-j*3,3.9,navy)
  p('256 241L284 252 336 236 351 235 330 265 283 280 249 267','jade',ink,4.7)
  p('289 260L337 244 323 258 291 271','gold',ink,2.7)
  l('276 272L284 275 309 268',cold,2)
  // L-shaped punch housing, carbide teeth and illuminated aperture.
  at(305,195,()=>{
    box(-4,0,13,31,'chrome',ink,3,3)
    box(15,0,13,24,'chrome',ink,3,2)
    box(-10,-5,45,18,'steel',ink,4,4)
    line(-2,5,29,5,cream,2)
  },-12)
  p('216 218L241 175 299 151 334 157 355 178 351 196 317 191 269 216 258 245 230 251','jade',ink,5.7)
  p('227 207L245 177 301 155 332 160 348 177 309 171 265 193 246 214','gold',ink,3.5)
  l('247 183L300 162 324 163',cream,3)
  p('261 190L288 181 314 176 326 184 272 205 258 224','teal',ink,3.3)
  for(let x of [270,284,298])dot(x,194-(x-270)*.39,4.6,black,'#59edbe',1.8)
  hub(244,229,23,'gold',ice)
  stud(334,176,4,'teal')
  chip(276,174,.69,-18)
}
function rebound(){
  p('48 4L87 16 91 55 77 75 48 92 19 75 5 56 9 16','gold',ink,5)
  p('48 10L82 21 84 53 72 70 48 84 24 70 12 53 14 21','red',ink,3)
  l('15 31L17 23 48 13 76 22',cream,2.7)
  p('20 30L30 20 48 36 66 20 76 30 59 47 76 63 65 72 48 57 31 72 20 63 38 47',yellow,ink,4)
  l('27 30L31 26 48 42 66 26',white,3.2)
  l('29 62L48 47 67 62',cream,2)
  for(let x of [13,83])stud(x,44,3.4)
  gleam(50,12,5)
}
make('lf0_head',inspectorHead)
make('lf0_motor',inspectorMotor)
make('lf0_leg',inspectorBoot)
make('lf0_arm',inspectorArm)
make('lf0_claw',inspectorClaw)
make('lf0_plate',rebound,96,96)

// BOXCAR. A runaway brake engine with a broad ox mask, two blast horns
// and a knuckle coupler where an ordinary machine would carry a fist.
const acid='#d4ff55',moss='#538322'
function brakeHead(){
  // Far horn sweeps forward. Its base is hidden behind the forehead.
  p('229 38L259 27 282 5Q287 48 252 70L230 62','gold',ink,5.7)
  f('246 43Q267 36 279 14Q275 37 254 54',cream)
  l('270 46L256 39',brass,3)
  p('116 69L151 32 184 22 233 26 263 41 279 69 268 107 225 133 159 118 127 109','coal',ink,6)
  // Split green running lights underneath an armored brow.
  p('155 47L183 33 258 37 274 54 281 83 274 102 213 116 182 106 160 86',black,ink,5)
  p('185 63L202 71 234 82 214 93 192 87',acid,'#68841d',2.5)
  f('193 68L224 80 206 82 196 78',white)
  p('252 75L270 51 270 76 258 86',acid,moss,2.2)
  l('197 95L213 101 229 93M267 86L274 80',moss,2)
  // Low-slung bull's brow with a white racing stripe.
  p('126 69L142 37 177 17 233 19 263 30 274 45 251 77 235 82 202 66 174 59 153 82','enamel',ink,5)
  p('149 38L173 19 233 19 254 29 232 42 190 38','ivory',ink,3.5)
  f('171 24L225 22 236 26 183 29',white)
  p('219 40L248 27 267 36 252 63 238 72 215 58','red',ink,3)
  l('224 43L242 37 253 34M243 65L252 54',honey,2.6)
  p('175 52L210 51 231 66 232 74 197 63','coal',ink,3.2)
  chip(198,49,.73,-11)
  // Paired blast horns flange out of the cheek. Hot brass tips and
  // painted rings make the outer silhouette readable against the tunnel.
  dot(149,72,35,'iron',ink,5)
  dot(149,72,27,'gold',ink,4)
  p('153 55Q118 44 96 7Q88 76 141 91L159 80','ivory',ink,5.6)
  p('97 6Q98 32 121 53L106 67Q88 45 97 6','gold',ink,3.2)
  f('105 30Q124 50 144 60L133 66Q107 50 105 30',white)
  l('119 55Q116 68 120 78',rust,3)
  p('147 50L161 56 166 76 155 90 139 91Q151 75 147 50','gold',ink,3.8)
  stud(157,67,4)
  // Steel muzzle with a high-contrast pair of air intakes and a tow eye.
  p('136 92L165 81 196 100 216 102 229 125 206 136 167 125 140 115','enamel',ink,4.5)
  f('144 96L161 87 187 103 174 102 157 96 145 103',cream)
  grate(160,105,29,2,7)
  p('199 102L228 85 261 81 282 95 285 115 272 129 233 133 209 124','iron',ink,5)
  p('212 101L228 89 260 85 278 96 264 102 233 105','steel',ink,2.8)
  p('219 107L237 107 241 119 224 117',black,ink,2.6)
  p('257 103L273 100 270 113 257 117',black,ink,2.6)
  l('223 112L232 113M261 110L268 107',acid,2.6)
  l('238 121C234 145 264 147 263 121',ink,13)
  l('238 121C234 145 264 147 263 121','gold',7)
  l('238 122Q236 132 243 137',cream,2.7)
}
function brakeMotor(){
  function exhaust(x,y,tall){
    at(x,y,()=>{
      const h=tall?134:104
      rod(-14,0,31,h,'iron')
      box(-20,-3,43,26,'coal',ink,4,5)
      box(-22,-5,47,12,'steel',ink,3,3)
      box(-17,14,38,7,acid,ink,2.6,2)
      box(-20,27,44,60,'enamel',ink,4,5)
      grate(-12,34,29,4,9)
      box(-18,73,40,10,'ivory',ink,3)
    },-20)
  }
  p('64 131L69 83 120 73 144 117 159 201 73 222','coal',ink,6)
  exhaust(55,70,false)
  exhaust(95,34,true)
  hose('77 159C48 169 41 133 43 119',8,danger)
  neck()
  waist('enamel','iron',acid)
  p('83 122L133 99 194 120 250 110 274 146 266 206 235 236 184 248 119 226 89 195','coal',ink,5.8)
  p('105 131L149 115 198 133 254 112 272 138 262 193 245 219 204 234 145 220 104 192','enamel',ink,5.2)
  p('129 112L155 109 212 139 261 113 269 136 213 165 152 145','ivory',ink,4.2)
  l('159 118L209 142 239 132',white,3.4)
  p('150 155L206 162 250 140 270 150 254 187 197 205 131 182','coal',ink,4.5)
  for(let j=0;j<3;j++)line(175+j*15,165+j*3,183+j*15,179+j*3,'#c34526',3)
  // An industrial flywheel behind the brake arm.
  dot(217,185,38,'steel',ink,4.5)
  dot(217,185,30,'night',ink,3.7)
  spin(217,185,6,()=>{
    p('213 164L225 160 222 178 214 182',acid,ink,2)
  })
  dot(217,185,13,'enamel',ink,3.6)
  dot(217,185,6,cream,ink,2)
  stud(261,152)
  stud(125,134)
}
function brakeBoot(){
  p('76 265L117 242 164 242 178 263 182 304 155 333 65 341 44 318','coal',ink,5.8)
  at(115,265,()=>{
    rod(-13,0,28,67,'gold')
    rod(23,0,21,71,'iron')
  },24)
  p('57 271L103 258 131 271 114 306 68 329 38 322 43 299','enamel',ink,4.8)
  p('41 292L88 275 124 274 115 288 66 305','ivory',ink,3)
  l('51 304L82 296',cream,3)
  p('127 271L159 259 179 274 175 310 129 319 118 295','iron',ink,4.6)
  hub(149,290,18,'enamel',acid)
  bogie(34,323,155,67,'steel','enamel',3)
  p('34 342L39 319 64 307 122 308 134 313 168 312 190 338 169 331 127 328 57 328','enamel',ink,5.2)
  p('86 307L140 310 161 318 122 320 79 319','ivory',ink,3)
  stud(62,319)
  chip(107,316,.69)
  line(54,336,160,336,'#6a6f80',3)
  for(let x of [67.5,111.5,155.5])dot(x,356.5,6,acid,ink,2.6)
}
function brakeArm(){
  // Coiled hoses around independently drawn lower brake pistons.
  hose('82 146Q18 158 42 210L81 252',13,danger)
  hose('146 145Q170 166 147 238',15,cream)
  p('59 147L103 126 147 152 149 212 134 241 68 254 44 218','coal',ink,5.5)
  at(68,158,()=>{
    rod(-14,0,28,91,'red')
    rod(21,2,30,89,'iron')
    rod(54,9,19,68,'red')
  },-4)
  p('40 173L48 123 79 103 126 100 153 115 173 162 162 193 128 203 52 191','enamel',ink,6)
  p('48 131L82 110 120 107 147 122 153 134 85 124 57 147','ivory',ink,3.8)
  l('56 128L82 112 119 109',white,3)
  p('41 153L68 132 130 131 161 151 166 182 135 197 48 187','coal',ink,4.3)
  p('35 158L57 142 76 150 75 179 59 194 35 181','enamel',ink,4)
  grate(45,156,16,3,8)
  // Four inset brake lights. The threat layer brightens these when hot.
  p('73 137L129 128 155 143 157 175 129 187 74 178','night',ink,4.2)
  for(let j=0;j<4;j++){
    const x=82+j*18
    p(x+' 148l11-2-5 24-12 2','copper',ink,3)
    line(x+2,151,x+6,150,honey,2)
  }
  l('80 176L126 182 150 172','#8fa6ab',2.5)
  stud(53,137);stud(151,135)
  // A double acting brake ram extends beyond the gear even after claw loss.
  p('62 224L101 204 141 206 216 189 244 200 251 254 211 277 110 289 65 267','night',ink,5.8)
  p('74 223L109 207 160 204 184 224 175 257 135 282 83 278 57 254','enamel',ink,5)
  p('84 224L121 214 153 218 145 235 109 257 76 253','ivory',ink,3.3)
  at(140,249,()=>{
    rod(-19,-28,41,95,'iron')
  },-103)
  p('115 223L146 198 180 194 204 201 173 219 164 234 145 240','enamel',ink,4.2)
  p('129 258L167 255 212 240 229 252 217 275 133 287 101 275','enamel',ink,4.5)
  p('151 265L198 254 209 264 153 277','ivory',ink,3)
  l('128 216L149 202 177 198',cream,2.8)
  for(let x of [148,164,180])line(x,220-(x-148)*.2,x+2,233-(x-148)*.2,ink,2.5)
  l('146 247L180 238 196 235',white,2.6)
  hub(95,244,31,'iron',acid)
  l('79 222Q105 205 120 236',white,3)
  wrist('red')
  chip(126,214,.69,21)
}
function brakeClaw(){
  // The paired buffers at the end of the ram are wrapped around a massive
  // forged steel knuckle. A gap between the hooks leaves the coupler legible.
  p('211 210L230 175 290 158 338 175 349 239 314 273 266 280 229 261','coal',ink,6)
  at(248,218,()=>{
    for(let y of [-34,12]){
      box(-24,y,95,22,'chrome',ink,4,5)
      for(let x of [-9,16,40])box(x,y-4,11,29,'iron',ink,3,3)
    }
    p('40-46H68L81-30 81 25 67 41H41', 'steel',ink,4.5)
  },-15)
  p('218 206L220 178 248 163 283 156 297 168 278 187 238 204 232 232','enamel',ink,5)
  p('216 244L246 251 279 230 311 224 301 261 282 275 248 275 225 265','enamel',ink,5.2)
  p('239 251L272 242 290 245 264 260 250 261','ivory',ink,3.4)
  p('238 176L270 161 283 162 272 174 233 192','ivory',ink,3.5)
  p('269 180L290 155 322 150 349 159 363 179 363 195 340 200 321 183 309 197 317 218 351 214 359 230 352 251 329 269 289 275 274 256 284 236 284 209','steel',ink,5.6)
  p('287 172L299 160 325 156 347 167 354 179 335 174 323 169 300 178','ivory',ink,2.8)
  p('308 199L322 186 338 201 321 205 329 215 315 224','night',ink,4)
  p('303 242L315 227 353 224 346 243 324 258 293 263','iron',ink,3.3)
  l('298 260L323 254 342 241',white,2.7)
  p('274 187L293 177 310 187 317 217 302 246 282 253 264 228','enamel',ink,4.3)
  l('277 191L292 182 302 189',cream,2)
  hub(291,212,16,'iron',acid)
  chip(329,235,.8,-20)
  stud(343,184)
  stud(313,247)
}
function brakeHot(){
  // Alpha is controlled by the cue. Even in grayscale the warning
  // triangle and impact chevrons distinguish a live ram from an idle one.
  p('74 140L128 131 153 143 154 174 128 184 74 176','red',ink,2)
  for(let j=0;j<4;j++){
    let x=82+j*18
    p(x+' 148l11-2-5 24-12 2',yellow,ink,2)
    line(x+1,152,x+4,151,white,3)
  }
  p('114 105L158 177 150 189 74 188 68 179',yellow,ink,5.2)
  p('114 118L149 180 79 179',black,ink,2.1)
  f('109 136H120L117 162H111',yellow)
  dot(114,171,4.6,yellow)
  l('82 178L114 121 146 178',danger,3)
  for(let j=0;j<3;j++){
    const x=130+24*j,y=220-j*5
    p(x+' '+y+'l16-4 17 13-10 19-16 4 10-19',yellow,ink,3)
    line(x+6,y+2,x+14,y,white,2.3)
  }
  dot(95,244,14,'lens',ink,3)
  dot(95,244,6,white)
}
make('lf1_head',brakeHead)
make('lf1_motor',brakeMotor)
make('lf1_leg',brakeBoot)
make('lf1_arm',brakeArm)
make('lf1_claw',brakeClaw)
make('lf1_ram',brakeHot)

// THE AUDITOR. An adding machine in a porcelain death mask and pinstripes.
// The wage coil and letterpress each own a tell in the local part frame.
// The seven payroll tags travel with the severed press, never the torso.
const violetLight='#d4b6ff',platinum='#dddde8',electric='#23e9ff'
function auditorHead(){
  // Black lacquer under the mask. Two red points of light stare through
  // small metal spectacles under a high porcelain widow's peak.
  p('130 59L151 25 213 14 249 32 270 59 265 88 251 117 238 138 206 130 172 119 135 101','velvet',ink,5.5)
  p('162 45L240 30 268 53 268 83 247 108 195 98 171 84',black,ink,4.3)
  // Offset temple hinge and spool guard.
  p('111 42L131 31 169 62 166 109 149 125 127 101 117 80','violet',ink,4.6)
  p('114 36L130 28 162 50 154 68 132 60','ivory',ink,4)
  dot(152,77,26,'gold',ink,4.3)
  dot(152,77,19,'night',ink,3)
  spin(152,77,6,()=>l('149 67L154 63 156 71',violetLight,3))
  dot(152,77,7,'ivory',ink,2)
  dot(152,77,3,black)
  // The angled edge of the mask runs all the way back to the feed roll.
  p('116 25L140 7 175 19 198 9 225 8 252 19 270 38 276 55 259 68 240 49 228 76 196 50 173 48 153 60 127 47','ivory',ink,5.9)
  p('120 25L140 8 174 21 199 10 225 9 251 21 236 32 198 30 177 42 154 29 137 33','velvet',ink,3.8)
  p('177 42L197 23 225 21 244 30 232 46 226 66 207 43','violet',ink,3.3)
  p('196 34L219 14 234 28 221 48 212 41','gold',ink,3.3)
  f('209 32L219 22 226 28 220 40',ink)
  l('124 29L150 45 175 42M234 37L247 23 263 38',white,3.3)
  // Two plain pin lights are intentionally smaller than the payroll coil.
  dot(202,75,20,'iron',ink,3.2)
  dot(202,75,15,black,honey,2.3)
  dot(202,75,8,'lens',ink,2.3)
  dot(204,74,3,white)
  oval(257,72,13,18,'night',ink,3.5)
  oval(257,72,10,14,black,honey,2.1)
  oval(255,72,5,8,signal)
  dot(256,70,2.4,white)
  l('222 70Q232 65 244 71',ink,7)
  l('222 69Q232 64 244 70',honey,2.6)
  // A long folded receipt becomes the beak of the cash drawer.
  p('169 84L184 89 201 107 219 99 230 77 250 88 258 104 247 124 237 140 216 134 196 116 168 107','ivory',ink,4.7)
  p('230 74L250 82 269 101 248 112 233 130 218 108','gold',ink,4)
  p('230 79L247 101 235 122 222 106','ivory',ink,2.6)
  f('232 85L239 101 235 114 231 103',white)
  p('175 90L188 96 204 110 212 128 185 114 173 105','velvet',ink,3.3)
  l('182 103L194 111M189 100L201 110',violetLight,2.3)
  l('235 140L245 129 251 117',black,4)
  gleam(217,22,6)
}
function auditorMotor(){
  // A paper ribbon snakes out of an adding machine strapped to his back.
  p('51 138L59 85 103 51 142 77 151 181 93 233 50 209','velvet',ink,6)
  p('84 112L89 70Q94 36 75 31Q57 24 30 50L57 41Q82 41 67 81L61 110','paper',ink,4.2)
  p('30 50Q52 22 77 31L104 24Q83 14 51 23L40 24 38 30 32 31','ivory',ink,3.3)
  for(let y of [44,51,58,65])line(74,y,87,y-3,brass,2)
  p('30 126L36 88 69 65 118 80 116 130 77 157 45 147','violet',ink,5.2)
  p('33 101L46 75 73 67 102 78 78 84 49 103','ivory',ink,3.3)
  dot(64,111,27,'iron',ink,4.3)
  dot(64,111,21,'ivory',ink,3)
  dot(64,111,14,'gold',ink,2.6)
  dot(64,111,7,'night',ink,2)
  l('69 104L75 101M56 120L52 123',ink,2)
  neck()
  waist('velvet','ivory',rose)
  p('80 133L145 103 196 118 243 103 259 127 271 191 237 241 174 246 111 211','velvet',ink,6)
  p('104 132L148 116 184 122 231 127 254 109 259 135 266 191 235 233 177 245 132 210','night',ink,4.5)
  for(let j=0;j<7;j++){
    const x=135+j*16
    line(x,144,x+7,218,'#635785',2)
  }
  p('111 116L144 92 173 120 197 156 212 197 174 171 172 151 147 154','ivory',ink,4)
  p('262 111L247 117 226 151 213 199 243 178 244 155 265 153','ivory',ink,4)
  p('190 136H235L220 162 222 199 208 215 196 190 206 159','violet',ink,3)
  p('184 145L194 134 211 143 237 133 237 153 218 159 209 151 190 159','gold',ink,3.2)
  dot(211,147,10,'red',ink,3.5)
  dot(208,144,3,white)
  // Pocket watch chain. One final cold light under the lapel.
  l('150 185Q190 242 242 190',ink,8)
  l('150 185Q190 242 242 190','gold',4)
  for(let j=0;j<7;j++){
    const t=j/6
    dot(n(150+92*t),n(184+102*t*(1-t)+5*t),3.4,'gold',ink,1.6)
  }
  hub(243,183,14,'gold',rose)
}
function auditorBoot(){
  p('76 273L122 239 162 243 177 282 162 319 136 331 75 316','velvet',ink,5.4)
  at(126,266,()=>{
    rod(-21,0,18,81,'gold')
    rod(3,0,26,82,'velvet')
  },29)
  p('62 340L44 318 73 285 112 285 117 299 97 334 71 354','violet',ink,4.7)
  p('53 324L50 309 77 281 114 285 96 302 73 304','ivory',ink,3.7)
  l('59 305L75 288 95 289',white,2.4)
  p('110 277L143 255 170 273 165 303 139 322 116 303','ivory',ink,4)
  p('123 283L143 263 159 278 151 301 137 309','velvet',ink,3.4)
  l('139 273L145 281 140 295',rose,3.6)
  bogie(42,344,143,45,'violet','gold',5)
  p('42 361L52 332 83 316 123 328 147 348 176 350 186 367 137 356 79 351 57 356','velvet',ink,5.2)
  p('54 335L83 315 117 323 147 345 136 354 103 349 84 345','ivory',ink,3.8)
  p('119 326L139 324 153 340 178 347 182 356 141 347','gold',ink,3.3)
  hub(89,340,15,'gold',rose)
  l('125 335L132 343',platinum,2.6)
}
function auditorArm(){
  // The screw above a cast platen reads as a vertical stamping machine.
  hose('77 152Q26 168 55 211L93 245',12,honey)
  p('46 153L89 108 143 109 169 154 146 239 87 252 55 217','velvet',ink,5)
  at(85,165,()=>{
    rod(-20,0,26,77,'gold')
    rod(16,0,31,68,'violet')
  },5)
  hose('141 155Q172 175 137 224',10,rose)
  p('33 142L51 113 93 104 133 106 163 129 168 185 155 205 69 204 36 185','violet',ink,5.5)
  p('45 169L53 122 82 114 144 114 158 141 155 191 129 197 71 196','iron',ink,4)
  box(67,124,77,64,black,ink,3.7,6)
  box(90,99,33,61,'chrome',ink,4,3)
  for(let y=102;y<151;y+=11)line(90,y+6,123,y,ink,3.3)
  p('35 143L54 112 79 103H139L160 120 169 142 151 151 137 125H75L59 150','ivory',ink,4.6)
  p('75 103L90 94H126L135 104 126 122H87','gold',ink,4.2)
  line(90,103,121,103,cream,3.2)
  for(let j=0;j<3;j++)line(98+10*j,109,96+10*j,116,ink,2.4)
  p('78 153L89 144H126L138 153 135 165H79','violet',ink,3.4)
  box(80,161,56,9,'steel',ink,2.3,1)
  box(69,185,76,12,'gold',ink,3,2)
  for(let x of [57,150]){
    box(x-6,140,12,48,'chrome',ink,3,3)
    stud(x,174,4)
  }
  // The forearm carries exactly seven separate tags, each still chained
  // to the punch by its punched eyelet.
  p('58 222L95 194 156 193 221 188 250 213 241 249 169 269 105 275 61 259','velvet',ink,5.8)
  p('57 216L89 196 139 201 151 210 219 195 240 216 182 242 93 250 56 236','ivory',ink,4.4)
  p('92 213L155 217 214 205 220 222 152 242 90 241','violet',ink,3.4)
  l('116 223L148 228 199 215',violetLight,3.5)
  hub(85,224,23,'gold',rose)
  wrist('ivory')
  for(let j=0;j<7;j++) {
    const x=72+21*j,y=250-(j>1?(j-1)*3:0)
    at(x,y,()=>{
      p('-8 3L0-5 9 2V25L3 32H-8','gold',ink,2.9)
      dot(0,5,3.4,ink)
      line(0,-5,0,4,ink,5)
      line(0,-5,0,3,cream,2.5)
      line(-3,13,4,13,brass,2.6)
      line(-3,19,1,19,brass,2.4)
    },[-9,6,-2,0,8,3,-8][j])
  }
}
function auditorClaw(){
  // Twin ceramic forks lift the exposed winding away from the torso.
  p('217 209L247 172 306 155 341 167 350 195 323 210 341 240 322 268 254 273 215 247','velvet',ink,5.6)
  at(300,216,()=>{
    box(-41,-39,71,78,'night',ink,3,5)
    for(let y=-34;y<=25;y+=10){
      box(-38,y,62,9,'yellow',ink,2.5,4)
      line(1,y+4,17,y+4,cream,1.5)
    }
    box(18,-39,14,78,'ivory',ink,3.2,6)
    box(25,-28,13,56,'gold',ink,3.2,5)
    line(30,-21,30,18,cream,2.7)
  },-11)
  p('211 234L219 195 241 171 306 149 333 153 357 168 360 188 339 181 318 167 274 187 239 235','ivory',ink,5.5)
  p('222 205L226 192 242 178 301 155 331 158 348 171 324 165 288 177 249 191','violet',ink,3.3)
  l('237 189L254 178 295 164',violetLight,2.7)
  p('220 238L246 238 274 256 316 252 343 229 358 222 357 249 335 271 291 283 249 271 224 256','ivory',ink,5.4)
  p('252 260L293 270 329 258 350 240 339 261 294 278','violet',ink,3.7)
  p('338 164L357 167 362 180 358 194 345 190 337 177','gold',ink,3.5)
  p('341 234L349 221 360 218 362 231 353 247 340 247','gold',ink,3.5)
  line(345,173,354,182,cold,3.4)
  line(348,240,355,226,cold,3.6)
  dot(271,217,50,'velvet',ink,5.3)
  dot(271,217,43,'steel',ink,3.6)
  dot(271,217,36,'night',ink,3.6)
  spin(271,217,10,()=>{
    p('267 188H276L274 203H269','gold',ink,2)
  })
  dot(271,217,22,'velvet',ink,3.2)
  p('276 201L257 219H268L265 233 286 213H275',cold,ink,2.1)
  for(let [x,y] of [[236,235],[303,192],[295,247]])stud(x,y,4)
}
function current(d){
  l(d,'#1166a5',9)
  l(d,electric,5.3)
  l(d,white,2.3)
}
function wageCoil(){
  // The burst-jam bolt is visible in silhouette even without the cyan.
  dot(271,217,46,'arc',ink,4)
  dot(271,217,38,navy,ink,3.5)
  dot(271,217,34,'teal',electric,2.4)
  p('281 182L243 221H266L258 250 300 207H278',yellow,ink,4)
  l('251 218L276 191 270 211 289 210',white,3.1)
  current('274 175L297 160 298 173 318 166 331 182 352 175')
  current('289 256L303 269 315 253 331 258 328 247 352 235')
  current('351 177L360 197 347 201 357 209 349 219 356 233')
  gleam(350,181,12)
  gleam(351,232,10)
  gleam(245,188,9)
  gleam(306,245,7)
}
function pressDown(){
  // A full-width glowing platen and vertical teeth contrast with the
  // circular coil on the other socket.
  p('54 138L88 111 129 111 158 136 151 184 137 201 72 201 53 182','velvet',ink,4.2)
  p('68 136L91 116 124 116 144 139 137 184H75','orchid',ink,3)
  p('83 122H127V144H142L105 181 69 144H83',yellow,ink,4)
  f('88 127H99V151H85L80 147H88',white)
  p('80 158L105 181 130 158 126 173 105 190 83 173',rose,ink,3)
  box(64,188,84,14,'orchid',ink,3,3)
  line(72,194,137,194,white,3.7)
  for(let x of [61,152]) {
    line(x,145,x,179,rose,4)
    gleam(x,184,8)
  }
  l('90 232L139 235 205 218',ink,10)
  l('90 232L139 235 205 218',rose,6)
  l('90 231L139 234 205 217',white,2)
}
make('lf2_head',auditorHead)
make('lf2_motor',auditorMotor)
make('lf2_leg',auditorBoot)
make('lf2_arm',auditorArm)
make('lf2_claw',auditorClaw)
make('lf2_siphon',wageCoil)
make('lf2_press',pressDown)
