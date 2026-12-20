// Import real native snapshots, fight on the browser, compare the resulting
// recording with the native playthrough and restore the pre-import wallet.
// node tests/rail_sample.cjs game.html /folder/with/both/last_shift/samples
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const {chromium}=require('playwright')
const [file,folder]=process.argv.slice(2)
const sample=name=>path.resolve(folder,name+'.pitking.json')
const original=name=>JSON.parse(fs.readFileSync(sample(name),'utf8')).profile
const departure=original('Last-Freight'),home=original('Seventh-Car')
const execute=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const routes=['A1 B3 A4 B3 B3 B4 B1 B3','C3 C2 B2 B4 B1 B1 B4','C3 C3 C2 B2 B1 B3 B4 B1 B3']
async function play(browser,url){
 const page=await browser.newPage({viewport:{width:1360,height:800},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const read=s=>page.evaluate(s), wait=s=>page.waitForFunction(s,null,{timeout:60000,polling:50})
 const key=k=>page.keyboard.press(k)
 async function click(id){
  const xy=await page.evaluate(id=>{
   const b=buttons.find(b=>b.id===id),r=canvas.getBoundingClientRect()
   if(!b)throw Error('No '+id+' on '+shape)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  await page.mouse.click(...xy)
 }
 async function copy(name){
  await key('i');await key('o')
  if(name){
   const choice=page.waitForEvent('filechooser')
   await click('importCopy')
   await (await choice).setFiles(sample(name))
  }else await click('undoImport')
  await wait('!!office.pending')
  assert(await read("yardFocus==='keepCopy'"))
  await click('replaceCopy')
  assert(await read("shape==='office'&&!office.pending"))
  await key('Escape')
  await page.reload();await wait('started')
 }
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto(url);await wait('started')
 await key('m')
 const fresh=await read('profileSnapshot()')
 assert(fresh.yard.cash===0&&fresh.muted)
 await copy('Last-Freight')
 const local=await read('profileSnapshot()')
 assert.deepEqual(local,{...departure,version:fresh.version,muted:true,reduced:fresh.reduced})
 assert(local.yard.cash===8285&&local.yard.fit.join('')==='0033')
 await key('t')
 for(const [i,seq] of routes.entries()){
  await key('Enter')
  assert(await read("shape==='arena'&&pit.bout==="+i))
  for(const code of seq.split(' ')){
   const slot='_BAC'.indexOf(code[0])
   if(await read('pit.target!=='+slot))await click('aim'+slot)
   await key(code[1])
   await read('clock+=1.4;ringTick();draw()')
  }
  assert(await read("pit.won&&ringPanel==='result'&&yard.cash===8285"))
  await key('Enter')
  if(i<2)await key('Enter')
 }
 await key('Escape')
 const after=await read('profileSnapshot()')
 assert.deepEqual(after,{...local,lastFreight:home.lastFreight},'Same recording and progress as the Godot run')
 await copy('Seventh-Car')
 assert.deepEqual(await read('profileSnapshot()'),{...home,version:fresh.version,muted:true,reduced:fresh.reduced})
 await key('i');await key('Enter')
 assert(await read("crossing.met&&shape==='reunion'&&muted&&yard.cash===20605&&yard.crews_home()===6"))
 await key('Escape')
 await copy(null)
 assert.deepEqual(await read('profileSnapshot()'),after,'Undo after a second import must restore the exact three victories')
 assert.deepEqual(errors,[])
 await page.close()
 console.log('Native samples passed. Three earned knockouts, identical final reel, replayable homecoming and retained Undo.')
}
;(async()=>{
 const html=fs.readFileSync(file)
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(html)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({headless:true,executablePath:execute})
  await play(browser,'http://127.0.0.1:'+server.address().port+'/')
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
