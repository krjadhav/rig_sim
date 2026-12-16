import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from './engine.js'
import {actions,order,targets,labels,complete,migrate,catalogSlot,kind} from './assembly.js'

test('fresh builds start empty and each placement has a unique part and target',()=>{
 const b=initial()
 assert.equal(b.job,0)
 assert.equal(order.length,new Set(order).size)
 assert.equal(order.length,targets.length)
 for(const id of order){
  assert.ok(labels[id])
  if(kind(id)==='part')assert.ok(b.pick[catalogSlot(id)]!==undefined)
 }
 assert.equal(actions.at(-1),'Power on')
 assert.equal(complete,18)
})
test('legacy builds resume at the right step and migrate once',()=>{
 for(const [job,next] of [[0,0],[2,4],[3,6],[5,8],[6,11],[7,12],[12,14],[13,18]]){
  const build={job}
  migrate(build)
  migrate(build)
  assert.equal(build.job,next)
 }
})

test('legacy saves retain finished work and new saves require collection',()=>{
 const done={assembly:2,job:16}
 migrate(done)
 assert.equal(done.job,complete)
 assert.equal(done.collected,14)
 assert.equal(initial().collected,0)
})
