import test from 'node:test'
import assert from 'node:assert/strict'
import {walk,entrance,atBench} from './motion.js'

test('walk to the workstation, turn around and return to the garage door',()=>{
 const p={...entrance}
 assert.equal(atBench(p),false)
 for(let i=0;i<80;i++)walk(p,0,1,0,1)
 assert.ok(atBench(p))
 assert.equal(p.z,7)
 for(let i=0;i<80;i++)walk(p,Math.PI,1,0,1)
 assert.equal(p.z,39.8)
 assert.equal(atBench(p),false)
})
test('camera-relative movement works after multiple turns and normalizes diagonals',()=>{
 const p={...entrance}
 walk(p,4*Math.PI+Math.PI/2,1,1,1)
 assert.ok(Math.abs(Math.hypot(p.x,p.z-entrance.z)-1)<1e-8)
 assert.ok(p.x<0&&p.z<entrance.z)
})
test('carts, shelving and side walls block passage but allow sliding',()=>{
 const p={x:-11,z:27}
 for(let i=0;i<5;i++)walk(p,0,1,0,1)
 assert.equal(p.z,25)
 walk(p,0,1,1,1)
 assert.equal(p.z,25)
 assert.ok(p.x>-11)
 Object.assign(p,{x:10,z:28})
 for(let i=0;i<10;i++)walk(p,0,0,1,1)
 assert.equal(p.x,12)
 p.z=37
 for(let i=0;i<10;i++)walk(p,0,0,1,1)
 assert.equal(p.x,15.8)
})
