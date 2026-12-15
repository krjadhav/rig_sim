import * as T from 'three'
import {block,texture,glow,panel} from './garage'
export function rig(scene,b){
 const lights=[]
 const groups=b.pick.map((_,idx)=>{
 const group=new T.Group();group.userData.slot=idx;scene.add(group)
 return group
 })
 const dark=0x202328,edge=0x464b51,black=0x101217,gold=0xeaa551
 const materials=new Map(),cube=new T.BoxGeometry(),fans=[]
 function mesh(i,geo,c,x,y,z){
 if(!materials.has(c))materials.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.45}))
 const m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);groups[i].add(m);m.castShadow=true;m.receiveShadow=true;return m
 }
 function box(i,c,x,y,z,w,h,d){
 const m=mesh(i,cube,c,x,y,z);m.scale.set(w,h,d);return m
 }
 function fan(i,x,y,z,r,lit){
 const pivot=new T.Group();groups[i].add(pivot);pivot.position.set(x,y,z);pivot.rotation.y=Math.PI/2
 const rotor=new T.Group();pivot.add(rotor);fans.push(rotor)
 const ring=mesh(i,new T.TorusGeometry(r,.035,10,48),lit?'#dbedff':edge,0,0,0);pivot.add(ring)
 if(lit){
 const t=texture(256,256,c=>{
 const g=c.createLinearGradient(20,0,205,250)
 g.addColorStop(0,'#56fffa');g.addColorStop(.35,'#42bdff');g.addColorStop(.68,'#8065ff');g.addColorStop(1,'#f277ff')
 c.strokeStyle=g;c.lineWidth=12;c.shadowColor='#68a2ff';c.shadowBlur=18
 c.beginPath();c.arc(128,128,102,0,Math.PI*2);c.stroke();c.stroke()
 })
 for(const side of [1,-1]){
 const halo=panel(pivot,t,0,0,.07*side,r*2.5,r*2.5)
 if(side<0)halo.rotation.y=Math.PI
 }
 lights.push(glow(pivot,0x478aff,0,0,.18,2.6,.26))
 }
 const hub=mesh(i,new T.CylinderGeometry(.25*r,.25*r,.1,24),edge,0,0,0);hub.rotation.x=Math.PI/2;rotor.add(hub)
 for(let j=0;j<9;j++){
 const angle=j*Math.PI*2/9
 const blade=mesh(i,new T.SphereGeometry(1,16,10),lit?0x526a87:dark,.55*r*Math.cos(angle),.55*r*Math.sin(angle),0)
 blade.scale.set(.43*r,.165*r,.045);blade.rotation.z=angle+.34;rotor.add(blade)
 }
 }
 // Open chassis, standoffs and front grille
 for(const y of [-2.25,2.25])box(7,dark,0,y,0,4.6,.12,2.25)
 for(const x of [-2.22,2.22])for(const z of [-1.05,1.05])box(7,dark,x,0,z,.14,4.5,.14)
 box(7,black,0,0,-1.07,4.5,4.5,.1)
 for(const z of [-.96,.96])box(7,edge,2.305,0,z,.025,4.48,.045)
 for(const y of [-2.1,2.1])for(const x of [-2.2,2.2])mesh(7,new T.SphereGeometry(.048),edge,x,y,1.12)
 for(let j=0;j<7;j++)box(7,edge,-2.2,-.04-j*.18,0,.1,.09,2)
 box(7,dark,1.5,0,-.87,.67,4.4,.32)
 box(7,edge,0,2.26,1.12,4.5,.018,.02)
 for(let j=0;j<3;j++)box(7,black,1.58,2.32,.22*j,.29,.04,.12)
 box(7,'#ff933e',1.94,2.32,.82,.21,.04,.14)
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
 for(let j=0;j<24;j++){
 const x=-1.9+(j%8)*.36,y=1.68-Math.floor(j/8)*1.37
 box(2,black,x,y,-.78,.25,.16,.04)
 mesh(2,new T.CylinderGeometry(.045,.045,.1,10),0x868993,x+.12,y,-.72).rotation.x=Math.PI/2
 }
 box(2,edge,-.77,1,-.78,.79,.81,.11)
 box(2,0x929298,-.58,-.31,-.66,2.24,.1,.1)
 box(2,black,-.58,-.31,-.6,2.18,.042,.05)
 for(let j=0;j<8;j++){
 const y=.94+j*.056
 const curve=new T.CatmullRomCurve3([new T.Vector3(.82,y,-.7),new T.Vector3(1.09,y,-.18),new T.Vector3(1.46,y,-.47),new T.Vector3(1.57,y,-.89)])
 mesh(2,new T.TubeGeometry(curve,18,.026,6,false),edge,0,0,0)
 }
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
 const wires=[];for(let j=0;j<7;j++){
 const x=.5+j*.051
 const curve=new T.CatmullRomCurve3([new T.Vector3(x,-.48,.74),new T.Vector3(x,-.65,.99),new T.Vector3(x,-1.16,.91),new T.Vector3(x,-1.5,-.64)])
 wires.push(mesh(0,new T.TubeGeometry(curve,20,.024,6,false),dark,0,0,0))
 }
 const gpu=groups[0]
 block(gpu,0x292a2b,-.53,-.25,-.03,3.25,.12,1.5,.05)
 for(const z of [-.72,.66])block(gpu,gold,-.53,-.181,z,3.08,.022,.022)
 block(gpu,gold,-1,-.58,-.86,1.69,.08,.2)
 for(let j=0;j<34;j++)block(gpu,black,-1.8+j*.048,-.531,-.86,.008,.01,.16)
 block(gpu,edge,-2.19,-.52,0,.08,.61,1.8)
 const disk=mesh(0,new T.CylinderGeometry(.6,.6,.04,48),black,.35,-.18,-.03)
 for(let j=0;j<36;j++){
 const a=j*Math.PI/18
 box(0,edge,.35+.39*Math.cos(a),-.153,-.03+.39*Math.sin(a),.27,.037,.029).rotation.y=-a+.45
 }
 mesh(0,new T.CylinderGeometry(.26,.26,.064,32),dark,.35,-.15,-.03)
 mesh(0,new T.TorusGeometry(.57,.018,8,64),gold,.35,-.14,-.03).rotation.x=Math.PI/2
 const top=texture(640,256,c=>{
 c.fillStyle='#f5e6cd';c.font='bold 67px Arial';c.fillText('RTX PRO 4500',30,103)
 c.fillStyle='#b89b5f';c.font='40px monospace';c.fillText('P N Y   /   32 GB',30,175)
 })
 panel(gpu,top,-1.16,-.18,0,1.72,.69).rotation.x=-Math.PI/2
 for(let j=0;j<8;j++)box(7,edge,.8+j*.16,-1.8,.87,.07,.7,.05)
 return {groups,fans,lights,wires}
}
