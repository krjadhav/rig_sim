import * as T from 'three'

const vec=(...args)=>new T.Vector3(...args)
const cloth=0x21394a,knit=0x374f5d,rubber=0x14212b,pad=0x23313b,trim=0xe97232

// A ring loft gives each glove its changing cross section without separate
// capsule joints. Adjacent rings share normals, including across the seam.
function sculpt(build){
 const positions=[],colors=[],indices=[]
 function loft(rows,color,axis=vec(0,0,1)){
  const tangent=vec(),across=vec(),out=axis.clone(),point=vec()
  const sides=18
  const c=new T.Color(color)
  for(let i=0;i<rows.length;i++){
   const [x,y,z,r,h=r]=rows[i]
   tangent.fromArray(rows[Math.min(i+1,rows.length-1)]).sub(point.fromArray(rows[Math.max(i-1,0)])).normalize()
   across.crossVectors(out,tangent).normalize()
   out.crossVectors(tangent,across).normalize()
   const start=positions.length/3
   for(let j=0;j<sides;j++){
    const a=j*Math.PI*2/sides
    point.set(x,y,z).addScaledVector(across,r*Math.cos(a)).addScaledVector(out,h*Math.sin(a))
    positions.push(point.x,point.y,point.z)
    colors.push(c.r,c.g,c.b)
    if(i){
     const u=start+j,v=start+(j+1)%sides
     indices.push(u-sides,v-sides,u,v-sides,v,u)
    }
   }
  }
 }
 build(loft)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}

const wrist=vec(.69,-.91,.48)
function glove(pinch){
 return sculpt(loft=>{
  // Palm tapers towards the elastic cuff. Fingers cradle the far side of
  // the part while the thumb bears on its near face, clear of the socket.
  loft([
   [.79,-1.03,.57,.29,.24],[.69,-.91,.48,.314,.242],
   [.55,-.72,.345,.362,.261],[.43,-.51,.195,.397,.277],
   [.36,-.36,.095,.38,.277],[.32,-.24,.04,.331,.261],
   [.33,-.135,.017,.25,.208],[.355,-.068,.012,.14,.15],[.35,-.04,.012,0]
  ],cloth)
  for(let i=0;i<4;i++){
   const y=.008-i*.194,x=.32-i*.046,r=[.098,.105,.096,.081][i]
   const end=pinch&&i>0?.12:-[.28,.324,.267,.169][i]
   const tip=pinch&&i>0?y-.13:y+.13
   loft([
    [x+.13,y-.25,.066,r*1.19],[x+.068,y-.1,-.035,r*1.09],
    [x,y,-.13,r],[x-.07,y+.077,-.189,r*.96],
    [x-.12,y+.102,-.21,r*.9],
    [(x+end)*.5,y+.12,-.208,r*.95],
    [end+.09,tip,-.151,r*.84],[end+.043,tip,-.124,r*.83],
    [end,tip,-.11,r*.69],[end-.038,tip,-.102,r*.42],[end-.053,tip,-.099,0]
   ],i===0?knit:cloth)
  }
  // Opposing thumb with a reinforced pad and two flex ridges.
  const inset=pinch?.105:0
  loft([
   [.55,-.63,.4,.19,.165],[.42,-.42,.353,.206,.171],
   [.293,-.247,.299,.18,.157],[.211,-.145,.233,.151,.142],
   [.152,-.069,.193,.132,.133],[.132,-.049,.185,.126,.128],
   [.082,-.001,.169,.14,.138],[.014,.047,.144,.131,.129],
   [-.086+inset*.39,.083,.12,.127,.123],[-.132+inset*.68,.093,.117,.106,.107],
   [-.171+inset*.83,.099,.115,.064,.064],[-.19+inset,.102,.113,0]
  ],knit)
  loft([[.042,.037,.259,.054,.019],[-.002,.058,.273,.088,.017],
   [-.075+inset*.43,.092,.247,.088,.021],[-.131+inset*.76,.114,.219,.045,.018],
   [-.158+inset*.86,.122,.182,0]],pad)
  for(let i=0;i<2;i++){
   const x=.078+i*.038,y=-.03-i*.04
   loft([[x-.062,y-.055,.26,.005],[x,y,.303+i*.011,.009],[x+.074,y+.05,.26,.005]],cloth)
  }
  for(let i=0;i<3;i++){
   const y=-.42-i*.061,z=.415+i*.043
   loft([[.52+i*.045,y+.031,z,.005],[.587+i*.045,y,z+.016,.012],[.69+i*.045,y+.04,z-.051,.006]],rubber)
  }
  for(let i=0;i<4;i++){
   const x=.224+i*.048,y=-.48-i*.057,z=.419+i*.043
   loft([[x,y,z,.008],[x+.065,y-.041,z+.06,.013],[x+.113,y-.092,z+.068,.006]],pad)
  }
 })
}
function sleeve(){
 return sculpt(loft=>{
  const band=(from,to,r,c)=>loft([[0,from,0,r*.955],[0,from+.003,0,r],[0,to-.003,0,r],[0,to,0,r*.955]],c)
  loft([[0,-.045,0,.277],[0,.04,0,.323],[0,.1,0,.36],[0,.139,0,.405],
   [0,.156,0,.46],[0,.176,0,.471],[0,.191,0,.441],[0,.204,0,.459],
   [0,.26,0,.482],[0,.28,0,.457],[0,.304,0,.51],[0,.39,0,.533],
   [0,.47,0,.561],[0,.68,0,.638],[0,1,0,.72]],cloth)
  band(-.023,.104,.354,rubber)
  for(let i=0;i<6;i++)band(-.017+i*.012,-.01+i*.012,.362,pad)
  band(.061,.087,.368,trim)
  band(.121,.157,.43,knit)
  band(.167,.18,.476,pad)
 })
}

