// Cut for Parts • the sponsor belts. Run node tests/belt_art.cjs from the project root.
// Coordinates are relative to the middle of the raised faceplate. All shapes are
// paths and basic gradients for the Godot and browser SVG renderers.
'use strict'
const fs = require('node:fs')
const K = '#070e20', ink = '#152238', white = '#f5ffff', butter = '#fff6ad'
const colors = [
  {rim:'#cb6f22', seam:'#a37447', led:'#34f9ff', leather:['#60443e','#372931','#241d27','#171626','#392331']},
  {rim:'#458bcf', seam:'#5a89ad', led:'#48fdff', leather:['#325373','#20394e','#122339','#111729','#192d4b']},
  {rim:'#b53b8d', seam:'#bd6898', led:'#ff49ba', leather:['#703b67','#40204e','#351837','#1a1125','#3c1b40']}
]
let svg, prefix
const num = x => +x.toFixed(2)
const color = id => id ? id.startsWith('#') ? id : 'url(#' + prefix + id + ')' : 'none'
function grad(id, stops, axis='y') {
  const tag = axis === 'r' ? 'radialGradient' : 'linearGradient'
  const dir = axis === 'r' ? '' : ' x1="0%" y1="0%" x2="' + (axis==='x'?100:0) + '%" y2="' + (axis==='x'?0:100) + '%"'
  svg += '<' + tag + ' id="' + prefix + id + '"' + dir + '>'
  for (let i=0; i<stops.length; i++) {
    const [pos,c] = Array.isArray(stops[i]) ? stops[i] : [Math.round(100*i/(stops.length-1)),stops[i]]
    svg += '<stop offset="' + pos + '%" stop-color="' + c + '"/>'
  }
  svg += '</' + tag + '>\n'
}
function shape(tag, attrs, fill, stroke, width=3, opacity=1) {
  svg += '<'+tag+' '+attrs+' fill="'+color(fill)+'"'
  if (stroke) svg += ' stroke="'+color(stroke)+'" stroke-width="'+width+'"'
  if (opacity<1) svg += ' opacity="'+opacity+'"'
  svg += '/>\n'
}
const path = (d,...style) => shape('path','d="'+d+'"',...style)
const line = (d,...style) => path(d,null,...style)
const circle = (x,y,r,...style) => shape('circle','cx="'+x+'" cy="'+y+'" r="'+r+'"',...style)
function group(transform, draw) {
  svg += '<g transform="'+transform+'">\n'
  draw()
  svg += '</g>\n'
}
const at = (x,y,draw) => group('translate('+x+' '+y+')',draw)
const pair = draw => { draw(); group('scale(-1 1)',draw) }
const rotate = (a,draw) => group('rotate('+a+')',draw)
const polar = (r,a) => num(Math.sin(a*Math.PI/180)*r)+' '+num(-Math.cos(a*Math.PI/180)*r)
function spark(x,y,r) {
  at(x,y,()=>group('scale('+num(r/10)+')',()=>{
    path('M0-13Q1-3 3-2L11 0Q3 1 2 3L0 13Q-1 3-3 2L-11 0Q-3-1-2-3Z',white)
  }))
}
function bolt(x,y,r,metal='silver') {
  at(x,y,()=>{
    circle(0,1,r+1.3,K)
    path('M'+[0,60,120,180,240,300].map(a=>polar(r,a)).join('L')+'Z',metal)
    circle(0,.5,r*.42,K)
  })
}
function start(i) {
  prefix = 'belt'+i
  svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="240" viewBox="0 0 600 240">\n<defs>\n'
  grad('hide',colors[i].leather)
  grad('gun',['#8198b0','#445572','#1a2c48','#111930','#304055'])
  grad('silver',[white,[18,'#adcee4'],[42,'#6b91aa'],[46,'#3e5973'],[77,'#6685a3'],'#c9edff'])
  grad('gold',['#fff9c2',[20,'#ffd961'],[45,'#ffac24'],[48,'#cf6918'],[72,'#fcaa26'],'#ffe78a'])
  grad('sun',['#ffffc4','#ffdd42','#ffac11','#ea5b0b'])
  if (i===0) {
    grad('bronze',['#ffe485','#f69c36','#a6491d','#632630','#9e4521'])
    grad('iron',['#fffacc','#e2f6f4',[45,'#90b3c8'],[49,'#60849d'],'#adcee6'])
    grad('forge',['#201729','#40202b','#823b21','#3c2028'],'r')
    grad('lamp',[white,'#49ffff','#04c5f5','#0a6cbe'],'r')
  } else if (i===1) {
    grad('plate',[white,[12,'#96ebff'],[42,'#3986d0'],[48,'#263b91'],[70,'#2d6aaa'],'#82c9fd'])
    grad('ice',[white,[32,'#aaffff'],'#11eeff','#019dea','#0666b2'])
    grad('storm',['#0656ab','#082e70','#141945','#06132e'],'r')
    grad('blade',[white,'#9feaf8',[54,'#517fcb'],[57,'#2b4880'],'#689de7'])
  } else {
    grad('regal',['#efaaff',[18,'#b060ff'],[46,'#6a1dc5'],[56,'#2a175d'],'#65148b','#d666fe'])
    grad('royal',['#e42795','#65137f','#361567','#1c1146'],'r')
    grad('flame',['#ff4769','#ff228e','#f110b8','#b10b9b'])
    grad('jewel',['#ffefff','#ff6bd1','#ff0c92','#a01480','#610448'])
    grad('crown',['#ffffd6','#ffef73','#ffce24','#ff9012','#b94c10'])
  }
  svg += '</defs>\n<g transform="translate(300 117)" stroke-linecap="round" stroke-linejoin="round">\n'
}
function save() {
  fs.writeFileSync('CutForParts/art/'+prefix+'.svg',svg+'</g>\n</svg>\n')
}

