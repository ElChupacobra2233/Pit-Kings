// node tests/link_ui.cjs [bundle.html] [--shots] after web/build.py.
// A late-game fixture exposes all fits. Every mount, battle, sale, pin and
// toggle goes through normal controls. Step the presentation clock by hand.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const path=require('node:path'),{chromium}=require('playwright')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const out=path.resolve('build/link-ui')
async function exercise(browser,url,mobile){
 const page=await browser.newPage({hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?'reduce':'no-preference',
  viewport:mobile?{width:390,height:844}:{width:1360,height:800},deviceScaleFactor:mobile?2:1})
 const faults=[],device=mobile?'portrait':'desktop'
 page.on('pageerror',e=>faults.push(e.message))
 const read=code=>page.evaluate(code)
 const check=async code=>assert(await read(code),code+' • '+faults.join(' '))
 const wait=code=>page.waitForFunction(code,null,{timeout:18000,polling:45})
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 const progress=()=>read('profileSnapshot()')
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
 async function fit(code){
  for(const [i,v] of [...code].entries()){
   if(await read('yard.fit['+i+']==='+v))continue
   await click('slot'+i);await click('fit'+v)
  }
  assert.equal(await read("yard.fit.join('')"),code)
 }
 async function act(move,shotAtContact=''){
  const q=await read('pit.preview('+(move-1)+')')
  assert(q.enabled,'Disabled move '+move)
  if(mobile)await click('attack'+(move-1))
  else await keys(String(move))
  const got=await read('[pit.last.trait,pit.last.absorbed,pit.last.refund,pit.last.taken,pit.energy]')
  assert.deepEqual(got,[q.trait,q.absorbed,q.refund,q.taken,q.charge])
  if(shotAtContact){
   await read('clock=turnAt+.70*strikeLen();ringTick();draw()')
   await shot(shotAtContact)
  }
  await read('clock+=1.30;ringTick();draw()')
 }
 async function steps(moves){
  for(const move of moves)await act(+move)
 }
 async function tesla(family){
  await keys('f','w','3','Enter')
  await check("shape==='arena'&&!!sparring&&pit.cup===1&&pit.bout===2&&!broadcastFinal()")
  await check('pit.rules===2&&pit.trait_family==='+family)
 }
 async function toggle(){
  if(mobile){await click('link');await click('switchLink')}
  else await keys('z','Enter')
  await check("shape==='link'&&storageOK")
 }
 // Collect the labels drawn on a single frame and check that forecasting
 // and rendering have no effect on the exchange or pending targets.
 async function labels(){
  return page.evaluate(()=>{
   const before=JSON.stringify(pit),text=[],base=ctx.fillText
   ctx.fillText=function(t,...args){text.push(t);base.call(this,t,...args)}
   try{draw()}finally{ctx.fillText=base}
   if(JSON.stringify(pit)!==before)throw Error('Render mutated the bout')
   return text.join(' ').replace(/\s+/g,' ')
  })
 }
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto(url);await wait('started')
 await keys('g')
 await check("shape==='garage'&&!yard.relay_unlocked()&&!yard.linked&&yard.rules()===1")
 await click('link');await shot('locked')
 assert.match(await labels(),/PATCH’S LIFT/)
 await keys('Escape','z','Enter')
 await check("shape==='freight'&&!yard.linked")
 await reload()
 await read(`yard.restore({seed:74,paint:3,callsign:'BLUE LIGHTNING',cash:45081,cups:[1,1,1],
  fit:[3,0,1,3],rack:Array.from({length:4},()=>Array(7).fill(true)),cleared:[true],
  expansion:1,viper_win:true,route:1});sponsors.restore(yard);save();draw()`)
 await keys('g')
 await check("shape==='garage'&&yard.relay_unlocked()&&!yard.linked&&yard.rules()===1")
 await keys('Enter','q');await click('aim3')
 await check('pit.rules===1&&pit.trait_family===-1')
 await steps('13431')
 await check("ringPanel==='result'&&pit.condition===90&&yard.recovery.condition===100&&lastBout.v===1")
 assert.match(await labels(),/Free Depot repair \+10 pts/)
 await shot('depot')
 await keys('l','g','f','p')
 await check("shape==='fightRoom'&&pinnedBout.v===1")
 await keys('Escape','x','Enter')
 await check("shape==='garage'&&!yard.linked&&yard.set_route(2)")
 const off=await progress()
 await toggle();await shot('relay')
 await check('yard.linked&&yard.rules()===2')
 off.yard.linked=true
 assert.deepEqual(await progress(),off)
 await keys('z');await shot('fitted')
 await reload();await keys('g')
 await check("shape==='garage'&&yard.linked&&yard.rules()===2")
 const snapshot=await progress()
 await keys('f','v','Space','ArrowRight','ArrowRight','ArrowRight')
 await check("shape==='replay'&&pit.rules===1&&pit.turn===3&&pit.energy===0&&pit.trait_family===-1&&!relayHint()&&!broadcastFinal()")
 await shot('legacy');await keys('Escape','Escape')
 await tesla(3)
 await click('aim3');await steps('23')
 await check("pit.target===1&&pit.severed===3&&pit.preview(3).refund===1&&$('access').textContent.includes('refunds 1')")
 assert.match(await labels(),/Strike • \+1 charge/)
 await shot('burst')
 await act(4,'refund')
 await check("pit.energy===1&&pit.last.refund===1&&$('access').textContent.includes('restored 1')")
 assert.match(await labels(),/\+1 CHARGE/)
 await steps('142')
 await check("ringPanel==='result'&&pit.won&&pit.turn===6")
 await keys('Enter');await click('aim3');await steps('233')
 await check('pit.preview(3).refund===0')
 assert.doesNotMatch(await labels(),/Strike • \+1 charge/)
 await keys('f','f')
 assert.deepEqual(await progress(),snapshot)

 // Head priority in a two-pair tie, one pair in a boss build, no match on
 // a rainbow or two boss pairs. Each family has its own trigger window.
 for(const [code,family,target,prep,key,block] of [
  ['1431',1,2,'234',1,4],['2211',2,3,'23',3,7],['4040',0,2,'',2,6],
  ['0123',-1,2,'',2,0],['6655',-1,2,'',2,0],['3010',0,2,'',2,6]
 ]){
  await fit(code);await click('link')
  assert.equal(await read('pit.pair(yard.fit).family'),family)
  const screen=await labels()
  if(family===-1)assert.match(screen,/NO MATCHING PAIR/)
  if(code==='2211')assert.match(screen,/STANDBY/)
  await shot('fit-'+code);await click('back')
  const before=await progress()
  await tesla(family);await click('aim'+target);await steps(prep)
  const q=await read('pit.preview('+(key-1)+')')
  assert.equal(q.absorbed,block)
  if(block)assert((await labels()).includes('Block '+block+' • Take '+q.taken))
  else assert.match(await labels(),/NO PAIR/)
  await shot('forecast-'+code)
  await act(key,'impact-'+code)
  if(block){
   assert((await labels()).includes('BLOCKED '+block))
   assert((await read("$('access').textContent")).includes('blocked '+block))
  }
  await keys('Escape');await shot('help-'+code);await keys('Escape','f','f')
  assert.deepEqual(await progress(),before)
 }
 const beforeTrial=await progress()
 await keys('f','c','q','1','Enter')
 await check("pit.rules===2&&pit.trait_family===0&&!!beltFight&&pit.target===2&&!broadcastFinal()")
 await steps('134314')
 await check("ringPanel==='result'&&beltFight.earned&&sponsors.count(0)===1")
 await keys('c','c','f')
 beforeTrial.stamps[0]=true
 assert.deepEqual(await progress(),beforeTrial)
 await fit('3013')
 await keys('Enter','w','z')
 await check("shape==='arena'&&pit.rules===2&&!yard.switch_link()&&yard.linked&&!broadcastFinal()")
 await click('aim3');await steps('113434')
 await check('lastBout.v===2&&pinnedBout.v===1&&yard.recovery.condition===90')
 await keys('l','g','z')
 await check("shape==='cups'&&yard.bout===1&&yard.linked")
 await tesla(3);await keys('f','f','Enter')
 await check("shape==='arena'&&pit.bout===1&&pit.rules===2")
 await click('aim3');await steps('324241')
 await click('proceed')
 await check("broadcastFinal()&&$('access').textContent.includes('10% to the purse')")
 assert.match(await labels(),/90% CUT \+10%/)
 await shot('final')
 const [balance,prize]=await read('[yard.cash,pit.cups[1].prize]')
 const bonus=Math.floor(prize/10)
 await click('aim3');await steps('234142')
 await check("ringPanel==='result'&&pit.won&&pit.condition===90&&lastBout.v===2")
 assert.equal(await read('yard.cash'),balance+prize+bonus)
 for(const result of [await labels(),await read("$('access').textContent")])
  assert(result.includes('$'+(prize+bonus)+' incl. $'+bonus+' broadcast'))
 await shot('broadcast')
 await keys('h');await check("shape==='replay'&&pit.rules===2&&!broadcastFinal()")
 await keys('Escape','g','s')
 const [cash,price,count]=await read('[yard.cash,yard.quote(selectedSpare().id).price,yard.spares.length]')
 await keys('s','s','Escape')
 assert.deepEqual(await read('[yard.cash,yard.spares.length,yard.linked]'),[cash+price,count-1,true])
 await toggle();await check('!yard.linked&&yard.rules()===1')
 await keys('Escape');await reload();await keys('g')
 await check('!yard.linked&&yard.rules()===1&&lastBout.v===2&&pinnedBout.v===1')
 const settled=await progress()
 await keys('f','r','Space','ArrowRight','ArrowRight','ArrowRight')
 await check("shape==='replay'&&pit.rules===2&&pit.trait_family===3&&pit.energy===1&&pit.last.refund===1&&!broadcastFinal()")
 assert.match(await labels(),/\+1 CHARGE/)
 await shot('linked-replay')
 await keys('Escape','w','3','Enter')
 await check('pit.rules===1&&pit.trait_family===-1&&!relayHint()&&!broadcastFinal()')
 await click('aim3');await steps('234')
 await check('pit.energy===0&&!pit.last.refund')
 await keys('f','f')
 assert.deepEqual(await progress(),settled)
 assert.deepEqual(faults,[])
 await page.close()
 console.log(device+' relay, four perks, equipment ties, practice, stamps, depot, broadcast, sale and both replay rules passed.')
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
