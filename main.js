import {arcade} from './arcade'
import {layout} from './dimensions'
import {jobs,evaluate} from './jobs'
import '@fontsource-variable/inter'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/700-italic.css'
import './style.css'
import {createIcons,Briefcase,Mouse,Wrench,Activity,Layers,Volume2,VolumeX,Settings,ChevronRight,ChevronLeft,Check,Plus,Cpu,Box,BookOpen,ArrowRight,Play,Zap,Thermometer,Fan,ShieldCheck,Pencil,Maximize,Minimize,ZoomIn,ZoomOut,RotateCcw,X,ExternalLink,ShoppingCart,Save,Copy,Trash2,Info,Camera,Expand,TriangleAlert,IndianRupee} from 'lucide'
import {initial,parts,slots,bill,simulate,loads} from './engine'
import {steps} from './guide'
const icons={Briefcase,Mouse,Wrench,Activity,Layers,Volume2,VolumeX,Settings,ChevronRight,ChevronLeft,Check,Plus,Cpu,Box,BookOpen,ArrowRight,Play,Zap,Thermometer,Fan,ShieldCheck,Pencil,Maximize,Minimize,ZoomIn,ZoomOut,RotateCcw,X,ExternalLink,ShoppingCart,Save,Copy,Trash2,Info,Camera,Expand,TriangleAlert,IndianRupee}
const $=q=>document.querySelector(q), app=$('#app'), modal=$('dialog')
const icon=n=>'<i data-lucide="'+n+'"></i>'
const btn=(a,t,n='',cl='')=>`<button data-a="${a}" class="${cl}" title="${t}">${n?icon(n):''}${cl.includes('solo')?'':t}</button>`
const img=i=>`<i class="part" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></i>`
const money=n=>'₹'+n.toLocaleString('en-IN')
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let state=JSON.parse(localStorage.getItem('rig2')||'null')||{b:initial(),saved:[],sound:false,room:25,fan:75,load:4}
import {start,order,actions} from './game'
let b=state.b,viewer,audio,timer
const estimate=()=>simulate(b,state.load,state.room,state.fan)
function save(){localStorage.setItem('rig2',JSON.stringify(state))}
function refresh(){createIcons({icons});save()}
function sound(type){
 if(!state.sound)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.value=type==='lift'?420:160
 o.frequency.exponentialRampToValueAtTime(type==='boot'?1280:740,t+(type==='boot'?.65:.066))
 g.gain.value=.055;g.gain.exponentialRampToValueAtTime(.0001,t+(type==='boot'?1:.15))
 o.connect(g).connect(audio.destination);o.start();o.stop(t+1)
}
function toast(t){
 $('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',1900)
}
function hud(n,held,exploded){
 const slot=order[n],row=bill(b).rows[slot]
 const targets=['ATX mounting tray','AM5 socket','A2 and B2 slots','M.2 slot','CPU mount','Lower PSU bay','PCIe x16 slot']
 $('#turn').hidden=!held
 const title=n===13?'System online':n===6?'Install the RTX PRO 4500':actions[n]
 const desc=exploded?'Inspect any installed component.':n===13?'Boot complete. Test your build.':row?held?'Fit to the highlighted '+targets[n]+'.':'Pick up the '+row.name+'.':['Secure the card to the case.','Fasten the bracket to the chassis.','Secure the second mounting point.','Find the PSU lead on the bench.','Seat the plug fully, leaving slack.','Start the rig and check the display.'][n-7]
 $('#client').innerHTML=b.contract==null?'':btn('targets',jobs[b.contract].title+' · '+evaluate(b,b.contract,state.fan).filter(([,ok])=>ok).length+'/'+evaluate(b,b.contract,state.fan).length,'briefcase')
 $('#objective').innerHTML='<small><i></i> '+(n===13?'JOB COMPLETE':'CURRENT OBJECTIVE')+'</small><h1>'+title+'</h1><p>'+desc+'</p><div class="track">'+Array.from({length:13},(_,i)=>'<b class="'+(i<n?'done':i===n?'now':'')+'"></b>').join('')+'</div>'
 $('#marker').innerHTML='<kbd>E</kbd>'+(held?targets[n]:row?'Pick up '+['GPU','CPU','board','RAM','SSD','PSU','cooler'][slot]:actions[n])
 $('#explode').classList.toggle('selected',exploded)
 $('#marker').hidden=exploded
 save()
}
function render(){
 viewer?.dispose()
 app.innerHTML=`<div id="world"></div>
 <div class="shade"></div>
 <header><strong><em>///</em> RIG<span>SIM</span></strong><div class="bay">GARAGE <span>01</span></div>
 <nav>${btn('arcade','Repair rush','play')}${btn('jobs','Jobs','briefcase')}${btn('bill','Parts','cpu')}${btn('builds','Builds','layers')}${btn('lab','Simulation','activity')}${btn('sound','Toggle sound',state.sound?'volume-2':'volume-x','solo')}${btn('settings','Settings','settings','solo')}</nav></header>
 <section id="objective"></section><div id="client"></div>
 <div id="partHint" hidden></div>
 <button id="marker" data-a="act" hidden></button><div id="toast" role="status"></div>
 <footer><div class="caption"><small>ACTIVE BUILD</small><button data-a="rename">${safe(b.name)} ${icon('pencil')}</button><button data-a="bill">${money(bill(b).total)} <span> / 8 parts</span></button></div>
 <div class="dock"><button id="turn" data-a="turn" hidden>↻ Turn · R</button>${btn('home','Bench','rotate-ccw')}${btn('focus','Inspect','zoom-in')}<button data-a="explode" id="explode">${icon('expand')}Explode</button>${btn('guide','Guide','book-open')}</div>
 <div class="keys"><div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</div><div>${icon('mouse')} Drag case to rotate · Scroll to zoom</div></div></footer>`
 refresh()
 try{viewer=start($('#world'),b,estimate(),{hud,open:click,toast,sound})}
 catch(e){console.error(e);$('#objective').innerHTML='<h1>3D unavailable</h1><p>Enable WebGL 2 and reload to play.</p>'}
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
 show('Assembly guide',`${btn('play','Rebuild from empty case','play','secondary')+btn('gpu','Replay GPU job','cpu','secondary')}<progress max="10" value="${b.step}"></progress>
 ${title?`<div class="item">${img(i)}<div><small>Step ${b.step+1} / 10 · ${bill(b).rows[i].name}</small><h4>${title}</h4></div></div><p>${desc}</p>${btn('next','Complete step','check','primary')}`:'<h4 class="good">Assembly checklist complete</h4>'+btn('lab','Open simulation','activity','primary')}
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
 show('My builds',`<p>The workbench autosaves in this browser. Save a copy before loading another rig.</p>${btn('copy','Save copy of '+safe(b.name),'save','primary')}${btn('new','New empty build','plus','secondary')}`+state.saved.map((s,i)=>`<div class="line list"><div>${safe(s.name)}<p>${money(bill(s).total)} · ${simulate(s).watts} W full load · ${s.job??0}/13 bench steps</p></div>${btn('open'+i,'Load')}${btn('delete'+i,'Delete','trash-2','solo')}</div>`).join(''))
}
function update(){modal.close();render()}
function click(a){
 const i=Number(a.match(/\d+$/)?.[0])
 if(a==='arcade')return launch()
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
 if(a==='play'||a==='gpu'){modal.close();viewer?.reset(a==='play'?0:6);return}
 if(a==='turn')return viewer?.turn()
 if(a==='act')return viewer?.act()
 if(a==='home')return viewer?.home()
 if(a==='focus')return viewer?.home(true)
 if(a==='explode')return viewer?.explode()
 if(a.startsWith('part'))return part(i)
 if(a.startsWith('swap')){b.pick[i]=1-b.pick[i];b.owned[i]=false;b.step=0;b.job=Math.min(b.job??0,Math.max(0,order.indexOf(i)));update();return part(i)}
 if(a.startsWith('apply')){
 if(!$('#price').reportValidity()||!$('#price').value)return
 b.quotes[i+'-'+b.pick[i]]=+$('#price').value;b.owned[i]=$('#own').checked;return update()
 }
 if(a.startsWith('delete')){if(confirm('Delete this saved copy?'))state.saved.splice(i,1);return builds()}
 if(a.startsWith('open')||a==='new'){if(!state.saved.some(s=>JSON.stringify(s)===JSON.stringify(b)))state.saved.push(structuredClone(b));b=state.b=a==='new'?initial():structuredClone(state.saved[i]);return update()}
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
 case 'settings':return show('Garage settings',`<p>Point at parts to identify them. Drag the case to turn it during assembly. Press R with a part in hand to rotate it. Drag the background to orbit, scroll or pinch to zoom. Move with WASD, inspect with F and reset with R. Click the part and then its target, drag it into place or use E. Escape cancels placement. Click installed parts to edit them. Swaps reset affected progress. This is a simplified practice sequence. Use Guide for real assembly.</p>${btn('sound',state.sound?'Mute clicks':'Enable clicks','volume-2','secondary')}${btn('check','Compatibility','shield-check','secondary')+btn('lab','Workload & cooling settings','fan','secondary')}`)
 case 'check':return show('Compatibility',`<h4>AM5 · ATX · DDR5</h4><p>Both B850 boards support Ryzen 9000 and have a primary PCIe 5.0 ×16 slot and M.2 storage. Check BIOS revision and the memory QVL. Rated DDR5-6000 requires a supported profile and is not guaranteed.</p><h4>Case clearance</h4><p>${layout(b).clearance.gpu.toFixed(1)} mm nominal spare GPU length · ${layout(b).clearance.cpu} mm spare cooler height. Verify RAM, GPU cable and panel clearance before ordering.</p><h4>Power & cooling</h4><p>Native 16-pin supply · ${simulate(b).margin} W estimated full-load headroom. ${b.pick[1]?'AMD recommends liquid cooling for best 9950X performance. Consider Eco Mode or stronger cooling.':'Check temperatures under load after assembly.'}</p>${btn('lab','Test workload','activity','primary')}`)
 case 'sound':state.sound=!state.sound;break

 }
 update()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.a
 if(!a)return
 click(a)
 if(a!=='act')sound('click')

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
function launch(){
 viewer?.dispose()
 try{viewer=arcade(app,render,sound)}
 catch(error){console.error(error);viewer=null;render()}
}
if(location.hash==='#arcade')launch()
else render()
