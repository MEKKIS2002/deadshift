// Embedded so reloads also work with the offline file:// build. No network or
// asynchronous decoder on the first trigger pull. See reload-credits.txt.
function decodePCM(data){
 const raw=atob(data),buf=ac.createBuffer(1,raw.length/2,32000)
 const samples=buf.getChannelData(0)
 for(let n=0;n<samples.length;n++){
  const bits=raw.charCodeAt(2*n)|(raw.charCodeAt(2*n+1)<<8)
  samples[n]=(bits<<16>>16)/32768
 }
 return buf
}
function reloadSamples(){
 for(const [name,data] of Object.entries(reloadPCM))library[name]=decodePCM(data)
}
function reloadCues(i,ammo,count,quiet=signature(i)?.base===27){
 const id=frameGun(i),empty=ammo===0,cues=[]
 const gain=quiet?.29:.54
 const add=(at,key,v=.54,pitch=1)=>cues.push({at,key,v:v*gain,pitch})
 if([17,20,22].includes(id)){
  add(0,'revolver_magout',.61);add(.45,'revolver_magin',.67);add(.8,'revolver_cock',.49)
 }else if([4,19,24].includes(id)){
  add(0,'shotgun_open',.39);add(.33,'shotgun_insert',.5)
  if(count>1)add(.52,'shotgun_insert',.49,.95)
  add(.76,'shotgun_close',.52)
 }else if(id===2||id===6){
  const n=Math.min(7,count)
  for(let j=0;j<n;j++)add((j+1)*(empty?.72:.93)/n,'shotgun_insert',.43,.99+.035*(j%3))
  if(empty)add(.72,'shotgun_rack',.42)
 }else if(id===8){
  if(empty)add(0,'rifle_bolt_open',.45)
  add(.2,'batrifle_magout');add(.49,'batrifle_magin')
  if(empty)add(.79,'rifle_bolt_closed',.48)
 }else{
  const family=id===7?'lmg':sidearm(i)?'hpistol':[1,12,23,27].includes(id)?'smg':[3,11,25,26].includes(id)?'batrifle':'ltrifle'
  const pitch=id===14||id===26?.94:1
  add(0,family+'_magout',.54,pitch)
  add(empty?.4:.57,family+'_magin',.64,pitch)
  if(empty)add(family==='hpistol'?.8:.73,id===0||id===13?'pistol_bolt_closed':family+'_cock',.49,pitch)
 }
 return cues
}
// Advance on simulation time. Cancelling, swapping or pausing cannot trigger
// later mechanical sounds from the previous reload.
function beginReloadAudio(i){
 const count=Math.min(cap(i)-p.ammo[i],p.reserve[i]),empty=!p.ammo[i]
 const resuming=empty&&!!p.magOut?.[i]
 const cues=reloadCues(i,p.ammo[i],count,has('silencer',i)).filter(q=>!resuming||!q.key.endsWith('_magout'))
 p.reloadAudio={i,duration:p.re,index:0,cues,count,empty,resuming,feed:feedType(i)}
 advanceReloadAudio(i)
}
function advanceReloadAudio(i){
 const a=p.reloadAudio
 if(!a||a.i!==i)return
 handlingStep(a)
 while(a.index<a.cues.length&&a.cues[a.index].at<=1-p.re/a.duration){
  const q=a.cues[a.index++]
  playFX(q.key,q.v,null,q.pitch)
 }
 if(!p.re)p.reloadAudio=null
}
