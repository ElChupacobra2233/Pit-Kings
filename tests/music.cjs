// Deterministically finish browser audio decodes out of order. No audio device,
// browser or external Node package is required. Run from the repository root.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const source=fs.readFileSync('web/game.js','utf8')
const asset={},jobs=[],decoded=[],started=[]
for(const name of ['toggle','workbench','yard','arena','bell','step','train','weld','linefloor','linebeat','gateplate','roll0','roll1','roll2','platform','terminus','lfplate','lfram','lfsiphon','lfpress','lfunseal','lfclasp','daybreak']){
 asset[name]='data:audio/wav;base64,'+Buffer.from(name).toString('base64')
}
class Audio {
 constructor(){this.currentTime=0}
 createGain(){return {connect(){},gain:{value:1,setTargetAtTime(v){this.value=v}}}}
 createBufferSource(){
  return {connect(){},playbackRate:{},start(when,offset){this.offset=offset;started.push(this)},stop(at){this.stopAt=at}}
 }
 async decodeAudioData(bytes){
  const key=Buffer.from(bytes).toString()
  decoded.push(key)
  return {key,duration:key==='linefloor'?24:key==='linebeat'?8:32}
 }
}
const env=vm.createContext({asset,atob,window:{AudioContext:Audio},document:{hidden:false},setTimeout:f=>jobs.push(f)})
const run=js=>vm.runInContext(js,env)
run(`let music=null,musicGain=null,track='',shape='garage',street=true,ringPanel='',
 audio=null,sounds={},muted=false,reduced=false,pit={cup:0}`)
