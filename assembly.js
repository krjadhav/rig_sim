// Slots 0–7 are catalog items. The second DIMM and case fans are included
// with their kits and have separate placement steps, without extra charges.
export const order=[2,1,3,8,4,6,5,9,10,0]
export const targets=['ATX mounting tray','AM5 socket','A2 slot','B2 slot','M.2 slot','CPU mount','Lower PSU bay','Front intake rail','Rear exhaust grille','PCIe x16 slot']
export const labels=['GPU','CPU','motherboard','RAM · A2','SSD','PSU','cooler','case','RAM · B2','front fans','rear fan']
export const catalogSlot=i=>i===8?3:i>=9?7:i
export const actions=[
 'Mount motherboard','Seat processor','Install RAM in A2','Install RAM in B2','Insert M.2 SSD',
 'Mount CPU cooler','Install power supply','Fit front intake fans','Fit rear exhaust fan',
 'Seat graphics card','Take screwdriver','Tighten upper screw','Tighten lower screw',
 'Take power cable','Connect 16-pin plug','Power on'
]
export const complete=actions.length
export const tools=order.length
export const gpuStep=order.indexOf(0)
export function migrate(build){
 if(build.assembly===2)return
 const n=build.job??0
 // Older builds fitted both DIMMs together and included fans with the case.
 build.job=n+(n>=3?1:0)+(n>=6?2:0)
 build.assembly=2
}
