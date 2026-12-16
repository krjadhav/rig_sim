// World scale is ten scene units per metre. Bounds include shoulder clearance.
export const entrance={x:0,z:37}
export const carts=[[-11,21],[11,15]]
export const atBench=({x,z})=>Math.abs(x)<10 && z<=12
const barriers=[
 [-20,-12,6,16], [12,20,22,35],
 ...carts.map(([x,z])=>[x-4.65,x+4.65,z-3.45,z+3.45])
]
const clear=(x,z)=>!barriers.some(([left,right,back,front])=>x>left&&x<right&&z>back&&z<front)
export function walk(position,yaw,forward,right,distance){
 const scale=distance/Math.max(1,Math.hypot(forward,right))
 const x=position.x+scale*(right*Math.cos(yaw)-forward*Math.sin(yaw))
 const z=position.z-scale*(forward*Math.cos(yaw)+right*Math.sin(yaw))
 // Resolve axes separately so a diagonal approach slides along furniture.
 if(clear(x,position.z))position.x=Math.max(-15.8,Math.min(15.8,x))
 if(clear(position.x,z))position.z=Math.max(7,Math.min(39.8,z))
}
