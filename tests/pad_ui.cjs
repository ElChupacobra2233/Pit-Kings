// node tests/pad_ui.cjs [bundle.html] [--shots] after web/build.py.
// Inject a standard Gamepad, then feed normal browser frames. The clock is
// controlled only to make holds, physics, tab transitions and each KO exact.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const path=require('node:path'),{chromium}=require('playwright')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const out=path.resolve('build/pad-ui')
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
 await page.addInitScript(()=>{
  const names='A B X Y LB RB LT RT VIEW START L3 R3 UP DOWN LEFT RIGHT'.split(' ')
  const device={index:1,id:'Test',mapping:'standard',connected:true,
   buttons:names.map(()=>({pressed:false,value:0})),axes:[0,0,0,0]}
  let elapsed=1000,frame
  window.requestAnimationFrame=fn=>{frame=fn}
  const tick=(ms=0)=>frame(elapsed+=ms)
  const held=(...ids)=>{
   device.buttons.forEach((button,i)=>{button.pressed=ids.includes(names[i]);button.value=Number(button.pressed)})
   tick()
  }
  const press=(...ids)=>ids.forEach(id=>{held(id);held()})
  const stick=(x,y=0,dt=0)=>{device.axes=[x,y,0,0];tick(dt)}
  const repeat=(n,dt=0)=>{for(let i=0;i<n;i++)if(dt||i===0)tick(dt);else pad.poll()}
  const step=n=>{for(let i=0;i<n&&!g.done;i++)g.step(1/120);consume();tick()}
  const rig={device,held,tick,press,stick,repeat,step,denied:false,hidden:false}
  window.control=rig
  Object.defineProperty(navigator,'getGamepads',{value:()=>{
   if(rig.denied)throw new DOMException('No permission','SecurityError')
   return [null,device.connected?device:null]
  }})
  Object.defineProperty(document,'hidden',{get:()=>rig.hidden})
 })
 const drive=script=>read('{const {device,held,tick,press,stick,repeat,step}=control;'+script+'}')
 const press=names=>page.evaluate(keys=>control.press(...keys),names.split(' '))
 const reload=async()=>{await page.reload();await wait('started');await drive("tick();press('A')")}
 async function moves(sequence){
  for(const n of sequence){
   const before=await read('pit.turn')
   await page.evaluate(n=>{
    const {press,tick}=control
    for(let i=1;i<n;i++)press('RIGHT')
    press('A')
    clock+=1.3;tick();tick() // Observe neutral once after the KO panel opens.
   },+n)
   assert.equal(await read('pit.turn'),before+1,'Move '+n)
  }
 }
 async function walkTo(index){
  await page.evaluate(index=>{
   const {held,repeat}=control
   const direction=atStation()<index?'RIGHT':'LEFT'
   if(atStation()!==index){
    held(direction)
    for(let i=0;i<80&&atStation()!==index;i++)repeat(1,70)
    held()
   }
  },index)
  assert.equal(await read('atStation()'),index)
  await press('A')
 }
 await page.goto(url);await wait('started')
 // Unsupported/denied hardware, hot-plugging and drift must be inert.
 const initial=await progress()
 await drive("control.denied=true;repeat(4);control.denied=false;device.mapping='';window.dispatchEvent(new Event('focus'));held('A');repeat(4)")
 await check("!pad.active&&street&&!shape")
 await drive("device.mapping='standard';repeat(4);held();stick(.25,.15);repeat(20,16);stick(0)")
 await check('pad.active&&walk.x===170&&street&&!shape')
 assert.deepEqual(await progress(),initial)
 await shot('street')
 await drive("stick(.80);repeat(6,50);stick(0)")
 await check('walk.x>250&&!walk.moving')
 await press('L3');await check("shape==='office'&&office.tab==='journal'")
 await shot('journal')
 await press('RB DOWN LEFT A')
 await check("office.tab==='options'&&muted")
 await press('RIGHT A')
 await check('motionPreference!==null')
 await press('Y');await check("shape==='freight'&&freight.page==='motor'")
 await shot('radio')
 // Solve the first job. No selection or automatic payout while A stays down
 // through the transition from the radio to the rig or from rig to relic.
 await drive("held('A');repeat(5);held()")
 await check("!street&&!shape&&g.cuts===3")
 await shot('salvage')
 await drive("press('UP','DOWN','UP','DOWN','A');step(18);press('LB');step(780)")
 await check('!g.parts[3].alive&&!g.ready')
 await drive("press('A');step(780);press('RIGHT');held('A');step(780);repeat(4)")
 await check("shape==='loot'&&yard.pending===0&&g.won")
 const unpaid=await progress()
 await drive("held();press('A');held('DOWN','A');repeat(5);held()")
 assert.deepEqual(await progress(),unpaid)
 await press('RIGHT');await shot('relic')
 await drive("held('A');repeat(10);held()")
 await check("shape==='receipt'&&yard.installed[0]&&yard.pending===-1")
 await press('B')
 await walkTo(2);await check("shape==='yard'&&tab==='jobs'")
 await press('RIGHT');await check('page===1')
 await press('LEFT DOWN A');await check("!street&&!shape&&g.job===1")
 await press('B');await check("shape==='help'")
 await press('Y');await check("street&&!shape")
 await press('RB');await check("shape==='night'&&wing===0")
 await press('RB RB RIGHT')
 await check("wing===2&&blueprint===1")
 await press('B START');await check("!street&&g.rush&&!shape")
 await press('START Y')

 // A late save exposes the closed brackets, all pair options and a workshop.
 await read(`yard.restore({seed:74,paint:0,unlocked:1,cash:45081,cups:[1,1,1],wins:[1],fit:[3,0,1,3],
  rack:Array.from({length:4},()=>Array(7).fill(true)),cleared:[true],expansion:1,
  viper_win:true,route:2});sponsors.restore(yard);save();draw()`)
 await walkTo(1)
 await check("shape==='yard'&&tab==='work'")
 const before=await progress(),cost=await read('yard.cost(0)')
 await drive("held('A');repeat(6);held();held('DOWN','A');held();press('DOWN')")
 assert.deepEqual(await progress(),before)
 await shot('buy')
 await drive("held('A');repeat(30);held();press('A')")
 await check("yard.levels[0]===1")
 assert.equal(await read('yard.cash'),before.yard.cash-cost)
 const paid=await progress()
 await drive(`press('DOWN');window.dispatchEvent(new Event('blur'));held('A');
  window.dispatchEvent(new Event('focus'));repeat(5);held();press('A')`)
 assert.deepEqual(await progress(),paid)
 await drive(`press('DOWN');device.connected=false;tick();held('A');device.connected=true;
  repeat(5);held();press('A');held('A');control.hidden=true;document.dispatchEvent(new Event('visibilitychange'));
  tick();control.hidden=false;document.dispatchEvent(new Event('visibilitychange'));repeat(5);held()`)
 assert.deepEqual(await progress(),paid)
 await check('!pad.active')
 await press('B B');await check('street&&!shape')
 await walkTo(3);await check("shape==='build'")
 const price=await read('yard.plans[1].cost')
 await drive("press('RIGHT');held('A');repeat(30);held()")
 await check('yard.expansion===2&&street&&!shape')
 assert.equal(await read('yard.cash'),paid.yard.cash-price)
 await check("storageOK&&yard.fit.join('')==='3013'")
 await reload()
 await press('RB RB RB')
 const forge=await read('yard.cash-yard.price(0)')
 await drive("held('A');repeat(30);held()")
 await check("wing===2&&yard.built[0]&&yard.mod===0")
 assert.equal(await read('yard.cash'),forge)
 await press('B LB');await check("shape==='garage'")
 await drive("stick(.65);stick(.45);stick(.53);stick(.64);stick(.5);stick(0)")
 await check('inspect===4&&yard.fit[0]===3')
 await press('A');await check('yard.fit[0]===4')
 await press('LEFT A RB LB');await check("yard.fit.join('')==='3013'&&rackSlot===0")
 await shot('garage')
 await press('R3 A');await check("shape==='link'&&yard.linked")
 await shot('relay')
 await press('B Y RB X');await check("shape==='builds'&&yard.builds[0].paint===1")
 await press('RB X')
 await check("overwrite==='cancel'")
 await drive("held('A');repeat(20);held()")
 await check("!overwrite&&yard.builds[0].paint===1")
 await press('X RIGHT A');await check('yard.builds[0].paint===2')
 await press('LB A');await check('yard.paint===2')
 await shot('builds')
 await press('Y A RIGHT A DOWN A X')
 await check("pad.naming&&!$('nameplate').open&&!yard.callsign")
 await shot('name')
 await press('START');await check("!pad.naming&&yard.callsign==='AB'")
 await press('Y Y A B');await check("!pad.naming&&yard.callsign==='AB'")


 // Native text entry, keyboard navigation and pointer hit testing stay usable.
 await keys('n')
 await page.getByRole('textbox').fill('FURNACE')
 await drive("press('A','X','RIGHT','B')")
 await check("!pad.active&&$('nameplate').open&&$('callsign').value==='FURNACE'&&yard.paint===2")
 await keys('Enter','Escape')
 await check("yard.callsign==='FURNACE'&&shape==='garage'")
 await drive("tick();press('A')")
 await click('link')
 await drive('tick()');await check("shape==='link'&&!pad.active")
 await keys('Escape');await drive("tick();press('A')")
 await press('VIEW RB UP A')
 await check("shape==='arena'&&pit.rules===2&&!!sparring&&pit.enemy.name==='Tesla Fang'")
 const drill=await progress()
 await press('LB');await check('pit.target===3')
 await moves('23')
 await shot('burst')
 await drive("held('LEFT');held();held('A');clock+=1.4;repeat(5);held()")
 await check('pit.turn===3&&pit.last.refund===1')
 await moves('142');await check("ringPanel==='result'&&pit.won")
 await press('B B')
 await check("shape==='garage'")
 assert.deepEqual(await progress(),drill)
 await press('LB LEFT LEFT LEFT A VIEW VIEW')
 await check("shape==='championships'&&yard.fit.join('')==='3010'")
 await shot('belts')
 await press('A');await check('!!beltFight&&pit.target===2')
 await moves('134314')
 await check("ringPanel==='result'&&beltFight.earned&&sponsors.count(0)===1")
 await press('B B B START')
 await check("shape==='cups'")
 await shot('cups')
 await press('A RB')
 await moves('134314')
 await check("ringPanel==='result'&&pit.won&&lastBout.v===2&&yard.bout===1")
 const result=await progress()
 await press('Y A LB RB Y VIEW')
 await check("shape==='replay'&&film.at===0&&film.playing")
 await shot('replay')
 await press('B B LB VIEW Y R3')
 await check("shape==='replay'&&pinnedBout.stamp===lastBout.stamp")
 await press('B B X');await check("ringPanel==='withdraw'")
 await drive("held('A');repeat(8);held()")
 await check("shape==='cups'&&!ringPanel&&yard.tier===0")
 await press('X RIGHT A X')
 await check("shape==='spares'&&selectedSpare().condition===90")
 const sale=await read('yard.quote(selectedSpare().id)')
 await drive("press('A','RIGHT');held('A');repeat(20);held()")
 await check("shape==='spares'&&selectedSpare().condition===100")
 await drive("press('RIGHT');held('A');repeat(20);held()")
 assert.equal(await read('yard.cash'),result.yard.cash-sale.cost+sale.restored)
 await check("yard.spares.length===0&&!!saleReceipt")
 const final=await progress()
 await reload()
 assert.deepEqual(await progress(),final)

 // A stocked workshop. Holding X from the journal must not open the
 // catalogue immediately, and holding A on a plan must not fabricate it.
 await read(`yard.restore({seed:74,unlocked:1,cash:6000,expansion:3,
  rack:[[],[],[],[false,false,false,true]],line:{stock:[24,24],gates:[0,1],stage:1}})
  sponsors.restore(yard);save();draw()`)
 await drive("press('L3');held('X');repeat(5);held()")
 await check("shape==='line'&&lineDesk.page==='workshop'&&lineDesk.selection===13")
 // Keep polling through three seconds of idle frames, then move focus
 // with the D-pad. This counts actual canvas redraws at both resolutions.
 const paints=await page.evaluate(()=>{
  const render=lineDraw
  let count=0
  try{
   window.lineDraw=()=>{count++;render()}
   control.repeat(180,16)
   const idle=count
   control.press('DOWN')
   return [idle,count>idle]
  }finally{window.lineDraw=render}
 })
 assert.deepEqual(paints,[0,true])
 if(mobile){
  // Inspect the four rendered destinations, not just the sorting model.
  // These fixture stocks only live during a synchronous draw. No saving.
  await check('lineBand()>0&&!lineDesk.delivery')
  const forecasts=await page.evaluate(()=>{
   const original=yard.line,image=lineImage,text=label,bins=[]
   try{
    window.lineImage=key=>{if(binArt.includes(key))bins.push(binArt.indexOf(key))}
    window.label=caption=>{if(caption==='FULL')bins.push(-1)}
    return [[[24,24],[1,0]],[[24,11],[0,0]],[[3,24],[1,1]],[[2,3],[1,0]]].map(([stock,gates])=>{
     yard.line={...original,stock,gates}
     lineReceiptRail()
     return bins.splice(0)
    })
   }finally{window.lineImage=image;window.label=text;yard.line=original;draw()}
  })
  // Claw, head, arm, motor. Only mixed parts may fall back to the other bin.
  assert.deepEqual(forecasts,[[-1,-1,-1,-1],[1,1,-1,1],[0,0,0,-1],[1,0,0,1]])
 }
 await press('RIGHT DOWN A LEFT RB')
 await check("yard.line.gates.join('')==='10'&&lineDesk.selection===14&&yard.cash===6000")
 await shot('sorting')
 await press('LB X RIGHT')
 await check("lineDesk.page==='catalogue'&&lineDesk.cursor==="+(mobile?14:17))
 await press('LEFT DOWN')
 assert.equal(await read('lineDesk.cursor'),mobile?17:14)
 // Use a controlled clock for the close double press, even on software GPUs.
 await drive(`const now=performance.now,origin=now.call(performance)
  try{
   performance.now=()=>origin
   press('UP');held('A');repeat(10);held()
   performance.now=()=>origin+108
   press('A')
  }finally{performance.now=now}`)
 await check("lineDesk.page==='workshop'&&lineDesk.selection===13&&yard.cash===6000")
 await wait('performance.now()>=lineDesk.ignoreConfirm')
 await drive("held('A');repeat(10);held()")
 await check("lineDesk.page==='receipt'&&yard.rack[1][3]&&yard.cash===5850")
 await drive("press('B');held('Y');repeat(10);held()")
 await check("lineDesk.page==='receipt'&&yard.line.stage===2&&yard.cash===4650")
 await press('B L3 DOWN DOWN A B')
 await check("!shape&&street&&yard.foreman.mode==='project'")
 const ordered=await progress()
 await reload();await walkTo(3);await press('Y')
 await check("shape==='line'&&lineDesk.page==='workshop'")
 assert.deepEqual(await progress(),ordered)
 assert.deepEqual(faults,[])
 await page.close()
 console.log(device+' standard gamepad, travel, salvage, sorting, purchases, garage, combat, belts, tapes, sale, handoff and held-button guards passed.')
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
