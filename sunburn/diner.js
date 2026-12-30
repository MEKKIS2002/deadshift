// Local construction coordinates, isolated from Blackwater's landmark triggers.
const sunX=24000,sunY=-2000
const sunExits=[
 {id:'truck',name:'Back Alley',x:sunX+174,y:sunY+687,tx:sunX+270,ty:sunY+687,r:76,wave:3,time:10,loud:0,mult:.5,col:'#ffcd76',risk:'#75dd93',note:'Quiet pickup · −50% XP, coins & valuables'},
 {id:'truck',name:'Route 9 Barricade Van',x:sunX+1870,y:sunY+1378,tx:sunX+1966,ty:sunY+1378,r:92,wave:6,time:16,loud:.35,mult:1,col:'#69edba',risk:'#efbf61',note:'Engine noise · Full payout'}
]
const sunOpenings=[],sunRooms=[],sunFuel=[],sunSwitches=[]
let sunLift,sunEdge,sunRoad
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
 // The entire roadside is painted into the map once. Use a separate random
 // stream so texture changes never move gameplay objects.
 function roadside(){
  const rng=seeded(9009),n=k=>Math.floor(rng()*k)
  function scuff(x,y,w,h,col){
   for(let i=0;i<w*h/25;i++){
    const u=(rng()+rng()-1)*w,v=(rng()+rng()-1)*h
    box(x+u,y+v,n(8)+2,n(3)+1,col)
   }
  }
  // Worn asphalt, rubber in the wheel paths, patched seams, tar and shoulder sand.
  for(const y of [1290,1349,1407,1467]){
   for(let j=0;j<24;j++)box(0,y+n(20)-10,X,1+n(5),'#1719240a')
   for(let j=0;j<56;j++)scuff(n(X),y,43,7,'#16192215')
  }
  for(const x of [161,765,1143,2100]){
   box(x,1400,138,66,'#27262c48');box(x,1400,138,2,'#b4a99855')
   scuff(x+60,1430,70,29,'#14131e26')
  }
  for(let j=0;j<130;j++){
   let x=n(X),y=1251+n(246)
   for(let i=0;i<16;i++){box(x,y,4,1,'#15141c99');box(x,y+1,4,1,'#d0af8050');x+=3;y+=n(7)-3}
  }
  for(let i=0;i<4400;i++){
   const y=[1260,1374,1383,1490][i%4]
   box(n(X),y+n(5),1+n(6),n(3)+1,'#3836336a')
  }
  for(let x=38;x<X;x+=100){box(x,1378,7,5,ink);box(x+1,1378,5,3,'#ffcd6a')}
  for(let i=0;i<280;i++){
   const x=n(X),y=i%2?1506:1248
   scuff(x,y,48,12,'#eab97642')
  }
  for(let i=0;i<140;i++)scuff(140+n(2020),100+n(1110),33,22,'#4a322518')
  for(const [x,y] of [[432,542],[549,536],[1480,630],[1819,803],[718,1086],[932,1110]]){
   for(const a of [-28,28])for(let j=0;j<114;j++){
    const u=x+a+Math.round(j*j/370)
    box(u,y+j,8,1,'#2b232439');if(j%5<3)box(u+2,y+j,4,1,'#201e232b')
   }
   scuff(x,y,26,23,'#36231b39')
  }
  // Broken curbs, concrete expansion joints, storm drains and parking stripes.
  for(let x=130;x<2190;x+=42)if(x<377||x>540&&x<1290||x>1715){
   trim(x,1223,40,10,n(3)?'#a79885':'#c99a49');box(x-3,1233,40,4,'#38262152')
  }
  for(const x of [100,526,1160,1590,1950]){
   trim(x,1180,42,19,'#62594e')
   for(let j=4;j<40;j+=5)box(x+j,1183,3,12,'#211f21')
  }
  for(let x=1360;x<=1680;x+=80)box(x,811,3,146,'#fff0c98a')
  for(let i=0;i<190;i++){
   const x=n(X),y=n(Y)
   if(x>117&&x<2200&&y>74&&y<1245||y>1250&&y<1505)continue
   sage(x,y,n)
  }
 }
 function sage(x,y,n){
  for(let j=0;j<12;j++){
   const a=j*2.4,d=7+n(16),u=Math.cos(a)*d,v=Math.sin(a)*d*.8
   stroke(x-6,y+7,x+u-6,y+v+7,5,'#643e2544',ctx)
   stroke(x,y,x+u,y+v,4,'#58492c',ctx)
   stroke(x,y-1,x+u,y+v-1,2,j%2?'#99954f':'#b0aa65',ctx)
   box(x+u,y+v-2,3,2,'#e0cc87')
  }
 }
 function litter(x,y){
  rot(x,y,.37,()=>{box(-1,2,9,11,'#3e281e52');box(0,0,9,11,'#e2cd9f');box(1,1,7,2,rust);for(let j=5;j<10;j+=2)box(2,j,5,1,'#887960')})
 }
 function dinerFinish(){
  // Chrome-trimmed oxblood vinyl and individual Formica place settings.
  for(const x of [700,832,1062]){
   for(const u of [x,x+75]){
    trim(u,542,22,64,'#762f2a')
    for(let j=0;j<7;j++){
     box(u+2,545+j*8,18,7,'#b84e39');box(u+3,545+j*8,15,1,'#e9885a')
    }
    trim(u+(u===x?0:15),542,7,64,'#8d3329');box(u+3,602,16,2,'#bbaf98')
   }
   trim(x+32,547,33,54,'#b8b3a2');box(x+34,549,29,49,'#d2a676')
   for(const y of [560,588]){
    dot(x+48,y+1,9,'#674737');dot(x+48,y,8,cream);dot(x+48,y,6,'#c4ac88')
    dot(x+47,y-1,5,'#eee1be');dot(x+46,y,3,'#e7a12d')
    box(x+59,y-5,2,10,steel);box(x+58,y-6,3,4,'#ede1c4')
    box(x+35,y-6,2,12,'#62574b')
   }
   for(const j of [0,6]){box(x+39+j,570,5,8,j?rust:'#d99a2a');box(x+40+j,568,3,3,cream)}
   dot(x+58,573,4,cream);dot(x+58,573,3,ink)
  }
  box(799,484,148,3,'#cdc4ae');box(799,482,148,1,'#fff0cb')
  for(let i=0;i<6;i++){
   const x=814+i*24
   dot(x-2,503,10,'#271d204f');dot(x,500,9,'#afa994');dot(x,500,8,'#6b2822')
   dot(x,498,7,rust);box(x-4,493,8,2,'#ef8a62')
  }
  trim(908,460,34,20,'#677072')
  for(const x of [916,933]){dot(x,470,7,ink);dot(x,470,5,'#80432a');box(x-4,465,6,2,cream);box(x+3,471,5,3,ink)}
  for(const x of [852,870,891]){dot(x,475,5,cream);dot(x,475,3,'#582c1d')}
  for(const [x,y] of [[775,519],[1030,609],[894,339],[316,317],[1707,630],[696,1024],[888,817],[1170,1191]])litter(x,y)
  trim(947,635,56,15,'#773627');label('WELCOME',975,642,10,cream,'center')
  for(const x of [729,851,1057,1152]){
   for(let j=0;j<12;j++){
    const a=j*pi/6,u=x+37*Math.cos(a),v=720+37*Math.sin(a)
    stroke(x,720,u,v,1,'#38222866',ctx);dot(u,v,2,'#edd6a3')
   }
   dot(x,720,6,ink);dot(x,719,4,cream)
  }
  for(let i=0;i<3;i++){
   const x=168+132*i
   trim(x+13,227,56,82,'#68564d');box(x+16,230,50,74,'#e2ceb2')
   trim(x+22,231,38,16,'#f1e1c5')
   box(x+16,251,50,51,['#987047','#447071','#974337'][i])
   for(let j=0;j<6;j++)box(x+16,253+j*9,50,2,'#ffdda347')
   box(x+16,252,50,6,'#cfc2a8');box(x+19,259,3,42,'#30202633')
   dot(x+99,241,9,ink);dot(x+99,240,7,'#d4a363');dot(x+99,239,4,cream)
   if(i===2)for(let j=0;j<65;j++)box(x+42+rand(21),266+rand(19),3,3,'#71261cab')
  }
  for(let j=0;j<16;j++)box(226+rand(119),486+rand(68),5,3,'#755f4244')
  dot(319,537,9,steel);for(let j=-5;j<7;j+=3)box(313,537+j,12,1,ink)
  label('NO DIVING',293,467,10,ink,'center')
 }
 function serviceFinish(){
  for(const y of [865,993])for(const x of [610,865]){
   // Cast pump housings, recessed meters, dual rubber hoses and nozzle cradles.
   for(const side of [-1,1]){
    const u=x+53+side*24
    for(const [w,col] of [[5,'#252023'],[1,'#938779']]){
     stroke(u,y+4,u+side*12,y+7,w,col,ctx)
     stroke(u+side*12,y+7,u+side*11,y+26,w,col,ctx)
     stroke(u+side*11,y+26,u,y+23,w,col,ctx)
    }
    trim(u-3,y+15,7,13,side===1?'#599275':'#d89937')
   }
   trim(x+32,y-1,42,35,'#ae3b2c')
   box(x+34,y+1,38,19,'#ded2b7');box(x+37,y+3,32,12,ink)
   label('3.79',x+53,y+9,11,'#b9d7a6','center')
   for(let j=0;j<4;j++)box(x+36+j*6,y+23,4,5,j===2?cream:'#602826')
   box(x+62,y+23,8,6,steel);box(x+63,y+24,6,2,ink)
   for(let j=0;j<45;j++)box(x+rand(103),y+rand(32),2,1,'#39291e42')
   for(const u of [x+8,x+95]){dot(u,y+17,6,ink);dot(u,y+16,4,'#f2b533');box(u-2,y+13,4,2,cream)}
  }
  for(const y of [810,1070]){
   for(let i=0;i<493;i+=41){box(534+i,y,2,7,'#603531');box(538+i,y+4,25,1,'#fbb167')}
   for(const x of [544,1015])trim(x-6,y-3,12,12,steel)
  }
  for(const x of [557,600,643]){
   dot(x,1052,13,'#534c47');dot(x,1051,11,'#999080');dot(x,1051,8,'#625f58')
   for(let j=-5;j<=5;j+=2)box(x-5,1051+j,10,1,'#857f70')
  }
  for(const y of [876,1141]){
   const x=y===876?1102:578
   for(let i=-20;i<=20;i+=5){
    box(x+9,y+i,118,1,'#885c3332')
    for(const u of [10,59,103])box(x+u,y+i,2,2,'#554836')
   }
   for(const u of [15,105]){box(x+u,y-27,4,54,'#5b5150');box(x+u,y-27,1,52,'#f2dbac')}
   for(let i=0;i<4;i++)box(x+19+i*8,y-22,4,44,'#46322427')
   dot(x,y,9,ink);dot(x,y,7,rust);box(x-6,y-1,12,2,cream);box(x-1,y-6,2,12,cream)
  }
  // Tool chest, spanners, safety markings and inspection pit.
  for(let i=0;i<5;i++){
   const y=360+i*6
   box(1630,y,62,5,'#922f26');box(1633,y,55,1,'#f4794f');box(1648,y+1,24,2,'#ccc3a5')
  }
  for(let i=0;i<6;i++){
   const x=1704+i*12
   stroke(x,363,x-4,382-i,4,ink,ctx);stroke(x,362,x-4,381-i,2,'#bcbcaf',ctx)
   dot(x,362,4,'#cdc8b2');dot(x,362,2,ink)
  }
  for(const x of [1743,1882]){
   for(const y of [526,572])trim(x-2,y,21,8,steel)
   box(x+4,535,3,35,'#f5d77583')
  }
  for(const x of [1784,1852]){
   trim(x,493,6,120,'#46494a')
   for(let j=0;j<12;j++)box(x,493+j*10,6,5,'#caa348')
  }
  for(let j=0;j<12;j++)box(1762+j*10,713,6,7,'#c59745')
  for(let j=0;j<65;j++)box(1702+rand(44),600+rand(23),6,3,'#1b1b1d40')
  for(const x of [1634,1670,1998])for(const y of [651,688]){
   for(let j=0;j<14;j++)box(x+13*Math.sin(j*.45),y+13*Math.cos(j*.45),2,2,'#555254')
   dot(x,y,6,'#73716a');dot(x,y,4,ink)
  }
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
 roadside()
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
   sunOpenings.push({x:v?x:center,y:v?center:y,v,span,g:type==='open'?null:doors[doors.length-1]})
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
 dinerFinish();serviceFinish()
 sunInstall(trim,lootAt)
 joinWalls(walls.filter(r=>r.painted))
 sunEdge=document.createElement('canvas');sunEdge.width=sunEdge.height=768
 ctx=sunEdge.getContext('2d');box(0,0,768,768,'#dcb579');grit(0,0,768,768,20000)
 for(let i=0;i<65;i++){
  const x=24+rand(720),y=24+rand(720)
  if(i%3===0)sage(x,y,rand)
  else if(i%3===1)bush(x,y)
  else for(let j=0;j<9;j++){
   const u=x+rand(32),v=y+rand(24)
   dot(u-3,v+4,6,'#70432562');dot(u,v,6,'#a26742');dot(u+1,v-2,4,'#d49865')
  }
 }
 sunEdge=c.createPattern(sunEdge,'repeat')
 sunRoad=document.createElement('canvas');sunRoad.width=768;sunRoad.height=254
 sunRoad.getContext('2d').drawImage(floor,96,1250,768,254,0,0,768,254)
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
 for(const q of sunFuel){q.leak=false;q.spent=false;q.due=null}
 sunReset()
 bank.vault=bank.official=null;resetHunts()
 refills.clear();loot.length=0;currentCase=null
 supplySites=roadGraph.filter(clearBoxSpot)
 for(let i=stations.length-1;i>=0;i--)if(stations[i].type==='crate')stations.splice(i,1)
 const night={type:'crate',i:0}
 if(moveCase(night,true))stations.push(night)
 fillBoxes(5)
 for(const s of sunSwitches){
  if(sunControl(s))continue
  s.usePrompt=()=>s.kind==='power'?(p.sunPower?'Cut power':'Restore lights'):s.kind==='lift'?(p.liftUp?'Lower sedan':'Raise sedan'):'Strike road flare'
  s.onUse=()=>{
   if(s.kind==='power')sunPower(!p.sunPower)
   if(s.kind==='lift'){
    if(p.liftUp&&[p,...p.crewBots,...cars,p.events?.[2]].some(q=>q&&Math.abs(q.x-sunLift.x)<(q.rx||14)+26&&Math.abs(q.y-sunLift.y)<(q.ry||14)+56))return say('Lift obstructed')
    if(p.liftUp)for(const m of z)if(m.h>0&&Math.abs(m.x-sunLift.x)<34&&Math.abs(m.y-sunLift.y)<64)hurt(m,m.h+1,true)
    sunSetLift(!p.liftUp);playFX('iron',.5,s,.72)
   }
   if(s.kind==='flare'){
    const tank=sunFuel.filter(q=>!q.spent&&dist(q,s)<210).sort((a,b)=>dist(a,s)-dist(b,s))[0]
    if(tank)sunIgnite(tank)
   }
   playFX('snap',.5,s)
  }
 }
}
function sunIgnite(q){
 if(q.spent)return
 q.spent=q.leak=true
 explode({x:q.x,y:q.y+24},157,165)
 for(const other of sunFuel)if(!other.spent&&dist(other,q)<226)other.due??=time+.55
 playFX('iron',.38,q,.7)
 for(let i=0;i<6;i++)p.fires.push({x:q.x+Math.sin(i*1.6)*15,y:q.y+i*16,start:time+i*.15})
}
function sunShot(x,y,b){
 if(b.sunHit)return
 if(p.gasUntil>time&&Math.hypot(x-sunX-899,y-sunY-365)<47){
  p.gasUntil=0;b.sunHit=true;explode({x:sunX+899,y:sunY+365},146,190);return
 }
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
 if(sunMusic?.level&&time<(sunMusic.position.until||0)&&time>=(sunMusic.nextMix||0)){
  const q=sunMusic.position,d=dist(p,q)
  sunMusic.nextMix=time+.15
  sunMusic.level.setTargetAtTime(.34/(1+(d/190)**2),ac.currentTime,.08)
  sunMusic.stereo.setTargetAtTime(sourcePan(q.x-p.x,d),ac.currentTime,.08)
 }
 for(const q of sunFuel)if(q.due!=null&&time>=q.due&&!q.spent)sunIgnite(q)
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
 sunSignals(t)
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
 c.save();c.fillStyle=sunEdge;c.fillRect(p.x-r,p.y-r,2*r,2*r)
 if(Math.abs(p.y-sunY-1377)<r+127){
  for(const dir of [-1,1])for(let i=0;i<r;i+=768){
   const x=sunX+(dir<0?-768-i:X+i)
   if(x<p.x+r&&x+768>p.x-r)c.drawImage(sunRoad,x,sunY+1250)
  }
 }
 c.restore()
}