// Rolled edge, saddle stitching, spring studs, then the two inset medals.
function strap(i,medal) {
  const {rim,seam} = colors[i]
  const hide = 'M-294-24Q-291-36-277-37L-203-49Q-154-68-85-71H85Q154-68 203-49L277-37Q291-36 294-24V31Q291 43 277 44L202 55Q137 75 80 77H-80Q-137 75-202 55L-277 44Q-291 43-294 31Z'
  at(0,5,()=>path(hide,K,K,7))
  path(hide,'hide',K,7)
  pair(()=>{
    line('M-294 5V-24Q-291-36-277-37L-203-49Q-154-68-85-71',seam,3)
    line('M-292 22V31Q-291 41-277 44L-202 55Q-137 75-80 77',rim,3)
    line('M-276-28L-204-40L-134-59M-276 35L-202 46L-135 64',K,5)
    let stitches=''
    for (let j=0; j<7; j++) {
      stitches+='M'+(-276+j*11)+' '+num(-28-j*1.83)+'l5-.8M'+(-276+j*11)+' '+num(35+j*1.68)+'l5 .8'
    }
    line(stitches,seam,2.6)
    for (let x of [-275,-251]) for (let y of [-10,17]) {
      circle(x,y,7,K)
      circle(x,y-.6,4.7,'silver')
      line('M'+(x-2)+' '+(y-2)+'h3',white,1.8)
    }
    path('M-236-40L-215-44L-201-35V43L-215 51L-236 48L-241 40V-31Z','gun',K,4)
    line('M-239-31L-235-39L-218-42M-235-32V13',seam,3)
    line('M-231-19V26',K,8)
    line('M-231-13V19',rim,4)
    at(-184,2,medal)
  })
}

