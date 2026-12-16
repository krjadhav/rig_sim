import {complete} from './assembly.js'
import {simulate,parts} from './engine.js'
export const jobs=[
 {title:'The edit suite',brief:'A video editor already has the RTX card. Keep the rest of the machine under ₹1.5 lakh and leave room for long editing sessions.',budget:150000,load:4,ambient:30,noise:41},
 {title:'Night shift',brief:'A recording studio needs 16 cores for overnight rendering. Balance cooling against a strict noise limit.',budget:205000,load:3,ambient:25,noise:37,cpu:true},
 {title:'Monsoon lab',brief:'Build a local AI workstation with 64 GB of memory and a 2 TB scratch drive. The room reaches 38°C.',budget:240000,load:2,ambient:38,noise:42,ram:true}
]
export function evaluate(b,j,fan){
 const job=jobs[j],s=simulate(b,job.load,job.ambient,fan)
 // Score on catalog prices so editing a quote or ownership cannot bypass the budget.
 const cost=b.pick.reduce((sum,k,i)=>sum+(i?parts[i][k][2]:0),0)
 return [
 ['Power on the assembled rig',b.job===complete],
 ['₹'+cost.toLocaleString('en-IN')+' / ₹'+job.budget.toLocaleString('en-IN'),cost<=job.budget],
 ...(job.cpu?[['16 CPU cores',!!b.pick[1]]]:[]),
 ...(job.ram?[['64 GB RAM',!!b.pick[3]],['2 TB SSD',!!b.pick[4]]]:[]),
 ['CPU '+s.core+'°C · below 95°C',s.core<95],
 ['GPU '+s.gpu+'°C · below 85°C',s.gpu<85],
 [s.db+' dBA · limit '+job.noise+' dBA',s.db<=job.noise]
 ]
}
