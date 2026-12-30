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
 ['Last Broadcast',null,'A stranded crew needs a diversion. Take down 30 infected and extract. This distress call can be repeated.',35,5,()=>kills>=30?null:'Infected · '+kills+'/30'],
 ['Sterile Run','city','Recover two medical components from Blackwater and extract. Gauze, antiseptic, injectors and trauma foam count.',70,10,()=>supplyObjective([2,7,8,9],2)],
 ['Ground Crew','westbridge','Extract with three electrical components. Check freight, desks and server racks for batteries, boards, wire or chips.',95,14,()=>supplyObjective([0,1,6,10],3)]
]
function supplyObjective(ids,goal){
 const n=ids.reduce((sum,j)=>sum+(p.components?.[j]||0),0)
 return n>=goal?null:'Components · '+n+'/'+goal
}
const callMap=i=>({city:'Blackwater',westbridge:'Westbridge'}[contracts[i][1]]||'Any map')
function contractStart(){
 p.foundPack=null;p.foundVest=null
 p.decorLoot=[];p.bagLayout={}
 const s=outpost();syncRadio(s)
 const id=s.active
 if(id!=null&&!s.ready&&(!contracts[id][1]||contracts[id][1]===mapName)){
  p.contract=id;p.tags=0;p.badges=[]
  if(id===0)setBankPower(false)
  if(weeklyIds.includes(id)&&(mapName==='sunburn'||radioLegs(s,{week:s.accepted}).includes(mapName)))p.contract=null
  if(p.contract===21)p.relay=relaySite()
 }
 p.max+=5*facilityRank(2,s);p.h=p.max
 applyCare(s)
 // Older saves can still use purchased standard parts at raid workbenches.
 for(const [n,ids] of Object.entries(s.owned||{})){
  if(p.built[n])for(const id of ids)if(compatible(partById.get(id),Number(n))&&!p.built[n].includes(id))p.built[n].push(id)
 }
 for(const i of [p.main,p.side])if(i!=null&&s.mods[i]){
  for(const id of s.mods[i]){
   const a=partById.get(id)
   if(!a||!compatible(a,i))continue
   p.mods[i].push(id);if(!p.built[i].includes(id))p.built[i].push(id)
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
 if(p.contract===21)relayHud()
 if(contracts[p.contract][5]()===null){
  stroke(23,86,27,90,2,'#7ee4b0');stroke(27,90,35,80,2,'#7ee4b0')
 }
 if(p.contract===4)for(const q of p.badges)if(!q.taken&&dist(p,q)<440&&clearSight(q)){
  const x=480-lookX+(q.x-viewX)/view(),y=270-lookY+(q.y-viewY)/view()
  box(x-10,y-18,20,12,'#141819');label('ID',x,y-8,11,'#ffda78','center')
 }
}
function bankFacilities(r){
 if(p.foundVest!=null){
  const id=p.foundVest
  rig().owned[id]=true;rig().vest=id;p.foundVest=null
  r.kept.push(fieldCatalog[id][0])
 }
 if(p.foundPack!=null){
  const id=p.foundPack
  rig().owned[id]=true;rig().pack=id;p.foundPack=null
  r.kept.push(fieldCatalog[id][0]+' · Backpack')
 }
 const s=outpost(),parts=Math.max(2,facilityRank(3,s))+Math.floor((p.scrap||0)/10)
 for(const id of p.decorLoot||[]){
  ;(s.decor??=[]).push({id})
  r.kept.push(furnishings[id].name+' · Living quarters')
 }
 p.decorLoot=[]
 recordDailies(stores(),r)
 s.parts+=parts
 r.kept.push(parts+' salvage')
 if(p.contract!=null&&s.active===p.contract&&contracts[p.contract][5]()===null){
  recordObjective(s,p.contract,r)
 }
}
function dispatchCall(map){
 const s=outpost();syncRadio(s)
 const {active,ready}=s
 if(ready||dailyIds.some(i=>dailyReady(s,i)))return 'CLAIM REWARDS'
 if(active==null)return 'CONTRACTS'
 if(weeklyIds.includes(active)&&radioLegs(s,radioCycle()).includes(map))return 'OPERATION · MAP CLEARED'
 const [name,route]=contracts[active]
 return name.toUpperCase()+' / '+(route&&route!==map?'PAUSED · '+callMap(active).toUpperCase():'ACTIVE')
}
const rooms=['Storage','Workshop','Infirmary','Generator','Living quarters']
let benchMode=0
// The facility illustrations share the same pixel scale, materials and lighting pass.
const serviceCache=[]
function serviceArt(i){
 const state=outpost(),id=benchMode===1&&fittingGun!=null?fittingGun:profile.kit.main??5
 const mods=state.mods?.[id]||[]
 const key=i===1?portraitKey(id,mods)+':'+!!displayGun(id,mods):i===3?state.grid:i===4?state.paint:i
 if(serviceCache[i]?.key===key)return serviceCache[i].src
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
 const s=outpost()
 function halo(x,y,size,color){
  const grad=g.createRadialGradient(x,y,1,x,y,size)
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent');r(0,0,300,159,grad)
 }
 function knob(x,y,size,col){
  for(let j=-size;j<=size;j++){
   const w=Math.round(Math.sqrt(size*size-j*j))
   r(x-w,y+j,w*2+1,1,col)
  }
 }
 function dial(x,y,n){
  knob(x,y,n+2,ink);knob(x,y,n,silver);knob(x,y,n-2,'#d3c9a3')
  for(let a=0;a<7;a++)r(x+Math.round((n-3)*Math.cos(a*.52)),y-Math.round((n-3)*Math.sin(a*.52)),1,2,ink)
  rail(x,y,x+3,y-n+4,2,'#9f3927');knob(x,y,2,ink)
 }
 function planks(y){
  for(let j=y;j<159;j+=10){
   slab(-2,j,306,10,rand()<.5?'#755340':'#644535')
   for(let a=0;a<42;a++)r(Math.floor(rand()*300),j+Math.floor(rand()*9),Math.floor(rand()*25)+2,1,rand()<.5?'#1a161547':'#eec59133')
  }
 }
 function drawers(x,y,w,count,col){
  for(let j=0;j<count;j++){
   slab(x,y+j*14,w,13,col);r(x+w/2-9,y+j*14+4,18,5,ink);r(x+w/2-8,y+j*14+4,16,2,silver)
  }
 }
 function cross(x,y,unit,col){
  r(x-unit,y-3*unit,unit*2,unit*6,col);r(x-3*unit,y-unit,unit*6,unit*2,col)
 }
 function bottles(x,y,n){
  for(let j=0;j<n;j++){
   const h=11+Math.floor(rand()*9),u=x+j*13
   slab(u,y-h,10,h,['#965431','#63958d','#a6ac9e'][j%3]);slab(u+1,y-h-4,8,4,j%2?iron:'#c9cabe')
   r(u+1,y-10,8,6,'#e2d8bb');r(u+2,y-8,5,1,iron);r(u+1,y-h,2,h-1,'#ffffff42')
  }
 }
 if(i===0){
  for(let j=0;j<3;j++){
   const y=9+j*48
   slab(12,y,276,43,'#334047')
   r(15,y+3,270,35,ink)
   for(let t=0;t<5;t++){
    const x=19+t*53
    slab(x,y+7,47,30,['#525e4c','#815434','#475e6a'][(t+j)%3])
    for(let u of [5,37])slab(x+u,y+6,4,32,'#303737')
    slab(x+13,y+14,20,12,'#c1b499')
    for(let u=0;u<8;u++)r(x+15+u*2,y+17,1,4+u%3,ink)
    r(x+3,y+33,40,2,'#0c131b88')
   }
  }
 }else if(i===2){
  // Glazed tiles, dispensary, ECG and a steel dressing counter.
  for(let y=0;y<112;y+=16)for(let x=0;x<300;x+=20){
   r(x,y,19,15,rand()<.65?'#627b77':'#6b807c');r(x,y,19,1,'#9faaa2')
  }
  slab(5,8,75,87,'#83918b');slab(10,13,65,76,'#243336')
  for(let y of [36,61,86]){bottles(12,y,5);slab(9,y,67,3,silver)}
  r(11,13,62,75,'#91d4db21');r(40,12,4,78,silver)
  slab(214,6,78,64,'#b2b8ad');slab(220,12,66,52,'#8d9f99');cross(253,37,6,'#943d35')
  for(let y of [15,55])slab(217,y,5,7,iron)
  slab(-2,105,305,53,iron)
  for(let x of [2,77,152,227])drawers(x,131,72,2,'#536567')
  slab(-2,99,305,28,'#869794');r(0,124,300,3,'#c7d3c9')
  slab(112,88,41,15,iron);slab(86,36,97,56,'#b3b6a9');slab(91,41,69,45,'#08282b')
  for(let x=94;x<159;x+=6)r(x,43,1,41,'#17403d')
  for(let y=45;y<85;y+=6)r(93,y,66,1,'#17403d')
  for(let x=94;x<158;x++){
   const v=(x-94)%31
   const y=[0,0,-2,-3,-2,0,0,2,-6,-15,8,2,0,0,0,-2,-3,-2][v]||0
   r(x,61+y,1,2,'#92ffc1');r(x,77+Math.round(Math.sin(x*.36)*2),1,1,'#5ec7df')
  }
  for(let y of [49,64,79]){knob(171,y,5,ink);knob(171,y,3,iron);r(170,y-3,1,3,silver)}
  slab(198,72,3,39,silver);slab(185,20,27,2,iron);slab(187,24,14,25,'#cbdbd5');r(188,36,12,11,'#75b5be')
  rail(194,50,194,85,1,silver);rail(194,85,177,110,1,silver)
  slab(239,75,28,10,iron);slab(219,83,68,36,'#9c4236');r(220,98,65,3,'#652b27');cross(253,100,4,'#ece6ce')
  for(let x of [224,275])slab(x,95,7,9,silver)
  slab(17,102,55,17,iron);for(let j=0;j<4;j++)rail(24+j*10,115,34+j*10,105,2,silver)
  bottles(87,119,3);slab(125,108,35,12,'#cec9ad');r(141,108,5,11,'#b65c4b')
  slab(84,2,120,8,iron);r(89,9,110,4,'#e5fff5');halo(144,13,127,'#d6fff753');halo(123,63,53,'#58ffa325')
 }else if(i===3){
  // Exhaust manifold, generator casing, louvres and distribution board.
  for(let x of [16,31,89,107,205,279]){
   slab(x,-4,9,142,iron);r(x+2,0,2,120,silver)
   for(let y of [12,42,102])slab(x-2,y,13,5,'#7b7462')
  }
  for(let j=0;j<5;j++){rail(136+j*6,0,136+j*6,23+j*3,4,ink);rail(136+j*6,23+j*3,216,65+j*3,4,ink)}
  slab(0,129,300,31,'#444749')
  for(let x=0;x<300;x+=9)rail(x,156,x+10,133,2,'#2b3031')
  slab(41,30,78,14,iron);slab(46,23,26,28,iron);r(49,24,4,23,silver)
  slab(22,46,204,88,'#9d602a');slab(17,42,213,8,'#ce8734');slab(17,128,218,12,iron)
  slab(31,56,121,64,iron);slab(36,60,111,55,ink)
  for(let y=62;y<114;y+=6){r(38,y,107,3,'#364042');r(38,y,107,1,'#7e8580')}
  for(let x of [43,93,138])slab(x,57,3,61,iron)
  slab(160,56,58,64,'#32393a');dial(176,74,11);dial(202,74,10)
  for(let j=0;j<3;j++){
   const x=168+j*16,on=j<=s.grid
   knob(x+3,94,5,ink);knob(x+3,94,3,on?'#91ef99':'#874632')
   if(on)halo(x+3,94,13,'#81ff8b55')
   slab(x,102,7,12,ink);r(x,103+(on?0:6),7,4,'#d7b16b')
  }
  slab(235,18,57,91,'#596062');slab(240,24,46,47,'#22282b')
  for(let j=0;j<4;j++){slab(243+j*10,28,8,37,silver);slab(244+j*10,35+j%2*13,6,12,iron)}
  for(let j=0;j<13;j++)r(260-j,76+j,1+2*j,1,'#f3c052')
  rail(262,79,258,84,2,ink);rail(262,83,259,87,2,ink)
  for(let x=5;x<300;x+=18)rail(x,157,x+8,149,7,'#bc8e42')
  for(let j=0;j<90;j++)r(24+Math.floor(rand()*195),49+Math.floor(rand()*80),2,1,'#140e0977')
  slab(172,4,25,7,iron);slab(178,11,13,13,'#e57432');r(181,13,6,8,'#ffe5a4');halo(184,19,99,'#ff9c3666')
 }else if(i===4){
  planks(112)
  slab(48,7,100,61,'#674837');slab(53,11,90,53,'#101f30')
  for(let j=0;j<45;j++){const x=55+Math.floor(rand()*85),y=29+Math.floor(rand()*26);r(x,y,2,Math.floor(rand()*16)+8,'#20354a');r(x,y,1,2,rand()<.4?'#d5ac68':'#91bace')}
  for(let j=0;j<22;j++)rail(55+j*4,14+j%7*5,57+j*4,19+j%7*5,1,'#7394ad')
  r(95,11,5,53,'#473f38');r(53,37,90,4,'#473f38');slab(43,64,110,4,'#896546')
  for(let x of [38,139])for(let j=0;j<4;j++)slab(x+j*5,1,6,70+j%2*6,j%2?'#683e31':'#8c5740')
  slab(221,12,71,65,'#694b32');slab(225,16,63,56,'#2d2520')
  for(let j=0;j<11;j++){const h=12+Math.floor(rand()*13);slab(226+j*5,43-h,5,h,['#714539','#937952','#405957'][j%3]);r(226+j*5,38,4,2,'#ba9765')}
  slab(224,44,65,3,'#71543b');slab(233,53,24,16,'#a8926d');r(236,55,18,11,'#394b4e');bottles(262,70,2)
  slab(8,63,12,68,'#6b4734');slab(21,87,135,24,'#b5a98e');slab(24,76,48,13,'#d7c8aa')
  slab(64,81,94,34,'#515e52')
  for(let j=0;j<11;j++){let x=67+j*8;r(x,82,3,30,'#ffffff11');r(x+3,86,2,29,'#15232455')}
  r(66,105,90,3,'#b3a279');slab(15,114,148,9,'#78553b');slab(154,88,9,43,'#664834')
  slab(171,84,58,44,'#5a3b2c');drawers(174,86,52,3,'#81583a')
  slab(187,78,19,4,iron);slab(195,48,3,30,'#c09761')
  for(let j=0;j<22;j++)r(184-Math.floor(j/3),38+j,25+2*Math.floor(j/3),1,'#efb66b')
  r(178,59,37,3,'#fff1b1');halo(197,61,90,'#ffb859a8')
  slab(245,96,47,32,'#4c5445');for(let x of [251,280])slab(x,96,5,32,'#926c43')
  slab(39,134,186,24,['#873e37','#36574c','#364d68'][s.paint])
  for(let y of [136,152])for(let x=42;x<222;x+=7)r(x,y,4,2,'#d7ac70')
 }else if(i===5){
  planks(100)
  for(let x of [24,44,250,268]){rail(x,0,x,48,3,ink);rail(x,48,x+20,75,3,ink)}
  slab(52,21,185,99,'#566159');slab(60,29,169,83,'#222c2d')
  slab(71,38,94,32,'#071e1b')
  for(let j=0;j<82;j++){r(77+j,43,1,j%5?3:6,'#a0ac76');r(77+j,55+Math.round(Math.sin(j*.53)*Math.sin(j*.08)*9),1,2,'#8cf3a6')}
  halo(120,53,54,'#58f88635');dial(196,55,17)
  for(let j=0;j<8;j++){knob(78+j*15,92,6,ink);knob(78+j*15,92,4,iron);r(77+j*15,88,1,4,silver)}
  knob(201,91,15,ink);knob(201,91,11,iron);r(197,82,2,8,silver)
  for(let x of [0,240]){slab(x,39,58,79,iron);for(let y=46;y<104;y+=4)r(x+5,y,48,2,ink);r(x+9,109,5,3,'#ed974d')}
  slab(109,125,89,25,'#b8a888');for(let y=129;y<145;y+=4)r(115,y,52,1,'#76614f')
  rail(162,146,194,126,3,'#2c414b')
 }else{
 slab(46,8,201,90,'#574c40');slab(50,11,193,84,'#373e3c')
 for(let y=15;y<95;y+=5)for(let x=54;x<241;x+=5){r(x,y,2,3,'#646254');r(x,y,2,2,'#161c1c')}
 // Fit the portrait to the pegboard and seat the hooks against its silhouette.
 const n=benchMode===1&&fittingGun!=null?fittingGun:profile.kit.main??5,gun=displayGun(n,s.mods?.[n])||prizeArt(n,true)
 const scale=Math.min(118/gun.width,41/gun.height)
 const w=Math.round(gun.width*scale),h=Math.round(gun.height*scale)
 const x=122-Math.floor(w/2),y=48-Math.floor(h/2)
 const tile=document.createElement('canvas');tile.width=w;tile.height=h
 const brush=tile.getContext('2d');brush.imageSmoothingEnabled=false
 brush.drawImage(gun,0,0,w,h)
 const pixels=brush.getImageData(0,0,w,h).data
 g.save();g.shadowColor='#0c0907df';g.shadowOffsetY=3;g.shadowOffsetX=1
 g.drawImage(tile,x,y);g.restore()
 for(const f of [.18,.77]){
  const u=Math.floor(w*f)
  let v=h-1
  while(v>0&&pixels[(v*w+u)*4+3]<80)v--
  const a=x+u,b=y+v
  slab(a-3,b+1,7,6,iron);r(a-2,b-3,4,6,'#9f8963');r(a-2,b-3,4,1,'#ebcb91');r(a,b+4,1,1,silver)
 }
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
 halo(139,14,132,'#ffda772b')
 }
 const vignette=g.createRadialGradient(148,77,60,148,77,178)
 vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'#020a139c')
 r(0,0,300,159,vignette)
 for(let j=0;j<3200;j++)r(Math.floor(rand()*300),Math.floor(rand()*159),1,1,rand()<.5?'#00000024':'#fff4c515')
 const src=k.toDataURL()
 serviceCache[i]={key,src}
 return src
}
function facilityPage(i,pending=null){
 if(roomLocked(i))return
 const s=stores()
 const row=(title,text,call,action,disabled=false)=>`<div class="recipe"><div><b>${title}</b><p>${text}</p></div><button ${disabled?'disabled':''} onclick="${call}">${action}</button></div>`
 let html=''
 if(i===0)return stashPage()
 if(i===1&&benchMode===1)html=fittingPanel(s,pending)
 const improve=()=>row('Facility level '+(facilityRank(i,s)+1)+' / 5',installations[i][facilityRank(i,s)]?.[1]||'All upgrades installed.','upgradePage('+i+')','Upgrades')
 if(i===2)html=clinicPlans(s)+(clinicTab===1?improve():'')
 if(i===3)html=improve()+row('Salvage recovery','Every extraction supplies '+Math.max(2,facilityRank(3,s))+' salvage, plus 1 per 10 scrap carried home.','stashPage()','Storage')
 if(i===4)html=row('Safehouse · '+homeStages[s.renovation||0].name,'Restore every room and arrange recovered furniture.','homeEditor()','Renovate')+improve()+row('Lounge rug',['Oxblood','Pine green','Midnight blue'][s.paint],'craftBase(\'paint\')','Change color')
 const tone=['','#ffbf68','#77dfbc','#f3a84a','#efaa87'][i]
 const tabs=rooms.map((name,j)=>roomLocked(j)||j===4?"":tabBtn(i===j,name,'facilityPage('+j+')')).join('')
 const status=['','Fabrication bench','Clinic · +'+5*facilityRank(2,s)+' HP','Grid level '+s.grid+' / 2','Room decor'][i]
 const note=['',benchMode?'Choose carefully. Only equipped guns can be fitted. Extract with the gun to keep its fitting.':'Craft to storage, then pack supplies for your next raid.',clinicTab===1?'Treatments stack and last one raid. They take no pouch space.':'Pack medicine from Storage. In a raid, open Inventory [I], select it and choose Use. Medicine fits in your utility vest or backpack.','Recover salvage on extraction to expand the safehouse.','Personalize your bunk between raids.'][i]
 const nav=i===2?'<nav>'+['Field Medicine','Raid treatments'].map((t,j)=>tabBtn(clinicTab===j,t,'clinicTab='+j+';facilityPage(2)')).join('')+'</nav>':i===1?'<nav>'+['Field utility','Weapon fittings','Blueprints'].map((t,j)=>tabBtn(benchMode===j,t,'benchMode='+j+';facilityPage(1)')).join('')+'</nav>':''
 if(i===1&&!benchMode){
  html='<div class="plans">'+basicUtility.map((m,j)=>{
   const [name,,desc,color]=items[j]
   return `<div style="--ink:${color}"><img src="${staticIcon(utilitySprite(j))}"><b>${name}</b><small>${s.supplies[j]} stored</small><p>${desc}</p><div class="planCost">${recipeCost(s,0,m)}<button onclick="craftBasic(${j})" ${!hasMaterials(s,m)?'disabled':''}>Craft</button></div></div>`
  }).join('')+specialPlans.map(([name,desc,color],j)=>{const m=utilityNeeds(j,s),base=baseGrenade[j],missing=base!=null&&!s.supplies[base],locked=j%2&&facilityRank(1,s)<1;return `<div style="--ink:${color}"><img src="${staticIcon(utilitySprite(j+4))}"><b>${name}</b><small>${s.supplies[j+4]} stored</small><p>${desc}</p><div class="planCost">${locked?"Workshop LV 2":recipeCost(s,0,m,base)}<button onclick="craftSpecial(${j})" ${locked||missing||!hasMaterials(s,m)?'disabled':''}>Craft</button></div></div>`}).join('')+'</div>'+html
 }
 hubFrame(rooms[i],'BASE SERVICES',`<div class="ops station" style="--accent:${tone}"><nav>${tabs}</nav><div class="stationMain">${i===1&&benchMode===2?blueprintBench(s,nav,pending):`<aside><div class="stationArt"><img data-station="${i}" src="${serviceArt(i)}"></div><b>${status}</b><p>${note}</p><small>${s.parts} SALVAGE &nbsp; / &nbsp; GRID ${s.grid}</small>${materialShelf(s)}<button onclick="stashPage('Supplies')">Pack supplies →</button></aside><section>${nav}${html}</section>` }</div></div>`,upgradeTab(i)+tabBtn(false,'Quarters','livingDesk()')+tabBtn(false,'Safehouse','homeEditor()')+(insideVan()?tabBtn(false,'Dispatch','truckPage()'):''))

}
// Keep the original reserve key for existing saves and number extra copies.
function freeArmorKey(s,slot){
 let key=slot
 for(let i=1;s.armor[key];i++)key=slot+':'+i
 return key
}
function swapArmor(slot,key=slot,filter='All',pos){
 if(!armorSlots.includes(slot))return
 const s=stores(),kit=profile.kit.armor??={},worn=profile.kit.gear??={}
 const storing=key===null
 if(storing){
  if(!kit[slot])return
  key=freeArmorKey(s,slot)
 }else if(key.split(':')[0]!==slot||!s.armor[key])return
 const old=kit[slot],gear=worn[slot]
 if(storing){delete kit[slot];delete worn[slot]}
 else{kit[slot]=s.armor[key];worn[slot]=s.gear[key]}
 const uid='a'+key+'-0'
 if(old){
  s.armor[key]=old;s.gear[key]=gear
  if(pos)(s.stockLayout??={})[uid]=pos
 }else{
  delete s.armor[key];delete s.gear[key];delete s.stockLayout?.[uid]
 }
 saveProfile();stashPage(filter)
}
function storeGun(key){
 const s=stores(),k=profile.kit
 s.stockFav??=[];k.fav??={}
 if(typeof key==='number'){
  const n=s.stock[key],slot=sidearm(n)?'side':'main',old=k[slot]
  const oldFit=k.fits[slot]??null
  const bought=k.purchased[slot],oldFav=!!k.fav[slot]
  k.purchased[slot]=!!s.stockBought[key];k.fav[slot]=!!s.stockFav[key]
  k[slot]=n;k.fits[slot]=s.stockFits[key]??null
  if(old==null){s.stock.splice(key,1);s.stockBought.splice(key,1);s.stockFits.splice(key,1);s.stockFav.splice(key,1)}
  else{s.stock[key]=old;s.stockBought[key]=!!bought;s.stockFits[key]=oldFit;s.stockFav[key]=oldFav}
 }else if(k[key]!=null){s.stock.push(k[key]);s.stockBought.push(!!k.purchased[key]);delete k.purchased[key];s.stockFits.push(k.fits[key]??null);s.stockFav.push(!!k.fav[key]);delete k.fav[key];k.fits[key]=null;k[key]=null}
 saveProfile();facilityPage(0)
}
function craftBase(key){
 const s=outpost(),recipe=({patch:[2,2],clinic:[6,2],grid:[6,3],bunk:[5,4],paint:[0,4]})[key]
 if(!recipe)return
 const [cost,page]=recipe
 if(s.parts<cost)return
 if(key==='paint')s.paint=(s.paint+1)%3
 else if(key==='patch'){if(s.patch)return;s.patch=true}
 else{if(s[key]>=(key==='grid'?2:s.grid))return;s[key]++}
 s.parts-=cost;saveProfile();facilityPage(page)
}

let selectedBlueprint=null
function openBlueprint(j,crafted=false){
 if(!stores().patterns?.[j]||!radioPlans[j])return
 benchMode=2;selectedBlueprint=j
 facilityPage(1,crafted?'crafted':null)
 document.querySelector('.bpList .on')?.scrollIntoView({block:'nearest'})
}
function forgeWaveRifle(){
 const s=stores()
 if(!profile.waveAwards?.[40]||s.parts<15||!hasMaterials(s,[4,5,11])||s.stock.length>=rackSize())return
 s.parts-=15;spendMaterials(s,[4,5,11])
 s.stock.push(8);s.stockBought.push(false);s.stockFits.push(null);s.stockFav.push(false)
 saveProfile();playFX('ltrifle_magin',.4);facilityPage(1)
}
function blueprintBench(s,nav,pending){
 if(profile.waveAwards?.[40]){
  const full=s.stock.length>=rackSize(),ready=!full&&s.parts>=15&&hasMaterials(s,[4,5,11])
  nav+=`<div class="waveForge"><img src="${staticIcon(prizeArt(8,true))}"><div>AWM · Wave 40<small>15 salvage · Steel spring · Optical lens · Servo motor</small></div><button onclick="forgeWaveRifle()" ${ready?'':'disabled'}>${full?'Rack full':ready?'Craft AWM':'Missing materials'}</button></div>`
 }
 const owned=radioPlans.map((_,j)=>j).filter(j=>s.patterns?.[j])
 const ready=j=>s.parts>=2&&hasMaterials(s,radioPlans[j][1])
 if(!owned.length&&profile.waveAwards?.[40])return `<aside><b>Weapon blueprint</b></aside><section>${nav}</section>`
 if(!owned.length)return `<aside><div class="stationArt"><img src="${serviceArt(1)}"></div><b>Blueprints</b><p>Earn permanent recipes from missions at the van computer.</p></aside>
 <section>${nav}<div class="bpEmpty"><small>WORKSHOP &nbsp; / &nbsp; RECIPE BOOK</small><h2>No blueprints yet</h2><p>Look for a Workshop blueprint in a mission’s rewards. Collect the reward after extraction, then return here to craft components. Claim daily rewards at the van computer.</p></div></section>`
 if(!owned.includes(selectedBlueprint))selectedBlueprint=owned.find(ready)??owned[0]
 const j=selectedBlueprint,[name,ids,id,n]=radioPlans[j],item=components[id]
 const list=owned.map(k=>{
  const [, ,out,qty]=radioPlans[k]
  return `<button class="${k===j?'on':''}" onclick="openBlueprint(${k})"><img src="${blueprintIcon(k)}"><span>${components[out].name}<small>${ready(k)?'Ready to craft':'Missing materials'}</small></span>×${qty}</button>`
 }).join('')
 const row=(label,src,have,need,icon)=>`<div class="bpRow">${icon}<span>${label}<small>${src}</small></span><strong class="${have<need?'short':''}">${have} / ${need}</strong></div>`
 return `<aside class="bpList"><small>MY RECIPES &nbsp; / &nbsp; ${owned.length}</small>${list}<p>Complete missions at the van computer to learn more recipes.</p></aside>
 <section>${nav}<div class="bpSheet">
 <header><img src="${blueprintIcon(j)}"><div><small>${name} &nbsp; / &nbsp; ${s.materials[id]} in storage</small><b>${n} × ${item.name}</b>Used for ${item.use}</div></header>
 <small>Ingredients <strong>Owned / Needed</strong></small>
 ${ids.map(k=>row(components[k].name,components[k].source,s.materials[k],1,'<img src="'+componentIcon(k)+'">')).join('')}
 ${row('Salvage','Extract from a raid to recover salvage.',s.parts,2,'<i>⚙</i>')}
 <footer><span role="status">${pending==='crafted'?'Stored +'+n+' × '+item.name:'Crafted components go into storage.'}</span><button onclick="printPart(${j})" ${ready(j)?'':'disabled'}>${ready(j)?'Craft '+n+' × '+item.name:'Missing materials'}</button></footer>
 </div></section>`
}

// Trace the inventory sprite once per design so the plan matches the finished part.
const blueprintArt=[]
function blueprintIcon(j){
 if(blueprintArt[j])return blueprintArt[j]
 const [,,id,qty]=radioPlans[j],sprite=componentSprite(id)
 const paper=document.createElement('canvas');paper.width=72;paper.height=60
 const g=paper.getContext('2d'),ink='#102238',ice='#d5f6fc',mid='#77c5e2'
 function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 r(6,6,64,53,'#040a1088');r(2,2,66,54,ink);r(3,3,64,52,'#427797')
 r(4,4,62,50,'#18466c');r(5,5,60,48,'#12395e')
 for(let x=6;x<65;x+=5)r(x,5,1,48,'#75c9ec22')
 for(let y=7;y<53;y+=5)r(5,y,60,1,'#75c9ec22')
 r(7,8,56,1,mid);r(7,49,56,1,mid)
 for(let x=8;x<63;x+=4)r(x,6,1,3,mid)
 r(8,11,1,36,mid);r(6,11,5,1,ice);r(6,46,5,1,ice)
 const w=sprite.width,h=sprite.height,data=sprite.getContext('2d').getImageData(0,0,w,h).data
 function shade(x,y){
  if(x<0||y<0||x>=w||y>=h)return -1
  const i=(y*w+x)*4
  return data[i+3]<160?-1:(data[i]+2*data[i+1]+data[i+2])/4
 }
 function trace(cx,cy,scale){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const v=shade(x,y)
   if(v<0)continue
   const edge=Math.abs(v-shade(x-1,y))>38||Math.abs(v-shade(x,y-1))>38||
    shade(x+1,y)<0||shade(x,y+1)<0||shade(x-1,y)<0||shade(x,y-1)<0
   r(Math.round(cx+(x-w/2)*scale),Math.round(cy+(y-h/2)*scale),Math.ceil(scale),Math.ceil(scale),
    edge?ice:v>125?mid:(x+y)%5===0?'#538fb2':'#1b4f78')
  }
 }
 if(id===5&&qty===2){trace(28,24,.62);trace(46,34,.62)}
 else trace(36,29,48/w)
 // Folded corner, crimped edge and a copper drawing clip.
 for(let i=0;i<10;i++){r(57+i,45+i,10-i,1,ink);r(57,45+i,10-i,1,'#8cc4d4')}
 r(11,1,14,5,ink);r(12,1,12,3,'#b46d39');r(13,1,10,1,'#f7c06c')
 r(11,50,10,2,mid);r(22,50,5,2,mid)
 return blueprintArt[j]=paper.toDataURL()
}
