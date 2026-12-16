// Only the first eight slots have separate catalog prices. Kits provide the rest.
export const labels=['GPU','CPU','Motherboard','RAM · A2','SSD','PSU','Cooler','Case','RAM · B2','Front fans','Rear fan',
 'Fastener kit','Board screw','GPU screw','GPU screw','24-pin ATX','8-pin EPS','16-pin GPU']
export const catalogSlot=i=>i===8?3:i===9||i===10?7:i
export const stations=[
 {name:'Logic',x:-22,z:26,slots:[2,1,3,8]},
 {name:'Power & storage',x:22,z:26,slots:[4,5,0]},
 {name:'Cooling',x:-22,z:8,slots:[6,9,10]},
 {name:'Tools & cables',x:22,z:8,slots:[11,15,16,17]}
]
export const supplies=stations.flatMap(s=>s.slots)
export const stationFor=id=>stations.find(s=>s.slots.includes(id))
export const order=[2,11,12,1,3,8,4,6,5,9,10,0,13,14,15,16,17]
export const targets=['ATX tray','Top standoff','Bottom standoff','AM5 socket','A2 slot','B2 slot','M.2 slot','CPU mount','PSU bay','Intake rail','Rear grille','PCIe x16','Upper bracket','Lower bracket','ATX header','CPU power','GPU power']
export const actions=[
 'Mount motherboard','Fasten upper standoff','Fasten lower standoff','Seat processor','Install RAM in A2','Install RAM in B2','Insert M.2 SSD',
 'Mount CPU cooler','Install power supply','Fit front intake fans','Fit rear exhaust fan',
 'Seat graphics card','Fasten upper bracket','Fasten lower bracket',
 'Connect 24-pin ATX','Connect 8-pin EPS','Connect 16-pin GPU','Power on'
]
export const complete=actions.length
export const kind=id=>id===undefined?'power':id>=15?'cable':id>=11?'screw':'part'
export function migrate(build){
 if(build.assembly===3)return
 const n=build.job??0
 const old=build.assembly===2?n:n+(n>=3?1:0)+(n>=6?2:0)
 // Keep completed builds online. Intermediate saves resume at the first
 // unfinished operation, including the newly manual power connections.
 build.job=[0,1,4,5,6,7,8,9,10,11,12,12,13,14,14,14,complete][old]??0
 build.collected=old?supplies.length:0
 build.assembly=3
}
export const gpuStep=11
