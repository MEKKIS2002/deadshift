function planeTree(x,y){
 rect(x-16,y-16,32,32);area(x-17,y-17,34,34,'#3f3a32',7)
 let R=seeded(x*31+y*17),dead=R()<.3,size=24+R()*10
 // Ground shadow and litter.
 ctx.save();ctx.globalAlpha=.55;oval(x+8,y+10,size+4,size*.8,'#04080d',0,ctx);ctx.restore()
 for(let k=0;k<26;k++)box(x+(R()-.5)*size*2.6,y+(R()-.5)*size*2.4,2,1,['#5a3e22aa','#6e5a2eaa','#3e3424aa'][k%3])
 // Bare limbs show through thin or dying crowns.
 ctx.lineCap='round'
 for(let k=0;k<7;k++){
  let a=k*.9+R(),l=size*(.55+R()*.5),mx=x+Math.cos(a)*l*.5,my=y+Math.sin(a)*l*.5
  ctx.strokeStyle='#241c17';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(mx+(R()-.5)*6,my+(R()-.5)*6,x+Math.cos(a)*l,y+Math.sin(a)*l);ctx.stroke()
  ctx.strokeStyle='#4a3c30';ctx.lineWidth=1.2;ctx.stroke()
 }
 dot(x,y,4,'#2a211b');dot(x-1,y-1,2,'#4f4234')
 let greens=dead?[['#2c2a1c','#4a4228','#6a5c34'],['#3a2a1a','#5a3e22','#7a5a30']]:[['#1a2620','#2e3d2c','#4c5c3a'],['#1e2a22','#34442e','#56643e'],['#24281c','#3e4628','#62683a']]
 let clumps=dead?9:22
 for(let j=0;j<clumps;j++){
  let a=j*2.4+R()*.5,r=Math.sqrt(j/clumps)*size*.95,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r
  let [dk,mid,hi]=greens[Math.floor(R()*greens.length)],rr=6+R()*4
  dot(u+2,v+3,rr,'#0a1210a0');dot(u,v,rr,dk);dot(u-1,v-1,rr*.78,mid)
  for(let k=0;k<5;k++)box(u-rr*.6+R()*rr*.9,v-rr*.7+R()*rr*.7,2,2,hi)
  for(let k=0;k<6;k++){let t=R()*pi*2;box(u+Math.cos(t)*rr,v+Math.sin(t)*rr,1+(k%2),1,k%2?dk:mid)}
 }
}

for(let [x,y] of [[7099,1200],[7142,1311],[7474,893],[7484,1036],[8129,274],[8129,423],[8129,597],[8498,2131],[8524,2242],[8475,748],[8160,1262],[8160,1435],[8160,1610],[10766,501],[5533,2029],[5520,2201],[6850,1724],[6847,1950],[9358,1936],[10248,1178]])planeTree(x,y)
for(let [x,y,v] of [[5654,826,0],[6150,678,0],[6540,344,1],[6970,1253,1],[7600,926,1],[7918,640,1],[7979,1197,1],[8700,985,0],[9090,784,0],[9830,449,0],[10291,760,1],[10780,659,0],[11323,427,1],[11204,1256,1],[10991,1929,0],[9960,1540,0],[8772,1977,0],[7260,1441,0],[6460,1764,0],[5600,1730,0],[6055,2450,0],[7840,2387,0],[9060,2353,0],[11048,2415,0]])car(x,y,v,['#984940','#476977','#bec1ad','#927349','#48505d'][cars.length%5])
bus(6810,576,false,'#967448');bus(8010,1510,true,'#546f83');bus(8550,1937,false,'#983e33');bus(11282,643,true,'#cc9639')
sealedBus(11250,2370,true,'#a85d47')
blockade(11205,-120,false,5)

