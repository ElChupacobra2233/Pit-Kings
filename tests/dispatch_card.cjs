// Hanging timecard for the old terminal. Run node tests/dispatch_card.cjs.
// Two 232 × 206 cells, selected on the right. Portrait center (116,79),
// width 114. Caption center (116,153), then three 32 × 10 insets at
// (60 + i * 40,174). All lettering and progress belong to the game.
'use strict'
const fs=require('node:fs')
const ink='#061328',navy='#10233b',cream='#fff1b0',gold='#ffba2d'
let out='<svg xmlns="http://www.w3.org/2000/svg" width="464" height="206" viewBox="0 0 464 206">\n<defs>\n'
function grad(id,...colors){
  const steps=colors.map((col,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+col+'"/>')
  out+='<linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1">'+steps.join('')+'</linearGradient>\n'
}
const color=f=>!f?'none':f[0]==='#'?f:'url(#'+f+')'
function path(d,f,s,w=3,alpha=1){
  out+='<path d="M'+d+'" fill="'+color(f)+'"'+(s?' stroke="'+color(s)+'" stroke-width="'+w+'"':'')+(alpha<1?' opacity="'+alpha+'"':'')+'/>\n'
}
const p=(d,f,s=ink,w=3)=>path(d+'Z',f,s,w)
const fill=(d,f,a=1)=>path(d+'Z',f,null,0,a)
const line=(d,s=ink,w=3,a=1)=>path(d,null,s,w,a)
const dot=(x,y,r,...a)=>path((x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z',...a)
function group(t,draw){
  out+='<g transform="'+t+'">\n'
  draw()
  out+='</g>\n'
}
function pair(draw){
  draw()
  group('translate(232 0) scale(-1 1)',draw)
}
function rivet(x,y,r=4){
  dot(x,y+1,r+1.3,ink)
  dot(x,y,r,'chrome',ink,1.4)
  line((x-1.7)+' '+(y+1.4)+'l3.4-2.8',ink,1.4)
}
function card(lit){
  const shell=lit?'brass':'tin',trim=lit?gold:'#658b9e'
  const paint=lit?'promoted':'board'
  const edge=lit?cream:'#b7cacc'
  p('22 15H210L229 35V179L212 202H20L3 179V35',shell,ink,4)
  p('24 21H208L222 35V177L208 195H24L10 177V35',paint,ink,3.4)
  // Punch holes and torn corners at the margins of the clock-in slip.
  p('32 25H200L216 41V120L206 132H27L16 121V41',lit?'paid':'slip',ink,2.8)
  pair(()=>{
    for(let i=0;i<7;i++){
      let y=42+i*12
      p('24 '+y+'h8v6h-8',lit?'#965630':'#30516b',null)
      line('24 '+(y+6)+'h8',edge,1.4)
    }
    line('42 28V129',lit?'#a76532':'#527e8d',1.7)
    fill('24 40L31 29H52L45 34H31',edge,.8)
    fill('16 124L39 128V134H21','#72372e',.5)
  })
  // Portrait backing and pressed enamel keeper.
  p('49 38L62 24H170L183 38V132H49',lit?'selected':'port',ink,3.2)
  dot(116,84,59,null,lit?'#fad887':'#6395a9',1.7)
  dot(116,84,53,null,lit?'#e5b861':'#5a98a4',1)
  for(let i=-5;i<=5;i++)group('rotate('+(i*12)+' 116 84)',()=>{
    line('116 26V32',edge,2,.64)
  })
  p('7 133L19 125 55 126 64 131H168L177 126H212L225 135V175L208 193H24L7 175',paint,ink,3.6)
  line('25 130H52L61 136H171L180 130H206',trim,2.2)
  p('22 137H210L217 145V162L210 169H22L15 162V144',lit?'#112338':'#0b1c32',ink,1.9)
  line('26 166H206',lit?'#ad7434':'#2d485f',1.8)
  for(let x of [60,100,140]){
    p((x-2)+' 172h36v14h-36',ink,null)
    fill(x+' 174h32v10h-32','#26425a')
    line(x+' 186h32',lit?'#da994d':'#608099',1.7)
  }
  pair(()=>{
    p('13 174L22 171 41 172 53 182 45 193H25',shell,ink,2.9)
    rivet(33,182,4.8)
    p('23 17L29 4H64L72 14V22L65 33H31L23 24',shell,ink,3.7)
    p('35 8H61L64 21 59 27H40L33 20','hinge',ink,2.3)
    line('38 11H59',edge,2)
    rivet(48,18,4.7)
    fill('10 40L16 34 12 52V69L8 77',edge)
    if(lit){
      line('5 39V124',cream,2.7)
      line('15 26L23 18M7 161V181L21 199H61',cream,2.3)
    }
  })
  p('80 17H152L142 28H90',shell,ink,2.6)
  line('94 22H138',ink,5.4)
  line('95 22H136',lit?'#fff5a8':'#2d5771',3)
  if(lit){
    line('68 199H164',cream,2.2)
    line('87 15H145',cream,2)
  }
}
grad('brass','#fff6a6','#ffbd31','#ff8f26','#ffbd29')
grad('tin','#8aafbc','#5a7e8a','#2e536b','#577982')
grad('chrome','#f0fffd','#8da6af','#3d4861')
grad('hinge','#91abb5','#435871','#253853')
grad('slip','#aec7bb','#86a9a8','#54788c')
grad('paid','#fff9c6','#f0c86d','#bc7d41')
grad('port','#122238','#304c67','#398398')
grad('selected','#183450','#276a85','#64c0bd')
grad('board','#264662','#142b43','#203952')
grad('promoted','#934923','#604332','#8f5033')
out+='</defs><g stroke-linecap="round" stroke-linejoin="round">\n'
card(false)
group('translate(232 0)',()=>card(true))
fs.writeFileSync('CutForParts/art/dispatch_card.svg',out+'</g></svg>\n')
