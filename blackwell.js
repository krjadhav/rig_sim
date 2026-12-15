import * as T from 'three'
import {block,panel,texture} from './garage'
import {batch,cable,cylinder,screw} from './hardware'

// Workstation Edition. Port and blower positions inferred from PNY's product views.
// The slot-side face points down after installation. +X runs from bracket to nose.
export function blackwell(parent,center,size){
 const [L,H,W]=size
 const body=new T.Group()
 parent.add(body)
 body.position.set(center[0]-L/2,center[1]+H/2,center[2]-W/2)
 const ink=0x131416,trim=0x414346,silver=0xb0b3b4
 const shell=new T.MeshStandardMaterial({color:0x343538,metalness:.68,roughness:.36})
 const gold=new T.MeshStandardMaterial({color:0xeac78c,metalness:.65,roughness:.34})
 block(body,shell,L/2,-H/2,W/2,L,H-.028,W-.016,.026)
 block(body,ink,L/2,-.014,W/2,L-.016,.025,W-.064,.01)
 // Brushed-metal backplate with countersunk screws and perimeter relief.
 for(const x of [.075,.71,1.46,L-.085])for(const z of [.076,W-.076]){
 const cap=new T.Group();body.add(cap);cap.position.set(x,-.006,z);cap.rotation.x=-Math.PI/2
 screw(cap,0,0,0,.016)
 }
 for(let j=0;j<17;j++){
 block(body,0x242528,L-.34,-.001,.205+j*.041,.427,.005,.012)
 }
 block(body,0x212225,.793,-.023,-.022,.934,.018,.095)
 for(let j=0;j<74;j++)block(body,gold,.34+j*.0122,-.011,-.032,.009,.007,.069)
 // Blower and recessed circular bezel
 const cx=L*.774,r=.381
 cylinder(body,trim,cx,-H+.013,W/2,r+.028,.018,'y',80)
 cylinder(body,ink,cx,-H+.005,W/2,r,.011,'y',80)
 const rotor=new T.Group();rotor.position.set(cx,-H,W/2);body.add(rotor)
 for(let j=0;j<61;j++){
 const a=j*2*Math.PI/61
 block(rotor,0x333539,.285*Math.cos(a),-.004,.285*Math.sin(a),.144,.01,.009).rotation.y=-a+.31
 }
 cylinder(rotor,0x191a1c,0,-.008,0,.217,.029,'y',64)
 cylinder(rotor,0x565859,0,-.025,0,.182,.012,'y',64)
 batch(rotor)
 // Wave-shaped champagne rail on the outer edge.
 block(body,ink,L/2,-H/2,W-.008,L-.08,H-.04,.017,.008)
 const rail=new T.Shape()
 rail.moveTo(.047,-H+.043);rail.lineTo(L-.042,-H+.043)
 rail.bezierCurveTo(L-.46,-H+.044,L-.53,-.088,L-.977,-.165)
 rail.bezierCurveTo(1.54,-.188,1.5,-.184,1.28,-.184)
 rail.lineTo(.047,-.184);rail.closePath()
 const wave=new T.Mesh(new T.ExtrudeGeometry(rail,{depth:.009,bevelEnabled:false}),gold)
 wave.position.z=W;body.add(wave)
 const label=(str,x,y,w,h)=>{
 const map=texture(768,146,c=>{
 c.font='bold 104px Arial';c.fillStyle='#e6d8b7';c.textAlign='center';c.fillText(str,384,108,758)
 })
 panel(body,map,x,y,W+.012,w,h)
 }
 label('NVIDIA',L-.306,-.091,.378,.09)
 label('RTX PRO 4500',.167,-.094,.265,.06)
 // Four full-size DisplayPort openings on the dual-slot I/O bracket.
 block(body,silver,-.007,-H/2,W/2,.019,H-.023,W+.074,.006)
 block(body,silver,-.044,-.086,W+.036,.097,.154,.017)
 for(let j=0;j<4;j++){
 const z=.189+j*.236
 block(body,ink,-.021,-.092,z,.018,.092,.177,.006)
 block(body,trim,-.034,-.092,z,.009,.066,.152)
 block(body,0x050608,-.041,-.093,z,.006,.05,.134)
 }
 for(let j=0;j<12;j++)block(body,ink,-.021,-.262,.121+j*.079,.012,.196,.052,.005)
 const socket=.506
 block(body,trim,socket,-.089,W+.002,.249,.124,.013,.004)
 for(let j=0;j<6;j++)for(const y of [-.073,-.114])
 block(body,0x040506,socket-.094+j*.0376,y,W+.011,.031,.032,.007)
 for(let j=0;j<4;j++)block(body,silver,socket-.051+j*.034,-.039,W+.011,.019,.011,.007)
 block(body,0x050506,.311,-.087,W+.005,.079,.067,.01)
 batch(body)
 const plug=new T.Group()
 parent.add(plug)
 const port=[body.position.x+socket,body.position.y-.089,body.position.z+W+.015]
 plug.position.set(...port)
 block(plug,0x262729,0,0,.087,.236,.121,.181,.012)
 block(plug,ink,0,.07,.094,.093,.03,.19)
 const strands=[]
 for(let j=0;j<8;j++){
 const x=(j-3.5)*.027
 strands.push(cable(plug,[[x,0,.16],[x,0,.371],[x,-.064,.481],[x,-.375,.532],[x+.092,-.82,.405],[x+.52,-1.021,-.533],[x+1.1,-1.013,-1.27]],.013,j%4?0x17181a:0x3c3d40))
 }
 batch(plug,strands)
 // Keep the end behind the tray anchored as the plug moves.
 const rest=strands.map(m=>m.geometry.attributes.position.array.slice())
 const last=plug.position.clone()
 plug.userData.flex=()=>{
 if(last.equals(plug.position))return
 last.copy(plug.position)
 const delta=new T.Vector3(...port).sub(last)
 strands.forEach((m,i)=>{
 const attr=m.geometry.attributes.position
 for(let v=0;v<attr.count;v++){
 const t=T.MathUtils.smoothstep(Math.floor(v/9)/36,.16,.82)
 for(let axis=0;axis<3;axis++)attr.array[v*3+axis]=rest[i][v*3+axis]+t*delta.getComponent(axis)
 }
 attr.needsUpdate=true
 m.geometry.computeBoundingSphere()
 })
 }
 return {wires:[plug],port,rotor}
}
