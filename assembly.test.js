import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from './engine.js'
import {actions,order,targets,labels,complete,migrate,catalogSlot} from './assembly.js'

test('fresh builds start empty and each placement has a unique part and target',()=>{
 const b=initial()
 assert.equal(b.job,0)
 assert.equal(order.length,new Set(order).size)
 assert.equal(order.length,targets.length)
 for(const id of order){
  assert.ok(labels[id])
  assert.ok(b.pick[catalogSlot(id)]!==undefined)
 }
 assert.equal(actions.at(-1),'Power on')
 assert.equal(complete,16)
})
test('legacy builds resume at the right step and migrate once',()=>{
 for(const [job,next] of [[0,0],[2,2],[3,4],[5,6],[6,9],[7,10],[12,15],[13,16]]){
  const build={job}
  migrate(build)
  migrate(build)
  assert.equal(build.job,next)
 }
})
