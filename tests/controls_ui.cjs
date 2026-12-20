// node tests/controls_ui.cjs [bundle.html] [--shots]
// No profile fixtures. Issue keyboard events and trusted pointer taps. A
// synthetic standard pad and a manual frame clock cover holds and releases.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
async function exercise(browser,url,device){
 const touch=device==='portrait',errors=[]
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference',
  viewport:touch?{width:360,height:540}:{width:1360,height:800}})
 const read=s=>page.evaluate(s)
 const check=async s=>assert(await read(s),device+' '+s+' '+errors.join(' '))
 const ready=()=>page.waitForFunction('started',null,{polling:50,timeout:60000})
 const keys=async(...events)=>{for(const k of events)await page.keyboard.press(k)}
 // A released controller is sampled once after any device/route change.
 const press=async(...codes)=>page.evaluate(keys=>{poll();keys.forEach(pressPad)},codes)
 const stable=()=>read('[profileSnapshot(),copyBytes(),localStorage.getItem(profileKey)]')
 page.on('pageerror',e=>errors.push(e.message))
 async function hit(...ids){
  for(const id of ids){
   const pt=await page.evaluate(id=>{
    const b=buttons.find(b=>b.id===id),r=canvas.getBoundingClientRect()
    if(!b)throw Error('Missing '+id+' in '+shape)
    return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
   },id)
   if(touch)await page.touchscreen.tap(...pt)
   else await page.mouse.click(...pt)
  }
 }
 async function shot(name){
  if(!process.argv.includes('--shots'))return
  const dir=path.resolve('build/controls-ui')
  fs.mkdirSync(dir,{recursive:true})
  await page.screenshot({path:path.join(dir,device+'-'+name+'.png')})
 }
 // Every setting, including Apply and Cancel, is reachable by D-pad
 // alone. Check the actual responsive hit boxes, with and without a pad bar.
 async function reachable(){
  const missing=await read(`(()=>{
   const names=buttons.map(b=>b.id),before=controlDesk.choice,oldDraw=draw,oldAnn=ann
   let repaints=0
   try{
    draw=()=>repaints++;ann=()=>{}
    for(let i=0;i<12;i++)poll()
    if(repaints)return ['idle redraws']
    const found=new Set([before])
    for(const id of found)for(const dir of ['up','down','left','right']){
     controlDesk.choice=id;controlMove(dir);found.add(controlDesk.choice)
    }
    return names.filter(id=>!found.has(id))
   }finally{controlDesk.choice=before;draw=oldDraw;ann=oldAnn}
  })()`)
  assert.deepEqual(missing,[],device+' unreachable '+missing.join(','))
 }
 await page.addInitScript(()=>{
  const tags='A B X Y LB RB LT RT VIEW START L3 R3 UP DOWN LEFT RIGHT'.split(' ')
  const pad={id:'Test',index:0,mapping:'standard',connected:true,axes:[0,0],
   buttons:tags.map(()=>({pressed:false}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
  window.requestAnimationFrame=f=>{window.testFrame=f}
  window.poll=(tag,x=0,y=0)=>{
   pad.axes=[x,y]
   pad.buttons.forEach((b,i)=>b.pressed=tag===tags[i])
   testFrame(8000)
  }
  window.pressPad=tag=>{poll(tag);poll()}
  window.step=n=>{for(let i=0;i<n&&!g.done;i++)g.step(1/120);consume();poll()}
  window.strikeTime=()=>{clock+=1.4;poll();poll()}
 })
 await page.goto(url);await ready();await read('poll()')
 const initial=await stable()
 if(device==='desktop'){
  await keys('i','o','c')
  await check("shape==='controls'&&!controlDesk.pad&&controlDesk.choice==='bind-cut-0'")
  await reachable();await shot('keyboard')
  await keys('ArrowDown','ArrowDown','ArrowDown','Enter','Shift+X','r')
  await check("controlDesk.capture.i===3&&controlDesk.warning&&keymap.live.cut[3]==='4'")
  await keys('1')
  await check("!controlDesk.capture&&controlDesk.draft.cut.slice(0,4).join('')==='4231'")
  await keys('Enter','Numpad3')
  await check("controlDesk.draft.cut[3]==='N3'")
  await keys('Enter','Space')
  await check("controlDesk.draft.cut[3]==='SPC'")
  await keys('PageDown','ArrowRight','Enter')
  await check("controlDesk.capture.group==='ring'&&controlDesk.capture.i===0")
  await keys('x');await check('controlDesk.warning&&!!controlDesk.capture')
  await keys('Escape','PageUp','Escape')
  await check("shape==='office'&&yardFocus==='controls'&&!localStorage.getItem(ControlMap.storageKey)")
  await keys('Enter')
  await hit('rightHand')
  await check("controlDesk.draft.fight.join('')==='UIOKH'")
  await hit('leftHand')
  await check("controlDesk.draft.cut.join('')==='123QWEADZC'&&keymap.live.cut[3]==='4'")
  await shot('left')
  await page.keyboard.down('Enter')
  await page.keyboard.down('Enter')
  await check("shape==='office'&&keymap.live.pick[0]==='Z'&&controlDesk.held.has('Enter')")
  await page.keyboard.up('Enter')
  assert.deepEqual(await stable(),initial)
  await page.reload();await ready()
  await check("keymap.live.cut[3]==='Q'&&journalPage().hint.includes('with Q')")
  await keys('k')
  await check("$('access').textContent.includes('with Q')")
  await keys('Escape','Enter','4')
  await check('!street&&g.parts[3].alive&&g.cuts===3')
  await keys('h')
  await check("shape==='help'&&$('access').textContent.includes('Z or C')")
  await shot('manual')
  await keys('z');await check("shape==='help'&&yardFocus==='resume'")
  await keys('z');await check('!shape')
  await shot('first')
  await keys('q');await read('step(36)');await keys('z');await read('step(780)')
  await check('!g.parts[3].alive&&!g.ready&&g.captured')
  await keys('3');await read('step(780)');await keys('2');await read('step(780)')
  await check("shape==='loot'&&yard.pending===0")
  await keys('ArrowRight','ArrowRight')
  await check("yardFocus==='sell'")
  await keys('z','z')
  await check("shape==='loot'&&yard.pending===0&&yardFocus==='sell'")
  await keys('ArrowLeft','Enter','z')
  await check("shape==='receipt'&&yardFocus==='next'")
  await keys('z','l','y','ArrowDown')
  await check("shape==='yard'&&tab==='work'&&yardFocus==='buy0'")
  const budget=await stable()
  await keys('z','z')
  assert.deepEqual(await stable(),budget)
  await keys('j','ArrowDown','z');await check("!shape&&!street&&g.job===0")
  await keys('l','g','Enter','1')
  await check("shape==='arena'&&pit.target===1&&!pit.turn")
  await keys('t','1')
  await check('pit.target===1&&!pit.turn')
  await keys('a');await check("pit.target===2&&fightTag(4)==='A'")
  await shot('arena')
  await keys('q');await read('strikeTime()')
  await check('pit.turn===1&&pit.last.action===0')
  await keys('Escape','z');await check("ringPanel==='pause'&&yardFocus==='resume'")
  await keys('z');await check("!ringPanel&&pit.turn===1")
  await keys('Escape','l','i','o','c')
  await hit('defaultControls')
  await read("window.setter=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===ControlMap.storageKey)throw Error('denied');setter.call(this,k,v)}")
  await keys('Enter')
  await check("shape==='controls'&&controlDesk.warning&&keymap.live.pick[0]==='Z'")
  await read("Storage.prototype.setItem=setter")
  await keys('Enter')
  await check("shape==='office'&&keymap.live.pick[0]===-1")
  await read("localStorage.setItem(ControlMap.storageKey,'broken')")
  await page.reload();await ready()
  await check("keymap.damaged&&yard.tier===0&&yard.installed[0]&&!saveRecovered")
  await keys('i','o','c')
  await check("controlDesk.warning&&keymap.live.cut[3]==='4'")
  await hit('defaultControls');await keys('Enter');await check('!keymap.damaged')
 }else if(touch){
  await hit('office','options');await shot('options')
  await hit('controls')
  await check("shape==='controls'&&mobile&&h<1450")
  await reachable();await shot('compact')
  await hit('bind-cut-3')
  await check("!buttons.some(b=>b.id==='input-R')&&buttons.some(b=>b.id==='input-SPC')")
  await shot('grid')
  await hit('input-N1')
  await check("controlDesk.draft.cut[3]==='N1'")
  await page.setViewportSize({width:390,height:844});await read('size();draw()')
  await check('h>1800')
  await hit('padControls')
  await reachable();await shot('tall')
  await hit('bind-ring-0','input-LB')
  await check("controlDesk.warning&&controlDesk.draft.ring[0]===-1")
  await shot('swap-guard')
  await hit('input-Y','bind-ring-0','clearControl')
  await check('controlDesk.draft.ring[0]===-1')
  await hit('bind-ok-0','input-R3','keyboardControls','applyControls')
  await check("shape==='office'&&keymap.live.cut[3]==='N1'&&keymap.live.ok[0]==='R3'")
  assert.deepEqual(await stable(),initial)
  // Even a confirmed replacement and undo leave the local bindings intact.
  await read("{const data=profileSnapshot();data.yard.cash=70;reviewCopy(SaveTransfer.encode(data),'file')}")
  await check('!!office.pending')
  await hit('replaceCopy')
  await check("yard.cash===70&&keymap.live.cut[3]==='N1'&&keymap.live.ok[0]==='R3'")
  await hit('undoImport','replaceCopy')
  await check("yard.cash===0&&keymap.live.cut[3]==='N1'&&keymap.live.ok[0]==='R3'")
  await press('A')
  await check("pad.active&&$('pad-hints').style.display==='block'")
  await hit('controls')
  await check("shape==='controls'&&!controlDesk.pad&&!pad.active&&$('pad-hints').style.visibility==='hidden'")
  await read('poll()')
  await check("$('pad-hints').style.display==='none'")
  await hit('cancelControls','back','campaign')
  await keys('1')
  await check('g.parts[3].alive&&!g.parts[0].alive')
  await keys('Numpad1')
  await check('!g.parts[3].alive')
 }else{
  await press('A','L3','RB','X')
  await check("shape==='controls'&&controlDesk.pad")
  await reachable();await shot('pad')
  await press('DOWN','DOWN')
  await read("poll('A');poll('A');poll('A');poll();poll('',0,-.9);poll()")
  await check("controlDesk.capture.group==='rig'&&controlDesk.capture.i===2")
  await press('UP')
  await check("controlDesk.draft.rig[2]==='UP'&&controlDesk.draft.rig[3]==='A'")
  await press('DOWN','DOWN','DOWN','A','L3','RB','RIGHT','A','LB')
  await check("controlDesk.warning&&controlDesk.draft.rig[5]==='L3'&&controlDesk.capture.group==='ring'")
  await press('UP','DOWN','DOWN','A','Y','DOWN','DOWN','DOWN','A','R3')
  await check("controlDesk.draft.ring.join(',')==='UP,-1,Y,-1,LB,R3'")
  await press('DOWN','A','L3','DOWN')
  await check("controlDesk.choice==='applyControls'")
  await read("poll('A');poll('A');poll('A');poll()")
  await check("shape==='office'&&keymap.live.ok[0]==='L3'")
  assert.deepEqual(await stable(),initial)
  await press('B','Y')
  await read("poll('',0,-.84);poll()")
  await check('!shape&&!street&&g.cuts===3')
  await shot('salvage')
  await read("pressPad('UP');step(36);pressPad('L3');step(780)")
  await check('!g.parts[3].alive&&g.captured')
  await read("pressPad('UP');step(780);pressPad('RIGHT');pressPad('UP');step(780)")
  await check("shape==='loot'&&yard.pending===0")
  await press('RIGHT','L3','L3')
  await check("shape==='loot'&&yard.pending===0")
  await press('A','L3')
  await check("shape==='receipt'&&yardFocus==='next'")
  await press('L3','B','Y','LB','START','A')
  await check("shape==='arena'&&pit.target===1")
  await read("poll('',0,-.9);poll();pressPad('R3')")
  await check('pit.target===2&&!pit.turn')
  await shot('ring')
  await read("pressPad('UP');strikeTime()");await check('pit.turn===1&&pit.last.action===0')
  await read("pressPad('Y');strikeTime()");await check('pit.turn===2&&pit.last.action===2')
  await press('B','L3')
  await check("ringPanel==='pause'&&yardFocus==='resume'")
  await press('L3');await check('!ringPanel&&pit.turn===2')
  await press('B','X','L3','RB')
  await check("pad.active&&shape==='office'&&office.tab==='options'")
  // Event handlers run before the next animation frame. C and tapping must
  // open Keyboard immediately even if the previous command was from a pad.
  const earned=await stable()
  await keys('c')
  await check("shape==='controls'&&!controlDesk.pad&&!pad.active&&$('pad-hints').style.visibility==='hidden'")
  await read('poll()')
  await check("$('pad-hints').style.display==='none'")
  await press('A')
  await check("pad.active&&$('pad-hints').style.visibility!=='hidden'")
  await page.mouse.move(20,30)
  await check("!pad.active&&$('pad-hints').style.visibility==='hidden'")
  await read('poll()')
  await check("$('pad-hints').style.display==='none'")
  // Save two custom layouts, then clear both with the pad still attached.
  await hit('leftHand');await keys('Enter')
  await check("keymap.live.cut[3]==='Q'&&keymap.live.rig[2]==='UP'")
  await press('A','X')
  await check("shape==='controls'&&controlDesk.pad&&pad.active")
  await hit('defaultControls','keyboardControls','defaultControls')
  await keys('Enter')
  await check("shape==='office'&&!Object.keys(keymap.live).some(k=>keymap.changed(k))")
  assert.deepEqual(await stable(),earned)
  await page.reload();await ready();await read('poll()')
  await check("!keymap.damaged&&!Object.keys(keymap.live).some(k=>keymap.changed(k))")
  await press('A','LB','A')
  await check("shape==='arena'&&pad.active&&!pit.turn")
  await press('RB','UP')
  await check("pit.target===2&&!pit.turn")
  await keys('q','t','1')
  await check("!pad.active&&pit.target===3&&pit.turn===1&&pit.last.action===0")
  await read("strikeTime()");await check("$('pad-hints').style.display==='none'")

 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log(device+' control editing, cancellation, storage and live commands passed')
}
async function run(){
 const data=fs.readFileSync(file)
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(data)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({executablePath,headless:true})
  const url='http://127.0.0.1:'+server.address().port+'/'
  for(const device of ['desktop','portrait','controller'])await exercise(browser,url,device)
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
