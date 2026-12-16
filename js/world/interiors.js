function interior(b){
 let {name,x,y,w,h}=b
 function furniture(u,v,w,h,kind){ctx.save();ctx.translate(-x,-y);furnishing(x+u,y+v,w,h,kind);ctx.restore()}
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
 for(let side of [1,-1]){
 let u=side===1?52:w-54,col=side===1?'#ef46ca':'#37dbf5'
 box(u,43,2,77,col);box(u,h-125,2,79,col)
 for(let j of [66,h-74])glow(u,j,103,col+'48')
 }
 function cabinet(u,v,a,i){
 let col=['#ff49ac','#49ebff','#ae6dff','#ffb445'][i%4]
 solid(u-15,v-15,30,30)
 rot(u,v,a,()=>{
 counter(-15,-15,30,30,'#181827')
 box(-14,-14,2,27,col);box(12,-14,2,27,col)
 box(-11,-13,22,4,col);box(-8,-12,15,1,'#fff9da')
 box(-11,-8,22,15,'#070d19');box(-9,-7,18,12,'#152744')
 for(let k=0;k<8;k++)box(-8+(k*5+i)%14,-6+(k*7+i)%10,3,2,k%2?col:'#e7f6d2')
 box(-11,7,22,6,'#464062');dot(-6,9,2.3,'#161a29');dot(-6,8,1.6,'#f05962')
 for(let k=0;k<3;k++)dot(3+3*k,9,1.2,k===1?'#fbdf72':col)
 glow(0,0,34,col+'47')
 })
 arcScreens.push({x:x+u,y:y+v,a,col,i})
 }
 for(let j=0;j<3;j++){
 cabinet(26,27+j*34,-pi/2,j);cabinet(26,h-28-j*34,-pi/2,j+1)
 cabinet(w-26,h-28-j*34,pi/2,3-j)
 cabinet(60+j*34,h-26,pi,j)
 }
 cabinet(173,27,0,2)
 // Air hockey and the central carpet.
 let cx=139,cy=h/2
 for(let j=0;j<3;j++)rot(cx,cy,pi/4,()=>{ctx.strokeStyle=['#c2449399','#8f519982','#5fe6f470'][j];ctx.lineWidth=2;ctx.strokeRect(-46-j*6,-46-j*6,92+12*j,92+12*j)})
 bench(cx-19,cy-34,38,68,'#633963');box(cx-15,cy-30,30,60,'#5999b3')
 box(cx-15,cy-1,30,2,'#cadbd5');dot(cx,cy,8,'#d3ebdd');dot(cx,cy,6,'#5999b3')
 for(let k of [-1,1]){dot(cx+4*k,cy+k*21,4,k<0?'#cd454c':'#2f385a');box(cx-10,cy+k*31,20,3,'#8cf5eb')}
 dot(cx-4,cy+9,2,'#111527')
 light(49,114,'#ff59c2',110);light(237,249,'#3eefff',119)
 label('INSERT COIN',139,105,11,'#ec94cfab','center','Impact')
 }else if(name==='Market'){
 ctx.save();poly(b.shape,null);ctx.clip();area(10,10,w-20,h-20,'#58544e',21)
 for(let j=16;j<w-32;j+=42)for(let k=16;k<h-32;k+=42)box(j,k,12,12,'#968d7925')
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
 box(u-1,v+2,2,48,'#191e26');box(u-12,v+49,24,4,'#b95236')
 }
 label('0'+(i+1),u,130,11,'#ede4ba','center')
 }
 for(let [u,v,n] of [[267,12,4],[148,h-37,3],[448,h-37,2]]){
 for(let j=0;j<n;j++){
 let dx=u+58*j
 searchable(x+dx,y+v,56,24,'Cooler','#6e8586');bench(dx,v,56,24,'#6e8586');box(dx+3,v+3,50,16,'#233d48')
 for(let k=0;k<6;k++)box(dx+6+k*8,v+6,6,9,k%3===0?'#c8bfa0':'#599495')
 box(dx+2,v+2,52,2,'#b5fff6');glow(dx+20,v+10,49,'#78edfc31')
 }}
 for(let v of [52,188]){
 searchable(x+514,y+v,30,40,'Drawers','#936047');bench(514,v,30,40,'#936047');box(518,v+3,22,30,'#242c2d');register(529,v+10)
 }
 for(let i=0;i<13;i++)dot(297+rnd(37),130+rnd(23),2+rnd(1),i%2?'#8c4931':'#b29447')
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
 counter(u+9+s*26-8,v-31,16,62,'#8a333b')
 box(u+9+s*26-5,v-28,10,55,'#bd504a')
 for(let k=0;k<3;k++)box(u+9+s*26-5,v-21+16*k,10,1,'#6e3332')
 }
 counter(u-8,v-23,34,46,'#be9b70')
 for(let j of [-1,1]){dot(u+8,v+j*12,6,'#c8c6ac');dot(u+8,v+j*12,4,'#928570')}
 box(u+16,v-3,4,7,'#a73627')
 }}
 searchable(x+276,y+182,91,23,'Drawers','#9db0ab');bench(276,182,91,23,'#9db0ab');register(344,192)
 for(let i=0;i<4;i++){let u=286+22*i;dot(u,166,7,'#151e26');dot(u,165,6,'#bb5044');solid(u-5,161,10,10)}
 for(let u of [437,508,560]){
 bench(u,15,50,42,'#858887')
 for(let i=0;i<4;i++){let a=u+12+i%2*24,d=25+Math.floor(i/2)*20;dot(a,d,8,'#3a3b3b');dot(a,d,5,'#1b2229');dot(a,d,3,'#8a4f43')}
 }
 searchable(x+473,y+100,64,28,'Drawers','#939997');bench(473,100,64,28,'#939997');box(479,105,24,16,'#997048');box(505,105,24,16,'#47545c')
 for(let j=0;j<3;j++){solid(511+j*37,213,34,36);searchable(x+511+j*37 ,y+213,34,36,'Box');cargoCrate(511+j*37,213,34,36)}
 light(182,113,'#ffa277',132);light(460,175,'#8ce4d6',130)
 }else if(name==='Clinic'){
 medCross(281,141,34,'#cb575260')
 for(let v of [79,188])furniture(278,v,71,43,'cot')
 furniture(27,h-47,83,27,'seat')
 searchable(x+109,y+114,26,71,'Drawers','#547879');bench(109,114,26,71,'#547879');register(122,135)
 light(213,55,'#a7efea',113)
 }else if(name==='Pier 9'){
 for(let [u,v] of [[18,166],[58,166],[158,18],[198,18],[199,152]]){
 solid(u,v,36,36);searchable(x+u ,y+v,36,36,'Box','#825939');cargoCrate(u,v,36,36,'#825939')
 }
 for(let j=0;j<3;j++){let a=158+j*24;solid(a-10,62,21,21);dot(a,72,11,'#17232b');dot(a,72,9,'#a15d3a');dot(a,72,6,'#643a37');dot(a+4,69,2,'#291f22')}
 for(let v of [91,138])box(30,v,w-60,2,'#e1ac4795')
 stencils(103,99,44,'#edcc6999');light(123,51,'#ffb35e',122)
 }else if(name==='Garage'){
 for(let u of [72,138]){box(u,79,5,112,'#dca54d');stencils(u-7,192,20,'#cbb584')}
 bench(81,79,51,109,'#243343')
 box(85,84,43,97,'#854840');box(85,98,43,53,'#192b38');box(86,110,41,25,'#a75742')
 box(86,156,41,22,'#272b34')
 for(let i=0;i<6;i++)box(90+i*6,158,3,15,'#727475')
 for(let u of [82,127])for(let v of [87,169])box(u,v,5,11,'#111922')
 searchable(x+130,y+17,67,26,'Toolbox','#984442');bench(130,17,67,26,'#984442');box(135,23,54,3,'#c8ad82')
 for(let j=0;j<3;j++){let u=27+j*19;solid(u-9,h-42,18,18);dot(u,h-33,10,'#171c23');dot(u,h-33,5,'#51545a')}
 light(150,221,'#ffd077',130)
 }else if(name==='Customs'){
 for(let i=0;i<2;i++){
 let u=63+i*84,v=80+i*99
 searchable(x+u,y+v,39,47,'Drawers','#4b6c72');bench(u,v,39,47,'#4b6c72');register(u+19,v+14)
 for(let j=0;j<3;j++)box(u+5+j*7,v+26,13,9,'#c8c0a3')
 }
 for(let v of [44,h-42]){box(25,v,w-50,3,'#d6bf6883');stencils(102,v-5,42,'#decc846e')}
 furniture(148,15,74,27,'seat')
 furniture(18,h-38,75,25,'seat')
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

