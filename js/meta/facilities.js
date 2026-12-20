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
let benchMode=0
// A fixed workbench scene. Keep the mounted weapon on the existing portrait path.
function workshopScene(){
 if(workshopScene.src)return workshopScene.src
 const k=document.createElement('canvas');k.width=300;k.height=159
 const g=k.getContext('2d'),rand=seeded(318),ink='#10161a',iron='#485158',silver='#aab4ae'
 const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 function slab(x,y,w,h,col){
  r(x-1,y-1,w+2,h+3,ink);r(x,y,w,h,col);r(x,y,w,1,'#fff8ce4d')
  r(x+w-3,y,3,h,'#14171a66');r(x,y+h-2,w,2,'#030c1766')
 }
 function rail(x,y,u,v,width,col){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v))
  for(let j=0;j<=n;j++)r(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),width,width,col)
 }
 r(0,0,300,159,'#242c30')
 for(let y=0;y<106;y+=10)for(let x=-15;x<300;x+=31)r(x+(y%20?14:0),y,29,9,rand()<.5?'#444242':'#373a3b')
 slab(46,8,201,90,'#574c40');slab(50,11,193,84,'#373e3c')
 for(let y=15;y<95;y+=5)for(let x=54;x<241;x+=5){r(x,y,2,3,'#646254');r(x,y,2,2,'#161c1c')}
 for(const x of [88,163]){slab(x,50,4,15,iron);r(x,62,9,2,silver)}
 // Storage bins, folded plans, tins and bench tools.
 for(let j=0;j<4;j++){
  const y=10+j*22
  for(let x of [0,22]){slab(x,y,20,18,j===2?'#7c3c2a':'#44565b');r(x+2,y+2,16,4,ink);r(x+5,y+9,10,4,'#c0b99c');r(x+6,y+10,6,1,iron)}
  slab(0,y+18,44,3,iron)
 }
 for(let j=0;j<4;j++){
  const x=197+j*12,y=29+j*3
  slab(x,y,3,29,silver);slab(x-2,y+19,7,20,j%2?'#a7512e':'#c18d43')
  r(x-1,y+22,1,12,'#ffeab55c');r(x-2,y+32,7,2,'#191e24aa')
 }
 for(let j=0;j<3;j++){
  slab(251,8+j*27,49,24,'#3b4547')
  for(let n=0;n<4;n++){let x=253+n*12,y=15+j*27;slab(x,y,9,16,['#7c4131','#948361','#515e54','#455968'][n]);slab(x+1,y-4,7,4,iron);r(x+1,y+5,6,5,'#c7b895')}
 }
 for(let j=0;j<6;j++){
  const y=96+j*10
  slab(-2,y,306,10,['#815a3d','#775139','#936848'][j%3])
  for(let n=0;n<45;n++)r(Math.floor(rand()*300),y+Math.floor(rand()*9),2+Math.floor(rand()*22),1,rand()<.45?'#eac69138':'#26171755')
 }
 slab(75,102,138,42,'#26534e')
 for(let x=79;x<211;x+=6)r(x,104,1,37,'#ffffff19')
 for(let y=106;y<142;y+=6)r(78,y,132,1,'#ffffff19')
 for(let j=0;j<28;j++)r(78+4*j,139,1,j%5?2:4,'#ddcc91')
 // Red drawer chest with inset pulls and chipped paint.
 slab(232,86,63,49,'#78352c');slab(230,82,66,7,'#a74832')
 for(let j=0;j<4;j++){const y=91+j*10;slab(235,y,57,8,'#963f2b');r(244,y+1,37,3,ink);r(245,y+1,35,1,silver);r(238,y+3,3,2,'#e0c68c')}
 // Cast vise and sliding screw handle.
 slab(12,127,43,10,iron);slab(19,112,29,18,'#3c5964');slab(10,104,45,12,'#53727a')
 for(let x of [10,39]){slab(x,96,15,15,'#4f6d77');slab(x-1,94,17,5,silver)}
 slab(47,111,17,5,iron);slab(61,103,3,24,silver)
 for(let y of [102,125])slab(59,y,7,4,iron)
 // Open notebook, spanner, loose hardware and a dismantled radio.
 slab(86,109,32,22,'#c6b794');r(101,109,2,22,'#987954')
 for(let y=112;y<128;y+=3)for(let x of [89,105])r(x,y,5+Math.floor(rand()*7),1,'#6f7064')
 slab(131,113,29,17,iron);slab(133,114,24,13,'#38664f')
 for(let x of [135,146]){slab(x,117,7,6,ink);r(x,116,6,1,'#c8ab61')}
 rail(175,133,193,114,5,ink);rail(176,133,194,114,3,silver)
 for(const [x,y] of [[175,132],[193,114]]){slab(x-2,y-2,8,7,'#919c98');r(x,y,3,3,ink)}
 for(let j=0;j<13;j++){const x=118+Math.floor(rand()*55),y=132+Math.floor(rand()*6);r(x,y,3,2,ink);r(x,y,2,1,silver)}
 slab(0,151,300,9,'#3b332d')
 // Fluorescent task light with a warm centre and shaded corners.
 slab(64,2,147,10,iron);r(69,10,137,4,'#fff1bf')
 const pool=g.createRadialGradient(139,24,2,139,24,176)
 pool.addColorStop(0,'#ffdb8670');pool.addColorStop(.46,'#ffda7720');pool.addColorStop(1,'#030b15a6')
 r(0,0,300,159,pool)
 for(let j=0;j<2600;j++)r(Math.floor(rand()*300),Math.floor(rand()*159),1,1,rand()<.5?'#00000024':'#fff4c515')
 return workshopScene.src=k.toDataURL()
}
function serviceArt(i,tone){
 if(i===1)return workshopScene()
 const k=document.createElement('canvas');k.width=200;k.height=106
 const g=k.getContext('2d'),r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 g.imageSmoothingEnabled=false
 const dark='#0b1319',steel='#536166',light='#abb8ad'
 function panel(x,y,w,h,c){
  r(x-2,y-2,w+4,h+5,dark);r(x,y,w,h,c);r(x,y,w,1,'#ffffff48');r(x+w-3,y,3,h,'#00000033');r(x,y+h-3,w,3,'#00000044')
 }
 r(0,0,200,106,'#1d2a30')
 for(let y=0;y<80;y+=8)for(let x=0;x<200;x+=i===4?24:8)r(x+(y%16?0:4),y,i===4?23:2,i===4?7:2,i===4?'#53403c':dark)
 panel(0,76,200,30,i===4?'#705245':steel)
 if(i===2){
  panel(18,15,91,53,light);panel(22,19,73,44,'#10332e')
  for(let x=25;x<92;x++)r(x,42+Math.round(Math.sin(x*.29)*2)+(x===52?-16:x===54?10:0),1,2,tone)
  r(52,26,2,17,tone);r(54,42,2,10,tone);panel(48,70,32,4,steel)
  panel(132,41,34,10,steel);panel(116,51,67,37,'#a44743');r(145,57,9,24,'#eedfca');r(137,65,25,8,'#eedfca')
  g.drawImage(componentSprite(2),59,66,38,30)
 }else if(i===3){
  for(let x of [35,46,153]){panel(x,-5,6,42,steel);r(x,14,6,5,tone)}
  panel(19,29,163,61,'#99632c');panel(27,35,93,46,steel)
  for(let y=39;y<79;y+=6)r(31,y,84,4,dark)
  panel(128,35,46,46,dark)
  for(let j=0;j<3;j++){r(133+j*13,40,9,6,j<=outpost().grid?'#72edae':'#604844');panel(135+j*13,55,5,18,steel);r(134+j*13,57,7,6,tone)}
  for(let x=20;x<180;x+=16)for(let y=0;y<6;y++)r(x+y,85+y,8,1,dark)
 }else{
  panel(11,32,8,56,'#93694d');panel(119,46,8,42,'#93694d');panel(21,54,96,16,'#c5b49a');panel(23,47,31,9,'#eadcc2');panel(60,51,57,24,'#697d6b')
  panel(140,53,43,35,'#925c40');panel(146,61,30,19,'#694531');r(156,66,10,3,light)
  panel(159,28,4,22,light);panel(147,17,28,16,tone)
  panel(39,87,100,18,['#9d4946','#426651','#42547c'][outpost().paint]);r(44,91,90,2,'#c8a682')
 }
 const halo=g.createRadialGradient(150,15,0,150,15,82);halo.addColorStop(0,tone+'36');halo.addColorStop(1,'transparent');r(0,0,200,106,halo)
 return k.toDataURL()
}
function facilityPage(i){
 const s=stores(),kit=profile.kit
 const row=(title,text,call,action,disabled=false)=>`<div class="recipe"><div><b>${title}</b><p>${text}</p></div><button ${disabled?'disabled':''} onclick="${call}">${action}</button></div>`
 const build=(title,text,key,cost,locked=false)=>row(title,text,`craftBase('${key}')`,locked?(['clinic','bunk'].includes(key)&&s[key]<2?'Needs grid '+(s[key]+1):key==='patch'?'Packed':'At capacity'):cost+' salvage',locked||s.parts<cost)
 let html=''
 if(i===0)return stashPage()
 if(i===1){
  if(!benchMode)html+=build('Pipe bomb','Craft one for your next raid.','bomb',3,kit.bag[3]>=supplyMax||packedCount()>=packLimit())
  if(benchMode)for(const n of [kit.main,kit.side??0])if(n!=null){
   html+='<small>'+guns[n][0]+' · PERMANENT FITTINGS</small>'
   parts.forEach((a,j)=>{
    if(!compatible(a,n))return
    const fitted=s.mods[n]?.includes(a[0])
    html+=row(a[1],a[3]+' · '+a[4],`fitBase(${n},${j})`,fitted?'Remove':s.grid<1?'Needs grid 1':s.owned?.[n]?.includes(a[0])?'Fit':'4 salvage',!fitted&&(s.grid<1||!s.owned?.[n]?.includes(a[0])&&s.parts<4))
   })
  }
 }
 if(i===2)html=build('Trauma dressing','Automatically restore 35 HP below 40% health. Used on the next deployment.','patch',2,s.patch)+build('Clinical training · '+s.clinic+'/2','Permanent +5 maximum HP per level. Requires the matching grid level.','clinic',6,s.clinic>=2||s.clinic>=s.grid)
 if(i===3)html=build('Generator · '+s.grid+'/2','Each level powers two more storage slots and another clinic and living upgrade. Level one unlocks weapon fittings.','grid',6,s.grid>=2)+row('Salvage recovery','Every extraction supplies 2 salvage, plus 1 per 10 scrap carried home.','radioPage()','Contracts')
 if(i===4)html=build('Rested · '+s.bunk+'/2','Permanent +1.5% movement speed per level. Requires the matching grid level.','bunk',5,s.bunk>=2||s.bunk>=s.grid)+row('Lounge rug',['Oxblood','Pine green','Midnight blue'][s.paint],'craftBase(\'paint\')','Change color')
 const tone=['','#ffbf68','#77dfbc','#f3a84a','#efaa87'][i]
 const tabs=rooms.map((name,j)=>tabBtn(i===j,name,'facilityPage('+j+')')).join('')+tabBtn(false,'Radio room','radioPage()')
 const status=['','Fabrication bench','Clinic level '+s.clinic+' / 2','Grid level '+s.grid+' / 2','Rest level '+s.bunk+' / 2'][i]
 const note=['','Craft to storage, then pack supplies for your next raid.','Field dressings trigger automatically when you are wounded.','Recover salvage on extraction to expand the safehouse.','Rest here between raids for a permanent movement bonus.'][i]
 const nav=i===1?'<nav>'+['Field utility','Weapon fittings'].map((t,j)=>tabBtn(benchMode===j,t,'benchMode='+j+';facilityPage(1)')).join('')+'</nav>':''
 if(i===1&&!benchMode){
  html='<div class="plans">'+specialPlans.map(([name,desc,color,m,cost],j)=>`<div style="--ink:${color}"><img src="${utilitySprite(j+4).toDataURL()}"><b>${name}</b><small>${s.supplies[j+4]} stored</small><p>${desc}</p><div class="planCost"><span>${cost} salvage + 1 ${components[m].name}</span><button onclick="craftSpecial(${j})" ${s.parts<cost||!s.materials[m]?'disabled':''}>Craft</button></div></div>`).join('')+'</div>'+html
 }
 hubFrame(rooms[i],'BASE SERVICES',`<div class="ops station" style="--accent:${tone}"><nav>${tabs}</nav><div class="stationMain"><aside><div class="stationArt"><img src="${serviceArt(i,tone)}">${i===1?`<img class="wallGun" ${gunImg(profile.kit.main??5)}>`:''}</div><b>${status}</b><p>${note}</p><small>${s.parts} SALVAGE &nbsp; / &nbsp; GRID ${s.grid}</small>${components.map(({name},j)=>`<div><img src="${componentSprite(j).toDataURL()}">${name}<strong>× ${s.materials[j]}</strong></div>`).join('')}<button onclick="stashPage('Supplies')">Pack supplies →</button></aside><section>${nav}${html}</section></div></div>`,insideVan()?tabBtn(false,'Dispatch','truckPage()'):'')

}
function swapArmor(slot){
 if(!armorSlots.includes(slot))return
 const reserve=outpost().armor??={},kit=profile.kit.armor??={}
 const worn=profile.kit.gear??={},saved=stores().gear
 ;[worn[slot],saved[slot]]=[saved[slot],worn[slot]]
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
 }else if(k[key]!=null&&s.stock.length<rackSize()){s.stock.push(k[key]);k[key]=null}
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
 else if(key==='bomb'){if(profile.kit.bag[3]>=supplyMax||packedCount()>=packLimit())return;profile.kit.bag[3]++}
 else if(key==='patch'){if(s.patch)return;s.patch=true}
 else{if(s[key]>=(key==='grid'?2:s.grid))return;s[key]++}
 s.parts-=cost;saveProfile();facilityPage(page)
}
