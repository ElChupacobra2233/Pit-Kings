// node tests/terminus_ui.cjs [bundle.html] [--shots]
// Enter through the yard, win the entire line and take the home route.
// Tests use the actual garage, attacks, save/reload and replay controls.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const ready={seed:74,cash:2300,paint:4,fit:[3,0,1,0],rank:5,expansion:3,line:{stage:3},route:2,
 viper_win:true,linked:true,unlocked:17,rack:Array.from({length:4},()=>Array(7).fill(true)),
 cleared:Array(18).fill(true),installed:Array(6).fill(true)}
const final={...ready,dispatch:{active:-1,legs:Array(6).fill(3)}}
const wins=[
 ['3010','A1 B3 A2 B4 A3 B3 B4 B1'],
 ['2211','C3 C2 B2 B4 B1 B1 B4'],
 ['3013','C3 C3 C2 B4 B1 B3 B4 B1']
]
async function exercise(browser,url,touch){
 const view=touch?'portrait':'desktop',errors=[]
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference',
  viewport:touch?{width:360,height:540}:{width:1360,height:800}})
 page.on('pageerror',e=>errors.push(e.message))
 const read=s=>page.evaluate(s)
 const ok=async s=>assert(await read(s),view+' '+s+' '+errors.join(' '))
 const key=k=>page.keyboard.press(k)
 const press=(...codes)=>page.evaluate(codes=>pressPad(codes),codes)
 const readyPage=()=>page.waitForFunction('started',null,{polling:50,timeout:60000})
 const stable=()=>read('[yard.dump(),lastBout,pinnedBout,sponsors.dump()]')
 const shot=async name=>{
  if(!process.argv.includes('--shots'))return
  const dir=path.resolve('build/terminus-ui')
  fs.mkdirSync(dir,{recursive:true})
  await page.screenshot({path:path.join(dir,view+'-'+name+'.png')})
 }
 async function hit(id,shortcut,twice=false){
  if(!touch&&shortcut)return key(shortcut)
  const pt=await page.evaluate(id=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('Missing '+id+' in '+shape+' / '+ringPanel)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  if(touch){await page.touchscreen.tap(...pt);if(twice)await page.touchscreen.tap(...pt)}
  else await page.mouse.click(...pt)
 }
 await page.addInitScript(()=>{
  window.requestAnimationFrame=f=>{window.testFrame=f}
  const d={id:'Test',index:0,mapping:'standard',connected:true,axes:[0,0],
   buttons:Array.from({length:16},()=>({pressed:false}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[d]})
  window.pollPad=index=>{d.buttons.forEach((b,i)=>b.pressed=i===index);testFrame(8000)}
  window.pressPad=codes=>{
   pollPad()
   if(!usingPad()){pollPad(0);pollPad()} // First press wakes the controller legend.
   for(const code of codes){pollPad(code);pollPad()}
  }
 })
 await page.goto(url);await readyPage()
 async function load(profile,cleared=0){
  await page.evaluate(({profile,cleared})=>{
   muted=true;yard.restore(profile);railSeries.restore({cleared,memory:cleared?2:0})
   home();save();draw()
  },{profile,cleared})
 }
 await key('t');await ok("street&&!shape&&!buttons.some(b=>b.id==='terminus')")
 for(const profile of [{...ready,line:{stage:2}},{...ready,route:0}]){
  await load(profile)
  await key('t');await ok("!shape&&!terminusReady()&&buttons.some(b=>b.id==='freight')")
  await press(11);await ok("shape==='freight'")
  await hit('leaveRadio','k')
 }
 await load({...ready,installed:[]})
 await ok("!rollReady()&&terminusReady()&&buttons.some(b=>b.id==='terminus')")
 await shot('yard')
 await hit('office','i')
 await ok("journalPage().tag==='terminus'&&journalPage().title==='TURNSTILE'&&journalPage().index.includes('0 OF 3')")
 await shot('journal')
 await hit('follow','Enter')
 await ok("shape==='terminus'&&!platform.rival&&!platform.film")
 await shot('stage')
 await hit('termCar2','3')
 await ok("platform.rival===2&&$('access').textContent.includes('Beat Boxcar first')")
 await shot('locked')
 await hit('termFight','Enter',true)
 await ok("shape==='terminus'&&platform.rival===0")
 await hit('termCar1','ArrowRight');await ok('platform.rival===1')
 await hit('termCar0','ArrowUp');await ok('platform.rival===0')
 await hit('termPatch','k');await ok("shape==='freight'")
 await hit('leaveRadio','Escape');await hit('terminus','t')
 await hit('termBack','t');await ok("street&&!shape")
 await key('k');await ok("shape==='freight'");await key('Escape')
 if(touch){
  await page.setViewportSize({width:390,height:844})
  await read('size();draw()')
 }
 await hit('terminus','t')
 for(const [i,[fit,moves]] of wins.entries()){
  await ok("shape==='terminus'&&platform.rival==="+i)
  if(i){
   await hit('termGarage','g')
   await ok("shape==='garage'")
   for(const [slot,f] of [...fit].entries()){
    await hit('slot'+slot);await hit('fit'+f)
   }
   await hit('home','Escape');await hit('terminus','t')
  }
  await ok("yard.fit.join('')==='"+fit+"'&&journalPage().goal===FREIGHT.terminus["+i+"].tip")
  const before=await stable()
  await hit('termFight','Enter',true)
  await ok("shape==='arena'&&pit.cup===3&&pit.bout==="+i+"&&!pit.turn")
  for(const code of moves.split(' ')){
   const target='_BAC'.indexOf(code[0])
   if(await read('pit.target!=='+target))await hit('aim'+target)
   await hit('attack'+(+code[1]-1),code[1])
   await read('clock+=1.4;pollPad();pollPad()')
  }
  await ok("pit.won&&ringPanel==='result'&&railSeries.cleared==="+(i+1))
  await hit('railLeave','Enter')
  await ok("shape==='terminus'&&platform.rival==="+i+"&&platform.film&&$('access').textContent.includes('Porter 7')")
  await shot('cleared'+i)
  assert.deepEqual(await stable(),before)
  if(i===2)await ok("platform.advance&&terminusPrimary()==='Town'&&!buttons.some(b=>b.id==='termReturn')")
  if(i<2){
   await ok('platform.advance')
   await hit('termFight','Enter',true)
   await ok("shape==='terminus'&&!platform.advance&&platform.rival==="+(i+1))
  }
 }
 await hit('termWatch','h');await ok("shape==='replay'&&pit.cup===3&&pit.bout===2")
 await hit('replayBack','Escape')
 await ok("shape==='terminus'&&terminusReturn()==='Town'&&journalLead()==='campaign'")
 await hit('termReturn','r')
 await ok("shape==='yard'&&tab==='town'")
 await page.reload();await readyPage()
 await ok("street&&!shape&&railSeries.cleared===3&&yard.cash===2300")
 await press(11,2);await ok("shape==='replay'&&pit.bout===2")
 await press(1,14);await ok("shape==='terminus'&&platform.rival===1")
 await press(3);await ok("shape==='garage'")
 await load(ready,3)
 await hit('terminus','t')
 await ok("terminusReturn()==='Roll Call'&&journalLead()==='crew'")
 await hit('termReturn','r');await ok("shape==='roll'&&rollCrew===0")
 await load(final,3)
 await hit('roll','r')
 await ok("shape==='roll'&&rollCrew===6&&rollPrimary()==='rollReunion'&&rollTotal()==='7 / 7 HOME'")
 await shot('returned')
 await hit('rollReunion','Enter')
 await ok("shape==='reunion'&&street&&clock>=crossing.start&&crossing.met===reduced&&songKey()==='daybreak'")
 const homeState=await stable()
 await shot('reveal')
 await read('clock+=1.75;pollPad();draw()')
 await ok('crossing.met===reduced')
 await read('clock+=.08;pollPad();draw()')
 await ok("crossing.met&&crewCue==='lfclasp'&&$('access').textContent.includes('paid silence')")
 await shot('dawn')
 if(touch){
  await ok("h>=1600")
  await page.setViewportSize({width:360,height:520})
  await read('size();draw()')
  await ok("h===1430&&buttons.find(b=>b.id==='reunionPlatform').y===1265")
  await shot('compact')
 }
 await hit('reunionPlatform','Enter')
 await ok("shape==='terminus'&&platform.rival===2&&crewCue!=='lfclasp'")
 await hit('termReturn','r')
 await hit('reunionYard','Escape')
 await ok("!shape&&street&&!crewCue")
 assert.deepEqual(await stable(),homeState,'No extra earnings for a reunion')
 await load({...final,route:1},3)
 await hit('terminus','t')
 await hit('termReturn','r')
 await ok("shape==='reunion'&&$('access').textContent.includes('wrench')")
 await load(final,3)
 await hit('office','i');await ok("journalLead()==='reunion'")
 await hit('follow','Enter');await ok("shape==='reunion'")
 await load(final,3)
 await press(11)
 await ok("shape==='terminus'&&platform.rival===2&&terminusReturn()==='Reunion'")
 await shot('pad')
 await press(8);await ok("shape==='reunion'")
 await press(0);await ok("shape==='terminus'")
 await press(8,1);await ok("!shape&&street")
 await load(ready)
 await ok('yard.start_trip(2)');await read('draw()')
 await press(10);await ok("shape==='office'&&journalLead()==='crew'")
 await press(11,15,0);await ok("shape==='terminus'&&platform.rival===0")
 await read('pollPad(0);pollPad(0);pollPad(0);pollPad()')
 await ok("shape==='arena'&&pit.turn===0")
 await press(1,1,1);await ok("street&&!shape&&yard.dispatch.active===2")
 await load(ready);await ok('yard.enter(0)');await read('draw()')
 await press(11);await ok("shape==='terminus'&&yard.tier===0")
 await press(1,10,11,0)
 await ok("shape==='cups'&&yard.tier===0&&!railRound&&yard.cash===2300")
 assert.deepEqual(errors,[])
 await page.close()
 console.log(view+' platform routes, three wins, saves, replay, epilogue and controller passed')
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
  for(const touch of [false,true])await exercise(browser,url,touch)
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
