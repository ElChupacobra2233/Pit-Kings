// Reuse the first cup earned by tests/freight_ui.cjs --workshop.
// The only explicit time advances here are physics, transitions and input guards.
const assert=require('node:assert/strict')
module.exports=async({read,check,keys,reload,click,shot,mobile,step,wait})=>{
 const advance=n=>read('for(let i=0;i<'+n+';i++){clock+=1/60;lineTick(1/60)}draw()')
 // Build the paired contacts before delivering either. They can queue behind
 // a slow paint, but were made together. The touch suite covers trusted input.
 const pair=async (id,x,y)=>read(`{
  const b=buttons.find(o=>o.id==='${id}'),r=canvas.getBoundingClientRect()
  const mx=mobile?b.x+b.w/2:${x},my=mobile?b.y+b.h/2:${y}
  const settings={button:0,pointerType:'mouse',clientX:r.x+mx*r.width/w,clientY:r.y+my*r.height/h}
  const events=[new PointerEvent('pointerdown',settings),new PointerEvent('pointerdown',settings)]
  if(hit(mx,my)!=='${id}')throw new Error('Wrong overlay control')
  for(const event of events)canvas.dispatchEvent(event)
 }`)
 const solve=async order=>{
  await read('clock+=.8;draw()')
  for(const i of order){await click('cut'+i);await step(780)}
  await check('over&&g.won&&g.settled')
  if(await read('yard.pending>=0')){
   await click('install')
   // Yard appears under Restore. A second touch in the same position is
   // deliberately consumed for 350 ms, even when the test skips the reveal.
   await wait('!relicTap||performance.now()-relicTap.at>=350')
  }
  else await read('clock+=3;frame(performance.now())')
  await click('home')
  await check("street&&!shape")
 }
 await keys('f')
 await check("shape==='build'")
 await click('buildnow')
 await check('yard.expansion===1&&yard.cash===710&&!shape')
 await read('clock+=3;draw()')
 await shot('sorting-dock')
 await click('sorting')
 await check("shape==='line'&&lineDesk.page==='workshop'&&!lineBusy()")
 await shot('line')
 await click('sortGate2')
 await advance(8)
 await check("yard.line.gates.join('')==='11'&&lineBusy()")
 await shot('switch')
 await click('sortBack');await reload()
 await keys('i','f')
 await check("shape==='line'&&yard.line.gates.join('')==='11'")
 await keys('1','2')
 await click('sortGate5')
 await check("yard.line.gates.join('')==='01'")
 await keys('Escape','n');await click('duel0');await solve([1,4,3])
 await check("yard.line.stock.join('')==='21'")
 await keys('n','v');await click('duel3');await solve([0,2,1])
 await check("yard.line.stock.join('')==='53'")
 await click('campaign')
 await solve([0,1,2])
 await check("yard.line.stock.join('')==='74'&&yard.cash===2665")
 await click('sorting')
 await advance(23)
 await check("shape==='line'&&lineDesk.selection===14&&lineDesk.previousDrop===0")
 await shot('arm-ready')
 await click('plans');await shot('blueprints')
 await click('socket14')
 // A delayed renderer should not change the simulated time of contact.
 await read(`{
  const b=buttons.find(b=>b.id==='makeSocket'),r=canvas.getBoundingClientRect()
  const tap=new PointerEvent('pointerdown',{clientX:r.x+(b.x+b.w/2)*r.width/w,clientY:r.y+(b.y+b.h/2)*r.height/h})
  Object.defineProperty(tap,'timeStamp',{value:lineDesk.ignoreSpend-232})
  canvas.dispatchEvent(tap)
 }`)
 await check("lineDesk.page==='workshop'&&yard.cash===2665")
 const oldFit=await read('yard.fit')
 await read("lineKey('enter',lineDesk.ignoreConfirm-200);lineKey(' ',lineDesk.ignoreConfirm-1)")
 await check("lineDesk.page==='workshop'&&yard.cash===2665&&!yard.rack[2][3]")
 // The next explicit gate operation ends the repeated-confirm sequence.
 // Deliver all three event times within the guard, even on a slow renderer.
 await read("lineKey('1',lineDesk.ignoreSpend-1);lineKey(' ',lineDesk.ignoreSpend-1)")
 await check("yard.line.gates.join('')==='01'&&yard.cash===2665")
 await read("lineKey('enter',lineDesk.ignoreSpend-1)")
 await keys('y')
 await check("lineDesk.page==='receipt'&&yard.rack[2][3]&&yard.line.stock.join('')==='02'&&yard.cash===2515")
 await shot('forged')
 await click('sortContinue')
 await check("shape==='garage'&&rackSlot===2&&inspect===3")
 assert.deepEqual(await read('yard.fit'),oldFit)
 await shot('arm-preview')
 await reload();await keys('f')
 await check("!lineDesk.delivery&&yard.rack[2][3]&&yard.cash===2515")
 // Explicit late save fixture. Only this section injects funds or inventory.
 await keys('Escape')
 await read('yard.expansion=3;yard.cash=7000')
 for(let i=0;i<3;i++){
  await read('yard.line.stock=[yard.project_quote().plate,yard.project_quote().winding]')
  await keys('f');await shot('project'+i)
  if(i===2){
   await click('routeAuto');await pair('choose1',975,386)
   await check("lineDesk.page==='workshop'&&yard.line.stage===2&&yard.cash===5400&&yard.foreman.mode==='balance'")
   await click('routeAuto');await pair('choose2',554,484)
   await check("yard.foreman.mode==='project'")
   await wait('performance.now()>=lineDesk.ignoreSpend')
  }
  await click('buildTin');await keys('y')
  await check("lineDesk.page==='receipt'&&yard.line.stage==="+(i+1)+"&&yard.line.stock.join('')==='00'")
  await advance(30);await shot('stage'+i)
  await click('sortAgain')
  if(i===1){
   await click('routeAuto');await shot('tin-auto')
   await keys('ArrowDown','ArrowDown','Enter')
   await check("yard.foreman.mode==='project'")
  }
  await keys('Escape')
 }
 await reload()
 await click('sorting')
 await check("yard.line.stage===3&&yard.cash===2200&&yard.foreman.mode==='balance'")
 await shot('auto')
 await click('sortGate0')
 await check("yard.foreman.mode==='off'")
 await keys('y')
 await check('yard.cash===2200')
 console.log((mobile?'Portrait':'Desktop')+' earned the Viper arm, preserved fit through reload, restored all three stages and overrode Tin.')
}
