import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import pkg from '../package.json' with {type:'json'}

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const amounts={pl_UDXPmFtVrSY3PM:3999,pl_UDXSDERWbRerDp:4999,pl_UDXVE6pg5IB8u7:5999,pl_UDlHkdf0y1ILFH:12599}
 let mismatch=true
 await page.route('https://api.razorpay.com/v1/payment_buttons/*/button_details',route=>{
  const id=route.request().url().split('/').at(-2)
  const amount=amounts[id]+(mismatch?100:0)
  return route.fulfill({json:{data:{is_test_mode:false,payment_link:{id,status:'active',currency:'USD',amount}}}})
 })
 await page.route('https://checkout.razorpay.com/v1/payment-button.js',route=>route.fulfill({
  contentType:'application/javascript',
  body:`document.currentScript.parentElement.insertAdjacentHTML('beforeend','<a href="#">Pay Now</a>')`
 }))
 await page.goto(process.argv[2]||'http://localhost:5173/',{waitUntil:'domcontentloaded'})
 const panels=page.locator('[data-offer]')
 await panels.first().waitFor()
 assert.equal(await panels.count(),4)
 assert.equal(await page.locator('#version').innerText(),'v'+pkg.version)
 assert.equal(await page.locator('.allPacks .saving').innerText(),'Save $23.98')
 await panels.first().locator('summary').click()
 await page.getByText('Checkout unavailable at this price.').waitFor()
 assert.equal(await page.locator('[data-offer] script').count(),0)
 await panels.first().locator('summary').click()
 mismatch=false
 for(const [i,id] of Object.keys(amounts).entries()){
  const panel=panels.nth(i)
  assert.equal(await panel.locator('strong').innerText(),'$'+(amounts[id]/100).toFixed(2))
  await panel.locator('summary').click()
  await panel.locator('form a').waitFor()
  assert.equal(await panel.locator('script').getAttribute('data-payment_button_id'),id)
  assert.equal(await panel.locator('[role=status]').textContent(),'')
 }
 for(const width of [2528,1366,768,390,320]){
  await page.setViewportSize({width,height:800})
  assert.ok(await page.locator('#menu').evaluate(m=>m.scrollWidth===m.clientWidth))
  assert.ok(await panels.evaluateAll(items=>items.every(item=>{
   const summary=item.querySelector('summary')
   return [...summary.querySelectorAll("b,strong,.packDescription")].every(el=>{
    const box=el.getBoundingClientRect(),bounds=summary.getBoundingClientRect()
    return box.width>0&&box.left>=bounds.left&&box.right<=bounds.right
   })
  })))
  const badge=await page.locator('#version').boundingBox()
  assert.ok(badge.x>width-80&&badge.y<20)
 }
 console.log('Pack pricing, checkout buttons, responsive layout and version passed')
}finally{await browser.close()}
