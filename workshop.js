import * as T from 'three'
import {block,texture,panel,glow} from './garage'
import {batch,cylinder,cable} from './hardware'
import {cycle,plant} from './cycles'
import {carts} from './motion'

const dark=0x21262a,iron=0x42484b,steel=0x999fa1,red=0xb6311d,amber=0xf39221
function group(parent,x,y,z){
 const obj=new T.Group()
 parent.add(obj);obj.position.set(x,y,z)
 return obj
}
function stencil(parent,text,x,y,z,width,color='#eee9dc'){
 const map=texture(768,128,c=>{
  c.fillStyle=color;c.textAlign='center';c.font='bold 98px monospace'
  c.fillText(text,384,98,744)
 })
 return panel(parent,map,x,y,z,width,width/6)
}
function concrete(){
 const map=texture(1024,1024,(c,w,h)=>{
  let seed=171
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  c.fillStyle='#aaa6a4';c.fillRect(0,0,w,h)
  // Layer fine aggregate over broad, softly blended variations in the slab.
  for(let i=0;i<620;i++){
   const x=random()*w,y=random()*h,g=c.createRadialGradient(x,y,0,x,y,random()*85+4)
   const rgb=random()>.48?'56,43,36':'248,243,230'
   g.addColorStop(0,'rgba('+rgb+',.11)');g.addColorStop(1,'rgba('+rgb+',0)')
   c.fillStyle=g;c.fillRect(x-90,y-90,180,180)
  }
  const pixels=c.getImageData(0,0,w,h)
  for(let i=0;i<pixels.data.length;i+=4){
   const grain=(random()-.5)*34
   for(let j=0;j<3;j++)pixels.data[i+j]+=grain
  }
  c.putImageData(pixels,0,0)
  for(let i=0;i<5;i++){
   c.strokeStyle='#24292344';c.lineWidth=1;c.strokeRect(i*256,0,256,h)
   c.strokeRect(0,i*256,w,256)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
// Long emitters and their soft spill are separate meshes so the material
// remains legible at a distance without one dynamic light per strip.
function strip(p,x,y,z,w,color,depth=1.8){
 const t=texture(128,64,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#ffffff00');g.addColorStop(.45,'#ffffff58')
  g.addColorStop(.5,'#ffffffef');g.addColorStop(.55,'#ffffff58');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const halo=panel(p,t,x,y,z,w,depth,.8)
 halo.material.color.setHex(color);halo.material.blending=T.AdditiveBlending
 block(p,new T.MeshBasicMaterial({color}),x,y,z+.025,w,.066,.08)
 return halo
}
function shell(p){
 const cement=concrete()
 const deck=new T.MeshStandardMaterial({map:cement,bumpMap:cement,bumpScale:.034,roughness:.33,metalness:.22})
 block(p,deck,0,-10,17,65,.25,52)
 // Approximate reflections of the ceiling LED strips by projecting mirrored
 // light positions onto the brushed floor, perturbed by aggregate texture.
 deck.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 floorPosition;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n floorPosition=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='varying vec3 floorPosition;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=cameraPosition-floorPosition;
   vec2 hit=floorPosition.xz-eye.xz*23.9/max(1.,eye.y);
   hit+=vec2(texture2D(map,vMapUv).r-.37,texture2D(map,vMapUv.yx).g-.37)*4.;
   vec2 d=abs(vec2(abs(hit.x)-19.,mod(hit.y-2.,16.)-8.));
   float sheen=exp(-.35*pow(max(0.,d.x-4.),2.)-.35*d.y*d.y);
   outgoingLight+=vec3(.33,.27,.2)*sheen;
   // Mirror the four cabinet underlights as soft streaks in the wax.
   vec2 strip=floorPosition.xz-eye.xz*.32/max(1.,eye.y);
   float along=max(abs(abs(strip.x)-22.)-5.3,0.);
   float nearZ=abs(strip.y-28.5),farZ=abs(strip.y-10.5);
   vec3 tint=strip.x<0.?vec3(.03,.88,.9):vec3(.5,.27,1.);
   if(farZ<nearZ&&strip.x>0.)tint=vec3(1.,.39,.1);
   outgoingLight+=tint*.68*exp(-along*along*2.-min(nearZ,farZ)*1.65);
   #include <opaque_fragment>
  `)
 }
 const shade=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,18,64,64,64)
  g.addColorStop(0,'#080604dc');g.addColorStop(1,'#08060400')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 for(const [x,z,w,d] of [...carts.map(([x,z])=>[x,z,11,8]),[-29.6,17,9,17],[29.6,17,9,17],[-22,8,18,10],[22,8,18,10],[-22,26,18,10],[22,26,18,10],[0,3,36,10]]){
  panel(p,shade,x,-9.83,z,w,d).rotation.x=-Math.PI/2
 }
 const wall=new T.MeshStandardMaterial({color:0xfff5df,map:cement,roughness:.95})
 block(p,wall,0,2,-7.5,65,25,.3)
 block(p,wall,0,2,42,65,25,.3)
 block(p,0xe3d9ce,0,14.7,17,65,.4,52)
 const sky=new T.MeshBasicMaterial({color:0xfff3d5})
 const floor=new T.MeshBasicMaterial({color:0xffcf83,transparent:true,opacity:.16,depthWrite:false})
 for(const sign of [-1,1]){
  const x=sign*31.85
  const hue=sign===1?0xaa5bff:0x1cefff
  const display=group(p,sign*21.7,6.95,-6.64)
  block(display,dark,0,0,0,18.85,11.94,.46,.16)
  for(let j=-5;j<=5;j++)block(display,iron,0,j,.26,18.2,.032,.045)
  for(const dx of [-5,5])block(display,steel,dx-sign*.8,-4.46,.86,1.39,.19,1.2)
  strip(display,0,5.76,.43,18.4,hue)
  strip(display,0,-5.76,.43,18.4,hue)
  cycle(display,-sign*.8,-1.27,1.12,hue,sign===1)
  batch(display)
  // A lit service shelf above the component wall and an overhead racetrack.
  strip(p,sign*22,.41,-6.64,19,hue,3)
  strip(p,sign*8,9.74,16.22,15.5,hue,1.02)
  const spill=new T.PointLight(hue,115,33,1.7)
  spill.position.set(22*sign,8,-1.2);p.add(spill)
  const ceiling=block(p,new T.MeshBasicMaterial({color:hue}),sign*30.92,13.9,17,.12,.16,49)
  ceiling.castShadow=false
  plant(p,sign*14.42,-9.875,38.67,1.4)
  plant(p,sign*30,-9.875,37.5,1.34)
  plant(p,sign*14.4,-9.875,3.05,1.44)
  // Slatted oak wall beneath the bicycle mounts.
  for(let i=0;i<38;i++)block(p,i%3?0xb78254:0x9d6d4c,sign*(12.5+i*.5),-4.74,-6.65,.43,10,.36)
  block(p,wall,x,2,17,.3,25,50)
  block(p,0x43464f,x-sign*.17,-6,17,.1,8,50)
  block(p,new T.MeshBasicMaterial({color:hue}),x-sign*.21,-2,17,.1,.24,50)
  block(p,dark,x-sign*.25,-9.35,17,.3,1,50)
  for(const z of [4,16,28,40]){
   block(p,iron,x-sign*.35,2,z,.55,24,.54)
   block(p,dark,x-sign*.56,2,z,.14,24,.83)
  }
  for(const z of [10,22,34]){
   block(p,dark,x-sign*.18,7.6,z,.24,6.2,10.6)
   block(p,sky,x-sign*.32,7.6,z,.055,5.7,10)
   for(let i=-2;i<=2;i++)block(p,iron,x-sign*.42,7.6,z+i*2,.17,5.8,.096)
   block(p,iron,x-sign*.42,7.6,z,.18,.14,10)
   block(p,iron,x-sign*.4,4.6,z,.7,.19,10.7)
   glow(p,0xffebc3,x-sign*.8,7.3,z,14,.13)
   if(sign<0)for(let k=0;k<5;k++){
    const pane=new T.Mesh(new T.PlaneGeometry(8,1.6),floor)
    p.add(pane);pane.rotation.x=-Math.PI/2;pane.position.set(-26,-9.85,z+k*1.8-4)
    pane.rotation.z=.16
   }
  }
  for(const z of [-3,10,26,38]){
   for(const dx of [7,19]){
    if(dx===7&&z<=10)continue
    const h=dx===19?14.14:13.98
    block(p,steel,sign*dx,h,z,9.42,.34,1.34,.14)
    block(p,sky,sign*dx,h-.19,z,9.16,.1,1.12)
    glow(p,0xffedca,sign*dx,h-.32,z,3,.32).scale.x=11
   }
  }
  // Tall storage cabinets flank the roller door.
  const bank=group(p,sign*22,-9.87,40.1)
  bank.rotation.y=Math.PI
  for(let i=-2;i<=2;i++){
   const dx=i*3
   block(bank,iron,dx,8,0,2.99,16,3.2,.08)
   block(bank,dark,dx,8,1.62,2.88,15.66,.11,.04)
   block(bank,steel,dx-1.12,7.75,1.77,.098,1.68,.17,.04)
   for(const h of [2,13])for(let j=0;j<5;j++)block(bank,iron,dx,h+.18*j,1.69,1.85,.076,.023)
   stencil(bank,'0'+(i+3),dx,11,1.7,1.86)
  }
  strip(bank,0,.24,1.74,14.9,hue)
  strip(bank,0,15.86,1.74,14.9,hue)
  batch(bank)
 }
 for(const z of [4,16,32,40]){
  block(p,iron,0,13.7,z,64,1,.46)
  block(p,dark,0,13.2,z,64,.11,.94)
 }
 // Under-cabinet lighting spills onto the polished floor.
 strip(p,0,-9.55,4.37,22.72,0x10edff,1.4)
 const spill=strip(p,0,-9.85,4.5,22.7,0x11ecff,6)
 spill.rotation.x=-Math.PI/2
 const kick=new T.PointLight(0x19daff,20,10,1.56)
 kick.position.set(0,-9,5.6);p.add(kick)
 // Insulated sectional door, rubber seals, rollers and ceiling tracks.
 const door=group(p,0,-9.87,41.6)
 door.rotation.y=Math.PI
 for(let i=0;i<6;i++){
  const y=1.7+i*3.42
  block(door,0x565d61,0,y,0,24,3.39,.28,.05)
  for(const x of [-9,-3,3,9]){
   block(door,iron,x,y,.15,5.75,2.8,.1,.06)
   block(door,i===4?sky:0x61686b,x,y,.22,5.46,2.54,.13,.06)
  }
  for(const x of [-11.86,0,11.86])block(door,steel,x,y+1.6,.34,.32,.52,.16)
 }
 for(const x of [-12.23,12.23]){
  block(door,dark,x,10.53,.2,.4,21,.8)
  block(door,steel,x,21,10,.35,.4,20)
 }
 block(door,dark,0,2.2,.46,2.32,.24,.43,.08)
 stencil(door,'BAY  01',0,8.7,.46,10)
 batch(door)
 // A high fascia above the workstation hides the edge of the lower roof.
 block(p,dark,0,10,15.9,32,1,.45)
 block(p,iron,0,11,-6.9,35,6,.35)
 block(p,dark,0,7.59,-6.38,12.8,2.05,.21,.06)
 block(p,amber,-6.17,7.59,-6.25,.14,1.77,.065)
 stencil(p,'ASSEMBLY   /   01',0,7.59,-6.24,11)
}
function rack(p,side,z){
 const rack=group(p,side*29.6,-9.87,z)
 rack.rotation.y=-side*Math.PI/2
 for(const x of [-4.66,0,4.66])for(const d of [-1.58,1.58]){
  block(rack,dark,x,6.2,d,.19,12.4,.19)
  for(let j=0;j<25;j++)block(rack,0x080b0d,x,.2+j*.48,d+.1,.07,.17,.01)
 }
 for(let j=0;j<4;j++){
  const y=.42+j*3.35
  block(rack,iron,0,y,0,9.4,.2,3.34)
  block(rack,amber,0,y,1.7,9.4,.3,.09)
  for(let i=0;i<4;i++){
   const x=-3.45+i*2.3
   if(j===1&&i<2){
    for(let k=0;k<2;k++){
     cylinder(rack,0x151516,x,y+.54+k*.91,0,1.06,.86,'y',36)
     cylinder(rack,iron,x,y+.98+k*.91,0,.68,.04,'y')
     cylinder(rack,dark,x,y+1+k*.91,0,.5,.05,'y')
    }
   }else if((i+j)%3===0){
    block(rack,0x2a404f,x,y+.84,0,2.03,1.44,2.74,.12)
    block(rack,iron,x,y+1.58,0,2.14,.19,2.82,.05)
    block(rack,dark,x,y+1.12,1.38,.85,.22,.06)
   }else{
    const h=1.54+((j+i*3)%4)*.29
    block(rack,i%2?0xb08355:0xb9956b,x,y+.11+h/2,0,2.08,h,2.48,.03)
    block(rack,0xd8b88a,x,y+h-.14,1.25,.33,.49,.02)
    block(rack,0xd8b88a,x,y+h+.12,0,.33,.02,2.49)
    block(rack,0xf4edda,x-.42,y+.64,1.25,.78,.48,.03)
    for(let k=0;k<9;k++)block(rack,iron,x-.72+.071*k,y+.65,1.27,k%2?.025:.05,.25,.012)
   }
  }
 }
 batch(rack)
}
function trolley(p,x,z,objects,drawers){
 const t=group(p,x,-9.87,z)
 const paint=x<0?red:0x224c60
 for(const dx of [-2.46,2.46])for(const dz of [-1.42,1.42]){
  cylinder(t,0x151719,dx,.56,dz,.55,.38)
  cylinder(t,steel,dx,.56,dz,.24,.41)
  block(t,iron,dx,.99,dz,.38,.72,.23)
 }
 block(t,paint,0,4.32,0,6,6.25,3.8,.14)
 block(t,dark,0,4.33,1.89,5.7,5.8,.11)
 strip(t,0,7.2,2.12,5.9,x<0?0x36d7fe:0xb278ff,.4)
 block(t,dark,0,7.49,0,6.24,.26,4,.07)
 block(t,0x414242,0,7.64,0,6,.05,3.75)
 for(let i=0;i<5;i++){
  const y=2.08+i*1.13
  const tray=group(t,0,y,0)
  block(tray,paint,0,0,2,5.62,1.065,.17,.04)
  block(tray,iron,0,.24,2.1,5.43,.32,.14)
  block(tray,steel,0,.36,2.19,5.45,.06,.07)
  block(tray,dark,0,-.48,.3,5.6,.1,3.45)
  for(const dx of [-2.74,2.74])block(tray,paint,dx,-.09,.3,.09,.8,3.4)
  for(let k=0;k<8;k++)cylinder(tray,k%3?steel:amber,-2.25+k*.63,-.26,1.16,.142,1.3)
  tray.userData={label:'tool drawer '+(5-i),drawer:true,open:false}
  objects.push(tray);drawers.push(tray)
  batch(tray)
 }
 for(const dz of [-1.4,1.4])block(t,iron,-3.36,6.74,dz,.79,.2,.2)
 cylinder(t,steel,-3.67,6.74,0,.136,3.03)
 batch(t)
}
function prop(p,objects,label,x,z,r){
 const g=group(p,x,-2.2,z)
 g.userData={label,r}
 objects.push(g)
 return g
}
function kit(p,objects){
 const lamp=prop(p,objects,'work light',-9.45,21.28,1.05)
 block(lamp,dark,0,.12,0,1.72,.24,1.24,.08)
 block(lamp,amber,0,.93,0,1.61,1.38,.55,.11)
 block(lamp,dark,0,.94,.28,1.4,1.17,.08,.055)
 const lens=block(lamp,new T.MeshBasicMaterial({color:0xfff8db}),0,.93,.34,1.16,.92,.05)
 const bulb=new T.PointLight(0xffdc98,18,14,1.6)
 lamp.add(bulb);bulb.position.set(0,1,.72)
 const halo=glow(lamp,0xffcd7a,0,.91,.41,3.5,.35)
 cable(lamp,[[-.54,1.6,0],[-.52,1.98,0],[.52,1.98,0],[.54,1.6,0]],.085)
 lamp.userData.toggle=()=>{
  halo.visible=bulb.visible=!bulb.visible
  lens.material.color.setHex(bulb.visible?0xfff8db:0x636568)
 }
 const mug=prop(p,objects,'coffee mug',-12.45,21.85,.81)
 cylinder(mug,0xf2e3cb,0,.61,0,.546,1.21,'y',48)
 cylinder(mug,0x321d14,0,1.22,0,.49,.008,'y',48)
 cylinder(mug,red,0,.33,0,.55,.14,'y',48)
 cable(mug,[[.49,.96,0],[.94,.95,0],[.94,.37,0],[.49,.32,0]],.086,0xe2d4b9)
 stencil(mug,'01',0,.76,.55,.81,'#23262b')
 const tin=prop(p,objects,'contact cleaner',9.25,15.55,.57)
 cylinder(tin,steel,0,1.18,0,.49,2.34,'y')
 cylinder(tin,0x1a455b,0,1.18,0,.5,2.2,'y')
 cylinder(tin,red,0,2.61,0,.5,.57,'y')
 for(const y of [.43,1.94])cylinder(tin,amber,0,y,0,.51,.13,'y')
 stencil(tin,'CLEAN',0,1.18,.51,.86)
 const box=prop(p,objects,'bit set',12.16,15.1,1.28)
 block(box,amber,0,.27,0,2.08,.54,1.44,.09)
 block(box,dark,0,.55,0,1.97,.12,1.36,.04)
 block(box,steel,0,.34,.74,.55,.27,.07,.03)
 for(let k=0;k<9;k++)cylinder(box,steel,-.79+.197*k,.65,0,.058,1)
}
export function workshop(scene){
 const root=group(scene,0,0,0),objects=[],drawers=[]
 shell(root)
 rack(root,-1,17);rack(root,1,17)
 for(const [x,z] of carts)trolley(root,x,z,objects,drawers)
 kit(root,objects)
 const fill=new T.PointLight(0xffecd1,68,38,1.45)
 fill.position.set(-5,8,20);root.add(fill)
 const cool=new T.PointLight(0xcbe3ff,59,31,1.45)
 cool.position.set(9,6,32);root.add(cool)
 root.traverse(o=>{o.castShadow=false})
 batch(root)
 return {root,objects,drawers}
}
