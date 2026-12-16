import * as T from 'three'
import {texture,panel,block,glow} from './garage'
import {cable,batch,cylinder,screw} from './hardware'
const rubber=0x141417,plastic=0x28282a,steel=0x757574
function peripherals(p){
 const keyboard=new T.Group()
 p.add(keyboard)
 keyboard.position.set(-5.36,-2.39,-.677)
 keyboard.rotation.y=.15
 block(keyboard,rubber,0,0,0,3.63,.148,1.223,.061)
 const rows=['ESC 1234567890-=←','⇥ QWERTYUIOP[]','⇪ ASDFGHJKL;↵','↑ ZXCVBNM,./↑','CTRL FN ALT SPACE ALT ← ↓ →']
 const symbols=[]
 rows.forEach((line,j)=>{
 const row=j===4?line.split(' '):line.split(' ').flatMap(s=>s.length>4?[...s]:[s])
 const widths=row.map(s=>s==='SPACE'?5.8:s==='ESC'?1.24:['⇥','⇪','↑','↵'].includes(s)?1.72:1)
 const step=3.45/widths.reduce((a,b)=>a+b)
 let at=-1.725
 widths.forEach((w,k)=>{
 const x=at+step*w/2,z=-.453+j*.226
 block(keyboard,k===0&&!j?0xdf581f:plastic,x,.112,z,step*w-.021,.118,.2,.024)
 symbols.push([x,z,row[k]])
 at+=step*w
 })
 })
 const caps=texture(1452,490,c=>{
 c.fillStyle='#d7d8d5';c.font='bold 30px Arial';c.textAlign='center'
 for(const [x,z,s] of symbols)c.fillText(s,726+x*400,254+z*400)
 })
 panel(keyboard,caps,0,.174,0,3.63,1.225).rotation.x=-Math.PI/2
 batch(keyboard)
 const mouse=new T.Group();p.add(mouse)
 mouse.position.set(-2.714,-2.311,-.927);mouse.rotation.y=.15
 const shell=new T.Mesh(new T.SphereGeometry(1,36,18),new T.MeshStandardMaterial({color:plastic,roughness:.47}))
 mouse.add(shell);shell.scale.set(.288,.18,.457);shell.castShadow=true
 block(mouse,rubber,0,.124,-.187,.02,.039,.395)
 cylinder(mouse,rubber,0,.146,-.186,.076,.063,'x')
 block(mouse,steel,0,.144,.245,.098,.013,.04)
 cable(p,[[-5.48,-2.396,-1.23],[-5.73,-2.452,-1.4],[-6.88,-2.445,-1.62],[-6.56,-2.423,-3.16],[-4.14,-2.414,-4.59],[-1.71,-1.69,-3.55],[-1.18,.406,-1.643]],.023)
 cable(p,[[-2.767,-2.364,-1.28],[-3.1,-2.431,-1.26],[-2.54,-2.429,-1.95],[-2.84,-2.416,-3.39],[-1.76,-1.628,-3.66],[-1.143,.68,-1.653]],.021)
 for(let j=0;j<2;j++)cable(p,[[-4.94+j*.3,-.42,-3.703],[-4.22,-1.735,-4.035],[-2.89,-2.38,-4.06+j*.22],[-2.03,-1.481,-3.52+j*.16],[-1.12,.927+j*.127,-1.585]],.034)
}

function toolChest(p){
 const chest=new T.Group();p.add(chest);chest.position.set(7.003,-2.476,-3.63);chest.rotation.y=-.215
 block(chest,0x982e13,0,1.215,0,4.07,2.396,2.099,.061)
 block(chest,plastic,0,2.433,0,4.15,.126,2.17,.043)
 for(let j=0;j<5;j++){
 const y=.288+j*.444
 block(chest,0x1c1615,0,y,1.05,3.932,.437,.033)
 block(chest,0xb74219,0,y,1.067,3.841,.412,.084,.024)
 block(chest,plastic,0,y+.084,1.15,3.76,.183,.098,.02)
 block(chest,steel,0,y+.148,1.195,3.74,.041,.041,.013)
 block(chest,0xd4c6ac,-1.29,y+.08,1.21,.92,.129,.011)
 }
 const tags=texture(512,1024,c=>{
 c.fillStyle='#271d15';c.font='bold 37px monospace'
 ;['SLEEVES','NVMe / M.2','FASTENERS','ADAPTERS','TOOLS'].forEach((s,i)=>c.fillText('0'+(i+1)+'   '+s,64,119+i*204))
 })
 panel(chest,tags,-1.29,1.257,1.219,1.09,2.225)
 const caseMat=0x202023
 for(let i=0;i<2;i++){
 block(chest,caseMat,.41,2.776+i*.49,0,2.86,.455,1.548,.06)
 for(const x of [-.581,1.39])block(chest,steel,x,2.786+i*.49,.791,.182,.21,.041,.014)
 block(chest,rubber,.425,2.789+i*.49,.861,.805,.112,.151,.034)
 }
 batch(chest)
}
function arm(p,a,b,r,color){
 const start=new T.Vector3(...a),end=new T.Vector3(...b)
 const m=cylinder(p,color,...start.clone().lerp(end,.5).toArray(),r,start.distanceTo(end),'y',12)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
}
function lamp(p){
 const live=new T.MeshBasicMaterial({color:0xfff5d7})
 const foot=[4.81,-2.27,-1.82],elbow=[6.04,.332,-1.974],head=[4.929,1.961,-1.278]
 cylinder(p,rubber,foot[0],-2.411,foot[2],.647,.143,'y',48)
 for(const [x,y,z] of [foot,elbow,head]){
 cylinder(p,plastic,x,y,z,.168,.263)
 screw(p,x,y,z+.134,.062)
 }
 for(const offset of [-.06,.06]){
 const shift=([x,y,z])=>[x+offset,y,z]
 arm(p,shift(foot),shift(elbow),.043,plastic)
 arm(p,shift(elbow),shift(head),.042,plastic)
 }
 cable(p,[foot,[6.061,.373,-2.142],[5.79,.948,-1.885],head],.027)
 const hood=new T.Group();p.add(hood);hood.position.set(...head);hood.rotation.z=-.73
 cylinder(hood,plastic,0,-.187,0,.193,.375,'y')
 const reflector=new T.Mesh(new T.CylinderGeometry(.196,.574,.608,48,1,true),new T.MeshStandardMaterial({color:0xaa431c,metalness:.39,side:T.DoubleSide}))
 reflector.position.y=-.62;hood.add(reflector)
 cylinder(hood,live,0,-.913,0,.56,.032,'y',48)
 const rim=new T.Mesh(new T.TorusGeometry(.575,.023,8,48),new T.MeshStandardMaterial({color:plastic}))
 rim.rotation.x=Math.PI/2;rim.position.y=-.92;hood.add(rim)
 glow(hood,0xffc475,0,-1.01,0,2.014,.17)
 const bulb=new T.PointLight(0xffe1b1,6,6,1.55)
 hood.add(bulb);bulb.position.y=-1.22
}
export function accessories(scene){
 const p=new T.Group();scene.add(p)
 const desk=new T.Group();p.add(desk);desk.position.x=-3.6
 peripherals(desk);toolChest(p);lamp(p)
 batch(p)
}

