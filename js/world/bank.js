function buildBank(){
 const B=bank,{x:X,y:Y,w,h}=B
 blocks.push(B)
 const at=(x,y)=>[X+x,Y+y]
 // Pavement where the rooftops were cut back, plus the approach.
 area(X-40,Y-40,w+80,h+40,'#4a5055',24)
 area(10187,Y+h,202,282,'#4f565b',24)
 for(let s of [-1,1]){dot(X+860+s*98,Y+h+26,7,'#101820');dot(X+860+s*98,Y+h+25,5,'#9aa0a0')}
 // Floors.
 let marble=(x,y,ww,hh)=>{
  area(X+x,Y+y,ww,hh,'#7c776b',40)
  for(let i=0;i<ww;i+=40)for(let j=0;j<hh;j+=40)if((i+j)/40%2)box(X+x+i+1,Y+y+j+1,Math.min(38,ww-i-1),Math.min(38,hh-j-1),'#88837633')
  let R=seeded(x*7+y*3)
  for(let k=0;k<ww*hh/2600;k++){let u=X+x+R()*ww,v=Y+y+R()*hh;for(let s=0;s<6;s++){box(u,v,2,1,'#5d584e55');u+=R()*4-1;v+=R()*3-1.5}}
 }
 marble(467,0,560,1000);marble(0,300,493,47)
 for(let [x,y,ww,hh,col] of [[0,0,320,300,'#3d3746'],[320,0,147,140,'#3b3f42'],[320,140,147,160,'#5a5a55'],[0,347,200,413,'#6f7a7c'],[200,347,173,253,'#2f3a4a'],[373,347,120,253,'#3a3546'],[200,600,147,120,'#2c3236'],[347,600,146,120,'#3b3a36'],[0,760,213,240,'#45474a'],[213,720,280,280,'#34394a'],[493,827,200,173,'#3d3746'],[867,0,533,747,'#34394a'],[1173,0,227,200,'#2d3438']])area(X+x,Y+y,ww,hh,col,16)
 for(let i=0;i<180;i+=12)for(let j=0;j<400;j+=12)box(X+i+12,Y+j+352,10,10,'#93a0a233')
 area(X+1027,Y+747,373,253,'#3e464c',20)
 for(let i=0;i<373;i+=20)for(let j=0;j<253;j+=20)box(X+1029+i,Y+749+j,2,2,'#7d878c66')
 // Entrance stairs up into the lobby.
 for(let j=0;j<9;j++){box(X+705,Y+850+j*16,310,12,j%2?'#7b7d78':'#8e8f88');box(X+705,Y+861+j*16,310,2,'#2b2f33')}
 label('UP',X+860,Y+940,14,'#2a2d2f','center')
 // Walls. Steel shutters and the round vault door are special doors.
 function seg(v,x,y,n,open=[],outer=false){
  let t=outer?18:12,prev=0
  const panel=(a,b)=>{if(b<=a)return;let [u,d]=at(x+(v?0:a),y+(v?a:0));if(v)wall(u-t/2,d,t,b-a);else wall(u,d-t/2,b-a,t)}
  for(let o of open){
   let {c:center,span=37,steel,vault}=typeof o==='number'?{c:o}:o
   panel(prev,center-span);prev=center+span
   let [u,d]=at(x+(v?0:center),y+(v?center:0))
   let g={x:u,y:d,v,a:v?pi/2:0,outer,span}
   if(steel){g.steel=g.cell=g.bankGate=true;B.gates.push(g)}
   if(vault){g.steel=g.cell=g.vault=true;B.vault=g}
   doors.push(g)
   rot(u,d,g.a,()=>{
    if(steel||vault){box(-span-7,-12,span*2+14,24,'#11161a');box(-span-5,-9,10,18,'#3a4248');box(span-5,-9,10,18,'#3a4248');for(let k=-span;k<span;k+=10)box(k,-2,5,4,'#c8a23a66')}
    else{box(-span,-4,span*2,8,'#262d36');box(-span,-3,span*2,2,'#8f8774')}
   })
  }
  panel(prev,n)
 }
 const H=(...a)=>seg(false,...a),V=(...a)=>seg(true,...a)
 // Glass partitions (the blue lines on the plan): low, see-through panes.
 function glass(v,x,y,n,gaps=[]){
  let prev=0
  for(let [a,b] of [...gaps,[n,n]]){
   if(a>prev){let [u,d]=at(x+(v?0:prev),y+(v?prev:0)),ww=v?6:a-prev,hh=v?a-prev:6
    furnitureRect(u-(v?3:0),d-(v?0:3),ww,hh);box(u-(v?4:0),d-(v?0:4),v?8:ww,v?hh:8,'#0e1820');box(u-(v?2:0),d-(v?0:2),v?4:ww,v?hh:4,'#5e9bb4aa');box(u-(v?1:0),d-(v?0:1),v?1:ww,v?hh:1,'#d8f2ff88')}
   prev=b
  }
 }
 function prop(x,y,ww,hh,col,name){
  let [u,v]=at(x,y);counter(u,v,ww,hh,col);furnitureRect(u,v,ww,hh)
  if(name){searchable(u,v,ww,hh,name,col);return furnitureLoot.at(-1)}
 }
 function chair(x,y,col='#2e363e',a=0){stampProp(chairSprite(col,'office'),X+x,Y+y,a)}
 function armchair(x,y,col='#b79a3e',a=0){let [u,v]=at(x-14,y-14);furnitureRect(u,v,28,28);stampProp(armchairSprite(col),X+x,Y+y,a)}
 function desk(x,y,name='Desk',face='S',variant=null){
  let hz=face==='N'||face==='S',W=hz?92:40,H=hz?40:92,[u,v]=at(x,y)
  let vId=variant??Math.floor(wallHash(u,v)*4)
  let woodCol=['#6a5240','#5c4637','#725844','#523e31'][vId%4]
  furnitureRect(u,v,W,H);searchable(u,v,W,H,name,woodCol);let f=furnitureLoot.at(-1)
  drawOriented(u,v,W,H,face,(ox,oy)=>{
   pixPanel(ox,oy,92,40,woodCol,{shadow:true,mat:'wood',seed:x*7+y*11})
   box(ox+6,oy+4,38,32,'#20262c')
   if(vId%3===0){
    stampProp(monitorSprite(true,true),ox+24,oy+11)
    stampProp(keyboardSprite(20),ox+26,oy+28)
   }else if(vId%3===1){
    stampProp(monitorSprite(vId%2===0,false),ox+20,oy+10)
    stampProp(keyboardSprite(16),ox+21,oy+28)
    // Brass banker's lamp & bill counter
    dot(ox+11,oy+10,4,'#1a221c');dot(ox+11,oy+10,2.8,'#4e8c56');box(ox+9,oy+8,4,1,'#d4c272')
   }else{
    // Laptop + open ledger + brass nameplate
    pixPanel(ox+12,oy+6,22,10,'#262c32',{shadow:false,mat:'metal'});box(ox+14,oy+7,18,6,'#244d54');box(ox+15,oy+8,10,1,'#7ee0c6')
    pixPanel(ox+12,oy+18,22,11,'#3a4148',{shadow:false,mat:'metal'});box(ox+14,oy+20,18,6,'#1a2026')
   }
   pixPanel(ox+48,oy+7,20,18,'#d7d1bf',{shadow:false,mat:'stone',light:.2,dark:-.22,line:-.65})
   box(ox+51,oy+11,14,1,vId%2?'#8c3832':'#706e65');box(ox+51,oy+15,11,1,'#706e65');box(ox+51,oy+19,13,1,'#706e65')
   pixPanel(ox+73,oy+22,12,11,'#292f36',{shadow:false,mat:'metal'});box(ox+75,oy+24,3,7,'#161b20');box(ox+80,oy+25,3,4,'#7a848c')
   dot(ox+78,oy+12,3.5,'#181c20');dot(ox+78,oy+12,2.5,vId%2?'#e0d8c6':'#b8c8cc');dot(ox+78,oy+12,1.5,'#452c1e')
  })
  let chCol=['#2e363e','#3a444d','#4a3b34','#26343c'][vId%4]
  let [cx,cy,ca]=face==='S'?[x+46,y+52,0]:face==='N'?[x+46,y-12,pi]:face==='E'?[x+52,y+46,-pi/2]:[x-12,y+46,pi/2]
  chair(cx,cy,chCol,ca)
  return f
 }
 function cabinet(x,y,dirOrV=false){
  let vertical=typeof dirOrV==='string'?(dirOrV==='E'||dirOrV==='W'):!!dirOrV
  let ww=vertical?26:58,hh=vertical?58:26,[u,v]=at(x,y)
  drawFilingCabinet(u,v,dirOrV,'#5d6870');furnitureRect(u,v,ww,hh)
  searchable(u,v,ww,hh,'Filing cabinet','#5d6870');let f=furnitureLoot.at(-1)
  B.cabs.push(f);return f
 }
 function sofa(x,y,ww,hh,col){
  let [u,v]=at(x,y);furnitureRect(u,v,ww,hh);let hz=ww>hh
  let arm=shadeHex(col,-.14),back=shadeHex(col,-.08)
  pixPanel(u,v,ww,hh,col,{shadow:true,cut:1,mat:'fabric',seed:u+v})
  if(hz){
   pixPanel(u+2,v+1,ww-4,8,back,{shadow:false,cut:1,mat:'fabric'})
   pixPanel(u,v+2,7,hh-3,arm,{shadow:false,cut:1,mat:'fabric'});pixPanel(u+ww-7,v+2,7,hh-3,arm,{shadow:false,cut:1,mat:'fabric'})
   let cw=Math.floor((ww-14)/3)
   for(let k=0;k<3;k++)pixPanel(u+7+k*cw,v+9,k===2?ww-14-cw*2:cw,hh-10,col,{shadow:false,cut:1,mat:'fabric',seed:u+k*13})
  }else{
   pixPanel(u+1,v+2,8,hh-4,back,{shadow:false,cut:1,mat:'fabric'})
   pixPanel(u+2,v,ww-3,7,arm,{shadow:false,cut:1,mat:'fabric'});pixPanel(u+2,v+hh-7,ww-3,7,arm,{shadow:false,cut:1,mat:'fabric'})
   let ch=Math.floor((hh-14)/3)
   for(let k=0;k<3;k++)pixPanel(u+9,v+7+k*ch,ww-10,k===2?hh-14-ch*2:ch,col,{shadow:false,cut:1,mat:'fabric',seed:v+k*13})
  }
 }
 function pillar(x,y){let [u,v]=at(x,y);rect(u-15,v-15,30,30);pixPanel(u-15,v-15,30,30,'#42474d',{shadow:true,mat:'stone',seed:u+v})}
 function genPad(x,y){
  let [u,v]=at(x,y)
  drawGeneratorProp(u,v,54,40)
  furnitureRect(u,v,54,40);searchable(u,v,54,40,'Generator','#6b7a3a')
  let f=furnitureLoot.at(-1);f.gen=true;B.gens.push(f)
 }
 // ---- Walls, room by room, following the plan ----
 H(0,0,w,[],true);H(0,h,w,[{c:860,span:47}],true);V(0,0,h,[],true);V(w,0,h,[],true)
 // Manager suite, UPS and pantry along the top left, with a hallway below them.
 V(320,0,300);H(320,140,147,[74]);V(467,0,300,[220]);H(0,300,467,[250,400])
 // Hallway doors into dressing, conference and office B.
 H(0,347,493,[100,290,440])
 V(200,347,413);H(0,540,200,[100]);H(0,760,213,[165]);V(213,760,240,[120])
 V(373,347,253);H(200,600,293);V(347,600,120);H(200,720,293,[80,220])
 V(493,347,373,[150])
 // B.M. office facing the entrance stairs.
 H(493,827,200,[100]);V(693,827,173)
 // Control room in the top right corner.
 V(1173,0,200,[130]);H(1173,200,227)
 // The vault wing (gym corner on the plan): security door, hall, round vault door.
 H(1027,747,373);V(1027,747,253,[{c:130,span:40,steel:true}]);V(1220,747,253,[{c:125,span:40,vault:true}])
 glass(true,867,0,600,[[85,155],[430,510]])
 // Structural columns where the grid falls in open floor.
 for(let [x,y] of [[693,347],[1027,347],[693,600],[1027,600]])pillar(x,y)
 // Manager suite: plush rug, sofa/coffee/armchair conversation corner, bookcase, visitor seating & executive desk.
 area(X+24,Y+24,186,120,'#523234',16);box(X+30,Y+30,174,108,'#6a414444')
 sofa(30,30,130,34,'#6b3d34');prop(64,86,64,34,'#4b3a2e');armchair(192,82,'#8a5a40',pi/2)
 prop(12,148,22,96,'#594132','Bookcase')
 desk(166,196,'Executive desk','S',1);chair(188,180,'#6a4636',pi);chair(234,180,'#6a4636',pi)
 cabinet(282,18,'W');plant(X+300,Y+270)
 // UPS and pantry: generator + breaker panel + microwave counter + fridge + cafe bistro corner.
 genPad(345,40);prop(418,24,34,70,'#424d54','Breaker panel')
 prop(330,154,28,112,'#7a6b58','Pantry cupboard')
 {let [u,v]=at(422,150);drawOriented(u,v,28,34,'W',(ox,oy)=>drawFridge(ox,oy,34,28,'#c9cdc6'));furnitureRect(u,v,28,34);searchable(u,v,28,34,'Fridge','#c9cdc6')}
 area(X+372,Y+202,78,66,'#4a3c30',10);dot(X+410,Y+235,14,'#5d4736');dot(X+410,Y+235,11,'#785e49');furnitureRect(X+396,Y+221,28,28)
 stampProp(chairSprite('#5c3d34','stool'),X+388,Y+235,0);stampProp(chairSprite('#5c3d34','stool'),X+432,Y+235,0)
 // Waiting area: paired armchairs oriented toward the central round rug & table, plus side tables & plants.
 ctx.save();ctx.globalAlpha=.7;for(let r of [62,54])dot(X+627,Y+187,r,r>60?'#4b2d2a':'#6b3b33');ctx.restore()
 for(let i=0;i<12;i++)rot(X+627,Y+187,i*pi/6,()=>box(22,-3,26,6,'#b7934f66'))
 dot(X+627,Y+187,16,'#3a2a1f');dot(X+627,Y+187,12,'#6a4c35');furnitureRect(X+611,Y+171,32,32)
 for(let [x,y] of [[540,40],[580,40],[680,40],[720,40]])armchair(x,y,'#b79a3e',0)
 for(let y of [135,195])armchair(502,y,'#a88b3a',-pi/2)
 prop(534,154,22,44,'#594534')
 for(let y of [52,116,220,280,350])armchair(834,y,'#a88b3a',pi/2)
 prop(820,162,24,30,'#594534','Magazine rack')
 plant(X+488,Y+36);plant(X+842,Y+36)
 // Dressing room and toilets: West lockers & changing bench; enclosed West-wall toilet stalls clear of doorway.
 cabinet(16,440,'E');prop(72,400,20,76,'#74543c')
 {let [u,v]=at(162,380);drawLockerRow(u,v,5,22,26,'#5d6870','W');furnitureRect(u,v,26,110);searchable(u,v,26,110,'Lockers','#5d6870')}
 for(let k=0;k<3;k++){
  let ty=560+k*46
  box(X+14,Y+ty,52,3,'#6d767a');box(X+14,Y+ty+42,52,3,'#6d767a');box(X+63,Y+ty,3,34,'#6d767a')
  furnitureRect(X+16,Y+ty+4,30,28);stampProp(toiletSprite(),X+32,Y+ty+22,0)
 }
 prop(20,712,110,24,'#c9cdc6','Sink counter')
 for(let k=0;k<3;k++){pixPanel(X+30+k*32,Y+716,18,14,'#52646c',{shadow:false,mat:'metal'});box(X+38+k*32,Y+730,2,6,'#d8e0de')}
 // Conference: long table with oriented chairs on both sides + head + documents + side cabinet.
 prop(262,420,62,132,'#5b4433')
 for(let k=0;k<3;k++){chair(340,442+k*44,'#2e363e',-pi/2);chair(246,442+k*44,'#2e363e',pi/2)}
 chair(293,404,'#2e363e',pi)
 for(let k=0;k<3;k++){box(X+274,Y+436+k*44,18,14,'#cfc5ad');box(X+298,Y+440+k*44,12,8,'#857258')}
 cabinet(334,360,'W')
 // Office B: desk, bookcase, visitor chair, cabinet & cooler.
 desk(385,430,'Desk','S',2);chair(431,412,'#3a424a',pi);cabinet(454,360,'W')
 prop(384,554,84,22,'#5d4635','Bookcase');stampProp(coolerSprite(),X+472,Y+560);furnitureRect(X+460,Y+548,24,24)
 // Server and safe rooms: racks, patch bench, generator & safe.
 for(let k=0;k<3;k++){let [u,v]=at(260+k*38,612);drawServerRack(u,v,32,26);furnitureRect(u,v,32,26);if(!k)searchable(u,v,32,26,'Server rack','#20272c')}
 prop(206,608,46,24,'#374046','Network bench')
 genPad(205,655)
 {let [u,v]=at(440,612);drawSafeProp(u,v,44,40);furnitureRect(u,v,44,40);searchable(u,v,44,40,'Office safe','#3d4246')}
 // Stairs.
 {let [u,v]=at(15,780);box(u,v,100,200,'#1e2226');for(let k=0;k<200;k+=12){box(u+4,v+k,92,9,'#555a5e');box(u+4,v+k,92,2,'#80868a')}box(u+45,v,10,200,'#2a2e32')}
 // Workstations: opposing cubicle pairs with copier & cooler.
 desk(272,782,'Desk','S',0);desk(388,782,'Desk','S',1)
 desk(272,916,'Desk','N',2);desk(388,916,'Desk','N',0)
 prop(222,844,32,32,'#8f9797','Copier');stampProp(coolerSprite(),X+470,Y+748);furnitureRect(X+458,Y+736,24,24)
 // B.M. office: executive rug, visitor chairs, desk & cabinet.
 area(X+532,Y+864,136,104,'#343e4c',16)
 desk(560,900,'Desk','S',0);chair(584,884,'#6a4636',pi);chair(628,884,'#6a4636',pi)
 cabinet(655,845,'W');genPad(505,945);plant(X+672,Y+976)
 // Lobby: curved teller counter bulging into the hall, tellers oriented radially toward their stations.
 {
  let cx=X+500,cy=Y+620,r=140
  ctx.lineCap='butt'
  for(let [lw,col] of [[30,'#05090d99'],[26,'#14100d'],[22,'#5e4632'],[6,'#c9c2b0']]){ctx.beginPath();ctx.arc(cx,cy+(lw===30?4:0),r,-1.05,1.05);ctx.lineWidth=lw;ctx.strokeStyle=col;ctx.stroke()}
  for(let a=-1.05;a<1.05;a+=.11){let u=cx+Math.cos(a)*r,v=cy+Math.sin(a)*r;furnitureRect(u-11,v-11,22,22)}
  for(let a of [-.7,-.23,.23,.7]){let u=cx+Math.cos(a)*(r-26),v=cy+Math.sin(a)*(r-26);register(u,v);searchable(u-14,v-12,28,24,'Teller drawer','#5e4632');chair(u-X-Math.cos(a)*22,v-Y-Math.sin(a)*22,'#2e363e',a+pi/2)}
 }
 // Lobby seating facing west + stanchion queue + customer writing counter
 for(let y of [520,600,680])armchair(710,y,'#a88b3a',pi/2)
 prop(746,562,32,84,'#5e4632','Deposit counter');box(X+752,Y+574,18,12,'#cfc5ad');box(X+752,Y+618,18,12,'#cfc5ad')
 for(let y of [550,600,650]){dot(X+662,Y+y,4,'#2b2218');dot(X+662,Y+y,2.8,'#c8a23a')}
 stroke(X+662,Y+550,X+662,Y+650,2,'#9c3232')
 {let [u,v]=at(960,790);pixPanel(u,v,46,28,'#3a4650',{shadow:true,cut:1,mat:'metal',seed:u+v});furnitureRect(u,v,46,28);searchable(u,v,46,28,'ATM','#3b4650');box(u+6,v+4,24,11,'#101c22');box(u+7,v+5,22,9,'#58c4b8');box(u+8,v+6,10,2,'#c2f5ee');box(u+33,v+5,8,10,'#1b232a');box(u+34,v+6,6,2,'#5ef08a');box(u+7,v+18,22,5,'#141b21');box(u+9,v+20,18,1,'#a8b4ba')}
 plant(X+520,Y+370);plant(X+1000,Y+700)
 ctx.save();ctx.globalAlpha=.32;for(let rr of [56,50,34]){ctx.beginPath();ctx.arc(X+850,Y+480,rr,0,pi*2);ctx.lineWidth=3;ctx.strokeStyle='#d8c58a';ctx.stroke()}
 label('B',X+850,Y+494,36,'#d8c58a','center','Impact');ctx.restore()
 label('BLACKWATER  SAVINGS',X+850,Y+560,13,'#c9b98a66','center')
 // Open-plan office: opposing facing desk pods + copier/cooler + properly oriented east-wall lounge armchairs.
 desk(970,380,'Desk','S',0);desk(1090,380,'Desk','S',2);desk(970,516,'Desk','N',1);desk(1090,516,'Desk','N',0)
 prop(900,446,32,32,'#8f9797','Copier');stampProp(coolerSprite(),X+902,Y+504);furnitureRect(X+890,Y+492,24,24)
 for(let y=260;y<=640;y+=60)armchair(1366,y,'#7c3b3b',pi/2)
 prop(1312,350,24,42,'#5d4635');prop(1312,530,24,42,'#5d4635')
 cabinet(1332,216,'S');cabinet(900,668,'N');cabinet(1358,660,'W')
 // Control room: security desk + CCTV monitors + server rack + locker + generator
 prop(1190,20,190,36,'#3c4248','Security desk')
 for(let k=0;k<3;k++){box(X+1198+k*60,Y+24,50,20,'#0f171d');box(X+1201+k*60,Y+27,44,14,k%2?'#2f6b72':'#2a5560')}
 for(let k=0;k<3;k++)chair(1220+k*60,70,'#2e363e',0)
 {let [su,sv]=at(1188,150);drawServerRack(su,sv,36,34);furnitureRect(su,sv,36,34)}
 genPad(1320,145)
 // Vault hall: bench, guard logbook stand & keypad beside the vault door.
 prop(1045,950,150,28,'#3d4247')
 prop(1044,764,74,28,'#464e55','Guard logbook');chair(1081,806,'#2e363e',0)
 {let [u,v]=at(1200,795);box(u,v,14,22,'#0b1014');box(u+2,v+2,10,12,'#3d474f');for(let k=0;k<6;k++)box(u+3+(k%3)*3,v+4+Math.floor(k/3)*4,2,2,'#cfd5d0')}
 // Vault: deposit box wall and the loot.
 for(let y=760;y<990;y+=10){box(X+1378,Y+y,14,8,'#8c8f86');box(X+1380,Y+y+3,4,2,'#2e3234')}
 furnitureRect(X+1376,Y+756,18,236)
 for(let [x,y,ww,hh,name] of [[1240,768,62,42,'Cash pallet'],[1308,768,62,42,'Cash pallet'],[1240,938,60,40,'Gold bars'],[1308,938,60,40,'Coin sacks'],[1310,848,54,50,'Deposit boxes']]){
  let [u,v]=at(x,y);pixPanel(u,v,ww,hh,'#594633',{shadow:true,mat:'wood',seed:u+v})
  for(let k=6;k<ww-4;k+=10)box(u+k,v+2,2,hh-4,'#2d2318')
  if(name==='Cash pallet'){
   for(let r=0;r<2;r++)for(let k=0;k<3;k++){let bx=u+5+k*18,by=v+5+r*17;pixPanel(bx,by,15,13,'#587a52',{shadow:false,mat:'stone',light:.24,dark:-.3,line:-.72});box(bx+5,by+1,5,11,'#d4c28e')}
  }else if(name==='Gold bars'){
   for(let r=0;r<2;r++)for(let k=0;k<3;k++){let bx=u+5+k*17,by=v+6+r*15;pixPanel(bx,by,14,11,'#cfa33c',{shadow:false,mat:'metal',light:.38,dark:-.34,line:-.72});box(bx+3,by+3,8,2,'#fff0a8')}
  }else if(name==='Coin sacks'){
   for(let [sx,sy] of [[16,13],[38,13],[22,27],[44,26]]){dot(u+sx,v+sy,9,'#221c15');dot(u+sx,v+sy,8,'#9c8862');dot(u+sx-1,v+sy-1,5,'#b8a378');dot(u+sx,v+sy,2.5,'#4a3a24');box(u+sx-2,v+sy-1,4,1,'#d4b252')}
  }else{
   for(let r=0;r<3;r++)for(let k=0;k<2;k++){pixPanel(u+5+k*23,v+5+r*14,20,11,'#626c72',{shadow:false,mat:'metal'});box(u+12+k*23,v+9+r*14,6,2,'#c7aa58')}
  }
  furnitureRect(u,v,ww,hh);searchable(u,v,ww,hh,name,'#4a3c2c');let f=furnitureLoot.at(-1);f.vaultLoot=true;B.loot.push(f)
 }
 // Lighting. The vault wing runs on its own backup supply.
 for(let [x,y] of [[160,150],[394,220],[630,180],[760,520],[620,700],[1100,300],[1100,600],[1290,100],[100,450],[100,650],[290,470],[433,470],[273,660],[350,860],[593,910],[860,910],[100,880],[250,323]]){lamp(X+x,Y+y,'#f3e3bd',150);lights.at(-1).bank=true}
 lamp(X+1120,Y+870,'#f0d9a8',140);lamp(X+1310,Y+870,'#f0d9a8',150)
 B.dark=[[9,9,305,285],[326,9,135,125],[326,146,135,148],[9,306,478,35],[473,9,388,338],[9,353,185,181],[9,546,185,208],[206,353,161,241],[379,353,108,241],[206,606,135,108],[353,606,134,108],[9,766,198,225],[219,726,268,265],[499,353,522,468],[499,833,188,158],[699,821,322,170],[873,9,294,732],[1179,206,212,535],[1179,9,212,185],[1021,600,6,147]]
  // Each dark room reaches 6 px into the walls around it so no lit seam shows between rooms.
  .map(([x,y,ww,hh])=>({x:X+x-6,y:Y+y-6,w:ww+12,h:hh+12,bankRoom:true}))
 collectBuildingCaseSpots(B,[[1215,742,190,260],[0,535,205,230],[0,765,130,235],[360,460,160,300]])
}
// The bank block: a service lane and loading dock behind the bank, a strip of buildings
// on the north side, a fenced transformer yard, and customer parking on the east side
// with its own driveway onto the street.
// Track the bank yard HV transformers and East grid state globally across runs.
const transformers=[]
let eastGridOut=false,eastGridBlackoutAt=-100
function transformerHit(x,y,dmg,blast=false){
 let hit=false
 for(let tr of transformers){
  if(tr.dead)continue
  if(x<tr.x-(blast?0:4)||x>tr.x+tr.w+(blast?0:4)||y<tr.y-(blast?0:4)||y>tr.y+tr.h+(blast?0:4))continue
  hit=true
  if(!blast){burst(x,y,'#65e9fa',7);playFX('clank',.55,{x,y},1.55)}
  tr.hp-=dmg
  if(tr.hp<=0&&!tr.dead){
   tr.dead=true
   let cx=tr.x+tr.w/2,cy=tr.y+tr.h/2
   explode({x:cx,y:cy,owner:p},135,95,true,false)
   burst(cx,cy,'#65e9fa',26);burst(cx,cy,'#ff9c3b',18)
   if(!eastGridOut&&transformers.filter(q=>q.dead).length>=2){
    eastGridOut=true;eastGridBlackoutAt=time
    for(let q of transformers)if(!q.dead){
     q.hp=0;q.dead=true
     let qx=q.x+q.w/2,qy=q.y+q.h/2
     explode({x:qx,y:qy,owner:p},125,85,true,false)
     burst(qx,qy,'#65e9fa',22);burst(qx,qy,'#ff9c3b',14)
    }
    playFX('subway',.65,null,.45);playFX('boom',.85,{x:10930,y:-1775},.6)
    say('EAST GRID POWER LOST')
   }
  }
  break
 }
 return hit
}
function drawTransformers(t){
 if(Math.abs(p.x-10930)>1200||Math.abs(p.y+1775)>800)return
 for(let tr of transformers){
  let {x,y,w,h}=tr
  if(!tr.dead){
   if(tr.hp<tr.maxHp&&rnd(1)<.09){
    let sx=x+8+rnd(w-16),sy=y+10+rnd(h-20)
    dot(sx,sy,2.5,'#8cf4ff');stroke(sx,sy,sx+rnd(16)-8,sy+rnd(16)-8,1.2,'#65e9fa')
   }
   continue
  }
  oval(x+w/2,y+h/2,44,48,'#06080b88',0,c)
  box(x-2,y-2,w+4,h+4,'#0d1013');box(x,y,w,h,'#1d2122')
  for(let k=4;k<w;k+=8)box(x+k,y+4,4,h-8,k%16?'#141819':'#28221e')
  box(x+12,y+22,w-24,h-36,'#090b0d')
  for(let j=0;j<3;j++){dot(x+18+j*17,y+38,7,'#5c3322');dot(x+18+j*17,y+38,3,'#241612')}
  for(let j=0;j<3;j++){dot(x+15+j*20,y+10,4,'#181b1d')}
  if(time-eastGridBlackoutAt<8&&rnd(1)<.08)dot(x+16+rnd(w-32),y+18+rnd(h-36),2,'#ffb558')
 }
}
function buildBankBlock(){
 transformers.length=0;eastGridOut=false;eastGridBlackoutAt=-100
 const asphalt=(x,y,w,h)=>{area(x,y,w,h,'#2b3136',48);let R=seeded(x+y);for(let k=0;k<w*h/900;k++)box(x+R()*w,y+R()*h,2+R()*6,1,R()<.5?'#1c2125aa':'#4a525855')}
 const walk=(x,y,w,h)=>area(x,y,w,h,'#4a5055',24)
 function fence(x,y,len,v,gaps=[],driveway=[]){
  let prev=0
  const post=(px,py,hazard=false)=>{
   box(px-4,py-3,10,10,'#04080c99')
   box(px-4,py-4,8,8,'#0e141a');box(px-3,py-3,6,6,'#5c6970');box(px-2,py-2,4,4,hazard?'#d8ae3c':'#c8d4dc')
  }
  for(let [a,b] of [...gaps,[len,len]]){
   if(a>prev){
    let u=v?x:x+prev,d=v?y+prev:y,L=a-prev
    furnitureRect(v?u-4:u,v?d:d-4,v?8:L,v?L:8)
    // High-contrast ground shadow + dark steel backing so chain-link fences pop against asphalt & concrete
    if(v){
     box(u-2,d+2,10,L,'#04080c88')
     box(u-4,d,8,L,'#0e141a');box(u-3,d,6,L,'#48545c');box(u-1,d,2,L,'#aab8c0')
     for(let k=3;k<L-2;k+=7){
      box(u-3,d+k,6,2,'#141c22');box(u-3,d+k+2,3,2,'#8da0aa');box(u,d+k+4,3,2,'#cbd8de')
      if(k%21===3){box(u+3,d+k,3,1,'#d4dee2');box(u-5,d+k+3,2,1,'#96a6b0')}
     }
    }else{
     box(u+2,d-2,L,10,'#04080c88')
     box(u,d-4,L,8,'#0e141a');box(u,d-3,L,6,'#48545c');box(u,d-1,L,2,'#aab8c0')
     for(let k=3;k<L-2;k+=7){
      box(u+k,d-3,2,6,'#141c22');box(u+k+2,d-3,2,3,'#8da0aa');box(u+k+4,d,2,3,'#cbd8de')
      if(k%21===3){box(u+k,d-5,1,2,'#d4dee2');box(u+k+3,d+3,1,2,'#96a6b0')}
     }
    }
    for(let k=0;k<=L-18;k+=44){
     let px=v?u:u+k,py=v?d+k:d
     post(px,py,false)
    }
    post(v?u:u+L,v?d+L:d,false)
   }
   if(a<len&&!driveway.some(([da,db])=>a>=da&&b<=db)){
    // Walk-through breach hole: torn folded wire flaps & knocked-down warning posts so gaps are obvious
    let hx=v?x:x+a,hy=v?y+a:y,ex=v?x:x+b,ey=v?y+b:y
    for(let [px,py,dir] of [[hx,hy,-1],[ex,ey,1]]){
     post(px,py,true)
     rot(px,py,dir*(v?0.45:-0.45),()=>{
      if(v)for(let j=0;j<10;j+=3){box(-4,dir*j,8,1,'#7d8d96');box(-2,dir*j+1,4,1,'#c6d2d8')}
      else for(let j=0;j<10;j+=3){box(dir*j,-4,1,8,'#7d8d96');box(dir*j+1,-2,1,4,'#c6d2d8')}
     })
    }
    for(let s=14;s<b-a-10;s+=16){
     let tx=v?x+(s%32?-6:4):x+a+s,ty=v?y+a+s:y+(s%32?-6:4)
     box(tx,ty,4,2,'#343e46');box(tx+1,ty,2,1,'#8f9da6')
    }
   }
   prev=b
  }
 }
 function bollard(x,y){dot(x+1,y+2,5,'#05090d88');dot(x,y,4,'#1a1f23');dot(x,y,3,'#c8a23a')}
 function bench(x,y,v=false){let w=v?14:46,h=v?46:14;box(x-1,y,w+3,h+4,'#05090d88');box(x,y,w,h,'#3a2c22');for(let k=2;k<(v?h:w);k+=6)v?box(x+1,y+k,w-2,3,'#7a5a3e'):box(x+k,y+1,3,h-2,'#7a5a3e');furnitureRect(x,y,w,h)}
 function planter(x,y,w,h){
  counter(x,y,w,h,'#5c5650');furnitureRect(x,y,w,h);box(x+3,y+3,w-6,h-6,'#1f1813')
  let spr=propSprite('bankplanter|'+w+'|'+h,w-4,h-4,(S,sw,sh)=>{
   let R=seeded(x*7+y*13)
   paintBushArea(S,1,1,sw-2,sh-2,R,FOL_PALS.box,1.0)
   for(let k=0;k<Math.round(w*h/190);k++){
    let fx=4+Math.floor(R()*Math.max(1,sw-8)),fy=4+Math.floor(R()*Math.max(1,sh-8))
    if(R()<.45){S.set(fx,fy,'#b89b52');S.set(fx+1,fy,'#7d5e29')}
   }
  },false)
  let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
  ctx.drawImage(spr,Math.round(x+1),Math.round(y+1))
  ctx.imageSmoothingEnabled=sm
 }
 function post(x,y,a){lights.push({x:x+Math.cos(a)*25,y:y+Math.sin(a)*25,baseX:x,baseY:y,post:true,col:'#ffd9a0',radius:163,a})}
 function building(pts,name,col='#c9b98a55'){
  roof(pts)
  let cx=pts.reduce((a,b)=>a+b[0],0)/pts.length,cy=pts.reduce((a,b)=>a+b[1],0)/pts.length
  for(let k=0;k<2;k++){box(cx-60+k*80,cy-40,38,30,'#0e1822');box(cx-58+k*80,cy-38,34,26,'#525d66');dot(cx-41+k*80,cy-25,9,'#192532')}
  if(name){box(cx-name.length*4-8,cy+12,name.length*8+16,20,'#0c131b');label(name,cx,cy+27,12,col,'center')}
 }
 // Ground: asphalt service lane and car park, pavement everywhere people walk.
 walk(9380,-1900,2220,1525)
 asphalt(9380,-1580,2220,110)
 // Connect the West exits cleanly into the adjacent avenues & Tailor lane.
 asphalt(9160,-2110,240,130)
 asphalt(9264,-1580,120,160)
 asphalt(10868,-1470,732,1095)
 asphalt(10995,-376,202,216)
 // Lane markings.
 for(let x=9420;x<11580;x+=60)box(x,-1527,30,3,'#c9b65c88')
 // North strip of buildings facing the service lane, spaced for four distinct South maze exits.
 building([[9455,-1880],[10095,-1880],[10095,-1600],[9455,-1600]],'ARMORED TRANSPORT')
 for(let k=0;k<4;k++){let x=9482+k*155;box(x,-1606,120,12,'#1a1f23');for(let j=0;j<120;j+=8)box(x+j,-1605,6,10,'#5a646b');box(x,-1596,120,3,'#c8a23a99')}
 building([[10170,-1880],[10675,-1880],[10675,-1620],[10170,-1620]],'CITY RECORDS')
 for(let x of [10225,10550]){box(x,-1626,70,10,'#20272c');box(x+4,-1624,62,6,'#3f4a52')}
 building([[11185,-1880],[11510,-1880],[11510,-1630],[11185,-1630]],'PAWN & LOAN','#e0a05a88')
 box(11245,-1636,195,8,'#1a1f23');for(let k=0;k<195;k+=10)box(11247+k,-1634,6,4,'#d8b067')
// Transformer yard: the street supply the bank generator stands in for.
area(10740,-1870,380,240,'#3a3f42',20)
 for(let [x,y] of [[10785,-1820],[10905,-1820],[11025,-1820]]){
  rect(x,y,70,90);transformers.push({x,y,w:70,h:90,hp:90,maxHp:90,dead:false})
  box(x-3,y-2,76,98,'#05090d88');box(x,y,70,90,'#4e5a52');for(let k=4;k<70;k+=8)box(x+k,y+4,4,82,'#36403a')
  for(let j=0;j<3;j++){dot(x+15+j*20,y+10,5,'#c9cbc0');dot(x+15+j*20,y+10,2,'#5a5f60')}
 }
 for(let k=0;k<3;k++)box(10775+k*120,-1700,1,60,'#111')
 label('DANGER  HIGH VOLTAGE',10930,-1650,11,'#e3b23c','center')
 fence(10740,-1870,380,false);fence(10740,-1870,240,true,[[90,155]]);fence(11120,-1870,240,true,[[85,150]]);fence(10740,-1630,380,false,[[160,230]],[[160,230]])
 // Loading dock behind the vault wing: parked armoured van and lootable dock bins.
 area(10560,-1474,260,34,'#545a5e',12);for(let k=0;k<260;k+=26)box(10560+k,-1474,13,4,'#c8a23a88')
 car(10680,-1525,false,'#55605a')
 for(let x of [9565,9605,10385])placeTrashBin(x,-1452,0)
 // Customer car park: three bay columns, a central aisle to the driveway.
 for(let [cx,face] of [[10960,1],[11172,-1],[11276,1],[11520,-1]]){
  for(let y=-1440;y<=-560;y+=60){
   box(cx-55,y,110,2,'#cfcab599')
   let R=seeded(cx*7+y*3)
   if(R()<.45){
    car(cx+face*2,y+30,false,['#995053','#bb903f','#576f81','#69807b','#7d7a72'][Math.floor(R()*5)])
    // Mix of backed-in and pulled-in cars: flip ~half 180 degrees relative to their bay aisle.
    if((face<0)===(R()<.5))cars.at(-1).turn0=pi
   }
  }
  box(cx-55,-500,110,2,'#cfcab599')
 }
 for(let y of [-1420,-1080,-740])for(let x of [11065,11385]){box(x-30,y,60,3,'#e9e4d1aa');poly([[x,y-12],[x+10,y-4],[x-10,y-4]],'#e9e4d1aa')}
 for(let [x,y] of [[11065,-1300],[11065,-900],[11065,-560],[11385,-1200],[11385,-935],[10900,-1520],[10100,-1520],[9700,-1520]]){dot(x,y,6,'#1a1f23');post(x,y,y<-1500?pi/2:0)}
 // Fences: high-visibility perimeter fencing with walk-through breach holes around parking & evac approach.
 fence(10868,-1470,1000,true,[[160,230],[430,520],[720,790],[900,970]],[[430,520],[900,970]])
 fence(11592,-1470,1090,true)
 fence(10868,-470,127,false,[[40,105]]);fence(11197,-470,403,false,[[110,185],[295,365]])
 // Security booth and barrier arm at the driveway.
 rect(11205,-460,46,42);box(11200,-462,56,50,'#05090d88');box(11205,-460,46,42,'#2b3236');box(11208,-457,40,36,'#7c8a92');box(11210,-455,36,14,'#2b4f5e');box(11208,-424,40,3,'#c8a23a')
 box(11030,-430,170,5,'#d9d4c4');for(let k=0;k<170;k+=20)box(11030+k,-430,10,5,'#b52b25');dot(11200,-428,6,'#1a1f23')
 // Bank forecourt: planters, benches, trash bins, bollards and two flagpoles.
 for(let x of [9480,9800,10500,10760])planter(x,-352,80,30)
 bench(9620,-346);bench(10600,-346)
 placeTrashBin(9686,-340,-pi/2);placeTrashBin(10666,-340,-pi/2)
 for(let x=10140;x<=10440;x+=30)if(x<10190||x>10390)bollard(x,-385)
 for(let x of [10200,10380]){dot(x,-410,5,'#1a1f23');dot(x,-410,3,'#c9cbc0')}
 // West alley between the houses and the bank.
 for(let y=-1430;y<-480;y+=140){counter(9386,y,30,40,'#4a3a2e');furnitureRect(9386,y,30,40)}
}
// North-east district around the bank: a stepped West terrace with Westward exits, a maze
// of winding back-alleys and open courtyards north of the bank, and the ivy perimeter wall.
function flatRoof(x0,y0,x1,y1,tone,name,seed){
 roof([[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
 let R=seeded(seed||x0*3+y0),w=x1-x0,h=y1-y0
 box(x0,y0,w,h,'#070b10');box(x0+3,y0+3,w-6,h-6,tone);box(x0+3,y0+3,w-6,3,'#ffffff16');box(x0+3,y1-6,w-6,3,'#00000033')
 // Parapet, membrane seams and grime.
 box(x0+3,y0+3,w-6,1,'#8d969c55');for(let j=y0+20;j<y1-8;j+=26)box(x0+6,j,w-12,1,'#00000022')
 for(let k=0;k<w*h/2200;k++)box(x0+6+R()*(w-16),y0+6+R()*(h-16),2+R()*10,1,R()<.5?'#0000002a':'#ffffff0d')
 // Plant on the roof: ventilation, a skylight strip or a water tank.
 let n=Math.max(1,Math.floor(w*h/30000))
 for(let k=0;k<n;k++){
  let u=x0+20+R()*Math.max(1,w-70),v=y0+20+R()*Math.max(1,h-60),pick=R()
  if(pick<.4){box(u-2,v-2,40,30,'#05090d99');box(u,v,36,26,'#525d66');dot(u+18,v+13,9,'#192532');for(let j=0;j<4;j++)box(u+4,v+3+j*6,4,2,'#7b868c')}
  else if(pick<.7&&w>90){for(let j=0;j<4;j++){box(u+j*16,v,13,22,'#0e1822');box(u+j*16+2,v+2,9,18,'#2f4a5a');box(u+j*16+2,v+2,9,3,'#6d93a3')}}
  else{dot(u+16,v+16,17,'#05090d88');dot(u+14,v+14,16,'#3a3530');dot(u+14,v+14,12,'#57504a');dot(u+14,v+14,3,'#26221e')}
 }
 if(name){let wd=name.length*7+14;box(x0+w/2-wd/2,y1-26,wd,17,'#0c131b');label(name,x0+w/2,y1-13,11,'#c9b98a77','center')}
}
function shapedRoof(pts,tone,name,seed){
 roof(pts)
 let xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1])
 let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0,h=y1-y0
 let R=seeded(seed||x0*5+y0*3)
 ctx.save();poly(pts,'#070b10');ctx.clip()
 box(x0,y0,w,h,tone)
 for(let j=y0+18;j<y1-6;j+=26)box(x0,j,w,1,'#00000024')
 for(let i=x0+22;i<x1-6;i+=44)box(i,y0,1,h,'#ffffff08')
 for(let k=0;k<w*h/1900;k++)box(x0+8+R()*(w-16),y0+8+R()*(h-16),2+R()*11,1,R()<.5?'#0000002c':'#ffffff0e')
 ctx.restore()
 poly(pts,null,'#080c12',8);poly(pts,null,'#646e78',2)
 // Compute safe interior anchor inside polygon (centroid or widest span midpoint)
 let cx=(x0+x1)/2,cy=(y0+y1)/2
 for(let [px,py] of pts){cx=cx*.85+px*.15;cy=cy*.85+py*.15}
 let rx=Math.round(cx),ry=Math.round(cy)
 if(w>=130&&h>=120){
  box(rx-20,ry-36,40,30,'#05090d99');box(rx-18,ry-34,36,26,'#525d66');dot(rx,ry-21,9,'#192532')
  for(let j=0;j<4;j++)box(rx-14,ry-31+j*6,4,2,'#7b868c')
 }
 if(name){let wd=name.length*7+14;box(rx-wd/2,ry+2,wd,17,'#0c131b');label(name,rx,ry+15,11,'#c9b98a88','center')}
}
function buildNorthEast(){
 const asphalt=(x,y,w,h)=>{area(x,y,w,h,'#282e33',48);let R=seeded(x*7+y);for(let k=0;k<w*h/850;k++)box(x+R()*w,y+R()*h,2+R()*6,1,R()<.5?'#191e22aa':'#4a525855')}
 const drainGrate=(x,y)=>{box(x-12,y-8,24,16,'#111519');box(x-10,y-6,20,12,'#2a3238');for(let i=-8;i<=8;i+=4)box(x+i,y-5,2,10,'#0b0e12')}
 const crate=(x,y,w=28,h=24,col='#705a42')=>{furnitureRect(x,y,w,h);cargoCrate(x,y,w,h,col)}
 const wallLamp=(x,y,r=88)=>{lights.push({x,y,col:'#e8a85a',radius:r});box(x-2,y-2,5,4,'#181c20');box(x-1,y-1,3,2,'#ffc97a')}
 // Ground under the cramped north alleyway maze.
 asphalt(9380,-2560,2220,680)

 // Dense interlocking blocks forming narrow 45-62px corridors & dead-end pockets.
 shapedRoof([[9435,-2555],[9685,-2555],[9685,-2395],[9435,-2395]],'#2b333b','COLD STORAGE',9435)
 shapedRoof([[9735,-2555],[9955,-2555],[9955,-2340],[9735,-2340]],'#312f36',null,9735)
 shapedRoof([[10010,-2555],[10310,-2555],[10310,-2375],[10120,-2375],[10120,-2420],[10010,-2420]],'#2e3239',null,10010)
 // North bridge joining N4 and N5 to create a north dead-end pocket (x: 10725..10780)
 shapedRoof([[10365,-2555],[10975,-2555],[10975,-2295],[10780,-2295],[10780,-2485],[10725,-2485],[10725,-2375],[10365,-2375]],'#34302f','HARBOR TEXTILES',10365)
 // Depot 7 with a deep southern U-shaped dead-end pocket (11240..11340, -2440..-2340)
 shapedRoof([[11030,-2555],[11560,-2555],[11560,-2340],[11340,-2340],[11340,-2440],[11240,-2440],[11240,-2340],[11030,-2340]],'#30353a','DEPOT 7',11030)

 // West & West-Center cramped labyrinth around the NW West Terrace Exit (-2110..-1980)
 shapedRoof([[9435,-2345],[9675,-2345],[9675,-2170],[9435,-2170]],'#2f3536',null,9435)
 shapedRoof([[9495,-2120],[9675,-2120],[9675,-1935],[9445,-1935],[9445,-1990],[9495,-1990]],'#2b3438',null,9495)
 shapedRoof([[9730,-2290],[9955,-2290],[9955,-2115],[9730,-2115]],'#333135',null,9730)
 shapedRoof([[10010,-2365],[10185,-2365],[10185,-2115],[10010,-2115]],'#2d353a',null,10010)
 shapedRoof([[9910,-2065],[10135,-2065],[10135,-1935],[9910,-1935]],'#2a3136',null,9910)

 // Center & East-Center tight maze blocks + U-shaped dead-end pocket inside M4
 shapedRoof([[10190,-2155],[10465,-2155],[10465,-2060],[10385,-2060],[10385,-2105],[10270,-2105],[10270,-2060],[10190,-2060]],'#312f36',null,10190)
 shapedRoof([[10185,-2010],[10540,-2010],[10540,-1935],[10185,-1935]],'#2c3340','LAUNDRY',10185)
 shapedRoof([[10520,-2325],[10725,-2325],[10725,-2135],[10520,-2135]],'#2f363c',null,10520)
 shapedRoof([[10595,-2085],[10885,-2085],[10885,-1935],[10595,-1935]],'#2a3238','MERIDIAN PRINT',10595)

 // East cramped corridor cluster leaving narrow alleys + 63px far-east ivy alley
 shapedRoof([[10940,-2245],[11215,-2245],[11215,-2095],[10940,-2095]],'#323034',null,10940)
 shapedRoof([[11270,-2290],[11515,-2290],[11515,-2110],[11270,-2110]],'#2d3438',null,11270)
 shapedRoof([[10940,-2040],[11195,-2040],[11195,-1935],[10940,-1935]],'#33302c',null,10940)
 shapedRoof([[11255,-2055],[11515,-2055],[11515,-1935],[11255,-1935]],'#2b3236','BODY SHOP',11255)

 // Tiny Enterable Building #1: 1-door brick shed tucked into the west-center maze
 {
  let bx=9735,by=-2060,bw=128,bh=126
  let shed={x:bx,y:by,w:bw,h:bh,name:'SHED',kind:4};blocks.push(shed)
  area(bx,by,bw,bh,'#3b3f44',18)
  wall(bx-9,by-9,bw+18,18);wall(bx-9,by,18,bh);wall(bx+bw-9,by,18,bh)
  partition(bx,by+bh,bw,false,Math.round(bw/2),true)
  crate(bx+14,by+14,28,24,'#6e5840');searchable(bx+14,by+14,28,24,'Crate','#6e5840')
  counter(bx+52,by+14,62,22,'#4d453d');furnitureRect(bx+52,by+14,62,22);searchable(bx+52,by+14,62,22,'Locker','#4d453d')
  lamp(bx+bw/2,by+bh/2,'#d89b55',78)
  cityDetail(shed)
 }
 // Tiny Enterable Building #2: 2-door cut-through corridor linking two separate central alleyways
 {
  let bx=10240,by=-2325,bw=225,bh=120
  let pass={x:bx,y:by,w:bw,h:bh,name:'PASSAGE',kind:4};blocks.push(pass)
  area(bx,by,bw,bh,'#3a3e44',18)
  wall(bx-9,by-9,bw+18,18);wall(bx-9,by+bh-9,bw+18,18)
  partition(bx,by,bh,true,Math.round(bh/2),true);partition(bx+bw,by,bh,true,Math.round(bh/2),true)
  counter(bx+26,by+14,72,22,'#544a40');furnitureRect(bx+26,by+14,72,22);searchable(bx+26,by+14,72,22,'Shelf','#544a40')
  crate(bx+142,by+14,28,24,'#67533c');searchable(bx+142,by+14,28,24,'Crate','#67533c')
  lamp(bx+bw/2,by+bh/2,'#d89b55',85)
  cityDetail(pass)
 }

 // Alley grates, small corner crates & dim security sconces (puddles placed by layoutWater via placeWater)
 for(let [x,y] of [[9415,-2045],[9982,-2200],[10565,-2110],[10912,-2160],[11242,-2190],[9420,-1660]])drainGrate(x,y)
 for(let [x,y,w,h,col] of [[9696,-2440,24,20,'#6e5840'],[10738,-2440,24,20,'#596548'],[11275,-2425,26,22,'#725c42'],[10315,-2095,24,20,'#5b5c62'],[9450,-2155,22,20,'#6a5640']])crate(x,y,w,h,col)
 for(let [x,y] of [[9445,-2145],[9690,-2095],[9982,-2295],[10212,-2265],[10492,-2265],[10912,-2265],[11242,-2170],[9440,-1570],[11505,-1885]])wallLamp(x,y)
 // Lootable alley trash bins tucked into dead ends, tight turns & side lanes
 for(let [x,y,t] of [[9710,-2520,pi/2],[10752,-2470,pi/2],[11290,-2405,0],[10328,-2075,0],[9405,-2460,pi/2],[9405,-2260,pi/2],[9405,-1800,pi/2],[9455,-1965,0],[9702,-2200,pi/2],[9885,-1965,pi/2],[10155,-2260,pi/2],[10492,-2175,pi/2],[10665,-2110,0],[10912,-2200,pi/2],[11085,-2270,0],[11242,-2000,pi/2],[11544,-2200,-pi/2],[11544,-1760,-pi/2],[9412,-1240,pi/2],[9412,-760,pi/2]])placeTrashBin(x,y,t)
 // Maze rats nesting along dead ends, grates & tight alleys
 if(typeof rats!=='undefined')for(let [rx,ry,u,v] of [[9405,-2055,1,0],[9710,-2490,0,1],[9982,-2340,0,1],[10212,-2210,0,-1],[10492,-2310,0,1],[10752,-2450,0,1],[11290,-2395,0,1],[11544,-2040,0,1],[9420,-1525,-1,0]])rats.push({x:rx,y:ry,u,v,start:-100})
 function planterBush(u,v,ww,hh){
  pixPanel(u,v,ww,hh,'#5c5650',{shadow:true,mat:'stone',seed:u+v});furnitureRect(u,v,ww,hh)
  box(u+3,v+3,ww-6,hh-6,'#191410')
  let vtag=(Math.abs(Math.round(u))%3)
  let spr=propSprite('bush|'+ww+'|'+hh+'|'+vtag,ww+2,hh+2,(S,sw,sh)=>{
   let R=seeded(u*7+v*13)
   paintBushArea(S,2,2,sw-4,sh-4,R,vtag===0?FOL_PALS.oak:vtag===1?FOL_PALS.box:FOL_PALS.moss,1.1)
  },false)
  let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
  ctx.drawImage(spr,Math.round(u-2),Math.round(v-2))
  ctx.imageSmoothingEnabled=sm
 }
 // West terrace: three stretches leaving two clear West exits (-2110..-1980 and -1560..-1420).
 for(let cuts of [[-2492,-2290,-2110],[-1980,-1770,-1560],[-1420,-1220,-1020,-800,-580,-375]]){
  for(let j=0;j<cuts.length-1;j++){
   let a=cuts[j],b=cuts[j+1],tone=['#2c2a30','#30333a','#2a2f35','#33302f'][j%4]
   flatRoof(9298,a,9381,b,tone,null,j*97+Math.abs(a))
   box(9298,a,83,4,'#14181c')
   if(j>0){box(9330,a-6,20,12,'#3d342e');box(9333,a-4,6,8,'#120f0e');box(9341,a-4,6,8,'#120f0e')}
  }
 }
 // Forecourt in front of the bank, open all the way to the street.
 area(9380,-376,2220,216,'#4a5055',24)
 for(let x=9400;x<11590;x+=180)if(!(x>10140&&x<10400)&&!(x>10950&&x<11210))planterBush(x,-300,46,22)
 // East edge of the map: a high old perimeter wall, softened with creeping ivy.
 wall(11578,-2560,22,2400)
 let R=seeded(1157)
 for(let y=-2550;y<-170;y+=8){
  if(R()<.58){
   let len=5+Math.floor(R()*11),vy=y
   for(let s=0;s<len;s++){
    let wx=11579-Math.round(s*.55+Math.sin(y*.1+s)*1.5),wy=vy+Math.round((s%3===0?1:0)*(R()<.5?1:-1))
    box(wx-1,wy-1,3,3,'#0d170f');box(wx,wy,2,2,s%2?'#2c4829':'#3d6134')
    if(s%3===1)box(wx,wy,1,1,'#5f8748')
   }
  }
 }
}
citySteps.push(()=>{
buildNorthEast()
buildBankBlock()
buildBank()
})


