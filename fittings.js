import * as T from 'three'
import {block} from './garage'
import {cylinder,cable,screw,batch} from './hardware'

// Connector bodies follow the cursor. A flexible lead stays anchored at the
// cable pass-through while the player aligns the keyed plug.
export function fittings(root,groups,sizes,centers,port){
 const holes=[[-1.897,1.924,-.779],[-1.897,-.932,-.779],[-2.16,-.185,1.14],[-2.16,-.416,1.14]]
 function part(id,size,center){
  const g=new T.Group()
  root.add(g);groups[id]=g;g.userData.slot=id;sizes[id]=size;centers[id]=center
  return g
 }
 holes.forEach((p,i)=>{
  const g=part(11+i,[.16,.16,.26],p)
  screw(g,...p,.08)
  cylinder(g,0xafb6b8,p[0],p[1],p[2]-.09,.039,.18)
  for(let j=0;j<5;j++)cylinder(g,0x74787b,p[0],p[1],p[2]-.04-j*.03,.045,.018)
  batch(g)
 })
 const routes=[]
 ;[[.245,1.2,-.474],[-1.63,1.937,-.416],port].forEach((p,i)=>{
  const w=[.55,.235,.26][i]
  const g=part(i+15,[w,.16,.27],p)
  const shell=new T.Group();g.add(shell);shell.position.set(...p)
  if(!i)shell.rotation.z=Math.PI/2
  block(shell,0x272830,0,0,.08,w,.14,.23,.014)
  block(shell,0xf7ae41,0,.08,.104,.108,.031,.12)
  for(let j=0;j<[12,4,6][i];j++)block(shell,0x8c795b,-w/2+.023+j*.044,0,-.057,.025,.085,.068)
  const anchor=new T.Vector3(...[[1.04,1.05,-.91],[-1.12,2.14,-.91],[.69,-1.18,-.92]][i])
  const route=new T.Group();root.add(route)
  const strands=[]
  for(let k=-2;k<=2;k++){
   const m=cable(route,[[0,0,0],[0,0,.12],[0,0,.25]],.023,k===-2?0x676778:0x17191d)
   m.frustumCulled=false;strands.push(m)
  }
  routes.push({route,update(){
   const start=root.worldToLocal(g.localToWorld(new T.Vector3(...p).add(new T.Vector3(0,0,.18))))
   const a=start.clone().add(new T.Vector3(0,0,.55))
   const b=anchor.clone().add(new T.Vector3(0,0,1.14))
   for(const [index,m] of strands.entries()){
    const offset=new T.Vector3(i?(index-2)*.046:0,i?0:(index-2)*.046,0)
    const path=new T.CubicBezierCurve3(...[start,a,b,anchor].map(v=>v.clone().add(offset)))
    const geo=new T.TubeGeometry(path,24,.023,6,false)
    m.geometry.dispose();m.geometry=geo
   }
  }})
 })
 return routes
}
