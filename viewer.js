import * as T from 'three'
import {batch,board,chassis,fan,loom,heatsink,supply,screw} from './hardware'
import {block,texture,panel} from './garage'
import {blackwell} from './blackwell'
import {layout} from './dimensions'

// Normalize rigid component geometry once, leaving the installation group
// free for pickup, exploded views and repair animations.
function fit(obj,center,size,bounds=new T.Box3().setFromObject(obj,true)){
 const span=bounds.getSize(new T.Vector3())
 const mid=bounds.getCenter(new T.Vector3())
 obj.scale.set(...size).divide(span)
 obj.position.set(...center).sub(mid.multiply(obj.scale))
}
function print(parent,str,x,y,z,width){
 const map=texture(512,96,c=>{
 c.font='bold 64px Arial';c.fillStyle='white';c.textAlign='center';c.fillText(str,256,72,500)
 })
 return panel(parent,map,x,y,z,width,width*.1875)
}
export function rig(scene,b){
 const lights=[],fans=[],modules=[]
 const {centers,sizes}=layout(b)
 const groups=Array.from({length:11},(_,idx)=>{
 const group=new T.Group();group.userData.slot=idx;scene.add(group)
 return group
 })
 const bodies=groups.map(g=>{const body=new T.Group();g.add(body);return body})
 const {wires,port,rotor}=blackwell(groups[0],centers[0],sizes[0])
 const tower=bodies[7],variant=b.pick[7]
 chassis(tower,variant)
 const frame=new T.Box3().setFromObject(tower,true)
 for(let j=0;j<3-variant;j++){
 fan(bodies[9],2.115,variant?.909-j*1.625:1.426-j*1.424,0,variant?.752:.654,!variant,fans,lights)
 }
 fan(bodies[10],-2.117,1.25,.276,.653,false,fans,lights)
 // PSU tunnel with ventilation above the drive cage.
 block(tower,0x202124,.807,-1.739,1.046,2.708,.897,.081,.027)
 block(tower,0x202124,-1.364,-1.358,1.046,1.659,.145,.081,.017)
 block(tower,0x202124,-1.364,-2.101,1.046,1.659,.166,.081,.017)
 block(tower,0x242529,.201,-1.275,.003,3.918,.037,2.099)
 for(let i=0;i<27;i++)block(tower,0x090a0b,.24+i*.064,-1.253,.091,.033,.009,1.42)
 print(tower,variant?'LIAN LI':'MONTECH',1.539,-1.937,1.092,.743)
 fit(tower,centers[7],sizes[7],frame)
 for(const i of [9,10]){
 bodies[i].scale.copy(tower.scale)
 bodies[i].position.copy(tower.position)
 }
 board(bodies[2],b.pick[2])
 const bundle=new T.Group();bodies[2].add(bundle);loom(bundle);batch(bundle)
 // Size the PCB substrate independently of IO, cable and socket protrusions.
 fit(bodies[2],centers[2],[...sizes[2].slice(0,2),.10],new T.Box3(new T.Vector3(-2.09,-1.27,-.893),new T.Vector3(.91,2.05,-.793)))
 const cpu=bodies[1]
 block(cpu,0x22473c,0,0,-.014,.4,.4,.017)
 block(cpu,0xb5b5b0,0,0,.008,.339,.343,.028,.009)
 print(cpu,'RYZEN',0,0,.023,.273)
 fit(cpu,centers[1],sizes[1])
 for(const offset of [-.114,.114]){
 const stick=new T.Group();bodies[offset<0?3:8].add(stick);modules.push(stick)
 const [w,h,d]=sizes[3]
 block(stick,0x212226,0,0,0,w,h,d,.011)
 for(let k=0;k<22;k++)block(stick,0x454548,0,-.611+.058*k,d/2-.007,w-.003,.013,.014)
 print(stick,'CORSAIR',0,0,d/2+.001,.291).rotation.z=Math.PI/2
 stick.position.set(...centers[3]);stick.position.x+=offset
 batch(stick)
 }
 const drive=bodies[4]
 block(drive,0x141414,0,0,0,.8,.22,.018)
 block(drive,0xa82819,.233,0,.011,.133,.078,.003)
 print(drive,'990 PRO',-.089,0,.012,.345)
 fit(drive,centers[4],sizes[4])
 screw(bodies[2],-1.086,.03,-.739,.033)
 heatsink(bodies[6],b.pick[6],fans,lights)
 fit(bodies[6],centers[6],sizes[6])
 supply(bodies[5],b.pick[5])
 fit(bodies[5],centers[5],sizes[5],new T.Box3(new T.Vector3(-2.205,-2.18,-1),new T.Vector3(-.255,-1.38,1)))
 for(const body of bodies)batch(body)
 return {groups,fans,lights,wires,bundle,modules,port,rotor}
}
