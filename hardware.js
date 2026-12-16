import pcbUrl from './textures/pcb.webp'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {block,texture,glow,panel,surface} from './garage'

const black=0x141519, graphite=0x303235, alloy=0x97999c
const tau=Math.PI*2
// Batch rigid detail within each selectable part. Keep rotors, plugs and labels independent.
export function batch(group,excluded=[]){
 const sets=new Map()
 for(const m of group.children){
 if(!m.isMesh||!m.material.isMeshStandardMaterial||m.material.map||excluded.includes(m))continue
 const k=[m.material.color.getHex(),m.material.metalness,m.material.roughness,m.material.side,m.castShadow].join()
 if(!sets.has(k))sets.set(k,[])
 sets.get(k).push(m)
 }
 for(const set of sets.values()){
 if(set.length<3)continue
 const geo=mergeGeometries(set.map(m=>{
 m.updateMatrix()
 const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 return g.applyMatrix4(m.matrix)
 }))
 if(!geo)continue
 const merged=new T.Mesh(geo,set[0].material)
 merged.castShadow=set[0].castShadow;merged.receiveShadow=true
 group.remove(...set);group.add(merged)
 }
}

export function cylinder(parent,color,x,y,z,r,d,axis='z',segments=24){
 const mat=color.isMaterial?color:new T.MeshStandardMaterial({color,metalness:.61,roughness:.36})
 const m=new T.Mesh(new T.CylinderGeometry(r,r,d,segments),mat)
 m.position.set(x,y,z)
 if(axis==='z')m.rotation.x=Math.PI/2
 if(axis==='x')m.rotation.z=Math.PI/2
 parent.add(m);m.castShadow=m.receiveShadow=true;return m
}
export function screw(p,x,y,z,r=.04){
 cylinder(p,0x161717,x,y,z,r*1.3,.012)
 cylinder(p,0x65676a,x,y,z+.009,r,.022,'z',12)
 for(const a of [.52,2.09])block(p,0x090909,x,y,z+.021,r*1.5,r*.29,.003).rotation.z=a
}
export function cable(p,coords,r=.025,color=0x151619){
 const curve=new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v)))
 const m=new T.Mesh(new T.TubeGeometry(curve,36,r,8,false),new T.MeshStandardMaterial({color,roughness:.56}))
 m.castShadow=m.receiveShadow=true;p.add(m);return m
}
export function grille(p,x,y,z,w,h,axis='x',pitch=.073,solid=false){
 const map=texture(128,224,c=>{
 c.fillStyle='#ffffff';c.fillRect(0,0,128,224)
 if(!solid)c.globalCompositeOperation='destination-out'
 c.fillStyle='#030304'
 for(const [cx,cy] of [[32,56],[96,168],[-32,168],[160,56]]){
 c.beginPath()
 for(let i=0;i<6;i++)c.lineTo(cx+55*Math.sin(i*tau/6),cy+55*Math.cos(i*tau/6))
 c.closePath();c.fill()
 }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(w/pitch,h/(pitch*1.75))
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,alphaTest:.41,color:0x46484c,metalness:.55,roughness:.42,side:T.DoubleSide}))
 m.position.set(x,y,z)
 if(axis==='x')m.rotation.y=Math.PI/2
 if(axis==='y')m.rotation.x=-Math.PI/2
 m.receiveShadow=true;p.add(m);return m
}
export function fan(parent,x,y,z,r,lit,fans,lights){
 const mount=new T.Group(),rotor=new T.Group()
 parent.add(mount);mount.add(rotor);mount.position.set(x,y,z);mount.rotation.y=Math.PI/2;fans.push(rotor)
 const band=new T.Mesh(new T.CylinderGeometry(r*1.015,r*1.015,.19,64,1,true),new T.MeshStandardMaterial({color:black,side:T.DoubleSide}))
 band.rotation.x=Math.PI/2;mount.add(band)
 for(const sign of [-1,1]){
 for(const side of [-1,1]){
 const a=sign*r*.89,b=side*r*.89
 block(mount,graphite,a,b,0,r*.34,r*.34,.2,.05)
 screw(mount,a,b,.103,.032)
 const strut=block(mount,black,a*.44,b*.44,-.093,r*1.24,.056,.034)
 strut.rotation.z=Math.atan2(b,a)
 }
 const ring=new T.Mesh(new T.TorusGeometry(r,.04,10,64),new T.MeshStandardMaterial({color:graphite}))
 ring.position.z=.085*sign;mount.add(ring)
 }
 // A swept fan blade with a twisted leading edge.
 const blade=new T.PlaneGeometry(1,1,12,6),pos=blade.attributes.position
 for(let i=0;i<pos.count;i++){
 const u=pos.getX(i)+.5,v=pos.getY(i)
 const radius=r*(.23+.72*u-.10*v*v)
 const a=.55*u*u+v*(1.04-.37*u)
 pos.setXYZ(i,radius*Math.cos(a),radius*Math.sin(a),v*(.11+.045*u))
 }
 blade.computeVertexNormals()
 const bladeMat=new T.MeshStandardMaterial({color:lit?0x606672:0x282a2d,roughness:.44,metalness:.24,side:T.DoubleSide})
 for(let j=0;j<9;j++){
 const m=new T.Mesh(blade,bladeMat);m.rotation.z=j*tau/9;rotor.add(m)
 }
 cylinder(rotor,black,0,0,0,r*.31,.18)
 cylinder(rotor,0x36383a,0,0,.095,r*.27,.01)
 const emblem=texture(128,128,c=>{
 c.fillStyle='#c1c2c6';c.transform(1,0,-.32,1,21,0)
 for(let j=0;j<3;j++)c.fillRect(29+j*25,28,14,72)
 })
 panel(rotor,emblem,0,0,.103,r*.45,r*.45)
 if(lit){
 const map=texture(512,512,c=>{
 const g=c.createLinearGradient(20,0,320,480)
 g.addColorStop(0,'#99e6ff');g.addColorStop(.45,'#ebfaff');g.addColorStop(1,'#63a6ff')
 c.strokeStyle=g;c.lineWidth=10;c.shadowColor='#469fff';c.shadowBlur=24
 c.beginPath();c.arc(256,256,202,0,tau);c.stroke();c.stroke()
 })
 for(const side of [-1,1]){
 const halo=panel(mount,map,0,0,.13*side,r*2.46,r*2.46)
 lights.push(halo)
 if(side<0)halo.rotation.y=Math.PI
 }
 lights.push(glow(mount,0x4b99ff,0,0,.18,2,.19))
 }
 batch(mount)
}

