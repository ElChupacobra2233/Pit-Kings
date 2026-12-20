// node tests/belts_ui.cjs [bundle.html] [--shots] after web/build.py.
// Play a full live stamp on both devices. For the other routes, advance
// only the cosmetic clock between real pointer, touch and keyboard events.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const path=require('node:path'),{chromium}=require('playwright')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const out=path.resolve('build/belts-ui')
async function exercise(browser,url,mobile){
 const page=await browser.newPage({hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?'reduce':'no-preference',
  viewport:mobile?{width:390,height:844}:{width:1360,height:800},deviceScaleFactor:mobile?2:1})
 const faults=[]
 page.on('pageerror',e=>faults.push(e.message))
 const read=code=>page.evaluate(code)
 const check=async code=>assert(await read(code),code+' • '+faults.join(' '))
 const wait=code=>page.waitForFunction(code,null,{timeout:18000})
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 const snapshot=()=>read('[yard.dump(),yard.recovery,lastBout,pinnedBout]')
 const storage=()=>read('[localStorage.getItem(profileKey),localStorage.getItem(backupKey)]')
 const flags=()=>read('sponsors.dump()')
 async function click(id){
  const point=await page.evaluate(id=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('No '+id+' on '+shape+' / '+ringPanel+' turn '+pit.turn)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  if(mobile)await page.touchscreen.tap(...point)
  else await page.mouse.click(...point)
 }
 async function shot(name){
  if(!process.argv.includes('--shots'))return
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,(mobile?'phone-':'desktop-')+name+'.png')})
 }
 async function moves(sequence,live=false){
  for(const key of sequence){
   const before=await read('pit.turn')
   if(mobile||before%2===0)await click('attack'+(key-1))
   else await keys(key)
   assert.equal(await read('pit.turn'),before+1,'Key '+key+' in '+sequence)
   if(live)await wait("pit.done?ringPanel==='result':animTime()>=strikeLen()")
   else await read('clock+=1.3;ringTick();draw()')
  }
 }
 const victories=[['134314','312432','2134234'],['1134314','324234','2341143'],['31324134314','1324114214','3214324124']]
 const trophies=['Wrecker','Quickdraw','Showstopper']
 async function win(cup,rival){
  const before=await snapshot()
  const target=[2,3,1][cup]
  await check('beltFight&&pit.settled&&!pit.turn&&pit.cup==='+cup+'&&pit.bout==='+rival+'&&pit.target==='+target)
  if(cup===2)await click(rival?'aim3':'aim2')
  await moves(victories[cup][rival],!cup&&!rival)
  await check("ringPanel==='result'&&beltFight.earned&&beltFight.status.success&&pit.won&&pit.condition===90")
  assert.deepEqual(await snapshot(),before)
  const current=await flags()
  assert.deepEqual(current,Array.from({length:9},(_,i)=>i<=cup*3+rival))
  assert.deepEqual(JSON.parse((await storage())[0]).stamps,current)
  assert.equal(await read('beltFight.belt'),rival===2?trophies[cup]:'')
  if(rival===2){
   await wait('clock-beltFight.ended>.25')
   await shot(trophies[cup])
  }
 }
 await page.goto(url);await wait('started')
 await keys('g','f')
 await click('championships');await check("shape==='championships'&&!beltOffer().open")
 await shot('locked')
 await keys('ArrowLeft','ArrowUp');await check('titleCard.cup===2&&titleCard.rival===2')
 await click('belt1');await click('challenger1')
 await check("titleCard.cup===1&&titleCard.rival===1&&!beltOffer().eligible")
 await keys('c','c','q');await click('challenge')
 await check("shape==='cups'&&!beltFight")
 // Earn a real tape and pin it, then try entering with the cup on hold.
 await keys('q','t')
 for(let turn=0;turn<24&&!await read('pit.done');turn++)await moves(await read('String(pit.energy===3?4:(pit.intent+2)%3+1)'))
 await check("pit.done&&pit.won&&ringPanel==='result'")
 await keys('l','g','f','p','c')
 await check("shape==='championships'&&yard.tier===0&&lastBout.v&&pinnedBout.v")
 const active=await snapshot()
 await keys('Enter')
 await check("shape==='cups'&&!beltFight")
 assert.deepEqual(await snapshot(),active)
 await keys('x','Enter')
 await check("shape==='garage'&&yard.tier===-1")
 // An advanced campaign fixture supplies previously won cups and the full
 // rack. All nine stamps below are earned through the actual combat UI.
 await read(`{
  yard.restore({...yard.dump(),seed:74,cups:[1,1,1],cup_bounties:[true,false,true],cash:444,paint:3,
   callsign:'SILVER RAIN',fit:[3,0,1,0],rack:Array.from({length:4},()=>Array(7).fill(true))})
  sponsors.restore(yard);save();draw()
 }`)
 await keys('f','c','q','3','1')
 await check('beltOffer().eligible&&titleCard.rival===0')
 await shot('board')
 const original=await storage()
 await click('challenge');await click('pause');await click('leaveTrial')
 await check("!beltFight&&shape==='championships'&&beltOffer().eligible")
 await keys('Enter','p','Escape')
 await check("!ringPanel&&pit.target===2")
 await moves('2')
 await check("!beltFight.status.possible&&$('access').textContent.includes('R to retry')")
 await shot('retry')
 await click('retryTrial');await moves('232312')
 await check("ringPanel==='result'&&!beltFight.status.success&&!sponsors.count(0)")
 await keys('n','h');await check("ringPanel==='result'&&shape==='arena'")
 await shot('miss')
 await keys('r');await moves('2');await keys('r')
 await check('!pit.turn&&beltFight.status.possible')
 assert.deepEqual(await storage(),original)
 await win(0,0);await shot('stamp')
 const stamped=await storage()
 await click('retryTrial');await moves(victories[0][0])
 await check('beltFight.status.success&&!beltFight.earned&&!beltFight.belt')
 assert.deepEqual(await storage(),stamped)
 await click('nextTrial');await win(0,1)
 await keys('n');await win(0,2)
 await keys('Escape','g')
 await check("shape==='garage'")
 await click('slot1');await click('fit6')
 await keys('f','c','w');await check('beltOffer().open&&!beltOffer().eligible')
 await shot('refit')
 await click('challenge');await check("shape==='garage'")
 await click('slot1');await click('fit0')
 await click('slot3');await click('fit3')
 await keys('f','c');await check('titleCard.cup===1&&beltOffer().eligible')
 await click('challenge');await win(1,0)
 await keys('n');await win(1,1)
 await click('nextTrial');await win(1,2)
 await keys('g')
 await check("shape==='garage'")
 for(const [slot,fit] of [[0,2],[1,2],[3,1]]){
  await click('slot'+slot);await click('fit'+fit)
 }
 await keys('f','c','e','Enter')
 await shot('either-limb')
 await keys('t');await moves('1');await keys('t');await moves('2')
 await check("!beltFight.status.possible&&beltFight.status.reason==='Both limbs below 90%.'")
 await keys('r');await win(2,0)
 await keys('n');await win(2,1)
 await keys('n');await win(2,2)
 await click('leaveTrial');await shot('complete')
 const final=await snapshot()
 await page.reload();await wait('started')
 assert.deepEqual(await snapshot(),final)
 assert.deepEqual(await read('[0,1,2].map(c=>sponsors.belt(c))'),trophies)
 await keys('g','f','c','e','3')
 await check("shape==='championships'&&beltOffer().stamped&&room.pin&&room.last")
 // Bad optional stamp data cannot drop an otherwise valid campaign.
 await read(`{
  const o=JSON.parse(localStorage.getItem(profileKey))
  o.stamps=[true];localStorage.setItem(profileKey,JSON.stringify(o))
 }`)
 await page.reload();await wait('started')
 assert.deepEqual(await flags(),Array(9).fill(false))
 assert.deepEqual(await snapshot(),final)
 assert.deepEqual(faults,[])
 await page.close()
 console.log((mobile?'Portrait touch, reduced motion':'Desktop keyboard and mouse')+' passed. Nine stamps, three belts, no extra rewards or recording changes.')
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
 }finally{
  await browser?.close();server.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
