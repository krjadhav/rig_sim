import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from './engine.js'
import {startShift,play,tick,profiles,challenge} from './rush.js'
test('timer, wrong diagnosis and time out',()=>{
 const r=startShift(10)
 play(r,7);assert.equal(r.left,5)
 tick(r,5);assert.equal(r.phase,'lost')
 play(r,r.fault);assert.equal(r.phase,'lost')
})
test('all three repairs, duplicate DIMM protection, streak and clock bonus',()=>{
 const r=startShift(),b=initial()
 for(let j=0;j<3;j++){
 play(r,r.fault)
 if(r.fault===0)play(r,'16pin')
 else if(r.fault===3){
 play(r,'B2');play(r,'B2');assert.equal(r.phase,'fix');play(r,'A2')
 }else for(const i of profiles.keys()){
 r.fan=Array.from({length:71},(_,i)=>i+30).find(f=>challenge(b,i,f).ok)
 assert.ok(r.fan)
 for(let t=0;t<11;t++)tick(r,.15,b)
 }
 if(j<2){assert.equal(r.phase,'cleared');play(r,'next')}
 }
 assert.equal(r.phase,'won');assert.equal(r.combo,3);assert.ok(r.score>2100)
})
