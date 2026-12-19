// Only durable progress goes in the profile. Live objectives belong to the raid.
function outpost(){
 return profile.outpost??={active:null,ready:false,done:{},stock:[],parts:4,grid:0,clinic:0,bunk:0,patch:false,paint:0,mods:{}}
}
// Each status callback returns the next task, or null when only extraction remains.
const contracts=[
 ['Dead Air','westbridge','The tower has gone quiet. Restart the baggage generator, then activate the ATC beacon from wave 10. Expect double the traffic.',150,18,()=>p.beacon?null:bank.power?'Activate ATC · wave 10':'Restore baggage power'],
 ['Evidence Locker','westbridge','Find the confiscated C4 in police evidence. Breach the military aircraft at A4 and get out alive.',120,15,()=>p.breachedA4?null:westFuse>0?'Stand clear':p.westC4?'Breach gate A4':'Find evidence C4'],
 ['Last Withdrawal','city','Open the vault at Blackwater Savings. Collect cash from a vault crate and extract with money left.',110,14,()=>bank.vaultOpen&&p.vaultCash&&p.cash>0?null:bank.vaultOpen?'Collect vault cash':'Open the bank vault'],
 ['No Shots Fired',null,'Get out without firing a single round. Melee and distractions are allowed. Your companion can cover you.',85,12,()=>p.count?'Failed · retry next raid':null],
 ['Missing Personnel','city','Three officers missed roll call. Search the precinct, approach fallen officers to recover their tags, then extract.',90,12,()=>p.tags>=3?null:('Recover tags · '+p.tags+'/3')],
 ['Hold the Line',null,'Stay through the end of wave 15. Reach an extraction point during the break or any time after.',180,22,()=>wave>15||wave===15&&rest?null:'Clear waves · '+Math.min(15,Math.max(0,wave-(rest?0:1)))+'/15'],
 ['Last Broadcast',null,'A stranded crew needs a diversion. Take down 30 infected and extract. This distress call can be repeated.',35,5,()=>kills>=30?null:'Infected · '+kills+'/30']
]
const callMap=i=>({city:'Blackwater',westbridge:'Westbridge'}[contracts[i][1]]||'Either map')
function contractStart(){
 const s=outpost(),id=s.active
 if(id!=null&&!s.ready&&(!contracts[id][1]||contracts[id][1]===mapName)){
  p.contract=id;p.tags=0;p.badges=[]
  if(id===0)setBankPower(false)
 }
 p.max+=5*s.clinic;p.h=p.max;p.speed*=1+.015*s.bunk
 p.patch=s.patch;s.patch=false
 for(const i of [p.main,p.side??0])if(i!=null&&s.mods[i]){
  for(const id of s.mods[i]){
   const a=partById.get(id)
   if(!a||!compatible(a,i))continue
   p.mods[i].push(id);p.built[i].push(id)
  }
  p.ammo[i]=cap(i)
 }
}
function facilityTick(){
 if(p.patch&&p.h>0&&p.h<p.max*.4){p.h=Math.min(p.max,p.h+35);p.patch=false;say('Trauma dressing · +35 HP')}
 if(p.contract!==4||p.tags>=3)return
 for(const q of p.badges)if(!q.taken&&dist(p,q)<48&&clearRoute(p,q)&&line(p,q,0)){
  q.taken=true;p.tags++;say('Officer ID recovered · '+p.tags+'/3')
  if(p.tags>=3){p.badges=[];break}
 }
}
function contractHud(){
 if(p.contract==null)return
 const a=contracts[p.contract]
 box(15,72,212,36,'#081015db')
 label(a[0].toUpperCase(),22,86,12,'#efba59')
 label(a[5]()??(p.contract===3?'Extract without firing':'Extract · objective met'),22,101,12,'#cbecdf')
 if(p.contract===4)for(const q of p.badges)if(!q.taken&&dist(p,q)<440&&clearSight(q)){
  const x=480-lookX+(q.x-viewX)/view(),y=270-lookY+(q.y-viewY)/view()
  box(x-10,y-18,20,12,'#141819');label('ID',x,y-8,11,'#ffda78','center')
 }
}
function bankFacilities(r){
 const s=outpost(),parts=2+Math.floor((p.scrap||0)/10)
 s.parts+=parts
 r.kept.push(parts+' salvage')
 if(p.contract!=null&&s.active===p.contract&&contracts[p.contract][5]()===null){
  s.ready=true;r.kept.push('Report to radio')
 }
}
function radioAction(i){
 const s=outpost(),a=contracts[i]
 if(s.ready&&s.active===i){
  profile.coins+=a[3];profile.exp+=a[4];s.done[i]=(s.done[i]||0)+1
  s.active=null;s.ready=false;playFX('coin',.5)
 }else if(!s.ready&&(!s.done[i]||i===6)){
  s.active=s.active===i?null:i
  if(s.active!=null&&a[1])mapSel=a[1]
 }
 saveProfile();radioPage(i)
}
function dispatchCall(map){
 const {active,ready}=outpost()
 if(active==null)return 'CONTRACTS'
 if(ready)return 'RADIO · CLAIM REWARD'
 const [name,route]=contracts[active]
 return name.toUpperCase()+' / '+(route&&route!==map?'PAUSED · '+callMap(active).toUpperCase():'ACTIVE')
}
function radioPage(i=outpost().active??0){
 const s=outpost(),a=contracts[i],selected=s.active===i,closed=s.done[i]&&i!==6
 const rows=contracts.map(([name],j)=>`<button class="${i===j?'tuned':''}" onclick="radioPage(${j})"><small>0${j+1}</small><span>${name}</span><em>${s.active===j?s.ready?'CLAIM':'LIVE':s.done[j]&&j!==6?'DONE':j===6?'SOS':callMap(j)}</em></button>`).join('')
 const waveArt=Array.from({length:92},(_,n)=>`<i style="height:${7+Math.abs(Math.sin(n*1.7)*Math.sin(n*.19+i)*Math.cos(n*.07))*88}%"></i>`).join('')
 hubFrame('Radio room','FIELD OPERATIONS',`<div class="ops"><div class="calls"><small>INCOMING &nbsp; / &nbsp; 07 CHANNELS</small>${rows}</div>
 <div class="opsBody"><small>${i===6?'DISTRESS CALL':'CONTRACT 0'+(i+1)} &nbsp; // &nbsp; ${callMap(i)}</small><h2>${a[0]}</h2>
 <div class="signal">${waveArt}</div><p>${a[2]}</p>
 <div class="payout"><small>${closed?'PAID':selected&&s.ready?'TRANSMISSION CONFIRMED':'EXTRACTION REQUIRED'}</small>
 <strong>◈ ${a[3]} coins &nbsp; +${a[4]} XP</strong>
 <button class="go" ${closed||s.ready&&!selected?'disabled':''} onclick="radioAction(${i})">${closed?'Completed':selected?s.ready?'Collect reward':'Stand down':s.ready?'Collect active reward':s.active!=null?'Switch contract':'Accept contract'} ▶</button></div></div></div>`,insideVan()?tabBtn(false,'Dispatch','truckPage()'):'')
}
const rooms=['Storage','Workshop','Infirmary','Generator','Living quarters']
function facilityPage(i){
 const s=outpost(),kit=profile.kit
 const row=(title,text,call,action,disabled=false)=>`<div class="recipe"><div><b>${title}</b><p>${text}</p></div><button ${disabled?'disabled':''} onclick="${call}">${action}</button></div>`
 const build=(title,text,key,cost,locked=false)=>row(title,text,`craftBase('${key}')`,locked?(['clinic','bunk'].includes(key)&&s[key]<2?'Needs grid '+(s[key]+1):key==='patch'?'Packed':'At capacity'):cost+' salvage',locked||s.parts<cost)
 let html=''
 if(i===0){
  for(const key of ['main','side']){
   const n=kit[key]
   html+=row(n==null?'Empty slot':guns[n][0],key==='main'?'Primary':'Sidearm',`storeGun('${key}')`,'Store',n==null||s.stock.length>=4+s.grid*2)
  }
  html+='<small>RESERVE &nbsp; '+s.stock.length+' / '+(4+s.grid*2)+' · SAFE ON DEATH</small>'
  s.stock.forEach((n,j)=>html+=row(guns[n][0],sidearm(n)?'Sidearm':'Primary',`storeGun(${j})`,'Equip / swap'))
  html+='<small>ARMOR LOCKERS · ONE PER SLOT</small>'
  for(const slot of armorSlots){
   const worn=kit.armor?.[slot],stored=s.armor?.[slot]
   if(!worn&&!stored)continue
   const tier=n=>n?rarities[n-1].name:'Empty'
   html+=row(slot.toUpperCase(),'Packed · '+tier(worn)+' / Reserve · '+tier(stored),`swapArmor('${slot}')`,stored?worn?'Swap':'Equip':'Store')
  }
  html+=row('Armor and supplies','Review the gear packed for your next raid.','quartermaster(1)','Loadout')
 }
 if(i===1){
  html+=build('Pipe bomb','Craft one for your next raid.','bomb',3,kit.bag[3]>=supplyMax)
  for(const n of [kit.main,kit.side??0])if(n!=null){
   html+='<small>'+guns[n][0]+' · PERMANENT FITTINGS</small>'
   parts.forEach((a,j)=>{
    if(!compatible(a,n))return
    const fitted=s.mods[n]?.includes(a[0])
    html+=row(a[1],a[3]+' · '+a[4],`fitBase(${n},${j})`,fitted?'Remove':s.grid<1?'Needs grid 1':s.owned?.[n]?.includes(a[0])?'Fit':'4 salvage',!fitted&&(s.grid<1||!s.owned?.[n]?.includes(a[0])&&s.parts<4))
   })
  }
 }
 if(i===2)html=build('Trauma dressing','Automatically restore 35 HP below 40% health. Used on the next deployment.','patch',2,s.patch)+build('Clinical training · '+s.clinic+'/2','Permanent +5 maximum HP per level. Requires the matching grid level.','clinic',6,s.clinic>=2||s.clinic>=s.grid)
 if(i===3)html=build('Generator · '+s.grid+'/2','Each level powers two more storage slots and another clinic and living upgrade. Level one powers the workshop.','grid',6,s.grid>=2)+row('Salvage recovery','Every extraction supplies 2 salvage, plus 1 per 10 scrap carried home.','radioPage()','Contracts')
 if(i===4)html=build('Rested · '+s.bunk+'/2','Permanent +1.5% movement speed per level. Requires the matching grid level.','bunk',5,s.bunk>=2||s.bunk>=s.grid)+row('Lounge rug',['Oxblood','Pine green','Midnight blue'][s.paint],'craftBase(\'paint\')','Change color')
 hubFrame(rooms[i],'BASE SERVICES',`<div class="ops services"><div class="calls"><small>FACILITIES / GRID ${s.grid}</small>${rooms.map((name,j)=>`<button class="${i===j?'tuned':''}" onclick="facilityPage(${j})">0${j+1} &nbsp; ${name}</button>`).join('')}<button onclick="radioPage()">06 &nbsp; Radio room</button></div><div class="opsBody"><small>${s.parts} SALVAGE &nbsp; // &nbsp; POWER LEVEL ${s.grid}</small>${html}</div></div>`,insideVan()?tabBtn(false,'Dispatch','truckPage()'):'')
}
function swapArmor(slot){
 if(!armorSlots.includes(slot))return
 const reserve=outpost().armor??={},kit=profile.kit.armor??={}
 const old=kit[slot]||0
 kit[slot]=reserve[slot]||0;reserve[slot]=old
 saveProfile();facilityPage(0)
}
function storeGun(key){
 const s=outpost(),k=profile.kit
 if(typeof key==='number'){
  const n=s.stock[key],slot=sidearm(n)?'side':'main',old=k[slot]
  k[slot]=n
  if(old==null)s.stock.splice(key,1);else s.stock[key]=old
 }else if(k[key]!=null&&s.stock.length<4+s.grid*2){s.stock.push(k[key]);k[key]=null}
 saveProfile();facilityPage(0)
}
function fitBase(n,j){
 const s=outpost(),a=parts[j],id=a[0]
 if(!s.grid||!compatible(a,n))return
 s.owned??={};const own=s.owned[n]??=[],fitted=s.mods[n]??=[]
 if(!own.includes(id)){if(s.parts<4)return;s.parts-=4;own.push(id)}
 s.mods[n]=fitted.filter(k=>partById.get(k)[3]!==a[3])
 if(!fitted.includes(id))s.mods[n].push(id)
 saveProfile();facilityPage(1)
}
function craftBase(key){
 const s=outpost(),[cost,page]=({bomb:[3,1],patch:[2,2],clinic:[6,2],grid:[6,3],bunk:[5,4],paint:[0,4]})[key]
 if(s.parts<cost)return
 if(key==='paint')s.paint=(s.paint+1)%3
 else if(key==='bomb'){if(profile.kit.bag[3]>=supplyMax)return;profile.kit.bag[3]++}
 else if(key==='patch'){if(s.patch)return;s.patch=true}
 else{if(s[key]>=(key==='grid'?2:s.grid))return;s[key]++}
 s.parts-=cost;saveProfile();facilityPage(page)
}
