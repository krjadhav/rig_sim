import {Vector3} from 'three'
import './annotations.css'

// Coordinates in the unscaled component meshes. Their world transforms also
// include the current grip, part rotation, assembly pose and inspection zoom.
const features={
 0:[
  ['DisplayPort',[-.041,-.092,.425],'These outputs carry video and audio from the graphics card to a display.'],
  ['PCIe edge',[.8,-.01,-.035],'The gold contacts slide into the long PCIe slot on the motherboard.'],
  ['16-pin power',[.506,-.09,1.13],'This socket supplies extra power from the PSU to the GPU.']
 ],
 1:[
  ['Heat spreader',[0,0,.022],'This metal lid spreads heat from the processor across the base of the cooler.'],
  ['Substrate',[.183,-.183,-.004],'This board carries signals between the processor and the contacts underneath it.']
 ],
 2:[
  ['CPU socket',[-.778,1,-.69],'The processor sits here. The AM5 socket has delicate contacts that connect it to the motherboard.'],
  ['RAM slots',[.43,1.32,-.65],'Memory modules store data that the processor needs right now. This board uses A2 and B2 for a pair.'],
  ['SATA ports',[.731,-.046,-.65],'These ports connect hard drives and SATA SSDs to the motherboard. The drives also need power from the PSU.'],
  ['Rear I/O',[-2.14,1.49,-.61],'The back of the PC has ports for a keyboard, mouse, network cable and other peripherals.'],
  ['M.2 socket',[-.105,.03,-.74],'An M.2 SSD connects here directly, without separate data or power cables.'],
  ['PCIe x16',[-1.38,-.32,-.65],'This long slot connects the graphics card to the processor across PCI Express lanes.']
 ],
 3:[['Heat spreader',[0,.18,.17],'This metal cover carries heat away from the memory chips.']],
 4:[['M.2 edge',[.39,0,0],'The narrow end goes into the M.2 socket. The opposite end rests on a standoff.']],
 5:[
  ['Fan intake',[-1.21,-1.376,.01],'The fan draws air in through the grille to cool the power supply.'],
  ['Power leads',[-.276,-1.563,.53],'These cables supply power to the board, graphics card and drives.']
 ],
 6:[['Cooling fins',[-.9,1,.535],'The metal fins spread heat over a large area. Air passing between them carries it away.']],
 7:[
  ['Power button',[1.94,2.36,.82],'This button signals the motherboard through a front panel cable.'],
  ['Slot covers',[-2.2,-.34,.11],'The removable covers make room for expansion cards and their external ports.']
 ],
 9:[['Intake',[2.115,.9,0],'These fans draw cooler air through the front of the case.']],
 10:[['Exhaust',[-2.117,1.25,.276],'This fan pushes warm air out through the rear grille.']]
}
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))

export function annotations(host,camera){
 const layer=document.createElement('div')
 layer.className='featureMap'
 layer.hidden=true
 layer.innerHTML=`<button class="featureToggle" type="button"></button>
 <div class="featurePins"></div>
 <button class="featureNote" type="button" hidden><strong></strong><span></span></button>`
 host.append(layer)
 const toggle=layer.querySelector('.featureToggle'),pins=layer.querySelector('.featurePins'),note=layer.querySelector('.featureNote')
 let anchor,points=[],expanded=true,selected=null
 function select(point){
  selected=point
  note.hidden=!point
  if(point){
   note.querySelector('strong').textContent=point.label
   note.querySelector('span').textContent=point.text
  }
  for(const item of points)item.button.setAttribute('aria-expanded',String(point===item))
 }
 function refresh(){
  toggle.textContent=expanded?'Hide labels':'Show labels'
  toggle.setAttribute('aria-expanded',String(expanded))
  pins.hidden=!expanded
  select(null)
  update()
 }
 note.onclick=()=>select(null)
 toggle.onclick=()=>{expanded=!expanded;refresh()}
 function hide(){layer.hidden=true;anchor=null;points=[];pins.replaceChildren();select(null)}
 function show(obj,slot){
  hide()
  const entries=features[slot===8?3:slot]
  if(!entries)return
  anchor=obj.children[slot===0?1:0]
  if(slot===3||slot===8)anchor=anchor.children[0]
  layer.hidden=false
  points=entries.map(([label,xyz,text])=>{
   const button=document.createElement('button')
   button.className='featurePin'
   button.type='button'
   button.textContent=label
   const line=document.createElement('i')
   button.append(line)
   pins.append(button)
   const item={button,line,label,text,position:new Vector3(...xyz),screen:new Vector3()}
   button.onclick=()=>select(selected===item?null:item)
   return item
  })
  refresh()
 }
 function update(grip,target){
  if(!anchor||!expanded)return
  const w=layer.clientWidth,h=layer.clientHeight
  if(!w||!h)return
  const preview=host.id==='preview'
  const top=preview?35:Math.min(200,h*.29)
  const bottom=h-(preview?39:Math.min(160,h*.21))
  camera.updateMatrixWorld()
  anchor.updateWorldMatrix(true,false)
  for(const p of points){
   const v=p.screen.copy(p.position).applyMatrix4(anchor.matrixWorld).project(camera)
   p.x=(1+v.x)*w/2;p.y=(1-v.y)*h/2
   p.button.hidden=Math.abs(v.x)>1||Math.abs(v.y)>1||Math.abs(v.z)>1
  }
  const visible=points.filter(p=>!p.button.hidden).sort((a,b)=>a.x-b.x)
  const split=Math.ceil(visible.length/2)
  for(const [side,group] of [visible.slice(0,split),visible.slice(split)].entries()){
   if(!group.length)continue
   group.sort((a,b)=>a.y-b.y)
   const edge=(side?Math.max:Math.min)(...group.map(p=>p.x))
   let y=top-16
   group.forEach((p,i)=>{
    const width=p.button.offsetWidth
    // Keep labels clear of the drag handle and the insertion target.
    const boundary=grip?(side?Math.max(edge,grip.x):Math.min(edge,grip.x)):edge
    const x=clamp(boundary+(side?23:-23-width),5,w-width-5)
    const overlaps=target&&target.x>x-13&&target.x<x+width+13&&Math.abs(p.y-target.y)<27
    y=clamp(overlaps?target.y+29:p.y,y+30,bottom-14-30*(group.length-i-1))
    const dx=p.x-(x+(side?0:width)),dy=p.y-y
    p.button.style.transform='translate('+x+'px,'+(y-13)+'px)'
    p.line.style.left=(side?0:width)+'px'
    p.line.style.width=Math.hypot(dx,dy)+'px'
    p.line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
   })
  }
 }
 return {show,hide,update,dispose(){layer.remove()}}
}
