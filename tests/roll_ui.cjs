// node tests/roll_ui.cjs [bundle.html] [--shots]
// Start from a normally settled 18-job save without a dispatch field.
// Compare campaign salvage + relic sales against a yard without a crew.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const Rig=require('../web/rig.js'),Yard=require('../web/yard.js'),routes=require('./routes.json')
const bundle=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
function ordinary(y,job){
 const r=new Rig(),route=routes[job]
 r.reset(job)
 for(const i of route.flips)r.toggle(i)
 for(const [i,c] of route.order.entries()){
  assert(r.cut(c))
  for(let n=0;n<780&&!r.done;n++){
   if(i===route.pulse[0]&&n===route.pulse[1])r.pulse(route.pulse[2])
   r.step(1/120)
  }
 }
 assert(y.finish(r))
 const cash=y.cash
 assert(y.resolve(!y.installed[y.pending]))
 return cash
}
const seed=new Yard({seed:74})
for(let i=0;i<18;i++)ordinary(seed,i)
assert(seed.complete())

async function exercise(browser,url,device){
 const pad=device==='pad',touch=device==='portrait',errors=[]
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference',
  viewport:touch?{width:390,height:844}:{width:1360,height:800},deviceScaleFactor:touch?2:1})
 page.on('pageerror',e=>errors.push(e.message))
 const read=s=>page.evaluate(s)
 const check=async s=>assert(await read(s),device+' '+s+' '+errors.join(' '))
 const wait=s=>page.waitForFunction(s,null,{timeout:45000,polling:55})
 const keys=async(...codes)=>{for(const code of codes)await page.keyboard.press(code)}
 const press=(...buttons)=>page.evaluate(codes=>pressPad(codes),buttons)
 const still=()=>check("(()=>{const original=draw;let calls=0;draw=()=>calls++;try{for(let i=0;i<120;i++)testFrame(11000+i*16)}finally{draw=original}return calls===0})()")
 const step=n=>read('for(let i=0;i<'+n+'&&!g.done;i++)g.step(1/120);consume();draw()')
 const shot=async name=>{
  if(!process.argv.includes('--shots'))return
  const dir=path.resolve('build/roll-call')
  fs.mkdirSync(dir,{recursive:true})
  await page.screenshot({path:path.join(dir,device+'-'+name+'.png')})
 }
 async function tap(id,again=false){
  const pt=await page.evaluate(id=>{
   const b=buttons.find(b=>b.id===id),r=canvas.getBoundingClientRect()
   if(!b)throw Error('Missing '+id+' in '+shape+' job '+g.job)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  if(touch){await page.touchscreen.tap(...pt);if(again)await page.touchscreen.tap(...pt)}
  else if(again)await page.mouse.dblclick(...pt)
  else await page.mouse.click(...pt)
 }
 const oracle=new Yard(seed.dump())
 const crew=touch?1:0
 const matching=async(i,n)=>{
  const job=oracle.manifests[i].jobs[n-1],route=routes[job]
  await check("!shape&&!street&&!g.rush&&yard.trip_job()==="+job+"&&g.job==="+job)
  await read('clock+=.8;draw()')
  if(i===crew&&n===1)await shot('tracking')
  for(const side of route.flips)await tap('flip'+side)
  for(const [j,c] of route.order.entries()){
   await tap('cut'+c)
   if(j===route.pulse[0]){
    await step(route.pulse[1]);await tap(route.pulse[2]<0?'left':'right')
   }
   await step(780)
  }
  const earned=ordinary(oracle,job)
  await check("shape==='loot'&&g.won&&yard.cash==="+earned+"&&yard.trip_job()===-1")
  assert.deepEqual(await read('yard.trip_result'),{id:i,leg:n,returned:n===3})
  if((i===0&&n===1)||(i===1&&n===3)){
   await page.reload();await wait('started')
   await check("shape==='loot'&&yard.pending>=0&&yard.cash==="+earned+"&&!yard.trip_result.leg")
   assert.deepEqual(await read('tripReceipt'),{id:i,leg:n,returned:n===3})
  }
  if(touch)await tap('sell',true)
  else await keys('s','s')
  await check("shape==='receipt'&&yard.pending===-1&&yard.cash==="+oracle.cash)
  await check("JSON.parse(localStorage.getItem(profileKey)).yard.cash==="+oracle.cash)
  if(i===crew&&(n===1||n===3))await shot(n===1?'next':'home')
 }
 await page.addInitScript(controller=>{
  window.requestAnimationFrame=f=>{window.testFrame=f}
  if(!controller)return
  const d={index:0,id:'Test',mapping:'standard',connected:true,axes:[0,0],
   buttons:Array.from({length:16},()=>({pressed:false}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[d]})
  function poll(index){d.buttons.forEach((b,i)=>{b.pressed=i===index});testFrame(8000)}
  window.pressPad=buttons=>{
   poll()
   for(const index of buttons){poll(index);poll()}
  }
 },pad)
 async function useProfile(yard,legacy=true){
  const p={yard:yard.dump(),job:17,banked:0,best:false,discovery:false,version:legacy?6:7,muted:true}
  if(legacy)delete p.yard.dispatch
  await page.evaluate(profile=>{
   if(profile.version===6){
    for(const key of [profileKey,backupKey,priorKey,migrationKey])localStorage.removeItem(key)
    localStorage.setItem(legacyKey,JSON.stringify(profile))
   }else localStorage.setItem(profileKey,JSON.stringify(profile))
  },p)
  await page.reload();await wait('started')
  await check("street&&!shape&&!saveRecovered&&storageOK&&yard.cash==="+yard.cash)
  if(legacy){
   assert.equal(await read('localStorage.getItem(legacyKey)'),JSON.stringify(p))
   await check("JSON.parse(localStorage.getItem(profileKey)).version===7&&localStorage.getItem(migrationKey)==='6'")
  }
 }
 await page.goto(url);await wait('started')
 await keys('r');await check("street&&!shape&&!buttons.some(b=>b.id==='roll')")
 if(!touch&&!pad){
  const broken=new Yard(seed.dump())
  broken.installed[4]=false
  await useProfile(broken);await keys('r')
  await check("street&&!shape&&!buttons.some(b=>b.id==='roll')")
  const active=new Yard(seed.dump())
  assert(active.enter(0));await useProfile(active)
  await keys('r','p')
  await check("shape==='roll'&&rollPrimary()==='rollCup'&&yard.tier===0&&yard.trip_job()===-1")
  await keys('Enter');await check("shape==='cups'&&yard.dispatch.active===-1")
 }
 await useProfile(seed)
 await check("buttons.some(b=>b.id==='roll')&&yard.crews_home()===0")
 if(pad){
  await press(0);await shot('yard');await press(8,15,13)
  await check("shape==='roll'&&rollCrew===4");await still()
  await press(4,12,9);await check("!shape&&!street&&yard.trip_job()===0")
  await press(0);await step(18);await press(4);await step(780)
  await press(0);await step(780);await press(15,0);await step(780)
  await press(0);await check("shape==='loot'&&yard.dispatch.legs[0]===1")
  await press(15,0,1,8);await check("shape==='roll'&&rollCrew===0&&yard.trip_job()===9")
  await shot('active')
  await press(2,8);await check("street&&!shape&&yard.dispatch.active===-1&&yard.dispatch.legs[0]===1")
 }else if(touch){
  await tap('roll');await tap('crew1');await still();await shot('initial')
  await tap('audio');await check("shape==='roll'&&!muted&&rollCrew===1")
  await tap('audio');await check("shape==='roll'&&muted&&rollCrew===1")
  await page.setViewportSize({width:360,height:540})
  await wait('mobile&&h>=1430&&h<=1450');await shot('short')
  await page.setViewportSize({width:844,height:390})
  await wait('!mobile&&rollCrew===1');await shot('rotate')
  await page.setViewportSize({width:390,height:844})
  await wait('mobile&&h>1800')
  await tap('rollRun',true)
  await matching(1,1)
  await tap('home');await tap('roll');await tap('crew0');await tap('rollRun')
  await check("yard.trip_job()===0&&yard.dispatch.legs[1]===1")
  await keys('l','i')
  await check("journalPage().title==='LAMP GANG'")
  await tap('follow')
  await check("shape==='roll'&&rollCrew===0")
  await tap('rollRun')
  for(const cut of [1,4,2]){await tap('cut'+cut);await step(780)}
  await check("shape==='miss'&&yard.trip_job()===0&&yard.cash==="+oracle.cash)
  await tap('home');await tap('roll');await tap('rollPark0')
  await check("yard.trip_job()===-1&&yard.dispatch.legs[1]===1")
  await tap('crew1');await tap('rollRun')
  await matching(1,2);await tap('next');await matching(1,3);await tap('next')
  await check("shape==='roll'&&rollCrew===1&&yard.crews_home()===1")
  await shot('slip');await tap('rollOther',true);await check("shape==='roll'&&rollCrew===2")
  const all=seed.dump()
  all.dispatch.legs.fill(3);all.expansion=1
  await useProfile(new Yard(all),false)
  await tap('roll');await tap('crew4');await tap('crew6');await shot('porter')
  await tap('rollTin');await check("shape==='line'&&yard.line.stage===0&&yard.crews_home()===6")
 }else{
  await keys('r','5','ArrowRight','ArrowDown','Tab','Shift+Tab');await still()
  await check("shape==='roll'&&rollCrew===2")
  await tap('seal0');await keys('7');await check("rollCrew===0&&!buttons.some(b=>b.id==='crew6')");await shot('initial')
  for(let i=0;i<6;i++){
   await keys(String(i+1),'Enter')
   for(let n=1;n<=3;n++){
    await matching(i,n)
    if(i===0&&n===1){
     await keys('y','Escape');await check("shape==='receipt'&&tripReceipt.leg===1")
     await tap('home');await shot('tracked-yard');await keys('r');await shot('active')
     await keys('p');await check("yard.dispatch.active===-1&&yard.dispatch.legs[0]===1")
     await page.reload();await wait('started')
     await keys('r');await check("rollCrew===0&&yard.dispatch.legs[0]===1")
    }
    await keys('Enter')
   }
   await check("shape==='roll'&&rollCrew==="+i+"&&yard.crews_home()==="+(i+1))
   await check("$('access').textContent.includes(yard.manifests[rollCrew].slip)")
  }
  await shot('all-home')
  await keys('ArrowRight');await check("rollCrew===6&&rollPrimary()==='rollTin'&&$('access').textContent.includes(porterClue)")
  await shot('porter')
  await keys('ArrowUp');await check('rollCrew===4')
  await keys('ArrowDown','ArrowLeft','7');await check("rollCrew===6")
  await tap('rollTin');await check("shape==='build'&&yard.crews_home()===6")
  await keys('Escape');await page.reload();await wait('started')
  await check("street&&!shape&&yard.crews_home()===6&&yard.trip_job()===-1")
  const {dispatch,...got}=await read('yard.dump()'),{dispatch:unused,...want}=oracle.dump()
  assert.deepEqual(got,want)
  await keys('r','1','Enter');await check("shape==='roll'&&rollCrew===6&&yard.crews_home()===6")
  const done=await read('yard.dump()')
  const tin=new Yard({...done,expansion:3,line:{...done.line,stage:3}})
  await useProfile(tin,false)
  await keys('r','Enter');await check("shape==='freight'&&yard.crews_home()===6")
  const y=tin.dump();y.rack[3][3]=true
  await useProfile(new Yard({...y,viper_win:true,route:2}),false)
  await keys('r','1');await tap('crew6');await check("rollPrimary()==='rollPlatform'&&yard.relay_unlocked()")
  await tap('rollPlatform');await check("shape==='terminus'&&!railSeries.cleared")
  await tap('termBack');await check("street&&!shape&&yard.crews_home()===6&&yard.cash==="+oracle.cash)
 }
 assert.deepEqual(errors,[])
 await page.close()
 console.log(device+' Roll Call inputs, routing and settlement passed.')
}
async function run(){
 const data=fs.readFileSync(bundle)
 const server=http.createServer((req,res)=>{
  if(req.url!=='/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(data)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({executablePath,headless:true})
  const url='http://127.0.0.1:'+server.address().port+'/'
  for(const device of ['desktop','portrait','pad'])await exercise(browser,url,device)
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
