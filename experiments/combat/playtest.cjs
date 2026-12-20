// Build first. Run with Playwright and Chromium available. --shots retains frames.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const build=path.resolve(__dirname,'../../build')
const html=fs.readFileSync(path.join(build,'Pit_Kings_Combat_Lab.html'),'utf8')
const shots=path.join(build,'combat-lab')
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const faults=[]
async function open(browser,portrait=false,virtual=true){
 const page=await browser.newPage({hasTouch:portrait,reducedMotion:portrait?'reduce':'no-preference',
  viewport:portrait?{width:480,height:815}:{width:1360,height:800},deviceScaleFactor:portrait?2:1})
 page.on('pageerror',e=>faults.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))faults.push('Network request '+r.url())})
 if(virtual){
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await page.clock.pauseAt(new Date('2026-01-01T00:00:05Z'))
 }
 await page.setContent(html)
 await page.waitForFunction('started',null,{timeout:10000,polling:100})
 return page
}
async function snap(page,name){
 if(!process.argv.includes('--shots'))return
 fs.mkdirSync(shots,{recursive:true})
 await page.screenshot({path:path.join(shots,name+'.png')})
}
async function click(page,id,touch=false){
 const [x,y]=await page.evaluate(id=>{
  const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
  if(!b)throw new Error('Missing button '+id)
  return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
 },id)
 if(touch)await page.touchscreen.tap(x,y)
 else await page.mouse.click(x,y)
}
async function play(page,index,delay,touch=false){
 const key=k=>page.keyboard.press(k)
 const skip=ms=>page.clock.fastForward(ms)
 if(touch)await click(page,'mode'+index,true)
 else await key('qwe'[index])
 if(touch)await click(page,'aim3',true)
 else{await key('t');await key('t')}
 assert.equal(await page.evaluate(()=>pit.target),3)
 for(let t=0;t<24;t++){
  const {move,limit}=await page.evaluate(()=>({
   move:pit.energy===3?3:(pit.intent+2)%3,limit:remaining()*1000
  }))
  await skip(Math.min(delay,Math.ceil(limit)+20))
  if(t===0&&delay===500)await snap(page,(touch?'portrait-':'desktop-')+index)
  if(touch&&delay<limit)await click(page,'attack'+move,true)
  else await key(String(move+1)) // A late key lands during impact and must be ignored.
  assert.equal(await page.evaluate(()=>pit.turn),t+1)
  if(await page.evaluate(()=>pit.done)){
   await skip(1200)
   assert(await page.evaluate(()=>stage==='menu'&&yard.cash===0&&yard.tier===-1))
   return page.evaluate(()=>result)
  }
  await skip(touch?220:900)
  assert(await page.evaluate(()=>active()))
 }
 throw new Error('Bout did not end')
}
async function verify(browser){
 assert.doesNotMatch(html,/localStorage|sessionStorage|indexedDB/)
 const desktop=await open(browser)
 await snap(desktop,'select')
 await click(desktop,'mode1')
 await desktop.clock.fastForward(550)
 await click(desktop,'pause')
 const frozen=await desktop.evaluate(()=>remaining())
 await desktop.clock.fastForward(20000)
 assert.equal(await desktop.evaluate(()=>remaining()),frozen)
 await click(desktop,'resume')
 await desktop.clock.fastForward(900)
 assert.deepEqual(await desktop.evaluate(()=>[pit.turn,pit.hp,misses]),[1,78,1])
 await desktop.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert.equal(await desktop.evaluate(()=>stage),'pause')
 await desktop.keyboard.press('l')
 // Hybrid pauses once on reaching full charge. Holding it must not freeze the clock.
 await desktop.keyboard.press('e')
 for(const move of ['3','2']){
  await desktop.keyboard.press(move)
  await desktop.clock.fastForward(900)
 }
 await desktop.clock.fastForward(7000)
 assert(await desktop.evaluate(()=>pit.turn===2&&thinking()&&pit.energy===3))
 await desktop.keyboard.press('1')
 await desktop.clock.fastForward(900)
 assert(await desktop.evaluate(()=>pit.energy===3&&!thinking()))
 await desktop.keyboard.press('p');await desktop.keyboard.press('l')
 for(const delay of [500,1600,2300]){
  const row=[]
  for(let i=0;i<3;i++)row.push(await play(desktop,i,delay))
  console.log(delay+'ms',JSON.stringify(row))
  assert(row[0].won&&row[0].condition===90&&row[0].misses===0)
  if(delay===500){
   assert.deepEqual(row[0],row[1])
   assert.deepEqual(row[0],row[2])
  }else if(delay===1600){
   assert(!row[1].won&&row[2].won&&row[1].misses>row[2].misses)
   await snap(desktop,'comparison')
  }else assert(!row[1].won&&row[1].turns===row[1].misses)
 }
 await desktop.close()
 const mobile=await open(browser,true)
 for(let i=0;i<3;i++)assert((await play(mobile,i,500,true)).won)
 await snap(mobile,'portrait-results')
 await mobile.close()
 // Exercise an unmodified browser clock as well as the repeatable response sweeps.
 const live=await open(browser,false,false)
 await live.keyboard.press('w')
 await live.waitForFunction('pit.turn===1',null,{timeout:10000})
 assert(await live.evaluate(()=>misses===1&&pit.hp===78))
 await live.close()
 assert.deepEqual(faults,[])
 console.log('Chromium passed. Three clocks, targeting, deadlines, pause, blur, touch, reduced motion and no storage.')
}
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath})
 try{await verify(browser)}finally{await browser.close()}
})().catch(err=>{console.error(err,faults);process.exitCode=1})
