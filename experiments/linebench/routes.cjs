// Use the actual solved routes. Results stay in memory, including failed drops.
'use strict'
const assert=require('node:assert/strict')
const {r,play,solve,menu,round}=require('../contracts/balance.cjs')
const Yard=require('../../web/yard.js')
const jobs=require('../../tests/routes.json'),duels=require('../../tests/duels.json')
const loads={
 stock:{levels:[0,0,0],expansion:1,mod:-1},
 mid:{levels:[1,0,1],expansion:2,mod:-1},
 vault:{levels:[2,2,2],expansion:3,mod:5},
 split:{levels:[2,2,2],expansion:3,mod:2},
 storm:{levels:[2,2,2],expansion:3,mod:4}
}
const total=(rows,key)=>rows.reduce((a,b)=>a+(typeof key==='function'?key(b):b[key]),0)

function settle(y,row,source){
 assert(row)
 const before=y.cash,score=r.score,count=r.caught_ids.length
 const shapes=r.caught.map(c=>c[0]).join('')
 const won=y.finish(r)
 assert.equal(won,r.won)
 const stock=y.line.stock.slice()
 assert(!y.finish(r),'repeat settlement must fail')
 assert.deepEqual(y.line.stock,stock)
 const shift=won?shapes:''
 const ids=won?count:0
 const seconds=round(row.seconds+(source==='job'&&won?menu/2:0))
 const fresh=won?y.fresh.length:0
 if(won&&source==='job')assert(y.resolve(!y.installed[y.pending]))
 const pay=y.cash-before
 if(!won)assert.equal(pay,0)
 return {name:r.jobs[r.job].name,idx:r.job===18?r.battle:r.job,won,pay,score,seconds,shift,ids,fresh}
}
function job(y,index){
 r.reset(index,...y.levels)
 return settle(y,solve(jobs[index],y.levels),'job')
}
function contract(y,index){
 const tools=y.loadout()
 assert(r.battle_reset(index,...tools,y.wins[index]))
 const board=r.jobs[18].board||1
 return settle(y,solve(board===1?duels[index]:{order:[r.jobs[18].fuse]},tools),'contract')
}
function rush(y,focus=true,rank=y.rank){
 r.rush_reset(y.seed,rank,y.expansion,...y.loadout())
 return settle(y,play(focus?[r.jobs[18].fuse]:[],[]),'rush')
}
function bench(load='stock',seed=74){
 const init={seed,...loads[load]}
 const cleared={wins:Array(6).fill(1),built:Array(6).fill(true)}
 const y=new Yard(init),duel=new Yard({...init,...cleared}),over=new Yard({...init,...cleared})
 const campaign=jobs.map((_,i)=>job(y,i))
 const contracts=Array.from({length:18},(_,i)=>contract(duel,i%6))
 const overdrive=Array.from({length:256},()=>rush(over))
 return {campaign,contracts,overdrive}
}
module.exports={loads,bench,job,contract,rush,total}
