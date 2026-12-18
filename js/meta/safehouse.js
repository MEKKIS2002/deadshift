// The safehouse: a barricaded freight storage warehouse converted into a livable refuge.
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
 // Large White Van: sculpted nose (x 294..394), main panel body (x 394..592); rear ramp (592..648) is walkable.
 bfurn(294,602,102,116);bfurn(394,594,198,132)
 // Storage house bays, pallet racks & workbench (west/north/south wings).
 bfurn(296,260,156,42);bfurn(530,264,70,56);bfurn(296,818,46,36);bfurn(490,992,94,46);bfurn(456,260,42,32)
 bfurn(296,380,44,132);bfurn(296,900,150,48)
 // Quartermaster cage and counter.
 bwall(700,244,8,186);bwall(1112,244,8,186);bfurn(708,428,404,22)
 // Livable quarters: map table, wood stove barrel, cots, armchair, side crate & makeshift kitchenette along east bulkhead.
 bfurn(740,640,140,78);bfurn(986,690,30,30);bfurn(686,826,92,32);bfurn(686,876,92,32)
 bfurn(684,744,44,42);bfurn(1132,520,44,180)
 // Training desk, generator, notice board side table.
 bfurn(860,966,130,48);bfurn(1092,950,70,62);bfurn(658,980,40,50)
 // Kennel: dog bed, drone dock, robot stand, tool chest.
 bfurn(1260,300,90,60);bfurn(1420,286,70,60);bfurn(1530,400,70,90);bfurn(1560,270,50,34)
 // Range: firing bench (two gaps), lane dividers, backstop.
 bfurn(1252,600,14,110);bfurn(1252,750,14,120);bfurn(1252,910,14,120)
 bfurn(1330,728,250,6);bfurn(1330,888,250,6);bfurn(1596,580,30,460)
})()
function baseSpotList(){return [
 {x:618,y:660,r:64,label:'Deployment · board the van',use:()=>truckPage()},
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
 // Exterior: weathered Blackwater asphalt slabs, tar cracks, reflective puddles, curbs & sandbag corners.
 box(0,0,SW,SH,'#171e25')
 for(let u=0;u<SW;u+=64)for(let v=0;v<SH;v+=64){
  box(u,v,63,63,wallHash(u,v)<.5?'#192129':'#151c23')
 }
 for(let i=0;i<9000;i++)box(r(SW),r(SH),1+r(2),1,R()<.5?'#222b3366':'#0c111688')
 for(let i=0;i<44;i++){let x=r(SW),y=r(SH);g.strokeStyle='#0a0f14aa';g.lineWidth=1;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++)g.lineTo(x+=r(40)-20,y+=r(40)-20);g.stroke()}
 for(let [px,py,rx,ry,ang] of [[155,440,38,16,.2],[140,860,46,18,-.15],[460,1170,52,20,.1],[1120,1185,48,18,-.22],[1745,420,26,38,.35],[1760,920,30,44,-.2],[1240,120,56,22,.08],[580,125,44,18,-.25]]){
  O(px,py,rx+4,ry+3,'#101d2877',ang,g);O(px,py,rx,ry,'#0a1723cc',ang,g)
  O(px-rx*.12,py-ry*.1,rx*.7,ry*.68,'#1b354688',ang,g)
  O(px-rx*.2,py-ry*.18,rx*.35,ry*.25,'#6da6c226',ang,g)
 }
 // Road markings & loading apron outside warehouse.
 for(let x=20;x<SW;x+=90)box(x,SH-70,44,5,'#8d805255')
 for(let x=330;x<1600;x+=110)box(x,60,4,110,'#91938833')
 // Chain-link fence with posts and razor wire coils.
 let fx0=60,fy0=40,fx1=SW-60,fy1=SH-40
 g.strokeStyle='#5c687066';g.lineWidth=1
 for(let x=fx0;x<fx1;x+=6){g.beginPath();g.moveTo(x,fy0);g.lineTo(x+6,fy0+6);g.stroke();g.beginPath();g.moveTo(x,fy1);g.lineTo(x+6,fy1-6);g.stroke()}
 for(let y=fy0;y<fy1;y+=6){g.beginPath();g.moveTo(fx0,y);g.lineTo(fx0+6,y+6);g.stroke();g.beginPath();g.moveTo(fx1,y);g.lineTo(fx1-6,y+6);g.stroke()}
 for(let x=fx0;x<=fx1;x+=120){box(x-3,fy0-3,6,9,'#2c3338');box(x-3,fy1-6,6,9,'#2c3338')}
 for(let y=fy0;y<=fy1;y+=120){box(fx0-3,y-3,9,6,'#2c3338');box(fx1-6,y-3,9,6,'#2c3338')}
 g.strokeStyle='#85919866';for(let x=fx0;x<fx1;x+=10){g.beginPath();g.arc(x,fy0-6,5,0,pi*2);g.stroke()}
 // Exterior abandoned wreck (Blackwater motorPaint wreck), dumpster, shopping cart, trash bags, sandbags & blood drag trail.
 rot(150,180,.35,()=>motorPaint({model:1,color:'#4c5258',wreck:true,hp:100,looted:false,ox:150,oy:180},true))
 pixPanel(1700,260,64,44,'#38463e',{mat:'metal',cut:3,shadow:true});box(1706,266,52,32,'#222c26')
 for(let sy of [90,1180])ctx.drawImage(sandbagSprite(86,20,3),85,sy)
 rot(1760,1150,-.4,()=>{box(-14,-10,28,20,'#5d6a70');for(let i=-12;i<14;i+=4)box(i,-10,1,20,'#2c3438');O(-16,8,3,3,'#111')})
 for(let [x,y] of [[200,1180],[226,1196],[1700,120],[1722,134],[1690,140]]){O(x,y,15,11,'#0c0f12');O(x-2,y-2,12,8,'#22282c');box(x-1,y-11,3,4,'#3a4246')}
 rot(1820,600,1.4,()=>{box(-80,-3,160,6,'#2b3237');box(70,-9,22,18,'#3b4348');box(74,-6,14,12,'#8ca098')})
 for(let i=0;i<30;i++)O(100+i*14+r(6),1220+Math.sin(i*.5)*8,4+r(5),2+r(3),'#4a0f0f'+(['aa','88','66'][i%3]),r(3))

 // ---- Warehouse Concrete Shell: 96x96 weathered concrete slabs, steel I-beam columns & expansion joints
 let {x:wx,y:wy,w:ww,h:wh}=WH
 box(wx+6,wy+8,ww,wh,'#05080b')
 for(let u=wx;u<wx+ww;u+=96)for(let v=wy;v<wy+wh;v+=96){
  const uw=Math.min(94,wx+ww-u),vh=Math.min(94,wy+wh-v),h0=wallHash(u,v)
  box(u,v,uw,vh,['#343c41','#384046','#323a3f','#363e44'][Math.floor(h0*4)])
  box(u,v+vh,uw+2,2,'#22292e');box(u+uw,v,2,vh+2,'#22292e')
  dot(u+4,v+4,1,'#4d575e44')
  if(h0<.16)stroke(u+12,v+18,u+44+h0*36,v+30+h0*45,1,'#1c222777',g)
 }
 for(let i=0;i<14000;i++)box(wx+r(ww),wy+r(wh),1+r(2),1,R()<.5?'#49525722':'#1e252a33')
 for(let i=0;i<26;i++){let x=wx+40+r(ww-80),y=wy+40+r(wh-80);O(x,y,8+r(24),5+r(14),'#181c1f44',r(3))}
 // Loading bay floor markings & wet tire tracks from the white van
 for(let s of [-1,1])for(let x=wx+30;x<640;x+=8)box(x,660+s*46+Math.sin(x*.05)*2,5,8,'#252a2e88')
 g.strokeStyle='#9b844499';g.lineWidth=3;g.strokeRect(290,574,335,172)
 for(let y=258;y<1050;y+=28)poly([[636,y],[648,y],[648,y+14],[636,y+14]],'#a88d4877'),poly([[636,y+14],[648,y+14],[648,y+28],[636,y+28]],'#171b1e88')
 // Structural steel I-beam columns & overhead roof beam shadows
 for(const cy of [390,910])for(const cx of [642,1176]){
  box(cx-8,cy-8,16,16,'#222a30');box(cx-5,cy-5,10,10,'#3b4750');box(cx-2,cy-7,4,14,'#182026')
 }

 // ---- Corrugated Steel Walls & Welded Security Plates
 function steel(x,y,w,h){
  box(x,y,w,h,'#39454d');let v=h>w
  for(let k=0;k<(v?h:w);k+=6)box(v?x:x+k,v?y+k:y,v?w:3,v?3:h,'#475660')
  for(let j=0;j<(v?h:w)/40;j++)O(v?x+w/2:x+r(w),v?y+r(h):y+h/2,3+r(7),2+r(4),'#6e3a1f55',r(3))
  box(x,y,w,2,'#6b7d88');box(x,y+h-2,w,2,'#1e272c')
 }
 steel(wx,wy,ww,24);steel(wx,wy+wh-24,ww,24);steel(wx,wy,24,wh);steel(wx+ww-24,wy,24,wh)
 function plate(x,y,w,h,txt){
  box(x-2,y-2,w+4,h+4,'#1a1f22');box(x,y,w,h,'#566066');box(x+2,y+2,w-4,h-4,'#687278')
  for(let k=0;k<5;k++)O(x+r(w),y+r(h),2+r(5),2+r(3),'#7d442299',r(3))
  for(let [u,v] of [[4,4],[w-4,4],[4,h-4],[w-4,h-4],[w/2,4],[w/2,h-4]])dot(x+u,y+v,1.6,'#2a2f32'),dot(x+u-.5,y+v-.5,.8,'#a6b0b4')
  g.strokeStyle='#9e5a2b88';g.lineWidth=1.5;g.strokeRect(x-1,y-1,w+2,h+2)
  for(let k=0;k<3;k++)box(x+r(w),y+h,1,4+r(10),'#6e381c77')
  if(txt)label(txt,x+w/2,y+h/2+4,9,'#e8dcc0aa','center')
 }
 for(let x=330;x<1600;x+=150){plate(x,wy-6,78,34);plate(x,wy+wh-28,78,34)}
 for(let y=300;y<1040;y+=170)plate(wx+ww-28,y,34,70)
 // Reinforced West Roller Shutter with crossbeam & sandbag buttresses
 plate(wx-6,560,34,200);for(let y=566;y<756;y+=20)box(wx-4,y,30,8,'#a88a3c88');box(wx-10,650,44,12,'#2a3236');box(wx-10,652,44,3,'#73828a')
 ctx.drawImage(sandbagSprite(22,74,31),274,515);ctx.drawImage(sandbagSprite(22,74,32),274,734)

 // ---- LARGE WHITE VAN (Sprinter/Box Utility Van backed to loading bay, facing west, doors swung open)
 {
  const vx=448,vy=660
  rot(vx,vy,pi,()=>{ // Facing west (-X) so front nose points toward roller shutter, open rear doors point east (+X)!
   oval(0,6,158,68,'#04080e9e',0,g)
   // Heavy rubber tires in arches (4 corners + rear duals)
   for(const d of [-1,1])for(const u of [-104,78]){
    box(u-17,d*56-7,34,14,'#0a0e12');box(u-14,d*56-5,28,10,'#1e242a')
    for(let t=-11;t<12;t+=5)box(u+t,d*56-5,2,10,'#0b1014')
   }
   // Main long pearl-white cargo van shell (tail x=-144 to cab nose x=+154, half-width 58)
   poly([[-144,-54],[66,-54],[82,-51],[136,-44],[152,-33],[154,0],[152,33],[136,44],[82,51],[66,54],[-144,54]],'#cfd4d8','#0e141a',2.2)
   // Sculpted hood crease, roof bevels, subtle rust/dirt speckles & panel seams
   poly([[-140,-48],[62,-48],[62,48],[-140,48]],'#dce0e3')
   for(let x=-126;x<56;x+=28){box(x,-47,2,94,'#b4bac0');box(x+2,-47,1,94,'#eef2f455')}
   for(let j=0;j<42;j++)box((j*47)%240-136,(j*19)%88-44,2+j%3,1,j%4?'#1a202638':'#7e4a2b44')
   // Contoured wraparound cab windshield with diagonal specular sky glint + wipers + side mirrors
   poly([[74,-43],[98,-46],[122,-36],[122,36],[98,46],[74,43]],'#12202b','#0b1116',1.5)
   poly([[84,-38],[97,-42],[117,-32],[117,32],[97,42],[84,38]],'#274052')
   poly([[88,-35],[95,-39],[114,22],[114,32],[106,32]],'#8db6c74a')
   for(const s of [-1,1]){
    box(92,s*57-4,11,9,'#262c32');box(94,s*57-3,5,6,'#526470') // wing mirrors
    box(144,s*36-6,6,12,'#eee3b0');box(-145,s*38-6,4,12,'#9c3830') // headlights & taillights
    box(148,s*12-4,4,8,'#1b2128') // grille slats
   }
   box(146,-20,6,40,'#1c2228')
   // Aluminum expedition roof rack loaded with strapped spare tire, jerrycans & olive duffel roll (rear half only so cab roof stencil stays clear)
   g.strokeStyle='#343c44';g.lineWidth=3;g.strokeRect(-124,-36,96,72)
   for(let rx=-112;rx<=-34;rx+=26)box(rx,-36,2,72,'#465058')
   O(-102,0,17,17,'#181d22',0,g);O(-102,0,8,8,'#3a4248',0,g) // roof spare wheel
   pixPanel(-78,-28,20,16,'#7c2d25',{mat:'metal',cut:2,shadow:false});pixPanel(-78,12,20,16,'#434f36',{mat:'metal',cut:2,shadow:false})
   pixPanel(-52,-20,20,40,'#535e46',{mat:'fabric',cut:3,shadow:false})
   box(-112,-32,80,2,'#9c7a38aa');box(-112,30,80,2,'#9c7a38aa')
  })
  // Van flank stenciling & hand-painted warning facing viewer (unrotated upright legibility on clean roof panel)
  label('NORTHLINE',424,648,13,'#2b4866bb','center');label('LOGISTICS · 04',424,661,8,'#3a526699','center')
  g.save();g.translate(424,704);g.rotate(-.04);pixText(g,'KEEP OUT',-28,0,11,'#b6372acc');g.restore()
  // Open rear van doors swung wide east (x=592) + diamond-plate cargo threshold & ramp + loaded gear crates
  box(588,608,8,104,'#9aa2a8')
  rot(594,610,-1.18,()=>box(0,-4,56,8,'#cfd4d8'));rot(594,710,1.18,()=>box(0,-4,56,8,'#cfd4d8'))
  box(592,626,54,68,'#3b4248');for(let x=596;x<644;x+=6)box(x,628,2,64,'#606a72')
  // Cargo peek inside rear doors: wooden pallet, med crate, strapped rifle case
  box(560,612,30,96,'#5b442d');cargoCrate(564,620,22,26,'#4d5c3c');cargoCrate(564,672,22,26,'#765c3e')
 }

 // ---- STORAGE HOUSE RACKS, WORKSHOP & INDUSTRIAL CLUTTER
 // High-bay steel storage racks along NW wall, West bay & SW corner (pallets, totes, boxes, tires, jerrycans, pallet jack)
 const storageRack=(rx,ry,rw,rh,horiz=true)=>{
  pixPanel(rx,ry,rw,rh,'#2a323a',{mat:'metal',cut:2,shadow:true})
  g.strokeStyle='#a0602e';g.lineWidth=2;g.strokeRect(rx+2,ry+2,rw-4,rh-4)
  if(horiz)for(let u=rx+6;u<rx+rw-24;u+=28){
   cargoCrate(u,ry+5,24,rh-10,['#6d563c','#3d4f5c','#4a573d','#7a6a4e'][(u>>4)%4])
  }else for(let v=ry+6;v<ry+rh-24;v+=28){
   cargoCrate(rx+5,v,rw-10,24,['#6d563c','#3d4f5c','#4a573d','#7a6a4e'][(v>>4)%4])
  }
 }
 storageRack(296,380,44,132,false);storageRack(296,900,150,48,true)
 pixPanel(296,260,156,42,'#5d4632',{shadow:true,mat:'wood',seed:296262})
 for(let j=0;j<7;j++)pixPanel(305+j*20,268,13,7,['#7e868b','#9c4030','#62696e'][j%3],{shadow:false,mat:'metal'})
 pixPanel(306,282,32,12,'#262e34',{shadow:false,mat:'metal'});pixPanel(350,280,22,14,'#b0a476',{shadow:false,mat:'stone'})
 for(let j=0;j<5;j++)stampProp(tireSprite(),566,294-j*3)
 for(let j=0;j<3;j++){pixPanel(298+j*12,820,11,28,'#8c3026',{shadow:true,mat:'metal',seed:298+j});box(300+j*12,818,6,3,'#262b30')}
 for(let [x,y,col] of [[505,1005,'#315268'],[536,1012,'#6e3434'],[558,1022,'#565834']])stampProp(drumSprite(col),x,y)
 pixPanel(456,260,42,32,'#b89532',{shadow:true,mat:'metal',seed:452262});label('!',477,282,14,'#1a1a1a','center')
 for(let j=0;j<4;j++)rot(296+j*9,1012,.08,()=>{box(0,-34,7,68,'#565e62');box(1,-32,5,64,'#697278')})
 // Yellow hydraulic pallet jack parked cleanly by the storage rack
 pixPanel(462,912,48,16,'#b38328',{mat:'metal',cut:2,shadow:true});box(462,918,32,4,'#1a2024');box(506,908,8,24,'#22282d')
 O(298,554,20,9,'#4a0f0f88',.4);for(let j=0;j<9;j++)O(282+j*5,518+j*9,5,3,'#4a0f0faa',1)

 // ---- QUARTERMASTER CAGE
 g.strokeStyle='#8a969c88';g.lineWidth=1
 for(let x=700;x<1120;x+=8){g.beginPath();g.moveTo(x,244);g.lineTo(x+8,252);g.stroke()}
 for(let y=244;y<430;y+=8){g.beginPath();g.moveTo(700,y);g.lineTo(708,y+8);g.stroke();g.beginPath();g.moveTo(1112,y);g.lineTo(1120,y+8);g.stroke()}
 box(700,244,8,186,'#3a464d');box(1112,244,8,186,'#3a464d')
 for(let s=0;s<3;s++){let y=258+s*52;pixPanel(716,y,384,30,'#4e3c29',{shadow:true,mat:'wood',seed:716+s})
  for(let j=0;j<22;j++){let sc=['#4f5d3a','#913b2c','#b8a06e','#385463','#cfc9b8'][(j*7+s*3)%5];pixPanel(722+j*17,y+5,13,19,sc,{shadow:false,mat:'metal',light:.24,dark:-.3,line:-.72})}}
 pixPanel(708,428,404,22,'#6b5136',{shadow:true,mat:'wood',seed:708428})
 box(860,432,60,14,'#1e2528');box(862,433,56,12,'#84a870');label('$',890,444,10,'#12230f','center')
 box(760,396,150,28,'#101414');box(762,398,146,24,'#1d2a25');label('QUARTERMASTER',835,416,12,'#dff0c0','center')
 box(1040,406,30,22,'#efe7d2');O(1050,416,4,4,'#d23a2a');box(1058,412,2,10,'#3b6bb2');box(1046,424,20,2,'#3b9b4b')

 // ---- LIVABLE LIVING NOOK: Worn Wool Area Rug, Duckboard Sleeping Corner, Armchair & Galley Kitchenette!
 // Central patterned Persian/wool rug over concrete slabs (warm livable island)
 box(696,608,354,202,'#26171a');box(702,614,342,190,'#4b272c');box(708,620,330,178,'#5b3036')
 for(let i=720;i<1024;i+=18)for(let j=632;j<786;j+=18)box(i,j,3,3,'#9e7d5255')
 // Timber duckboard flooring underneath the sleeping cots (x=668..792, y=806..930)
 box(668,806,124,124,'#38281d')
 for(let y=810;y<926;y+=10)box(670,y,120,8,'#473324')
 // Two camp cots + folded wool blankets + reading boots
 for(let y of [826,876]){
  pixPanel(686,y,92,32,'#384135',{shadow:true,mat:'metal',seed:690+y})
  pixPanel(689,y+3,86,26,'#526247',{shadow:false,cut:1,mat:'fabric',seed:y})
  pixPanel(691,y+5,18,22,'#c0b89a',{shadow:false,cut:1,mat:'fabric',light:.26,dark:-.26,line:-.65})
  box(744,y+4,26,24,'#6d3834') // folded flannel blanket
 }
 // Salvaged leather armchair & wooden spool side-table by the camp stove
 pixPanel(684,744,44,42,'#4a3228',{mat:'fabric',cut:5,shadow:true});box(690,750,30,30,'#5c3e32');box(684,744,10,42,'#3a251c')
 // Sleeping bags around glowing burn-stove barrel seated on a steel hearth pad at rug edge
 for(let [x,y,a,col] of [[950,776,.18,'#39546e'],[1078,766,-.34,'#5e4228'],[1076,638,.45,'#456037'],[940,626,-.52,'#6e3737']])rot(x,y,a,()=>{box(-34,-13,68,26,'#0b0e10');box(-32,-11,64,22,col);box(-32,-11,16,22,'#d0c8b2');for(let i=-12;i<30;i+=7)box(i,-11,1,22,'#00000033')})
 pixPanel(1046,684,42,40,'#21272d',{mat:'metal',cut:2,shadow:true})
 O(1067,704,17,17,'#0a0a0a');O(1067,704,14,14,'#5a4a3a');O(1067,704,9,9,'#1a0f08')

 // Makeshift Galley / Kitchenette along the East Partition Wall (1132, 520..700): mini-fridge, stove hotplate, sink & pantry
 box(1118,512,62,196,'#22282d')
 for(let u=1118;u<1178;u+=16)for(let v=512;v<708;v+=16)box(u,v,15,15,((u+v)>>4)%2?'#2c343b':'#252c32')
 pixPanel(1134,522,40,44,'#6b7780',{mat:'metal',cut:3,shadow:true});box(1136,526,4,36,'#52c8b8');dot(1152,544,4,'#8aa0ad') // fridge
 pixPanel(1134,572,40,86,'#624934',{mat:'wood',cut:2,shadow:true}) // galley counter
 box(1138,578,24,24,'#22282c');dot(1148,590,6,'#525c62');dot(1162,590,3,'#e05832') // kettle & burner
 box(1140,612,26,18,'#3a4a54');box(1144,616,12,10,'#dcd8cc');dot(1156,638,5,'#d4cec0') // dish basin & plates
 pixPanel(1134,664,40,34,'#3c5666',{mat:'metal',cut:2,shadow:true});dot(1154,681,8,'#6ec4e0') // water jug dispenser
 label('GALLEY',1154,506,8,'#c8d2c888','center')

 // Detailed Map Table with Blackwater + Westbridge route string & coffee mug
 pixPanel(740,640,140,78,'#543d29',{shadow:true,cut:1,mat:'wood',seed:740640})
 pixPanel(745,645,130,68,'#d0c6a4',{shadow:false,mat:'stone',light:.18,dark:-.22,line:-.65})
 for(let i=0;i<14;i++)box(748+r(124),648+r(62),2+r(26),1,'#8a8a7a')
 for(let i=0;i<6;i++)box(748+r(120),648+r(60),10+r(20),6+r(10),'#b0a88a')
 g.strokeStyle='#b8382a';g.lineWidth=1;g.beginPath();g.moveTo(752,700);g.lineTo(790,660);g.lineTo(840,690);g.lineTo(868,652);g.stroke()
 for(let [x,y] of [[752,700],[790,660],[840,690],[868,652]])dot(x,y,2,'#d63c2e')
 label('EVAC W',754,712,6,'#7a1a1a');label('09R',850,662,6,'#7a1a1a')
 O(870,710,5,5,'#181c20');O(870,710,4,4,'#d8d0bc');O(870,710,2.5,2.5,'#4a2c1c')

 // Training desk, chalkboard, heavy bag & generator
 pixPanel(860,966,130,48,'#684e34',{shadow:true,mat:'wood',seed:860966})
 pixPanel(880,975,42,30,'#e2dac4',{shadow:false,mat:'stone',light:.18,dark:-.2,line:-.62});box(900,976,1,28,'#8e8674')
 for(let i=0;i<6;i++){box(884,980+i*4,14,1,'#6a6a7a');box(904,980+i*4,12,1,'#6a6a7a')}
 pixPanel(850,1034,160,20,'#213128',{shadow:true,mat:'metal'});for(let i=0;i<4;i++){dot(870+i*36,1044,3,'#dfe8d8');if(i)box(838+i*36,1043,30,1,'#dfe8d866')}
 O(1030,900,14,14,'#0a0a0a');O(1030,900,12,12,'#742a22');O(1030,898,6,6,'#92382a')
 pixPanel(1092,950,70,62,'#a88732',{shadow:true,cut:1,mat:'metal',seed:1092})
 box(1099,957,56,24,'#1a2024');for(let i=0;i<6;i++){box(1102+i*9,959,5,20,'#464e54');box(1102+i*9,959,5,2,'#7a848c')}
 label('5KW',1127,1002,9,'#23282b','center')
 g.strokeStyle='#111';g.lineWidth=3;g.beginPath();g.moveTo(1094,980);g.bezierCurveTo(1000,1010,900,880,760,760);g.stroke()
 g.beginPath();g.moveTo(1127,950);g.bezierCurveTo(1150,800,1150,620,1180,470);g.stroke()

 // Notice board corner: tallies, survivor list
 pixPanel(658,980,40,50,'#755638',{shadow:true,mat:'wood',seed:658980})
 g.save()
 for(let i=0;i<9;i++){for(let j=0;j<4;j++)box(300+i*26+j*4,1018,2,14,'#d8d0b8aa');g.strokeStyle='#d8d0b8aa';g.lineWidth=2;g.beginPath();g.moveTo(298+i*26,1030);g.lineTo(316+i*26,1020);g.stroke()}
 pixText(g,'DAY 47',300,1012,13,'#d8d0b8cc');g.restore()
 g.save();g.translate(636,1046)
 ;[['MARA',0],['JONAS x',44],['EVIE',102],['TOR x',140],['SAM',180]].forEach(([n,dx])=>pixText(g,n,dx,0,10,'#e8e0c8aa'));g.restore()
 g.save();g.translate(800,560);g.rotate(-.05);pixText(g,'THEY HEAR ENGINES',-120,0,30,'#a6322a4a');g.restore()

 // Locked doors: radio room & infirmary
 function locked(x,y,w,h,name){
  box(x,y,w,h,'#2a3236');box(x+3,y+3,w-6,h-6,'#46535a');box(x+w/2-8,y+h/2-6,16,12,'#c9a23f');dot(x+w/2,y+h/2-8,4,'#c9a23f')
  for(let i=0;i<w;i+=6)box(x+i,y+h/2-1,4,2,'#7a7f82')
  label(name,x+w/2,y+(y<500?h+14:-6),10,'#e6dcc0','center');label('COMING SOON',x+w/2,y+(y<500?h+26:-18),8,'#c9a23f','center')
 }
 locked(400,236,50,20,'RADIO ROOM');locked(1050,1048,50,20,'INFIRMARY')

 // ---- East wing walls, Kennel & Shooting Range
 function inner(x,y,w,h){box(x,y,w,h,'#2a3338');box(x,y,w,2,'#56656e');box(x,y+h-2,w,2,'#151b1f')}
 inner(1180,244,16,136);inner(1180,460,16,300);inner(1180,840,16,216);inner(1196,552,430,16)
 box(1260,300,90,60,'#3a2a20');O(1305,330,40,24,'#7a5a3a');O(1305,330,30,16,'#9a7a4a');O(1360,360,8,8,'#555');O(1360,360,6,6,'#3a6a8a')
 label('SCOUT',1305,296,9,'#ffc378','center')
 box(1420,286,70,60,'#1c2226');O(1455,316,26,26,'#2a3a44');g.strokeStyle='#74dfd5';g.lineWidth=2;g.beginPath();g.arc(1455,316,22,0,pi*2);g.stroke();label('H',1455,321,13,'#74dfd5','center');label('KITE',1455,282,9,'#74dfd5','center')
 box(1530,400,70,90,'#1c2226');box(1536,406,58,78,'#2e3a44');box(1546,420,38,30,'#7f97b0');dot(1556,432,3,'#adc7ff');dot(1574,432,3,'#adc7ff');label('AXLE',1565,396,9,'#adc7ff','center')
 pixPanel(1560,270,50,34,'#8c342a',{shadow:true,mat:'metal',seed:1560});box(1564,274,42,5,'#b8483c');box(1570,282,30,2,'#d4dad6');box(1570,290,30,2,'#d4dad6')
 for(let i=0;i<8;i++)O(1230+r(340),470+r(60),3,2,'#6a5a3a88',r(3))

 box(1196,568,430,488,'#2b3033');for(let x=1300;x<1600;x+=60){box(x,572,2,480,'#4a4f5266');label(Math.round((x-1260)/23)+'m',x+4,584,8,'#c9c0a088')}
 box(1596,580,30,460,'#5d5440');for(let y=584;y<1036;y+=14)O(1611,y,13,7,y%28?'#7a6c4e':'#6a5e44')
 box(1252,600,14,110,'#4d3b28');box(1252,750,14,120,'#4d3b28');box(1252,910,14,120,'#4d3b28')
 box(1330,728,250,6,'#c9a23f');box(1330,888,250,6,'#c9a23f')
 box(1200,600,46,70,'#1c2226');box(1204,604,38,62,'#3a4a52');label('LOCKER',1223,640,8,'#d8e8f0','center')
 for(let [x,y] of [[1556,650],[1556,810],[1556,970]]){box(x+8,y-4,8,8,'#2a2f32');g.strokeStyle='#8a949c';g.lineWidth=2;g.beginPath();g.moveTo(x+12,y);g.lineTo(x-2,y+3);g.stroke()}
 for(let i=0;i<60;i++)box(1580+r(16),590+r(440),2,1,'#c9a23f88')

 // ---- Pallets, extinguishers, bottles, guitar, footprints, fence gate & graffiti
 for(let [x,y] of [[1120,800],[1120,860],[540,940]]){pixPanel(x,y,52,40,'#5e4832',{shadow:true,mat:'wood',seed:x+y});for(let i=0;i<5;i++)box(x+1,y+2+i*8,50,2,'#826544');cargoCrate(x+5,y+5,20,15,'#8e7858');cargoCrate(x+27,y+7,20,15,'#7d684a')}
 for(let [x,y] of [[290,520],[1170,580],[640,1040]]){box(x,y,8,16,'#962424');box(x+2,y-3,4,4,'#222')}
 for(let i=0;i<9;i++){let x=930+r(150),y=600+r(200);rot(x,y,r(6),()=>{box(-5,-1.5,10,3,['#3a6a3a','#6a4a2a','#d8d0c0'][i%3]);box(5,-1,2,2,'#222')})}
 rot(792,812,.5,()=>{O(0,0,12,9,'#6b3d1f');O(0,0,6,5,'#1a0f08');box(10,-2,34,4,'#4a2a14');box(42,-3,6,6,'#2a1a0a')})
 for(let i=0;i<40;i++){let a=i*.32,x=900+Math.cos(a)*(120+i*3),y=760+Math.sin(a)*(70+i*2);rot(x,y,a+pi/2,()=>{O(0,0,3,5,'#2a2e3044')})}
 for(let i=0;i<14;i++)box(820+r(200),540+r(260),2,1,'#d8d0c099')
 for(let [x,y,rad,a,col] of baseLights)if(col){O(x+3,y+4,13,13,'#00000055');O(x,y,12,12,'#2b3236');O(x,y,9,9,'#4a565c');O(x,y,4,4,'#fff3cf')}
 O(1305,332,22,13,'#8a5a2a');O(1290,326,9,8,'#9a6a3a');O(1284,320,3,5,'#5a3a1a');O(1320,338,6,3,'#7a4a1a')
 rot(1455,316,.3,()=>{box(-14,-3,28,6,'#c9d4d8');box(-3,-14,6,28,'#c9d4d8');for(let [u,v] of [[-14,-14],[14,-14],[-14,14],[14,14]]){O(u,v,7,7,'#20282c');O(u,v,5,5,'#55656c')}O(0,0,6,6,'#2f3b40');dot(0,0,2,'#74dfd5')})
 box(1546,456,38,22,'#d79a3a');box(1548,458,34,6,'#f0b85a');for(let u of [1548,1560,1572])O(u+4,480,5,5,'#111')
 box(52,610,16,120,'#3a4248');for(let y=614;y<728;y+=8)box(54,y,12,2,'#6b767c');O(60,668,6,6,'#c9a23f');O(60,668,3,3,'#3a3a3a')
 for(let s of [-1,1])for(let x=70;x<WH.x;x+=8)box(x,660+s*48+Math.sin(x*.07)*3,5,8,'#0d1013aa')
 pixText(g,'ALIVE INSIDE',1200,206,22,'#b83a2a88')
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
const baseLights=[[460,420,230,.9,'#ff9a3a22'],[460,860,220,.85,'#ff9a3a1c'],[910,500,260,1,'#ffb35a26'],[1067,704,200,1,'#ff6a2a30'],[910,930,200,.9,'#ffb35a1e'],[1400,400,210,.9,'#ffb35a1c'],[1420,810,300,1,'#bfe6ff1a'],[1222,640,120,.8,null]]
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
 let spec=typeof spectating==='function'&&spectating()
 let cx=spec?spectate.x:p.x,cy=spec?spectate.y:p.y,cz=spec?spectate.zoom:1/view()
 c.save()
 c.translate(Math.round((cameraX+(rnd(2)-1)*shake)*prefs.shake/100),Math.round(cameraY))
 box(0,0,960,540,'#05080b');c.translate(title?600:480-(spec?0:Math.round(lookX)),270-(title||spec?0:Math.round(lookY)));c.scale(cz,cz);c.translate(-Math.round(cx),-Math.round(cy))
 c.drawImage(baseArt,BX,BY)
 // Outside: the infected walking the fence line, and rain everywhere but under the roof.
 for(let m of walkers){
  if(title){let [wx,wy,wa]=walkerPath(m.lap+t*m.s*.012*m.dir);m.x=BX+wx+Math.sin(t*.4+m.lap*40)*14;m.y=BY+wy+Math.cos(t*.33+m.lap*30)*10;m.a=wa+(m.dir<0?pi:0)+Math.sin(t*1.3+m.lap*9)*.15}
  if(Math.abs(m.x-cx)<950/cz&&Math.abs(m.y-cy)<650/cz){c.save();c.globalAlpha=.85;actor(m,false,t);c.restore()}
 }
 c.save();let out=new Path2D();out.rect(BX,BY,SW,SH);out.rect(BX+WH.x,BY+WH.y,WH.w,WH.h);c.clip(out,'evenodd')
 c.strokeStyle='#9fc4e655';c.lineWidth=1;c.beginPath()
 for(let i=0;i<260;i++){let a=rainSeeds[i],x=BX+((a[0]*SW+t*40*a[2])%SW),y=BY+((a[1]*SH+t*(500+300*a[2]))%SH);c.moveTo(x,y);c.lineTo(x-3,y+10+a[2]*8)}
 c.stroke();c.restore()
 // Skylight: soft cold moonlight pool over the central aisle with rain streaks across the glass.
 c.save();c.globalAlpha=.09;box(BX+772,BY+492,190,94,'#9fc4e6');c.globalAlpha=.14;c.fillStyle='#0a1622'
 for(let i=0;i<20;i++){let a=rainSeeds[i+300],y=(a[1]*94+t*(30+30*a[2]))%94;c.fillRect(BX+772+a[0]*186,BY+492+y,2,5+a[3]*8)}
 for(let k=1;k<3;k++)c.fillRect(BX+772+k*63,BY+492,2,94);c.fillRect(BX+772,BY+538,190,2)
 c.restore()
 // Flickering bulbs and the fire.
 c.save();c.globalCompositeOperation='lighter'
 let fire=.7+.3*Math.sin(t*17)*Math.sin(t*5.3)
 glow(BX+1067,BY+704,60*fire,'#ff7a2a55');glow(BX+1067,BY+700,16,'#ffd08a99')
 for(let j=0;j<6;j++){let a=(t*1.4+j/6)%1;dot(BX+1067+Math.sin(j*2+t*3)*6*a,BY+700-a*26,2*(1-a),'#ffb050')}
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
 box(14,14,260,46,'#0a1014cc');label('SAFEHOUSE',26,36,16,'#f2b33d');label('NORTHLINE STORAGE · DAY 47',26,52,9,'#9fb0aa')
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
