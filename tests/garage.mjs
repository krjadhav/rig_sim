// Run against the Vite server with node tests/garage.mjs [url].
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import pkg from '../package.json' with {type:'json'}

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:820}})
 const errors=[]
 page.on('pageerror',error=>errors.push(error))
 await page.goto(process.argv[2]||'http://127.0.0.1:5173/',{waitUntil:'networkidle'})
 const step=n=>page.waitForFunction(n=>JSON.parse(localStorage.rig2).b.job===n,n)
 const marker=()=>page.locator('#marker').evaluate(el=>[parseFloat(el.style.left),parseFloat(el.style.top)])
 await step(0)
 assert.equal(await page.locator('#version').innerText(),'v'+pkg.version)
 // Sample the visible faces of all eight objects in the starting view.
 const points=[
  ['Motherboard',343,647],['Processor',592,606],['Memory',507,612],
  ['Storage',589,644],['Power supply',474,478],['CPU cooler',319,469],
  ['Graphics card',788,662],['Case',776,328]
 ]
 for(const [label,x,y] of points){
  await page.mouse.move(x,y)
  const hint=page.locator('#partHint')
  assert.ok(await hint.isVisible()&&(await hint.innerText()).startsWith(label),label)
 }
 // Rotating the case before picking up the board must preserve the drag.
 await page.mouse.down()
 await page.mouse.move(950,324,{steps:3})
 await page.mouse.up()
 const source=await marker()
 await page.mouse.move(...source)
 await page.mouse.down()
 await page.waitForFunction(x=>parseFloat(document.querySelector('#marker').style.left)!==x,source[0])
 await page.mouse.move(...await marker(),{steps:4})
 await page.mouse.up()
 await step(1)
 for(let i=1;i<13;i++){
  if(i<7){
   await page.keyboard.press('e')
   await page.keyboard.press('r')
   await page.locator('#turn').click()
  }
  await page.keyboard.press('e')
  await step(i+1)
 }
 await page.reload({waitUntil:'networkidle'})
 await step(13)
 await page.click('[data-a="builds"]')
 await page.click('[data-a="new"]')
 await step(0)
 await page.click('[data-a="arcade"]')
 await page.waitForSelector('[data-rush]')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