run(source.slice(source.indexOf('function syncMusic('),source.indexOf('function size(')))
const flush=async()=>{while(jobs.length)await jobs.shift()()}
async function test(){
 run("unlockAudio();fx('toggle');syncMusic()")
 assert.deepEqual(decoded,[],'no decoding on the first input event')
 await flush()
 assert.deepEqual(decoded,['toggle','workbench'])
 assert.deepEqual(started.map(s=>s.buffer.key),['toggle','workbench'])
 const bench=run('music')
 run("shape='builds';syncMusic();shape='spares';syncMusic();shape='cups';syncMusic()")
 assert.equal(run('music'),bench)
 run("audio.currentTime=4;shape='';syncMusic();shape='arena';syncMusic()")
 // Complete arena before the earlier yard request.
 await jobs.pop()()
 await flush()
 assert.equal(run('track'),'arena')
 assert(bench.stopAt>4,'faded previous score')
 const arena=run('music')
 // Substitute short buffers here so the mixer test needs no gameplay fixture.
 run("sounds.lfram={};window.ram={buffer:sounds.lfram};activeFX.add(window.ram)")
 assert.equal(run("effectDb('smash')"),-5)
 assert.equal(run("effectDb('lfram')"),-4)
 run('reduced=true')
 assert.equal(run("effectDb('lfram')"),-1)
 assert.equal(run("effectDb('smash')"),-15)
 assert.equal(run("effectDb('crash')"),-4)
 assert.equal(run("shape='replay';effectDb('toggle')"),-5.5)
 run("shape='arena';activeFX.delete(window.ram);delete sounds.lfram")
 assert.equal(run("effectDb('smash')"),-5)
 run('reduced=false')
 for(const shape of ['fightRoom','replay']){
  run(`shape='${shape}';syncMusic()`)
  assert.equal(run('music'),arena,'review keeps the fight track')
  assert(run('musicGain.gain.value<.1'))
 }
 run("shape='arena';ringPanel='pause';syncMusic()")
 assert(run('musicGain.gain.value<.1'))
 run("fx('train')")
 await flush()
 const train=started.at(-1)
 assert.equal(train.buffer.key,'train')
 run("fx('weld');muted=true;syncMusic()")
 assert(train.stopAt<=4.04&&run('effectsBus.gain.value===0 && musicBus.gain.value===0'))
 run("muted=false;shape='garage';syncMusic()")
 await flush()
 assert(!started.some(s=>s.buffer.key==='weld'),'mute cancels queued sounds')
 assert.equal(run('music.offset'),4,'return to the same phrase')
 run("shape='line';syncMusic();setLineBusy(true)")
 await jobs.pop()() // Base score arrives before the drum layer.
 const floor=run('music')
 assert.equal(floor.buffer.key,'linefloor')
 run('audio.currentTime=14')
 await flush()
 const beat=run('lineBeat')
 assert.equal(beat.offset,2,'late percussion offset, 10 seconds into an 8-second loop')
 assert(Math.abs(run('lineGain.gain.value')-10**(-3/20))<1e-6)
 run('setLineBusy(false);setLineBusy(false);syncMusic()')
 assert.equal(run('lineGain.gain.value'),0)
 assert.equal(run('lineBeat'),beat,'idle percussion retains its phase')
 run('setLineBusy(true);muted=true;syncMusic()')
 assert(run('musicBus.gain.value===0'))
 run("muted=false;shape='garage';syncMusic()")
 assert(beat.stopAt>14&&floor.stopAt===beat.stopAt,'matching fade deadlines')
 assert(run('!lineActive&&!lineBeat'))
 run("shape='line';syncMusic()")
 assert.equal(run('music.offset'),10)
 assert.equal(run('lineBeat.offset'),2)
 assert.equal(run('lineGain.gain.value'),0)
 run("shape='roll';crewCall('roll0');syncMusic();crewCall('roll1')")
 await flush()
 assert.equal(run('track'),'platform')
 assert(!started.some(s=>s.buffer.key==='roll0'),'rapid navigation does not play late crew calls')
 assert.equal(run('crewVoice.buffer.key'),'roll1')
 const previous=run('crewVoice'),gain=run('crewGain')
 run("crewCall('roll2');shape='garage';syncMusic()")
 assert.equal(gain.value,0,'release the old call before stopping')
 assert.equal(previous.stopAt,run('audio.currentTime')+.016)
 await flush()
 assert(!started.some(s=>s.buffer.key==='roll2'),'leaving the board cancels a pending call')
 assert(run('!crewVoice&&!crewCue'))
 assert(!decoded.includes('terminus'),'no early loading of the final chapter')
 run("pit.cup=3;shape='terminus';syncMusic()")
 await flush()
 assert.deepEqual(decoded.slice(-5),['lfplate','lfram','lfsiphon','lfpress','terminus'])
 const end=run('music')
 assert.equal(end.buffer.key,'terminus')
 run("shape='arena';syncMusic();shape='replay';syncMusic()")
 assert.equal(run('music'),end,'stay on Black Ledger throughout the finale')
 run("pit.cup=0;syncMusic()")
 assert.equal(run('track'),'arena','ordinary film music')
 assert(!decoded.includes('daybreak'),'return music waits for the reunion')
 run("shape='reunion';crewCall('lfunseal');syncMusic();crewCall('lfclasp')")
 await flush()
 assert.equal(run('track'),'daybreak')
 assert(!started.some(s=>s.buffer.key==='lfunseal'),'reduced motion cancels the brake')
 assert.equal(run('crewVoice.buffer.key'),'lfclasp')
 assert(Math.abs(run('musicGain.gain.value')-10**(-18/20))<1e-6)
 const clasp=run('crewVoice')
 run("shape='';syncMusic()")
 assert.equal(clasp.stopAt,run('audio.currentTime')+.016,'leaving cancels the whistle')
 run("document.hidden=true;syncMusic();fx('bell')")
 await flush()
 assert(!decoded.includes('bell'))
 assert(run('musicBus.gain.value===0 && effectsBus.gain.value===0'))
 env.window.OfflineAudioContext=Audio
 run("document.hidden=false;muted=true;sounds={};audio=null")
 decoded.length=0
 await run('warmCues()')
 assert.deepEqual(decoded,[],'saved mute skips preloading')
 const prior=started.length
 await run('muted=false;warmCues()')
 assert.deepEqual(decoded,['toggle','step','bell'])
 assert.equal(started.length,prior,'preloading is silent')
 run("unlockAudio();fx('toggle')")
 assert.equal(started.length,prior+1,'first click starts synchronously')
 console.log('Browser score transitions, deferred first cue, resumption and mute passed.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
