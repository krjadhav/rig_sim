import {complete} from './assembly.js'
import {start} from './game'
import {initial,simulate} from './engine'
import {calls,startShift,challenge,play,tick} from './rush'
import {slots} from './engine'
import './arcade.css'

const $=id=>document.getElementById(id)
const action=(key,title,style='')=>'<button data-rush="'+key+'" class="'+style+'">'+title+'</button>'
const names=['GPU','CPU','Board','RAM','SSD','PSU','Cooler','Case']
const winner=()=>Number(localStorage.getItem('rush-best')||0)
const pad=n=>String(n).padStart(2,'0')
export function arcade(app,exit,sound){
 const b=initial();b.job=complete
 const r={phase:'intro',fan:75}
 let frame,last,lastHUD=0,view,paused,anchors={},pointer,notice,noticeUntil,selected=false
 app.innerHTML=`<div id="world"></div><div class="shade"></div>
 <div id="rush"><div id="mission"></div><div id="targets"></div><div id="feedback" role="status"></div></div>`
 const mission=$('mission'),targets=$('targets')
 function tell(msg,bad=false){
 notice=msg;noticeUntil=performance.now()+1650
 $('feedback').className=bad?'error':''
 $('feedback').textContent=notice
 sound(bad?'lift':'snap')
 }
 function dispatch(choice){
 if(paused)return
 const old=r.phase,before=r.mistakes
 if(r.phase==='fix'&&r.fault===3&&r.slots.includes(choice))return
 play(r,choice)
 if(r.mistakes>before)tell((old==='diagnose'?(names[choice]||'Part')+' checks out':r.fault===0?'Connector mismatch':'Check the slot pair')+'   −5 s',true)
 else if(r.phase==='fix'&&old==='diagnose')tell('Fault located')
 else if(old==='fix'&&r.phase==='fix')tell('DIMM seated')
 if(r.phase==='won'||r.phase==='cleared'){
 sound('boot')
 if(r.phase==='won'&&Number.isFinite(r.left))localStorage.setItem('rush-best',String(Math.max(winner(),r.score)))
 }
 if(r.phase!==old||old==='fix')paint()
 }
 function choose(i){
 if(!paused&&r.phase==='diagnose'&&i!==undefined)dispatch(i)
 }
 function target(id,name){
 return '<button class="pin" id="pin-'+id+'" data-pin="'+id+'">'+name+'</button>'
 }
 function project(points){
 anchors=points
 for(const el of targets.querySelectorAll('[data-pin]')){
 const k=el.dataset.pin,p=points[k]
 const isRam=r.fault===3
 const i=['A1','A2','B1','B2'].indexOf(k)
 const x=isRam?points.A1.x+(points.B2.x-points.A1.x)/2+(i-1.5)*Math.max(54,points.A2.x-points.A1.x):p.x
 const y=isRam?p.y+(i%2?67:-68):p.y
 el.style.left=Math.max(28,Math.min(innerWidth-28,x))+'px'
 el.style.top=Math.max(64,Math.min(innerHeight-90,y))+'px'
 if(isRam){
 const line=el.firstElementChild
 const dx=p.x-x,dy=p.y-y
 line.style.height=Math.hypot(dx,dy)+'px'
 line.style.transform='rotate('+Math.atan2(-dx,dy)+'rad)'
 }
 }
 }
 const logo='<div class="rushLogo"><em>///</em> RIG<span>SIM</span></div>'
 function paint(){
 pointer=null
 targets.innerHTML=''
 selected=false;r.pointer=null;r.readout=null;r.tag=null
 $('rush').className=r.phase
 if(r.phase==='intro'){
 view.view('intro')
 mission.innerHTML=`<div class="poster">${logo}<small>GARAGE 01 &nbsp; / &nbsp; ARCADE</small>
 <h1>REPAIR <br><span>RUSH</span></h1>
 <p>Three broken rigs. 90 seconds. <br>Find the fault, fix it and keep your streak.</p>
 ${action('start','Start shift &nbsp; ▶','go')}${action('practice','Practice without a timer')}${action('bench','Free build & pricing &nbsp; ↗')}
 <small>BEST &nbsp; ${winner().toLocaleString()} PTS</small></div>`
 return
 }
 if(paused||['lost','cleared','won'].includes(r.phase)){
 const more=r.phase==='cleared',won=r.phase==='won'
 const title=paused?'Shift paused':more?'Repair complete':won?'Shift complete':'Time’s up'
 mission.innerHTML=`<div class="result"><small>REPAIR RUSH &nbsp; / &nbsp; ${r.index+1} OF 3</small><h1>${title}</h1>
 <p>${more?'+'+r.paid+' pts · '+r.combo+' in a row':r.score+' pts · '+r.mistakes+' mistakes'}</p>
 <p>${won?'Personal best · '+winner()+' pts':more?'Next client · '+calls[r.queue[r.index+1]].client:paused?'Your timer is stopped.':'Each mismatch costs five seconds. Try practice mode for a slower round.'}</p>
 ${action(paused?'resume':more?'next':'start',paused?'Resume':more?'Next rig →':'Play again','go')}${action('menu','Main menu')}${action('bench','Free build & pricing')}</div>`
 return
 }
 const fault=calls[r.fault],diag=r.phase==='diagnose'
 view.view(diag?'diagnose':r.fault===3?'ram':r.fault===0?'power':'diagnose')
 const text=diag?fault.clue:r.fault===0?'Drag the loose lead to the GPU’s 16-pin socket. You can also tap both ends.':r.fault===3?'Choose the second and fourth slots from the CPU.': 'Keep both readings under their limits for 1.5 s per load.'
 mission.innerHTML=`<div class="bar">${logo}<strong id="score"></strong><b id="clock"></b>${action('pause','Ⅱ')}</div>
 <section class="brief"><small>0${r.index+1} / 03 &nbsp; · &nbsp; ${fault.client}</small>
 <h1>${diag?fault.symptom:fault.repair}</h1><p>${text}</p></section>
 <div class="task" id="task"></div>`
 const task=$('task')
 if(diag){
 task.innerHTML='<strong>Select the faulty part on the rig or below</strong><div>'+[0,3,4,6].map((i,k)=>action('part'+i,'<kbd>'+(k+1)+'</kbd> '+names[i])).join('')+'</div>'
 }else if(r.fault===0){
 targets.innerHTML=target('gpu','◈')+target('eps','◈')+target('atx','◈')+target('feed','16 PIN')
 task.innerHTML='Power isolated &nbsp; / &nbsp; Match the lead to its socket'
 }else if(r.fault===3){
 targets.innerHTML=['A1','A2','B1','B2'].map(k=>target(k,'<i></i>'+(r.slots.includes(k)?'✓ ':'' )+k)).join('')
 task.innerHTML='Power isolated &nbsp; / &nbsp; '+r.slots.length+' of 2 modules seated'
 }else{
 task.innerHTML=`<strong id="loadName"></strong><div id="readings"></div>
 <label>Fans <input type="range" min="30" max="100" value="${r.fan}" id="speed"><output id="percent"></output></label>
 <progress max="1.5" value="0" id="stability"></progress>`
 $('speed').oninput=e=>{r.fan=+e.target.value;refresh()}
 }
 project(anchors.gpu?anchors:initialPoints())
 refresh()
 }
 function initialPoints(){return Object.fromEntries(['A1','A2','B1','B2','feed','gpu','atx','eps'].map(k=>[k,{x:-200,y:-200}]))}
 function refresh(){
 if(!$('clock'))return
 $('clock').textContent=r.seconds===Infinity?'∞':pad(Math.floor(r.left/60))+':'+pad(Math.floor(r.left%60))
 $('clock').className=r.left<15?'low':''
 $('score').textContent=r.score+' PTS · '+r.combo+' streak'
 if(!$('speed'))return
 const m=challenge(b,r.stage,r.fan);r.readout=m
 $('loadName').textContent=(r.stage+1)+'/3  ·  '+m.title+'  ·  '+m.ambient+'°C room'
 $('readings').innerHTML='<span class="'+(m.core<=m.temp?'good':'warn')+'">'+m.core+' / '+m.temp+'°C</span><span class="'+(m.db<=m.noise?'good':'warn')+'">'+m.db+' / '+m.noise+' dBA</span>'
 $('percent').textContent=r.fan+'%'
 $('stability').value=r.hold
 }
 function pulse(t){
 const dt=Math.max(0,(t-last)/1000);last=t
 if(!paused&&['diagnose','fix'].includes(r.phase)){
 const prev=r.phase
 tick(r,dt,b)
 if(prev!==r.phase){
 if(r.phase==='won'&&Number.isFinite(r.left))localStorage.setItem('rush-best',String(Math.max(winner(),r.score)))
 if(r.phase!=='lost')sound('boot')
 paint()
 }else if(t-lastHUD>=55){refresh();lastHUD=t}
 }
 if(notice&&t>=noticeUntil){notice='';$('feedback').textContent=''}
 frame=requestAnimationFrame(pulse)
 }
 function command(key){
 if(key==='bench')return exit()
 if(key==='menu'){r.phase='intro';r.index=0;paused=false}
 if(key==='start'||key==='practice'){
 Object.assign(r,startShift(key==='start'?90:Infinity))
 paused=false;last=performance.now()
 }
 if(key==='next'){last=performance.now();return dispatch('next')}
 if(key==='pause'||key==='resume'){paused=key==='pause';last=performance.now();r.hold=0}
 if(key.startsWith('part'))return choose(Number(key.slice(4)))
 sound('snap');paint()
 }
 const handleClick=e=>{
 const key=e.target.closest('[data-rush]')?.dataset.rush
 if(key)return command(key)
 const pin=e.target.closest('[data-pin]')?.dataset.pin
 if(!pin)return
 if(r.fault===3)return dispatch(pin)
 if(pin==='feed')return
 if(!selected)return tell('Pick up the 16-pin lead first')
 dispatch(pin==='gpu'?'16pin':pin)
 }
 targets.onpointerdown=e=>{
 if(e.target.dataset.pin!=='feed')return
 pointer={x:e.clientX,y:e.clientY};selected=true
 e.target.classList.add('picked');e.target.setPointerCapture(e.pointerId)
 }
 targets.onpointermove=e=>{
 if(pointer)r.pointer={x:e.clientX,y:e.clientY}
 }
 targets.onpointerup=e=>{
 if(!pointer||paused||r.phase!=='fix'||r.fault!==0)return
 const moved=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)
 pointer=null;r.pointer=null
 if(moved<8)return
 const hit=['gpu','eps','atx'].find(id=>{
 const rect=$('pin-'+id).getBoundingClientRect()
 return Math.hypot(e.clientX-rect.x-rect.width/2,e.clientY-rect.y-rect.height/2)<44
 })
 if(hit)dispatch(hit==='gpu'?'16pin':hit)
 else tell('Release the lead over a socket')
 }
 targets.onpointercancel=()=>{pointer=null;r.pointer=null}
 function key(e){
 if(e.repeat)return
 if(e.key==='Escape'&&['diagnose','fix'].includes(r.phase))command(paused?'resume':'pause')
 if(r.phase==='diagnose'&&/^[1-4]$/.test(e.key))choose([0,3,4,6][+e.key-1])
 }
 function hide(){if(document.hidden&&!paused&&['diagnose','fix'].includes(r.phase))command('pause')}
 view=start($('world'),b,simulate(b),{rush:r,select:choose,anchors:project,sound})
 app.addEventListener('click',handleClick)
 window.addEventListener('keydown',key);document.addEventListener('visibilitychange',hide)
 paint();last=performance.now();frame=requestAnimationFrame(pulse)
 return {dispose(){
 cancelAnimationFrame(frame);view.dispose();app.removeEventListener('click',handleClick)
 window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hide)
 }}
}
