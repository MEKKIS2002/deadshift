// Terminal 2 is baked in local apron coordinates, then indexed in a separate
// world sector so city-only landmarks and triggers cannot overlap the airport.
const westX=12000,westY=-3600
const cityExits=extractSites.slice()
const westExits=[
 {...cityExits[0],id:'shuttle',name:'Curbside Shuttle',x:westX+4250,y:westY+5090},
 {...cityExits[1],name:'Private Jet',x:westX+5640,y:westY+1700},
 {...cityExits[2],name:'Runway 09R · ATC beacon',beacon:true,x:westX+7790,y:westY+1200,mult:1.2,note:'Very loud · +20% XP and coins'}
]
const westSigns=[],westRooms=[],westScreens=[],westDrawers=[]
function deployWestbridge(){
 if(maps.westbridge)return start('westbridge')
 const boot=document.createElement('div')
 boot.id='bootScreen';boot.textContent='LOADING WESTBRIDGE'
 document.querySelector('main').appendChild(boot)
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{buildWestbridge();start('westbridge')}finally{boot.remove()}
 }))
}
// Consume the one-time transfer only after every game script has loaded.
function resumeDeployment(){
 let id
 try{id=sessionStorage.getItem('deadshiftDeploy');sessionStorage.removeItem('deadshiftDeploy')}catch{}
 if(id==='city'||id==='westbridge')deploy(id)
}
function westMask(){
 box(-OX,-OY,X,Y,'#fff')
 for(const b of westRooms)ctx.clearRect(b.x,b.y,b.w,b.h)
}
function westLayout(){
 // Abutting rectangles share a single wall. Openings are specified once below.
 function room(name,x,y,w,h,tone='#44484a',outside=false){
  const b={name,x,y,w,h,kind:2,tone,outside}
  westRooms.push(b)
  if(!outside)blocks.push(b)
 }
 room('Rotunda',3400,2200,1700,1400,'#555352')
 room('North concourse',3900,2000,700,200)
 room('Departures',800,1400,4400,600)
 room('Sky lounge',900,2000,760,460,'#473639')
 room('Taxiway',5200,1480,1000,440,'#202934',true)
 room('ATC',6200,800,1000,1120,'#2f3c45')
 room('Runway 09R',7200,900,1050,600,'#222c34',true)
 room('Tower access',6470,1920,420,580)
 room('Police',6200,2500,1100,800,'#34434e')
 room('Armory',7300,2600,530,540,'#383d40')
 room('East arcade',5100,2680,1100,440)
 room('West arcade',1800,2680,1600,440)
 room('Screening',1800,3120,600,540,'#394750')
 room('Baggage',800,3660,2100,1100,'#383e40')
 room('Customs vault',2900,3700,450,360,'#3a4044')
 room('Power',300,3900,500,550,'#30393b')
 room('Arrivals',3900,3600,700,1180)
 room('Staff west',2900,4150,1000,250,'#344147')
 room('Staff east',4600,4150,1100,250,'#344147')
 room('Engineering',6200,3300,500,300)
 room('Hangar',5700,3600,2400,1500,'#373d43')
 room('Curbside',3250,4780,2000,600,'#252e37',true)
 for(let i=0;i<3;i++){
  let x=1370+i*1470
  room('777 • A'+(i+1),x-190,100,380,1100,'#36434c')
  room('Bridge A'+(i+1),x-90,1200,180,200,'#364850')
 }
}
function westShell(){
 // Split each edge where another room starts or ends. Deduplicate shared edges.
 const edges=new Map()
 for(const b of westRooms)for(const v of [false,true]){
  const [a,d,n,m]=v?[b.x,b.y,b.w,b.h]:[b.y,b.x,b.h,b.w]
  for(const axis of [a,a+n]){
   const key=axis*2+Number(v)
   if(!edges.has(key))edges.set(key,[])
   edges.get(key).push({start:d,end:d+m,b})
  }
 }
 for(const [key,list] of edges){
  const v=!!(key%2),axis=Math.floor(key/2)
  const cuts=[...new Set(list.flatMap(r=>[r.start,r.end]))].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
   const lo=cuts[i-1],hi=cuts[i],len=hi-lo
   const pair=list.filter(r=>r.start<=lo&&r.end>=hi)
   if(!pair.length)continue
   const x=v?axis:lo,y=v?lo:axis
   if(pair.length===1){
    if(v)wall(x-8,y,16,len);else wall(x,y-8,len,16)
    continue
   }
   const names=pair.map(r=>r.b.name),outer=pair.some(r=>r.b.outside)
   const count=len>=600&&!names.includes('Armory')?2:1
   for(let j=0;j<count;j++){
    const start=Math.floor(j*len/count),end=Math.floor((j+1)*len/count)
    partition(x+(v?0:start),y+(v?start:0),end-start,v,Math.floor((end-start)/2),outer)
    const door=doors.at(-1)
    if(names.includes('Customs vault'))bank.vault=Object.assign(door,{cell:true,steel:true,vault:true,span:48})
    if(names.includes('Armory'))Object.assign(door,{cell:true,code:'ARMORY'})
   }
  }
 }
 // Glazed customer-service partitions with a usable door beside each window.
 function shop(x,y,w,h,title){
  wall(x,y,14,h);wall(x+w-14,y,14,h);wall(x,y,w,14)
  partition(x,y+h,w/2,false,w/4)
  const mid=x+w*.75
  wall(x+w/2,y+h-7,w/4-27,14);wall(mid+27,y+h-7,w/4-27,14)
  doors.push({x:mid,y:y+h,a:0,v:false,span:27,window:true,glass:true,h:0})
  westDesk(x+65,y+50,title)
  drawLockerRow(x+w-145,y+24,4,28,25,'#566268')
  furnitureRect(x+w-145,y+24,112,25);searchable(x+w-145,y+24,112,25,'Locker','#566268')
 }
 shop(1860,2700,440,240,'CUSTOMS')
 shop(2690,2700,480,240,'FIRST AID')
 shop(5240,2700,460,240,'RENTALS')
 shop(6350,2530,420,240,'DISPATCH')
 shop(980,3680,440,240,'LOST PROPERTY')
 shop(7430,3670,500,280,'TOOLS')
 for(const x of [1370,2840,4310])partition(x-190,255,380,false,190)
 // Clipped corners of the central octagon are solid cover.
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const x=4250+sx*850,y=2900+sy*700
  const pts=[[x,y],[x-sx*355,y],[x,y-sy*355]]
  roofs.push(pts);poly(pts,'#121c24','#111922',18);poly(pts,null,'#63717a',5)
 }
 joinWalls()
}
function westDesk(x,y,title){
 counter(x,y,154,44,'#886749');furnitureRect(x,y,154,44)
 searchable(x,y,154,44,'Desk','#886749');westDrawers.push(furnitureLoot.at(-1))
 stampProp(monitorSprite(true,true),x+32,y+14);stampProp(keyboardSprite(),x+32,y+32)
 register(x+131,y+17)
 for(let k=0;k<4;k++)box(x+70+k*4,y+8+k*3,15,11,k%2?'#b7b7a4':'#848884')
 box(x+2,y+39,150,3,'#c5984e')
 westSign(x+77,y-20,title,150)
}
function westSign(x,y,t,w=190){
 westSigns.push({x,y,w})
 box(x-w/2-2,y-15,w+4,34,'#080e16bd')
 box(x-w/2,y-14,w,28,'#101d28');box(x-w/2,y-14,w,2,'#627280')
 box(x-w/2+3,y-10,5,20,'#eead46')
 label(t,x+3,y+6,17,'#ffce6a','center')
}
function westBag(x,y,i){
 const col=['#803831','#996c32','#325679','#4b604e','#553743'][i%5]
 box(x+2,y+4,26,19,'#0008');pixPanel(x,y,26,18,col,{mat:'metal',seed:i})
 box(x+7,y,2,18,'#191e25');box(x+18,y,2,18,'#191e25')
 box(x+10,y-3,7,3,'#0d1318');box(x+17,y+4,6,4,'#dad0a7')
 searchable(x,y,26,18,'Luggage',col)
}
function westSeats(x,y,n,cabin=false){
 const w=n*30
 furnitureRect(x,y,w,26)
 box(x-2,y+4,w+5,27,'#080e1666');box(x,y+9,w,5,'#939c9b')
 for(let i=0;i<n;i++){
  const u=x+15+i*30
  stampProp(armchairSprite(cabin?'#435c72':'#275370'),u,y+13)
  box(u-10,y+2,20,3,cabin?'#a2acaa':'#456985')
  box(u-13,y+6,2,14,'#879394');box(u+11,y+6,2,14,'#879394')
  if(wallHash(u,y)>.92)box(u-8,y+8,12,8,'#581619b0')
 }
}
function westPlane(x,y,cargo){
 // Twin aisles, forward flight deck, emergency cross-aisles and rear galley.
 if(cargo){
  area(x-190,y,380,1200,'#48535a',24)
  for(const d of [-1,1]){
   const u=x+d*184
   for(const [a,h] of [[0,285],[390,440],[940,260]])wall(u-6,y+a,12,h)
  }
  partition(x-190,y+145,380,false,190)
  wall(x-190,y,380,14)
 }
 for(const d of [-1,1]){
  for(let j=0;j<23;j++){
   const u=x+d*174,v=y+165+j*38
   box(u-4,v,8,17,'#111c28');box(u-2,v+2,4,12,'#6f9aaa')
  }
  box(x+d*90-2,y+163,4,890,'#baa57488')
  counter(x+d*88-64,y+51,128,42,'#465566')
  furnitureRect(x+d*88-64,y+51,128,42)
  for(let k=-1;k<=1;k++)stampProp(monitorSprite(true),x+d*88+k*37,y+65)
 }
 for(let j=0;j<15;j++){
  if(j===3||j===11)continue
  const v=y+210+j*54
  if(cargo&&j>=5){
   if(j%3===2)for(let d of [-1,1]){
    cargoCrate(x+d*101-49,v,98,78);furnitureRect(x+d*101-49,v,98,78)
    searchable(x+d*101-49,v,98,78,'Cargo crate','#795436')
   }
   continue
  }
  westSeats(x-160,v,2,true);westSeats(x-60,v,4,true);westSeats(x+100,v,2,true)
 }
 for(const u of [x-164,x+72]){
  counter(u,y+1020,92,41,'#75838a');furnitureRect(u,y+1020,92,41)
  searchable(u,y+1020,92,41,'Galley','#75838a')
 }
}
function westDecor(){
 const R=seeded(912)
 area(0,0,X,Y,'#111b26',192)
 for(let y=55;y<Y;y+=520)for(let x=0;x<X;x+=160){
  box(x,y,95,4,'#566063');box(x+5,y+39,4,5,'#69a6bc')
 }
 for(const x of [1370,2840,4310]){
  for(const d of [-1,1]){
   poly([[x,285],[x+d*625,716],[x+d*625,771],[x,590]],'#57636f','#26303b',8)
   for(let i=0;i<14;i++)box(x+d*(215+25*i),450+i*17,3,148-i*6,'#26303b')
   counter(x+d*330-44,401,88,159,'#738084')
  }
 }
 for(const b of westRooms){
  const {x,y,w,h,outside}=b
  area(x,y,w,h,b.tone,outside?96:32)
  for(let j=0;j<w*h/170;j++)box(x+Math.floor(R()*w),y+Math.floor(R()*h),1+Math.floor(R()*3),2,R()<.5?'#070d1455':'#dbe6cf27')
  for(const d of [17,23]){
   ctx.strokeStyle=d===17?'#1019288a':'#c39e6159';ctx.lineWidth=2;ctx.strokeRect(x+d,y+d,w-2*d,h-2*d)
  }
 }
 // Compass rose inlaid in worn brass and slate.
 rot(4250,2900,0,()=>{
  for(const [r,col] of [[283,'#1a2631'],[279,'#a88a51'],[273,'#363b40'],[255,'#977a4d'],[250,'#42474a'],[201,'#242e37'],[197,'#645f53']])dot(0,0,r,col)
  for(let i=0;i<96;i++)rot(0,0,i*pi/48,()=>box(-1,-271,2,i%4?7:15,'#dab874'))
  for(let i=0;i<8;i++)rot(0,0,i*pi/4,()=>{
   for(let d of [-1,1])poly([[0,-(i%2?178:245)],[d*42,-86],[0,0]],d<0?'#b3965c':'#293741','#202731',2)
  })
  dot(0,0,50,'#ad915c');dot(0,0,46,'#223039');label('WBI',0,11,35,'#cfb479','center')
 })
 for(let x of [3790,4540])for(let y of [2510,3160]){
  westDesk(x,y,'DUTY FREE')
  for(let d of [0,1]){
   const u=x+185,v=y+d*59
   counter(u,v,115,37,'#504a42');products(u,v,115,37,2);furnitureRect(u,v,115,37)
   searchable(u,v,115,37,'Shelf','#504a42')
  }
  plant(x-24,y+9,true)
 }
 for(let [x,y,t] of [[4250,2570,'↑   GATES  A1 – A3'],[4250,3240,'ARRIVALS   ↓'],[3790,2900,'←   BAGGAGE'],[4690,2900,'POLICE   /   ATC   →'],[2090,3050,'SCREENING   ↓'],[6430,3050,'↓   MAINTENANCE'],[4250,4680,'↓   SHUTTLE'],[6730,1750,'TOWER   /   09R'],[4150,1810,'←   GATES   /   JET   →']])westSign(x,y,t,216)
 for(const [x,y] of [[4250,2360],[2860,1900],[4250,3890]]){
  furnitureRect(x-160,y-58,320,116);counter(x-160,y-58,320,116,'#303742')
  box(x-155,y-53,310,106,'#09121b');westScreens.push({x,y})
 }
 for(const [i,x] of [1370,2840,4310].entries()){
  westPlane(x,100,false);westDesk(x-290,1490,'GATE  A'+(i+1))
  for(const d of [-1,1])for(let row=0;row<3;row++){
   const u=x+d*344-105,v=1630+row*95
   westSeats(u,v,7);westBag(u+216,v+6,i+row)
  }
  for(let d of [-1,1])for(let y=1215;y<1390;y+=24){
   box(x+d*72-6,y,12,21,'#406274');box(x+d*72-5,y,3,18,'#8cafbd')
  }
 }
 for(let x of [1010,1270])for(let y of [2130,2290]){
  westSeats(x,y,5);counter(x,y+44,128,26,'#725743');furnitureRect(x,y+44,128,26)
 }
 for(let x of [3960,4410])for(let y of [3740,4040,4480])westSeats(x,y,4)
 for(let i=0;i<5;i++){
  let x=1040+i*360,y=i%2?3810:4040
  furnitureRect(x,y,105,560);counter(x,y,105,560,'#5a6266')
  for(let j=0;j<2;j++){
   let u=x+7+j*49
   box(u,y+6,42,548,'#141c24')
   for(let v=y+10;v<y+550;v+=9){box(u+2,v,38,6,'#353e44');box(u+2,v,38,1,'#697278')}
   for(let k=0;k<4;k++)westBag(u+8,y+37+k*125+Math.floor(R()*57),k+i)
  }
  westSign(x+52,y-26,'BELT  0'+(i+1),104)
 }
 for(let x of [1860,2030,2200,2330]){
  counter(x,3290,38,163,'#708088');furnitureRect(x,3290,38,163)
  stampProp(monitorSprite(true),x+19,3330);box(x+6,3400,26,6,'#f0ae42')
 }
 drawGeneratorProp(450,4040,64,46);furnitureRect(450,4040,64,46)
 searchable(450,4040,64,46,'Generator','#647638');bank.gen=furnitureLoot.at(-1);bank.gen.kind='generator'
 westSign(483,3990,'BACKUP POWER')
 for(let x of [350,610])for(let j=0;j<3;j++){
  drawServerRack(x+j*40,4280,38,72);furnitureRect(x+j*40,4280,38,72)
 }
 westPlane(7050,3760,true)
 for(let x of [5890,6320,7520,7800])for(let y of [4010,4470,4800]){
  for(let j=0;j<3;j++){
   let u=x+j*57;cargoCrate(u,y,54,60);furnitureRect(u,y,54,60);searchable(u,y,54,60,'Cargo crate','#815633')
  }
  for(let j=0;j<9;j++)box(x+j*19,y+67,10,4,'#d0a94c')
 }
 for(let x of [6340,6800])for(let y of [1050,1440])westDesk(x,y,'RADAR  /  09R')
 for(let x of [7390,7590])for(let y of [2690,3000]){
  drawLockerRow(x,y,5,30,36,'#485a4e');furnitureRect(x,y,150,36);searchable(x,y,150,36,'Locker','#485a4e')
  furnitureLoot.at(-1).police=true
 }
 counter(4185,3420,130,38,'#75533a');furnitureRect(4185,3420,130,38)
 westSign(4250,3505,'NIGHT EXCHANGE')
 for(let x=3300;x<5200;x+=95)box(x,5110,57,6,'#ada996')
 bus(4510,5110,false,'#936332')
 for(let x of [3500,3790,4830,5030])car(x,5270,false,'#586377')
 drawPadH(7790,1200,152,'#a8aea8','#c7a45b',R)
 for(let x=5300;x<6120;x+=82)box(x,1830,49,4,'#bc9045')
 for(const [x,y] of [[4250,5100],[5640,1700],[7790,1200]]){
  drawDebrisClutter(x,y,185,R)
  for(const d of [-1,1])trafficCone(x+180*d,y+91)
 }
}
function westLighting(){
 for(const b of blocks){
  const {x,y,w,h}=b,n=Math.ceil(w/204),m=Math.ceil(h/194)
  if(b.name.startsWith('777')){
   for(let v=y+105;v<y+h;v+=147)for(let d of [-1,1]){
    lamp(x+190+d*80,v,'#afd5e5',122);lights.at(-1).bank=true
   }
   bank.dark.push(b);continue
  }
  const cold=/Bridge|777|Tower|ATC|Hangar|Engineering|Screening|Staff/.test(b.name)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   let u=Math.round(x+(i+.5)*w/n),v=Math.round(y+(j+.5)*h/m)
   const hit=(a,d)=>westSigns.some(s=>Math.abs(a-s.x)<s.w/2+12&&Math.abs(d-s.y)<28)||walls.some(r=>a>=r.x-18&&a<=r.x+r.w+18&&d>=r.y-15&&d<=r.y+r.h+15)
   const offset=[[0,0],[0,-42],[0,42],[-48,0],[48,0]].find(([a,d])=>!hit(u+a,v+d))
   if(!offset)continue
   u+=offset[0];v+=offset[1]
   if(b.name==='Rotunda'&&Math.hypot(u-4250,v-2900)<170)continue
   lamp(u,v,cold?'#9bd7ef':(i+j)%3?'#ffe0a1':'#bce3e8',158)
   const l=lights.at(-1);l.bank=b.name!=='Power'
  }
  if(b.name!=='Power')bank.dark.push(b)
 }
}
function westDetails(t){
 westRadar(t)
 for(const l of lights){
  if(Math.abs(l.x-p.x)>720||Math.abs(l.y-p.y)>430||!clearSight(l))continue
  const {x,y,col}=l
  box(x-14,y-4,28,8,'#1a232b');box(x-12,y-3,24,6,'#475661')
  if(current(l)>.1){
   box(x-10,y-2,20,1,col);box(x-10,y+1,20,1,col)
   glow(x,y,43,col+'46')
  }
 }
 for(const {x,y} of westScreens)if(dist({x,y},p)<710&&bank.power){
  label('WBI   /   DEPARTURES',x-144,y-33,16,'#ffcd74')
  for(const [i,name] of ['OSLO','CHICAGO','LONDON','BOSTON'].entries()){
   let v=y-24+i*18
   box(x-145,v,290,16,i%2?'#182532':'#13202b')
   label('WS  '+(417+i*16)+'     '+name,x-140,v+13,14,'#c8dce3')
   label('A'+(1+i%3),x+20,v+13,14,'#f8c569')
   if(i!==2||Math.sin(t*7)>.03)label('CANCELLED',x+65,v+13,14,'#f98464')
  }
 }
}
function westStations(){
 const locations={
  shop:[[3520,2780],[1010,1560],[1550,3730],[7080,2570],[5810,3690]],
  bench:[[4940,2840],[2110,1460],[950,4680],[6320,880],[6080,3680]],
  field:[[4310,3680],[3470,1470],[7040,3070]]
 }
 for(const [type,sites] of Object.entries(locations)){
  const units=stations.filter(q=>q.type===type)
  sites.forEach(([x,y],i)=>{
   const q=units[i];Object.assign(q,{x:x+westX,y:y+westY})
   machineMask(q,true)
  })
 }
 for(const [x,y] of [[1150,2430],[3880,2760],[3050,3090],[5500,3090],[7400,2880],[6650,4950],[4360,4700],[1580,4710]]){
  const house=inside(x+westX,y+westY)
  const spot={x:x+westX,y:y+westY,w:46,h:20,face:'S',house}
  if(house.name==='Armory')precinct.caseSpots=[spot]
  else{house.housePart=true;house.caseSpots=[spot]}
 }
}
function buildWestbridge(){
 mapName='westbridge';OX=-westX;OY=-westY;X=8500;Y=5600
 floor.width=X;floor.height=Y;ctx=floor.getContext('2d')
 try{
  westLayout();westDecor();westShell();westCustoms();westDressing()
  for(const b of westRooms)decay(b)
  westLighting()
 }finally{ctx=c}
 for(const q of [...westRooms,...walls,...doors,...lights,...furnitureLoot,...westScreens,...cars,...buses,...buses.flatMap(b=>b.panes)]){
  q.x+=westX;q.y+=westY
 }
 for(const q of cars){q.ox=q.x;q.oy=q.y}
 for(const pts of roofs)for(const pt of pts){pt[0]+=westX;pt[1]+=westY}
 Object.assign(broker,{x:westX+4250,y:westY+3439})
 extractSites.splice(0,extractSites.length,...westExits)
 solids=collision(0);pads=collision(10);mask.width=1
 westStations()
 baseGraph()
 for(const g of doors)if(!g.window)point(g.x,g.y)
 // Build an indoor patrol network from clear aisle samples. The city uses streets.
 roadGraph=[]
 for(let x=60;x<X;x+=117)for(let y=60;y<Y;y+=117){
  let q={x:x+westX,y:y+westY,links:[],seen:-999}
  if(blocked(q.x,q.y,10)||doors.some(g=>dist(g,q)<48))continue
  point(q.x,q.y);roadGraph.push(q);if(!westLocked(q))entrySites.push(q)
 }
 // Movable baggage, radios and freight use the existing vehicle physics.
 for(const [x,y,kind] of [[3750,2780,'cart'],[4420,3070,'case'],[4670,2700,'radio'],[2300,1720,'cart'],[3670,1850,'case'],[6080,4370,'crates'],[7330,4060,'crates'],[3980,4350,'lantern'],[1380,4610,'cart'],[6590,3010,'case']]){
  const cargo=kind==='crates',w=cargo?48:28,h=cargo?42:22
  const q={x:x+westX,y:y+westY,w,h,kinds:[kind],area:cargo?'alley':'curb',fixedCrate:cargo}
  if(!blocked(q.x,q.y,10))streetSites.push(q)
 }
 for(const q of roadGraph)q.links=roadGraph.filter(r=>r!==q&&dist(q,r)<195&&line(q,r))
 for(const q of stations)if(machineLocations[q.type])point(q.x,q.y+58)
 linkGraph()
 maps.westbridge={OX,OY,X,Y,solids,pads}
}
function resetWestbridge(){
 Object.assign(p,{x:westX+4250,y:westY+2990})
 unlit.length=0
 changeSets();resetSupply();resetRooms()
 for(const f of westDrawers)f.key=null
 westDrawers[Math.floor(rnd(westDrawers.length))].key='ARMORY'
 for(const g of doors)if(g.cell&&!g.steel){g.wood=true;g.h=g.leaf=gateMax(g)}
 stockBank();stockWalls();resetHunts();resetBoxes()
 for(let i=0;i<22;i++){
  let q=entrySites[Math.floor(rnd(entrySites.length))]
  putOnFloor({x:q.x,y:q.y,...treasure(),angle:rnd(pi)})
 }
 destination.x=-10000
}
function westAtlas(s){
 for(const b of westRooms)if(b.outside)box(b.x*s,b.y*s,b.w*s,b.h*s,'#54616a')
 for(const [x,y,t] of [[2870,1870,'GATES A1 – A3'],[4250,2520,'ROTUNDA'],[4260,3450,'EXCHANGE'],[1820,4200,'BAGGAGE'],[6900,4450,'HANGAR'],[6590,2890,'POLICE'],[6740,1230,'ATC'],[4250,4550,'ARRIVALS']]){
  label(t,(x+westX)*s,(y+westY)*s,12,'#e6e3cb','center')
 }
}
// Reuse the same safe, keypad, infected official, cash rolls and fingerprint
// mechanics as the city vault. The customs cages have their own loot table.
function westCustoms(){
 Object.assign(bank,{x:westX+800,y:westY+3660,w:2550,h:1100,name:'Customs',
  sites:[[95,360],[400,520],[750,400],[950,660],[1250,960],[1650,270],[1970,700],[1150,190]]})
 bank.gens.push(bank.gen)
 bank.cabs.push(...westDrawers.filter(f=>f.x<3300))
 for(const [i,name] of ['Cash pallet','Cash pallet','Gold bars','Coin sacks','Deposit boxes'].entries()){
  let x=3010+(i%3)*110,y=3770+Math.floor(i/3)*184
  furnitureRect(x,y,58,48);searchable(x,y,58,48,name,'#655340')
  const f=furnitureLoot.at(-1);f.vaultLoot=true;bank.loot.push(f)
 }
 westSign(2750,3930,'CUSTOMS  /  VAULT')
 westSign(6700,1190,'09R   /   EVAC BEACON',212)
 drawServerRack(6668,1240,64,44);furnitureRect(6668,1240,64,44)
 searchable(6668,1240,64,44,'ATC beacon','#435865')
 furnitureLoot.at(-1).kind='beacon'
}
function westBeacon(){
 if(!bank.power)return say('Restore power in west baggage')
 if(p.beacon)return say('09R beacon active')
 p.beacon=true;playFX('staticBurst',.5);reportNoise(p,1000,true)
 say('Beacon active · 09R opens wave 13')
}
function westCrate(q,initial){
 // Pursuit costs intentionally stop at 2,600 units. Use the connected airport
 // graph instead so distant indoor piers can also receive crates.
 const pool=supplySites.filter(a=>clearBoxSpot(a)&&extractSites.every(e=>dist(a,e)>e.r+40)&&!westLocked(a)&&
  (initial||dist(a,p)>760)&&loot.every(b=>dist(b,a)>135)&&caches.every(b=>dist(b,a)>150)&&
  stations.every(b=>b.type!=='crate'||dist(a,b)>450))
 if(!pool.length)return false
 const sector=pool.filter(a=>Math.floor((a.x-westX)*6/X)===q.i)
 const options=sector.length?sector:pool
 const spot=options[Math.floor(rnd(options.length))]
 q.x=spot.x;q.y=spot.y
 return true
}
function westLocked(q){
 const name=inside(q.x,q.y)?.name
 return name==='Armory'||name==='Customs vault'
}
// Scattered boarding passes, stanchions, service kiosks and the broken queue
// between the scanner lanes. Draw once at 1:1 so the pixel art stays sharp.
function westDressing(){
 const R=seeded(284)
 function papers(x,y){
  for(let j=0;j<13;j++)rot(x+(R()-.5)*135,y+(R()-.5)*90,(R()-.5)*2,()=>{
   box(1,1,13,8,'#0a121988');box(0,0,13,8,'#b7b3a4')
   box(0,0,3,8,j%3?'#405c72':'#966245');box(4,2,7,1,'#545456');box(5,4,4,1,'#858581')
  })
 }
 for(const [x,y] of [[3610,2860],[4790,3050],[4380,2460],[4100,3280],[1520,4340],[2710,3790],[6550,1350],[7350,4390],[6540,2810],[4240,4100]])papers(x,y)
 for(const x of [1370,2840,4310]){
  papers(x-127,1520)
  for(let d of [-1,1]){
   let u=x+d*117
   for(let j=0;j<3;j++){
    const v=1440+j*50
    if(j!==2)box(u-2,v,4,50,'#953c32')
    dot(u+1,v+3,8,'#070d19b0');dot(u,v,7,'#1b2531');dot(u,v,5,'#77848a');dot(u-1,v-1,3,'#adb9ba')
   }
  }
  for(let j=0;j<3;j++){
   let u=x+202+j*63,v=1460
   furnitureRect(u,v,38,41);counter(u,v,38,41,'#78808b')
   stampProp(monitorSprite(j!==1),u+19,v+12);box(u+8,v+30,22,4,'#13212a')
   box(u+9,v+31,13,1,'#74d5cb');box(u+28,v+25,4,3,'#d88a41')
  }
  for(let j=0;j<3;j++){
   let u=x-530+j*40
   drawVendingProp(u,1440,36,55,j===1?'#386079':'#853a35')
   furnitureRect(u,1440,36,55);searchable(u,1440,36,55,'Cooler','#47535b')
  }
 }
 for(const x of [3660,4810])for(const y of [2660,3095]){
  counter(x,y,103,35,'#525953');furnitureRect(x,y,103,35)
  for(let j=0;j<4;j++)plant(x+15+j*24,y+15,j===2)
  stampProp(drumSprite('#566269'),x-25,y+15)
 }
 for(let d of [-1,1])furnitureRect(6700+d*190-61,1204,122,122)
 for(let i=0;i<3;i++)for(let d of [-1,1]){
  const x=6700+d*(279+i*62),y=1255
  drawServerRack(x,y,48,76);furnitureRect(x,y,48,76)
  for(let k=0;k<6;k++)box(x+4+k*7,y+81,3,5,'#ca9139')
 }
 for(const [x,y] of [[880,4080],[2670,4450],[6110,4200],[7430,4850],[6210,3870]]){
  for(let j=0;j<3;j++){
   stampProp(drumSprite(j===2?'#876332':'#67423e'),x+j*32,y)
   furnitureRect(x-13+j*32,y-13,26,26)
  }
 }
 for(let x=5830;x<8000;x+=56)for(let y of [3950,4660])box(x,y,31,4,'#d09c4070')
 // Faded service markings on the night apron.
 label('09R',7410,1230,94,'#c5caba80','center')
 for(let i=0;i<6;i++)box(7970+i*31,1010,16,245,'#afbbba77')
 for(let i=0;i<12;i++)box(3970+i*45,4880,22,107,'#b6b9a87a')
 for(let x of [3350,3650,4790,5110])for(let i=0;i<4;i++)trafficCone(x+i*33,4895)
 // Parked business jet along the taxiway edge, with a clear boarding lane.
 rot(5770,1549,0,()=>{
  for(let d of [-1,1]){
   poly([[-30,0],[52,d*126],[76,d*126],[32,0]],'#748694','#263843',3)
   poly([[130,0],[164,d*59],[182,d*59],[164,0]],'#566873','#22303a',2)
   counter(71,d*37-10,65,24,'#788691')
   box(58,d*123,8,3,d<0?'#c55a48':'#539b7a')
  }
  oval(0,0,180,24,'#a5aba4',0,ctx)
  box(-152,-4,316,8,'#31506b')
  for(let i=0;i<12;i++)box(-99+i*15,-6,9,10,'#142734')
  box(-151,-11,14,22,'#263c4b');box(-150,-1,13,2,'#858f8e')
  label('WBI',119,6,15,'#ebdcb5','center')
 })
 rect(5610,1527,320,45)
}
function westRadar(t){
 if(!bank.power)return
 for(const x of [westX+6510,westX+6890]){
  const y=westY+1265
  if(Math.hypot(x-p.x,y-p.y)>760)continue
  rot(x,y,0,()=>{
   dot(0,0,76,'#141e27');dot(0,0,72,'#405962');dot(0,0,67,'#0a2324')
   for(let i=1;i<=4;i++){c.beginPath();c.arc(0,0,16*i,0,pi*2);c.strokeStyle='#377568';c.lineWidth=1;c.stroke()}
   box(-65,0,130,1,'#458377');box(0,-65,1,130,'#458377')
   for(let i=0;i<18;i++)rot(0,0,t*.95-i*.025,()=>box(0,0,65,2,'rgba(82,232,170,'+(.7-i*.038)+')'))
   for(const [u,v] of [[16,-33],[-21,11],[45,19]])box(u,v,3,3,'#b6ffaf')
  })
 }
}
