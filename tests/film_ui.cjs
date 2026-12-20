// After web/build.py, run node tests/film_ui.cjs [bundle.html] [--shots].
// A local server gives the browser a fresh profile origin on each run.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const path=require('node:path'),{chromium}=require('playwright')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const out=path.resolve('build/film-ui')
async function exercise(browser,url,mobile){
 const page=await browser.newPage({hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?'reduce':'no-preference',
  viewport:mobile?{width:390,height:844}:{width:1360,height:800},deviceScaleFactor:mobile?2:1})
 const faults=[]
 page.on('pageerror',e=>faults.push(e.message))
 const read=code=>page.evaluate(code)
 const check=async code=>assert(await read(code),code+' • '+faults.join(' '))
 const wait=code=>page.waitForFunction(code,null,{timeout:18000})
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 const snapshot=()=>read('[yard.dump(),yard.recovery,localStorage.getItem(profileKey),localStorage.getItem(backupKey),lastBout,pinnedBout]')
 const noChange=async state=>assert.deepEqual(await snapshot(),state)
 async function point(id,fraction=.5){
  return page.evaluate(([id,f])=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('No '+id+' control on '+shape+' / '+ringPanel)
   return [r.x+(b.x+b.w*f)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },[id,fraction])
 }
 async function click(id,fraction){
  const [x,y]=await point(id,fraction)
  if(mobile)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
 }
 async function shot(name){
  if(!process.argv.includes('--shots'))return
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,(mobile?'phone-':'desktop-')+name+'.png')})
 }
 async function play(win=true){
  for(let count=0;count<25&&!await read('pit.done');count++){
   await wait('animTime()>=strikeLen()')
   const move=await read(win?'pit.energy===3?3:(pit.intent+2)%3':'(pit.intent+1)%3')
   if(count%2)await click('attack'+move)
   else await keys(String(move+1))
  }
  await wait("ringPanel==='result'")
  assert.equal(await read('pit.won'),win)
 }
 await page.goto(url);await wait('started')
 await keys('g','b','ArrowLeft','n')
 await page.getByRole('textbox').fill('blue-77')
 await keys('Enter');await wait("yard.callsign==='BLUE-77'")
 await keys('Escape');await wait("shape==='garage'")
 const starter=await snapshot()
 await click('fightRoom');await keys('w','e','p','r','v')
 await check("shape==='fightRoom'&&room.cup===0&&!room.last&&!room.pin")
 await shot('empty')
 await click('rival2');await click('spar')
 await check('sparring&&pit.bout===2&&pit.settled')
 await click('pause');await click('leavePractice')
 await keys('1','Enter','t')
 await play()
 await check('pit.severed===2&&!lastBout.v&&!pinnedBout.v')
 await shot('practice')
 await click('rematch');await check('pit.turn===0&&pit.settled&&pit.bout===0')
 await play(false);await keys('Escape','Escape')
 await check("shape==='garage'")
 await noChange(starter)
 // The real KO must persist before the player can open the highlight.
 await keys('Enter','q','t')
 await play()
 await check('lastBout.v===1&&lastBout.moves.length===pit.turn&&yard.spares.length===1&&yard.bout===1')
 await check("JSON.parse(localStorage.getItem(profileKey)).lastBout.stamp===lastBout.stamp")
 const win=await snapshot()
 await click('highlight')
 await check("shape==='replay'&&film.playing&&pit.settled")
 await wait('!film.playing')
 await check("pit.done&&pit.won&&!buttons.some(b=>/^(aim|attack|proceed)/.test(b.id))")
 await keys('1','2','3','4','t','p','r','v')
 await noChange(win)
 await click('replayBack')
 await check("shape==='arena'&&ringPanel==='result'&&pit.done&&pit.won")
 await noChange(win)
 await keys('l','g','f')
 await check("shape==='fightRoom'&&room.rival===1&&room.from==='cups'")
 await click('pin');await check('pinnedBout.stamp===lastBout.stamp')
 const pinned=await snapshot()
 // The drill deliberately uses exactly the live cup, bout and build.
 await keys('Enter','t','t')
 await check('pit.cup===yard.tier&&pit.bout===yard.bout&&pit.settled')
 await play()
 await check('pit.severed===3&&!yard.rack[3][3]')
 await keys('Escape');await noChange(pinned)
 await click('watchPin')
 await wait('film.at>0')
 await keys('Space','ArrowLeft','ArrowRight')
 await check("!film.playing&&pit.turn===1&&pit.settled")
 await click('slow');await check('film.slow')
 await click('scrub',.64)
 await check('!film.playing&&film.at/film.data.moves.length>.55&&film.at/film.data.moves.length<.72')
 if(!mobile){
  const start=await point('scrub',.14),end=await point('scrub',.86)
  await page.mouse.move(...start);await page.mouse.down()
  await page.mouse.move(...end,{steps:5});await page.mouse.up()
  await check('film.drag===null&&film.at/film.data.moves.length>.8')
  const before=await read('pit.turn')
  await page.mouse.wheel(0,-120)
  await wait('pit.turn==='+String(before-1))
 }
 await keys('Home')
 await wait('film.at>0')
 await read("window.dispatchEvent(new Event('blur'))")
 await check('!film.playing')
 const frozen=await read('film.at')
 await page.waitForFunction('clock>='+String(await read('clock')+.25))
 assert.equal(await read('film.at'),frozen)
 await keys('h')
 await wait('pit.done&&film.playing')
 await shot('highlight')
 await click('play');await click('previous')
 await check('!film.playing&&!pit.done')
 await click('nextTurn');await check('pit.won&&pit.done')
 await keys('Escape');await noChange(pinned)
 await keys('Escape','Enter');await play(false)
 await check('lastBout.stamp!==pinnedBout.stamp&&yard.tier===-1&&yard.spares.length===1')
 await page.reload();await wait('started')
 await keys('g','ArrowRight','b','ArrowLeft','Escape','f')
 await check("room.pin.won&&!room.last.won&&room.pin.tape.paint!==yard.paint")
 await shot('room')
 await keys('v','Space')
 await check('film.data.paint===5&&pit.parts[0]===0&&yard.fit[0]===3')
 await keys('Escape','p','p','Enter')
 await check('pinnedBout.stamp!==lastBout.stamp&&!room.replace')
 await click('pin');await keys('ArrowRight','Escape')
 await check('pinnedBout.stamp!==lastBout.stamp')
 await click('pin');await click('replacePin')
 await check('pinnedBout.stamp===lastBout.stamp')
 await keys('r','h');await wait('!film.playing')
 await check('pit.done&&!pit.won&&pit.settled')
 await keys('Escape')
 // Optional, damaged tapes must not discard a valid campaign.
 const before=await read('yard.dump()')
 await read(`{
  const profile=JSON.parse(localStorage.getItem(profileKey))
  profile.lastBout.moves[0]=[0,99];profile.pinnedBout={v:1}
  profile.yard.cups=[1,1,0]
  localStorage.setItem(profileKey,JSON.stringify(profile))
 }`)
 await page.reload();await wait('started')
 before.cups=[1,1,0]
 assert.deepEqual(await read('yard.dump()'),before)
 await keys('g','f','r','v','p')
 await check("shape==='fightRoom'&&!lastBout.v&&!pinnedBout.v")
 await click('league1');await check('room.cup===1')
 await keys('e','3');await shot('bosses')
 await keys('Enter');await check('pit.cup===2&&pit.bout===2&&pit.settled')
 await keys('f');await check("shape==='fightRoom'")
 assert.deepEqual(faults,[])
 await page.close()
 console.log(mobile?'Portrait touch and reduced motion passed.':'Desktop keyboard, mouse, wheel and timeline drag passed.')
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
