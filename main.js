import {order,actions,labels,targets as sockets,supplies,stationFor,kind,complete,migrate} from './assembly'
import {layout} from './dimensions'
import {jobs,evaluate} from './jobs'
import '@fontsource-variable/inter'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/700-italic.css'
import './style.css'
import './bench.css'
import {packShelf,connectPacks} from './packs'
import {createIcons,ListChecks,House,Monitor,Briefcase,Mouse,Wrench,Activity,Layers,Volume2,VolumeX,Settings,ChevronRight,ChevronLeft,Check,Plus,Cpu,Box,BookOpen,ArrowRight,Play,Zap,Thermometer,Fan,ShieldCheck,Pencil,Maximize,Minimize,ZoomIn,ZoomOut,RotateCcw,X,ExternalLink,ShoppingCart,Save,Copy,Trash2,Info,Camera,Expand,TriangleAlert,IndianRupee} from 'lucide'
import {initial,parts,slots,bill,simulate,loads} from './engine'
import {steps} from './guide'
const icons={ListChecks,House,Monitor,Briefcase,Mouse,Wrench,Activity,Layers,Volume2,VolumeX,Settings,ChevronRight,ChevronLeft,Check,Plus,Cpu,Box,BookOpen,ArrowRight,Play,Zap,Thermometer,Fan,ShieldCheck,Pencil,Maximize,Minimize,ZoomIn,ZoomOut,RotateCcw,X,ExternalLink,ShoppingCart,Save,Copy,Trash2,Info,Camera,Expand,TriangleAlert,IndianRupee}
const $=q=>document.querySelector(q), app=$('#app'), modal=$('dialog')
const icon=n=>'<i data-lucide="'+n+'"></i>'
const btn=(a,t,n='',cl='')=>`<button data-a="${a}" class="${cl}" title="${t}">${n?icon(n):''}${cl.includes('solo')?'':t}</button>`
const img=i=>`<i class="part" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></i>`
const money=n=>'₹'+n.toLocaleString('en-IN')
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let state=JSON.parse(localStorage.getItem('rig2')||'null')||{b:initial(),saved:[],sound:false,room:25,fan:75,load:4}
import {start} from './game'
for(const build of [state.b,...state.saved])migrate(build)
let b=state.b,viewer,audio,timer
const estimate=()=>simulate(b,state.load,state.room,state.fan)
function save(){localStorage.setItem('rig2',JSON.stringify(state))}
function refresh(){createIcons({icons});save()}
function sound(type){
 if(!state.sound)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 if(type==='step'){
  o.frequency.setValueAtTime(145,t)
  o.frequency.exponentialRampToValueAtTime(46,t+.1)
  g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+.17)
  o.connect(g).connect(audio.destination);o.start();o.stop(t+.18)
  return
 }
 o.frequency.value=type==='lift'?420:160
 o.frequency.exponentialRampToValueAtTime(type==='boot'?1280:740,t+(type==='boot'?.65:.066))
 g.gain.value=.055;g.gain.exponentialRampToValueAtTime(.0001,t+(type==='boot'?1:.15))
 o.connect(g).connect(audio.destination);o.start();o.stop(t+1)
}
function toast(t){
 $('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',1900)
}
function menu(){
 viewer?.dispose();viewer=null
 const progress=b.job>0||b.contract!=null||b.step>0||JSON.stringify(b)!==JSON.stringify(initial())
 app.innerHTML=`<main id="menu"><section class="garageHero">
 <div id="world" inert></div>
 <div class="menuContent">
 <small><em>///</em> GARAGE 01 · FREE BUILD</small>
 <h1>RIG<span>SIM</span></h1>
 <p>Collect parts from four stations, then build your PC at the workbench. Follow the checklist at your own pace.</p>
 <div class="desktopTip">${icon('monitor')}Best experienced on desktop</div>
 ${btn('new','Start new build','arrow-right','primary')}
 ${progress?btn('resume',(b.job===complete?'View finished build':'Resume build')+' · '+(b.collected<supplies.length?b.collected+'/'+supplies.length+' collected':b.job+'/'+complete),'wrench','secondary'):''}
 <div class="menuLinks">
 ${state.saved.length?btn('builds','Saved builds ('+state.saved.length+')','layers'):''}
 ${progress?btn('clear','Clear progress','trash-2'):''}
 </div></div></section>
 ${packShelf()}</main>`
 connectPacks(app)
 refresh()
 const empty=initial()
 try{viewer=start($('#world'),empty,simulate(empty),{preview:true})}
 catch(e){console.error(e)}
}
function list(items,done,ready=true){
 return `<ol class="steps">${items.map((text,i)=>{
  const current=ready&&i===done
  return `<li class="${i<done?'done':current?'current':''}"><b>${i<done?icon('check'):i+1}</b>${text}<small>${i<done?'Done':current?'Next':''}</small></li>`
 }).join('')}</ol>`
}
function checklist(){
 const gathered=b.collected===supplies.length
 const kits=supplies.map(slot=>labels[slot]+' · '+stationFor(slot).name)
 show('Build checklist',`<details class="supplyList" ${gathered?'':'open'}><summary>Collect parts · ${b.collected}/${supplies.length}</summary>${list(kits,b.collected)}</details>
 <h4>Assembly · ${b.job}/${complete}</h4>${list(actions,b.job,gathered)}
 ${btn('close','Back to garage','wrench','primary')}${btn('guide','Hardware reference','book-open','secondary')}`)
 modal.querySelector('.current')?.scrollIntoView({block:'nearest'})
}
function stock(){
 const item=supplies[b.collected],station=stationFor(item)
 const title=station?labels[item]+' · '+station.name:'Return to workstation'
 const panel=$('#stockList')
 panel.innerHTML=`<button data-a="checklist">${icon('list-checks')} Checklist ${icon('chevron-right')}</button>
 <strong>${title}</strong><span>Collected ${b.collected}/${supplies.length} · Assembled ${b.job}/${complete}</span>`
 createIcons({icons,root:panel})
 save()
}
function hud(n,phase,exploded){
 const slot=order[n],target=sockets[n]
 const turn=phase==='align'||phase==='wrong'
 $('#turn').hidden=!turn||exploded
 const title=phase==='fetch'?'Collect parts':n===complete?'System online':actions[n]
 const desc=exploded?'Inspect the components, then close the exploded view.':{
  fetch:'Find the highlighted item at the next station.',
  pick:'Pick up the highlighted '+(slot===11?'screw':labels[slot])+'.',
  align:'Rotate with R or Turn. Drag to the highlighted '+target+'.',
  wrong:'Check the angle. Turn the part and try again.',
  insert:kind(slot)==='cable'?'Drag the plug down along the arrow to connect it.':'Drag down along the arrow to seat the part.',
  tighten:'Press and hold the screw until the ring fills.',
  power:'Press the highlighted power button on the case.',
  complete:'Boot complete. Open Simulation to test your build.'
 }[phase]
 $('#client').innerHTML=b.contract==null?'':btn('targets',jobs[b.contract].title+' · '+evaluate(b,b.contract,state.fan).filter(([,ok])=>ok).length+'/'+evaluate(b,b.contract,state.fan).length,'briefcase')
 const objective=$('#objective')
 objective.dataset.phase=phase
 objective.innerHTML=`<button data-a="checklist">${icon('list-checks')} Checklist · ${n}/${complete} ${icon('chevron-right')}</button><h1>${title}</h1><p>${desc}</p><div class="track">${actions.map((_,i)=>'<b class="'+(i<n?'done':i===n?'now':'')+'"></b>').join('')}</div>${!exploded&&n&&['pick','complete','power'].includes(phase)?'<div class="undoHint">Hold the last highlighted item to undo.</div>':''}`
 createIcons({icons,root:objective})
 $('#stroke').dataset.phase=phase
 $('#explode').classList.toggle('selected',exploded)
 stock()
}
function render(entrance=false){
 viewer?.dispose();viewer=null
 app.innerHTML=`<div id="world"></div>
 <div class="shade"></div>
 <header><strong><em>///</em> RIG<span>SIM</span></strong><div class="bay">GARAGE <span>01</span></div>
 <nav>${btn('menu','Main menu','house')}${btn('jobs','Jobs','briefcase')}${btn('bill','Parts','cpu')}${btn('builds','Builds','layers')}${btn('lab','Simulation','activity')}${btn('sound','Toggle sound',state.sound?'volume-2':'volume-x','solo')}${btn('settings','Settings','settings','solo')}</nav></header>
 <section id="walkUI" aria-label="Garage controls">
 <div id="waypoint"><span id="bearing">↑</span><span id="direction">Workstation</span></div>
 <div id="reticle"></div>
 <div id="stockList" aria-live="polite"></div>
 <div id="fetchPart" hidden></div>
 <button id="use" hidden><kbd id="useKey">E</kbd><span id="interact"></span></button>
 <div id="carry" hidden><button id="rotateItem">R · Rotate</button><button id="light">F · Light</button><button id="returnItem">Q · Return</button></div>
 <div id="walkHelp"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Walk</span><span>Drag to look · Click to interact</span><button id="look">Mouse look</button></div>
 <div id="touchPad"><button data-move="KeyW" aria-label="Forward">↑</button><button data-move="KeyA" aria-label="Left">←</button><button data-move="KeyS" aria-label="Back">↓</button><button data-move="KeyD" aria-label="Right">→</button></div>
 </section>
 <section id="objective"></section><div id="client"></div>
 <div id="partHint" hidden></div>
 <div id="marker" hidden></div>
 <div id="gripPoint" hidden></div>
 <div id="undoPoint" hidden></div>
 <div id="stroke" hidden></div><div id="toast" role="status"></div>
 <footer><div class="caption"><small>ACTIVE BUILD</small><button data-a="rename">${safe(b.name)} ${icon('pencil')}</button><button data-a="bill">${money(bill(b).total)} <span> / 8 items</span></button></div>
 <div class="dock">${btn('walk','Step away','arrow-right')}<button id="turn" data-a="turn" hidden>↻ Turn · R</button>${btn('home','Bench','rotate-ccw')}${btn('focus','Inspect','zoom-in')}<button data-a="explode" id="explode">${icon('expand')}Explode</button>${btn('checklist','Checklist','list-checks')}</div>
 <div class="keys"><div><kbd>S</kbd> Step away</div><div>${icon('mouse')} Drag case to rotate · Scroll to zoom</div></div></footer>`
 stock();refresh()
 try{viewer=start($('#world'),b,estimate(),{entrance,hud,stock,open:click,toast,sound,onComplete:celebrate})}
 catch(e){console.error(e);$('#objective').innerHTML='<h1>3D unavailable</h1><p>Enable WebGL 2 and reload to play.</p>'}
}

