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
 document:{querySelector:()=>canvas,addEventListener:(key,fn)=>keys[key]=fn,getElementById:()=>access}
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

// A final drop fixes the result before the 0.84 s celebration ends.
// Stop inside that interval and try the shortcuts that used to reroll it.
function ticks(n){run('for(let i=0;i<'+n+';i++){g.step(1/120);consume()}')}
function finalLanding(){
 run('for(let i=0;i<900&&g.cool===0;i++){g.step(1/120);consume()}')
 assert(run('g.cool>0&&g.cool<.02&&g.settled&&!g.done&&!over&&storageOK'))
 const stored=records.get('cut_iron_07')
 assert.equal(JSON.stringify(JSON.parse(stored).yard),run('JSON.stringify(yard.dump())'))
 ticks(35)
 press('r','l','y','j','n','p','Escape')
 keys.blur()
 context.document.hidden=true
 keys.visibilitychange()
 context.document.hidden=false
 keys.visibilitychange()
 assert(run("!street&&!paused&&!shape&&!over&&g.settled&&!g.done&&!yard.finish(g)"))
 assert.equal(records.get('cut_iron_07'),stored)
}
for(const mode of ['loss','win','wait']){
 run('yard.restore({seed:14958770,rank:9,levels:[2,2,2],expansion:3,mod:5,wins:Array(6).fill(1),built:Array(6).fill(true)});career=0')
 press('l','o','5')
 ticks(18)
 assert(run('g.balls.length&&!g.settled&&!yard.finish(g)'))
 press('r')
 assert(run('yard.rank===9&&yard.seed===14958770&&!yard.spins&&!g.balls.length'))
 if(mode!=='loss')press('q')
 for(const id of [4,3,2,1,4,0,5]){
  if(run('!g.parts['+id+'].alive||!g.cuts'))continue
  press(String(id+1));ticks(36)
 }
 finalLanding()
 const won=mode!=='loss'
 assert.equal(run('g.score'),won?2982:837)
 if(mode==='wait'){
  ticks(64)
  assert(run('!g.done&&!over&&yard.spins===1'))
  ticks(2)
  assert(run('g.done&&over&&yard.spins===1'))
 }
 reload()
 assert(run('street&&yard.spins===1&&yard.seed===9114807'))
 assert.equal(run('yard.cash'),won?3232:0)
 assert.equal(run('yard.rank'),won?10:1)
}
// One ordinary relic choice survives a close on the landing frame.
run('yard.restore({seed:74,unlocked:1});go(1)')
for(const key of ['1','2','3']){
 press(key)
 if(key!=='3')ticks(800)
}
finalLanding()
const landed=run('yard.cash'),sale=run('yard.relics[yard.pending].price')
reload()
assert(run("shape==='loot'&&g.settled&&g.done&&!yard.finish(g)"))
press('s','s')
assert.equal(run('yard.cash'),landed+sale)
run('yard.restore({seed:74});career=0;go(18,0)')
for(const key of ['2','5','4']){
 press(key)
 if(key!=='4')ticks(800)
}
finalLanding()
reload()
assert(run('street&&yard.wins[0]===1&&yard.cash===690&&yard.bounty(0)===0'))
console.log('Browser last-drop settlement, early reset, interruption, bounty, reload and timing passed.')
