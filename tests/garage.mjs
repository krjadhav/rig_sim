// Run against Vite with node tests/garage.mjs [url]. tests/collect.mjs covers gathering.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {initial} from '../engine.js'
import {order,complete,kind,supplies,actions} from '../assembly.js'
import pkg from '../package.json' with {type:'json'}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1100,height:680},deviceScaleFactor:.42})
const errors=[]
page.setDefaultTimeout(10000)
page.on('pageerror',e=>{errors.push(e);console.error(e)})
try{
 const build=initial()
 build.collected=supplies.length
 await page.addInitScript(b=>{
  if(!localStorage.rig2)localStorage.rig2=JSON.stringify({b,saved:[],sound:false,room:25,fan:75,load:4})
 },build)
 await page.goto(process.argv[2]||'http://127.0.0.1:5173/',{waitUntil:'networkidle',timeout:60000})
 const step=n=>page.waitForFunction(n=>JSON.parse(localStorage.rig2).b.job===n,n)
 const go=a=>page.locator('[data-a="'+a+'"]:visible').first().click()
 const phase=name=>page.waitForSelector('#objective[data-phase="'+name+'"]')
 const pin=async id=>{
  const loc=page.locator('#'+id)
  await loc.waitFor({state:'visible'})
  const box=await loc.boundingBox()
  return [box.x+box.width/2,box.y+box.height/2]
 }
 const drag=async(from,to)=>{
  await page.mouse.move(...from);await page.mouse.down()
  await page.mouse.move(...to,{steps:2});await page.mouse.up()
 }
 const hold=async(id,ms=780)=>{
  await page.mouse.move(...await pin(id));await page.mouse.down()
  await page.waitForTimeout(ms);await page.mouse.up()
 }
 async function approach(){
  await go('resume')
  await page.waitForSelector('.walking #direction')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>document.querySelector('#interact').textContent==='Use workstation')
  await page.keyboard.up('w')
  await page.keyboard.press('e')
  await page.waitForSelector('#objective')
 }
 assert.equal(await page.locator('#version').innerText(),'v'+pkg.version)
 await approach()
 const snap=async n=>{if(process.env.SHOTS)await page.screenshot({path:'/tmp/rig-'+n+'.png'})}
 async function fit(i,check){
  console.log(i,actions[i])
  const screw=kind(order[i])==='screw'
  await phase('pick')
  await page.mouse.click(...await pin('marker'))
  await phase('align')
  if(i===0&&check){
   await snap('board')
   for(const name of ['CPU socket','RAM slots','SATA ports','Rear I/O','PCIe x16','M.2 socket']){
    await page.locator('#world .featurePin',{hasText:name}).first().click()
    assert.ok((await page.locator('#world .featureNote span').innerText()).length>20)
    await page.locator("#world .featureNote").click()
   }
   await page.keyboard.press('e')
   await step(0)
   await drag(await pin('gripPoint'),await pin('marker'))
   await phase('wrong')
   await step(0)
  }
  if(!screw)await page.keyboard.press('r')
  await drag(await pin('gripPoint'),await pin('marker'))
  await phase(screw?'tighten':'insert')
  const [x,y]=await pin('marker')
  if(screw){
   if(check){await hold('marker',80);await step(i)}
   await hold('marker')
  }else{
   if(check){
    await drag([x,y],[x+60,y+15])
    await step(i)
   }
   await drag([x,y],[x,y+83])
  }
  await step(i+1)
 }
 await snap('bench')
 for(let i=0;i<complete-1;i++){
  await fit(i,[0,1,14].includes(i))
  if([0,1,14].includes(i)){
   await hold('undoPoint')
   await step(i)
   await fit(i,false)
  }
  if(i===2){
   await go('walk')
   await page.waitForSelector('.walking #use')
   await page.keyboard.press('e')
   await step(i+1)
  }
 }
 await phase('power')
 await page.mouse.click(...await pin('marker'))
 await step(complete)
 await phase('complete')
 await page.waitForSelector('dialog.celebration[open]')
 assert.match(await page.locator('#successTitle').innerText(),/Congratulations/)
 assert.equal(await page.locator('dialog [data-offer]').count(),3)
 await snap('success')
 await page.getByRole('button',{name:'Back to my rig'}).click()
 await page.waitForSelector('#app:not([inert])',{state:'attached'})
 await snap('boot')
 await go('checklist')
 assert.equal(await page.locator('dialog .steps .done').count(),complete+supplies.length)
 await go('close')
 await page.reload({waitUntil:'networkidle',timeout:60000})
 await page.waitForSelector('#menu')
 await approach()
 await phase('complete')
 assert.equal(await page.locator('dialog[open]').count(),0)
 await go('builds');await go('copy');await go('close')
 await go('menu');await go('clear');await go('discard')
 await step(0)
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.rig2).saved[0].job),complete)
 assert.deepEqual(errors,[])
 console.log('Assembly, removal, explanations and persistence passed')
}catch(e){
 console.error(await page.locator('#objective').textContent({timeout:1000}).catch(()=>''))
 await page.screenshot({path:'/tmp/rig-failure.png'})
 throw e
}finally{await browser.close()}