// North precinct. Coordinates in this plan are relative to the booking wing.
const precinct={x:2820,y:-1920,w:2400,h:1260,name:'Police HQ',kind:7,shape:[[0,0],[2400,0],[2400,1110],[1640,1110],[1640,1260],[840,1260],[840,1110],[0,1110]]}
const park={x:5530,y:-1920,w:1880,h:1310}
function buildPrecinct(){
 const {x:X,y:Y,w,h,shape}=precinct
 blocks.push(precinct)
 precinct.rooms=[[220,298],[770,320],[1090,310],[1420,222],[1830,400],[2220,318],[170,549],[1250,545],[2180,545],[230,858],[648,850],[1240,890],[1840,860],[2210,850]].map(([x,y])=>({x:X+x,y:Y+y}))
 const at=(x,y)=>[X+x,Y+y],tile=(x,y,w,h,c,n=23)=>area(...at(x,y),w,h,c,n)
 tile(-46,-38,w+92,1190,'#555a60');tile(794,1110,892,188,'#555a60')
 tile(0,0,w,1110,'#3e4951');tile(840,1110,800,150,'#494e50')
 function divider(v,x,y,n,open=[],outer=false,bars=false){
 let prev=0,t=outer?18:12
 function panel(a,b){
 if(b<=a)return
 let [u,d]=at(x+(v?0:a),y+(v?a:0))
 if(!v&&bars){
 rect(u,d-5,b-a,10);box(u,d-5,b-a,10,'#111923')
 for(let k=1;k<b-a-3;k+=7){box(u+k,d-6,3,13,'#64717b');box(u+k,d-5,1,8,'#b8c4c3')}
 box(u,d,b-a,2,'#1c2830')
 }else if(v)wall(u-t/2,d,t,b-a)
 else wall(u,d-t/2,b-a,t)
 }
 for(let center of open){
 let span=outer?47:bars?32:37
 panel(prev,center-span);prev=center+span
 let [u,d]=at(x+(v?0:center),y+(v?center:0))
 doors.push({x:u,y:d,v,a:v?pi/2:0,outer,span,cell:bars})
 rot(u,d,v?pi/2:0,()=>{box(-span,-4,span*2,8,'#262d36');box(-span,-3,span*2,2,'#8f8774')})
 }
 panel(prev,n)
 }
 function H(...a){divider(false,...a)}
 function V(...a){divider(true,...a)}
 function prop(x,y,w,h,col,name){
 let [u,v]=at(x,y);counter(u,v,w,h,col);furnitureRect(u,v,w,h)
 if(name){searchable(u,v,w,h,name,col);furnitureLoot.at(-1).police=true}
 }
 function desk(x,y){
 prop(x,y,78,34,'#88664d','Desk')
 box(X+x+7,Y+y+5,33,13,'#18212c');box(X+x+10,Y+y+6,26,6,'#587986')
 box(X+x+14,Y+y+21,26,7,'#292e35');box(X+x+53,Y+y+7,15,20,'#beb7a1')
 for(let i=0;i<4;i++)box(X+x+55,Y+y+10+i*4,10,1,'#5e6264')
 }
 function locker(x,y,n=4){
 prop(x,y,n*22,29,'#536875','Lockers')
 for(let j=0;j<n;j++){let u=X+x+22*j;box(u,Y+y,2,29,'#17232c')
 for(let k=0;k<3;k++)box(u+6,Y+y+5+k*3,12,1,'#192027')
 box(u+4,Y+y+19,5,3,'#c3bd9b')}
 }
 function seat(x,y,n=3){
 prop(x,y,27*n,23,'#222c33')
 for(let j=0;j<n;j++){box(X+x+27*j+1,Y+y,24,18,'#495d6d');box(X+x+27*j+1,Y+y+15,24,4,'#253442')}
 }
 function stencil(x,y,s){label(s,X+x,Y+y,13,'#dde4d57a','center')}
 // North range of cells, booking, dispatch, briefing and command offices.
 for(let j=0;j<6;j++){
 let x=j*150
 tile(x,0,150,227,j%2?'#3a4045':'#42474a',15)
 if(j)V(x,0,228)
 H(x,228,150,[96],false,true)
 prop(x+16,20,38,105,'#6c7370')
 box(X+x+18,Y+23,34,95,'#79878a');box(X+x+20,Y+25,30,21,'#b2aea1')
 for(let i=0;i<4;i++)box(X+x+18,Y+70+11*i,34,2,'#343c48')
 prop(x+103,19,27,28,'#838b86');dot(X+x+116,Y+38,11,'#b8b9ae');dot(X+x+116,Y+38,7,'#4b565d')
 if(j===3||j===5){
 for(let [i,[u,v]] of [[17,151],[102,83],[62,18]].entries()){
 let [a,b]=at(x+u,v)
 furnitureRect(a,b,30,30);cargoCrate(a,b,30,30,'#667350');searchable(a,b,30,30,'Box','#667350')
 furnitureLoot.at(-1).cache=i+1
 }
 }
 stencil(x+83,181,'C0'+(j+1))
 }
 V(900,0,474,[303]);H(0,474,900,[205,732]);H(0,365,430,[348]);V(430,365,109)
 for(let j=0;j<3;j++)locker(22+j*122,382)
 desk(520,390);desk(675,390);stencil(431,310,'DETENTION   /   01 — 06')
 for(let [x,width,name] of [[900,360,'BOOKING'],[1260,340,'DISPATCH'],[1600,450,'BRIEFING'],[2050,350,'COMMAND']]){
 if(x!==900)V(x,0,474)
 tile(x+8,10,width-16,454,x===2050?'#55473f':'#334552',x===2050?11:23)
 H(x,474,width,[width/2]);stencil(x+width/2,438,name)
 locker(x+22,21,5)
 if(x===1600){
 for(let k=0;k<3;k++)for(let a of [36,256])seat(x+a,160+k*78,5)
 prop(x+170,42,134,36,'#674b38');box(X+x+155,Y+12,164,10,'#a9b3ac')
 }else{
 desk(x+32,155);desk(x+width-119,155)
 if(x===1260){desk(x+32,300);desk(x+width-119,300)}
 else{seat(x+24,341);locker(x+width-109,325)}
 }
 }
 tile(0,484,w,130,'#4c5759',32)
 for(let k of [502,594]){box(X+10,Y+k,w-20,3,'#bd9e6099');box(X+10,Y+k+4,w-20,1,'#202933')}
 for(let x of [235,682,1195,1702,2220])lamp(X+x,Y+548,'#bad7da',143)
 // Evidence tiers and forensics on the west, interview suites to the east.
 for(let [x,n,name] of [[0,460,'EVIDENCE'],[460,380,'FORENSICS'],[1640,380,'RECORDS'],[2020,380,'INVESTIGATIONS']]){
 tile(x,625,n,485,x===460?'#475759':'#3e4049')
 H(x,622,n,[n/2])
 if(x!==0)V(x,622,488,[244])
 stencil(x+n/2,684,name)
 if(x===0||x===1640){
 for(let j=0;j<3;j++){
 let u=x+40+j*(n-154)/2
 for(let y of [728,964]){
 prop(u,y,74,101,'#51493f','Cabinet')
 for(let m=0;m<3;m++)for(let l=0;l<3;l++){
 box(X+u+4+l*23,Y+y+3+m*33,20,29,['#73614a','#877b60','#715044'][(m+j+l)%3])
 box(X+u+7+l*23,Y+y+6+m*33,12,6,'#c0b592')
 }
 }
 }
 }else{
 for(let u of [x+40,x+n-120])desk(u,732)
 H(x,920,n,[n/2]);V(x+n/2,920,190,[92])
 for(let u of [x+25,x+n-101]){prop(u,985,70,45,'#746458');seat(u+8,1044,2)}
 }
 }
 V(840,622,638,[244]);H(840,622,800,[400])
 tile(850,632,780,618,'#4b5051',34)
 for(let x of [920,1380]){
 desk(x,864);desk(x+81,864)
 prop(x,900,159,13,'#334552')
 for(let y of [998,1065,1132])seat(x+12,y,5)
 locker(x+18,660,6)
 }
 stencil(1240,1015,'BLACKWATER    /    POLICE')
 for(let r of [59,53,32]){ctx.beginPath();ctx.arc(X+1240,Y+917,r,0,pi*2);ctx.lineWidth=3;ctx.strokeStyle='#bba76b77';ctx.stroke()}
 poly(Array.from({length:12},(_,i)=>at(1240+Math.sin(i*pi/6)*(i%2?24:46),917+Math.cos(i*pi/6)*(i%2?24:46))),'#aa935a99')
 lamp(X+1240,Y+904,'#f1d8aa',177)
 unlit.push({x:X+9,y:Y+630,w:443,h:470},{x:X+1610,y:Y+10,w:430,h:455})
 V(1640,1110,150);H(0,0,w,[1110],true);V(0,0,1110,[545],true);V(w,0,1110,[545],true)
 H(0,1110,840,[],true);H(1640,1110,760,[],true);H(840,1260,800,[400],true)
 // Patrol parking, marked bays and a striped public approach.
 for(let x of [12,1672]){
 tile(x,1133,720,195,'#2b3843',82)
 for(let j=0;j<=8;j++)box(X+x+8+j*88,Y+1140,2,140,'#b6b6a780')
 for(let j of [0,2,3,6]){
 car(X+x+52+j*88,Y+1210,true,'#1a2c42')
 Object.assign(cars.at(-1),{police:true,beacon:j===3||x===1672&&j===0,model:0})
 }
 }
 for(let j=0;j<10;j++)box(X+1170+j*15,Y+1290,8,92,'#ccc5a677')
 for(let x of [890,1590]){planeTree(X+x,Y+1323);lamp(X+x,Y+1323,'#ffc179',132)}
 for(let x of [1136,1344]){box(X+x-44,Y+1272,88,23,'#111e36');label('POLICE',X+x,Y+1290,18,'#d1e7f3','center','Impact')}
}
buildPrecinct()

