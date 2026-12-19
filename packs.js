import './packs.css'

const packs=[
 {name:'Custom Rigs',art:'rigs',cents:3999,id:'pl_UDXPmFtVrSY3PM',
  description:'Build a multi-GPU PC with a custom cooling loop.'},
 {name:'Data Centers',art:'servers',cents:4999,id:'pl_UDXSDERWbRerDp',
  description:'Wire server racks and cool an entire data hall.'},
 {name:'Space Data Centers',art:'orbit',cents:5999,id:'pl_UDXVE6pg5IB8u7',
  description:'Power an orbital server station with solar arrays.'}
]
const bundle={name:'Complete Bundle',cents:12599,id:'pl_UDlHkdf0y1ILFH',
 description:'Includes Custom Rigs, Data Centers and Space Data Centers.'}
const offers=[...packs,bundle]
const usd=cents=>'$'+(cents/100).toFixed(2)
const individualTotal=packs.reduce((sum,pack)=>sum+pack.cents,0)
const savingsPercent=Math.round(100*(individualTotal-bundle.cents)/individualTotal)

function offerPanel(offer){
 return `<details class="${offer===bundle?'allPacks':'pack'}" name="expansion" data-offer="${offer.id}">
  <summary>
   ${offer===bundle?`<span class="bundleArt">${packs.map(p=>`<img src="/${p.art}.webp" alt="">`).join('')}</span>
    <b>${offer.name}</b><span class="saving">Save ${savingsPercent}%</span>`:
    `<img class="packArt" src="/${offer.art}.webp" alt=""><b>${offer.name}</b>`}
   <span class="packDescription">${offer.description}</span>
   <strong>${usd(offer.cents)}</strong>
   <i data-lucide="chevron-right"></i>
  </summary>
  <div class="packInfo">
   <p>Still in development. Payment won’t unlock the packs today. No release date has been set.</p>
   <div role="status"></div>
   <form></form>
  </div>
 </details>`
}

export function packShelf({includeBundle=true}={}){
 return `<section class="expansions" aria-labelledby="packTitle">
 <h2 id="packTitle"><em>///</em> Expansion packs <small>In development</small></h2>
 <div class="packList">${packs.map(offerPanel).join('')}</div>
 ${includeBundle?offerPanel(bundle):''}
 </section>`
}

async function checkout(panel,{id,cents}){
 const status=panel.querySelector('[role=status]')
 const form=panel.querySelector('form')
 status.textContent='Checking Razorpay price…'
 try{
  const response=await fetch('https://api.razorpay.com/v1/payment_buttons/'+id+'/button_details',{signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error()
  const {payment_link:link,is_test_mode}= (await response.json()).data
  if(is_test_mode||link.id!==id||link.status!=='active'||link.currency!=='USD'||link.amount!==cents){
   status.textContent='Checkout unavailable at this price.'
   return
  }
  if(!panel.isConnected)return
  status.textContent='Loading Razorpay…'
  const script=document.createElement('script')
  script.src='https://checkout.razorpay.com/v1/payment-button.js'
  script.dataset.payment_button_id=id
  script.async=true
  const observer=new MutationObserver(()=>{
   if(!form.querySelector('a[href],button'))return
   observer.disconnect()
   clearTimeout(timeout)
   status.textContent=''
  })
  const failed=()=>{
   observer.disconnect()
   clearTimeout(timeout)
   form.replaceChildren()
   status.textContent='Razorpay unavailable. Reopen this pack to retry.'
  }
  const timeout=setTimeout(failed,12000)
  script.onerror=failed
  observer.observe(form,{childList:true,subtree:true})
  form.append(script)
 }catch{
  status.textContent='Couldn’t verify the price. Reopen this pack to retry.'
 }
}

export function connectPacks(menu){
 offers.forEach(offer=>{
  const panel=menu.querySelector(`[data-offer="${offer.id}"]`)
  if(!panel)return
  let pending=false
  panel.ontoggle=async()=>{
   if(!panel.open)return
   panel.scrollIntoView({block:'nearest'})
   if(pending||panel.querySelector('script'))return
   pending=true
   await checkout(panel,offer)
   pending=false
  }
 })
}
