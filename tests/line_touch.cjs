// node tests/line_touch.cjs [bundle.html] [--shots]
// A fresh phone earns a conveyor and a Viper arm from the opening job, a cup
// and three deliveries, then restores Tin with paid shifts. Inputs are
// Chromium touch events. Only the 120 Hz salvage and combat clocks are stepped.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const path=require('node:path'),{chromium}=require('playwright')
const routes=require('./routes.json'),duels=require('./duels.json')
const bundle=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const out=path.resolve('build/line-touch')
async function test(browser,url){
 const portrait={width:390,height:844}
 const page=await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const faults=[]
 page.on('pageerror',e=>faults.push(e.message))
 const read=code=>page.evaluate(code)
 const wait=code=>page.waitForFunction(code,null,{timeout:36000,polling:60})
 const check=async code=>assert(await read(code),code+' • '+faults.join(' '))
 const state=()=>read('yard.dump()')
 const reload=async()=>{const before=await state();await page.reload();await wait('started');assert.deepEqual(await state(),before)}
 const freeze=()=>read('window.stepOnly=true')
 const resume=()=>read('window.stepOnly=false')
 async function shot(name){
  if(!process.argv.includes('--shots'))return
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,name+'.png')})
 }
 async function position(id){
  return page.evaluate(id=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('Missing '+id+' on '+shape+' ('+buttons.map(b=>b.id).join(', ')+')')
   const x=b.x+b.w/2,y=b.y+b.h/2,px=r.x+x*r.width/w,py=r.y+y*r.height/h
   if(hit(x,y)!==id||document.elementFromPoint(px,py)!==canvas)throw Error(id+' covered or clipped')
   return [px,py]
  },id)
 }
 async function tap(...list){for(const id of list)await page.touchscreen.tap(...await position(id))}
 async function doubleTap(id){
  const point=await position(id)
  await page.touchscreen.tap(...point)
  await page.touchscreen.tap(...point)
 }
 async function guardOverlay(){
  // The first finger closes the blueprint grid. Another finger would
  // immediately hit the newly exposed Restore button without a guard.
  const before=await state(),[x,y]=await position('buildTin')
  await tap('plans')
  const [left,top]=await position('socket24')
  const session=await page.context().newCDPSession(page)
  const touchPoints=[{x:left,y:top,id:0},{x,y,id:1}]
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints})
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await session.detach()
  await check("lineDesk.page==='workshop'&&lineDesk.selection===24")
  assert.deepEqual(await state(),before)
  await wait('performance.now()>=lineDesk.ignoreSpend')
 }
 async function shift(route){
  const step=n=>read('for(let i=0;i<'+n+'&&!g.done;i++)g.step(1/120);consume();draw()')
  await read('clock+=.8;draw()')
  for(const flip of route.flips)await tap('flip'+flip)
  for(const [i,part] of route.order.entries()){
   await tap('cut'+part)
   if(i===route.pulse[0]){
    await step(route.pulse[1]);await tap(route.pulse[2]<0?'left':'right')
   }
   await step(780)
  }
  await check('over&&g.won&&g.settled')
  await resume()
  if(await read('g.rush'))await wait("shape==='rushResult'")
  else{
   await tap(await read("yard.installed[yard.pending]?'sell':'install'"))
   await wait('!relicTap||performance.now()-relicTap.at>=350')
  }
  await tap('home')
 }
 async function job(i){
  await freeze();await tap('campaign');await check('g.job==='+i)
  await shift(routes[i])
 }
 async function duel(i){
  await freeze();await tap('night')
  if(i>=3)await tap('wing1')
  await tap('duel'+i);await shift(duels[i])
 }
 async function expand(){
  const before=await state()
  await tap('stop3');await wait("shape==='build'")
  const cost=await read('yard.plans[yard.expansion].cost')
  await tap('buildnow')
  assert.equal(await read('yard.expansion'),before.expansion+1)
  assert.equal(await read('yard.cash'),before.cash-cost)
 }
 async function stock(expected){
  assert.deepEqual(await read('yard.line.stock'),expected)
 }
 async function repair(stage,expected){
  await reload()
  await tap('sorting')
  const cost=await read('yard.project_quote().cost'),before=await state()
  assert.equal(before.line.stage,stage)
  await check('yard.project_quote().ready')
  if(!stage)await guardOverlay()
  await doubleTap('buildTin')
  await check("lineDesk.page==='receipt'&&lineDesk.ticket.project")
  assert.equal(await read('yard.line.stage'),stage+1)
  assert.equal(await read('yard.cash'),before.cash-cost)
  await stock(expected);await shot('portrait-stage'+(stage+1))
  console.log('Repair '+(stage+1)+' paid once, $'+(before.cash-cost)+' remaining.')
 }
 async function catalogue(){
  await check("lineDesk.page==='catalogue'")
  for(let i=0;i<28;i++)await position('socket'+i)
 }
 async function bout(target){
  if(target!==1)await tap('aim'+target)
  for(let i=0;i<26&&!await read('pit.done');i++){
   const move=await read('pit.energy===3&&pit.target===1?3:(pit.intent+2)%3')
   await tap('attack'+move);await read('clock+=1.3;ringTick();draw()')
  }
  await check("ringPanel==='result'&&pit.won")
 }
 await page.addInitScript(()=>{
  const next=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=callback=>next(function tick(time){
   if(window.stepOnly&&callback.name==='frame')next(tick)
   else callback(time)
  })
  addEventListener('pointerdown',e=>{
   if(!e.isTrusted||e.pointerType!=='touch')throw Error('Expected a trusted touch')
  },true)
 })
 await page.goto(url);await wait('started')
 await check("!buttons.some(b=>b.id==='sorting')&&!yard.expansion")
 await job(0);await freeze();await tap('office','follow');await bout(2)
 await tap('proceed');await bout(3)
 await tap('proceed');await bout(1)
 await tap('garage','home');await resume()
 await check('street&&!shape&&yard.cups[0]===1&&yard.rack[3][3]&&!yard.expansion')
 await expand();await reload()
 await tap('sorting');await check("shape==='line'&&lineDesk.page==='workshop'&&lineBand()>0")
 await shot('portrait-empty')
 const empty=await state()
 await tap('buildTin','makeSocket')
 assert.deepEqual(await state(),empty)
 await tap('sortGate2')
 assert.deepEqual(await read('yard.line.gates'),[1,1])
 await reload()
 await tap('sorting','sortGate1','sortGate3')
 assert.deepEqual(await read('yard.line.gates'),[0,0])
 await tap('sortGate4','sortGate5','sortGate0','sortBack')
 assert.deepEqual(await state(),empty)

 await duel(0);await stock([2,1])
 await duel(3);await stock([5,3])
 await job(1);await stock([7,4])
 const earned=await state()
 await tap('sorting')
 await check('lineDesk.selection===14&&lineDesk.delivery.gain.join()==="2,1"')
 await wait('lineDesk.previousDrop>=0');await shot('portrait-delivery')
 await tap('planNext','planPrev','plans')
 await catalogue()
 await shot('portrait-plans')
 // Rotate with the grid open. Taps must use the new geometry, including
 // the bottom-right and top-left sockets, without buying from underneath.
 await page.setViewportSize({width:844,height:390});await wait('!mobile')
 await catalogue();await shot('landscape-plans')
 await tap('socket27');await check('lineDesk.selection===27')
 await page.setViewportSize({width:360,height:640});await wait('mobile&&!lineBand()')
 await tap('plans','socket0');await check('lineDesk.selection===0')
 await tap('plans','socket14');await check('lineDesk.selection===14')
 await shot('portrait-compact')
 assert.deepEqual(await state(),earned)
 await tap('sortBack');await reload()
 await page.setViewportSize(portrait);await wait('document.body.clientWidth===390')
 await tap('sorting');await check('!lineDesk.delivery&&lineDesk.selection===14')
 await doubleTap('makeSocket')
 await check("lineDesk.page==='receipt'&&yard.rack[2][3]")
 await stock([0,2]);assert.equal(await read('yard.cash'),earned.cash-150)
 await shot('portrait-arm')
 await tap('sortContinue')
 await check("shape==='garage'&&rackSlot===2&&inspect===3")
 assert.deepEqual(await read('yard.fit'),earned.fit)
 await tap('fit3','home');await reload();await check('yard.fit[2]===3')
 console.log('Paid once for Viper arm. Preview, deliberate fitting and reload passed.')

 for(const i of [1,2,4])await duel(i)
 await job(2);await duel(5);await stock([11,10])
 // The frame is affordable now. Entering a cup must lock it and both gates.
 const unlocked=await state()
 await tap('garage','cups','cup0','pause','home','sorting')
 const locked=await state()
 assert.equal(locked.tier,0)
 await tap('sortGate1','sortGate4','buildTin','makeSocket')
 assert.deepEqual(await state(),locked)
 await tap('sortBack','garage','withdraw','retire','home')
 assert.deepEqual(await state(),unlocked)

 await repair(0,[1,6])
 await tap('sortAgain','sortGate2','sortBack')
 await expand();await expand();await reload()
 for(let i=3;i<=7;i++)await job(i)
 await repair(1,[1,1])
 await tap('sortAgain','plans','socket16','routeAuto')
 await shot('portrait-priority')
 await tap('choose3');await check("yard.foreman.mode==='part'&&yard.foreman.slot===0&&yard.foreman.family===4")
 await reload();await tap('sorting','sortGate2')
 await check("yard.foreman.mode==='off'&&yard.line.gates.join()==='1,1'")
 for(const [i,mode] of [[1,'balance'],[0,'off'],[2,'project']]){
  await tap('routeAuto','choose'+i)
  assert.equal(await read('yard.foreman.mode'),mode)
 }
 await tap('sortBack');await reload()
 for(let i=8;i<18;i++)await job(i)
 await check('yard.complete()');await stock([16,16])
 for(let i=0;i<4;i++)await duel(0)
 await stock([24,20]);await repair(2,[4,0])
 await check("yard.foreman.mode==='balance'")
 await tap('sortContinue');await reload()
 await page.emulateMedia({reducedMotion:'reduce'});await wait('reduced')
 await tap('sorting');await shot('portrait-restored')
 const done=await state()
 assert.equal(done.cash,7085)
 await tap('buildTin','routeAuto','choose2','sortBack')
 assert.deepEqual(await state(),done)
 await check('!scrollX&&!scrollY&&visualViewport.scale===1')
 assert.deepEqual(faults,[])
 console.log('All 18 jobs, 6 contracts, first cup, 3 expansions, Tin restored. Final cash $'+done.cash+'.')
}
async function run(){
 const data=fs.readFileSync(bundle)
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(data)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({executablePath,headless:true})
  await test(browser,'http://127.0.0.1:'+server.address().port+'/')
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
