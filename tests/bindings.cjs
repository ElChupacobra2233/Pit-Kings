// node tests/bindings.cjs. No browser, profile or network required.
const assert=require('node:assert/strict'),MapKeys=require('../web/bindings.js')
const {defaults,left,right,keys,pad,storageKey}=MapKeys
const bank=new Map([['cut_iron_06','legacy'],['cut_iron_07','protected']])
global.localStorage={getItem:k=>bank.get(k),setItem:(k,v)=>bank.set(k,v)}
const map=new MapKeys(),baseline=MapKeys.copy()
map.load()
assert(!map.damaged)
assert(MapKeys.valid(defaults))
for(const preset of [left,right])assert(MapKeys.valid({...defaults,...preset}))
for(const [group,row] of Object.entries(defaults)){
 const isPad=['ok','rig','ring'].includes(group)
 for(const [i,n] of row.entries()){
  assert.equal(MapKeys.allowed(group,i,-1),n===-1)
  for(const key of [...(isPad?pad:keys),'Escape','F2','Tab','Backspace',77,{},null,-1,'__proto__']){
   const draft=MapKeys.copy()
   const {error}=MapKeys.bind(draft,group,i,key)
   if(error)assert.deepEqual(draft,defaults)
   else{
    assert.equal(draft[group][i],key)
    assert(MapKeys.valid(draft))
    assert(map.apply(draft));map.load()
    assert.deepEqual(map.live,draft)
   }
  }
 }
}
for(const group of ['cut','fight','pick']){
 const reserved={cut:'GJLMNPRY',fight:'CGRFMP',pick:'GJLMNPRYCHIS'}
 for(const key of reserved[group])assert(!MapKeys.allowed(group,0,key))
 for(const key of ['N0','N9','3','Z'])assert(MapKeys.allowed(group,0,key))
 assert.equal(MapKeys.allowed(group,0,'SPC'),group==='cut')
}
assert(!MapKeys.allowed('rig',0,'Y'))
for(const key of ['A','LEFT','RIGHT'])assert(!MapKeys.allowed('ring',0,key))
for(const key of pad)assert.equal(MapKeys.allowed('ok',0,key),['L3','R3','LB','RB'].includes(key))
const draft=MapKeys.copy()
assert(MapKeys.bind(draft,'ring',0,'LB').error)
assert(MapKeys.bind(draft,'ring',5,'Y').message)
assert(MapKeys.bind(draft,'ring',0,'RB').message)
assert(MapKeys.bind(draft,'ring',0,-1).message)
assert(MapKeys.bind(draft,'cut',0,'5').message)
assert.deepEqual(draft.cut.slice(0,5),['5','2','3','4','1'])
assert.deepEqual(defaults,baseline)
assert(map.apply(draft))
const valid=bank.get(storageKey)
for(const broken of ['','not json','{}','null','[]',' '.repeat(4097)+valid,
 JSON.stringify({version:1,...defaults,pick:['R']}),JSON.stringify({version:2,...defaults}),
 JSON.stringify({version:1,...defaults,rig:[-1]}),JSON.stringify({version:1,...defaults,cut:defaults.cut.map(()=>'A')}),
 JSON.stringify({version:1,...defaults,ring:[-1,-1,-1,null,'LB','RB']}),
 JSON.stringify({version:1,...defaults,extra:'€'.repeat(1350)})]){
 bank.set(storageKey,broken);map.load()
 assert(map.damaged)
 assert.deepEqual(map.live,baseline)
 assert.equal(bank.get(storageKey),broken)
}
bank.set(storageKey,valid)
map.load();assert.deepEqual(map.live,draft)
assert(!map.apply({...draft,cut:[1]}))
localStorage.setItem=()=>{throw Error('denied')}
assert(!map.apply(defaults))
assert.deepEqual(map.live,draft)
assert.equal(bank.get(storageKey),valid)
assert.equal(bank.get('cut_iron_06'),'legacy')
assert.equal(bank.get('cut_iron_07'),'protected')
console.log('Control map presets, allowed keys, swaps, optional slots and local storage guards passed.')
