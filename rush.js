import {simulate} from './engine.js'

export const calls={
 0:{client:'Aria · Colorist',symptom:'No picture',clue:'The display went black after the tower was moved. The fans still spin.',repair:'Restore GPU power'},
 3:{client:'Dev · Animator',symptom:'Half my memory',clue:'The BIOS sees only 16 GB of a 32 GB kit. Large scenes keep crashing.',repair:'Seat the matched pair'},
 6:{client:'Mira · Producer',symptom:'Ruined takes',clue:'It throttles during a render. The fan noise also bleeds into the mic.',repair:'Tune the fan curve'}
}
export const profiles=[
 {title:'Voice recording',load:0,ambient:23,temp:48,noise:28},
 {title:'CPU render',load:3,ambient:36,temp:66,noise:38},
 {title:'Final mix',load:1,ambient:29,temp:56,noise:40}
]
export function challenge(b,index,fan){
 const p=profiles[index],s=simulate(b,p.load,p.ambient,fan)
 return {...p,...s,ok:s.core<=p.temp&&s.db<=p.noise}
}
export function startShift(seconds=90,random=Math.random){
 const queue=[0,3,6]
 for(let i=2;i>0;i--){
 const j=Math.floor(random()*(i+1))
 ;[queue[i],queue[j]]=[queue[j],queue[i]]
 }
 return {queue,seconds,left:seconds,phase:'diagnose',index:0,mistakes:0,combo:0,score:0,stage:0,slots:[],fault:queue[0],fan:68,hold:0,paid:0}
}
export function tick(run,dt,b){
 if(['paused','lost','won','cleared'].includes(run.phase))return
 run.left=Math.max(0,run.left-dt)
 if(run.left===0){run.phase='lost';return}
 if(run.phase==='fix'&&run.fault===6){
 const result=challenge(b,run.stage,run.fan)
 run.hold=result.ok?run.hold+Math.min(.15,dt):0
 if(run.hold>=1.5){
 run.hold=0
 if(++run.stage===profiles.length)clear(run)
 }
 }
}
function clear(run){
 run.paid=500+run.combo*200
 run.score+=run.paid
 run.combo++
 run.phase='cleared'
 if(run.index===2){
 if(Number.isFinite(run.left))run.score+=Math.ceil(run.left)*10
 run.phase='won'
 }
}
export function play(run,action){
 if(run.phase==='cleared'&&action==='next'){
 run.fault=run.queue[++run.index];run.phase='diagnose';run.stage=0;run.slots=[]
 return
 }
 if(run.phase==='diagnose'){
 if(action===run.fault){run.phase='fix';return}
 }else if(run.phase==='fix'&&run.fault===3){
 if(run.slots.includes(action))return
 if(['A2','B2'].includes(action)){
 run.slots.push(action)
 if(run.slots.length===2)clear(run)
 return
 }
 }else if(run.phase==='fix'&&run.fault===0){
 if(action==='16pin'){clear(run);return}
 }else return
 run.mistakes++;run.combo=0;run.left=Math.max(0,run.left-5)
 if(!run.left)run.phase='lost'
}