export function board(p,variant){
 const pcb=new T.MeshStandardMaterial({map:surface(pcbUrl),roughness:.47,metalness:.19})
 block(p,pcb,-.59,.39,-.843,3,3.32,.016)
 for(const x of [-1.99,-.41,.82])for(const y of [-1.18,.14,1.93])screw(p,x,y,-.83,.038)
 for(let i=0;i<14;i++){
 const x=-1.53+i*.131
 block(p,0x474749,x,1.71,-.747,.11,.14,.136,.009)
 cylinder(p,alloy,x,1.58,-.753,.048,.134)
 cylinder(p,graphite,x,1.58,-.682,.034,.009)
 }
 // VRM heatsinks, IO shield, memory locks, PCIe clips and headers.
 block(p,graphite,-1.76,1.05,-.56,.5,1.64,.53,.03)
 block(p,graphite,-.8,1.9,-.67,1.85,.23,.3,.015)
 for(let i=0;i<14;i++){
 block(p,black,-1.76,1.32+.033*i,-.283,.44,.016,.02).rotation.z=-.38
 block(p,black,-1.41+.1*i,1.9,-.51,.027,.22,.021).rotation.z=-.36
 }
 for(let i=0;i<4;i++){
 const x=.15+i*.14
 block(p,black,x,1,-.75,.108,1.5,.17)
 block(p,0x76603d,x,1,-.659,.029,1.32,.012)
 for(const y of [.26,1.74])block(p,alloy,x,y,-.65,.078,.1,.11)
 }
 for(let i=0;i<3;i++){
 const w=i===1?.65:2.04,y=-.32-i*.36
 block(p,i?black:alloy,-1.77+w/2,y,-.744,w,.129,.178,.012)
 block(p,0x100f0e,-1.77+w/2,y,-.65,w-.054,.057,.014)
 block(p,graphite,-1.75+w,y,-.65,.13,.14,.119,.02)
 for(let k=0;k<w*29;k++)block(p,0xc89a4a,-1.71+k*.032,y,-.64,.009,.03,.009)
 }
 for(let j=0;j<5;j++){
 const x=-1.81+j*.41
 block(p,black,x,-1.2,-.78,.31,.095,.128)
 for(let k=0;k<7;k++)block(p,0xbb9b5b,x-.128+k*.042,-1.2,-.688,.016,.016,.11)
 }
 for(let j=0;j<8;j++){
 const y=-1+j*.126
 cylinder(p,0x939697,-1.941,y,-.735,.055,.176)
 cylinder(p,graphite,-1.941,y,-.641,.039,.013)
 }
 block(p,variant?0x535659:graphite,.55,-.78,-.715,.49,.64,.21,.025)
 for(let i=0;i<9;i++)block(p,black,.55,-.95+i*.043,-.603,.435,.016,.018).rotation.z=-.33
 block(p,black,.795,1.138,-.677,.181,.572,.316)
 block(p,0x161719,-1.49,1.97,-.62,.4,.166,.33)
 // AM5 contact bed, steel retention frame, hinge and lever.
 block(p,black,-.778,1,-.775,.729,.717,.103,.013)
 block(p,0xb99053,-.778,1,-.714,.451,.394,.016)
 for(let j=0;j<21;j++){
 block(p,0x685634,-.983+.0205*j,1,-.705,.004,.387,.002)
 block(p,0x685634,-.778,.816+.0184*j,-.705,.442,.004,.002)
 }
 for(const sign of [-1,1]){
 block(p,alloy,-.778+sign*.299,1,-.695,.079,.572,.061,.009)
 block(p,alloy,-.778,1+sign*.266,-.695,.663,.074,.061,.008)
 }
 cylinder(p,alloy,-.778,1.321,-.688,.036,.515,'x')
 cylinder(p,alloy,-.396,1,-.66,.015,.651,'y')
 // Four SATA data ports and the keyed M.2 edge socket.
 for(const x of [.507,.731])for(const y of [-.23,-.046]){
 block(p,black,x,y,-.749,.205,.162,.17,.012)
 block(p,0x070a0e,x,y,-.66,.17,.089,.012)
 block(p,0xcd9c5c,x,y,-.652,.114,.012,.01)
 block(p,0xcd9c5c,x+.055,y+.014,-.652,.01,.027,.01)
 }
 block(p,black,-.105,.03,-.784,.074,.258,.091)
 for(let i=0;i<13;i++)block(p,0xac8243,-.151,-.075+i*.017,-.774,.03,.009,.01)
 // Rear USB receptacles face out of the case.
 for(let i=0;i<5;i++){
 const y=.486+i*.253
 block(p,alloy,-2.08,y,-.614,.127,.208,.336,.008)
 block(p,0x090a0c,-2.149,y,-.614,.016,.133,.271)
 block(p,i<3?0x287ab2:0x474749,-2.162,y-.021,-.614,.026,.033,.224)
 }
 const title=texture(512,96,c=>{
 c.fillStyle='#d9dbdc';c.font='bold italic 62px Arial';c.fillText(variant?'MAG B850':'B850 GAMING',12,72)
 })
 panel(p,title,-.583,.206,-.809,.94,.16)
}

