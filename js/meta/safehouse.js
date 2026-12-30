// Safehouse hub: stepped brick-and-concrete compound with connected hallways,
// garage bay with white cargo van, armory, living lounge, kitchen, WC, kennel,
// indoor firing range, and boarded-up exterior windows with infected outside.
const SW=1950,SH=1380,BX=50000,BY=50000
const SH_OUTER=[[270,430],[660,430],[660,190],[1180,190],[1180,280],[1580,280],[1580,520],[1780,520],[1780,1030],[1320,1030],[1320,1050],[1020,1050],[1020,1090],[660,1090],[660,910],[270,910]]
let walkers=[],baseArt,baseSpots=[],basePrompt=null,dummyPops=[]
const baseRects=[]
function bwall(x,y,w,h){baseRects.push({x,y,w,h})}
function bfurn(x,y,w,h){baseRects.push({x,y,w,h,low:true})}

// Window coordinates are shared by the boards, collision and sight mask.
const baseWindows=[]
function baseBarricade(x,y,vertical){
 const gate={x:BX+x,y:BY+y,window:true,v:vertical,a:vertical?pi/2:0,h:p.wall,hot:0}
 // Convert the actual gaps between plank segments into sight cones.
 // The tangent points left on south walls and up on west walls.
 const sign=vertical||y>500?-1:1
 const boards=timber(gate).solid
 const slits=boards.slice(1).map(([right],i)=>{
  const left=boards[i][1]
  return [sign*(left+right)/2,(right-left)/2]
 })
 baseWindows.push({x,y,vertical,gate,slits})
 if(vertical)bwall(x-7,y-48,14,96)
 else bwall(x-48,y-7,96,14)
}

// The cargo box opens east. The cab stays sealed behind the steel bulkhead.
const vanBay={x:394,y:578,w:174,h:124}
let vanRoof
function insideVan(){
 const {x,y,w,h}=vanBay
 return p.x>=BX+x&&p.x<BX+x+w&&p.y>=BY+y&&p.y<BY+y+h
}
function paintDispatchVan(){
 const {x,y,w,h}=vanBay
 const panel=(u,v,a,b,col)=>pixPanel(u,v,a,b,col,{mat:'metal',shadow:false,seed:u*13+v})
 const ink='#10161c'
 // Cab, hood, inset windscreen, mirrors and paired wheel arches.
 bwall(310,585,84,110)
 bwall(x,y,w,8);bwall(x,y+h-8,w,8)
 bwall(x,y+8,7,h-16)
 box(314,588,258,121,'#060a0f99')
 for(let side of [-1,1]){
  for(let axle of [341,527]){
   let v=640+side*59
   box(axle-16,v-7,32,14,'#090c10')
   for(let u=-14;u<=14;u+=4)box(axle+u,v-6,2,12,'#20252a')
  }
  let v=640+side*64
  box(361,v-4,5,10,ink);panel(354,v-4,12,8,'#414c54');box(356,v-3,6,2,'#84969c')
 }
 poly([[309,601],[318,589],[355,582],[394,582],[394,698],[355,698],[318,691],[309,679]],'#afb9ba',ink,3)
 panel(306,603,9,74,'#354049')
 box(309,618,5,44,ink)
 for(let v=620;v<662;v+=5)box(309,v,5,2,'#667078')
 box(306,632,4,16,'#d8d2ba')
 for(let s of [-1,1]){
  let v=640+s*34
  panel(313,v-9,9,18,'#e2dcb7');box(314,v-6,3,11,'#fff6ce');box(316,v+s*6,6,3,'#e19c44')
  box(325,640+s*33,23,2,'#7d898f');box(325,641+s*33,22,1,'#e6e8df')
  poly([[351,640+s*48],[363,640+s*55],[386,640+s*55],[386,640+s*49]],'#20313b',ink,1)
 }
 panel(325,615,19,50,'#b9c2c3')
 for(let v of [620,650])for(let u=0;u<4;u++)box(338-u*3,v,1,10,'#56636b')
 poly([[349,598],[373,591],[378,597],[378,683],[373,689],[349,682],[345,669],[345,611]],'#101b24',ink,2)
 poly([[351,600],[373,595],[374,685],[351,680],[348,667],[348,613]],'#2b434e')
 poly([[349,625],[373,602],[373,615],[349,638]],'#829da646')
 for(let v of [606,646])stroke(349,v,354,v+29,2,'#101920',ctx)
 panel(380,588,14,104,'#aebabb')
 // Rear step, hazard stripe and open paired doors.
 panel(564,595,23,90,'#414b51')
 for(let v=599;v<683;v+=5)box(571,v,13,2,'#798288')
 for(let v=596;v<682;v+=12)box(565,v,4,6,'#efb642')
 // Painted arrows point into the walkable rear bay.
 for(let u of [594,605])poly([[u,640],[u+7,631],[u+11,631],[u+4,640],[u+11,649],[u+7,649]],'#c49c50')
 // Ribbed deck and insulated side walls.
 panel(x,y,w,h,'#a8b3b7')
 box(401,586,167,108,'#242b30')
 for(let u=403;u<568;u+=8){box(u,588,2,104,'#384047');box(u+2,588,1,104,'#151c21')}
 for(let v of [581,697]){
  box(401,v,160,2,'#47545c')
  for(let u=410;u<560;u+=32)box(u,v-1,3,4,'#1f292e')
  for(let u of [422,513])box(u,v,28,2,'#ddfaff')
 }
 // Dispatch station with route monitor, keyboard, radio and equipment rack.
 bfurn(404,587,92,32);bfurn(501,587,36,25)
 panel(404,587,92,32,'#685440')
 panel(415,588,50,19,ink);box(418,590,44,14,'#164449')
 for(let u=421;u<462;u+=6)box(u,590,1,14,'#22575a')
 for(let v=592;v<604;v+=4)box(418,v,44,1,'#22575a')
 for(let [u,v] of [[421,601],[429,598],[437,598],[445,595],[453,592]])box(u,v,8,2,'#89dfbf')
 dot(454,593,2,'#ffd078')
 panel(423,608,32,9,'#212a30')
 for(let u=425;u<453;u+=4)for(let v=610;v<616;v+=3)box(u,v,3,2,'#829196')
 box(460,610,5,6,'#bdc5c3')
 panel(471,590,21,24,'#293137')
 for(let v=594;v<=602;v+=3)box(474,v,15,1,'#0c1116')
 dot(477,609,2,'#e79b42');dot(485,609,2,'#96bd95')
 panel(501,587,36,25,'#36434a')
 for(let v of [590,597,604]){box(504,v,30,5,ink);box(507,v+1,3,2,'#81dfac');box(516,v+1,14,1,'#51686c')}
 bfurn(405,667,68,25);bfurn(496,668,47,23)
 for(let u of [405,439])cargoCrate(u,667,33,25,'#505d44')
 panel(496,668,47,23,'#864232');box(515,671,7,17,'#dbd7bf');box(510,676,17,7,'#dbd7bf')
 // Cache the closed roof separately so crossing the threshold never rebuilds the room.
 vanRoof=document.createElement('canvas');vanRoof.width=w;vanRoof.height=h
 const old=ctx;ctx=vanRoof.getContext('2d')
 panel(0,0,w,h,'#abb6b9')
 panel(4,5,w-9,h-10,'#bdc6c6')
 for(let u=14;u<w-9;u+=11){
  box(u,14,5,h-28,'#929fa5');box(u,14,2,h-29,'#dce1dc');box(u+2,17,2,h-34,'#b5c0c1')
 }
 for(let v of [8,111]){
  box(5,v,w-11,5,'#68777c');box(5,v,w-11,2,'#e1e6df')
  for(let u=10;u<w-8;u+=23)box(u,v+2,3,2,'#364048')
 }
 for(let v of [16,102]){box(w-5,v,5,9,'#702d24');box(w-4,v+1,2,5,'#ed6042')}
 panel(19,39,41,46,'#8d989c')
 dot(39,62,16,ink);dot(39,62,13,'#56656a')
 for(let i=0;i<8;i++)rot(39,62,i*pi/4,()=>box(3,-2,10,4,'#293439'))
 for(let v=50;v<76;v+=4)box(25,v,28,1,'#99a5aa')
 panel(75,44,77,36,'#244150');box(78,72,71,3,'#d8993e')
 label('NORTHLINE',113,59,12,'#e2e7da','center');label('DISPATCH  04',113,69,8,'#bacacb','center')
 for(let i=0;i<90;i++)box((i*83)%170,(i*i*17)%121,2,1,'#39444945')
 ctx=old
}

