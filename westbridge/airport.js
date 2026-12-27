// Terminal 2 is baked in local apron coordinates, then indexed in a separate
// world sector so city-only landmarks and triggers cannot overlap the airport.
const westX=12000,westY=-3600
const cityExits=extractSites.slice()
const westExits=[
 {...cityExits[0],id:'truck',name:'Checkpoint Truck',x:westX+7530,y:westY+520,tx:westX+7626,ty:westY+520,r:120,note:'Reverse alarm attracts nearby infected · −50% XP, coins & valuables'},
 {...cityExits[1],name:'Private Jet',clearRamp:true,note:'Keep infected away from the stairs · −20% XP, coins & valuables',x:westX+3090,y:westY+4870},
 {...cityExits[2],name:'Runway 09R · ATC beacon',beacon:true,wave:10,x:westX+9460,y:westY+500,mult:1.2,note:'Very loud · +20% XP, coins & valuables'}
]
const westSigns=[],westRooms=[],westScreens=[],westDrawers=[],westDetectors=[],westAlarmBeacons=[],westPuddles=[]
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
// Local offsets let the terminal modules share their original construction
// coordinates. The same transform is applied to geometry, fixtures and loot.
function westPlace(dx,dy,paint,sign=1){
 const groups=[walls,doors,lights,furnitureLoot,westScreens,westSigns,westBelts,cars,buses,westDetectors,westPuddles]
 const starts=groups.map(group=>group.length)
 ctx.save();ctx.translate(dx,dy);ctx.scale(sign,sign)
 try{paint()}finally{ctx.restore()}
 function shift(q,rect=false){
  q.x=dx+sign*q.x-(sign<0&&rect?q.w:0)
  q.y=dy+sign*q.y-(sign<0&&rect?q.h:0)
 }
 groups.forEach((group,i)=>{
  for(let k=starts[i];k<group.length;k++){
   const q=group[k]
   shift(q,group===walls)
   if(group===buses)for(const pane of q.panes)shift(pane)
  }
 })
}
const westStands=[4250,5620,6990,8360,9730]
const westPlanes=[
 ...westStands.map((x,i)=>({x,y:3800,d:1,offset:427,reach:300,gate:'A'+(i+1)})).filter(b=>!['A2','A5'].includes(b.gate)),
 {x:1630,y:3580,d:-1,offset:290,reach:310,gate:'B1'}
]
const westEmptyStands=westStands.map((x,i)=>({x,y:3800,d:1,offset:427,reach:300,gate:'A'+(i+1)})).filter(b=>['A2','A5'].includes(b.gate))
const westHall=[[2650,4155],[3550,3035],[3550,3425],[2650,4545]]
function westMask(){
 box(-OX,-OY,X,Y,'#fff')
 // Non-playable terrain stops feet but transmits light, like the mesh itself.
 for(const b of westRooms)if(b.outside)box(b.x-1100,b.y-630,b.w+2200,b.h+1260,'#000')
 for(const b of westRooms){
  if(/^(777|C-17) • /.test(b.name)){
   const flip=b.name.endsWith('B1')
   ctx.save();ctx.globalCompositeOperation='destination-out'
   poly(westOutline.map(([m,n])=>[b.x+190+m,b.y+(flip?1100-n:n)]),'#fff')
   ctx.restore()
  }else if(b.shape){
   ctx.save();ctx.globalCompositeOperation='destination-out'
   poly(b.shape.map(([u,v])=>[b.x+u,b.y+v]),'#fff')
   ctx.restore()
  }else ctx.clearRect(b.x,b.y,b.w,b.h)
 }
 ctx.clearRect(westX+7500,westY+398,220,246)
 ctx.save();ctx.globalCompositeOperation='destination-out'
 poly(westHall.map(([x,y])=>[x+westX,y+westY]),'#fff')
 ctx.restore()
}
function westLayout(){
 function room(name,x,y,w,h,tone='#44484a',outside=false,shape=null){
  const b={name,x,y,w,h,kind:2,tone,outside,shape}
  westRooms.push(b)
  if(!outside)blocks.push(b)
 }
 // North arrivals hall features protruding slanted glass vestibule & diagonal NE terminal wing.
 room('Curbside',5500,200,2000,600,'#252e37',true)
 room('Arrivals',4800,700,3300,920,'#44484a',false,[[0,100],[1000,100],[1140,0],[2260,0],[2400,100],[2700,100],[3300,300],[3300,920],[0,920]])
 room('Baggage',4800,1620,2100,1100,'#383e40')
 room('Power',4540,1960,260,300,'#30393b')
 room('Customs',4360,1620,440,340,'#384148')
 room('Screening',6900,1620,1200,1100,'#394750')
 // Right-side operational wing consists of tighter, claustrophobic Staff Corridors & rooms.
 room('Staff corridor',8100,1000,145,1720,'#344149')
 room('South staff corridor',8245,2570,1585,150,'#344149')
 room('Staff passage',8245,1000,1585,150,'#344149',false,[[0,0],[1445,0],[1585,140],[1585,150],[0,150]])
 room('Staff access',9330,1150,140,1420,'#344149')
 room('Cargo',8245,1150,1085,1420,'#373d43')
 // Smaller freestanding octagon ATC Radar Tower in an outdoor tarmac apron reached via exterior stairs.
 room('ATC Apron',8100,120,1000,880,'#222c34',true)
 room('Runway 09R',9100,120,730,880,'#222c34',true)
 room('ATC',8365,315,430,430,'#2f3c45',false,[[126,0],[304,0],[430,126],[430,304],[304,430],[126,430],[0,304],[0,126]])
 room('Police',9470,1760,360,810,'#34434e')
 room('Armory',9470,1150,360,610,'#383d40')
 room('Departures',3550,2280,6800,1220,'#44484a',false,[[0,0],[780,0],[780,440],[6800,440],[6800,1220],[0,1220]])
 room('Rotunda',950,3890,1700,1400,'#555352')
 room('Taxiway',2650,4650,1000,440,'#202934',true)
 // Only B1 is occupied. The remaining gate bridges terminate at an empty stand.
 for(const [j,[x,y,w,h]] of [[300,4270,650,142],[420,4770,530,142],[1400,5290,142,394],[2000,5290,142,352],[2050,3490,142,400]].entries())
  room('Vacant B'+(j+2),x,y,w,h,'#30434f')
 for(const {x,y,d,gate,offset,reach} of [...westPlanes,...westEmptyStands]){
  const airShape=(d>0
   ?[[98,4],[282,4],[331,40],[366,96],[376,165],[376,1010],[354,1096],[26,1096],[4,1010],[4,165],[14,96],[49,40]]
   :[[26,4],[354,4],[376,90],[376,935],[366,1004],[331,1060],[282,1096],[98,1096],[49,1060],[14,1004],[4,935],[4,90]])
  if(westPlanes.some(b=>b.gate===gate))room((gate==='A4'?'C-17 • ':'777 • ')+gate,x-190,d>0?y:y-1100,380,1100,'#36434c',false,airShape)
  room('Bridge '+gate,x+d*offset-70,d>0?y-reach:y-165,140,reach+165,'#364850')
  room('Dock '+gate,d>0?x+190:x-offset-70,d>0?y+165:y-305,offset-120,140,'#364850')
 }
 blocks.push({name:'Satellite link',x:westX+2650,y:westY+3035,w:900,h:1510,kind:2,shape:westHall.map(([x,y])=>[x-2650,y-3035])})
}
function westLink(){
 // Wide glazed skybridge connecting Rotunda (2650) <-> Departures (3550) with escalators (NW) + walking strip (SE).
 ctx.save()
 poly(westHall,'#374852')
 ctx.clip()
 const length=Math.hypot(900,1120)
 rot(2650,4350,Math.atan2(-1120,900),()=>{
  // Background deck plating: NW dark steel escalator deck (-114..0) & SE lighter terrazzo pedestrian walkway (+2..+114)
  box(-180,-125,length+360,127,'#2c3b46')
  box(-180,2,length+360,125,'#3d4f5b')
  for(let j=-160;j<length+160;j+=32){
   box(j,-125,1,250,'#16222c66')
   if(j>190&&j<length-190){
    box(j+6,54,18,3,'#cbb68255')
    if(j%96===0)poly([[j+28,51],[j+34,55.5],[j+28,60]],'#8cc3cf55')
   }
  }
  // Golden brass & slate dividing curb separating the moving walkways (-98..-2) from the pedestrian walking strip (+4..+114)
  box(-160,1,length+320,5,'#19232b');box(-160,2,length+320,2,'#d4a64a')
  box(-160,-98,length+320,4,'#19232b');box(-160,-97,length+320,2,'#d4a64a')
  box(-160,104,length+320,3,'#6f8490')
 })
 ctx.restore()
 for(let k=0;k<=10;k++){
  const x=2650+k*90,y=4350-k*112
  if(k%2===1)lamp(x,y,'#b0d4df',175)
 }
}
function westSteelJambs(x,y,a){
 rot(x,y,a,()=>{
  for(const s of [-1,1]){
   box(s*52-5,-11,10,22,'#11171c');box(s*52-4,-10,8,20,'#3e4c56')
   box(s*52-4,-10,8,1,'#718390');box(s*52-4,9,8,1,'#172026')
  }
 })
}
function westPartition(x,y,len,v,exit,outer=false){
 const a=exit-48,b=exit+48
 if(v){wall(x-9,y,18,a);wall(x-9,y+b,18,len-b)}
 else{wall(x,y-9,a,18);wall(x+b,y-9,len-b,18)}
 const g={x:x+(v?0:exit),y:y+(v?exit:0),a:v?pi/2:0,outer,v,metal:true}
 doors.push(g);westSteelJambs(g.x,g.y,g.a)
}
function westOpenGateway(cx,y,span=112){
 // Unbarricadable open airport security gateway (no doors allowed).
 const half=span/2
 for(const s of [-1,1]){
  box(cx+s*half-6,y-11,12,22,'#121920');box(cx+s*half-5,y-10,10,20,'#435360')
  box(cx+s*half-4,y-10,8,2,'#8296a4');box(cx+s*half-4,y+8,8,2,'#1d2730')
 }
 box(cx-half+6,y-5,span-12,10,'#24313b');box(cx-half+6,y-1,span-12,2,'#506472')
}
function westShell(){
 // Split each edge where another room starts or ends. Deduplicate shared edges.
 const edges=new Map()
 const staffSet=new Set(['Baggage','ATC','Staff corridor','South staff corridor','Staff passage','Staff access','Cargo','Police','Power','Customs'])
 for(const b of westRooms)for(const v of [false,true]){
  if(b.name==='ATC')continue
  const parts=b.name==='Departures'
   ?[{...b,x:3550,y:2280,w:780,h:440},{...b,x:3550,y:2720,w:6800,h:780}]
   :[b]
  for(const sb of parts){
   const [a,d,n,m]=v?[sb.x,sb.y,sb.w,sb.h]:[sb.y,sb.x,sb.h,sb.w]
   for(const axis of [a,a+n]){
    const key=axis*2+Number(v)
    if(!edges.has(key))edges.set(key,[])
    edges.get(key).push({start:d,end:d+m,b:sb})
   }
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
   if(!v&&axis===700)continue
   if(!v&&axis===800&&pair.every(r=>r.b.name==='Curbside'))continue
   if(v&&axis===8100&&lo<1000&&pair.some(r=>r.b.name==='Arrivals'))continue
   if(!v&&axis===1000&&pair.some(r=>r.b.name==='Staff passage'))continue
   if(v&&axis===9830&&lo<1140)continue
   if(v&&axis===4800&&lo<800&&pair.some(r=>r.b.name==='Arrivals')){wall(4792,791,16,838);continue}
   if(pair.length===1&&pair[0].b.outside){
    if(pair[0].b.name==='Curbside'){
     if(!v){
      // Fortified north perimeter: wing fences flank the center military gatehouse.
      westFence(lo,y,580,false,pair[0].b)
      westFence(hi-580,y,580,false,pair[0].b)
     }
     continue
    }
    westFence(x,y,len,v,pair[0].b)
    continue
   }
   if(!v&&axis===800&&pair.some(r=>r.b.name==='Arrivals')&&pair.some(r=>r.b.name==='Curbside')){
    continue
   }
   if(!v&&axis===1620&&pair.some(r=>r.b.name==='Arrivals')&&pair.some(r=>r.b.name==='Baggage')){
    westArrivalsBaggageWall()
    continue
   }
   if(v&&axis===6900&&pair.some(r=>r.b.name==='Baggage')&&pair.some(r=>r.b.name==='Screening')){
    westBaggageSecurityWall()
    continue
   }
   if(pair.length===2&&(pair.every(r=>r.b.outside)||pair.every(r=>/^(Dock|Bridge) /.test(r.b.name))||pair.every(r=>r.b.name==='Departures')))continue
   const joins=(a,b)=>pair.some(r=>r.b.name===a)&&pair.some(r=>r.b.name===b)
   if(!v&&axis===1620&&joins('Arrivals','Screening')){
    for(const [a,b] of [[6900,7144],[7256,7809],[7921,8100]])wall(a,1611,b-a,18)
    for(const gx of [7200,7865])westOpenGateway(gx,1620,112)
    continue
   }
   if(!v&&axis===2720&&joins('Screening','Departures')){
    for(const [a,b] of [[6900,7144],[7256,7809],[7921,8100]])wall(a,2711,b-a,18)
    for(const gx of [7200,7865])westOpenGateway(gx,2720,112)
    continue
   }
   if(joins('Staff corridor','South staff corridor')||joins('Staff passage','Staff access'))continue
   // The armory is entered through dispatch. Freight and the tower use the staff route.
   if(joins('Armory','Staff passage')||joins('ATC','Staff corridor')||
      joins('Cargo','Staff corridor')||joins('Cargo','South staff corridor')||
      joins('Screening','Staff corridor')){
    if(v)wall(x-8,y,16,len);else wall(x,y-8,len,16)
    continue
   }
   const portal=v&&((axis===2650&&lo===3890)||(axis===3550&&lo===2720))
   if(portal){
    // Wide realistic connector portal: flush structural piers + twin auto glass doors aligned to escalators & walking strip
    const y0=axis===2650?4155:3035,y1=y0+390,d1=y0+118,d2=y0+281
    if(y0>y)wall(x-9,y,18,y0-y)
    wall(x-9,y0,18,d1-48-y0)
    wall(x-9,d1+48,18,(d2-48)-(d1+48))
    wall(x-9,d2+48,18,y1-(d2+48))
    if(y+len>y1)wall(x-9,y1,18,y+len-y1)
    for(const dy of [d1,d2]){
     doors.push({x,y:dy,a:pi/2,v:true,outer:false,auto:true,seeThrough:true,metal:true,wood:false,h:1,slide:0,autoHold:0})
     westSteelJambs(x,dy,pi/2)
    }
    continue
   }
   if(pair.some(r=>/^(777|C-17) • /.test(r.b.name))&&!(pair.length===2&&pair.some(r=>r.b.name.startsWith('Dock '))))continue
   if(pair.length===1){
    if((!v&&axis===3500&&pair[0].b.name==='Departures')||(/^(Bridge|Vacant) /.test(pair[0].b.name)&&len>=140)){
     westGlazeEdge(x,y,len,v)
    }else{
     if(v)wall(x-8,y,16,len);else wall(x,y-8,len,16)
    }
    continue
   }
   if(len<130||pair.some(r=>r.b.name==='Armory')&&v){
    if(v)wall(x-8,y,16,len);else wall(x,y-8,len,16)
    continue
   }
   const names=pair.map(r=>r.b.name),outer=pair.some(r=>r.b.outside)
   const count=len>=600&&!names.includes('Armory')?2:1
   for(let j=0;j<count;j++){
    const start=Math.floor(j*len/count),end=Math.floor((j+1)*len/count)
    westPartition(x+(v?0:start),y+(v?start:0),end-start,v,Math.floor((end-start)/2),outer)
    const door=doors.at(-1)
    if(names.includes('Dock A4')&&names.includes('C-17 • A4')){
     westHatch=Object.assign(door,{cell:true,steel:true,metal:true,onUse:westBreach,
      usePrompt:()=>westFuse>0?'C4 armed · Move away':p.westC4?'Arm C4 · 5 s · Horde alert':'Locked · C4 in police evidence'})
    }else if(names.includes('Armory')){
     Object.assign(door,{cell:true,metal:true,code:'ARMORY'})
    }else if(names.some(n=>staffSet.has(n))){
     Object.assign(door,{cell:true,metal:true,code:'STAFF',staffDoor:true,wood:false,leaf:0,h:1})
    }else if(names.some(n=>/^(Dock|Bridge|Vacant|777 •|C-17 •) /.test(n))){
     Object.assign(door,{auto:true,seeThrough:true,metal:true,wood:false,h:1,slide:0,autoHold:0})
    }
   }
  }
 }
 // Glazed customer-service partitions with a usable metal door beside each window.
 function shop(x,y,w,h,title){
  wall(x,y,14,h);wall(x+w-14,y,14,h);wall(x,y,w,14)
  westPartition(x,y+h,w/2,false,w/4)
  const mid=x+w*.75
  wall(x+w/2,y+h-7,w/4-27,14);wall(mid+27,y+h-7,w/4-27,14)
  doors.push({x:mid,y:y+h,a:0,v:false,span:27,window:true,glass:true,h:0})
  westDesk(x+65,y+50,title)
  drawLockerRow(x+w-145,y+24,4,28,25,'#566268')
  furnitureRect(x+w-145,y+24,112,25);searchable(x+w-145,y+24,112,25,'Locker','#566268')
 }
 // Compact Customs contraband lockup cage inside NE corner (4360..4800, y=1620..1960)
 wall(4626,1630,12,92);wall(4698,1722,88,12)
 for(let ey=1634;ey<1718;ey+=10)box(4627,ey,10,3,'#6f808c')
 for(let ex=4704;ex<4780;ex+=12)box(ex,1723,4,8,'#6f808c')
 // Police Precinct: barred Holding Cell (W) + Evidence Lockup Cage (NE) with Confiscated C4
 wall(9478,2028,142,12);wall(9478,2224,142,12)
 wall(9610,2036,12,62);wall(9610,2170,12,58)
 // Evidence lockup wire-mesh bulkhead & C4 crate
 wall(9694,1770,12,136);wall(9694,1978,12,152);wall(9694,2128,128,12)
 pixPanel(9724,1824,78,46,'#635533',{cut:4,mat:'metal'})
 for(let u of [9732,9787])box(u,1824,8,46,'#1b2225')
 box(9744,1834,38,26,'#292517');label('C4',9763,1853,19,'#ffcb62','center');dot(9779,1839,2,'#ff5442')
 furnitureRect(9724,1824,78,46);searchable(9724,1824,78,46,'Confiscated C4','#655333')
 westCharge=Object.assign(furnitureLoot.at(-1),{onSearch:westTakeCharge})
 shop(4980,1640,440,240,'LOST PROPERTY')
 westCafeWalls()
 westEastArrivalShopWalls()
 westDeparturesShopWalls()

 for(const {x,y,d} of westPlanes)westPartition(x-182,y+165*d,364,false,182)
 westAirframeWalls()
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const x=1800+sx*850,y=4590+sy*700
  const pts=[[x,y],[x-sx*300,y],[x,y-sy*300]]
  roofs.push(pts);poly(pts,'#121c24','#111922',18);poly(pts,null,'#63717a',5)
 }
 joinWalls()
 westArrivalsNorthShell()
 westATCShell()
 // Glazed Satellite Link Skybridge side walls (glass mounted natively inside structural angled walls)
 westAngledWall(2650,4155,3550,3035,18,true,[0,-1],[0,-1])
 westAngledWall(2650,4545,3550,3425,18,true,[0,-1],[0,-1])
 // 2-Room Cargo Freight Office walls, glass observation window & interior doors inside Cargo (8245..8605, y=2175..2570)
 westPartition(8245,2175,195,false,105)
 Object.assign(doors.at(-1),{wood:true,metal:false,cell:false})
 wall(8440,2166,34,18);wall(8526,2166,86,18)
 doors.push({x:8500,y:2175,a:0,v:false,span:26,window:true,glass:true,h:0})
 westPartition(8245,2368,360,false,180)
 Object.assign(doors.at(-1),{wood:true,metal:false,cell:false})
 wall(8596,2175,18,235)
 westPartition(8605,2410,160,true,65)
 Object.assign(doors.at(-1),{wood:true,metal:false,cell:false})
}
function westGlazeEdge(x,y,len,v){
 // Partition exterior glass walls in Departures & Airplane Bridges into real breakable, see-through curtain-wall windows.
 const n=Math.floor((len-24)/124)
 if(n<1){if(v)wall(x-8,y,16,len);else wall(x,y-8,len,16);return}
 const step=len/n
 let cur=0
 for(let i=0;i<n;i++){
  const mid=Math.round((i+.5)*step),a=mid-48,b=mid+48
  if(a>cur){if(v)wall(x-9,y+cur,18,a-cur);else wall(x+cur,y-9,a-cur,18)}
  westWindowSlot(x+(v?0:mid),y+(v?mid:0),v,true)
  cur=b
 }
 if(cur<len){if(v)wall(x-9,y+cur,18,len-cur);else wall(x+cur,y-9,len-cur,18)}
}
function westAirframeWalls(){
 // Build tapered nose & tail fuselage perimeter walls matching each aircraft's exact hull outline (no square protruding boxes).
 for(const {x,y,d} of westPlanes){
  const P=(lx,ly)=>[x+d*lx,y+d*ly]
  const seg=(a,b)=>{
   const [x1,y1]=P(...a),[x2,y2]=P(...b)
   westAngledWall(x1,y1,x2,y2,14,false)
  }
  seg([-92,4],[92,4])
  for(const s of [-1,1]){
   seg([s*92,4],[s*141,40])
   seg([s*141,40],[s*176,96])
   seg([s*176,96],[s*186,165])
   if(s>0){
    const fy0=Math.min(y+d*305,y+d*1010)
    wall(x+d*186-7,fy0,14,705)
   }else{
    const fy0=Math.min(y+d*165,y+d*1010)
    wall(x-d*186-7,fy0,14,845)
   }
   seg([s*186,1010],[s*164,1096])
  }
  seg([-164,1096],[164,1096])
 }
}
function westDesk(x,y,title){
 counter(x,y,154,44,'#886749');furnitureRect(x,y,154,44)
 searchable(x,y,154,44,'Desk','#886749');westDrawers.push(furnitureLoot.at(-1))
 stampProp(monitorSprite(true,true),x+32,y+14);stampProp(keyboardSprite(),x+32,y+32)
 register(x+131,y+17)
 for(let k=0;k<4;k++)box(x+70+k*4,y+8+k*3,15,11,k%2?'#b7b7a4':'#848884')
 box(x+2,y+39,150,3,'#c5984e')
}
function westSign(x,y,t,w=160){
 westSigns.push({x,y,w})
 box(x-w/2,y-9,w,18,'#0d151d96');box(x-w/2,y-9,w,1,'#4d617055');box(x-w/2,y+8,w,1,'#060a0e88')
 box(x-w/2+3,y-5,3,10,'#c69546')
 label(t,x+3,y+4,11,'#d4c49a','center')
}
function westBag(x,y,i){
 const col=['#803831','#996c32','#325679','#4b604e','#553743'][i%5]
 box(x+2,y+4,26,19,'#0008');pixPanel(x,y,26,18,col,{mat:'metal',seed:i})
 box(x+7,y,2,18,'#191e25');box(x+18,y,2,18,'#191e25')
 box(x+10,y-3,7,3,'#0d1318');box(x+17,y+4,6,4,'#dad0a7')
 searchable(x,y,26,18,'Luggage',col)
}
// Insets and overhead skylight shadows are clipped to the room. They are
// painted before fixtures, door jambs and the final Blackwater weathering pass.
function westTilework(b){
 const {x,y,w,h,name,shape}=b,R=seeded(x*3+y)
 ctx.save();ctx.beginPath()
 if(shape)shape.forEach(([u,v],i)=>i?ctx.lineTo(x+u,y+v):ctx.moveTo(x+u,y+v))
 else ctx.rect(x+8,y+8,w-16,h-16)
 ctx.closePath();ctx.clip()
 if(['Departures','Arrivals','Rotunda','Screening','West arcade','East arcade'].includes(name)){
  for(let u=x;u<x+w;u+=64)for(let v=y;v<y+h;v+=64){
   box(u+1,v+1,63,63,R()<.5?'#b9c3be09':'#10182412')
   box(u+1,v+1,62,1,'#d5d4be1f');box(u+1,v+1,1,62,'#d5d4be14')
   box(u-3,v-3,7,7,'#222c33');box(u-1,v-1,3,3,'#887951')
   if(R()<.08){
    let a=u+R()*54,d=v
    for(let k=0;k<14;k++){
     let e=a+Math.round(R()*15)-7,f=d+Math.round(R()*6)
     stroke(a,d,e,f,1,'#171f28a8',ctx);a=e;d=f
    }
   }
  }
  for(let k of [43,48,55]){
   ctx.lineWidth=k===48?6:2;ctx.strokeStyle=k===48?'#202e38':'#938367'
   ctx.strokeRect(x+k,y+k,w-2*k,h-2*k)
  }
 }
 if(name==='Rotunda'){
  for(let d of [-1,1])for(let s of [-1,1]){
   rot(4250+d*525,2900+s*418,.69,()=>{
    for(let i=-3;i<3;i++)for(let j=-2;j<2;j++){
     box(i*62,j*69,56,62,'#a7cfe029')
     box(i*62+2,j*69+2,52,3,'#d6eae51c')
     box(i*62-5,j*69-5,5,69,'#0a121d36')
    }
   })
   for(let k=0;k<38;k++){
    let u=4250+d*(420+R()*186),v=2900+s*(317+R()*126)
    poly([[u,v],[u+R()*9,v-8],[u+R()*11,v+R()*8]],'#8ec2cf63','#b9d5d76e',1)
   }
  }
  for(let r of [313,323,335,531,537]){
   let pts=Array.from({length:8},(_,i)=>[4250+Math.cos((i+.5)*pi/4)*r,2900+Math.sin((i+.5)*pi/4)*r])
   poly(pts,null,r===323?'#29363e':'#9a885f',r===323?15:3)
  }
 }
 if(name==='Baggage'||name==='Cargo'||name==='Power'||name.startsWith('Staff')){
  for(let u=x;u<x+w;u+=128)for(let v=y;v<y+h;v+=128){
   box(u,v,127,2,'#121e28a0');box(u,v,2,128,'#121e28a0')
   for(let a of [6,120])for(let d of [6,120])westRivet(u+a,v+d)
   if(R()<.07)westOil(u+70,v+57,81,R)
  }
  for(let d of [30,h-45])for(let i=0;i<w;i+=180){
   box(x+i,y+d,148,4,'#baa06299');box(x+i,y+d+5,148,2,'#0a101a77')
  }
 }
 ctx.restore()
}
function westLounge(){
 // Open-plan Airport Bistro / Restaurant integrated seamlessly into the NW end of Departures (3550..4330, y=2280..2720).
 box(3566,2296,748,424,'#473023')
 for(let u=3566;u<4314;u+=24)for(let v=2296;v<2716;v+=12){
  box(u,v,23,11,((u/24+v/12)&1)?'#523829':'#442d20')
 }
 // Kitchen checkered slate/cream tile zone (x=3568..3834, y=2296..2536)
 box(3568,2296,266,240,'#29323a')
 for(let u=3568;u<3834;u+=22)for(let v=2296;v<2536;v+=22){
  box(u,v,20,20,(((u-3568)/22+(v-2296)/22)&1)?'#36414b':'#263038')
 }
 box(3568,2534,266,4,'#8f7141');box(3832,2296,4,242,'#8f7141')
 // Open brass concourse threshold welcoming straight into Gate A1 (no wall/doors!)
 box(3566,2712,748,6,'#9b7a46');box(3566,2718,748,3,'#241c1766')
 // Decorative burgundy dining rug under main booths & center aisle
 box(3872,2316,324,352,'#2a1b20');box(3878,2322,312,340,'#5c2d36');box(3882,2326,304,332,'#6b353f')
 for(let i=3894;i<4174;i+=20)for(let j=2338;j<2648;j+=20){
  box(i,j,3,3,'#9e7a4c66')
 }
 westSign(4030,2700,'↑  SKYLINE BISTRO  ·  RESTAURANT',232)

 // Back Kitchen Cookline (y=2300..2342): Grill/Stove, Walk-In Fridge & Prep Sink
 pixPanel(3576,2300,92,38,'#56626c',{mat:'metal',cut:3,shadow:true})
 for(const gx of [3584,3612,3638]){
  box(gx,2305,22,26,'#1f272e');box(gx+2,2307,18,22,'#2f3942')
  dot(gx+11,2318,7,'#c45d31');dot(gx+11,2318,4,'#ffa454')
 }
 box(3640,2310,16,16,'#3a434a');box(3654,2316,8,3,'#788691')
 furnitureRect(3576,2300,92,38);searchable(3576,2300,92,38,'Kitchen grill','#56626c')

 pixPanel(3676,2300,68,38,'#6a7782',{mat:'metal',cut:3,shadow:true})
 box(3680,2304,28,30,'#7e8c96');box(3712,2304,28,30,'#7e8c96')
 box(3704,2312,3,14,'#222b32');box(3714,2312,3,14,'#222b32');box(3686,2306,10,4,'#53e2b6')
 furnitureRect(3676,2300,68,38);searchable(3676,2300,68,38,'Walk-in fridge','#6a7782')

 pixPanel(3752,2300,72,38,'#5e6b75',{mat:'metal',cut:3,shadow:true})
 box(3756,2306,28,24,'#38454f');box(3790,2306,28,24,'#38454f')
 box(3768,2302,4,8,'#a3b2bd');dot(3804,2318,7,'#d8d4c5')
 furnitureRect(3752,2300,72,38)

 // Kitchen Prep Island & L-Shaped Pass / Ordering Counter (y=2442..2522)
 pixPanel(3578,2468,186,42,'#755139',{mat:'wood',cut:3,shadow:true})
 pixPanel(3764,2406,42,104,'#755139',{mat:'wood',cut:3,shadow:true})
 box(3582,2472,178,34,'#8f6448');box(3768,2410,34,96,'#8f6448')
 for(let px=3592;px<3660;px+=22){dot(px,2488,7,'#dbd5c3');dot(px,2488,4,'#9e4938')}
 box(3680,2476,46,24,'#606e78');box(3684,2480,18,16,'#c88e42');box(3706,2480,16,16,'#628c4e')
 box(3774,2460,22,22,'#26313a');box(3777,2463,16,12,'#54d0e6')
 furnitureRect(3578,2468,186,42);furnitureRect(3764,2406,42,104)
 searchable(3578,2468,186,42,'Serving counter','#755139');westDrawers.push(furnitureLoot.at(-1))
 lamp(3680,2488,'#ffbd72',140)

 // Diner Booths along North Dining Wall (y=2316..2408)
 for(const bx of [3888,4050]){
  pixPanel(bx,2316,128,26,'#682c32',{mat:'fabric',cut:3,shadow:true})
  pixPanel(bx+6,2346,116,32,'#8b5e3c',{mat:'wood',cut:3,shadow:true})
  pixPanel(bx,2382,128,26,'#682c32',{mat:'fabric',cut:3,shadow:true})
  for(const ox of [24,64,102]){
   box(bx+ox-5,2322,10,14,'#873c44');box(bx+ox-5,2388,10,14,'#873c44')
  }
  for(const px of [bx+28,bx+64,bx+98]){
   dot(px,2362,6,'#e3decb');dot(px,2362,3,'#9c563a');dot(px+9,2356,2.5,'#82c4d4')
  }
  dot(bx+46,2362,3,'#f5c55a')
  furnitureRect(bx,2316,128,26);furnitureRect(bx+6,2346,116,32);furnitureRect(bx,2382,128,26)
  searchable(bx+6,2346,116,32,'Dining table','#8b5e3c')
 }

 // Center Bistro Dining Tables with Tucked Chairs & Place Settings
 for(const [tx,ty] of [[3895,2495],[4070,2480],[3925,2602],[4095,2595]]){
  for(const [cx,cy,a] of [[tx,ty+16,pi/2],[tx+48,ty+16,-pi/2]]){
   rot(cx,cy,a,()=>{box(-8,-7,16,14,'#5c3e2a');box(-6,-5,12,10,'#80573c')})
  }
  pixPanel(tx+8,ty,32,32,'#966644',{mat:'wood',cut:4,shadow:true})
  box(tx+14,ty+6,20,20,'#e8e2d022')
  dot(tx+18,ty+13,4.5,'#e3dcc8');dot(tx+30,ty+20,4.5,'#e3dcc8');dot(tx+24,ty+16,2,'#ffb85c')
  furnitureRect(tx+6,ty,36,32);searchable(tx+8,ty,32,32,'Bistro table','#966644')
 }

 // East Cocktail & Espresso Bar Counter + Stools + Back-Bar Bottle Wall
 pixPanel(4238,2330,36,258,'#5c3a28',{mat:'wood',cut:3,shadow:true})
 box(4242,2334,28,250,'#7c5138')
 for(let sy=2354;sy<=2560;sy+=48){
  dot(4222,sy,9,'#182026');dot(4222,sy,7,'#7c3b42');dot(4222,sy,4,'#9e525a')
  furnitureRect(4214,sy-8,16,16)
  dot(4254,sy+4,4,'#60b4c4');dot(4252,sy+14,3,'#d9934c')
 }
 box(4246,2430,20,28,'#7c8a94');box(4250,2436,12,14,'#222c34')
 furnitureRect(4238,2330,36,258);searchable(4238,2330,36,258,'Bar counter','#5c3a28')

 counter(4286,2330,26,258,'#4f3324');furnitureRect(4286,2330,26,258)
 for(let i=0;i<4;i++)products(4289,2336+64*i,20,56,i)
 searchable(4286,2330,26,258,'Refreshments','#4f3324')

 // Open Entrance Brass Railings, Plants & Hostess Stand along Gate A1 Edge
 for(const [rx,rw] of [[3584,180],[4176,122]]){
  box(rx,2688,rw,6,'#8d6d3b');dot(rx,2691,5,'#c29b59');dot(rx+rw,2691,5,'#c29b59')
  furnitureRect(rx,2686,rw,10)
 }
 for(const [px,py] of [[3584,2650],[3790,2690],[4160,2690],[4292,2648],[3852,2316],[4195,2316]])plant(px,py,py>2660)
 pixPanel(3814,2668,36,28,'#5e402d',{mat:'wood',cut:3,shadow:true})
 box(3820,2674,24,16,'#d8cfba');box(3824,2677,16,3,'#38454f')
 furnitureRect(3814,2668,36,28)
 for(const [lx,ly] of [[3980,2420],[4080,2570],[4255,2460]])lamp(lx,ly,'#ffaa5c',135)
}
// Complex winding baggage sorting & Check-In feeder conveyors + short gridmetal stair-bridges.
const westBelts=[],westFeeders=[],westBags=[],westCatwalks=[]
let westMotor=0,westArrival=0
function westBuildTrack(pts,closed=true){
 const segs=[],segsC=[],n=pts.length,R=closed?16:14
 let loop=0,cLoop=0
 const segCount=closed?n:n-1
 for(let i=0;i<segCount;i++){
  const [x0,y0]=pts[i],[x1,y1]=pts[(i+1)%n]
  const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)
  if(L<1)continue
  segs.push({x0,y0,x1,y1,dx,dy,L,ux:dx/L,uy:dy/L,start:loop})
  loop+=L
 }
 const m=segs.length
 // Build a continuous rounded-corner polyline+arc sequence for seamless belts, slats & bags
 for(let i=0;i<m;i++){
  const a=segs[i],hasNext=closed||i<m-1,hasPrev=closed||i>0
  const b=hasNext?segs[(i+1)%m]:null,prevB=hasPrev?segs[(i+m-1)%m]:null
  const rIn=hasPrev?Math.min(R,prevB.L*.45,a.L*.45):0
  const r=hasNext?Math.min(R,a.L*.45,b.L*.45):0
  const sx=a.x0+a.ux*rIn,sy=a.y0+a.uy*rIn,ex=a.x1-a.ux*r,ey=a.y1-a.uy*r
  const sl=Math.hypot(ex-sx,ey-sy)
  if(sl>.5){
   segsC.push({kind:'line',x0:sx,y0:sy,x1:ex,y1:ey,ux:a.ux,uy:a.uy,ang:Math.atan2(a.uy,a.ux),L:sl,start:cLoop})
   cLoop+=sl
  }
  if(hasNext&&r>.5){
   const cx=a.x1-a.ux*r+b.ux*r,cy=a.y1-a.uy*r+b.uy*r
   const ang0=Math.atan2(ey-cy,ex-cx)
   const nx=a.x1+b.ux*r,ny=a.y1+b.uy*r
   let ang1=Math.atan2(ny-cy,nx-cx),sweep=ang1-ang0
   while(sweep>pi)sweep-=pi*2
   while(sweep<-pi)sweep+=pi*2
   const arcL=Math.abs(sweep)*r
   if(arcL>.5){
    segsC.push({kind:'arc',cx,cy,r,ang0,sweep,L:arcL,start:cLoop})
    cLoop+=arcL
   }
  }
 }
 return {pts,segs,loop,curve:segsC,curveLoop:cLoop,closed}
}
function westCurveAt(b,s){
 const t=((s%b.curveLoop)+b.curveLoop)%b.curveLoop
 for(const seg of b.curve){
  if(t<=seg.start+seg.L){
   const u=t-seg.start
   if(seg.kind==='line'){
    return {x:seg.x0+seg.ux*u+westX,y:seg.y0+seg.uy*u+westY,ang:seg.ang,ux:seg.ux,uy:seg.uy}
   }
   const f=u/seg.L,th=seg.ang0+seg.sweep*f,dir=seg.sweep>0?1:-1
   const tx=-Math.sin(th)*dir,ty=Math.cos(th)*dir
   return {x:seg.cx+Math.cos(th)*seg.r+westX,y:seg.cy+Math.sin(th)*seg.r+westY,ang:Math.atan2(ty,tx),ux:tx,uy:ty}
  }
 }
 const seg=b.curve[0]
 return {x:seg.x0+westX,y:seg.y0+westY,ang:seg.ang||0,ux:1,uy:0}
}
function westTrack(b,s){
 if(b.curve?.length)return westCurveAt(b,s*b.curveLoop/b.loop)
 const t=((s%b.loop)+b.loop)%b.loop
 for(const g of b.segs){
  if(t<=g.start+g.L){
   const u=t-g.start
   return {x:g.x0+g.ux*u+westX,y:g.y0+g.uy*u+westY}
  }
 }
 const g=b.segs[0]
 return {x:g.x0+westX,y:g.y0+westY}
}
function westRemoveBag(q){
 for(const list of [westBags,furnitureLoot]){
  const i=list.indexOf(q)
  if(i>=0)list.splice(i,1)
 }
}
function westSearchBag(hit){
 const q=hit.target
 if(q.looted||!westBags.includes(q))return
 q.looted=true;q.openedAt=time;q.side=0;findComponent(q)
 searchAudio(q)
 const roll=rnd(1)
 if(roll<.4)spill(hit,'ammo',9+Math.floor(rnd(9)),p.main!=null&&rnd(1)<.5?1:0)
 else if(roll<.65)spill(hit,'cash',5+Math.floor(rnd(9)))
 else if(roll<.85)spill(hit,'scrap',1)
 else if(roll<.95&&p.h<p.max)spill(hit,'hp',Math.min(12,p.max-p.h))
 else putOnFloor({...dropSpot(),...treasure(rollValuable('luggage'))})
}
function westArrivalBag(initial=false){
 const free=westBelts.filter(b=>!westBags.some(q=>q.belt===b))
 if(!free.length||westBags.length>=3)return
 const belt=free[Math.floor(rnd(free.length))],s=initial?rnd(belt.loop):240
 const tone=['#a35035','#af843d','#397286','#597552','#854358'][Math.floor(rnd(5))]
 const q={...westTrack(belt,s),s,belt,w:26,h:20,name:'Checked luggage',tone,travelled:0,onSearch:westSearchBag}
 westBags.push(q);furnitureLoot.push(q)
}
function terminalPower(){return bank.power&&!p?.weather?.out}
function westBaggageTick(dt){
 for(let j=westBags.length-1;j>=0;j--){
  const q=westBags[j]
  if(q.looted&&time-q.openedAt>1.4)westRemoveBag(q)
 }
 if(!terminalPower())return
 westMotor+=dt
 for(let i=westBags.length-1;i>=0;i--){
  const q=westBags[i],step=dt*q.belt.speed
  q.travelled+=step
  if(q.travelled>=q.belt.loop){westRemoveBag(q);continue}
  q.s+=step*q.belt.direction
  Object.assign(q,westTrack(q.belt,q.s))
 }
 westArrival-=dt
 if(westArrival<=0){westArrivalBag();westArrival=19+rnd(12)}
}
function westResetBags(){
 for(const q of [...westBags])westRemoveBag(q)
 westMotor=0;westArrival=12+rnd(9);westArrivalBag(true)
}
const westChuteBags=[]
function westBeltArt(){
 const beltStep=18,arrowStep=54,beltSpeed=46
 for(const ch of westChutes){
  if(Math.abs(p.x-westX-ch.x-ch.w/2)>680*view()+ch.w||Math.abs(p.y-westY-ch.y-ch.h/2)>360*view()+ch.h)continue
  const x=ch.x+westX,y=ch.y+westY,horiz=ch.dir==='W'||ch.dir==='E'
  const sign=(ch.dir==='S'||ch.dir==='E')?1:-1
  const shift=((westMotor*beltSpeed*sign)%beltStep+beltStep)%beltStep
  const arrowShift=((westMotor*beltSpeed*sign)%arrowStep+arrowStep)%arrowStep
  c.save();c.beginPath();c.rect(x+4,y+4,ch.w-8,ch.h-8);c.clip()
  c.fillStyle='#7f92994f'
  if(horiz){
   for(let u=x-beltStep+shift;u<x+ch.w+beltStep;u+=beltStep)c.fillRect(u,y+4,1.6,ch.h-8)
  }else{
   for(let v=y-beltStep+shift;v<y+ch.h+beltStep;v+=beltStep)c.fillRect(x+4,v,ch.w-8,1.6)
  }
  c.fillStyle='#080f18a8'
  if(horiz){
   for(let u=x-beltStep+shift;u<x+ch.w+beltStep;u+=beltStep)c.fillRect(u+1.6,y+4,1.4,ch.h-8)
  }else{
   for(let v=y-beltStep+shift;v<y+ch.h+beltStep;v+=beltStep)c.fillRect(x+4,v+1.6,ch.w-8,1.4)
  }
  c.strokeStyle=terminalPower()?'#e0b65eaa':'#61707788';c.lineWidth=1.8
  c.beginPath()
  if(horiz){
   const cy=y+ch.h/2
   for(let u=x-arrowStep+arrowShift;u<x+ch.w+arrowStep;u+=arrowStep){
    c.moveTo(u-3*sign,cy-6);c.lineTo(u+3*sign,cy);c.lineTo(u-3*sign,cy+6)
   }
  }else{
   const cx=x+ch.w/2
   for(let v=y-arrowStep+arrowShift;v<y+ch.h+arrowStep;v+=arrowStep){
    c.moveTo(cx-6,v-3*sign);c.lineTo(cx,v+3*sign);c.lineTo(cx+6,v-3*sign)
   }
  }
  c.stroke();c.restore()
 }
 // Continuous rounded-corner Baggage sorting loops & connected Check-In / Transfer feeder conveyors
 for(const b of [...westBelts,...westFeeders]){
  const bx0=b.minX+westX,by0=b.minY+westY,bx1=b.maxX+westX,by1=b.maxY+westY
  if(bx1<p.x-720*view()||bx0>p.x+720*view()||by1<p.y-420*view()||by0>p.y+420*view())continue
  const dir=b.direction||1
  const bShift=((westMotor*b.speed*dir)%beltStep+beltStep)%beltStep
  const aShift=((westMotor*b.speed*dir)%arrowStep+arrowStep)%arrowStep
  // Batched moving rubber belt cleats & chevrons (1 draw call each instead of 400+)
  c.strokeStyle='#7f929944';c.lineWidth=1.5
  c.beginPath()
  for(let s=bShift;s<b.curveLoop;s+=beltStep){
   const pt=westCurveAt(b,s)
   if(Math.abs(pt.x-p.x)>700*view()||Math.abs(pt.y-p.y)>420*view())continue
   const nx=-pt.uy,ny=pt.ux
   c.moveTo(pt.x-nx*9.5,pt.y-ny*9.5);c.lineTo(pt.x+nx*9.5,pt.y+ny*9.5)
  }
  c.stroke()
  c.strokeStyle=terminalPower()?'#e0b65eaa':'#61707788';c.lineWidth=1.8
  c.beginPath()
  for(let s=aShift;s<b.curveLoop;s+=arrowStep){
   const pt=westCurveAt(b,s)
   if(Math.abs(pt.x-p.x)>700*view()||Math.abs(pt.y-p.y)>420*view())continue
   const tx=pt.ux*dir,ty=pt.uy*dir,nx=-ty,ny=tx
   c.moveTo(pt.x-tx*3-nx*5,pt.y-ty*3-ny*5)
   c.lineTo(pt.x+tx*3.5,pt.y+ty*3.5)
   c.lineTo(pt.x-tx*3+nx*5,pt.y-ty*3+ny*5)
  }
  c.stroke()
  // Ambient sorting bags riding each loop & Check-In trunk smoothly
  const bagCount=b.closed?3:b.bags||0
  for(let k=0;k<bagCount;k++){
   const q=westCurveAt(b,westMotor*b.speed*dir+k*b.curveLoop/Math.max(1,bagCount))
   if(Math.abs(q.x-p.x)>700*view()||Math.abs(q.y-p.y)>420*view())continue
   const rx=Math.round(q.x),ry=Math.round(q.y)
   box(rx-9,ry-7,19,15,'#060e16');box(rx-10,ry-8,19,14,['#4b604e','#864038','#396984'][k%3])
   box(rx-9,ry-7,17,2,'#ffffff44');box(rx-4,ry-8,2,14,'#18202b')
  }
 }
 // Animated suitcases smoothly travelling along Check-In & Baggage->Security feeder chutes.
 for(const cb of westChuteBags){
  const prog=(cb.off+westMotor*46/cb.len)%1
  const pt=cb.pts(prog),qx=westX+pt[0],qy=westY+pt[1]
  if(Math.abs(qx-p.x)>700*view()||Math.abs(qy-p.y)>420*view())continue
  const rx=Math.round(qx),ry=Math.round(qy)
  box(rx-10,ry-8,22,18,'#060e16');box(rx-11,ry-9,22,17,cb.col);box(rx-10,ry-8,20,2,'#ffffff55')
  box(rx-5,ry-9,2,17,'#18202b');box(rx+4,ry-9,2,17,'#18202b');box(rx+2,ry-6,6,5,'#f5e4b4')
 }
 for(const q of westBags)if(!q.looted&&dist(q,p)<720*view()){
  const x=Math.round(q.x),y=Math.round(q.y)
  box(x-12,y-9,28,22,'#060e16')
  box(x-5,y-13,10,4,'#c9baa1');box(x-3,y-12,6,3,'#101a24')
  box(x-13,y-10,26,20,q.tone);box(x-12,y-9,24,2,'#ffffff55')
  box(x-12,y+6,24,4,'#0d172966')
  for(const d of [-7,6]){box(x+d,y-10,3,20,'#18202b');box(x+d,y,3,4,'#cfb680')}
  box(x+6,y-7,10,7,'#f9e8bb');box(x+7,y-5,8,2,'#6d4530')
 }
}
// High dividers break long sightlines. Low racks and pallets remain shootable
// cover. Gaps between them are staggered to keep a route around every island.
function westFreight(){
 function cage(x,y,w,h){
  wall(x,y,w,h)
  const v=h>w,L=v?h:w
  rot(x+(v?w:0),y,v?pi/2:0,()=>{
   box(0,1,L,14,'#15212b')
   for(let i=0;i<L-9;i+=8){
    stroke(i,2,i+8,13,1,'#859295',ctx);stroke(i,13,i+8,2,1,'#697e80',ctx)
   }
   for(let j of [0,14])box(0,j,L,2,'#9da4a2')
   for(let j=0;j<L-7;j+=50){
    box(j,-2,8,20,'#0f1923');box(j+1,-1,5,18,'#8f7850');westRivet(j+3,7)
   }
  })
 }
 function rack(x,y,w,h,type=0){
  furnitureRect(x,y,w,h)
  const v=h>w,L=v?h:w,D=v?w:h
  rot(x+(v?w:0),y,v?pi/2:0,()=>{
   pixPanel(0,0,L,D,'#425260',{mat:'metal'})
   for(let i=4;i<L-16;i+=32){
    const span=Math.min(29,L-i-3)
    for(let j=4;j<D-12;j+=24){
     let c=['#7e5440','#675040','#485469','#52644f','#956f47'][Math.floor(wallHash(x+i,y+j)*5)]
     pixPanel(i,j,span,Math.min(21,D-j-2),c,{mat:'wood',cut:2,shadow:false})
     box(i+6,j+1,3,Math.min(19,D-j-3),'#212834');box(i+10,j+6,7,5,'#d7c5a2')
    }
   }
   for(let j of [1,D-4])box(1,j,L-2,3,type?'#8d6c3f':'#667f89')
   for(let i=1;i<L-5;i+=64){box(i,0,4,D,'#253844');westRivet(i+2,3);westRivet(i+2,D-4)}
  })
  if(type)searchable(x,y,w,h,'Freight shelf','#556470')
 }
 // Compact Customs & First-Aid Outpost (4360..4800, y=1620..1960)
 pixPanel(4378,1636,134,38,'#684c35',{mat:'wood',cut:3,shadow:true})
 stampProp(monitorSprite(true,false),4412,1649);stampProp(keyboardSprite(),4412,1663)
 box(4452,1642,46,24,'#242e36');box(4456,1646,18,16,'#3c6078')
 furnitureRect(4378,1636,134,38);searchable(4378,1636,134,38,'Customs desk','#684c35')
 westDrawers.push(furnitureLoot.at(-1))

 pixPanel(4520,1638,42,34,'#38434d',{mat:'metal',cut:2,shadow:true})
 box(4524,1642,34,26,'#1f272e');furnitureRect(4520,1638,42,34);searchable(4520,1638,42,34,'Bag scale','#38434d')

 // Contraband cage interior (NE corner: 4638..4784, y=1634..1718)
 drawLockerRow(4696,1636,3,28,34,'#525f66')
 furnitureRect(4696,1636,84,34);searchable(4696,1636,84,34,'Contraband locker','#525f66')
 westDrawers.push(furnitureLoot.at(-1))
 cargoCrate(4644,1638,42,36,'#7c5638');furnitureRect(4644,1638,42,36);searchable(4644,1638,42,36,'Seized crate','#7c5638')

 // First-Aid corner (SW Customs: medical locker + exam cot)
 drawLockerRow(4378,1908,3,30,34,'#c9d2d6')
 box(4415,1915,12,4,'#b83a32');box(4419,1911,4,12,'#b83a32')
 furnitureRect(4378,1908,90,34);searchable(4378,1908,90,34,'First-aid locker','#c9d2d6')
 pixPanel(4378,1842,56,30,'#4f6370',{mat:'fabric',cut:3,shadow:true})
 box(4382,1846,12,22,'#d4dce0')
 furnitureRect(4378,1842,56,30)
 // Unique chaotic Warehouse / Storage maze props (pallets, forklift, flight cases, cardboard towers, drum pallets, gas cages)
 function pallet(x,y,w,h,ang=0){
  rot(x+w/2,y+h/2,ang,()=>{
   box(-w/2+1,-h/2+2,w,h,'#060b1077')
   pixPanel(-w/2,-h/2,w,h,'#5a422b',{mat:'wood',cut:1,shadow:false,seed:Math.round(x+y)})
   for(let s=-w/2+4;s<w/2-3;s+=8)box(s,-h/2+1,2,h-2,'#241910')
   for(const r of [-h/2+2,0,h/2-5])box(-w/2+1,r,w-2,3,'#78593a')
  })
 }
 function flightCase(x,y,w,h,stripe='#c97e2c',lootName='Equipment shelf'){
  pixPanel(x,y,w,h,'#2a323a',{mat:'metal',cut:2,shadow:true,seed:x+y})
  box(x+3,y+3,w-6,h-6,'#1b2228')
  if(w>=h)box(x+3,y+Math.floor(h/2)-2,w-6,4,stripe)
  else box(x+Math.floor(w/2)-2,y+3,4,h-6,stripe)
  for(const [cx,cy] of [[x+1,y+1],[x+w-5,y+1],[x+1,y+h-5],[x+w-5,y+h-5]]){
   box(cx,cy,4,4,'#8f9ba4');box(cx+1,cy+1,2,2,'#343d44')
  }
  for(const lx of [x+Math.floor(w*.32),x+Math.floor(w*.66)])box(lx-2,y+h-4,4,3,'#c8a44e')
  furnitureRect(x,y,w,h);searchable(x,y,w,h,lootName,'#38434e')
  Object.assign(furnitureLoot.at(-1),{anim:'flightCase',stripe})
 }
 function boxTower(x,y,seed=0,loot=true){
  const R0=seeded(seed*97+x+y),w=52,h=46
  pallet(x,y,w,h,(R0()-.5)*.08)
  rot(x+14,y+14,(R0()-.5)*.22,()=>{
   pixPanel(-11,-10,22,20,'#9e7a4e',{mat:'wood',cut:1,shadow:true})
   box(-11,-2,22,3,'#bfa472');box(-8,-8,7,4,'#dcd3be');box(4,4,4,4,'#b84232')
  })
  rot(x+37,y+16,(R0()-.5)*.24,()=>{
   pixPanel(-10,-9,20,18,'#88663f',{mat:'wood',cut:1,shadow:true})
   box(-2,-9,3,18,'#b59866');box(2,-6,5,3,'#e2dac5')
  })
  rot(x+25,y+33,(R0()-.5)*.28,()=>{
   pixPanel(-13,-8,26,16,'#aa8354',{mat:'wood',cut:1,shadow:true})
   box(-13,-1,26,2,'#c8ad7a');box(-9,-6,7,3,'#dcd3be')
  })
  furnitureRect(x,y,w,h)
  if(loot){searchable(x,y,w,h,'Parcel','#967448');Object.assign(furnitureLoot.at(-1),{anim:'boxTower',rSeed:seed*97+x+y})}
 }
 function drumPallet(x,y,seed=0,loot=false){
  pallet(x,y,50,48,0)
  const cols=['#943a2e','#49623b','#345875','#b68c2e']
  const offs=[[13,13],[36,13],[13,35],[36,35]]
  offs.forEach(([dx,dy],i)=>{
   if(seed%2&&i===1)return
   stampProp(drumSprite(cols[(seed+i)%cols.length]),x+dx-11,y+dy-11)
  })
  furnitureRect(x,y,50,48)
  if(loot){searchable(x,y,50,48,'Toolbox','#64543e');Object.assign(furnitureLoot.at(-1),{anim:'drumPallet',seed})}
 }
 function totePallet(x,y,loot=true){
  pallet(x,y,48,38,0)
  for(const [dx,dy,col] of [[3,3,'#325d82'],[25,3,'#465864'],[10,19,'#2e5476']]){
   pixPanel(x+dx,y+dy,20,16,col,{mat:'metal',cut:2,shadow:true})
   box(x+dx+2,y+dy+6,16,3,'#1a2630');box(x+dx+7,y+dy+7,6,1,'#d4c262')
  }
  furnitureRect(x,y,48,38)
  if(loot){searchable(x,y,48,38,'Cooler','#3a5c76');Object.assign(furnitureLoot.at(-1),{anim:'totePallet'})}
 }
 function forklift(x,y,ang=0){
  rot(x,y,ang,()=>{
   box(-26,-16,58,34,'#050a0f88')
   // Twin steel forks + wooden pallet carrying strapped cargo crate
   for(const fy of [-9,6]){box(16,fy,26,3,'#8a969e');box(16,fy,26,1,'#c6d0d6')}
   box(20,-13,22,26,'#5c432b');cargoCrate(22,-11,18,22,'#8f643c')
   // Vertical mast channels
   box(12,-14,5,28,'#1b2126');box(13,-12,3,24,'#4d5760')
   // Yellow counterweight body & hazard stripes
   pixPanel(-26,-14,40,28,'#d49b28',{mat:'metal',cut:4,shadow:false})
   box(-26,-12,6,24,'#21272c');for(let hy=-10;hy<10;hy+=5)box(-25,hy,4,2,'#d49b28')
   dot(-21,0,3,'#e85a38') // amber strobe beacon
   // Driver compartment, dark cushioned seat & roll-cage canopy bars
   box(-14,-10,22,20,'#1c2329');pixPanel(-12,-7,10,14,'#343c44',{mat:'fabric',cut:2,shadow:false})
   dot(4,0,4.5,'#262d34');dot(4,0,2.5,'#6b7680') // steering wheel
   for(const ry of [-11,9])box(-15,ry,26,2,'#2a3138')
   for(const rx of [-15,9])box(rx,-11,2,22,'#2a3138')
  })
  furnitureRect(x-32,y-22,68,44)
 }
 function cylinderRack(x,y){
  pixPanel(x,y,44,24,'#2e3840',{mat:'metal',cut:2,shadow:true})
  box(x+2,y+2,40,20,'#171e24')
  for(const [cx,col] of [[x+9,'#3c7652'],[x+18,'#3c7652'],[x+27,'#9c3832'],[x+36,'#3c7652']]){
   dot(cx,y+12,4.5,col);dot(cx,y+12,2.2,'#c8a654');dot(cx,y+12,1,'#22282e')
  }
  box(x+2,y+19,40,2,'#6e7a84');furnitureRect(x,y,44,24)
 }
 function dollyCart(x,y,ang=0){
  rot(x,y,ang,()=>{
   box(-18,-11,38,24,'#060b1077');pixPanel(-18,-12,36,22,'#46545e',{mat:'metal',cut:2,shadow:false})
   box(14,-11,3,20,'#9aa6ae');cargoCrate(-14,-9,18,16,'#7a5436');stampProp(tireSprite(),-2,-10)
  })
  furnitureRect(x-18,y-14,38,28);searchable(x-18,y-14,38,28,'Luggage cart','#5a6872')
  Object.assign(furnitureLoot.at(-1),{anim:'dollyCart',ang})
 }
 function tireCluster(x,y){
  box(x,y,38,34,'#070c1260')
  stampProp(tireSprite(),x,y);stampProp(tireSprite(),x+16,y+3);stampProp(tireSprite(),x+6,y+14)
  furnitureRect(x,y,38,34)
 }

 function largeRack(x,y,w,h,lootName=null){
  // Open-beam steel warehouse shelving: stacked crates block sight (!low), while 14px open steel-bar gaps allow peeking through.
  furnitureRect(x,y,w,h)
  const v=h>w,L=v?h:w,D=v?w:h
  const gap=14,count=Math.max(2,Math.round((L-8+gap)/48)),baseW=Math.floor((L-8-gap*(count-1))/count),rem=(L-8)-gap*(count-1)-baseW*count
  const rackBoxes=[]
  rot(x+(v?w:0),y,v?pi/2:0,()=>{
   box(2,3,L,D,'#050a1055')
   // Open steel perimeter rails + perforated cross-bars underneath gaps
   for(const ry of [0,D-4]){box(0,ry,L,4,'#22303b');box(1,ry+1,L-2,2,ry?'#667b87':'#9e7338')}
   for(const rx of [0,L-4]){box(rx,0,4,D,'#22303b');westRivet(rx+2,2);westRivet(rx+2,D-2)}
   for(let gx=12;gx<L-6;gx+=16)box(gx,4,2,D-8,'#25323d66')
   let cur=4
   for(let k=0;k<count;k++){
    const bw=baseW+(k<rem?1:0),bh=D-8
    const pos=cur
    cur+=bw+gap
    if(k>0){box(pos-Math.floor(gap/2)-1,0,3,D,'#22303b');westRivet(pos-Math.floor(gap/2),2);westRivet(pos-Math.floor(gap/2),D-2)}
    const tone=['#8a5e3b','#6d4e34','#4f5d44','#3e5060','#926c42'][Math.floor(wallHash(x+pos,y+7)*5)]
    const seed=x*3+pos
    pixPanel(pos,4,bw,bh,tone,{mat:'wood',cut:2,shadow:true,seed})
    box(pos+3,7,bw-6,bh-6,'#1a140f33')
    for(const sx of [pos+6,pos+bw-8])box(sx,4,2,bh,'#2c333a')
    box(pos+Math.floor(bw*.28),Math.floor(D*.34),Math.min(12,bw-10),6,'#d8ccb0')
    box(pos+Math.floor(bw*.28)+2,Math.floor(D*.34)+2,Math.min(8,bw-14),2,'#7c3a2b')
    const rb={x:v?x+4:x+pos,y:v?y+pos:y+4,w:v?bh:bw,h:v?bw:bh,shelfBox:true,v,tone,seed,shelfRef:null}
    walls.push(rb);rackBoxes.push(rb)
   }
  })
  if(lootName){
   searchable(x,y,w,h,lootName,'#556470')
   const lootObj=furnitureLoot.at(-1)
   lootObj.boxes=rackBoxes
   for(const rb of rackBoxes)rb.shelfRef=lootObj
  }
 }

 // Subtle dirty warehouse floor bay markings & aisle lanes inside Cargo (8245..9330, y = 1150..2570)
 box(8256,1160,1063,1400,'#30363c33')
 for(const [bx,by,lbl] of [[8305,1215,'BAY-01'],[8815,1205,'STAGING'],[9060,2180,'DISPATCH']]){
  box(bx-4,by-12,72,16,'#1e252b66');label(lbl,bx+32,by,11,'#c6a45699','center')
 }
 for(const [ux,uy,uw,uh] of [[8460,1360,280,2],[8790,1490,2,360],[8430,1915,440,2],[8680,2475,260,2]])box(ux,uy,uw,uh,'#b8944044')

 // Natural heavy pallet-racking shelves with large crates replacing all interior Cargo walls (zero overlaps, dead ends + loops)
 largeRack(8395,1170,50,190,'Freight shelf')
 largeRack(8262,1488,254,52)
 largeRack(8605,1245,52,200,'Freight shelf')
 largeRack(8765,1170,52,235)
 largeRack(8875,1350,310,52,'Freight shelf')
 largeRack(8262,1560,52,255,'Freight shelf')
 largeRack(8420,1615,52,290)
 largeRack(8530,1485,52,225,'Freight shelf')
 largeRack(8678,1485,52,265)
 largeRack(8500,1885,270,52,'Freight shelf')
 largeRack(8810,1755,52,265)
 largeRack(8810,1560,290,52,'Freight shelf')
 largeRack(8925,1625,52,345)
 largeRack(9155,1610,52,315,'Freight shelf')
 largeRack(8262,2070,240,52,'Freight shelf')
 largeRack(8625,2070,52,340)
 largeRack(8740,2105,290,52,'Freight shelf')
 largeRack(8975,2175,52,200)
 largeRack(8735,2485,240,52,'Freight shelf')

 // NW Manifest Supervisor Office & Dead-End Pocket (x=8260..8385, y=1165..1470)
 pixPanel(8262,1170,76,34,'#5d4a3a',{mat:'wood',cut:2,shadow:true})
 stampProp(monitorSprite(true,false),8278,1176);stampProp(keyboardSprite(),8278,1192)
 box(8312,1178,15,18,'#d4ceb8');box(8315,1181,9,2,'#444a50')
 furnitureRect(8262,1170,76,34);searchable(8262,1170,76,34,'Desk','#5d4a3a')
 rot(8295,1214,0,()=>stampProp(chairSprite('#343d46','stool'),-9,-9))
 drawLockerRow(8262,1260,3,26,28,'#4f5e66');furnitureRect(8262,1260,78,28);searchable(8262,1260,78,28,'Lockers','#4f5e66')
 drumPallet(8264,1345,1,true);boxTower(8338,1425,1,true)

 // North Staging, NE Forklift Bay & Crate Pockets (y=1170..1460)
 tireCluster(8465,1250);cargoCrate(8465,1350,56,54,'#815633');furnitureRect(8465,1350,56,54);searchable(8465,1350,56,54,'Cargo crate','#815633')
 boxTower(8660,1170,11,true);flightCase(8708,1295,54,42,'#c97e2c','Toolbox')
 forklift(8895,1255,.18)
 cylinderRack(9262,1175);totePallet(9245,1255,true);boxTower(9145,1210,19,true)

 // Mid-Maze Labyrinth & Dead-End Alcoves (staying clear of physics crate 8590,1800)
 boxTower(8326,1630,31,true);tireCluster(8330,1735)
 drumPallet(8264,1865,2,true);cargoCrate(8330,1860,54,48,'#7c5234');furnitureRect(8330,1860,54,48);searchable(8330,1860,54,48,'Box','#7c5234')
 flightCase(8585,1505,52,38,'#b8483c','Ammo crate');totePallet(8626,1615,true)
 largeRack(8450,1970,130,48,'Freight shelf');boxTower(8710,1980,47,true)

 // East High-Bay & Avionics Aisles (clear of E1 door 9330,1505)
 flightCase(8980,1665,68,42,'#d4a23a','Equipment shelf');drumPallet(9102,1765,3,true)
 boxTower(9030,1865,59,true);cargoCrate(9045,1975,62,56,'#4e5d45');furnitureRect(9045,1975,62,56);searchable(9045,1975,62,56,'Military footlocker','#4e5d45')
 largeRack(9262,1625,48,255,'Freight shelf');dollyCart(9272,1965,-.25)

 // South-West 2-Room Freight Office Interior (x=8245..8605, y=2175..2570):
 // Room 1 (North): Dispatch & Receiving Desk, Staff Lockers & Water Cooler
 drawLockerRow(8258,2190,3,28,32,'#4d606a')
 furnitureRect(8258,2190,84,32);searchable(8258,2190,84,32,'Office locker','#4d606a')
 pixPanel(8258,2306,28,28,'#cad4db',{mat:'metal',cut:3,shadow:true})
 dot(8272,2320,8,'#3a82a8');dot(8272,2320,5,'#64c4e8');furnitureRect(8258,2306,28,28)
 pixPanel(8480,2194,112,36,'#5c4636',{mat:'wood',cut:3,shadow:true})
 stampProp(monitorSprite(true,false),8512,2206);stampProp(keyboardSprite(),8512,2220)
 box(8552,2200,16,18,'#d4ceb8');box(8555,2203,10,2,'#444a50')
 furnitureRect(8480,2194,112,36);searchable(8480,2194,112,36,'Dispatch desk','#5c4636')
 westDrawers.push(furnitureLoot.at(-1))
 rot(8524,2248,0,()=>stampProp(chairSprite('#343d46','stool'),-9,-9))
 lamp(8430,2272,'#ffd898',150)

 // Room 2 (South): Supervisor's Break & Records Office (Filing Cabinets, Safe, Walnut Desk, Coffee Break Counter)
 pixPanel(8258,2388,28,76,'#485762',{mat:'metal',cut:2,shadow:true})
 for(let fy=2392;fy<2458;fy+=24){box(8261,fy,22,20,'#5b6b76');box(8276,fy+8,5,4,'#cfd8de')}
 furnitureRect(8258,2388,28,76);searchable(8258,2388,28,76,'Filing cabinet','#485762')
 westDrawers.push(furnitureLoot.at(-1))

 pixPanel(8258,2506,40,40,'#36414a',{mat:'metal',cut:4,shadow:true})
 box(8264,2512,28,28,'#262e36');dot(8278,2526,6,'#d1a64a');dot(8278,2526,2,'#1e262c')
 furnitureRect(8258,2506,40,40);searchable(8258,2506,40,40,'Office safe','#36414a')

 pixPanel(8342,2518,92,32,'#4e5962',{mat:'metal',cut:3,shadow:true})
 box(8348,2523,24,20,'#222a30');box(8351,2526,14,12,'#50b8d4')
 dot(8396,2534,6,'#9e3a2e');box(8412,2524,14,16,'#d8d2be')
 furnitureRect(8342,2518,92,32);searchable(8342,2518,92,32,'Break counter','#4e5962')

 pixPanel(8470,2500,112,40,'#6a4b35',{mat:'wood',cut:3,shadow:true})
 box(8474,2504,104,32,'#7c583e')
 stampProp(monitorSprite(true,true),8506,2514);box(8548,2510,16,12,'#dcd6c0')
 furnitureRect(8470,2500,112,40);searchable(8470,2500,112,40,'Supervisor desk','#6a4b35')
 westDrawers.push(furnitureLoot.at(-1))
 stampProp(armchairSprite('#4a392e'),8520,2476,pi)
 lamp(8430,2465,'#ffce8a',150)

 // South-East Cold-Chain & Dispatch Pockets (clear of 8880,2300 crate & 9090,2390 case & E2 9330,2215)
 cargoCrate(8680,2225,56,54,'#7a5436');furnitureRect(8680,2225,56,54);searchable(8680,2225,56,54,'Box','#7a5436')
 flightCase(8680,2325,48,66,'#4d98b4','Cooler');boxTower(8770,2390,79,true)
 boxTower(9145,2170,83,true);cargoCrate(9210,2345,60,62,'#4e5d45');furnitureRect(9210,2345,60,62);searchable(9210,2345,60,62,'Military footlocker','#4e5d45')
 totePallet(9155,2480,true);boxTower(9235,2475,91,true)
 westPlace(4000,-2040,()=>{
  // Organized Baggage sorting cages, I-beam pillars & Freight shelving kept completely clear of conveyors & stair-bridges.
  for(const a of [[1410,3680,16,320],[2140,3680,16,320],[1580,4590,165,16],[2340,4535,180,16]])cage(...a)
  for(const a of [[832,4460,58,145],[1410,4360,58,195],[1845,4365,165,48],[2600,3775,54,130],[1765,3785,48,155],[2265,3830,54,175]])rack(...a)
  // Steel structural columns matching industrial sorting hall piers
  for(const [cx,cy] of [[1195,3820],[1195,4515],[1875,4175],[2605,4310]]){
   pixPanel(cx-12,cy-12,24,24,'#4d5964',{mat:'metal',cut:2});box(cx-6,cy-6,12,12,'#263038');furnitureRect(cx-12,cy-12,24,24)
  }
 })
}
function westBeltPath(trace){
 // Helper emits canvas trace along curve
}
function westTraceBelt(b){
 ctx.beginPath()
 for(let k=0;k<b.curve.length;k++){
  const s=b.curve[k]
  if(s.kind==='line'){
   if(k===0)ctx.moveTo(s.x0,s.y0);else if(!b.closed&&k>0&&b.curve[k-1].kind==='line')ctx.lineTo(s.x0,s.y0)
   ctx.lineTo(s.x1,s.y1)
  }else{
   ctx.arc(s.cx,s.cy,s.r,s.ang0,s.ang0+s.sweep,s.sweep<0)
  }
 }
 if(b.closed)ctx.closePath()
}
function westBeltCollision(b){
 for(const g of b.segs){
  const horiz=Math.abs(g.dx)>Math.abs(g.dy),sx=Math.min(g.x0,g.x1),sy=Math.min(g.y0,g.y1)
  const endPad=b.closed?16:12
  if(horiz){
   const cuts=westCatwalks.filter(cw=>cw.v&&g.y0+20>cw.y&&g.y0-20<cw.y+cw.h&&cw.x<sx+g.L&&cw.x+cw.w>sx).sort((a,b)=>a.x-b.x)
   let cur=sx-endPad
   for(const cw of cuts){
    if(cw.x>cur)furnitureRect(cur,g.y0-16,cw.x-cur,32)
    cur=Math.max(cur,cw.x+cw.w)
   }
   if(sx+g.L+endPad>cur)furnitureRect(cur,g.y0-16,(sx+g.L+endPad)-cur,32)
  }else{
   const cuts=westCatwalks.filter(cw=>!cw.v&&g.x0+20>cw.x&&g.x0-20<cw.x+cw.w&&cw.y<sy+g.L&&cw.y+cw.h>sy).sort((a,b)=>a.y-b.y)
   let cur=sy-endPad
   for(const cw of cuts){
    if(cw.y>cur)furnitureRect(g.x0-16,cur,32,cw.y-cur)
    cur=Math.max(cur,cw.y+cw.h)
   }
   if(sy+g.L+endPad>cur)furnitureRect(g.x0-16,cur,32,(sy+g.L+endPad)-cur)
  }
 }
}
function westBelt(pts,i){
 const track=westBuildTrack(pts,true)
 const belt={...track,direction:i%2?1:-1,speed:21+2*i,label:pts[0],minX:Math.min(...pts.map(p=>p[0]))-26,maxX:Math.max(...pts.map(p=>p[0]))+26,minY:Math.min(...pts.map(p=>p[1]))-26,maxY:Math.max(...pts.map(p=>p[1]))+26}
 westBelts.push(belt)
 westBeltCollision(belt)
}
function westFeeder(pts,bags=1,solid=true){
 const track=westBuildTrack(pts,false)
 const belt={...track,direction:1,speed:46,bags,minX:Math.min(...pts.map(p=>p[0]))-26,maxX:Math.max(...pts.map(p=>p[0]))+26,minY:Math.min(...pts.map(p=>p[1]))-26,maxY:Math.max(...pts.map(p=>p[1]))+26}
 westFeeders.push(belt)
 if(solid)westBeltCollision(belt)
}
function westRenderConveyorLayers(){
 const all=[...westFeeders,...westBelts]
 // 1. Bolted structural floor support legs/gussets sticking outward along conveyor runs -> clearly raised equipment
 for(const b of all){
  for(let s=28;s<b.curveLoop-24;s+=68){
   const pt=westCurveAt(b,s),tx=pt.ux,ty=pt.uy,nx=-ty,ny=tx
   const lx=pt.x-westX,ly=pt.y-westY
   ctx.save();ctx.translate(lx,ly);ctx.rotate(pt.ang)
   for(const sd of [-1,1]){
    box(-4,sd*17-2,8,5,'#11181f');box(-3,sd*17-1,6,3,'#46535e');dot(0,sd*19,1.2,'#93a3ae')
   }
   ctx.restore()
  }
 }
 // 2. Cast shadow + heavy raised chassis + safety amber/black hazard containment trim + silver rail rim
 ctx.save();ctx.lineCap='butt';ctx.lineJoin='round'
 for(const b of all){
  ctx.save();ctx.translate(3,5);westTraceBelt(b);ctx.strokeStyle='#04080e99';ctx.lineWidth=42;ctx.stroke();ctx.restore()
  westTraceBelt(b);ctx.strokeStyle='#0e151b';ctx.lineWidth=38;ctx.stroke()
  westTraceBelt(b);ctx.strokeStyle='#c89632';ctx.lineWidth=34;ctx.stroke()
  ctx.save();ctx.setLineDash([7,7]);westTraceBelt(b);ctx.strokeStyle='#182028';ctx.lineWidth=34;ctx.stroke();ctx.restore()
  westTraceBelt(b);ctx.strokeStyle='#7f8d98';ctx.lineWidth=28;ctx.stroke()
 }
 // 3. Pass 2: Seamless rubber belt beds ON TOP so T-junctions, Check-In merges & sorting loops connect without wall seams!
 for(const b of all){
  westTraceBelt(b);ctx.strokeStyle='#131c23';ctx.lineWidth=24;ctx.stroke()
  // 4. Paint portal hoods on top of belt beds where Check-In & Transfer conveyors pass through walls.
  for(const cx of [5765,6565]){
   box(cx-24,1610,48,20,'#161c22');box(cx-20,1612,40,16,'#262e36')
   for(let u=cx-18;u<cx+19;u+=5)box(u,1613,3,14,'#0d1217')
   westStripe(cx-23,1607,46);westStripe(cx-23,1625,46)
  }
  for(const cy of [1995,2245]){
   box(6890,cy-24,20,48,'#161c22');box(6892,cy-20,16,40,'#262e36')
   for(let v=cy-18;v<cy+19;v+=5)box(6893,v,14,3,'#0d1217')
   westStripe(6887,cy-23,26);westStripe(6887,cy+19,26)
  }
 }
 ctx.restore()
}
function westSecurity(){
 // Unified Security, Luggage Check, Queue Line & Fast Track Super-Room (6900..8100, y = 1620..2720).
 // 1. North Luggage Check Queue Area ("line in front of the luggage check")
 pixPanel(6952,1652,126,34,'#375974',{mat:'fabric',cut:3});furnitureRect(6952,1652,126,34)
 westKioskBank(7465,1650,2)
 westQueueMaze(7280,1800,560,126) // Spacious serpentine waiting queue directly north of Luggage Check 01–04
 for(const bx of [6922,7602]){
  pixPanel(bx,1652,24,26,'#364d42',{mat:'metal',cut:2});box(bx+4,1657,16,16,'#18221d')
  furnitureRect(bx,1652,24,26);searchable(bx,1652,24,26,'Bin','#364d42')
 }
 westSign(7280,1705,'SECURITY  ·  LUGGAGE',168)

 // 2. Standard Baggage X-Ray Screening & Walk-Through Metal Detector Lanes (01–04)
 for(const [i,lx] of [7000,7170,7340,7510].entries()){
  const bx=lx-48,by=1972
  pixPanel(bx,by,46,232,'#5d6973',{mat:'metal',cut:2})
  box(bx+4,by+4,38,224,'#1a242c')
  for(let k=by+8;k<by+224;k+=10){box(bx+5,k,36,4,'#2b3741');box(bx+5,k,36,1,'#7d8c9666')}
  pixPanel(bx-5,by+68,56,86,'#3f4f5c',{mat:'metal',cut:3});furnitureRect(bx-5,by+68,56,86)
  westStripe(bx-4,by+70,54);westStripe(bx-4,by+146,54)
  pixPanel(bx+3,by+84,40,50,'#1e2e3a',{mat:'metal',cut:2,shadow:false});box(bx+7,by+89,32,36,'#07202b')
  for(let k=0;k<6;k++)box(bx+10+k*5,by+93+(k*7)%12,3,14,k%2?'#44a89e':'#eb9c44')
  pixPanel(bx+5,by+8,36,28,'#263440',{mat:'metal',cut:2,shadow:false});box(bx+9,by+12,28,20,'#d4a84a');furnitureRect(bx+5,by+8,36,28)
  searchable(bx,by,46,60,'Inspection tray','#4d616c');westBag(bx+10,by+192,i+1)
  rot(bx-14,by+110,-.32,()=>{pixPanel(-9,-9,18,18,'#263340',{mat:'fabric',cut:4,shadow:false})})

  // Walk-through Metal Detector portal next to each X-ray belt
  const dx=lx+34,dy=2082
  box(dx-26,dy-53,52,106,'#141d22')
  for(let j=-50;j<52;j+=3){
   box(dx-24,dy+j,48,1,'#394349')
   box(dx-11+(j%3),dy+j,21,2,'#68736a48')
  }
  for(const sx of [dx-28,dx+18]){
   pixPanel(sx,dy-24,10,48,'#6a7882',{mat:'metal',cut:2});furnitureRect(sx,dy-24,10,48)
   box(sx+2,dy-18,6,8,'#a84a36');box(sx+2,dy-6,6,24,'#21313c')
  }
  box(dx-18,dy-10,36,20,'#2a354044');box(dx-18,dy-2,36,4,'#d4a24688')
  label('0'+(i+1),dx,dy+48,16,'#c8c6a6','center')
  westDetectors.push({x:dx,y:dy,w:38,h:44,trippedAt:-99})
  if(i<3){westRope(lx+64,2082,lx+104,2082,2.6);furnitureRect(lx+64,2078,40,8)}
  westLamp(lx-8,1945,'#c6e6f5',175,'troffer');westLamp(lx-8,2255,'#c6e6f5',175,'troffer')
 }

 // 3. Fast Track Priority Wing (x = 7660..8065): VIP runner, e-gates, express scanners & priority lounge
 box(7665,1638,395,1045,'#19232f');box(7665,1638,4,1045,'#c89c4c');box(8056,1638,4,1045,'#c89c4c')
 for(let v=1715;v<2550;v+=120){
  pixPanel(7646,v,10,96,'#2b3742',{mat:'metal',cut:1,shadow:false});box(7649,v+4,4,88,'#4f8ba688')
  furnitureRect(7646,v,10,96)
 }
 westSign(7862,1656,'FAST TRACK',128)
 // Priority boarding pass optical e-gate turnstiles (wide clear walk gates at 7755, 7935)
 for(const ex of [7695,7845,7995]){
  pixPanel(ex,1790,18,56,'#2e3a44',{mat:'metal',cut:3});furnitureRect(ex,1790,18,56)
  box(ex+4,1796,10,12,'#50e6b4');box(ex+4,1824,10,14,'#d6a244')
 }
 for(const [gx,lbl] of [[7778,'F1'],[7928,'F2']]){
  box(gx-46,1815,92,6,'#50e6b42e');label(lbl,gx,1776,15,'#f0c464','center')
 }
 for(const [i,lx] of [7748,7932].entries()){
  const bx=lx-46,by=1972
  pixPanel(bx,by,46,232,'#46525e',{mat:'metal',cut:2})
  box(bx+4,by+4,38,224,'#16202a');box(bx+2,by+4,2,224,'#d4a246')
  pixPanel(bx-5,by+68,56,86,'#2f3e4c',{mat:'metal',cut:3});furnitureRect(bx-5,by+68,56,86)
  box(bx-4,by+70,54,4,'#d4a246');box(bx-4,by+146,54,4,'#d4a246')
  pixPanel(bx+3,by+84,40,50,'#172834',{mat:'metal',cut:2,shadow:false});box(bx+7,by+89,32,36,'#07202b')
  for(let k=0;k<6;k++)box(bx+10+k*5,by+93+(k*7)%12,3,14,k%2?'#66e0d2':'#f0b254')
  pixPanel(bx+5,by+8,36,28,'#263440',{mat:'metal',cut:2,shadow:false});box(bx+9,by+12,28,20,'#5298c4');furnitureRect(bx+5,by+8,36,28)
  searchable(bx,by,46,60,'Inspection tray','#4d616c');westBag(bx+10,by+192,i+4)

  const dx=lx+40,dy=2082
  for(const sx of [dx-28,dx+18]){
   pixPanel(sx,dy-24,10,48,'#566470',{mat:'metal',cut:2});box(sx+2,dy-24,6,2,'#d4a246');furnitureRect(sx,dy-24,10,48)
   box(sx+2,dy-18,6,8,'#d4a246');box(sx+2,dy-6,6,24,'#1c2e3b')
  }
  box(dx-18,dy-10,36,20,'#2a354044');box(dx-18,dy-2,36,4,'#d4a24688')
  label('F'+(i+1),dx,dy+48,16,'#f0c464','center')
  westDetectors.push({x:dx,y:dy,w:38,h:44,trippedAt:-99})
  westLamp(lx-4,1935,'#e6f4f8',185,'troffer');westLamp(lx-4,2300,'#e6f4f8',185,'troffer')
 }
 westPlanterBench(7865,2445,210)
 pixPanel(8015,2355,28,28,'#3a4d5c',{mat:'metal',cut:3});box(8022,2362,14,14,'#60d6f0');furnitureRect(8015,2355,28,28)

 // 4. South Repacking Benches & Secondary Inspection Booth (y = 2400..2680)
 drawLockerRow(6945,2630,4,28,34,'#4d616c');furnitureRect(6945,2630,112,34);searchable(6945,2630,112,34,'Locker','#4d616c')
 westDesk(6955,2440,'CONFISCATION')
 for(const bx of [7285,7475]){
  pixPanel(bx-58,2435,116,32,'#375974',{mat:'fabric',cut:3});furnitureRect(bx-58,2435,116,32)
  pixPanel(bx-46,2480,92,26,'#626c74',{mat:'metal',cut:2});furnitureRect(bx-46,2480,92,26)
 }
 pixPanel(7362,2530,28,28,'#364d42',{mat:'metal',cut:3});box(7367,2535,18,18,'#18221d');furnitureRect(7362,2530,28,28)
 searchable(7362,2530,28,28,'Bin','#364d42')
}
// Each pair shares a local frame for its treads, painted arrows and motion.
const westWalks=[
 [2611,4319,3511,3199,200],
 [4790,2860,6560,2860,32],[7120,2860,7810,2860,32],
 [8190,2860,9350,2860,32]
].map(([x,y,u,v,end])=>{
 const len=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x)
 return {x,y,end,len,a,tx:(u-x)/len,ty:(v-y)/len}
})
const westWalkSpeed=76
function westAlertAirport(){
 // Security metal detector breach alerts every living zombie in the entire airport.
 reportNoise(p,Infinity,true)
 for(const m of z){
  if(m.h<=0)continue
  m.hidden=false;m.hidePlan=null;m.scatter=false;m.warning=0;m.lift=0;m.hiddenSince=null
  m.goal={x:p.x,y:p.y};m.rethink=0;m.heardNow=time;m.rush=time+18
  m.alertRun=m.alertUntil=Math.max(m.alertUntil||0,time+35)
 }
}
function makeAirportSecurity(m){
 m.security=true
 m.h=Math.round(m.h*1.18);m.damage=Math.max(m.damage||10,12)
 Object.assign(design(m),{shirt:'#1b2c40',pants:'#121c28',hat:8})
 return m
}
function makeAirportBomber(m){
 // Westbridge-exclusive running Bomber Zombie: normal zombie health (52), runner gait/speed, C4/dynamite blinking suicide vest.
 m.bomber=true
 m.k=1
 m.s=speedFor(1)
 m.h=m.hMax=52
 m.damage=0
 m.priming=0
 Object.assign(design(m),{shirt:'#2c322b',pants:'#1d2328',hat:0,art:null})
 return m
}
function westDetonateBomber(m){
 if(m.exploded)return
 m.exploded=true
 m.h=0;kills++
 burst(m.x,m.y,'#8c1424',18)
 stain(m.x,m.y,0,18,12,true)
 for(let k=0;k<7;k++)piece(m.x,m.y,rnd(2*pi),85+rnd(145),k%2?'gib':'blood','#780f1c',2.4,m.look)
 explode({x:m.x,y:m.y,owner:m,playerDmg:40,blastBudget:{remaining:6}},120,85,true,true)
}
function westBomberTick(m,d,dt){
 if(m.exploded||m.rise>0||m.hidden)return false
 if(!m.priming&&d<66&&line(m,p,0)){
  m.priming=.28;m.nextBeep=0
  if(d<460)playFX('snap',.42,m,1.85)
 }
 if(m.priming>0){
  m.priming-=dt
  if((m.nextBeep-=dt)<=0){m.nextBeep=.08;if(d<460)playFX('snap',.32,m,2.05)}
  if(d<=40||m.priming<=0){westDetonateBomber(m);return true}
 }
 return false
}
function westSecurityDrop(m){
 if(!m.security||rnd(1)>=.10)return
 placePersistentLoot({type:'key',code:'STAFF',uses:1,x:m.x,y:m.y,angle:rnd(pi)})
}
function isWestStaffContainer(f){
 const x=f.x-westX,y=f.y-westY
 if(x>=4809&&x<=4956&&y>=809&&y<=1411)return true
 return westLocked(f)
}
function westStaffLoot(f){
 if(!f||!isWestStaffContainer(f)||rnd(1)>=.06)return
 const s=dropSpot()
 placePersistentLoot({type:'key',code:'STAFF',uses:5,master:true,x:s.x,y:s.y,angle:rnd(pi)-.5})
}
function westAutoDoors(dt){
 for(const g of doors){
  if(!g.auto)continue
  const nearP=!spectating()&&p.h>0&&Math.hypot(p.x-g.x,p.y-g.y)<108
  const nearZ=z.some(m=>m.h>0&&!m.hidden&&Math.hypot(m.x-g.x,m.y-g.y)<104)
  const hold=overlapsGate(g,p.x,p.y)||z.some(m=>m.h>0&&overlapsGate(g,m.x,m.y))
  if(nearP||nearZ||hold)g.autoHold=.75
  else g.autoHold=Math.max(0,(g.autoHold||0)-dt)
  const target=g.autoHold>0?1:0,prev=g.slide??0
  if(Math.abs(target-prev)>.001){
   const step=dt/.22
   g.slide=target>prev?Math.min(1,prev+step):Math.max(0,prev-step)
   if((prev<.08&&g.slide>=.08||prev>.92&&g.slide<=.92)&&dist(p,g)<420)playFX('step',.22,g,target?1.35:.95)
  }
  const closed=g.slide<.55?1:0
  if(g.h!==closed){g.h=closed;g.changed=time;lastShadow='';lampRevision++}
 }
}
function westUpdate(dt){
 westCountdown(dt)
 westAutoDoors(dt)
 westBaggageTick(dt)
 if(!terminalPower())return
 if(!p.vaulting&&!spectating()&&p.h>0){
  for(const d of westDetectors){
   if(Math.abs(p.x-westX-d.x)<d.w/2&&Math.abs(p.y-westY-d.y)<d.h/2&&time-(d.trippedAt??-99)>8){
    d.trippedAt=time
    playFX('siren',.55)
    say('METAL DETECTOR ALARM — ALL ZOMBIES ALERTED!')
    westAlertAirport()
   }
  }
 }
 if(!p.vaulting&&!spectating())westCarry(p,dt)
 for(const m of z)if(m.h>0&&!m.flight&&!m.hidden&&!m.climb)westCarry(m,dt)
 for(const list of [drops,floorGuns])for(const q of list)if(!(q.height>0)&&!q.pull)westCarry(q,dt)
}
function westCarry(q,dt){
 for(const {x,y,end,len,tx,ty} of westWalks){
  const u=q.x-westX-x,v=q.y-westY-y,s=u*tx+v*ty,h=v*tx-u*ty
  if(s<end||s>len-end||Math.abs(h)<4||Math.abs(h)>46)continue
  const delta=Math.sign(h)*Math.min(westWalkSpeed*dt,1+(h>0?len-end-s:s-end))
  if(q===p)move(delta*tx,delta*ty)
  else pushBody(q,delta*tx,delta*ty)
  return
 }
 // Carry player, zombies, and loot along Departures & Satellite Link travelators.
 const rx=q.x-westX,ry=q.y-westY
 if(westCatwalks.some(cw=>rx>=cw.x&&rx<=cw.x+cw.w&&ry>=cw.y&&ry<=cw.y+cw.h))return
 for(const ch of westChutes){
  if(rx>=ch.x&&rx<=ch.x+ch.w&&ry>=ch.y&&ry<=ch.y+ch.h){
   const sp=46*dt
   const dx=ch.dir==='E'?sp:ch.dir==='W'?-sp:0
   const dy=ch.dir==='S'?sp:ch.dir==='N'?-sp:0
   if(q===p)move(dx,dy);else if(q.h!==undefined)pushBody(q,dx,dy);else if(!highBlocked(q.x+dx,q.y+dy)){q.x+=dx;q.y+=dy}
   return
  }
 }
}
function westTravelators(dynamic){
 for(const {x,y,end,len,a,tx,ty} of westWalks){
  const L=len-2*end
  if(dynamic){
   const u=p.x-westX-x,v=p.y-westY-y
   if(Math.abs(v*tx-u*ty)>680*view()||Math.abs(u*tx+v*ty-len/2)>len/2+680*view())continue
  }
  rot(x+(dynamic?westX:0),y+(dynamic?westY:0),a,()=>{
   ctx.translate(end,0)
   if(!dynamic){
    box(-12,-50,L+24,100,'#14212a')
    for(const u of [-12,L]){
     box(u,-48,12,96,'#97a5aa')
     for(let j=-46;j<47;j+=3)box(u,j,12,1,'#384b56')
     box(u+4,-47,4,94,'#dbac43')
    }
   }
   for(const d of [-1,1]){
    const v=d*25
    if(!dynamic){
     box(0,v-20,L,40,'#283843')
     for(let j=-18;j<=18;j+=3)box(0,v+j,L,1,'#48565e')
     for(const side of [-19,18])box(0,v+side,L,1,'#e7bb54')
     continue
    }
    for(let i=(westMotor*westWalkSpeed*d%18+18)%18;i<L-1;i+=18){
     box(i,v-17,1,35,'#111f29');box(i+1,v-17,1,35,'#677781')
    }
    for(let i=36;i<L-25;i+=126)for(const k of [0,8]){
     const u=i+k*d
     poly([[u-5*d,v-8],[u+3*d,v],[u-5*d,v+8]],null,terminalPower()?'#91e8da':'#617077',2)
    }
   }
   if(!dynamic)for(const v of [-49,0,49]){
    box(-7,v-4,L+14,9,'#0f1a23');box(-5,v-3,L+10,5,'#678390')
    box(-5,v-3,L+10,1,'#c6e6ed')
    for(let j=0;j<L;j+=62){box(j,v-4,4,8,'#344552');box(j+5,v,19,1,'#c4f6ff')}
    for(const u of [0,L]){dot(u,v,6,'#263843');dot(u,v,3,'#b4c9ce')}
   }
  })
 }
}
function westBridge(offset,reach,empty=false){
 // Glazed telescoping tunnel, swivelling elbow and pleated cabin seal (or dead-end parked buffer).
 const top=100-reach
 box(offset-61,top,122,402-top,'#334754')
 for(let v=top;v<267;v+=24)box(offset-42,v,84,2,'#1e303c')
 for(const d of [-1,1])box(offset+d*53,top,2,270-top,'#d9b458')
 for(let v=130;v<195;v+=6){box(offset-60,v,120,4,'#53626a');box(offset-60,v,120,1,'#acb8ba')}
 box(190,275,offset-190,120,'#32424b')
 dot(offset,335,61,'#15232d');dot(offset,335,57,'#829299');dot(offset,335,53,'#354957')
 for(let j=0;j<16;j++)westRivet(offset+55*Math.cos(j*pi/8),335+55*Math.sin(j*pi/8))
 for(let u=198;u<offset-48;u+=8){
  box(u,278,6,114,'#43535c');box(u,278,2,114,'#68777b')
  for(let v of [278,376])box(u,v,6,16,'#14232e')
 }
 for(let v of [294,375])box(190,v,offset-190,2,'#daaf52')
 for(let j=-1;j<=1;j++)poly([[offset+j*16+4,326],[offset+j*16-4,335],[offset+j*16+4,344]],null,'#aae7df',3)
 if(empty){
  // Sealed parked jetbridge bumper & warning stencil at empty aircraft gate stand
  box(190,275,18,120,'#172028');box(194,280,10,110,'#2c3842')
  westStripe(192,284,14);westStripe(192,374,14)
  box(214,314,48,42,'#19222a');label('NO ACFT',238,339,9,'#e8b85a','center')
 }
}
function westGateSeats(x,y,n){
 const R=seeded(x+y),w=n*30
 furnitureRect(x,y,w,26)
 fragileProp(walls.at(-1),'steel')
 box(x-3,y+3,w+8,29,'#080e1680');box(x,y+8,w,6,'#99a2a1')
 for(let i=0;i<n;i++){
  const u=x+i*30
  pixPanel(u+1,y,28,26,'#233345',{mat:'metal',cut:3,shadow:false})
  pixPanel(u+4,y+4,22,18,'#39607a',{mat:'fabric',cut:2,shadow:false})
  box(u+4,y+2,22,6,'#4e7289');box(u+6,y+2,18,1,'#8aa0a5')
  box(u+4,y+9,22,2,'#142234');box(u+6,y+20,18,1,'#2b4457')
  for(let j of [1,26]){box(u+j,y+6,3,14,'#889396');box(u+j,y+20,3,2,'#313d44')}
  if(R()<.19){
   for(let j=0;j<12;j++)box(u+6+R()*12,y+5+R()*14,3,2,'#511b1bb6')
  }else if(R()<.12){
   box(u+10,y+9,12,10,'#cbbda7');box(u+11,y+11,10,3,'#576e80')
  }
 }
}
// All airport art is baked at gameplay resolution with the shared pixel primitives.
function westRivet(x,y){
 box(x-1,y-1,3,3,'#192433');box(x-1,y-1,2,2,'#91a1a9')
}
function westStripe(x,y,w){
 box(x,y,w,9,'#191f26')
 for(let i=0;i<w-12;i+=15)poly([[x+i,y+9],[x+i+6,y],[x+i+13,y],[x+i+7,y+9]],'#c69340')
}
function westOil(x,y,r,R){
 for(let i=0;i<15;i++){
  const u=x+(R()-.5)*r,v=y+(R()-.5)*r*.55
  oval(u,v,r*(.13+R()*.27),r*.15,'#07111b83',-.14,ctx)
  box(u-8,v-3,3+R()*20,1,'#84a8b42c')
 }
}
function westNacelle(x,y,w,mil=false){
 rot(x,y,0,()=>{
  const p=Math.round(w/2)
  oval(6,20,p+6,85,'#040a10ad',0,ctx)
  pixPanel(-p,-67,w,135,mil?'#465159':'#697985',{mat:'metal',cut:10})
  for(let i=-p+3;i<p-3;i++){
   const k=(i+p)/w
   box(i,-59,1,115,k<.15||k>.82?'#18253666':k<.34?(mil?'#9eb0ba2e':'#c3d6dd36'):'#0916291c')
  }
  for(const j of [-56,-31,35,48]){
   box(-p+2,j,w-4,3,'#1b2935');box(-p+2,j+3,w-4,1,mil?'#7c8a93':'#adb4b8')
   for(let i=-p+6;i<p-3;i+=8)box(i,j,1,1,'#95a0a8')
  }
  oval(0,-59,p-2,14,mil?'#738088':'#a4afb1',0,ctx);oval(0,-57,p-5,11,'#0b131e',0,ctx)
  if(mil){box(-p+3,-44,w-6,3,'#b64234');box(-p+3,-41,w-6,1,'#e2dfd2')}
  for(let i=-p+10;i<p-9;i+=5)box(i,-62,2,8,'#273640')
  box(-p+9,-18,8,31,'#202f3c');box(-p+10,-17,5,28,mil?'#5f6d75':'#8c9a9c')
  westStripe(-p+13,9,w-26)
 })
}
function westWings(x,y){
 const R=seeded(x+17)
 for(const d of [-1,1])rot(x,y,0,()=>{
  ctx.scale(d,1)
  const wing=[[156,315],[230,343],[655,653],[682,651],[684,698],[622,698],[355,605],[170,602]]
  poly(wing.map(([u,v])=>[u+12,v+35]),'#040a10ac','#03091166',18)
  westNacelle(350,433,96)
  poly(wing,'#677783','#101b24',7)
  ctx.save();ctx.clip()
  poly([[148,303],[685,669],[662,685],[188,387]],'#99a6ad')
  poly([[175,551],[384,571],[678,681],[680,716],[164,613]],'#425460')
  poly([[165,386],[273,421],[583,631],[374,557],[181,526]],'#586a76','#394956',2)
  for(let j=0;j<18;j++){
   let u=172+j*29,v=292+(u-160)*.71
   box(u,v,2,340,'#172b385e');box(u+2,v,1,340,'#b8c7c946')
   for(let k=0;k<24;k++)box(u+4,v+k*9,2,2,'#26354170')
  }
  for(let k=0;k<690;k++)box(170+R()*510,315+R()*390,1+R()*6,1+R()*2,k%3?'#25364344':'#bac6c950')
  for(let j=0;j<4;j++){
   let u=215+j*86,v=439+j*43
   pixPanel(u,v,37,27,'#697c84',{mat:'metal',shadow:false})
   for(let k=0;k<4;k++)westRivet(u+4+k*9,v+4)
  }
  westOil(277,502,55,R)
  ctx.restore()
  for(let i=0;i<3;i++){
   const u=260+110*i,v=559+Math.max(0,i*39-25)
   poly([[u-8,v],[u+7,v],[u+6,v+58],[u,v+77],[u-6,v+58]],'#586978','#2c3948',2)
   box(u-3,v,3,57,'#9ba7ac')
  }
  box(670,657,10,33,d>0?'#258675':'#9f3b36')
 })
}
function westPuddle(x,y,scale=1,ang=0,style=null){
 // Register real Blackwater water puddle site; converted into full depth/tile/rim puddles after floor & lights build.
 const s=style??(Math.abs(Math.round(x*3+y*7))%9)
 westPuddles.push({x,y,scale:clamp(scale,.65,1.45),ang,style:s})
}
function westPopulateBlackwaterPuddles(){
 puddles.length=0
 for(const q of westPuddles){
  const wx=q.x,wy=q.y
  if(inside(wx,wy)||shelter({x:wx,y:wy}))continue
  if(cars.some(c=>Math.abs(c.x-wx)<64&&Math.abs(c.y-wy)<48)||buses.some(b=>Math.abs(b.x-wx)<125&&Math.abs(b.y-wy)<55))continue
  const scale=q.scale||1,style=q.style,angle=q.ang||0,phase=((Math.abs(wx*13+wy*7))%628)/100
  const flip=(Math.round(wx+wy)&1)?1:-1
  let major=(36+((wx*17+wy*5)%34+34)%34)*scale,minor=(17+((wx*7+wy*11)%16+16)%16)*scale
  if(style===2||style===6){major=(26+((wx*13)%17+17)%17)*scale;minor=major*(.72+((wy%24)/100))}
  if(style===4||style===7){major=(54+((wx*19)%20+20)%20)*scale;minor=(11+((wy*5)%8+8)%8)*scale}
  const cs=Math.cos(angle),sn=Math.sin(angle)
  const w=Math.ceil(major*Math.abs(cs)+minor*Math.abs(sn))+3,h=Math.ceil(major*Math.abs(sn)+minor*Math.abs(cs))+3
  const fx=wx+OX,fy=wy+OY
  if(fx<w+4||fx>X-w-4||fy<h+4||fy>Y-h-4)continue
  // Never overlap walls, rooms, fences, or buildings — allow outdoor background tarmac & roads freely.
  if(walls.some(r=>wx+w>r.x-4&&wx-w<r.x+r.w+4&&wy+h>r.y-4&&wy-h<r.y+r.h+4))continue
  if(inside(wx-w,wy-h)||inside(wx+w,wy-h)||inside(wx-w,wy+h)||inside(wx+w,wy+h))continue
  const edge=new Path2D(),points=[]
  let count=0
  const ellipse=(u,v,a,b)=>u*u/(a*a)+v*v/(b*b)
  const depth=(u,v)=>{
   switch(style){
    case 0:return ellipse(u,v-.48*Math.sin(3.6*u),.92,.46+.11*Math.cos(6*u+phase))
    case 1:return ellipse(u,v-.82*u*u+.29,.93,.54)
    case 2:return ellipse(u,v,.84,.78)+.19*Math.sin(5*u+phase)*Math.cos(7*v)-.17*Math.cos(4*v+phase)
    case 3:return Math.min(ellipse(u+.4,v-.15,.53,.61),ellipse(u-.39,v+.26,.49,.65),ellipse(u,v,.55,.34))
    case 4:return Math.max((Math.abs(u)/.93)**5,(Math.abs(v+.17*Math.sin(6*u))/.67)**2)+.36*Math.sin(8*u+phase)
    case 5:return Math.min(ellipse(u+.17,v-.26*u,.77,.46),ellipse(u-.35,v+1.02*u-.04,.49,.34))
    case 6:return Math.max(ellipse(u,v,.88,.84),1.64-ellipse(u-.61,v+.4,.8,.68))
    case 7:return Math.min(ellipse(u,v+.33,.92,.39),ellipse(u+.16,v-.53,.55,.22),ellipse(u+.64,v,.2,.76))
    case 8:return ellipse(u,v+.23*Math.sin(5*u),.92,.49-.34*u)
    default:return Math.min(ellipse(u+.46,v-.35,.44,.44),ellipse(u-.42,v-.14,.47,.52),ellipse(u,v+.36,.47,.57))
   }
  }
  for(let j=-h;j<h;j++){
   let start=null
   for(let i=-w;i<=w;i++){
    const u=(cs*i+sn*j)/major,v=(-sn*i+cs*j)/minor*flip
    const noise=.105*Math.sin(i*.33+j*.14+phase)+.07*Math.cos(j*.58-i*.18)+.045*Math.sin(i*1.9+j*.83)
    const wet=i<w&&Math.abs(u)<1&&Math.abs(v)<1&&depth(u,v)+noise<1
    if(wet){
     if(start===null)start=i
     count++
     if((count%24)===0)points.push([i,j])
    }else if(start!==null){edge.rect(start,j,i-start,1);start=null}
   }
  }
  if(count<Math.round(340*scale*scale)||!points.length)continue
  const near=westExtLights.find(l=>dist(l,{x:wx,y:wy})<360)||{x:wx+18,y:wy-64,col:'#7ab4d4'}
  puddles.push({x:wx,y:wy,w,h,phase,edge,points,count,style,angle,tile:waterTile(w,h,near,wx,wy),l:near})
 }
}
function westWeatherRoad(x,y,len,w,vertical=false,R=seeded(x+y),taxiway=false){
 // Multi-layered weathered asphalt road/taxiway with patches, lane tire ruts, tar cracks & drains.
 rot(x,y,vertical?pi/2:0,()=>{
  box(0,0,len,w,taxiway?'#1a232b':'#1e2730')
  // Irregular resurfaced asphalt patches along the roadbed
  for(let u=0;u<len;u+=72){
   const segW=Math.min(72,len-u),h0=wallHash(Math.round(x+u),Math.round(y))
   if(h0<.45)box(u,2,segW,w-4,h0<.22?'#17202888':'#242e3888')
   if(h0>.76){
    const py=10+Math.floor(wallHash(u+9,y+3)*Math.max(12,w-48))
    box(u+4,py,Math.min(54,segW-6),18+Math.floor(h0*24),'#151d25aa')
   }
  }
  // Longitudinal worn dark tire tracks in both driving/taxi lanes
  const lanes=taxiway?[w*.34,w*.66]:[w*.24,w*.39,w*.61,w*.76]
  for(const ly of lanes){
   for(let u=0;u<len;u+=48){
    const d=Math.sin(u*.04+ly)*.8
    box(u,ly+d-2,44,4,'#11192044')
   }
  }
  // Subtle jagged tar-sealed frost/heat cracks & road surface grit
  for(let u=40;u<len-40;u+=135){
   if(wallHash(u+17,y)>.55)continue
   let cx=u,cy=16+wallHash(u,y+7)*(w-32)
   for(let s=0;s<6;s++){
    const nx=cx+6+R()*9,ny=clamp(cy+(R()-.5)*14,6,w-6)
    stroke(cx,cy,nx,ny,1,'#0c121888',ctx);cx=nx;cy=ny
   }
  }
  laneSurface(len,w,x*31+y*113,taxiway)
  // Storm drain catch-basin grates spaced naturally along road shoulders
  for(let u=140;u<len-80;u+=380){
   const gy=w-18
   box(u-2,gy-2,26,16,'#0d121880');box(u-1,gy-1,24,14,'#586065')
   box(u,gy,22,12,'#10171d');box(u+2,gy+2,18,8,'#263038')
   for(let gx=u+4;gx<u+19;gx+=3)box(gx,gy+2,1,8,'#0c1218')
  }
  for(let j=0;j<len*w/420;j++){
   box(Math.floor(R()*len),Math.floor(R()*w),1+Math.floor(R()*2),1,R()<.55?'#0e151c66':'#c4d0c21a')
  }
 })
}
function westGSELift(x,y,ang=0,open=false){
 // Full-size Airport Scissor-Lift Cargo / Catering Hi-Lift Truck (~144x54) in muted Blackwater tones.
 rot(x,y,ang,()=>{
  oval(3,5,78,32,'#04080f9e',0,ctx)
  for(const d of [-1,1])for(const wx of [-48,-24,38]){
   box(wx-11,d*26-5,22,10,'#090e12');box(wx-9,d*26-4,18,8,'#1c2228')
   for(let t=-7;t<9;t+=4)box(wx+t,d*26-4,2,8,'#0a0f14')
  }
  // Heavy chassis + low-profile cab with contoured tinted windshield, mirrors & grilles
  poly([[-72,-23],[-65,-26],[62,-26],[72,-18],[72,18],[62,26],[-65,26],[-72,23]],'#2f3840','#0b1016',2)
  poly([[20,-23],[60,-23],[70,-16],[70,16],[60,23],[20,23]],'#75694c','#141b22',1.5)
  poly([[41,-18],[54,-19],[63,-12],[63,12],[54,19],[41,18]],'#13212c')
  poly([[44,-16],[52,-17],[61,9],[61,15],[57,15]],'#7b9aa848')
  for(const d of [-1,1]){
   box(44,d*25-3,6,5,'#645b42');box(67,d*16-4,4,8,'#c8be96');box(-72,d*16-4,3,8,'#783630')
  }
  dot(32,0,3,'#9e733a')
  // Heavy hydraulic pantograph scissor truss + weathered aluminum cargo container
  for(const sy of [-20,16])box(-60,sy,72,4,'#1b2329')
  stroke(-56,-16,-6,16,3,'#5c6872',ctx);stroke(-56,16,-6,-16,3,'#5c6872',ctx)
  pixPanel(-68,-21,84,42,'#707a82',{mat:'metal',cut:3,shadow:false})
  for(let u=-58;u<=8;u+=10)box(u,-20,2,40,'#505a62')
  box(-65,-19,78,3,'#b6bec233');box(-65,-3,76,6,'#3a4650')
  for(let j=0;j<18;j++)box((j*37)%74-64,(j*19)%34-17,2,1,'#141c2255')
  if(open){
   pixPanel(16,-18,32,36,'#4d5760',{mat:'metal',cut:2,shadow:false})
   for(let gy=-14;gy<=14;gy+=5)box(19,gy,26,1,'#242e36')
   box(19,-18,26,3,'#887852');box(19,15,26,3,'#887852')
  }
 })
}
function westFuelTruck(x,y,ang=0){
 // Full-size Jet-A1 Aviation Fuel Bowser Tanker (~154x56) matching heavy truck scale & muted Blackwater palette.
 rot(x,y,ang,()=>{
  oval(3,5,83,33,'#04080f9e',0,ctx)
  for(const d of [-1,1])for(const wx of [-56,-26,44]){
   box(wx-11,d*27-5,22,10,'#090e12');box(wx-9,d*27-4,18,8,'#1c2228')
   for(let t=-7;t<9;t+=4)box(wx+t,d*27-4,2,8,'#0a0f14')
  }
  // Muted oxide-slate cab with beveled windshield, mirrors, radiator grille & steel bumper
  poly([[24,-23],[64,-23],[74,-15],[74,15],[64,23],[24,23]],'#593e3c','#0c1218',2)
  poly([[47,-18],[59,-19],[68,-12],[68,12],[59,19],[47,18]],'#13222e')
  poly([[49,-16],[57,-17],[66,9],[66,15],[62,15]],'#82a2b24a')
  box(73,-15,4,30,'#6e7880')
  for(let g=0;g<5;g++)box(67,-11+g*5,4,3,'#1a2228')
  for(const d of [-1,1]){box(49,d*25-3,6,5,'#593e3c');box(71,d*16-4,4,8,'#c6bc94')}
  // Weathered steel pressurized fuel tank + ribbed bulkheads + pump bay + muted JET-A1 stencil
  pixPanel(-76,-25,96,50,'#5d6770',{mat:'metal',cut:8,shadow:false})
  box(-72,-15,88,10,'#98a4ac2c');box(-72,10,88,9,'#18212948')
  for(const sx of [-58,-34,-10,12]){
   box(sx,-24,4,48,'#27313a');dot(sx-10,0,5,'#3d4852');dot(sx-10,0,2.5,'#1d252c')
  }
  for(let j=0;j<24;j++)box((j*43)%86-70,(j*23)%42-21,2,1,'#10171d55')
  box(-70,-8,82,16,'#7d6e47');box(-48,-5,42,10,'#6c3935')
  label('JET-A1',-27,3,8.5,'#d4d0c4','center')
  box(-77,-19,5,38,'#242e36');box(-78,-15,3,8,'#7d3832');box(-78,7,3,8,'#7d3832')
 })
}
function westFollowMe(x,y,ang=0){
 // Full-size Airport Follow-Me Utility Wagon (Blackwater motorPaint chassis in muted mustard-ochre + ops checker + lightbar).
 rot(x,y,ang,()=>{
  motorPaint({model:2,color:'#7e6e40',wreck:false,hp:640,looted:false,ox:Math.round(x),oy:Math.round(y)},true)
  // Muted checkered airport ops hood & roof markings
  for(let r=0;r<3;r++)for(let c0=0;c0<4;c0++){
   box(27+r*6,-10+c0*5,6,5,(r+c0)&1?'#182028':'#a69760')
  }
  for(let r=0;r<4;r++)for(let c0=0;c0<4;c0++){
   box(-30+r*6,-10+c0*5,6,5,(r+c0)&1?'#182028':'#a69760')
  }
  // Low-glare roof strobe bar
  box(-5,-14,6,28,'#1b242c');box(-4,-12,4,9,'#ad7738');box(-4,3,4,9,'#4b8ea8');box(-4,-3,4,6,'#aebcc2')
 })
}
function westApron(occupied=true,military=false){
 const R=seeded(901)
 // Seamless stand bay overlay directly onto the global 96px airport concrete slab grid (no hard outer box seams!)
 for(let x of [0]){
  ctx.save()
  ctx.beginPath();ctx.roundRect(x-640,48,1280,1260,96)
  ctx.strokeStyle=military?'#c2984288':'#a6884877';ctx.lineWidth=3;ctx.stroke()
  // Dashed Red & White Equipment Restraint Line (ERL) boundary inside stand perimeter
  ctx.setLineDash([18,12]);ctx.beginPath();ctx.roundRect(x-520,74,1040,1190,68)
  ctx.strokeStyle=military?'#d1943c66':'#b8453a66';ctx.lineWidth=2.5;ctx.stroke()
  ctx.restore()
  // Rubber crescents where the tow tractor turns out of each stand.
  ctx.save()
  for(const sign of [-1,1]){
   const x=sign*391
   for(const r of [95,128]){
    ctx.beginPath();ctx.arc(x,174,r,sign<0?-pi/2:pi,sign<0?0:pi*1.5)
    ctx.lineWidth=8;ctx.strokeStyle='#060e1635';ctx.stroke()
    ctx.lineWidth=2;ctx.strokeStyle='#070e173c';ctx.stroke()
   }
   // Drain channel parallel to the service lane, broken into replaceable panels.
   for(let u=0;u<6;u++){
    const hx=x-96+32*u
    box(hx,18,31,9,'#121920');box(hx,18,31,1,'#51595a')
    for(let k=2;k<30;k+=3)box(hx+k,20,1,6,'#404749')
   }
  }
  ctx.restore()
  // Nose-wheel lead-in guideline & aircraft stop marks
  box(x-3,60,6,1200,'#c69e4666')
  for(const [vy,t] of [[104,'NARROW'],[142,'777'],[176,'HEAVY']])box(x-36,vy,72,3,'#c69e4688')
  for(let d of [-1,1]){
   for(let j=0;j<11;j++)box(x+d*554,84+j*110,4,55,'#8a8d8244')
   if(military){
    // Tactical airlift stand ground equipment: olive munitions dollies, cargo hi-lift & fuel bowser
    for(let j=0;j<3;j++){
     const u=x+d*(268+j*72),v=182+j*8
     rot(u,v,d*.1,()=>{
      box(-24,-16,52,36,'#070c13');counter(-22,-15,44,30,'#46523b')
      for(let k=0;k<2;k++)counter(-17+k*18,-11,15,22,'#5e6945')
      box(22,-2,18,4,'#78826a')
     })
    }
    if(d<0)westFuelTruck(x-385,990,1.25)
    else westGSELift(x+295,975,-1.45,true)
    for(let i=0;i<3;i++)trafficCone(x+d*(248+i*34),1125+i*6)
    westStripe(x+d*240-44,1225,88)
   }else{
    for(let j=0;j<5;j++){
     const u=x+d*(264+j*69),v=196+j*4
     rot(u,v,.14,()=>{
      box(-26,-18,57,41,'#070c13');counter(-24,-17,48,34,'#4d5a63')
      for(let a of [-21,16])for(let b of [-20,15])box(a,b,8,6,'#0d131b')
      for(let k=0;k<3;k++)counter(-19+k*13,-12,12,24,['#543d38','#31424d','#6e5c42'][k])
      box(24,-2,20,4,'#5c6970')
     })
    }
    if(occupied){
     if(d<0){westGSELift(x-260,285,-pi/2+.12,true);westFuelTruck(x-425,975,.28)}
     else westGSELift(x+265,965,pi/2-.14,true)
    }
    for(let i=0;i<4;i++)trafficCone(x+d*(251+i*30),825+i*8)
    if(occupied){
     rot(x+d*292,884,d*.38,()=>{
      box(-79,-32,164,73,'#090e18aa');counter(-80,-31,160,62,'#4c565e')
      for(let k=-75;k<74;k+=8){box(k,-24,6,48,'#788288');box(k,-24,2,48,'#252e3a')}
      for(let s of [-1,1])box(-79,s*27,158,3,'#8e7848')
     })
    }
   }
  }
  if(occupied&&!military)westHullArt()
 }
}
function westHullArt(){
 const x=0
 westWings(x,100)
  // The nose and pressure shell extend beyond the walkable cabin.
  for(let d of [-1,1])rot(x,0,0,()=>{
   ctx.scale(d,1)
   for(let v=8;v<1600;v++){
    let w=Math.min(220,Math.round(211*Math.sqrt(1-Math.pow(Math.max(0,1-(v-8)/255),2))))
    if(v>1080)w-=Math.floor((v-1080)*.38)
    box(0,v,w,1,'#899aa5');box(w-16,v,16,1,'#586a78');box(w-6,v,6,1,'#2c3c48')
   }
   for(let v=260;v<1150;v+=42){
    box(186,v,27,2,'#3d515f');westRivet(205,v+5)
   }
   for(let i=0;i<3;i++){
    ctx.beginPath();ctx.ellipse(0,112,105+i*2,83+i*2,0,pi,2*pi)
    ctx.lineWidth=1;ctx.strokeStyle=i===1?'#bac7cd':'#536975';ctx.stroke()
   }
   for(let k=0;k<7;k++)westRivet(12+k*14,52+k*k*.9)
   poly([[89,1290],[443,1484],[452,1516],[380,1519],[69,1436]],'#798c99','#172832',5)
   poly([[107,1305],[439,1487],[443,1495],[115,1329]],'#becbd0')
   poly([[99,1405],[407,1503],[381,1515],[88,1430]],'#465d6e','#243948',2)
   for(let j=0;j<5;j++)stroke(139+j*52,1420+j*16,132+j*52,1445+j*14,2,'#293e4e',ctx)
   poly([[0,1190],[27,1280],[43,1550],[17,1600],[0,1600]],'#526b7c','#334652',2)
   poly([[0,1210],[10,1284],[15,1600],[3,1650],[0,1650]],'#b3c4ca','#213542',2)
   box(2,1550,10,40,'#ba7238')
  })
}
function westFlightSeat(u,v,tone,damage){
 box(u-13,v-12,27,30,'#090e16b0')
 pixPanel(u-12,v-12,24,25,tone,{mat:'fabric',cut:3,shadow:false})
 box(u-9,v-8,18,12,'#17263e');box(u-8,v-8,15,10,'#394d69')
 for(let d of [-1,1]){
  box(u+d*11-1,v-8,3,16,'#101a25');box(u+d*11-1,v-7,2,13,'#83909a')
  box(u+d*7,v-8,1,9,'#68839c')
 }
 pixPanel(u-10,v+2,20,11,tone,{mat:'fabric',cut:2,shadow:false})
 box(u-6,v+3,12,4,damage?'#60201e':'#9fa8ae')
 if(damage)for(let k=0;k<9;k++)box(u-5+k,v-7+(k*7)%12,3,3,'#481112ce')
}
function westFlightDeck(x,y,military=false){
 const R=seeded(737)
 rot(x,y,0,()=>{
  // Tapered flight-deck cockpit floor contoured strictly inside the fuselage nose curve (no square corners poking out).
  poly([[-92,8],[92,8],[138,42],[170,96],[176,150],[-176,150],[-170,96],[-138,42]],military?'#242f33':'#273542')
  for(const d of [-1,1])rot(0,0,0,()=>{
   ctx.scale(d,1)
   poly([[0,10],[88,10],[126,38],[156,88],[168,148],[132,148],[118,92],[88,52],[0,36]],military?'#3b4648':'#495a64','#14212c',2)
   poly([[2,12],[69,14],[110,33],[138,72],[97,50],[65,36],[2,31]],'#0d1c29',military?'#687c78':'#8298a2',2.5)
   poly([[7,16],[62,19],[72,30],[9,25]],military?'#2c5f4e':'#456878')
   poly([[70,19],[104,36],[122,57],[81,35]],military?'#224c44':'#325267')
   for(let j=0;j<2;j++)rot(14+j*38,43+j*5,.08+j*.14,()=>{
    pixPanel(-9,-6,38,30,'#1b252e',{mat:'metal'})
    box(-5,-3,29,20,'#050f16')
    if(j){
     for(let k=1;k<4;k++){ctx.beginPath();ctx.arc(9,14,5*k,pi*1.15,pi*1.85);ctx.strokeStyle=military?'#5ce69a':'#48a778';ctx.lineWidth=1;ctx.stroke()}
     stroke(9,14,15,1,1,military?'#9bffc8':'#ef76cd',ctx)
    }else{
     box(-3,0,25,7,military?'#2d6e54':'#3583bb');box(-3,7,25,7,military?'#544028':'#955c32')
     box(4,6,11,1,'#fff5cb');box(9,3,1,8,'#ffffff')
    }
    for(let k=0;k<7;k++)box(-4+k*4,19,2,2,k===2?'#e5aa45':'#9dc4bb')
   })
   for(let j=0;j<42;j++)box(98+j%5*4,80+Math.floor(j/5)*6,3,3,R()<.22?'#ecc063':'#84999c')
   box(52,74,5,12,'#10191f');box(44,73,21,4,'#10191f')
   for(let u of [44,62])box(u,69,4,6,'#121a20')
   pixPanel(36,88,37,38,military?'#454f3c':'#505e65',{cut:6,mat:'fabric'})
   box(40,94,29,23,military?'#2c3627':'#38444c');box(40,113,29,9,military?'#5c6852':'#687985')
   for(let u of [32,73])box(u,92,5,25,'#16232a')
  })
  pixPanel(-13,65,26,42,'#26313a',{mat:'metal'})
  for(let d of [-1,1]){
   box(d*5-2,72,4,20,'#0d151c');box(d*5-4,76,8,7,'#bdc7bf')
   for(let j=0;j<3;j++)box(d*5-2,95+j*4,4,2,j===1?'#de9847':'#7ea19e')
  }
 })
 for(let d of [-1,1]){
  furnitureRect(x+(d<0?-118:0),y+16,118,50)
  furnitureRect(x+d*54-19,y+88,38,38)
 }
 furnitureRect(x-13,y+66,26,41)
}
function westPlane(x,y,military){
 const R=seeded(x)
 westFlightDeck(x,y,military)
 if(military)return westTransport(x,y)
 for(let d of [-1,1]){
  const u=x+d*171
  box(u-9,y+166,18,912,'#6a7881')
  for(let i=0;i<31;i++){
   let v=y+176+i*29
   if(d===1&&i<5)continue
   box(u-8,v,16,1,'#374650')
   pixPanel(u-6,v+4,12,19,'#85939d',{cut:3,shadow:false})
   box(u-4,v+7,8,13,'#101f2e');box(u-3,v+8,3,10,'#406078')
  }
  const a=x+d*80
  box(a-23,y+167,46,840,'#242d39')
  surfaceFinish(a-23,y+167,46,840,'carpet',16)
  for(let s of [-1,1]){
   box(a+s*20,y+167,2,840,'#a9936377')
   for(let v=177;v<996;v+=23)box(a+s*18,y+v,2,4,'#94cdce')
  }
  // Reclining premium seats in individual partitioned shells.
  for(let j=1;j<2;j++)for(let k of [0,1]){
   if(d>0&&k)continue
   const px=x+d*(k?131:32),py=y+201+61*j
   furnitureRect(px-26,py,52,49)
   pixPanel(px-26,py,52,49,'#88765d',{cut:5,mat:'metal'})
   box(px-22,py+4,44,42,'#403932')
   stampProp(armchairSprite('#795141'),px,py+30,pi+d*.19)
   box(px-10,py+6,20,8,'#172733');box(px-8,py+7,16,3,'#51808b')
   box(px+15*d-3,py+15,7,20,'#bea77b')
   if(k)searchable(px-26,py,52,49,'Seat pocket','#785441')
  }
  const gal=x+(d<0?-160:97)
  furnitureRect(gal,y+344,63,46);counter(gal,y+344,63,46,'#89949a')
  searchable(gal,y+344,63,46,'Galley','#677585')
  for(let i=0;i<3;i++){
   const a=gal+3+i*20
   pixPanel(a,y+346,18,32,'#53616a',{mat:'metal'})
   box(a+2,y+349,14,10,'#18252e');box(a+4,y+351,10,2,'#6396a4')
   for(let j=0;j<4;j++)box(a+3+j*4,y+362,2,3,j%2?'#c29653':'#81cf9f')
  }
  westStripe(gal,y+380,62)
  for(let v of [321,664,1018]){
   box(u-10,y+v-12,20,25,'#202b33');box(u-7,y+v-9,14,18,'#c28442')
   box(u-5,y+v-7,10,14,'#41291f')
   lamp(u,y+v,'#f39b52',78);lights.at(-1).bank=true
  }
  const rear=x+(d<0?-159:74)
  counter(rear,y+1028,85,44,'#808d92');furnitureRect(rear,y+1028,85,44)
  drawLockerRow(rear+3,y+1031,3,26,36,'#717f85')
  searchable(rear,y+1028,85,44,'Crew locker','#717f85')
 }
 for(let j=0;j<12;j++){
  const v=y+420+j*48
  if(j===5){
   for(let d of [-1,1])rot(x+125*d,v,ctx.getTransform().a<0?pi:0,()=>label('EXIT',0,5,12,'#fff0be','center'))
   continue
  }
  for(let [u,n] of [[-158,2],[-56,4],[102,2]]){
   furnitureRect(x+u,v-12,n*28,26)
   for(let k=0;k<n;k++)westFlightSeat(x+u+14+k*28,v,j%3?'#38516d':'#3e5269',R()<.08)
  }
  for(let d of [-1,1])rot(x+d*80,v,ctx.getTransform().a<0?pi:0,()=>label(String(12+j),0,4,10,'#96a5a9','center'))
  if(R()<.4)westBag(x-40,v+16,j)
 }
 for(let i=0;i<42;i++){
  const u=x+Math.round(R()*300)-150,v=y+322+Math.round(R()*85)
  box(u,v,2+R()*6,2,['#774638','#b8b7a6','#c69d55'][i%3])
 }
}
const westHull=document.createElement('canvas')
function westCargoArt(){
 // Signature C-17 Globemaster III Military Heavy Airlifter: high swept wings, 4 turbofans, gunship grey livery, lowered rear ramp & tall T-tail.
 const R=seeded(417)
 for(const d of [-1,1])rot(0,100,0,()=>{
  ctx.scale(d,1)
  const wing=[[142,276],[238,292],[664,578],[682,584],[684,642],[648,642],[632,616],[340,548],[172,544]]
  poly(wing.map(([u,v])=>[u+10,v+34]),'#040a10ac','#03091166',18)
  westNacelle(308,336,76,true)
  westNacelle(472,442,72,true)
  poly(wing,'#4e5b64','#101a22',6)
  ctx.save();ctx.clip()
  poly([[138,266],[678,582],[660,598],[176,320]],'#6e7b84')
  poly([[140,268],[678,582],[670,588],[150,285]],'#2a343b')
  poly([[170,502],[360,518],[674,622],[676,656],[164,552]],'#37434b')
  poly([[196,356],[262,382],[565,574],[350,505],[196,496]],'#404b53','#2b353c',2)
  for(let j=0;j<16;j++){
   const u=185+j*29,v=264+(u-160)*.67
   box(u,v,2,320,'#17232c5e');box(u+2,v,1,320,'#8d9ca640')
  }
  for(let k=0;k<520;k++)box(170+R()*500,280+R()*350,1+R()*6,1+R()*2,k%3?'#232f3744':'#909da444')
  westOil(295,470,48,R);westOil(475,548,42,R)
  poly([[652,580],[682,584],[684,640],[656,638]],'#364149')
  box(669,592,10,32,d>0?'#258675':'#9f3b36')
  box(492,538,84,9,'#cad2d6');box(496,541,76,3,'#3c474f')
  dot(534,542,20,'#cad2d6');dot(534,542,15,'#3c474f')
  ctx.restore()
  for(let i=0;i<4;i++){
   const u=225+96*i,v=526+Math.max(0,(i-1)*24)
   poly([[u-7,v],[u+7,v],[u+6,v+48],[u,v+66],[u-6,v+48]],'#434f58','#1e2830',2)
   box(u-2,v,2,46,'#7d8a92')
  }
 })
 for(const d of [-1,1])rot(0,0,0,()=>{
  ctx.scale(d,1)
  for(let v=12;v<1560;v++){
   let w=Math.min(208,Math.round(202*Math.sqrt(1-Math.pow(Math.max(0,1-(v-12)/200),2))))
   if(v>1140)w=Math.max(12,Math.round(w-(v-1140)*.48))
   box(0,v,w,1,'#57646d');box(w-18,v,18,1,'#3e4952');box(w-6,v,6,1,'#212b32')
  }
  for(let v=12;v<44;v++){
   const rw=Math.round(202*Math.sqrt(1-Math.pow(Math.max(0,1-(v-12)/200),2)))
   box(0,v,rw,1,'#222a30')
  }
  box(0,152,24,38,'#2c363e');box(0,156,18,28,'#4e5d66');box(4,162,10,16,'#d1a64a')
  for(let v=240;v<1160;v+=44){box(176,v,28,2,'#2a353e');westRivet(194,v+5)}
  box(0,1184,116,172,'#192128')
  box(0,1188,108,160,'#3b464e')
  for(let rv=1194;rv<1344;rv+=10){
   box(0,rv,104,5,'#4c5861');box(0,rv+5,104,2,'#222b32')
  }
  box(96,1188,10,160,'#222a30')
  for(let hy=1192;hy<1342;hy+=14)box(98,hy,6,7,'#d4a644')
  poly([[112,1140],[178,1140],[148,1310],[112,1300]],'#48555e','#1e2830',2)
  poly([[0,1360],[34,1420],[52,1630],[18,1675],[0,1675]],'#3e4952','#1a242c',3)
  poly([[18,1485],[302,1586],[308,1655],[212,1655],[20,1605]],'#525f68','#17222b',4)
  poly([[20,1485],[304,1586],[296,1600],[22,1510]],'#28323a')
  poly([[20,1584],[284,1632],[298,1652],[22,1606]],'#36424b')
  for(let j=0;j<5;j++)stroke(45+j*46,1562+j*14,40+j*46,1610+j*11,2,'#222c34',ctx)
  poly([[0,1380],[14,1430],[18,1665],[4,1688],[0,1688]],'#707d86','#1e2932',2)
  box(2,1652,10,24,'#c95a38')
 })
 label('W-04  ·  AMC',0,82,20,'#d4d9c8','center')
 box(-60,1148,120,6,'#d1a644')
}
function westLoadRamp(){
 const previous=ctx
 westHull.width=1370;westHull.height=1750
 ctx=westHull.getContext('2d')
 try{ctx.translate(685,0);westHullArt()}finally{ctx=previous}
 westOlive.width=1370;westOlive.height=1750
 ctx=westOlive.getContext('2d')
 try{ctx.translate(685,0);westCargoArt()}finally{ctx=previous}
}
const westArrivalsWins=[[5624,800],[6180,700],[6380,700],[6620,700],[6820,700],[7376,800]]
const westGlazing=[
 ...westArrivalsWins.map(([wx,wy])=>['Arrivals',wx-48,wy,wx+48,wy]),
 ['ATC',8365,482,8365,578],['ATC',8532,315,8628,315],['ATC',8795,482,8795,578],
 ['Rotunda',2638,4700,2638,4800]
]
function westWindowSlot(x,y,v,outer=true){
 doors.push({x,y,a:v?pi/2:0,v,span:48,outer,window:true,glass:true,h:0,paneHP:120})
 rot(x,y,v?pi/2:0,()=>{
  box(-49,-8,98,16,'#18222a')
  for(const j of [-8,6]){box(-49,j,98,2,'#6b7a82');box(-48,j,96,1,'#9aa8ad')}
  for(const j of [-49,45])box(j,-9,4,18,'#262e34')
 })
}
function westAngledWall(x1,y1,x2,y2,thick=18,glazed=false,join1=null,join2=null){
 const len=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/len,uy=(y2-y1)/len,nx=-uy,ny=ux,half=thick/2
 const j1=join1||[ux,uy],j2=join2||[ux,uy]
 function miterPts(vx,vy,ax,ay,bx,by,h=half){
  const na=[-ay,ax],nb=[-by,bx],mx=na[0]+nb[0],my=na[1]+nb[1],ml=Math.hypot(mx,my)||1
  const tx=mx/ml,ty=my/ml,denom=tx*na[0]+ty*na[1],s=Math.abs(denom)>.25?clamp(h/denom,-h*2.4,h*2.4):h
  return [[vx+tx*s,vy+ty*s],[vx-tx*s,vy-ty*s]]
 }
 const [o1,i1]=miterPts(x1,y1,j1[0],j1[1],ux,uy,half)
 const [o2,i2]=miterPts(x2,y2,ux,uy,j2[0],j2[1],half)
 function concQuad(p1,p2,m1,m2,pushRoof=true){
  const [oa,ia]=m1,[ob,ib]=m2
  if(pushRoof)roofs.push([oa,ob,ib,ia])
  const d1=Math.hypot(oa[0]-ia[0],oa[1]-ia[1])||thick,d2=Math.hypot(ob[0]-ib[0],ob[1]-ib[1])||thick
  const lerp2=(A,B,f)=>[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]
  const sh=[[oa[0]+3,oa[1]+4],[ob[0]+3,ob[1]+4],[ib[0]+3,ib[1]+4],[ia[0]+3,ia[1]+4]]
  poly(sh,'#0209137a')
  poly([oa,ob,ib,ia],'#090f15')
  poly([lerp2(oa,ia,2/d1),lerp2(ob,ib,2/d2),lerp2(ib,ob,2/d2),lerp2(ia,oa,2/d1)],'#434950')
  poly([lerp2(oa,ia,2/d1),lerp2(ob,ib,2/d2),lerp2(ob,ib,4/d2),lerp2(oa,ia,4/d1)],'#68717a')
  poly([lerp2(ia,oa,4/d1),lerp2(ib,ob,4/d2),lerp2(ib,ob,2/d2),lerp2(ia,oa,2/d1)],'#262b31')
 }
 if(!glazed){
  concQuad([x1,y1],[x2,y2],[o1,i1],[o2,i2],true)
  // Fill corner cap core cleanly into adjacent horizontal/vertical wall bodies so there is no notch or black seam
  dot(x1,y1,half-2.5,'#434950');dot(x2,y2,half-2.5,'#434950')
  return
 }
 // Slanted architectural curtain-wall window: mitered concrete corner piers + intermediate columns + real breakable/vaultable windows!
 const endPad=Math.min(12,Math.floor(len*.12)),innerLen=len-endPad*2
 if(innerLen<32){concQuad([x1,y1],[x2,y2],[o1,i1],[o2,i2],true);return}
 const bays=len>900?Math.round(innerLen/106):len>240?5:2,colW=10
 const bayLen=(innerLen-colW*(bays-1))/bays
 const pt=d=>[x1+ux*d,y1+uy*d]
 const band=(d,h=half)=>[[pt(d)[0]+nx*h,pt(d)[1]+ny*h],[pt(d)[0]-nx*h,pt(d)[1]-ny*h]]
 concQuad([x1,y1],pt(endPad),[o1,i1],band(endPad),true)
 concQuad(pt(len-endPad),[x2,y2],band(len-endPad),[o2,i2],true)
 dot(x1,y1,half-2.5,'#434950');dot(x2,y2,half-2.5,'#434950')
 const ang=Math.atan2(uy,ux)
 for(let b=0;b<bays;b++){
  const d0=endPad+b*(bayLen+colW),d1=d0+bayLen,mid=pt((d0+d1)/2)
  doors.push({x:mid[0],y:mid[1],a:ang,v:false,angled:true,span:bayLen/2,outer:true,window:true,glass:true,h:0,paneHP:120})
  rot(mid[0],mid[1],ang,()=>{
   const hs=bayLen/2
   box(-hs-1,-8,bayLen+2,16,'#18222a')
   for(const j of [-8,6]){box(-hs-1,j,bayLen+2,2,'#6b7a82');box(-hs,j,bayLen,1,'#9aa8ad')}
   for(const j of [-hs-1,hs-3])box(j,-9,4,18,'#262e34')
  })
  if(b<bays-1)concQuad(pt(d1),pt(d1+colW),band(d1),band(d1+colW),true)
 }
}
function westArrivalsNorthShell(){
 // Continuous NW concrete outer wall along Cafe + Arrivals (4800..5800 at y=800) + protruding slated canopy bay (y=700, 5940..7060) + NE diagonal facade.
 for(const [a,b,y] of [[4800,5576,800],[5672,5800,800],[5940,5992,700],[6088,6132,700],[6228,6332,700],[6428,6572,700],[6668,6772,700],[6868,6912,700],[7008,7060,700],[7200,7328,800],[7424,7500,800]]){
  wall(a,y-9,b-a,18)
 }
 for(const [wx,wy] of westArrivalsWins)westWindowSlot(wx,wy,false,true)
 for(const dx of [6040,6960]){
  doors.push({x:dx,y:700,a:0,v:false,outer:true,auto:true,seeThrough:true,metal:true,wood:false,h:1,slide:0,autoHold:0})
  westSteelJambs(dx,700,0)
 }
 westAngledWall(5800,800,5940,700,18,true,[1,0],[1,0])
 westAngledWall(7060,700,7200,800,18,true,[1,0],[1,0])
 westAngledWall(7500,800,8100,1000,18,true,[1,0],[0,1])
}
function westATCShell(){
 // Staff Passage north wall with unlocked stairwell door at (8580,1000) & 45° NE terminal chamfer (9690,1000)->(9830,1140)
 westPartition(8245,1000,1445,false,8580-8245,true)
 const stepDoor=doors.at(-1)
 Object.assign(stepDoor,{outer:true,metal:true,wood:true,leaf:gateMax(stepDoor),h:gateMax(stepDoor),cell:false,staffDoor:false})
 westAngledWall(9690,1000,9830,1140,18,false,[1,0],[0,1])
 // East fence down to (9830,1140) sealing the outdoor tarmac yard perimeter cleanly
 westFence(9830,1000,140,true,{x:9100})
 // Octagonal freestanding ATC Radar Tower (8365..8795, y = 315..745): panoramic N/W/E + NW/NE slanted windows, S keycard entrance & armored SW/SE bulkheads
 westPartition(8491,745,178,false,89,true)
 Object.assign(doors.at(-1),{cell:true,metal:true,code:'STAFF',staffDoor:true,wood:false,leaf:0,h:1})
 for(const [x,y,v] of [[8365,530,true],[8580,315,false],[8795,530,true]]){
  const a=v?y-89:x-89,b=v?y+89:x+89,c0=v?y:x
  if(v){wall(x-9,a,18,c0-48-a);wall(x-9,c0+48,18,b-c0-48)}
  else{wall(a,y-9,c0-48-a,18);wall(c0+48,y-9,b-c0-48,18)}
  westWindowSlot(x,y,v,true)
 }
 westAngledWall(8365,441,8491,315,18,true,[0,-1],[1,0])
 westAngledWall(8669,315,8795,441,18,true,[1,0],[0,1])
 westAngledWall(8795,619,8669,745,18,false,[0,1],[-1,0])
 westAngledWall(8365,619,8491,745,18,false,[0,1],[1,0])
}
function westBaggageSecurityWall(){
 // Baggage <-> Unified Security dividing wall (x = 6900, y = 1620..2720) with 2 keycard steel doors & 2 Conveyor Transfer Portals.
 const piers=[[1620,1757],[1853,1960],[2030,2210],[2280,2497],[2593,2720]]
 for(const [a,b] of piers)wall(6891,a,18,b-a)
 for(const dy of [1805,2545]){
  doors.push({x:6900,y:dy,a:pi/2,v:true,outer:false,cell:true,metal:true,code:'STAFF',staffDoor:true,wood:false,leaf:0,h:1})
  westSteelJambs(6900,dy,pi/2)
 }
 for(const cy of [1995,2245]){
  furnitureRect(6891,cy-35,18,70)
  box(6888,cy-39,24,78,'#161c22');box(6890,cy-35,20,70,'#262e36')
  for(let v=cy-33;v<cy+34;v+=6)box(6892,v,16,3,'#0d1217')
  westStripe(6887,cy-39,26);westStripe(6887,cy+33,26)
  // Glowing red security transfer wall beacons on both sides of each conveyor portal
  for(const sx of [6886,6914]){westLamp(sx,cy-28,'#ff3828',88,'flare');westLamp(sx,cy+28,'#ff3828',88,'flare')}
 }
}
function westArrivalsBaggageWall(){
 // Arrivals <-> Baggage wall (y = 1620, x = 4800..6900) with 1 keycard staff door (6375) + 2 Baggage Chute Portals (5765, 6565).
 const piers=[[4800,5730],[5800,6327],[6423,6530],[6600,6900]]
 for(const [a,b] of piers)wall(a,1611,b-a,18)
 doors.push({x:6375,y:1620,a:0,v:false,outer:false,cell:true,metal:true,code:'STAFF',staffDoor:true,wood:false,leaf:0,h:1})
 westSteelJambs(6375,1620,0)
 for(const cx of [5765,6565]){
  // Hazard-framed rubber curtain conveyor portal built directly through the dividing wall.
  furnitureRect(cx-35,1611,70,18)
  box(cx-39,1608,78,24,'#161c22');box(cx-35,1610,70,20,'#262e36')
  for(let u=cx-33;u<cx+34;u+=6)box(u,1612,3,16,'#0d1217')
  westStripe(cx-37,1607,74);westStripe(cx-37,1625,74)
  dot(cx-31,1608,2.5,'#5be896');dot(cx+31,1608,2.5,'#5be896')
 }
}
const westChutes=[]
function westCafeWalls(){
 // Enclosed West Arrivals Skybrew Café (x = 4800..5260, y = 800..1420) with real storefront window + 2 see-through glass entrances.
 wall(5251,809,18,133)
 westWindowSlot(5260,990,true,false) // Smashable/vaultable/barricadable Café storefront window
 wall(5251,1038,18,107)
 westPartition(5260,1145,200,true,100) // East storefront glass door at (5260, 1245)
 Object.assign(doors.at(-1),{glassDoor:true,seeThrough:true})
 wall(5251,1345,18,84)
 westPartition(4809,1420,442,false,310) // South café glass door at (5119, 1420)
 Object.assign(doors.at(-1),{glassDoor:true,seeThrough:true})
}
function westEastArrivalShopWalls(){
 // Replaced Check-In 7-9 with walled Bureaux Exchange (real window) & Travel Mart.
 wall(7200,1255,97,16)
 westWindowSlot(7345,1263,false,false) // Real smashable/vaultable teller window
 wall(7393,1255,97,16)
 wall(7200,1255,16,210);wall(7474,1255,16,210)
 westPartition(7200,1465,290,false,145) // Rear teller door at (7345, 1465)
 wall(7610,1250,285,16);wall(7879,1250,16,225);wall(7610,1459,285,16)
 westPartition(7610,1250,225,true,112) // West storefront entrance at (7610, 1362)
}
function westFacade(){
 for(const [room,a,b,u,v] of westGlazing){
  if(room==='Arrivals')continue // Painted & animated natively via sashArt(g) in doors
  rot(a,b,Math.atan2(v-b,u-a),()=>{
   const len=Math.hypot(u-a,v-b),n=Math.ceil(len/45),step=len/n
   box(0,-3,len,21,'#132633')
   for(let j=0;j<n;j++){
    const s=j*step
    box(s+2,0,step-4,15,'#365b6f')
    poly([[s+3,14],[s+16,0],[s+23,0],[s+10,14]],'#7da6ae')
    box(s,-3,2,21,'#8599a3')
   }
   box(0,16,len,2,'#a8b9bd')
  })
 }
}
const westGlass=document.createElement('canvas')
westGlass.width=1040;westGlass.height=620
// Looking down toward the stands reveals the aircraft nose beyond the service
// lane. The normal camera eases back as soon as the player leaves the glass.
function westStandLook(){
 const x=p.x-westX,y=p.y-westY
 if(y<3330||y>=3500||x<3550||x>10350)return 0
 const gate=westStands.find(u=>Math.abs(x-u)<580)
 if(!gate||Math.abs(x-gate)<92||westPlanes.some(b=>b.x===gate&&Math.abs(x-gate-427)<78))return 0
 return 119*clamp((y-3330)/115,0,1)
}
function westGlassScene(cx,cy,v,t){
 // Paint exterior closed roofs/aircraft cleanly across visible 360-degree windows without overwriting live zombies in viewPath.
 const old=ctx,w=520*v,h=310*v
 c.save();ctx=c
 const prevSmooth=c.imageSmoothingEnabled
 c.imageSmoothingEnabled=false
 try{
  const sx=Math.max(0,Math.floor(cx-w)),sy=Math.max(0,Math.floor(cy-h))
  const sx2=Math.min(X,Math.ceil(cx+w)),sy2=Math.min(Y,Math.ceil(cy+h))
  // Fill only exterior patches missed by viewPath (e.g., Satellite link angled glazing) so live actors/loot inside viewPath never disappear.
  if(sx2>sx&&sy2>sy){
   c.save()
   const vx=viewX-westX,vy=viewY-westY
   c.translate(vx,vy)
   const outsideView=new Path2D(viewPath)
   outsideView.rect(cx-w-vx,cy-h-vy,w*2,h*2)
   c.clip(outsideView,'evenodd')
   c.translate(-vx,-vy)
   box(cx-w,cy-h,w*2,h*2,'#101922')
   c.drawImage(floor,sx,sy,sx2-sx,sy2-sy,sx,sy,sx2-sx,sy2-sy)
   for(const q of cars)if(Math.abs(q.x-westX-cx)<w+80&&Math.abs(q.y-westY-cy)<h+80)
    rot(q.x-westX,q.y-westY,heading(q),()=>motorPaint(q))
   for(const q of buses)if(Math.abs(q.x-westX-cx)<w+130&&Math.abs(q.y-westY-cy)<h+130)
    rot(q.x-westX,q.y-westY,q.v?pi/2:0,()=>transitRoof(q.col))
   box(cx-w,cy-h,2*w,2*h,'#03102461')
   for(const l of westExtLights){
    const lx=l.x-westX,ly=l.y-westY
    if(Math.abs(lx-cx)>w+120||Math.abs(ly-cy)>h+120||!current(l))continue
    glow(lx,ly,l.radius,l.col+'42');glow(lx,ly,16,l.col+'99')
   }
   c.restore()
  }
  for(const b of westRooms){
   const x=b.x-westX,y=b.y-westY
   if(b.outside||x>cx+w||y>cy+h||x+b.w<cx-w||y+b.h<cy-h)continue
   if(/^(777|C-17) • /.test(b.name))continue
   if(/^(Dock|Bridge|Vacant) /.test(b.name)){
    box(x-8,y-8,b.w+16,b.h+16,'#111b24')
    box(x,y,b.w,b.h,'#43525a')
    for(let i=5;i<b.h;i+=15)box(x,y+i,b.w,2,'#273944')
    for(const u of [x+5,x+b.w-9])box(u,y,4,b.h,'#818e93')
   }
  }
  for(const {x,y,d} of westPlanes){
   if(Math.abs(cx-x)>w+690||Math.abs(cy-y-750*d)>h+910)continue
   const mil=x===westAirlift.x
   rot(x,y-100*d,d<0?pi:0,()=>{
    c.drawImage(mil?westOlive:westHull,-685,0)
    for(const side of [-1,1])rot(0,0,0,()=>{
     ctx.scale(side,1)
     if(mil){
      poly([[4,98],[56,105],[84,132],[4,124]],'#13252a','#78888d',2.5)
      poly([[62,107],[104,128],[122,158],[88,136]],'#183238','#78888d',2.5)
      poly([[8,103],[50,109],[56,118],[8,113]],'#3f7a6d')
     }else{
      poly([[4,101],[66,111],[91,147],[4,133]],'#142432','#a2b0ab',3)
      poly([[74,114],[114,137],[133,171],[98,151]],'#192e39','#a2b0ab',3)
      poly([[9,106],[60,115],[67,125],[9,117]],'#456579')
     }
     box(140,207,4,54,'#192634')
    })
    for(const side of [-1,1])if(Math.sin(4*t+x)>.42)
     glow(side*674,mil?708:774,33,side>0?'#69ffaa64':'#ff4d3764')
   })
  }
 }finally{c.imageSmoothingEnabled=prevSmooth;ctx=old;c.restore()}
}
// Project all visible 360-degree window sight cones around the player (same behavior as normal city windows).
function westWindowView(x,y,v,skipEmpty=false){
 const home=inside(p.x,p.y),path=new Path2D()
 let visibleGlass=false
 if(!home)return path
 function pane(a,b,u,w){
  const n=Math.ceil(Math.hypot(u-a,w-b)/12)
  let start=-1
  function ray(t){
   const dx=a+(u-a)*t-x,dy=b+(w-b)*t-y
   const k=1800*v/Math.max(1,Math.hypot(dx,dy))
   path.lineTo(x+dx*k,y+dy*k)
  }
  for(let i=0;i<=n;i++){
   const t=(i+.5)/n,m=a+(u-a)*t,h=b+(w-b)*t
   const dx=m-x,dy=h-y
   const visible=i<n&&Math.abs(dx)<760*v&&Math.abs(dy)<480*v&&clearSight({x:westX+m,y:westY+h})
   if(visible&&start<0)start=i
   if(!visible&&start>=0){
    visibleGlass=true;path.moveTo(x,y);ray(start/n);ray(i/n);path.closePath();start=-1
   }
  }
 }
 for(const [name,...edge] of westGlazing)if(name===home.name)pane(...edge)
 for(const g of doors)if(g.window){
  const gx=g.x-westX,gy=g.y-westY
  if(Math.abs(gx-x)>760*v||Math.abs(gy-y)>480*v)continue
  if(g.angled){
   const tx=Math.cos(g.a)*g.span,ty=Math.sin(g.a)*g.span
   pane(gx-tx,gy-ty,gx+tx,gy+ty)
  }else{
   pane(gx-(g.v?0:g.span),gy-(g.v?g.span:0),gx+(g.v?0:g.span),gy+(g.v?g.span:0))
  }
 }
 if(/^(777|C-17) • /.test(home.name)){
  const plane=westPlanes.find(b=>home.name.endsWith(b.gate))
  const {x:a,y:b,d}=plane
  pane(a-88,b+12*d,a+88,b+12*d)
  for(const side of [-1,1]){
   const u=a+side*d*176
   pane(u,b+d*(side>0?293:167),u,b+d*1004)
  }
 }
 return visibleGlass||!skipEmpty?path:null
}
function westExterior(t){
 // Ground-level views through all windows are visible 360° identically to normal windows.
 if(!inside(p.x,p.y))return
 const x=p.x-westX,y=p.y-westY,v=view()
 const cx=x+lookX*v,cy=y+lookY*v,w=520*v,h=310*v
 const windows=westWindowView(x,y,v,true)
 if(!windows)return
 const home=inside(p.x,p.y)
 c.save();c.translate(westX,westY)
 // Subtract rooms individually so shared wall margins never cancel out.
 for(const b of westRooms){
  if(b.outside||b!==home&&/^(777|C-17|Bridge|Dock|Vacant) /.test(b.name))continue
  const u=b.x-westX,a=b.y-westY
  if(u>cx+w||a>cy+h||u+b.w<cx-w||a+b.h<cy-h)continue
  c.beginPath();c.rect(-5000,-5000,X+10000,Y+10000)
  if(/^(777|C-17) • /.test(b.name)){
   const flip=b.name.endsWith('B1')
   for(const [j,[m,n]] of westOutline.entries())c[j?'lineTo':'moveTo'](u+190+m,a+(flip?1100-n:n))
   c.closePath()
  }else if(b.shape){
   for(const [j,[m,n]] of b.shape.entries())c[j?'lineTo':'moveTo'](u+m,a+n)
   c.closePath()
  }else c.rect(u-8,a-8,b.w+16,b.h+16)
  c.clip('evenodd')
 }
 c.beginPath();c.rect(-5000,-5000,X+10000,Y+10000)
 c.moveTo(2642,4148)
 for(const [u,a] of [[3558,3028],[3558,3432],[2642,4552]])c.lineTo(u,a)
 c.closePath();c.clip('evenodd')

 c.clip(windows)
 westGlassScene(cx,cy,v,t)
 c.restore()
}
function westSatellite(){
 for(let x of [3790,4540])for(let y of [2510,3160]){
  westDesk(x,y,'TAX FREE')
  for(let d of [0,1]){
   const u=x+185,v=y+d*59
   counter(u,v,115,37,'#504a42');products(u,v,115,37,2);furnitureRect(u,v,115,37)
   searchable(u,v,115,37,'Shelf','#504a42')
  }
 }
 for(const d of [-1,1])for(const j of [0,1,2]){
  const x=4250+d*(438+j*105)-20
  for(const y of [2680,2930]){
   counter(x,y,45,162,'#5d5649');furnitureRect(x,y,45,162)
   for(let i=0;i<4;i++)products(x+3,y+4+39*i,39,36,(i+j)%5)
   searchable(x,y,45,162,'Shelf','#5d5649')
  }
 }
 counter(4185,3420,130,38,'#75533a');furnitureRect(4185,3420,130,38)
 for(let x of [3860,4430])westGateSeats(x,3340,5)
}
function westBoard(x,y){
 furnitureRect(x-160,y-58,320,116);counter(x-160,y-58,320,116,'#303742')
 box(x-155,y-53,310,106,'#09121b');westScreens.push({x,y})
}
 function westLootAction(name,fn){
 return q=>{
  const f=q.target
  if(f.looted)return
  f.travel=null;f.looted=true;f.openedAt=time
  f.side=Math.round(Math.atan2(f.x-p.x,p.y-f.y)*2/pi)
  playFX('rack',.45,f,/Ammo|footlocker|trauma/i.test(name)?1.12:.84)
  fn(q,f);findComponent(f)
  westStaffLoot(f)
 }
}
function westMilitaryLoot(x,y,kind){
 if(kind==='ammo'){
  furnitureRect(x,y,42,30)
  pixPanel(x,y,42,30,'#4c5b39',{mat:'metal',cut:3,seed:x+y})
  for(const u of [x+8,x+31])box(u,y+2,3,26,'#1f2818')
  box(x+14,y+10,14,10,'#2a3520');box(x+16,y+12,10,2,'#d4a644');box(x+16,y+16,10,2,'#b89038')
  searchable(x,y,42,30,'Ammo crate','#4c5b39')
  furnitureLoot.at(-1).onSearch=westLootAction('Ammo crate',(q)=>{
   spill(q,'ammo',18+Math.floor(rnd(12)),0);spill(q,'ammo',20+Math.floor(rnd(14)),1)
   if(rnd(1)<.22)spill(q,'scrap',2)
  })
 }else if(kind==='med'){
  furnitureRect(x,y,38,28)
  pixPanel(x,y,38,28,'#586d64',{mat:'metal',cut:3,seed:x+y})
  box(x+11,y+6,16,16,'#d8dfd6');box(x+17,y+8,4,12,'#b83a32');box(x+13,y+12,12,4,'#b83a32')
  searchable(x,y,38,28,'Field trauma kit','#586d64')
  furnitureLoot.at(-1).onSearch=westLootAction('Field trauma kit',(q)=>{
   spill(q,'hp',18+Math.floor(rnd(10)))
   if(rnd(1)<.45)spill(q,'hp',8+Math.floor(rnd(6)))
   spill(q,'cash',3+Math.floor(rnd(4)))
  })
 }else{
  furnitureRect(x,y,54,32)
  pixPanel(x,y,54,32,'#3e4a3b',{mat:'metal',cut:4,seed:x+y})
  for(const u of [x+10,x+40])box(u,y,4,32,'#192017')
  box(x+19,y+11,16,10,'#262e23');box(x+23,y+14,8,4,'#8f9b78')
  searchable(x,y,54,32,'Military footlocker','#3e4a3b')
  Object.assign(furnitureLoot.at(-1),{police:true})
 }
}
function westLamp(x,y,col,radius,kind='troffer',ang=0){
 lamp(x,y,col,radius);const l=lights.at(-1);l.kind=kind;l.ang=ang;l.bank=true;return l
}
function westConveyorRun(x,y,w,h,dir){
 westChutes.push({x,y,w,h,dir})
}
function westFlushChutes(){
 // Pass 1: Continuous dark casing & brushed steel outer side rails across all connected Check-In & Transfer chutes.
 for(const ch of westChutes){
  box(ch.x-1,ch.y-1,ch.w+2,ch.h+2,'#070d1488')
  box(ch.x,ch.y,ch.w,ch.h,'#131d25')
  box(ch.x+2,ch.y+2,ch.w-4,ch.h-4,'#6b7680')
 }
 // Pass 2: Seamless rubber belt beds on top so junctions & corners connect cleanly without crossing side-rails.
 for(const ch of westChutes){
  box(ch.x+4,ch.y+4,ch.w-8,ch.h-8,'#18222b')
  box(ch.x+5,ch.y+5,ch.w-10,ch.h-10,'#24303a')
 }
}
function westCheckInBay(x,y,num){
 // Dedicated floor lane runner + baggage drop belt + sculpted counter + swivel chair.
 box(x-12,y-58,196,120,'#1a222b');box(x-12,y-58,196,3,'#9e844e');box(x-12,y+59,196,2,'#283440')
 rot(x+56,y+62,.22,()=>{
  box(-11,-11,22,22,'#0c121880');pixPanel(-10,-9,20,18,'#263340',{mat:'fabric',cut:4,shadow:false})
  box(-8,-9,16,4,'#485d70');box(-11,-5,2,10,'#63717d');box(9,-5,2,10,'#63717d')
 })
 // Stainless weigh-scale platform feeding straight back into the Check-In trunk conveyor.
 const bx=x+148
 pixPanel(bx,y-2,36,46,'#5b6872',{mat:'metal',cut:2})
 box(bx+4,y+2,28,14,'#222c34');box(bx+7,y+4,12,2,'#70dabd')
 for(let v=y+19;v<y+41;v+=4)box(bx+4,v,28,2,'#192026')
 counter(x,y,148,44,'#6e5640');furnitureRect(x,y,184,44)
 searchable(x,y,148,44,'Desk','#6e5640');westDrawers.push(furnitureLoot.at(-1))
 box(x+2,y+1,144,4,'#87b8c688');box(x+2,y+1,144,1,'#bce7f0aa')
 stampProp(monitorSprite(num%4!==0,true),x+28,y+15);stampProp(keyboardSprite(),x+28,y+32)
 stampProp(monitorSprite(num%3!==0,false),x+68,y+15);register(x+124,y+19)
 for(let k=0;k<3;k++)box(x+86+k*4,y+10+k*3,13,9,k%2?'#c7c3b2':'#7e8c92')
 dot(x+107,y+31,3,'#382112');dot(x+107,y+31,1.5,'#b89c78')
 box(x+2,y+40,144,3,'#c5984e')
}
function westRope(x1,y1,x2,y2,sag=3.6){
 const len=Math.hypot(x2-x1,y2-y1),bays=Math.max(1,Math.round(len/112))
 for(let i=0;i<bays;i++){
  const t0=i/bays,t1=(i+1)/bays
  const ax=x1+(x2-x1)*t0,ay=y1+(y2-y1)*t0,bx=x1+(x2-x1)*t1,by=y1+(y2-y1)*t1
  const bayLen=Math.hypot(bx-ax,by-ay),horiz=Math.abs(bx-ax)>=Math.abs(by-ay)
  const drop=Math.min(sag,bayLen*.12)
  const cx=(ax+bx)/2+(horiz?0:drop*.7),cy=(ay+by)/2+(horiz?drop*2:0)
  ctx.save();ctx.lineCap='round'
  ctx.strokeStyle='#070c126e';ctx.lineWidth=4.4
  ctx.beginPath();ctx.moveTo(ax,ay+3);ctx.quadraticCurveTo(cx+1,cy+5,bx,by+3);ctx.stroke()
  ctx.strokeStyle='#381115';ctx.lineWidth=4.2
  ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(cx,cy,bx,by);ctx.stroke()
  ctx.strokeStyle='#8e2c2e';ctx.lineWidth=2.6
  ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(cx,cy,bx,by);ctx.stroke()
  const steps=Math.max(4,Math.floor(bayLen/9))
  for(let k=1;k<steps;k++){
   const u=k/steps,m=1-u
   const px=m*m*ax+2*m*u*cx+u*u*bx,py=m*m*ay+2*m*u*cy+u*u*by
   dot(px-.4,py-.7,1.05,k%2?'#c9695e':'#5e1a1e')
  }
  for(const [ex,ey] of [[ax+(bx-ax)*.04,ay+(by-ay)*.04],[bx-(bx-ax)*.04,by-(by-ay)*.04]]){
   dot(ex,ey,2.2,'#c8a656');dot(ex,ey,1,'#f2df9e')
  }
  ctx.restore()
 }
 for(let i=0;i<=bays;i++){
  const t=i/bays,px=x1+(x2-x1)*t,py=y1+(y2-y1)*t
  dot(px+1,py+2.5,6.2,'#070c1292')
  dot(px,py,5.2,'#192128')
  dot(px,py,3.8,'#43505c')
  dot(px,py,2.3,'#b89448')
  dot(px-.5,py-.5,1.3,'#e6eef2')
 }
}
function westQueueMaze(x,y,w,h){
 // Weighted brass/chrome stanchion posts with sagging braided velvet ropes and spacious aisles.
 const gap=76
 const posts=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x-w/2,y],[x+w/2-gap,y],[x-w/2+gap,y+h/2],[x+w/2,y+h/2]]
 box(x-w/2-8,y-h/2-6,w+16,h+12,'#1d26302a')
 const segs=[[posts[0],posts[1]],[posts[2],posts[3]],[posts[4],posts[5]]]
 for(const [a,b] of segs){
  const u=Math.min(a[0],b[0]),v=Math.min(a[1],b[1]),len=Math.hypot(b[0]-a[0],b[1]-a[1])
  westRope(a[0],a[1],b[0],b[1],3.8)
  furnitureRect(u,v-3,len,6)
 }
 for(const [px,py] of [[x-w/2,y+h/2],[x+w/2,y]]){
  dot(px+1,py+2.5,6.2,'#070c1292');dot(px,py,5.2,'#192128');dot(px,py,3.8,'#43505c');dot(px,py,2.3,'#b89448');dot(px-.5,py-.5,1.3,'#e6eef2')
 }
}
function westKioskBank(x,y,count){
 // Brushed charcoal self check-in kiosk island (new furniture + lootable Ticket kiosk).
 const w=count*38+16
 box(x-8,y-6,w+16,50,'#171e2678')
 pixPanel(x,y,w,38,'#2e3740',{mat:'metal',cut:4})
 box(x+4,y+17,w-8,4,'#141b22')
 furnitureRect(x,y,w,38);searchable(x,y,w,38,'Ticket kiosk','#32424e')
 furnitureLoot.at(-1).onSearch=westLootAction('Ticket kiosk',(q)=>{
  spill(q,'cash',3+Math.floor(rnd(5)))
  if(rnd(1)<.45)spill(q,'scrap',1)
  if(rnd(1)<.3)spill(q,'ammo',6+Math.floor(rnd(6)),0)
 })
 for(let i=0;i<count;i++){
  const kx=x+10+i*38,cracked=i===1
  for(const ky of [y+4,y+23]){
   box(kx,ky,26,11,'#101820')
   box(kx+2,ky+1,18,9,cracked?'#1b2a33':'#2e7d8c')
   if(cracked){box(kx+5,ky+2,6,2,'#8ee6f5');box(kx+9,ky+4,4,4,'#101820')}
   else{box(kx+3,ky+2,11,2,'#8ef0e2');box(kx+3,ky+6,15,2,'#e8b85a')}
   box(kx+21,ky+3,4,5,'#828e96')
  }
 }
}
function westPlanterBench(x,y,w){
 // Architectural slate planter trough with indoor palms + wrap-around padded bench.
 const pw=w-36
 box(x-w/2-2,y-22,w+6,54,'#090f1588')
 furnitureRect(x-w/2,y-22,w,48)
 for(const dy of [-22,12]){
  pixPanel(x-w/2,y+dy,w,14,'#375974',{mat:'fabric',cut:2,shadow:false})
  for(let i=8;i<w-12;i+=24)box(x-w/2+i,y+dy+2,20,10,'#497394')
 }
 pixPanel(x-pw/2,y-12,pw,26,'#3a424a',{mat:'stone',cut:3,shadow:false})
 box(x-pw/2+4,y-8,pw-8,18,'#26201a')
 const leaves=seeded(x+31*y)
 for(let j=0;j<pw;j++)box(x-pw/2+4+leaves()*(pw-10),y-7+leaves()*15,2,1,j%3?'#53412f':'#151815')
 const count=Math.round((pw-8)/22)
 for(let i=0;i<count;i++){
  const u=x+(i+.5-count/2)*(pw-8)/count
  const palm=propSprite('westPalm'+(Math.floor(u)%7),30,26,S=>{
   const R=seeded(Math.floor(u)%7*927+83)
   for(let j=0;j<14;j++){
    const a=j*2.4+R()*.24,length=13-j*.46
    for(let i=1;i<length;i++){
     const t=i/length,b=a+.38*t,dx=Math.cos(b),dy=Math.sin(b)
     const px=16+dx*i,py=14+dy*i
     for(let k=-2;k<=2;k++)if(Math.abs(k)<Math.sin(t*pi)*2.35){
      S.set(Math.round(px-k*dy),Math.round(py+k*dx)+1,'#10201a')
      S.set(Math.round(px-k*dy),Math.round(py+k*dx),k===0?'#80995a':k<0?'#476f43':'#264b35')
     }
    }
   }
  },false)
  ctx.drawImage(palm,Math.round(u)-16,y-13)
 }
}
function westLuggageTrolley(x,y,seed,lootable=false){
 // Chrome flatbed airport luggage push-cart loaded with strapped suitcases.
 box(x+2,y+4,44,30,'#060b1077');pixPanel(x,y,42,28,'#4f5b64',{mat:'metal',cut:2,shadow:false})
 for(let u=x+6;u<x+36;u+=6)box(u,y+3,2,22,'#7c8a94')
 box(x-3,y+5,4,18,'#b6c2c8')
 westBag(x+4,y+4,seed);westBag(x+14,y+7,seed+2)
 furnitureRect(x,y,42,28)
 if(lootable){
  furnitureLoot.pop()
  searchable(x,y,42,28,'Luggage cart','#745042')
 }
}
function westCafeTable(tx,ty,variant=0,marble=false){
 furnitureRect(tx-25,ty-16,50,32)
 if(!marble)fragileProp(walls.at(-1),'wood')
 box(tx-17,ty-14,36,31,'#050a0f80')
 // Contoured wooden café chairs tucked facing east/west toward the table
 rot(tx-20,ty,-pi/2,()=>stampProp(chairSprite(variant%2?'#445a6a':'#6e4733','wood'),-9,-9))
 rot(tx+20,ty,pi/2,()=>stampProp(chairSprite(variant%2?'#445a6a':'#6e4733','wood'),-9,-9))
 // Detailed bistro tabletop: cream veined marble or oiled walnut planks with edge trim
 if(marble){
  pixPanel(tx-17,ty-16,34,32,'#8d8b82',{mat:'stone',cut:5,shadow:false,seed:tx+ty})
  box(tx-15,ty-14,30,28,'#9d998e')
  box(tx-14,ty-13,28,1,'#c7c3b788');box(tx-12,ty-6,9,1,'#6d6a6266');box(tx+1,ty+5,8,1,'#6d6a6266')
  box(tx-16,ty+13,32,2,'#342c24')
 }else{
  pixPanel(tx-17,ty-16,34,32,'#755136',{mat:'wood',cut:4,shadow:false,seed:tx*3+ty})
  for(let py=ty-11;py<=ty+10;py+=6){box(tx-15,py,30,1,'#49301f66');box(tx-15,py+1,30,1,'#966b4833')}
  box(tx-15,ty-14,30,1,'#a97c5455');box(tx-16,ty+14,32,2,'#3b2517')
 }
 // Authentic ceramic tableware, pastries, coffee mugs, napkins & sugar/menu props
 if(variant%3===0){
  // Glazed plate + golden croissant + saucer latte + folded napkin
  dot(tx-6,ty-4,5.5,'#25292e');dot(tx-6,ty-4,4.5,'#dcd9ce');box(tx-8,ty-6,4,3,'#cf9240');box(tx-7,ty-5,2,1,'#ecc068')
  dot(tx+6,ty+4,4,'#25292e');dot(tx+6,ty+4,3,'#e6e2d6');dot(tx+6,ty+4,1.7,'#523220');box(tx+9,ty+3,2,2,'#e6e2d6')
  box(tx+5,ty-9,6,4,'#b89b6e');box(tx-12,ty+5,7,5,'#c75548')
 }else if(variant%3===1){
  // Pair of porcelain mugs + spilled ring stain + brass menu stand + napkin box
  dot(tx-7,ty+2,3.4,'#dedbd0');dot(tx-7,ty+2,1.8,'#422818');box(tx-10,ty+1,2,2,'#dedbd0')
  dot(tx+7,ty-3,3.4,'#c75548');dot(tx+7,ty-3,1.8,'#563422');dot(tx+1,ty+6,2.6,'#3f281866')
  box(tx+2,ty-11,9,4,'#1c2329');box(tx+3,ty-10,7,2,'#c8a454')
  box(tx-11,ty-10,7,6,'#626c74');box(tx-10,ty-9,5,3,'#e4dfd2')
 }else{
  // Berry tart slice + glass water tumbler + two espresso cups
  dot(tx-5,ty-5,5,'#dcd9ce');box(tx-7,ty-7,4,4,'#9e3b42');box(tx-6,ty-6,2,2,'#df8c52')
  dot(tx+8,ty-6,2.8,'#5990a4');dot(tx+7.5,ty-6.5,1.4,'#a8e0f2')
  dot(tx-7,ty+6,3,'#e6e2d6');dot(tx-7,ty+6,1.6,'#4d2e1c');dot(tx+6,ty+6,3,'#e6e2d6');dot(tx+6,ty+6,1.6,'#4d2e1c')
 }
}
function westCafeStand(){
 // Reworked Skybrew Café: NW Breakroom + SW Cleaning/Dishroom + Front Espresso Bar + detailed indoor seating + Terrace extension.
 box(4809,809,442,602,'#28211d')
 for(let u=4809;u<5251;u+=16)for(let v=809;v<1411;v+=16){
  const alt=((Math.floor((u-4809)/16)+Math.floor((v-809)/16))%2)
  box(u,v,15,15,alt?'#352b24':'#2b231e')
  box(u,v,15,1,'#493b3244');box(u,v,1,15,'#493b3233')
 }
 // Warm wood plank floor in back-of-house (Breakroom + Cleaning/Dishroom + Barista lane)
 box(4809,809,154,602,'#36271d');box(4963,809,110,602,'#3b2b20')
 for(let v=809;v<1411;v+=12)box(4809,v,264,1,'#21171188')
 box(5072,895,4,375,'#a38352')

 // Back-of-house partition walls separating Tiny Breakroom (y=809..1040) and Cleaning/Dishroom (y=1052..1411)
 wall(4956,809,12,136);wall(4956,1005,12,262);wall(4956,1335,12,76) // East doorways: Breakroom (945..1005) & Dishroom (1267..1335)
 wall(4809,1040,92,12) // Shared Breakroom<->Dishroom pass doorway (x = 4901..4956)

 // 1. Tiny Breakroom (x = 4809..4956, y = 809..1040): staff lockers, detailed kitchenette & staff table
 drawLockerRow(4815,816,3,28,28,'#4f6066');furnitureRect(4815,816,84,28);searchable(4815,816,84,28,'Locker','#4f6066');furnitureLoot.at(-1).side=0
 // Kitchenette counter with stainless microwave, electric kettle & porcelain mugs
 pixPanel(4904,816,48,28,'#5b412e',{mat:'wood',cut:2,shadow:true})
 pixPanel(4907,818,22,19,'#3a434a',{mat:'metal',cut:1,shadow:false});box(4909,820,13,13,'#121b22');box(4910,822,5,8,'#263d4a55')
 box(4923,820,5,5,'#356054');box(4924,821,3,2,'#7cf5b6');box(4924,827,4,6,'#8d98a0') // microwave
 dot(4940,825,5.5,'#192026');dot(4940,825,4.2,'#b8c2c6');dot(4940,825,1.8,'#293138');box(4944,823,3,4,'#192026') // kettle
 dot(4934,836,2.3,'#dcd8cc');dot(4941,837,2.3,'#a95240')
 furnitureRect(4904,816,48,28)
 // Break table with contoured chairs, newspaper, thermos & mugs
 rot(4836,899,pi,()=>stampProp(chairSprite('#3c505e','wood'),-9,-9))
 rot(4864,899,pi,()=>stampProp(chairSprite('#3c505e','wood'),-9,-9))
 box(4822,916,60,40,'#050a0f7a');pixPanel(4822,916,58,38,'#6c4c34',{mat:'wood',cut:3,shadow:false})
 for(let py=923;py<950;py+=7)box(4824,py,54,1,'#422c1c55')
 box(4827,924,14,11,'#dcd7c5');box(4829,926,5,3,'#585c60');box(4829,931,9,1,'#6f7276');box(4835,926,4,3,'#8e463a') // open folded newspaper
 dot(4850,938,4.2,'#26343c');dot(4850,938,3.2,'#4f766c');dot(4850,938,1.5,'#b8c4cc') // steel thermos
 dot(4864,929,3,'#e2ddd0')
 dot(4864,929,1.5,'#3a2315');dot(4872,942,2.5,'#4b545c');box(4871,941,2,1,'#c66846')
 furnitureRect(4822,916,58,38);searchable(4822,916,58,38,'Desk','#6c4c34');furnitureLoot.at(-1).side=0
 // Wall cork bulletin board with colorful shift notes on west wall
 pixPanel(4812,866,6,34,'#785334',{cut:0,shadow:false});box(4813,869,4,8,'#e0d28c');box(4813,880,4,7,'#78b6d4');box(4813,890,4,6,'#d87c68')
 westLamp(4820,895,'#ffcf88',145,'sconce')

 // 2. Backroom for Cleaning & Dishes (x = 4809..4956, y = 1052..1411): stainless twin sink, dish rack, mop bucket & supplies
 // Twin-basin commercial stainless steel dishwashing sink + drainboard ribs & gooseneck sprayer
 pixPanel(4815,1066,46,78,'#76828a',{mat:'metal',cut:2,shadow:true})
 for(let dy=1069;dy<=1076;dy+=2)box(4818,dy,38,1,'#535f67')
 for(const by of [1080,1112]){
  box(4820,by,30,25,'#233038');box(4822,by+2,26,21,'#141e25');box(4822,by+2,26,1,'#4c5c66')
  dot(4835,by+12,2.5,'#64747e');dot(4835,by+12,1.2,'#0b1116')
 }
 box(4847,1104,11,6,'#92a0a8');box(4845,1105,8,4,'#d2dee6') // gooseneck faucet arm
 dot(4853,1099,2,'#b8483c');dot(4853,1115,2,'#4688b8') // hot/cold taps
 box(4821,1139,8,4,'#529864') // green dish soap bottle
 furnitureRect(4815,1066,46,78);searchable(4815,1066,46,78,'Sink counter','#76828a');furnitureLoot.at(-1).side=3

 // Tiered stainless dish drying rack loaded with white ceramic plates, bowls & espresso cups
 pixPanel(4815,1154,46,76,'#58646c',{mat:'metal',cut:2,shadow:true})
 box(4818,1157,40,70,'#27323a')
 for(let dy=1161;dy<1220;dy+=16){
  box(4820,dy,36,13,'#35424b');box(4820,dy+12,36,1,'#7d8b94')
  for(let px0=4824;px0<4848;px0+=9){dot(px0+3,dy+6,3.6,'#cfd2ca');dot(px0+3,dy+6,2.2,'#ebeae2')}
 }
 box(4845,1164,8,58,'#78868e44')
 furnitureRect(4815,1154,46,76);searchable(4815,1154,46,76,'Cabinet','#606c74');furnitureLoot.at(-1).side=3

 // Detailed wheeled yellow wringer mop bucket with protruding wooden handle
 box(4819,1244,28,34,'#050a0f78')
 for(const [wx,wy] of [[4817,1242],[4841,1242],[4817,1271],[4841,1271]])box(wx,wy,4,4,'#14191e')
 pixPanel(4819,1243,26,30,'#c69a2e',{mat:'metal',cut:3,shadow:false})
 box(4822,1247,16,18,'#21313a');box(4823,1248,14,16,'#33505e') // murky wash water inside bucket
 box(4834,1246,10,24,'#4d5760');box(4836,1250,6,16,'#1f262c');box(4837,1256,8,3,'#9da7ad') // wringer lever & mop stick
 rot(4842,1272,.55,()=>{box(0,-2,16,3,'#9e7a52');box(14,-4,5,7,'#b8b5a6')})
 furnitureRect(4818,1242,28,32)

 // Commercial swing-lid waste bin & janitorial chemical shelf
 pixPanel(4816,1292,38,38,'#3a4d44',{mat:'metal',cut:4,shadow:true})
 box(4821,1297,28,28,'#212b26');box(4824,1300,22,22,'#141b17');box(4826,1308,18,5,'#53665d');box(4828,1309,14,2,'#889a91')
 furnitureRect(4816,1292,38,38);searchable(4816,1292,38,38,'Bin','#3a4d44');furnitureLoot.at(-1).side=3

 pixPanel(4816,1352,50,46,'#4d565e',{mat:'metal',cut:2,shadow:true})
 box(4820,1356,42,38,'#222a32')
 box(4822,1358,13,15,'#d4d9d0');box(4824,1362,9,5,'#4288a8');box(4826,1356,5,3,'#c8463a') // bleach gallon
 box(4838,1359,10,12,'#3682a4');box(4842,1357,4,3,'#e0e6e8') // spray cleaner
 box(4823,1378,14,12,'#c9763c');box(4841,1379,14,11,'#d4c25e') // sanitizer & stacked microfiber cloths
 furnitureRect(4816,1352,50,46)
 westLamp(4882,1180,'#ffe1ad',155,'pendant')

 // 3. Barista Passage & Front Espresso Desk (x = 4968..5075): glowing glass chiller, vitrine pastry case, espresso machine & POS
 pixPanel(4974,814,58,36,'#828e94',{mat:'metal',cut:3,shadow:true})
 box(4978,818,50,28,'#101d24');box(4981,821,44,22,'#1e424e');box(4982,821,42,2,'#8aeef5') // cold interior LED
 for(let bx=4984;bx<5021;bx+=6){box(bx,825,4,8,bx%12?'#6fc6aa':'#d65848');box(bx,835,4,6,bx%12?'#e2b856':'#5ca4d8')}
 box(4981,843,44,3,'#b6c2c8') // double glass sliding door pulls
 furnitureRect(4974,814,58,36);searchable(4974,814,58,36,'Cafe fridge','#828e94');furnitureLoot.at(-1).side=0

 // Illuminated Glass Pastry Display Case with tiered pastries & brass price tags
 pixPanel(5025,906,48,92,'#6a4932',{mat:'wood',cut:3,shadow:true})
 pixPanel(5029,910,40,84,'#182a34',{mat:'metal',cut:2,shadow:false});box(5032,913,34,78,'#2c5664')
 for(let py=919;py<982;py+=19){
  box(5034,py,30,14,'#d2cebe') // porcelain display tray
  for(let px0=5037;px0<5060;px0+=10){
   box(px0,py+2,7,6,px0%20?'#d9a248':'#7e442c');box(px0+1,py+3,4,2,'#f2ce7c')
   box(px0,py+10,7,3,'#9e523a')
  }
  box(5035,py+15,6,2,'#f0d890') // tiny brass price tag
 }
 stroke(5032,922,5062,948,3,'#b8eaf844',ctx);stroke(5032,956,5062,982,2,'#b8eaf838',ctx) // vitrine glass glare
 furnitureRect(5025,906,48,92);searchable(5025,906,48,92,'Pastry case','#6a4932');furnitureLoot.at(-1).side=1

 // Main Espresso Counter: chrome 2-group espresso machine, burr grinder, syrup bottles, knock-box, cup stack & rubber mat
 pixPanel(5025,1000,48,180,'#6d4c35',{mat:'wood',cut:3,shadow:true})
 for(let py=1004;py<1176;py+=14)box(5027,py,44,1,'#49302033')
 // Chrome 2-group commercial espresso machine
 pixPanel(5030,1008,38,54,'#4d575f',{mat:'metal',cut:2,shadow:true})
 box(5032,1012,18,46,'#8d9aa2') // warm cup tray with 4 demitasse cups on top
 for(let cy=1016;cy<1052;cy+=11){dot(5037,cy,3,'#e6e2d6');dot(5045,cy,3,'#e6e2d6')}
 box(5052,1014,12,42,'#1e262c');box(5054,1016,8,38,'#6a767e') // stainless perforated drip tray
 for(const cy of [1023,1041]){dot(5051,cy,4.5,'#b8c4cc');box(5053,cy-1,12,2.5,'#191f24')} // protruding portafilter handles
 dot(5052,1051,1.6,'#6cf29a');dot(5052,1013,2,'#e2b858') // brew power LED + pressure gauge
 // Conical burr coffee grinder with bean hopper
 pixPanel(5033,1072,28,28,'#2c353d',{mat:'metal',cut:3,shadow:false})
 dot(5047,1084,9,'#182026');dot(5047,1084,7,'#3b2316');dot(5047,1084,2,'#c8a252')
 // Flavored syrup pumps, steel milk pitcher, knock-box & paper cup sleeve stack
 for(const [sy,col] of [[1110,'#c97e38'],[1119,'#e0ca7a'],[1128,'#6b3c2c']]){dot(5037,sy,3.2,col);box(5039,sy-1,4,2,'#d4dee2')}
 box(5048,1112,16,14,'#222a30');box(5050,1114,12,10,'#3b2618');box(5050,1118,12,2,'#8d98a0') // coffee knock-box
 box(5034,1142,26,24,'#cbbca0');dot(5041,1150,4.5,'#e8dfd0');dot(5041,1150,3,'#24292e');dot(5053,1156,4,'#8d99a0') // paper cup lids & steel pitcher
 box(4988,1012,22,158,'#14191e');box(4990,1014,18,154,'#21272e')
 for(let my=1020;my<1162;my+=10)box(4993,my,12,5,'#161b20') // anti-fatigue rubber floor mat holes
 furnitureRect(5025,1000,48,180);searchable(5025,1000,48,180,'Serving counter','#6d4c35');furnitureLoot.at(-1).side=1
 furnitureLoot.at(-1).onSearch=westLootAction('Serving counter',(q)=>{spill(q,'hp',16+Math.floor(rnd(8)));spill(q,'cash',4+Math.floor(rnd(6)))})

 // Register / Pickup Counter with POS, tip jar, napkin caddy & stirrers
 pixPanel(5025,1182,48,82,'#5a3e2b',{mat:'wood',cut:3,shadow:true});box(5027,1182,44,2,'#b89448')
 register(5049,1208)
 box(5032,1228,16,14,'#2c363e');box(5034,1230,12,10,'#e2ddd0') // napkin holder
 dot(5055,1236,5,'#5a7882');box(5053,1234,4,4,'#7aa874') // glass tip jar with bills
 box(5034,1248,26,10,'#453022');for(let sx=5037;sx<5058;sx+=4)box(sx,1250,2,6,'#d8caa4') // wooden stirrers & sleeves
 furnitureRect(5025,1182,48,82);searchable(5025,1182,48,82,'Cash register','#454f56');furnitureLoot.at(-1).side=1
 furnitureLoot.at(-1).onSearch=westLootAction('Cash register',(q)=>{spill(q,'cash',8+Math.floor(rnd(9)));if(rnd(1)<.35)spill(q,'scrap',1)})

 // 4. Spacious Main Seating Area (x = 5075..5251): Tufted booth, facing chairs & 4 varied realistic bistro tables
 pixPanel(5100,816,142,26,'#6b3135',{mat:'fabric',cut:3,shadow:true});furnitureRect(5100,816,142,26)
 for(let bx=5122;bx<5230;bx+=28){box(bx,819,2,20,'#3b181b');dot(bx-14,829,1.5,'#3b181b')}
 box(5103,818,136,2,'#9e4e5266')
 pixPanel(5112,852,118,32,'#735036',{mat:'wood',cut:3,shadow:true});furnitureRect(5112,852,118,32)
 box(5136,860,14,10,'#dcd8cc');dot(5143,865,2.5,'#c88e42');dot(5174,869,3.5,'#e6e2d6');dot(5174,869,1.8,'#3a2315')
 box(5198,860,10,5,'#1c2329');box(5199,861,8,3,'#c8a454');dot(5216,871,2.8,'#c75548')
 for(const cx of [5142,5198])rot(cx,894,0,()=>stampProp(chairSprite('#445a6a','wood'),-9,-9))
 for(const [i,[tx,ty]] of [[5148,956],[5148,1076],[5148,1198],[5148,1322]].entries()){
  westCafeTable(tx,ty,i,i%2===1)
 }
 plant(5228,844,true);plant(4982,1378,false)
 for(const py of [955,1105,1235])westLamp(5049,py,'#ffcf88',165,'pendant')

 // 5. Skybrew Café Terrace Seating Extension directly underneath Café (x = 4815..5290, y = 1428..1598)
 box(4814,1428,476,170,'#27201b')
 for(let u=4814;u<5290;u+=16)for(let v=1428;v<1598;v+=16){
  box(u,v,15,15,((u+v)%32)?'#312822':'#28201b')
 }
 // Low brass/glass café terrace barrier rail keeping wide entry aisles to Café door (5119,1420) & Baggage door (5325,1620)
 for(const [rx,rw] of [[4814,225],[5200,90]]){
  pixPanel(rx,1590,rw,8,'#2c3842',{mat:'metal',cut:1,shadow:false});box(rx+2,1592,rw-4,3,'#b69254')
  furnitureRect(rx,1590,rw,8)
 }
 for(const [i,[tx,ty]] of [[4914,1514],[5012,1514],[5216,1514]].entries()){
  westCafeTable(tx,ty,i+2,i===1)
 }
 // Tray return Bin + west wall Lockers tucked cleanly without blocking patio walk
 pixPanel(4856,1430,34,34,'#3a4d44',{mat:'metal',cut:3,shadow:true});box(4862,1436,22,22,'#17201c');box(4865,1444,16,4,'#7c8a84')
 furnitureRect(4856,1430,34,34);searchable(4856,1430,34,34,'Bin','#3a4d44');furnitureLoot.at(-1).side=0
 rot(4826,1505,pi/2,()=>{drawLockerRow(-56,-14,4,28,28,'#5e706e')})
 furnitureRect(4812,1449,28,112);searchable(4812,1449,28,112,'Locker','#5e706e');furnitureLoot.at(-1).side=3
 westLamp(4960,1455,'#ffd898',165,'pendant');westLamp(5215,1455,'#ffd898',165,'pendant')
}
function westEastArrivalServices(){
 // 1. Bureaux de Change / Currency Exchange Booth (7200..7490, y = 1255..1465)
 box(7216,1271,258,186,'#19212a')
 for(let u=7216;u<7474;u+=16)for(let v=1271;v<1457;v+=16){
  box(u,v,15,15,(u+v)%32?'#222c37':'#1c252f')
 }
 for(const [tx,name] of [[7235,'Teller drawer'],[7355,'Teller drawer']]){
  counter(tx,1310,92,38,'#58636b');furnitureRect(tx,1310,92,38)
  stampProp(monitorSprite(true,true),tx+24,1324);register(tx+66,1326)
  box(tx+45,1318,10,8,'#c8a850')
  searchable(tx,1310,92,38,name,'#58636b')
  furnitureLoot.at(-1).onSearch=westLootAction(name,(q)=>{spill(q,'cash',7+Math.floor(rnd(8)));if(rnd(1)<.35)spill(q,'ammo',7+Math.floor(rnd(6)),0)})
  pixPanel(tx+36,1356,20,18,'#263340',{mat:'fabric',cut:4})
 }
 pixPanel(7230,1385,54,44,'#333c44',{mat:'metal',cut:3});furnitureRect(7230,1385,54,44)
 searchable(7230,1385,54,44,'Office safe','#3a4147')
 dot(7257,1407,9,'#6c7880');dot(7257,1407,4,'#182026')
 box(7318,1434,54,22,'#28343c') // welcome mat at rear door
 box(7285,1235,116,22,'#0c1820');box(7289,1239,108,14,'#102b36')
 box(7294,1242,26,3,'#6cf0a8');box(7326,1242,30,3,'#f2c45a');box(7362,1242,28,3,'#6ccce6')
 westLamp(7345,1365,'#bfe6ef',155,'pendant')

 // 2. Travel Mart & Newsstand (7610..7895, y = 1250..1475)
 box(7626,1266,253,193,'#202831')
 for(let u=7626;u<7879;u+=16)for(let v=1266;v<1459;v+=16){
  box(u,v,15,15,(u+v)%32?'#29333e':'#222b35')
 }
 box(7628,1334,26,56,'#623236') // retail crimson door mat
 for(let i=0;i<2;i++){
  const cx=7675+i*56
  drawVendingProp(cx,1270,48,38,i?'#3c6078':'#7e4a44')
  furnitureRect(cx,1270,48,38);searchable(cx,1270,48,38,'Cooler','#486776')
 }
 // Grab-and-go slushie/coffee machine beside Coolers
 pixPanel(7792,1270,44,34,'#4d5761',{mat:'metal',cut:2});box(7798,1274,14,14,'#d94e42');box(7816,1274,14,14,'#48a6c4');furnitureRect(7792,1270,44,34)
 pixPanel(7812,1318,46,114,'#564a3e',{mat:'wood',cut:2});products(7815,1321,40,108,2)
 furnitureRect(7812,1318,46,114);searchable(7812,1318,46,114,'Shelf','#5a5f55')
 // Rotating magazine rack & checkout Cash register
 pixPanel(7724,1340,26,26,'#626c75',{mat:'metal',cut:6});box(7728,1344,18,18,'#c86048');box(7734,1346,8,12,'#82b8d4');furnitureRect(7724,1340,26,26)
 counter(7652,1395,94,40,'#6e543e');furnitureRect(7652,1395,94,40)
 register(7715,1414);box(7661,1404,28,18,'#859ea8')
 searchable(7652,1395,94,40,'Cash register','#454f56')
 furnitureLoot.at(-1).onSearch=westLootAction('Cash register',(q)=>{spill(q,'cash',6+Math.floor(rnd(7)));spill(q,'hp',8+Math.floor(rnd(6)))})
 westLamp(7755,1360,'#ffdf9e',160,'pendant')

 // 3. Redesigned Industrial Shrink-Wrap Turntable Station (BAG WRAP)
 pixPanel(7636,1042,118,76,'#353f47',{mat:'metal',cut:5});furnitureRect(7636,1042,118,76)
 westStripe(7642,1046,106);westStripe(7642,1105,106)
 dot(7684,1080,24,'#182026');dot(7684,1080,20,'#525d66');dot(7684,1080,15,'#2a333b')
 for(let r=0;r<4;r++)rot(7684,1080,r*pi/2,()=>box(-2,-19,4,38,'#79848c'))
 // Cellophane-wrapped tilted suitcase sitting cleanly on turntable (non-overlapping pixel sprite)
 rot(7684,1080,.28,()=>{
  pixPanel(-13,-9,26,18,'#3a647c',{mat:'metal',cut:2,shadow:false})
  box(-11,-7,22,14,'#8ce0f544');box(-9,-6,18,2,'#d4f6ff88');box(-6,-9,2,18,'#1c2a34')
 })
 // Wrap gantry arm & cyan shrink-wrap spool pallet
 pixPanel(7724,1054,22,52,'#262e36',{mat:'metal',cut:2});box(7727,1062,8,12,'#5ee8a4');box(7727,1084,12,16,'#3a9cb4')
 pixPanel(7758,1058,34,42,'#6e563a',{mat:'wood',cut:2});furnitureRect(7758,1058,34,42)
 for(const ry of [1068,1088]){dot(7775,ry,8,'#1b3440');dot(7775,ry,7,'#56b8ce');dot(7775,ry,3,'#242c34')}
 westLuggageTrolley(7555,1065,4,true)
}
function westATMBank(x,y){
 // Brushed steel airport ATM bank with lit LCD bays & cash dispensers.
 box(x-4,y-4,44,124,'#0a111888');pixPanel(x,y,38,116,'#3a4650',{mat:'metal',cut:3})
 furnitureRect(x,y,38,116);searchable(x,y,38,116,'ATM','#3a4650')
 furnitureLoot.at(-1).onSearch=westLootAction('ATM',(q)=>{
  spill(q,'cash',9+Math.floor(rnd(10)))
  if(rnd(1)<.3)spill(q,'scrap',1)
 })
 for(let ay=y+10;ay<=y+78;ay+=36){
  box(x+5,ay,28,28,'#1c262e');box(x+7,ay+3,18,12,'#5ad8e6');box(x+8,ay+5,11,2,'#cff8fc')
  box(x+7,ay+18,16,6,'#8d98a2');box(x+26,ay+5,4,14,'#222c34')
 }
}
function westDeparturesShopWalls(){
 // Uniform glazed-front inline concourse retail shops (y = 2965..3135, 170px deep) between Gates A1-A5,
 // built with solid structural piers, smashable see-through storefront glass windows & sliding glass doors.
 const spanWall=(x0,y0,w,slots,isNorth)=>{
  // Place solid wall segments around 96px slots (glass window or automatic sliding glass door) along horizontal wall y0.
  let cur=0
  for(const [relX,isDoor] of slots.sort((a,b)=>a[0]-b[0])){
   const a=relX-48,b=relX+48
   if(a>cur)wall(x0+cur,y0-7,a-cur,14)
   if(isDoor){
    doors.push({x:x0+relX,y:y0,a:0,v:false,outer:false,auto:true,seeThrough:true,metal:true,wood:false,h:1,slide:0,autoHold:0})
    westSteelJambs(x0+relX,y0,0)
   }else{
    westWindowSlot(x0+relX,y0,false,false)
   }
   cur=b
  }
  if(cur<w)wall(x0+cur,y0-7,w-cur,14)
 }
 const shopBay=(x,y,w,h,northWins,southSlots,skipLeft=false)=>{
  if(!skipLeft)wall(x-7,y-7,14,h+14)
  wall(x+w-7,y-7,14,h+14)
  spanWall(x,y,w,northWins.map(u=>[u,false]),true)
  spanWall(x,y+h,w,southSlots,false)
 }
 const Y0=2965,H=170
 shopBay(3760,Y0,340,H,[95,245],[[102,false],[248,true]])              // 1. Airside Espresso
 shopBay(4870,Y0,400,H,[100,300],[[74,false],[200,true],[326,false]])   // 2. Gateway Souvenirs
 shopBay(6150,Y0,380,H,[95,285],[[72,false],[190,true],[308,false]])    // 3. Flight Press & Snacks
 shopBay(7520,Y0,370,H,[95,275],[[105,false],[270,true]])               // 4. Roast & Croissant
 shopBay(7890,Y0,320,H,[85,235],[[95,false],[230,true]],true)           // 5. SkyMed Pharmacy (shares x=7890 party wall)
 shopBay(8940,Y0,400,H,[100,300],[[74,false],[200,true],[326,false]])   // 6. Duty Free & Books
}
function westDeparturesZones(){
 // Uniform glazed shop floors (y=2965..3135) + dedicated spacious Gate Lounges (y=3165..3455) across A1-A5.
 const plank=(x,y,w,h,c1,c2,stepX=24,stepY=12,trim='#9b7a46')=>{
  box(x,y,w,h,c1)
  for(let u=x;u<x+w;u+=stepX)for(let v=y;v<y+h;v+=stepY)
   box(u,v,Math.min(stepX-1,x+w-u),Math.min(stepY-1,y+h-v),((u/stepX+v/stepY)&1)?c2:c1)
  ctx.strokeStyle=trim;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h)
 }
 const carpet=(x,y,w,h,base,dotCol,trim='#6b5f49')=>{
  box(x,y,w,h,base)
  for(let u=x+12;u<x+w-8;u+=24)for(let v=y+12;v<y+h-8;v+=24)box(u,v,3,3,dotCol)
  ctx.strokeStyle='#182028';ctx.lineWidth=4;ctx.strokeRect(x,y,w,h)
  ctx.strokeStyle=trim;ctx.lineWidth=1.5;ctx.strokeRect(x+4,y+4,w-8,h-8)
 }
 // Uniform Retail Concourse Spine (y=2965..3135)
 plank(3764,2969,332,162,'#3d2a1f','#4a3427',22,11,'#a58448') // Airside Espresso
 plank(4874,2969,392,162,'#463327','#553e2f',20,10,'#b5904c') // Gateway Souvenirs
 plank(6154,2969,372,162,'#222a33','#2a343f',20,20,'#5d7080') // Flight Press & Snacks
 plank(7524,2969,362,162,'#422d22','#51382a',24,12,'#a58448') // Roast & Croissant
 plank(7894,2969,312,162,'#263638','#2f4345',22,22,'#53ad88') // SkyMed Pharmacy
 plank(8944,2969,392,162,'#1e242c','#2d343e',26,26,'#b39048') // Duty Free & Books

 // Dedicated Gate Waiting Lounge Zones in front of ALL 5 gates (y=3165..3455)
 carpet(3950,3165,670,280,'#23303d','#3e546844','#8d7648') // A1 Flagship Carpet
 carpet(5330,3165,640,280,'#222931','#38465433','#5e6872') // A2 Quiet Carpet
 carpet(6685,3165,680,280,'#2e2a29','#544b4444','#947a4e') // A3 Botanical Lounge Carpet
 carpet(8100,3165,630,290,'#232922','#3f4a3c44','#827844') // A4 Tactical Mat
 westStripe(8100,3165,630);westStripe(8100,3446,630)
 carpet(9440,3165,860,285,'#242934','#454e6344','#827454') // A5 Executive Lounge Carpet
}
function westSmallCafeKiosk(x,y,title,theme='espresso'){
 // Compact glazed-shop coffee & pastry counter with dual-group espresso bar, lit glass vitrine & register.
 const wood=theme==='bakery'?'#6e4933':'#5b3f2f',trim=theme==='bakery'?'#c4964c':'#a88244'
 counter(x,y,188,38,wood);furnitureRect(x,y,188,38)
 box(x+4,y+4,180,3,trim)
 pixPanel(x+12,y+7,50,24,'#6b7781',{mat:'metal',cut:2,shadow:false})
 box(x+16,y+10,20,10,'#19232c');box(x+18,y+12,5,3,'#52e0c4');box(x+27,y+12,5,3,'#e89444')
 for(const dx of [44,54]){dot(x+dx,y+15,3.5,'#d8d4c8');dot(x+dx,y+15,1.8,'#4a2c1c')}
 pixPanel(x+70,y+7,62,24,'#26343e',{mat:'metal',cut:2,shadow:false})
 box(x+73,y+10,56,18,'#5e869933')
 for(let px=0;px<3;px++){dot(x+83+px*17,y+15,3.5,'#c7883c');dot(x+83+px*17,y+23,3.5,px===1?'#9c4248':'#b87c42')}
 register(x+148,y+17)
 searchable(x,y,188,38,title,wood);westDrawers.push(furnitureLoot.at(-1))
 furnitureLoot.at(-1).onSearch=westLootAction(title,(q)=>{
  spill(q,'cash',4+Math.floor(rnd(6)));spill(q,'hp',8+Math.floor(rnd(8)))
 })
 westLamp(x+94,y+19,'#ffd48e',150,'pendant')
}
function westDeparturesGates(){
 // =========================================================================
 // PART 1: UNIFORM GLAZED INLINE CONCOURSE SHOPS (y = 2965..3135)
 // =========================================================================
 // 1. Airside Espresso (3760..4100)
 westSign(3930,2952,'AIRSIDE ESPRESSO',136)
 westSmallCafeKiosk(3782,2984,'Coffee counter','espresso')
 drawVendingProp(3986,2984,42,36,'#466070');furnitureRect(3986,2984,42,36);searchable(3986,2984,42,36,'Cooler','#466070')
 pixPanel(4036,2984,42,36,'#4e5b65',{mat:'metal',cut:2});furnitureRect(4036,2984,42,36)
 westCafeTable(3830,3082,0,true);westCafeTable(3922,3082,1,false)

 // 2. Gateway Souvenirs & Gifts (4870..5270)
 westSign(5070,2952,'GATEWAY SOUVENIRS',158)
 pixPanel(4890,2984,36,116,'#5d4736',{mat:'wood',cut:2});products(4893,2988,30,108,1)
 furnitureRect(4890,2984,36,116);searchable(4890,2984,36,116,'Gift shelf','#5d4736')
 pixPanel(4956,2986,120,42,'#33434e',{mat:'metal',cut:4});box(4962,2992,108,30,'#507e9438')
 box(4972,3005,16,4,'#d8e2e8');box(4978,2999,4,16,'#9cb2bf');dot(5046,3007,6,'#9be2f5');dot(5046,3007,2.5,'#fff')
 furnitureRect(4956,2986,120,42);searchable(4956,2986,120,42,'Display case','#466272')
 pixPanel(5108,2986,30,30,'#626c75',{mat:'metal',cut:6});box(5114,2992,18,18,'#b85c48');furnitureRect(5108,2986,30,30)
 counter(5144,3058,104,38,'#6e513b');furnitureRect(5144,3058,104,38);register(5216,3075)
 searchable(5144,3058,104,38,'Cash register','#6e513b')
 furnitureLoot.at(-1).onSearch=westLootAction('Cash register',(q)=>{
  spill(q,'cash',5+Math.floor(rnd(7)));if(rnd(1)<.35)spill(q,'ammo',6+Math.floor(rnd(5)),0)
 })
 westLamp(5070,3050,'#ffdca2',160,'pendant')

 // 3. Flight Press & Snacks (6150..6530)
 westSign(6340,2952,'FLIGHT PRESS  ·  SNACKS',174)
 for(let k=0;k<2;k++){
  drawVendingProp(6170+k*46,2984,40,36,k?'#3b5c72':'#6c4640')
  furnitureRect(6170+k*46,2984,40,36);searchable(6170+k*46,2984,40,36,'Cooler','#486776')
 }
 pixPanel(6392,2984,116,34,'#54483c',{mat:'wood',cut:2});products(6396,2988,108,26,4)
 furnitureRect(6392,2984,116,34);searchable(6392,2984,116,34,'News shelf','#54483c')
 counter(6174,3062,92,36,'#3e4a54');furnitureRect(6174,3062,92,36);register(6240,3078)
 searchable(6174,3062,92,36,'Cash register','#3e4a54')
 westKioskBank(6412,3060,2)
 westLamp(6340,3050,'#cce6f2',155,'troffer')

 // 4. Roast & Croissant Bakery Cafe (7520..7890)
 westSign(7705,2952,'ROAST & CROISSANT',154)
 westSmallCafeKiosk(7542,2984,'Roast & Croissant','bakery')
 pixPanel(7748,2984,96,34,'#525f68',{mat:'metal',cut:2});products(7752,2988,88,26,2)
 furnitureRect(7748,2984,96,34);searchable(7748,2984,96,34,'Bakery shelf','#525f68')
 westCafeTable(7585,3082,2,false);westCafeTable(7685,3082,1,true)

 // 5. SkyMed Pharmacy + (7890..8210, shares party wall at 7890)
 westSign(8050,2952,'SKYMED PHARMACY  +',154)
 pixPanel(7910,2984,34,116,'#39544f',{mat:'metal',cut:2});products(7913,2988,28,108,2)
 furnitureRect(7910,2984,34,116);searchable(7910,2984,34,116,'Pharmacy shelf','#39544f')
 furnitureLoot.at(-1).onSearch=westLootAction('Pharmacy shelf',(q)=>{
  spill(q,'hp',14+Math.floor(rnd(10)));if(rnd(1)<.45)spill(q,'hp',8+Math.floor(rnd(6)))
 })
 pixPanel(7972,2984,110,34,'#3c5652',{mat:'metal',cut:2});products(7976,2988,102,26,0)
 furnitureRect(7972,2984,110,34);searchable(7972,2984,110,34,'Med rack','#3c5652')
 counter(7970,3062,102,36,'#425b58');furnitureRect(7970,3062,102,36);register(8045,3078)
 box(7988,3072,16,16,'#d8ece4');box(7994,3074,4,12,'#2fa86b');box(7990,3078,12,4,'#2fa86b')
 searchable(7970,3062,102,36,'Pharmacy counter','#425b58')
 westLamp(8050,3050,'#c8f7df',155,'troffer')

 // 6. Duty Free & Books Boutique (8940..9340)
 westSign(9140,2952,'DUTY FREE  ·  BOOKS',162)
 pixPanel(8960,2984,36,116,'#5c3e2c',{mat:'wood',cut:2});products(8963,2988,30,108,1)
 furnitureRect(8960,2984,36,116);searchable(8960,2984,36,116,'Bookcase','#5c3e2c')
 pixPanel(9026,2986,116,44,'#2b333d',{mat:'metal',cut:8});box(9034,2994,100,28,'#49607055')
 for(let fx=9044;fx<9128;fx+=18){dot(fx,3004,3,'#e2c678');dot(fx,3014,3,'#c88296')}
 furnitureRect(9026,2986,116,44);searchable(9026,2986,116,44,'Showcase','#3a4752')
 pixPanel(9278,2984,38,116,'#4a3c32',{mat:'wood',cut:2});products(9281,2988,32,108,0)
 furnitureRect(9278,2984,38,116);searchable(9278,2984,38,116,'Spirits shelf','#4a3c32')
 counter(9174,3060,94,36,'#343d48');furnitureRect(9174,3060,94,36);register(9238,3076)
 searchable(9174,3060,94,36,'Duty free register','#343d48')
 westLamp(9140,3050,'#fff0ca',160,'pendant')

 // =========================================================================
 // PART 2: FULL, SPACIOUS GATE WAITING LOUNGES & SEATING (y = 3165..3480)
 // =========================================================================
 // --- GATE A1 (4250): Active Flagship 777 Lounge ---
 label('A1',4295,3195,44,'#c8d2cc4a','center')
 for(const v of [3188,3260,3332]){
  westGateSeats(3980,v,5);westGateSeats(4360,v,5)
 }
 westBag(4225,3210,0);westLuggageTrolley(4170,3290,2,true)
 westDesk(4280,3395,'GATE A1')
 for(const [i,u] of [4465,4518].entries()){
  counter(u,3395,36,48,'#87949b');furnitureRect(u,3395,36,48);stampProp(monitorSprite(i===0),u+18,3408)
 }
 for(let d of [-1,1])for(let j=0;j<4;j++){
  const u=4677+d*66,v=3285+j*48
  if(j<3)box(u-2,v,4,46,'#993c2d');dot(u,v,6,'#192537');dot(u,v,3.5,'#abb6b9')
 }
 westLamp(4280,3265,'#d4eef7',185,'troffer')

 // --- GATE A2 (5620): Quiet / Closed Maintenance Gate Lounge (with full seating + recharge pods) ---
 label('A2',5620,3195,44,'#b9c7c144','center')
 for(const v of [3188,3275]){
  westGateSeats(5365,v,5);westGateSeats(5720,v,5)
 }
 for(const px0 of [5365,5500]){
  pixPanel(px0,3338,98,38,'#1c2630',{mat:'metal',cut:5});furnitureRect(px0,3338,98,38)
  pixPanel(px0+6,3344,86,24,'#354d60',{mat:'fabric',cut:3,shadow:false});box(px0+12,3340,74,2,'#4fe6ff55')
 }
 westBag(5665,3215,3);westDesk(5665,3395,'A2 CLOSED')
 pixPanel(5930,3330,44,30,'#3d596b',{mat:'metal',cut:3});box(5936,3334,20,22,'#a48842');furnitureRect(5930,3330,44,30)
 trafficCone(5995,3375);trafficCone(6047,3415);trafficCone(6095,3370,true)
 box(5982,3448,130,6,'#c49638');for(let s=5982;s<6112;s+=18)box(s,3448,9,6,'#181e24')

 // --- GATE A3 (6990): Botanical Hub + Heavy 777 Departure Lounge ---
 label('A3',7015,3188,42,'#c8d2cc4a','center')
 for(const v of [3188,3280]){
  westGateSeats(6710,v,5);westGateSeats(7155,v,5)
 }
 westPlanterBench(7005,3240,175)
 westBag(6885,3210,1);westLuggageTrolley(7225,3340,3,true)
 westDesk(6995,3395,'GATE A3')
 for(let d of [-1,1])for(let j=0;j<4;j++){
  const u=7417+d*66,v=3285+j*48
  if(j<3)box(u-2,v,4,46,'#993c2d');dot(u,v,6,'#192537');dot(u,v,3.5,'#abb6b9')
 }
 westLamp(7015,3265,'#d4eef7',185,'troffer')

 // --- GATE A4 (8360): AMC Military Airlift Crew Gate (Full Crew Seating + Ordnance Crates) ---
 label('AMC AIRLIFT  ·  GATE A4',8415,3192,13,'#a4a87844','center')
 for(const by of [3210,3290]){
  for(const bx0 of [8130,8425]){
   pixPanel(bx0,by,176,26,'#364234',{mat:'metal',cut:3});furnitureRect(bx0,by,176,26)
   for(let bx=bx0+7;bx<bx0+168;bx+=35)box(bx,by+4,29,18,'#475644')
  }
 }
 westMilitaryLoot(8625,3195,'locker');westMilitaryLoot(8625,3240,'ammo');westMilitaryLoot(8625,3280,'med')
 cargoCrate(8625,3330,44,36,'#5c5438')
 counter(8360,3395,160,42,'#444e3c');furnitureRect(8360,3395,160,42)
 stampProp(monitorSprite(true,true),8400,3412);box(8450,3404,46,24,'#242d22');box(8457,3409,12,6,'#6cf0a8')
 searchable(8360,3395,160,42,'Charter desk','#444e3c');westDrawers.push(furnitureLoot.at(-1))
 for(let d of [-1,1])for(let j=0;j<4;j++){
  const u=8787+d*66,v=3285+j*48
  if(j<3)box(u-2,v,4,46,'#b3863c');dot(u,v,6,'#192537');dot(u,v,3.5,'#b3863c')
 }
 westLamp(8415,3265,'#e0d4ac',180,'troffer')

 // --- GATE A5 (9730): Quiet East Lounge (Full Seating + Micro Work Booths) ---
 label('A5',9730,3195,44,'#93aab844','center')
 for(const v of [3188,3275]){
  westGateSeats(9475,v,5);westGateSeats(9850,v,5)
 }
 westDesk(9740,3395,'A5 NO FLIGHT')
 westLuggageTrolley(9995,3340,5,true)
 for(const py of [3185,3275,3365]){
  pixPanel(10275,py,46,62,'#25303b',{mat:'metal',cut:3});furnitureRect(10275,py,46,62)
  box(10282,py+9,20,44,'#3a5266');box(10306,py+18,10,26,'#18222a')
 }
 box(10092,3448,130,6,'#c49638');for(let s=10092;s<10222;s+=18)box(s,3448,9,6,'#181e24')
 trafficCone(10157,3415)
}
function westOpenHalls(){
 westDeparturesGates()
 // Check-In Group 1 (CHECK-IN 1–3): seamless curved collector trunks merging -> portal (5765,1620) -> Belt 1
 for(const j of [0,1,2]){
  const cx=5455+207*j
  westCheckInBay(cx,1405,1+j)
 }
 westQueueMaze(5710,1278,440,112)
 westPlanterBench(5745,1065,290)
 westLuggageTrolley(5510,1110,1,true)
 westLuggageTrolley(5935,1085,2,false)
 westFeeder([[5621,1449],[5621,1525],[5765,1525],[5765,1695],[5610,1695],[5610,1775]],2,true)
 westFeeder([[6035,1449],[6035,1525],[5765,1525]],1,true)
 westFeeder([[5828,1449],[5828,1525]],0,true)

 // Check-In Group 2 (CHECK-IN 4–6): seamless curved collector trunks merging -> portal (6565,1620) -> Belt 3
 for(const j of [0,1,2]){
  const cx=6455+200*j
  westCheckInBay(cx,1375,4+j)
 }
 westQueueMaze(6750,1248,440,112)
 westPlanterBench(7345,1055,260)
 westLuggageTrolley(6510,1085,3,true)
 westFeeder([[7020,1419],[7020,1481],[6565,1481],[6565,1730],[6495,1730]],2,true)
 westFeeder([[6620,1419],[6620,1481]],0,true)
 westFeeder([[6820,1419],[6820,1481]],0,true)

 // East Baggage (Belts 3 & 4) -> Security X-Ray Check Transfer Conveyors through x=6900 wall portals
 westFeeder([[6795,1995],[6952,1995]],1,false)
 westFeeder([[6795,2270],[6795,2245],[6952,2245]],1,true)

 // Extra Check-In Hall gameplay furniture & architectural details filling dead space cleanly
 // 1. Central Airport Information & Concierge Desk below Atrium Compass Rose (searchable Info desk!)
 pixPanel(6430,1124,156,52,'#624734',{mat:'wood',cut:5});furnitureRect(6430,1124,156,52)
 box(6434,1127,148,4,'#b5924a');stampProp(monitorSprite(true,true),6468,1144);stampProp(keyboardSprite(),6468,1160)
 for(let bx=6515;bx<6565;bx+=14)box(bx,1138,10,16,bx%28?'#4d7894':'#d4aa52')
 searchable(6430,1124,156,52,'Desk','#624734');westDrawers.push(furnitureLoot.at(-1))
 westLamp(6508,1148,'#ffe1a2',165,'pendant')

 // 2. Oversize Baggage Scale & Freight Crate between Check-In 3 & 4 (clear of portal/doors)
 pixPanel(6200,1385,68,54,'#3c4750',{mat:'metal',cut:3});furnitureRect(6200,1385,68,54)
 box(6208,1393,52,32,'#212b33');cargoCrate(6216,1397,32,24,'#835e3c')
 searchable(6200,1385,68,54,'Parcel','#835e3c')

 // 3. Twin Illuminated USB Charging Pillars + Side Bench (clear of station 7070,940 & case 6240,1170)
 for(const [px0,py0] of [[5920,945],[7240,1015]]){
  pixPanel(px0-18,py0-14,36,28,'#2a3540',{mat:'metal',cut:4});furnitureRect(px0-18,py0-14,36,28)
  box(px0-12,py0-8,24,4,'#4fe6ff');box(px0-12,py0+4,24,4,'#4fe6ff')
  westLamp(px0,py0,'#7ceeff',95,'ambient')
 }
 // 4. North Wall Water Fountains, Lootable Trash Bins, Entrance Floor Mats & Wet-Floor Cones
 for(const mx of [6040,6960]){
  box(mx-46,712,92,38,'#1b2229');box(mx-42,715,84,32,'#27313b')
  trafficCone(mx+54,745,true);trafficCone(mx-56,748,false)
 }
 for(const [bx,by] of [[5525,816],[6215,718],[7200,816]]){
  pixPanel(bx,by,28,26,'#364d42',{mat:'metal',cut:3});box(bx+5,by+5,18,16,'#18221d')
  furnitureRect(bx,by,28,26);searchable(bx,by,28,26,'Bin','#364d42')
 }
 // Architectural check-in troffer strips along walkways + wall sconces flush on north piers
 for(const lx of [5560,5860,6160,6460,6820,7160])westLamp(lx,1195,'#d4eef7',185,'troffer')
 for(const lx of [5560,6280,6740,7120])westLamp(lx,1565,'#d4eef7',175,'troffer')
 for(const [wx,wy] of [[5678,809],[6222,709],[6776,709],[7305,809],[7780,912]])westLamp(wx,wy,'#cce9f5',160,'sconce')

 westCafeStand()
 westEastArrivalServices()
 westKioskBank(6055,1155,3)
 westATMBank(8045,1045)
 for(const [x,y] of [[7955,1275]]){
  drawLockerRow(x,y,4,28,34,'#5e706e');furnitureRect(x,y,112,34);searchable(x,y,112,34,'Locker','#5e706e')
 }
 for(const [bx,by,seed] of [[5780,910,0],[6200,930,1],[6805,930,2],[7420,915,3],[5295,1515,4],[7540,1525,5]]){
  westBag(bx,by,seed);furnitureRect(bx,by,26,18)
 }
 westBoard(6500,784);westBoard(6850,2910);westBoard(9520,2920)
 for(const [x,y,t,w] of [[3700,3225,'←  B GATES / BISTRO',168],[9630,2795,'STAFF CORRIDOR ↑',158]])westSign(x,y,t,w)
 westSecurity()
}
function westDecor(){
 const R=seeded(912)
 area(0,0,X,Y,'#151f28',192)
 // Continuous 96px weathered airport concrete apron across the entire west & south airside ramp
 // so Rotunda, B1-B6, Satellite Link, Executive Ramp, Departures & A1-A5 share one seamless surface.
 for(let v=1536;v<Y;v+=96){
  const maxU=v<2304?4800:X
  for(let u=0;u<maxU;u+=96){
   const h0=wallHash(u,v)
   box(u,v,94,94,['#232d36','#26313a','#202a32','#28333d'][Math.floor(h0*4)])
   box(u,v+94,96,2,'#141c23');box(u+94,v,2,96,'#141c23')
   box(u+3,v+3,2,2,'#36445055');box(u+89,v+89,2,2,'#0d141a88')
   if(h0<.14)stroke(u+14,v+22,u+42+h0*60,v+34+h0*80,1,'#0d141a66',ctx)
  }
 }
 pavingSkin('apron',0,1536,4800,768)
 pavingSkin('apron',0,2304,X,Y-2304)
 // Faint micro-aggregate grit across the apron slabs so textures match interior concrete fidelity
 for(let j=0;j<14000;j++){
  const gx=Math.floor(R()*X),gy=2304+Math.floor(R()*(Y-2304))
  box(gx,gy,1+Math.floor(R()*3),1,R()<.5?'#0a111866':'#cdd9c422')
 }
 // Weathered South Taxiway Alpha (y=5310..5570) & West Airside Taxilane Bravo (x=360..620)
 westWeatherRoad(160,5310,X-260,260,false,R,true)
 westWeatherRoad(360,1800,3770,260,true,R,true)
 box(160,5312,X-260,3,'#998146');box(160,5565,X-260,3,'#998146')
 box(362,1800,3,3515,'#998146');box(615,1800,3,3768,'#998146')
 for(let u=220;u<X-120;u+=68){
  if(wallHash(u,5438)<.86)wornStripe(u,5438,38,4,'#a48b4b')
  if(u%136===16){box(u+16,5438,5,4,'#3e9c78');glow(u+18,5440,16,'#3e9c7826')}
  if(u%204===16){
   box(u,5300,6,6,'#18222a');dot(u+3,5303,2,'#5392b4');glow(u+3,5303,13,'#5392b424')
   box(u,5574,6,6,'#18222a');dot(u+3,5577,2,'#5392b4');glow(u+3,5577,13,'#5392b424')
  }
 }
 for(let v=1840;v<5320;v+=68){
  if(wallHash(488,v)<.86)wornStripe(488,v,4,38,'#a48b4b')
  if(v%136===4){box(488,v+16,4,5,'#3e9c78');glow(490,v+18,16,'#3e9c7826')}
  if(v%204===4){
   box(350,v,6,6,'#18222a');dot(353,v+3,2,'#5392b4');glow(353,v+3,13,'#5392b424')
   box(624,v,6,6,'#18222a');dot(627,v+3,2,'#5392b4');glow(627,v+3,13,'#5392b424')
  }
 }
 // Swept amber lead-in lines from Taxiway Alpha up into Gate Stands A1-A5 & West Taxilane into B1-B3
 for(const sx of westStands){
  ctx.beginPath();ctx.moveTo(sx-120,5438);ctx.quadraticCurveTo(sx,5438,sx,5240)
  ctx.strokeStyle='#9b8045';ctx.lineWidth=4;ctx.stroke()
  box(sx-2,4940,4,310,'#977d44')
  box(sx-32,5306,64,4,'#a48b4b');box(sx-32,5312,64,2,'#161e26')
 }
 ctx.beginPath();ctx.moveTo(1630,3620);ctx.lineTo(1630,2240);ctx.quadraticCurveTo(1630,2100,1480,2100);ctx.lineTo(490,2100)
 ctx.strokeStyle='#9b8045';ctx.lineWidth=4;ctx.stroke()
 // Vacant West Gate Bridge B2/B3 lead-in lines meeting Taxilane Bravo cleanly
 for(const vy of [4340,4840]){
  ctx.beginPath();ctx.moveTo(490,vy);ctx.lineTo(295,vy)
  ctx.strokeStyle='#947d4888';ctx.lineWidth=3;ctx.stroke()
 }
 // Weathered Continuous East-West Head-of-Stand Service Road (x=620..10450, y=3500..3700)
 // plus North-South Apron Link Road (x=2690..2860, y=3500..4760) beside Rotunda & Private Jet ramp
 westWeatherRoad(620,3500,9830,200,false,R,false)
 westWeatherRoad(2690,3500,1260,170,true,R,false)
 for(let x=620;x<10450;x+=96){
  const wear=wallHash(x,3597)
  if(wear>.18)wornStripe(x,3597,wear>.7?40:50,3,'#88908e')
  for(const y of [3514,3682])if(wallHash(x,y)>.12)box(x,y,88,3,'#7e7454')
  box(x,3500,96,2,'#555f66');box(x,3698,96,2,'#555f66')
 }
 box(620,3514,6,170,'#919896')
 for(let y=3716;y<4740;y+=72)if(wallHash(2773,y)>.15)box(2773,y,4,38,'#88908e')
 box(2692,3700,3,1060,'#7e7454');box(2855,3700,3,1060,'#7e7454')
 // Pedestrian zebra crosswalks & muted GSE staging bays east/underneath Satellite Link (wider stalls for full-size trucks)
 for(let cy=3516;cy<3684;cy+=16)wornStripe(2915,cy,44,8,'#91989677')
 for(const bx of [3280,3462]){
  ctx.strokeStyle='#7a827877';ctx.lineWidth=2;ctx.strokeRect(bx,3732,168,122)
  box(bx+10,3742,148,102,'#19222a88')
 }
 for(const bx of [3125,3300,3475]){
  ctx.strokeStyle='#7a827877';ctx.lineWidth=2;ctx.strokeRect(bx,3880,152,118)
  box(bx+10,3890,132,98,'#19222a88')
 }
 // Paint outside Airport Tarmacs & plane aprons directly onto the continuous slab grid
 for(const b of westRooms)if(b.outside)westTarmac(b,seeded(b.x))
 for(const {x,y,d,gate} of westPlanes)westPlace(x,y-100*d,()=>{
  westApron(true,x===westAirlift.x)
 },d)
 // Empty stands share the same markings and service bays without square outer seams
 for(const x of westStands)if(!westPlanes.some(b=>b.x===x))westPlace(x,3700,()=>westApron(false))
 // GSE Staging & Muted Full-Scale Vehicles along Head-of-Stand Service Road (A1-A5)
 for(const [i,x] of westStands.entries()){
  for(let u=x-545;u<x-278;u+=48){
   cargoCrate(u,3620,41,38,'#685944');box(u+18,3620,5,38,'#262923')
  }
  if(i===0){westFuelTruck(x+220,3554,0);westFollowMe(x-195,3552,.06)}
  else if(i===1){westGSELift(x+215,3554,pi,false);westCivilianCar(x-220,3554,-.04,'#4d5964')}
  else if(i===2){westPatrolTruck(x+208,3556,pi,false);westFuelTruck(x-185,3554,0)}
  else if(i===3){westMilitaryVehicle(x+225,3555,pi,'truck',false);westPatrolTruck(x-190,3556,0,false)}
  else{westFollowMe(x+210,3554,pi);westCivilianCar(x-210,3554,.05,'#676050')}
  for(let k=0;k<4;k++)trafficCone(x-153+k*34,3655)
  westPuddle(x-380+((i*97)%160),3585+((i*43)%75),.95+(i%3)*.15,i*.35)
  westPuddle(x+340-((i*83)%140),5180+((i*61)%90),1.05+(i%2)*.2,-i*.25)
 }
 // Vehicles, Cargo Dollies, Full-Size Fuel/Hi-Lift Trucks, Cars & Puddles east of Satellite Link
 westFuelTruck(3364,3793,.03)
 westGSELift(3546,3793,pi-.04,true)
 westCivilianCar(3201,3939,-.04,'#606a72')
 westCivilianCar(3376,3939,pi+.03,'#46525c')
 westPatrolTruck(3551,3939,0,false)
 westFollowMe(2980,3625,-.12)
 for(const ux of [2460,2560,2660])for(let j=0;j<2;j++){
  box(ux+j*46,3560,3,86,'#81837288');cargoCrate(ux+5+j*46,3574,38,44,'#6e644e')
 }
 westPuddle(2920,3360,1.0,.25);westPuddle(2760,3625,1.1,-.18)
 westPuddle(2770,4460,.95,.42);westPuddle(3180,4240,1.15,-.3)
 westPuddle(3380,4460,1.0,.15)
 // West Terminal Ramp & Rotunda Airfield (B1, Vacant B2-B6, Taxiway Bravo) — muted cars, lifts, fuel & puddles
 westPuddle(1180,2620,1.15,.22);westPuddle(2180,2880,1.05,-.35)
 westPuddle(760,3280,.95,.12);westPuddle(810,4520,1.1,.38)
 westPuddle(1180,5450,1.2,-.14);westPuddle(1770,5480,1.1,.18);westPuddle(2420,5420,1.25,-.22)
 westGSELift(2240,3260,-pi/2+.08,true)
 westFuelTruck(1080,3180,1.42)
 westFollowMe(820,3555,0)
 westCivilianCar(2340,2820,.2,'#5d646b')
 westCivilianCar(740,4110,pi/2-.12,'#495661')
 westGSELift(1760,5410,0,false)
 westFuelTruck(2380,5430,pi)
 for(const bx of [2240,2420])cargoCrate(bx,3390,42,40,'#6e6248')
 for(const [lx,ly] of [[860,3470],[1240,3470],[2380,3470],[2920,3470],[3380,3470],[2660,4120],[2660,4560]])lamp(lx,ly,'#9cc4de',175)
 for(const b of westRooms){
  const {x,y,w,h,outside,shape}=b
  if(outside)continue
  ctx.save()
  if(shape){ctx.beginPath();poly(shape.map(([u,v])=>[x+u,y+v]),null);ctx.clip()}
  area(x,y,w,h,b.tone,32)
  for(let j=0;j<w*h/170;j++)box(x+Math.floor(R()*w),y+Math.floor(R()*h),1+Math.floor(R()*3),2,R()<.5?'#070d1455':'#dbe6cf27')
  if(!shape)for(const d of [17,23]){
   ctx.strokeStyle=d===17?'#1019288a':'#c39e6159';ctx.lineWidth=2;ctx.strokeRect(x+d,y+d,w-2*d,h-2*d)
  }else{
   poly(shape.map(([u,v])=>[x+u,y+v]),null,'#1019288a',18)
   poly(shape.map(([u,v])=>[x+u,y+v]),null,'#c39e6159',4)
  }
  if(b.name!=='Rotunda')westTilework(b)
  if(b.name!=='Rotunda'){
   const service=b.name.startsWith('Staff')
   const industrial=['Cargo','Power','ATC','Baggage'].includes(b.name)
   surfaceFinish(x,y,w,h,service?'steel':industrial?'concrete':'terminal',industrial?64:32)
  }
  if(b.name==='Departures')westDeparturesZones()
  if(b.name==='Arrivals')westEntranceMedallion(6500,985)
  if(b.name==='Cargo'){
   // 2-Room Cargo Freight Office flooring (Dispatch Room carpet tiles + Supervisor laminate & rug)
   for(let u=8250;u<8600;u+=28)for(let v=2180;v<2364;v+=28){
    box(u,v,26,26,((u+v)/28)&1?'#2a3540':'#303c48')
   }
   box(8250,2374,350,186,'#443528')
   for(let v=2374;v<2560;v+=12)box(8250,v,350,1,'#2d2219')
   box(8454,2448,136,102,'#26313a');box(8458,2452,128,94,'#384854')
   label('OFFICE',8425,2280,12,'#93aab844','center')
   label('SUPERVISOR',8425,2440,11,'#c9b27a44','center')
  }
  if(b.name==='Armory'||b.name==='Police')westPrecinctFloors(b)
  ctx.restore()
 }
 westLink()
 for(const {x,y,d,offset,reach} of westPlanes)westPlace(x,y-100*d,()=>{
  if(x===westAirlift.x)ctx.drawImage(westOlive,-685,0)
  westPlane(0,100,x===westAirlift.x);westBridge(offset,reach)
 },d)
 for(const {x,y,d,offset,reach} of westEmptyStands)westPlace(x,y-100*d,()=>westBridge(offset,reach,true),d)
 // Exterior concrete & steel stairs descending from Staff Passage (8580,1000) to outdoor ATC Radar Tower apron
 box(8526,918,108,82,'#19222a')
 box(8534,922,92,76,'#26313a')
 for(let step=0;step<7;step++){
  const sy=992-step*10,shade=['#606c74','#56626a','#4d5860','#444f57','#3c464e','#353f46','#2e373e'][step]
  box(8538,sy-9,84,9,shade);box(8538,sy-2,84,2,'#c99c44aa');box(8538,sy-9,84,1,'#8796a0')
 }
 for(const hx of [8528,8622]){
  box(hx,920,10,78,'#151c22');box(hx+2,922,6,74,'#6d7d88');furnitureRect(hx,920,10,78)
 }
 westStripe(8536,910,88);trafficCone(8516,918);trafficCone(8642,918)
 westOpenHalls()
 westLounge()
 westPlace(-2450,1690,()=>{
  westTilework({name:'Rotunda',x:3400,y:2200,w:1700,h:1400})
  // Compass rose inlaid in worn brass and slate.
  rot(4250,2900,0,()=>{
   for(const [r,col] of [[283,'#1a2631'],[279,'#a88a51'],[273,'#363b40'],[255,'#977a4d'],[250,'#42474a'],[201,'#242e37'],[197,'#645f53']])dot(0,0,r,col)
   for(let i=0;i<96;i++)rot(0,0,i*pi/48,()=>box(-1,-271,2,i%4?7:15,'#dab874'))
   for(let i=0;i<8;i++)rot(0,0,i*pi/4,()=>{
    for(let d of [-1,1])poly([[0,-(i%2?178:245)],[d*42,-86],[0,0]],d<0?'#b3965c':'#293741','#202731',2)
   })
   dot(0,0,50,'#ad915c');dot(0,0,46,'#223039');label('WBI',0,11,35,'#cfb479','center')
  })
  westSatellite()
 })
 westBelt([[4925,1945],[4925,2580],[5360,2580],[5360,2310],[5125,2310],[5125,2000],[5360,2000],[5360,1945]],0)
 westBelt([[5535,1775],[5535,2265],[6085,2265],[6085,1775],[5885,1775],[5885,2030],[5685,2030],[5685,1775]],1)
 westBelt([[5495,2335],[5495,2645],[6145,2645],[6145,2475],[5795,2475],[5795,2335]],2)
 westBelt([[6190,1730],[6190,2200],[6795,2200],[6795,1955],[6495,1955],[6495,1730]],3)
 westBelt([[6280,2270],[6280,2625],[6795,2625],[6795,2415],[6525,2415],[6525,2270]],4)
 westRenderConveyorLayers()
 // Compact Backup Power & Switchgear Room (4540..4800, y=1960..2260)
 box(4552,1972,236,276,'#242c33')
 box(4556,1988,88,86,'#252c3166');westStripe(4556,1988,88);westStripe(4556,2070,88)
 drawGeneratorProp(4570,2006,64,46);furnitureRect(4570,2006,64,46)
 searchable(4570,2006,64,46,'Generator','#647638');bank.gen=furnitureLoot.at(-1);bank.gen.kind='generator'
 for(const [rx,ry] of [[4558,2168],[4600,2168]]){
  drawServerRack(rx,ry,38,72);furnitureRect(rx,ry,38,72)
 }
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.moveTo(4587+j*7,2052)
  ctx.bezierCurveTo(4572,2095+j*7,4638,2122,4585+j*12,2168)
  ctx.strokeStyle=['#12181e','#252c31','#8f623a'][j];ctx.lineWidth=4;ctx.stroke()
 }
 pixPanel(4718,1976,48,22,'#49565e',{mat:'metal',cut:2});box(4724,1980,36,12,'#19232b');furnitureRect(4718,1976,48,22)
 lamp(4660,2110,'#ffd994',150)
 for(const [x,y,l,vertical,staff] of [[8172,1070,1570,true,true],[8280,2645,1510,false,true],[8280,1075,1510,false,true],[9400,1150,1420,true,true]]){
  rot(x,y,vertical?pi/2:0,()=>{
   for(let side of [-1,1]){
    box(0,side*48,l,3,staff?'#d6a055':'#73b7cf')
    for(let i=0;i<l-50;i+=64)box(i,side*42,42,2,'#bbcbce')
   }
   for(let i=84;i<l;i+=178)for(let d of [-1,1])
    poly([[i,d*14],[i,d*28],[i+d*12,d*21]],staff?'#dea853':'#8cb9c9')
  })
 }
 for(const [x,y,t] of [[8580,1075,'↑ ATC TOWER (OUTSIDE)'],[9610,1075,'OPERATIONS'],[9650,1222,'ARMORY']])westSign(x,y,t,158)
 // Redesigned octagonal ATC Radar Control Cab (8365..8795, y = 315..745): raised cab flooring, cable raceways & angled workstations flush against slanted walls
 {
  const cx=8580,cy=530
  // Raised anti-static steel control floor grid & cable trench ring
  ctx.save()
  ctx.beginPath()
  const oct=[[126,0],[304,0],[430,126],[430,304],[304,430],[126,430],[0,304],[0,126]]
  oct.forEach(([ox,oy],i)=>i?ctx.lineTo(8365+ox,315+oy):ctx.moveTo(8365+ox,315+oy))
  ctx.closePath();ctx.clip()
  for(let u=8365;u<8795;u+=32)for(let v=315;v<745;v+=32){
   box(u,v,31,31,((u+v)>>5)%2?'#27313b':'#2c3742')
   dot(u+3,v+3,1,'#4a5b69');dot(u+28,v+28,1,'#182028')
  }
  // Sub-floor avionics cable raceways leading to North, NW, NE, SW & SE stations
  for(const [rx,ry,ang] of [[cx,350,pi/2],[8448,400,-pi/4],[8712,400,pi/4],[8448,660,pi/4],[8712,660,-pi/4]]){
   stroke(cx,cy,rx,ry,16,'#182027',ctx);stroke(cx,cy,rx,ry,10,'#222c35',ctx)
   stroke(cx,cy,rx,ry,2,'#c89c4266',ctx)
  }
  // Center compass emblem & Runway 09R tactical floor inlay (completely walkable)
  dot(cx,cy,44,'#1a232b');dot(cx,cy,41,'#293844');dot(cx,cy,32,'#1e2831')
  box(cx-28,cy-1,56,2,'#62839966');box(cx-1,cy-28,2,56,'#62839966')
  label('ATC · 09R',cx,cy+4,11,'#c9b478aa','center')
  // Entry hazard bar inside South keycard door
  box(8538,722,84,8,'#1b2126')
  for(let hx=8542;hx<8618;hx+=12)box(hx,724,6,4,'#c99a3e')
  ctx.restore()

  const angledBox=(ax,ay,len,thick,ang)=>{
   const n=Math.max(2,Math.ceil(len/20)),tx=Math.cos(ang),ty=Math.sin(ang),hs=Math.max(14,thick-4)
   for(let i=0;i<n;i++){
    const o=(i/(n-1)-.5)*(len-hs)
    furnitureRect(ax+tx*o-hs/2,ay+ty*o-hs/2,hs,hs)
   }
  }
  // 1. North Master Transponder & 09R Beacon Desk (under North panoramic window)
  pixPanel(8534,334,92,36,'#323f4a',{mat:'metal',cut:3,shadow:true})
  box(8540,338,80,24,'#1d262e');box(8544,340,28,12,'#111e26');box(8546,342,24,8,'#42889c')
  box(8576,340,18,12,'#28323a');dot(8585,346,3.5,'#b83a32') // Emergency beacon switch
  box(8598,340,18,12,'#1b242b');box(8600,342,14,3,'#e0b44e');box(8600,347,10,2,'#5ee89b')
  box(8542,356,76,4,'#4e5d68')
  furnitureRect(8534,334,92,36)
  searchable(8534,334,92,36,'ATC beacon','#3a4a58');furnitureLoot.at(-1).kind='beacon'
  westSign(8580,384,'09R BEACON',106)
  lamp(8580,368,'#b0e4f5',145)

  // 2. NW 45° Angled Primary Radar Workstation (-pi/4 flush against NW slanted windows)
  rot(8448,400,-pi/4,()=>{
   pixPanel(-50,-16,100,32,'#3c4954',{mat:'metal',cut:3,shadow:true})
   box(-46,-12,92,24,'#222c34')
   box(-42,-9,22,15,'#15222a');box(-40,-7,18,11,'#497d8e')
   box(18,-9,24,15,'#2d3840');box(20,-7,10,4,'#f0be58');box(20,-1,18,3,'#78a0b2')
  })
  angledBox(8448,400,98,30,-pi/4)
  searchable(8448-26,400-26,52,52,'Desk','#445360')
  Object.assign(furnitureLoot.at(-1),{drawAng:-pi/4,w:92,h:30});westDrawers.push(furnitureLoot.at(-1))
  rot(8472,424,-pi/4+pi,()=>stampProp(chairSprite('#34404a','office'),-9,-9))
  lamp(8448,402,'#ffda98',120)

  // 3. NE 45° Angled Flight-Comms & Approach Radar Workstation (+pi/4 flush against NE slanted windows)
  rot(8712,400,pi/4,()=>{
   pixPanel(-50,-16,100,32,'#3c4954',{mat:'metal',cut:3,shadow:true})
   box(-46,-12,92,24,'#222c34')
   box(-42,-9,24,15,'#28323c');box(-40,-7,9,5,'#72c9b8');box(-28,-7,8,5,'#d4a652')
   box(18,-9,22,15,'#15222a');box(20,-7,18,11,'#4d8898')
  })
  angledBox(8712,400,98,30,pi/4)
  searchable(8712-26,400-26,52,52,'Desk','#445360')
  Object.assign(furnitureLoot.at(-1),{drawAng:pi/4,w:92,h:30});westDrawers.push(furnitureLoot.at(-1))
  rot(8688,424,pi/4+pi,()=>stampProp(chairSprite('#34404a','office'),-9,-9))
  lamp(8712,402,'#a4e6de',120)

  // 4. Compact Telemetry Instrument Sills under West & East observation windows
  for(const [sx,ang] of [[8386,pi/2],[8774,-pi/2]]){
   rot(sx,530,ang,()=>{
    pixPanel(-38,-11,76,22,'#384550',{mat:'metal',cut:2,shadow:true})
    box(-32,-7,22,14,'#1c252d');box(-30,-5,18,4,'#d9ceb4');box(6,-7,24,14,'#24313b')
    box(9,-4,10,8,'#4f8498');dot(25,0,2.5,'#72ee9c')
   })
   furnitureRect(sx-11,530-38,22,76)
  }

  // 5. SW 45° Angled Crew Steel Lockers (+pi/4 flush against SW bulkhead)
  rot(8446,662,pi/4,()=>{
   pixPanel(-44,-14,88,28,'#465660',{mat:'metal',cut:2,shadow:true})
   for(let lx=-40;lx<38;lx+=22){
    box(lx,-10,20,20,'#2c3840');box(lx+2,-8,16,3,'#627480');box(lx+2,-2,16,2,'#192026');box(lx+15,4,3,4,'#cfd8dc')
   }
  })
  angledBox(8446,662,88,28,pi/4)
  searchable(8446-24,662-24,48,48,'Lockers','#465660')
  furnitureLoot.at(-1).drawAng=pi/4

  // 6. SE 45° Angled Avionics Server & Breaker Cabinet (-pi/4 flush against SE bulkhead)
  rot(8714,662,-pi/4,()=>{
   pixPanel(-44,-14,88,28,'#2c363e',{mat:'metal',cut:2,shadow:true})
   for(let sx=-38;sx<36;sx+=26){
    box(sx,-10,22,20,'#171e24');box(sx+2,-8,18,5,'#32424e')
    dot(sx+6,-5,1.5,'#5cf29c');dot(sx+12,-5,1.5,'#f2b33d')
    for(let gy=-1;gy<=6;gy+=3)box(sx+3,gy,16,1.5,'#2a353e')
   }
  })
  angledBox(8714,662,88,28,-pi/4)
  searchable(8714-24,662-24,48,48,'Cabinet','#2c363e')
  furnitureLoot.at(-1).drawAng=-pi/4

  // Distributed map-wide airport emergency alarm strobe fixtures (activate when 09R beacon is triggered!)
  const beaconPts=[
   [8580,342],[8210,530],[9020,530],[9460,500],[9300,260],[9710,500],
   [6500,322],[5720,520],[7280,520],[6500,718],[5040,1080],[6150,1220],[7500,1150],
   [5850,2150],[4580,1790],[4670,2110],[7450,2150],[8780,1450],[8780,2250],[9650,1460],[9650,2210],
   [4100,3100],[5620,3100],[7480,3100],[9730,3100],[1800,4550],[3100,3750]
  ]
  beaconPts.forEach(([bx,by],i)=>{
   westAlarmBeacons.push({x:bx,y:by,phase:(i%4)*.45})
   box(bx-4,by-4,8,8,'#1b2128');dot(bx,by,2.5,'#5e1a1a')
  })
 }
 // Outdoor tarmac apron details around the tower (keeping 360° walkway wide open)
 for(const [cx,cy] of [[8210,235],[8210,835],[8945,235],[8945,835]]){
  cargoCrate(cx,cy,44,38,'#6a5840');furnitureRect(cx,cy,44,38);searchable(cx,cy,44,38,'Box','#6a5840')
  lamp(cx+60*(cx<8500?1:-1),cy+20,'#b8d8eb',185)
 }
 westPlace(1900,-700,()=>{
  drawPadH(7560,1200,152,'#a8aea8','#c7a45b',R)
  label('09R',7280,1230,94,'#c5caba80','center')
  for(let i=0;i<6;i++)box(7735+i*22,1010,13,245,'#afbbba77')
 })
 westCheckpoint()
 westAirfieldBlockade()
 westPlace(2250,-4580,()=>{
  bus(4510,5110,false,'#936332')
  // Physics drop-off cars parked clear of the protruding vestibule walls, sliding doors & crosswalk
  for(const [cx,cy] of [[3415,5322],[3690,5036],[3940,5162],[5085,5322]])car(cx,cy,false,cx===3690?'#c9cfc3':'#586377',cx===3690)

  for(let x of [3350,3650,4790,5110])for(let i=0;i<4;i++)trafficCone(x+i*33,4895)
 })
 westPlace(-2550,3170,()=>{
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
 })
 function papers(x,y){
  for(let j=0;j<13;j++)rot(x+(R()-.5)*135,y+(R()-.5)*90,(R()-.5)*2,()=>{
   box(1,1,13,8,'#0a121988');box(0,0,13,8,'#b7b3a4')
   box(0,0,3,8,j%3?'#405c72':'#966245');box(4,2,7,1,'#545456');box(5,4,4,1,'#858581')
  })
 }
 for(const {x} of westPlanes.filter(b=>b.d>0))papers(x-120,3400)
 for(const [x,y] of [[1480,4590],[2020,4900],[5630,2300],[6710,1750],[8450,650],[8870,1800],[9650,2310],[6340,1160]])papers(x,y)
 for(const q of westExits)drawDebrisClutter(q.x-westX,q.y-westY,185,R)
}
function westLighting(){
 for(const l of lights)l.bank=true
 const inPoly=(px,py,b)=>{
  if(!b.shape)return px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h
  let ok=false,pts=b.shape,rx=px-b.x,ry=py-b.y
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   const [xi,yi]=pts[i],[xj,yj]=pts[j]
   if((yi>ry)!==(yj>ry)&&rx<(xj-xi)*(ry-yi)/(yj-yi)+xi)ok=!ok
  }
  return ok
 }
 for(const b of blocks){
  if(b.name==='Satellite link')continue
  if(b.name==='ATC'){
   for(const cx of [8505,8655]){lamp(cx,530,'#8ad8f0',145);const l=lights.at(-1);l.bank=true;l.kind='troffer'}
   bank.dark.push(b);continue
  }
  const cargo=b.name==='Cargo'
  const {x,y,w,h}=b,n=Math.ceil(w/(cargo?380:270)),m=Math.ceil(h/(cargo?380:260))
  if(/^(777|C-17) • /.test(b.name)){
   for(let v=y+155;v<y+h;v+=172)for(let d of [-1,1]){
    const military=b.name==='C-17 • A4'
    lamp(x+190+d*(military?112:80),military?y+185+Math.round((v-y-155)/172)*159:v,'#afd5e5',112);lights.at(-1).bank=true
   }
   bank.dark.push(b);continue
  }
  const cold=/Bridge|777|C-17|Tower|ATC|Cargo|Engineering|Screening|Staff|Passport/.test(b.name)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   let u=Math.round(x+(i+.5)*w/n),v=Math.round(y+(j+.5)*h/m)
   const hit=(a,d)=>!inPoly(a,d,b)||westSigns.some(s=>Math.abs(a-s.x)<s.w/2+12&&Math.abs(d-s.y)<28)||walls.some(r=>a>=r.x-18&&a<=r.x+r.w+18&&d>=r.y-15&&d<=r.y+r.h+15)||westCatwalks.some(cw=>a>=cw.x-26&&a<=cw.x+cw.w+26&&d>=cw.y-16&&d<=cw.y+cw.h+16)
   const offset=[[0,0],[0,-42],[0,42],[-48,0],[48,0]].find(([a,d])=>!hit(u+a,v+d))
   if(!offset)continue
   u+=offset[0];v+=offset[1]
   if(b.name==='Rotunda'&&Math.hypot(u-1800,v-4590)<170)continue
   lamp(u,v,cargo?'#6fa4be':cold?'#9bd7ef':(i+j)%3?'#ffe0a1':'#bce3e8',cargo?132:182)
   const l=lights.at(-1);l.bank=b.name!=='Power';l.kind=/Arrivals|Skybrew Café|Bureaux Exchange|Travel Mart|Passport control|Screening/.test(b.name)?'ambient':'troffer'
   if(cargo&&wallHash(u,v)<.78)l.flicker=true
  }
  if(b.name!=='Power')bank.dark.push(b)
 }
}
function westDetails(t){
 // Continue the identical grass tile where the northern verge runs past y=0.
 if(p.y-westY<350*view()){
  c.save();c.translate(westX,westY)
  c.beginPath();c.rect(0,-1056,X,1056);c.clip()
  for(let u=0;u<X;u+=1952)c.drawImage(westVerge,u,-976)
  c.restore()
 }
 westRadar(t);westBeltArt();westTravelators(true);wetStreet(t)
 // Render short industrial gridmetal stair-bridges ON TOP of single conveyor runs & passing luggage!
 for(const cw of westCatwalks){
  const cx=westX+cw.x,cy=westY+cw.y
  if(cx+cw.w<p.x-720*view()||cx>p.x+720*view()||cy+cw.h<p.y-420*view()||cy>p.y+420*view())continue
  box(cx+2,cy+3,cw.w,cw.h,'#050a1080')
  if(!cw.v){
   // Left & right ascending gridmetal stairs (22px each) + central elevated mesh deck
   box(cx,cy,cw.w,cw.h,'#182129');box(cx+2,cy+3,cw.w-4,cw.h-6,'#2b3742')
   for(let i=0;i<4;i++){
    const sxL=cx+2+i*5,sxR=cx+cw.w-6-i*5,shade=['#2f3c47','#3a4854','#455562','#526370'][i]
    box(sxL,cy+4,4,cw.h-8,shade);box(sxL+3,cy+4,1,cw.h-8,'#8596a3')
    box(sxR,cy+4,4,cw.h-8,shade);box(sxR,cy+4,1,cw.h-8,'#8596a3')
   }
   box(cx+22,cy+3,cw.w-44,cw.h-6,'#32404c')
   for(let u=cx+24;u<cx+cw.w-23;u+=5)for(let v=cy+5;v<cy+cw.h-5;v+=5)box(u,v,3,3,'#1a232b')
   for(const ry of [cy,cy+cw.h-3]){box(cx,ry,cw.w,3,'#141b22');box(cx+1,ry+1,cw.w-2,1,'#7a8a96')}
  }else{
   box(cx,cy,cw.w,cw.h,'#182129');box(cx+3,cy+2,cw.w-6,cw.h-4,'#2b3742')
   for(let i=0;i<4;i++){
    const syT=cy+2+i*5,syB=cy+cw.h-6-i*5,shade=['#2f3c47','#3a4854','#455562','#526370'][i]
    box(cx+4,syT,cw.w-8,4,shade);box(cx+4,syT+3,cw.w-8,1,'#8596a3')
    box(cx+4,syB,cw.w-8,4,shade);box(cx+4,syB,cw.w-8,1,'#8596a3')
   }
   box(cx+3,cy+22,cw.w-6,cw.h-44,'#32404c')
   for(let u=cx+5;u<cx+cw.w-5;u+=5)for(let v=cy+24;v<cy+cw.h-23;v+=5)box(u,v,3,3,'#1a232b')
   for(const rx of [cx,cx+cw.w-3]){box(rx,cy,3,cw.h,'#141b22');box(rx+1,cy+1,1,cw.h-2,'#7a8a96')}
  }
 }
 for(const d of westDetectors){
  const dx=westX+d.x,dy=westY+d.y
  if(Math.abs(dx-p.x)>700||Math.abs(dy-p.y)>420)continue
  const trip=time-(d.trippedAt??-99)<8,pulse=trip&&Math.sin(t*22)>0
  box(dx-27,dy-10,54,8,'#1b242c');box(dx-25,dy-8,50,4,'#3a4954')
  const ledCol=!terminalPower()?'#3b464e':trip?(pulse?'#ff3828':'#8a1812'):'#44e686'
  box(dx-6,dy-7,12,2,ledCol)
  if(terminalPower()&&(pulse||!trip))glow(dx,dy-6,trip?52:20,trip?'#ff342868':'#44e68626')
 }
 if(westCharge&&!westCharge.looted&&dist(p,westCharge)<520&&clearSight(westCharge))
  glow(westCharge.x,westCharge.y,54,'#ffa82465')
 if(westHatch?.h&&dist(p,westHatch)<380&&clearSight(westHatch)){
  if(westFuse>0){
   box(westHatch.x+9,westHatch.y-13,16,26,'#202818')
   box(westHatch.x+12,westHatch.y-9,10,5,'#fa432b')
  }
  const col=p.westC4?'#aaff95':'#ff7955'
  for(const d of [-1,1])glow(westHatch.x+14,westHatch.y+39*d,26,col+'90')
 }
 const _lv=view(),_lx=540*_lv,_ly=320*_lv
 for(const l of lights){
  if(l.kind==='ambient'||Math.abs(l.x-p.x)>_lx||Math.abs(l.y-p.y)>_ly||!clearSight(l))continue
  const {x,y,col,kind}=l,on=current(l)>.1
  if(kind==='flare'||col==='#fd6447'){
   if(on){box(x-4,y-3,8,6,col);glow(x,y,24,col+'85')}
   continue
  }
  if(kind==='pendant'){
   dot(x,y,7,'#151c22');dot(x,y,5,'#6b5336')
   if(on)dot(x,y,2.4,'#fff4d8')
   continue
  }
  if(kind==='sconce'){
   box(x-9,y-3,18,6,'#172028');box(x-7,y-2,14,4,'#384854')
   if(on)box(x-5,y-1,10,2,col)
   continue
  }
  if(kind==='pole'){
   box(x-4,y-4,9,9,'#0f151b');box(x-2,y-2,5,5,'#64737c')
   box(x-13,y-10,26,6,'#18222a')
   if(on){box(x-11,y-9,9,4,col);box(x+2,y-9,9,4,col)}
   continue
  }
  // Clean recessed architectural ceiling troffer fixture
  box(x-22,y-5,44,10,'#172129');box(x-20,y-4,40,8,'#374752')
  if(on){box(x-18,y-2.5,36,2,col);box(x-18,y+0.5,36,2,col)}
 }
 for(const {x,y} of westScreens)if(dist({x,y},p)<710&&terminalPower()){
  label('WBI   /   DEPARTURES',x-144,y-33,16,'#ffcd74')
  for(const [i,name] of ['OSLO','CHICAGO','LONDON','BOSTON'].entries()){
   let v=y-24+i*18
   box(x-145,v,290,16,i%2?'#182532':'#13202b')
   label('WS  '+(417+i*16)+'     '+name,x-140,v+13,14,'#c8dce3')
   label('A'+(1+i%6),x+20,v+13,14,'#f8c569')
   if(i!==2||Math.sin(t*7)>.03)label('CANCELLED',x+65,v+13,14,'#f98464')
  }
 }
}
function westStations(){
 const locations={
  shop:[[1780,4050],[4580,2820],[7450,1120],[8850,2960],[10120,2820]],
  bench:[[2210,4110],[7070,940],[4410,2820],[6020,2960],[10020,2960]],
  field:[[1250,4830],[7970,2835],[9520,3020]]
 }
 for(const [type,sites] of Object.entries(locations)){
  const units=stations.filter(q=>q.type===type)
  sites.forEach(([x,y],i)=>{
   const q=units[i];Object.assign(q,{x:x+westX,y:y+westY})
   machineMask(q,true)
  })
 }
 for(const [x,y] of [[3620,2580],[1440,4920],[4402,1758],[9748,1652],[9090,2390],[6810,1530],[5580,2670],[10220,2880]]){
  const house=inside(x+westX,y+westY)
  const spot={x:x+westX,y:y+westY,w:46,h:20,face:'S',house}
  if(house.name==='Armory')precinct.caseSpots=[spot]
  else{house.housePart=true;house.caseSpots=[spot]}
 }
}
function westInitCatwalks(){
 westCatwalks.length=0
 westCatwalks.push(
  // Check-In back-aisle gridmetal stair-bridges over trunk feeders (wide 56px lanes for zombies & players)
  {x:5723,y:1544,w:84,h:56,v:false},{x:6523,y:1525,w:84,h:56,v:false},
  // Frequent short perforated gridmetal stair-bridges across Baggage sorting belts (one belt at a time)
  {x:4883,y:2045,w:84,h:56,v:false},{x:4883,y:2245,w:84,h:56,v:false},
  {x:5083,y:2135,w:84,h:56,v:false},
  {x:5030,y:2538,w:56,h:84,v:true},{x:5230,y:2538,w:56,h:84,v:true},
  {x:5493,y:1890,w:84,h:56,v:false},{x:5493,y:2115,w:84,h:56,v:false},
  {x:5755,y:1988,w:56,h:84,v:true},
  {x:6043,y:1905,w:84,h:56,v:false},{x:6043,y:2130,w:84,h:56,v:false},
  {x:5935,y:2433,w:56,h:84,v:true},{x:5970,y:2603,w:56,h:84,v:true},
  {x:6148,y:2060,w:84,h:56,v:false},{x:6347,y:1688,w:56,h:84,v:true},{x:6365,y:2158,w:56,h:84,v:true},{x:6615,y:1913,w:56,h:84,v:true},
  {x:6238,y:2435,w:84,h:56,v:false},{x:6410,y:2583,w:56,h:84,v:true}
 )
}
 let westExtLights=[]
 function buildWestbridge(){
 mapName='westbridge';OX=-westX;OY=-westY;X=10800;Y=5760
 floor.width=X;floor.height=Y;ctx=floor.getContext('2d')
 try{
  westInitCatwalks();westLoadRamp();westLandscape();westLayout();westDecor();westShell();westFacade();westCustoms();westFreight();westTravelators(false);westSkin();westServiceArt()
  for(const b of westRooms)if(!b.outside)decay(b)
  westLighting()
 }finally{ctx=c}
 for(const q of [...westRooms,...walls,...doors,...lights,...furnitureLoot,...westScreens,...cars,...buses,...buses.flatMap(b=>b.panes),...westAlarmBeacons,...westPuddles]){
  q.x+=westX;q.y+=westY
 }
 for(const q of cars){q.ox=q.x;q.oy=q.y}
 for(const pts of roofs)for(const pt of pts){pt[0]+=westX;pt[1]+=westY}
 Object.assign(broker,{x:westX+1800,y:westY+5129})
 extractSites.splice(0,extractSites.length,...westExits)
 solids=collision(0);pads=collision(10);mask.width=1;westFenceMasks()
 westStations()
 westExtLights=lights.filter(l=>!inside(l.x,l.y))
 westPopulateBlackwaterPuddles()
 baseGraph()
 for(const g of doors)if(!g.window)point(g.x,g.y)
 // Waypoints for the sharp turn between narrow aisles and the cockpit door.
 for(const {x,y,d} of westPlanes){
  for(const side of [-1,1])for(const offset of [181,323,400,650,1005])point(x+westX+80*side,y+westY+d*offset)
  for(const side of [-1,1]){
   for(const h of [84,120,134])point(x+westX+138*side,y+westY+d*h)
   // Trace the narrow aisle behind both pilot seats to the cockpit threshold.
   for(const u of [22,86,113])point(x+westX+u*side,y+westY+d*141)
  }
  for(const offset of [120,181,329,399,1005])point(x+westX,y+westY+d*offset)
 }
 for(const {x,y,d,offset} of westPlanes){
  for(const u of [80,165,226,offset])point(westX+x+d*u,westY+y+235*d)
 }
 for(let k=0;k<=10;k++){
  point(westX+2611+k*90,westY+4319-k*112)
  point(westX+2692+k*90,westY+4384-k*112)
 }
 // Build an indoor patrol network from clear aisle samples. The city uses streets.
 roadGraph=[]
 for(let x=60;x<X;x+=117)for(let y=60;y<Y;y+=117){
  let q={x:x+westX,y:y+westY,links:[],seen:-999}
  if(blocked(q.x,q.y,10)||doors.some(g=>dist(g,q)<48))continue
  point(q.x,q.y);roadGraph.push(q);if(!westLocked(q))entrySites.push(q)
 }
 // Dense aisle waypoints inside Cargo warehouse so zombies smoothly navigate narrow rack labyrinths and alcoves.
 for(let x=8264;x<=9312;x+=44)for(let y=1168;y<=2552;y+=44){
  let q={x:x+westX,y:y+westY,links:[],seen:-999}
  if(blocked(q.x,q.y,10)||doors.some(g=>dist(g,q)<40))continue
  point(q.x,q.y);roadGraph.push(q)
 }
 // Explicit stair-bridge & conveyor corner waypoints so zombies smoothly walk around belts & over every bridge.
 for(const cw of westCatwalks){
  const cx=westX+cw.x+cw.w/2,cy=westY+cw.y+cw.h/2
  for(const d of [-1,0,1])point(cx+(cw.v?0:d*48),cy+(cw.v?d*48:0))
 }
 for(const b of [...westBelts,...westFeeders])for(const [vx,vy] of b.pts)for(const sx of [-30,30])for(const sy of [-30,30]){
  point(westX+vx+sx,westY+vy+sy)
 }
 // Movable baggage, radios and freight use the existing vehicle physics.
 for(const [x,y,kind] of [[1450,4450,'cart'],[1950,4760,'case'],[2520,4570,'radio'],[5130,2950,'cart'],[6240,1170,'case'],[8590,1800,'crates'],[8880,2300,'crates'],[7635,2500,'lantern'],[5425,2520,'cart'],[9655,2270,'case']]){
  const cargo=kind==='crates',w=cargo?48:28,h=cargo?42:22
  const q={x:x+westX,y:y+westY,w,h,kinds:[kind],area:cargo?'alley':'curb',fixedCrate:cargo}
  if(!blocked(q.x,q.y,10))streetSites.push(q)
 }
 for(const q of stations)if(machineLocations[q.type])point(q.x,q.y+58)
 linkGraph()
 roadGraph=roadGraph.filter(joinsNetwork)
 entrySites=entrySites.filter(joinsNetwork)
 for(const q of roadGraph)q.links=roadGraph.filter(r=>r!==q&&dist(q,r)<195&&line(q,r))
 maps.westbridge={OX,OY,X,Y,solids,pads,drawExterior:westExterior,lookDown:westStandLook,update:westUpdate}
}
function resetWestbridge(){
 Object.assign(p,{x:westX+6500,y:westY+465})
 unlit.length=0
 changeSets();resetSupply();resetRooms()
 p.westC4=false;p.beacon=false;westFuse=0;p.staffKeyUses=0;p.hasMasterKey=false
 bank.vault=null;bank.official=null
 Object.assign(westHatch,{wood:false,h:1,leaf:0,changed:-1})
 for(const g of doors){
  if(g.auto){g.h=1;g.slide=0;g.autoHold=0;g.wood=false}
  else if(g.staffDoor){g.cell=true;g.metal=true;g.code='STAFF';g.wood=false;g.leaf=0;g.h=1}
 }
 guide=streetGrid=null;lastShadow='';cellRevision++
 for(const f of westDrawers)f.key=null
 westDrawers[Math.floor(rnd(westDrawers.length))].key='ARMORY'
 for(const g of doors)if(g.cell&&g.code!=='STAFF'&&!g.steel){g.wood=true;g.h=g.leaf=gateMax(g)}
 westResetBags();stockBank();stockWalls();resetHunts();resetBoxes()
 for(let i=0;i<22;i++){
  let q=entrySites[Math.floor(rnd(entrySites.length))]
  putOnFloor({x:q.x,y:q.y,...looseTreasure(q),angle:rnd(pi)})
 }
 destination.x=-10000
}
function westAtlas(s){
 for(const b of westRooms)if(b.outside)box(b.x*s,b.y*s,b.w*s,b.h*s,'#54616a')
 for(const [x,y,t] of [[6990,3340,'A1 – A5'],[1800,4540,'TAX FREE'],[1800,5100,'EXCHANGE'],[6000,2300,'BAGGAGE'],[8780,1800,'CARGO'],[9650,2160,'POLICE'],[8360,4000,'A4 MILITARY'],[8580,530,'ATC'],[6150,1220,'CHECK-IN']]){
  label(t,(x+westX)*s,(y+westY)*s,12,'#e6e3cb','center')
 }
}
// Reuse the same safe, keypad, infected official, cash rolls and fingerprint
// mechanics as the city vault. The customs cages have their own loot table.
function westCustoms(){
 Object.assign(bank,{x:westX+4360,y:westY+1620,w:2540,h:1100,name:'Customs',
  sites:[[95,360],[400,520],[750,400],[950,660],[1250,960],[1650,270],[1970,700],[1150,190]]})
 bank.gens.push(bank.gen)
 bank.cabs.push(...westDrawers.filter(f=>f.x<6900&&f.y>1550&&f.y<2570))
}
function westBeacon(){
 if(!terminalPower())return say('Restore power in west baggage')
 if(p.beacon)return say('09R beacon active')
 if(wave<10)return say('Beacon unlocks at wave 10')
 p.beacon=true;playFX('staticBurst',.5);reportNoise(p,1000,true)
 // Permanently double wave zombie spawns (including doubling remaining spawns if activated mid-wave).
 if(!rest&&wavePlan&&wave>0){
  left*=2
  wavePlan.regular*=2;wavePlan.total*=2;wavePlan.interval/=1.5;wavePlan.limit=Math.min(320,Math.round(wavePlan.limit*1.8))
  hordeQueue.push(...hordeQueue.map(h=>({...h,after:Math.max(0,h.after+4)})))
 }
 say('BEACON ACTIVE · 09R EXTRACTION OPEN · 2× HORDE')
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
 return ['C-17 • A4','Armory','Baggage','ATC','Staff corridor','South staff corridor','Staff passage','Staff access','Cargo','Police','Power','Customs'].includes(name)
}
function westRadar(t){
 if(!terminalPower())return
 for(const [rx,ry,ang] of [[westX+8446,westY+398,-pi/4],[westX+8714,westY+398,pi/4]]){
  if(Math.hypot(rx-p.x,ry-p.y)>760)continue
  rot(rx,ry,ang,()=>{
   dot(0,0,17,'#121b22');dot(0,0,15,'#3d5860');dot(0,0,13,'#0a2324')
   for(let i=1;i<=2;i++){c.beginPath();c.arc(0,0,5.5*i,0,pi*2);c.strokeStyle='#377568';c.lineWidth=1;c.stroke()}
   box(-12,0,24,1,'#458377');box(0,-12,1,24,'#458377')
   for(let i=0;i<10;i++)rot(0,0,t*.95-i*.04,()=>box(0,0,12,1.2,'rgba(82,232,170,'+(.74-i*.065)+')'))
   for(const [u,v] of [[4,-6],[-5,3],[7,4]])box(u,v,2,2,'#b6ffaf')
  })
 }
 if(p?.beacon){
  const pulse=Math.max(0,Math.sin(t*6.2))**2,bx=westX+8585,by=westY+346
  if(Math.hypot(bx-p.x,by-p.y)<760&&pulse>.05){
   rot(bx,by,0,()=>{glow(0,0,16*pulse,'#ff2e24aa');dot(0,0,2.5,'#ff8c78')})
  }
 }
}

// The same tapered profile cuts the exterior view and closes the cockpit
// corners in the collision raster. Cabin coordinates run from nose to tail.
const westHalf=[[95,-7],[143,34],[178,92],[198,160],[198,1010],[170,1108]]
const westOutline=[...westHalf,...westHalf.map(([x,y])=>[-x,y]).reverse()]
function westSkin(){
 for(const {x,y,d} of westPlanes){
  const mil=x===westAirlift.x
  for(const side of [-1,1]){
   const corners=[[[190,0],[98,0],[141,39],[174,97],[190,160]],[[190,1010],[164,1100],[190,1100]]]
   for(const points of corners)roofs.push(points.map(([u,v])=>[x+d*side*u,y+d*v]))
  }
  rot(x,y,d>0?0:pi,()=>{
   for(const side of [-1,1])rot(0,0,0,()=>{
    ctx.scale(side,1)
    for(const [a,b] of side>0?[[157,187],[283,1010]]:[[157,1010]]){
     for(const [u,w,col] of mil?[[172,22,'#192228'],[174,18,'#4e5b64'],[176,3,'#7f8e97'],[186,6,'#37424a']]:[[172,22,'#1a2c38'],[174,18,'#788b95'],[176,3,'#c4d0d3'],[186,6,'#536a78']]){
      box(u,a,w,b-a,col)
     }
     if(mil){
      for(let v=a+18;v<b-24;v+=42){box(174,v,18,2,'#28333b');westRivet(186,v+5)}
      for(const pv of [350,530,710,890])if(pv>a+14&&pv<b-18){
       pixPanel(176,pv-9,14,18,'#606d76',{cut:4,shadow:false})
       dot(183,pv,5,'#111c24');dot(183,pv,3.5,'#355464')
      }
     }else{
      for(let v=a+8;v<b-22;v+=32){
       box(174,v-5,18,1,'#425867')
       pixPanel(176,v,14,21,'#a8b7bd',{cut:4,shadow:false})
       box(178,v+3,9,15,'#101f2d');box(179,v+4,6,12,'#305571')
       box(180,v+4,2,9,'#89bac7');westRivet(188,v+9)
      }
     }
    }
    // Crisp flat beveled nose/tail exterior fairing strips aligned directly on westAirframeWalls (no protruding sausage strokes)
    const rim=mil?['#212b32','#4c5962','#707e87']:['#273b49','#738b99','#a6b5bc']
    poly([[0,-2],[95,-2],[146,35],[181,93],[192,163],[178,167],[168,99],[135,44],[88,10],[0,10]],rim[1],rim[0],2)
    poly([[0,2],[91,2],[141,40],[174,97],[184,163],[178,165],[168,99],[135,44],[88,8],[0,8]],rim[2])
    poly([[176,1008],[192,1012],[170,1104],[0,1104],[0,1088],[158,1088]],rim[1],rim[0],2)
    if(mil){
     box(0,1082,156,14,'#3c474f');westStripe(-150,1085,300)
    }else{
     box(0,1086,158,16,'#566b78');box(0,1087,158,3,'#c0cace')
     for(let k=0;k<7;k++)westRivet(k*22,1095)
    }
   })
   if(mil){
    for(const side of [-1,1])box(side*168-10,310,20,697,'#4b563c55')
   }
   box(99,187,98,96,mil?'#2d383e':'#374954')
   for(const v of [187,280])box(99,v,97,3,mil?'#d4a644':'#dcb55c')
   for(let j=0;j<10;j++)box(177,191+j*9,19,4,mil?'#6d7b84':'#9aaeb6')
   for(const v of [181,289]){box(162,v-6,35,12,'#162b34');box(165,v-3,21,5,'#85f7c0')}
  })
 }
}
// A4 is a sealed airlift. Neither a blackout nor an armory key opens it.
const westAirlift=westPlanes.find(b=>b.gate==='A4')
const westOlive=document.createElement('canvas')
let westHatch,westCharge,westFuse=0
function westTakeCharge({target}){
 if(target.looted||!westHatch.h)return
 target.looted=true;p.westC4=true
 playFX('rack',.55,target)
 say('C4 collected · Breach the transport at A4')
}
function westBreach(g){
 if(!g.h||westFuse>0)return
 if(!p.westC4)return say('C4 required · Police evidence room, east corridor')
 p.westC4=false;westFuse=5
 sound(890,.12);say('C4 armed · Clear the bridge!')
}
function westCountdown(dt){
 if(westFuse<=0)return
 const previous=Math.ceil(westFuse)
 westFuse=Math.max(0,westFuse-dt)
 if(westFuse<1e-8)westFuse=0
 if(westFuse>0){
  if(Math.ceil(westFuse)!==previous)sound(980,.1)
  return
 }
 const g=westHatch
 p.breachedA4=true
 g.h=0;g.changed=time;guide=streetGrid=null
 explode(g,180,180)
 // Three separate approaches avoid dropping a pack directly onto the player.
 const sites=entrySites.filter(q=>q.y<westY+3210&&inside(q.x,q.y)?.name==='Departures')
 for(const x of [7900,8780,9570]){
  const goal={x:westX+x,y:westY+2990}
  const origin=sites.reduce((best,q)=>dist(q,goal)<dist(best,goal)?q:best)
  spawnHorde(20,{x:origin.x,y:origin.y,street:true},0)
 }
 reportNoise(g,3800,true)
 say('A4 breached · Horde incoming!')
 const distance=dist(p,g)
 if(!lab.f0&&distance<180&&line(g,p,0)){
  p.h=Math.max(0,p.h-absorbHit(Math.ceil(65*(1-distance/180))))
  p.hit=.66
  if(!p.h)end()
 }
}
function westSupply({target}){
 if(target.looted||westHatch.h)return
 target.looted=true
 const tier=rarities.findIndex(r=>r.name==='Epic')
 const ids=rarities[tier].ids,i=ids[Math.floor(rnd(ids.length))]
 if(target.issue==='weapon')signatureDrop(1,.16)
 const item=target.issue==='weapon'?{type:'dropped',i,loaded:cap(i),reserve:packs[i]}:wearable(target.issue,tier)
 putOnFloor({...dropSpot(),...item,angle:-.24})
 putOnFloor({...dropSpot(),...treasure(4+Math.floor(rnd(2)))})
 playFX('rack',.7,target)
 say('Epic issue · '+(item.name||guns[i][0]))
 findComponent(target)
}
function westTransport(x,y){
 const R=seeded(419)
 // Roller tracks, recessed tie-down rings and folding jump seats.
 box(x-161,y+166,322,910,'#374239')
 surfaceFinish(x-161,y+166,322,910,'steel',26)
 for(let j=0;j<35;j++){
  const v=y+168+j*26
  box(x-161,v,322,2,'#202a26');box(x-161,v+2,322,1,'#586153')
  for(const d of [-1,1]){
   for(const k of [39,86]){
    const u=x+d*k
    box(u-6,v,12,26,'#151e1d');box(u-5,v+2,10,21,'#687266')
    for(let n=0;n<4;n++)box(u-4,v+3+n*5,8,2,'#abb1a2')
   }
   dot(x+d*109,v+12,5,'#7d8169');dot(x+d*109,v+12,3,'#161f1c')
   box(x+d*119,v,2,22,'#d2af5b')
  }
 }
 for(const d of [-1,1]){
  for(let j=0;j<17;j++){
   const v=y+312+j*38,u=x+d*143
   if(j===8||j===9)continue
   furnitureRect(u-17,v,34,33)
   rot(u,v+16,d*pi/2,()=>{
    box(-17,-18,34,36,'#17211e')
    for(let a of [-15,12])box(a,-16,3,35,'#a3aa99')
    box(-12,-13,24,27,'#794537')
    for(let k=-12;k<12;k+=6)box(k,-14,3,27,'#b2674e')
    for(let k=-13;k<15;k+=6)box(-12,k,24,2,'#553427')
    box(-14,-15,28,4,'#828675');box(-13,11,26,4,'#a67a55')
    for(let a of [-1,1])stroke(a*10,-12,0,7,3,'#252d28',ctx)
    box(-3,4,6,5,'#b9b7a2')
   })
  }
  for(let v of [315,642,1001]){lamp(x+d*161,y+v,'#fe884a',76);lights.at(-1).bank=true}
 }
 // Two loaded 463L-style pallets leave an aisle down each side.
 for(const [j,v] of [y+316,y+609,y+880].entries()){
  const u=x-58,w=116,h=106
  furnitureRect(u,v,w,h)
  pixPanel(u,v,w,h,'#747969',{mat:'metal',cut:4})
  for(let a=0;a<3;a++)for(let b=0;b<2;b++){
   const m=u+5+a*36,n=v+5+b*48
   pixPanel(m,n,34,46,['#93734f','#626744','#77674f','#736a43'][Math.floor(R()*4)],{mat:'wood'})
   box(m+14,n,6,46,'#413f32');box(m+3,n+8,10,7,'#d4c6a1')
  }
  ctx.save();ctx.beginPath();ctx.rect(u+2,v+2,w-4,h-4);ctx.clip()
  for(let k=-h;k<w+h;k+=14)for(let d of [-1,1]){
   stroke(u+k,v,u+k+d*h,v+h,3,'#171f1dc9',ctx)
   stroke(u+k,v,u+k+d*h,v+h,1,'#a8a68a',ctx)
  }
  ctx.restore()
  for(const k of [18,93]){
   box(u+k,v,6,h,'#382f1e');box(u+k+1,v,4,h,'#be853c')
   box(u+k-1,v+26,8,10,'#282e28');box(u+k,v+28,6,3,'#c2bda0')
  }
  box(u+41,v+38,33,23,'#e0d5aa');label('04-'+(j+1),x,v+54,12,'#232920','center')
 }
 for(const [j,issue] of ['weapon','helmet','weapon','boots'].entries()){
  const u=x+(j%2?42:-120),v=y+465+Math.floor(j/2)*299
  pixPanel(u,v,78,78,'#58613e',{mat:'metal',cut:6})
  for(let k=0;k<5;k++)box(u+6,v+8+k*14,66,8,'#343e29')
  for(let a of [10,59]){
   box(u+a,v,9,78,'#1b2923');box(u+a+2,v+3,2,74,'#74806a')
   box(u+a-1,v+32,11,14,'#9c9f83')
  }
  box(u+21,v+25,37,28,'#202826')
  label('A4',u+39,v+45,18,'#dad9b2','center')
  box(u+26,v+57,26,3,'#cb94ff')
  furnitureRect(u,v,78,78);searchable(u,v,78,78,'Epic military case','#536041')
  Object.assign(furnitureLoot.at(-1),{issue,onSearch:westSupply})
 }
 for(let i=0;i<7;i++)box(x-145,y+1010+i*10,290,6,i%2?'#546055':'#232b29')
 westStripe(x-143,y+1000,286)
}
function westServiceArt(){
 // Leave the centre lane and the door swings clear.
 function pipes(x,y,length,angle){
  rot(x,y,angle,()=>{
   for(const [v,tone,hi] of [[0,'#8f5138','#db9160'],[11,'#456573','#84a8ac'],[20,'#585e64','#a0a29a']]){
    box(0,v,length,10,'#111c24');box(0,v+1,length,6,tone);box(0,v+2,length,2,hi)
    for(let u=11;u<length-8;u+=53){
     box(u,v-1,7,11,'#1c2a30');box(u+1,v,4,8,'#939998');box(u+1,v+2,4,2,'#cbd1bd')
    }
   }
   for(let u=35;u<length;u+=185){
    dot(u,13,11,'#421f1d');dot(u,13,9,'#ae4931');dot(u,13,6,'#25353a')
    box(u-7,12,15,2,'#ce7051');box(u-1,6,2,15,'#ce7051');westRivet(u,13)
   }
  })
 }
 for(const [x,l] of [[8390,88],[8620,220],[8990,680]])pipes(x,1010,l,0)
 for(const [y,l] of [[1240,210],[1610,460],[2230,210]])pipes(9364,y,l,pi/2)
 for(const [x,y] of [[9135,1104],[9475,1104],[9650,1104],[9422,1330],[9422,1620],[9422,2210]]){
  pixPanel(x,y,40,36,'#57646a',{mat:'metal'})
  box(x+4,y+4,32,11,'#15202a')
  for(let i=0;i<6;i++)box(x+6+i*4,y+6,2,6,i===3?'#f4aa4d':'#87c4a1')
  for(let i=0;i<3;i++)box(x+5,y+20+i*3,14,1,'#222d33')
  poly([[x+28,y+18],[x+21,y+30],[x+35,y+30]],'#efb947')
  box(x+27,y+22,2,5,'#342d24')
  furnitureRect(x,y,40,36)
 }
 for(const x of [8660,9555]){
  drawLockerRow(x,1104,3,31,34,'#506670')
  furnitureRect(x,1104,93,34);searchable(x,1104,93,34,'Staff locker','#506670')
 }
 westPrecinctInterior()
 for(const [x,y,t,w] of [
  [5460,895,'↑ EVAC   ·   ↓ BAGGAGE',176],
  [7960,1500,'STAFF ONLY →',118],
  [8500,3068,'A4  ·  MILITARY AIRLIFT',172],
  [6850,2985,'←  B GATES   ·   A4 →',174],
  [1800,4330,'← B GATES   ·   A GATES →',184]
 ])westSign(x,y,t,w)
}
// Open edges face non-playable scenery. Leave terminal entrances on the
// standard room/door system and give only free perimeter edges chain link.
const westFences=[]
function westFence(x,y,len,vertical,room){
 const side=vertical?(x===room.x?-1:1):(y===room.y?-1:1)
 westFences.push({x,y,len,vertical,side})
 const weeds=seeded(x+37*y)
 for(let j=12;j<len-12;j+=33+weeds()*85){
  for(let k=0;k<4;k++){
   const offset=side*(4+weeds()*6),d=j+weeds()*12
   groundTuft(x+(vertical?offset:d),y+(vertical?d:offset),k,k%2?'dry':'grass')
  }
 }
 const r=vertical?[x-5,y+9,10,len-18]:[x+9,y-5,len-18,10]
 furnitureRect(...r)
 rot(x,y,vertical?pi/2:0,()=>{
  box(0,-6,len,12,'#09111896')
  for(let i=0;i<len-8;i+=8){
   stroke(i,-5,i+8,5,1,'#809094',ctx)
   stroke(i,5,i+8,-5,1,'#53656a',ctx)
  }
  for(let dy of [-6,5]){
   box(0,dy,len,2,'#141f21');box(0,dy,len,1,'#85918a')
  }
  for(let u=0;u<len;u+=64){
   box(u-5,-8,11,17,'#0e161a');box(u-3,-7,7,13,'#49565b')
   box(u-2,-6,4,8,'#778683');westRivet(u,0)
   if(u%256===128&&u+42<len){
    box(u+13,-8,24,16,'#221f1b');box(u+15,-6,20,12,'#cca354')
    for(let k=0;k<3;k++)box(u+17+k*6,-5,3,10,'#272a27')
   }
  }
 })
}
function westFenceMasks(){
 // Bit 16 blocks vault traces, 4 blocks walking. Neither blocks eye-level rays.
 // The walkable mask outside is already closed by westMask.
 for(const {x,y,len,vertical} of westFences){
  for(let k=0;k<len;k++){
   const i=x+(vertical?0:k)+(y+(vertical?k:0))*X,step=vertical?1:X
   for(let n=-4;n<6;n++)solids[i+n*step]=20
  }
 }
}
function westMilitaryVehicle(x,y,heading,variant='humvee',solid=true){
 rot(x,y,heading,()=>{
  if(variant==='truck'){
   box(-78,-33,156,66,'#070e15aa')
   for(const d of [-1,1])for(const u of [-58,-28,44]){
    box(u-12,d*29-6,24,12,'#090f12')
    for(let i=-10;i<12;i+=4)box(u+i,d*29-5,2,10,'#212925')
   }
   pixPanel(-74,-29,148,58,'#455135',{mat:'metal',cut:5})
   // Heavy ribbed olive canvas troop/cargo canopy + crates peeking out rear
   pixPanel(-70,-24,96,48,'#6c6a4d',{mat:'fabric',cut:3})
   for(let rx=-56;rx<=16;rx+=14)box(rx,-23,3,46,'#333a28')
   cargoCrate(-68,-14,18,22,'#7c6642')
   // Armored cab hood, split windshield & brush guard
   box(28,-22,38,44,'#38442c');box(64,-24,10,48,'#1b2318')
   for(let i=0;i<6;i++)box(38,-14+5*i,22,2,'#161e16')
   for(const d of [-1,1]){
    box(28,d*11-8,10,16,'#11212a');box(30,d*11-7,3,12,'#4b6b7a')
    box(70,d*18-4,4,8,'#ebd696');box(-74,d*18-3,3,6,'#be4c2f')
   }
   for(const u of [-66,24,62])for(const v of [-25,25])westRivet(u,v)
   return
  }
  // Matte olive armored Humvee (HMMWV) with slanted hood, turret cupola & spare wheel.
  box(-58,-28,118,58,'#070e15aa')
  for(const d of [-1,1])for(const u of [-36,28]){
   box(u-11,d*25-5,22,11,'#090f12')
   for(let i=-9;i<11;i+=4)box(u+i,d*25-4,2,9,'#1f2723')
  }
  pixPanel(-54,-25,108,50,'#4c563a',{mat:'metal',cut:5})
  box(16,-19,32,38,'#3a442d')
  for(let i=0;i<5;i++)box(24,-12+5*i,19,2,'#172017')
  pixPanel(-44,-20,58,40,'#5d6646',{mat:'fabric',cut:3,shadow:false})
  for(const d of [-1,1]){
   box(10,d*10-8,9,15,'#11212a');box(12,d*10-7,3,12,'#4c6c7c')
   box(50,d*16-3,4,6,'#ebd696');box(-54,d*15-3,3,6,'#be4c2f')
  }
  // Rear mounted spare tire & roof turret ring
  box(-58,-10,8,20,'#111815');box(-57,-8,5,16,'#2d362c')
  dot(-10,0,14,'#1c261d');dot(-10,0,11,'#6b7352');dot(-10,0,7,'#38422d')
  box(-20,-2,18,4,'#878b68');box(-12,-10,4,20,'#878b68')
 })
 if(solid){
  const ang=Math.abs(Math.sin(heading))>.5
  const rw=variant==='truck'?(ang?62:148):(ang?54:108)
  const rh=variant==='truck'?(ang?148:62):(ang?108:54)
  furnitureRect(x-rw/2,y-rh/2,rw,rh)
 }
}
function westCivilianCar(x,y,heading,col='#5b646f'){
 // Render full Deadshift Blackwater car sprites (tapered bodywork, specular glass, mirrors, trim & grime).
 rot(x,y,heading,()=>{
  motorPaint({model:Math.abs(Math.round(x+y))%3,color:col,wreck:false,hp:640,looted:false,ox:Math.round(x),oy:Math.round(y)},true)
 })
}
function westConcreteBarrier(x,y,len,vertical=false){
 const w=vertical?22:len,h=vertical?len:22
 furnitureRect(x,y,w,h)
 box(x+2,y+3,w+2,h+2,'#070e1588')
 pixPanel(x,y,w,h,'#62696d',{mat:'stone',cut:2,shadow:false})
 if(vertical){
  box(x+6,y+2,10,h-4,'#838b8f')
  for(let v=y+8;v<y+h-12;v+=26){
   box(x+2,v,18,12,'#22282d');box(x+3,v+2,16,8,'#c8963c');box(x+5,v+4,12,4,'#22282d')
  }
 }else{
  box(x+2,y+6,w-4,10,'#838b8f')
  for(let u=x+8;u<x+w-12;u+=26){
   box(u,y+2,12,18,'#22282d');box(u+2,y+3,8,16,'#c8963c');box(u+4,y+5,4,12,'#22282d')
  }
 }
}
function westBoomGate(x,y,dir=1){
 // Motorized checkpoint drop-arm pedestal & red/white striped barrier arm.
 furnitureRect(x-10,y-10,20,20)
 pixPanel(x-10,y-10,20,20,'#b88832',{mat:'metal',cut:2})
 box(x-5,y-5,10,10,'#222a30');dot(x,y,2,'#f25642')
 const len=108,ax=dir>0?x+8:x-len-8
 box(ax,y-2,len,8,'#090f1566');box(ax,y-3,len,6,'#d8d8cc')
 for(let i=0;i<len-6;i+=16)box(ax+i,y-3,8,6,'#b33c32')
 furnitureRect(ax,y-4,len,8)
}
function westConcertinaWire(x,y,len,vertical=false){
 rot(x,y,vertical?pi/2:0,()=>{
  box(0,-6,len,12,'#080d1277')
  for(let u=4;u<len-4;u+=10){
   ctx.strokeStyle='#7a888e';ctx.lineWidth=1.4
   ctx.beginPath();ctx.arc(u,0,6,0,pi*2);ctx.stroke()
   box(u-2,-6,1,2,'#b8c6cc');box(u+3,5,1,2,'#505e64')
  }
 })
}
function westCheckpointBooth(x,y){
 // Sandbag-reinforced olive military gatehouse shelter.
 furnitureRect(x,y,110,48)
 box(x+3,y+4,112,50,'#060b1099')
 pixPanel(x,y,110,48,'#424e35',{mat:'metal',cut:3})
 pixPanel(x+8,y+6,94,36,'#596144',{mat:'fabric',cut:2,shadow:false})
 box(x+14,y+12,82,24,'#2d3625')
 box(x+20,y+16,28,14,'#5d4a36');box(x+24,y+19,10,6,'#5de2c8');box(x+38,y+19,8,6,'#dfad4d')
 box(x+2,y+44,106,4,'#8c9170');lamp(x+55,y+28,'#ffd89c',170)
}
function westPatrolTruck(x,y,heading,solid){
 rot(x,y,heading,()=>{
  box(-63,-32,132,72,'#070e15aa')
  for(let d of [-1,1])for(let u of [-43,33]){
   box(u-13,d*30-7,26,14,'#0a1014')
   for(let i=-11;i<13;i+=4)box(u+i,d*30-6,2,12,'#222a26')
  }
  pixPanel(-62,-30,124,60,'#505838',{mat:'metal',cut:6})
  for(let v of [-26,22])box(-60,v,119,4,'#848458')
  box(23,-20,34,40,'#343e2a')
  for(let i=0;i<7;i++)box(29,-15+5*i,22,2,'#131d18')
  for(let d of [-1,1]){
   box(57,20*d-4,5,8,'#ebd594');box(-62,18*d-3,4,6,'#c05132')
   box(8,d*30-3,7,6,'#1b251a')
   box(8,d*10-9,12,18,'#10212a');box(10,d*10-8,3,14,'#476171')
  }
  pixPanel(-54,-21,32,42,'#737351',{mat:'fabric'})
  for(let u of [-50,-27])box(u,-21,3,42,'#252d20')
  dot(-7,0,16,'#202b22');dot(-7,0,13,'#777e57');dot(-7,0,10,'#464f34')
  box(-17,-1,20,3,'#90936c');box(-9,-10,4,20,'#90936c')
  for(let u of [-57,0,50])for(let v of [-25,25])westRivet(u,v)
 })
 if(solid){
  const vertical=Math.abs(Math.sin(heading))>.7,w=vertical?64:122,h=vertical?122:64
  furnitureRect(x-w/2,y-h/2,w,h)
 }
}
function westTarmac(b,R){
 const northStrip=b.name==='Curbside'||b.name==='ATC Apron'||b.name==='Runway 09R'
 if(!northStrip){
  // Executive Jet Apron (Taxiway, b = 2650..3650, y = 4650..5090): integrate seamlessly onto global slab grid with NO grass verge!
  ctx.save()
  ctx.beginPath();ctx.roundRect(2670,4560,1040,620,64)
  ctx.strokeStyle='#b8903e88';ctx.lineWidth=3;ctx.stroke()
  ctx.setLineDash([16,10]);ctx.beginPath();ctx.roundRect(2710,4590,960,560,48)
  ctx.strokeStyle='#b8453a66';ctx.lineWidth=2.5;ctx.stroke()
  ctx.restore()
  // Yellow taxi lead-in sweeping from Taxiway Alpha (y=5438) through Executive Stand centerline (y=4868)
  ctx.beginPath();ctx.moveTo(2700,5438);ctx.quadraticCurveTo(3220,5438,3220,5180);ctx.lineTo(3220,4868)
  ctx.strokeStyle='#d4a644';ctx.lineWidth=4;ctx.stroke()
  box(2740,4866,890,4,'#c59d45')
  for(const sx of [3150,3290])box(sx,4842,4,52,'#c59d45')
  for(let u=2740;u<3640;u+=96){
   box(u,4572,10,7,'#101a20');box(u+2,4573,6,4,'#97dcef');glow(u+5,4575,22,'#77caff55')
   box(u,5156,10,7,'#101a20');box(u+2,5157,6,4,'#97dcef');glow(u+5,5159,22,'#77caff55')
  }
  westFollowMe(2825,4515,.08)
  westFuelTruck(3545,4770,-pi/2+.12)
  westCivilianCar(2955,5225,-.05,'#4b545c')
  westCivilianCar(3335,5225,.04,'#6d747a')
  westGSELift(3535,4980,pi,false)
  for(const u of [2820,3140,3500]){
   lamp(u,4590,'#b7cde6',200);lamp(u,5150,'#dcb681',180)
   cargoCrate(u+36,5125,54,49,'#776749');ctx.drawImage(hescoSprite(2),u-47,5128)
   trafficCone(u-22,4615)
  }
  westPuddle(2980,4730,1.05,.2);westPuddle(3430,4910,1.15,-.28);westPuddle(3160,5240,1.0,.14)
  return
 }
 const x=b.name==='Curbside'?b.x-1056:b.x
 const w=b.name==='Curbside'?8100-x:b.name==='ATC Apron'?b.w:b.w+1056
 const y=0,h=1120
 // Continuous aligned grass verge along the north & south shoulders of the northern runway strip ONLY.
 ctx.save();ctx.beginPath();ctx.rect(x,y-600,w,h+1200);ctx.clip()
 for(let u=Math.floor(x/1952)*1952;u<x+w;u+=1952){
  ctx.drawImage(westVerge,u,y-1056);ctx.drawImage(westVerge,u,y+h)
 }
 ctx.restore()
 box(x,y,w,h,'#222a31')
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 // Global 96px concrete apron slab alignment across Curbside, ATC Apron & Runway 09R (no outdated westOil blotches!).
 for(let u=Math.floor(x/96)*96;u<x+w;u+=96)for(let v=Math.floor(y/96)*96;v<y+h;v+=96){
  const h0=wallHash(u,v)
  box(u,v,94,94,['#30373c','#343c42','#31393f','#2e363c'][Math.floor(h0*4)])
  if(h0<.14)stroke(u+18,v+26,u+44+h0*55,v+38+h0*70,1,'#141c2366',ctx)
 }
 pavingSkin('apron',x,y,w,h)
 if(b.name==='Curbside'){
  // Eastbound checkpoint road (y = 397..644) turns a sharp 90° hard left NORTH at x = 7693..7940 with weathered asphalt & Blackwater puddles!
  const turnX=7693,roadW=247
  westWeatherRoad(x,397,turnX+roadW-x,roadW,false,R,false)
  westWeatherRoad(turnX,y,644-y,roadW,true,R,false)
  // Muted perimeter road curbs following the 90° left turn
  box(x,397,turnX-x+2,5,'#8d9288');box(x,404,turnX-x,2,'#5e5b4e')
  box(x,638,turnX+roadW-x,5,'#8d9288');box(x,645,turnX+roadW-x,2,'#5e5b4e')
  box(turnX,y,5,397-y+5,'#8d9288');box(turnX-2,y,2,397-y,'#5e5b4e')
  box(turnX+roadW-5,y,5,643-y,'#8d9288');box(turnX+roadW,y,2,645-y,'#5e5b4e')
  for(let v of [444,571])for(let j=0;j<5;j++)box(x,v+j*5,turnX-x+140,2,'#111b2250')
  for(let u=b.x+45;u<turnX-40;u+=161)box(u,650,3,98,'#858b80')
  for(let u=x+12;u<turnX-30;u+=128)wornStripe(u,358,96,5,'#9c844a')
  for(let u=x+12;u<turnX+110;u+=96)if(wallHash(u,530)>.15)wornStripe(u,530,57,6,'#8c897a')
  for(let vy=y+16;vy<505;vy+=96)if(wallHash(turnX,vy)>.15)wornStripe(turnX+120,vy,6,57,'#8c897a')
  for(let u=x+20;u<turnX-36;u+=42){
   for(const v of [397,638]){
    box(u,v,1,5,'#333b40');box(u+1,v,1,4,'#bcb7a3')
    box(u+10,v+3,5,2,'#585d59')
   }
  }
  // Abandoned cars west of checkpoint & realistic Blackwater puddles along north concrete shoulder & roadway
  westCivilianCar(4860,468,.12,'#505a66')
  westCivilianCar(5180,582,pi-.08,'#6a5f42')
  westPuddle(5020,515,1.05,.22);westPuddle(5740,465,.95,-.18);westPuddle(6120,560,1.0,.14)
  westPuddle(6920,475,.95,-.25);westPuddle(7240,565,1.0,.12);westPuddle(7810,275,.95,pi/2-.15)
  westPuddle(4620,270,1.05,.18);westPuddle(5160,295,1.0,-.24);westPuddle(5710,305,.9,.16)
  westPuddle(6320,290,.95,-.2);westPuddle(6690,295,.95,.28);westPuddle(7310,285,1.0,-.14)
  for(let u=x+30;u<turnX-40;u+=215){
   if(u>b.x-90&&u<b.x+b.w+90)continue
   trafficCone(u+56,367);lamp(u+54,345,'#a8c4d4',175)
  }
  for(let u=6370;u<=6600;u+=32)wornStripe(u,415,16,207,'#8e918666')
 }else if(b.name==='ATC Apron'){
  // ATC Radar Tower sits purely on weathered concrete tarmac (NO road running through the tower!).
  for(let v=240;v<=880;v+=160)box(8160,v,880,2,'#7c755044')
  for(let u=8240;u<=9040;u+=200)box(u,180,2,740,'#7c755038')
  // Muted yellow hold-short runway threshold warning bars on the east edge separating ATC tarmac from Runway 09R
  for(const hx of [9084,9090])box(hx,160,3,800,'#9c844a')
  for(let hy=170;hy<950;hy+=24)box(9095,hy,3,12,'#9c844a')
  westPuddle(8215,340,1.0,.28);westPuddle(8945,420,1.05,-.22);westPuddle(8420,860,.95,.15)
  westPuddle(8230,680,.95,-.18);westPuddle(8880,790,1.0,.32)
 }else{
  const mid=y+h/2
  westWeatherRoad(x,mid-104,w,208,false,R,true)
  for(const d of [-1,1]){
   box(x,mid+d*101,w,4,'#83867e')
   for(let u=x+45;u<x+w;u+=94){
    box(u,mid+d*115,10,7,'#101a20')
    box(u+2,mid+d*115+1,6,4,'#78aebc')
    glow(u+5,mid+d*115,20,'#5d9db844')
    if(u>b.x&&(u-x-45)%282===0)lamp(u+5,mid+d*115,'#649ec2',110)
   }
  }
  for(let u=x;u<x+w;u+=126)wornStripe(u,mid,72,4,'#9e864c')
  for(let j=0;j<24;j++){
   let u=x+R()*w,v=mid+R()*130-65
   box(u,v,70+R()*175,2+R()*4,'#0d151c50')
  }
  for(let u=x+25;u<x+w;u+=158){
   westStripe(u,b.y+35,78)
   trafficCone(u+25,b.y+b.h-45)
  }
  westPuddle(9320,310,1.1,.18);westPuddle(9740,620,1.15,-.14);westPuddle(10180,460,1.05,.24)
  westPuddle(9260,820,1.0,-.2);westPuddle(9890,260,1.05,.12)
 }
 // Ground equipment and lights above the north shoulder (skip ATC/Runway where perimeter barricade stands, or keep behind y=85).
 for(let u=b.x+80;u<b.x+b.w;u+=323){
  const v=b.y-87
  if(b.name==='ATC Apron'||b.name==='Runway 09R')continue
  if(R()<.22)westMilitaryVehicle(u,v+14,pi,'truck',false)
  else{
   for(let i=0;i<3;i++)cargoCrate(u-50+i*34,v,32,35,i===1?'#655a40':'#7a7055')
   ctx.drawImage(sandbagSprite(92,19,4),u-47,v+40)
  }
  trafficCone(u+81,v+27);trafficCone(u+108,v+27,true)
  lamp(u+78,v+2,'#b6d0db',165)
 }
 for(let j=0;j<w*h/60;j++)box(x+R()*w,y+R()*h,1+R()*4,1,R()<.5?'#050c1455':'#dae2ca2a')
 ctx.restore()
 const vergeR=seeded(x+3761)
 for(let u=x;u<x+w;u+=3)for(const edge of [y,y+h]){
  for(let k=0;k<8;k++)box(u,edge+R()*34-17,2+R()*5,2+R()*4,k%2?'#474c43':'#303937')
  const sign=edge===y?-1:1
  if(vergeR()<.19)groundTuft(u,edge+sign*(7+vergeR()*18),u%7,u%5?'grass':'flower')
  if(u%96<3&&vergeR()<.24){
   const v=edge-sign*(18+vergeR()*33)
   groundTuft(u-u%96,v,Math.floor(vergeR()*7),vergeR()<.6?'grass':'dry')
  }
 }
}
function westCheckpoint(){
 const placeHesco=(hx,hy,v)=>{
  furnitureRect(hx,hy,32,32)
  ctx.drawImage(hescoSprite(v),hx,hy)
 }
 // Left roadblock border (x ≈ 5500): sealed continuously with HESCOs, sandbags, Jersey barriers & Humvee.
 for(let k=0;k<4;k++)placeHesco(5488,214+k*34,k)
 sandbags(5524,220,24,158,1)
 westConcertinaWire(5486,220,155,true);furnitureRect(5486,220,18,160)
 westConcreteBarrier(5564,376,94,true);sandbags(5536,376,26,94,19)
 westMilitaryVehicle(5530,509,-.1,'humvee',true)
 sandbags(5592,468,26,96,2);sandbags(5542,566,76,26,3)
 for(let k=0;k<4;k++)placeHesco(5490,618+k*34,k+2)
 sandbags(5526,626,24,146,4)
 westConcertinaWire(5510,598,110,true);furnitureRect(5502,576,20,120)

 // Right checkpoint shoulder: sealed flanks blocking sides + open east approach lane to White Extraction Truck (7626, 520).
 for(let k=0;k<4;k++)placeHesco(7480,214+k*34,k+1)
 sandbags(7452,220,24,158,5)
 westConcertinaWire(7506,220,155,true);furnitureRect(7498,220,18,160)
 westConcreteBarrier(7370,382,190,false);westConcreteBarrier(7560,382,135,false)
 // Solid North/South checkpoint side flanks snugged flush against White Extraction Truck (y = 492..548)
 for(const hx of [7560,7594,7628,7662]){placeHesco(hx,404,hx%5);placeHesco(hx,438,(hx+1)%5);placeHesco(hx,572,(hx+2)%5);placeHesco(hx,606,(hx+3)%5)}
 sandbags(7556,470,140,21,20);sandbags(7556,549,140,22,21);westConcreteBarrier(7556,639,140,false)
 // Stop at the checkpoint arm while the truck reverses into the lane.
 furnitureRect(7554,492,6,56)
 for(let k=0;k<4;k++)placeHesco(7478,642+k*34,k)
 sandbags(7450,646,24,126,8)
 westConcertinaWire(7506,650,110,true);furnitureRect(7498,640,18,125)
 trafficCone(7508,424);trafficCone(7508,616)

 // Fortified North checkpoint gatehouse (x = 6080..6920) with zero gaps to walk out North.
 westConcreteBarrier(6084,205,112,false);westConcreteBarrier(6804,205,112,false)
 for(const hx of [6204,6238,6730,6764])placeHesco(hx,204,hx%5)
 sandbags(6274,210,172,24,9);sandbags(6554,210,172,24,10)
 westCheckpointBooth(6445,202)
 westBoomGate(6316,252,1);westBoomGate(6684,252,-1)
 for(let sx=6336;sx<6664;sx+=14){
  box(sx,266,10,5,'#192026');box(sx+2,265,2,7,'#a8b2b6');box(sx+7,265,2,7,'#a8b2b6')
 }

 // Two inner screening lane barricades + 2 distinct tactical vehicles (Humvee + Patrol APC).
 westMilitaryVehicle(6085,320,.16,'humvee',true)
 sandbags(6005,360,150,24,11);westConcreteBarrier(6164,360,72,false)
 westPatrolTruck(6915,324,pi-.16,true)
 sandbags(6845,360,150,24,12);westConcreteBarrier(6764,360,72,false)

 // NW Medical Triage Sandbag Nest (new lootable Field trauma kit).
 sandbags(5824,274,126,22,13);sandbags(5824,296,22,68,14)
 westMilitaryLoot(5862,304,'med')
 dot(5898,342,9,'#581116aa');dot(5910,336,4,'#7a181f88')

 // NE Munitions & Tactical Bunker (new lootables Ammo crate + Military footlocker).
 sandbags(7050,274,126,22,15);sandbags(7172,296,22,68,16)
 westMilitaryLoot(7064,304,'ammo')
 westMilitaryLoot(7112,302,'locker')

 // Traffic cones, road flares, shell casings & checkpoint lighting (keeping 6500,510 & 5750,690 clear).
 for(let j=0;j<4;j++){trafficCone(5650,432+j*38,j===2);trafficCone(7340,432+j*38,j===1)}
 for(const [fx,fy] of [[5624,598],[6326,374],[6674,374],[7372,598]]){
  box(fx-4,fy-2,8,4,'#9e2e24');dot(fx,fy,3,'#ff7a48');westLamp(fx,fy,'#ff7348',92,'flare')
 }
 for(const x of [5750,5990,6240,6500,6760,7010,7250])westLamp(x,256,'#f7d79f',195,'pole')
 for(const x of [5625,7375]){westLamp(x,438,'#c6deef',210,'pole');westLamp(x,645,'#f7cb89',175,'pole')}
 // Curbside overhang sconces along terminal facade piers
 for(const [px,py] of [[5712,782],[6274,684],[6726,684],[7288,782]])westLamp(px,py,'#dceef5',170,'sconce')
 westSign(6500,322,'MILITARY CHECKPOINT',222)
}
function westAirfieldBlockade(){
 // Seal the outdoor ATC Radar Tower apron & Runway 09R extraction perimeter cleanly with solid sandbags, HESCO bastions, barriers & military vehicles.
 const placeHesco=(hx,hy,v)=>{furnitureRect(hx,hy,32,32);ctx.drawImage(hescoSprite(v),hx,hy)}
 // West Perimeter (x = 8104..8180, y = 126..988): continuous barricade well west of ATC tower & corner crates
 for(const hy of [130,164,198,232,266,580,614,820,854,888,922,956])placeHesco(8106,hy,(hy>>5)%5)
 sandbags(8124,296,24,180,31);westConcreteBarrier(8124,484,92,true)
 sandbags(8124,650,24,166,32)
 westMilitaryVehicle(8190,386,pi/2-.16,'humvee',true)
 westPatrolTruck(8194,735,pi/2+.14,true)
 westConcertinaWire(8104,296,178,true);furnitureRect(8100,296,12,178)

 // North Perimeter (y = 124..186, x = 8140..10080): alternating sandbags, HESCOs, barriers & tactical vehicles above ATC & 09R
 sandbags(8150,128,225,24,33);westConcreteBarrier(8380,128,54,false)
 westMilitaryVehicle(8490,152,.1,'humvee',true)
 sandbags(8554,128,200,24,34)
 for(const hx of [8760,8794])placeHesco(hx,124,hx%5)
 westMilitaryVehicle(8908,154,pi-.08,'truck',true)
 sandbags(8992,128,240,24,35);westConcreteBarrier(9236,128,68,false)
 westPatrolTruck(9374,164,-.1,true)
 sandbags(9448,128,150,24,36)
 for(const hx of [9604,9638])placeHesco(hx,124,hx%5)
 westMilitaryVehicle(9730,162,pi+.1,'humvee',true)
 sandbags(9786,128,42,24,37)

 // East Runway 09R Perimeter (x = 9738..9826, y = 130..988): sealed east behind Runway 09R extraction pad (9460,500)
 for(const hy of [154,188,222,520,554,845,879,913,947])placeHesco(9794,hy,(hy>>5)%5)
 sandbags(9768,256,24,132,38);westConcreteBarrier(9772,394,116,true)
 westMilitaryVehicle(9718,412,pi/2+.16,'truck',true)
 sandbags(9768,590,24,162,39)
 westMilitaryVehicle(9726,752,-pi/2-.18,'humvee',true)
 sandbags(9768,760,24,90,40)

 // South Apron shoulder along Staff Passage north wall (leaving 8526..8634 stairs & [8210,835]/[8945,835] crates completely clear)
 sandbags(8205,968,265,22,41);placeHesco(8474,955,4)
 sandbags(8705,968,215,22,42);westConcreteBarrier(8926,968,86,false)
 sandbags(9020,968,260,22,43)
 westPatrolTruck(9450,956,.06,true)
 sandbags(9540,968,180,22,44);for(const hx of [9726,9760])placeHesco(hx,962,hx%5)

 // Perimeter tactical flares & floodlights around the outdoor ATC & 09R zone
 for(const [fx,fy] of [[8190,530],[9675,355],[9675,645]]){
  box(fx-4,fy-2,8,4,'#9e2e24');dot(fx,fy,3,'#ff7a48');westLamp(fx,fy,'#ff7348',95,'flare')
 }
 for(const [lx,ly] of [[8280,192],[8490,192],[8700,192],[8910,192],[9140,192],[9375,192],[9685,192],[9695,500],[9695,790],[8188,756]])westLamp(lx,ly,'#b8d8eb',195,'pole')
}
function westEntranceMedallion(cx,cy){
 // Grand Arrivals main-entrance inlaid brass & slate compass rose matching the Westbridge Rotunda mosaic.
 rot(cx,cy,0,()=>{
  for(const r of [248,256,265,305,311]){
   const pts=Array.from({length:8},(_,i)=>[Math.cos((i+.5)*pi/4)*r,Math.sin((i+.5)*pi/4)*r])
   poly(pts,null,r===256?'#29363e':'#9a885f',r===256?11:2.5)
  }
  for(const [r,col] of [[218,'#1a2631'],[215,'#a88a51'],[210,'#363b40'],[196,'#977a4d'],[192,'#42474a'],[154,'#242e37'],[151,'#645f53']])dot(0,0,r,col)
  for(let i=0;i<96;i++)rot(0,0,i*pi/48,()=>box(-1,-208,2,i%4?6:12,'#dab874'))
  for(let i=0;i<8;i++)rot(0,0,i*pi/4,()=>{
   for(let d of [-1,1])poly([[0,-(i%2?136:188)],[d*32,-66],[0,0]],d<0?'#b3965c':'#293741','#202731',1.8)
  })
  dot(0,0,38,'#ad915c');dot(0,0,35,'#223039');label('WBI',0,9,26,'#cfb479','center')
 })
}
function westPrecinctFloors(b){
 if(b.name==='Armory'){
  // Modular tactical gunmetal plating, olive armor runner mat & Armory south hazard apron
  for(let u=9482;u<9818;u+=32)for(let v=1162;v<1748;v+=32){
   box(u,v,30,30,((u+v)>>5)%2?'#2c3339':'#313940')
   dot(u+3,v+3,1,'#4c5761');dot(u+27,v+27,1,'#1a2026')
  }
  box(9586,1245,128,450,'#2e392f');box(9586,1245,128,2,'#586b4a');box(9586,1693,128,2,'#586b4a')
  box(9538,1236,3,304,'#c89c3b66')
  box(9604,1724,92,16,'#1a2024')
  for(let x=9608;x<9692;x+=12)box(x,1727,6,10,'#d4a23a')
 }else if(b.name==='Police'){
  // Slate-blue precinct tilework, Holding Cell concrete slab, Evidence Cage hazard zone & navy hallway runner
  for(let u=9482;u<9818;u+=32)for(let v=1772;v<2558;v+=32){
   box(u,v,30,30,((u+v)>>5)%2?'#27343f':'#2d3b47')
  }
  // Holding Cell raw concrete slab (SW middle enclosure)
  box(9480,2034,132,190,'#32393f')
  for(let v=2066;v<2220;v+=36)box(9480,v,132,1,'#22282d')
  // Evidence Lockup concrete slab & yellow safety border
  box(9704,1774,114,354,'#293138')
  box(9682,1904,14,74,'#182026')
  for(let y=1908;y<1974;y+=12)box(9685,y,8,6,'#d8a53c')
  // Police Reception navy aisle runner & mugshot scale floor strip
  box(9614,2252,72,286,'#1e2d3b');box(9616,2252,2,286,'#5c7c9955');box(9682,2252,2,286,'#5c7c9955')
  surfaceFinish(9614,2252,72,286,'carpet',16)
  label('POLICE',9650,2405,15,'#86a7c455','center')
  label('CELL 01',9546,2142,12,'#8b9aa366','center')
  label('EVIDENCE',9760,1796,12,'#d4ad5666','center')
  // White/black mugshot backdrop & height scale strip against booking desk east wall
  box(9732,2488,48,10,'#d4dce0')
  for(let x=9734;x<9778;x+=8)box(x,2490,4,6,'#1d262e')
 }
}
function westPrecinctInterior(){
 const rifleRack=(rx,ry,tag)=>{
  pixPanel(rx,ry,44,134,'#2b333a',{mat:'metal',cut:3,shadow:true})
  box(rx+4,ry+4,36,126,'#182026')
  for(let i=0;i<5;i++){
   const sy=ry+12+i*24
   // Slotted long guns inside rack (stock + receiver + barrel + strap)
   box(rx+6,sy,10,6,'#6e4d34');box(rx+14,sy-1,16,8,'#3a434a');box(rx+28,sy+1,11,4,'#7a8792')
   box(rx+16,sy+7,12,2,i%2?'#c79a4b':'#455240')
  }
  label(tag,rx+22,ry+128,8,'#dfb255','center')
  furnitureRect(rx,ry,44,134);searchable(rx,ry,44,134,'Gun rack','#36424a')
  furnitureLoot.at(-1).police=true
 }
 // --- ARMORY (9470..9830, y = 1150..1760) ---
 // 1. NW Armorer's Workbench with cleaning mat, disassembled rifle, vise & worklamp
 pixPanel(9486,1164,132,36,'#333d45',{mat:'metal',cut:3,shadow:true})
 box(9494,1170,58,24,'#384d35') // Olive gunsmith cleaning mat
 box(9500,1179,22,5,'#1e252a');box(9526,1180,20,3,'#6f7d87');box(9504,1173,6,4,'#c99c44')
 box(9562,1170,18,16,'#355c78');box(9567,1174,8,8,'#8fa3b0') // Blue bench vise
 box(9588,1172,10,12,'#824634');box(9602,1174,10,8,'#d4c46a') // Oil bottle & brass tray
 furnitureRect(9486,1164,132,36);searchable(9486,1164,132,36,'Armorer bench','#3a4852')
 Object.assign(furnitureLoot.at(-1),{police:true});westDrawers.push(furnitureLoot.at(-1))
 lamp(9552,1184,'#ffe4a6',135)

 // 2. NE Heavy Rifle Locker Bank
 drawLockerRow(9686,1164,4,31,36,'#3d4c40')
 furnitureRect(9686,1164,124,36);searchable(9686,1164,124,36,'Weapon locker','#3d4c40')
 furnitureLoot.at(-1).police=true

 // 3. West Standing Long-Gun Racks & Ammo Crate + Tactical Pelicase Pallet
 rifleRack(9486,1242,'R-01')
 rifleRack(9486,1402,'R-02')
 pixPanel(9488,1568,62,48,'#49593c',{mat:'wood',cut:3,shadow:true})
 for(const u of [9496,9536])box(u,1568,6,48,'#263020')
 label('5.56',9519,1597,12,'#e2d89c','center')
 furnitureRect(9488,1568,62,48);searchable(9488,1568,62,48,'Ammo crate','#49593c')
 furnitureLoot.at(-1).police=true
 pixPanel(9490,1634,56,42,'#222930',{mat:'metal',cut:4,shadow:true})
 box(9498,1634,6,42,'#46515c');box(9532,1634,6,42,'#46515c');box(9513,1648,10,14,'#d1a345')
 furnitureRect(9490,1634,56,42);searchable(9490,1634,56,42,'Tactical case','#222930')
 furnitureLoot.at(-1).police=true

 // 4. East Tactical Gear Lockers & Ordnance Shelf
 pixPanel(9774,1242,38,140,'#323f49',{mat:'metal',cut:3,shadow:true})
 for(let vy=1250;vy<1372;vy+=32){
  box(9778,vy,26,24,'#1c252c');box(9782,vy+4,16,16,'#3f4c3d');box(9798,vy+6,6,12,'#2a353d')
 }
 furnitureRect(9774,1242,38,140);searchable(9774,1242,38,140,'Tactical locker','#323f49')
 furnitureLoot.at(-1).police=true
 pixPanel(9766,1410,46,148,'#3a434a',{mat:'metal',cut:2,shadow:true})
 for(let sy=1418;sy<1545;sy+=32){
  box(9770,sy,38,24,'#222930')
  box(9774,sy+4,14,16,'#526142');box(9792,sy+5,12,14,'#b88c38')
 }
 furnitureRect(9766,1410,46,148);searchable(9766,1410,46,148,'Ordnance shelf','#3a434a')
 furnitureLoot.at(-1).police=true

 // --- POLICE PRECINCT (9470..9830, y = 1760..2570) ---
 // 1. NW Sergeant / Forensics Desk & Filing Cabinets (clear of NW door at y=1962)
 pixPanel(9490,1782,94,38,'#684c35',{mat:'wood',cut:3,shadow:true})
 box(9494,1786,86,30,'#78593f')
 stampProp(monitorSprite(true,false),9522,1796);stampProp(keyboardSprite(),9522,1810)
 box(9556,1789,20,16,'#4d7e9c');box(9558,1791,16,12,'#82c4e0') // Nitrile glove/evidence kit
 furnitureRect(9490,1782,94,38);searchable(9490,1782,94,38,'Sergeant desk','#684c35')
 Object.assign(furnitureLoot.at(-1),{police:true});westDrawers.push(furnitureLoot.at(-1))
 stampProp(armchairSprite('#2b3844'),9526,1836,pi)
 pixPanel(9488,1846,28,56,'#485762',{mat:'metal',cut:2,shadow:true})
 for(let fy=1850;fy<1896;fy+=22){box(9491,fy,22,18,'#5b6b76');box(9506,fy+7,5,4,'#cfd8de')}
 furnitureRect(9488,1846,28,56);searchable(9488,1846,28,56,'Filing cabinet','#485762')
 furnitureLoot.at(-1).police=true

 // 2. Holding Cell Fixtures & Jail Bar Overlays (rendered cleanly above westSkin)
 box(9609,2036,14,62,'#26313a');box(9609,2170,14,58,'#26313a')
 for(let by=2040;by<2096;by+=8){box(9611,by,10,4,'#4f616e');box(9613,by+1,6,2,'#9cb2c2')}
 for(let by=2173;by<2224;by+=8){box(9611,by,10,4,'#4f616e');box(9613,by+1,6,2,'#9cb2c2')}
 box(9608,2095,16,6,'#6d7e8a');box(9608,2168,16,6,'#6d7e8a')
 box(9576,2166,34,6,'#222c34');for(let bx=9578;bx<9608;bx+=7)box(bx,2167,3,4,'#a4bac9')
 // Evidence Cage chain-link & steel post trim overlay
 box(9695,1772,10,134,'#252e36');box(9695,1978,10,152,'#252e36');box(9695,2129,125,10,'#252e36')
 for(let ey=1780;ey<1902;ey+=10)box(9696,ey,8,3,'#6f808c')
 for(let ey=1984;ey<2126;ey+=10)box(9696,ey,8,3,'#6f808c')
 for(let ex=9704;ex<9816;ex+=12)box(ex,2130,4,8,'#6f808c')
 box(9692,1903,16,6,'#8697a3');box(9692,1975,16,6,'#8697a3')
 pixPanel(9486,2042,26,32,'#7a8994',{mat:'metal',cut:4,shadow:true})
 dot(9499,2058,8,'#4e5d68');dot(9499,2058,4,'#222c34')
 furnitureRect(9486,2042,26,32)
 pixPanel(9486,2088,24,122,'#3c4a55',{mat:'metal',cut:2,shadow:true})
 for(let cy=2094;cy<2202;cy+=18)box(9490,cy,16,12,'#50606c')
 furnitureRect(9486,2088,24,122)
 box(9548,2126,12,12,'#1e262c');box(9550,2128,8,8,'#414e57')

 // 3. Evidence Cage Shelving (east lockup next to Confiscated C4 crate)
 for(const ey of [1896,2014]){
  pixPanel(9766,ey,46,102,'#3b464f',{mat:'metal',cut:2,shadow:true})
  for(let k=0;k<3;k++){
   const sy=ey+8+k*32
   box(9770,sy,38,24,'#242d34')
   box(9773,sy+3,18,16,'#8c6b42');box(9794,sy+4,12,14,'#b84238') // Brown evidence bags & seized tape boxes
  }
  furnitureRect(9766,ey,46,102);searchable(9766,ey,46,102,'Evidence shelf','#3b464f')
  furnitureLoot.at(-1).police=true
 }

 // 4. Suspect / Case Corkboard + L-Shaped Booking & Dispatch Desk (South zone)
 pixPanel(9788,2242,26,68,'#7c5b3b',{mat:'wood',cut:2,shadow:true})
 box(9792,2246,18,60,'#9e774f')
 box(9794,2250,6,8,'#e6e2d4');box(9801,2262,6,8,'#c8d4dc');box(9795,2276,6,8,'#e6e2d4');box(9801,2288,6,8,'#a33a32')
 stroke(9797,2254,9804,2266,1,'#b8322a',ctx);stroke(9804,2266,9798,2280,1,'#b8322a',ctx)
 furnitureRect(9788,2242,26,68)

 pixPanel(9684,2322,42,140,'#465866',{mat:'metal',cut:3,shadow:true})
 pixPanel(9726,2322,88,36,'#465866',{mat:'metal',cut:3,shadow:true})
 box(9688,2326,34,132,'#5e7180');box(9726,2326,84,28,'#5e7180')
 stampProp(monitorSprite(true,true),9705,2376,-pi/2);stampProp(monitorSprite(false,true),9705,2426,-pi/2)
 stampProp(keyboardSprite(),9715,2401,-pi/2)
 stampProp(armchairSprite('#2b3844'),9752,2402,pi/2)
 box(9742,2330,18,14,'#18222a');box(9744,2332,14,10,'#54c2e0') // Dispatch CAD screen
 furnitureRect(9684,2322,42,140);furnitureRect(9726,2322,88,36)
 searchable(9684,2322,42,140,'Booking desk','#465866')
 Object.assign(furnitureLoot.at(-1),{police:true});westDrawers.push(furnitureLoot.at(-1))
 lamp(9708,2390,'#cce9f8',140)

 // 5. Waiting/Cuffing Bench, Trash Bin & SE Duty Officer Lockers
 pixPanel(9512,2494,88,26,'#313e49',{mat:'metal',cut:3,shadow:true})
 for(let bx=9516;bx<9592;bx+=28)box(bx,2498,24,18,'#496278')
 furnitureRect(9512,2494,88,26)
 pixPanel(9488,2446,24,24,'#364d42',{mat:'metal',cut:3});box(9492,2450,16,16,'#18221d')
 furnitureRect(9488,2446,24,24);searchable(9488,2446,24,24,'Bin','#364d42')
 drawLockerRow(9704,2514,4,27,34,'#3b4c5c')
 furnitureRect(9704,2514,108,34);searchable(9704,2514,108,34,'Police locker','#3b4c5c')
 furnitureLoot.at(-1).police=true
}
// The road continues past both checkpoints; rough grass and a service lane
// occupy the verge behind the northern cordon, including beyond map bounds.
const westVerge=document.createElement('canvas')
function westLandscape(){
 westVerge.width=1952;westVerge.height=1056
 const original=ctx,R=seeded(1904)
 ctx=westVerge.getContext('2d')
 try{
  box(0,0,1952,1056,'#222e28')
  for(let i=0;i<2300;i++){
   const u=R()*1952,v=R()*1056
   oval(u,v,4+R()*55,5+R()*19,R()<.5?'#45503650':'#121f2444',R()*pi,ctx)
  }
  meadowSkin(0,0,1952,1056,1386)
  for(let v of [215,763]){
   box(0,v-24,1952,180,'#484b42')
   box(0,v,1952,131,'#262f37')
   for(let j of [4,124])box(0,v+j,1952,3,'#909890')
   for(let u=8;u<1952;u+=61)box(u,v+64,30,3,'#acb2ac')
   for(let u=280;u<1952;u+=960){
    westCivilianCar(u,v+38,.12,'#505a65')
    trafficCone(u+110,v+142)
   }
   for(let u=0;u<1952;u+=4)for(const d of [-1,1]){
    const h=R()*29
    const shoulder=v+(d<0?-24-h:155)
    box(u,shoulder,5,h,'#4b5042')
    const grit=seeded(u+v*71+d)
    for(let k=0;k<8;k++)box(u+grit()*4,shoulder+grit()*(h+4)-2,2,1,k%2?'#272d29':'#686757')
    if(grit()<.19)groundTuft(u,d<0?shoulder:shoulder+h,Math.floor(grit()*7),'dry')
   }
  }
  for(let i=0;i<49000;i++){
   const u=R()*1952,v=R()*1056
   box(u,v,1+R()*5,1+R()*3,R()<.5?'#131e2670':'#a1a27842')
  }
  for(let u=74;u<1952;u+=242){
   for(let i=0;i<2+Math.floor(R()*4);i++)ctx.drawImage(hescoSprite(i),u+32*i,973+Math.floor(R()*6))
   box(u-24,963,11,33,'#141e25')
   box(u-30,970,23,6,'#b1c8ce')
   glow(u-18,974,66,'#b8d5e35e')
  }
 }finally{ctx=original}
}
