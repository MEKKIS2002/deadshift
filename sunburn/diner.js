// Local construction coordinates, isolated from Blackwater's landmark triggers.
const sunX=24000,sunY=-2000
const sunExits=[
 {id:'truck',name:'Back Alley',x:sunX+174,y:sunY+687,tx:sunX+270,ty:sunY+687,r:76,wave:3,time:10,loud:0,mult:.5,col:'#ffcd76',risk:'#75dd93',note:'Quiet pickup · −50% XP, coins & valuables'},
 {id:'truck',name:'Route 9 Barricade Van',x:sunX+1870,y:sunY+1378,tx:sunX+1966,ty:sunY+1378,r:92,wave:6,time:16,loud:.35,mult:1,col:'#69edba',risk:'#efbf61',note:'Engine noise · Full payout'}
]
const sunRooms=[],sunFuel=[],sunSwitches=[]
let sunLift,sunEdge
function deploySunburn(){
 if(!maps.sunburn)buildSunburn()
 start('sunburn')
}
function buildSunburn(){
 mapName='sunburn';X=2320;Y=1580;OX=-sunX;OY=-sunY
 floor.width=X;floor.height=Y;ctx=floor.getContext('2d');ctx.imageSmoothingEnabled=false
 const random=seeded(9041),rand=n=>Math.floor(random()*n)
 const ink='#332f2d',cream='#f7dfaa',rust='#ad4935',steel='#586363'
 function trim(x,y,w,h,col){
  box(x,y,w,h,ink);box(x+2,y+2,w-4,h-4,col);box(x+2,y+2,w-4,2,'#fff4cf66');box(x+2,y+h-6,w-4,4,'#1e141443')
 }
 function shade(x,y,w,h,len=12){
  for(let i=1;i<=len;i++)box(x-i,y+i,w,h,'#30213410')
 }
 function tiles(x,y,w,h,tone,n,alt){
  for(let u=0;u<w;u+=n)for(let v=0;v<h;v+=n){
   const a=Math.min(n,w-u),b=Math.min(n,h-v)
   box(x+u,y+v,a,b,alt&&(u+v)/n%2?alt:tone)
   box(x+u,y+v,a,1,'#221c1c44');box(x+u,y+v,1,b,'#241c1b44')
   box(x+u+1,y+v+1,a-1,b-1,random()<.5?'#150c1110':'#fff4d20c')
  }
 }
 function grit(x,y,w,h,n){
  for(let i=0;i<n;i++)box(x+rand(w),y+rand(h),rand(4)+1,rand(2)+1,i%3?'#391e1127':'#fff7d446')
 }
 function bush(x,y){
  for(let j=0;j<22;j++){
   const u=x+rand(38)-19,v=y+rand(28)-14
   box(u-7,v+6,9,6,'#48342344');box(u,v,7,6,'#675437');box(u,v,6,3,j%2?'#a89748':'#c6a158')
  }
 }
 box(0,0,X,Y,'#dcb579')
 tiles(122,78,2076,1168,'#b8a996',72)
 box(0,1250,X,254,'#5d5955')
 for(const y of [1260,1490,1374,1383])box(0,y,X,4,y>1300&&y<1450?'#e1ac49':'#d3c295')
 for(let x=0;x<X;x+=96)for(const y of [1319,1440])box(x,y,46,4,'#e5d5ae')
 for(let i=0;i<390;i++){
  let x=rand(X),y=rand(Y)
  for(let j=0;j<rand(32)+6;j++){box(x,y,4,1,'#34272a39');x+=3;y+=rand(5)-2}
 }
 grit(0,0,X,Y,96000)
 for(let i=0;i<110;i++){const x=rand(X),y=rand(Y);if(y<66||y>1515||y<1230&&(x<100||x>2220))bush(x,y)}
 for(let x=120;x<2200;x+=72)for(const y of [82,1240]){
  if(y>100&&x>1350&&x<1720)continue
  box(x,y,44,4,'#ede2b885')
 }
 for(const [x,y] of [[110,52],[2220,52],[110,1528],[2220,1528]])bush(x,y)
 // Low perimeter fencing leaves the desert visible beyond the play space.
 for(const [x,y,w,h] of [[0,0,X,22],[0,Y-22,X,22],[0,0,22,Y],[X-22,0,22,Y]]){
  furnitureRect(x,y,w,h)
  const vert=w<h
  for(let j=0;j<Math.max(w,h);j+=4){
   const u=x+8+(vert?0:j),v=y+8+(vert?j:0)
   box(u-7,v+7,5,6,'#45301c55');box(u,v,5,4,steel);box(u,v,3,2,'#dbcca8')
   if(j%64===0)trim(u-3,v-3,10,10,'#7c7161')
  }
 }
 function room(name,x,y,w,h,dark=false,col='#756757',n=18,alt){
  const b={x,y,w,h,name,kind:5,dark}
  blocks.push(b);sunRooms.push(b);tiles(x,y,w,h,col,n,alt);grit(x,y,w,h,w*h/100)
  box(x,y,w,12,'#251a1944');box(x+w-11,y,11,h,'#251a1944')
 }
 function edge(x,y,len,v,...gaps){
  let cursor=0
  function segment(end){
   const d=end-cursor
   if(d>0)wall(x+(v?-7:cursor),y+(v?cursor:-7),v?14:d,v?d:14)
  }
  for(const [center,type='door',span=type==='window'?43:48] of gaps){
   const offset=center-(v?y:x)
   segment(offset-span)
   if(type!=='open')doors.push({x:v?x:center,y:v?center:y,v,a:v?pi/2:0,span,window:type==='window',outer:type==='window'||type==='exit',h:0})
   cursor=offset+span
  }
  segment(len)
 }
 function prop(kind,x,y,w,h,name){
  furnitureRect(x,y,w,h)
  paintResidenceProp(kind,x,y,w,h,0,'#a44939')
  if(name)lootAt(x,y,w,h,name)
 }
 function lootAt(x,y,w,h,name){
  const f={x:x+w/2,y:y+h/2,w,h,name}
  furnitureLoot.push(f);return f
 }
 function crate(x,y,w=36,h=32,name='Supply crate'){
  shade(x,y,w,h);furnitureRect(x,y,w,h);trim(x,y,w,h,'#926b46')
  for(let u=5;u<w-5;u+=7)box(x+u,y+4,2,h-8,'#46362988')
  for(const v of [4,h-7])box(x+2,y+v,w-4,3,'#c69d65')
  box(x+7,y+9,10,6,'#dfcda1');lootAt(x,y,w,h,name)
 }
 // Restaurant, service loop, loading exit and paired restrooms.
 shade(670,112,740,546,24)
 room('Dry pantry',670,112,172,122,true)
 room('Freezer',842,112,174,122,true,'#657379')
 room('Boiler room',1016,112,180,122,true)
 room('Staff corridor',670,234,526,72,true,'#847664')
 room('Hot kitchen',670,306,292,140,true,'#817f72')
 room('Staff passage',962,306,72,140,true,'#847664')
 room('Staff lockers',1034,306,162,140,true)
 room('Manager’s office',1196,112,214,234,true,'#805944')
 room('East passage',1196,346,76,312,true,'#867560')
 room('Washroom W',1272,346,138,156,true,'#8a9686')
 room('Washroom M',1272,502,138,156,true,'#8a9686')
 room('Sunburn Diner',670,446,526,212,false,'#e1cfac',18,'#56544a')
 edge(670,112,740,false,[1300,'exit']);edge(670,112,546,true,[550,'window'])
 edge(1410,112,546,true);edge(670,658,740,false,[745,'window'],[865,'window'],[975,'exit'],[1100,'window'],[1234,'open',32])
 edge(670,234,526,false,[761],[928],[1106]);edge(842,112,122,true);edge(1016,112,122,true)
 edge(670,306,292,false,[856]);edge(1034,306,162,false,[1111])
 edge(962,306,140,true,[375,'open',36]);edge(1034,306,140,true,[375,'open',36])
 edge(670,446,526,false,[730,'open',37],[998,'open',33])
 edge(1196,112,546,true,[268],[556,'open',40]);edge(1196,346,214,false,[1236,'open',30])
 edge(1272,346,312,true,[425],[580]);edge(1272,502,138,false)
 prop('pantry',688,125,135,31,'Food shelf');prop('counter',860,126,132,32,'Cold storage')
 drawGeneratorProp(1032,126,80,38);furnitureRect(1032,126,80,38)
 trim(1130,132,42,30,steel);sunSwitches.push({x:1151,y:161,kind:'power'})
 prop('counter',685,320,32,78,'Kitchen drawers');prop('sink',726,319,65,30);prop('island',783,378,92,30,'Kitchen supplies')
 prop('wardrobe',1053,401,123,30,'Staff locker')
 prop('desk',1361,133,32,107,'Office desk');drawSafeProp(1312,290,44,39);furnitureRect(1312,290,44,39)
 lootAt(1312,290,44,39,'Floor safe').onSearch=q=>{
  if(q.target.looted)return
  q.target.looted=true;searchAudio(q.target)
  putOnFloor({...dropSpot(),...treasure(random()<.8?1:3),angle:.3})
 }
 for(const y of [360,516]){prop('toilet',1360,y,30,34);prop('sink',1356,y+96,36,30,'Wash cabinet')}
 trim(798,459,151,29,rust);furnitureRect(798,459,151,29);register(821,471);lootAt(798,459,151,29,'Cash register')
 for(let i=0;i<6;i++){dot(814+i*24,500,9,ink);dot(814+i*24,499,7,rust)}
 for(const x of [700,832,1062]){
  for(const u of [x,x+75])prop('sofa',u,542,22,64)
  trim(x+32,547,33,54,'#d0a168');furnitureRect(x+32,547,33,54)
  for(const y of [559,588]){dot(x+48,y,8,cream);dot(x+48,y,5,'#a56a3d')}
 }
 tiles(665,676,532,95,'#a37b53',16)
 for(const [i,x] of [729,851,1057,1152].entries()){
  shade(x-28,687,60,55,19);furnitureRect(x-19,708,38,34)
  for(let k=0;k<12;k++){
   const angle=k*pi/6
   poly([[x,720],[x+38*Math.cos(angle),720+38*Math.sin(angle)],[x+38*Math.cos(angle+pi/6),720+38*Math.sin(angle+pi/6)]],k%2?cream:[rust,'#d49a30',rust,'#327c83'][i])
  }
  dot(x,720,5,ink);dot(x,719,3,cream)
 }
 // Motel court
 for(let i=0;i<3;i++){
  let x=168+i*132
  room('Motel 0'+(i+1),x,212,132,156,true,'#71574b')
  edge(x,212,156,true);edge(x,368,132,false,[x+66,'exit'])
  prop('bed',x+12,226,58,85);prop('drawer',x+82,228,36,31,'Nightstand')
 }
 edge(168,212,396,false);edge(564,212,156,true)
 trim(209,464,165,116,'#ddccae');tiles(217,472,149,100,'#6f9491',12)
 box(225,480,133,84,'#b6ad90');grit(226,480,130,84,430)
 for(const [x,y,w,h] of [[209,464,165,9],[209,571,165,9],[209,473,9,98],[365,473,9,98]])furnitureRect(x,y,w,h)
 for(let i=0;i<4;i++)box(225+5*i,484+4*i,3,70-i*8,'#827e70')
 for(const [x,y,v,col] of [[432,518,true,'#587263'],[549,518,true,'#7b4436'],[1490,617,true,'#bf8442'],[1940,890,false,'#584d43'],[783,925,false,'#376485'],[492,1384,false,'#624048']]){
  car(x,y,v,col)
  if(v){box(x-45,y-80,3,160,cream);trim(x-29,y-73,58,9,'#948976');furnitureRect(x-29,y-73,58,9)}
 }
 // Two-post shop. The raised vehicle is drawn above the floor, never baked.
 shade(1606,340,430,395,23)
 room('Route 9 Auto',1606,340,430,395,false,'#87847d',48)
 edge(1606,340,430,false);edge(1606,340,395,true,[454,'exit'])
 edge(2036,340,395,true);edge(1606,735,430,false,[1820,'open',109])
 prop('counter',1628,358,155,33,'Mechanic tools');prop('drawer',1803,357,45,35,'Garage drawers')
 drawLockerRow(1964,355,2,24,35,'#8b4e3b','S');furnitureRect(1964,355,48,35);lootAt(1964,355,48,35,'Tool locker')
 for(let i=0;i<150;i++)dot(1818+rand(100)-50,573+rand(110)-55,rand(12),'#211f1f18')
 for(let u of [1743,1882]){
  trim(u,526,17,54,'#d79c3d');furnitureRect(u,526,17,54)
  for(let y=530;y<580;y+=11)box(u+2,y,13,4,ink)
  for(let y=600;y<713;y+=21)box(u+6,y,4,11,cream)
 }
 sunLift={x:1821+sunX,y:553+sunY,rx:24,ry:54,v:true,ox:1821+sunX,oy:553+sunY}
 sunSwitches.push({x:1890,y:553,kind:'lift'})
 for(let x of [1634,1670,1998])for(let y of [651,688]){
  dot(x,y,15,'#26262a');dot(x,y,10,'#454345');dot(x,y,7,ink);furnitureRect(x-14,y-14,28,28)
 }
 // Open shipping container, pallet stack and forklift.
 for(const y of [135,235]){
  shade(1740,y,264,16);wall(1740,y,264,16)
  for(let j=1740;j<2004;j+=8)box(j,y+2,6,11,rust)
 }
 tiles(1740,151,264,84,'#685044',14);crate(1930,172,40,38,'Freight case')
 for(let j=0;j<4;j++)crate(1600+j%2*43,125+Math.floor(j/2)*41)
 shade(1532,175,60,46);trim(1532,175,60,46,'#d69536');furnitureRect(1532,175,60,46)
 trim(1550,180,27,36,steel);box(1557,189,12,20,ink)
 for(const y of [181,207])box(1501,y,36,5,steel)
 // Volatile filling station with a translucent weathered sun canopy.
 tiles(538,820,486,260,'#aca591',41)
 for(let j=0;j<2;j++){
  const y=865+j*128
  for(const x of [610,865]){
   shade(x,y,106,33);trim(x,y,106,33,'#c7bbaa');furnitureRect(x,y,106,33)
   for(const u of [x+6,x+91])trim(u,y+7,8,18,'#e7ab40')
   trim(x+30,y-1,46,34,rust);trim(x+35,y+4,36,19,'#e2dfc8')
   box(x+41,y+7,23,10,ink);label('9',x+53,y+12,10,'#99ffa9','center')
   sunFuel.push({x:x+53,y:y+16})
  }
 }
 box(533,813,494,261,'#301e382c')
 for(const y of [810,1070]){box(534,y,493,7,rust);box(534,y,493,2,cream)}
 for(const [x,y,w] of [[1090,844,150],[566,1109,147]]){
  shade(x,y,w,64,19);trim(x,y,w,64,steel);furnitureRect(x,y,w,64)
  for(let j=0;j<50;j++)box(x+8,y+7+j,w-16,1,'hsl(38 15% '+(53+32*Math.sin((j+6)/49*pi))+'%)')
  for(let u of [22,71,115])box(x+u,y+6,6,52,u===71?rust:steel)
  trim(x+53,y+18,45,22,rust);label('DIESEL',x+76,y+29,11,cream,'center')
  dot(x+12,y+32,9,ink);dot(x+12,y+32,6,rust);sunFuel.push({x:x+12,y:y+32})
 }
 sunSwitches.push({x:1060,y:880,kind:'flare'})
 trim(1046,868,28,28,rust);label('F',1060,882,16,cream,'center')
 // Flatbed with strapped culverts and a salvage island.
 for(const [x,y] of [[174,860],[1215,1020]]){
  shade(x,y,91,206,22);trim(x,y,91,206,steel);furnitureRect(x,y,91,206)
  for(let u of [-4,84])for(let v of [15,143,173])trim(x+u,y+v,11,23,ink)
  trim(x+6,y+6,79,46,'#a78356');trim(x+12,y+31,67,17,'#374345')
  if(x===174){
   for(let j=0;j<4;j++){
    const v=y+60+j*34
    for(let k=0;k<31;k++)box(x+12,v+k,68,1,'hsl(38 8% '+(40+37*Math.sin(k/9))+'%)')
    dot(x+12,v+15,14,'#aba698');dot(x+12,v+15,10,ink)
   }
   for(const u of [33,65])box(x+u,y+55,4,146,rust)
  }else{trim(x+6,y+57,79,142,'#b49567');for(let v=61;v<195;v+=7)box(x+10,y+v,70,2,'#fff0d34a')}
  lootAt(x,y,91,206,'Truck cargo')
 }
 for(let j=0;j<4;j++)crate(1360+j%2*44,1055+Math.floor(j/2)*41)
 for(const [x,y,w] of [[1340,1182,160],[2000,1260,150],[2000,1455,150],[194,777,112]]){
  ctx.drawImage(sandbagSprite(w,28,x+y),x,y);furnitureRect(x,y,w,28)
 }
 trim(308,1090,116,66,rust);furnitureRect(308,1090,116,66)
 label('SUNBURN',366,1113,22,cream,'center');label('GAS  /  DINER',366,1136,13,cream,'center')
 for(const [x,y,w,h] of [[160,640,260,97],[1750,1320,272,115]]){
  for(let i=0;i<w;i+=22){box(x+i,y,12,3,cream);box(x+i,y+h,12,3,cream)}
  label('EVAC',x+52,y+20,20,cream,'center')
 }
 joinWalls(walls.filter(r=>r.painted))
 sunEdge=document.createElement('canvas');sunEdge.width=sunEdge.height=256
 ctx=sunEdge.getContext('2d');box(0,0,256,256,'#dcb579');grit(0,0,256,256,2000);bush(42,59);bush(160,192)
 ctx=c
 for(const list of [walls,doors,sunRooms,furnitureLoot,cars,sunSwitches,sunFuel])for(const q of list){q.x+=sunX;q.y+=sunY}
 for(const q of cars){q.ox=q.x;q.oy=q.y}
 extractSites.splice(0,extractSites.length,...sunExits)
 solids=collision(0);pads=collision(10);mask.width=1
 const sites={shop:[610,320],bench:[1908,390],field:[1147,490]}
 stations.splice(0,stations.length,...Object.entries(sites).map(([type,[x,y]])=>({type,x:x+sunX,y:y+sunY})))
 for(const q of stations)machineMask(q,true)
 baseGraph()
 for(const q of stations)point(q.x,q.y+58)
 roadGraph=[];entrySites.length=0
 for(const g of doors)if(!g.window)point(g.x,g.y)
 for(let x=60;x<X-32;x+=80)for(let y=60;y<Y-32;y+=80){
  const q={x:x+sunX,y:y+sunY,links:[],seen:-999}
  if(blocked(q.x,q.y,10))continue
  point(q.x,q.y)
  if(!inside(q.x,q.y)){roadGraph.push(q);if(x<160||x>X-160||y<100||y>Y-145)entrySites.push(q)}
 }
 linkGraph()
 for(const q of roadGraph)q.links=roadGraph.filter(r=>r!==q&&dist(q,r)<168&&line(q,r))
 maps.sunburn={OX,OY,X,Y,solids,pads,update:sunTick,drawExterior(){if(!p.liftUp&&inside(p.x,p.y)?.name==='Route 9 Auto')sunLiftCar()}}
}
function sunPower(on){
 p.sunPower=on
 unlit.length=0
 for(const b of sunRooms)if(b.dark&&!(on&&/passage|corridor/i.test(b.name)))unlit.push(b)
 lampRevision++
}
function sunSetLift(up){
 p.liftUp=up;carMask(sunLift,!up)
 changedBodies.add(sunLift);cellRevision++;guide=streetGrid=null;destination.x=-10000;lastShadow=''
}
function resetSunburn(){
 Object.assign(p,{x:sunX+332,y:sunY+1425,weather:{type:3,next:Infinity,rain:0,fog:0},fires:[],nextHeat:0})
 resetSupply();resetRooms();changeSets();sunPower(false);sunSetLift(false)
 for(const g of doors)if(g.wood&&g.outer)g.h=g.leaf
 for(const q of sunFuel){q.leak=false;q.spent=false}
 bank.vault=bank.official=null;resetHunts()
 refills.clear();loot.length=0;currentCase=null
 supplySites=roadGraph.filter(clearBoxSpot)
 for(let i=stations.length-1;i>=0;i--)if(stations[i].type==='crate')stations.splice(i,1)
 const night={type:'crate',i:0}
 if(moveCase(night,true))stations.push(night)
 fillBoxes(5)
 for(const s of sunSwitches){
  s.usePrompt=()=>s.kind==='power'?(p.sunPower?'Cut power':'Restore lights'):s.kind==='lift'?(p.liftUp?'Lower sedan':'Raise sedan'):'Strike road flare'
  s.onUse=()=>{
   if(s.kind==='power')sunPower(!p.sunPower)
   if(s.kind==='lift'){
    if(p.liftUp&&[p,...z,...p.crewBots,...cars,p.events?.[2]].some(q=>q&&Math.abs(q.x-sunLift.x)<(q.rx||14)+26&&Math.abs(q.y-sunLift.y)<(q.ry||14)+56))return say('Lift obstructed')
    sunSetLift(!p.liftUp);playFX('iron',.5,s,.72)
   }
   if(s.kind==='flare')for(const q of sunFuel)if(dist(q,s)<210&&!q.spent)sunIgnite(q)
   playFX('snap',.5,s)
  }
 }
}
function sunIgnite(q){
 if(q.spent)return
 q.spent=q.leak=true
 playFX('iron',.38,q,.7)
 for(let i=0;i<6;i++)p.fires.push({x:q.x+Math.sin(i*1.6)*15,y:q.y+i*16,start:time+i*.15})
}
function sunShot(x,y,b){
 if(b.sunHit)return
 if(y<sunY+820||y>sunY+1250||x<sunX+495||x>sunX+1270)return
 for(const q of sunFuel){
  if(q.spent||Math.abs(x-q.x)>29||y<q.y-18||y>q.y+(q.leak?93:18))continue
  b.sunHit=true
  if(q.leak)sunIgnite(q)
  else{q.leak=true;playFX('metal_thud1',.45,q)}
  return
 }
}
function sunTick(dt){
 if(!p.fires.length)return
 p.fires=p.fires.filter(q=>time-q.start<11)
 if(time<p.nextHeat)return
 p.nextHeat=time+.25
 for(const q of sunFuel)if(q.leak&&!q.spent&&p.fires.some(f=>time>=f.start&&dist(q,f)<60))sunIgnite(q)
 function hot(m){return p.fires.some(f=>time>=f.start&&Math.abs(m.x-f.x)<23&&Math.abs(m.y-f.y)<24)}
 for(const m of z)if(m.h>0&&hot(m))hurt(m,25,true)
 if(!lab.f0&&hot(p)){p.h-=4;p.hit=.22;p.peace=0}
}
function sunLiftCar(){
 const l=sunLift
 box(l.x-25,l.y-54,52,110,'#25180f66')
 c.save()
 if(p.liftUp)c.globalAlpha=.37
 rot(l.x,l.y-(p.liftUp?19:0),pi/2,()=>motorPaint({model:1,color:'#b64428',hp:640,ox:l.x,oy:l.y},true))
 c.restore()
}
function sunDetails(t){
 sunLiftCar()
 for(const s of sunSwitches){
  const on=s.kind==='power'?p.sunPower:s.kind==='lift'?p.liftUp:false
  box(s.x-5,s.y-7,10,9,'#302d2a');box(s.x-3,s.y-5,6,5,on?'#85ff84':'#ffb13d')
 }
 if(p.sunPower){
  for(const x of [775,998,1120])glow(sunX+x,sunY+270,66,'#ffa94166')
  glow(sunX+366,sunY+1120,99,'#ff5d2680')
  label('SUNBURN',sunX+366,sunY+1113,22,'#fff390','center')
 }
 for(const q of sunFuel)if(q.leak){
  for(let j=0;j<6;j++)dot(q.x+Math.sin(j*1.6)*15,q.y+j*16,17,q.spent?'#271d1999':'#394342a9')
 }
 for(const f of p.fires)if(time>=f.start){
  glow(f.x,f.y,42,'#ff661677')
  for(let i=0;i<6;i++){
   const h=7+Math.floor(15*(1+Math.sin(t*18+i*8+f.y)))
   box(f.x-14+i*5,f.y-h,6,h,'#e74b1e');box(f.x-14+i*5,f.y-h*.7,5,h*.7,'#ffac25');box(f.x-14+i*5,f.y-h*.34,4,h*.34,'#ffeb91')
  }
 }
}
function sunHorizon(){
 const r=690*view()+100
 if(p.x-sunX>r&&sunX+X-p.x>r&&p.y-sunY>r&&sunY+Y-p.y>r)return
 c.save();c.fillStyle=c.createPattern(sunEdge,'repeat');c.fillRect(p.x-r,p.y-r,2*r,2*r)
 box(p.x-r,sunY+1250,2*r,254,'#5d5955')
 for(const y of [1260,1490,1374,1383])box(p.x-r,sunY+y,2*r,4,y>1300&&y<1450?'#e1ac49':'#d3c295')
 c.restore()
}
