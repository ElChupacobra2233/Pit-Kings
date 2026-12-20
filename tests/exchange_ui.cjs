// Real Chromium -> live Godot scene -> Chromium. No save editing.
// node tests/exchange_ui.cjs [bundle.html] [--pack file.pck] [--shots]
// --shots requires a graphical display for the Godot stills.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os')
const path=require('node:path'),{spawnSync}=require('node:child_process')
const {chromium}=require('playwright')
const args=process.argv.slice(2),shots=args.includes('--shots')
const pack=args.includes('--pack')?path.resolve(args[args.indexOf('--pack')+1]):null
const file=path.resolve(args.find(a=>a.endsWith('.html'))||'Cut_for_Parts_Pit_Kings.html')
const out=path.resolve('build/exchange')
const executablePath=process.env.CHROMIUM||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
async function run(){
 const browser=await chromium.launch({executablePath})
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pit-exchange-'))
 if(shots)fs.mkdirSync(out,{recursive:true})
 try{
  const page=await browser.newPage({viewport:{width:1360,height:800},reducedMotion:'reduce'})
  const faults=[]
  page.on('pageerror',e=>faults.push(e.message))
  const read=expr=>page.evaluate(expr)
  const wait=expr=>page.waitForFunction(expr,null,{timeout:18000})
  const keys=async(...inputs)=>{for(const key of inputs){
   await page.keyboard.press(key)
   if(process.env.DEBUG_KEYS)console.log(key,await read('[shape,ringPanel,pit.target,pit.turn,pit.foe,yard.callsign,document.activeElement.id]'),faults)
  }}
  const shot=async name=>{if(shots)await page.screenshot({path:path.join(out,name+'.png')})}
  async function click(id){
   const [x,y]=await page.evaluate(id=>{
    const b=buttons.find(z=>z.id===id),r=canvas.getBoundingClientRect()
    if(!b)throw Error('Missing '+id+' on '+shape)
    return [r.x+(b.x+b.w/2)*r.width/w,r.y+(b.y+b.h/2)*r.height/h]
   },id)
   await page.mouse.click(x,y)
  }
  async function bout(input){
   assert.equal(await read('shape'),'arena')
   let turn=0
   for(const key of input){
    await keys(key)
    assert.equal(await read('pit.turn'),++turn)
    await wait('animTime()>=strikeLen()')
   }
   assert(await read('pit.done'))
   await wait("ringPanel==='result'")
   assert(await read('pit.won'))
  }
  const url='http://127.0.0.1/pit-exchange.html'
  await page.route('**/*',r=>r.request().url()===url?r.fulfill({path:file,contentType:'text/html'}):r.abort())
  await page.goto(url)
  await wait('started')
  await keys('m','g','b','ArrowRight','n')
  await page.getByRole('textbox').fill('Copper')
  await keys('Enter')
  await wait("yard.callsign==='COPPER'&&!$('nameplate').open")
  assert.equal(await read('document.activeElement.id'),'game','Rename must immediately return keyboard focus')
  await keys('s','Escape','Enter','q','t')
  assert.deepEqual(await read('[shape, yard.builds[0].callsign]'),['arena','COPPER'])
  assert.equal(await read('pit.target'),2)
  await bout('132412')
  await keys('l','g','f','p')
  const pin=await read('pinnedBout')
  assert(pin.v&&pin.callsign==='COPPER'&&pin.paint===1)
  await shot('01-browser-pinned')
  await keys('Escape','l','i','o')
  const download=page.waitForEvent('download')
  await click('exportCopy')
  await (await download).saveAs(path.join(dir,'from-web.pitking.json'))
  const native=spawnSync('godot',[
   ...(shots?['--resolution','1360x800','--audio-driver','Dummy']:['--headless']),
   ...(pack?['--main-pack',pack]:['--path','CutForParts']),
   '--script',path.resolve('tests/exchange_ui.gd'),'--','--exchange='+dir,
   ...(shots?['--shots='+out]:[])
  ],{encoding:'utf8',timeout:90000})
  if(native.error)throw native.error
  assert.equal(native.status,0,native.stdout+native.stderr)
  assert.doesNotMatch(native.stderr,/SCRIPT ERROR|ERROR:/)
  const picker=page.waitForEvent('filechooser')
  await click('importCopy')
  await (await picker).setFiles(path.join(dir,'from-godot.pitking.json'))
  await wait('!!office.pending')
  assert.equal(await read('yard.bout'),1)
  await shot('05-browser-compare')
  await keys('ArrowRight','Enter')
  await wait('yard.bout===2&&!office.pending')
  await page.reload();await wait('started')
  assert.deepEqual(await read('pinnedBout'),pin)
  assert.deepEqual(await read('[muted,reduced,yard.callsign,yard.paint,yard.builds[0].paint,yard.cash,yard.bout,yard.rack[3][3],lastBout.bout,yard.spares.length]'),
   [true,true,'COPPER',1,1,0,2,true,1,1])
  await keys('g','Enter')
  await bout('214124')
  await shot('06-browser-purse')
  await page.reload();await wait('started')
  assert.deepEqual(await read('[yard.cash,yard.cups[0],yard.spares.length,yard.tier]'),[1200,1,1,-1])
  assert.deepEqual(faults,[])
  console.log('Chromium to Godot and back. COPPER, one pin, one spare, one Viper claw and one $1200 purse.')
 }finally{
  await browser.close()
  fs.rmSync(dir,{recursive:true,force:true})
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
