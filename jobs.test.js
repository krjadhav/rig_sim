import {complete} from './assembly.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from './engine.js'
import {jobs,evaluate} from './jobs.js'
jobs.forEach(({title},j)=>test(title+' is achievable and requires boot',()=>{
 const b=initial()
 assert.ok(!evaluate(b,j,75).every(([,ok])=>ok))
 b.job=complete
 for(let mask=0;mask<128;mask++){
 for(let i=1;i<8;i++)b.pick[i]=(mask>>(i-1))&1
 for(let f=30;f<=100;f++)
 if(evaluate(b,j,f).every(([,ok])=>ok))return
 }
 assert.fail('Unreachable target')
}))
