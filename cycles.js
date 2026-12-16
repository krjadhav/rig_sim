import * as T from 'three'
import {batch,cylinder,cable} from './hardware'
import {block} from './garage'

const tire=0x181a21,alloy=0x9ba1ad,black=0x26282c
function rod(p,color,start,end,r){
 const a=new T.Vector3(...start),b=new T.Vector3(...end)
 const mesh=cylinder(p,color,...a.clone().lerp(b,.5).toArray(),r,a.distanceTo(b),'y',8)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
}
function hoop(parent,x,y,z,r,thickness,color){
 const mesh=new T.Mesh(new T.TorusGeometry(r,thickness,8,64),new T.MeshStandardMaterial({color,roughness:.6,metalness:.16}))
 mesh.position.set(x,y,z)
 parent.add(mesh)
}
function wheel(b,x){
 hoop(b,x,0,0,3.23,.24,tire)
 hoop(b,x,0,0,3.01,.14,black)
 hoop(b,x,0,0,3.14,.038,0xb99465)
 cylinder(b,alloy,x,0,0,.18,1.12)
 for(let i=0;i<28;i++){
  const theta=i*Math.PI/14
  rod(b,alloy,[x,0,i%2?.39:-.39],[x+3*Math.sin(theta),3*Math.cos(theta),0],.017)
 }
 hoop(b,x,0,.39,.76,.069,alloy)
 for(let i=0;i<6;i++){
  const theta=i*Math.PI/3
  rod(b,alloy,[x,0,.39],[x+.76*Math.sin(theta),.76*Math.cos(theta),.39],.039)
 }
}
export function cycle(p,x,y,z,color,reverse=false){
 const b=new T.Group()
 p.add(b);b.position.set(x,y,z);b.scale.setScalar(.88)
 if(reverse)b.rotation.y=Math.PI
 wheel(b,-5);wheel(b,5)
 for(const side of [-1,1]){
  const rear=[-5,0,side*.54],tip=[5,0,side*.54]
  rod(b,color,rear,[-1.93,4.25,0],.11)
  rod(b,color,rear,[-.76,-.21,side*.15],.117)
  rod(b,black,tip,[3.9,2.67,side*.47],.176)
  rod(b,alloy,[3.9,2.67,side*.47],[3.65,3.7,side*.47],.123)
  rod(b,black,[3.65,3.7,side*.47],[3.56,3.88,0],.17)
  rod(b,black,[-.76,-.21,side*.56],[-.76+side*1.5,-.21+side*.62,side*.56],.128)
  block(b,black,-.76+side*1.5,-.21+side*.62,side*.89,.81,.12,.84)
 }
 cylinder(b,black,-.76,-.21,0,.27,1.34)
 hoop(b,-.76,-.21,.46,.81,.086,black)
 cylinder(b,alloy,-5,0,.48,.52,.27)
 for(const side of [-1,1])rod(b,black,[-5,side*.51,.5],[-.76,side*.8-.21,.5],.052)
 rod(b,color,[-.76,-.21,0],[-2.02,4.57,0],.173)
 rod(b,color,[-1.95,4.34,0],[3.26,5,0],.166)
 rod(b,color,[-.76,-.21,0],[3.59,3.91,0],.275)
 rod(b,color,[3.61,3.83,0],[3.22,5.04,0],.25)
 rod(b,black,[-2.02,4.5,0],[-2.38,5.92,0],.133)
 block(b,black,-2.23,5.91,0,2.31,.36,1.03,.18)
 rod(b,black,[3.29,4.99,0],[3.09,5.61,0],.16)
 rod(b,black,[3.09,5.61,0],[3.84,5.83,0],.15)
 rod(b,black,[3.84,5.83,-2.52],[3.84,5.83,2.52],.123)
 for(const side of [-1,1]){
  rod(b,tire,[3.84,5.83,side*1.62],[3.84,5.83,side*2.67],.19)
  cable(b,[[3.84,5.83,side*1.62],[4.72,4.65,side*.78],[3.71,4.13,side*.46],[3.55,3.68,side*.38]],.034)
 }
 batch(b)
}
export function plant(p,x,y,z,size){
 const pot=new T.Group()
 p.add(pot);pot.position.set(x,y,z);pot.scale.setScalar(size)
 cylinder(pot,0xdbcdbc,0,.76,0,1.16,1.52,'y')
 cylinder(pot,0x463a32,0,1.53,0,1.08,.04,'y')
 for(let i=0;i<34;i++){
  const a=i*2.4,r=1.2+(i%5)*.22,h=3.2+(i%7)*.46
  const tip=[r*Math.sin(a),h,r*Math.cos(a)]
  rod(pot,0x475725,[0,1.53,0],tip,.032)
  const leaf=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:[0x3d6623,0x698929,0x284622][i%3]}))
  leaf.scale.set(.39,.087,.91)
  leaf.rotation.set(.37*Math.cos(i),a,.25,'YXZ')
  leaf.position.set(...tip)
  pot.add(leaf)
 }
 batch(pot)
}
