import * as T from 'three'
import {block,texture,panel,glow} from './garage'
import {batch} from './hardware'
import {stations,supplies,labels,kind,stationFor} from './assembly'
const V=(...p)=>new T.Vector3(...p)
function sign(g,text,x,y,z,width,h,color='#e9f6ff'){
 const map=texture(768,144,c=>{
  c.fillStyle=color;c.font='bold 100px Arial';c.textAlign='center';c.fillText(text,384,107,730)
 })
 return panel(g,map,x,y,z,width,h)
}
function cabinet(root,s,n){
 const g=new T.Group();root.add(g);g.position.set(s.x,0,s.z)
 const accent=['#61ffe1','#a490ff','#68d5ff','#ffae64'][n]
 const glowMat=new T.MeshBasicMaterial({color:accent})
 const steel=0x282e36
 block(g,steel,0,-6.1,0,11,7.5,4.8,.12)
 for(const x of [-2.67,2.67])for(let j=0;j<5;j++){
  const y=-3.35-j*1.34
  block(g,0x42474d,x,y,2.45,5.24,1.25,.17,.06)
  block(g,0x191e22,x,y+.32,2.55,4.94,.29,.12)
  block(g,0xafb2ad,x,y+.47,2.64,4.96,.07,.09)
 }
 block(g,glowMat,0,-9.66,2.41,10.96,.13,.12)
 block(g,0xbf8757,0,-2.24,0,11.28,.34,5.07,.06)
 block(g,steel,0,2,-1.95,11.1,8.38,.35,.09)
 block(g,0x13181b,0,5.14,-1.67,10.86,1.62,.24)
 sign(g,'0'+(n+1)+'   /   '+s.name.toUpperCase(),0,5.12,-1.52,9.3,.98,accent)
 block(g,glowMat,0,4.21,-1.58,10.84,.07,.07)
 const strip=glow(g,accent,0,4.12,-1.42,1.54,.21);strip.scale.x=14
 for(let i=0;i<6;i++){
  const x=(i-2.5)*1.76
  block(g,[0x272934,0x293746,0x1d2529][i%3],x,-1.26,.8,1.6,1.57,2.2,.05)
  block(g,glowMat,x,-.78,1.91,1.21,.038,.022)
  sign(g,['DDR5','AM5','NVMe','ATX','PCIe','M.2'][i],x,-1.28,1.92,1.23,.33)
 }
 batch(g)
 return g
}
export function stock(root,kit){
 const {build,groups,centers,sizes,grip,save}=kit
 const cells=[],frames=[]
 for(const [n,s] of stations.entries()){
  const cabinetRoot=cabinet(root,s,n)
  const w=10.7/s.slots.length
  for(const [index,id] of s.slots.entries()){
   const x=w*(index-(s.slots.length-1)/2)
   const cell=new T.Group();cell.position.set(x,1.91,-.75);cabinetRoot.add(cell)
   const backing=block(cell,0x14171c,0,0,-.68,w-.16,4.05,.17,.06)
   const sample=groups[id].clone()
   cell.add(sample);sample.visible=true
   sample.rotation.set(0,id===9||id===10?-Math.PI/2:0,0)
   if(id===0)sample.rotation.x=1.25
   const scale=Math.min((w-.4)/Math.max(...sizes[id]),2.64/Math.max(...sizes[id]),3.5)
   sample.scale.setScalar(scale)
   sample.position.copy(V(...centers[id]).applyQuaternion(sample.quaternion).multiplyScalar(-scale))
   sample.position.y+=.25
   if(id===11){
    sample.position.x=-.6
    for(const j of [0,1,2]){
     const bit=sample.clone();bit.position.x+=.4*(j+1);cell.add(bit)
    }
   }
   const text=sign(cell,labels[id],0,-1.52,.6,w-.38,.46)
   const frame=new T.LineSegments(new T.EdgesGeometry(backing.geometry),new T.LineBasicMaterial({color:0x61ffe1}))
   frame.position.copy(backing.position);cell.add(frame)
   const glass=new T.Mesh(new T.BoxGeometry(w-.12,4.1,1.9),new T.MeshBasicMaterial({visible:false}))
   glass.userData.part=id
   cell.add(glass);cells.push(glass)
   frames.push({frame,backing,sample,text,id,cell})
  }
 }
 const pointer=document.querySelector('#fetchPart')
 let holding=null
 const next=()=>supplies[build.collected]
 function refresh(){
  for(const [i,f] of frames.entries()){
   f.cell.visible=i>=build.collected
   f.frame.visible=f.id===next()
   f.backing.material.color.setHex(f.frame.visible?0x146159:0x14171c)
   f.text.material.color.setHex(f.frame.visible?0x7bffdf:0xc7d3e0)
  }
  save()
 }
 function hit(ray,pos){
  const item=ray.intersectObjects(cells,false).find(h=>h.object.parent.visible)?.object
  if(!item)return
  const id=item.userData.part,s=stationFor(id)
  if(pos.z<s.z)return
  return {id,near:Math.hypot(pos.x-s.x,pos.z-s.z)<12}
 }
 function take(id){
  if(id!==next())return false
  const clone=frames[build.collected].sample.clone()
  holding=clone;root.add(clone)
  clone.scale.setScalar(1)
  kit.notes.show(clone,id)
  grip.show(clone,centers[id],sizes[id],kind(id))
  frames[build.collected].cell.visible=false
  return true
 }
 function pack(cancel=false){
  if(!holding)return
  kit.notes.hide();grip.hide();root.remove(holding);holding=null
  if(!cancel)build.collected++
  refresh()
 }
 function update(camera,pos){
  pointer.hidden=true
  if(holding){
   const id=next()
   holding.quaternion.copy(camera.quaternion)
   if(id===9||id===10)holding.rotateY(-Math.PI/2)
   if(id===0)holding.rotateX(1.25)
   // Keep the inspection pose in front of the shelf, even in portrait.
   const distance=Math.max(2.1,Math.max(...sizes[id])*1.27/Math.min(1,camera.aspect))
   const d=Math.min(2.4,distance)
   holding.scale.setScalar(d/distance)
   holding.position.copy(camera.localToWorld(V(0,-.045*d,-d))).sub(V(...centers[id]).multiplyScalar(d/distance).applyQuaternion(holding.quaternion))
   kit.notes.update()
   return
  }
  if(next()===undefined)return
  const f=frames[build.collected],s=stationFor(next())
  const p=f.cell.localToWorld(V(0,0,.1)).project(camera)
  if(p.z<-1||p.z>1||pos.z<s.z||Math.abs(p.x)>.93||Math.abs(p.y)>.92)return
  pointer.hidden=false
  pointer.style.left=(p.x+1)*50+'%'
  pointer.style.top=(1-p.y)*50+'%'
 }
 refresh()
 return {hit,take,pack,update,next,get holding(){return !!holding}}
}