// Quarter-resolution daylight masks. Rebuild only the room affected by a door or breaker.
function sunInterior(room){
 const sources=room.sources??=sunOpenings.filter(o=>{
  const x=o.x+sunX-room.x,y=o.y+sunY-room.y
  return o.v?y>0&&y<room.h&&(x===0||x===room.w):x>0&&x<room.w&&(y===0||y===room.h)
 })
 let key=Number(p.sunPower)
 for(const o of sources)key=key*2+Number(!!o.g?.h)
 if(room.sunKey===key)return room.lightTile
 const tile=room.lightTile??=document.createElement('canvas')
 tile.width=Math.ceil(room.w/4);tile.height=Math.ceil(room.h/4)
 const g=tile.getContext('2d')
 g.scale(tile.width/room.w,tile.height/room.h)
 g.fillStyle='#071323'
 g.globalAlpha=unlit.includes(room) ? .82 : room.dark ? .31:.38
 g.fillRect(0,0,room.w,room.h)
 g.globalCompositeOperation='destination-out'
 for(const o of sources){
  const x=o.x+sunX-room.x,y=o.y+sunY-room.y
  const exterior=o.g?.outer||o.y===735||o.y===658
  if(o.g?.h&&!o.g.window)continue
  const r=exterior?178:108
  g.save();g.translate(x,y);if(o.v)g.rotate(pi/2)
  g.scale((o.span+44)/r,1)
  const light=g.createRadialGradient(0,0,0,0,0,r)
  light.addColorStop(0,'white');light.addColorStop(.36,'#ffffff97');light.addColorStop(1,'#ffffff00')
  g.fillStyle=light;g.globalAlpha=exterior?(o.g?.h ? .32:.96):.54
  g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 room.sunKey=key
 return tile
}
function sunDaylight(r){
 dc.save();dc.imageSmoothingEnabled=true
 const x=p.x-900+r.x,y=p.y-520+r.y
 for(const b of sunRooms)if(b.x<x+r.w&&b.x+b.w>x&&b.y<y+r.h&&b.y+b.h>y)
  dc.drawImage(sunInterior(b),b.x,b.y,b.w,b.h)
 dc.restore()
}

// Only the baked scenery receives indirect daylight behind sight edges.
// No actors, loot, other interiors or moving objects are copied into the mask.
function sunIndirect(home){
 const w=560*view()+Math.abs(lookX),h=330*view()+Math.abs(lookY)
 const x=Math.round(p.x-w),y=Math.round(p.y-h)
 c.save()
 c.beginPath();c.rect(x,y,w*2,h*2)
 for(const q of sunRooms)if(q!==home)c.rect(q.x,q.y,q.w,q.h)
 c.clip('evenodd')
 const depth=Math.min(p.x-home.x,home.x+home.w-p.x,p.y-home.y,home.y+home.h-p.y)
 c.globalAlpha=(home.dark ? .13:.36)+.25*clamp(1-depth/70,0,1)
 c.drawImage(floor,x-sunX,y-sunY,w*2,h*2,x,y,w*2,h*2)
 c.restore()
}
