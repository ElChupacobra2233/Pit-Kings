// node tests/yard_controls.cjs. Exercise real keyboard routing, menu targets,
// job physics and save/reload without a browser or a native canvas package.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const Rig=require('../web/rig.js'),Yard=require('../web/yard.js'),routes=require('./routes.json')
const source=['overdrive','night','game'].map(k=>fs.readFileSync('web/'+k+'.js','utf8')).join('\n')
const keys={},records=new Map(),access={}
const canvas={getContext:()=>({save(){},restore(){},translate(){},scale(){}}),addEventListener(){}}
const context=vm.createContext({
 Rig,Yard,inPit:()=>false,freshName:()=>'ARM',cap:(n,a,b)=>Math.max(a,Math.min(b,n)),
 localStorage:{getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)},
 window:{matchMedia:()=>({matches:false}),addEventListener:(key,fn)=>keys[key]=fn},
 document:{querySelector:()=>canvas,addEventListener(){},getElementById:()=>access}
})
const run=code=>vm.runInContext(code,context)
run(source.slice(0,source.lastIndexOf('boot().catch')))
run(`
 let trains=0,headings=[]
 fx=k=>{if(k==='train')trains++}
 path=dot=rect=grad=glow=stripe=im=scenery=()=>{}
 label=s=>headings.push(s)
 draw=()=>{buttons=[];headings=[];if(shape)dialog()}
 started=true
`)
const press=(...sequence)=>{
 for(const key of sequence)keys.keydown({key:key==='Shift+Tab'?'Tab':key,shiftKey:key==='Shift+Tab',preventDefault(){}})
}
const reload=()=>assert(run('loadState();draw();storageOK&&save()'))
function solve(index){
 const route=routes[index]
 assert.equal(run('g.job'),index)
 for(const side of route.flips)press(side?'e':'q')
 route.order.forEach((id,i)=>{
  press(String(id+1))
  if(i===route.pulse[0]){
   run('for(let k=0;k<'+route.pulse[1]+';k++)g.step(1/120);consume()')
   press(route.pulse[2]>0?'d':'a')
  }
  run('for(let k=0;k<800;k++)g.step(1/120);consume();draw()')
 })
 assert(run("shape==='loot'&&g.won&&storageOK"))
}

reload()
run('yard.unlocked=career=17;yard.installed.fill(true);yard.seen.fill(true);yard.cleared.fill(true);yard.cleared[17]=false')
press('j','ArrowUp','Enter')
solve(17)
reload()
press('s')
assert(run("yard.complete()&&trains===1&&headings.includes('THE LAST TRAIN HOME')"))
press('Enter','ArrowUp','Enter')
solve(17)
press('s')
assert(run("trains===1&&!headings.includes('THE LAST TRAIN HOME')"))
press('Enter','ArrowRight','ArrowDown')
assert.equal(run('yardFocus'),'job0')
assert.match(access.textContent,/Job 1\./)
press('Enter')
solve(0)
const bank=run('yard.cash')
reload()
press('s','s')
assert.equal(run('yard.cash'),bank+140)
assert(run("trains===1&&!headings.includes('THE LAST TRAIN HOME')"))
press('Enter')
assert.equal(run('g.job'),1)
run('yard.installed[0]=false')
press('j','ArrowDown','Enter')
solve(0)
reload()
press('i')
assert(run("yard.complete()&&trains===2&&headings.includes('THE LAST TRAIN HOME')"))

records.clear()
reload()
press('y','ArrowDown','Enter')
assert(run('!yard.cash&&!yard.levels[0]'))
run('yard.cash=5000')
press('ArrowDown','Enter','Enter')
assert(run('yard.levels[0]===1&&yard.cash===4450'),'A fresh confirmation needs a new selection')
press('Enter','ArrowDown')
assert.equal(run('yardFocus'),'buy1','Skip maxed tools')
press('Tab')
assert.equal(run('yardFocus'),'buy2')
press('Shift+Tab',' ')
assert(run('yard.levels[1]===1&&yard.cash===2450'))
press('t')
assert.equal(run('tab'),'town')
press('y')
assert.equal(run('tab'),'work')
press('j','ArrowUp')
assert.equal(run('yardFocus'),'job0','Only one job unlocked')
press('ArrowRight','ArrowDown')
assert(!run('/^job\\d/.test(yardFocus)'),'No locked job can be selected')
press('Escape','4')
run('for(let i=0;i<100;i++)move(1/30);draw()')
assert.equal(run('shape'),'build')
press('ArrowDown','Enter')
reload()
assert(run('yard.expansion===1&&yard.cash===1700&&yard.levels.join()==="2,1,0"'))
press('F2','o','1')
assert(run('reduced&&!sparks.length&&!arcs.length'))
press('F2','r','1')
assert(run('!reduced&&sparks.length>0&&arcs.length>0'))
console.log('Browser campaign endings, replay, keyboard jobs, gear, expansion, reduced motion and reload passed.')