function minerMedal() {
  const hex = 'M-46-22L0-49L46-22V25L0 50L-46 25Z'
  at(0,5,()=>path(hex,ink,K,5))
  path(hex,'bronze',K,5)
  line('M-44 12V-21L0-47L28-31',butter,3.4)
  path('M-36-17L0-38L36-17V20L0 39L-36 20Z','sun',K,3.5)
  circle(0,0,27,'gun',K,4)
  circle(0,0,20,K,'silver',2.5)
  circle(0,0,15.5,'lamp')
  circle(-5,-6,4.2,white)
  line('M-12 10Q0 21 12 10','#07b6df',2)
  bolt(0,-40,5)
  bolt(0,41,5)
}
function cog() {
  // Flat-topped teeth and a second extrusion give the shoulder of each tooth a distinct edge.
  let gear=''
  for (let n=0; n<12; n++) {
    const a=n*30
    gear += (n?'L':'M')+polar(97,a-15)+'L'+polar(97,a-9)+'L'+polar(111,a-7)+'L'+polar(111,a+7)+'L'+polar(97,a+9)
  }
  gear+='Z'
  at(0,7,()=>path(gear,'gun',K,7))
  path(gear,'bronze',K,6)
  for (let n=0; n<12; n++) rotate(30*n,()=>{
    path('M-13-110H13L8-104H-8Z',n<4||n>8?butter:'#f3a147')
    path('M-13-110L-8-104L-10-92L-15-95Z',n<7?'#83401e':'#ffb844')
    line('M-9-101H8',K,3)
  })
  circle(0,0,94,'gold',K,5)
  line('M-90-11A91 91 0 0 1 56-72',butter,4)
  circle(0,0,79,'forge',K,6)
  for (let a of [0,60,120,180,240,300]) rotate(a,()=>bolt(0,-87,6.2))
  line('M-70 5A70 70 0 0 1 1-70M70-7A70 70 0 0 1 0 70','#f29024',3)
  line('M-52-13L-32-11M-45-38L-28-24M-23-48L-13-30M52 13L32 11M45 38L28 24M23 48L13 30','#ffb023',4)
}
// The open jaw and the socket are positive and negative space in the same casting.
function wrench() {
  rotate(43,()=>{
    const profile='M-12-12C-34-21-37-52-16-66V-39L0-30L16-39V-66C37-52 34-21 12-12L15 26Q34 48 14 65Q0 75-14 65Q-34 48-15 26Z'
    at(3,4,()=>path(profile,'bronze',K,10))
    path(profile,'iron',K,5)
    path('M-16-66V-39L0-30L16-39V-66L21-59V-35L0-21L-21-35V-60Z',white)
    line('M-25-48Q-30-26-9-14L-12 28Q-24 39-17 54',white,4)
    line('M28-47Q31-28 8-14L11 28Q23 43 15 54','#496789',4)
    path('M-6-8L0-12L6-8V24L0 29L-6 24Z',ink)
    path('M-3-6L0-8L3-6V22L0 24L-3 22Z','sun')
    path('M0 34L12 41V55L0 62L-12 55V41Z',K,white,2.4)
    line('M-9 44L0 39L9 44','#536783',3)
  })
}
function wrecker() {
  start(0)
  strap(0,minerMedal)
  pair(()=>{
    path('M-157-50L-134-69L-78-78V82L-136 77L-157 55L-149 22V-20Z','bronze',K,5)
    path('M-153-44L-133-61L-87-67V67L-132 66L-153 50L-144 22V-19Z','sun',K,3.5)
    line('M-148-44L-131-58L-96-61',butter,3.4)
    for (let j=0;j<4;j++) path('M'+(-145+j*14)+'-15h8l-14 30h-8Z',K)
    path('M-151-24H-95V-14H-146ZM-148 16H-92V26H-153Z','gun',K,3)
    bolt(-132,-40,7.7)
    bolt(-132,45,7.7)
  })
  cog()
  wrench()
  spark(-63,-63,11)
  spark(51,-22,7)
  spark(-151,-52,6)
  save()
}

