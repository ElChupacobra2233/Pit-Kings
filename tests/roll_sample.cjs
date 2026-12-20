// node tests/roll_sample.cjs game.html First-departure.pitking.json [--shots]
// Exercise the offline package on loopback in a fresh browser context. All changes happen via
// the real Options screen, including Undo after starting a tracked job.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright')
const [game,sample]=process.argv.slice(2)
const expected=JSON.parse(fs.readFileSync(sample,'utf8')).profile
const out=path.resolve('build/sample')
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)

async function exercise(browser,url){
 const page=await browser.newPage({viewport:{width:1360,height:800},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const read=s=>page.evaluate(s)
 const wait=s=>page.waitForFunction(s,null,{timeout:35000,polling:50})
 const keys=async(...codes)=>{for(const code of codes)await page.keyboard.press(code)}
 const shot=async name=>{
  if(!process.argv.includes('--shots'))return
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,name+'.png')})
 }
 async function press(id){
  const xy=await page.evaluate(id=>{
   const b=buttons.find(b=>b.id===id),r=canvas.getBoundingClientRect()
   if(!b)throw Error('Missing '+id+' on '+shape)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  await page.mouse.click(...xy)
 }
 await page.goto(url)
 await wait('started')
 await keys('m','i','o')
 const old=await read('profileSnapshot()')
 assert.equal(old.yard.cash,0)
 const picker=page.waitForEvent('filechooser')
 await press('importCopy')
 await (await picker).setFiles(path.resolve(sample))
 await wait('office.pending!==null')
 await shot('compare')
 assert(await read("office.pending.source==='file'&&yardFocus==='keepCopy'&&yard.cash===0"))
 await press('replaceCopy')
 // The receiving device owns sound and accessibility preferences.
 assert.deepEqual(await read('profileSnapshot()'),{...expected,version:old.version,muted:old.muted,reduced:old.reduced})
 assert(await read('muted&&reduced&&motionPreference===null'))
 await page.reload()
 await wait('started')
 await keys('r')
 assert(await read("shape==='roll'&&rollCrew===0&&yard.crews_home()===0&&yard.cash===10640"))
 await shot('board')
 await keys('4','Enter')
 assert(await read("!street&&!shape&&yard.dispatch.active===3&&g.job===3"))
 await keys('l','i','o')
 await press('undoImport')
 await shot('undo')
 await press('replaceCopy')
 await page.reload()
 await wait('started')
 assert.deepEqual(await read('profileSnapshot()'),old)
 assert.deepEqual(errors,[])
 console.log('Imported the native departure, reloaded $10,640, tracked Night Riveters and restored the entire original yard after reload.')
}
async function run(){
 const html=fs.readFileSync(game)
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(html)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({executablePath})
  await exercise(browser,'http://127.0.0.1:'+server.address().port+'/')
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
