// IDs 0–8 belong to the original contracts. Never reorder saved mission IDs.
const radioPlans=[
 ['Cable splice',[3,4],6,3],['Lens grinding',[1,6],5,1],['Sterile fill',[2,7],8,1],['Control module',[1,5,6],10,1],
 ['Clean dressing',[3],2,2],['Spring winding',[6],4,1],['Field antiseptic',[3,2],7,1],
 ['Trauma compound',[7,8],9,2],['Motor rebuild',[0,4,6],11,1],['Signal recovery',[0,1],5,2]
]
const radioTiers=['Contracts',null,'Daily','Weekly']
const storyIds=[9,10,11,12],dailyIds=[13,14,15,16,17,18],weeklyIds=[19,20,21]
const radioDrops=[
 [0,6,2],[1,5,1],[2,8,2],[3,10,1],
 [4,3,3],[5,4,2],[6,7,2],[4,2,3],[5,6,3],[6,8,1],
 [7,9,3],[8,11,2],[9,10,2]
]
const radioKills=n=>kills>=n?null:'Infected · '+kills+'/'+n
const radioWave=n=>wave>n||wave===n&&rest?null:'Clear wave '+n
const radioParts=n=>supplyObjective(components.map((_,j)=>j),n)
contracts.push(
 ['Copper in the Rain','city','Mara here. I found a recorder in a flooded patrol car. Its leads are gone. Bring back two copper wires or circuit boards from Blackwater so I can play the tape.',85,12,()=>supplyObjective([1,6],2)],
 ['Gate Zero','westbridge','The tape names a Westbridge medic. The last frame shows a man carrying a flight case. Extract with an optical lens so I can read the case number.',120,18,()=>supplyObjective([5],1)],
 ['House Call','city','The case belongs to Ward Six. Someone is keeping patients alive in the ferry tunnels. Extract with three medical components from Blackwater for the night crew.',165,24,()=>supplyObjective([2,7,8,9],3)],
 ['The Last Frequency','westbridge','The patients are aboard the shuttle. Keep the runway clear until the crew gets a signal. Kill 40 infected, clear wave 8 and extract from Westbridge.',240,38,()=>radioKills(40)||radioWave(8)],
 ['Night Patrol','city','Clear 20 infected around Blackwater and extract before the next patrol takes over.',55,8,()=>radioKills(20)],
 ['Spare Parts','westbridge','Return from the airport with any three crafting components. Check the freight shelves and luggage.',60,9,()=>radioParts(3)],
 ['Late Checkout',null,'Hold your position through wave 5, then extract on either map.',65,10,()=>radioWave(5)],
 ['Lost Property','westbridge','Recover two pieces of cotton cloth from lockers or luggage and extract.',55,8,()=>supplyObjective([3],2)],
 ['Live Wire','city','Extract from Blackwater with one car battery or two electrical components.',65,10,()=>p.components?.[0]?null:supplyObjective([1,6,10],2)],
 ['Ambulance Run',null,'Recover two medical components on either map and bring them home.',60,9,()=>supplyObjective([2,7,8,9],2)],
 ['Cold Front',null,'The relief convoy needs both routes cleared. Kill 350 infected in one raid and extract. Repeat on the other map.',250,40,()=>radioKills(350)],
 ['Heavy Freight',null,'Refit the convoy before the next storm. Bring home 15 crafting components in a single raid from each map.',275,45,()=>radioParts(15)],
 ['Long Watch',null,'Escort the crew to the nearest of three relays on each map. Defend repairs for '+relayDuration+' seconds and extract with at least one survivor. +15,000 coins per survivor.',300,50,()=>relayStatus()]
)
for(const contract of contracts)contract[3]=coinsFromLegacy(contract[3])
function radioCycle(now=Date.now()){
 const day=Math.floor(now/86400000),week=Math.floor((day+3)/7)
 return {day,week,daily:[0,1,2].map(j=>dailyIds[j+3*((day>>j)&1)]),weekly:weeklyIds[week%3]}
}
function radioPeriod(i,c){return weeklyIds.includes(i)?c.week:dailyIds.includes(i)?c.day:null}
function radioBoard(i){return dailyIds.includes(i)?2:weeklyIds.includes(i)?3:0}
function radioPaid(s,i,c){
 return i!==6&&(radioPeriod(i,c)==null?!!s.done[i]:s.paid?.[i]===radioPeriod(i,c))
}
function radioLocked(s,i,c){
 if(storyIds.includes(i)&&i!==9)return !s.done[i-1]
 if(dailyIds.includes(i))return !c.daily.includes(i)
 return weeklyIds.includes(i)&&i!==c.weekly
}
function syncRadio(s,c=radioCycle()){
 if(!s.ready&&dailyIds.includes(s.active))s.active=null
 if(s.active!=null&&!s.ready&&radioPeriod(s.active,c)!=null&&s.accepted!==radioPeriod(s.active,c))s.active=null
}
function radioLegs(s,c){return s.operation?.week===c.week?s.operation.maps:[]}
function recordObjective(s,i,r){
 if(weeklyIds.includes(i)){
  const c={week:s.accepted},maps=radioLegs(s,c)
  if(maps.includes(mapName))return
  maps.push(mapName)
  if(i===21){
   const survivors=relayAlive(p.relay),bonus=coinsFromLegacy(15*survivors)
   profile.coins+=bonus
   r.kept.push(survivors+' technicians saved · +'+money(bonus)+' coins')
  }
  s.operation={week:c.week,maps}
  if(maps.length<2){r.kept.push('Operation 1/2 · '+(mapName==='city'?'Westbridge':'Blackwater')+' next');return}
 }
 s.ready=true;r.kept.push('Claim at van computer')
}
function payRadio(s,i,period){
 const a=contracts[i],c=radioCycle()
  profile.coins+=a[3];profile.exp+=a[4];s.done[i]=(s.done[i]||0)+1
  if(radioPeriod(i,c)!=null){s.paid??={};s.paid[i]=period}
  if(i>=9){
   const [plan,id,n]=radioDrops[i-9]
   s.materials[id]+=n;s.patterns??={};s.patterns[plan]=true
  }
}
function dailyReady(s,i){return dailyIds.includes(i)&&!!s.dailyPending?.[i]?.length}
function recordDailies(s,r,c=radioCycle()){
 s.dailyPending??={}
 for(const i of c.daily){
  const a=contracts[i]
  if(s.dailyPending[i]?.includes(c.day)||radioPaid(s,i,c)||a[1]&&a[1]!==mapName||a[5]()!==null)continue
  ;(s.dailyPending[i]??=[]).push(c.day)
  r.kept.push('Daily · '+a[0]+' · Claim at van computer')
 }
}
function radioPending(s,i){
 return dailyIds.includes(i)?s.dailyPending?.[i]?.length||0:Number(s.ready&&s.active===i)
}
function radioRewards(s){
 return [...new Set([s.active,...dailyIds])].filter(i=>i!=null&&radioPending(s,i))
}
function claimRadio(button,id=null){
 if(!inBase()||button&&!button.isConnected)return
 const s=stores(),ids=radioRewards(s).filter(i=>id==null||id===i)
 if(!ids.length)return
 const origin=button?.getBoundingClientRect(),coins=profile.coins,xp=profile.exp,plans=new Set()
 let count=0
 for(const i of ids){
  const drop=radioDrops[i-9]
  if(drop&&!s.patterns?.[drop[0]])plans.add(radioPlans[drop[0]][0])
  if(dailyIds.includes(i)){
   const pending=s.dailyPending[i]
   // Pay oldest first so today's completion is still recorded after a rollover.
   const periods=id==null?pending.splice(0):[pending.shift()]
   for(const period of periods){payRadio(s,i,period);count++}
  }else{
   payRadio(s,i,s.accepted);count++
   s.active=null;s.ready=false
  }
 }
 saveProfile()
 const next=radioRewards(s)[0]??ids[0]
 radioPage(next)
 radioCelebration(origin,coins,xp,count,[...plans])
}
function radioCelebration(origin,coins,xp,count,plans){
 const panel=layer.querySelector('.frequency'),wallet=layer.querySelector('.wCoin'),meter=layer.querySelector('.wXp')
 // A second click on the same spot should never accept a different mission.
 const action=panel.querySelector('.payout:not(.ready) button:enabled')
 if(action){action.disabled=true;setTimeout(()=>{if(action.isConnected)action.disabled=false},550)}
 const delta=profile.coins-coins,gain=profile.exp-xp
 const note=document.createElement('div')
 note.className='radioReceipt';note.setAttribute('role','status')
 note.innerHTML='<b>✓ '+(count===1?'Reward claimed':count+' rewards claimed')+'</b><strong>+'+money(delta)+' coins &nbsp; <i>+'+money(gain)+' XP</i></strong>'+
  (plans.length?'<small>Blueprint · '+plans.join(' · ')+'</small>':'')
 panel.querySelector('.calls').prepend(note)
 saleFoley(count)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 note.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:220})
 const target=wallet.getBoundingClientRect(),from=origin||note.getBoundingClientRect()
 const x=from.left+from.width/2,y=from.top+from.height/2,dx=target.left+target.height*.63-x,dy=target.top+target.height/2-y
 const duration=510,n=Math.min(19,10+count*2)
 const flights=[]
 for(let j=0;j<n;j++){
  const token=document.createElement('div'),angle=j*2.4,r=28+j%4*13
  token.className='radioCoin';token.innerHTML=iconSVG('coin')
  token.style.left=x+'px';token.style.top=y+'px'
  document.body.append(token)
  const pose=(u,v,s)=>'translate(-50%,-50%) translate('+u+'px,'+v+'px) scale('+s+')'
  token.animate([
   {transform:pose(0,0,.3),opacity:0},
   {transform:pose(Math.cos(angle)*r,Math.sin(angle)*r-24,1.2),opacity:1,offset:.23},
   {transform:pose(dx*.55+Math.cos(angle)*r,dy*.67-38,1),opacity:1,offset:.7},
   {transform:pose(dx,dy,.55),opacity:1}
  ],{duration,delay:j*22,fill:'both',easing:'cubic-bezier(.32,0,.75,.9)'}).onfinish=()=>token.remove()
  flights.push(token)
 }
 const digits=document.createElement('b')
 wallet.innerHTML=iconSVG('coin');wallet.append(digits)
 digits.textContent=money(coins);meter.textContent=money(xp)+' XP'
 wallet.style.minWidth=target.width+'px'
 const start=performance.now(),span=(n-1)*22
 let last=0
 function tick(now){
  if(!panel.isConnected){flights.forEach(el=>el.remove());return}
  const t=Math.min(1,Math.max(0,(now-start-duration)/span))
  if(t>0){
   digits.textContent=money(coins+delta*t);meter.textContent=money(xp+gain*t)+' XP'
   const beat=Math.ceil(t*4)
   if(beat>last){
    last=beat;playFX('coin',.14,null,.93+beat*.09)
    wallet.animate([{background:'#81581b',transform:'scale(1.09)'},{background:'#0b0d0f',transform:'none'}],{duration:190})
   }
  }
  if(t<1)requestAnimationFrame(tick)
  else{wallet.style.minWidth='';meter.animate([{transform:'scale(1.14)'},{transform:'none'}],{duration:220})}
 }
 requestAnimationFrame(tick)
}
function radioAction(i){
 const s=stores(),a=contracts[i],c=radioCycle()
 syncRadio(s,c)
 if(radioPending(s,i))return claimRadio(null,i)
 if(!dailyIds.includes(i)&&!s.ready&&!radioLocked(s,i,c)&&!radioPaid(s,i,c)){
  s.active=s.active===i?null:i;s.accepted=radioPeriod(i,c)
  if(s.active!=null&&a[1])mapSel=a[1]
 }
 saveProfile();radioPage(i)
}
function printPart(j){
 const s=stores(),plan=radioPlans[j]
 if(!inBase()||!plan||!s.patterns?.[j]||s.parts<2||!hasMaterials(s,plan[1]))return
 spendMaterials(s,plan[1]);s.parts-=2;s.materials[plan[2]]+=plan[3]
 saveProfile();playFX('rack',.4);openBlueprint(j,true)
}