function speedMedal() {
  const lozenge = 'M-49 0L-22-39L7-49L49-19L51 12L13 50L-14 46Z'
  at(0,4,()=>path(lozenge,'gun',K,5))
  path(lozenge,'plate',K,5)
  line('M-47 0L-21-38L6-47L25-34',white,3.4)
  path('M-38 0L-13-34L12-30L37-8L20 30L-12 35Z','storm',K,4)
  for (let x of [-22,-1]) at(x,0,()=>{
    path('M-10 0L6-21H20L6 0L20 21H6Z','ice',K,2.3)
    line('M-6 0L7-18H16',white,2.2)
  })
  line('M-2-39L8-41M-4 41L8 43','#4efaff',3)
}
function talon() {
  // An articulated hook pinches either side of the thunderbolt.
  path('M-15 73L-49 50L-34 23L-4 35L0 58Z','gun',K,5)
  path('M-34 32L-58 5L-55-35L-25-58L-23-37L-36-25L-30 0L-19 17Z',K,K,10)
  path('M-40 31L-63 4L-56-39L-20-61L-26-38L-36-23L-32-3L-21 12Z','blade',K,4)
  path('M-63 4L-55-40L-20-61L-47-30L-49 2L-35 22Z',white)
  path('M-49 2L-47-30L-20-61L-26-38L-37-22L-33-3L-39 10Z','#35e3ff')
  path('M-36-23L-32-3L-39-8L-41-24L-26-38Z','#188bd6')
  path('M-51 16L-37 4L-19 15L-13 34L-35 52L-54 40Z','plate',K,4)
  line('M-50 19L-37 7L-23 16',white,2.5)
  circle(-35,29,13,K)
  circle(-35,29,8.5,'ice')
  circle(-37,27,3,white)
}
function quickdraw() {
  start(1)
  strap(1,()=>{})
  pair(()=>{
    // Stacked, backward-raked teeth give this belt a wider shoulder line.
    path('M-96 84L-161 47L-135 41L-191 3L-157-2L-214-65L-90-44Z','plate',K,7)
    path('M-127 38L-162 13L-117 18L-151-14L-95-9L-73 49L-104 75L-137 53Z','ice',K,4)
    path('M-87 35L-160-7L-208-63L-82-44Z','plate',K,4)
    path('M-208-63L-153-47L-96-41L-119-13L-165-26Z','#89e9ff')
    path('M-208-63L-110-48L-160-47Z',white)
    path('M-106-30L-169-41L-154-25L-105-9Z',K)
    line('M-117-26L-155-35L-153-31L-115-20','#39efff',3.8)
    path('M-87 40L-126 28L-116 42L-104 48L-110 55L-85 66Z','#1f427e')
    at(-184,2,speedMedal)
    line('M-150 49L-127 62L-111 69','#39efff',4)
  })

  const shield='M0-108L61-80L109-67L116-25L101 43L44 87L0 111L-44 87L-101 43L-116-25L-109-67L-61-80Z'
  at(0,5,()=>path(shield,'gun',K,7))
  path(shield,'plate',K,6)
  path('M0-106L-25-94L0-88L25-94Z',white)
  pair(()=>{
    path('M0-106L-61-79L-106-66L-91-52L-36-76Z',white)
    path('M-109-67L-92-53L-97-15L-113-26Z','#71d7ff')
    path('M-113-23L-97-10L-89 36L-100 43Z','#264c94')
    path('M-100 43L-88 35L-42 72L0 110Z','#71cfff')
    path('M-108-36L-93-24L-85 21L-99 6Z','#1c3f76')
    line('M-106-28L-103-7M-95 45L-52 78L-5 104','#49fcff',3)
    bolt(-97,-49,6.8)
    bolt(-90,29,6.8)
  })
  path('M0-93L89-51L84 31L0 96L-84 31L-89-51Z','storm',K,6)
  pair(()=>{
    line('M-79 14L-82-47L0-86','#37e9ff',4)
    line('M-75 28L-65 36M-48 49L-11 77','#218ee3',4)
    path('M-12-71L-59-48L-49-48Z','#2f85d8')
    at(-9,0,talon)
  })
  const sparkbolt='M1-74L-38 11H-9L-22 73L40-11H12L35-74Z'
  at(3,4,()=>path(sparkbolt,'plate',K,7))
  path(sparkbolt,'ice',K,5)
  path('M3-71L-34 7L-7-6L31-71Z',white)
  path('M-34 7H-6L-7-6Z','#71faff')
  path('M-7-6L-16 58L35-8Z',white)
  path('M-16 58L35-8L15 0Z','#8fffff')
  spark(-71,-53,10)
  spark(63,27,6)
  spark(121,-46,6)
  save()
}

