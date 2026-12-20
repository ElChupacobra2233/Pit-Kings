// Optional real-browser test. Run python3 web/build.py first, then
// node tests/builds_ui.cjs [path-to-bundle] [--shots] with Playwright.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const file=process.argv.slice(2).find(arg=>arg!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const shots=path.resolve('build/builds-ui')
async function test(browser,portrait){
 const page=await browser.newPage({
  viewport:portrait?{width:390,height:844}:{width:1360,height:800},
  hasTouch:portrait,isMobile:portrait,deviceScaleFactor:portrait?2:1,
  reducedMotion:portrait?'reduce':'no-preference'
 })
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 // Serve the offline file directly from memory with a stable storage origin.
 const url='http://127.0.0.1/pit-kings.html'
 await page.route('**/*',route=>{
  if(route.request().url()===url)return route.fulfill({path:path.resolve(file),contentType:'text/html'})
  errors.push(route.request().url())
  return route.abort()
 })
 const key=k=>page.keyboard.press(k)
 const read=code=>page.evaluate(code)
 const until=code=>page.waitForFunction(code,null,{timeout:12000})
 const check=async code=>assert(await read(code),code)
 const click=async id=>{
  const [x,y]=await page.evaluate(id=>{
   const b=buttons.find(button=>button.id===id),r=canvas.getBoundingClientRect()
   if(!b)throw Error('No control '+id+' on '+shape)
   return [r.left+(b.x+b.w/2)*r.width/w,r.top+(b.y+b.h/2)*r.height/h]
  },id)
  if(portrait)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
 }
 const settled=()=>until('[...coatCache.values()].every(v=>v.cv)')
 async function shot(name){
  await settled()
  if(!process.argv.includes('--shots'))return
  fs.mkdirSync(shots,{recursive:true})
  await page.screenshot({path:path.join(shots,(portrait?'phone':'desktop')+'-'+name+'.png')})
 }
 async function reload(){
  const state=await read('yard.dump()')
  await page.reload();await until('started')
  assert.deepEqual(await read('yard.dump()'),state)
  await key('g')
 }
 await page.goto(url)
 await until('started')
 await key('g');await shot('garage')
 if(portrait)await click('builds')
 else await key('b')
 await check("shape==='builds'&&yard.callsign===''&&yard.paint===0")
 await shot('empty')
 await key('Enter');await check('!yard.builds[0].fit')
 await click('store');await key('ArrowLeft');await check('yard.paint===5')
 await key('n')
 const field=page.getByRole('textbox')
 await field.fill('fang?!');await check("document.getElementById('apply-name').disabled")
 await key('Escape');await check("shape==='builds'&&yard.callsign===''&&document.activeElement===canvas")
 // Check focus in the same task as submit, before the browser can paint.
 await key('n')
 await check(`(()=>{document.querySelector('#nameplate form').requestSubmit();return document.activeElement===canvas})()`)
 await key('n');await page.locator('#cancel-name').click()
 await check('document.activeElement===canvas')
 await click('rename')
 await check("document.activeElement.id==='callsign'")
 await page.keyboard.type('bolt-7')
 await shot('rename')
 await key('Enter');await check("yard.callsign==='BOLT-7'&&yard.paint===5&&!muted&&shape==='builds'")
 await reload();await check("yard.callsign==='BOLT-7'&&yard.paint===5")
 await key('b');await key('2');await key('s')
 await check('yard.builds[1].paint===5&&yard.builds[0].paint===0')
 await click('rename');await page.locator('#auto-name').click()
 await check("yard.callsign===''&&buildName(yard)==='DUST JACK'&&document.activeElement===canvas")
 await key('Escape');await key('ArrowRight');await key('3');await key('ArrowRight')
 await click('builds');await click('paint3');await click('rename')
 await field.fill('rivet king-007')
 await page.locator('#apply-name').click()
 await click('bay2');await click('store')
 await check("yard.fit.join()==='3,0,1,0'&&yard.builds[2].callsign==='RIVET KING-007'")
 await shot('roster')
 await key('ArrowDown');await key('s');await shot('replace')
 await key('s');await key('2');await key('n')
 await check("overwrite==='cancel'&&yard.paint===3&&bay===0&&yard.builds[0].paint===0")
 await key('Enter');await check('!overwrite&&yard.builds[0].paint===0')
 await key('s');await key('ArrowRight');await check("overwrite==='replace'")
 await key('Escape');await check('!overwrite&&yard.builds[0].paint===0')
 await click('load')
 await check("yard.fit.join()==='0,0,0,0'&&yard.callsign===''&&yard.paint===0")
 for(let paint=0;paint<6;paint++){
  await click('paint'+paint)
  await settled()
  assert.equal(await read('yard.paint'),paint)
 }
 await check('coatCache.size===25')
 await key('ArrowRight');await check('yard.paint===0')
 await click('paint4');await click('store')
 if(portrait)await click('replace')
 else{await key('Tab');await key('Enter')}
 await check("yard.builds[0].paint===4&&yard.builds[1].paint===5&&yard.builds[2].paint===3")
 await key('ArrowUp');await key('Enter');await shot('loaded')
 await check("yard.callsign==='RIVET KING-007'&&yard.fit.join()==='3,0,1,0'&&yard.paint===3")
 await reload();await shot('fitted')
 await key('b');await key('2');await key('Enter');await key('b')
 await check("shape==='garage'&&yard.callsign==='BOLT-7'&&yard.paint===5")
 await click('cups');await click('cup0')
 await check('pit.parts.join()===pit.enemy.parts.join()')
 await shot('mirror')
 // These two identical Miners must have different shoulders. Check actual
 // pixels from the idle pose, allowing for a few pixels of breathing motion.
 const paint=await page.evaluate(()=>{
  const scale=mobile?.89:.987,left=mobile?205:348,floor=mobile?820:561
  const sample=x=>{
   const y=floor-246*scale
   const pixels=ctx.getImageData((x-7)*canvas.width/w,(y-7)*canvas.height/h,
    14*canvas.width/w,14*canvas.height/h).data
   let warmth=0
   for(let i=0;i<pixels.length;i+=4)warmth+=pixels[i]-pixels[i+2]
   return warmth*4/pixels.length
  }
  const shoulder=left-66*scale
  return [sample(shoulder),sample(w-shoulder)]
 })
 assert(paint[0]<-40&&paint[1]>40,'Expected Deep Tide and Factory shoulders, got '+paint)
 for(let i=0;i<18&&!await read('pit.done');i++){
  await until('animTime()>=strikeLen()')
  await key(String(await read('pit.energy===3?4:(pit.intent+2)%3+1')))
 }
 await until("ringPanel==='result'");await shot('victory')
 await check('pit.won&&yard.tier===0&&yard.bout===1')
 await reload();await key('b')
 await check("shape==='cups'&&yard.paint===5&&yard.callsign==='BOLT-7'&&yard.cash===0")
 await key('x');await key('Enter');await click('builds')
 await check("shape==='builds'&&yard.builds.every(b=>b.fit)&&yard.tier<0")
 await shot('persisted')
 assert.deepEqual(errors,[])
 console.log(portrait?'Portrait touch and reduced motion passed.':'Desktop keyboard and mouse passed.')
 await page.close()
}
async function run(){
 const browser=await chromium.launch({executablePath,headless:true})
 try{await test(browser,false);await test(browser,true)}
 finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
