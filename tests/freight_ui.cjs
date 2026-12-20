// Chromium exercises a fresh campaign, no preloaded wallet or parts. Only
// presentation and physics time advance manually. --shots records the UI.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const file=path.resolve(process.argv.slice(2).find(a=>a.endsWith('.html'))||'Cut_for_Parts_Pit_Kings.html')
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const out=path.resolve('build/freight-ui')
async function exercise(browser,mobile){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1360,height:800},
  hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:mobile?'reduce':'no-preference'})
 const faults=[],device=mobile?'portrait':'desktop'
 page.on('pageerror',e=>{faults.push(e.message);console.log(e.message)})
 const read=code=>page.evaluate(code)
 const check=async code=>assert(await read(code),code+' '+faults.join(' '))
 const wait=code=>page.waitForFunction(code,null,{timeout:18000,polling:45})
 const keys=async(...list)=>{for(const key of list)await page.keyboard.press(key)}
 const reload=async()=>{await page.reload();await wait('started')}
 async function click(id){
  const point=await page.evaluate(id=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('No '+id+' in '+shape+' / '+freight.page+' / '+ringPanel+' on turn '+pit.turn)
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
 async function radio(tag){
  if(mobile)await click('freight')
  else await keys('k')
  await check("shape==='freight'&&freight.page==='"+tag+"'")
  await shot(tag)
 }
 const follow=()=>mobile?click('followSignal'):keys('Enter')
 async function fight(target){
  if(target>1)await click('aim'+target)
  for(let i=0;i<28&&!await read('pit.done');i++){
   const move=await read('pit.energy===3&&pit.target===1?3:(pit.intent+2)%3')
   const checkRefund=await read("pit.rules===2&&pit.cup===0&&pit.bout===0&&pit.turn===2")
   if(checkRefund){
    await check("pit.severed===3&&pit.preview(3).refund===1&&pit.preview(3).charge===1")
    await shot('refund')
   }
   await click('attack'+move)
   if(checkRefund)await check('pit.last.refund===1&&pit.energy===1')
   await read('clock+=1.30;ringTick();draw()')
  }
  await check("ringPanel==='result'&&pit.won")
  if(await read('yard.tier<0'))await click('garage')
  await click('home')
 }
 const url='http://127.0.0.1/depot.html'
 await page.route('**/*',r=>r.request().url()===url?r.fulfill({path:file,contentType:'text/html'}):r.abort())
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 await page.goto(url);await wait('started')
 await shot('yard')
 await radio('motor')
 await check('reduced==='+mobile)
 if(mobile)await click('audio')
 await follow()
 await check("!street&&!shape&&g.job===0")
 const step=n=>read('for(let i=0;i<'+n+'&&!g.done;i++)g.step(1/120);consume();draw()')
 await read('clock+=.8;draw()')
 await click('cut3');await step(18);await click('left');await step(780)
 await click('cut0');await step(780);await click('cut2');await step(780)
 await check("shape==='loot'")
 await keys('k');await check("shape==='loot'")
 await click('install');await keys('l')
 await radio('claw');await follow();await fight(2)
 await radio('ratchet');await follow();await fight(3)
 await radio('resume');await follow();await fight(1)
 if(process.argv.includes('--workshop')){
  await require('./line_ui.cjs')({read,check,keys,reload,click,shot,mobile,step,wait})
  assert.deepEqual(faults,[])
  await page.close()
  return
 }
 await radio('fit');await follow();await click('fit3')
 await click('slot0');await click('fit3')
 await click('slot2');await click('fit1')
 await check("yard.fit.join('')==='3013'")
 await click('home');await reload()
 await radio('race');await follow();await fight(2)
 await check('yard.viper_win&&!yard.relay_unlocked()')
 for(let b=0;b<2;b++){await radio('resume');await follow();await fight(3)}
 await radio('conveyor');await follow();await click('buildnow')
 await check('yard.expansion===1&&yard.cash===1910')
 await reload();await shot('powered')
 await radio('signal');await follow()
 await check("freight.page==='reveal'&&yard.route===0")
 const play=ms=>read('for(let i=0;i<'+ms+";i+=50)freightTick(freight.frame+50);draw()")
 await play(1700);await shot('latch')
 await play(2500);await shot('light')
 if(!mobile)await check('!muted')
 await play(1600);await shot('brake')
 await play(2600);await shot('evidence')
 await check("freight.page==='evidence'&&yard.route===0")
 await follow();await shot('choice')
 if(!mobile){
  await keys('ArrowRight');await check('freight.choice===2&&!yard.route')
  await keys('ArrowLeft','Enter')
 }else await click('route1')
 await shot('depot')
 await check("freight.page==='depot'&&yard.route===1&&!yard.linked&&yard.relay_unlocked()")
 await follow();await check("shape==='link'")
 await click('switchLink');await shot('relay')
 await check('yard.linked&&yard.rules()===2')
 await reload();await radio('depot')
 await click('changeRoute');await click('route2');await check('yard.route===2&&yard.linked')
 await shot('pit')
 const before=await read('yard.dump()')
 await click('returnLift');await play(1850)
 await follow()
 await check("freight.page==='evidence'&&!waitingFX.has('freight')")
 await keys('Escape');await reload()
 assert.deepEqual(await read('yard.dump()'),before)
 await keys('g','Enter','q')
 await check('pit.rules===2&&pit.trait_family===3')
 await fight(3);await radio('resume')
 await keys('c','r');await check("freight.page==='resume'&&yard.route===2")
 await follow();await fight(3);await radio('resume');await follow();await fight(3)
 await check('yard.cash===3230&&yard.route===2&&yard.linked&&lastBout.v===2')
 await reload();await check('yard.cash===3230&&yard.tier===-1&&yard.linked')
 assert.deepEqual(faults,[])
 await page.close()
 console.log(device+' earned Freight, switched circuits, launched relay, skipped repeat reveal and banked the broadcast once.')
}
async function run(){
 const browser=await chromium.launch({executablePath})
 try{for(const m of [false,true])await exercise(browser,m)}
 finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