export function loom(p){
 for(let j=0;j<11;j++){
 const y=.905+j*.047
 cable(p,[[.79,y,-.55],[.85,y,-.212],[1.19,y-.041,.014],[1.46,y-.06,-.199],[1.48,y-.05,-.95]],.022,j%4===0?0x686867:0x28292a)
 }
 for(const x of [.929,1.28])block(p,black,x,1.086,-.036,.055,.569,.115,.009)
 for(let j=0;j<7;j++){
 const x=-1.64+j*.047
 cable(p,[[x,1.972,-.46],[x,2.09,-.35],[x+.26,2.134,-.56],[x+.49,2.136,-.97]],.021,0x333335)
 }
 for(let j=0;j<5;j++){
 const x=.05+j*.043
 cable(p,[[x,-1.2,-.64],[x+.14,-1.32,-.43],[x+.86,-1.33,-.45],[x+1.19,-1.08,-.977]],.02,0x252627)
 }
}

export function chassis(p,variant){
 // Folded steel flanges and a perforated removable fascia.
 for(const y of [-2.25,2.25]){
 block(p,graphite,0,y,0,4.6,.12,2.25,.026)
 block(p,black,0,y,1.12,4.54,.089,.025,.01)
 for(let j=0;j<9;j++)block(p,black,-1.93+j*.47,y,1.14,.146,.032,.012,.006)
 }
 for(const x of [-2.22,2.22]){
 for(const z of [-1.05,1.05])block(p,graphite,x,0,z,.14,4.5,.14,.019)
 for(const y of [-2.12,-1.64,1.67,2.12])screw(p,x,y,1.116,.043)
 block(p,black,x*.865,-2.39,0,.375,.17,1.94,.036)
 block(p,0x555556,x*.865,-2.35,0,.36,.024,1.96)
 }
 block(p,black,0,0,-1.07,4.5,4.5,.1)
 for(const z of [-1,1]){
 block(p,black,2.33,0,z,.21,4.55,.12,.045)
 block(p,0x666666,2.392,0,z,.071,4.54,.124,.025)
 }
 for(const y of [-2.225,2.225])block(p,black,2.329,y,0,.21,.16,2.1,.032)
 grille(p,2.391,0,0,1.93,4.36,'x',.055)
 grille(p,-2.274,1.22,.2,1.76,1.74,'x',.11)
 grille(p,-.37,2.312,0,3.44,1.82,'y',.071,true)
 grille(p,-.37,2.188,0,3.44,1.82,'y',.071,true)
 for(let j=0;j<7;j++){
 const y=-.052-j*.187
 block(p,graphite,-2.204,y,.064,.079,.148,1.93,.014)
 grille(p,-2.16,y,.064,1.72,.099,'x',.091,true)
 }
 block(p,graphite,-2.212,-1.747,.053,.125,.939,2.059)
 block(p,graphite,-2.212,.209,.053,.125,.294,2.059)
 block(p,graphite,-2.212,1.217,-.809,.125,1.765,.371)
 for(let i=0;i<5;i++){
 const y=.584+.277*i
 block(p,alloy,-2.299,y,-.79,.09,.194,.34)
 block(p,black,-2.347,y,-.79,.019,.136,.271)
 }
 // Cable channels and retained disk sled
 block(p,graphite,1.53,0,-.869,.85,4.34,.253,.058)
 for(const y of [1.26,-.11,-1.39]){
 block(p,0x0b0c0d,1.38,y,-.723,.49,1.083,.066,.032)
 for(let i=0;i<11;i++)block(p,0x29292a,1.38,y-.455+i*.09,-.681,.426,.068,.03)
 for(const x of [1.76,1.11])screw(p,x,y+.41,-.749)
 }
 block(p,black,1.75,.37,-.49,.21,3.56,.42,.026)
 for(let j=0;j<12;j++)block(p,0x080809,1.75,-1+j*.256,-.279,.114,.05,.01)
 for(const x of [.56,1.78])block(p,graphite,x,-1.822,.114,.065,.73,1.74)
 for(const y of [-2.11,-1.79,-1.47]){
 block(p,black,1.17,y,.165,1.29,.063,1.75,.014)
 block(p,graphite,1.17,y,1.027,1.27,.104,.069,.013)
 for(const x of [.66,1.68])screw(p,x,y,1.065,.026)
 }
 grille(p,1.17,-1.435,.17,1.08,1.52,'y',.098,true)
 for(let j=0;j<2;j++){
 block(p,alloy,1.77,2.312,.067+.271*j,.322,.018,.157,.008)
 block(p,black,1.77,2.323,.067+.271*j,.287,.011,.128)
 block(p,0x2d779b,1.77,2.332,.067+.271*j,.242,.01,.049)
 cylinder(p,black,1.63+j*.245,2.323,-.444,.075,.034,'y')
 }
 cylinder(p,alloy,1.94,2.321,.82,.161,.026,'y')
 cylinder(p,black,1.94,2.339,.82,.14,.023,'y')
 cylinder(p,new T.MeshBasicMaterial({color:0xff9446}),1.94,2.355,.82,.06,.012,'y')
}

