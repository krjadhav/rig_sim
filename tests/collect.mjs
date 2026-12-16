// Run against Vite with node tests/collect.mjs [url].
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {stations,supplies,labels} from '../assembly.js'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1024,height:448},deviceScaleFactor:.5})
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 await page.goto(process.argv[2]||'http://127.0.0.1:5173/',{waitUntil:'networkidle'})
 await page.click('[data-a=new]')
 await page.waitForSelector('.walking #direction')

 // Step animation frames, leaving physics, collisions, mouse picking and
 // inventory untouched. This also works on slow software WebGL renderers.
 await page.evaluate(()=>{
  const pending=new Map()
  let now=performance.now(),id=0
  window.requestAnimationFrame=fn=>{pending.set(++id,fn);return id}
  window.cancelAnimationFrame=key=>pending.delete(key)
  window.ready=()=>pending.size>0
  window.tick=count=>{
   for(let i=0;i<count;i++){
    now+=140
    const next=[...pending.values()]
    pending.clear()
    for(const fn of next)fn(now)
   }
  }
 })
 await page.waitForFunction(()=>window.ready(),null,{polling:50})
 const tick=count=>page.evaluate(count=>window.tick(count),count)
 const walk=async(key,frames)=>{
  await page.keyboard.down(key)
  await tick(frames)
  await page.keyboard.up(key)
  await tick(3) // decelerate fully before changing direction
 }
 const marker=page.locator('#fetchPart')
 const count=()=>page.evaluate(()=>JSON.parse(localStorage.rig2).b.collected)
 const aim=async()=>{
  const box=await marker.boundingBox()
  assert.ok(box,'Missing marker for '+labels[supplies[await count()]])
  return [box.x+box.width/2,box.y+box.height/2]
 }
 const pick=async(x,y)=>{
  await page.mouse.click(x,y)
  await tick(1)
 }
 const reject=async(x,y,message)=>{
  await pick(x,y)
  assert.ok(await marker.isVisible(),'An invalid pickup hid the marker')
  assert.match(await page.locator('#toast').textContent(),message)
  assert.equal(await count(),0)
 }
 let collected=0
 const gather=async station=>{
  for(const slot of station.slots){
   const label=labels[slot]
   await pick(...await aim())
   assert.equal(await marker.isVisible(),false,'Failed to lift '+label)
   assert.equal(await page.locator('#interact').textContent(),'Pack '+label+' in tray')
   assert.equal(await count(),collected,'Pickup alone should not pack '+label)
   await page.keyboard.press('e')
   await tick(1)
   assert.equal(await count(),++collected,'Failed to pack '+label)
  }
  console.log(station.name,collected,'of',supplies.length)
 }
 await tick(2)
 assert.equal(await count(),0)
 // One frame of travel covers 1.932 units at 13.8 units per second.
 if(process.env.SHOTS)await page.screenshot({path:'/tmp/rig-entrance.png'})
 await walk('w',1)
 await walk('a',7)
 await reject(...await aim(),/closer/i) // highlighted item, beyond arm's reach
 await walk('a',4)
 const [x,y]=await aim()
 await reject(x+90,y,/motherboard/i) // adjacent CPU, motherboard required
 await pick(x,y)
 assert.equal(await marker.isVisible(),false)
 assert.equal(await page.locator('#world .featurePin:visible').count(),6)
 if(process.env.SHOTS)await page.screenshot({path:'/tmp/rig-carry.png'})
 await page.keyboard.press('q')
 await tick(1)
 assert.equal(await count(),0)
 assert.ok(await marker.isVisible())
 await gather(stations[0])
 await walk('d',22)
 await gather(stations[1])
 // Cross between shelves via the central aisle, clearing both carts.
 await walk('a',11)
 await walk('w',10)
 await walk('a',11)
 await gather(stations[2])
 await walk('d',11)
 await walk('s',2)
 await walk('d',11)
 await walk('w',2)
 await gather(stations[3])
 assert.equal(await count(),supplies.length)
 assert.equal(await marker.isVisible(),false)
 await walk('s',2)
 await walk('a',11)
 await walk('w',5)
 await page.keyboard.press('e')
 await tick(1)
 assert.ok(await page.locator('#objective').isVisible(),'Assembly bench did not open')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
