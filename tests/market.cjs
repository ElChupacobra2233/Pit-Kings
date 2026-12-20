// From the studio project root, run node tests/market.cjs
const assert=require('node:assert/strict')
const Rig=require('../web/rig.js'), Yard=require('../web/yard.js')
const r=new Rig(),y=new Yard({seed:74})
const step=n=>{while(n-->0)r.step(1/120)}
function pay(yr){
 assert(r.done)
 assert.equal(yr.finish(r),r.won)
 const saved=yr.dump()
 assert.equal(yr.finish(r),false)
 assert.deepEqual(saved,yr.dump())
}
function roll(yr){
 r.rush_reset(yr.seed,yr.rank,yr.expansion,...yr.loadout())
 r.cut(r.jobs[18].fuse);step(60)
 for(let id of [3,2,1,4,5,0])r.cut(id)
 step(800);pay(yr)
}
assert.equal(y.forge(0),false)
assert.equal(y.available(1),false)
for(let i=1;i<=4;i++){
 roll(y)
 assert.equal(y.spins,i)
 assert.equal(y.deal,i)
 assert.equal(y.price(i),y.designs[i].price*.75)
 assert.equal(y.wanted,i===4?0:-1)
}
const expired=new Yard(y.dump());roll(expired);assert.equal(expired.wanted,-1)
assert.equal(y.bounty(0),600)
const purse=y.cash,level=y.rank
function crown(yr,win=true){
 r.battle_reset(0,...yr.loadout())
 for(let id of win?[1,4,3]:[0,2,5]){r.cut(id);step(700)}
 pay(yr)
 assert.equal(r.won,win)
}
crown(y,false)
assert.equal(y.paid,0);assert.equal(y.premium,0)
assert.equal(y.cash,purse);assert.equal(y.wanted,0);assert.equal(y.rank,level)
crown(y)
assert.equal(y.paid,990);assert.equal(y.cash,purse+990)
assert.equal(y.rank,level);assert.equal(y.spins,4);assert.equal(y.wanted,-1)
assert.equal(y.wins[0],1);assert(y.available(1))
assert.equal(y.price(0),300);assert(y.forge(0));assert.equal(y.cash,purse+690)
assert.deepEqual(y.loadout(),[0,1,0])
assert(y.forge(0));assert.equal(y.mod,-1)
assert(y.forge(0));assert.equal(y.cash,purse+690)
const restored=new Yard(y.dump());assert.deepEqual(restored.dump(),y.dump())
crown(restored);assert.equal(restored.paid,390)
const posted=new Yard({wins:[1],wanted:0})
crown(posted,false)
assert.equal(posted.bounty(0),600)
crown(posted);assert.equal(posted.paid,990)
crown(posted);assert.equal(posted.paid,390)
const rich=new Yard({wins:[1,1,1,1,1,1],cash:10000})
const poor=new Yard({wins:[1]});assert(!poor.forge(0));assert.equal(poor.cash,0)
for(const [k,bonus] of [[0,1,0],[0,0,1],[1,0,0],[0,0,0],[0,1,1],[0,0,0]].entries()){
 assert(rich.forge(k));assert.deepEqual(rich.loadout(),bonus)
 if(k===3||k===5){
  crown(rich);assert.equal(rich.premium,k===3?100:250)
  assert.equal(rich.paid,390+rich.premium)
  crown(rich,false);assert.equal(rich.paid,0);assert.equal(rich.premium,0)
 }
}
const money=rich.cash
for(let k=0;k<6;k++)assert(rich.forge(k))
assert.equal(rich.cash,money)
console.log('Market OK. Doubled bounty, expiry, retries, single payment, discounts, saves, 6 mods and free swaps.')
