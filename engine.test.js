import test from 'node:test'
import assert from 'node:assert/strict'
import {simulate,initial,bill} from './engine.js'
test('owned parts, quote overrides and selection',()=>{
 const b=initial()
 assert.equal(bill(b).total-bill(b).due,497499)
 b.quotes['1-0']=0
 assert.equal(bill(b).rows[1].price,0)
 b.pick[1]=1
 assert.equal(bill(b).rows[1].price,47500)
})
test('all 128 configurations and sensitivity',()=>{
 for(let i=0;i<128;i++){
 const b=initial()
 for(let j=1;j<8;j++)b.pick[j]=(i>>(j-1))&1
 const s=simulate(b)
 assert.ok(s.wall>s.watts&&s.margin>0&&s.core>25&&s.gpu>25)
 assert.equal(simulate(b,4,35).core,s.core+10)
 assert.ok(simulate(b,0).watts<s.watts&&simulate(b,4,25,40).core>s.core)
 }
 const b=initial();b.pick[1]=b.pick[6]=1
 assert.ok(simulate(b).hot)
})
