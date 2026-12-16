// Run against the Vite server with node tests/garage.mjs [url].
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {complete,tools} from '../assembly.js'
import pkg from '../package.json' with {type:'json'}

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:820}})
 const errors=[]
 page.on('pageerror',error=>errors.push(error))
 await page.goto(process.argv[2]||'http://127.0.0.1:5173/',{waitUntil:'networkidle'})
 const step=n=>page.waitForFunction(n=>JSON.parse(localStorage.rig2).b.job===n,n)
 const marker=()=>page.locator('#marker').evaluate(el=>[parseFloat(el.style.left),parseFloat(el.style.top)])
 const go=action=>page.locator('[data-a="'+action+'"]').first().click()
 const approach=async()=>{
  await page.waitForSelector('.walking #direction')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>document.querySelector('#interact').textContent==='Use workstation')
  await page.keyboard.up('w')
  await page.keyboard.press('e')
  await page.waitForSelector('#objective')
 }
 await page.waitForSelector('#menu')
 assert.equal(await page.locator('#objective').count(),0)
 await go('new')
 await approach()
 await step(0)
 assert.equal(await page.locator('#version').innerText(),'v'+pkg.version)
 // Sample the visible faces of the parts in the starting view.
 const points=[
  ['Motherboard',343,647],['Processor',592,606],['RAM · A2',495,612],['RAM · B2',516,612],
  ['Storage',589,644],['Power supply',474,478],['CPU cooler',319,469],
  ['Graphics card',788,662],['front fans',1060,552],['rear fan',975,697],['Case',776,328]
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
 await go('walk')
 await page.waitForSelector('.walking #use')
 await page.keyboard.press('e')
 await step(1)
 await go('checklist')
 assert.equal(await page.locator('.steps li').count(),complete)
 assert.equal(await page.locator('.steps .done').count(),1)
 assert.equal(await page.locator('.steps .current').count(),1)
 await go('close')
 for(let i=1;i<complete;i++){
  if(i<tools){
   await page.keyboard.press('e')
   await page.keyboard.press('r')
   await page.locator('#turn').click()
  }
  await page.keyboard.press('e')
  await step(i+1)
 }
 await page.reload({waitUntil:'networkidle'})
 await page.waitForSelector('#menu')
 assert.equal(await page.locator('#objective').count(),0)
 await go('resume')
 await approach()
 await step(complete)
 assert.equal(await page.locator('#objective h1').innerText(),'System online')
 await go('checklist')
 assert.equal(await page.locator('.steps .done').count(),complete)
 await go('close')
 await go('builds')
 await go('copy')
 await go('close')
 await go('menu')
 await go('clear')
 await go('discard')
 await step(0)
 assert.equal(await page.locator('[data-a="resume"]').count(),0)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.rig2).saved[0].job),complete)
 await go('new')
 await approach()
 await step(0)
 assert.equal(await page.locator('#objective h1').innerText(),'Mount motherboard')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
