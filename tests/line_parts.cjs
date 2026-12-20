// Engraved material tokens and reversible diverter for the Iron Valley line.
// Run node tests/line_parts.cjs from the repository root. No fonts or images.
'use strict'
const fs=require('node:fs')
const ink='#08142a',navy='#122744',cream='#fff8c8',ice='#c1fffc',gold='#ffbc31'
let svg=''
function start(w,h=w){
  svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">\n<defs>\n'
}
function grad(id,colors,x=0,y=1){
  let stops=colors.map((col,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+col+'"/>')
  svg+='<linearGradient id="'+id+'" x1="0" y1="0" x2="'+x+'" y2="'+y+'">'+stops.join('')+'</linearGradient>\n'
}
function draw(){
  svg+='</defs><g stroke-linejoin="round" stroke-linecap="round">\n'
}
function save(name){
  fs.writeFileSync('CutForParts/art/line_'+name+'.svg',svg+'</g></svg>\n')
}
const color=col=>col?col[0]==='#'?col:'url(#'+col+')':'none'
function p(d,f,s,w=3,a=1) {
  svg+='<path d="'+d+'" fill="'+color(f)+'"'+(s?' stroke="'+color(s)+'" stroke-width="'+w+'"':'')+(a<1?' opacity="'+a+'"':'')+'/>\n'
}
const l=(d,col=ink,w=3,a=1)=>p(d,null,col,w,a)
const oval=(x,y,rx,ry,...style)=>p('M'+(x-rx)+' '+y+'a'+rx+' '+ry+' 0 1 0 '+(2*rx)+' 0a'+rx+' '+ry+' 0 1 0 '+(-2*rx)+' 0Z',...style)
const dot=(x,y,r,...style)=>oval(x,y,r,r,...style)
function at(t,draw) {
  svg+='<g transform="'+t+'">\n'
  draw()
  svg+='</g>\n'
}
function bolt(x,y,r=5){
  dot(x,y,r,'steel',ink,2)
  l('M'+(x-r*.45)+' '+(y+r*.4)+'l'+r*.9+' '+(-r*.8),ink,1.6)
}
function steel() {
  grad('steel',['#e6f8ff','#8eb6d3','#496482','#2d3555'])
  grad('edge',['#173761','#30669a','#4688aa','#163964','#376995','#1c2c54'],1,0)
  grad('tin',['#e0feff','#7bdffa','#579ed2','#3972b5'])
}
function plates(){
  start(128)
  steel()
  draw()
  function sheet(){
    // The interrupted corners are visible even at the 32 pixel HUD size.
    p('M8 49L14 44 75 19 116 35 120 42V58L112 64 54 87H41L10 69 8 64Z','edge',ink,4.2)
    p('M10 53L40 69 54 70 116 47V54L54 80H42L10 63Z','#204879')
    l('M44 74V82M51 74V81M113 49V58','#73dcf8',2.7)
    p('M8 49L14 44 68 20H83L117 35 120 42 113 48 54 72H41L11 56Z','tin',ink,4.1)
    l('M13 49L69 24H82L112 37M20 56L43 68H52L110 45',ice,2.7)
  }
  for(const dy of [31,15,0])at('translate(0 '+dy+')',sheet)
  // A raised wear rib and paired mounting holes.
  p('M28 45L67 29 94 39 51 58 42 55 76 40 68 37 36 49Z','#3676a6',ink,2.8)
  p('M34 44L67 31 86 39 77 42 67 36 36 47Z','#b9f7ff')
  p('M47 53L78 40 80 41 48 55Z','#e9feff')
  for(const [x,y] of [[23,51],[48,63],[78,29],[103,39]]){
    oval(x,y+1,5,3,ice)
    oval(x,y,4.5,2.6,navy)
  }
  l('M67 61L76 57M68 72L92 62M67 88L83 82M92 77L103 73','#73e9ff',2.6)
  l('M20 73L29 78M18 88L26 92','#69b5df',2.4)
  p('M104 13L106 25 115 28 106 31 104 41 101 31 91 28 101 25Z',ice)
  save('plate')
}
function winding(){
  start(128)
  steel()
  grad('copper',['#ae3424','#ff8637','#ffe06f','#ff852b','#df4421','#89232a'])
  grad('face',['#ffe99c','#ff9428','#c03e1d','#821e33'])
  grad('core',['#251937','#812a2b','#de6224'])
  draw()
  // A free tail curls around the rear flange. The cut end is bare copper.
  l('M84 53C113 51 118 68 119 86Q122 105 104 108L92 109',ink,13)
  l('M84 53C113 51 118 68 119 86Q122 105 104 108L92 109','#f27029',6.2)
  l('M119 89Q120 102 107 104L93 107','#ffdc72',2.7)
  at('translate(3 0) rotate(-18 64 64)',()=>{
    oval(91,62,26,46,'steel',ink,4)
    oval(84,62,25,44,navy,ink,3)
    oval(83,62,20,39,'face',ink,3)
    p('M31 25H81Q104 29 104 63T81 100H32Z','copper',ink,4)
    // Wraps have a dark left edge, an orange body and a common light band.
    for(let x=78;x>31;x-=8){
      l('M'+x+' 26c28 9 25 67 0 74','#892523',3.4)
      l('M'+(x+2)+' 28q11 5 14 22',cream,2.1)
      l('M'+(x+17)+' 65q1 18-8 27','#ff953e',1.7)
    }
    p('M46 38L96 40 101 51 49 50Z','#ffe090',null,0,.35)
    p('M28 16H37C72 20 76 106 39 109H28Z','steel',ink,4)
    oval(30,62,27,46,'face',ink,4.4)
    oval(30,62,21,38,'copper',ink,2.5)
    oval(30,62,15.5,29,'core',ink,2.6)
    oval(34,62,11,23,ink)
    oval(32,62,7,14,'#704233')
    l('M12 47Q16 25 29 22Q38 20 45 36M17 80Q21 91 29 93',cream,3)
    l('M24 52Q26 44 31 43','#ff9740',2.5)
    l('M38 105Q48 102 53 89','#a6dfff',3)
    for(let x of [30,46])bolt(x,x===30?32:71,3.2)
  })
  p('M16 7L19 19 30 21 19 24 16 35 13 24 3 21 13 19Z',cream)
  save('winding')
}
function gate(){
  start(180,96)
  steel()
  grad('enamel',['#ffed80','#ffca22','#f38815','#b63616'])
  grad('enamel2',['#ffc723','#f46b1c','#ae3a26'])
  grad('signal',['#fffefd','#fff49d','#ffb31f'])
  draw()
  // The paddle covers the inactive axle on the conveyor. Mirror the
  // entire sprite to engage the opposite branch.
  p('M153 21L174 30V75L156 80 65 70V91L4 50 65 8V26Z',ink,ink,5)
  p('M58 20L147 26 162 37V57L148 72 55 68Z','edge',ink,4)
  p('M64 17L153 26 162 41 151 69 65 77Z','enamel',ink,4)
  l('M71 21L145 29M74 72L132 67',cream,2.8)
  p('M69 30L135 36V58L68 64Z',navy,ink,3)
  for(let x of [75,96,117])p('M'+x+' 35l9 1-13 22-8 1Z','enamel2')
  p('M62 4L5 48 62 92 74 77V20Z','enamel',ink,4.5)
  l('M58 12L13 48 55 81',cream,3)
  p('M60 20L22 48 60 76 68 69V27Z',ink,ink,2)
  p('M59 27L30 48 59 69V55L49 48 59 40Z','signal')
  l('M54 35L36 48 54 61',cream,2.7)
  p('M72 22L83 23 79 27 73 27ZM89 68L99 65 95 69 91 70Z','#9d3728')
  p('M135 26L144 16H166L177 29V68L166 81H144L132 72 128 43Z','steel',ink,3)
  dot(153,48,23,'edge',ink,3.5)
  dot(153,48,17,'enamel',ink,3)
  dot(153,48,10,'steel',ink,3)
  l('M148 52L158 44',ink,3.3)
  l('M145 19H163',cream,1.8)
  save('gate')
}
plates()
winding()
gate()
