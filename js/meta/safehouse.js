// Safehouse hub: stepped brick-and-concrete compound with connected hallways,
// garage bay with white cargo van, armory, living lounge, kitchen, WC, kennel,
// indoor firing range, and boarded-up exterior windows with infected outside.
const SW=1950,SH=1380,BX=50000,BY=50000
const SH_OUTER=[[270,430],[660,430],[660,190],[1180,190],[1180,280],[1580,280],[1580,520],[1780,520],[1780,1030],[1320,1030],[1320,1050],[1020,1050],[1020,1090],[660,1090],[660,910],[270,910]]
let walkers=[],baseArt,baseSpots=[],basePrompt=null,dummyPops=[]
const baseRects=[]
function bwall(x,y,w,h){baseRects.push({x,y,w,h})}
function bfurn(x,y,w,h){baseRects.push({x,y,w,h,low:true})}

// Build collision rects matching walls, doors, van, range & room furnishings.
function shBuildCollision(){
 baseRects.length=0
 // Exterior compound bounds & fence
 bwall(0,0,SW,54);bwall(0,SH-54,SW,54);bwall(0,54,54,SH-108);bwall(SW-54,54,54,SH-108)
 // Outer stepped shell walls (with door/shutter seals & boarded windows solid)
 bwall(264,424,396,14) // Garage North wall (window at 450 boarded)
 bwall(264,438,16,472) // Garage West bay + sealed roll-up shutter
 bwall(264,904,396,14) // Garage South wall (window at 450 boarded)
 bwall(654,184,14,246) // Armory West wall
 bwall(654,184,532,14) // Armory + Radio North wall
 bwall(1174,184,14,102) // Radio East step to Kennel
 bwall(1174,274,412,14) // Kennel North wall
 bwall(1574,274,14,252) // Kennel East wall
 bwall(1574,514,212,14) // Range NE step wall
 bwall(1774,514,14,522) // Firing Range East wall
 bwall(1314,1024,472,14) // Range South wall
 bwall(1314,1024,14,32) // Range/WC south step
 bwall(1014,1044,312,14) // Kitchen/WC South wall
 bwall(1014,1044,14,52) // Kitchen/Living south step
 bwall(654,1084,372,14) // Living South wall (with sealed entry door)
 bwall(654,904,14,192) // Living SW exterior wall
 // Interior partitions with crisp doorways (span 34..42px)
 // x=660 separating Garage from Armory (430..590), Hallway door (645), Living (700..910)
 bwall(654,430,12,160);bwall(654,590,12,24);bwall(654,676,12,24);bwall(654,700,12,210)
 // x=990 Armory / Comms & Vestibule (door at y=510)
 bwall(984,190,12,290);bwall(984,540,12,50)
 // y=420 Comms locked room (locked steel door at x=1085)
 bwall(990,414,190,12)
 // x=1180 NE Vestibule -> Kennel (door y=470), Hall -> Range Prep (door y=645), Prep N (520..590)
 bwall(1174,280,12,160);bwall(1174,500,12,115);bwall(1174,675,12,25)
 // y=520 Kennel / Range divider
 bwall(1180,514,400,12)
 // y=590 North Hallway wall (Armory door x=760, Vestibule arch x=1085)
 bwall(660,584,68,12);bwall(792,584,250,12);bwall(1128,584,52,12)
 // y=700 South Hallway wall (Living door x=760, Kitchen door x=1100)
 bwall(660,694,68,12);bwall(792,694,276,12);bwall(1132,694,188,12)
 // x=1020 Living / Kitchen (archway y=805)
 bwall(1014,700,12,72);bwall(1014,838,12,252)
 // y=905 Infirmary (locked door x=1098) & WC (door x=1248)
 bwall(1020,899,160,12);bwall(1180,899,36,12);bwall(1280,899,40,12)
 // x=1175 Infirmary / WC divider
 bwall(1169,905,12,145)
 // x=1320 Kitchen/WC / Firing Range solid barrier + Range Prep archway (y=615)
 bwall(1314,520,12,56);bwall(1314,660,12,370)
 // Firing Range chest-high bench (bfurn = low cover so bullets pass cleanly over to all 3 targets!)
 bfurn(1446,560,16,440)
 bwall(1720,565,30,435) // backstop sandbags
 // Large White Van chassis in Garage (x=312..498, y=588..712 + open ramp space)
 bfurn(314,598,176,72)
 // Garage racks, workbenches & generator
 bfurn(304,458,150,36);bfurn(304,846,130,36);bfurn(530,456,88,36);bfurn(520,830,80,52)
 // Armory counter, lockers & gun benches
 bfurn(715,244,230,28);bfurn(710,330,175,26);bfurn(680,210,32,90);bfurn(936,210,32,90)
 // Living Lounge furniture (sofa, coffee table, ops desk, cot, fireplace, bookcase, TV)
 bfurn(684,920,110,38);bfurn(705,868,66,30);bfurn(888,734,88,34);bfurn(686,982,92,42);bfurn(915,1030,68,26);bfurn(930,900,32,88)
 // Kitchen appliances & dining table + WC fixtures
 bfurn(1038,714,42,36);bfurn(1088,714,92,28);bfurn(1254,724,42,84);bfurn(1148,795,74,48)
 bfurn(1260,922,42,42);bfurn(1264,1010,28,22);bfurn(1192,1008,42,24)
 // Range prep locker & shooting bench + kennel beds
 bfurn(1214,536,68,28);bfurn(1348,935,74,34);bfurn(1285,305,72,50);bfurn(1418,305,72,50);bfurn(1510,415,52,72)
}
shBuildCollision()

