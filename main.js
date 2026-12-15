import '@fontsource-variable/inter'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/700-italic.css'
import './style.css'
import {createIcons,Wrench,Activity,Layers,Volume2,VolumeX,Settings,ChevronRight,ChevronLeft,Check,Plus,Cpu,Box,BookOpen,ArrowRight,Play,Zap,Thermometer,Fan,ShieldCheck,Pencil,Maximize,Minimize,ZoomIn,ZoomOut,RotateCcw,X,ExternalLink,ShoppingCart,Save,Copy,Trash2,Info,Camera,Expand,TriangleAlert,IndianRupee} from 'lucide'
import {initial,parts,slots,bill,simulate,loads} from './engine'
import {steps} from './guide'
const icons={Wrench,Activity,Layers,Volume2,VolumeX,Settings,ChevronRight,ChevronLeft,Check,Plus,Cpu,Box,BookOpen,ArrowRight,Play,Zap,Thermometer,Fan,ShieldCheck,Pencil,Maximize,Minimize,ZoomIn,ZoomOut,RotateCcw,X,ExternalLink,ShoppingCart,Save,Copy,Trash2,Info,Camera,Expand,TriangleAlert,IndianRupee}
const $=q=>document.querySelector(q), app=$('#app'), modal=$('dialog')
const icon=n=>'<i data-lucide="'+n+'"></i>'
const btn=(a,t,n='',cl='')=>`<button data-a="${a}" class="${cl}" title="${t}">${n?icon(n):''}${cl.includes('solo')?'':t}</button>`
const img=i=>`<i class="part" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></i>`
const money=n=>'₹'+n.toLocaleString('en-IN')
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let state=JSON.parse(localStorage.getItem('rig2')||'null')||{b:initial(),saved:[],sound:false,room:25,fan:75,load:4}
let playing=false, stage=0, misses=0, message=""
let b=state.b, zoom=1, model=false, exploded=false, focus=false, viewer, audio, generation=0
const estimate=()=>simulate(b,state.load,state.room,state.fan)
function save(){localStorage.setItem('rig2',JSON.stringify(state))}
function refresh(){createIcons({icons});save()}
const clues=[
 'Start with a grounded bench. Which part holds the ATX standoffs?',
 'Align the gold triangle with the AM5 socket.',
 'Fill A2 and B2 with a matched pair.',
 'Secure a 2280 module under the M.2 shield.',
 'Apply thermal paste if needed and attach CPU_FAN.',
 'Now fasten the populated board onto its standoffs.',
 'Route 24-pin ATX and CPU EPS cables from this unit.',
 'Seat the dual-slot card in the upper ×16 slot.'
]
function challenge(){
 const order=[7,1,3,4,6,2,5,0]
 return `<div class="challenge panel"><small>Assembly challenge · ${stage}/10 · ${Math.max(0,stage*100-misses*25)} pts</small><h4>${clues[stage]||['Ready for first boot','Fans spinning · UEFI detected the drive','Build complete'][stage-8]}</h4>
 <div class="choices">${stage<8?slots.map((s,i)=>order.indexOf(i)<stage?'':btn('fit'+i,s)).join(''):stage===8?btn('fit8','Power on','zap'):stage===9?btn('fit9','Install OS & drivers','check'):btn('lab','Run simulation','activity')}
 ${btn('exit','Exit challenge','x')}</div><p role="status">${message}</p></div>`
}
function render(){
 const {rows,total,due}=bill(b),s=estimate()
 viewer?.dispose();viewer=null
 const id=++generation
 app.innerHTML=`<header><strong><em>///</em> RIG<span>SIM</span></strong><nav>${btn('home','Workbench','wrench','active')}${btn('lab','Simulation','activity')}${btn('builds','My Builds','layers')}</nav><div class="tools">${btn('sound','Toggle sound',state.sound?'volume-2':'volume-x','solo')}${btn('settings','Settings','settings','solo')}</div></header>
 <main class="${playing?'playing':focus?'focus':''}">
 <section class="scene ${model?'model':''}"><div class="art" style="--zoom:${zoom}"></div><div id="canvas"></div>
 <div class="name"><small><i></i> WORKBENCH &nbsp; / &nbsp; 01</small><h1>${safe(b.name)} ${btn('rename','Rename build','pencil','solo')}</h1></div>
 ${!model?`<div class="targets" style="--zoom:${zoom}">${[[0,39,58],[6,40,31],[3,58,34],[5,30,81],[7,90,49]].map(([i,x,y])=>`<button class="target" style="left:${x}%;top:${y}%" data-a="part${i}" aria-label="${slots[i]}"><span>${slots[i]}</span></button>`).join('')}</div>`:''}
 ${playing?challenge():''}<div class="controls">${btn('model',model?'Garage':'3D View',model?'camera':'box')}${btn('explode','Exploded view','expand','solo '+(exploded?'on':''))}<b></b>${btn('minus','Zoom out','zoom-out','solo')}${btn('plus','Zoom in','zoom-in','solo')}${btn('reset','Reset camera','rotate-ccw','solo')}<b></b>${btn('focus','Focus mode',focus?'minimize':'maximize','solo')}</div></section>
 <aside class="panel left"><h2>${icon('cpu')} Components <small>8 / 8</small></h2>
 ${rows.map((r,i)=>`<button class="row" data-a="part${i}">${img(i)}<div><small>${slots[i]} ${b.owned[i]?'<u>Owned</u>':''}</small><strong>${r.name}</strong><label>${money(r.price)}</label></div>${icon('chevron-right')}</button>`).join('')}
 </aside>
 <aside class="right"><div class="panel summary"><h2>${icon('layers')} Build summary</h2>
 <small>Total build value</small><h3>${money(total)}</h3><div class="line">To buy <strong>${money(due)}</strong></div>
 ${btn('bill','View parts & pricing','shopping-cart','secondary')}</div>
 <div class="panel metrics"><h2>${icon('activity')} System estimates</h2>
 ${[['zap','Power draw',s.watts,'W',s.capacity],['thermometer','CPU temp',s.core,'°C',95],['fan','GPU temp',s.gpu,'°C',85]].map(([ic,t,v,u,max])=>`<div class="line">${icon(ic)}${t}<strong>${v} ${u}</strong></div><meter value="${v}" max="${max}"></meter>`).join('')}
 ${btn('check',simulate(b,4,state.room,state.fan).hot?'Review cooling':'Parts compatible',simulate(b,4,state.room,state.fan).hot?'triangle-alert':'shield-check','status')}
 ${btn('lab','Run simulation','play','primary')}</div>
 <button class="panel guide" data-a="guide">${icon('book-open')}<div>Assembly guide<small>${b.step} of ${steps.length} steps complete</small></div>${icon('chevron-right')}</button></aside></main>`
 refresh()
 if(model)import('./viewer').then(m=>{if(id===generation)viewer=m.start($('#canvas'),b,exploded,playing?()=>{}:part,playing?stage:10)}).catch(()=>{model=false;playing=false;render();show('3D unavailable','Enable WebGL 2 to use the interactive view.')})
}
function show(title,body){
 modal.innerHTML=`<h2>${title}${btn('close','Close','x','solo')}</h2>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;refresh()
}
const link=(url,label)=>`<a target="_blank" rel="noopener" href="${url}">${label} ${icon('external-link')}</a>`
const shop=url=>link(url,new URL(url).hostname.replace('www.',''))
const note='<p>Indian listing snapshots · Dec 2026. Check stock, variant, GST, shipping and PIN code at checkout. Edit prices to match your quote. Peripherals and OS excluded.</p>'
function part(i){
 const j=b.pick[i],r=bill(b).rows[i]
 show(slots[i],`<div class="item">${img(i)}<div><h4>${r.name}</h4><p>${r.spec}</p>${shop(r.url)}</div></div>
 ${i===0?'<p>Starting card · 267 mm · 1 × 16-pin · 10,496 CUDA cores · 896 GB/s · up to two 8K displays. '+link('https://www.pny.com/File%20Library/Company/Support/Product%20Brochures/NVIDIA%20RTX/English/NVIDIA-RTX-PRO-4500-Blackwell.pdf','PNY specs')+'</p>':''}
 <div class="line">Your price (₹)<input aria-label="Price" type="number" min="0" max="99999999" id="price" value="${r.price}"></div>
 <label class="line"><input type="checkbox" id="own" ${b.owned[i]?'checked':''}> Already owned</label>
 ${btn('apply'+i,'Save details','check','primary')}
 ${parts[i].map(([n,s,p,url],k)=>j===k?'':`<hr><small>Swap component</small><h4>${n} · ${money(b.quotes[i+'-'+k]??p)}</h4><p>${s}</p>${shop(url)}${btn('swap'+i,'Install component','wrench','secondary')}`).join('')}${note}`)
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
 show('Simulation lab',`<div class="line">Workload<select id="load">${loads.map(([l],i)=>`<option value="${i}" ${state.load===i?'selected':''}>${l}</option>`).join('')}</select></div>
 ${[['room','Ambient',15,45,'°C'],['fan','Case & CPU fans',30,100,'%']].map(([id,t,min,max,u])=>`<label class="line">${t}<input type="range" id="${id}" min="${min}" max="${max}" value="${state[id]}"><output>${state[id]}</output>${u}</label>`).join('')}
 <div id="results">${metrics()}</div><details><summary>Model assumptions</summary><p>Illustrative steady state, not a benchmark or electrical safety rating. CPU / GPU load ${loads[state.load].slice(1).map(x=>Math.round(x*100)+'%').join(' / ')} of ${b.pick[1]?230:88} / 200 W, plus board, memory and fans. 90% PSU efficiency. No transient spikes.</p><p>Case rise = DC watts divided by fan percentage points × a case factor (0.74–0.8 in denominator). CPU rise uses 0.26 or 0.43 °C/W at 75% fan, GPU 0.215, scaled by inverse square root of fan speed. Flags at 95 / 85 °C. Noise combines assumed fan and GPU levels logarithmically. Dust, real fan curves, acoustics and firmware can change results substantially.</p></details>`)
}
function guide(){
 const [i,title,desc]=steps[b.step]||[]
 show('Assembly guide',`${btn('play','Play assembly challenge','play','secondary')}<progress max="10" value="${b.step}"></progress>
 ${title?`<div class="item">${img(i)}<div><small>Step ${b.step+1} / 10 · ${bill(b).rows[i].name}</small><h4>${title}</h4></div></div><p>${desc}</p>${btn('next','Complete step','check','primary')}`:'<h4 class="good">Assembly checklist complete</h4>'+btn('lab','Open simulation','activity','primary')}
 ${b.step?btn('back','Previous step','chevron-left','secondary'):''}
 <p>Follow your exact component manuals first. Keep AC disconnected through step 8. ${link('https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html','Assembly reference')} · ${link('https://seasonic.com/insights/gpu-upgrading-without-replacing-the-power-supply/','GPU cabling')}</p>`)
}
function builds(){
 show('My builds',`<p>The workbench autosaves in this browser. Save a copy before loading another rig.</p>${btn('copy','Save copy of '+safe(b.name),'save','primary')}${btn('new','New starter build','plus','secondary')}`+state.saved.map((s,i)=>`<div class="line list"><div>${safe(s.name)}<p>${money(bill(s).total)} · ${simulate(s).watts} W full load · ${s.step}/10 steps</p></div>${btn('open'+i,'Load')}${btn('delete'+i,'Delete','trash-2','solo')}</div>`).join(''))
}
function update(){modal.close();render()}
function click(a){
 const i=Number(a.match(/\d+$/)?.[0])
 if(a==='play'){
 playing=model=true;exploded=focus=false;stage=misses=0;message='Pick the part that matches each clue.'
 window.scrollTo(0,0);return update()
 }
 if(a.startsWith('fit')){
 if(i!==(steps[stage]&&stage<8?steps[stage][0]:stage)){
 misses++
 message='Try again. Look for the '+slots[steps[stage][0]].toLowerCase()+'.'
 }else{
 stage++
 message=stage===10?'Ready for stress testing.':steps[stage-1][1]+' · complete'
 }
 return render()
 }
 if(a==='exit'||a==='home'){playing=false;model=false}
 if(a.startsWith('part'))return part(i)
 if(a.startsWith('swap')){b.pick[i]=1-b.pick[i];b.owned[i]=false;b.step=0;update();return part(i)}
 if(a.startsWith('apply')){
 if(!$('#price').reportValidity()||!$('#price').value)return
 b.quotes[i+'-'+b.pick[i]]=+$('#price').value;b.owned[i]=$('#own').checked;return update()
 }
 if(a.startsWith('delete')){if(confirm('Delete this saved copy?'))state.saved.splice(i,1);return builds()}
 if(a.startsWith('open')||a==='new'){if(!state.saved.some(s=>JSON.stringify(s)===JSON.stringify(b)))state.saved.push(structuredClone(b));b=state.b=a==='new'?initial():structuredClone(state.saved[i]);return update()}
 switch(a){
 case 'close':return update()
 case 'lab':if(playing&&stage===10){playing=model=false;render()}return lab()
 case 'bill':return pricing()
 case 'guide':return guide()
 case 'next':b.step++;return guide()
 case 'back':b.step--;return guide()
 case 'builds':return builds()
 case 'copy':state.saved.unshift(structuredClone(b));return builds()
 case 'rename':return show('Rename build','<input maxlength="24" aria-label="Name" id="name" value="'+safe(b.name)+'">'+btn('title','Save name','check','primary'))
 case 'title':b.name=$('#name').value.trim()||b.name;return update()
 case 'settings':return show('Garage settings',`<p>Garage artwork and icons illustrate a typical build. Use 3D View for a rotatable schematic. Select a component to change parts. Swaps reset assembly progress.</p>${btn('sound',state.sound?'Mute clicks':'Enable clicks','volume-2','secondary')}${btn('lab','Workload & cooling settings','fan','secondary')}`)
 case 'check':return show('Compatibility',`<h4>AM5 · ATX · DDR5</h4><p>Both B850 boards support Ryzen 9000 and have a primary PCIe 5.0 ×16 slot and M.2 storage. Check BIOS revision and the memory QVL. Rated DDR5-6000 requires a supported profile and is not guaranteed.</p><h4>Case clearance</h4><p>${(b.pick[7]?392:400)-267} mm nominal spare GPU length · ${b.pick[6]?25:20} mm spare cooler height. Verify RAM, GPU cable and panel clearance before ordering.</p><h4>Power & cooling</h4><p>Native 16-pin supply · ${simulate(b).margin} W estimated full-load headroom. ${b.pick[1]?'AMD recommends liquid cooling for best 9950X performance. Consider Eco Mode or stronger cooling.':'Check temperatures under load after assembly.'}</p>${btn('lab','Test workload','activity','primary')}`)
 case 'sound':state.sound=!state.sound;break
 case 'home':case 'reset':zoom=1;exploded=false;model=false;focus=false;break
 case 'model':model=!model;exploded=false;break
 case 'explode':exploded=!exploded;model=true;break
 case 'focus':focus=!focus;break
 case 'plus':case 'minus':if(viewer)return viewer.zoom(a==='plus'?1.2:.83)
 zoom=Math.max(.85,Math.min(1.6,zoom+(a==='plus'?.15:-.15)));break
 }
 update()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.a
 if(!a)return
 click(a)
 if(state.sound){
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=520;g.gain.value=.04;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.08)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.09)
 }
})
modal.oninput=e=>{
 const key=e.target.id
 if(!['room','fan','load'].includes(key))return
 state[key]=+e.target.value
 if(key==='load')return lab()
 e.target.nextElementSibling.value=state[key];$('#results').innerHTML=metrics();save()
}
modal.oncancel=()=>render()
document.onkeydown=e=>{if(e.key==='Escape'&&!modal.open&&focus)click('focus');if(e.key==='Enter'&&$('#name')===document.activeElement)click('title')}
render()