export function hands(scene,camera){
 const frame=new T.Group()
 frame.visible=false
 scene.add(frame)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 const grip=glove(false),precision=glove(true),fabric=sleeve()
 function mesh(geometry){
  const obj=new T.Mesh(geometry,material)
  obj.raycast=()=>{}
  frame.add(obj)
  return obj
 }
 const arms=[-1,1].map(side=>({side,hand:mesh(grip),arm:mesh(fabric)}))
 const center=vec(),half=vec(),corners=Array.from({length:8},()=>vec())
 const transform=new T.Matrix4(),start=vec(),end=vec(),up=vec(0,1,0)
 let held,kind
 function show(object,localCenter,size,type='part'){
  held=object;kind=type
  center.fromArray(localCenter);half.fromArray(size).multiplyScalar(.5)
  frame.visible=true
 }
 function hide(){
  held=null;frame.visible=false
 }
 function update(time){
  if(!held)return
  camera.updateWorldMatrix(true,false)
  held.updateWorldMatrix(true,false)
  frame.position.copy(camera.position)
  frame.quaternion.copy(camera.quaternion)
  transform.multiplyMatrices(camera.matrixWorldInverse,held.matrixWorld)
  let bottom=Infinity,top=-Infinity
  for(let i=0;i<8;i++){
   const p=corners[i]
   p.set(i&1?1:-1,i&2?1:-1,i&4?1:-1).multiply(half).add(center).applyMatrix4(transform)
   bottom=Math.min(bottom,p.y);top=Math.max(top,p.y)
  }
  // Intersect all twelve edges with a horizontal grip plane. This tracks
  // the actual silhouette even when a board turns edge-on during fitting.
  const y=T.MathUtils.lerp(bottom,top,kind==='part'?.36:.5)
  let left=Infinity,right=-Infinity,leftZ,rightZ
  for(let i=0;i<8;i++)for(const bit of [1,2,4]){
   if(i&bit)continue
   const a=corners[i],b=corners[i|bit]
   if(a.y===b.y)continue
   const t=(y-a.y)/(b.y-a.y)
   if(t<0||t>1)continue
   const x=T.MathUtils.lerp(a.x,b.x,t),z=T.MathUtils.lerp(a.z,b.z,t)
   if(x<left||x===left&&z>leftZ){left=x;leftZ=z}
   if(x>right||x===right&&z>rightZ){right=x;rightZ=z}
  }
  if(!Number.isFinite(left))return
  const two=kind==='part'&&right-left>1.09
  for(const {side,hand,arm} of arms){
   hand.visible=arm.visible=side===1||two
   if(!hand.visible)continue
   hand.geometry=two?grip:precision
   const scale=T.MathUtils.clamp(-(side<0?leftZ:rightZ)*.195,.26,1)
   hand.scale.set(side*scale,scale,scale)
   hand.position.set(side<0?left:right,y-.08*scale,side<0?leftZ:rightZ)
   const incline=Math.atan2(leftZ-rightZ,right-left)
   hand.rotation.set(0,T.MathUtils.clamp(incline,-.61,.61),side*.018*Math.sin(time*.003+side))
   hand.updateMatrix()
   start.copy(wrist).applyMatrix4(hand.matrix)
   const reach=Math.max(.12,-start.z)
   const view=reach*Math.tan(camera.fov*Math.PI/360)
   end.set(side*(.42*reach+scale*.3),-Math.max(view+start.y,reach*.39)-scale,.56*reach)
   arm.position.copy(start)
   arm.scale.set(scale,end.length(),scale)
   arm.quaternion.setFromUnitVectors(up,end.normalize())
  }
 }
 return {show,hide,update}
}
