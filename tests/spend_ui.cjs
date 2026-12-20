// node tests/spend_ui.cjs [bundle.html]. Real clicks and taps on successive
// screens. Only the starting wallet, cleared contract and two spares are seeded.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const {chromium}=require('playwright')
const file=process.argv[2]||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
async function exercise(browser,url,width,height){
 const touch=width<1000
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:{width,height}})
 const read=s=>page.evaluate(s),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const keys=async(...ks)=>{for(const k of ks)await page.keyboard.press(k)}
 const point=id=>page.evaluate(id=>{
  const r=canvas.getBoundingClientRect()
  let x,y
  if(id==='overlap'){
   // An overlapping patch of wall opens Expand and then sits over Build.
   x=mobile?750:1040;y=mobile?560:249
   if(hit(x,y)!=='stop3')throw Error('Expected expansion station')
  }else{
   const b=buttons.filter(b=>b.id===id).at(-1)
   if(!b)throw Error('Missing '+id+' in '+shape)
   x=b.x+b.w/2;y=b.y+b.h/2
  }
  return [r.x+x*r.width/w,r.y+y*r.height/h]
 },id)
 const tap=async(id,twice=false)=>{
  const [x,y]=await point(id)
  if(touch){await page.touchscreen.tap(x,y);if(twice)await page.touchscreen.tap(x,y)}
  else if(twice)await page.mouse.dblclick(x,y)
  else await page.mouse.click(x,y)
 }
 const snapshot=async()=>{
  const state=await read('yard.dump()')
  assert.deepEqual(await read('JSON.parse(localStorage.getItem(profileKey)).yard'),state)
  return state
 }
 const wait=()=>page.waitForFunction('started',null,{polling:30,timeout:60000})
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>window.testFrame=f})
 await page.goto(url);await wait()
 await read(`muted=true;yard.restore({seed:74,cash:5000,wins:[1],spares:[1,2].map(id=>({
  id,slot:2,family:0,condition:90,fresh:false}))});save();draw()`)
 const out={width}
 await keys('y')
 const laser=await read('yard.cost(0)')
 await tap('buy0',true)
 out.laserSpent=5000-(await snapshot()).cash
 await keys('t')
 assert(await read("tab==='town'&&!buttons.some(b=>b.id.startsWith('buy'))"))
 await keys('Escape','n','x')
 const initial=await read('yard.cash'),price=await read('yard.price(0)')
 await tap('make',true)
 const market=await snapshot()
 assert.equal(initial-market.cash,price)
 out.equipped=market.mod
 await keys('Escape','g','s','s')
 out.sparesOpened=(await snapshot()).spares.length
 const quote=await read('yard.quote(1)')
 if(out.sparesOpened===2)await tap('trade',true)
 const sold=await snapshot()
 assert.equal(sold.spares.length,1)
 assert.equal(sold.cash,market.cash+quote.price)
 await tap('more',true)
 out.extraFee=sold.cash-(await snapshot()).cash
 if(!out.extraFee){
  // The quoted repair is still available as soon as the new card is readable.
  await page.waitForTimeout(430)
  await tap('repair',true)
 }
 const repaired=await snapshot()
 assert.equal(repaired.cash,sold.cash-quote.cost)
 assert.equal(repaired.spares[0].condition,100)
 await tap('trade',true)
 const done=await snapshot()
 assert.equal(done.cash,repaired.cash+quote.restored)
 assert.equal(done.spares.length,0)
 await keys('Escape','Escape')
 await read('walk.x=1190;draw()')
 await tap('overlap',true)
 out.unaskedBuild=(await snapshot()).expansion
 if(!out.unaskedBuild){
  await page.waitForTimeout(430)
  await tap('buildnow')
 }
 const built=await snapshot()
 assert.equal(built.expansion,1)
 assert.equal(built.cash,done.cash-await read('yard.plans[0].cost'))
 await page.reload();await wait()
 assert.deepEqual(await snapshot(),built)
 await keys('y')
 const magnet=await read('yard.cost(1)')
 await tap('buy1',true)
 assert.equal((await snapshot()).cash,built.cash-magnet)
 assert.deepEqual(errors,[])
 await page.close()
 console.log(out)
 assert.deepEqual(out,{width,laserSpent:laser,equipped:0,sparesOpened:2,extraFee:0,unaskedBuild:0})
}
;(async()=>{
 const html=fs.readFileSync(file)
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(html)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
  browser=await chromium.launch({headless:true,executablePath})
  const url='http://127.0.0.1:'+server.address().port+'/'
  for(const [w,h] of [[360,640],[390,844],[1360,800]])await exercise(browser,url,w,h)
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
