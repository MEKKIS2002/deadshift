// The safehouse: a barricaded freight warehouse at the edge of Blackwater.
// A separate map with its own collision raster. Local coordinates 0..SW × 0..SH
// are placed at BX,BY in world space, far from every city object.
const BX=50000,BY=50000,SW=1900,SH=1300
const WH={x:250,y:220,w:1400,h:860} // warehouse outer walls
let baseArt=null,baseSpots=[],walkers=[],dummyPops=[],basePrompt=null,baseNote=null
const baseRects=[]
function bwall(x,y,w,h){baseRects.push({x,y,w,h})}
function bfurn(x,y,w,h){baseRects.push({x,y,w,h,low:true})}
;(function layout(){
 let {x,y,w,h}=WH,t=24
 bwall(x,y,w,t);bwall(x,y+h-t,w,t);bwall(x,y,t,h);bwall(x+w-t,y,t,h)
 // East wing partition with two openings, and the wall between kennel and range.
 bwall(1180,244,16,136);bwall(1180,460,16,300);bwall(1180,840,16,216)
 bwall(1196,552,430,16)
 // Truck: cab, cargo box (the rear ramp at x 590..640 is walkable).
 bfurn(300,600,80,120);bfurn(380,588,210,144)
 // Bay clutter.
 bfurn(296,262,150,40);bfurn(540,268,52,52);bfurn(296,822,40,32);bfurn(512,996,56,40);bfurn(452,262,38,30)
 // Quartermaster cage and counter.
 bwall(700,244,8,186);bwall(1112,244,8,186);bfurn(708,428,404,22)
 // Camp: map table, burn barrel, cots.
 bfurn(740,640,140,78);bfurn(986,690,28,28);bfurn(690,830,90,30);bfurn(690,880,90,30)
 // Training desk, generator, notice board side table.
 bfurn(860,966,130,48);bfurn(1092,950,70,62);bfurn(658,980,40,50)
 // Kennel: dog bed, drone dock, robot stand, tool chest.
 bfurn(1260,300,90,60);bfurn(1420,286,70,60);bfurn(1530,400,70,90);bfurn(1560,270,50,34)
 // Range: firing bench (two gaps), lane dividers, backstop.
 bfurn(1252,600,14,110);bfurn(1252,750,14,120);bfurn(1252,910,14,120)
 bfurn(1330,728,250,6);bfurn(1330,888,250,6);bfurn(1596,580,30,460)
})()
function baseSpotList(){return [
 {x:618,y:660,r:62,label:'Deployment · board the truck',use:()=>truckPage()},
 {x:910,y:488,r:70,label:'Quartermaster · weapons, armor, supplies, companions',use:()=>quartermaster(0)},
 {x:925,y:935,r:60,label:'Skill tree · spend XP',use:()=>skillPage()},
 {x:1390,y:470,r:80,label:'Quartermaster · companions',use:()=>quartermaster(2)},
 {x:1222,y:640,r:56,label:'Range locker · try any weapon and attachment',use:()=>rangeLocker()},
 {x:720,y:1000,r:56,label:'Notice board · raid history',use:()=>noticeBoard()},
 {x:425,y:276,r:60,label:'Radio room · locked (coming soon)',use:()=>say('LOCKED · COMING SOON')},
 {x:1075,y:1020,r:56,label:'Infirmary · locked (coming soon)',use:()=>say('LOCKED · COMING SOON')},
 {x:1222,y:1010,r:56,label:'Reset targets',use:()=>{spawnDummies();say('TARGETS RESET')}}
].map(s=>({...s,x:s.x+BX,y:s.y+BY}))}

