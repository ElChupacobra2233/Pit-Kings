// Launch the bundled script against a software canvas, without a browser or a display.
const fs=require('fs'), vm=require('vm'), assert=require('assert')
const {createCanvas,Image,GlobalFonts}=require('@napi-rs/canvas')
const file=fs.readFileSync(process.argv[2]||'Cut_for_Parts_Pit_Kings.html','utf8')
const media=file.match(/data:font\/ttf;base64,([^)]+)/g)
media.forEach((v,i)=>GlobalFonts.register(Buffer.from(v.split(',')[1],'base64'),['Rig','Ui'][i]))
async function run(width,height){
 let canvas=createCanvas(width,height),events={},wx={},W=width,H=height
 canvas.style={};canvas.addEventListener=(k,f)=>events[k]=f;canvas.focus=()=>{}
 canvas.getBoundingClientRect=()=>({left:0,top:0,width:Number.parseFloat(canvas.style.width),height:Number.parseFloat(canvas.style.height)})
 let screen={},store={},load={style:{}},raf
 function clearCurrentProfile(){delete store.cut_iron_06;delete store.cut_iron_06_bak}
 let env=vm.createContext({performance,Image:class extends Image {set src(v){super.src=Buffer.from(v.split(",")[1],"base64")}},console,atob,window:{devicePixelRatio:1,matchMedia:()=>({matches:false}),addEventListener:(k,f)=>wx[k]=f},document:{querySelector:()=>canvas,body:{clientWidth:W,clientHeight:H},getElementById:k=>k==='load'?load:screen,addEventListener:()=>{},fonts:{load:f=>Promise.resolve(f)}},getComputedStyle(){return {paddingLeft:'0px',paddingRight:'0px',paddingBottom:'0px',paddingTop:'0px'}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},requestAnimationFrame:f=>raf=f})
 let script=file.split('<script>')[1].split('</script>')[0]
 vm.runInContext(script,env)
 for(let i=0;i<350&&!raf&&!load.textContent;i++)await new Promise(done=>setTimeout(done,20))
 assert(raf,load.textContent||'game startup')
 let check=x=>vm.runInContext(x,env)
 let stamp=(kind)=>fs.writeFileSync('tests/'+width+'-'+kind+'.png',canvas.toBuffer('image/png'))
 let action=id=>{let r=check('buttons.slice().reverse().find(b=>b.id==="'+id+'")');assert(r,'Missing '+id)
 events.pointerdown({button:0,preventDefault(){},clientX:(r.x+r.w/2)*canvas.getBoundingClientRect().width/check('w'),clientY:(r.y+r.h/2)*canvas.getBoundingClientRect().height/check('h')})}
 let pressed=key=>wx.keydown({key,preventDefault(){}})
 const routes=require('./routes.json')
 let ticks=n=>check('for(let j=0;j<'+n+';j++)g.step(1/120);consume();draw()')
 function solve(i){
  let r=routes[i]
  assert.equal(check('g.job'),i)
  check("clock+=.8;draw()")
  if(i===3||i===9||i===10||i===17)stamp('rig'+i)
  r.flips.forEach(id=>action('flip'+id))
  r.order.forEach((id,n)=>{
   if(i%2)pressed(String(id+1));else action('cut'+id)
   if(n===r.pulse[0]){ticks(r.pulse[1]);action(r.pulse[2]===-1?'left':'right')}
   ticks(775)
  })
  assert(check("over&&g.won&&shape==='loot'"),'win job '+i+' score '+check('g.score'))
 }
 if(process.argv.includes('--record')){
  const timeline=[]
  let silent=false
  env.seconds=0
  env.capture=key=>{if(!silent)timeline.push([env.seconds,key])}
  // Rasterize the exact same vector at its nominal dimensions only once.
  // This keeps capture performance independent of the software SVG decoder.
  for(const [k,img] of Object.entries(check('art'))){
   if(!/^f\d_|^pit$|^garage$/.test(k))continue
   const source=createCanvas(img.naturalWidth,img.naturalHeight)
   source.getContext('2d').drawImage(img,0,0)
   check('art')[k]=source
  }
  check("fx=kind=>capture(kind);go(18,0);draw()")
  function playUntil(turns=99){
   // Keep the replay in sync when the clip rejoins a bout mid-fight.
   assert(check('pit.start(yard.tier,yard.bout,yard.fit)'))
   check('beginRecording()')
   for(let k=0;k<turns&&!check('pit.done');k++){
    assert(check('pit.act(pit.energy===3?3:(pit.intent+2)%3)'))
    check('recordTurn()')
   }
   if(check('pit.done'))assert(check('pit.won&&pit.settled'))
   else check("shape='arena';ringPanel='';turnAt=-10;draw()")
  }
  function ironOx(){
   silent=true
   playUntil();playUntil(4)
   assert(check('pit.bout===2&&!pit.done'))
   silent=false
  }
  // Play intervening turns in the same profile. Earn the workshop purchases
  // from three rival jobs, then recover all four modules on each boss.
  function mainEvent(){
   silent=true
   assert(check('yard.cups[0]===1&&finishingTape?.cup===0&&finishingTape.bout===2&&yard.enter(1)'))
   for(let j=0;j<3;j++)playUntil()
   check(`for(const id of [3,4,5,0,1,2]){
    if(id===0)for(let gear=0;gear<3;gear++){
      if(!yard.buy(gear)||!yard.buy(gear))throw Error("Workshop funds")
    }
    g.battle_reset(id,...yard.loadout())
    const inputs=[[1,4,3,2,0],[0,5,2,3,1],[2,4,3,0,1],[0,2,1],[1,2,4],[1,3,2]]
    if(id===1||id===5)g.toggle(1)
    if(id===4)g.toggle(0)
    for(let cut of inputs[id]){
     g.cut(cut)
     for(let n=0;n<700;n++)g.step(1/120)
    }
    if(!yard.finish(g))throw Error("Salvage "+id)
    g.events=[]
   }
   for(let [slot,family] of [4,6,6,6].entries())if(!yard.mount(slot,family))throw Error("Missing part")
   openGarage();rackSlot=3;inspect=6;draw()`)
   silent=false;check("fx('forge');mountedAt=clock")
  }
  const marks={
    6:'cut1',28:'cut4',52:'cut3',168:'garage',191:'fit4',
    212:'slot1',224:'fit4',247:'slot0',260:'fit3',298:'cups',
    342:'cup0',380:'attack0',416:'attack2',452:'attack3',488:'attack2',
    552:ironOx,565:'attack1',632:mainEvent,
    684:()=>{assert(check('yard.enter(2)'));playUntil();playUntil();check('openRing();draw()')},
    708:'attack2',742:'attack1',776:'attack3',810:'attack0',844:'attack2',878:'attack3'
  }
  for(let n=0;n<960;n++){
   env.seconds=n/30
   const m=marks[n]
   if(typeof m==='function')m()
   else if(m)action(m)
   check("acc=0;last=1000;frame(1033.333334)")
   if(n%60===0)console.error(n,check("[shape,g.score,yard.cash,pit.bout,pit.hp,pit.foe].join(' ')"))
   // Reading the pixels flushes deferred draws. Skipping it on a dry run
   // keeps the native snapshots of every robot part alive across frames.
   const rgba=canvas.data()
   if(!process.env.DRY&&!process.stdout.write(rgba))await new Promise(r=>process.stdout.once('drain',r))
   else await new Promise(setImmediate)
  }
  assert(check("yard.cups.join()==='1,1,1'&&pit.won&&ringPanel==='result'"))
  fs.writeFileSync('tests/audio.json',JSON.stringify(timeline))
  return
 }
 const warp=dt=>check('clock+='+dt+';acc=0;last=1;frame(1)')
 const playOne=(win,shots=false)=>{
  let count=0
  while(!check('pit.done')&&count++<25){
   let id=check(win?'(pit.energy===3?3:(pit.intent+2)%3)':'(pit.intent+1)%3')
   action('attack'+id)
   if(shots){
    pressed('1');assert.equal(check('pit.turn'),count)
    warp(.286);stamp('hit'+id);warp(1)
   }else warp(1.18)
  }
  assert(check("ringPanel==='result'"));assert.equal(check('pit.won'),win)
 }
 stamp('lot5')
 action('garage');stamp('garage')
 assert(check("shape==='garage'&&owned()===6"))
 action('fit4');stamp('racklock');assert(check('yard.fit[0]===0'))
 action('fit3');action('slot2');action('fit1');warp(1);stamp('fitted')
 assert(check("yard.fit.join()==='3,0,1,0'"))
 action('cups');stamp('cups');assert(!check("buttons.some(b=>b.id==='cup1')"))
 action('cup0');stamp('ring')
 action('pause');stamp('ringHelp');action('resume')
 pressed('4');assert(check('pit.turn===0'))
 playOne(false);stamp('pitdown');assert(check('yard.cash===0&&yard.tier===-1'))
 action('garage');action('cups');action('cup0');action('pause');action('home')
 pressed('g');action('withdraw');stamp('withdraw');action('cancel')
 action('withdraw');action('retire');assert(check("shape==='garage'&&yard.tier<0"))
 action('home');action('night');action('duel0')
 for(let i of [1,4,3]){action('cut'+i);ticks(700)}
 warp(3);stamp('salvaged')
 assert(check('yard.fresh.length===2&&yard.rack[1][4]&&yard.rack[2][4]'))
 action('garage');stamp('pitfresh')
 action('slot1');action('fit4');pressed('3');action('fit4')
 assert(check("yard.fit.join()==='3,4,4,0'"))
 pressed('Enter');pressed('q')
 let pocket=check('yard.cash')
 for(let i=0;i<3;i++){
  if(i)action('cup'+i)
  for(let j=0;j<3;j++){
   assert(check("shape==='arena'&&pit.cup==="+i+"&&pit.bout==="+j))
   if(i===2&&j===2)stamp('mainEvent')
   playOne(true,!i&&j===0)
   if(!i&&!j){
    stamp('pitko');check('loadState();draw()');action('garage');stamp('active')
    assert(check("shape==='cups'&&yard.tier===0&&yard.bout===1"))
    action('resume')
   }else{
    if(j===2){stamp('cupwin'+i);pocket+=check('pit.cups['+i+'].prize')}
    assert.equal(check('yard.cash'),pocket)
    action('proceed')
   }
  }
  if(i===1){
   // This fixture exercises unlocking the final bracket in the UI. garage.cjs
   // separately verifies this build can be earned from the first job onward.
   action('garage');check('yard.rack[0][4]=true;yard.rack[1][6]=yard.rack[2][6]=yard.rack[3][6]=true;draw()')
   for(let [s,f] of [4,6,6,6].entries()){action('slot'+s);action('fit'+f)}
   warp(1);stamp('elite');action('cups')
  }
 }
 stamp('pitcleared')
 assert(check("yard.cups.join()==='1,1,1'&&yard.cash===9390&&yard.tier===-1"))
 check('loadState();draw()')
 assert(check("yard.fit.join()==='4,6,6,6'&&yard.cash===9390"))
 // Restore a v5 profile with a locked tournament in progress. The next
 // distinct save becomes primary and the original import remains recoverable.
 const v5=JSON.parse(store.cut_iron_06)
 assert.equal(v5.version,6)
 v5.version=5;v5.yard.tier=2;v5.yard.bout=1
 delete v5.reduced;delete v5.yard.cup_bounties;delete v5.yard.spares;delete v5.yard.spare_serial
 clearCurrentProfile()
 store.cut_iron_05=JSON.stringify(v5)
 assert(check('loadState();save()&&storageOK&&yard.tier===2&&yard.bout===1&&!yard.spares.length'))
 assert(check('setReduced(true)&&reduced'))
 const kept=store.cut_iron_06_bak
 assert.equal(JSON.parse(kept).version,6)
 store.cut_iron_06='{"version":6,'
 assert(check('loadState();saveRecovered&&yard.cash===9390&&yard.tier===2&&yard.bout===1&&save()'))
 assert.equal(store.cut_iron_06_bak,kept)
 assert.equal(store.cut_iron_05,JSON.stringify(v5))
 delete store.cut_iron_05
 clearCurrentProfile()
 store.cut_iron_04=JSON.stringify({version:4,job:2,yard:{unlocked:3,cash:815,rank:4,wins:[1,1,0,1],built:[true],mod:0}})
 check("loadState();save();draw()")
 assert(check("yard.mod===0&&yard.cash===815&&yard.rack[1][4]&&yard.rack[0][5]&&career===2"))
 assert(!JSON.parse(store.cut_iron_04).yard.rack)
 delete store.cut_iron_04;clearCurrentProfile()
 check('loadState();draw()')
 console.log('Pit garage, all cups, live assembly, locked parts, KO, payouts, withdraw, v4 upgrade and save/resume passed',width,height)
 if(process.env.PITONLY)return
 const duels=require('./duels.json')
 const fast=dt=>check("clock+="+dt+";acc=0;last=1;frame(1)")
 function winContract(i){
   let route=duels[i]
   assert.equal(check("g.battle"),i)
   assert(check("!street&&!shape&&g.rush"))
   if(i<3){
    let n=check('g.cuts')
    action('cut'+check('g.core'));assert.equal(check('g.cuts'),n)
   }
   route.flips.forEach(j=>action('flip'+j))
   for(let [n,j] of route.order.entries()){
    action('cut'+j)
    if(route.pulse[0]===n){ticks(route.pulse[1]);action(route.pulse[2]===-1?'left':'right')}
    ticks(700)
    if(n===1)stamp("mid"+i)
   }
   fast(3)
   assert(check("over&&g.won&&shape==='rushResult'"),'Challenge '+i+' '+check('[g.score,task().target,shape,g.cuts]'))
   assert.equal(check('yard.wins['+i+']'),1)
   let cash=check('yard.cash');check('yard.finish(g)');assert.equal(check('yard.cash'),cash)
 }
 stamp('street4')
 action('night');stamp('bosses')
 assert(!check("buttons.some(b=>b.id==='duel1')"))
 action('wing1');stamp('rivals')
 action('wing2');stamp('unbuilt')
 action('plan2');action('find');action('duel0');stamp('crown')
 action('pause');stamp('fightPause');action('resume')
 for(let j of [0,2,5])action('cut'+j)
 ticks(770);fast(3);stamp('lost')
 assert(check("!g.won&&shape==='rushResult'&&yard.cash===0&&yard.deal===1"))
 action('again')
 for(let i=0;i<6;i++){
  if(i){
   action('wing'+Math.floor(i/3));action('duel'+i)
  }
  stamp('encounter'+i)
  winContract(i)
  stamp('victory'+i)
  action('claim');assert(check("shape==='night'&&wing===2&&blueprint==="+i))
  if(i===0){
    stamp('firstplan');action('make');stamp('crafted')
    assert(check("yard.mod===0&&yard.built[0]"))
    let cash=check('yard.cash');action('make');assert(check("yard.mod===-1"));assert.equal(check('yard.cash'),cash)
  }
 }
 assert(check("haveCount()===6&&yard.rank===1&&yard.spins===0"))
 stamp('allplans')
 for(let i=1;i<6;i++){action('plan'+i);action('make')}
 assert(check('yard.built.every(Boolean)&&yard.mod===5'))
 stamp('built')
 action('back');pressed('n');action('duel0');assert(check('g.battle===0'))
 for(let j of duels[0].order){action('cut'+j);ticks(700)}
 fast(3);assert(check('contractPay===0&&yard.premium===250&&yard.paid===640&&yard.wins[0]===2'))
 action('night');action('wing1');stamp('rematches');action('duel3')
 assert(check('task().board===2&&contractPay===0'))
 pressed('e')
 for(const id of [4,3,0]){action('cut'+id);ticks(700)}
 fast(3);stamp('rematchWin')
 assert(check('g.won&&yard.paid===960&&yard.wins[3]===2&&yard.rack[2][3]'))
 action('home')
 check('loadState();draw()');assert(check("yard.built.every(Boolean)&&yard.mod===5&&yard.wins[0]===2"))
 action('night');action('wing2');action('plan2');action('make');action('back');action('playrush')
 assert.equal(check("g.cuts"),4)
 pressed('l');action('campaign');assert.equal(check('g.cuts'),3)
 pressed('l')
 clearCurrentProfile()
 store.cut_iron_03=JSON.stringify({version:3,job:4,yard:{unlocked:4,cash:4050,rank:4,expansion:2,levels:[2,1,2]}})
 check("loadState();save();draw()")
 assert(check("career===4&&yard.rank===4&&yard.expansion===2&&yard.mod===-1&&haveCount()===0"))
 assert(!JSON.parse(store.cut_iron_03).yard.built)
 delete store.cut_iron_03;clearCurrentProfile()
 check("loadState();draw()")
 console.log('All six contracts, blocked core, defeat, unlock order, buying, effects, swapping, replay, v3 import and v6 save passed',width,height)
 // Definitions at real pointer locations, keyboard travel, two successful rolls,
 // workshop upgrades and expansion, then local profile restoration and migration.
 let walkSteps=(n)=>check("for(let i=0;i<"+n+";i++){clock+=1/30;if(street&&!shape)move(1/30)}draw()")
 let advance=dt=>check("clock+="+dt+";acc=0;last=1;frame(1)")
 stamp('hub')
 action('help');stamp('guide');action('back')
 pressed('d');walkSteps(26);wx.keyup({key:'d'})
 assert(check('walk.x>430&&walk.x<520&&atStation()===1'))
 pressed('e');assert(check("shape==='yard'&&tab==='work'"));action('buy0');assert(check('yard.cash===0&&yard.levels[0]===0'));action('back')
 action('stop3');walkSteps(62);assert(check("shape==='build'"));action('buildnow');stamp('build');assert(check('yard.expansion===0'));action('back')
 action('stop2');walkSteps(49);assert(check("shape==='yard'&&tab==='jobs'"));action('back')
 check("yard.seed=74;save()")
 pressed('1');walkSteps(52);assert(check("g.rush&&task().fuse===2&&g.cuts===3"));stamp('rush')
 action('pause');stamp('rushHelp');action('resume')
 action('cut2');ticks(65);stamp('chain')
 assert(check("g.cuts===2&&g.balls.length===3&&g.balls.every(b=>b.chain)"))
 ticks(230);advance(.33);stamp('pot')
 assert(check("g.linked===3&&g.jackpot"))
 action('cut3');action('cut1');ticks(700);advance(3)
 assert(check("shape==='rushResult'&&yard.cash===675&&yard.rank===2&&yard.spins===1&&yard.pots===1"));stamp('rushPaid')
 check('yard.finish(g)');assert(check('yard.cash===675'))
 action('next');assert(check("task().rate===120 && task().name==='Copper Bolt'"))
 action('cut5');ticks(400);action('cut2');action('cut4');ticks(700);advance(3)
 assert(check("yard.cash===1545&&yard.high===2&&yard.rank===3&&yard.pots===2"))
 action('home');action('stop3');walkSteps(60);action('buildnow');assert(check('street&&yard.expansion===1&&yard.cash===795'));stamp('belt')
 action('stop1');walkSteps(65);action('buy0');action('back');assert(check('yard.cash===245'))
 action('playrush');assert(check('g.rush&&task().rate===165&&g.cuts===4'))
 pressed('l');check('loadState();draw()')
 assert(check("street&&yard.high===2&&yard.expansion===1&&yard.cash===245&&yard.levels[0]===1&&yard.pots===2"))
 check("yard.cash=6950;draw()")
 for(let i=0;i<2;i++){action('stop3');walkSteps(100);action('buildnow')}
 assert(check('yard.cash===0&&yard.expansion===3&&!yard.expand()'))
 walkSteps(98);stamp('full')
 action('campaign');assert(check('g.job===0&&!g.rush&&g.cuts===4'));pressed('l')
 clearCurrentProfile()
 store.cut_iron_02=JSON.stringify({version:2,job:1,yard:{unlocked:1,cash:321,levels:[0,2,1]}})
 check("loadState();save();draw()");action('campaign')
 assert(check('g.job===1&&g.rescues===1&&g.pulses===3&&yard.cash===321&&yard.expansion===0'))
 assert.equal(JSON.parse(store.cut_iron_02).yard.cash,321)
 delete store.cut_iron_02;clearCurrentProfile()
 check('loadState();walk.x=170;walk.y=613;buildAt=-99;draw()')
 console.log('Walking, stations, jackpot, streaks, upgrades, all yard builds, persistence and v2 profile import passed',width,height)
 let time=1000
 raf(time);stamp('start');action('campaign');stamp('career')
 action('help');stamp('manual');action('jobs');stamp('jobs')
 assert(!check("buttons.some(b=>b.id==='job1')"))
 action('job0')
 action('audio');assert(check('muted'));action('audio')
 action('left');assert(check('g.ready'))
 action('cut3');action('left');assert(!check('g.ready'));raf(time+=50);stamp('live')
 action('pause');let k=check('g.balls[0].p.y');raf(time+=45);assert.equal(check('g.balls[0].p.y'),k)
 action('resume');action('reset')
 action('cut3');action('cut2');action('cut5');ticks(780);assert(check('over&&!g.won&&yard.cash===0'));stamp('failed');action('again')
 solve(0);stamp('loot')
 let balance=check('yard.cash')
 check("loadState();draw()");pressed('r');pressed('y');pressed('Enter')
 assert(check("yard.pending===0 && shape==='loot'"))
 action('sell')
 assert.equal(check('yard.cash'),balance+140)
 assert(check('yard.count()===0 && yard.pending===-1'))
 action('again')
 for(let i=0;i<18;i++){
  solve(i)
  if(i===5)stamp('legend')
  action(i<6?'install':'sell')
  assert.equal(check("shape"),"receipt")
  if(i===0||i===5||i===17)stamp('finish'+i)
  if(i===0){
    assert(check("buttons.some(b=>b.id==='home')"),'Return directly to the street')
    action('yard');stamp('shop');action('town');stamp('town');action('back')
    assert.equal(JSON.parse(store.cut_iron_06).job,1)
  }
  action('next')
 }
 assert(check("yard.complete()&&shape==='yard'"))
 action('work');for(let i=0;i<3;i++){action('buy'+i);action('buy'+i)}
 assert(check("yard.levels.join()==='2,2,2'"))
 action('jobs');stamp('map');action('more');action('job0')
 assert(check("g.job===0 && g.cuts===5 && g.pulses===3 && g.rescues===2"))
 check('loadState();go(0);draw()')
 assert(check('yard.complete() && g.cuts===5 && g.pulses===3 && g.rescues===2'))
 stamp('upgrades')
 for(let i of [3,2,1,4])action('cut'+i)
 ticks(770);assert(check("over && g.won && g.rescues===0 && g.cuts===1"))
 console.log('18 jobs, all restores, sold item replay, full shop, sorter, controls, retry, save/resume, pause and navigation passed',width,height)
}
run(1360,800).then(()=>process.argv.includes('--record')?null:run(390,844)).catch(e=>{console.error(e);process.exitCode=1})
