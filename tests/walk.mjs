// Run against Vite with node tests/walk.mjs [url].
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import pkg from '../package.json' with {type:'json'}

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:900,height:550}})
 const errors=[]
 page.on('pageerror',err=>errors.push(err))
 await page.goto(process.argv[2]||'http://127.0.0.1:5173/',{waitUntil:'networkidle'})
 assert.equal(await page.locator('#version').innerText(),'v'+pkg.version)
 await page.evaluate(()=>{const s=JSON.parse(localStorage.rig2);s.b.collected=14;localStorage.rig2=JSON.stringify(s)})
 await page.reload({waitUntil:'networkidle'})
 await page.click('[data-a=resume]')
 await page.waitForSelector('.walking #direction')
 const drag=async(dx,dy)=>{
  await page.mouse.move(410,210)
  await page.mouse.down()
  await page.mouse.move(410+dx,210+dy)
  await page.mouse.up()
 }
 const waitForPrompt=text=>page.waitForFunction(text=>document.querySelector('#interact').textContent===text,text)
 const facing=angle=>page.waitForFunction(angle=>{
  const matrix=new DOMMatrix(getComputedStyle(document.querySelector('#bearing')).transform)
  return Math.abs(matrix.a-Math.cos(angle))<.001
 },angle)
 for(let i=1;i<=4;i++){
  await drag(450,0)
  await facing(i*Math.PI)
 }
 // Approach the left cart and aim at its work light from the centre aisle.
 await page.keyboard.down('w')
 await page.waitForFunction(()=>parseFloat(document.querySelector('#direction').textContent.split('· ')[1])<=1.85)
 await page.keyboard.up('w')
 await page.waitForTimeout(1200)
 const z=parseFloat((await page.locator('#direction').innerText()).split('· ')[1])*10+2
 const yaw=Math.atan2(9.45,z-21.28)
 const pitch=Math.atan2(6.9,Math.hypot(9.45,z-21.28))
 await drag(-yaw*900/(2*Math.PI),(pitch-.22)*550/Math.PI)
 await waitForPrompt('Pick up work light')
 await page.keyboard.press('e')
 await page.waitForSelector('#carry')
 await page.keyboard.press('f')
 await page.keyboard.press('r')
 await page.keyboard.press('q')
 await waitForPrompt('Pick up work light')
 assert.equal(await page.locator('#carry').isVisible(),false)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
