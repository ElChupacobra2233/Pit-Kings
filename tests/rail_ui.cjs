// node tests/rail_ui.cjs [bundle.html] [--shots] after web/build.py.
// Start on the platform. Exercise the actual ring and review controls, with
// a manual animation clock so a fast or slow browser sees the same strikes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const http=require('node:http'),{chromium}=require('playwright'),tapes=require('./pairs_v1.json')
const file=process.argv.slice(2).find(a=>a!=='--shots')||'Cut_for_Parts_Pit_Kings.html'
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
const profile={
 seed:74,cash:2300,paint:4,callsign:'TIN-7',fit:[3,0,1,0],unlocked:17,
 expansion:3,line:{stage:3},route:2,viper_win:true,linked:true,
 cleared:Array(18).fill(true),installed:Array(6).fill(true),dispatch:{active:-1,legs:Array(6).fill(3)},
 rack:Array.from({length:4},()=>Array(7).fill(true))
}
const routes=[
 ['3010','A1 B3 A2 B4 A3 B3 B4 B1',69,['lfplate','lfplate','lfplate','lfplate']],
 ['2211','C3 C2 B2 B4 B1 B1 B4',71,['lfram']],
 ['3013','C3 C3 C2 B4 B1 B3 B4 B1',43,['lfsiphon','lfpress']]
]
async function run(browser,url,touch){
 const device=touch?'portrait':'desktop'
 const page=await browser.newPage({hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference',
  viewport:touch?{width:390,height:844}:{width:1360,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const read=s=>page.evaluate(s)
 const ok=async s=>assert(await read(s),device+' '+s+' '+errors.join(' '))
 const key=k=>page.keyboard.press(k)
 async function shot(name){
  if(!process.argv.includes('--shots'))return
  const out='build/rail-ui'
  fs.mkdirSync(out,{recursive:true})
  await page.screenshot({path:path.join(out,device+'-'+name+'.png')})
 }
 const hit=async(id,shortcut)=>{
  if(shortcut&&!touch)return key(shortcut)
  const pt=await page.evaluate(id=>{
   const b=buttons.filter(b=>b.id===id).at(-1),r=canvas.getBoundingClientRect()
   if(!b)throw Error('Missing '+id+' in '+shape+' '+ringPanel+' turn '+pit.turn)
   return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
  },id)
  if(touch)await page.touchscreen.tap(...pt)
  else await page.mouse.click(...pt)
 }
 await page.addInitScript(()=>{
  const buttons=Array.from({length:16},()=>({pressed:false,value:0}))
  const device={index:0,id:'Test',mapping:'standard',connected:true,buttons,axes:[0,0]}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[device]})
  let frame
  window.requestAnimationFrame=f=>{frame=f}
  window.pulse=(n=-1)=>{
   buttons.forEach((b,i)=>{b.value=Number(i===n);b.pressed=i===n})
   frame(1000)
  }
  window.padPress=n=>{pulse(n);pulse()}
 })
 async function start(reload=false){
  if(reload)await page.reload()
  else await page.goto(url)
  await page.waitForFunction('started',null,{polling:30,timeout:60000})
  await read(`{
   muted=true
   window.original=pit
   window.tick=n=>{clock+=n;pulse()}
   const play=fx,signal=railSignal
   window.warnings=[]
   fx=k=>{if(k.startsWith('lf'))warnings.push(k);play(k)}
   railSignal=(q,e)=>{window.tell=[q.title,q.phase,e];signal(q,e)}
   shape='terminus'
  }`)
 }
 const stable=()=>read('(()=>{const p=profileSnapshot();delete p.lastFreight;return [p,yard.recovery]})()')
 const copies=()=>read('[localStorage.getItem(profileKey),localStorage.getItem(backupKey)]')
 const launch=async i=>{
  await read('yard.fit='+JSON.stringify([...routes[i][0]].map(Number))+';save();warnings=[]')
  const before=await stable()
  await ok('railFight('+i+')')
  await read('draw()')
  await ok(`pit.cup===3&&pit.settled&&pit.rules===yard.rules()&&!broadcastFinal()&&!railFight(0)&&!railWatch()`)
  return before
 }
 async function move(code){
  const target='_BAC'.indexOf(code[0]),move=Number(code[1])-1
  if(await read('pit.target!=='+target))await hit('aim'+target)
  const [turn,expected,q]=await read('[pit.turn,pit.preview('+move+'),tell]')
  assert(expected.enabled,code+' turn '+turn)
  await hit('attack'+move,code[1])
  assert.equal(await read('pit.turn'),turn+1)
  assert.deepEqual(await read('tell'),q,'Keep the original phase, charge and tell until the strike lands')
  const fields=['taken','joint_damage','dealt','penalty','broken','trigger','blocked']
  assert.deepEqual(await page.evaluate(keys=>keys.map(k=>pit.last[k]),fields),
   [expected.taken,expected.joint,expected.damage,expected.penalty,expected.broken,expected.trigger,expected.blocked])
  await read('tick(1.3);tick(0)')
 }
 const platform=()=>ok("shape==='terminus'&&pit===original&&pit.cups.length===3&&!film&&!railRound&&!ringPanel")
 await start()
 await ok('!railFight(0)&&!railWatch()')
 await page.evaluate(({profile,tapes})=>{
  yard.restore(profile)
  lastBout=tapes[0];pinnedBout=tapes[1]
 },{profile,tapes})
 await ok('yard.crews_home()===6&&yard.relay_unlocked()&&yard.line.stage===3&&!railFight(1)&&!railWatch()')
 await ok("yard.tier=0;!railFight(0)")
 await ok("yard.tier=-1;yard.pending=0;!railFight(0)")
 await read('yard.pending=-1')
 const untouched=await launch(0),initial=await copies()
 if(!touch){
  // Held activation cannot spend a move, reopen the menu or auto-retry.
  await read('pulse();padPress(0);padPress(5);pulse(0);pulse(0)')
  await ok('pad.active&&pit.turn===1&&pit.last.target===2')
  await read('pulse();padPress(9);tick(2);pulse()')
  await ok("ringPanel==='pause'&&warnings.length===1")
  await shot('pad-pause')
  await read('padPress(0);tick(1.3);pulse();padPress(1);padPress(2)')
  await ok("!ringPanel&&!pit.turn&&warnings.length===3")
  await read('padPress(1);padPress(1)')
 }else{
  await hit('pause');await hit('railRetry');await hit('pause');await hit('railLeave')
 }
 await platform()
 assert.deepEqual(await stable(),untouched)
 assert.deepEqual(await copies(),initial)
 await ok('!railWatch()')
 // A version-one loss records a private KO but grants no progress or loot.
 await read('yard.linked=false')
 const base=await launch(0)
 for(let n=0;n<10&&!await read('pit.done');n++)await move('B'+await read('(pit.intent+2)%3+1'))
 await ok("!pit.won&&ringPanel==='result'&&railSeries.cleared===0&&railSeries.memory===1&&railSeries.reel().v===1")
 await shot('loss')
 if(touch)await hit('railRetry')
 else{
  await read('pulse();padPress(0);padPress(3)')
  await ok("shape==='replay'&&film.slow")
  await read('padPress(1);padPress(2)')
 }
 await ok('!pit.turn&&pit.cue().slot===1')
 await hit('pause','Escape');await hit('railLeave','l')
 await platform()
 assert.deepEqual(await stable(),base)
 await read('yard.linked=true')
 await ok('railWatch()&&pit.rules===1')
 await read('draw()')
 await hit('replayBack','Escape')
 for(const [i,[,route,hp,sounds]] of routes.entries()){
  const before=await launch(i)
  const cues=[]
  for(const [n,code] of route.split(' ').entries()){
   cues.push(await read('tell'))
   if(await read('pit.cue().hot'))await shot((await read('pit.cue().kind'))+'-'+n)
   await move(code)
  }
  await ok("pit.won&&ringPanel==='result'&&railRound.first")
  assert.deepEqual(await read('[railSeries.cleared,railSeries.memory,pit.hp,warnings]'),[i+1,2,hp,sounds])
  assert.deepEqual(await stable(),before)
  const after=await copies()
  await shot('result-'+i)
  await hit('railKO','h')
  await ok("shape==='replay'&&film.slow&&pit.turn===film.data.moves.length-1")
  await read('tick(3)')
  await ok('pit.done&&!film.playing')
  await hit('rewind','Home');await hit('play','Space')
  for(const cue of cues){
   await hit('nextTurn','ArrowRight')
   assert.deepEqual(await read('tell'),cue,'A stepped review shows the tell before each move')
  }
  await hit('previous','ArrowLeft')
  await shot('review-'+i)
  await hit('replayBack','Escape')
  await ok("shape==='arena'&&pit.won&&ringPanel==='result'&&railRound.first")
  await hit('railLeave','Enter')
  await platform()
  await ok('railWatch()')
  await read('tick(100)')
  await ok("shape==='replay'&&pit.done&&!film.playing")
  await hit('replayBack','Escape')
  await platform()
  assert.deepEqual(await read('warnings'),sounds)
  assert.deepEqual(await copies(),after)
  assert.deepEqual(await stable(),before)
 }
 if(!touch){
  // Explicitly exercise dangerous alternatives as well as safe routes.
  for(const [i,codes,hazard] of [[1,'C3 C2 B2 B1','ram'],[2,'C3 C3 C4','siphon'],[2,'C3 C3 C2 B4 B1 B4','press']]){
   const before=await launch(i)
   for(const code of codes.split(' '))await move(code)
   assert.equal(await read('pit.last.trigger'),hazard)
   assert((await read('pit.last.penalty'))>0)
   if(!await read('pit.done'))await key('p')
   await key('l');await platform()
   assert.deepEqual(await stable(),before)
  }
  await start(true)
  // Refitting since the last fight must not change the actor in a review.
  await read("yard.fit=[0,0,0,0];yard.brand('NEW',1)")
  await ok('railSeries.cleared===3&&railSeries.memory===2&&railWatch()&&pit.cup===3')
  await ok("film.data.callsign==='TIN-7'&&film.data.paint===4&&pit.parts[0]!==yard.fit[0]")
  await key('Escape')
  await read(`{const p=JSON.parse(localStorage.getItem(profileKey));p.lastFreight.reel.stamp++;localStorage.setItem(profileKey,JSON.stringify(p))}`)
  await start(true)
  await ok('railSeries.cleared===3&&railSeries.memory===2&&!railWatch()')
  assert.deepEqual(await read('[lastBout,pinnedBout]'),tapes.slice(0,2))
 }
 // All normal rings and saved tapes remain on the original three-cup roster.
 await read('openGarage();draw()')
 await key('f');await key('v')
 await ok("shape==='replay'&&pit.cup===2&&pit.cups.length===3&&!film.data.event")
 await key('Escape');await key('Enter')
 await ok("shape==='arena'&&pit.cup<3&&sparring&&pit.cups.length===3")
 await key('f');await key('Escape');await key('Enter');await key('1')
 await ok("shape==='arena'&&pit.cup===0&&!pit.settled&&!railRound")
 assert.deepEqual(errors,[])
 await page.close()
 console.log('Last Freight '+device+' checks passed')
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
  browser=await chromium.launch({headless:true,executablePath})
  for(const touch of [false,true])await run(browser,'http://127.0.0.1:'+server.address().port+'/',touch)
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