const stationDoors=[[1,580,544,64,'WORKSHOP'],[2,1098,905,64,'INFIRMARY'],[6,760,590,64,'QUARTERMASTER'],[6,1085,590,84,'COMPANIONS']]
function drawClosedStations(){
 c.save();c.translate(BX,BY)
 for(const [id,x,y,w,name] of stationDoors){
  if(!roomLocked(id))continue
  const [left,top,width]=id===1?[524,437,129]:id===2?[1027,912,142]:x===760?[667,197,318]:[985,197,189]
  box(left,top,width,id===2?131:y-top-6,'#080e12')
  if(id===6&&x===1085)box(1174,287,399,227,'#080e12')
  const l=x-w/2
  box(l-3,y-10,w+6,20,'#10161a')
  for(let u=l;u<l+w;u+=4){box(u,y-7,4,14,'#3c4649');box(u,y-7,2,12,'#667070')}
  box(l,y-6,w,2,'#99a49e');box(l,y+4,w,2,'#293337')
  box(x-5,y-6,10,10,'#d6c8a4');box(x-3,y-4,6,6,'#151c24')
  box(x-7,y,14,9,'#ce8339');box(x-1,y+2,3,5,'#21262b')
  label(name,x,y-31,11,'#a6b5bc','center')
  label(stationGoal(id)+' RAID'+(id===1?'':'S'),x,y-18,9,'#ffb75c','center')
 }
 c.restore()
}
function baseSpotList(){return [
 ...stationDoors.filter(([id])=>roomLocked(id)).map(([unlock,x,y,,label])=>({unlock,x:BX+x,y:BY+y,r:50,label})),
 {x:BX+1213,y:BY+1008,r:52,label:'Bathroom mirror · appearance',available:()=>p.x>BX+1181,use:bathroomMirror},
 {x:BX+444,y:BY+634,r:39,label:'Dispatch computer · maps and missions',available:insideVan,use:()=>truckPage()},
 {x:BX+800,y:BY+382,r:68,unlock:6,label:'Quartermaster · weapons, field gear, supplies, companions',use:()=>quartermaster(0)},
 {x:BX+936,y:BY+800,r:64,label:'Skill tree · spend XP',use:()=>skillPage()},
 {x:BX+1355,y:BY+415,r:72,unlock:6,label:'Kennel · companions',use:()=>crewDesk()},
 {x:BX+1321,y:BY+330,r:58,pet:true,label:'Pet Scout',available:()=>profile.crew.owned.includes(0),use:()=>petScout(true)},
 {x:BX+1248,y:BY+592,r:68,label:'Range locker · try any weapon and attachment',use:()=>rangeLocker()},
 {x:BX+744,y:BY+756,r:62,label:'Notice board · field notes and raids',use:()=>noticeBoard()},
 {x:BX+1096,y:BY+977,r:50,unlock:2,label:'Infirmary · medical supplies',use:()=>facilityPage(2)},
 {x:BX+398,y:BY+541,r:36,span:100,label:'Storage · reserve equipment',use:()=>facilityPage(0)},
 {x:BX+349,y:BY+750,r:35,span:53,label:'Supplies · armor and materials',use:()=>stashPage(stores().supplies.some(Boolean)?'Supplies':'All')},
 {x:BX+564,y:BY+518,r:58,unlock:1,label:'Workshop · craft and fit parts',use:()=>facilityPage(1)},
 {x:BX+553,y:BY+791,r:58,label:'Generator · upgrade power',use:()=>facilityPage(3)},
 {x:BX+752,y:BY+942,r:50,label:'Living quarters · rest and decor',use:()=>livingDesk()},
 {x:BX+1385,y:BY+908,r:64,label:'Reset targets',use:()=>{spawnDummies();say('TARGETS RESET')}}
]}