function baseSpotList(){return [
 {x:BX+526,y:BY+634,r:72,label:'Deployment · board the van',use:()=>truckPage()},
 {x:BX+800,y:BY+382,r:68,label:'Quartermaster · weapons, armor, supplies, companions',use:()=>quartermaster(0)},
 {x:BX+936,y:BY+786,r:64,label:'Skill tree · spend XP',use:()=>skillPage()},
 {x:BX+1355,y:BY+415,r:72,label:'Quartermaster · companions',use:()=>quartermaster(2)},
 {x:BX+1248,y:BY+592,r:68,label:'Range locker · try any weapon and attachment',use:()=>rangeLocker()},
 {x:BX+726,y:BY+756,r:62,label:'Notice board · raid history',use:()=>noticeBoard()},
 {x:BX+1085,y:BY+456,r:56,label:'Radio room · locked (coming soon)',use:()=>say('LOCKED · COMING SOON')},
 {x:BX+1098,y:BY+872,r:56,label:'Infirmary · locked (coming soon)',use:()=>say('LOCKED · COMING SOON')},
 {x:BX+1385,y:BY+908,r:64,label:'Reset targets',use:()=>{spawnDummies();say('TARGETS RESET')}}
]}

// Dedicated zombies visibly clawing and pounding right outside boarded windows + fence patrol
const windowScratchers=[
 {x:450,y:398,a:pi/2,k:0},
 {x:450,y:942,a:-pi/2,k:1},
 {x:626,y:310,a:0,k:0},
 {x:835,y:156,a:pi/2,k:0},
 {x:626,y:995,a:0,k:1},
 {x:930,y:1122,a:-pi/2,k:0},
 {x:1385,y:246,a:pi/2,k:0},
 {x:1520,y:1064,a:-pi/2,k:1}
]

