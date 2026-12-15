import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {steps} from './guide'
export function start(el,b,explode,select,stage=10){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,100)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const canvas=renderer.domElement
 el.append(canvas)
 const controls=new OrbitControls(camera,canvas)
 camera.position.set(5,2.5,12)
 controls.enablePan=false
 controls.minDistance=5;controls.maxDistance=30
 controls.update()
 const light=(x,y,z,color,power)=>{
 const sun=new T.DirectionalLight(color,power)
 sun.position.set(x,y,z);scene.add(sun)
 }
 scene.add(new T.HemisphereLight(0xcde4ff,0x67637f,2))
 light(2,5,5,0xffffff,2.5);light(-4,1,-2,0xff6824,5);light(4,-1,2,0x779aff,2)
 const groups=b.pick.map((_,idx)=>{
 const group=new T.Group();group.userData.slot=idx;scene.add(group)
 group.visible=idx===7||steps.slice(0,stage).some(s=>s[0]===idx)
 if(explode)group.position.set(...[[0,-1,2],[-.5,1,1],[0,0,0],[1.5,.5,1],[2,-.5,2],[0,-1,0],[-1,1,3],[0,0,-2]][idx])
 return group
 })
 const dark=0x202328,edge=0x464b51,black=0x101217,gold=0xeaa551
 const materials=new Map(),cube=new T.BoxGeometry(),fans=[]
 function mesh(i,geo,c,x,y,z){
 if(!materials.has(c))materials.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.45}))
 const m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);groups[i].add(m);return m
 }
 function box(i,c,x,y,z,w,h,d){
 const m=mesh(i,cube,c,x,y,z);m.scale.set(w,h,d);return m
 }
 function fan(i,x,y,z,r,lit){
 const pivot=new T.Group();groups[i].add(pivot);pivot.position.set(x,y,z);pivot.rotation.y=Math.PI/2
 const rotor=new T.Group();pivot.add(rotor);fans.push(rotor)
 const ring=mesh(i,new T.TorusGeometry(r,.035,10,48),lit?'#dbedff':edge,0,0,0);pivot.add(ring)
 const hub=mesh(i,new T.CylinderGeometry(.25*r,.25*r,.1,24),edge,0,0,0);hub.rotation.x=Math.PI/2;rotor.add(hub)
 for(let j=0;j<9;j++){
 const angle=j*Math.PI*2/9
 const blade=mesh(i,new T.SphereGeometry(1,16,10),dark,.55*r*Math.cos(angle),.55*r*Math.sin(angle),0)
 blade.scale.set(.43*r,.165*r,.045);blade.rotation.z=angle+.34;rotor.add(blade)
 }
 }
 // Open chassis, standoffs and front grille
 for(const y of [-2.25,2.25])box(7,dark,0,y,0,4.6,.12,2.25)
 for(const x of [-2.22,2.22])for(const z of [-1.05,1.05])box(7,dark,x,0,z,.14,4.5,.14)
 box(7,black,0,0,-1.07,4.5,4.5,.1)
 for(let j=0;j<36;j++)box(7,dark,2.29,0,-1+j*.057,.012,4.48,.009)
 for(let j=0;j<24;j++)box(7,edge,-2+j*.17,2.32,0,.09,.012,1.7)
 for(const x of [-1.9,1.9])box(7,black,x,-2.39,0,.38,.17,1.95)
 for(let j=0;j<3-b.pick[7];j++)fan(7,2.15,b.pick[7]?1.17-j*1.72:1.45-j*1.44,0,b.pick[7]?.8:.66,true)
 fan(7,-2.14,1.25,0,.64,true)
 box(2,0x171d22,-.59,.39,-.88,3,3.32,.1)
 for(let j=0;j<70;j++){
 const x=-1.98+(j*31%70)*.04
 box(2,b.pick[2]?0x737571:edge,x,.39,-.824,.008,3.1,.006)
 }
 for(let j=0;j<14;j++)box(2,edge,-1.9+j*.13,1.83,-.71,.085,.23,.24)
 for(let j=0;j<4;j++)box(2,black,.15+j*.14,1,-.74,.09,1.46,.17)
 for(let j=0;j<3;j++)box(2,edge,-.92,-.32-j*.42,-.76,1.84,.09,.14)
 box(2,dark,-1.78,1.17,-.6,.52,1.58,.47)
 box(1,0xcacaca,-.77,1,-.67,.62,.62,.18)
 for(let j=0;j<2;j++){
 const x=.29+j*.28
 box(3,dark,x,1,-.47,.09,1.41,.58)
 box(3,b.pick[3]?'#ffa05a':'#effaff',x,1,-.16,.064,1.36,.042)
 }
 box(4,black,-.65,.03,-.69,1.12,.24,.12)
 box(4,gold,-1.18,.03,-.62,.05,.2,.02)
 box(4,b.pick[4]?0xcc3322:edge,-.48,.03,-.62,.41,.11,.02)
 for(let j=0;j<2-b.pick[6];j++){
 const x=-1.17+j*.72
 box(6,dark,x,1,.04,.5,1.22,1.25)
 for(let k=0;k<32;k++)box(6,edge,x,.43+k*.036,.05,.54,.012,1.26)
 fan(6,x+.32,1,.05,.57,false)
 for(let k=0;k<5;k++)box(6,edge,x,1.48-k*.24,.69,.1,.09,.05)
 }
 box(5,black,-1.23,-1.78,0,1.95,.8,2)
 for(let j=0;j<24;j++)box(5,dark,-2+j*.07,-1.78,1.01,.04,.68,.01)
 box(5,edge,-1.25,-1.78,1.03,1.03,.41,.03)
 box(0,black,-.53,-.53,-.03,3.25,.52,1.5)
 for(const y of [-.75,-.31])box(0,gold,-.53,y,.73,3.24,.025,.02)
 for(let j=0;j<17;j++)box(0,edge,-2+j*.046,-.53,.73,.02,.38,.025)
 function label(i,t,x,y,z,w){
 const surface=document.createElement('canvas');surface.width=512;surface.height=96
 const ctx=surface.getContext('2d');ctx.font='bold 64px Arial';ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(t,256,72)
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(surface),transparent:true})
 const m=new T.Mesh(new T.PlaneGeometry(w,w*.1875),mat);groups[i].add(m);m.position.set(x,y,z)
 }
 label(0,'RTX PRO 4500',-.29,-.53,.75,1.65)
 label(5,b.pick[5]?'850 W':'750 W',-1.25,-1.78,1.06,1)
 if(!explode)for(let j=0;j<7;j++){
 const x=.5+j*.051
 const curve=new T.CatmullRomCurve3([new T.Vector3(x,-.48,.74),new T.Vector3(x,-.65,.99),new T.Vector3(x,-1.16,.91),new T.Vector3(x,-1.5,-.64)])
 mesh(0,new T.TubeGeometry(curve,20,.024,6,false),dark,0,0,0)
 }
 function resize(){
 const w=el.clientWidth,h=el.clientHeight
 renderer.setSize(w,h);camera.aspect=w/h
 camera.fov=2*Math.atan(Math.max(3.9,6.65/camera.aspect,innerWidth<=910?3.75/camera.aspect:0)/(innerWidth<=910?22:13))*180/Math.PI
 if(innerWidth<=910)camera.fov=2*Math.atan(Math.max(4.1,3.7/camera.aspect)/13)*180/Math.PI
 if(explode)camera.fov*=1.46
 camera.updateProjectionMatrix()
 }
 const observer=new ResizeObserver(resize);observer.observe(el);resize()
 let down
 canvas.onpointerdown=e=>down=[e.clientX,e.clientY]
 canvas.onclick=e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.offsetX/el.clientWidth*2-1,y:1-e.offsetY/el.clientHeight*2},camera)
 let hit=ray.intersectObjects(groups.filter(g=>g.visible))[0]?.object
 while(hit&&hit.userData.slot===undefined)hit=hit.parent
 if(hit)select(hit.userData.slot)
 }
 renderer.setAnimationLoop(t=>{
 if(stage>=9)for(const f of fans)f.rotation.z=t*.003
 controls.update();renderer.render(scene,camera)
 })
 return {zoom(k){camera.position.setLength(T.MathUtils.clamp(camera.position.length()/k,5,30))},dispose(){
 renderer.setAnimationLoop(null);observer.disconnect();controls.dispose()
 scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})
 renderer.dispose();canvas.remove()
 }}
}