export function heatsink(p,single,fans,lights){
 for(let j=0;j<2-single;j++){
 const x=(single?-.888:-1.238)+j*.717
 block(p,black,x,1,-.029,.459,1.075,1.064)
 for(let k=0;k<34;k++)block(p,0x65696d,x,.439+k*.034,.013,.503,.012,1.238)
 for(const dy of [-.437,-.28,.28,.437]){
 const curve=[[x,1+dy,.712],[x,1+dy,-.354],[-.771,1+dy*.45,-.539]]
 cable(p,curve,.035,0x999797)
 }
 block(p,0x35373b,x,1,.678,.544,1.241,.087,.021)
 block(p,black,x,1,.725,.487,1.163,.021,.008)
 for(let k=0;k<20;k++){
 const y=.459+k*.056
 for(let a=0;a<7;a++){
 const m=block(p,(a+k)%2?0x252628:0x343537,x-.194+a*.064,y,.739,.061,.054,.009)
 m.rotation.y=(a+k)%2?.09:-.094
 }
 }
 for(const y of [.483,1.517])for(const dx of [-.158,.158])screw(p,x+dx,y,.743,.024)
 for(const y of [.48,1.52])block(p,graphite,x+.345,y,0,.159,.178,1.185)
 fan(p,x+.359,1,.014,.57,false,fans,lights)
 for(const y of [.59,1.41])cable(p,[[x+.397,y,.547],[x+.343,y,.62],[x+.242,y,.635]],.012,alloy)
 }
}

