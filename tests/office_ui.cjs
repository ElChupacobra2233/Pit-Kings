// node tests/office_ui.cjs [bundle.html] [--shots] after web/build.py.
// All parts, wins, stamps and money are earned in this browser session.
// Drive the normal event handlers and step the fixed-rate simulation between
// inputs so timing does not depend on the host's rendering speed.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const path=require('node:path'),{chromium}=require('playwright')
const routes=require('./routes.json'),duels=require('./duels.json')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const out=path.resolve('build/office-ui')
async function exercise(browser,url,mobile,blocked=false){
 const page=await browser.newPage({hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?'reduce':'no-preference',
  viewport:mobile?{width:390,height:844}:{width:1360,height:800},deviceScaleFactor:mobile?2:1})
 const faults=[],device=mobile?'portrait':'desktop'
 page.on('pageerror',e=>faults.push(e.message))
 const read=code=>page.evaluate(code)
 const check=async code=>assert(await read(code),code+' • '+faults.join(' '))
 const wait=code=>page.waitForFunction(code,null,{timeout:18000,polling:45})
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 const progress=()=>read('profileSnapshot()')
 const saves=()=>read('[localStorage.getItem(profileKey),beforeImport()]')
 const reload=async()=>{await page.reload();await wait('started')}
 async function click(id){
  const point=await page.evaluate(id=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('No '+id+' in '+shape+' / '+ringPanel+' job '+g.job+' turn '+pit.turn)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  if(mobile)await page.touchscreen.tap(...point)
  else await page.mouse.click(...point)
 }
 async function shot(name){
  if(!process.argv.includes('--shots'))return
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,device+'-'+name+'.png')})
 }
 async function download(){
  const event=page.waitForEvent('download')
  await click('exportCopy')
  const item=await event
  assert.match(item.suggestedFilename(),/\.pitking\.json$/)
  const data=fs.readFileSync(await item.path())
  const payload=JSON.parse(data.toString())
  assert.equal(payload.format,'pit-kings')
  assert.deepEqual(payload.profile,await progress())
  return data
 }
 async function pick(buffer){
  const event=page.waitForEvent('filechooser')
  await click('importCopy')
  await (await event).setFiles({name:'local.pitking.json',mimeType:'application/json',buffer})
 }
 async function review(buffer){
  await pick(buffer);await wait('office.pending!==null')
  await check("office.pending.source==='file'&&yardFocus==='keepCopy'")
 }
 async function lead(tag,follow=true){
  if(mobile)await click('office')
  else await keys('i')
  assert.equal(await read('journalLead()'),tag)
  await check("shape==='office'&&office.tab==='journal'&&!walk.moving&&!walk.to&&!office.pending")
  const art=await read('journalPage().art')
  const name=tag==='claw'&&await read('yard.tier<0')?'before-claw':tag==='belts'?art:tag
  await shot(name)
  if(follow){
   if(mobile)await click('follow')
   else await keys('Enter')
  }
 }
 async function solve(route){
  await read('clock+=.8;draw()') // Let the deck slide finish before targeting.
  const step=n=>read('for(let i=0;i<'+n+'&&!g.done;i++)g.step(1/120);consume();draw()')
  for(const i of route.flips)await click('flip'+i)
  for(const [i,c] of route.order.entries()){
   await click('cut'+c)
   if(i===route.pulse[0]){
    await step(route.pulse[1])
    await click(route.pulse[2]<0?'left':'right')
   }
   await step(780)
  }
  await check('over&&g.won&&g.settled')
 }
 async function fight(sequence,win=true){
  for(let i=0;i<25&&!await read('pit.done');i++){
   const key=sequence?+sequence[i]-1:await read(win?'pit.energy===3?3:(pit.intent+2)%3':'(pit.intent+1)%3')
   await click('attack'+key)
   await read('clock+=1.30;ringTick();draw()')
  }
  await check("ringPanel==='result'")
  assert.equal(await read('pit.won'),win)
 }
 async function fit(parts){
  for(const [slot,id] of [...parts].entries()){
   await click('slot'+slot);await click('fit'+id)
  }
  assert.equal(await read("yard.fit.join('')"),parts)
 }
 async function cup(i){
  if(i>0){await click('cups');await click('cup'+i)}
  for(let rival=0;rival<3;rival++){
   if(rival)await click('proceed')
   await fight()
  }
  await check('yard.tier<0&&yard.cups['+i+']===1')
  await keys('l')
 }
 async function belt(i){
  assert.equal(await read('journalPage().art'),'belt'+i)
  await lead('belts')
  await check("shape==='championships'&&titleCard.cup==="+i)
  const wins=[['134314','312432','2134234'],['1134314','324234','2341143'],['31324134314','1324114214','3214324124']]
  for(let rival=0;rival<3;rival++){
   await click(rival?'nextTrial':'challenge')
   if(i===2)await click(rival?'aim3':'aim2')
   await fight(wins[i][rival]);await check('beltFight.earned')
  }
  await click('leaveTrial');await click('home')
 }
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 if(blocked)await page.addInitScript(()=>{
  Object.defineProperty(window,'localStorage',{get(){throw new Error('No site storage')}})
 })
 await page.goto(url);await wait('started')
 if(blocked){
  await keys('i','o')
  await check('!storageOK&&saveBlocked')
  await shot('blocked');await download()
  await check('!storageOK&&!office.warning')
  assert.deepEqual(faults,[]);await page.close()
  console.log('Export available with browser storage disabled.')
  return
 }
 await shot('yard')
 await keys('j');await check("shape==='yard'&&tab==='jobs'")
 await keys('Escape','h');await check("shape==='guide'")
 await keys('Escape')
 await lead('motor',false)
 await keys('ArrowUp');await check("yardFocus==='options'")
 await keys('Enter','Tab');await check("office.tab==='options'&&yardFocus==='back'")
 await keys('Shift+Tab','ArrowDown','ArrowLeft');await check("yardFocus==='audio'")
 await shot('options')
 const fresh=await download()
 await click('audio');await keys('F2','F2')
 await check('muted&&motionPreference===motionQuery.matches')
 await keys('i');await check("office.tab==='journal'")
 await keys('Escape');await reload()
 await check('muted&&motionPreference===motionQuery.matches')
 await lead('motor')
 await solve(routes[0]);await check("shape==='loot'")
 await reload();await keys('i')
 await check("shape==='receipt'&&yard.installed[0]")
 await keys('l');await lead('claw')
 await click('aim2');await fight('132412')
 await click('home');await reload();await lead('claw')
 await click('aim3');await fight('314134')
 await check('yard.rack[3][3]&&yard.fit[3]===0')
 await click('home');await lead('resume')
 // Lose the final first attempt to reach the purse suggestion after fitting.
 await fight('',false);await keys('l');await lead('fit')
 await check("shape==='garage'&&rackSlot===3&&inspect===3&&yard.fit[3]===0")
 await click('fit3');await check('yard.fit[3]===3')
 await click('home');await reload();await lead('purse')
 await cup(0)
 await lead('conveyor')
 const cash=await read('yard.cash')
 await click('buildnow');await reload();await check('yard.expansion===1')
 assert.equal(await read('yard.cash'),cash-750)
 await lead('hunt');await click('duel0');await solve(duels[0])
 await keys('l');await lead('contract');await click('duel3');await solve(duels[3])
 await keys('l','g');await fit('3010');await click('home')
 await belt(0)
 await lead('campaign')
 await check("shape==='yard'&&tab==='jobs'")
 await click('job1')
 for(let i=1;i<routes.length;i++){
  await solve(routes[i])
  await click(await read("yard.installed[yard.pending]?'sell':'install'"))
  if(i<routes.length-1)await click('next')
 }
 await shot('departure')
 if(mobile)await click('distress')
 else await keys('r')
 await check("shape==='roll'&&yard.dispatch.active===-1")
 await keys('Escape');await lead('garage')
 await fit('3013');await cup(1);await belt(1)
 await keys('g');await fit('2211');await cup(2);await belt(2)
 await check('yard.complete()&&sponsors.dump().every(Boolean)')
 await lead('crew');await check("shape==='roll'&&yard.crews_home()===0")
 await keys('Escape','o');await check('g.rush&&!street')
 await keys('l','i','o')
 const seasoned=await download(),original=await progress(),before=await saves()
 console.log(device+' guided leads passed, including 18 jobs, all cups and 3 belts.')
 await pick(Buffer.from('{}'));await wait('office.warning')
 await check("!office.pending&&office.message.includes('Invalid')")
 await pick(Buffer.alloc(65537));await wait("office.message.includes('large')")
 await check('office.warning&&!office.pending')
 // A selected file may finish reading after the user leaves, returns, or
 // changes tabs. Reopening the same menu must not resurrect that selection.
 for(const path of [['i','o'],['Escape','i','o']]){
  await read(`{
   const original=File.prototype.text
   File.prototype.text=async function(){
    const text=await original.call(this)
    return new Promise(done=>{window.releaseRead=()=>{File.prototype.text=original;done(text)}})
   }
  }`)
  await pick(fresh);await wait('typeof window.releaseRead==="function"')
  await keys(...path)
  await read('releaseRead();delete window.releaseRead;new Promise(done=>setTimeout(done,0))')
  await check("shape==='office'&&office.tab==='options'&&!office.pending&&!portReview")
 }
 await review(fresh);await shot('compare')
 await check("$('access').textContent.includes('Tin 0/3')&&$('access').textContent.includes('Conveyor offline')")
 await keys('Enter')
 await check('!office.pending&&!portReview')
 await review(fresh);await keys('ArrowRight','Escape')
 assert.deepEqual(await saves(),before)
 assert.deepEqual(await progress(),original)
 await review(fresh)
 if(mobile)await click('replaceCopy')
 else await keys('ArrowRight','Enter')
 await check('!office.pending&&storageOK&&hasPrevious()&&muted&&motionPreference===motionQuery.matches')
 await check('yard.cash===0&&!yard.cleared.some(Boolean)&&!lastBout.v')
 await shot('loaded')
 await reload();await keys('i','o')
 await check("buttons.some(b=>b.id==='undoImport')")
 const first=await saves(),live=await progress()
 await click('undoImport');await check("office.pending.source==='previous'")
 await shot('undo');await click('keepCopy')
 await click('undoImport')
 // Simulate quota exhaustion specifically after the undo slot was staged.
 await read(`{
  const write=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   if(key===profileKey)throw new DOMException('Storage full','QuotaExceededError')
   return write.call(this,key,value)
  }
 }`)
 await click('replaceCopy')
 await check('!office.pending&&office.warning&&!storageOK')
 assert.deepEqual(await saves(),first)
 assert.deepEqual(await progress(),live)
 await reload();await keys('i','o');await click('undoImport')
 if(mobile)await click('replaceCopy')
 else await keys('Tab','Enter')
 await check('storageOK&&!office.pending')
 assert.deepEqual(await progress(),original)
 await reload();await keys('i','o')
 assert.deepEqual(await progress(),original)
 await pick(seasoned);await wait("office.message.includes('already loaded')")
 await check('!office.pending&&!office.warning')
 assert.deepEqual(faults,[])
 await page.close()
 console.log(device+' backups, cancel, comparison, rollback, stale file callbacks and reload passed.')
}
async function run(){
 const html=fs.readFileSync(file)
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(html)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({executablePath,headless:true})
  const url='http://127.0.0.1:'+server.address().port+'/'
  for(const mobile of [false,true])await exercise(browser,url,mobile)
  await exercise(browser,url,false,true)
 }finally{
  await browser?.close();server.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
