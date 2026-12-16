import {stock} from './supplies'
import {labels,stationFor} from './assembly'
import * as T from 'three'
import {walk,entrance,atBench,carts} from './motion'
import {workshop} from './workshop'

export function explore(scene,camera,canvas,ui,focus,resize,kit){
 const {root,objects,drawers}=workshop(scene)
 const inventory=stock(root,kit)
 const landing=new T.Mesh(new T.RingGeometry(.87,1,48),new T.MeshBasicMaterial({color:0x6af2cb}))
 landing.rotation.x=-Math.PI/2
 landing.visible=false
 root.add(landing)
 const app=canvas.closest('#app')
 const prompt=app.querySelector('#use'),direction=app.querySelector('#direction')
 const keys=new Set(),ray=new T.Raycaster(),aim=new T.Vector2()
 let edgeMode=false,edge=0
 const locked=()=>edgeMode||document.pointerLockElement===canvas
 const facingBench=()=>atBench(position)&&Math.cos(Math.atan2(position.x,position.z-2)-yaw)>.36
 const position=ui.entrance?{...entrance}:{x:0,z:10}
 const speed=new T.Vector2()
 let yaw=0,pitch=ui.entrance?-.22:-.56,active=false,carried,drag,dirty=true,step=0
 const $=id=>app.querySelector('#'+id)
 function look(dx,dy){
  // Keep yaw unbounded, independent of the assembly orbit camera.
  yaw-=dx*Math.PI*2/canvas.clientWidth
  pitch=T.MathUtils.clamp(pitch-dy*Math.PI/canvas.clientHeight,-1.55,1.55)
  dirty=true
 }
 function stop(){
  keys.clear();speed.set(0,0);drag=null;edge=0
 }
 function release(){
  if(edgeMode){edgeMode=false;lockChange()}
  if(document.pointerLockElement===canvas)document.exitPointerLock()
  stop()
 }
 function enter(){
  aim.set(0,0)
  root.visible=active=true
  app.classList.add('walking')
  dirty=true;stop();resize();update(0)
 }
 function bench(){
  if(carried||!atBench(position))return
  release()
  root.visible=active=false
  app.classList.remove('walking','locked')
  canvas.style.cursor=''
  focus()
 }
 function setRay(point){
  camera.updateMatrixWorld()
  ray.setFromCamera(point,camera)
 }
 // Use horizontal reach so looking down at a lower drawer or the bare
 // cart after lifting an object doesn't put it out of range.
 function withinReach(p){
  return Math.hypot(p.x-position.x,p.z-position.z)<=13.5
 }
 function target(point){
  setRay(point)
  const part=inventory.hit(ray,position)
  if(part?.near)return part
  const hit=ray.intersectObjects(objects,true)[0]
  if(!hit)return part
  let obj=hit.object
  while(obj&&!obj.userData.label)obj=obj.parent
  if(!obj||obj.userData.drawer&&position.z<=obj.parent.position.z+1.95)return part
  return {obj,near:withinReach(hit.point)}
 }
 function placement(point){
  setRay(point)
  const {origin,direction}=ray.ray
  if(direction.y>=0)return
  const r=carried.userData.r
  for(const [x,z] of carts){
   const t=(-2.2-origin.y)/direction.y
   const p=ray.ray.at(t,new T.Vector3())
   if(Math.abs(p.x-x)>3.1||Math.abs(p.z-z)>2)continue
   p.x=T.MathUtils.clamp(p.x,x-3+r,x+3-r)
   p.z=T.MathUtils.clamp(p.z,z-1.88+r,z+1.88-r)
   if(!withinReach(p))continue
   if(objects.some(o=>o!==carried&&o.userData.r&&p.distanceTo(o.position)<r+o.userData.r))return
   return p
  }
 }
 function put(p){
  carried.scale.setScalar(1)
  carried.position.copy(p)
  carried.rotation.set(0,0,0);carried.updateMatrixWorld();carried=null
  ui.sound('snap');dirty=true
 }
 function use(point=aim){
  if(inventory.holding){
   inventory.pack();dirty=true;ui.sound('snap');return
  }
  if(carried){
   const p=placement(point)
   if(p)put(p)
   else ui.toast('Aim at a clear spot on either cart, or return the item')
   return
  }
  const hit=target(point)
  if(hit){
   if(!hit.near)return ui.toast('Walk closer to pick this up')
   if(hit.id!=null){
    if(!inventory.take(hit.id))return ui.toast('Find the highlighted '+labels[inventory.next()]+' first')
    release();dirty=true;ui.sound('lift');return
   }
   const {obj}=hit
   if(obj.userData.drawer){
    const open=!obj.userData.open
    for(const drawer of drawers)if(drawer.parent===obj.parent)drawer.userData.open=false
    obj.userData.open=open
    ui.sound('snap')
   }else{
    carried=obj
    carried.userData.last=carried.position.clone()
    carried.userData.spin=0
    ui.sound('lift')
   }
   dirty=true
  }else if(facingBench()){
   if(inventory.next()!=null)return ui.toast('Collect the highlighted components before assembly')
   bench()
  }
 }
 function lock(){
  if(!canvas.requestPointerLock)return fallback()
  canvas.requestPointerLock()?.catch(fallback)
 }
 function fallback(){
  if(!active||!canvas.isConnected||edgeMode)return
  edgeMode=true;lockChange()
  ui.toast('Move to either edge to keep turning · Esc to exit')
 }
 function lockChange(){
  app.classList.toggle('locked',active&&locked())
  aim.set(0,0);stop();dirty=true
 }
 document.addEventListener('pointerlockchange',lockChange)
 document.addEventListener('pointerlockerror',fallback)
 function lockedMove(e){
  if(active&&document.pointerLockElement===canvas)look(e.movementX*.48,e.movementY*.48)
 }
 document.addEventListener('mousemove',lockedMove)
 function orient(e){
  aim.set(e.clientX/canvas.clientWidth*2-1,1-e.clientY/canvas.clientHeight*2)
 }
 function press(e){
  if(e.button!==0)return
  if(locked())return use()
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}
  canvas.setPointerCapture(e.pointerId)
 }
 function move(e){
  if(edgeMode){
   const x=e.clientX/canvas.clientWidth
   edge=x<.05?-1:x>.95?1:0
   look(e.movementX*.48,e.movementY*.48)
   return
  }
  if(locked())return
  if(drag?.id===e.pointerId){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<3)return
   drag.moved=true;drag.x=e.clientX;drag.y=e.clientY
   aim.set(0,0);look(dx,dy)
  }else if(!drag){orient(e);dirty=true}
 }
 function up(e){
  if(drag?.id!==e.pointerId)return
  const click=!drag.moved
  drag=null
  if(click){
   orient(e)
   const point=aim.clone()
   use(point)
   if(e.pointerType==='touch'){aim.set(0,0);dirty=true}
  }
 }
 function key(e){
  if(e.type==='keyup')return keys.delete(e.code)
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.code==='Escape'&&edgeMode)return release()
  if((e.code==='Escape'||e.code==='KeyQ')&&inventory.holding){inventory.pack(true);dirty=true;return}
  if(e.code==='KeyM'&&!locked())return lock()
  keys.add(e.code)
  if(e.code==='KeyE')use()
  if(e.code==='KeyF'&&carried?.userData.toggle){carried.userData.toggle();dirty=true}
  if(e.code==='KeyR'&&carried){carried.userData.spin+=Math.PI/4;dirty=true}
  if((e.code==='KeyQ'||e.code==='Escape')&&carried)put(carried.userData.last)
 }
 for(const el of app.querySelectorAll('[data-move]')){
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.move)}
  el.onlostpointercapture=()=>keys.delete(el.dataset.move)
 }
 $('look').onclick=lock
 $('returnItem').onclick=()=>key({code:'KeyQ'})
 $('light').onclick=()=>key({code:'KeyF'})
 $('rotateItem').onclick=()=>key({code:'KeyR'})
 prompt.onclick=()=>use()
 function hint(){
  const hit=carried||inventory.holding?null:target(aim)
  const label=hit?.obj?.userData
  const spot=carried&&placement(aim)
  landing.visible=!!spot
  if(spot){
   landing.position.copy(spot);landing.position.y+=.025
   landing.scale.setScalar(carried.userData.r)
  }
  let text=''
  if(inventory.holding)text='Pack '+labels[inventory.next()]+' in tray'
  else if(hit?.id!=null)text=(hit.near?'Collect ':'Walk closer · ')+labels[hit.id]
  else if(carried)text=spot?'Place '+carried.userData.label:'Holding '+carried.userData.label
  else if(hit)text=(hit.near?(label.drawer?label.open?'Close ':'Open ':'Pick up '):'Move closer · ')+label.label
  else if(facingBench()&&inventory.next()==null)text='Use workstation'
  if($('interact').textContent!==text)$('interact').textContent=text
  prompt.hidden=!text
  app.classList.toggle("packing",inventory.holding)
  $('carry').hidden=!carried
  $('light').hidden=!carried?.userData.toggle
  $('useKey').hidden=!inventory.holding&&!!(carried&&!spot||hit&&!hit.near)
  canvas.style.cursor=locked()?'none':hit?.near?'pointer':'grab'
  const station=stationFor(inventory.next())
  const dx=position.x-(station?.x??0),dz=position.z-(station?.z??2)
  const bearing=Math.atan2(dx,dz)-yaw
  $('bearing').style.transform='rotate('+(-bearing)+'rad)'
  const dist=Math.hypot(dx,dz)
  const caption=!station&&atBench(position)?'Workstation':(station?.name??'Workstation')+' · '+(dist/10).toFixed(1)+' m'
  if(direction.textContent!==caption)direction.textContent=caption
 }
 function update(dt){
  const side=+keys.has('KeyD')-keys.has('KeyA')
  const advance=+keys.has('KeyW')-keys.has('KeyS')
  const turn=edge||+keys.has('ArrowRight')-keys.has('ArrowLeft')
  const tilt=+keys.has('ArrowDown')-keys.has('ArrowUp')
  if(turn||tilt)look(turn*dt*canvas.clientWidth*.34,tilt*dt*canvas.clientHeight*.45)
  const blend=1-Math.exp(-16*dt)
  speed.x+=(side-speed.x)*blend;speed.y+=(advance-speed.y)*blend
  if(speed.lengthSq()>.0001){
   const {x,z}=position
   walk(position,yaw,speed.y,speed.x,dt*13.8)
   const lastStep=Math.floor(step/(2*Math.PI))
   step+=Math.hypot(position.x-x,position.z-z)*.94
   if(Math.floor(step/(2*Math.PI))!==lastStep)ui.sound('step')
   dirty=true
  }
  for(const d of drawers){
   const diff=(d.userData.open?1.83:0)-d.position.z
   if(Math.abs(diff)>.002){d.position.z+=diff*blend;dirty=true}
  }
  if(!dirty&&!inventory.holding)return false
  camera.position.set(position.x,5.65+Math.sin(step)*.062,position.z)
  camera.rotation.set(pitch,yaw,0,'YXZ')
  camera.updateMatrixWorld()
  if(carried){
   const offset=new T.Vector3(Math.min(1.65,camera.aspect*1.52),-1.72,-4.7)
   // Draw the object in toward the player when approaching a wall.
   const heading=offset.clone().applyQuaternion(camera.quaternion).normalize()
   const room=Math.min((31.5-Math.sign(heading.x)*position.x)/Math.abs(heading.x),heading.z>0?(41-position.z)/heading.z:Infinity)
   const reach=Math.min(1,Math.max(.18,room/5.6))
   carried.position.copy(camera.localToWorld(offset.multiplyScalar(reach)))
   carried.scale.setScalar(reach)
   carried.quaternion.copy(camera.quaternion)
   carried.rotateX(.23);carried.rotateY(carried.userData.spin-.22)
   carried.updateMatrixWorld()
  }
  inventory.update(camera,position);hint();dirty=false
  return true
 }
 function dispose(){
  document.removeEventListener('pointerlockchange',lockChange)
  document.removeEventListener('pointerlockerror',fallback)
  document.removeEventListener('mousemove',lockedMove)
  release();app.classList.remove('walking','locked')
 }
 root.visible=false
 return {get active(){return active},enter,update,press,move,up,stop,key,dispose}
}