function ruby(x,y,scale=1) {
  at(x,y,()=>group('scale('+scale+')',()=>{
    path('M0-29L21-7L18 11L0 29L-18 11L-21-7Z','jewel',K,4)
    path('M0-26V-9L-18-6Z','#ffb5ed')
    path('M0-26L18-6L0-9Z','#ff4c94')
    path('M18-6L16 9L0 26L10 4Z','#b10756')
    path('M-18-6L-16 9L0 26L-11 1Z','#fa1795')
    path('M0-10L11 0L0 14L-11 0Z','#ff68bd')
    path('M-1-23L-13-7L-5-10Z',white)
  }))
}
function starMedal() {
  circle(0,4,46,ink,K,6)
  circle(0,0,46,'gold',K,5)
  circle(0,0,37,'regal',K,4)
  for (const angle of [0,90,180,270]) rotate(angle,()=>{
    path('M0-39Q2-14 14-14L0 0L-14-14Q-2-14 0-39Z','gold')
  })
  ruby(0,0,1)
  line('M-42-6Q-37-37-7-42',butter,3.2)
}
function flame() {
  const d='M-55 18Q-78-26-57-66Q-52-41-41-41C-49-80-4-78-17-109Q21-99 25-60Q38-67 41-83Q71-59 55-8L32 21L0 30Z'
  path(d,'flame',K,8)
  path('M-55-18Q-61-44-56-57Q-46-31-34-33Q-44-63-13-79Q0-89-13-105Q14-87-8-64Q-26-46-18-27L-31-5Z','#ffa1c9')
  path('M-7-52Q9-63 7-86Q22-66 17-45Q33-40 41-72C57-45 36-32 47-16L21 6L-10-23Z','#ff71af')
  path('M-15-11Q-35-37-2-58Q-10-24 17-32L29 1Z','#fff4bc')
  line('M-67-36Q-65-58-58-65M28-58Q38-68 41-81','#ff71da',3)
}
function crown() {
  const d='M-69-24L-33-2L0-46L33-2L69-24L52 57Q0 80-52 57Z'
  at(0,4,()=>path(d,'regal',K,9))
  path(d,'crown',K,6)
  pair(()=>{
    path('M-63-16L-34 2L-23 26L-46 21Z','#fff8ab')
    path('M-62-15L-45 22L-47 50L-53 42Z','#ffae29')
    path('M-34 2L-18 17L-23 26Z','#ed8414')
    path('M-29 4L0-41L0-11L-18 17Z','#fff7ad')
    line('M-28 5L0-38',white,3)
  })
  path('M0-41L28 3L16 17L0-11Z','#ffdc2b')
  path('M-55 26Q0 42 55 26L51 53Q0 73-51 53Z','gold',K,4)
  line('M-48 32Q0 47 48 32',butter,3)
  line('M-44 53Q0 68 44 53','#9d3a09',3)
  for (let x of [-36,36]) {
    circle(x,43,7,K)
    circle(x,42,4.6,'jewel')
  }
  path('M0-3L24 24L21 47L0 68L-21 47L-24 24Z','gold',K,4)
  ruby(0,33,.9)
}
function showstopper() {
  start(2)
  strap(2,starMedal)
  pair(()=>{
    path('M-106 77Q-176 63-165 7Q-153-31-193-63Q-135-68-104-41L-99-86Q-71-73-64-54L-66 76Z','gold',K,6)
    path('M-104 63Q-162 46-150 5Q-138-36-173-56Q-123-56-103-24L-93-63L-77 45Z','regal',K,3)
    path('M-151-47Q-110-35-114-2Q-132-36-151-47Z','#ff58bd')
    path('M-151 9Q-150 53-108 55L-120 8Z','#411760')
    line('M-144 31Q-125 46-108 45','#ff70df',3)
    line('M-165-43Q-139-23-141 0','#ffa3f5',3)
    at(-125,7,()=>ruby(0,0,.6))
  })
  const frame='M0-86C-35-100-65-108-88-72L-115-55L-105 3Q-103 63-59 77L0 111L59 77Q103 63 105 3L115-55L88-72C65-108 35-100 0-86Z'
  at(0,5,()=>path(frame,'regal',K,7))
  path(frame,'gold',K,6)
  const inlay='M0-73Q-55-101-79-62L-101-48L-92 1Q-90 50-51 66L0 95L51 66Q90 50 92 1L101-48L79-62Q55-101 0-73Z'
  path(inlay,'regal',K,4.4)
  path('M0-69Q-62-67-86-43L-80 11Q-73 55 0 85Q73 55 80 11L86-43Q62-67 0-69Z','royal',K,4)
  pair(()=>{
    line('M-108-42L-111-54L-84-71Q-62-99-36-92',butter,3)
    line('M-95-42L-82-51M-89-23L-84 13Q-79 43-50 57','#ffa1fd',3.5)
    path('M-92-39L-70-54L-79-34L-78-18Z','#ff75d6')
    bolt(-90,-51,6.5,'gold')
    bolt(-73,56,6.5,'gold')
    line('M-54 73L0 104','#ffe299',3)
    path('M-67 38Q-81 21-73 1L-60 35Z','#db41ed')
  })
  path('M0 78L11 89L0 102L-11 89Z','jewel',K,3)
  flame()
  crown()
  spark(-66,-22,10.5)
  spark(73,57,7)
  spark(153,-31,6.5)
  save()
}

wrecker()
quickdraw()
showstopper()
