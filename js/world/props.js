function searchable(x,y,w,h,name,tone){
 furnitureLoot.push({x:x+w/2,y:y+h/2,w,h,name,tone})
}
// Pull a colour toward a dirty, desaturated grey so old props sit in the grim palette.
function grim(tone,k=.38){
 let m=/^#([0-9a-f]{6})/i.exec(tone);if(!m)return tone
 let n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255,l=(r+g+b)/3
 let f=v=>Math.round((v+(l-v)*k)*(1-k*.35)+40*k*.35)
 return '#'+[f(r),f(g),f(b)].map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('')+(tone.length>7?tone.slice(7):'')
}
function counter(x,y,w,h,tone){
 tone=grim(tone)
 box(x-2,y-2,w+7,h+9,'#050a1599');box(x-1,y-1,w+2,h+3,'#0b1015');box(x,y,w,h,tone)
 box(x+1,y+1,w-2,1,'#d8dccf30');box(x+1,y+h-4,w-2,4,'#06090d77')
 for(let i=0;i<w*h/30;i++)box(x+2+rnd(w-6),y+2+rnd(h-6),1+rnd(4),1,i%3?'#1a1e2240':'#4a3a2a30')
 // Chipped corners and the odd bloody handprint.
 if(w>12&&h>12){box(x,y,2,2,'#0b1015');box(x+w-2,y+h-2,2,2,'#0b1015')}
 if(w>20&&h>14&&wallHash(x,y)<.12){let u=x+4+wallHash(y,x)*(w-14);for(let j=0;j<4;j++)box(u+j*2,y+2+(j%2),1,4-(j%2),'#4e0f10aa');box(u-1,y+6,9,2,'#4e0f1099')}
}
function cargoCrate(x,y,w,h,col='#996c40'){
 counter(x,y,w,h,col)
 for(let i=5;i<w;i+=7)box(x+i,y,1,h,'#33221977')
 for(let j of [2,w-5]){box(x+j,y,3,h,'#493a32');box(x+j,y,1,h,'#eac790')}
 box(x+w*.29,y+h*.28,10,8,'#d1c1a2');box(x+w*.29+2,y+h*.28+2,6,3,'#65513f')
}
function register(x,y){
 box(x-8,y-6,18,15,'#1b232b');box(x-7,y-6,16,10,'#56646c')
 box(x-7,y-5,15,6,'#102d31');box(x-6,y-4,9,2,'#8bffcd')
 for(let j=0;j<4;j++)box(x-6+j*3,y+3,2,2,'#c7d4ca')
}
function plant(x,y){
 dot(x+1,y+2,10,'#0d1723');dot(x,y,8,'#8c6044')
 for(let i=0;i<9;i++)rot(x,y,i*2.4,()=>{box(0,-2,7+i%4,4,i%2?'#557752':'#364f40');box(3,-1,6,1,'#8c9d61')})
}
function medCross(x,y,s,col){
 box(x-s,y-s*.32,2*s,s*.64,col);box(x-s*.32,y-s,s*.64,s*2,col)
}
function products(x,y,w,h,kind){
 let colors=[['#bd4741','#e8c56b','#51824e','#d78837'],['#cccebc','#4d90a4','#957651','#b34d44'],['#d69748','#7f9da3','#e8ce8a','#994541'],['#6a913d','#ae4e4b','#dd9439','#bbbc61'],['#449082','#8ca4d0','#b15e52','#d5a04b']][kind%5]
 counter(x,y,w,h,'#505159')
 for(let j=3;j<h-6;j+=10){
 box(x+2,y+j,w-4,8,'#1a262c')
 for(let k=3;k<w-5;k+=6){
 if(rnd(1)<.11)continue
 let col=colors[Math.floor(rnd(4))]
 if(kind===3){dot(x+k+2,y+j+3,3,col);dot(x+k+1,y+j+2,1,'#fff9be75')}
 else{box(x+k,y+j,5,7,col);box(x+k+1,y+j+1,3,2,'#fbe5b8a8');box(x+k,y+j+6,5,1,'#29262488')}
 }
 box(x+2,y+j+8,w-4,1,'#c0bcaa');box(x+w-9,y+j+8,4,2,'#ffe090')
 }
}
// Every exterior edge is shared by the roof, lighting mask, walls and doorways.
// Edge numbers refer to the point at the start of each edge, in plan coordinates.
function civicShell(b){
 let {x,y,w,h,name}=b
 let plan={
 'Clinic':[[[0,62],[69,62],[69,0],[308,0],[308,60],[w,60],[w,h],[0,h]],{2:135,5:140,6:261,7:140}],
 'Night diner':[[[0,62],[95,62],[95,0],[w,0],[w,h],[0,h]],{2:224,3:135,4:466,5:135}],
 'Arcade':[[[0,0],[202,0],[202,55],[w,55],[w,h],[0,h]],{0:103,3:177,4:182,5:177}],
 'Pier 9':[[[0,42],[35,42],[35,0],[w,0],[w,h],[0,h]],{2:86,3:108,4:153,5:108}],
 'Garage':[[[0,0],[w,0],[w,198],[191,198],[191,h],[0,h]],{0:74,1:132,4:132,5:132}],
 'Customs':[[[0,57],[33,57],[33,0],[w,0],[w,h-48],[212,h-48],[212,h],[0,h]],{2:86,3:145,6:152,7:145}],
 'Market':[[[0,0],[w,0],[w,76],[583,76],[583,203],[w,203],[w,h],[0,h]],{0:210,3:139,6:362,7:139}],
 'St. Alder':[[[0,0],[w,0],[w,h],[w/2+75,h],[w/2+75,h-46],[w/2-75,h-46],[w/2-75,h],[0,h]],{0:w/2,1:275,4:w/2,7:275}],
 'Union Terminal':[[[0,0],[w,0],[w,h],[748,h],[748,h-43],[512,h-43],[512,h],[0,h]],{0:w/2,1:307,4:w/2,7:307}]
 }[name]
 let [pts,exits]=plan
 b.shape=pts;b.civic=true
 // Recessed entries use pavement and contrasting stone steps.
 ctx.save()
 let pavement=new Path2D();pavement.rect(x,y,w,h)
 pts.forEach(([u,v],i)=>i?pavement.lineTo(x+u,y+v):pavement.moveTo(x+u,y+v))
 pavement.closePath();ctx.clip(pavement,'evenodd');area(x,y,w,h,'#4c5358',19)
 for(let j=4;j<h;j+=19)box(x,y+j,w,1,'#b7c2be25')
 ctx.restore()
 for(let i=0;i<pts.length;i++){
 let [a,d]=pts[i],[u,v]=pts[(i+1)%pts.length],vertical=a===u
 let left=x+Math.min(a,u),top=y+Math.min(d,v),len=Math.abs(a-u)+Math.abs(d-v)
 if(exits[i]!=null){
 let pos=exits[i]-(vertical?top-y:left-x)
 partition(left,top,len,vertical,pos,true)
 let g=doors.at(-1);rot(g.x,g.y,g.a,()=>{for(let k=-9;k<=9;k+=4)box(-45,k,90,2,'#191b2099')})
 }else if(vertical)wall(left-9,top-6,18,len+12)
 else wall(left-6,top-9,len+12,18)
 }
}
function cityDetail(b){
 let {x,y,w,h,name}=b
 function furnishingAt(u,v,a,d,paint,lootName,tone){
 let X=x+u,Y=y+v
 if(walls.some(r=>X<r.x+r.w+1&&X+a>r.x-1&&Y<r.y+r.h+1&&Y+d>r.y-1))return
 if(doors.some(g=>Math.abs(g.x-X-a/2)<a/2+(g.v?48:24)&&Math.abs(g.y-Y-d/2)<d/2+(g.v?24:48)))return
 furnitureRect(X,Y,a,d);if(lootName)searchable(X,Y,a,d,lootName,tone)
 rot(u,v,0,paint)
 }
 function locker(u,v,n,tone){
 furnishingAt(u,v,n*17,24,()=>{
 counter(0,0,n*17,24,tone)
 for(let j=0;j<n;j++){
 box(17*j,1,1,22,'#14212a')
 for(let k=0;k<3;k++)box(17*j+4,5+k*3,9,1,'#192327')
 box(17*j+9,15,5,3,'#c3ae8d')
 }
 },'Lockers',tone)
 }
 function terminal(u,v){
 furnishingAt(u,v,48,29,()=>{
 counter(0,0,48,29,'#625143');box(4,3,24,13,'#11212a');box(6,4,20,10,'#34504c')
 for(let i=0;i<4;i++)box(8,5+i*2,6+i*2,1,'#79af8b')
 box(5,18,24,6,'#b4b0a6');box(33,5,11,14,'#ddc6a2')
 dot(39,21,4,'#e6cab0');dot(39,21,3,'#58392a')
 },'Desk')
 }
 function pallets(u,v){
 furnishingAt(u,v,47,39,()=>{
 box(0,0,47,39,'#281f20')
 for(let k=0;k<6;k++)box(1+8*k,0,6,39,'#916745')
 for(let k=0;k<2;k++){counter(3+k*21,4,18,29,'#93785c');box(10+k*21,4,4,29,'#b09166');box(5+k*21,13,7,5,'#d5c6a6')}
 },'Parcel')
 }
 rot(x,y,0,()=>{
 if(name==='Clinic'){
 locker(14,75,4,'#779599');locker(211,13,5,'#678689')
 for(let j of [79,188]){
 box(274,j-7,77,3,'#95b4b2')
 for(let k=0;k<13;k++)box(276+k*6,j-8,3,6,'#587373')
 box(352,j+6,13,21,'#19262a');box(354,j+8,9,9,'#5fa394');dot(358,j+23,2,'#ff9160')
 }
 terminal(131,231)
 for(let i=0;i<3;i++){box(66+i*18,125,10,2,'#78c4b3');box(70+i*18,121,2,10,'#78c4b3')}
 }else if(name==='Arcade'){
 furnishingAt(206,76,68,39,()=>{
 counter(0,0,68,39,'#431c40')
 for(let j=0;j<3;j++){box(3+j*22,3,18,24,'#182b43');for(let k=0;k<5;k++)dot(9+j*22+k%3*4,20-k,3,['#ea648a','#7bacbf','#edb044'][k%3]);box(3+j*22,29,18,2,'#ed53d7')}
 },'Prize case')
 for(let i of [85,201]){box(i,135,2,85,'#6286c844');box(i+3,144,1,68,'#f0459b66')}
 locker(65,248,3,'#573957')
 }else if(name==='Market'){
 for(let i=0;i<5;i++){
 let u=171+i*76
 for(let v of [66,174])for(let j=0;j<4;j++)for(let s of [-1,1]){
 let a=u+s*8
 dot(a,v+j*11+3,4,['#ab5444','#8eaa65','#c8984a','#885535','#ae9c72'][i]);dot(a-1,v+j*11+1,1,'#f6d997')
 }
 }
 for(let v of [94,166])for(let i=0;i<3;i++){box(530+10*i,v,8,2,'#d6ac69')}
 locker(510,14,4,'#65877f')
 }else if(name==='Night diner'){
 for(let j=0;j<5;j++){box(282+j*16,185,12,6,'#352a27');dot(287+j*16,187,2,'#e2c695')}
 furnishingAt(284,15,105,31,()=>{
 counter(0,0,105,31,'#713e38')
 for(let i=0;i<4;i++){box(5+i*15,4,12,18,'#20272d');dot(11+i*15,11,4,['#ab4937','#dfac4c','#596972','#88764f'][i])}
 box(70,4,29,21,'#aca494');dot(85,15,8,'#262325');dot(85,15,5,'#57362e')
 },'Cupboard')
 locker(544,148,4,'#7c8983')
 }else if(name==='Pier 9'){
 for(let i=0;i<4;i++)box(20,93+i*8,39,2,'#d2af685e')
 for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(87,53,5+i*1.4,0,pi*2);ctx.strokeStyle='#bd9766';ctx.stroke()}
 box(76,58,26,3,'#b2834b')
 }else if(name==='Garage'){
 furnishingAt(14,54,25,26,()=>{counter(0,0,25,26,'#814433');for(let i=0;i<3;i++)box(3,5+i*6,19,2,'#d19b75')},'Toolbox')
 for(let i of [67,146]){box(i,98,5,68,'#3b4347');box(i-1,110,7,19,'#bf7837');box(i-1,142,7,19,'#bf7837')}
 for(let i=0;i<7;i++)dot(165+i*3,176+Math.sin(i)*8,3+i%4,'#0e161b77')
 }else if(name==='Customs'){
 locker(14,189,4,'#517077');terminal(164,60)
 for(let i=0;i<5;i++){box(118,71+i*32,4,17,'#a9945f');dot(120,70+i*32,3,'#bdb5a1')}
 }else if(name==='Union Terminal'){
 for(let i=0;i<5;i++){
 let a=i*252
 locker(a+18,185,4,'#4c6573')
 for(let k=0;k<6;k++)box(a+105+k*8,62,4,130,'#d2ac4819')
 }
 for(let d of [-1,1]){
 let u=w/2+d*201
 terminal(u-20,390)
 for(let j=0;j<4;j++){box(u-35,496+j*7,70,4,'#bb98455d')}
 }
 pallets(179,548);pallets(1070,526)
 }else if(name==='St. Alder'){
 for(let i=0;i<3;i++){
 locker(i*252+20,15,5,'#8ba6a0')
 for(let v of [45,116])for(let k=0;k<14;k++)box(i*252+12+k*6,v-4,4,4,'#acc5be')
 }
 locker(265,362,4,'#568883');terminal(586,474)
 for(let u of [210,510]){box(u,242,28,3,'#98cdc5');medCross(u+13,243,6,'#a45549')}
 }else if(name==='Records'){
 for(let j=0;j<3;j++){let v=38+j*38;dot(28,v,11,'#13141d');dot(28,v,6,'#30303c');dot(28,v,3,'#c85962')}
 locker(50,118,3,'#725063')
 }else if(name==='Wash & Fold'){
 for(let j=0;j<3;j++){box(14,25+j*38,22,3,'#a9bdc3');dot(32,26+j*38,1,'#7adcda')}
 for(let i=0;i<6;i++)box(102,122+5*i,33,3,'#5d878e')
 }else if(name==='Parcel Post'){
 pallets(14,147)
 for(let j=0;j<4;j++){box(108,124+j*10,24,8,'#936b4d');box(115,125+j*10,10,4,'#e9d7a9')}
 }
 })
}