// ------------------------------------------------------------------ art
function paintBase(){
 let k=document.createElement('canvas');k.width=SW;k.height=SH
 let g=k.getContext('2d'),old=ctx;ctx=g
 let R=seeded(4711),r=n=>R()*n
 let O=(x,y,w,h,col,a=0)=>oval(x,y,w,h,col,a,g)
 // Outside: wet asphalt, curbs, a fence line, debris.
 box(0,0,SW,SH,'#161b20')
 for(let i=0;i<9000;i++)box(r(SW),r(SH),1+r(3),1+r(2),R()<.5?'#1d242a':'#10151a')
 for(let i=0;i<40;i++){let x=r(SW),y=r(SH);g.strokeStyle='#0a0d10';g.lineWidth=1;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++)g.lineTo(x+=r(40)-20,y+=r(40)-20);g.stroke()}
 for(let i=0;i<26;i++){let x=r(SW),y=r(SH);if(x>WH.x-20&&x<WH.x+WH.w+20&&y>WH.y-20&&y<WH.y+WH.h+20)continue;O(x,y,14+r(30),6+r(12),'#0b1a2a99',r(3));O(x-3,y-2,6+r(10),2,'#3d5a7055')}
 // Road markings to the south and an old loading lot to the north.
 for(let x=20;x<SW;x+=90)box(x,SH-70,44,5,'#9c8a4a66')
 for(let x=330;x<1600;x+=110){box(x,60,4,110,'#a8a59533')}
 // Chain-link fence with posts and razor wire.
 let fx0=60,fy0=40,fx1=SW-60,fy1=SH-40
 g.strokeStyle='#59646c66';g.lineWidth=1
 for(let x=fx0;x<fx1;x+=6){g.beginPath();g.moveTo(x,fy0);g.lineTo(x+6,fy0+6);g.stroke();g.beginPath();g.moveTo(x,fy1);g.lineTo(x+6,fy1-6);g.stroke()}
 for(let y=fy0;y<fy1;y+=6){g.beginPath();g.moveTo(fx0,y);g.lineTo(fx0+6,y+6);g.stroke();g.beginPath();g.moveTo(fx1,y);g.lineTo(fx1-6,y+6);g.stroke()}
 for(let x=fx0;x<=fx1;x+=120){box(x-3,fy0-3,6,9,'#2c3338');box(x-3,fy1-6,6,9,'#2c3338')}
 for(let y=fy0;y<=fy1;y+=120){box(fx0-3,y-3,9,6,'#2c3338');box(fx1-6,y-3,9,6,'#2c3338')}
 g.strokeStyle='#8a949966';for(let x=fx0;x<fx1;x+=10){g.beginPath();g.arc(x,fy0-6,5,0,pi*2);g.stroke()}
 // Burned-out car, shopping cart, trash bags, a toppled street lamp.
 rot(150,180,.35,()=>{box(-56,-26,112,52,'#14110f');box(-52,-22,104,44,'#2a2018');box(-30,-18,50,36,'#0c0a09');for(let j=0;j<20;j++)O(r(100)-50,r(40)-20,3+r(6),2+r(4),'#3d2a1d')})
 rot(1760,1150,-.4,()=>{box(-14,-10,28,20,'#5d6a70');for(let i=-12;i<14;i+=4)box(i,-10,1,20,'#2c3438');O(-16,8,3,3,'#111')})
 for(let [x,y] of [[200,1180],[226,1196],[1700,120],[1722,134],[1690,140]]){O(x,y,15,11,'#0c0f12');O(x-2,y-2,12,8,'#22282c');box(x-1,y-11,3,4,'#3a4246')}
 rot(1820,600,1.4,()=>{box(-80,-3,160,6,'#2b3237');box(70,-9,22,18,'#3b4348');box(74,-6,14,12,'#9fb3a8')})
 // Blood trail where something was dragged along the fence.
 for(let i=0;i<30;i++)O(100+i*14+r(6),1220+Math.sin(i*.5)*8,4+r(5),2+r(3),'#4a0f0f'+(['aa','88','66'][i%3]),r(3))
 // ---- warehouse shell: corrugated steel, rust, welded plates over every opening.
 let {x:wx,y:wy,w:ww,h:wh}=WH
 box(wx+6,wy+8,ww,wh,'#05080b')
 // Interior concrete floor.
 box(wx,wy,ww,wh,'#3e4447')
 for(let i=0;i<14000;i++)box(wx+r(ww),wy+r(wh),1+r(2),1,R()<.5?'#464d50':'#353b3e')
 for(let x=wx;x<wx+ww;x+=120)box(x,wy,1,wh,'#2b3033')
 for(let y=wy;y<wy+wh;y+=120)box(wx,y,ww,1,'#2b3033')
 for(let i=0;i<34;i++){let x=wx+40+r(ww-80),y=wy+40+r(wh-80);O(x,y,8+r(30),5+r(16),'#1d1f1d66',r(3));O(x+4,y+2,4+r(10),2+r(6),'#14161466',r(3))}
 // Tire tracks from the truck and a painted bay outline with hazard stripes.
 for(let s of [-1,1])for(let x=wx+30;x<640;x+=8)box(x,660+s*48+Math.sin(x*.05)*2,5,8,'#2a2d2e88')
 g.strokeStyle='#d7b84a';g.lineWidth=4;g.strokeRect(290,570,330,180)
 for(let y=258;y<1050;y+=28)poly([[636,y],[648,y],[648,y+14],[636,y+14]],'#d7b84a88'),poly([[636,y+14],[648,y+14],[648,y+28],[636,y+28]],'#1a1a1a88')
 // Walls: corrugated look.
 function steel(x,y,w,h){
  box(x,y,w,h,'#3d4a52');let v=h>w
  for(let k=0;k<(v?h:w);k+=6)box(v?x:x+k,v?y+k:y,v?w:3,v?3:h,'#4c5b64')
  for(let j=0;j<(v?h:w)/40;j++)O(v?x+w/2:x+r(w),v?y+r(h):y+h/2,3+r(8),2+r(5),'#7a3f1f66',r(3))
  box(x,y,w,2,'#6f818b');box(x,y+h-2,w,2,'#20292e')
 }
 steel(wx,wy,ww,24);steel(wx,wy+wh-24,ww,24);steel(wx,wy,24,wh);steel(wx+ww-24,wy,24,wh)
 // Welded plates: over windows on the long walls and the big roller door.
 function plate(x,y,w,h,txt){
  box(x-2,y-2,w+4,h+4,'#1a1f22');box(x,y,w,h,'#5c6468');box(x+2,y+2,w-4,h-4,'#6f787c')
  for(let k=0;k<5;k++)O(x+r(w),y+r(h),2+r(5),2+r(3),'#8a4a24aa',r(3))
  for(let [u,v] of [[4,4],[w-4,4],[4,h-4],[w-4,h-4],[w/2,4],[w/2,h-4]])dot(x+u,y+v,1.6,'#2a2f32'),dot(x+u-.5,y+v-.5,.8,'#a6b0b4')
  g.strokeStyle='#b0602a99';g.lineWidth=1.5;g.strokeRect(x-1,y-1,w+2,h+2)
  for(let k=0;k<3;k++)box(x+r(w),y+h,1,4+r(10),'#7a3a1c88')
  if(txt)label(txt,x+w/2,y+h/2+4,9,'#e8dcc0aa','center')
 }
 for(let x=330;x<1600;x+=150){plate(x,wy-6,78,34);plate(x,wy+wh-28,78,34)}
 for(let y=300;y<1040;y+=170)plate(wx+ww-28,y,34,70)
 // West roller door, sealed: hazard plates and a welded beam across.
 plate(wx-6,560,34,200);for(let y=566;y<756;y+=20)box(wx-4,y,30,8,'#c9a23f88');box(wx-10,650,44,12,'#2d3437');box(wx-10,652,44,3,'#77878f')
 // ---- truck bay
 // Box truck, cab to the west, rear open to the east with a ramp.
 box(306,606,80,120,'#05080a88');box(300,600,80,120,'#6e1f1f');box(304,604,72,112,'#8d2a27');box(306,618,24,84,'#1b2830');box(308,622,20,76,'#355466')
 for(let s of [-1,1])box(318,660+s*60-4,26,8,'#141414')
 box(386,594,210,144,'#05080a88');box(380,588,210,144,'#c9c6b8');box(384,592,202,136,'#dcd8c8')
 for(let x=392;x<586;x+=12)box(x,592,2,136,'#bdb9aa')
 label('NORTHLINE',485,664,17,'#2b4b6e','center');label('FREIGHT',485,680,10,'#2b4b6e','center')
 g.save();g.translate(470,710);g.rotate(-.08);pixText(g,'KEEP OUT',-34,0,15,'#d23a2a');g.restore()
 // Rear doors swung open, ramp with grip stripes, cargo floor visible.
 box(586,596,6,62,'#b7b3a3');rot(592,598,-1.25,()=>box(0,-3,60,6,'#c9c6b8'));rot(592,724,1.25,()=>box(0,-3,60,6,'#c9c6b8'))
 box(590,628,52,64,'#4a4e50');for(let x=594;x<640;x+=6)box(x,630,2,60,'#6b7073')
 box(560,600,26,120,'#6b4f33');for(let y=604;y<720;y+=9)box(560,y,26,1,'#4a3622')
 // Bay clutter: workbench, tire stack, jerry cans, oil drums, engine hoist, spare plates.
 pixPanel(296,262,150,40,'#5d4632',{shadow:true,mat:'wood',seed:296262})
 for(let j=0;j<7;j++){pixPanel(305+j*20,269,13,7,['#828a8f','#bd472e','#666d72'][j%3],{shadow:false,mat:'metal'})}
 pixPanel(306,283,30,11,'#262e34',{shadow:false,mat:'metal'});pixPanel(350,281,22,14,'#b8ac7d',{shadow:false,mat:'stone'})
 for(let j=0;j<4;j++)stampProp(tireSprite(),566,294-j*3)
 for(let j=0;j<3;j++){pixPanel(298+j*12,824,11,28,'#9c2f24',{shadow:true,mat:'metal',seed:298+j});box(300+j*12,822,6,3,'#262b30');box(301+j*12,822,4,1,'#7a8288')}
 for(let [x,y,col] of [[520,1006,'#315268'],[548,1016,'#6e3434'],[528,1030,'#565834']])stampProp(drumSprite(col),x,y)
 pixPanel(452,262,38,30,'#c9a62c',{shadow:true,mat:'metal',seed:452262});label('!',471,283,14,'#1a1a1a','center')
 for(let j=0;j<4;j++)rot(300+j*9,1000,.08,()=>{box(0,-40,7,80,'#5c6468');box(1,-38,5,76,'#6f787c')})
 // Oil stain under the truck and an old blood smear at the sealed door.
 O(430,670,70,34,'#0d0f0e88');O(300,560,22,10,'#4a0f0f88',.4);for(let j=0;j<9;j++)O(282+j*5,520+j*9,5,3,'#4a0f0faa',1)
 // ---- central hall: quartermaster cage, camp, training desk, generator.
 g.strokeStyle='#8a969c88';g.lineWidth=1
 for(let x=700;x<1120;x+=8){g.beginPath();g.moveTo(x,244);g.lineTo(x+8,252);g.stroke()}
 for(let y=244;y<430;y+=8){g.beginPath();g.moveTo(700,y);g.lineTo(708,y+8);g.stroke();g.beginPath();g.moveTo(1112,y);g.lineTo(1120,y+8);g.stroke()}
 box(700,244,8,186,'#3a464d');box(1112,244,8,186,'#3a464d')
 // Shelves of ammo cans, med supplies, canned food.
 for(let s=0;s<3;s++){let y=258+s*52;pixPanel(716,y,384,30,'#4e3c29',{shadow:true,mat:'wood',seed:716+s})
  for(let j=0;j<22;j++){let sc=['#4f5d3a','#a33a2a','#c9b07a','#3a5a6a','#d8d2c0'][(j*7+s*3)%5];pixPanel(722+j*17,y+5,13,19,sc,{shadow:false,mat:'metal',light:.24,dark:-.3,line:-.72})}}
 pixPanel(708,428,404,22,'#6b5136',{shadow:true,mat:'wood',seed:708428})
 box(860,432,60,14,'#1e2528');box(862,433,56,12,'#84a870');label('$',890,444,10,'#12230f','center')
 box(760,396,150,28,'#101414');box(762,398,146,24,'#1d2a25');label('QUARTERMASTER',835,416,12,'#dff0c0','center')
 // Child's drawing taped to the cage.
 box(1040,406,30,22,'#efe7d2');O(1050,416,4,4,'#d23a2a');box(1058,412,2,10,'#3b6bb2');box(1046,424,20,2,'#3b9b4b')
 // Camp around the burn barrel.
 for(let [x,y,a,col] of [[960,780,.2,'#3d5a7a'],[1060,760,-.3,'#6a4a2a'],[1080,640,.5,'#4a6a3a'],[940,620,-.6,'#7a3a3a']])rot(x,y,a,()=>{box(-34,-13,68,26,'#0b0e10');box(-32,-11,64,22,col);box(-32,-11,16,22,'#d8cfb8');for(let i=-12;i<30;i+=7)box(i,-11,1,22,'#00000033')})
 O(1000,704,18,18,'#0a0a0a');O(1000,704,14,14,'#5a4a3a');O(1000,704,10,10,'#1a0f08')
 // Map table with the city map, red string and pins.
 pixPanel(740,640,140,78,'#543d29',{shadow:true,cut:1,mat:'wood',seed:740640})
 pixPanel(745,645,130,68,'#d4caa8',{shadow:false,mat:'stone',light:.18,dark:-.22,line:-.65})
 for(let i=0;i<14;i++)box(748+r(124),648+r(62),2+r(26),1,'#8a8a7a')
 for(let i=0;i<6;i++)box(748+r(120),648+r(60),10+r(20),6+r(10),'#b5ad8e')
 g.strokeStyle='#c23a2a';g.lineWidth=1;g.beginPath();g.moveTo(752,700);g.lineTo(790,660);g.lineTo(840,690);g.lineTo(868,652);g.stroke()
 for(let [x,y] of [[752,700],[790,660],[840,690],[868,652]])dot(x,y,2,'#e04030')
 label('EVAC W',754,712,6,'#7a1a1a');label('EVAC E',846,662,6,'#7a1a1a')
 O(870,710,5,5,'#181c20');O(870,710,4,4,'#d8d0bc');O(870,710,2.5,2.5,'#4a2c1c') // coffee
 // Cots.
 for(let y of [830,880]){
  pixPanel(690,y,90,30,'#3b4438',{shadow:true,mat:'metal',seed:690+y})
  pixPanel(693,y+3,84,24,'#55654a',{shadow:false,cut:1,mat:'fabric',seed:y})
  pixPanel(695,y+5,18,20,'#c4bc9e',{shadow:false,cut:1,mat:'fabric',light:.26,dark:-.26,line:-.65})
 }
 // Training desk: notebook, chalkboard with the skill tree sketch, a heavy bag.
 pixPanel(860,966,130,48,'#684e34',{shadow:true,mat:'wood',seed:860966})
 pixPanel(880,975,42,30,'#e8e0ca',{shadow:false,mat:'stone',light:.18,dark:-.2,line:-.62});box(900,976,1,28,'#8e8674')
 for(let i=0;i<6;i++){box(884,980+i*4,14,1,'#6a6a7a');box(904,980+i*4,12,1,'#6a6a7a')}
 pixPanel(850,1034,160,20,'#213128',{shadow:true,mat:'metal'});for(let i=0;i<4;i++){dot(870+i*36,1044,3,'#dfe8d8');if(i)box(838+i*36,1043,30,1,'#dfe8d866')}
 O(1030,900,14,14,'#0a0a0a');O(1030,900,12,12,'#7a2a22');O(1030,898,6,6,'#9a3a2a')
 // Generator with cables snaking to the bulbs.
 pixPanel(1092,950,70,62,'#b8942e',{shadow:true,cut:1,mat:'metal',seed:1092})
 box(1099,957,56,24,'#1a2024');for(let i=0;i<6;i++){box(1102+i*9,959,5,20,'#464e54');box(1102+i*9,959,5,2,'#7a848c')}
 label('5KW',1127,1002,9,'#23282b','center')
 g.strokeStyle='#111';g.lineWidth=3;g.beginPath();g.moveTo(1094,980);g.bezierCurveTo(1000,1010,900,880,760,760);g.stroke()
 g.beginPath();g.moveTo(1127,950);g.bezierCurveTo(1150,800,1150,620,1180,470);g.stroke()
 // Notice board corner: tally marks, list of names, a calendar.
 pixPanel(658,980,40,50,'#755638',{shadow:true,mat:'wood',seed:658980})
 g.save()
 for(let i=0;i<9;i++){for(let j=0;j<4;j++)box(300+i*26+j*4,1018,2,14,'#d8d0b8aa');g.strokeStyle='#d8d0b8aa';g.lineWidth=2;g.beginPath();g.moveTo(298+i*26,1030);g.lineTo(316+i*26,1020);g.stroke()}
 pixText(g,'DAY 47',300,1012,13,'#d8d0b8cc');g.restore()
 g.save();g.translate(720,1046)
 ;['MARA','JONAS  x','EVIE','TOR  x','SAM'].forEach((n,i)=>pixText(g,n,-30+i*30,0,11,'#e8e0c8aa'));g.restore()
 // Spray paint on the hall floor near the truck: a warning from someone who left.
 g.save();g.translate(800,560);g.rotate(-.05);pixText(g,'THEY HEAR ENGINES',-120,0,30,'#b8322a55');g.restore()
 // Locked doors: radio room (north wall of the bay) and infirmary (south wall).
 function locked(x,y,w,h,name){
  box(x,y,w,h,'#2a3236');box(x+3,y+3,w-6,h-6,'#46535a');box(x+w/2-8,y+h/2-6,16,12,'#c9a23f');dot(x+w/2,y+h/2-8,4,'#c9a23f')
  for(let i=0;i<w;i+=6)box(x+i,y+h/2-1,4,2,'#7a7f82')
  label(name,x+w/2,y+(y<500?h+14:-6),10,'#e6dcc0','center');label('COMING SOON',x+w/2,y+(y<500?h+26:-18),8,'#c9a23f','center')
 }
 locked(400,236,50,20,'RADIO ROOM');locked(1050,1048,50,20,'INFIRMARY')
 // ---- east wing walls
 function inner(x,y,w,h){box(x,y,w,h,'#2a3338');box(x,y,w,2,'#56656e');box(x,y+h-2,w,2,'#151b1f')}
 inner(1180,244,16,136);inner(1180,460,16,300);inner(1180,840,16,216);inner(1196,552,430,16)
 // Kennel: dog bed, bowl, drone dock, robot stand, tool chest, name plates.
 box(1196,568,430,488,'#353b3e')
 box(1260,300,90,60,'#3a2a20');O(1305,330,40,24,'#7a5a3a');O(1305,330,30,16,'#9a7a4a');O(1360,360,8,8,'#555');O(1360,360,6,6,'#3a6a8a')
 label('SCOUT',1305,296,9,'#ffc378','center')
 box(1420,286,70,60,'#1c2226');O(1455,316,26,26,'#2a3a44');g.strokeStyle='#74dfd5';g.lineWidth=2;g.beginPath();g.arc(1455,316,22,0,pi*2);g.stroke();label('H',1455,321,13,'#74dfd5','center');label('KITE',1455,282,9,'#74dfd5','center')
 box(1530,400,70,90,'#1c2226');box(1536,406,58,78,'#2e3a44');box(1546,420,38,30,'#7f97b0');dot(1556,432,3,'#adc7ff');dot(1574,432,3,'#adc7ff');label('AXLE',1565,396,9,'#adc7ff','center')
 pixPanel(1560,270,50,34,'#8c342a',{shadow:true,mat:'metal',seed:1560});box(1564,274,42,5,'#b8483c');box(1570,282,30,2,'#d4dad6');box(1570,290,30,2,'#d4dad6')
 for(let i=0;i<8;i++)O(1230+r(340),470+r(60),3,2,'#6a5a3a88',r(3)) // paw prints
 // ---- range: darker lane floor, distance marks, backstop, sandbags.
 box(1196,568,430,488,'#2e3335');for(let x=1300;x<1600;x+=60){box(x,572,2,480,'#4a4f5266');label(Math.round((x-1260)/23)+'m',x+4,584,8,'#c9c0a088')}
 box(1596,580,30,460,'#5d5440');for(let y=584;y<1036;y+=14)O(1611,y,13,7,y%28?'#7a6c4e':'#6a5e44')
 box(1252,600,14,110,'#4d3b28');box(1252,750,14,120,'#4d3b28');box(1252,910,14,120,'#4d3b28')
 box(1330,728,250,6,'#c9a23f');box(1330,888,250,6,'#c9a23f')
 box(1200,600,46,70,'#1c2226');box(1204,604,38,62,'#3a4a52');label('LOCKER',1223,640,8,'#d8e8f0','center')
 for(let [x,y] of [[1556,650],[1556,810],[1556,970]]){box(x+8,y-4,8,8,'#2a2f32');g.strokeStyle='#8a949c';g.lineWidth=2;g.beginPath();g.moveTo(x+12,y);g.lineTo(x-2,y+3);g.stroke()}
 for(let i=0;i<60;i++)box(1580+r(16),590+r(440),2,1,'#c9a23f88') // spent brass in the backstop
 // ---- extra life: pallets, extinguishers, bottles, a guitar, footprints, the gate.
 for(let [x,y] of [[1120,800],[1120,860],[300,920]]){pixPanel(x,y,52,40,'#5e4832',{shadow:true,mat:'wood',seed:x+y});for(let i=0;i<5;i++)box(x+1,y+2+i*8,50,2,'#826544');cargoCrate(x+5,y+5,20,15,'#8e7858');cargoCrate(x+27,y+7,20,15,'#7d684a')}
 for(let [x,y] of [[290,470],[1170,580],[640,1040]]){box(x,y,8,16,'#a32222');box(x+2,y-3,4,4,'#222')}
 for(let i=0;i<9;i++){let x=930+r(150),y=600+r(200);rot(x,y,r(6),()=>{box(-5,-1.5,10,3,['#3a6a3a','#6a4a2a','#d8d0c0'][i%3]);box(5,-1,2,2,'#222')})}
 rot(800,790,.5,()=>{O(0,0,12,9,'#6b3d1f');O(0,0,6,5,'#1a0f08');box(10,-2,34,4,'#4a2a14');box(42,-3,6,6,'#2a1a0a')})
 for(let i=0;i<40;i++){let a=i*.32,x=900+Math.cos(a)*(120+i*3),y=760+Math.sin(a)*(70+i*2);rot(x,y,a+pi/2,()=>{O(0,0,3,5,'#2a2e3044')})}
 for(let i=0;i<14;i++)box(820+r(200),540+r(260),2,1,'#d8d0c099')
 // Hanging lamp shades over each light.
 for(let [x,y,rad,a,col] of baseLights)if(col){O(x+3,y+4,13,13,'#00000055');O(x,y,12,12,'#2b3236');O(x,y,9,9,'#4a565c');O(x,y,4,4,'#fff3cf')}
 // Companions at home: the dog asleep on its bed, the drone docked, the robot on its stand.
 O(1305,332,22,13,'#8a5a2a');O(1290,326,9,8,'#9a6a3a');O(1284,320,3,5,'#5a3a1a');O(1320,338,6,3,'#7a4a1a')
 rot(1455,316,.3,()=>{box(-14,-3,28,6,'#c9d4d8');box(-3,-14,6,28,'#c9d4d8');for(let [u,v] of [[-14,-14],[14,-14],[-14,14],[14,14]]){O(u,v,7,7,'#20282c');O(u,v,5,5,'#55656c')}O(0,0,6,6,'#2f3b40');dot(0,0,2,'#74dfd5')})
 box(1546,456,38,22,'#d79a3a');box(1548,458,34,6,'#f0b85a');for(let u of [1548,1560,1572])O(u+4,480,5,5,'#111')
 // Gate in the fence (west) with a chain, and tire tracks out to the sealed roller door.
 box(52,610,16,120,'#3a4248');for(let y=614;y<728;y+=8)box(54,y,12,2,'#6b767c');O(60,668,6,6,'#c9a23f');O(60,668,3,3,'#3a3a3a')
 for(let s of [-1,1])for(let x=70;x<WH.x;x+=8)box(x,660+s*48+Math.sin(x*.07)*3,5,8,'#0d1013aa')
 // Graffiti on the outside of the plates and a crude sign by the gate.
 pixText(g,'ALIVE INSIDE',1200,206,22,'#c23a2a88')
 g.save();g.translate(20,600);g.rotate(-pi/2);pixText(g,'KNOCK 3x',-60,0,16,'#e6dcc088');g.restore()
 // ---- baked light: night outside, warm bulbs inside, a cold tube over the range.
 let dark=document.createElement('canvas');dark.width=SW;dark.height=SH;let d=dark.getContext('2d')
 d.fillStyle='rgba(3,7,16,.66)';d.fillRect(0,0,SW,SH);d.clearRect(WH.x,WH.y,WH.w,WH.h);d.fillStyle='rgba(4,8,14,.5)';d.fillRect(WH.x,WH.y,WH.w,WH.h)
 d.globalCompositeOperation='destination-out'
 for(let [x,y,rad,a] of baseLights){let gr=d.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=gr;d.fillRect(x-rad,y-rad,rad*2,rad*2)}
 g.drawImage(dark,0,0)
 g.globalCompositeOperation='lighter'
 for(let [x,y,rad,a,col] of baseLights)if(col){let gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
 g.globalCompositeOperation='source-over'
 ctx=old;return k
}
const baseLights=[[460,420,230,.9,'#ff9a3a22'],[460,860,220,.85,'#ff9a3a1c'],[910,500,260,1,'#ffb35a26'],[1000,704,200,1,'#ff6a2a30'],[910,930,200,.9,'#ffb35a1e'],[1400,400,210,.9,'#ffb35a1c'],[1420,810,300,1,'#bfe6ff1a'],[1222,640,120,.8,null]]
// ------------------------------------------------------------------ enter / leave
function initBaseScene(){
 if(!maps.safehouse)maps.safehouse={OX:-BX,OY:-BY,X:SW,Y:SH,...rasterMap(SW,SH,[...baseRects].sort((a,b)=>!!b.low-!!a.low))}
 useMap('safehouse')
 baseArt??=paintBase()
 baseSpots=baseSpotList()
 Object.assign(p,{x:BX+905,y:BY+760,heading:-pi/2,zoom:1})
 z=[];shots=[];fx=[];wave=0;time=0;rest=0;left=0;hordeQueue=[];queue=[];lab.f5=true;lab.f0=true
 spawnDummies()
 walkers=Array.from({length:9},(_,i)=>{let m={x:0,y:0,h:50,k:i%5===3?1:0,flash:0,slow:0,rise:0,s:.18+rnd(.1),a:0,lap:i/9+rnd(.05),dir:i%3?1:-1,pause:0};let [wx,wy,wa]=walkerPath(m.lap);m.x=BX+wx;m.y=BY+wy;m.a=wa+(m.dir<0?pi:0);design(m);return m})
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
 for(let y of [650,810,970]){let m={x:BX+1556,y:BY+y,h:1e6,k:0,s:0,flash:0,slow:0,rise:0,a:pi,dummy:true,anchor:{x:BX+1556,y:BY+y}};design(m);z.push(m)}
}
// The perimeter the infected shuffle along, outside the plates.
function walkerPath(u){
 let x0=150,y0=130,x1=SW-150,y1=SH-130,w=x1-x0,h=y1-y0,L=2*(w+h),d=((u%1)+1)%1*L
 if(d<w)return [x0+d,y0,0];d-=w
 if(d<h)return [x1,y0+d,pi/2];d-=h
 if(d<w)return [x1-d,y1,pi];d-=w
 return [x0,y1-d,-pi/2]
}
function baseTick(dt){
 for(let m of walkers){
  if(m.pause>0){m.pause-=dt;m.stepTime=m.stepTime??time;continue}
  m.lap+=dt*m.s*.012*m.dir;m.stepTime=undefined
  let [x,y,a]=walkerPath(m.lap);m.x=BX+x+Math.sin(time*.4+m.lap*40)*14;m.y=BY+y+Math.cos(time*.33+m.lap*30)*10;m.a=a+(m.dir<0?pi:0)+Math.sin(time*1.3+m.lap*9)*.15
  if(rnd(1)<dt*.05){m.pause=1+rnd(3);m.stepTime=time
   // Some of them turn to the wall and scratch at the plates.
   if(rnd(1)<.5){m.a+=m.dir>0?pi/2:-pi/2;if(dist(m,p)<600)playFX('claws',.08,m,.8+rnd(.3))}}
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
 c.save()
 c.translate(Math.round((cameraX+(rnd(2)-1)*shake)*prefs.shake/100),Math.round(cameraY))
 box(0,0,960,540,'#05080b');c.translate(title?600:480-Math.round(lookX),270-(title?0:Math.round(lookY)));c.scale(1/view(),1/view());c.translate(-Math.round(p.x),-Math.round(p.y))
 c.drawImage(baseArt,BX,BY)
 // Outside: the infected walking the fence line, and rain everywhere but under the roof.
 for(let m of walkers){
  if(title){let [wx,wy,wa]=walkerPath(m.lap+t*m.s*.012*m.dir);m.x=BX+wx+Math.sin(t*.4+m.lap*40)*14;m.y=BY+wy+Math.cos(t*.33+m.lap*30)*10;m.a=wa+(m.dir<0?pi:0)+Math.sin(t*1.3+m.lap*9)*.15}
  if(Math.abs(m.x-p.x)<700&&Math.abs(m.y-p.y)<480){c.save();c.globalAlpha=.85;actor(m,false,t);c.restore()}
 }
 c.save();let out=new Path2D();out.rect(BX,BY,SW,SH);out.rect(BX+WH.x,BY+WH.y,WH.w,WH.h);c.clip(out,'evenodd')
 c.strokeStyle='#9fc4e655';c.lineWidth=1;c.beginPath()
 for(let i=0;i<260;i++){let a=rainSeeds[i],x=BX+((a[0]*SW+t*40*a[2])%SW),y=BY+((a[1]*SH+t*(500+300*a[2]))%SH);c.moveTo(x,y);c.lineTo(x-3,y+10+a[2]*8)}
 c.stroke();c.restore()
 // Skylight: cold moonlight on the floor with the shadows of rain running down the glass.
 c.save();c.globalAlpha=.16;box(BX+780,BY+560,180,120,'#9fc4e6');c.globalAlpha=.22;c.fillStyle='#0a1622'
 for(let i=0;i<22;i++){let a=rainSeeds[i+300],y=(a[1]*120+t*(30+30*a[2]))%120;c.fillRect(BX+780+a[0]*176,BY+560+y,2,6+a[3]*10)}
 for(let k=0;k<3;k++)c.fillRect(BX+780+k*60,BY+560,3,120);c.fillRect(BX+780,BY+618,180,3)
 c.restore()
 // Flickering bulbs and the fire.
 c.save();c.globalCompositeOperation='lighter'
 let fire=.7+.3*Math.sin(t*17)*Math.sin(t*5.3)
 glow(BX+1000,BY+704,60*fire,'#ff7a2a55');glow(BX+1000,BY+700,16,'#ffd08a99')
 for(let j=0;j<6;j++){let a=(t*1.4+j/6)%1;dot(BX+1000+Math.sin(j*2+t*3)*6*a,BY+700-a*26,2*(1-a),'#ffb050')}
 // Bulb cores, with the odd flicker.
 for(let [x,y,rad,a,col] of baseLights)if(col&&!(Math.sin(t*(7+x%5)+x*3)>.97)){glow(BX+x,BY+y,22,'#fff0c03a');dot(BX+x,BY+y,2.5,'#fff6dc')}
 c.restore()
 // Generator exhaust.
 for(let j=0;j<6;j++){let a=(t*.5+j/6)%1;c.save();c.globalAlpha=(1-a)*.25;oval(BX+1165+a*30,BY+960-a*40,6+a*16,5+a*12,'#8a8f92',0,c);c.restore()}
 // Range targets, the player, tracers and damage numbers.
 for(let m of z)if(m.dummy){
  c.save();c.strokeStyle='#9aa4aa';c.lineWidth=2;c.beginPath();c.moveTo(m.anchor.x+16,m.anchor.y);c.lineTo(m.x+6,m.y+2);c.stroke();c.restore()
  actor(m,false,t)
 }
 drawChips?.()
 actor(p,true,t)
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 for(let b of shots){
  if(b.i===4){c.restore();drawCanister(b);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';continue}
  c.strokeStyle='#ffdf99cc';c.lineWidth=1.6;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.v*.012,b.y-b.u*.012);c.stroke()
 }
 c.restore()
 for(let b of blasts)if(dist(b,p)<1050)fireball(b)
 for(let q of dummyPops){let a=(time-q.t)/.9;c.save();c.globalAlpha=1-a;label(q.n+'',q.x,q.y-a*30,14,'#ffe08a','center');c.restore()}
 if(basePrompt){let s=basePrompt;c.save();c.globalAlpha=.6+.4*Math.sin(t*5);c.strokeStyle='#f2b33d';c.lineWidth=2;c.beginPath();c.arc(s.x,s.y,16,0,pi*2);c.stroke();c.restore()}
 c.restore()
 // Vignette and HUD.
 let v=c.createRadialGradient(480,270,186,480,270,538);v.addColorStop(0,'transparent');v.addColorStop(1,'#030912d0');box(0,0,960,540,v)
 if(title)return
 box(14,14,260,46,'#0a1014cc');label('SAFEHOUSE',26,36,16,'#f2b33d');label('NORTHLINE FREIGHT · DAY 47',26,52,9,'#9fb0aa')
 box(686,14,260,46,'#0a1014cc');label(amount('coin',profile.coins),700,42,18,TONE.coin);label(amount('xp',profile.exp),820,42,18,TONE.xp)
 if(basePrompt){box(280,470,400,34,'#0a1014dd');label('[E]  '+basePrompt.label,480,492,12,'#f3f0dc','center')}
 if(p.gun!=null&&p.ammo[p.gun]!=null){label(guns[p.gun][0],940,500,13,'#f3f0dc','right');label(p.ammo[p.gun]+' / '+p.reserve[p.gun],940,522,16,'#f2b33d','right')}
 if(ttl>0){c.save();c.globalAlpha=Math.min(1,ttl*2);label(notice,480,110,22,'#f8f6e2','center');c.restore()}
 if(mode==='play'){
  hitCross?.()
  let i=p.gun
  if(i!=null&&p.ammo[i]!=null)for(let j=0;j<4;j++)rot(mouse.x,mouse.y,j*pi/2,()=>{let gap=4+Math.min(37,spread(i)*34)+p.kick*.88;box(gap,-2,8,4,'#111');box(gap+1,-1,6,2,p.ammo[i]?sights[prefs.reticle]:'#ff8066')})
 }
}