// ------------------------------------------------------------------ paint once
function paintBase(){
 let k=document.createElement('canvas');k.width=SW;k.height=SH;let g=k.getContext('2d')
 let old=ctx;ctx=g
 let R=seeded(94721),r=n=>R()*n
 const w0=walls.length,f0=furnitureLoot.length,d0=doors.length,l0=lights.length,u0=unlit.length
 const O=(x,y,w,h,col,a=0)=>oval(x,y,w,h,col,a,g)
 const cleanKeep=()=>{walls.length=w0;furnitureLoot.length=f0;doors.length=d0;lights.length=l0;unlit.length=u0}

 // ---- 1. Exterior Yard: Blackwater Asphalt Avenue, Concrete Loading Apron, Puddles & Fence
 area(0,0,SW,SH,'#1b232b',96)
 // Concrete driveway outside Garage bay & West alley
 area(0,415,270,515,'#2b343d',64)
 area(0,1135,SW,245,'#191f26',64) // Blackwater asphalt street along south perimeter
 box(0,1132,SW,5,'#575e64');box(0,1132,SW,2,'#7c848a') // Concrete road curb
 for(let x=40;x<SW-60;x+=78)box(x,1255,40,4,'#c2ba9855') // Dashed center road line
 // Multi-lobed reflective rainwater puddles outside
 for(let [px,py,rx,ry,ang] of [[155,345,42,24,.3],[195,975,48,27,-.2],[560,1200,52,26,.1],[1190,1215,46,24,-.18],[1660,1170,40,22,.4],[1695,380,44,25,.25],[870,92,38,20,-.3]]){
  O(px,py,rx+4,ry+3,'#101d2877',ang);O(px,py,rx,ry,'#0a1723cc',ang)
  O(px-rx*.12,py-ry*.1,rx*.7,ry*.68,'#1b354688',ang);O(px-rx*.2,py-ry*.18,rx*.35,ry*.25,'#6da6c226',ang)
 }
 // Wrecked burned-out Blackwater car, industrial bins, concrete barriers & sandbags outside
 rot(174,175,.38,()=>motorPaint({model:1,color:'#4c5258',wreck:true,hp:100,looted:false,ox:174,oy:175},true))
 rot(1685,180,-.42,()=>motorPaint({model:2,color:'#5e4742',wreck:true,hp:100,looted:false,ox:1685,oy:180},true))
 pixPanel(1700,1095,52,28,'#364a41',{shadow:true,mat:'metal',seed:1700})
 box(1704,1098,21,20,'#253833');box(1727,1098,21,20,'#253833')
 for(let [sx,sy,sw,sh] of [[210,396,60,22],[210,910,60,22],[184,500,24,78],[184,740,24,78]])g.drawImage(sandbagSprite(sw,sh,sx),sx,sy)
 // Chain-link perimeter fence + razor posts
 for(let x=52;x<SW-52;x+=12){box(x,52,12,5,'#4c565e');box(x,SH-57,12,5,'#4c565e');if(x%48===4){box(x,49,6,10,'#222a30');box(x,SH-60,6,10,'#222a30')}}
 for(let y=52;y<SH-52;y+=12){box(52,y,5,12,'#4c565e');box(SW-57,y,5,12,'#4c565e');if(y%48===4){box(49,y,10,6,'#222a30');box(SW-60,y,10,6,'#222a30')}}
 // Manhole covers & muddy footsteps along outside boarded windows
 for(let [mx,my] of [[205,1210],[1080,1205],[1620,1210]]){O(mx,my,14,14,'#0d1216');O(mx,my,11,11,'#293036');for(let k=-6;k<=6;k+=4)box(mx+k,my-6,2,12,'#14191e')}

 // ---- 2. Distinct Room Floorings Using Deadshift Native Floor Renderers
 // 2a. Garage & Van Bay (grime-stained poured concrete slabs + yellow hazard apron)
 area(270,430,390,480,'#2d353c',64)
 for(let i=0;i<20;i++)O(295+r(340),455+r(430),6+r(18),4+r(10),'#161a1d44',r(3))
 box(276,558,284,148,'#262d34');g.strokeStyle='#b4933488';g.lineWidth=2;g.strokeRect(278,560,280,144)
 for(let s of [-1,1])for(let x=284;x<560;x+=12)box(x,634+s*22,7,5,'#15191c55') // damp tire tracks behind van

 // 2b. North-West Armory & Radio Wing (Industrial stone slab tile)
 area(660,190,330,400,'#3f4448',24)
 area(990,190,190,230,'#353d42',20) // Comms room dark technical floor
 // NE Hall Vestibule (weathered dark slate/walnut)
 const woodFloor=(fx,fy,fw,fh,base='#6c523b',hi='#ffe7a70d')=>{
  box(fx,fy,fw,fh,base)
  for(let j=0;j<fh;j+=8){
   box(fx,fy+j,fw,1,'#201b2270')
   for(let k=(j*5)%69;k<fw;k+=69){
    let l=Math.min(67,fw-k)
    box(fx+k,fy+j,1,7,'#20182091');box(fx+k+1,fy+j+1,l,6,j%3?hi:'#14171917')
    if(l>9)box(fx+k+3,fy+j+3,r(l-4),1,'#d7baa11c')
   }
  }
 }
 woodFloor(990,420,190,170,'#4b3d35')

 // 2c. Central Spine Hallway (Walnut timber flooring)
 woodFloor(660,590,520,110,'#4e3e34')

 // 2d. South-West Living Lounge (Warm Oak Floorboards + grime corners + large rug)
 woodFloor(660,700,360,390,'#6e543d')
 let lg=g.createRadialGradient(660,700,4,660,700,110);lg.addColorStop(0,'#140d1088');lg.addColorStop(1,'#140d1000');box(660,700,110,110,lg)
 // Front Stoop porch outside Living South entry
 area(790,1084,104,48,'#56534d',16);box(790,1128,104,4,'#181c20')

 // 2e. Kitchen / Mess Hall + Locked Infirmary + Bathroom/WC (distinct tiles)
 area(1020,700,300,205,'#555c58',18) // Kitchen linoleum tile
 for(let tx=1020;tx<1320;tx+=36)for(let ty=700;ty<905;ty+=36)box(tx,ty,18,18,'#434946')
 area(1020,905,155,145,'#5e6765',20) // Locked Infirmary floor
 area(1175,905,145,145,'#516063',11) // Bath micro-tile

 // 2f. Kennel Bay & Firing Range
 area(1180,280,400,240,'#373f45',32) // Kennel concrete
 for(let i=0;i<3;i++){box(1290+i*90,420,18,10,'#181e22');box(1292+i*90,422,14,6,'#2b343a')} // drains
 area(1180,520,140,180,'#333a40',24) // Range Prep vestibule
 area(1320,520,460,510,'#272d32',48) // Firing Range concrete
 for(let x=1470;x<1725;x+=60){box(x,536,2,478,'#494f5255');label(Math.round((x-1410)/22)+'M',x+4,548,8,'#c9c0a088')}
 box(1450,550,8,450,'#766042');box(1505,728,200,5,'#c9a23f');box(1505,848,200,5,'#c9a23f') // shooting lanes

 // ---- 3. Stepped Brick & Concrete Outer Walls, Interior Walls & Boarded-Up Windows
 const dw=(x,y,w,h,home=true,seed=0)=>{walls.push({x,y,w,h,painted:true,home,seed});wallBody(x,y,w,h,home,true,seed)}
 // Helper: horizontal/vertical exterior wall segment with optional boarded-up window opening
 const extH=(x0,y,x1,winX,home=false,seed=1)=>{
  if(winX==null)return dw(x0,y-7,x1-x0,14,home,seed)
  let s=48;dw(x0,y-7,(winX-s)-x0,14,home,seed);dw(winX+s,y-7,x1-(winX+s),14,home,seed)
  rot(winX,y,0,()=>{sashArt({x:winX,y,v:false,a:0,glass:false,paneHP:120});plank(0,-3,.04,96,'#5a4230');plank(0,2,-.06,96,'#674d38');plank(-18,0,.22,60,'#4e3829');plank(22,0,-.19,52,'#644a37')})
 }
 const extV=(x,y0,y1,winY,home=false,seed=1)=>{
  if(winY==null)return dw(x-7,y0,14,y1-y0,home,seed)
  let s=48;dw(x-7,y0,14,(winY-s)-y0,home,seed);dw(x-7,winY+s,14,y1-(winY+s),home,seed)
  rot(x,winY,pi/2,()=>{sashArt({x,y:winY,v:true,a:pi/2,glass:false,paneHP:120});plank(0,-3,-.04,96,'#5a4230');plank(0,2,.06,96,'#674d38');plank(-18,0,-.22,60,'#4e3829');plank(22,0,.19,52,'#644a37')})
 }
 const intW=(x,y,w,h,doorAt,vert)=>{
  if(doorAt==null)return dw(x,y,w,h,true,7)
  let s=32
  if(vert){dw(x,y,w,(doorAt-s)-y,true,7);dw(x,doorAt+s,w,(y+h)-(doorAt+s),true,7)}
  else{dw(x,y,(doorAt-s)-x,h,true,7);dw(doorAt+s,y,(x+w)-(doorAt+s),h,true,7)}
  let gx=vert?x+w/2:doorAt,gy=vert?doorAt:y+h/2
  rot(gx,gy,vert?pi/2:0,()=>{box(-s,-5,s*2,10,'#1a1512c0');box(-s,-3,s*2,6,'#4a3c30');box(-s-2,-6,4,12,'#3a2c22');box(s-2,-6,4,12,'#3a2c22')})
 }
 const lockedDoor=(gx,gy,vert,lbl)=>{
  rot(gx,gy,vert?pi/2:0,()=>{
   box(-34,-7,68,14,'#12161b');box(-32,-5,64,10,'#3b464e');box(-32,-5,64,2,'#6a7b86')
   for(let x of [-24,-8,8,24])box(x,-4,3,8,'#263038')
   box(-9,-8,18,16,'#111820');box(-7,-6,14,12,'#26323a');box(-5,-4,10,5,'#e39a42')
   box(-24,8,48,14,'#0d1216');box(-23,9,46,12,'#1e272e');label(lbl,0,18,7,'#d9a84e','center')
  })
 }

 // Outer perimeter stepped walls (brick & steel/concrete with boarded windows!)
 extH(270,430,660,450,false,3) // Garage N (boarded window)
 extH(270,910,660,450,false,3) // Garage S (boarded window)
 // Garage West bay + steel roll-up shutter
 dw(263,430,14,142,false,3);dw(263,768,14,142,false,3)
 box(262,570,16,200,'#1e2428');for(let y=574;y<768;y+=10)box(264,y,12,6,'#485258')
 box(258,664,22,12,'#283036');box(259,666,20,3,'#9aa4aa')
 extV(660,190,430,310,true,1) // Armory W (boarded window)
 extH(660,190,1180,835,true,1) // Armory/Comms N (boarded window)
 // Secondary North boarded window at x=1085 (Radio room)
 extV(1180,190,280,null,false,3)
 extH(1180,280,1580,1385,false,3) // Kennel N (boarded window)
 extV(1580,280,520,null,false,3) // Kennel E
 extH(1580,520,1780,null,false,3) // Range step
 extV(1780,520,1030,null,false,3) // Range E
 extH(1320,1030,1780,1520,false,3) // Range S (boarded window)
 extV(1320,1030,1050,null,true,2)
 extH(1020,1050,1320,null,true,2) // Kitchen/WC S
 extV(1020,1050,1090,null,true,1)
 // Living S with reinforced entry door (x=842? wait: put boarded window at 835, reinforced door at 732 or 948? Let's put boarded window 835 & entry door 725 -> actually door at 842 and boarded window at 945 or 835!)
 dw(660,1083,100,14,true,1)
 rot(796,1090,0,()=>{box(-36,-7,72,14,'#14110f');box(-34,-5,68,10,'#3b4248');box(-34,-5,68,2,'#6e7b84');box(-32,-1,64,2,'#1d2328');box(16,-7,8,14,'#1c2228');box(18,-4,4,8,'#c9a23f')})
 extH(832,1090,1020,930,true,1) // Living S boarded window right at 930
 extV(660,910,1090,995,true,1) // Living W boarded window at 995

 // Interior walls & doorways
 intW(654,430,12,270,645,true);intW(654,700,12,210,null,true) // x=660 Garage/Armory/Hall/Living
 intW(984,190,12,400,510,true) // x=990 Armory / Comms+Vestibule
 intW(990,414,190,12,null,false);lockedDoor(1085,420,false,'RADIO') // Locked Radio Room
 intW(1174,280,12,240,470,true) // Vestibule -> Kennel door
 intW(1174,520,12,180,645,true) // Hallway -> Range Prep door
 intW(1180,514,400,12,null,false) // Kennel / Range wall
 intW(660,584,520,12,760,false);rot(1085,590,0,()=>{box(-42,-5,84,10,'#1a1512c0');box(-40,-3,80,6,'#524234')}) // Hallway N
 // Cut clean vestibule open arch in N Hallway wall (redraw exact gap x=1043..1127 clear)
 intW(660,694,360,12,760,false);intW(1020,694,300,12,1100,false) // Hallway S (Living door 760, Kitchen door 1100)
 intW(1014,700,12,390,805,true) // Living / Kitchen arch
 intW(1020,899,300,12,1248,false);lockedDoor(1098,905,false,'MED') // Infirmary (locked) + WC door (1248)
 intW(1169,905,12,145,null,true) // Infirmary / WC divider
 intW(1314,520,12,180,612,true);intW(1314,700,12,330,null,true) // Range Prep / Range acoustic wall
 joinWalls(walls.slice(w0))

  // Smooth clean cargo van using Deadshift pixel bevels & weathered enamel (scaled 164×62)
  {
   const vx=402,vy=634
   rot(vx,vy,pi,()=>{ // Facing west (-X) toward roll-up bay door; open rear doors point east (+X)
    O(2,4,90,37,'#0307109c')
    for(let d of [-1,1])for(let u of [-56,45]){
     box(u-10,d*30-4,20,8,'#090d11');box(u-8,d*30-3,16,6,'#1e242a')
     for(let t=-6;t<=6;t+=4)box(u+t,d*30-3,2,6,'#0b1014')
    }
    poly([[-82,-27],[34,-27],[52,-24],[77,-19],[82,-12],[83,0],[82,12],[77,19],[52,24],[34,27],[-82,27]],'#bfc6ca','#0b1018',2)
    for(let s of [-1,1]){
     box(-78,s*25-1,114,2,s<0?'#fff7e066':'#1c172277')
     box(45,s*32-3,6,6,'#242a30');box(47,s*32-2,2,4,'#7a8e99')
     box(76,s*19-4,5,8,'#eee2ab');box(-83,s*20-4,3,8,'#a3372d')
     box(-8,s*26-1,38,1,'#2b323899')
    }
    // Stamped steel roof ribbing + sleek side rack rails + low-profile roof vents
    box(-76,-22,108,44,'#b4bbc0')
    for(let x=-72;x<26;x+=8){box(x,-20,2,40,'#323a4242');box(x+2,-20,1,40,'#eef4f658')}
    for(let s of [-1,1])box(-72,s*20-1,96,2,'#343c44')
    pixPanel(-66,-14,28,28,'#8c959b',{shadow:true,cut:1,mat:'metal',seed:402})
    box(-60,-8,16,16,'#2f3b44');dot(-52,0,4,'#60727c') // flush van AC vent pod
    // Cab hood bevels, grille slats & Deadshift multi-layered specular cab glass
    poly([[52,-20],[74,-14],[79,0],[74,14],[52,20]],'#c8cfd2')
    box(62,-12,15,24,'#bdc4c8');for(let i=-8;i<=8;i+=4)box(79,i-1,3,2,'#192026')
    poly([[32,-21],[47,-22],[60,-16],[60,16],[47,22],[32,21]],'#101b25','#0b1016',1.5)
    poly([[38,-18],[47,-19],[57,-13],[57,13],[47,19],[38,18]],'#2f4859')
    poly([[40,-16],[44,-17],[54,11],[54,15],[50,15]],'#9cc2cc5c')
    for(let j=0;j<28;j++)box((j*37)%150-76,(j*13)%44-22,2,1,'#14191f44')
   })
   label('NORTHLINE',vx+4,vy-4,8,'#264058aa','center');label('04',vx+4,vy+5,7,'#3a526699','center')
   // Open rear doors swung east (x=484) + diamond-plate cargo threshold & interior crates
   box(482,607,5,54,'#8d969c')
   rot(486,608,-1.18,()=>box(0,-2,34,4,'#bfc6ca'));rot(486,660,1.18,()=>box(0,-2,34,4,'#bfc6ca'))
   box(486,616,32,36,'#363d42');for(let x=489;x<516;x+=5)box(x,618,2,32,'#5d6770')
   box(466,610,18,48,'#4f3c2a');cargoCrate(468,614,14,16,'#4b5a3c');cargoCrate(468,636,14,16,'#765c3e')
  }

 // ---- 5. Room Furniture & Props Using Real Deadshift Helpers
 // 5a. Garage racks, workbench, tool chest, stacked tires, drums & 5KW Generator
 for(let bx of [304,358,412]){cargoCrate(bx,454,48,34,'#6b553b');cargoCrate(bx,844,44,34,'#4d5c40')}
 pixPanel(524,454,96,34,'#5d4632',{shadow:true,mat:'wood',seed:524})
 for(let j=0;j<5;j++)pixPanel(532+j*17,462,12,7,['#889094','#9e4234','#626b70'][j%3],{shadow:false,mat:'metal'})
 drawFilingCabinet(616,496,'W','#88362e') // red rolling tool cabinet
 for(let j=0;j<4;j++)stampProp(tireSprite(),308,808-j*3)
 stampProp(drumSprite('#315268'),585,848);stampProp(drumSprite('#6e3434'),612,860)
 drawGeneratorProp(522,824,68,54)

 // 5b. Armory & Quartermaster (stone slate room, North)
 drawLockerRow(680,210,1,32,88,'#4e5b62','E');drawLockerRow(936,210,1,32,88,'#4e5b62','W')
 pixPanel(728,224,194,28,'#4d3b29',{shadow:true,mat:'wood',seed:728})
 for(let j=0;j<10;j++)pixPanel(734+j*18,229,14,18,['#4f5d3a','#913b2c','#b8a06e','#385463','#cfc9b8'][j%5],{shadow:false,mat:'metal'})
 pixPanel(712,330,176,26,'#6a4f36',{shadow:true,mat:'wood',seed:712})
 box(790,335,44,14,'#1c2326');box(792,336,40,12,'#82a66e');label('$',812,346,9,'#12230f','center')
 label('QUARTERMASTER',798,318,10,'#d8eac0bb','center')
 drawSafeProp(914,324,42,42)
 cargoCrate(686,522,42,36,'#536044');cargoCrate(882,520,44,36,'#6d563c')
 // Helper for Deadshift residence props in Safehouse rooms
 const prop=(x,y,w,h,kind,face=null)=>paintResidenceProp(kind,x,y,w,h,0,'#5e4442',0,face)

 // 5c. Central Hallway details
 prop(692,626,456,36,'rug','E')
 for(let [x,y] of [[684,606],[1146,606]])box(x,y,8,14,'#8f2424') // wall extinguishers
 box(910,694,40,6,'#5a4a38')

 // NE Vestibule & Locked Radio Room (using prop instead of wood-desk furnishing)
 drawServerRack(1008,208,34,74);drawServerRack(1008,292,34,74)
 prop(1062,216,96,34,'desk','S')
 prop(1014,442,56,22,'halltable','S');plant(1152,556,false)

 // 5d. Living Lounge (Real Deadshift residence furniture!)
 prop(690,785,296,210,'rug','E')
 prop(682,812,38,112,'sofa','E')
 prop(734,846,42,58,'coffee','S')
 prop(728,790,46,24,'tv','S')
 prop(790,718,86,28,'bookcase','S')
 prop(886,718,108,36,'desk','S');stampProp(chairSprite('#4a545e','office'),936,766,0) // Skill tree desk
 // Notice board on wall + tally text
 pixPanel(684,716,40,48,'#755638',{shadow:true,mat:'wood',seed:684716})
 box(690,722,28,36,'#d8d0b6');label('OPS',704,744,8,'#6a2a24','center')
 // Warm stone hearth & fireplace + bedside cot corner
 prop(888,1046,84,30,'fireplace','N')
 prop(682,970,96,50,'bed','E');prop(682,1028,34,32,'sidetable','S')
 pixText(g,'DAY 47 · EVAC ROUTE',688,710,8,'#e2d8bca0')

 // 5e. Kitchen / Mess Hall + WC + Locked Infirmary
 drawFridge(1038,714,42,36,'#9aa4a4')
 prop(1086,714,116,30,'counter','S')
 stampProp(coolerSprite(),1210,728,0)
 prop(1152,794,76,48,'table','S')
 // Stocked kitchen pantry shelving (crates + dry goods tins)
 pixPanel(1248,722,46,88,'#4e3c2a',{shadow:true,mat:'wood',seed:1248})
 for(let y of [728,756,784])cargoCrate(1254,y,34,20,['#7c6244','#4c5a3e','#6a5846'][(y>>4)%3])
 // Infirmary interior behind locked door
 prop(1036,928,76,38,'bed','E');prop(1118,988,42,38,'drawer','N')
 // WC / Bathroom
 prop(1262,922,44,44,'shower','S');prop(1268,1004,32,32,'toilet','N');prop(1192,1008,42,24,'sink','N')

 // 5f. Kennel Bay & Firing Range
 // Companion kennels (SCOUT hound bed, KITE quad-rotor pad, AXLE charging bay + feeding bowls)
 pixPanel(1285,305,72,50,'#3a2a20',{shadow:true,mat:'wood',seed:1285});O(1321,330,28,18,'#7a5a3a');O(1321,330,20,12,'#9a7a4a')
 O(1321,332,16,9,'#8a5a2a');O(1310,327,7,6,'#9a6a3a');O(1306,323,3,4,'#5a3a1a');O(1332,337,5,3,'#7a4a1a')
 O(1366,348,6,6,'#555');O(1366,348,4,4,'#3a6a8a');label('SCOUT',1321,299,8,'#ffc378','center')
 pixPanel(1418,305,72,50,'#1c2226',{shadow:true,mat:'metal',seed:1418});O(1454,330,22,22,'#2a3a44');g.strokeStyle='#74dfd5';g.lineWidth=1.5;g.beginPath();g.arc(1454,330,19,0,pi*2);g.stroke()
 rot(1454,330,.35,()=>{box(-12,-2.5,24,5,'#c9d4d8');box(-2.5,-12,5,24,'#c9d4d8');for(let [u,v] of [[-12,-12],[12,-12],[-12,12],[12,12]]){O(u,v,5.5,5.5,'#20282c');O(u,v,3.8,3.8,'#55656c')}O(0,0,5,5,'#2f3b40');dot(0,0,1.8,'#74dfd5')});label('KITE',1454,299,8,'#74dfd5','center')
 pixPanel(1510,415,52,72,'#1c2226',{shadow:true,mat:'metal',seed:1510});box(1516,421,40,60,'#2c363e');box(1522,428,28,22,'#7f97b0');dot(1530,437,2.2,'#adc7ff');dot(1542,437,2.2,'#adc7ff')
 box(1522,456,28,16,'#d79a3a');box(1524,458,24,4,'#f0b85a');for(let u of [1524,1533,1542])O(u+3,474,4,4,'#111');label('AXLE',1536,409,8,'#adc7ff','center')
 // Range Arms Locker & Target Controls & Sandbag Trap
 drawLockerRow(1214,536,3,22,28,'#3a4a52','S');label('LOCKER',1248,554,8,'#d8e8f0','center')
 pixPanel(1348,935,74,34,'#5d4736',{shadow:true,mat:'wood',seed:1348});box(1364,944,42,16,'#1e2e24');label('RESET',1385,955,7,'#78e69a','center')
 g.drawImage(sandbagSprite(30,435,77),1720,565)
 // Wall lights fixtures
 for(let [lx,ly,rad,a,col] of baseLights)if(col){O(lx+2,ly+3,11,11,'#00000055');O(lx,ly,9,9,'#2b3236');O(lx,ly,4,4,'#fff3cf')}

 // ---- 6. Night Baked Lighting (Warmer indoor lamps + moonlight outside boarded windows so scratchers are visible!)
 let dark=document.createElement('canvas');dark.width=SW;dark.height=SH;let d=dark.getContext('2d')
 d.fillStyle='rgba(3,7,16,.68)';d.fillRect(0,0,SW,SH)
 d.save();d.beginPath();SH_OUTER.forEach(([x,y],i)=>i?d.lineTo(x,y):d.moveTo(x,y));d.closePath();d.clip()
 d.clearRect(0,0,SW,SH);d.fillStyle='rgba(4,8,14,.52)';d.fillRect(0,0,SW,SH);d.restore()
 d.globalCompositeOperation='destination-out'
 for(let [x,y,rad,a] of baseLights){let gr=d.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=gr;d.fillRect(x-rad,y-rad,rad*2,rad*2)}
 g.drawImage(dark,0,0)
 g.globalCompositeOperation='lighter'
 for(let [x,y,rad,a,col] of baseLights)if(col){let gr=d.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
 g.globalCompositeOperation='source-over'

 cleanKeep()
 ctx=old
 return k
}
const baseLights=[
 // Indoor room warm bulbs & cool range lights
 [440,560,210,.9,'#ff9a3a22'],[460,760,210,.88,'#ff9a3a1e'],
 [820,380,230,.95,'#ffb35a24'],[890,645,220,.92,'#ffb35a22'],
 [840,860,250,1,'#ffaa522a'],[930,1030,170,.95,'#ff6a2a30'],
 [1160,785,220,.95,'#ffd89a22'],[1360,410,200,.9,'#ffb35a1e'],
 [1530,780,310,1,'#bfe6ff1a'],[1248,590,140,.85,'#bfe6ff14'],
 // Exterior cold moonlight/streetlamp pools illuminating zombies outside boarded windows
 [450,385,115,.65,'#82a8cc16'],[450,955,115,.65,'#82a8cc16'],
 [615,310,110,.65,'#82a8cc16'],[835,145,120,.7,'#82a8cc18'],
 [615,992,120,.72,'#82a8cc18'],[875,1145,150,.75,'#ffbb6818'],
 [1385,235,115,.65,'#82a8cc16'],[1520,1075,120,.65,'#82a8cc16']
]

// ------------------------------------------------------------------ enter / leave
function initBaseScene(){
 if(!maps.safehouse)maps.safehouse={OX:-BX,OY:-BY,X:SW,Y:SH,...rasterMap(SW,SH,[...baseRects].sort((a,b)=>!!b.low-!!a.low))}
 useMap('safehouse')
 baseArt??=paintBase()
 baseSpots=baseSpotList()
 Object.assign(p,{x:BX+845,y:BY+875,heading:-pi/2,zoom:1})
 z=[];shots=[];fx=[];wave=0;time=0;rest=0;left=0;hordeQueue=[];queue=[];lab.f5=true;lab.f0=true
 spawnDummies()
 // Patrol horde around fence + dedicated window-pounding zombies outside every boarded window
 const patrol=Array.from({length:8},(_,i)=>{let m={x:0,y:0,h:50,k:i%4===2?1:0,flash:0,slow:0,rise:0,s:.18+rnd(.1),a:0,lap:i/8+rnd(.05),dir:i%3?1:-1,pause:0};let [wx,wy,wa]=walkerPath(m.lap);m.x=BX+wx;m.y=BY+wy;m.a=wa+(m.dir<0?pi:0);design(m);return m})
 const scratch=windowScratchers.map((w,i)=>{let m={x:BX+w.x,y:BY+w.y,h:50,k:w.k,flash:0,slow:0,rise:0,s:.22,a:w.a,pin:w,phase:i*1.7};design(m);return m})
 walkers=[...patrol,...scratch]
}
function enterBase(){
 ac??=window.AudioContext?new AudioContext():null;ac?.resume();audioInit();heliLevel(0)
 if(profile.activeRun)runLost()
 resetRunState()
 initBaseScene()
 p.h=p.max=100+skill.maxHp();p.speed*=skill.speed()
 screen('play');keys.shift=false
 basePrompt=null
 if(interruptedRun){interruptedRun=false;notice='LAST RAID WAS INTERRUPTED · ITEMS LOST';ttl=5}
}
function spawnDummies(){
 z=z.filter(m=>!m.dummy)
 for(let y of [660,785,910]){let m={x:BX+1685,y:BY+y,h:1e6,k:0,s:0,flash:0,slow:0,rise:0,a:pi,dummy:true,anchor:{x:BX+1685,y:BY+y}};design(m);z.push(m)}
}
function walkerPath(u){
 let x0=115,y0=105,x1=SW-115,y1=SH-105,w=x1-x0,h=y1-y0,L=2*(w+h),d=((u%1)+1)%1*L
 if(d<w)return [x0+d,y0,0];d-=w
 if(d<h)return [x1,y0+d,pi/2];d-=h
 if(d<w)return [x1-d,y1,pi];d-=w
 return [x0,y1-d,-pi/2]
}
function baseTick(dt){
 for(let m of walkers){
  if(m.pin){
   // Window-banging infected claw and sway right outside boarded windows
   let lung=(Math.sin(time*3.2+m.phase)>.72)?5:0
   m.x=BX+m.pin.x+Math.cos(m.pin.a)*lung
   m.y=BY+m.pin.y+Math.sin(m.pin.a)*lung
   m.a=m.pin.a+Math.sin(time*2.1+m.phase)*.22
   m.stepTime=lung?undefined:time
   if(lung&&Math.sin((time-dt)*3.2+m.phase)<=.72&&dist(m,p)<520)playFX('claws',.06,m,.8+rnd(.3))
   continue
  }
  if(m.pause>0){m.pause-=dt;m.stepTime=m.stepTime??time;continue}
  m.lap+=dt*m.s*.012*m.dir;m.stepTime=undefined
  let [x,y,a]=walkerPath(m.lap);m.x=BX+x+Math.sin(time*.4+m.lap*40)*14;m.y=BY+y+Math.cos(time*.33+m.lap*30)*10;m.a=a+(m.dir<0?pi:0)+Math.sin(time*1.3+m.lap*9)*.15
  if(rnd(1)<dt*.05){m.pause=1+rnd(3);m.stepTime=time;if(rnd(1)<.5){m.a+=m.dir>0?pi/2:-pi/2;if(dist(m,p)<600)playFX('claws',.08,m,.8+rnd(.3))}}
 }
 for(let m of z)if(m.dummy){
  let dealt=1e6-m.h
  if(dealt>0){dummyPops.push({x:m.anchor.x+rnd(16)-8,y:m.anchor.y-22,n:Math.round(dealt),t:time});m.h=1e6}
  Object.assign(m,{x:m.anchor.x,y:m.anchor.y,trip:null,a:pi+Math.sin(time*1.7+m.anchor.y)*.35,stepTime:time})
 }
 dummyPops=dummyPops.filter(q=>time-q.t<.9)
 basePrompt=null;let best=1e9
 for(let s of baseSpots){let d=dist(s,p);if(d<s.r&&d<best){best=d;basePrompt=s}}
}
function baseUse(){if(basePrompt){p.actAt=time;playFX('snap',.3);basePrompt.use()}}
function drawBase(t){
 let title=mode==='home'
 let spec=typeof spectating==='function'&&spectating()
 let cx=spec?spectate.x:p.x,cy=spec?spectate.y:p.y,cz=spec?spectate.zoom:1/view()
 c.save()
 c.translate(Math.round((cameraX+(rnd(2)-1)*shake)*prefs.shake/100),Math.round(cameraY))
 box(0,0,960,540,'#05080b');c.translate(title?600:480-(spec?0:Math.round(lookX)),270-(title||spec?0:Math.round(lookY)));c.scale(cz,cz);c.translate(-Math.round(cx),-Math.round(cy))
 c.drawImage(baseArt,BX,BY)
 // Outside: infected clawing at boarded-up windows & patrolling perimeter fence
 for(let m of walkers){
  if(title){
   if(m.pin){m.x=BX+m.pin.x;m.y=BY+m.pin.y;m.a=m.pin.a+Math.sin(t*2.1+m.phase)*.22}
   else{let [wx,wy,wa]=walkerPath(m.lap+t*m.s*.012*m.dir);m.x=BX+wx+Math.sin(t*.4+m.lap*40)*14;m.y=BY+wy+Math.cos(t*.33+m.lap*30)*10;m.a=wa+(m.dir<0?pi:0)+Math.sin(t*1.3+m.lap*9)*.15}
  }
  if(Math.abs(m.x-cx)<950/cz&&Math.abs(m.y-cy)<650/cz){c.save();c.globalAlpha=.92;actor(m,false,t);c.restore()}
 }
 // Rain clipped strictly outside the stepped compound polygon!
 c.save();let out=new Path2D();out.rect(BX,BY,SW,SH)
 SH_OUTER.forEach(([x,y],i)=>i?out.lineTo(BX+x,BY+y):out.moveTo(BX+x,BY+y));out.closePath()
 c.clip(out,'evenodd')
 c.strokeStyle='#9fc4e655';c.lineWidth=1;c.beginPath()
 for(let i=0;i<260;i++){let a=rainSeeds[i],x=BX+((a[0]*SW+t*40*a[2])%SW),y=BY+((a[1]*SH+t*(500+300*a[2]))%SH);c.moveTo(x,y);c.lineTo(x-3,y+10+a[2]*8)}
 c.stroke();c.restore()
 // Fireplace / hearth glow & warm lamp flickers
 c.save();c.globalCompositeOperation='lighter'
 let fire=.7+.3*Math.sin(t*17)*Math.sin(t*5.3)
 glow(BX+930,BY+1060,55*fire,'#ff7a2a55');glow(BX+930,BY+1056,14,'#ffd08a99')
 for(let [x,y,rad,a,col] of baseLights)if(col&&!(Math.sin(t*(7+x%5)+x*3)>.97)){glow(BX+x,BY+y,18,'#fff0c030');dot(BX+x,BY+y,2,'#fff6dc')}
 c.restore()
 // Range dummies & shooter
 for(let m of z)if(m.dummy){
  c.save();c.strokeStyle='#9aa4aa';c.lineWidth=2;c.beginPath();c.moveTo(m.anchor.x+16,m.anchor.y);c.lineTo(m.x+6,m.y+2);c.stroke();c.restore()
  actor(m,false,t)
 }
 drawChips?.()
 actor(p,true,t)
 for(let s of shots){let a=clamp(1-(t-s.t)*9,0,1);if(a<=0)continue;stroke(s.x0,s.y0,s.x1,s.y1,1.6,'rgba(255,220,145,'+a+')',c)}
 for(let m of z)if(m.dummy){
  let d=dist(p,m),off=d*Math.sin(m.a-.4),h=d>80?100:clamp((1-Math.abs(off)/26)*100,25,100)
  for(let q of dummyPops)if(Math.abs(q.y-m.anchor.y)<45){c.save();c.globalAlpha=clamp(1-(time-q.t)*1.1,0,1);label(String(q.n),q.x,q.y-(time-q.t)*18,12,'#ffd166','center');c.restore()}
  if(!h)continue
 }
 if(!title&&typeof drawChips==='function')drawChips()
 c.restore()
 if(title)return
 c.save()
 let v=c.createRadialGradient(480,270,186,480,270,538);v.addColorStop(0,'transparent');v.addColorStop(1,'#030912d0');box(0,0,960,540,v)
 box(14,14,260,46,'#0a1014cc');label('SAFEHOUSE',26,36,16,'#f2b33d');label('NORTHLINE STORAGE · DAY 47',26,52,9,'#9fb0aa')
 box(686,14,260,46,'#0a1014cc');label(amount('coin',profile.coins),700,42,18,TONE.coin);label(amount('xp',profile.exp),820,42,18,TONE.xp)
 label(guns[p.gun][0].toUpperCase(),942,506,11,'#cbd5e0','right')
 label(p.ammo[p.gun]+' / '+(p.ammo[p.gun]===Infinity?'∞':p.reserve[p.gun]),942,526,15,'#f2b33d','right')
 if(ttl>0){c.save();c.globalAlpha=Math.min(1,ttl*2);label(notice,480,110,22,'#f8f6e2','center');c.restore()}
 if(basePrompt){
  box(300,456,360,34,'#0a1014e0');label('[E] '+basePrompt.label.toUpperCase(),480,478,12,'#f8f6e2','center')
 }
 c.restore()
}
