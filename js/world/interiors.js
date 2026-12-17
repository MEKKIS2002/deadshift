function interior(b){
 let {name,x,y,w,h}=b
 function furniture(u,v,w,h,kind,face=null){ctx.save();ctx.translate(-x,-y);furnishing(x+u,y+v,w,h,kind,face);ctx.restore()}
 function solid(u,v,a,d){furnitureRect(x+u,y+v,a,d)}
 function bench(u,v,a,d,col){solid(u,v,a,d);counter(u,v,a,d,col)}
 function light(u,v,col,r){lamp(x+u,y+v,col,r)}
 rot(x,y,0,()=>{
 if(name==='Arcade'){
 ctx.save();poly(b.shape,null);ctx.clip();area(10,10,w-20,h-20,'#231931',18)
 for(let u=14;u<w-14;u+=17)for(let v=14;v<h-14;v+=17){
 let col=['#e055993e','#56ebe646','#9b54d244'][(u+v)%3]
 rot(u,v,(v%4)*pi/2,()=>{box(-3,-3,6,2,col);box(1,-3,2,5,col);box(-4,3,2,2,col)})
 }
 ctx.restore()
 ctx.save();ctx.translate(-x,-y)
 for(let rw of walls)if(rw.painted&&rw.x>=x-12&&rw.x+rw.w<=x+w+12&&rw.y>=y-12&&rw.y+rw.h<=y+h+12)wallBody(rw.x,rw.y,rw.w,rw.h,rw.home,true,rw.seed)
 ctx.restore()
 for(let side of [1,-1]){
 let u=side===1?52:w-54,col=side===1?'#ef46ca':'#37dbf5'
 box(u,43,2,77,col);box(u,h-125,2,79,col)
 for(let j of [66,h-74])glow(u,j,103,col+'48')
 }
 function cabinet(u,v,a,i){
 let col=['#ff49ac','#49ebff','#ae6dff','#ffb445'][i%4]
 solid(u-15,v-15,30,30)
 rot(u,v,a,()=>{
 pixPanel(-15,-15,30,30,'#1f2030',{shadow:true,cut:1,mat:'metal',seed:u+v+i})
 // Side neon art trim + illuminated marquee header
 box(-13,-13,2,26,col);box(11,-13,2,26,col)
 box(-11,-13,22,5,'#10131e');box(-10,-12,20,3,col);box(-8,-11,16,1,'#fff9da')
 // Recessed CRT screen with pixel sprites & glass sheen
 box(-11,-7,22,14,'#080d16');box(-10,-6,20,12,'#142742')
 for(let k=0;k<8;k++)box(-8+(k*5+i)%14,-5+(k*7+i)%9,3,2,k%2?col:'#e7f6d2')
 box(-9,-5,18,1,'#ffffff38');box(-9,-4,2,7,'#ffffff22')
 // Control deck with joystick balltop & arcade buttons
 pixPanel(-11,7,22,7,'#3d3857',{shadow:false,mat:'metal',seed:i*7})
 dot(-6,10,2.4,'#121622');dot(-6,9.5,1.6,'#ef535d');box(-7,9,1,1,'#ffc8cb')
 for(let k=0;k<3;k++){dot(2+3*k,10,1.4,'#121622');dot(2+3*k,9.7,1,k===1?'#fbdf72':col)}
 glow(0,0,34,col+'47')
 })
 arcScreens.push({x:x+u,y:y+v,a,col,i})
 }
 for(let j=0;j<3;j++){
 cabinet(26,27+j*34,-pi/2,j);cabinet(26,h-28-j*34,-pi/2,j+1)
 cabinet(w-26,h-28-j*34,pi/2,3-j)
 if(j<2)cabinet(60+j*34,h-26,pi,j)
 }
 cabinet(236,80,0,2)
 cabinet(173,27,0,2)
 // Air hockey and the central carpet.
 let cx=139,cy=h/2
 for(let j=0;j<3;j++)rot(cx,cy,pi/4,()=>{ctx.strokeStyle=['#c2449399','#8f519982','#5fe6f470'][j];ctx.lineWidth=2;ctx.strokeRect(-46-j*6,-46-j*6,92+12*j,92+12*j)})
 solid(cx-19,cy-34,38,68);pixPanel(cx-19,cy-34,38,68,'#5b385f',{shadow:true,cut:1,mat:'metal',seed:cx+cy})
 box(cx-15,cy-30,30,60,'#13222e');box(cx-14,cy-29,28,58,'#5795ae');box(cx-14,cy-29,28,2,'#8ecbe0')
 box(cx-14,cy-1,28,2,'#d4e6e0');dot(cx,cy,8,'#d3ebdd');dot(cx,cy,6,'#5795ae');dot(cx,cy,2,'#d3ebdd')
 for(let k of [-1,1]){
  dot(cx+4*k,cy+k*20,4.5,'#12161e');dot(cx+4*k,cy+k*20,3.5,k<0?'#cd454c':'#354672');dot(cx+4*k,cy+k*20,1.5,'#ffffff66')
  box(cx-10,cy+k*31-1,20,3,'#101820');box(cx-9,cy+k*31,18,2,'#8cf5eb')
 }
 dot(cx-4,cy+9,2.2,'#111527');box(cx-5,cy+8,1,1,'#7d8a96')
 light(49,114,'#ff59c2',110);light(237,249,'#3eefff',119)
 label('INSERT COIN',139,105,11,'#ec94cfab','center','Impact')
 }else if(name==='Market'){
 ctx.save();poly(b.shape,null);ctx.clip();area(10,10,w-20,h-20,'#58544e',21)
 for(let j=16;j<w-32;j+=42)for(let k=16;k<h-32;k+=42)box(j,k,12,12,'#968d7925')
 ctx.restore()
 ctx.save();ctx.translate(-x,-y)
 for(let rw of walls)if(rw.painted&&rw.x>=x-12&&rw.x+rw.w<=x+w+12&&rw.y>=y-12&&rw.y+rw.h<=y+h+12)wallBody(rw.x,rw.y,rw.w,rw.h,rw.home,true,rw.seed)
 ctx.restore()
 // Stockroom, four double-sided grocery rows and an open cross aisle.
 partitionLocal(124,h/2)
 for(let u of [18,70])for(let v of [18,h-58]){solid(u,v,38,38);searchable(x+u ,y+v,38,38,'Box');cargoCrate(u,v,38,38)}
 stencils(20,91,82,'#e4b358ab')
 for(let i=0;i<5;i++){
 let u=171+i*76
 for(let j of [0,1]){
 let v=j?168:61
 solid(u-15,v,30,52);searchable(x+u-15,y+v,30,52,'Shelf');products(u-15,v,30,52,(i+j)%5)
 }
 label('0'+(i+1),u,130,11,'#ede4ba','center')
 }
 for(let [u,v,n] of [[267,12,4],[148,h-37,3],[448,h-37,2]]){
 for(let j=0;j<n;j++){
 let dx=u+58*j
 searchable(x+dx,y+v,56,24,'Cooler','#6e8586');solid(dx,v,56,24)
 pixPanel(dx,v,56,24,'#6d8284',{shadow:true,cut:1,mat:'metal',seed:dx+v})
 box(dx+3,v+3,50,17,'#0e1b22');box(dx+4,v+4,48,15,'#203a45')
 for(let k=0;k<6;k++){
  let cx=dx+6+k*7.5,cc=['#c8bfa0','#599495','#c9684a','#78a862'][k%4]
  box(cx,v+6,5,10,shadeHex(cc,-.36));box(cx+1,v+6,4,9,cc);box(cx+1,v+7,2,2,shadeHex(cc,.32))
 }
 box(dx+4,v+4,48,2,'#b5fff6cc');box(dx+5,v+6,6,12,'#d4f8ff28');box(dx+27,v+3,2,17,'#55686b')
 glow(dx+20,v+10,49,'#78edfc31')
 }}
 for(let v of [52,188]){
 searchable(x+514,y+v,30,40,'Drawers','#936047');solid(514,v,30,40)
 pixPanel(514,v,30,40,'#805844',{shadow:true,mat:'wood',seed:514+v})
 box(518,v+16,22,20,'#171d22');for(let j=0;j<5;j++)box(519,v+18+j*4,20,2,'#2c353a')
 register(529,v+10)
 }
 // Pixel spilled produce & overturned tins in center cross-aisle
 for(let i=0;i<10;i++){let sx=Math.round(296+rnd(38)),sy=Math.round(130+rnd(22));box(sx-1,sy-1,4,4,'#14181d');box(sx,sy,2,2,i%2?'#9e4238':'#b58c38')}
 for(let u of [179,325,477])light(u,39,'#d5f5df',141)
 light(548,114,'#ffbc70',112)
 }else if(name==='Night diner'){
 // Two dining rooms, grill line and rear pantry.
 partitionLocal(412,134)
 for(let i=0;i<3;i++){
 let u=40+i*107
 for(let v of i===0?[h-49]:[49,h-49]){
 if(i===2)continue
 solid(u-25,v-33,68,66)
 for(let s of [-1,1]){
 let bx=u+9+s*26-8
 pixPanel(bx,v-31,16,62,'#7a2f36',{shadow:true,cut:1,mat:'fabric',seed:bx+v})
 // Tufted vinyl seat cushion & backrest ridge
 pixPanel(bx+(s<0?4:2),v-28,10,56,'#a84644',{shadow:false,mat:'fabric',seed:bx*3+v})
 for(let k=0;k<3;k++){box(bx+(s<0?5:3),v-20+16*k,8,1,'#4d1c20');box(bx+(s<0?5:3),v-19+16*k,8,1,'#d6736c55')}
 }
 pixPanel(u-8,v-23,34,46,'#a3835e',{shadow:true,cut:1,mat:'wood',seed:u+v})
 for(let j of [-1,1]){dot(u+8,v+j*12,6,'#181c20');dot(u+8,v+j*12,5,'#d4d0bc');dot(u+8,v+j*12,3.2,'#9c927e');box(u+6,v+j*12-3,2,1,'#f2eee0')}
 // Napkin holder & ketchup bottle
 box(u+15,v-4,6,8,'#1b2024');box(u+16,v-3,4,6,'#c4c8c4');dot(u+18,v+6,2.2,'#a82e24');dot(u+18,v+6,1,'#e8d8b0')
 }}
 searchable(x+276,y+182,91,23,'Drawers','#9db0ab');solid(276,182,91,23)
 pixPanel(276,182,91,23,'#8ca09b',{shadow:true,mat:'enamel',seed:276182})
 box(278,184,87,2,'#d4e4df88');register(344,192)
 for(let i=0;i<4;i++){let u=286+22*i;solid(u-6,159,12,12);stampProp(chairSprite('#b2463c','stool'),u,165)}
 for(let u of [437,508,560]){
 solid(u,15,50,42);pixPanel(u,15,50,42,'#7c8284',{shadow:true,mat:'metal',seed:u+15})
 for(let i=0;i<4;i++){
  let a=u+13+i%2*24,d=26+Math.floor(i/2)*20
  dot(a,d,8,'#181c20');dot(a,d,6.5,'#2f3438');dot(a,d,4,'#14181d');dot(a,d,2.2,'#824a3e')
  box(a-7,d,14,1,'#4c5258');box(a,d-7,1,14,'#4c5258')
 }
 }
 searchable(x+473,y+100,64,28,'Drawers','#939997');solid(473,100,64,28)
 pixPanel(473,100,64,28,'#858d8c',{shadow:true,mat:'metal',seed:473100})
 pixPanel(478,104,24,18,'#9e764d',{shadow:false,mat:'wood',seed:478})
 box(483,109,11,2,'#c7d0d4');box(494,109,4,2,'#2a1c14')
 pixPanel(505,104,25,18,'#3f4b52',{shadow:false,mat:'metal',seed:505});box(508,107,19,12,'#263038')
 for(let j=0;j<3;j++){solid(511+j*37,213,34,36);searchable(x+511+j*37 ,y+213,34,36,'Box');cargoCrate(511+j*37,213,34,36)}
 light(182,113,'#ffa277',132);light(460,175,'#8ce4d6',130)
 }else if(name==='Clinic'){
 medCross(281,141,34,'#cb575260')
 for(let v of [79,188])furniture(278,v,71,43,'cot','W')
 furniture(27,h-47,83,27,'seat','N')
 searchable(x+109,y+114,26,71,'Drawers','#547879');bench(109,114,26,71,'#547879');register(122,135)
 light(213,55,'#a7efea',113)
 }else if(name==='Pier 9'){
 for(let [u,v] of [[18,166],[58,166],[158,18],[198,18],[199,152]]){
 solid(u,v,36,36);searchable(x+u ,y+v,36,36,'Box','#825939');cargoCrate(u,v,36,36,'#825939')
 }
 for(let j=0;j<3;j++){let a=158+j*24;solid(a-10,62,21,21);stampProp(drumSprite(['#965236','#4c626d','#6a734c'][j%3]),a,72)}
 for(let v of [91,138])box(30,v,w-60,2,'#e1ac4795')
 stencils(103,99,44,'#edcc6999');light(123,51,'#ffb35e',122)
 }else if(name==='Garage'){
 for(let u of [72,138]){box(u,79,5,112,'#dca54d');stencils(u-7,192,20,'#cbb584')}
 bench(81,79,51,109,'#243343')
 box(85,84,43,97,'#854840');box(85,98,43,53,'#192b38');box(86,110,41,25,'#a75742')
 box(86,156,41,22,'#272b34')
 for(let i=0;i<6;i++)box(90+i*6,158,3,15,'#727475')
 for(let u of [82,127])for(let v of [87,169])box(u,v,5,11,'#111922')
 searchable(x+130,y+17,67,26,'Toolbox','#984442');solid(130,17,67,26)
 pixPanel(130,17,67,26,'#923e3a',{shadow:true,mat:'metal',seed:13017})
 box(134,21,59,17,'#6e2a28');box(135,22,57,2,'#c76058')
 box(142,26,43,3,'#1a2024');box(143,26,41,2,'#cfd4d0');box(134,37,59,2,'#22262b')
 for(let j=0;j<3;j++){let u=27+j*19;solid(u-9,h-42,18,18);stampProp(tireSprite(),u,h-33)}
 light(150,221,'#ffd077',130)
 }else if(name==='Customs'){
 for(let i=0;i<2;i++){
 let u=63+i*84,v=80+i*99
 searchable(x+u,y+v,39,47,'Drawers','#4b6c72');bench(u,v,39,47,'#4b6c72');register(u+19,v+14)
 for(let j=0;j<3;j++)box(u+5+j*7,v+26,13,9,'#c8c0a3')
 }
 for(let v of [44,h-42]){box(25,v,w-50,3,'#d6bf6883');stencils(102,v-5,42,'#decc846e')}
 furniture(148,15,74,27,'seat','S')
 furniture(18,h-38,75,25,'seat','N')
 light(124,143,'#a4ece1',122)
 }
 for(let j=0;j<w*h/2300;j++){
 let u=18+rnd(w-40),v=18+rnd(h-38)
 rot(u,v,rnd(2),()=>{box(0,0,4+rnd(4),3,'#dfd1b740');box(1,0,2,1,'#09101567')})
 }
 })
 // Local drawing transform is active here, while wall collision uses world coordinates.
 function partitionLocal(u,gap){
 ctx.save();ctx.translate(-x,-y);partition(x+u,y,h,true,gap);ctx.restore()
 }
}

