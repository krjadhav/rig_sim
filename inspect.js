import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {layout} from './dimensions'
import {annotations} from './annotations'

// Use the actual bench geometry. Only the inspection camera, frame and
// environment are local to this view. Do not dispose shared part geometry.
export function inspect(host,b,i,source){
 const {sizes,centers}=layout(b)
 const scene=new T.Scene()
 const size=new T.Vector3(...sizes[i])
 const center=new T.Vector3(...centers[i])
 const copy=source.clone()
 copy.visible=true
 copy.rotation.set(0,0,0)
 if(i===3){
 center.x-=.114
 }
 if(i===0)copy.children[2].visible=false
 if(i===2)copy.children[0].children.find(o=>o.isGroup).visible=false
 copy.position.copy(center).negate()
 scene.add(copy)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 host.prepend(renderer.domElement)
 const diagonal=size.length()
 const camera=new T.PerspectiveCamera(34,1,.001,75)
 if(i===0)camera.up.set(0,0,1)
 const frame=new T.Box3Helper(new T.Box3(size.clone().multiplyScalar(-.5),size.clone().multiplyScalar(.5)),0xff9944)
 frame.material.transparent=true;frame.material.opacity=.59
 scene.add(frame)
 const controls=new OrbitControls(camera,renderer.domElement)
 controls.enablePan=false
 controls.minDistance=diagonal*.33;controls.maxDistance=diagonal*4
 scene.add(new T.HemisphereLight(0xfff7e9,0xe4edff,2.9))
 for(const [x,y,z] of [[-2,-4,3],[2,4,-2],[-4,3,4]]){
 const light=new T.DirectionalLight(0xfff3e3,2.25)
 light.position.set(x,y,z);scene.add(light)
 }
 const labels=annotations(host,camera)
 labels.show(copy,i)
 function paint(){renderer.render(scene,camera);labels.update()}
 function reset(){
 camera.position.set(...(i===0?[-.84,-1.25,.73]:[.51,.27,1])).setLength(diagonal*(i===0?1.54:1.89)/Math.min(1,camera.aspect))
 controls.update();paint()
 }
 function resize(){
 const w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);reset()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host)
 host.querySelector('.bounds').onclick=e=>{
 frame.visible=!frame.visible;e.currentTarget.textContent=frame.visible?'Hide outline':'Show outline';paint()
 }
 host.querySelector('.recenter').onclick=reset
 controls.addEventListener('change',paint)
 resize()
 return ()=>{
 labels.dispose();observer.disconnect();controls.dispose();frame.dispose()
 renderer.dispose();renderer.forceContextLoss()
 }
}
