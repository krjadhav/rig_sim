import {batch,board,chassis,fan,loom,heatsink,supply,screw} from './hardware'
import * as T from 'three'
import {block,texture,panel} from './garage'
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
 chassis(groups[7],b.pick[7])
 for(let j=0;j<3-b.pick[7];j++)fan(groups[7],2.115,b.pick[7]?1.17-j*1.72:1.45-j*1.44,0,b.pick[7]?.795:.651,true,fans,lights)
 fan(groups[7],-2.117,1.25,.276,.615,true,fans,lights)
 board(groups[2],b.pick[2])
 const bundle=new T.Group();groups[2].add(bundle);loom(bundle);batch(bundle)
 box(1,0xcacaca,-.77,1,-.67,.62,.62,.18)
 for(let j=0;j<2;j++){
 const x=.29+j*.28
 box(3,dark,x,1,-.47,.09,1.41,.58)
 block(groups[3],edge,x,1,-.243,.101,1.39,.125,.016)
 for(let k=0;k<8;k++)box(3,black,x,.42+.165*k,-.172,.103,.025,.024)
 box(3,b.pick[3]?'#ffa05a':'#fff4d9',x,1,-.148,.042,1.208,.028)
 for(const y of [.366,1.634])box(3,0x222224,x,y,-.15,.098,.131,.058)
 }
 box(4,black,-.65,.03,-.69,1.12,.24,.12)
 box(4,gold,-1.18,.03,-.62,.05,.2,.02)
 box(4,b.pick[4]?0xcc3322:edge,-.273,.03,-.62,.151,.123,.02)
 screw(groups[4],-1.147,.025,-.606,.037)
 heatsink(groups[6],b.pick[6],fans,lights)
 supply(groups[5],b.pick[5])
 box(0,black,-.53,-.53,-.03,3.25,.52,1.5)
 for(const y of [-.75,-.31])box(0,gold,-.53,y,.73,3.24,.025,.02)
 for(let j=0;j<17;j++)box(0,edge,-2+j*.046,-.53,.73,.02,.38,.025)
 function label(i,t,x,y,z,w){
 const surface=document.createElement('canvas');surface.width=512;surface.height=96
 const ctx=surface.getContext('2d');ctx.font='bold 64px Arial';ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(t,256,72)
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(surface),transparent:true})
 const m=new T.Mesh(new T.PlaneGeometry(w,w*.1875),mat);groups[i].add(m);m.position.set(x,y,z)
 }
 label(0,'RTX PRO 4500',-.341,-.53,.75,1.53)
 label(4,'990 PRO',-.736,.025,-.609,.622)
 label(1,'RYZEN',-.774,1,-.572,.485)
 // The socket remains on the board when the power lead is removed.
 const gpu=groups[0]
 block(gpu,0x111113,.705,-.53,.746,.487,.25,.048,.018)
 for(let j=0;j<6;j++)for(const y of [-.584,-.496]){
 block(gpu,0x494846,.52+j*.073,y,.781,.066,.071,.042)
 block(gpu,0x0a0908,.52+j*.073,y,.804,.048,.05,.011)
 }
 for(let j=0;j<4;j++)box(0,gold,.609+j*.054,-.428,.779,.02,.013,.035)
 const plug=new T.Group();gpu.add(plug)
 block(plug,0x242429,.705,-.519,.876,.461,.208,.181,.018)
 block(plug,0x39393d,.705,-.519,.953,.489,.238,.065,.014)
 block(plug,black,.705,-.395,.866,.19,.029,.206)
 for(let j=0;j<8;j++)block(plug,0x444446,.518+j*.053,-.518,.986,.022,.17,.027)
 const wires=[plug];for(let j=0;j<8;j++){
 const x=.526+j*.051
 const curve=new T.CatmullRomCurve3([new T.Vector3(x,-.513,.965),new T.Vector3(x,-.558,1.087),new T.Vector3(x,-.97,1.148),new T.Vector3(x+.025,-1.269,.837),new T.Vector3(x+.24,-1.308,-.49),new T.Vector3(x+.544,-1.17,-.791)])
 wires.push(mesh(0,new T.TubeGeometry(curve,36,.024,8,false),j%3?dark:0x424343,0,0,0))
 }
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
 c.fillStyle='#e5d5b8';c.font='bold 57px Arial';c.fillText('RTX PRO 4500',30,103)
 c.fillStyle='#666564'
 for(let j=0;j<31;j++)c.fillRect(456+j*4,149,j%4===0?4:1,36)
 for(let j=0;j<7;j++)c.fillRect(29,202+4*j,409-12*j,1)
 c.fillStyle='#b89b5f';c.font='34px monospace';c.fillText('P N Y   /   32 GB',30,175)
 })
 panel(gpu,top,-1.16,-.18,0,1.72,.69).rotation.x=-Math.PI/2
 for(const x of [-1.99,.982])for(const z of [-.627,.547]){
 const g=new T.Group();gpu.add(g);g.position.set(x,-.188,z);g.rotation.x=-Math.PI/2
 screw(g,0,0,0,.031)
 }
 for(const group of groups)batch(group,wires)
 return {groups,fans,lights,wires,bundle}
}
