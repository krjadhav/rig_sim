import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export function texture(w,h,draw){
 const el=document.createElement('canvas')
 el.width=w;el.height=h;draw(el.getContext('2d'),w,h)
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
export function block(parent,color,x,y,z,w,h,d,r=0){
 const material=color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.49,metalness:.35})
 const obj=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),material)
 obj.position.set(x,y,z);parent.add(obj)
 obj.castShadow=obj.receiveShadow=true
 return obj
}
export function panel(parent,map,x,y,z,w,h,opacity=1){
 const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}))
 parent.add(obj);obj.position.set(x,y,z);return obj
}
export function glow(parent,color,x,y,z,size,alpha){
 const t=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.35,'#ffffff60');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const s=new T.Sprite(new T.SpriteMaterial({map:t,color,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending}))
 parent.add(s);s.position.set(x,y,z);s.scale.setScalar(size);return s
}
export function garage(scene,b,results){
 const loader=new T.TextureLoader()
 function load(url){
 const map=loader.load(url);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
 }
 const wall=load('/bay.png'),steel=load('/steel.png')
 scene.background=new T.Color(0x10151e)
 scene.fog=new T.FogExp2(0x121b26,.018)
 const backdrop=new T.MeshBasicMaterial({map:wall,color:0xbfc5d1})
 block(scene,backdrop,0,-1.72,-7,30,15,.1).castShadow=false
 for(const side of [-1,1])block(scene,backdrop,side*14.8,.2,8,30,15,.1).rotation.y=side*Math.PI/2
 const graphite=0x252930,orange=0xf46113,metal=0x86898d
 block(scene,graphite,0,-10,3,40,.25,30)
 const desk=block(scene,new T.MeshStandardMaterial({map:steel,roughness:.57,metalness:.25}),0,-2.68,0,24,.38,10.5,.08)
 desk.castShadow=false
 block(scene,orange,0,-2.9,0,23.9,.08,10.4)
 for(let i=-2;i<=2;i++){
 block(scene,graphite,4.6*i,-6.5,0,4.56,7,10)
 for(let j=0;j<6;j++){
 block(scene,i%2?orange:graphite,4.6*i,-3.55-j,5,4.42,.95,.16)
 block(scene,metal,4.6*i,-3.3-j,5.14,3.9,.09,.13)
 }
 }
 const mat=texture(2048,1024,(c,w,h)=>{
 c.fillStyle='#161c24';c.fillRect(0,0,w,h)
 for(let i=0;i<w;i+=20){
 c.fillStyle=i%100?'#242b34':'#35404b'
 c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)
 }
 c.strokeStyle='#b3c2cf';c.lineWidth=2;c.strokeRect(16,16,w-32,h-32)
 for(let i=20;i<w;i+=10)c.fillRect(i,h-16,2,i%50?-12:-22)
 c.font='bold italic 44px Arial';c.fillStyle='#b0b7bd';c.fillText('///  RIGSIM',60,957)
 c.font='24px monospace';c.fillText('ESD SAFE    /    01',1710,958)
 })
 block(scene,new T.MeshStandardMaterial({map:mat,roughness:.79}),0,-2.48,.9,13,6.5,.026).rotation.x=-Math.PI/2
 const shadow=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,12,64,64,64);g.addColorStop(0,'#000f');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function shade(x,z,w,d){
 const obj=panel(scene,shadow,x,-2.455,z,w,d);obj.rotation.x=-Math.PI/2
 return obj
 }
 shade(1,0,8,5)
 const pad=shade(-3.34,2,5,2.6)
 const stand=new T.Group();scene.add(stand);stand.position.set(-4.72,-.48,-1.76);stand.rotation.y=.36
 stand.userData.action='lab'
 block(stand,graphite,0,-1.23,-.19,.44,1.4,.28)
 block(stand,graphite,0,-1.9,0,2,.13,1.18,.05)
 block(stand,0x111419,0,0,0,4.54,2.69,.2,.085)
 const screen=panel(stand,texture(768,432,()=>{}),0,.035,.106,4.36,2.44)
 function monitor(on){
 const c=screen.material.map.image.getContext('2d')
 c.fillStyle='#09141e';c.fillRect(0,0,768,432)
 c.fillStyle='#ff8033';c.font='bold 22px monospace';c.fillText('///   RIGSIM     /     DIAGNOSTICS',36,49)
 c.fillStyle=on?'#69ffcc':'#bfcede';c.font='bold 43px Arial';c.fillText(on?'SYSTEM ONLINE':'STANDBY',36,119)
 c.fillStyle='#849bae';c.font='20px monospace';c.fillText(on?'SIMULATED LOAD    /    '+results.watts+' W':'WAITING FOR BOOT',36,164)
 for(let j=0;j<3;j++){
 c.fillStyle='#1a2b3c';c.fillRect(36+j*236,198,220,186)
 c.font='bold 21px monospace';c.fillStyle='#b5cbdd';c.fillText(['CPU','GPU','NOISE'][j],53+j*236,237)
 c.font='bold 30px monospace';c.fillStyle=['#56dafe','#bc90ff','#ffa856'][j];c.fillText(on?[results.core+'°C',results.gpu+'°C',results.db+' dBA'][j]:'--',53+j*236,289)
 for(let k=0;k<29;k++)c.fillRect(51+j*236+k*6.6,357,4,on?-8-(1+Math.sin(k*j+k*.34))*18:-3)
 }
 screen.material.map.needsUpdate=true
 }
 monitor(false)
 // Driver, bit rack, loose fasteners and coiled power lead.
 const driver=new T.Group();scene.add(driver);driver.position.set(4.56,-2.31,2.24);driver.rotation.y=.93
 driver.userData.action='driver'
 function rod(parent,x,y,z,r,length,color){
 const o=new T.Mesh(new T.CylinderGeometry(r,r,length,24),new T.MeshStandardMaterial({color,roughness:.34,metalness:.55}))
 parent.add(o);o.position.set(x,y,z);o.rotation.z=Math.PI/2;o.castShadow=true;return o
 }
 rod(driver,0,0,0,.035,2.8,metal);rod(driver,.73,0,0,.157,1.43,orange)
 for(let i=0;i<8;i++)rod(driver,.21+.15*i,0,0,.162,.11,graphite)
 shade(4.55,2.25,1.3,3).rotation.z=-.63
 block(scene,graphite,5.3,-2.37,-.8,1.8,.18,.68,.04)
 for(let j=0;j<10;j++)rod(scene,4.55+j*.165,-2.16,-.8,.055,.38,metal).rotation.z=0
 for(let j=0;j<5;j++){
 const x=3.15+Math.sin(j*3)*.5,z=2.1+j*.23
 rod(scene,x,-2.39,z,.035,.22,metal);rod(scene,x+.1,-2.39,z,.072,.05,metal)
 }
 const lead=new T.Group();scene.add(lead);lead.userData.action='cable'
 for(let j=0;j<4;j++){
 const o=new T.Mesh(new T.TorusGeometry(.74+j*.08,.054,8,48),new T.MeshStandardMaterial({color:0x16171b}))
 lead.add(o);o.position.set(5.88,-2.4,1.4);o.rotation.x=-Math.PI/2;o.castShadow=true
 }
 block(lead,graphite,5.12,-2.3,1.3,.48,.31,.48,.04)
 for(let j=0;j<6;j++)block(lead,metal,4.93+j*.074,-2.31,1.55,.042,.16,.03)
 for(let i=0;i<3;i++){
 const obj=block(scene,i===2?orange:graphite,6.75+i*.14,-1.89+i*1.19,-3.65,3.3,1.16,2,.06)
 obj.rotation.y=-.28
 const tag=texture(512,128,c=>{
 c.fillStyle='white';c.font='italic bold 62px Arial';c.fillText(['B850    /   ATX','DDR5    6000','RYZEN    '+(b.pick[1]?9:7)][i],22,90)
 })
 panel(obj,tag,0,0,1.01,2.95,.74)
 }
 return {pad,monitor,stand,driver,lead}
}