// ------------------------------------------------------------------ paint once
// The shop displays use the same weapon artwork as the player's hands.
function paintQuartermaster(){
 const panel=(x,y,w,h,col)=>pixPanel(x,y,w,h,col,{mat:'metal',seed:x+y,shadow:true})
 const gun=(x,y,i,a=0)=>rot(x,y,a,()=>heldGunArt(i,gunLength(i),'#cca45f'))
 const ammo=(x,y,col)=>{
  panel(x,y,18,14,col)
  box(x+2,y+3,14,2,'#171c19');box(x+5,y+7,8,4,'#d0b477')
  box(x+6,y+8,5,1,'#463924')
 }
 for(let [x,face] of [[680,'E'],[936,'W']]){
  bfurn(x,210,32,88);drawLockerRow(x,210,4,22,32,'#556467',face)
 }
 // Long guns on a perforated rack, under a pair of work lights.
 bfurn(728,216,194,48);panel(728,216,194,48,'#3e4949')
 for(let u=733;u<919;u+=5)for(let v=220;v<260;v+=5)box(u,v,2,2,'#202623')
 for(let i=0;i<3;i++){
  let x=733+i*62
  for(let j=0;j<2;j++){
   let y=230+j*18
   box(x,y+3,58,2,'#111615')
   gun(x+17,y,[5,2,8,3,1,7][i*2+j])
   for(let k of [8,39])box(x+k,y+1,3,5,'#af9159')
  }
  box(x+23,256,15,4,'#e0c89b');box(x+26,257,7,1,'#635541')
 }
 for(let x of [747,854]){box(x,214,47,5,'#192025');box(x+2,216,43,2,'#fff6ca');glow(x+23,222,60,'#ffdc8944')}
 // Glass display cases flank the register.
 bfurn(712,325,176,34)
 pixPanel(712,325,176,34,'#805a3c',{mat:'wood',seed:712,shadow:true})
 for(let x of [716,825]){
  panel(x,328,59,27,'#1d3033')
  if(x===716){gun(732,339,5,-.08);box(721,348,13,3,'#edc674')}
  else for(let j=0;j<3;j++)ammo(x+2+j*18,333,['#475539','#87372b','#65634e'][j])
  box(x+1,329,57,24,'#79d1e328')
  poly([[x+4,353],[x+23,329],[x+31,329],[x+12,353]],'#ccffff28')
  box(x+2,329,55,1,'#abc8c7')
 }
 panel(782,327,33,29,'#262e32')
 box(785,330,27,11,'#86d192');label('OPEN',798,339,8,'#102820','center')
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)box(786+i*5,344+j*5,4,3,i===4?'#bd6842':'#828b80')
 box(754,304,92,16,'#171b18');box(756,305,88,1,'#af8b4b')
 label('QUARTERMASTER',800,316,11,'#ffd18a','center')
 // Shelves leave a clear centre aisle from the hall to the register.
 for(let x of [682,913]){
  bfurn(x,420,42,77);panel(x,420,42,77,'#48504a')
  for(let j=0;j<4;j++){
   let v=423+j*18
   ammo(x+2,v,['#686845','#83432c','#3f5947','#695b4e'][j])
   ammo(x+22,v,j%2?'#656341':'#415760')
   box(x+1,v+15,40,2,'#1b2423')
  }
 }
 for(let x of [736,899])for(let y=373;y<500;y+=23)box(x,y,2,13,'#c9ad5870')
 for(let x of [688,889]){
  bfurn(x,320,21,78);panel(x,320,21,78,'#45595a')
  for(let y=325;y<396;y+=17)ammo(x+1,y,'#886049')
 }
 for(let y=421;y<549;y+=12)box(796,y,4,6,'#eabd6c')
 label('TRADE',800,565,14,'#edcc94','center')
 drawSafeProp(914,324,42,42)
 cargoCrate(686,522,42,36,'#536044');cargoCrate(882,520,44,36,'#6d563c')
}

function paintSkillDesk(){
 bfurn(886,718,108,36)
 pixPanel(886,718,108,36,'#67462e',{shadow:true,mat:'wood',seed:886})
 box(901,704,77,13,'#142021');label('SKILL TREE',939,714,11,'#a7e5d5','center')
 // Open training manual with inked branches and coloured index tabs.
 box(915,722,51,29,'#30211c')
 for(let x of [917,941]){
  box(x,723,23,25,'#b79c70');box(x,723,22,23,'#e4d1a1')
  box(x+2,725,17,2,'#985443')
 }
 for(let i=0;i<5;i++)box(920,730+i*3,12+(i*7)%6,1,'#807151')
 box(951,729,1,6,'#4b675c');box(946,734,12,1,'#4b675c')
 for(let x of [946,952,957]){
  box(x,735,1,6,'#56675b');box(x-1,739,3,3,'#335b56')
 }
 box(950,728,4,4,'#994b32');box(940,739,2,13,'#a23d27')
 for(let i=0;i<4;i++)box(964,725+6*i,3,4,['#a74b38','#c1a24c','#366d59','#516580'][i])
 for(let i=0;i<3;i++)box(972,723+i*6,17-i*2,5,['#3d5a4f','#844337','#365060'][i])
 dot(978,747,5,'#d3c2a2');dot(978,747,3,'#402720')
 dot(895,727,6,'#212624');stroke(895,727,904,736,3,'#272828',ctx)
 dot(906,738,7,'#486756');box(902,740,9,3,'#ffdf90')
 glow(912,740,46,'#ffd36f66')
 stampProp(chairSprite('#4a545e','office'),936,772,0)
}

