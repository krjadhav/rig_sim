import './packs.css'

const packs=[
 {name:'Custom Rigs',art:'rigs',price:30,id:'pl_UDXPmFtVrSY3PM',
  description:'Route hardline cooling loops through a multi-GPU build and tune the airflow.'},
 {name:'Data Centers',art:'servers',price:40,id:'pl_UDXSDERWbRerDp',
  description:'Wire up a server rack, then plan power and cooling for an entire data hall.'},
 {name:'Space Data Centers',art:'orbit',price:55,id:'pl_UDXVE6pg5IB8u7',
  description:'Assemble a compute station in orbit with solar arrays and heat radiators.'}
]
const bundle=105

export function packShelf(){
 return `<section class="expansions" aria-labelledby="packTitle">
 <h2 id="packTitle"><em>///</em> Expansion packs <small>Coming soon</small></h2>
 <div class="packList">${packs.map(pack=>`
 <details class="pack" name="expansion">
  <summary>
   <img src="/${pack.art}.webp" alt="">
   <span class="packName">${pack.name}</span>
   <strong>$${pack.price}</strong>
   <i data-lucide="chevron-right"></i>
  </summary>
  <div class="packInfo">
   <p>${pack.description}</p>
   <p>In development. Payment does not unlock playable content today. No release date has been set.</p>
   <div role="status"></div>
   <form></form>
  </div>
 </details>`).join('')}</div>
 <div class="allPacks"><i data-lucide="layers"></i><b>All three packs</b>
 <span>Save $${+(packs.reduce((sum,p)=>sum+p.price,0)-bundle).toFixed(2)}</span>
 <small>Bundle coming soon</small><strong>$${bundle}</strong></div>
 </section>`
}

async function checkout(panel,{id,price}){
 const status=panel.querySelector('[role=status]')
 const form=panel.querySelector('form')
 status.textContent='Checking Razorpay price…'
 try{
  const response=await fetch('https://api.razorpay.com/v1/payment_buttons/'+id+'/button_details',{signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error()
  const {payment_link:link,is_test_mode}= (await response.json()).data
  if(is_test_mode||link.id!==id||link.status!=='active'||link.currency!=='USD'||link.amount!==Math.round(price*100)){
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
 menu.querySelectorAll('.pack').forEach((panel,i)=>{
  let pending=false
  panel.ontoggle=async()=>{
   if(!panel.open||pending||panel.querySelector('script'))return
   panel.scrollIntoView({block:'nearest'})
   pending=true
   await checkout(panel,packs[i])
   pending=false
  }
 })
}
