// Millimetres. Model axes are case depth, vertical, and distance out from the PCB.
// Reported dimensions are body envelopes, not installation tolerances.
const msi='https://www.msi.com/'
const deep='https://www.deepcool.com/products/Cooling/cpuaircoolers/'
const cmk='https://help.corsair.com/hc/en-us/articles/34381966388881-RAM-Memory-Module-Dimensions'
const psu=w=>({size:[140,86,150],note:'Depth × height × width · modular leads excluded',url:msi+'Power-Supply/MAG-A'+w+'GL-PCIE5/Specification'})
const board=name=>({size:[244,305,1.6],note:'ATX width × height · nominal PCB thickness',url:msi+'Motherboard/'+name+'/Specification'})
const cpu=name=>({size:[40,40,4.5],note:'Approximate AM5 package · height estimated',url:'https://www.amd.com/en/products/processors/desktops/ryzen/9000-series/amd-ryzen-'+name+'.html'})
const ram={size:[7,135,35],note:'Per CMK module · thickness × length × height',url:cmk}
const ssd=n=>({size:[80,22,2.3],note:'Bare M.2 2280 · no add-on heatsink',url:'https://www.samsung.com/sec/support/model/MZ-V9P'+n+'T0BW/'})
export const dimensions=[
 [{size:[266.7,40.64,111.76],note:'10.5 × 4.4 in · 40.64 mm is two slot pitches, not measured shroud thickness. Bracket tabs excluded.',url:'https://www.pny.com/nvidia-rtx-pro-4500-blackwell-workstation-edition'}],
 [cpu('7-9700x'),cpu('9-9950x')],
 [board('B850-GAMING-PLUS-WIFI'),board('MAG-B850-TOMAHAWK-MAX-WIFI')],
 [ram,ram],[ssd(1),ssd(2)],[psu(750),psu(850)],
 [{size:[138,129,160],note:'Depth × width × tower height · two 120 mm fans',url:deep+'AK620-ZERO-DARK-High-Performance-CPU-Cooler/2022/16124.shtml'},
 {size:[97,127,155],note:'Depth × width × tower height · one 120 mm fan',url:deep+'AK400-Performance-CPU-Cooler-1700-AM5/2021/15222.shtml'}],
 [{size:[478,493,230],gpu:400,cooler:180,note:'Depth × height × width · three 140 mm intakes, one 140 mm exhaust',url:'https://www.montechpc.com/air-903-max'},
 {size:[480.9,491.7,235],gpu:392,cooler:180.5,note:'Depth × height × width · two 160 mm intakes, one 140 mm exhaust',url:'https://lian-li.com/product/lancool-216/'}]
]
export function layout(b){
 const spec=b.pick.map((j,i)=>dimensions[i][j])
 const sizes=spec.map(s=>s.size.map(n=>n/100))
 const centers=[
 [-2.16+sizes[0][0]/2,-.324,-.646+sizes[0][2]/2],
 [-1.043,1.073,-.679],[-.89,.513,-.843],[.065,1.073,-.532],
 [-.911,.182,-.779],[-1.465,-1.753,.053],
 [-1.041,1.073,-.656+sizes[6][2]/2],[.049,-2.465+sizes[7][1]/2,0]
 ]
 const clearance={gpu:spec[7].gpu-spec[0].size[0],cpu:spec[7].cooler-spec[6].size[2]}
 return {spec,sizes,centers,clearance}
}