function paintBase(){
 let k=document.createElement('canvas');k.width=SW;k.height=SH;let g=k.getContext('2d')
 let old=ctx;ctx=g
 let R=seeded(94721),r=n=>R()*n
 const w0=walls.length,f0=furnitureLoot.length,d0=doors.length,l0=lights.length,u0=unlit.length
 const O=(x,y,w,h,col,a=0)=>oval(x,y,w,h,col,a,g)
 const cleanKeep=()=>{walls.length=w0;furnitureLoot.length=f0;doors.length=d0;lights.length=l0;unlit.length=u0}

 // ---- 1. Exterior Yard: Blackwater Asphalt Avenue, Concrete Loading Apron, Puddles & Fence
 area(0,0,SW,SH,'#1b232b',96)
 // Wet service roads, patched asphalt, gutter drains and worn crossing paint.
 function street(x,y,length,angle){
  rot(x,y,angle,()=>{
   box(0,-105,length,210,'#404950')
   box(0,-76,length,152,'#222a32')
   for(let side of [-1,1]){
    for(let i=0;i<length;i+=32){
     box(i,side*90-13,31,26,'#505860')
     box(i,side*76-2,31,4,'#7e8584')
    }
    box(0,side*66,length,2,'#aba887')
    for(let i=56;i<length;i+=196){
     box(i,side*71-4,23,8,'#111820')
     for(let j=1;j<23;j+=3)box(i+j,side*71-3,1,6,'#687076')
    }
    for(let v of [22,49])box(0,side*v,length,6,'#0a101525')
   }
   for(let i=8;i<length;i+=60)box(i,0,32,3,'#c2ad77')
   for(let y=-61;y<61;y+=14)box(303,y,45,8,'#a6aca5')
   for(let i=0;i<length*3;i++)box(r(length),r(148)-74,1+r(5),1,R()<.5?'#11192277':'#7b858629')
   for(let i=0;i<length;i+=116){
    let u=i,v=r(80)-40
    for(let j=0;j<16;j++){let a=u+r(7),b=v+r(8)-4;stroke(u,v,a,b,1,'#0f151a',g);u=a;v=b}
   }
  })
 }
 street(0,1202,SW,0);street(0,85,SW,0)
 street(543,190,895,pi/2);street(0,317,425,0);street(0,1016,425,0)
 for(let [x,y,a] of [[968,1168,.05],[777,100,-.1],[539,349,1.5],[396,984,.12],[1460,1240,3.1]]){
  rot(x,y,a,()=>motorPaint({model:1,color:'#53646b',wreck:true,hp:100,looted:false,ox:x,oy:y},true))
 }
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
 box(276,558,319,164,'#262d34');g.strokeStyle='#b4933488';g.lineWidth=2;g.strokeRect(278,560,315,160)
 for(let s of [-1,1])for(let x=284;x<560;x+=12)box(x,634+s*22,7,5,'#15191c55') // damp tire tracks behind van

 // Open armory floor extends to the kennel entrance.
 area(660,190,520,400,'#3f4448',24)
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
 // 2c. Central Spine Hallway (Walnut timber flooring)
 woodFloor(660,590,520,110,'#4e3e34')

 // 2d. South-West Living Lounge (Warm Oak Floorboards + grime corners + large rug)
 woodFloor(660,700,360,390,['#6e543d','#a4946c','#586572'][homeCollection().floor||0])
 let lg=g.createRadialGradient(660,700,4,660,700,110);lg.addColorStop(0,'#140d1088');lg.addColorStop(1,'#140d1000');box(660,700,110,110,lg)
 // Front Stoop porch outside Living South entry
 area(790,1084,104,48,'#56534d',16);box(790,1128,104,4,'#181c20')

 // 2e. Kitchen / Mess Hall + Infirmary + Bathroom/WC (distinct tiles)
 area(1020,700,300,205,'#555c58',18) // Kitchen linoleum tile
 for(let tx=1020;tx<1320;tx+=36)for(let ty=700;ty<905;ty+=36)box(tx,ty,18,18,'#434946')
 area(1020,905,155,145,'#5e6765',20) // Infirmary floor
 area(1175,905,145,145,'#516063',11) // Bath micro-tile

 // 2f. Kennel Bay & Firing Range
 area(1180,280,400,240,'#373f45',32) // Kennel concrete
 for(let i=0;i<3;i++){box(1290+i*90,420,18,10,'#181e22');box(1292+i*90,422,14,6,'#2b343a')} // drains
 area(1180,520,140,180,'#333a40',24) // Range Prep vestibule
 area(1320,520,460,510,'#272d32',48) // Firing Range concrete
 for(let x=1470;x<1725;x+=60){box(x,536,2,478,'#494f5255');label(Math.round((x-1410)/22)+'M',x+4,548,8,'#c9c0a088')}
 box(1450,550,3,450,'#d0ac56');box(1505,728,200,5,'#c9a23f');box(1505,848,200,5,'#c9a23f') // shooting lanes

 // ---- 3. Stepped Brick & Concrete Outer Walls, Interior Walls & Boarded-Up Windows
 paintHomeFloors(g)
 if(homeCollection().wall){
  const trim=homeCollection().wall===1?'#386357':'#883f37'
  box(668,708,344,6,trim);box(668,1076,344,6,trim)
 }
 const dw=(x,y,w,h,home=true,seed=0)=>{bwall(x,y,w,h);walls.push({x,y,w,h,painted:true,home,seed});wallBody(x,y,w,h,home,true,seed)}
 // Helper: horizontal/vertical exterior wall segment with optional boarded-up window opening
 const extH=(x0,y,x1,winX,home=false,seed=1)=>{
  if(winX==null)return dw(x0,y-7,x1-x0,14,home,seed)
  let s=48;dw(x0,y-7,(winX-s)-x0,14,home,seed);dw(winX+s,y-7,x1-(winX+s),14,home,seed)
  baseBarricade(winX,y,false)
 }
 const extV=(x,y0,y1,winY,home=false,seed=1)=>{
  if(winY==null)return dw(x-7,y0,14,y1-y0,home,seed)
  let s=48;dw(x-7,y0,14,(winY-s)-y0,home,seed);dw(x-7,winY+s,14,y1-(winY+s),home,seed)
  baseBarricade(x,winY,true)
 }
 const intW=(x,y,w,h,doorAt,vert)=>{
  if(doorAt==null)return dw(x,y,w,h,true,7)
  let s=32
  if(vert){dw(x,y,w,(doorAt-s)-y,true,7);dw(x,doorAt+s,w,(y+h)-(doorAt+s),true,7)}
  else{dw(x,y,(doorAt-s)-x,h,true,7);dw(doorAt+s,y,(x+w)-(doorAt+s),h,true,7)}
  let gx=vert?x+w/2:doorAt,gy=vert?doorAt:y+h/2
  rot(gx,gy,vert?pi/2:0,()=>{box(-s,-5,s*2,10,'#1a1512c0');box(-s,-3,s*2,6,'#4a3c30');box(-s-2,-6,4,12,'#3a2c22');box(s-2,-6,4,12,'#3a2c22')})
 }
 // Outer perimeter stepped walls (brick & steel/concrete with boarded windows!)
 extH(270,430,660,450,false,3) // Garage N (boarded window)
 extH(270,910,660,450,false,3) // Garage S (boarded window)
 // Garage West bay + steel roll-up shutter
 dw(263,430,14,142,false,3);dw(263,768,14,142,false,3)
 bwall(262,570,16,200)
 box(262,570,16,200,'#1e2428');for(let y=574;y<768;y+=10)box(264,y,12,6,'#485258')
 box(258,664,22,12,'#283036');box(259,666,20,3,'#9aa4aa')
 extV(660,190,430,310,true,1) // Armory W (boarded window)
 extH(660,190,1180,835,true,1) // Armory N (boarded window)
 extV(1180,190,280,null,false,3)
 extH(1180,280,1580,1385,false,3) // Kennel N (boarded window)
 extV(1580,280,520,null,false,3) // Kennel E
 extH(1580,520,1780,null,false,3) // Range step
 extV(1780,520,1030,null,false,3) // Range E
 extH(1320,1030,1780,1520,false,3) // Range S (boarded window)
 extV(1320,1030,1050,null,true,2)
 extH(1020,1050,1320,null,true,2) // Kitchen/WC S
 extV(1020,1050,1090,null,true,1)
 bwall(760,1083,72,14)
 dw(660,1083,100,14,true,1)
 rot(796,1090,0,()=>{box(-36,-7,72,14,'#14110f');box(-34,-5,68,10,'#3b4248');box(-34,-5,68,2,'#6e7b84');box(-32,-1,64,2,'#1d2328');box(16,-7,8,14,'#1c2228');box(18,-4,4,8,'#c9a23f')})
 // Narrow slot between the steel door braces.
 baseWindows.push({x:796,y:1090,vertical:false,slits:[[0,9]]})
 box(784,1083,24,14,'#13191c');box(787,1085,18,10,'#577382');box(787,1086,18,2,'#8fadb8')
 extH(832,1090,1020,930,true,1)
 extV(660,910,1090,995,true,1) // Living W boarded window at 995

 // Interior walls & doorways
 intW(654,430,12,270,645,true);intW(654,700,12,210,null,true) // x=660 Garage/Armory/Hall/Living
 // Independent north entrances. The outfitter and training bay share a staff door.
 intW(979,190,12,394,385,true)
 intW(514,430,10,119,null,true)
 intW(514,539,142,10,580,false)
 for(const [id,x,y,w] of stationDoors)if(roomLocked(id))bwall(x-w/2,y-7,w,14)
 intW(1174,280,12,240,470,true) // Armory -> Kennel door
 intW(1174,520,12,180,645,true) // Hallway -> Range Prep door
 intW(1180,514,400,12,null,false) // Kennel / Range wall
 intW(660,584,382,12,760,false);dw(1128,584,52,12);rot(1085,590,0,()=>{box(-42,-5,84,10,'#1a1512c0');box(-40,-3,80,6,'#524234')}) // Hallway N
 intW(660,694,360,12,760,false);intW(1020,694,300,12,1100,false) // Hallway S (Living door 760, Kitchen door 1100)
 intW(1014,700,12,390,805,true) // Living / Kitchen arch
 intW(1020,899,155,12,1098,false);intW(1175,899,145,12,1248,false)
 intW(1169,905,12,145,null,true) // Infirmary / WC divider
 intW(1314,520,12,180,612,true);intW(1314,700,12,330,null,true) // Range Prep / Range acoustic wall
 joinWalls(walls.slice(w0))

 paintDispatchVan()

 bfurn(282,445,232,70);bfurn(282,779,130,112)
 bfurn(524,454,96,34);bfurn(626,496,26,58)
 bfurn(522,824,68,54);bfurn(593,813,22,22);bfurn(619,849,22,22)
 bfurn(914,324,42,42);bfurn(686,522,42,36);bfurn(882,520,44,36)
 bfurn(1142,546,20,20)
 bfurn(924,760,24,24);bfurn(684,716,40,48)
 bfurn(1032,714,30,36);bfurn(1211,757,18,18);bfurn(1248,722,46,88)
 bfurn(1285,305,72,50);bfurn(1418,305,72,50);bfurn(1510,415,52,72)
 bfurn(1214,536,66,28);bfurn(1348,935,74,34);bwall(1720,565,30,435)
 for(let y of [660,785,910]){
  bfurn(1666,y-21,38,42)
  bfurn(1446,y-46,16,92)
  pixPanel(1446,y-46,16,92,'#78583e',{mat:'wood',shadow:true,seed:y})
  for(let v of [-39,35])box(1447,y+v,14,4,'#30383d')
 }
 // 5a. Garage racks, workbench, tool chest, drums & 5KW Generator
 // Stock is painted by drawFacilityDisplays from the saved reserve.
 pixPanel(524,454,96,34,'#5d4632',{shadow:true,mat:'wood',seed:524})
 for(let j=0;j<5;j++)pixPanel(532+j*17,462,12,7,['#889094','#9e4234','#626b70'][j%3],{shadow:false,mat:'metal'})
 drawFilingCabinet(626,496,'W','#88362e') // red rolling tool cabinet

 stampProp(drumSprite('#315268'),604,824);stampProp(drumSprite('#6e3434'),630,860)
 drawGeneratorProp(522,824,68,54)

 // 5b. Armory & Quartermaster (stone slate room, North)
 paintQuartermaster()
 // Helper for Deadshift residence props in Safehouse rooms
 const prop=(x,y,w,h,kind,face=null)=>{
  if(kind!=='rug')bfurn(x,y,w,h)
  paintResidenceProp(kind,x,y,w,h,0,'#5e4442',0,face)
 }

 // 5c. Central Hallway details
 prop(692,626,456,36,'rug','E')
 for(let [x,y] of [[684,606],[1146,606]])box(x,y,8,14,'#8f2424') // wall extinguishers
 box(910,694,40,6,'#5a4a38')

 for(const [x,y,name] of [[1096,935,'INFIRMARY'],[1219,935,'MIRROR'],[568,502,'WORKSHOP'],[553,815,'GENERATOR'],[745,962,'QUARTERS']]){
  box(x-36,y-10,72,14,'#0f171b');box(x-36,y-10,2,14,'#e4a54a');label(name,x,y,10,'#f1d7a1','center')
 }
 plant(1152,556,false)

 // 5d. Living Lounge (Real Deadshift residence furniture!)
 prop(690,785,296,210,'rug','E')
 prop(682,812,38,112,'sofa','E')
 paintSkillDesk()
 // Notice board on wall + tally text
 pixPanel(684,716,40,48,'#755638',{shadow:true,mat:'wood',seed:684716})
 box(690,722,28,36,'#d8d0b6');label('OPS',704,744,8,'#6a2a24','center')
 // Warm stone hearth & fireplace + bedside cot corner
 prop(910,1046,84,30,'fireplace','N')
 prop(682,970,96,50,'bed','E');prop(682,1028,34,32,'sidetable','S')
 pixText(g,'DAY 47 · EVAC ROUTE',688,710,8,'#e2d8bca0')

 // 5e. Kitchen / Mess Hall + WC + Infirmary
 drawFridge(1032,714,30,36,'#9aa4a4')
 prop(1144,714,80,30,'counter','S')
 stampProp(coolerSprite(),1220,766,0)
 // Stocked kitchen pantry shelving (crates + dry goods tins)
 pixPanel(1248,722,46,88,'#4e3c2a',{shadow:true,mat:'wood',seed:1248})
 for(let y of [728,756,784])cargoCrate(1254,y,34,20,['#7c6244','#4c5a3e','#6a5846'][(y>>4)%3])
 // Infirmary
 prop(1036,950,38,76,'bed','S');prop(1118,988,42,38,'drawer','N')
 // WC / Bathroom
 prop(1276,942,30,34,'shower','S');prop(1268,1004,32,32,'toilet','N');prop(1192,1008,42,24,'sink','N')

 // Backlit mirror mounted behind the basin.
 box(1191,1031,44,12,'#111c20');box(1193,1032,40,8,'#718b91')
 box(1195,1033,36,5,'#a5c8c7');box(1197,1039,32,2,'#ddfff6')
 for(let i=0;i<5;i++)box(1202+i,1037-i,3,1,'#e4ffff')
 // 5f. Kennel Bay & Firing Range
 // Kennel entry, training lane and repair island.
 area(992,199,181,378,'#424444',24)
 for(let i=0;i<3;i++){
  const x=1002+i*54
  pixPanel(x,211,48,53,'#46555b',{mat:'metal',shadow:true,seed:x})
  bfurn(x,211,48,53)
  for(let y=218;y<253;y+=7)box(x+5,y,38,3,'#202a2e')
  box(x+19,255,10,3,'#dfb65d')
 }
 for(let y=294;y<518;y+=23)for(let x of [1030,1136])box(x,y,3,13,'#cfad5a')
 label('COMPANIONS',1084,534,15,'#efe0b6','center')
 for(let x=1206;x<1495;x+=31)for(let y of [380,492])box(x,y,16,3,'#b7a162')
 for(let x of [1224,1393,1518]){
  bfurn(x,302,15,54);pixPanel(x,302,15,54,'#526369',{mat:'metal',shadow:true})
  for(let y=306;y<352;y+=6)box(x+2,y,10,3,'#202729')
 }
 pixPanel(1306,437,94,32,'#805d41',{mat:'wood',shadow:true});bfurn(1306,437,94,32)
 box(1312,442,42,21,'#1d3032');box(1315,444,36,15,'#56877c')
 for(let j=0;j<6;j++)box(1318+j*5,454-j,3,j+2,'#aee1bf')
 for(let j=0;j<3;j++)dot(1365+11*j,452,5,['#d8ae51','#657478','#b33f2d'][j])
 // Companion kennels (SCOUT hound bed, KITE quad-rotor pad, AXLE charging bay + feeding bowls)
 pixPanel(1285,305,72,50,'#3a2a20',{shadow:true,mat:'wood',seed:1285});O(1321,330,28,18,'#7a5a3a');O(1321,330,20,12,'#9a7a4a')
 O(1366,348,6,6,'#555');O(1366,348,4,4,'#3a6a8a');label('SCOUT',1321,299,8,'#ffc378','center')
 pixPanel(1418,305,72,50,'#1c2226',{shadow:true,mat:'metal',seed:1418});O(1454,330,22,22,'#2a3a44');g.strokeStyle='#74dfd5';g.lineWidth=1.5;g.beginPath();g.arc(1454,330,19,0,pi*2);g.stroke()
 label('KITE',1454,299,8,'#74dfd5','center')
 pixPanel(1510,415,52,72,'#1c2226',{shadow:true,mat:'metal',seed:1510});box(1516,421,40,60,'#2c363e');label('AXLE',1536,409,8,'#adc7ff','center')
 // Range Arms Locker & Target Controls & Sandbag Trap
 drawLockerRow(1214,536,3,22,28,'#3a4a52','S');label('LOCKER',1248,554,8,'#d8e8f0','center')
 pixPanel(1348,935,74,34,'#5d4736',{shadow:true,mat:'wood',seed:1348});box(1364,944,42,16,'#1e2e24');label('RESET',1385,955,7,'#78e69a','center')
 g.drawImage(sandbagSprite(30,435,77),1720,565)
 // Pools are baked once. Physical fixtures distinguish warm rooms and strip-lit lanes.
 for(let [x,y,rad,a,col,type] of baseLights)if(type!=='desk')rot(x,y,0,()=>{
  if(type==='street'){
   O(4,21,10,5,'#0008');O(0,19,7,6,'#151e26')
   box(-3,0,6,20,'#1a2229');box(-2,0,2,19,'#697681')
   box(-11,-5,22,11,'#11191f');box(-10,-4,20,2,'#87929a');box(-8,-1,16,5,'#ffe9bb')
   for(let i=0;i<30;i++)box(r(28)-14,r(42)+24,2+r(10),1,'#ffc37833')
  }else if(type==='floor'){
   bfurn(x-8,y-8,16,16)
   O(3,4,11,10,'#0007');O(0,0,10,10,'#442f20');O(0,0,9,9,'#ffb65e')
   for(let j=0;j<8;j++)rot(0,0,j*pi/4,()=>box(3,0,6,1,'#c78339'))
   O(0,0,5,5,'#fff2bb')
  }else{
   box(-16,-6,32,12,'#151b20');box(-15,-5,30,10,'#65717a')
   for(let v of [-3,1])box(-13,v,26,3,x>1200?'#cdf3ff':'#fff1c6')
   for(let u of [-10,9])box(u,-5,1,10,'#343940')
  }
 })
 paintRestoration(g)
 // Layered ambient occlusion and lamp falloff.
 let dark=document.createElement('canvas');dark.width=SW;dark.height=SH;let d=dark.getContext('2d')
 d.fillStyle='rgba(3,7,16,.68)';d.fillRect(0,0,SW,SH)
 d.save();d.beginPath();SH_OUTER.forEach(([x,y],i)=>i?d.lineTo(x,y):d.moveTo(x,y));d.closePath();d.clip()
 d.clearRect(0,0,SW,SH);d.fillStyle='rgba(4,8,14,'+[.66,.59,.52,.46][outpost().renovation||0]+')';d.fillRect(0,0,SW,SH);d.restore()
 d.globalCompositeOperation='destination-out'
 for(let [x,y,rad,a,,type] of baseLights){if(type!=='street'){rad*=[.76,.88,1,1.14][outpost().renovation||0];a*=[.77,.9,1,1][outpost().renovation||0]}let gr=d.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=gr;d.fillRect(x-rad,y-rad,rad*2,rad*2)}
 g.drawImage(dark,0,0)
 vanRoof.getContext('2d').drawImage(dark,-vanBay.x,-vanBay.y)
 g.globalCompositeOperation='lighter'
 for(let [x,y,rad,a,col] of baseLights)if(col){let gr=d.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
 g.globalCompositeOperation='source-over'

 cleanKeep()
 ctx=old
 return k
}
const baseLights=[
 // Indoor room warm bulbs & cool range lights
 [1213,1034,138,1,'#9de4df33','desk'],[440,540,210,.9,'#ff9a3a22'],[460,760,210,.88,'#ff9a3a1e'],
 [805,285,190,.96,'#ffc87728'],[820,445,230,.95,'#ffb35a24'],[890,645,220,.92,'#ffb35a22'],
 [944,742,116,.9,'#ffd07722','desk'],[845,838,250,1,'#ffaa522a'],[984,1006,168,.95,'#ff962947','floor'],
 [696,947,140,.95,'#ffa94a46','floor'],[1120,775,190,.95,'#ffd89a22'],
 [1060,317,218,.96,'#ffc87728'],[1100,977,122,.85,'#bfe6ff24'],
 [1360,410,200,.9,'#ffb35a1e'],[1248,590,140,.85,'#bfe6ff14'],
 ...[597,728,851,975].map(y=>[1550,y,220,.94,'#bfe6ff21']),
 ...[[450,365],[410,970],[570,288],[842,125],[590,985],[884,1152],[1390,209],[1520,1102]].map(([x,y])=>[x,y,185,.96,'#ffc27732','street'])
]

// ------------------------------------------------------------------ enter / leave
function initBaseScene(){
 ensureHomeArt()
 rebuildHomeGrid()
 useMap('safehouse')
 baseSpots=baseSpotList()
 Object.assign(p,{x:BX+845,y:BY+875,heading:-pi/2,zoom:1})
 z=[];shots=[];fx=[];wave=0;time=0;rest=0;left=0;hordeQueue=[];queue=[];lab.f5=true;lab.f0=true
 spawnDummies()
 const guard={x:BX+796,y:BY+1123,h:50,k:0,flash:0,slow:0,rise:0,s:0,a:-pi/2,stepTime:0}
 const look=design(guard)
 guard.stepTime=-look.phase/(7.3*look.pace)
 walkers=[guard]
}
function enterBase(){
 if(mapName==="sunburn")sunMusic?.stop()
 stores()
 refundRadioUpgrades()
 syncRadio(outpost())
 ac??=window.AudioContext?new AudioContext():null;ac?.resume();audioInit();heliLevel(0)
 if(profile.activeRun)runLost()
 resetRunState()
 initBaseScene()
 p.h=p.max=100+skill.maxHp();p.speed*=skill.speed()
 screen('play');keys.shift=shiftHeld
 basePrompt=null
 showBriefing()
 if(interruptedRun){interruptedRun=false;notice='LAST RAID WAS INTERRUPTED · ITEMS LOST';ttl=5}
}
function spawnDummies(){
 p.rangeHits=0;p.rangeBest=0;p.rangeDamage=0
 dummyPops=[]
 z=[660,785,910].map(y=>({x:BX+1685,y:BY+y,h:1e6,k:0,s:0,flash:0,slow:0,rise:0,a:pi,dummy:true,total:0}))
}
function targetDamage(m,d){
 markStrike('target')
 strikePixels(m.x-8,m.y,Math.atan2(p.y-m.y,p.x-m.x),4,.65)
 p.rangeHits++;p.rangeBest=Math.max(p.rangeBest,d);p.rangeDamage+=d
 m.total+=d;m.flash=time+.1
 let last=dummyPops.find(q=>q.m===m&&time-q.t<.065)
 if(last)last.n+=d
 else dummyPops.push({m,n:d,t:time})
 playFX('snap',.12,m,1.6)
}
function baseTick(dt){
 homeScoutTick(dt)
 baseStationTick()
 dummyPops=dummyPops.filter(q=>time-q.t<.85)
 basePrompt=null;let best=1e9
 for(let s of baseSpots){
  if(roomLocked(s.unlock)&&s.use)continue
  if(s.pet&&p.homeScout){
   s.x=p.homeScout.x;s.y=p.homeScout.y;s.r=40
   if(basePrompt)continue
  }
  // Players can use a long shelf from anywhere along its front edge.
  const d=s.span?Math.hypot(Math.max(0,Math.abs(p.x-s.x)-s.span),p.y-s.y):dist(s,p)
  if(d<s.r&&(d<best||basePrompt?.pet)&&(!s.available||s.available())){best=d;basePrompt=s}
 }
 homeInteract(best)
}
function baseUse(){if(roomLocked(basePrompt?.unlock))return;if(basePrompt&&(!basePrompt.available||basePrompt.available())){p.actAt=time;playFX('snap',.3);basePrompt.use()}}
// Cast through each slit from the player's current position. Use the inner
// wall face for occlusion so the sealed window never blocks its own view.
function baseView(){
 let path=new Path2D()
 SH_OUTER.forEach(([x,y],i)=>i?path.lineTo(BX+x,BY+y):path.moveTo(BX+x,BY+y))
 path.closePath()
 for(let r of baseRects)if(!r.low)path.rect(BX+r.x,BY+r.y,r.w,r.h)
 let a=aimAngle()
 for(let {x,y,vertical,slits} of baseWindows){
  let nx=vertical?-1:0,ny=vertical?0:y<500?-1:1
  let d=(BX+x-p.x)*nx+(BY+y-p.y)*ny
  if(d<8||d>390)continue
  for(let [offset,radius] of slits){
   let x0=BX+x-ny*offset,y0=BY+y+nx*offset,dx=x0-p.x,dy=y0-p.y
   if(Math.cos(Math.atan2(dy,dx)-a)<.48||!line(p,{x:x0-nx*9,y:y0-ny*9},0,1))continue
   let k=1+520/d
   path.moveTo(x0+ny*radius,y0-nx*radius)
   path.lineTo(p.x+(dx+ny*radius)*k,p.y+(dy-nx*radius)*k)
   path.lineTo(p.x+(dx-ny*radius)*k,p.y+(dy+nx*radius)*k)
   path.lineTo(x0-ny*radius,y0+nx*radius);path.closePath()
  }
 }
 return path
}
function drawBase(t){
 let title=mode==='home'
 let spec=typeof spectating==='function'&&spectating()
 let cx=spec?spectate.x:p.x,cy=spec?spectate.y:p.y,cz=spec?spectate.zoom:1/view()
 c.save()
 c.translate(Math.round((cameraX+(rnd(2)-1)*shake)*prefs.shake/100),Math.round(cameraY))
 box(0,0,960,540,'#05080b');c.translate(title?600:480-(spec?0:Math.round(lookX)),270-(title||spec?0:Math.round(lookY)));c.scale(cz,cz);c.translate(-Math.round(cx),-Math.round(cy))
 const visible=baseView()
 c.save();c.clip(visible)
 c.imageSmoothingEnabled=false
 c.drawImage(baseArt,BX,BY)
 if(outpost().paint){
  c.save()
  // Leave the sofa, table, TV and cot in their original colors.
  const rug=new Path2D();rug.rect(BX+690,BY+785,296,210)
  for(const r of baseRects)if(r.low&&r.x<986&&r.y<995&&r.x+r.w>690&&r.y+r.h>785)rug.rect(BX+r.x,BY+r.y,r.w,r.h)
  c.clip(rug,'evenodd');c.globalCompositeOperation='color'
  box(BX+690,BY+785,296,210,outpost().paint===1?'#306548':'#284580');c.restore()
 }
 drawFacilityDisplays()
 baseStationArt(t,cx,cy,cz)
 drawDecor(c,BX,BY,-1,cx+(spec?0:lookX/cz),cy+(spec?0:lookY/cz),cz)
 if(!insideVan())c.drawImage(vanRoof,BX+vanBay.x,BY+vanBay.y)
 else glow(BX+440,BY+599,47,'#69f5e138')
 // Rear doors fold flat over the existing side rails, leaving both aisles open.
 for(const v of [578,694]){
  const x=BX+519,y=BY+v
  box(x,y,49,8,'#111a1f');box(x+1,y+1,47,6,'#99a8a8')
  box(x+6,y+2,36,4,'#38434b');box(x+2,y+1,4,6,'#b4482a')
  box(x+44,y,4,8,'#52626b');box(x+45,y,1,8,'#d9dcce')
 }
 for(let m of walkers)actor(m,false,t)
 // Rain clipped strictly outside the stepped compound polygon!
 c.save();let out=new Path2D();out.rect(BX,BY,SW,SH)
 SH_OUTER.forEach(([x,y],i)=>i?out.lineTo(BX+x,BY+y):out.moveTo(BX+x,BY+y));out.closePath()
 c.clip(out,'evenodd')
 c.strokeStyle='#9fc4e655';c.lineWidth=1;c.beginPath()
 for(let i=0;i<260;i++){let a=rainSeeds[i],x=BX+((a[0]*SW+t*40*a[2])%SW),y=BY+((a[1]*SH+t*(500+300*a[2]))%SH);c.moveTo(x,y);c.lineTo(x-3,y+10+a[2]*8)}
 c.stroke();c.restore()
 c.restore()
 for(let {gate} of baseWindows)if(gate){
  gate.h=p.wall
  rot(gate.x,gate.y,gate.a,()=>barricade(gate,false))
 }
 c.clip(visible)
 // Fireplace / hearth glow & warm lamp flickers
 c.save();c.globalCompositeOperation='lighter'
 let fire=.7+.3*Math.sin(t*17)*Math.sin(t*5.3)
 glow(BX+952,BY+1060,55*fire,'#ff7a2a55');glow(BX+952,BY+1056,14,'#ffd08a99')
 for(let [x,y,,,,type] of baseLights)glow(BX+x,BY+y,type==='street'?42:26,'#fff0c042')
 c.restore()
 for(let m of z)if(m.dummy){
  let {x,y}=m
  box(x-20,y-20,42,44,'#091015');box(x-19,y-21,38,42,'#eae9df')
  for(let r of [16,12,8,4])dot(x,y,r,r===16||r===8?'#101215':'#fff')
  if(m.flash>time)dot(x,y,5,'#ffb23e')
  label(Math.round(m.total)+' DMG',x,y+37,11,'#e8f0ef','center')
  let row=0
  for(let q of dummyPops.slice().reverse())if(q.m===m&&row<3){
   let v=y-29-row++*16-(time-q.t)*12
   label('+'+Math.round(q.n),x-5,v,16,'#ffcc64','center')
  }
 }
 drawClosedStations()
 if(!title)debris()
 actor(p,true,t)
 if(!title)drawFeedback()
 drawChips()
 c.restore()
 if(title)return
 c.save()
 let v=c.createRadialGradient(480,270,186,480,270,538);v.addColorStop(0,'transparent');v.addColorStop(1,'#030912d0');box(0,0,960,540,v)
 c.shadowColor='#03070b';c.shadowOffsetX=1;c.shadowOffsetY=1
 label('SAFEHOUSE',26,36,16,'#f2b33d');label('NORTHLINE STORAGE · DAY 47',26,52,9,'#9fb0aa')
 label(amount('coin',profile.coins),700,42,18,TONE.coin);label(amount('xp',profile.exp),820,42,18,TONE.xp)
 if(p.x>BX+1315&&p.y>BY+520){
  label('HITS '+p.rangeHits+'     DMG '+Math.round(p.rangeDamage)+'     BEST '+Math.round(p.rangeBest)+'     AVG '+Math.round(p.rangeDamage/Math.max(1,p.rangeHits)),480,39,15,'#a0e3c4','center')
 }else if(outpost().ready||dailyIds.some(i=>dailyReady(outpost(),i))){
  box(120,26,14,10,'#eac071');box(122,28,10,6,'#2d3332');dot(132,25,3,'#ff9552')
 }
 label(guns[p.gun][0].toUpperCase(),942,506,11,'#cbd5e0','right')
 label(p.ammo[p.gun]+' / '+(p.ammo[p.gun]===Infinity?'∞':p.reserve[p.gun]),942,526,15,'#f2b33d','right')
 if(p.re>0){box(819,480,123,5,'#17212b');box(819,480,123*reloadProgress(),5,'#ffc465')}
 wearHUD()

 if(!spec){drawReticle(p.gun);hitCross()}
 if(roomLocked(basePrompt?.unlock)){
  label(basePrompt.label.split(' ·')[0]+' · Locked · '+profile.introRaids+'/'+stationGoal(basePrompt.unlock)+' raids',480,478,16,'#ffdfa4','center')
 }else if(basePrompt){
  keyCue('E',480,478)
  if(basePrompt.exhibit)label(basePrompt.exhibit,480,451,14,'#ffdfa4','center')
 }
 c.restore()
}

function baseSignalReady(){
 const s=outpost()
 return s.ready||dailyIds.some(i=>dailyReady(s,i))
}
function baseStationTick(){
 if(time>=(p.nextTap??1)){
  p.nextTap=time+3+rnd(4)
  const tap={x:BX+1213,y:BY+1024}
  if(dist(p,tap)<180){
   p.dripAt=time
   playFX('drip',.14,tap,.86,.21)
  }
 }
}
const dockedCrew=[{speed:0,task:'rest'},{},{}]
function baseStationArt(t,cx,cy,zoom){
 const x=cx-BX,y=cy-BY,w=480/zoom+82,h=270/zoom+70
 const near=(u,v)=>Math.abs(u-x)<w&&Math.abs(v-y)<h
 c.save();c.translate(BX,BY)
 if(near(798,336))box(785,330+Math.floor(t*9)%11,27,1,'#dcffdf59')
 if(insideVan()){
  if(baseSignalReady()){
   box(420,591,34,12,'#16251d')
   label('CLAIM',437,600,9,'#ffd17a','center')
   glow(438,598,24,'#ffad4040')
  }
  box(418+Math.floor(t*15)%44,590,1,14,'#99ffff79')
  if(Math.sin(t*5)>0)box(453,592,3,3,'#fff194')
 }
 if(near(556,851)){
  box(537,834,19,10,'#102220')
  for(let i=0;i<5;i++)box(539+i*3,837,2,5,i<4||Math.sin(t*9)>0?'#86dc94':'#365341')
  box(564,839,4,3,'#ffb654');glow(566,840,15,'#ffab4140')
 }
 if(near(1213,1019)){
  const dt=time-p.dripAt
  box(1211,1023,4,7,'#788793');box(1212,1022,2,6,'#c0d2cd')
  if(dt>=0&&dt<.21)box(1212,1021-8*(dt/.21)**2,2,3,'#afe6ff')
  else if(dt>=.21&&dt<.62){
   const r=(dt-.21)*18
   for(const side of [-1,1])box(1212+side*r,1013,2,1,'#a6deff')
  }
 }
 for(const i of profile.crew.owned){
  const dog=i===0?p.homeScout:null
  const u=dog?dog.x-BX:[1321,1454,1536][i],v=dog?dog.y-BY:[330,330,451][i]
  if(!near(u,v))continue
  const awake=Math.hypot(p.x-BX-u,p.y-BY-v)<105
  rot(u,v,dog?.a??[2.82,.38,pi/2][i],()=>{
   c.scale(1.05,1.05)
   if(i===0){
    c.scale(1,.92+.04*Math.sin(t*2.3))
    const scout=dog||dockedCrew[0]
    scout.task=scout.speed?'follow':awake?'idle':'rest'
    scout.happy=p.petUntil>time
    shepherd(scout,awake||scout.speed?t:t*.18)
    if(p.petUntil>time){
     rot(0,0,-(dog?.a??2.82),()=>{
      const y=-16-(p.petUntil-time<1?1-p.petUntil+time:0)*9
      box(-4,y,3,2,'#ff7764');box(1,y,3,2,'#ff7764')
      for(let j=0;j<4;j++)box(-4+j,y+2+j,8-2*j,1,'#eb4841')
     })
    }
   }else if(i===1)kiteBody(dockedCrew[1],0)
   else axleBody(dockedCrew[2],t)
  })
  if(i>0){
   const n=Math.floor(t*2)%5
   for(let j=0;j<4;j++)box(u-8+j*4,v+17,3,2,j<n?'#7dffc1':'#344843')
  }
 }
 c.restore()
}