function celebrate(){
 modal.classList.add('celebration')
 modal.setAttribute('aria-labelledby','successTitle')
 modal.innerHTML=`<div class="successBar"><small>${icon('check')} Assembly complete · ${complete}/${complete}</small>${btn('close','Close','x','solo')}</div>
 <h1 id="successTitle">Congratulations! Your rig is online.</h1>
 <p>You installed every component and powered up your PC. Test your build in Simulation or explore your next project.</p>
 ${btn('close','Back to my rig','wrench','primary')}
 ${packShelf({includeBundle:false})}`
 connectPacks(modal)
 refresh()
 // Keep Razorpay's body-level checkout above the dialog and interactive.
 app.inert=true
 modal.onkeydown=e=>{if(e.key==='Escape')modal.close()}
 modal.addEventListener('close',()=>{
  app.inert=false
  modal.onkeydown=null
  modal.classList.remove('celebration')
  modal.removeAttribute('aria-labelledby')
  modal.replaceChildren()
  $('nav [data-a=lab]')?.focus({preventScroll:true})
 },{once:true})
 modal.show()
 modal.scrollTop=0
}

let stopPreview
function show(title,body){
 stopPreview?.();stopPreview=null
 modal.innerHTML=`<h2>${title}${btn('close','Close','x','solo')}</h2>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;refresh()
}
const link=(url,label)=>`<a target="_blank" rel="noopener" href="${url}">${label} ${icon('external-link')}</a>`
const shop=url=>link(url,new URL(url).hostname.replace('www.',''))
const note='<p>Indian listing snapshots · Dec 2026. Check stock, variant, GST, shipping and PIN code at checkout. Edit prices to match your quote. Peripherals and OS excluded.</p>'
function part(i){
 const j=b.pick[i],r=bill(b).rows[i],spec=layout(b).spec[i]
 show(slots[i],`<div class="item"><div><h4>${r.name}</h4><p>${r.spec}</p>${shop(r.url)}</div></div>
 <div id="preview"><button class="bounds">Hide outline</button><button class="recenter">Reset</button></div>
 <p>Drag to rotate · Scroll or pinch to zoom</p>
 <article><small>Physical envelope · mm</small>${spec.size.join(' × ')}<p>${spec.note}</p>${link(spec.url,'Manufacturer')}<p>Scaled body. Connector positions, decorative details and cable routing are approximations.</p></article>
 ${i===0?'<p>Starting card · 266.7 mm · 1 × 16-pin · 10,496 CUDA cores · 896 GB/s · up to two 8K displays. '+link('https://www.pny.com/File%20Library/Company/Support/Product%20Brochures/NVIDIA%20RTX/English/NVIDIA-RTX-PRO-4500-Blackwell.pdf','PNY specs')+'</p>':''}
 <div class="line">Your price (₹)<input aria-label="Price" type="number" min="0" max="99999999" id="price" value="${r.price}"></div>
 <label class="line"><input type="checkbox" id="own" ${b.owned[i]?'checked':''}> Already owned</label>
 ${btn('apply'+i,'Save details','check','primary')}
 ${parts[i].map(([n,s,p,url],k)=>j===k?'':`<hr><small>Swap component</small><h4>${n} · ${money(b.quotes[i+'-'+k]??p)}</h4><p>${s}</p>${shop(url)}${btn('swap'+i,'Install component','wrench','secondary')}`).join('')}${note}`)
 if(viewer?.inspect)stopPreview=viewer.inspect($('#preview'),i)
}
function pricing(){
 const {rows,total,due}=bill(b)
 show('Parts & pricing',rows.map((r,i)=>`<div class="line list">${img(i)}<div>${r.name} ${b.owned[i]?'<u>Owned</u>':''}<br>${shop(r.url)}</div><strong>${money(r.price)}</strong>${btn('part'+i,'Edit','pencil','solo')}</div>`).join('')+`<h4>Total ${money(total)} · To buy ${money(due)}</h4>`+note)
}
function metrics(){
 const s=estimate()
 return `<h4 class="${s.hot?'warn':'good'}">${s.hot?'Thermal risk · increase airflow or reduce load':'Within modeled limits'} · ${s.margin} W spare</h4>`+
 [['DC load',s.watts+' / '+s.capacity+' W'],['Wall power',s.wall+' W'],['CPU demand',s.core+' °C'],['GPU demand',s.gpu+' °C'],['Case air',s.air+' °C'],['Noise at 1 m','~'+s.db+' dBA'],['8 hours',(s.wall*.008).toFixed(2)+' kWh'],['230 V · PF 0.95',(s.wall/218.5).toFixed(2)+' A']].map(([t,v])=>`<article><small>${t}</small>${v}</article>`).join('')+
 `<p>${['Desktop and browsing. Low-load PSU efficiency may vary.','GPU-heavy gaming. Frame rate depends on the title, settings and driver.','32 GB VRAM fits the raw weights of a 14B FP16 model (~28 GB). Context, cache and runtime need additional space.','All '+(b.pick[1]?16:8)+' physical cores active for parallel rendering. Monitor sustained clocks.','Combined CPU and GPU stress. Values above limits indicate throttling risk, not predicted operating temperatures.'][state.load]}</p>`
}
function lab(){
 modal.dataset.lab="1"
 show('Simulation lab',`${b.contract==null?'':btn('targets','Check client targets','briefcase','secondary')}<div class="line">Workload<select id="load">${loads.map(([l],i)=>`<option value="${i}" ${state.load===i?'selected':''}>${l}</option>`).join('')}</select></div>
 ${[['room','Ambient',15,45,'°C'],['fan','Case & CPU fans',30,100,'%']].map(([id,t,min,max,u])=>`<label class="line">${t}<input type="range" id="${id}" min="${min}" max="${max}" value="${state[id]}"><output>${state[id]}</output>${u}</label>`).join('')}
 <div id="results">${metrics()}</div><details><summary>Model assumptions</summary><p>Illustrative steady state, not a benchmark or electrical safety rating. CPU / GPU load ${loads[state.load].slice(1).map(x=>Math.round(x*100)+'%').join(' / ')} of ${b.pick[1]?230:88} / 200 W, plus board, memory and fans. 90% PSU efficiency. No transient spikes.</p><p>Case rise = DC watts divided by fan percentage points × a case factor (0.74–0.8 in denominator). CPU rise uses 0.26 or 0.43 °C/W at 75% fan, GPU 0.215, scaled by inverse square root of fan speed. Flags at 95 / 85 °C. Noise combines assumed fan and GPU levels logarithmically. Dust, real fan curves, acoustics and firmware can change results substantially.</p></details>`)
}
function guide(){
 const [i,title,desc]=steps[b.step]||[]
 show('Hardware reference',`${btn('play','Restart assembly','rotate-ccw','secondary')}<progress max="10" value="${b.step}"></progress>
 ${title?`<div class="item">${img(i)}<div><small>Step ${b.step+1} / 10 · ${bill(b).rows[i].name}</small><h4>${title}</h4></div></div><p>${desc}</p>${btn('next','Next page','check','primary')}`:'<h4 class="good">Reference complete</h4>'+btn('lab','Open simulation','activity','primary')}
 ${b.step?btn('back','Previous step','chevron-left','secondary'):''}
 <p>Follow your exact component manuals first. Keep AC disconnected through step 8. ${link('https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html','Assembly reference')} · ${link('https://seasonic.com/insights/gpu-upgrading-without-replacing-the-power-supply/','GPU cabling')}</p>`)
}
function board(){
 show('Client jobs',`<p>Use your current build. Each client supplies the RTX PRO 4500. Budgets use catalog prices for every other part. Your badges stay in this browser.</p>`+
 jobs.map((j,i)=>`<hr><h4>${j.title} ${state.badges?.[i]?'<u>Delivered</u>':''}</h4><p>${j.brief}</p>${btn('contract'+i,b.contract===i?'View targets':'Take job','briefcase','secondary')}`).join(''))
}
function targets(){
 const j=jobs[b.contract],checks=evaluate(b,b.contract,state.fan)
 show(j.title,`<p>${j.brief}</p><small>${loads[j.load][0]} · ${j.ambient}°C room · ${state.fan}% fans</small>
 ${checks.map(([text,ok])=>`<div class="line ${ok?'good':'warn'}">${icon(ok?'check':'x')}${text}</div>`).join('')}
 ${checks.every(([,ok])=>ok)?btn('deliver','Deliver build','check','primary'):btn('close','Return to bench','wrench','primary')}
 ${btn('bill','Choose parts','cpu','secondary')}${btn('lab','Tune fans','fan','secondary')}${btn('jobs','Other jobs','briefcase','secondary')}${btn('leave','Leave job','x','secondary')}`)
}

function builds(){
 show('My builds',`<p>Your builds are saved in this browser.</p>${$('#menu')?'':btn('copy','Save copy of '+safe(b.name),'save','primary')}${btn('new','New empty build','plus','secondary')}`+state.saved.map((s,i)=>`<div class="line list"><div>${safe(s.name)}<p>${money(bill(s).total)} · ${s.collected}/${supplies.length} collected · ${s.job}/${complete} assembled</p></div>${btn('open'+i,'Load')}${btn('delete'+i,'Delete','trash-2','solo')}</div>`).join(''))
}
function update(){modal.close();render()}
function click(a){
 const i=Number(a.match(/\d+$/)?.[0])
 if(a==='menu')return menu()
 if(a==='resume')return render(true)
 if(a==='walk')return viewer?.leaveBench()
 if(a==='clear')return show('Clear current progress?',`<p>Remove the current build, its assembly progress and any active job. Saved copies and earned badges will stay.</p>${btn('discard','Clear progress','trash-2','primary')}${btn('close','Cancel','','secondary')}`)
 if(a==='discard'){b=state.b=initial();modal.close();return menu()}
 if(a==='checklist')return checklist()
 if(a==='jobs')return b.contract==null||modal.open?board():targets()
 if(a==='targets')return targets()
 if(a.startsWith('contract')){
 b.contract=i;state.load=jobs[i].load;state.room=jobs[i].ambient
 update();return targets()
 }
 if(a==='leave'){delete b.contract;return update()}
 if(a==='deliver'&&evaluate(b,b.contract,state.fan).every(([,ok])=>ok)){
 state.badges??={};state.badges[b.contract]=true
 state.saved.push({...structuredClone(b),name:jobs[b.contract].title})
 delete b.contract;update();sound('boot');return toast('Job delivered · Build saved')
 }
 if(a==='play'){if(confirm('Return all parts to the cabinets and restart assembly?')){b.step=0;b.job=0;b.collected=0;modal.close();render(true)}return}
 if(a==='turn')return viewer?.turn()
 if(a==='home')return viewer?.home()
 if(a==='focus')return viewer?.home(true)
 if(a==='explode')return viewer?.explode()
 if(a.startsWith('part'))return part(i)
 if(a.startsWith('swap')){
  b.pick[i]=1-b.pick[i];b.owned[i]=false;b.step=0
  b.job=Math.min(b.job,Math.max(0,order.indexOf(i)))
  update();return part(i)
 }
 if(a.startsWith('apply')){
 if(!$('#price').reportValidity()||!$('#price').value)return
 b.quotes[i+'-'+b.pick[i]]=+$('#price').value;b.owned[i]=$('#own').checked;return update()
 }
 if(a.startsWith('delete')){if(confirm('Delete this saved copy?'))state.saved.splice(i,1);if($('#menu'))menu();return builds()}
 if(a.startsWith('open')||a==='new'){if(JSON.stringify(b)!==JSON.stringify(initial())&&!state.saved.some(s=>JSON.stringify(s)===JSON.stringify(b)))state.saved.push(structuredClone(b));b=state.b=a==='new'?initial():structuredClone(state.saved[i]);modal.close();return render(true)}
 switch(a){
 case 'close':modal.close();return refresh()
 case 'lab':return lab()
 case 'bill':return pricing()
 case 'guide':return guide()
 case 'next':b.step++;return guide()
 case 'back':b.step--;return guide()
 case 'builds':return builds()
 case 'copy':state.saved.unshift(structuredClone(b));return builds()
 case 'rename':return show('Rename build','<input maxlength="24" aria-label="Name" id="name" value="'+safe(b.name)+'">'+btn('title','Save name','check','primary'))
 case 'title':b.name=$('#name').value.trim()||b.name;return update()
 case 'settings':return show('Garage settings',`<p>Walk with WASD. Drag to look around and follow the arrow to each cabinet. Collect the highlighted parts, then return to the workbench.</p><p>Pick up the marked item. Use R or Turn to rotate it. Drag it to the matching outline, then follow the down arrow to seat it. Hold a screw to tighten it. Press and hold the last installed item to remove it. Escape cancels placement.</p><p>Click a feature label to learn what it does. Scroll or pinch to zoom. Swapping parts resets affected steps. Use Checklist to open the hardware reference.</p>${btn('sound',state.sound?'Mute sounds':'Enable sounds','volume-2','secondary')}${btn('check','Compatibility','shield-check','secondary')+btn('lab','Workload & cooling settings','fan','secondary')}`)
 case 'check':return show('Compatibility',`<h4>AM5 · ATX · DDR5</h4><p>Both B850 boards support Ryzen 9000 and have a primary PCIe 5.0 ×16 slot and M.2 storage. Check BIOS revision and the memory QVL. Rated DDR5-6000 requires a supported profile and is not guaranteed.</p><h4>Case clearance</h4><p>${layout(b).clearance.gpu.toFixed(1)} mm nominal spare GPU length · ${layout(b).clearance.cpu} mm spare cooler height. Verify RAM, GPU cable and panel clearance before ordering.</p><h4>Power & cooling</h4><p>Native 16-pin supply · ${simulate(b).margin} W estimated full-load headroom. ${b.pick[1]?'AMD recommends liquid cooling for best 9950X performance. Consider Eco Mode or stronger cooling.':'Check temperatures under load after assembly.'}</p>${btn('lab','Test workload','activity','primary')}`)
 case 'sound':{
  state.sound=!state.sound
  const button=$('nav [data-a=sound]')
  button.innerHTML=icon(state.sound?'volume-2':'volume-x')
  if(modal.open)return click('settings')
  return refresh()
 }

 }
 update()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.a
 if(!a)return
 click(a)
 sound('click')

})
modal.oninput=e=>{
 const key=e.target.id
 if(!['room','fan','load'].includes(key))return
 state[key]=+e.target.value
 if(key==='load')return lab()
 e.target.nextElementSibling.value=state[key];$('#results').innerHTML=metrics();save()
}
modal.onclose=()=>{if(!modal.open){stopPreview?.();stopPreview=null}if(!modal.open&&modal.dataset.lab){delete modal.dataset.lab;render()}}
modal.oncancel=()=>refresh()
document.onkeydown=e=>{if(e.key==='Enter'&&$('#name')===document.activeElement)click('title')}
menu()
