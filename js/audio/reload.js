// Short mechanical contacts and irregular sliding friction. Keep the action
// dry and close, with resonances damped by the shooter's grip.
function reloadSamples(sample){
 const R=seeded(3947)
 function part(name,build){
  sample(name,.43,(L,a,r)=>{
   function contact(t,v,steel=.5){
    L(t,.027,v*.77,2300+steel*6400,900+steel*2200,'noise',.0003,6)
    L(t+.001,.064,v*.74,1030,305,'noise',.0007,6)
    L(t+.003,.105,v*(1-.51*steel),380,131,'noise',.001,6)
    for(let j=0;j<3;j++)L(t+.004+R()*.016,.018,v*(.09+R()*.21),4200,1350)
   }
   function slide(t,d,v,f){
    L(t,d,v*.64,f,f*.49,'noise',d*.21,2)
    for(let j=0;j<32;j++){
     const u=R(),brightness=f*(.55+R())
     L(t+u*d*.88,.004+R()*.018,v*(.2+R()*.61)*Math.sin(pi*u),brightness,brightness*.56,'noise',.001,3)
    }
   }
   build(contact,slide)
   resonate(a,r,[[286,.014,.61],[684,.009,.59],[1461,.008,.47],[2584,.006,.48],[4311,.004,.22]])
   let body=0
   for(let j=0;j<a.length;j++){body+=.55*(a[j]-body);a[j]=body}
  })
 }
 part('releaseMag',(hit,rub)=>{hit(0,.63,.82);hit(.034,.43,.2);rub(.032,.175,.37,2330);hit(.153,.24)})
 part('pouchPull',(hit,rub)=>{rub(0,.26,.29,1690);rub(.108,.17,.2,3820);hit(.219,.17,.16)})
 part('seatMag',(hit,rub)=>{hit(0,.24,.34);rub(.01,.093,.42,1830);hit(.083,1.12,.16);hit(.098,.62,.92);hit(.129,.18)})
 part('boltHome',(hit,rub)=>{hit(0,.41,.86);rub(.008,.052,.55,3580);hit(.049,1.12,.78);hit(.063,.41,.28)})
 part('boltBack',(hit,rub)=>{rub(0,.108,.53,3220);hit(.083,.83,.75);hit(.114,.24)})
 part('shellLoad',(hit,rub)=>{rub(0,.084,.31,2020);hit(.041,.54,.19);hit(.071,.44,.96)})
 part('hingeOpen',(hit,rub)=>{hit(.001,.71,.69);rub(.021,.116,.36,980);hit(.11,.78,.24)})
 part('hingeClose',(hit,rub)=>{rub(0,.07,.27,1200);hit(.039,1.16,.24);hit(.052,.75,.83)})
 part('speedloader',(hit,rub)=>{rub(.012,.086,.24,1800);for(let j=0;j<6;j++)hit(.02+R()*.063,.25,.93);hit(.096,.68,.37);hit(.16,.37,.83)})
 part('beltLinks',(hit,rub)=>{rub(0,.28,.3,1890);for(let j=0;j<9;j++)hit(.01+j*.028+R()*.019,.16+R()*.19,.88)})
}
function reloadCues(i,ammo,count){
 const id=frameGun(i),empty=ammo===0,cues=[]
 const add=(at,key,v=.41,pitch=1)=>cues.push({at,key,v,pitch})
 const grab=()=>add(.28,'pouchPull',.32)
 if([17,20,22].includes(id)){
  add(0,'hingeOpen',.38,1.18);grab();add(.51,'speedloader',.43);add(.88,'hingeClose',.46,1.16)
 }else if([4,19,24].includes(id)){
  add(0,'hingeOpen',.45,.86);grab();add(.47,'shellLoad',.45,.89)
  if(count>1)add(.65,'shellLoad',.41,.98)
  add(.89,'hingeClose',.52,.81)
 }else if(id===2||id===6){
  add(0,'pouchPull',.37)
  const n=Math.min(7,count)
  for(let j=0;j<n;j++)add(.11+j*(empty?.65:.81)/n,'shellLoad',.34,.92+.04*(j%3))
  if(empty){add(.76,'boltBack',.36,.84);add(.89,'boltHome',.46,.78)}
 }else if(id===7){
  add(0,'hingeOpen',.42,.77);add(.16,'beltLinks',.35);add(.36,'seatMag',.48,.72)
  add(.54,'beltLinks',.39,.87);add(.74,'hingeClose',.53,.73)
  if(empty){add(.85,'boltBack',.36,.81);add(.94,'boltHome',.5,.76)}
 }else{
  const pitch=sidearm(i)?1.16:id===8||id===26?.86:fireProfile(i)[4]==='pistol'?1.07:.97
  add(0,'releaseMag',.41,pitch);grab();add(empty?.54:.69,'seatMag',.49,pitch)
  if(empty||id===8){
   if([8,23,26].includes(id))add(.72,'boltBack',.36,pitch)
   add(.89,'boltHome',.46,pitch)
  }else add(.88,'pouchPull',.12,pitch)
 }
 return cues
}
// Advance on simulation time. Cancelling, swapping or pausing cannot trigger
// later mechanical sounds from the previous reload.
function beginReloadAudio(i){
 p.reloadAudio={i,duration:p.re,index:0,cues:reloadCues(i,p.ammo[i],Math.min(cap(i)-p.ammo[i],p.reserve[i]))}
 advanceReloadAudio(i)
}
function advanceReloadAudio(i){
 const a=p.reloadAudio
 if(!a||a.i!==i)return
 while(a.index<a.cues.length&&a.cues[a.index].at<=1-p.re/a.duration){
  const q=a.cues[a.index++]
  playFX(q.key,q.v,null,q.pitch)
 }
 if(!p.re)p.reloadAudio=null
}