function memorialPark(){
 let {x,y,w,h}=park
 area(x-24,y-24,w+48,h+48,'#535a5c',24)
 box(x,y,w,h,'#273f37')
 for(let i=0;i<13500;i++){
 let u=x+rnd(w),v=y+rnd(h)
 box(u,v,2+rnd(8),1+rnd(4),i%4?'#8e93432e':'#09182e6a')
 }
 const paths=park.paths=[
 [[0,590],[400,590],[900,660],[1320,456],[1610,440],[1880,280]],
 [[1000,1310],[1050,1090],[900,660],[700,330],[720,0]],
 [[0,1050],[376,952],[900,660],[1430,926],[1880,1070]],
 [[230,0],[400,590],[376,952],[240,1310]],
 [[1320,0],[1320,456],[1430,926],[1560,1310]],
 [[376,952],[668,1130],[1050,1090],[1430,926]],
 [[400,590],[700,330],[1040,252],[1320,456]]]
 ctx.save();ctx.lineJoin=ctx.lineCap='round'
 for(let [width,color] of [[84,'#152823'],[77,'#757461'],[70,'#554f44'],[64,'#655e50']]){
 for(let path of paths){
 ctx.beginPath();for(let [u,v] of path)ctx.lineTo(x+u,y+v)
 ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 }
 ctx.restore()
 for(let path of paths)for(let j=1;j<path.length;j++){
 let [a,b]=path[j-1],[u,v]=path[j]
 rot(x+a,y+b,Math.atan2(v-b,u-a),()=>{
 for(let k=0;k<Math.hypot(v-b,u-a);k+=10){
 box(k,rnd(60)-30,4,2,'#ddd4a533')
 box(k,-31,1,62,'#12191e15')
 }
 })
 }
 // A dry stone fountain surrounded by a circular promenade.
 let cx=x+900,cy=y+660
 for(let [r,col] of [[178,'#6c675a'],[171,'#45453f'],[103,'#111619'],[98,'#66685f'],[89,'#383d3c'],[81,'#1a221d'],[43,'#2f3a35'],[39,'#151c19'],[23,'#6f7068'],[16,'#363b3a']])dot(cx,cy,r,col)
 // Stagnant water: scum, floating rubbish and old blood in the basin.
 for(let j=0;j<26;j++){let a=j*2.39,r=46+(j*17)%32;dot(cx+Math.cos(a)*r,cy+Math.sin(a)*r,2+j%4,j%5?'#2a3a2466':'#3d1414aa')}
 for(let j=0;j<5;j++){let a=j*1.3+.4;rot(cx+Math.cos(a)*62,cy+Math.sin(a)*62,a,()=>{box(-4,-2,8,4,'#6a6152');box(-4,-2,8,1,'#8a816e')})}
 for(let j=0;j<32;j++){
 let a=j*pi/16;rot(cx,cy,a,()=>{box(82,0,16,2,'#15212c');box(50+rnd(20),0,6,1,'#7d8a7a40')})
 }
 for(let j=-90;j<90;j+=10){let a=Math.sqrt(96**2-(Math.abs(j)+1)**2);furnitureRect(cx-a,cy+j,2*a,10)}
 for(let [i,j] of [[270,515],[805,860],[1426,364],[1150,1165],[533,390],[1560,873],[750,1038],[675,635]]){
 let u=x+i,v=y+j
 furnitureRect(u-39,v-11,78,22)
 for(let k=-10;k<=10;k+=5)box(u-40,v+k,80,4,k===-10?'#362f28':'#835c40')
 for(let k of [-32,30])box(u+k,v-12,4,25,'#252e36')
 }
 for(let [i,j] of [[315,308],[555,794],[1110,560],[1340,1035],[1630,527],[110,990]]){
 dot(x+i,y+j,10,'#172129');dot(x+i,y+j,5,'#edc894');lamp(x+i,y+j,'#ffc074',125)
 }
 lamp(cx,cy,'#7d8f6e',96)
 let trees=[]
 for(let i=0;i<450&&trees.length<70;i++){
 let u=45+rnd(w-90),v=45+rnd(h-90)
 if(Math.hypot(u-900,v-660)<228||trees.some(([a,b])=>Math.hypot(u-a,v-b)<106))continue
 if(paths.some(path=>path.slice(1).some(([c,d],j)=>{
 let [a,b]=path[j],s=clamp(((u-a)*(c-a)+(v-b)*(d-b))/((c-a)**2+(d-b)**2),0,1)
 return Math.hypot(u-a-(c-a)*s,v-b-(d-b)*s)<98
 })))continue
 if(walls.some(q=>x+u>q.x-55&&x+u<q.x+q.w+55&&y+v>q.y-55&&y+v<q.y+q.h+55))continue
 trees.push([u,v])
 let tx=Math.round(x+u),ty=Math.round(y+v)
 for(let k=0;k<36;k++)box(tx+rnd(98)-49,ty+rnd(92)-46,3,2,k%2?'#bb783879':'#a09b4e66')
 planeTree(tx,ty)
 if(i%3===0)for(let k=0;k<20;k++)dot(tx+rnd(45)-22,ty+rnd(45)-22,7,k%2?'#674734':'#845b34')
 }
}
memorialPark()
for(let [i,q] of cars.filter(v=>!v.police&&v.y>150).entries())if(i%9===3)Object.assign(q,{police:true,model:0,color:'#1a2c42',beacon:i%18===3})
// The two riverbanks share the same road junctions as the older city.
function northBlocks(){
 // Short terraces face the roads. Recessed courtyards and service lanes separate them.
 function terrace(x,y,w,h,style=0){
 let cut=Math.min(32,Math.floor(h/5)),mid=Math.round(w*.56)
 let shapes=[
 [[0,0],[w,0],[w,h-cut],[w-cut,h],[0,h]],
 [[0,cut],[cut,0],[w,0],[w,h],[mid,h],[mid,h-48],[0,h-48]],
 [[0,0],[mid,0],[mid,44],[w,44],[w,h],[0,h]],
 [[0,0],[w,0],[w,h],[w-66,h],[w-66,h-58],[76,h-58],[76,h],[0,h]]
 ]
 let outline=shapes[style%4].map(([u,v])=>[x+u,y+v])
 roof(outline)
 if(style%3===0)return
 // Part of the row has red slate roofs and inset dormers.
 ctx.save();poly(outline,'#211f24');ctx.clip()
 let ridge=y+Math.floor(h*.45),tone=style%2?'#563f40':'#354650'
 box(x,y,w,h,tone);box(x,ridge,w,h,'#0c14276e')
 for(let v=y+3;v<y+h;v+=7){
 box(x,v,w,1,'#0b10194a')
 for(let u=x+v%15;u<x+w;u+=15)box(u,v+1,1,5,'#1416223f')
 }
 for(let u=x+20;u<x+w-33;u+=71){
 box(u+5,ridge+33,34,30,'#10141d99');box(u,ridge+28,31,29,'#1a1e29')
 box(u+3,ridge+31,25,18,'#48515b');box(u+4,ridge+51,22,4,u%3?'#778896':'#fbd391')
 box(u+13,ridge+50,3,6,'#222a35')
 }
 for(let u=x+30;u<x+w-25;u+=119){
 box(u+4,y+49,21,17,'#0b101c66');box(u,y+43,19,18,'#84675c');box(u+2,y+46,15,12,'#252632')
 }
 box(x,ridge-4,w,9,'#151c27');box(x,ridge-3,w,3,'#8d8882')
 ctx.restore();poly(outline,null,'#101521',8);poly(outline,null,'#636571',2)
 }
 function store(x,y,w,h,name,color,kind){
 area(x-16,y-16,w+32,h+32,'#55595c',16)
 storefront(x,y,w,h,name,color,kind)
 // Short canvas awnings flank the open threshold.
 for(let side of [0,1]){
 let u=side?x+w-41:x+11
 box(u,y+h+6,31,20,'#09141d77')
 for(let j=0;j<5;j++){
 box(u+j*6,y+h,6,15,j%2?'#6d695c':color);ctx.globalAlpha=.45;box(u+j*6,y+h,6,15,'#1a1714');ctx.globalAlpha=1
 box(u+j*6,y+h+12,6,4,'#13162277')
 }
 }
 }
 // The southern shopping streets. Leave several walk-through lanes to the old blocks.
 for(let [x,w] of [[2740,453],[3420,675],[4340,965],[5670,731],[6620,1160]])area(x,-351,w,246,'#4a5158',21)
 terrace(2750,-340,198,230,1)
 store(3020,-317,176,201,'Key Cut','#cf925d',3)
 terrace(3418,-344,305,243,3)
 store(3810,-310,242,214,'Gazette','#d08e63',2)
 store(4348,-324,211,190,'Boulangerie','#cf7960',1)
 terrace(4640,-337,286,241,2)
 terrace(4940,-338,265,214,0)
 store(5748,-319,218,188,'Florist','#92bd87',1)
 terrace(6042,-345,310,244,3)
 terrace(6638,-342,302,228,1)
 store(7030,-313,211,196,'Bookshop','#8db7c1',2)
 terrace(7332,-346,400,226,2)
 // Densely built waterfront behind the west wing.
 terrace(894,-1930,378,244,2)
 terrace(1312,-1934,396,222,0)
 store(1765,-1890,183,209,'Dock Store','#dfae6a',3)
 terrace(860,-1632,338,167,1)
 terrace(1270,-1640,438,173,3)
 terrace(1750,-1627,193,170,0)
 terrace(1695,-1260,232,294,1)
 terrace(1645,-897,283,299,2)
 terrace(888,-762,420,189,0)
 terrace(2372,-1940,141,430,1)
 terrace(2368,-1260,147,278,0)
 store(2357,-875,156,196,'Ferry Post','#baac89',3)
 // Park-facing terraces on the east bank, with a footway beside the water.
 terrace(7660,-1930,423,155,1)
 terrace(8498,-1910,317,309,0)
 terrace(8496,-1528,328,276,3)
 terrace(8996,-1934,268,432,2)
 store(9000,-1425,231,193,'Tailor','#c78288',2)
 terrace(7681,-1010,391,205,3)
 terrace(7680,-765,264,206,1)
 store(7995,-764,160,181,'Kiosk','#96c0ca',1)
 terrace(8463,-1012,263,395,2)
 terrace(8860,-555,400,202,0)
 terrace(838,-330,345,208,0)
 terrace(1240,-332,181,175,1)
 terrace(1664,-337,281,202,2)
 terrace(8010,-319,146,188,0)
 terrace(8465,-321,220,180,1)
 terrace(8890,-284,346,149,3)
 // Narrow rear street above the park and precinct.
 for(let [a,b,heights] of [[740,2020,[165,228,152,244,171]],[2320,3930,[241,189,226,145,203,165]],[4260,5770,[202,258,216,147,177,231]],[6150,8200,[184,231,150,221,169,243,159,235]],[8408,9450,[189,225,247,165]]]){
 let n=heights.length
 for(let j=0;j<n;j++){
 let l=Math.round(a+(b-a)*j/n),r=Math.round(a+(b-a)*(j+1)/n)
 terrace(l,-2492,r-l,heights[j]+44,j%4)
 }
 }
 store(3970,-2378,234,215,'Annex Cafe','#d29277',1)
 store(5810,-2408,266,240,'Bike Repair','#8ea9bd',3)
 // Cars park against curbs, rather than in front of the pedestrian crossings.
 for(let [i,[x,y,v]] of [[2880,-487,0],[3622,-418,0],[4910,-485,0],[6128,-486,0],[6878,-419,0],[7348,-488,0],[2653,-1041,1],[5369,-1640,1],[7582,-880,1],[7517,-1478,1],[3085,-2070,0],[5724,-1998,0],[7178,-2071,0],[8735,-1111,0],[1355,-1409,0],[1540,-490,0],[8640,-425,0]].entries())car(x,y,v,['#824738','#997543','#546576','#384b4e','#a39d89'][i%5])
 // Brick plazas and public seating at the park entrances.
 for(let [x,y] of [[5758,-692],[6530,-685],[7090,-680],[5462,-1329],[7480,-852],[6252,-1959]]){
 let vertical=x<5500||x>7400
 area(x-(vertical?18:80),y-(vertical?67:29),vertical?36:160,vertical?134:58,'#635858',12)
 for(let s of [-1,1]){
 let u=x+(vertical?0:65*s),v=y+(vertical?54*s:0)
 dot(u,v,6,'#101923');dot(u,v-1,4,'#939589');dot(u,v-2,2,'#e8c879')
 }
 }
 for(let [x,y] of [[2890,-68],[3748,-139],[4605,-284],[5267,-175],[6020,-110],[6976,-268],[7287,-130],[1390,-650],[1850,-843],[9120,-297],[8118,-893],[8541,-561],[5516,-863],[7385,-712],[2830,-688],[4890,-674]])planeTree(x,y)
}
northBlocks()

for(let [a,b] of [[-400,740]]){
 for(let u=a;u<b;u+=460)for(let v=-OY;v< -375;v+=480){
 let e=Math.min(b,u+460),d=Math.min(-375,v+480)
 // Rooftops are cut back around the bank and its approach.
 let Z={x0:9370,y0:-1900,x1:11610,y1:-375}
 let pieces=u<Z.x1&&e>Z.x0&&v<Z.y1&&d>Z.y0?[[u,v,Math.min(e,Z.x0),d],[Math.max(u,Z.x1),v,e,d],[Math.max(u,Z.x0),v,Math.min(e,Z.x1),Math.min(d,Z.y0)],[Math.max(u,Z.x0),Math.max(v,Z.y1),Math.min(e,Z.x1),d]]:[[u,v,e,d]]
 for(let [x0,y0,x1,y1] of pieces)if(x1-x0>8&&y1-y0>8){roof([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);roofs.at(-1).outskirts=true}
 }
}
frontage(true,740,2020,-OY-8,[-2492,-2492,-2492],1)
frontage(true,2320,8200,-OY-8,Array(16).fill(-2492),1)
frontage(true,8408,9380,-OY-8,[-2492,-2492,-2492],1)
frontage(false,-2492,-375,739,[812,798,829,768,805,776,816,795,796],1)
sealedBus(866,-452,true,'#977251');blockade(815,-1435,true,4);blockade(1550,-2075,true,3);blockade(9120,-2085,true,3)
// Blackwater Savings, laid out after the bank's ground-floor plan. A random generator
// powers it; an electric security door guards the vault hall (the old gym corner). The
// vault needs a 4-digit code from a sticky note hidden in one cabinet, and the thumb
// of the bank official.
const bank={x:9428,y:-1440,w:1400,h:1000,name:'Blackwater Savings',kind:7,power:true,dark:[],gates:[],vault:null,cabs:[],gens:[],loot:[],code:'0000',
 sites:[[150,150],[394,220],[630,100],[100,450],[100,650],[290,470],[433,470],[350,860],[1100,300],[1290,100],[760,450],[593,910]]}
