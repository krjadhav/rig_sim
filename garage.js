import wallUrl from './textures/wall.webp'
import woodUrl from './textures/wood.webp'
import {accessories} from './workbench'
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
export function surface(url){
 const loader=new T.ImageLoader()
 const map=new T.Texture()
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let retired=false
 map.addEventListener('dispose',()=>{retired=true})
 function load(retry=0){
 if(retired)return
 loader.load(url+(retry?'?retry='+retry:''),image=>{
 if(!retired){map.image=image;map.needsUpdate=true}
 },undefined,()=>{
 if(retry<2)setTimeout(()=>load(retry+1),1000*(retry+1))
 })
 }
 load()
 return map
}
export function garage(scene,b,results){
 const wall=surface(wallUrl),wood=surface(woodUrl)
 scene.background=new T.Color(0x10151e)
 scene.fog=new T.FogExp2(0x121b26,.018)
 const backdrop=new T.MeshBasicMaterial({map:wall,color:0xe2dfda})
 block(scene,backdrop,1.9,-2.46,-7,26,13,.1).castShadow=false
 const wings=new T.Group();scene.add(wings)
 for(const side of [-1,1])block(wings,backdrop,side*12.77,-1.74,8,30,15,.1).rotation.y=side*Math.PI/2
 // Continue the rear wall into a steel roof for portrait and low-angle views.
 const overhead=new T.Group();scene.add(overhead)
 block(overhead,0x59544f,0,8.21,-7.32,32,8.61,.45)
 block(overhead,0x3a3a3c,0,10.1,3,32,.2,26)
 for(const y of [4.052,7.2,9.6]){
 block(overhead,0x1e1f20,0,y,-6.96,32,.29,.43)
 block(overhead,0x4d4a45,0,y-.131,-6.91,32,.072,.64)
 }
 for(let i=-3;i<=3;i++){
 block(overhead,0x262625,4.57*i,7.18,-6.99,.205,6.23,.26)
 block(overhead,0x212223,4.57*i,9.778,3,.23,.386,22)
 }
 for(const x of [-5.59,0,5.59]){
 block(overhead,0x292828,x,5.37,-6.59,4.633,.32,.53,.035)
 block(overhead,new T.MeshBasicMaterial({color:0xffe7cb}),x,5.272,-6.31,4.387,.084,.148)
 const bloom=glow(overhead,0xffcb89,x,5.238,-6.17,1.29,.22)
 bloom.scale.x=7
 }
 overhead.traverse(m=>{m.castShadow=false})
 const graphite=0x252930,orange=0xf46113,metal=0x86898d
 block(wings,graphite,0,-10,3,40,.25,30)
 const desk=block(scene,new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.012,roughness:.54,metalness:.015}),0,-2.68,-.35,24,.38,9.8,.08)
 desk.castShadow=false
 block(scene,orange,0,-2.9,-.35,23.9,.08,9.7)
 for(let i=-2;i<=2;i++){
 block(scene,graphite,4.6*i,-6.5,0,4.56,7,8.46)
 for(let j=0;j<6;j++){
 block(scene,i%2?orange:graphite,4.6*i,-3.55-j,4.21,4.42,.95,.16)
 block(scene,metal,4.6*i,-3.3-j,4.35,3.9,.09,.13)
 }
 }
 const mat=texture(2048,1024,(c,w,h)=>{
 c.fillStyle='#293248';c.fillRect(0,0,w,h)
 for(let i=0;i<w;i+=20){
 c.fillStyle=i%100?'#414c63':'#637089'
 c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)
 }
 c.strokeStyle='#b3c2cf';c.lineWidth=2;c.strokeRect(16,16,w-32,h-32)
 for(let i=20;i<w;i+=10)c.fillRect(i,h-16,2,i%50?-12:-22)
 c.strokeStyle='#8792a9';c.lineWidth=3
 for(let i=0;i<6;i++){
 c.strokeRect(51+i*111,62,99,82);c.strokeRect(51+i*111,154,99,82)
 }
 for(let j=0;j<10;j++){
 c.beginPath();c.moveTo(1986,849-j*12);c.lineTo(1777,849-j*12)
 c.lineTo(1645,717-j*12);c.lineTo(1645,414);c.stroke()
 }
 c.font='bold italic 44px Arial';c.fillStyle='#b0b7bd';c.fillText('///  RIGSIM',60,957)
 c.font='24px monospace';c.fillText('ESD SAFE    /    01',1710,958)
 })
 block(scene,new T.MeshStandardMaterial({map:mat,roughness:.78,metalness:0}),.16,-2.48,.92,11.918,5.959,.026).rotation.x=-Math.PI/2
 const shadow=texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,12,64,64,64);g.addColorStop(0,'#000f');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function shade(x,z,w,d){
 const obj=panel(scene,shadow,x,-2.455,z,w,d);obj.rotation.x=-Math.PI/2
 return obj
 }
 shade(1,0,8,5)
 shade(.855,0,6.18,3.89).rotation.z=-.454
 const pad=shade(1.04,3.12,3.8,1.6)
 accessories(scene)
 const stand=new T.Group();scene.add(stand);stand.position.set(-5.19,-.294,-3.19);stand.rotation.y=.296
 stand.userData.action='lab'
 block(stand,graphite,0,-1.28,-.19,.44,1.689,.28)
 block(stand,graphite,0,-2.128,0,2.41,.13,1.377,.05)
 block(stand,0x111419,0,0,0,4.966,2.916,.2,.085)
 const screen=panel(stand,texture(768,432,()=>{}),0,.035,.106,4.79,2.685)
 function monitor(on,status,values=results){
 const c=screen.material.map.image.getContext('2d')
 if(!on){
 const g=c.createLinearGradient(0,0,432,432)
 g.addColorStop(0,'#373a3d');g.addColorStop(.45,'#191a1c');g.addColorStop(1,'#101013')
 c.fillStyle=g;c.fillRect(0,0,768,432)
 c.fillStyle='#adaba7';c.font='17px monospace';c.textAlign='center'
 c.fillText(status||'NO SIGNAL   /   DP 1',384,365);c.textAlign='left'
 screen.material.map.needsUpdate=true
 return
 }
 c.fillStyle='#09141e';c.fillRect(0,0,768,432)
 c.fillStyle='#ff8033';c.font='bold 22px monospace';c.fillText('///   RIGSIM     /     DIAGNOSTICS',36,49)
 c.fillStyle=on?'#69ffcc':'#bfcede';c.font='bold 43px Arial';c.fillText(status||'SYSTEM ONLINE',36,119)
 c.fillStyle='#849bae';c.font='20px monospace';c.fillText(on?'SIMULATED LOAD    /    '+values.watts+' W':'WAITING FOR BOOT',36,164)
 for(let j=0;j<3;j++){
 c.fillStyle='#1a2b3c';c.fillRect(36+j*236,198,220,186)
 c.font='bold 21px monospace';c.fillStyle='#b5cbdd';c.fillText(['CPU','GPU','NOISE'][j],53+j*236,237)
 c.font='bold 30px monospace';c.fillStyle=['#56dafe','#bc90ff','#ffa856'][j];c.fillText(on?[values.core+'°C',values.gpu+'°C',values.db+' dBA'][j]:'--',53+j*236,289)
 for(let k=0;k<29;k++)c.fillRect(51+j*236+k*6.6,357,4,on?-8-(1+Math.sin(k*j+k*.34))*18:-3)
 }
 screen.material.map.needsUpdate=true
 }
 monitor(false)
 // Driver, bit rack, loose fasteners and coiled power lead.
 const driver=new T.Group();scene.add(driver);driver.position.set(5.54,-2.31,3.04);driver.rotation.y=.93
 driver.userData.action='driver'
 function rod(parent,x,y,z,r,length,color){
 const o=new T.Mesh(new T.CylinderGeometry(r,r,length,24),new T.MeshStandardMaterial({color,roughness:.34,metalness:.55}))
 parent.add(o);o.position.set(x,y,z);o.rotation.z=Math.PI/2;o.castShadow=true;return o
 }
 rod(driver,0,0,0,.035,2.8,metal);rod(driver,.73,0,0,.157,1.43,orange)
 for(let i=0;i<8;i++)rod(driver,.21+.15*i,0,0,.162,.11,graphite)
 shade(5.54,3.04,1.3,3).rotation.z=-.63
 block(scene,graphite,5.6,-2.37,-1.62,1.8,.18,.68,.04)
 for(let j=0;j<10;j++)rod(scene,4.85+j*.165,-2.16,-1.62,.055,.38,metal).rotation.z=0
 for(let j=0;j<5;j++){
 const x=3.04+Math.sin(j*3)*.3,z=1.07+j*.18
 rod(scene,x,-2.39,z,.035,.22,metal);rod(scene,x+.1,-2.39,z,.072,.05,metal)
 }
 const lead=new T.Group();scene.add(lead);lead.userData.action='cable'
 for(let j=0;j<4;j++){
 const o=new T.Mesh(new T.TorusGeometry(.74+j*.08,.054,8,48),new T.MeshStandardMaterial({color:0x16171b}))
 lead.add(o);o.position.set(6.18,-2.4,.59);o.rotation.x=-Math.PI/2;o.castShadow=true
 }
 block(lead,graphite,5.42,-2.3,.49,.48,.31,.48,.04)
 for(let j=0;j<6;j++)block(lead,metal,5.23+j*.074,-2.31,.74,.042,.16,.03)
 const cradle=new T.Group();scene.add(cradle);cradle.position.set(1.04,-2.456,3.12)
 for(const x of [-.926,.926]){
 block(cradle,graphite,x,.053,0,.28,.104,.94,.026)
 block(cradle,graphite,x,.233,-.278,.23,.44,.125,.021).rotation.x=.413
 block(cradle,orange,x,.12,.342,.239,.132,.074,.018)
 }
 return {wings,pad,monitor,stand,driver,lead,cradle}
}