export function supply(p,high){
 block(p,black,-1.23,-1.78,0,1.95,.8,2,.038)
 grille(p,-1.21,-1.376,.01,1.67,1.65,'y',.07,true)
 for(const x of [-2.114,-.35])for(const y of [-2.088,-1.479])screw(p,x,y,1.006,.027)
 for(let j=0;j<12;j++)block(p,0x353638,-1.95+j*.12,-1.77,1.01,.027,.646,.009).rotation.z=-.43
 const sticker=texture(768,192,c=>{
 c.fillStyle='#15171a';c.fillRect(0,0,768,192);c.fillStyle='#efefec'
 c.font='italic bold 93px Arial';c.fillText(high?'MAG A850GL':'MAG A750GL',41,115)
 c.fillStyle='#b1ad9c';c.font='26px monospace';c.fillText('POWER SUPPLY    /    PCIe 5.0',46,155)
 c.fillStyle='#bf9c58';c.fillRect(655,31,85,114);c.fillStyle='#211d16';c.font='bold 47px Arial';c.fillText('80',670,87);c.font='bold 20px Arial';c.fillText('GOLD',666,122)
 })
 panel(p,sticker,-1.23,-1.78,1.026,1.61,.403)
 for(let i=0;i<7;i++){
 const z=.69-i*.09
 cable(p,[[-.276,-1.563,z],[-.047,-1.604,z],[.19,-1.802,z-.19],[.31,-1.911,z-1.35]],.036,0x232329)
 }
}
