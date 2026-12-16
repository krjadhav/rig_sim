export const slots=['Graphics card','Processor','Motherboard','Memory','Storage','Power supply','CPU cooler','Case']
const md='https://mdcomputers.in/product/',ved='https://www.vedantcomputers.com/'
export const parts=[
 [['PNY RTX PRO 4500','Blackwell · 32 GB GDDR7 ECC · 256-bit · PCIe 5.0 ×16 · 4 DisplayPort 2.1b · 200 W · full height · dual slot',497499,'https://computechstore.in/product/pny-nvidia-rtx-pro-4500-blackwell/']],
 [['AMD Ryzen 7 9700X','AM5 · 8 cores / 16 threads · 65 W TDP',27200,md+'amd/amd-ryzen-7-9700x-100-100001404wof-desktop-processor'],
 ['AMD Ryzen 9 9950X','AM5 · 16 cores / 32 threads · 170 W TDP · tray, check warranty',47500,ved+'amd-ryzen-9-9950x-tray-100-000001277']],
 [['MSI B850 Gaming Plus WiFi','ATX · AM5 · DDR5 · PCIe 5.0 ×16',19000,md+'msi-b850-gaming-plus-wifi-motherboard/'],
 ['MSI B850 Tomahawk Max','MAG WiFi · ATX · AM5 · DDR5 · PCIe 5.0 ×16',24740,ved+'msi-mag-b850-tomahawk-max-wifi']],
 [['Corsair Vengeance 32 GB','2 × 16 GB DDR5-6000 CL36 · CMK32GX5M2F6000C36',56980,md.slice(0,-1)+'?product_id=25481'],
 ['Corsair Vengeance 64 GB','2 × 32 GB DDR5-6000 CL40 · CMK64GX5M2D6000C40',115300,md+'corsair-ram/corsair-ram-vengeance-cmk64gx5m2d6000c40']],
 [['Samsung 990 PRO 1 TB','M.2 2280 · PCIe 4.0 ×4 NVMe',23530,md+'samsung-990-pro-1tb-nvme-ssd-mz-v9p1t0bw'],
 ['Samsung 990 PRO 2 TB','M.2 2280 · PCIe 4.0 ×4 NVMe',49880,md+'samsung-990-pro-2tb-nvme-ssd-mz-v9p2t0bw']],
 [['MSI MAG A750GL','750 W · PCIe 5 · 80 PLUS Gold · modular',8699,md+'msi-mag-a750gl-pcie5-gold-modular-smps/'],
 ['MSI MAG A850GL','850 W · PCIe 5 · 80 PLUS Gold · modular',8865,md+'msi-mag-a850gl-pcie5-gold-modular-smps']],
 [['DeepCool AK620 Zero Dark','AM5 · dual tower · 160 mm',7124,md+'deepcool-ak-series-zero-dark-cpu-air-cooler-r-ak620-bknpmn-e'],
 ['DeepCool AK400','AM5 · single tower · 155 mm',2730,md+'deepcool-ak-series-cpu-air-cooler-r-r-ak400-bknnmn-g-1']],
 [['Montech AIR 903 Max','ATX · 400 mm GPU · 180 mm cooler · four fans',9400,md+'montech-air-903-max-mid-tower-cabinet/'],
 ['Lian Li Lancool 216','ATX · 392 mm GPU · 180.5 mm cooler · three fans',7299,md+'lian-li-lancool-216-mid-tower-cabinet-g99-lan216x-in']]
]
export const initial=()=>({name:'Blackwell 01',pick:[0,0,0,0,1,1,0,0],owned:[true],quotes:{},step:0,job:0,assembly:3,collected:0})
export function bill(b){
 const rows=b.pick.map((j,i)=>{const [name,spec,price,url]=parts[i][j];return {name,spec,url,price:b.quotes[i+'-'+j]??price}})
 const sum=all=>rows.reduce((n,r,i)=>n+(all||!b.owned[i]?r.price:0),0)
 return {rows,total:sum(true),due:sum(false)}
}
export const loads=[['Idle',.08,.08],['Gaming',.55,.94],['AI inference',.25,1],['CPU render',1,.12],['Full load',1,1]]
export function simulate(b,load=4,room=25,fan=75){
 const [,cpu,board,ram,,psu,cooler,tower]=b.pick
 const [,c,g]=loads[load]
 const cpuW=(cpu?230:88)*c,gpuW=200*g
 const watts=Math.round(cpuW+gpuW+41+board*4+ram*5+fan*.12)
 const capacity=psu?850:750
 const air=room+watts/(fan*(tower?.74:.8))
 const core=Math.round(air+cpuW*(cooler?.43:.26)*Math.sqrt(75/fan))
 const gpu=Math.round(air+gpuW*.215*Math.sqrt(75/fan))
 const db=Math.round(10*Math.log10(10**((18+fan*.22)/10)+10**((20+g*20)/10)))
 return {watts,capacity,wall:Math.round(watts/.9),core,gpu,air:Math.round(air),db,hot:core>=95||gpu>=85,margin:capacity-watts}
}
