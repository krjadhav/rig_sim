import test from 'node:test'
import assert from 'node:assert/strict'
import {layout} from './dimensions.js'
import {initial} from './engine.js'
test('metric envelopes and physical placement across all selections',()=>{
 for(let mask=0;mask<128;mask++){
 const b=initial()
 for(let i=1;i<8;i++)b.pick[i]=mask>>(i-1)&1
 const {sizes,centers,clearance}=layout(b)
 assert.equal(sizes[0][0],2.667)
 assert.equal(clearance.gpu.toFixed(1),b.pick[7]?'125.3':'133.3')
 assert.equal(clearance.cpu,(b.pick[7]?180.5:180)-(b.pick[6]?155:160))
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)assert.ok(Math.abs(centers[i][j]-centers[7][j])+sizes[i][j]/2<=sizes[7][j]/2)
 }
})
