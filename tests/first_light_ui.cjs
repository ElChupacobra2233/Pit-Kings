// node tests/first_light_ui.cjs [bundle.html] [--shots]
// No inventory fixtures. Only step the existing physics between inputs.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const path=require('node:path'),{chromium}=require('playwright'),routes=require('./routes.json')
const bundle=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
async function play(browser,url,device){
 const touch=device==='portrait',controller=device==='pad',errors=[]
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference',
  viewport:touch?{width:390,height:844}:{width:1360,height:800},deviceScaleFactor:touch?2:1})
 page.on('pageerror',e=>errors.push(e.message))
 const read=code=>page.evaluate(code)
 const check=async code=>assert(await read(code),code+' '+errors.join(' '))
 const wait=code=>page.waitForFunction(code,null,{timeout:30000,polling:45})
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 const step=n=>read('for(let i=0;i<'+n+'&&!g.done;i++)g.step(1/120);consume();draw()')
 async function shot(name){
  if(!process.argv.includes('--shots'))return
  const out=path.resolve('build/first-light')
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,device+'-'+name+'.png')})
 }
 async function tap(id,repeat=false){
  const [x,y]=await page.evaluate(id=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('No '+id+' on '+shape+' job '+g.job)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  if(touch){
   await page.touchscreen.tap(x,y)
   if(repeat)await page.touchscreen.tap(x,y)
  }else if(repeat)await page.mouse.dblclick(x,y)
  else await page.mouse.click(x,y)
 }
 async function solve(job){
  await read('clock+=.8;draw()')
  const route=routes[job]
  for(const f of route.flips)await tap('flip'+f)
  for(const [i,c] of route.order.entries()){
   await tap('cut'+c)
   if(i===route.pulse[0]){
    if(touch&&job===0){
     await read('for(let i=0;i<=78;i++)window.testFrame(100+i*1000/60)')
     await check('guidedDrop()&&g.balls[0].age>.29&&g.balls[0].age<.35')
     await shot('pull')
     const [x,y]=await read('(()=>{const r=canvas.getBoundingClientRect();return [r.x+(ox+319)*r.width/w,r.y+(oy+413)*r.height/h]})()')
     await page.touchscreen.tap(x,y)
     await check('!guidedDrop()&&g.field>0')
    }else{await step(route.pulse[1]);await tap(route.pulse[2]<0?'left':'right')}
   }
   await step(780)
  }
  await check("shape==='loot'&&g.won")
 }
 await page.addInitScript(controller=>{
  window.requestAnimationFrame=f=>{window.testFrame=f}
  if(!controller)return
  const device={connected:true,index:0,id:'Test',mapping:'standard',
   buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[device]})
  const frame=index=>{
   device.buttons.forEach((b,i)=>{b.pressed=i===index})
   testFrame(5000)
  }
  window.pressPad=buttons=>{
   frame()
   for(const id of buttons){frame(id);frame()}
  }
 },controller)
 await page.goto(url);await wait('started')
 await check("firstLight()&&$('access').textContent.includes('First Light')")
 if(controller){
  const press=(...buttons)=>page.evaluate(buttons=>pressPad(buttons),buttons)
  // South wakes the control strip. North launches First Light.
  await press(0);await shot('yard');await press(2)
  await check("shape==='guide'&&$('access').textContent.includes('Y starts a job')")
  await press(1,3)
  await check('!street&&!g.rush&&g.job===0')
  await press(9)
  await check("shape==='help'&&$('access').textContent.includes('LB or RB')")
  await shot('manual');await press(0)
  await press(0);await step(18);await press(4);await step(780)
  await check("modeLine().includes('Cut 2 more')")
  await press(0);await step(780);await press(15,0);await step(780)
  await press(0,14)
  await check("shape==='loot'&&$('access').textContent.includes('Restore Powerhouse')")
  await shot('restore')
  await press(14);await check("$('access').textContent.includes('$140')")
  await press(15,0,4);await check("shape==='yard'&&tab==='work'&&yard.installed[0]")
  await press(1,1);await check("street&&!firstLight()")
 }else if(touch){
  for(const [width,height] of [[360,640],[390,844]]){
   await page.setViewportSize({width,height})
   await read('size();draw()')
   await tap('help')
   await check("shape==='guide'&&$('access').textContent.includes('Tap a station')")
   await check("buttons.every(b=>b.h*canvas.getBoundingClientRect().height/h>=40)")
   await shot('guide-'+width);await tap('back')
  }
  await shot('yard');await tap('campaign');await shot('job')
  await tap('help')
  await check("shape==='help'&&$('access').textContent.includes('Tap LEFT or RIGHT')")
  await check("buttons.every(b=>b.h*canvas.getBoundingClientRect().height/h>=40)")
  await shot('manual');await tap('resume')
  for(let i=0;i<4;i++){
   await solve(i)
   await tap(i===1?'sell':'install',true)
   await check("shape==='receipt'&&yard.pending===-1")
   if(i===1)await wait('performance.now()-relicTap.at>350')
   if(i<3)await tap('next')
  }
  await check("buttons.find(b=>b.id==='garage').h*canvas.getBoundingClientRect().height/h>=24")
  await shot('garage');await tap('garage');await check("shape==='garage'")
 }else{
  await keys('Enter');await check('!street&&!g.rush&&g.job===0')
  await keys('h')
  await check("shape==='help'&&$('access').textContent.includes('Press A or D')")
  await shot('manual')
  await keys('Escape','l','e');await check('g.rush&&!street')
  await keys('l')
  await page.keyboard.down('ArrowRight');await read('move(.05)');await page.keyboard.up('ArrowRight')
  await keys('Enter');await check('g.rush&&!street')
  await keys('l','h');await check("shape==='guide'")
  await shot('guide');await keys('Escape')
  await keys('Tab');await check("yardFocus==='campaign'")
  await shot('yard');await keys('Enter')
  await check("!street&&!g.rush&&g.job===0&&modeLine().includes('#4')")
  await keys('4');await step(36);await keys('a');await step(780)
  await check("g.score===200&&!yard.cash&&modeLine().includes('Cut 2 more')")
  await shot('quota');await keys('3');await step(780);await keys('2');await step(780)
  await keys('Enter',' ','Shift+Tab')
  await check("shape==='loot'&&yardFocus==='install'")
  await shot('restore');await keys('ArrowRight')
  await check("yardFocus==='sell'&&$('access').textContent.includes('$140')")
  await page.reload();await wait('started')
  await keys('Enter');await check("shape==='loot'&&!yardFocus&&yard.pending===0")
  await keys('Tab','Enter');await check("shape==='receipt'&&yard.installed[0]")
  await tap('again');await solve(0);await keys('Enter')
  await check("shape==='loot'&&!yardFocus")
  const cash=await read('yard.cash')
  await keys('ArrowLeft');await check("yardFocus==='sell'")
  await keys('Enter');assert.equal(await read('yard.cash'),cash+140)
  await keys('Tab','Tab','Tab');await check("yardFocus==='yard'")
  await keys('Enter');await check("shape==='yard'&&tab==='work'")
  await keys('Escape','Enter');await check('g.job===1&&!shape')
  await keys('3');await step(36);await keys('a');await step(780)
  await check("g.captured&&g.score===150&&modeLine().includes('$130 more')")
  await shot('shortfall');await keys('4');await step(780);await keys('2');await step(780)
  await keys('Tab');await check("shape==='miss'&&yardFocus==='home'")
  await keys('ArrowRight','ArrowRight','Enter');await solve(1)
  await tap('sell',true);await check("shape==='receipt'&&yard.pending===-1")
  await tap('home');await check('street&&!firstLight()');await shot('return')
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log(device+' opening, cuts, claim focus and navigation passed.')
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
  const url='http://127.0.0.1:'+server.address().port+'/'
  for(const device of ['desktop','portrait','pad'])await play(browser,url,device)
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