const radioScenes=[]
function radioScene(board){
 if(!board)return serviceArt(5)
 if(radioScenes[board])return radioScenes[board]
 const k=document.createElement('canvas');k.width=360;k.height=88
 const g=k.getContext('2d'),rand=seeded(91+board),ink='#09131c'
 function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function line(x,y,u,v,c){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y))
  for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,1,1,c)
 }
 const tone=['','#f4aa67','#66dfc7','#b89af9'][board]
 const sky=g.createLinearGradient(0,0,0,68)
 sky.addColorStop(0,'#10182b');sky.addColorStop(1,tone);r(0,0,360,68,sky)
 for(let j=0;j<110;j++)r(rand()*360,rand()*48,Math.floor(3+rand()*50),1+Math.floor(rand()*3),'#10163233')
 for(let y=-10;y<=10;y++){
  const a=Math.floor(Math.sqrt(100-y*y));r(232-a,30+y,a*2+1,1,'#ffecd7')
 }
 for(let j=0;j<18;j++)r(190+rand()*50,27+rand()*18,Math.floor(rand()*54),1,'#51476566')
 for(let d=0;d<3;d++)for(let x=0;x<360;){
  const w=6+Math.floor(rand()*17),y=60-Math.floor(rand()*(32-d*7)),c=['#364257','#202f42',ink][d]
  r(x,y,w,68-y,c);r(x+2,y-3,4,3,c)
  for(let u=x+2;u<x+w-2;u+=4)for(let v=y+3;v<62;v+=5)if(rand()<.32)r(u,v,2,2,rand()<.5?tone:'#788894')
  x+=w+1
 }
 r(0,65,360,24,'#142330')
 for(let j=0;j<730;j++)r(rand()*360,65+rand()*23,1+Math.floor(rand()*8),1,rand()<.09?tone:rand()<.5?'#243949':ink)
 for(const [x,y] of board===1?[[66,6],[295,22]]:[]){
  for(const u of [-1,1]){
   line(x,y,x+u*11,69,ink);line(x+u,y,x+u*11+u,69,ink)
   line(x,y+13,x+u*51,69,ink)
   for(let j=0;j<5;j++)line(x-u*(2+j*2),y+10+j*10,x+u*(4+j*2),y+20+j*10,ink)
  }
  r(x-1,y,3,63,ink);r(x-2,y,5,2,'#f05a44');r(x-1,y-1,2,2,'#ffe2ae')
  for(const v of [12,22,32]){r(x-9,y+v,19,2,ink);r(x-9,y+v-5,2,6,ink);r(x+8,y+v-5,2,6,ink)}
 }
 if(board===2){
  // Flooded bridge, suspension cables and amber navigation lights.
  for(const x of [69,283]){
   r(x-5,12,10,66,ink);r(x-3,14,2,59,'#425463')
   r(x-8,19,16,4,ink);r(x-8,37,16,3,ink);r(x-1,10,3,2,'#ff6556')
  }
  for(let x=0;x<360;x++){
   const u=x<69?69-x:x>283?x-283:107-Math.abs(x-176)
   const y=Math.floor(14+36*(1-(1-u/107)**2))
   r(x,y,1,2,ink);if(x%8===0)r(x,y,1,56-y,ink)
   if(x%21===0){r(x,48,1,9,ink);r(x,48,3,1,'#ffdb92')}
  }
  r(0,56,360,6,ink);r(0,57,360,1,'#4a6267')
  for(let x=0;x<360;x+=12)r(x,60,2,1,'#ffbf75')
 }
 if(board===3){
  // Westbridge approach, glass control cab and a transport on final.
  r(0,60,360,28,ink);r(54,28,13,35,ink);r(58,30,2,28,'#45505e')
  for(let y=0;y<12;y++)r(40+y,19+y,42-y*2,1,ink)
  for(let x=43;x<79;x+=6)r(x,21,4,4,'#e2c493')
  r(48,15,26,4,ink);r(61,4,2,12,ink);r(61,4,2,2,'#ff5959')
  for(let x=0;x<360;x+=12){r(x,63,3,1,'#f5c48b');r(x,69,4,1,'#64899e')}
  for(let x=0;x<50;x++){
   const y=33+Math.floor(x*.19)
   for(const side of [-1,1]){
    r(168+x*side,y,2,Math.max(1,6-Math.floor(x/10)),ink)
    if(x<19)r(168+x*side,26+Math.floor(x*.15),1,2,ink)
   }
  }
  r(167,14,3,20,ink);r(164,28,9,14,ink);r(162,33,13,6,ink)
  for(const x of [146,184]){r(x,39,8,6,ink);r(x+1,38,6,8,ink)}
  r(118,42,2,1,'#ff5444');r(218,42,2,1,'#81ffc7');r(166,38,5,1,'#ffe0ab')
 }
 for(let x=0;x<360;x+=19){r(x,76,2,12,ink);r(x,78,19,1,ink)}
 for(let j=0;j<370;j++){const x=rand()*360,y=rand()*88;line(x,y,x-2,y+4,'#ccedff22')}
 return radioScenes[board]=k.toDataURL()
}
function fieldCalls(s,c){
 const ids=[],next=storyIds.find(j=>!s.done[j])
 if(next!=null)ids.push(next)
 if(s.active!=null&&!radioBoard(s.active)&&!ids.includes(s.active))ids.push(s.active)
 for(let k=0;k<9&&ids.length<4;k++){
  const j=(c.day*4+k)%9
  if(!ids.includes(j)&&!radioPaid(s,j,c))ids.push(j)
 }
 return ids
}
function radioPage(i=null,board=null){
 const s=stores(),c=radioCycle()
 syncRadio(s,c)
 if(board==null){i??=s.ready?s.active:dailyIds.find(j=>dailyReady(s,j))??s.active;board=radioBoard(i)}
 if(board===1)board=0
 const ids=[fieldCalls(s,c),null,[...new Set([...dailyIds.filter(j=>dailyReady(s,j)),...c.daily])],[c.weekly]][board]
 if(s.ready&&radioBoard(s.active)===board&&!ids.includes(s.active))ids.unshift(s.active)
 ids.sort((a,b)=>Number(!!radioPending(s,b))-Number(!!radioPending(s,a)))
 if(!ids.includes(i))i=ids.find(j=>dailyReady(s,j))??(ids.includes(s.active)?s.active:ids.find(j=>!radioPaid(s,j,c)&&!radioLocked(s,j,c))??ids[0])
 const a=contracts[i],selected=s.active===i,closed=!radioPending(s,i)&&radioPaid(s,i,c),claim=dailyReady(s,i)||selected&&s.ready,locked=!claim&&radioLocked(s,i,c)
 const total=radioRewards(s).reduce((n,j)=>n+radioPending(s,j),0)
 const collect=total>1?'<button class="collectAll" onclick="claimRadio(this)">Claim all <b>'+total+' rewards</b></button>':''
 const rows=ids.map((j,n)=>{
  const pending=radioPending(s,j),paid=radioPaid(s,j,c)
  const tag=pending?'Complete':j===s.active?'Live':paid?'Claimed':radioLocked(s,j,c)?'Locked':j===6?'SOS':board===3?'Both maps':callMap(j)
  return `<div class="radioRow ${pending?'ready':paid?'paid':''}"><button class="${i===j?'tuned':''}" onclick="radioPage(${j})"><small>${pending||paid?'✓':'0'+(n+1)}</small><span>${contracts[j][0]}</span><em>${tag}</em></button>${pending?`<button class="quickClaim" aria-label="Claim ${contracts[j][0]}" onclick="claimRadio(this,${j})">Claim${pending>1?' ×'+pending:''}</button>`:''}</div>`
 }).join('')
 const reset=['Rotates daily · 00:00 UTC',null,'Resets daily · 00:00 UTC','Resets Monday · 00:00 UTC'][board]
 const legs=radioLegs(s,board===3&&claim?{week:s.accepted}:c)
 const hint=['Claim each convoy reward to reveal the next job. Accepted jobs stay on the board.','Follow the missing convoy from Blackwater to Westbridge. Collect each reward to decode the next tape.','All three track automatically alongside your active mission. Extract, then collect each reward here. Unclaimed rewards carry over.','Only successful extractions count. Switching contracts keeps your cleared routes until reset.'][board]
 const reward=radioDrops[i-9],facility=blueprintCalls.indexOf(i)
 const plan=reward?`${reward[2]} × ${components[reward[1]].name} &nbsp; / &nbsp; ${s.patterns?.[reward[0]]?'Already learned':'Workshop blueprint'} · ${radioPlans[reward[0]][0]}`:facility>=0?'LV 5 blueprint · '+installations[facility][3][0]+' / '+facilityNames[facility]:i===6?'Repeatable distress call':'Field contract'
 const action=claim?'Claim reward':closed?'Completed':board===2?'Tracking automatically':locked?'Previous tape required':s.ready?'Claim active reward':selected?'Stand down':s.active!=null?'Switch mission':'Accept mission'
 const active=s.active!=null&&!selected?`<button class="tuned" onclick="radioPage(${s.active})">${s.ready?'Claim':'Active'} · ${contracts[s.active][0]} →</button>`:''
 dispatchScreen(`<div class="ops frequency band${board}"><div class="calls">${collect}<small>${reset}</small>${rows}
 <p>${hint}</p>${active&&!ids.includes(s.active)?active:''}</div>
 <div class="opsBody"><small>${storyIds.includes(i)?'CONVOY JOB':['FIELD FILE',null,'DAILY','OPERATION'][board]} 0${storyIds.includes(i)?i-8:ids.indexOf(i)+1} &nbsp; // &nbsp; ${board===3?'BOTH MAPS':callMap(i)}</small>
 <h2>${a[0]}</h2><img class="radioArt" src="${radioScene(board)}" alt="">
 <p>${a[2]}</p>
 ${board===3?`<div class="legList">${['city','westbridge'].map((m,j)=>`<b>${legs.includes(m)?'✓':'□'} &nbsp; ${j?'Westbridge':'Blackwater'}</b>`).join('')}</div>`:''}
 <div class="payout ${claim?'ready':''}"><small>${closed?'Reward collected':claim?'✓ Mission complete · Reward ready':'Extract to complete'}</small>
 <p class="radioPlan">${plan}</p><strong>◈ ${money(a[3])} coins &nbsp; +${a[4]} XP</strong>
 <button class="go" ${closed||board===2&&!claim||locked||s.ready&&!selected&&!claim?'disabled':''} onclick="${claim?'claimRadio(this,'+i+')':'radioAction('+i+')'}">${action} ▶</button></div></div></div>`,'TASKS / '+radioTiers[board].toUpperCase(),board)
}
