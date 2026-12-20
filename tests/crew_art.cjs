// Return manifests. Six Iron Valley crew portraits and seven clock-in seals.
// Run node tests/crew_art.cjs from the project root. No fonts or art inputs.
// Portraits are 256 square. Seal cells are 88 square, unlit row above lit.
// The six registered after-rescue expressions use 256 pixel cells, three across.
'use strict'
const fs=require('node:fs')
const ink='#08142b',navy='#152541',iron='#3f5475',coal='#222e4d'
const chalk='#fffde5',white='#f6fff8',aqua='#5bfff3',amber='#ffb82b',red='#ed303f'
let svg=''
function start(w=256,h=w){
  svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n<defs>\n'
  grad('tin','#f3fff1','#95c2d0','#556983','#293d5e')
  grad('steel','#91abc1','#506583','#233352','#16243d')
  grad('graphite','#27395a','#111c38','#22355a')
  grad('chrome','#fffef0','#daeacd','#729bb1','#425372')
  grad('brass','#fff89b','#ffd852','#ff982a','#b54923')
  grad('copper','#ffdb80','#ff913e','#b14325','#702337')
  grad('safety','#ffd076','#ff6034','#cb1f39','#671741')
  grad('cyan','#f0ffff','#9fffff','#29e8ef','#208acb')
  grad('visor','#3a5a79','#0c2342','#08142d','#1d425b')
  grad('aqua','#7ffffa','#20baeb','#1282c6','#24378d')
  grad('sun','#fffefa','#fff26f','#ffbb22','#fe6729')
  grad('ivory','#fffdec','#f5edce','#aaaeb7','#646589')
}
function grad(id,...colors){
  const stops=colors.map((col,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+col+'"/>')
  svg+='<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+stops.join('')+'</linearGradient>\n'
}
function draw(){svg+='</defs><g stroke-linecap="round" stroke-linejoin="round">\n'}
function finish(key){
  fs.writeFileSync('CutForParts/art/'+key+'.svg',svg+'</g></svg>\n')
}
const color=f=>!f?'none':f[0]==='#'?f:'url(#'+f+')'
function path(d,f,s,w=3,a=1){
  svg+='<path d="M'+d+'" fill="'+color(f)+'"'+(s?' stroke="'+color(s)+'" stroke-width="'+w+'"':'')+(a<1?' opacity="'+a+'"':'')+'/>\n'
}
const p=(d,f,s=ink,w=4)=>path(d+'Z',f,s,w)
const fill=(d,f,a=1)=>path(d+'Z',f,null,0,a)
const l=(d,s=ink,w=3,a=1)=>path(d,null,s,w,a)
const oval=(x,y,r,t,...style)=>path((x-r)+' '+y+'a'+r+' '+t+' 0 1 0 '+(2*r)+' 0a'+r+' '+t+' 0 1 0 '+(-2*r)+' 0Z',...style)
const dot=(x,y,r,...style)=>oval(x,y,r,r,...style)
function at(t,draw){
  svg+='<g transform="'+t+'">\n'
  draw()
  svg+='</g>\n'
}
function pose(x,y,z,r,draw){at('translate('+x+' '+y+') rotate('+r+') scale('+z+')',draw)}
function pair(draw){draw(false);at('translate(256 0) scale(-1 1)',()=>draw(true))}
function screw(x,y,z=1,r=0){
  pose(x,y,z,r,()=>{
    dot(0,0,5.2,'tin',ink,2.1)
    l('-2.6 2L2.6-2',ink,2)
    dot(-1.4,-3,1,white)
  })
}
function pipe(d,w=9,f='#6886a1',s=coal){
  l(d,ink,w+6)
  l(d,s,w)
  l(d,f,w*.4)
}
function trim(d,c,w=3){
  l(d,ink,w+4.5)
  l(d,c,w)
}
function wear(x,y,z=1,r=0){
  pose(x,y,z,r,()=>{
    fill('-9 1L-4-3 -2-2 2-5 11-4 2-1 5 1 -3 1 -8 5','#66363a')
    fill('-5 1L-2-2 4-3 0 0 -2 0','#96acb5')
    l('-6 4L-3 2 3 2','#ffec99',1.25)
  })
}
function spark(x,y,z=1,a=0){
  pose(x,y,z,a,()=>fill('-9 0L-2-2 0-12 2-2 9 0 2 2 0 12 -2 2',white))
}
// Preserved reflections make these lenses read as glass even at 48 px.
function lens(x,y,z=1,r=0,dx=0,dy=0,tint='aqua',edge=aqua){
  pose(x,y,z,r,()=>{
    dot(0,0,25,'steel',ink,4)
    dot(0,0,20,tint,ink,3)
    dot(dx,dy,13,ink)
    l('-15 8Q-8 23 10 13',edge,2.6)
    dot(-7+dx,-8+dy,5.8,chalk)
    dot(8+dx,7+dy,2.9,edge)
    l('-18-9Q-12-22 3-21',white,2.4)
  })
}
function ray(x,y,z=1,r=0,col='#ffef49'){
  pose(x,y,z,r,()=>{
    trim('0 0h15',col,4)
    trim('3-11l8-4',col,3)
    trim('3 11l8 4',col,3)
  })
}

// Lamp Gang. A railway lantern's sprung wire handle survives as Nell's crest.
function nell(){
  start()
  grad('citron','#fffda1','#fff137','#ffd514','#e58b18')
  grad('lens','#fffef5','#fff198','#ffd536','#ff7717')
  grad('brim','#a3532a','#ea7f16','#ffcd1a','#fff881')
  draw()
  // Signal flag, rain cape and crossing keeper's whistle.
  pipe('189 206L230 130',6,'#e5efde')
  p('215 152L223 132 234 132 246 146 237 148 241 159 226 155','safety',ink,3.8)
  l('224 137L232 143 229 151',white,3.8)
  p('26 186L75 165 174 163 221 186 246 214 228 235 167 249H85L28 236 9 217','citron',ink,6)
  fill('12 218L32 192 52 184 32 207 21 223',chalk)
  fill('176 170L213 187 237 211 207 200 175 186','#e18119')
  p('34 229L53 194 76 191 129 204 187 188 221 221 199 242 152 251H88L47 242','graphite',ink,5)
  p('17 208L34 194 59 184 51 204 23 227 12 219','chrome',ink,3.2)
  p('185 184L211 185 237 205 226 217 210 204 195 200','chrome',ink,3.2)
  p('14 227L29 232 38 222 48 228 43 240 28 238','brass',ink,3.5)
  screw(32,233,.74)
  p('220 218L234 223 226 236 205 241 201 230','brass',ink,3.5)
  screw(220,230,.78)
  p('46 172L92 174 166 171 212 180 192 204 126 232 83 215 60 212 39 191','safety',ink,5)
  fill('50 186L116 203 193 181 181 201 123 218 76 201','#fb5424')
  l('49 187L80 204 115 211 181 194','#ffbd51',3.6)
  p('175 194L200 188 213 198 197 211 219 226 214 238 176 226 169 205','safety',ink,4)
  l('179 210L191 214 207 231','#ff9f43',3.4)
  p('176 197L191 194 197 206 190 216 174 212','brass',ink,3.2)
  p('48 207L62 214 78 227 102 234 104 249 71 246 49 235','steel',ink,3.6)
  p('172 213L190 225 163 247 135 249 125 237','steel',ink,3.6)
  l('62 225L77 236 94 240M181 226L154 241H141',aqua,2.5)
  p('94 217L115 216 125 228 143 225 146 235 127 239 119 245 104 243 95 234','brass',ink,3.5)
  dot(110,231,6,navy,ink,1.7)
  l('102 222H113',chalk,2)
  wear(226,189,.55,31)
  at('translate(0 2.5) rotate(-5 119 115)',()=>{
    // Handle and chimney.
    pipe('56 95L40 55 65 21 111 12 162 12 196 30 210 78',9,'#9fc2c1',iron)
    l('54 33L65 20 83 17',white,2.4)
    p('82 19L88 8 150 7 159 12 154 22 92 25','graphite',ink,4.6)
    for(let i=0;i<6;i++)l((95+i*9)+' 12v7',iron,3)
    p('67 63L82 44H161L184 71','graphite',ink,4.5)
    p('81 48L86 34 98 29H135L153 36 161 51 136 62H95','citron',ink,4.5)
    p('94 40L94 32 101 25H133L141 31V42L132 47H103','lens',ink,3.5)
    fill('101 33L105 29H129L125 34H102',chalk)
    l('102 28L106 44M130 28L127 44',ink,2.3)
    spark(114,34,.53)
    l('92 44H100M138 45H149',ink,3.5)
    // Rear signal lamps and steel damper.
    p('186 90L205 73 220 91 224 141 211 158H183','steel',ink,5)
    p('203 91L215 95 220 129 212 145 201 147','graphite',ink,3)
    dot(210,107,8,'safety',ink,2.6)
    dot(209,105,3.5,chalk)
    dot(212,131,7,'cyan',ink,2.8)
    l('207 130L213 129',white,2.5)
    p('45 84L30 96 26 135 39 150H56','steel',ink,4.8)
    p('44 95L55 69 161 66 197 86 204 125 198 162 163 184 111 197 64 185 40 160 35 122','citron',ink,5.5)
    // Amber fresnel panels flank the broad indigo mask.
    p('39 92L64 84 83 115 70 161 46 158Q28 133 39 92','lens',ink,3.5)
    p('153 81L193 82 199 111 197 148 180 166 146 155','lens',ink,3.7)
    fill('175 98L191 89 194 142 184 155 181 121',chalk)
    for(let [x,y] of [[40,109],[39,120],[40,132],[43,144]]){
      l(x+' '+y+'l13 3M173 '+(y+3)+'l21-5','#e68125',2.6)
    }
    p('65 74L139 68 177 87 183 127 173 158 148 177 97 182 65 169 46 142 46 104','steel',ink,5.4)
    p('69 81L137 76 169 91 174 126 165 153 142 168 97 173 68 160 54 138 54 105','visor',ink,3.9)
    fill('55 124L57 104 79 90 118 85 94 107','#5e869b',.55)
    // A pair of worried searchlights under a lifted brow.
    lens(79,127,.77,0,-2,1)
    lens(137,125,1.05,0,-4,2)
    trim('59 107Q75 105 89 96',chalk,4.7)
    trim('121 94Q135 101 157 100',chalk,4.7)
    l('99 155Q107 150 116 155',aqua,3.8)
    l('72 150L78 153M148 151L155 148',amber,3)
    p('52 155L75 173 111 180 163 169 184 155 198 157 194 170 160 188 110 197 67 187 43 170 40 158','citron',ink,4.7)
    l('49 161L73 179 110 187 154 179',chalk,3)
    p('94 182L122 184 133 181 122 194H103',navy,ink,2.8)
    l('103 188H119',aqua,2.2)
    screw(58,173,.73)
    screw(178,171,.83)
    // Ridged top cap and bent visor.
    p('36 82L52 62 91 49 145 47 183 59 206 82 177 100 126 91 76 96 45 100','citron',ink,5.5)
    fill('44 79L58 64 94 52 140 50 153 55 80 63 69 74',chalk)
    fill('145 53L174 63 199 79 181 79 164 68','#ea8821')
    p('46 76L91 70 149 70 191 77 207 91 184 101 145 93 91 90 52 99 25 98 27 88','brim',ink,4.8)
    l('34 89L60 83 106 78 161 83',chalk,3.4)
    p('78 58L107 53 140 57 135 82 109 94 84 86','brass',ink,4)
    p('88 63L107 60 131 63 127 77 109 86 92 80',navy,ink,2.8)
    fill('98 72L104 69 109 62 114 69 122 72 114 75 109 82 104 75',chalk)
    wear(174,72,.72,26)
    screw(188,88,.83)
    screw(45,89,.69)
    spark(162,106,.61)
  })
  ray(27,94,.78,174)
  ray(230,75,.89,-15)
  finish('crew0')
}
nell()

// Pump Dogs. Rill's diving bell and muzzle share one flooded air intake.
function rill(){
  start()
  grad('cobalt','#a9fff4','#34cdff','#1380ec','#293bb6','#291e6b')
  grad('marine','#42a4fa','#1950b8','#232463','#121e44')
  grad('rubber','#54709c','#243761','#0f193a')
  grad('tongue','#8f2849','#fa4c55','#ff8264')
  draw()
  // Halyard hose and pressure bottle on the right.
  p('186 127L201 116H218L228 126 235 198 209 222 189 208','steel',ink,5)
  p('207 143L230 138 234 177 215 182','brass',ink,3.5)
  pipe('76 185C13 118-10 201 39 220L69 218',13,'#599ecd','#183760')
  l('14 178L25 181M15 194L28 191M21 208L33 201',ink,3)
  p('38 199L64 171H196L227 185 247 214 226 234 171 249H107L60 241 35 221','marine',ink,6)
  p('46 200L88 196 148 221 186 183 229 194 239 218 195 242 183 247 112 250 64 239','graphite',ink,4.8)
  p('30 203L64 177 100 199 91 224 62 241 36 228','cobalt',ink,4)
  fill('34 204L62 182 73 189 56 192 38 211',white)
  p('229 188L246 203 247 219 227 233 209 226 207 204','cobalt',ink,4)
  fill('228 194L241 205 243 217 234 208 222 204',white)
  l('41 219L53 228 66 222M217 220L230 223 239 214',aqua,3.2)
  screw(52,211,.9)
  screw(231,212,.81)
  // Rescue float. Its diagonal tape helps distinguish the blue suit.
  p('55 184L72 169 117 162 188 166 225 184 218 212 186 235 140 244 87 229 57 209','safety',ink,5.4)
  p('76 175L109 168 118 202 103 231 81 224 67 211 81 199','ivory',ink,3.8)
  p('195 171L217 180 223 188 205 221 185 232 173 203','ivory',ink,3.8)
  l('68 192L91 201 133 214 179 211 205 194',chalk,4)
  p('103 206L118 183 146 188 166 197 177 217 168 245 133 250 111 239','graphite',ink,4)
  dot(141,227,21,'brass',ink,4)
  dot(141,227,15,'marine',ink,2.7)
  dot(141,219,3,null,chalk,2.1)
  l('141 222V237M135 225H147M131 230Q142 243 151 230',chalk,3)
  wear(84,237,.58,20)
  at('rotate(4 146 124)',()=>{
    // Drooping left ear is a hinged flood cover. The far one sticks up.
    p('177 66L187 29 207 13 223 13 226 32 218 72 208 92','marine',ink,5.6)
    p('194 49L213 22 218 23 212 64 202 69','rubber',ink,3)
    l('196 53L208 36 205 58','#6cb4ee',2.5)
    screw(214,25,.72)
    p('46 76Q73 17 148 24L193 40Q224 62 226 114L207 157 148 190 87 172 37 131','cobalt',ink,6.1)
    fill('60 68Q87 25 154 29L181 37Q114 26 86 66','#d7fff6')
    p('51 77L65 54 93 38 116 42 93 63 80 88','marine',ink,3.4)
    fill('68 55L92 40 107 43 79 55',aqua)
    // A hand wheel in place of the crown valve.
    p('118 54L121 22H150L154 50','tin',ink,4)
    l('124 31H146M123 39H147',ink,2.4)
    p('101 22L107 13 162 12 172 20 167 29 108 30','safety',ink,4)
    fill('110 16H154L148 20H107',chalk)
    l('122 22V27M152 21V26',ink,2.6)
    dot(136,21,6,'brass',ink,2.6)
    l('130 21H142',chalk,1.7)
    // Twin shell over a huge circular porthole.
    p('64 85L91 53 141 41 192 46 220 64 234 99 232 138 207 172 168 193 118 196 77 175 54 139','brass',ink,5.3)
    p('85 80L108 60 145 51 187 55 213 72 226 100 224 137 202 163 165 183 127 184 92 164 72 135','marine',ink,4)
    p('92 87Q111 54 164 59Q218 60 221 112Q220 162 163 175Q113 190 86 147Q72 119 92 87','visor',ink,3.8)
    fill('90 103Q106 60 169 62L144 68 111 92','#3c6b93')
    l('96 88Q114 64 146 62','#97d4e6',2.8)
    l('203 77Q220 97 218 122','#5da0dc',2.5)
    for(let [x,y] of [[105,54],[174,49],[218,73],[229,122],[93,174]])screw(x,y,.72)
    // Golden eyes and bright folds under the rubber muzzle.
    lens(129,112,1.12,0,3,-1,'sun','#ffcf4d')
    lens(198,105,.78,0,3,-1,'sun','#ffce45')
    trim('102 90Q115 76 135 75',aqua,5.8)
    trim('190 74L205 83',aqua,5.4)
    p('118 155L189 138 215 158 190 194 165 210 134 196','cobalt',ink,4.7)
    p('129 162L207 152 187 185 155 195 143 181',ink,ink,3)
    p('142 168L158 171 151 186',chalk,ink,2.8)
    p('169 169Q192 166 191 180L185 196Q177 213 164 202Q156 196 164 184','tongue',ink,3.7)
    l('179 180L173 192','#9c2443',2.6)
    p('114 155Q120 134 149 139L166 126Q179 118 192 127Q215 127 218 144L220 156 209 168 186 166 176 160 165 170 138 176 120 169','ivory',ink,4.6)
    fill('120 158Q126 140 149 142L151 149 135 150 126 161',chalk)
    p('150 132L158 119 188 116 202 124 198 140 178 154 160 148','rubber',ink,4.8)
    fill('157 129L162 122 187 120 196 125 188 127 164 132','#9dc6e0')
    l('165 139L169 141M186 138L190 135',ink,4.5)
    l('177 152L176 161',ink,3.5)
    dot(136,155,2.5,iron)
    dot(147,152,2.5,iron)
    dot(144,161,2.5,iron)
    dot(205,154,2.2,iron)
    dot(199,148,2.2,iron)
    // Pump ear. The hinge doubles as the pressure relief valve.
    p('52 62L84 66 99 86 89 130 72 167 48 185 27 172 25 135 33 91','cobalt',ink,5.5)
    fill('31 161L34 125 40 103 49 112 63 163 47 178','#1148a0')
    p('38 111L62 120 84 113 75 148 59 164 44 160','marine',ink,3.7)
    l('46 123L70 133M46 135L65 143M47 146L58 151',aqua,3.2)
    dot(66,91,27,'steel',ink,4.6)
    dot(66,91,20,'brass',ink,3.3)
    dot(66,91,14,'marine',ink,2.9)
    fill('66 79Q84 92 66 102Q50 95 66 79',aqua)
    l('61 93L64 97',chalk,2.1)
    screw(41,165,.77)
    wear(79,59,.64,-35)
    p('41 173Q57 191 41 197Q26 191 41 173','cyan',ink,3)
    dot(38,187,2.8,white)
  })
  finish('crew1')
}
rill()

// Kiln Hands. Cooling ribs, split ceramic respirator and a pair of spouts.
function iggy(){
  start()
  grad('ember','#ffe17a','#ff942f','#f04a16','#a8221c','#56102a')
  grad('kiln','#ffac5a','#bd391b','#741c22','#3f1830')
  grad('heat','#fef9cf','#ffed54','#ff9331','#ff4c20')
  grad('leather','#bd5736','#6b302c','#3e2332')
  grad('shield','#59263b','#13172d','#4c1d2c')
  draw()
  // Tinted refractory pads over a crisscross leather apron.
  p('18 194L50 165 108 160 196 158 231 176 246 223 193 245 151 250H85L37 236 8 214','graphite',ink,6)
  p('22 185L55 158 89 173 63 220 32 236 9 217','ember',ink,5)
  fill('19 197L26 185 53 163 68 175 43 175',chalk)
  p('10 209L41 186 70 184 58 207 24 229 8 218','steel',ink,3.7)
  l('17 215L36 201M26 221L50 203',amber,3.5)
  p('160 181L202 155 231 168 247 203 236 225 207 238 177 221','ember',ink,5.2)
  fill('192 167L203 162 226 172 240 202 230 194 221 177',chalk)
  p('187 192L215 179 244 199 249 218 226 232 203 212','steel',ink,4)
  p('207 213L223 197 247 205 247 220 225 235 204 228','kiln',ink,3.5)
  l('224 206L234 212 215 223M211 196L225 190',amber,3.4)
  screw(232,218,.76)
  p('69 167L104 171 188 173 205 206 180 243 130 251 79 248 49 224','leather',ink,5)
  p('63 196L141 206 177 183 194 199 111 241 89 248 55 232','kiln',ink,4.2)
  p('66 179L79 186 185 229 168 245 68 207 52 193','leather',ink,4)
  l('77 192L163 229M67 226L90 218M158 205L177 194','#ffd282',2.5)
  p('101 198L130 203 143 217 133 238 111 244 90 234 86 215','brass',ink,3.8)
  p('104 206L124 209 134 219 127 233 113 236 98 230 94 216','kiln',ink,2.5)
  fill('100 218H128L121 225 117 226 118 230H104L108 226',chalk)
  screw(60,182,.8)
  // The foundry pilot light keeps burning even when the mask is shut.
  p('103 61Q78 53 82 22L98 33Q105 15 128 6L137 28 159 13Q157 29 174 40L190 33 172 62','ember',ink,5)
  fill('112 54L101 41 116 43 125 21 137 44 151 35 148 52','heat')
  fill('123 55L126 34 137 51',chalk)
  p('185 34L201 27 220 31 227 55 223 123 197 145 181 118','steel',ink,5)
  p('193 21L223 24 228 37 217 47 189 41 186 30','copper',ink,4.4)
  p('190 24L196 16 219 18 226 27 219 32 194 30','graphite',ink,4)
  l('199 23L216 25',amber,3.4)
  l('211 54L225 56M211 65L223 68M212 76L222 79',ink,3.6)
  p('23 56L30 38 50 37 61 49 57 115 27 129','steel',ink,4.8)
  p('23 37L52 32 61 42 56 49 24 53 19 46','copper',ink,4)
  l('30 42L51 39',amber,3)
  // Broad rolling shield. The lamp sits deep in a copper-banded slit.
  p('43 70L73 47 129 39 178 47 204 69 209 122 193 155 166 177 130 189 73 178 41 146 29 111','ember',ink,6.3)
  p('55 53L91 41 169 45 196 57 200 80 169 84 126 67 56 74','kiln',ink,4)
  fill('63 54L94 44 162 48 182 54 146 54 124 51 79 58',amber)
  for(let i=0;i<4;i++)l((106+i*14)+' 45l-3 10',ink,4)
  p('42 70L69 57 139 55 182 72 182 138 143 170 77 179 36 136','ember',ink,5.2)
  fill('49 73L68 61 135 59 150 65 68 70 44 84',chalk)
  p('29 74L77 67 140 68 173 79 162 134 124 154 57 145 33 123','graphite',ink,5.2)
  p('37 82L78 76 137 77 157 85 151 125 119 141 61 135 41 118','shield',ink,3.6)
  p('43 92L86 97 138 84 149 88 145 112 93 129 51 121 43 109','#9d2b24',ink,3)
  // Backlit bars within a single glass opening. A chipped divider leaves a scar.
  p('46 96L91 104 145 89 141 108 94 122 54 116','heat',ink,3)
  fill('51 100L89 107 138 95 133 102 91 115 55 110',chalk)
  l('75 102L79 120M105 101L101 121M121 97L118 113',ink,4)
  l('44 89L87 96 142 81','#ff8a31',2.7)
  p('26 72L63 61 138 62 175 78 151 86 139 81 92 96 43 85 24 86','copper',ink,4.2)
  fill('35 73L65 65H127L90 70 66 70 40 77',chalk)
  p('89 61L107 67 103 80 93 88 79 79 74 66','graphite',ink,3.3)
  fill('83 71L88 74 93 64 99 76 92 81',amber)
  // Ear-mounted damper wheel, with a ruined outer rib.
  p('164 80L190 69 218 88 223 132 196 165 170 148','kiln',ink,5)
  p('181 83L203 78 223 99 226 131 200 157 179 151','steel',ink,4)
  dot(202,116,25,'copper',ink,4)
  dot(202,116,18,'graphite',ink,3.2)
  for(let i=0;i<5;i++)at('rotate('+i*72+' 202 116)',()=>fill('201 112L194 104Q198 98 204 101L204 112','ember'))
  dot(202,116,6,'brass',ink,2.2)
  // The ceramic jaw carries a bright molten fracture, with a darker hairline above it.
  p('38 119L56 131 92 138 140 123 166 106 182 134 173 169 139 192 87 204 58 191 38 164','ivory',ink,5.5)
  fill('43 128L58 135 90 142 139 127 156 118 146 135 94 151 50 142',chalk)
  fill('130 144L167 122 176 137 165 165 141 184 99 197 127 172','#87899e')
  p('49 146L80 157 128 146 132 168 89 186 56 174',navy,ink,3.8)
  for(let i=0;i<4;i++)l((63+18*i)+' '+(155+Math.min(i,3-i)*4)+'l3 14',i%2?'#ffb23c':'#fb5d25',5)
  l('84 155L90 185',ink,2.5)
  p('145 126L156 140 142 149 149 164 127 187 135 163 132 148 145 140 137 132','ember',ink,3.2)
  l('143 130L151 140 137 151 142 165 131 180',amber,2.2)
  l('148 162L166 155 161 147 171 139M138 175L129 176',ink,2.2)
  p('144 118L163 87 178 90 173 123 157 135','copper',ink,3.3)
  screw(164,113,.86)
  screw(59,139,.66)
  screw(79,190,.7)
  wear(143,67,.66,19)
  wear(191,65,.73,35)
  wear(218,175,.75,25)
  spark(50,104,.69)
  finish('crew2')
}
iggy()

// Night Riveters. Dot taps out a distress call with the spring hammer.
function dotty(){
  start()
  grad('purple','#ebb6ff','#bb63f9','#7437da','#382383','#181843')
  grad('midnight','#7977b1','#493876','#1e2251','#101b3e')
  grad('silk','#ffbde6','#ff6099','#d62c85','#672371')
  grad('amethyst','#6237b9','#4a227d','#211538')
  grad('scope','#eca7ff','#e753dc','#aa3ad2','#63259e')
  draw()
  // Tucked harness, reflective shawl and a tool roll around the chest.
  pipe('72 162C35 146 22 156 29 206',10,'#f1a45d','#7f3a48')
  pipe('65 170C50 152 34 159 42 205',8,'#84dfe5','#2f5375')
  p('32 184L83 158 184 159 221 183 246 215 223 235 166 251H84L33 236 11 212','midnight',ink,5.7)
  p('19 183L50 168 77 175 92 208 50 230 13 223 8 202','purple',ink,4.8)
  fill('14 200L23 185 51 172 64 175 37 185',white)
  p('18 199L56 184 78 200 61 214 25 223 13 215','steel',ink,3.4)
  for(let i=0;i<3;i++)pose(29+i*13,207-i*5,1,-23,()=>{
    p('-4-7H4V9H-4','tin',ink,2.5)
    oval(0,-6,5.7,3.8,'brass',ink,2.2)
  })
  p('190 180L215 174 233 186 244 207 239 218 213 225 196 213','purple',ink,4.4)
  fill('211 182L230 188 238 203 217 190',white)
  l('212 205L227 200M216 214L234 208',aqua,3.2)
  p('58 196L117 170 167 168 213 205 206 233 168 244 130 251 84 243 48 226','graphite',ink,5)
  p('53 209L66 198 108 211 128 229 154 207 184 205 204 221 187 239 149 248 124 249 79 238','purple',ink,3.9)
  p('57 193L123 220 195 179 207 203 149 230 119 240 62 216','silk',ink,4.8)
  fill('69 210L117 221 185 196 142 222 123 227','#ffbfe1')
  p('39 184L73 177 106 198 151 202 197 174 218 189 194 208 144 224 89 210','silk',ink,4.2)
  l('69 193L100 206 143 213 177 205',chalk,2.6)
  p('101 213L122 200 147 217 142 233 128 242 108 236','brass',ink,3.6)
  p('108 217L122 208 138 218 134 229 128 234 114 229','midnight',ink,2)
  fill('115 218L122 217 126 212 127 219 134 222 128 224 126 231 122 224',white)
  screw(89,231,.73)
  screw(175,231,.73)
  // A jointed braid of rivets with a spring hammer on the loose end.
  pipe('94 84Q55 49 34 78Q6 109 25 143',9,'#d69275','#733958')
  pipe('96 79Q56 38 29 67Q9 85 12 114',6,'#fdb86b','#8a3e42')
  at('translate(-6 0) rotate(-5 43 99)',()=>{
    p('31 45L45 35 60 44 61 112 51 128 33 127 26 116','tin',ink,4.1)
    p('28 53L36 47 56 48 61 96 28 97','purple',ink,3.7)
    for(let i=0;i<3;i++)l('36 '+(64+i*8)+'h16',ink,3)
    p('31 93H60V105H31','brass',ink,3.5)
    p('34 105H56V120L65 126 58 142H31L23 127 34 120','steel',ink,3.3)
    p('27 134H62L66 140 60 147H29L23 140','copper',ink,3.2)
    l('32 139H53',chalk,1.8)
  })
  l('40 151L44 168M32 153V165M51 150L60 161',amber,3.2)
  at('translate(0 4.5) rotate(7 147 110)',()=>{
    p('55 99Q51 46 107 34L154 27 192 40 219 74 223 138 189 178 133 196 86 172 60 143','midnight',ink,6)
    p('62 73Q77 25 142 23Q197 25 222 69L216 105 89 105','purple',ink,5)
    fill('74 65Q84 31 143 27L170 33Q112 33 91 64','#f5d3ff')
    // Ear muffs, deck rivets and curved face shield.
    p('109 67L137 49 203 55 226 79 229 136 205 171 161 191 117 181 89 161 84 102','steel',ink,5.2)
    p('108 78L140 61 199 67 219 89 220 132 196 162 161 180 119 171 98 149 96 110','visor',ink,4)
    fill('105 93L120 78 139 73 127 101 101 125','#8b6ccc',.45)
    p('68 65L97 70 105 105 88 155 60 143 49 122 55 78','purple',ink,5.1)
    dot(78,109,30,'tin',ink,4)
    dot(78,109,21,'amethyst',ink,3.5)
    dot(78,109,13,'brass',ink,3)
    dot(78,109,6,'steel',ink,2.4)
    l('75 111L82 106',chalk,2.1)
    l('55 100Q58 89 74 84',white,2.2)
    l('64 145L83 150M68 153L84 157',amber,2.7)
    // A faceted lens with a star aperture. Scope crosshairs mark the rim.
    p('115 96L137 72 181 65 208 80 218 111 203 144 176 159 137 152 114 126','purple',ink,4.6)
    p('124 99L143 80 179 73 201 87 209 111 196 137 174 150 143 144 124 123','tin',ink,3.7)
    dot(165,112,38,'scope',ink,4.3)
    dot(165,112,31,'amethyst',ink,2.4)
    dot(165,112,24,ink)
    fill('142 111L157 106 165 87 172 104 188 111 172 119 164 135 157 118','cyan')
    fill('155 110L162 106 166 99 168 108 177 111 168 114 164 123 161 114',white)
    l('137 109Q142 86 166 84',white,3.2)
    l('166 141Q187 139 193 120','#ff8ff1',3.3)
    l('161 75L162 83M129 115L136 114M167 141L168 149M194 111H201',chalk,2.9)
    spark(185,97,.72)
    dot(146,126,3.1,'#ff9bec')
    l('151 162Q166 170 178 160',aqua,4)
    for(let x of [116,121,200,205])l(x+' 151l3-4','#ff7eda',2.2)
    // A midnight-blue welding hood tied in a polka-dot bow.
    p('54 80L62 47 87 31 115 28 130 42 122 61 103 79 89 99','silk',ink,4.5)
    p('83 43L115 25 163 21 203 37 211 56 172 48 130 60 104 68','purple',ink,4)
    l('116 33Q147 23 173 32',white,3)
    p('93 58L138 43 184 40 221 53 231 69 204 77 178 70 144 74 115 87 87 80','midnight',ink,4.5)
    l('108 65L155 51 189 50 217 59','#cd96ff',3.1)
    p('140 48L164 38 187 42 183 59 167 67 146 64','brass',ink,3.5)
    for(let i=0;i<3;i++)screw(153+i*11,53-i,.78)
    p('65 52L41 34 36 15 61 14 87 31 111 9 133 14 119 38 88 53','silk',ink,4.8)
    fill('45 18L56 17 72 28 52 23',chalk)
    fill('101 26L113 13 125 15 113 18','#ffbeed')
    p('74 31L91 30 101 49 94 65 73 59 66 44','silk',ink,3.5)
    for(let [x,y] of [[56,30],[80,42],[87,53],[113,26],[94,69],[66,66]])dot(x,y,3.1,chalk)
    l('107 84L122 77M205 79L222 75',aqua,2.6)
    wear(211,63,.56,17)
  })
  finish('crew3')
}
dotty()

// Bell Riggers. Bourdon still wears the cracked bronze of the river tower.
function bourdon(){
  start()
  grad('patina','#c3ffb3','#60e484','#159966','#056358','#0a3751')
  grad('verdigris','#5eb78b','#18776c','#13515a','#092c43')
  grad('bronze','#fef8bb','#d7ae4f','#ae672e','#633238')
  grad('cord','#fff5a4','#d8994c','#a9532c')
  grad('linen','#fdf2c2','#b1cda4','#668782','#335568')
  grad('olive','#72a460','#3e7660','#2c445d')
  grad('halo','#f9fff0','#deff98','#baff5a','#42c36f')
  draw()
  // Shoulder pads made from two smaller chimes, with a loop of tag line.
  pipe('200 154C240 146 249 187 221 203Q218 182 235 181',9,'#d98a4c','#90502e')
  p('32 190L72 164H189L228 187 244 219 213 241 154 249H88L40 238 12 210','verdigris',ink,5.6)
  pair(()=>{
    p('14 214L24 186 52 170 80 179 87 214 55 230 22 226','bronze',ink,4.2)
    p('11 211L45 210 80 195 88 211 42 227 16 225','brass',ink,3.6)
    l('26 200Q32 184 47 181',chalk,3.4)
    p('21 210L29 191 41 185 30 204 49 210','patina',ink,2.7)
    screw(29,217,.65)
  })
  p('48 187L93 168 158 165 207 189 224 216 168 245 132 251 86 245 36 221','graphite',ink,5.2)
  pair(()=>{
    p('35 192L65 166 127 194 130 243 111 247 72 234 47 217','olive',ink,4.8)
    p('48 203L69 211 113 232 128 247 92 243 56 225','patina',ink,3.6)
    p('56 194L79 175 110 188 122 224 82 218','linen',ink,3.4)
  })
  // Twisted towline falls in a curve over the front of the rigging coat.
  const rope='48 178Q80 223 133 229Q186 219 210 179'
  l(rope,ink,19)
  l(rope,'#d08a40',12)
  for(let [x,y,r] of [[59,190,-47],[72,202,-53],[87,212,-65],[104,219,-70],[121,225,-78],[150,225,75],[166,218,65],[182,210,57],[195,197,42]]){
    pose(x,y,1,r,()=>{
      l('-8-2L4 3','#744035',2.6)
      l('-3-5L6-2',chalk,3)
    })
  }
  p('128 219L156 213 167 223 162 242 151 248 132 241','brass',ink,4)
  p('138 225L153 220 159 225 157 237 149 241 140 236','verdigris',ink,2.5)
  l('144 232L151 228',white,2.3)
  // The bell's crown hangs on a square cast-iron axle.
  p('71 77L73 29 97 20H158L181 29V74','steel',ink,5)
  p('97 55V22L109 9H142L155 18V52','bronze',ink,5)
  p('109 26L116 19H135L143 23V46H109',navy,ink,3.4)
  p('54 25L69 19 87 23H159L183 18 196 27 190 42 146 44H108L61 43','bronze',ink,4.6)
  fill('60 28L69 23 84 26 160 26 180 22 188 26 104 32',chalk)
  for(let x of [72,177]){
    p((x-9)+' 22l7-8h9l6 6v32h-22','steel',ink,3.4)
    screw(x+2,31,.95)
  }
  p('102 30H150V54H102','brass',ink,4)
  l('111 32V50M139 32V50',ink,3)
  // Flared crown and oxidized repoussé band.
  p('31 137Q52 126 54 89Q59 38 121 39Q188 35 201 91Q206 126 225 141L207 177 138 189 64 177','patina',ink,6.2)
  fill('68 83Q75 45 127 43L158 47Q110 45 102 79','#ceffba')
  fill('170 54Q193 71 196 98L190 124 181 86 163 71','#167469')
  p('79 53L98 40H154L181 54 175 62 138 55 97 58 79 64','bronze',ink,4)
  l('92 51L113 44 152 45',chalk,2.6)
  p('52 98L56 79Q103 56 169 70L199 82 204 103 156 91H84','bronze',ink,4.3)
  p('63 82L94 72 134 71 167 76 191 86 188 95 162 88 92 85 62 93','verdigris',ink,2.9)
  for(let i=0;i<3;i++)pose(74+i*14,85-i*2,1,-12,()=>l('0-4L3 3','#80ed91',3.2))
  for(let i=0;i<3;i++)pose(144+i*17,80+i*3,1,12,()=>l('0-4L3 3','#80ed91',3.2))
  p('105 67L124 60 140 72 133 93 114 96 104 84','brass',ink,3.6)
  fill('115 76L124 68 131 77 124 88','verdigris')
  // Behind the rolled rim the eye slits rest like two tired eyelids.
  p('50 102L93 88 143 89 191 103 201 130 219 150 209 176 146 196 81 190 34 170','steel',ink,4.8)
  p('61 107L91 98 145 98 183 110 193 135 212 154 201 171 145 188 86 181 43 165','visor',ink,4.2)
  fill('58 122L70 106 94 101 130 102 86 108','#54907b')
  l('64 125L87 115 102 119M137 119L150 114 177 124','#8fc4a9',4.2)
  p('66 131L87 124 105 125 103 139 95 148 77 146','halo',ink,3.3)
  p('132 125L152 124 176 132 162 148 143 149 134 142','halo',ink,3.3)
  oval(89,136,6,9,ink)
  oval(149,136,6.5,9,ink)
  dot(87,131,2.9,white)
  dot(147,132,2.9,white)
  l('72 152L87 157M156 157L169 155','#81c986',2.8)
  // Lip and dangling clapper. The fracture crosses the right cheek.
  p('30 140L51 116 65 107 52 144 63 158 107 170 151 169 187 153 181 118 197 107 211 128 233 145 235 163 195 182 126 195 50 183 20 165','patina',ink,5)
  p('24 151L49 161 88 171 126 175 184 165 222 147 234 150 239 162 224 174 185 189 121 197 56 188 21 174 15 164','bronze',ink,4.6)
  l('26 159L54 169 94 178 124 182 187 172 222 157',chalk,2.9)
  p('121 158L137 160 146 182 139 194 123 194 112 172','bronze',ink,3.7)
  p('125 181L138 181 143 197 133 208 121 204','tin',ink,3.4)
  dot(135,203,15,'brass',ink,3.8)
  l('128 199L133 195',white,2.7)
  p('189 111L191 139 200 145 191 158 198 169 181 190 186 168 180 158 188 145 180 139','verdigris',ink,3.3)
  l('194 157L209 150 206 138M189 167L177 166',ink,2.4)
  for(let [x,y] of [[37,169],[81,182],[167,182],[217,165]])screw(x,y,.66)
  fill('72 62L93 58 85 65 86 72 72 76','#578a62')
  fill('163 53L180 55 177 63 170 60 168 65','#46936d')
  wear(47,144,.93,-15)
  wear(170,80,.72,16)
  spark(64,88,.65)
  finish('crew4')
}
bourdon()

// Boiler Choir. Alto sings into a brass horn driven by the pressure on the dial.
function alto(){
  start()
  grad('crimson','#ffc07b','#ff4347','#d41545','#7a143f')
  grad('wine','#dc4362','#8e1f51','#4d1a42','#241830')
  grad('valve','#fae288','#e89839','#be4829','#692536')
  grad('hot','#ff8556','#ec2448','#8a1844')
  grad('gauge','#b17442','#ffe99c','#fffecf')
  grad('steam','#fffef0','#e6feff','#79ddf4','#4c88bf')
  draw()
  function organ(x,y,z,r){
    pose(x,y,z,r,()=>{
      p('-13 18L13 18 15 120 6 147 -14 140','valve',ink,5)
      p('-10 51H10V120H-10','wine',ink,2.7)
      l('-5 61V112','#ff815a',3.1)
      p('-17 34L-9 30H12L17 36 16 47 -17 48','brass',ink,3.6)
      l('-12 38H11',chalk,2.1)
      p('-12 2H11V34H-12','tin',ink,3.7)
      p('-19 2L-13-4H13L18 1V13L12 17H-14L-19 12','brass',ink,4.2)
      l('-12 4H10',white,2.8)
      l('-6 22H7M-6 28H7',ink,2.9)
    })
  }
  // Each stop on the organ has its own height and collar.
  organ(39,49,.94,-6)
  organ(20,102,.73,-8)
  organ(220,34,1.13,7)
  organ(238,84,.74,7)
  p('27 195L56 171 176 152 224 170 245 217 218 237 146 250 66 244 13 220','wine',ink,6)
  p('12 213L22 186 43 174 84 181 68 223 36 233','crimson',ink,4.7)
  fill('19 203L25 188 43 179 39 190',chalk)
  p('17 207L64 187 69 201 14 221','brass',ink,3.3)
  l('23 210L44 202',chalk,2.2)
  p('169 167L204 161 231 174 245 211 232 224 181 231','crimson',ink,5)
  p('181 195L214 176 235 179 244 198 216 192 189 211','brass',ink,3.6)
  fill('190 193L212 179 228 180 215 183',chalk)
  l('213 212L231 208M217 219L234 216',amber,3.4)
  p('56 180L132 163 182 172 218 219 188 244 143 251 71 243 31 218','graphite',ink,5.3)
  p('82 168L165 163 192 175 121 236 52 188','ivory',ink,4)
  l('91 182L124 223 158 179',iron,3.3)
  p('45 169L94 202 119 241 142 208 182 161 207 181 193 201 211 202 183 242 121 251 74 240 51 219 68 215','crimson',ink,4.4)
  l('61 189L88 218 106 242M137 240L165 204 192 178',amber,3.6)
  p('84 193L111 202 147 201 161 188 177 202 160 220 126 213 94 222 76 212','wine',ink,3.7)
  p('107 210L128 199 145 210 139 231 124 239 108 227','brass',ink,3.5)
  fill('122 209L137 206 137 213 126 215 126 225 114 228 112 224 117 220 122 220',navy)
  screw(172,230,.78)
  screw(191,218,.7)
  at('rotate(-7 121 112)',()=>{
    // Red enamel steam dome, two side valves and a broken drain line.
    p('41 80Q54 30 102 28H148Q191 29 205 83L207 147 174 181 120 194 73 172 47 146','crimson',ink,6.2)
    fill('48 80Q66 22 132 34Q85 35 74 68',chalk)
    p('38 77L65 65 184 68 210 84 215 135 197 161 173 174 105 191 56 161 32 132','wine',ink,5.3)
    p('51 85L108 73 173 82 188 111 174 151 153 166 99 174 56 155 38 132','steel',ink,4)
    p('54 93L108 82 166 90 179 113 163 148 151 158 101 167 60 148 46 129','visor',ink,3.6)
    fill('57 100L98 88 136 90 84 97 54 120','#7397ae',.53)
    p('23 82L50 66 81 60 166 56 198 66 210 80 196 91 144 79 82 80 38 94','brass',ink,4.2)
    l('39 80L81 69 152 63 181 68',chalk,3)
    // Valve wheel and boiler drain on the right cheek.
    dot(193,123,31,'steel',ink,4.3)
    dot(193,123,23,'crimson',ink,3.6)
    dot(193,123,16,'graphite',ink,3)
    for(let i=0;i<4;i++)at('rotate('+i*90+' 193 123)',()=>l('193 103V120',red,5))
    dot(193,123,7,'brass',ink,2.5)
    l('190 125L196 121',ink,2.3)
    pipe('202 144L199 163 187 171',6,'#fff297','#e89335')
    p('174 161L192 165 193 175 180 180 169 171','tin',ink,3.3)
    // Squinting happily, blowing a sustained note.
    l('57 124Q70 99 83 113',ink,12)
    l('57 124Q70 99 83 113',aqua,6)
    l('114 113Q132 91 149 120',ink,12)
    l('114 113Q132 91 149 120',aqua,6)
    for(let x of [52,58,139,146,153])l(x+' 134l3-5','#ff7880',3)
    p('80 137Q104 111 130 141L148 158 128 184 85 176','brass',ink,4)
    p('94 129L120 132 136 148 129 167 92 176 79 151','valve',ink,4.2)
    // Orchestral brass bell, leaning out of the center of the mouthpiece.
    p('102 134L116 143 114 160 104 168 87 182 68 135','brass',ink,4)
    at('rotate(-26 76 157)',()=>{
      oval(76,157,30,36,'brass',ink,4.3)
      oval(76,157,23,28,'valve',ink,3.2)
      oval(81,156,14,20,'wine',ink,2.7)
      oval(84,155,7,12,ink)
      l('58 166Q60 179 76 181',amber,2.9)
      l('52 145Q58 124 82 126',chalk,3.3)
      spark(56,135,.63)
    })
    screw(171,73,.77)
    screw(48,79,.63)
    // High pressure gauge. Red sector at full song.
    p('75 30L91 16 126 12 144 28 146 61 114 87 79 77 66 49','wine',ink,4.7)
    dot(105,47,35,'brass',ink,4.6)
    dot(105,47,27,'gauge',ink,3.3)
    l('86 48Q100 17 125 42',ink,2.3)
    l('115 34L124 42',red,4.8)
    for(let i=-2;i<3;i++)at('rotate('+i*30+' 105 54)',()=>l('105 29v6',ink,2))
    l('105 54L120 34',red,3.2)
    dot(105,54,5,'steel',ink,2.6)
    l('98 65H114',iron,2.4)
    l('77 34Q83 20 100 17',white,2.8)
    wear(155,56,.72,12)
  })
  // Condensation dances off the open stops.
  p('25 34Q13 24 22 16Q29 9 41 17Q48 19 47 26Q46 33 37 34L36 41','steam',ink,3.2)
  p('208 23Q198 20 201 14Q205 8 213 12Q221 6 228 11Q235 23 221 26','steam',ink,3)
  dot(55,14,5,'steam',ink,2.5)
  finish('crew5')
}
alto()

// The seventh badge belongs to Porter's crew. Each mark is a physical glyph,
// so the row can be read without lettering and without relying on color.
function mark(i,f,bg){
  if(i===0){
    l('-10-14V-18Q-10-27 0-27Q10-27 10-18V-14',f,4)
    fill('-20-11L-13-18H13L20-11V-8H-20',f)
    fill('-14-5H14L19 16H-19',f)
    fill('-17 18H17L20 23H-20',f)
    fill('-10 5L-3 2 0-5 3 2 10 5 3 8 0 15 -3 8',bg)
  }else if(i===1){
    fill('0-26Q18-9 0-7Q-18-9 0-26',f)
    dot(0,-14,3,bg)
    l('0-7V19M-10-3H10',f,6)
    fill('-23 5L-13 7 -17 11Q0 25 17 11L13 7 23 5 22 16 19 15 0 26 -19 15 -22 16',f)
  }else if(i===2){
    fill('-9-4Q-18-11-12-21Q-10-14-6-14L-2-26Q7-23 6-12L14-18Q18-9 9-4H4L2-14 -3-5',f)
    fill('-24-2H23L19 5 8 10 6 15 13 20V23H-14V20L-7 15 -9 8 -17 8',f)
  }else if(i===3){
    at('rotate(43)',()=>{
      fill('-5-8H5V22L0 27 -5 23',f)
      fill('-18-18H-9V-16H9L19-7 7-7H-9V-4H-18',f)
    })
    fill('11 5L13 11 20 13 13 15 11 22 9 15 2 13 9 11',f)
    dot(-18,-6,3.6,f)
  }else if(i===4){
    dot(0,-19,5,f)
    fill('-21 13L-15 5 -12-10Q0-25 12-10L15 5 21 13V16H-21',f)
    l('-8-6L-10 6',bg,3.1)
    fill('-6 19H6Q0 32-6 19',f)
    l('-23-9L-20-1M23-9L20-1',f,3)
  }else if(i===5){
    fill('-12-10L16-20V10H10V-7L-6-1V16H-12',f)
    oval(-12,15,9,7,f)
    oval(10,9,9,7,f)
    l('-20-13L-18-4M-13-21L-10-17',f,3)
  }else{
    fill('-25-8H25L20 0H14L10 8H-10L-14 0H-20',f)
    dot(0,1,15,bg,f,4.5)
    dot(0,1,8,f)
    dot(3,-2,3,bg)
    fill('-8-16L-4-23H4L8-16',f)
  }
}
function seal(i,lit){
  const rim=lit?'brass':'steel',bg=lit?'#1b2636':'#17223c'
  const c=lit?['#fff354','#5feaff','#ff8b2d','#fb7af0','#83ff88','#ff5278','#69fff4'][i]:'#536e85'
  const edge=lit?chalk:'#849bae'
  pose(44+88*i,44+88*lit,1,0,()=>{
    p('-23-37H23L39-19V21L23 38H-23L-39 21V-19',rim,ink,4)
    fill('-36-16L-21-34H22L27-27 -20-27',edge,.85)
    fill('-37 13L-26 24 -21 33H21L35 18 36 22 22 36H-22L-37 22',ink,.35)
    dot(0,0,32,bg,ink,3)
    dot(0,0,29,null,c,2.5)
    at('scale('+(i===0 ? .8 : .89)+')',()=>{
      at('translate(0 -1)',()=>mark(i,ink,bg))
      at('translate(0 2)',()=>mark(i,lit?c:'#354b66',bg))
      mark(i,lit?chalk:'#8ca5b6',bg)
    })
    if(lit){
      fill('-8 32H8L3 37H-3',ink)
      l('-3 34H3',c,2)
      spark(25,-25,.82,4)
    }else{
      l('-34-12V12M34-12V12',ink,3)
    }
  })
}
function seals(){
  start(616,176)
  draw()
  for(let y=0;y<2;y++)for(let x=0;x<7;x++)seal(x,y)
  finish('crew_seals')
}
seals()

// A returned shift changes the expression on both the card and the CRT.
// Use the cell at (256 * column, 256 * row) over the original portrait.
function chorus(){
  start(768,512)
  grad('closed','#6798b6','#223557','#10243b')
  grad('rose','#fff5dd','#ff91ea','#ef3c9e')
  draw()
  // Nell's signal changes from distress to all clear.
  at('translate(0 2.5) rotate(-5 119 115)',()=>{
    fill('54 106L72 97 101 93 142 95 165 101 171 130 165 152 141 166 96 171 69 159 56 138','visor')
    for(let [x,y,r] of [[79,127,19],[137,125,26]]){
      dot(x,y,r,'steel',ink,4)
      dot(x,y,r*.8,'closed',ink,3)
      pose(x,y,r/25,0,()=>{
        l('-14 3Q0-16 14 3',ink,8)
        l('-14 3Q0-16 14 3',aqua,5)
        l('-9 11Q0 14 9 11','#5790b0',2)
        l('-13-11Q-9-19 2-18',white,2.1)
      })
    }
    l('64 101Q72 94 86 98M124 99Q144 95 154 105',white,3.2)
    p('92 146Q108 151 123 143Q113 174 92 146','cyan',ink,2.7)
    l('68 149L76 152M142 152L152 149','#ff8b58',3.6)
    spark(160,105,.69)
    spark(116,34,.92)
  })
  // Rill winks through a brass porthole.
  at('translate(256 0) rotate(4 146 124)',()=>{
    dot(198,105,15,'closed',ink,2.3)
    l('206 99L189 105 206 109',ink,7)
    l('206 99L189 105 206 109',amber,4.1)
    spark(142,97,.66)
    spark(67,78,.72)
    l('115 139L120 136M123 141L128 138','#ff9070',3)
    dot(23,185,4,'cyan',ink,1.7)
    dot(18,171,6,'cyan',ink,2)
  })
  // Iggy lifts the hot shutter. The ceramic crack remains visible.
  at('translate(512 0)',()=>{
    p('40 91L92 99 149 84 157 88 148 120 95 132 50 123','visor',ink,3.8)
    trim('51 111Q65 92 77 110','#fff5a1',5.8)
    trim('108 109Q123 87 138 105','#fff5a1',6.2)
    l('58 118L64 116M67 119L72 117M119 117L124 114M127 115L132 112','#ff7329',2.6)
    l('38 86L92 96 147 81',amber,2.6)
    spark(142,85,.56)
    spark(200,103,.62)
  })
  // Dot's star aperture flips to a heart.
  at('translate(0 256) translate(0 4.5) rotate(7 147 110)',()=>{
    dot(165,112,24,ink)
    fill('165 132Q138 114 147 102Q155 92 165 103Q175 90 183 103Q191 114 165 132','rose')
    l('151 106Q155 99 160 105',white,2.8)
    fill('146 160L161 162 170 161 184 156 182 165 166 173 146 168','#11203b')
    l('150 162Q166 175 181 159',aqua,4.3)
    spark(185,97,.92)
    spark(61,39,.66)
  })
  // Bourdon rings two clear notes for the first time since the flood.
  at('translate(256 256)',()=>{
    fill('58 120L90 107 118 102 148 104 181 117 182 141 157 164 104 165 70 156 59 144','visor')
    trim('68 139Q84 113 101 135','#d9ff87',6)
    trim('136 134Q155 112 170 139','#d9ff87',6)
    l('75 149L83 152M156 153L166 149','#ffac71',3.6)
    l('110 147Q119 158 131 148','#acf890',3.6)
    spark(145,196,.72)
    for(let i=0;i<2;i++)pair(()=>{
      trim((28-i*9)+' 84q-10 15-10 30',amber,3.5)
    })
  })
  // Alto hits the high note and the steam turns into music.
  at('translate(512 256)',()=>{
    at('rotate(-7 121 112)',()=>{
      fill('51 118L63 102 104 89 151 97 160 115 156 127 124 127 103 127 87 130 66 133 54 130','visor')
      lens(71,115,.65,0,-2,-2,'sun','#ffca61')
      lens(135,111,.78,0,-2,-2,'sun','#ffca61')
      spark(155,101,.59)
      spark(51,145,.82)
    })
    pose(26,136,.8,-20,()=>{
      l('0 12V-14L13-11',ink,9)
      l('0 12V-14L13-11',amber,5)
      oval(-6,12,8,6,'brass',ink,3)
    })
    pose(63,23,.72,-12,()=>{
      l('0 12V-14L13-11',ink,9)
      l('0 12V-14L13-11',amber,5)
      oval(-6,12,8,6,'brass',ink,3)
    })
  })
  finish('crew_home')
}
chorus()
