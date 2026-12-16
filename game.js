import {explore} from './explore'
import {bill,slots} from './engine'
import {inspect} from './inspect'
import {layout} from './dimensions'
import {screw} from './hardware'
import {contactPass} from './lighting'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {garage} from './garage'
import {rig} from './viewer'

import {order,tools,complete,gpuStep,labels,catalogSlot} from './assembly'
const V=(...args)=>new T.Vector3(...args)
export function start(el,b,s,ui){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,80)
 const renderer=new T.WebGLRenderer({antialias:true})
 const pass=contactPass(renderer,scene,camera)
 const canvas=renderer.domElement

 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 el.append(canvas)
 const studio=new RoomEnvironment()
 const pmrem=new T.PMREMGenerator(renderer)
 const lightMap=pmrem.fromScene(studio,.04)
 scene.environment=lightMap.texture;scene.environmentIntensity=.236
 studio.dispose();pmrem.dispose()
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.15
 controls.minPolarAngle=.44;controls.maxPolarAngle=1.67
 controls.minAzimuthAngle=-1.32;controls.maxAzimuthAngle=1.32
 controls.minDistance=4;controls.maxDistance=17
 const restYaw=-.454
 const rigRoot=new T.Group()
 rigRoot.position.set(.86,0,0);rigRoot.rotation.y=restYaw;scene.add(rigRoot)
 const {centers,sizes}=layout(b)
 const {groups,lights,fans,wires,bundle,port,rotor,modules}=rig(rigRoot,b)
 centers[8]=centers[3].slice()
 centers[3][0]-=.114;centers[8][0]+=.114
 sizes[8]=sizes[3]
 // Match the scaled chassis, including the shorter two-fan intake option.
 const tower=groups[7].children[0]
 const chassisPoint=(...p)=>V(...p).multiply(tower.scale).add(tower.position).toArray()
 centers[9]=chassisPoint(2.115,b.pick[7]?.0965:.002,0)
 centers[10]=chassisPoint(-2.117,1.25,.276)
 sizes[9]=b.pick[7]?[.24,3.22,1.59]:[.24,4.25,1.39]
 sizes[10]=[.24,1.39,1.39]
 const heights=sizes.map(([x,y,z],i)=>[1,2,3,4,8].includes(i)?z/2:y/2)
 heights[2]=.055;heights[0]=.633;heights[9]=heights[10]=.14
 const bench=[[1.04,3.12],[-1.22,1.4],[-3.95,1.82],[-2.3,1.65],[-1.22,2.08],[-2.81,-.93],[-4.59,-.93],null,[-1.98,1.65],[4.3,.73],[3.18,3.14]]
 const room=garage(scene,b,s)
 const hemi=new T.HemisphereLight(0xfff4e6,0xb6a492,.87)
 scene.add(hemi)
 const sun=new T.DirectionalLight(0xffe5c8,3.1)
 sun.position.set(-5,6,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:7,bottom:-7,near:.2,far:25})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012
 scene.add(sun)
 function light(color,power,x,y,z,r){
 const l=new T.PointLight(color,power,r,1.5);l.position.set(x,y,z);scene.add(l);return l
 }
 light(0xffe5cb,16,-4,1,1,9)
 light(0xffb16a,27,5.6,2,-2.6,10)
 light(0xfff1d9,5,.1,2,2.3,5)
 light(0xafcbff,4,3,.3,1.5,5)
 light(0xb6d7ff,3.4,-3.5,-.1,3.05,4.2)
 const power=light(0x41ffce,0,1,1,1.4,5)
 const driverHome=room.driver.position.clone()
 const angle=new T.Quaternion().setFromUnitVectors(V(1,0,0),V(-.32,.05,1).normalize())
 const tip=V(1.4,0,0).applyQuaternion(angle)
 const marker=el.parentElement.querySelector('#marker')
 const hint=el.parentElement.querySelector('#partHint')
 const names=bill(b).rows.map(row=>row.name)
 names[3]=names[8]='DDR5 · '+(b.pick[3]?32:16)+' GB'
 names[9]=b.pick[7]?'2 × 160 mm':'3 × 140 mm'
 names[10]='140 mm'
 const rush=ui.rush
 let walker
 const stage=()=>b.job??0
 let held=false,drag=false,down,loose,destination,source,travel,exploded=false,lastPaint=-Infinity,disposed=false
 const toWorld=p=>rigRoot.localToWorld(V(...p))
 function home(close=false){
 if(!rush&&!close){
 controls.target.set(-.18,-.36,.5)
 camera.position.set(-.18,6.25,13.65)
 controls.update()
 return
 }
 controls.target.set(close?.75:innerWidth<650?-.25:0,close?.05:-.2,close?0:.29)
 camera.position.set(close?-2.4:0,close?.37:3.57,close?8.89:12.35)
 controls.update()
 }
 function resize(){
 const w=el.clientWidth,h=el.clientHeight
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(3500000/(w*h))))
 camera.aspect=w/h
 camera.fov=walker?.active?(w<h?83:66):T.MathUtils.radToDeg(2*Math.atan(Math.max(.316,(rush?.421:.499)/camera.aspect)))
 if(ui.preview){
 camera.setViewOffset(w,h,w>740?-w*.135:0,w>740?0:h*.128,w,h)
 }
 camera.updateProjectionMatrix();renderer.setSize(w,h);renderer.shadowMap.needsUpdate=true
 }
 home()
 const observer=new ResizeObserver(resize);observer.observe(el);resize()
 const ghost=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0x5ef7eb,opacity:.28,transparent:true,depthWrite:false}))
 const outline=new T.LineSegments(new T.EdgesGeometry(ghost.geometry),new T.LineBasicMaterial({color:0x8ffff4,depthTest:false,transparent:true}))
 outline.renderOrder=5
 ghost.add(outline)
 rigRoot.add(ghost)
 const dots=[-.185,-.416].map(y=>{
 const m=new T.Group();screw(m,0,0,0,.053)
 m.position.set(-2.16,y,1.14);rigRoot.add(m);return m
 })
 function clearHint(){
 if(hint)hint.hidden=true
 canvas.style.cursor=''
 }
 function arrange(){
 clearHint()
 const n=stage(),slot=order[n],tool=n-tools
 held=false;drag=false;controls.enabled=true;ghost.visible=false;loose=null;travel=null
 for(const [i,g] of groups.entries()){
 rigRoot.add(g);g.visible=i===7||order.indexOf(i)<n
 g.rotation.set(0,0,0);g.position.set(0,0,0)
 if(exploded)g.position.set(...[[0,-.5,2],[-.5,1,1],[0,0,0],[1,0,1],[1,-.2,2],[0,0,1],[-1,1,3],[0,0,-1],[1.4,0,1],[1.5,0,0],[-1.5,0,0]][i])
 }
 bundle.visible=n>order.indexOf(5)&&!exploded
 for(const wire of wires)wire.visible=n>=complete-1&&!exploded
 room.pad.visible=n<tools;room.cradle.visible=n<tools
 room.driver.position.copy(driverHome)
 room.driver.rotation.set(0,.93,0)
 if(tool===1||tool===2){
 room.driver.position.copy(toWorld([-2.16,tool===1?-.185:-.416,1.14])).add(tip).add(V(0,0,.1))
 room.driver.quaternion.copy(angle)
 }
 room.lead.position.set(0,0,0)
 for(const wire of wires)wire.position.set(...port)
 if(tool===4){
 for(const wire of wires){wire.visible=true;wire.position.z=port[2]+.42}
 }
 room.lead.visible=tool<=3
 dots.forEach((m,i)=>m.visible=tool>1+i)
 for(const light of lights)light.visible=n===complete
 power.intensity=n===complete?8:0;room.monitor(n===complete)
 for(const i of order.slice(n)){
 const g=groups[i], [x,z]=bench[i]
 scene.add(g);g.visible=true
 g.rotation.set(i===0?-1.35:[1,2,3,4,8].includes(i)?-Math.PI/2:0,0,0)
 if(i>=9)g.rotation.set(-Math.PI/2,0,Math.PI/2,"ZXY")
 const center=V(x,-2.46+heights[i],z)
 g.position.copy(center).sub(V(...centers[i]).applyQuaternion(g.quaternion))
 if(i===slot)source=center
 }
 if(slot!==undefined){
 loose=groups[slot]
 destination=toWorld(centers[slot])
 ghost.position.set(...centers[slot])
 ghost.scale.set(...sizes[slot].map(n=>Math.max(n,.105)))
 }else{
 source=[driverHome,toWorld([-2.16,-.185,1.14]),toWorld([-2.16,-.416,1.14]),V(6,-2.15,.65),toWorld(port),toWorld([1.94,2.38,.82]),room.stand.localToWorld(V(0,-1.98,.41))][tool]
 }
 renderer.shadowMap.needsUpdate=true
 if(!rush&&!ui.preview)ui.hud(n,held,exploded)
 }
 arrange()
 if(!ui.preview&&!rush){
  walker=explore(scene,camera,canvas,ui,()=>{
   room.wings.visible=true
   controls.enabled=true
   resize();home();arrange()
  },resize)
  if(ui.entrance)leaveBench()
 }
 function leaveBench(){
  if(!walker||walker.active||travel)return
  down=null;exploded=false
  rigRoot.rotation.y=restYaw
  arrange();controls.enabled=false
  marker.hidden=true;room.wings.visible=false
  walker.enter()
 }
 function project(v){
 const p=v.clone().project(camera)
 return {x:(p.x+1)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2}
 }
 function hold(){
 if(exploded||rigRoot.rotation.y!==restYaw){
 rigRoot.rotation.y=restYaw;exploded=false;arrange()
 }
 held=true;room.cradle.visible=stage()<gpuStep;ghost.visible=true;renderer.shadowMap.needsUpdate=true
 loose.rotation.copy(rigRoot.rotation)
 clearHint()
 move(destination.clone().add(V(-2.25,.18,2.15)))
 ui.hud(stage(),true,false);ui.sound('lift')
 }
 function turn(){
 if(!held||travel)return
 const center=loose.localToWorld(V(...centers[order[stage()]]))
 loose.rotateZ(Math.PI/2)
 move(center)
 renderer.shadowMap.needsUpdate=true
 }
 function move(p){
 loose.position.copy(p).sub(V(...centers[order[stage()]]).applyQuaternion(loose.quaternion))
 }
 function advance(){
 b.job=stage()+1
 ui.sound(stage()===complete?'boot':'snap')
 arrange()
 }
 function act(){
 if(travel||disposed||rush)return
 if(exploded){exploded=false;arrange();return}
 if(stage()===complete)return ui.open('lab')
 if(!loose){
 if(stage()===complete-1)return advance()
 travel={tool:stage()-tools,start:performance.now(),origin:room.driver.quaternion.clone()}
 ui.sound('lift')
 return
 }
 if(!held)return hold()
 travel={from:loose.localToWorld(V(...centers[order[stage()]])),origin:loose.quaternion.clone(),start:performance.now()}
 ghost.visible=false
 }
 function hover(e){
 if(rush||held||travel||down||e.pointerType==='touch')return
 const obj=hit(e)
 if(!obj)return clearHint()
 const {slot,action}=obj.userData
 const label=(slot>=8||slot===3?labels[slot]:slots[slot])??{driver:'Screwdriver',cable:'16-pin power cable',lab:'Monitor'}[action]
 if(!label)return clearHint()
 const step=order.indexOf(slot)
 const help=exploded?'Click to inspect':obj===loose?'Click to pick up · Drag to fit':slot===7&&(stage()<tools||stage()>=complete-1)?'Drag to rotate · Click to inspect':
 step>=stage()?'Step '+(step+1)+' · Click to inspect':slot!=null?'Click to inspect':
 action==='lab'?'Open simulation':'Step '+(tools+(action==='driver'?1:4))
 hint.textContent=label+(names[slot]?' · '+names[slot]:'')+'\n'+help
 hint.hidden=false
 hint.style.left=Math.max(8,Math.min(e.clientX+18,canvas.clientWidth-hint.offsetWidth-8))+'px'
 hint.style.top=(e.clientY+hint.offsetHeight+28>canvas.clientHeight?e.clientY-hint.offsetHeight-12:e.clientY+15)+'px'
 canvas.style.cursor=slot===7?'grab':'pointer'
 }
 canvas.onpointerleave=clearHint
 function hit(e){
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/canvas.clientWidth*2-1,y:1-e.clientY/canvas.clientHeight*2},camera)
 let obj=ray.intersectObjects([...groups,room.driver,room.lead,room.stand].filter(g=>g.visible)).find(({object})=>{
 for(let p=object;p;p=p.parent)if(!p.visible)return false
 return true
 })?.object
 while(obj&&obj.userData.slot===undefined&&!obj.userData.action)obj=obj.parent
 return obj
 }
 function near(e,v,range){
 const p=project(v);return Math.hypot(e.clientX-p.x,e.clientY-p.y)<range
 }
 function press(e){
 if(walker?.active)return walker.press(e)
 if(e.button!==0||travel)return
 clearHint()
 down={x:e.clientX,y:e.clientY,hit:hit(e)}
 if(!rush&&!held&&!exploded&&down.hit===groups[7]&&(stage()<tools||stage()>=complete-1)){
 down.yaw=rigRoot.rotation.y
 controls.enabled=false
 canvas.setPointerCapture(e.pointerId)
 return
 }
 if(loose&&!exploded&&(down.hit===loose||(!held&&!down.hit&&near(e,source,14)))){
 if(!held)hold()
 controls.enabled=false;drag=true
 canvas.setPointerCapture(e.pointerId)
 }
 }
 canvas.addEventListener('pointerdown',press,true)
 canvas.onpointermove=e=>{
 if(walker?.active)return walker.move(e)
 if(down?.yaw!=null){
 rigRoot.rotation.y=down.yaw+(e.clientX-down.x)*.012
 if(stage()===complete-1)source=toWorld([1.94,2.38,.82])
 renderer.shadowMap.needsUpdate=true
 return
 }
 if(!drag||!held||travel)return hover(e)
 const p=V(e.clientX/canvas.clientWidth*2-1,1-e.clientY/canvas.clientHeight*2,.5).unproject(camera)
 move(camera.position.clone().addScaledVector(p.sub(camera.position).normalize(),camera.position.distanceTo(destination)*.78))
 }
 canvas.onpointerup=e=>{
 if(walker?.active)return walker.up(e)
 if(!down)return
 if(down.yaw!=null)controls.enabled=true
 const {hit:obj,x,y}=down;down=null
 const moved=Math.hypot(e.clientX-x,e.clientY-y)>6
 if(drag){
 drag=false;controls.enabled=true
 if(moved&&near(e,destination,Math.max(55,canvas.clientHeight*.13)))act()
 else if(moved){ui.toast('Align the part with the highlighted slot');arrange()}
 return
 }
 if(moved)return
 if(rush){ui.select(catalogSlot(obj?.userData.slot));return}
 const a=obj?.userData.action
 if(held&&near(e,destination,100))return act()
 if(held)return
 if((!obj||!loose)&&near(e,source,38)||a==='driver'&&stage()===tools||a==='cable'&&stage()===tools+3)return act()
 if(a==='lab')ui.open(a)
 else if(obj?.userData.slot!==undefined)ui.open('part'+catalogSlot(obj.userData.slot))
 else if(a)ui.toast('Follow the current objective first')
 }
 canvas.onpointercancel=()=>{if(walker?.active)return walker.stop();down=null;arrange()}
 function key(e){
 if(ui.preview||rush||document.querySelector('dialog').open)return
 if(walker?.active)return walker.key(e)
 if(e.type==='keyup')return
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(!e.repeat&&['KeyS','KeyW','KeyA','KeyD'].includes(e.code)&&!held&&!travel&&!drag){leaveBench();walker.key(e);return}
 if(e.repeat)return
 if(e.code==='KeyE')act()
 if(e.code==='KeyR'){if(held)turn();else{rigRoot.rotation.y=restYaw;home();exploded=false;arrange()}}
 if(e.code==='Escape')arrange()
 if(e.code==='KeyF')home(true)
 }
 const flush=()=>walker?.stop()
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',flush)
 let last=performance.now()
 function frame(t){
 const dt=Math.min(walker?.active ? .14 : .06,(t-last)/1000);last=t
 if(document.querySelector('dialog').open){flush();return}
 if(walker?.active){
  if(walker.update(dt)||renderer.shadowMap.needsUpdate||t-lastPaint>500||stage()===complete&&t-lastPaint>55){
   if(stage()===complete){rotor.rotation.y=t*.008;for(const fan of fans)fan.rotation.z=t*.004}
   lastPaint=t;pass.render()
  }
  return
 }
 const changed=controls.update()
 const interval=stage()===complete?30:held?45:500
 if(!changed&&!travel&&!drag&&!renderer.shadowMap.needsUpdate&&t-lastPaint<interval)return
 lastPaint=t
 if(travel){
 const k=Math.min(1,Math.max(0,(t-travel.start)/430))
 const ease=k*k*(3-2*k)
 switch(travel.tool){
 case 0:
 room.driver.position.lerpVectors(driverHome,toWorld([-2.16,-.185,1.14]).add(tip),ease)
 room.driver.position.y+=Math.sin(k*Math.PI)*1.2
 room.driver.quaternion.slerpQuaternions(travel.origin,angle,ease)
 break
 case 1:case 2:
 room.driver.quaternion.copy(angle);room.driver.rotateX(k*Math.PI*4)
 room.driver.position.copy(source).add(tip).add(V(0,0,.1*(1-k)))
 break
 case 3:
 room.lead.position.set(-3*ease,1.6*ease,.7*ease)
 break
 case 4:
 for(const wire of wires)wire.position.z=port[2]+.42*(1-ease)
 break
 default:
 loose.quaternion.slerpQuaternions(travel.origin,rigRoot.quaternion,ease)
 move(V().lerpVectors(travel.from,destination,ease))
 }
 if(k===1)advance()
 }
 if(rush){
 const broken=rush.phase==='diagnose'||rush.phase==='fix'
 const unplugged=broken&&rush.fault===0
 const ram=broken&&rush.fault===3
 const service=rush.phase==='fix'&&rush.fault!==6
 const speed=service?0:broken&&rush.fault===6?rush.fan/75:1
 for(const fan of fans)fan.rotation.z+=dt*4*speed
 if(!service&&!unplugged)rotor.rotation.y+=dt*7
 power.intensity=service?0:broken?3:7
 power.color.setHex(broken?0xff4a1e:0x41ffce)
 modules.forEach((m,i)=>{
 m.visible=!ram||rush.phase==='diagnose'||rush.slots.includes(i?'B2':'A2')
 m.position.z=centers[3][2]+(ram&&i?.129:0)
 })
 const plug=wires[0]
 plug.position.set(...port)
 if(unplugged){
 plug.position.add(V(.94,-.455,.27))
 if(rush.pointer){
 const end=V(rush.pointer.x/canvas.clientWidth*2-1,1-rush.pointer.y/canvas.clientHeight*2,.5).unproject(camera)
 const point=camera.position.clone().addScaledVector(end.sub(camera.position).normalize(),camera.position.distanceTo(toWorld(port))*.94)
 plug.position.copy(rigRoot.worldToLocal(point))
 }
 }
 plug.userData.flex()
 const tag=rush.phase+':'+rush.fault+':'+rush.stage+':'+rush.fan
 if(tag!==rush.tag){
 rush.tag=tag
 room.monitor(!broken||rush.fault===6,service?'SERVICE  /  AC OFF':ram?'POST  /  16 GB':unplugged?'NO SIGNAL   /   DP 1':broken?'FAN TEST':'',rush.readout||s)
 if(!rush.readout)renderer.shadowMap.needsUpdate=true
 }
 const anchors={gpu:port,feed:plug.position.toArray(),eps:[-1.63,1.937,-.416],atx:[.245,1.2,-.474]}
 ;['A1','A2','B1','B2'].forEach((key,i)=>anchors[key]=[-.287+i*.114,1.064,-.691])
 ui.anchors(Object.fromEntries(Object.entries(anchors).map(([k,v])=>[k,project(toWorld(v))])))
 pass.render();return
 }
 if(stage()===complete){rotor.rotation.y=t*.008;for(const fan of fans)fan.rotation.z=t*.004}
 for(const l of lights)if(l.isSprite)l.material.opacity=.21+.05*Math.sin(t*.002)
 ghost.material.opacity=.28+.12*Math.sin(t*.006)
 wires[0].userData.flex()
 if(ui.preview){pass.render();return}
 marker.hidden=!!travel||exploded
 const pos=project(held?destination:source)
 const mx=marker.offsetWidth/2+10
 marker.style.left=T.MathUtils.clamp(pos.x,mx,canvas.clientWidth-mx)+'px'
 marker.style.top=T.MathUtils.clamp(pos.y,canvas.clientHeight<600?120:140,canvas.clientHeight-95)+'px'
 pass.render()
 }
 renderer.setAnimationLoop(frame)
 function view(mode){
 const narrow=canvas.clientWidth/canvas.clientHeight<1
 controls.enabled=mode==='diagnose'
 if(mode==='diagnose')home()
 else if(mode==='ram'){
 controls.target.copy(toWorld([.024,1,-.55]))
 camera.position.copy(toWorld([.18,1.15,narrow?1.8:2.18]))
 }else if(mode==='intro'){
 controls.target.set(narrow?.47:-.43,.04,0)
 camera.position.set(.78,2.14,narrow?10.6:10.45)
 }else{
 controls.target.copy(toWorld([-.596,.451,-.1]))
 camera.position.copy(toWorld([-.396,.814,narrow?5.9:6.65]))
 }
 controls.minDistance=mode==='ram'?1.6:4
 controls.update()
 renderer.shadowMap.needsUpdate=true
 }
 return {act,turn,leaveBench,home(close){
 if(!rush&&rigRoot.rotation.y!==restYaw){rigRoot.rotation.y=restYaw;arrange()}
 home(close)
 },view,inspect:(host,i)=>inspect(host,b,i,groups[i]),explode(){exploded=!exploded;home();arrange()},reset(n){b.job=n;exploded=false;home();arrange()},dispose(){
 disposed=true;walker?.dispose();renderer.setAnimationLoop(null);observer.disconnect();controls.dispose()
 window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',flush)
 scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})
 pass.dispose();lightMap.dispose();sun.shadow.dispose();renderer.dispose();canvas.remove()
 }}
}
