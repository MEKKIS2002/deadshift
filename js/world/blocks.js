function lane(x,y,w,h){
 backLanes.push({x,y,w,h})
 area(x,y,w,h,'#333b43',19)
 for(let j=1;j<h;j+=10)for(let i=(j%20?5:0);i<w;i+=22){
 box(x+i,y+j,1,9,'#141e2b88');box(x+i,y+j,20,1,'#0b142064')
 if(rnd(1)<.38)box(x+i+1,y+j+1,19,7,'#95918910')
 }
 for(let j=40;j<h;j+=93){
 let u=x+Math.floor(w*.47)
 box(u-13,y+j-7,26,14,'#13191e')
 for(let k=-11;k<12;k+=4)box(u+k,y+j-6,2,12,'#505655')
 }
}
citySteps.push(()=>{
lane(489,38,418,145);lane(643,32,67,231)
roof([[500,42],[644,42],[644,122],[500,122]])
roof([[500,178],[692,178],[692,238],[526,366],[500,338]])
roof([[707,42],[908,42],[908,145],[747,213],[707,173]])
lane(2782,38,370,272)
roof([[2788,42],[2947,42],[2947,198],[2883,198],[2883,234],[2799,234]])
roof([[3011,42],[3140,42],[3140,174],[3011,174]])
roof([[3009,239],[3140,239],[3140,439],[3009,415]])
roof([[2814,298],[2949,298],[2949,407],[2824,388]])
// Waterfront workshops form a crooked back alley between the avenue and the storm drains.
lane(3400,1892,1414,115)
for(let [x,y,w,h] of [[3410,1889,171,65],[3808,1930,172,67],[4049,1870,128,70],[4256,1924,162,75],[4524,1881,160,71]]){
 roof([[x,y],[x+w,y],[x+w,y+h],[x+34,y+h],[x+34,y+h-12],[x,y+h-12]])
}
})
function laneDress(){
 for(let [u,v,a] of [[514,148,0],[669,62,pi/2],[2808,262,0],[2978,92,pi/2],[3123,203,pi],[3583,1974,0],[4391,1900,pi]]){
 rot(u,v,a,()=>{
 for(let j=0;j<97;j++){
 let x=rnd(96),y=3*Math.sin(x*.081)
 box(x,y+rnd(8),2+rnd(8),rnd(4),'#54182772')
 if(j%3===0)dot(x,y+rnd(32)-13,1+rnd(2),'#50162099')
 }
 for(let j=0;j<4;j++)rot(10+j*21,j%2?11:-9,-.12,()=>{
 box(-6,-3,8,6,'#2c1119ab');dot(6,0,4,'#411922ab')
 })
 })
 }
 for(let [x,y] of [[530,127],[597,128],[2903,205],[2823,270],[3036,180],[3474,1959],[4082,1946],[4314,1892]]){
 furnitureRect(x,y,36,22);searchable(x,y,36,22,'Bin','#394d44')
 pixPanel(x,y,36,22,'#364a41',{shadow:true,mat:'metal',seed:x+y})
 // Twin ribbed plastic/steel dumpster lids
 for(let s of [0,1]){
  let lx=x+2+s*16
  pixPanel(lx,y+2,15,14,'#253833',{shadow:false,mat:'metal',seed:lx+y})
  for(let j=0;j<3;j++)box(lx+3+j*4,y+4,2,10,'#3e544b')
 }
 box(x+12,y+17,12,3,'#1a2024');box(x+13,y+18,10,1,'#b5aa86')
 }
}
citySteps.push(()=>{
laneDress()

for(let b of blocks)interior(b)
for(let y of bridges)for(let s of [-1,1])for(let j=0;j<12;j++){
 let x=2034+j*24
 rot(x,y+s*85,.6,()=>box(-4,-6,7,11,'#d0a15288'))
}
})

const unlit=[]

citySteps.push(()=>{
for(let [x,y,v,col] of [[3266,332,1,'#6a767c'],[3598,822,0,'#926052'],[3982,740,0,'#556676'],[4260,318,1,'#c9b679'],[4650,846,0,'#667474'],[3330,1196,1,'#954e46'],[4972,1350,1,'#535e6b'],[3920,1830,0,'#6b7979'],[4610,1712,0,'#b78b50'],[5360,1500,1,'#516277']])car(x,y,v,col)
bus(4430,1770,false,'#b16134')
})

function furnishing(x,y,w,h,kind,face=null){
 if(kind==='desk')searchable(x,y,w,h,'Desk','#705b4e')
 furnitureRect(x,y,w,h)
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h)
 let ang=0,L=w,D=h
 if(face){
  if(kind==='bed'||kind==='cot'){
   if(face==='E'||face==='W'){L=w;D=h;ang=face==='E'?0:pi}
   else{L=h;D=w;ang=face==='S'?pi/2:-pi/2}
  }else{
   if(face==='N'||face==='S'){L=w;D=h;ang=face==='S'?0:pi}
   else{L=h;D=w;ang=face==='W'?pi/2:-pi/2}
  }
 }
 let paint=(ox,oy,W,H)=>{
  let Hsh=wallHash(x,y)
  if(kind==='bed'||kind==='cot'){
   // Steel-framed cot or bed: beveled tubular frame, corner posts, quilted mattress, plump pillow & folded blanket.
   pixPanel(ox,oy,W,H,'#4d545a',{shadow:true,mat:'metal',seed:x+y})
   pixPanel(ox+3,oy+3,W-6,H-6,Hsh<.3?'#847c6a':'#989182',{shadow:false,cut:1,mat:'fabric',seed:x*3+y})
   pixPanel(ox+5,oy+5,16,H-10,'#bab3a0',{shadow:false,cut:1,mat:'fabric',light:.3,dark:-.28,line:-.65,seed:x+y*5})
   box(ox+8,oy+Math.floor(H/2),10,1,'#78726466')
   let blCol=kind==='bed'?'#573f42':'#3e5459',blW=Math.max(10,W-27)
   pixPanel(ox+23,oy+3,blW,H-6,blCol,{shadow:false,cut:1,mat:'fabric',seed:x*7+y})
   box(ox+24,oy+4,4,H-8,'#c4bca6');box(ox+28,oy+4,1,H-8,shadeHex(blCol,-.55))
   for(let i=31;i<W-6;i+=7){box(ox+i,oy+5,1,H-10,shadeHex(blCol,-.35));box(ox+i+1,oy+5,1,H-10,shadeHex(blCol,.22)+'55')}
   if(Hsh>.55){oval(ox+W*.6,oy+H*.5,9+Hsh*6,6,'#4e0c0eb0',.3,ctx);oval(ox+W*.66,oy+H*.62,4,3,'#3a0809c0',0,ctx)}
   if(Hsh>.8){box(ox+W-6,oy+H/2,8,2,'#4e0c0e90');box(ox+W+2,oy+H/2+1,3,3,'#3a080990')}
   for(let u of [ox,ox+W-3]){box(u,oy,3,H,'#181d22');box(u+1,oy+1,1,H-2,'#828c94')}
   for(let [px,py] of [[ox,oy],[ox+W-3,oy],[ox,oy+H-3],[ox+W-3,oy+H-3]]){box(px,py,3,3,'#14181c');box(px+1,py+1,1,1,'#aeb6bc')}
  }else if(kind==='seat'){
   box(ox+2,oy+H/2,W+1,6,'#05091170')
   pixPanel(ox,oy+Math.floor(H/2)-2,W,5,'#363c42',{shadow:false,mat:'metal',seed:x+y})
   for(let i=2;i<W-15;i+=21){
    let k=wallHash(x+i,y)
    if(k<.12){pixPanel(ox+i+3,oy+Math.floor(H/2)-3,13,6,'#20252a',{shadow:false,mat:'metal'});continue}
    let col=k<.5?'#3d4c58':'#4f4940'
    pixPanel(ox+i,oy+2,19,H-4,col,{shadow:true,cut:1,mat:'fabric',seed:x+i+y})
    box(ox+i+2,oy+3,15,4,shadeHex(col,.22));box(ox+i+2,oy+7,15,1,shadeHex(col,-.42))
    box(ox+i,oy+4,2,H-8,'#1b2026');box(ox+i+17,oy+4,2,H-8,'#1b2026')
    if(k>.78){pixPanel(ox+i+4,oy+9,9,7,'#cfc7ae',{shadow:false,mat:'stone',light:.2,dark:-.22,line:-.65});box(ox+i+6,oy+11,5,1,'#5c564a');box(ox+i+6,oy+13,4,1,'#5c564a')}
    else if(k>.62){pixPanel(ox+i+4,oy+8,8,8,['#684432','#3d5264','#545634'][Math.floor(k*30)%3],{shadow:false,cut:1,mat:'fabric'});box(ox+i+6,oy+7,4,2,'#191c20')}
    else if(k>.56){dot(ox+i+12,oy+H/2+1,3,'#1a1e22');dot(ox+i+12,oy+H/2+1,2,'#cfc7ae')}
   }
   if(Hsh>.85)box(ox+W*.4,oy+H-4,W*.25,2,'#4e0c0e90')
  }else{
   pixPanel(ox,oy,W,H,'#5a4c42',{shadow:true,mat:'wood',seed:x*13+y*7})
   for(let i=16;i<W-22;i+=48){
    stampProp(monitorSprite(Hsh<.45,false),ox+i,oy+9)
    if(H>=26)stampProp(keyboardSprite(16),ox+i+1,oy+H-8)
   }
   for(let k=0;k<3;k++)rot(ox+W-17+k*2,oy+9+k*2,k*.35-.35,()=>{
    box(-5,-6,10,12,'#1b1d20');box(-4,-5,8,10,'#c6bfa8');box(-3,-3,6,1,'#6b665c');box(-3,0,5,1,'#6b665c')
   })
   dot(ox+W-8,oy+H-7,3.5,'#181c20');dot(ox+W-8,oy+H-7,2.5,'#dad2be');dot(ox+W-8,oy+H-7,1.5,'#42291c')
   if(Hsh>.82)oval(ox+W*.45,oy+H*.5,6,4,'#4e0c0ea0',0,ctx)
  }
 }
 if(ang)rot(x+w/2,y+h/2,ang,()=>paint(-L/2,-D/2,L,D))
 else paint(x,y,w,h)
}
function complex(x,y,w,h,name,type){
 let apartment=type===0,hospital=type===1
 blocks.push({x,y,w,h,name,kind:5,residential:apartment})
 area(x-19,y-19,w+38,h+38,'#48515a',26)
 area(x,y,w,h,['#413c42','#34474b','#383e48'][type],32)
 let north=y+Math.floor(h*.39),south=north+122,center=x+w/2
 civicShell(blocks.at(-1))
 for(let i=0;i<2;i++)box(x+14,north+18+86*i,w-28,3,['#94745a','#6caaaa','#bea357'][type])
 let n=apartment?3:hospital?3:5
 for(let j=0;j<n;j++){
 let a=x+Math.floor(w*j/n),b=x+Math.floor(w*(j+1)/n),width=b-a
 if(j)wall(a-9,y+4,18,north-y)
 partition(a,north,width,false,width/2)
 let dark=apartment?j!==1:hospital?j===0:j===3
 if(dark)unlit.push({x:a+6,y:y+7,w:width-12,h:north-y-14})
 else lamp(a+width/2,y+74,hospital?'#8fcaff':'#ffbe7a',155)
 if(type<2){
 furnishing(a+12,y+47,66,46,apartment?'bed':'cot')
 if(hospital)furnishing(a+12,y+118,66,46,'cot')
 else {box(a+39,y+125,108,52,'#88494c58');box(a+43,y+129,100,44,'#573942')}
 if(!hospital||j!==2)furnishing(b-66,y+45,54,30,'desk')
 if(j!==1&&!(hospital&&j===2))wall(b-65,y+94,64,12)
 }else{
 furnishing(a+12,y+48,82,27,'seat');furnishing(a+12,y+125,82,27,'seat');if(j!==0)furnishing(b-81,y+48,69,35,'desk')
 }
 label((apartment?'APT ':hospital?'WARD ':'GATE ')+(j+1),a+width*.5,north+34,12,'#9db6bd2e','center')

 if(dark)loot.push({x:b-51,y:north-48})
 }
 let side=Math.floor(w*.26)
 for(let j of [0,1]){
 let a=j?x+w-side:x
 wall((j?a:a+side)-9,south,18,y+h-south)
 partition(a,south,side,false,side/2)
 furnishing(a+12,south+51,Math.min(90,Math.floor(side/2)-37),28,j?'desk':'seat')
 furnishing(a+side-12-Math.min(93,Math.floor(side/2)-37),y+h-72,Math.min(93,Math.floor(side/2)-37),34,j?'seat':'desk','N')
 if(j===0)unlit.push({x:a+7,y:south+7,w:side-14,h:y+h-south-14})
 else lamp(a+side/2,south+90,'#ffc282',137)
 label(j?'OFFICE':'STORAGE',a+side/2,south-24,11,'#9daeb22a','center')
 }
 let lobbyW=w-2*side
 for(let s of [-1,1]){
 let a=center+s*lobbyW*.315
 furnishing(a-43,south+65,86,29,s===1?'desk':'seat')
 lamp(a,y+h-45,['#ffb964','#73cddd','#fbbf71'][type],150)
 if(type===2){furnishing(a-63,south+148,126,29,'seat');furnishing(a-63,south+203,126,29,'seat')}
 }
 label(name.toUpperCase(),center,south+30,23,'#b7c7c61c','center','Impact')
 label('L O B B Y',center,y+h-52,13,'#d4c8ad24','center')
 for(let s of [-1,1])lamp(center+s*w*.28,north+58,'#91b4bb',170)

}
function eastWing(b){
 let {x,y,w,h,name}=b,flat=name==='Ash Court',med=name==='St. Alder',rail=!flat&&!med
 let n=rail?5:3,center=x+w/2,mid=y+Math.floor(h*.39)+61,side=Math.floor(w*.26),south=mid+61
 let col=flat?'#e8ae76':med?'#72d5cb':'#ffbd58'
 function sign(x,y,w,text){
 counter(x,y,w,17,'#14232a');box(x+3,y+1,w-6,2,col+'70');label(text,x+w/2,y+13,9,col+'90','center')
 for(let i=0;i<w/5;i++)box(x+2+rnd(w-4),y+2+rnd(13),1+rnd(3),1,'#0b1015b0')
 if(rnd(1)<.3){let u=x+4+rnd(w-14);box(u,y+3,8,11,'#0d1418')}
 }
 function bag(x,y,tone){
 box(x+4,y-3,8,5,'#121c26');counter(x,y,17,13,tone);box(x+4,y,2,10,'#b9a273');box(x+11,y,2,10,'#b9a273')
 }
 for(let j=0;j<n;j++){
 let a=x+Math.floor(w*j/n),right=x+Math.floor(w*(j+1)/n),m=(a+right)/2
 if(flat){
 for(let k=0;k<3;k++)box(a+42+5*k,y+129+5*k,102-10*k,2,'#c3886077')
 for(let k=0;k<5;k++)rot(a+92,y+150,k*pi/5,()=>box(-21,-2,42,4,'#9f73626e'))
 furnitureRect(right-46,y+127,31,53);searchable(right-46,y+127,31,53,'Cabinet','#804945');counter(right-46,y+127,31,53,'#804945')
 for(let k=0;k<2;k++)counter(right-42,y+130+23*k,22,21,'#9a5d53')
 plant(right-32,y+24)
 box(a+16,y+11,57,19,'#13212b');box(a+19,y+12,51,4,'#799694')
 for(let k=0;k<4;k++)box(a+21+k*11,y+19,9,8,['#71695c','#987755','#926254','#806c53'][k])
 sign(a+13,mid-69,52,'0'+(j+1))
 }else if(med){
 for(let v of [y+48,y+119]){
 for(let k of [-1,1])box(a+23,v+21+k*21,49,2,'#bdc7bc')
 counter(a+82,v+4,14,17,'#7d8c8b');box(a+84,v+6,10,9,'#14252a')
 for(let i=0;i<9;i++)box(a+85+i,v+10+Math.sin(i*2)*2,1,1,'#66f2b5')
 dot(a+88,v+34,4,'#909eaa');dot(a+88,v+34,2,'#4b636a')
 }
 if(j<2){furnitureRect(right-44,y+128,31,46);searchable(right-44,y+128,31,46,'Medicine cabinet','#92a6a1');counter(right-44,y+128,31,46,'#92a6a1');medCross(right-29,y+149,9,'#b64e4c')}
 medCross(m,mid-121,16,'#bc736658')
 sign(a+12,mid-69,61,'WARD 0'+(j+1))
 }else{
 for(let v of [y+47,y+124])for(let k=0;k<4;k++){box(a+15+21*k,v+5,14,3,'#96aaab');box(a+16+21*k,v+22,12,2,'#192733')}
 if(j!==0){
 furnitureRect(right-74,y+123,53,29);searchable(right-74,y+123,53,29,'Cabinet','#263040');counter(right-74,y+123,53,29,'#263040')
 bag(right-72,y+131,'#925447');bag(right-48,y+128,'#7e8353')
 }
 sign(a+11,mid-70,66,'GATE 0'+(j+1))
 }
 for(let v of [mid-43,mid+39])for(let d=0;d<4;d++)box(m-20+d*12,v,8,3,col+'94')
 }
 for(let j=0;j<2;j++){
 let a=j?x+w-side:x,roomW=side
 if(!j){
 for(let i=0;i<(rail?3:1);i++){
 let u=a+17+i*40,v=y+h-54
 furnitureRect(u,v,34,34);searchable(u,v,34,34,'Box',rail?'#746752':'#97664a');cargoCrate(u,v,34,34,rail?'#746752':'#97664a')
 }
 }else{
 for(let i=0;i<3;i++){
 let u=a+roomW-28,v=south+22+i*26
 counter(u,v,16,25,'#627378');box(u+2,v+5,9,4,'#c7cab0');box(u+3,v+15,10,2,'#142531')
 }
 }
 }
 let left=x+side,right=x+w-side
 if(rail){
 for(let dir of [-1,1]){
 let u=center+dir*107
 furnitureRect(u-11,south+101,22,100);searchable(u-11,south+101,22,100,'Cabinet','#596166');counter(u-11,south+101,22,100,'#596166')
 for(let j=0;j<11;j++)box(u-8,south+106+j*8,16,4,'#222939')
 bag(u-8,south+118,'#a54831');bag(u-7,south+158,'#85713f')
 stencils(u-24,south+208,50,'#e3ae5b')
 }
 for(let i=0;i<8;i++)for(let dir of [-1,1])box(center+dir*44,mid+103+i*25,3,17,'#c99a47')
 for(let j=0;j<2;j++){
 let u=j?right-112:left+24
 sign(u,south+11,89,j?'DEPARTURES':'ARRIVALS')
 for(let i=0;i<3;i++){box(u,south+28+6*i,89,6,'#192632');for(let k=0;k<6;k++)box(u+5+k*14,south+29+6*i,8,2,k===4?'#de6344':'#bfa367')}
 }
 }else if(med){
 medCross(center,mid,27,'#c3756980');sign(right-98,south+35,84,'TRIAGE')
 furnitureRect(left+18,y+h-65,65,35);searchable(left+18,y+h-65,65,35,'Cabinet','#839190');counter(left+18,y+h-65,65,35,'#839190')
 medCross(left+39,y+h-48,10,'#a14943');register(left+68,y+h-50)
 for(let u of [left+21,right-21])plant(u,south+24)
 }else{
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
 let u=left+13+i*18,v=y+h-66+j*12
 box(u,v,17,11,'#806957');box(u+3,v+3,10,2,'#dcc69b');box(u+3,v+6,9,2,'#231f24')
 }
 for(let u of [left+25,right-25])plant(u,south+30)
 area(center-48,y+h-92,96,24,'#715341',9);box(center-43,y+h-88,86,16,'#453636')
 }
 for(let k=0;k<42;k++){
 let u=x+18+rnd(w-36),v=mid-40+rnd(80)
 rot(u,v,rnd(4),()=>{box(-4,-3,8,5,'#dad1b953');box(-3,-2,5,1,'#3936427d')})
 }
}


citySteps.push(()=>{
complex(4364,48,756,552,'St. Alder',1)
complex(3480,974,1260,632,'Union Terminal',2)
for(let b of blocks.filter(q=>q.kind===5))eastWing(b)
})
// Years of abandonment over every public interior: stains, water damage, cracks,
// rubbish, and blood that was dragged from room to room.
function decay(b){
 let {x,y,w,h}=b,R=seeded(x*13+y*7)
 let pts=b.shape?b.shape:[[0,0],[w,0],[w,h],[0,h]]
 ctx.save();ctx.beginPath();pts.forEach(([u,v],i)=>i?ctx.lineTo(x+u,y+v):ctx.moveTo(x+u,y+v));ctx.closePath();ctx.clip()
 let free=(u,v,r=6)=>!walls.some(q=>u>q.x-r&&u<q.x+q.w+r&&v>q.y-r&&v<q.y+q.h+r)
 for(let i=0;i<w*h/7000;i++){
  let u=x+R()*w,v=y+R()*h,r=20+R()*55,g=ctx.createRadialGradient(u,v,0,u,v,r)
  g.addColorStop(0,R()<.5?'rgba(20,14,10,.34)':'rgba(10,16,14,.3)');g.addColorStop(1,'rgba(0,0,0,0)')
  ctx.fillStyle=g;ctx.fillRect(u-r,v-r,2*r,2*r)
 }
 for(let i=0;i<w*h/26000;i++){
  let u=x+R()*w,v=y+R()*h,r=30+R()*40
  ctx.strokeStyle='rgba(30,26,20,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(u,v,r,0,pi*2);ctx.stroke()
  ctx.strokeStyle='rgba(20,16,12,.25)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(u+3,v+2,r*.75,0,pi*2);ctx.stroke()
 }
 for(let i=0;i<w*h/16000;i++){
  let u=x+R()*w,v=y+R()*h,a=R()*pi*2
  for(let k=0;k<12;k++){box(u,v,1,1,'#0b0d0fc0');u+=Math.cos(a)*3;v+=Math.sin(a)*3;a+=(R()-.5)*.9}
 }
 for(let i=0;i<w*h/36000;i++){
  let u=x+30+R()*(w-60),v=y+30+R()*(h-60)
  if(!free(u,v,10))continue
  let style=Math.floor(R()*6),pal=['#2b0608','#3c090a','#4a0c10','#350d0b'][Math.floor(R()*4)]
  let edge=pal+'b8',core=pal+'de',a=R()*pi*2
  if(style===0){
   // Irregular multi-lobe coagulated arterial pool (no drag tail)
   let lobes=5+Math.floor(R()*5)
   for(let k=0;k<lobes;k++){let ang=R()*pi*2,d=R()*11;oval(u+Math.cos(ang)*d,v+Math.sin(ang)*d,4+R()*8,3+R()*6,edge,R()*3,ctx)}
   oval(u,v,6+R()*5,4+R()*4,core,a,ctx)
   for(let k=0;k<5;k++){let sa=R()*pi*2,sd=10+R()*16;if(free(u+Math.cos(sa)*sd,v+Math.sin(sa)*sd,2))oval(u+Math.cos(sa)*sd,v+Math.sin(sa)*sd,1+R()*2,1+R()*1.5,edge,sa,ctx)}
  }else if(style===1){
   // Directional high-velocity spray fan + mist droplets
   let drops=12+Math.floor(R()*10)
   oval(u,v,4+R()*3,3+R()*2,core,a,ctx)
   for(let k=0;k<drops;k++){
    let sa=a+(R()-.5)*.95,sd=8+R()*48,px=u+Math.cos(sa)*sd,py=v+Math.sin(sa)*sd
    if(!free(px,py,2))continue
    oval(px,py,1.4+R()*3.2,0.8+R()*1.4,k%3?edge:core,sa,ctx)
   }
  }else if(style===2){
   // Twin smeared drag tracks / scuffed skid (wide organic smear, not thin tadpole)
   oval(u,v,7+R()*4,5+R()*3,edge,a,ctx)
   let len=34+R()*58,perp=a+pi/2
   for(let t=6;t<len;t+=3){
    let f=1-t/len,px=u+Math.cos(a)*t,py=v+Math.sin(a)*t
    if(!free(px,py,2))break
    ctx.globalAlpha=.45*f+.12
    for(let s of [-2.8,2.8])oval(px+Math.cos(perp)*s,py+Math.sin(perp)*s,2.2*f+1,1.3*f+.6,pal,a,ctx)
    ctx.globalAlpha=1
    a+=(R()-.5)*.08
   }
  }else if(style===3){
   // Staggered trail of bloody boot prints
   let steps=5+Math.floor(R()*5)
   for(let k=0;k<steps;k++){
    let side=(k%2?1:-1)*5,px=u+Math.cos(a)*(k*15)-Math.sin(a)*side,py=v+Math.sin(a)*(k*15)+Math.cos(a)*side
    if(!free(px,py,2))break
    ctx.globalAlpha=clamp(.85-k/steps*.65,.18,.85)
    rot(px,py,a,()=>{box(-3,-2,5,3,pal);box(3,-1.5,2,2.5,pal)})
    ctx.globalAlpha=1
    a+=(R()-.5)*.14
   }
  }else if(style===4){
   // Scattered drip trail from a bleeding survivor
   let len=28+R()*48,drops=8+Math.floor(R()*8)
   for(let k=0;k<drops;k++){
    let t=k/drops*len,px=u+Math.cos(a)*t+(R()-.5)*6,py=v+Math.sin(a)*t+(R()-.5)*6
    if(!free(px,py,2))continue
    oval(px,py,1.3+R()*2.4,1+R()*2,k<2?core:edge,R()*3,ctx)
   }
  }else{
   // Jagged compact splatter cluster + faint wiped smudge
   for(let k=0;k<9;k++){let px=u+(R()-.5)*22,py=v+(R()-.5)*18;if(free(px,py,2))oval(px,py,1.5+R()*4.5,1+R()*3,k<3?core:edge,R()*3,ctx)}
   let wx=u+Math.cos(a)*14,wy=v+Math.sin(a)*14
   if(free(wx,wy,3)){ctx.globalAlpha=.35;oval(wx,wy,9,4,pal,a,ctx);ctx.globalAlpha=1}
  }
 }
 for(let i=0;i<w*h/1100;i++){
  let u=x+R()*w,v=y+R()*h;if(!free(u,v,1))continue
  let t=R()
  if(t<.35)box(u,v,1+R()*2,1,'#8aa4ac90')
  else if(t<.5)box(u,v,2,1,'#b08a3a')
  else if(t<.75)rot(u,v,R()*3,()=>box(-2,-1,4+R()*3,2,['#5a4e40','#3a3a36','#6a5a3a'][Math.floor(R()*3)]))
  else box(u,v,1,1,'#0a0c0e')
 }
 ctx.restore()
}

citySteps.push(()=>{for(let [x,y] of [[3774,202],[4710,212],[3680,1935],[4180,1150],[4580,1934],[4810,1190],[4900,2290]])loot.push({x,y})})
// Stepped city frontage. Each lot is solid right back to the map boundary.
function frontage(horizontal,near,far,outer,depths,sign){
 let n=depths.length
 for(let i=0;i<n;i++){
 let a=Math.round(near+(far-near)*i/n),b=Math.round(near+(far-near)*(i+1)/n),front=depths[i]
 let cut=15+i%4*8
 let corner=front-sign*cut
 let points=[[a,outer],[b,outer],[b,corner],[b-cut,front],[a+cut,front],[a,corner]]
 if(!horizontal)points=points.map(([x,y])=>[y,x])
 roof(points)
 }
}
citySteps.push(()=>{
frontage(true,-160,740,-375,[-224,-219,-185,-288],1)
frontage(true,2320,2510,-375,[-148],1)
frontage(false,-360,1670,-415,[-165,-280,-395,-395,-245,-316,-395,-395,-360,-230],1)
frontage(false,1870,2626,-415,[-234,-210,-202,-253,-220],1)
})


function sealedBus(x,y,v,col){
 let a=v?pi/2:0
 rect(x-(v?40:114),y-(v?114:40),v?80:228,v?228:80)
 rot(x,y,a,()=>{
 transitRoof(col)
 })
}

function blockade(x,y,v,n){
 for(let j=0;j<n;j++){
 let a=x+(v?0:j*48),b=y+(v?j*48:0)
 rect(a-(v?9:23),b-(v?23:9),v?18:46,v?46:18)
 rot(a,b,v?pi/2:0,()=>{
 box(-23,-10,47,24,'#0d131b99');box(-23,-9,46,18,'#58585a');box(-22,-7,44,12,'#98988f')
 box(-22,-6,44,9,'#d4c494')
 for(let k=-19;k<20;k+=10)poly([[k,-6],[k+5,-6],[k+1,3],[k-4,3]],'#a64933')
 box(-21,4,42,2,'#313038');dot(15,-2,2,'#ffce77')
 })
 }
}

citySteps.push(()=>{
for(let [x,y] of [[640,2550],[1340,2552],[2240,2552],[3220,2555],[4130,2552]]){
 for(let j=0;j<5;j++)box(x+j*44,y-33,2,47,'#b7b19080')
 box(x,y+12,178,2,'#b7b19080')
 for(let j of [0,3]){box(x+6+j*44,y+6,31,5,'#aa9367');box(x+16+j*44,y+6,9,5,'#272e38')}
}
car(721,2464,false,'#8e453e');car(2150,2463,false,'#416066');car(3990,2465,false,'#9c804a')


sealedBus(11180,786,true,'#9d423b')
sealedBus(-176,1332,true,'#a18239')
sealedBus(5200,2464,false,'#408084')
blockade(5239,345,false,2)
blockade(-144,1700,true,4);blockade(11402,1700,true,4)
blockade(29,2396,false,3);blockade(527,1913,false,3)
blockade(3232,1905,false,4)
blockade(-196,902,true,4);blockade(-151,-91,false,3)
})
// Small stores occupy gaps between the older city blocks.
function storefront(x,y,w,h,name,col,kind){
 blocks.push({x,y,w,h,name,kind:4})
 area(x,y,w,h,'#3d4045',20)
 partition(x,y,w,false,w*.42,true);partition(x,y+h,w,false,Math.floor(w*(name==='Wash & Fold'?.44:.59)),true)
 wall(x-9,y,18,h);wall(x+w-9,y,18,h)
 for(let j=0;j<3;j++){
 let a=x+13,b=y+24+j*38
 furnitureRect(a,b,28,32);if(kind<3)searchable(a,b,28,32,kind===0?'Washer':'Shelf')
 if(kind===0){
  pixPanel(a,b,28,32,'#9aa8a8',{shadow:true,cut:1,mat:'enamel',seed:a+b})
  box(a+3,b+3,22,5,'#2a3238');box(a+5,b+5,6,2,'#c8d0ce');box(a+19,b+5,2,2,'#66e8a4');box(a+22,b+5,2,2,'#d95842')
  dot(a+14,b+19,10,'#171e24');dot(a+14,b+19,9,'#aeb8b8');dot(a+14,b+19,7,'#1a2a36');dot(a+14,b+19,5,'#3d586b');box(a+10,b+16,3,2,'#c4eef8')
 }
 else if(kind===1)products(a,b,28,32,j)
 else if(kind===2){
  pixPanel(a,b,28,32,'#534b54',{shadow:true,mat:'wood',seed:a+b})
  box(a+2,b+3,24,25,'#16141a')
  for(let k=0;k<5;k++){let rc=['#a85f42','#967b4b','#505666','#947a6a','#467564'][k];box(a+3+k*5,b+4,4,23,shadeHex(rc,-.32));box(a+3+k*5,b+4,3,22,rc);box(a+3+k*5,b+7,3,2,'#e2d8be')}
 }
 else {searchable(a,b,28,32,'Box');cargoCrate(a,b,28,32)}
 }
 furnitureRect(x+w-40,y+34,28,79);searchable(x+w-40,y+34,28,79,'Cabinet','#786453');counter(x+w-40,y+34,28,79,'#786453')
 register(x+w-26,y+51);plant(x+w-27,y+91)
 trimBar(x+12,y+h-5,44,4,col)
 label(name.toUpperCase(),x+.53*w,y+h-45,12,col+'98','center','Impact')
 lamp(x+w-51,y+21,col,94)
}
// Build a compact enterable utility/cut-through building with exterior walls, doors and props.
function tinyBuilding(x,y,w,h,name,exits=['S'],fill=null,tone='#3a3e44',lit=true){
 let b={x,y,w,h,name,kind:4};blocks.push(b)
 area(x,y,w,h,tone,18)
 if(exits.includes('N'))partition(x,y,w,false,Math.round(w/2),true);else wall(x-9,y-9,w+18,18)
 if(exits.includes('S'))partition(x,y+h,w,false,Math.round(w/2),true);else wall(x-9,y+h-9,w+18,18)
 if(exits.includes('W'))partition(x,y,h,true,Math.round(h/2),true);else wall(x-9,y,18,h)
 if(exits.includes('E'))partition(x+w,y,h,true,Math.round(h/2),true);else wall(x+w-9,y,18,h)
 if(fill)fill(x,y,w,h)
 if(lit)lamp(x+w/2,y+h/2,'#d89b55',Math.max(76,Math.round(Math.min(w,h)*.72)))
 else unlit.push({x:x+8,y:y+8,w:w-16,h:h-16})
 cityDetail(b)
 return b
}
citySteps.push(()=>{
storefront(690,-233,215,163,'Records','#df80bb',2)
storefront(5312,96,134,182,'Wash & Fold','#64d5e2',0)
storefront(-328,93,150,201,'Parcel Post','#e4a873',3)



// East-South border matching the West edge: continuous stepped frontage, recessed back-alleys & enterable shops ending cleanly above the seawall (y=2550).
frontage(false,-140,250,11615,[11568,11442,11520,11570],-1)
tinyBuilding(11385,268,155,160,'HARDWARE',['W','N','S'],(bx,by)=>{
 counter(bx+18,by+18,62,22,'#5e4f42');furnitureRect(bx+18,by+18,62,22);searchable(bx+18,by+18,62,22,'Shelf','#5e4f42')
 cargoCrate(bx+110,by+114,28,24,'#6d5840');furnitureRect(bx+110,by+114,28,24);searchable(bx+110,by+114,28,24,'Crate','#6d5840')
},'#393e44',true)
frontage(false,250,445,11615,[11572,11572],-1)
frontage(false,445,860,11615,[11486,11568,11438,11530,11570],-1)
blockade(11480,860,true,2)
frontage(false,860,1135,11615,[11570,11456,11568],-1)
tinyBuilding(11360,1155,176,160,'DEPOT ANNEX',['W','N','S'],(bx,by)=>{
 counter(bx+20,by+16,66,22,'#4e545b');furnitureRect(bx+20,by+16,66,22);searchable(bx+20,by+16,66,22,'Locker','#4e545b')
 cargoCrate(bx+128,by+18,28,24,'#63503c');furnitureRect(bx+128,by+18,28,24);searchable(bx+128,by+18,28,24,'Crate','#63503c')
},'#383d42',true)
frontage(false,1135,1335,11615,[11572,11572],-1)
frontage(false,1335,1630,11615,[11446,11568,11490],-1)
frontage(false,1630,1880,11615,[11570,11570],-1)
frontage(false,1880,2215,11615,[11462,11568,11438,11570],-1)
blockade(11480,1975,true,2)
tinyBuilding(11370,2235,168,150,'BOAT SUPPLY',['W','S'],(bx,by)=>{
 counter(bx+24,by+16,60,22,'#534b42');furnitureRect(bx+24,by+16,60,22);searchable(bx+24,by+16,60,22,'Shelf','#534b42')
 cargoCrate(bx+122,by+16,28,24,'#57636c');furnitureRect(bx+122,by+16,28,24);searchable(bx+122,by+16,28,24,'Crate','#57636c')
},'#363e45',true)
frontage(false,2215,2410,11615,[11572,11572],-1)
frontage(false,2410,2528,11615,[11490],-1)
for(let [bx,by] of [[11510,565],[11510,1475]]){furnitureRect(bx,by,24,20);cargoCrate(bx,by,24,20,'#6e5940')}
for(let b of blocks)cityDetail(b)
})

function residence(x,y,w,h,name,plan,flip=false,reserve=false){
 let firstWall=walls.length
 let W=w,H=h
 let sx=w/W,sy=h/H,X=u=>Math.round(x+(flip?W-u:u)*sx),Y=v=>Math.round(y+v*sy)
 let b={x,y,w,h,name,kind:6,residential:true,shape:[],rooms:[],seams:[],last:previousPlans.get(name)}
 blocks.push(b)
 const style=Math.floor(rnd(5)),timber=['#896845','#795243','#766a58','#8c7459','#635d58'][style]
 const fabric=['#5e4442','#2d5055','#584653','#495746','#424c67'][style]
 function floor(u,v,a,d,mat='oak'){
 let left=Math.min(X(u),X(u+a)),top=Y(v),width=Math.abs(X(u+a)-X(u)),height=Y(v+d)-top
 if(mat==='oak'||mat==='walnut'){
 box(left,top,width,height,mat==='oak'?timber:['#50413a','#382f2c','#464144','#544635','#423834'][style])
 for(let j=0;j<height;j+=8){
 box(left,top+j,width,1,'#201b2270')
 for(let k=(j*5)%69;k<width;k+=69){
 let l=Math.min(67,width-k)
 box(left+k,top+j,1,7,'#20182091')
 box(left+k+1,top+j+1,l,6,j%3?'#ffe7a70b':'#14171917')
 if(l>9)box(left+k+3,top+j+3,rnd(l-4),1,'#d7baa11c')
 }
 }
 }else area(left,top,width,height,{bath:'#586567',stone:'#45484b',kitchen:'#59605c',carpet:fabric,porch:'#625e59'}[mat],mat==='bath'?11:18)
 if(width>80&&height>70&&mat!=='porch'){
 ctx.save();ctx.beginPath();ctx.rect(left,top,width,height);ctx.clip()
 let stain=ctx.createRadialGradient(left,top,2,left,top,94)
 stain.addColorStop(0,'#180e19a0');stain.addColorStop(1,'#15121a00')
 box(left,top,94,94,stain)
 for(let k=0;k<14;k++){
 let dx=left+14+rnd(width-28),dy=top+13+rnd(height-26)
 rot(dx,dy,rnd(3),()=>{box(0,0,2+rnd(5),2,k%2?'#180d1477':'#ffe5c338')})
 }
 if(style===1||style===4){
 let dx=left+width*.62,dy=top+height*.46
 for(let j=0;j<15;j++)oval(dx+rnd(54)-27,dy+rnd(37)-18,3+rnd(14),2+rnd(10),style===1?'#270c1370':'#141d2459',rnd(3),ctx)
 for(let j=0;j<5;j++)rot(dx-j*6,dy+j*10,.55,()=>{box(-3,-3,7,5,'#42202989');box(-2,4,4,3,'#35131980')})
 }
 ctx.restore()
 }
 b.rooms.push({x:left+width/2,y:top+height/2})
 }
 let pending=[]
 function prop(...args){pending.push(args)}
 function drawProp(kind,u,v,a,d,variant=0,face=null){
 if(kind!=='rug'&&doors.some(g=>g.span&&Math.abs(g.x-X(u+a/2))<a*sx/2+(g.v?54:32)&&Math.abs(g.y-Y(v+d/2))<d*sy/2+(g.v?32:54)))return
 let x0=Math.min(X(u),X(u+a)),y0=Y(v),l=Math.abs(X(u+a)-X(u)),m=Y(v+d)-y0
 if(kind!=='rug'&&kind!=='porch'){
 // Snap props away from walls in the smaller mirrored floor plans.
 let placed=false
 for(let d of [0,2,4,6,8,12,16]){
 for(let [dx,dy] of [[d,0],[-d,0],[0,d],[0,-d],[d,d],[d,-d],[-d,d],[-d,-d]]){
 let left=x0+dx,top=y0+dy
 if(walls.some(r=>left<r.x+r.w&&left+l>r.x&&top<r.y+r.h&&top+m>r.y))continue
 if(doors.some(g=>g.span&&Math.abs(g.x-left-l/2)<l/2+(g.v?54:32)&&Math.abs(g.y-top-m/2)<m/2+(g.v?32:54)))continue
 x0=left;y0=top;placed=true;break
 }
 if(placed)break
 }
 if(!placed)return
 furnitureRect(x0,y0,l,m);walls.at(-1).prop=kind
 let houseWood=['#6a4d3b','#574334','#776048','#4a3b31','#625244'][style]
 const container={wardrobe:'Wardrobe',counter:'Cupboard',desk:'Desk',drawer:'Drawers',vase:'Vase',box:'Box',washer:'Washer',island:'Kitchen island',halltable:'Console drawers',sidetable:'Nightstand'}[kind]
 if(container)searchable(x0,y0,l,m,container,kind==='counter'||kind==='island'?'#8a8d89':kind==='washer'?'#a9b0ae':houseWood)
 }
 let ang=l<m?pi/2:0,L=Math.max(l,m),D=Math.min(l,m)
 const southFront=['sofa','armchair','tv','desk','wardrobe','drawer','bookcase','fireplace','piano','halltable','sidetable','island','counter','sink','washer','pantry','shower']
 const touch=(rx,ry,rw,rh)=>walls.some(r=>!r.low&&rx<r.x+r.w&&rx+rw>r.x&&ry<r.y+r.h&&ry+rh>r.y)
 if(southFront.includes(kind)){
  if(!face){
   if(l>=m){let tN=touch(x0+2,y0-6,l-4,6),tS=touch(x0+2,y0+m,l-4,6);face=tS&&!tN?'N':'S'}
   else{let tW=touch(x0-6,y0+2,6,m-4),tE=touch(x0+l,y0+2,6,m-4);face=tE&&!tW?'W':'E'}
  }
  if(face==='N'||face==='S'){L=l;D=m;ang=face==='S'?0:pi}
  else{L=m;D=l;ang=face==='W'?pi/2:-pi/2}
 }else if(kind==='bed'||kind==='toilet'){
  if(!face){
   let tW=touch(x0-6,y0+2,6,m-4),tE=touch(x0+l,y0+2,6,m-4),tN=touch(x0+2,y0-6,l-4,6),tS=touch(x0+2,y0+m,l-4,6)
   if(l>=m)face=kind==='toilet'&&(tN||tS)&&!tW&&!tE?(tS&&!tN?'N':'S'):(tE&&!tW?'W':'E')
   else face=kind==='toilet'&&(tW||tE)&&!tN&&!tS?(tE&&!tW?'W':'E'):(tS&&!tN?'N':'S')
  }
  if(face==='E'||face==='W'){L=l;D=m;ang=face==='E'?0:pi}
  else{L=m;D=l;ang=face==='S'?pi/2:-pi/2}
 }
rot(x0+l/2,y0+m/2,ang,()=>{
 ctx.translate(-L/2,-D/2)
 if(kind==='rug'){
 let rv=wallHash(x0+1,y0),rc=variant?fabric:['#5a3033','#66563e','#5e363c','#41454f','#603f31'][style]
 let rInk=shadeHex(rc,-.68),rHi=shadeHex(rc,.24),rDk=shadeHex(rc,-.28)
 // Stitched fringe tufts along left & right ends
 for(let j=3;j<D-3;j+=4){box(-2,j,2,2,'#b8aa8a99');box(L,j,2,2,'#b8aa8a99')}
 box(0,0,L,D,rInk);box(1,1,L-2,D-2,rDk);box(3,3,L-6,D-6,rc)
 box(4,4,L-8,1,rHi+'66');box(4,D-5,L-8,1,rInk+'66')
 if(rv<.34){
  for(let j=6;j<L-6;j+=7)for(let i of [4,D-6])box(j,i,4,2,'#9c8362')
  for(let j=12;j<L-10;j+=12)for(let i=11;i<D-10;i+=11)rot(j,i,.785,()=>box(-2,-2,4,4,'#d8c49428'))
 }else if(rv<.67){
  for(let j=5;j<D-5;j+=6)box(4,j,L-8,2,'#00000028')
  box(4,4,L-8,1,'#b89c7255');box(4,D-5,L-8,1,'#b89c7255')
 }else{
  box(6,6,L-12,D-12,'#00000022');box(8,8,L-16,D-16,rHi+'22')
  box(Math.floor(L/2)-8,Math.floor(D/2)-4,16,8,rHi+'2a')
 }
 if(rv>.75){oval(L*.4,D*.5,Math.min(14,L/5),Math.min(8,D/4),'#2a0a0a66',.3,ctx);oval(L*.48,D*.45,5,3,'#3a0c0c88',0,ctx)}
 if(rv>.5&&rv<.6)for(let j=0;j<5;j++)box(L*.2+j*9,D*.3+(j%2)*6,6,3,'#00000033')
 return
 }
 // Per-house wood tone and a per-piece state so no two homes look alike.
 let hv=wallHash(x0,y0),wood=['#6a4d3b','#574334','#776048','#4a3b31','#625244'][style],woodHi=['#8a6a52','#735a46','#97806a','#63503f','#7e6a58'][style]
 if(kind==='coffee'){
 pixPanel(0,0,L,D,wood,{shadow:true,cut:1,mat:'wood',seed:x0+y0})
 pixPanel(3,3,L-6,D-6,woodHi,{shadow:false,mat:'wood',light:.22,dark:-.24,line:-.55,seed:x0*3+y0})
 if(hv<.34){for(let k=0;k<4;k++){dot(8+k*7,6+(k%2)*6,3,'#14181c');dot(8+k*7,6+(k%2)*6,2,k%2?'#365932':'#6a4422');box(7+k*7,5+(k%2)*6,1,1,'#b8d4a6')}}
 else if(hv<.67)rot(15,D/2,.17,()=>{box(-7,-8,14,17,'#1d1714');box(-6,-7,12,15,'#c4b99f');box(-5,-6,9,6,'#5b4c52');box(-5,2,8,1,'#7a7264');box(-5,4,6,1,'#7a7264')})
 else{dot(14,D/2,5.5,'#161a1e');dot(14,D/2,4.5,'#4b4b48');dot(14,D/2,3,'#1c1b1a');for(let k=0;k<4;k++)box(10+k*2,D/2-5+k,3,1,'#e2dac6')}
 // Coaster & ceramic coffee mug
 box(L-17,5,10,10,'#3b2b20');dot(L-12,10,4.5,'#181c20');dot(L-12,10,3.5,'#dad4c4');dot(L-12,10,2.2,'#452c22');box(L-9,9,2,2,'#dad4c4')
 }else if(kind==='washer'){
 pixPanel(0,0,L,D,'#a9b0ae',{shadow:true,cut:1,mat:'enamel',seed:x0+y0})
 // Control panel strip + dial + detergent drawer + status LEDs
 box(3,3,L-6,6,'#282e36');box(4,4,L-8,4,'#3e464f')
 box(6,5,8,2,'#c8cec6');dot(L-12,6,2,'#aeb6bc');box(L-7,5,2,2,'#68e8a2')
 // Circular chrome-beveled front/top glass drum
 let r=Math.min(13,Math.floor(Math.min(L,D)*.34))
 dot(L/2,D*.58,r+1,'#181e24');dot(L/2,D*.58,r,'#c9ceca');dot(L/2,D*.58,r-2,'#192833');dot(L/2,D*.58,Math.max(3,r-4),'#3f5d70')
 box(L/2-r*.45,D*.58-r*.45,Math.max(2,Math.floor(r*.35)),2,'#cceef8')
 }else if(kind==='pantry'){
 drawFridge(0,0,L,D,'#939d98')
 }else if(kind==='bookcase'){
 pixPanel(0,0,L,D,wood,{shadow:true,mat:'wood',seed:x0+y0})
 box(3,3,L-6,D-6,'#140f0c')
 let R=seeded(x0*11+y0*7)
 for(let i=4;i<L-6;i+=5){
 if(hv<.4&&R()<.35)continue
 let bc=['#2b444e','#7a4b3c','#8a836c','#3e3a4c','#544632','#6e3a3c'][Math.floor(R()*6)]
 let bh=D-8-(R()<.3?2:0)
 box(i,4+(D-8-bh),4,bh,shadeHex(bc,-.34));box(i,4+(D-8-bh),3,bh-1,bc)
 box(i,4+(D-8-bh)+1,3,1,shadeHex(bc,.32));box(i,D-7,3,1,'#d4c298')
 }
 }else if(kind==='bed'){
 // Framed wooden headboard with posts + beveled mattress + plush double pillows + quilted comforter
 pixPanel(0,0,L,D,wood,{shadow:true,mat:'wood',seed:x0+y0})
 pixPanel(5,2,L-7,D-4,hv<.22?'#8c836c':'#b3a992',{shadow:false,cut:1,mat:'fabric',seed:x0*5+y0})
 // Headboard posts on left edge
 box(1,0,5,D,shadeHex(wood,-.65));box(2,1,3,D-2,wood);box(2,1,1,D-2,woodHi)
 for(let py of [0,D-4]){box(1,py,5,4,'#1a1410');box(2,py+1,3,2,woodHi)}
 if(hv<.22){
  // Stripped mattress: tufted buttons, old stains.
  for(let i=12;i<L-6;i+=10)for(let j=6;j<D-4;j+=9){box(i,j,2,2,'#5c5545');box(i,j,1,1,'#3a352a')}
  oval(L*.55,D*.5,10,7,'#5a4a2a66',0,ctx);oval(L*.7,D*.35,6,4,'#4a1a1466',0,ctx)
 }else{
  // Two shaded plush pillows with crease highlights
  for(let j=0;j<2;j++){
   let py=4+j*Math.floor((D-6)/2),ph=Math.max(8,Math.floor((D-10)/2))
   pixPanel(8,py,15,ph,'#c4bba6',{shadow:false,cut:1,mat:'fabric',light:.28,dark:-.28,line:-.65,seed:x0+j*13})
   box(11,py+Math.floor(ph/2),9,1,'#7c756655')
  }
  let sheet=variant?'#536770':fabric,sHi=shadeHex(sheet,.24),sDk=shadeHex(sheet,-.34),sInk=shadeHex(sheet,-.72)
  if(hv>.7){
   poly([[26,2],[L-2,2],[L-2,D-2],[L*.62,D-2],[40,D*.55]],sheet,sInk,1)
   for(let k=0;k<4;k++){box(44+k*9,D*.3+k*3,10,1,sDk);box(44+k*9,D*.3+k*3+1,10,1,sHi+'55')}
  }else{
   pixPanel(26,2,L-28,D-4,sheet,{shadow:false,cut:1,mat:'fabric',seed:x0*7+y0})
   // Turned-down top sheet cuff
   box(27,3,5,D-6,'#c8ba9c');box(27,3,1,D-6,'#e4d9be');box(32,3,1,D-6,sInk)
   for(let i=38;i<L-5;i+=9){box(i,4,1,D-8,sDk+'88');box(i+1,4,1,D-8,sHi+'33')}
  }
  if(hv>.88){oval(L*.6,D*.45,11,8,'#5a0f10b0',.4,ctx);oval(L*.66,D*.6,5,3,'#4a0c0ca0',0,ctx)}
 }
 }else if(kind==='sofa'){
 let col=hv<.33?fabric:hv<.66?(variant?'#526658':'#5e5246'):'#4d362a'
 let armCol=shadeHex(col,-.14),backCol=shadeHex(col,-.08)
 pixPanel(0,0,L,D,col,{shadow:true,cut:1,mat:'fabric',seed:x0+y0})
 // Bolstered backrest along top edge & thick padded side armrests
 pixPanel(2,1,L-4,8,backCol,{shadow:false,cut:1,mat:'fabric',seed:x0+y0+1})
 pixPanel(0,2,7,D-3,armCol,{shadow:false,cut:1,mat:'fabric',seed:x0+y0+2})
 pixPanel(L-7,2,7,D-3,armCol,{shadow:false,cut:1,mat:'fabric',seed:x0+y0+3})
 // Individual seat cushions with piping bevels
 let innerW=L-14,nC=Math.max(2,Math.round(innerW/22)),cw=Math.floor(innerW/nC)
 for(let cIdx=0;cIdx<nC;cIdx++){
  let cx=7+cIdx*cw,wC=cIdx===nC-1?L-7-cx:cw
  if(hv>.82&&cIdx===1){box(cx+1,9,wC-2,D-11,'#10151a');box(cx+3,11,wC-6,D-15,'#22282d');continue}
  pixPanel(cx,9,wC,D-10,col,{shadow:false,cut:1,mat:'fabric',seed:x0+cIdx*17})
 }
 // Optional torn foam or angled throw pillow
 if(hv>.6){let u=12+(hv*97)%Math.max(1,L-30);box(u,11,8,4,'#d8d0b6');box(u+2,12,3,2,'#f2ebd4');box(u+1,10,10,1,'#140f0e')}
 rot(15,14,.28,()=>{pixPanel(-6,-5,12,11,hv<.5?'#8f7758':'#683232',{shadow:false,cut:1,mat:'fabric',seed:x0*9})})
 }else if(kind==='table'){
 let chair=0
 for(let j=12;j<L-9;j+=24)for(let s of [0,D-12]){
  // Some chairs were knocked over in a hurry.
  if(hv>.55&&chair++===1){stampProp(chairSprite(woodHi,'wood'),j,s+(s?13:-3),.9);continue}
  stampProp(chairSprite(woodHi,'wood'),j,s+6,s?0:pi)
 }
 pixPanel(1,8,L-2,D-16,wood,{shadow:true,cut:1,mat:'wood',seed:x0+y0})
 // Ceramic dinner plates, cutlery glints & centerpiece
 for(let j=14;j<L-6;j+=24)for(let s of [16,D-16]){
  if(hv<.3&&(j+s)%3)continue
  dot(j,s,5,'#1a1e22');dot(j,s,4.2,'#cfc8b4');dot(j,s,2.8,'#a39b88');box(j-2,s-2,2,1,'#f2eee0')
  box(j+6,s-3,1,6,'#aeb6bc');if(hv>.8)dot(j+1,s,1.5,'#5a3a22')
 }
 dot(L/2,D/2,5,'#1c1816');dot(L/2,D/2,4,'#7a5c46');dot(L/2,D/2,2.4,'#cf9c4a');box(L/2-1,D/2-1,1,1,'#fff2c2')
 }else if(kind==='plant'||kind==='vase'){
 let u=L/2,v=D/2
 if(kind==='plant')plant(u,v,hv<.45)
 else{
  dot(u+1,v+2,D*.46,'#05091170');dot(u,v,D*.45,'#1a1412');dot(u,v,D*.38,'#8c5842');dot(u,v,D*.28,'#c9aa84');dot(u,v,D*.16,'#3a2926')
  box(u-2,v-3,2,2,'#f0ddc0')
 }
 }else if(kind==='box')cargoCrate(0,0,L,D)
 else if(kind==='toilet'){stampProp(toiletSprite(),L/2,D/2)}
 else if(kind==='shower'){
 pixPanel(0,0,L,D,'#8fa0a4',{shadow:true,cut:1,mat:'enamel',seed:x0+y0})
 pixPanel(4,4,L-8,D-8,'#566b75',{shadow:false,mat:'stone',light:-.14,dark:-.28,line:-.6,seed:x0*2+y0})
 // Subtle tile grid inside shower pan
 for(let i=10;i<L-6;i+=8)box(i,5,1,D-10,'#2e3c4466')
 for(let j=10;j<D-6;j+=8)box(5,j,L-10,1,'#2e3c4466')
 // Brushed chrome floor drain & wall mixer/curtain bar
 dot(L/2,D/2,3.5,'#1b252e');dot(L/2,D/2,2.4,'#96a4aa');box(L/2-1,D/2-1,2,2,'#263038')
 box(6,2,L-12,2,'#222c32');box(6,2,L-12,1,'#dce8e6')
 box(Math.floor(L/2)-4,4,8,3,'#9aa6ac');box(Math.floor(L/2)-2,5,4,1,'#eef6f4')
 }else if(kind==='tv'){
 // Media console underneath + beveled flatscreen/CRT TV & standby LED
 pixPanel(0,0,L,D,wood,{shadow:true,mat:'wood',seed:x0+y0})
 pixPanel(2,2,L-4,D-5,hv<.5?'#363434':'#24282e',{shadow:false,cut:1,mat:'metal',seed:x0*3+y0})
 box(5,4,L-10,Math.max(4,D-10),'#0c121b')
 if(hv>.72){stroke(L*.3,4,L*.45,10,1,'#9fb0b8');stroke(L*.45,4,L*.38,10,1,'#9fb0b8');stroke(L*.6,4,L*.48,9,.8,'#7d8d94')}
 else{box(6,5,L-12,1,'#536775');box(7,6,Math.floor(L*.35),1,'#90b0c244')}
 dot(L-5,D-6,1.3,hv<.5?'#ef6146':'#3a2a28')
 }else if(kind==='wardrobe'||kind==='drawer'){
 pixPanel(0,0,L,D,wood,{shadow:true,mat:'wood',seed:x0+y0})
 for(let i=2,n=0;i<L-11;i+=18,n++){
  let pw=Math.min(16,L-i-2)
  if(hv<.35&&n===1){
   box(i,2,pw,D-4,'#120d0a');box(i+2,D-7,pw-4,5,['#5a4f6a','#7a6a4a','#4a5a5a'][Math.floor(hv*9)%3])
   box(i+3,D-6,pw-6,1,'#ffffff38');continue
  }
  pixPanel(i,2,pw,D-4,woodHi,{shadow:false,mat:'wood',light:.22,dark:-.28,line:-.65,seed:x0+n*19})
  box(i+Math.floor(pw/2)-3,D-6,6,2,'#1e1612');box(i+Math.floor(pw/2)-2,D-6,4,1,'#c7a86e')
 }
 }else if(kind==='desk'){
 pixPanel(0,0,L,D,wood,{shadow:true,mat:'wood',seed:x0+y0})
 // Dark desk blotter mat
 box(4,3,Math.min(28,L-26),D-6,'#23292e')
 if(hv<.5){
  stampProp(monitorSprite(hv<.25,false),16,9)
  if(D>=24)stampProp(keyboardSprite(16),17,D-7)
 }else{
  // Open laptop with glowing screen & keyboard deck
  pixPanel(6,4,17,8,'#282e34',{shadow:false,mat:'metal'});box(8,5,13,5,'#264c56');box(9,6,8,1,'#84e6cf')
  pixPanel(6,12,17,7,'#3a4046',{shadow:false,mat:'metal'});box(8,14,13,3,'#1e2328')
 }
 for(let k=0;k<3;k++)rot(L-16+k*2,9+k*2,k*.35-.35,()=>{box(-5,-6,10,12,'#1b1d20');box(-4,-5,8,10,'#c6bfa8');box(-3,-3,6,1,'#6b665c')})
 dot(L-7,D-7,3,'#181c20');dot(L-7,D-7,2.2,'#d4ccb8');dot(L-7,D-7,1.2,'#452c1e')
 if(hv>.85)box(L-20,D-6,9,2,'#5a0f10a0')
 }else if(kind==='armchair'){
  let col=hv<.33?fabric:hv<.66?(variant?'#526658':'#5e5246'):'#4d362a'
  let armCol=shadeHex(col,-.15),backCol=shadeHex(col,-.09)
  pixPanel(0,0,L,D,col,{shadow:true,cut:1,mat:'fabric',seed:x0+y0})
  pixPanel(2,1,L-4,7,backCol,{shadow:false,cut:1,mat:'fabric',seed:x0+y0+4})
  pixPanel(0,2,6,D-3,armCol,{shadow:false,cut:1,mat:'fabric',seed:x0+y0+5})
  pixPanel(L-6,2,6,D-3,armCol,{shadow:false,cut:1,mat:'fabric',seed:x0+y0+6})
  pixPanel(6,8,L-12,D-9,col,{shadow:false,cut:1,mat:'fabric',seed:x0+y0+7})
  if(hv>.45)rot(L/2,12,.22,()=>{pixPanel(-5,-4,10,8,hv<.72?'#8f7758':'#683232',{shadow:false,cut:1,mat:'fabric',seed:x0*5})})
 }else if(kind==='fireplace'){
  // Stone/brick chimney breast + wooden mantel ledge + glowing or cold ash firebox
  pixPanel(0,0,L,D,'#56514d',{shadow:true,mat:'stone',seed:x0+y0})
  pixPanel(2,2,L-4,7,wood,{shadow:false,mat:'wood',seed:x0+7})
  box(6,D-11,L-12,11,'#141213');box(8,D-9,L-16,8,'#211d1d')
  for(let k=0;k<3;k++)box(12+k*Math.floor((L-28)/3),D-7,9,3,'#38261a')
  if(hv>.35){
   for(let k=0;k<4;k++){box(14+k*Math.floor((L-32)/4),D-6,4,2,'#c8461c');box(15+k*Math.floor((L-32)/4),D-6,2,1,'#ffa63b')}
   box(8,D-2,L-16,2,'#d9622844')
  }else{box(12,D-5,L-24,3,'#4a4c4e88')}
  box(Math.floor(L/2)-4,3,8,4,'#221a16');box(Math.floor(L/2)-2,4,4,2,'#c7a65c')
  for(let cx of [6,L-8]){dot(cx,5,2.2,'#b8984c');dot(cx,5,1,'#e6d288')}
 }else if(kind==='piano'){
  let mah='#42281e'
  pixPanel(0,0,L,D-10,mah,{shadow:true,mat:'wood',light:.26,dark:-.34,line:-.78,seed:x0+y0})
  box(3,2,L-6,1,shadeHex(mah,.34))
  box(Math.floor(L/2)-10,3,20,6,'#1f140f');box(Math.floor(L/2)-8,4,7,5,'#dfd8c2');box(Math.floor(L/2)+1,4,7,5,'#dfd8c2')
  for(let j=5;j<=7;j++){box(Math.floor(L/2)-7,j,5,1,'#6d6658');box(Math.floor(L/2)+2,j,5,1,'#6d6658')}
  box(5,D-15,L-10,6,'#18110e');box(6,D-14,L-12,4,'#ebe4cf')
  for(let kx=8;kx<L-8;kx+=4)if(kx%16!==12)box(kx,D-14,2,2,'#191716')
  pixPanel(Math.floor(L*.24),D-8,Math.floor(L*.52),8,'#2c1b14',{shadow:true,cut:1,mat:'fabric',seed:x0+19})
 }else if(kind==='pool'){
  let felt=hv<.62?'#1f543b':'#5e232a'
  pixPanel(0,0,L,D,'#4a281d',{shadow:true,cut:1,mat:'wood',seed:x0+y0})
  pixPanel(5,5,L-10,D-10,felt,{shadow:false,mat:'fabric',light:.18,dark:-.3,line:-.7,seed:x0+1})
  for(let px of [5,Math.floor(L/2),L-6])for(let py of [5,D-6]){dot(px,py,3.3,'#8a6d36');dot(px,py,2.3,'#0b0e12')}
  let rx=Math.round(L*.72),ry=Math.round(D/2),bCols=['#e2b93c','#2e5c9e','#b8362e','#6a3b7a','#cf6e26','#2c6b42','#1a1d20']
  for(let col=0;col<4;col++)for(let row=0;row<=col;row++){
   dot(rx+col*3.2,ry+(row-col/2)*3.2,1.6,bCols[(col+row)%bCols.length])
  }
  dot(Math.round(L*.25),ry,1.8,'#f2efe4')
  stroke(12,6,L-14,D-9,1.8,'#bfa06a');stroke(L-20,D-11,L-14,D-9,2,'#5e3422');box(11,5,2,2,'#56a8d6')
 }else if(kind==='island'){
  for(let sx of [Math.floor(L*.28),Math.floor(L*.72)])stampProp(chairSprite(woodHi,'stool'),sx,D-6,0)
  pixPanel(0,0,L,D-9,hv<.5?'#85847c':'#6e5038',{shadow:true,cut:1,mat:hv<.5?'stone':'wood',seed:x0+y0})
  pixPanel(6,3,18,D-15,'#9e7a52',{shadow:false,mat:'wood',seed:x0+2})
  box(10,6,8,2,'#d4dce0');dot(Math.floor(L*.56),Math.floor((D-9)/2),4.5,'#262b30');dot(Math.floor(L*.56),Math.floor((D-9)/2),3,'#5c3c2a')
  dot(L-12,Math.floor((D-9)/2),3.5,'#cfc8b4');dot(L-12,Math.floor((D-9)/2),2,'#829658')
 }else if(kind==='sidetable'){
  pixPanel(0,0,L,D,wood,{shadow:true,cut:1,mat:'wood',seed:x0+y0})
  if(hv<.65){
   dot(L/2,Math.floor(D/2)-1,6.5,'#1e1915');dot(L/2,Math.floor(D/2)-1,5.5,'#dfd2ad');dot(L/2,Math.floor(D/2)-1,2,'#f6e59c')
  }else{
   box(4,4,8,6,'#54405c');box(5,5,6,4,'#d9ceb0')
   dot(L-6,D-7,3,'#1a1e22');dot(L-6,D-7,2,'#d4ccb8')
  }
 }else if(kind==='halltable'){
  pixPanel(0,0,L,D,wood,{shadow:true,mat:'wood',seed:x0+y0})
  pixPanel(3,2,L-6,D-5,woodHi,{shadow:false,mat:'wood',light:.2,dark:-.22,line:-.5,seed:x0+11})
  box(6,4,11,D-9,'#26211e');box(8,5,7,D-11,'#c7a45e')
  dot(L-10,Math.floor(D/2),4,'#181512');dot(L-10,Math.floor(D/2),3,'#4a6b48')
 }else{
 // Kitchen counter / sink / stove
 pixPanel(0,0,L,D,hv<.5?'#85847c':'#747068',{shadow:true,mat:'stone',seed:x0+y0})
 if(kind==='sink'||kind==='counter'&&L>60){
  pixPanel(5,4,23,D-8,'#4e5d64',{shadow:false,mat:'metal',light:.26,dark:-.34,line:-.72})
  box(7,6,19,D-12,hv<.4?'#54666b':'#667c85');dot(16,D/2,2,'#1e282e')
  // Chrome gooseneck faucet + plates
  box(14,2,5,3,'#262e34');box(15,2,3,8,'#cfd8d6');box(15,2,1,8,'#ffffffaa')
  if(hv<.4)for(let k=0;k<3;k++){dot(11+k*5,D/2,3.2,'#1e2428');dot(11+k*5,D/2,2.4,'#cfc8b4')}
 }
 if(kind==='counter'&&L>60&&hv>.8){box(34,5,10,2,'#d4dce0');box(32,5,3,2,'#2a1a12');oval(40,D-8,6,3,'#5a0f10a0',0,ctx)}
 if(kind==='counter'&&L<=60){
  pixPanel(5,5,L-10,D-10,'#a68358',{shadow:false,mat:'wood',seed:x0+L})
  dot(L/2-1,D/2,5,'#5c723c');dot(L/2+4,D/2+2,3,'#9e4234');box(L/2-6,D/2-3,7,2,'#cbd2d6')
 }
 if(L>62){
  // 4-burner stovetop with cast-iron grates
  pixPanel(L-30,3,26,D-6,'#262b30',{shadow:false,mat:'metal',seed:x0+99})
  for(let i of [11,23])for(let s of [8,D-8]){
   dot(L-i,s,4.5,'#111519');dot(L-i,s,3.2,'#4a4e54');dot(L-i,s,1.5,'#161a1e')
   box(L-i-4,s,8,1,'#62686e');box(L-i,s-4,1,8,'#62686e')
  }
 }
 }
 })
 }
 function segment(u,v,endX,endY,door,outer=false){
 let vertical=u===endX,q=vertical?X(u):Y(v),at=vertical?Y:X
 let a=at(vertical?v:u),z=at(vertical?endY:endX)
 if(a>z)[a,z]=[z,a]
 let depth=outer?14:10
 function solid(i,j){
 if(j<=i)return
 if(vertical)wall(q-depth/2,i,depth,j-i)
 else wall(i,q-depth/2,j-i,depth)
 if(!outer)rot(vertical?q:i,vertical?i:q,vertical?pi/2:0,()=>{
 // Plaster and wallpaper vary by house; scuffs, holes and blood vary by stretch.
 let n=j-i,pal=[['#5d584d','#7a7262','#3d3a33'],['#4b5350','#66706b','#313734'],['#5a4946','#77615d','#3b2f2d'],['#51564a','#6c7262','#34382f'],['#4e5160','#696d7d','#33353f']][style]
 box(0,-6,n,12,'#141113')
 box(0,-4,n,8,pal[0]);box(0,-4,n,2,pal[1]);box(0,3,n,1,pal[2])
 for(let k=3;k<n-2;k+=style%2?5:8)box(k,-2,1,5,'#0000001c')
 for(let k=0;k<n/30;k++){let u=rnd(Math.max(1,n-8));box(u,-3,3+rnd(6),5,'#16120f40')}
 if(n>30&&rnd(1)<.28){let u=4+rnd(n-16);box(u,-4,7,4,'#080606');box(u+1,-3,5,1,'#3a2e24');box(u+2,-1,1,2,'#6b604f')}
 if(n>30&&rnd(1)<.14){let u=4+rnd(n-20);box(u,-4,12,2,'#560e0fb0');box(u+3,-2,1,3,'#460b0b');box(u+8,-2,1,2,'#460b0b')}
 })
 if(outer)walls.at(-1).facade=true
 }
 if(door==null)return solid(a,z)
 let mid=at(door),span=outer?35:30
 solid(a,mid-span);solid(mid+span,z)
 rot(vertical?q:mid,vertical?mid:q,vertical?pi/2:0,()=>{
 box(-span,-5,span*2,10,'#1a1512c0');box(-span,-3,span*2,6,'#4a3c30')
 box(-span,-3,span*2,1,'#665443');for(let i=-span+4;i<span-4;i+=9)box(i,-1,4,1,'#2a211b')
 for(let i of [-span,span]){
 box(i-3,-depth/2-2,6,depth+4,'#120f0d')
 box(i-2,-depth/2-1,4,depth+2,'#4c3e32')
 }
 })
 doors.push({x:vertical?q:mid,y:vertical?mid:q,a:vertical?pi/2:0,outer,v:vertical,span})
 }
 function shell(pts,doorPts){
 b.shape=pts.map(([u,v])=>[X(u)-x,Y(v)-y])
 for(let i=0;i<pts.length;i++){
 let [ax,ay]=pts[i],[bx,by]=pts[(i+1)%pts.length],horiz=Math.abs(ay-by)<.5
 let d=doorPts.find(([u,v])=>horiz?(Math.abs(v-ay)<.5&&u>Math.min(ax,bx)+20&&u<Math.max(ax,bx)-20):(Math.abs(u-ax)<.5&&v>Math.min(ay,by)+20&&v<Math.max(ay,by)-20))
 segment(ax,ay,bx,by,d?d[horiz?0:1]:null,true)
 }
 }
 function V(u,v,d,t){segment(u,v,u,d,t)}
 function HZ(v,u,d,t){segment(u,v,d,v,t)}
 function dark(u,v,a,d){unlit.push({x:Math.min(X(u),X(u+a))+6,y:Y(v)+6,w:Math.round(a*sx)-12,h:Math.round(d*sy)-12})}
 function lampAt(a,b){lamp(X(a),Y(b),'#e6ac74',115)}
 function bathroom(u,v){prop('shower',u+10,v+9,41,41,0,'S');prop('toilet',u+61,v+12,22,30,0,'S');prop('sink',u+10,v+60,39,20,0,'S')}
 function kitchen(u,v){prop('counter',u,v,126,28);prop('counter',u+98,v+28,28,69);prop('drawer',u-36,v,34,30)}
 function porch(u,v,a,d){
 floor(u,v,a,d,'porch')
 for(let i=0;i<3;i++)box(Math.min(X(u),X(u+a)),Y(v+d)-i*5,a*sx,2,'#2a3035')
 prop('plant',u+6,v+8,19,19);prop('plant',u+a-24,v+8,19,19)
 }
 area(x-14,y-14,w+28,h+28,'#444c51',23)

 // Draw room modules in local coordinates. The short side always runs front to back.
 const rotate=h>w,L=rotate?h:w,D=rotate?w:h,reverse=Math.random()<.5
 const pick=a=>a[Math.floor(rnd(a.length))],between=(a,b)=>Math.round(a+rnd(Math.max(0,b-a)))
 function pt(i,j){
 if(reverse)j=D-j
 return rotate?[j,i]:[i,j]
 }
 function bounds(i,j,a,d){
 let [l,t]=pt(i,j),[r,b]=pt(i+a,j+d)
 return [Math.min(l,r),Math.min(t,b),Math.abs(r-l),Math.abs(t-b)]
 }
 function worldFace(f){
  if(!f)return null
  if(reverse){if(f==='N')f='S';else if(f==='S')f='N'}
  if(rotate)f={N:'W',W:'N',S:'E',E:'S'}[f]
  return f
 }
 function surface(i,j,a,d,material){floor(...bounds(i,j,a,d),material)}
 function item(kind,i,j,a,d,face=null){prop(kind,...bounds(Math.round(i),Math.round(j),a,d),pick([0,1]),worldFace(face))}
 function partitionRoom(i,j,u,v,door){
 let a=pt(i,j),d=pt(u,v),gap=door==null?null:pt(i===u?i:door,i===u?door:j)
 segment(...a,...d,gap&&gap[a[0]===d[0]?1:0])
 }
 function illuminate(i,j){lampAt(...pt(i,j))}
 let plans=[0,1,2]
 if(L>=540&&D>=356)plans.push(3,3,3)
 if(L>=560&&D>=428)plans.push(4,4,4)
 let layout=pick(plans.filter(k=>k!==b.last))
 b.layout=layout;b.zones=[]
 let porchX=between(L*.41,L*.59),porchDepth=between(17,31),porchHalf=Math.min(78,Math.floor(L*.15))
 let front=porchX,back=null,east=null,west=null
 let pts=null,frontDoorY=D-porchDepth,backDoorY=0,eastDoorX=L,westDoorX=0
 function deck(i,j,a,d,stepSide='bottom'){
  if(a<16||d<10)return
  surface(i,j,a,d,'porch')
  for(let k=0;k<3;k++){
   let [l,t,ra,rd]=stepSide==='bottom'?bounds(i,j+d-3-k*4,a,2):stepSide==='top'?bounds(i,j+1+k*4,a,2):stepSide==='left'?bounds(i+1+k*4,j,2,d):bounds(i+a-3-k*4,j,2,d)
   box(Math.min(X(l),X(l+ra)),Y(t),ra,rd,'#292932')
  }
 }
 function room(kind,i,j,a,d,side){
 let [l,t,r,s]=bounds(i,j,a,d)
 b.zones.push({kind,x:Math.min(X(l),X(l+r)),y:Y(t),w:r,h:s})
 surface(i,j,a,d,kind==='bath'?'bath':kind==='study'?'walnut':pick(['carpet','oak','walnut']))
 if(kind==='bath'){
 let back=side==='bottom'?j+13:j+d-52,wallFace=side==='bottom'?'S':'N'
 item('rug',i+19,j+d*.5-12,Math.min(55,a-35),24)
 if(d>171)item('drawer',i+13,j+Math.round(d*.47),29,32,'E')
 item('shower',i+13,back,39,39,wallFace)
 item('toilet',i+a-40,side==='bottom'?j+13:j+d-43,22,30,wallFace)
 if(side==='bottom')item('sink',i+13,j+56,22,33,'E')
 else item('sink',i+13,j+14,23,37,'E')
 return
 }
 let left=pick([true,false]),atTop=side==='bottom'||(side!=='top'&&Math.random()<.5)
 if(side==='right')left=true
 if(side==='left')left=false
 let bedW=Math.min(between(61,88),a-(side==='bottom'?48:71)),bedH=Math.min(between(72,98),d-(side==='bottom'?71:48))
 let bx=left?i+14:i+a-bedW-14,by=atTop?j+14:j+d-bedH-14
 if(kind==='study'){
 item('desk',bx,atTop?j+14:j+d-45,bedW,31,atTop?'S':'N')
 item('sofa',i+16,atTop?j+d-44:j+16,Math.min(a-40,89),28,atTop?'N':'S')
 if(a>150&&d>150)item('rug',i+20,j+Math.round(d*.38),Math.min(82,a-48),Math.min(62,d-86))
 if(a>185&&d>160)item('armchair',left?i+a-46:i+16,j+Math.round(d*.42),28,28,left?'W':'E')
 }else{
 item('rug',Math.max(i+10,bx-15),Math.max(j+10,by-15),Math.min(a-22,bedW+26),Math.min(d-22,bedH+26))
 let bedFace=bedH>bedW?(atTop?'S':'N'):(left?'E':'W')
 item('bed',bx,by,bedW,bedH,bedFace)
 if(a>bedW+69)item('drawer',left?bx+bedW+5:bx-34,atTop?by:by+bedH-28,29,26,atTop?'S':'N')
 if(bedH>bedW&&a>bedW+95)item('sidetable',left?bx+bedW+38:bx-58,by,20,20,atTop?'S':'N')
 else if(bedH<=bedW&&d>bedH+44)item('sidetable',left?bx:bx+bedW-20,atTop?by+bedH+4:by-24,20,20,left?'E':'W')
 }
 if(side==='bottom'||side==='top')item('wardrobe',left?i+a-38:i+14,atTop?j+15:j+d-82,23,67,left?'W':'E')
 else item('wardrobe',i+(left?14:a-84),atTop?j+d-37:j+13,70,23,atTop?'N':'S')
 if(a>165&&d>142){
 item('desk',left?i+a-91:i+16,atTop?j+d-44:j+14,75,29,atTop?'N':'S')
 item('plant',left?i+a-39:i+15,atTop?j+d-75:j+51,21,21)
 }
 if(a>196&&d>147)item('bookcase',left?i+15:i+a-101,atTop?j+d-32:j+13,86,18,atTop?'N':'S')
 if(Math.random()<.6)dark(l,t,r,s)
 else illuminate(i+a*.54,j+d*.51)
 }
 function common(i,j,a,d,kitchenLeft,kitchenY=j+d,loungeY=j+d){
 let kitchenWidth=Math.min(134,Math.round(a*.38))
 let u=kitchenLeft?i+14:i+a-14-kitchenWidth
 let v=kitchenY-41,vl=loungeY-41
 surface(kitchenLeft?i:i+a-kitchenWidth-24,v-48,kitchenWidth+24,89,'kitchen')
 item('counter',u,v,kitchenWidth,27,'N')
 item('counter',kitchenLeft?u:u+kitchenWidth-27,v-48,27,48,kitchenLeft?'E':'W')
 let tx=kitchenLeft?u+53:u+5,ty=v-69
 item('table',tx,ty,Math.min(70,kitchenWidth-58),55)
 let lx=kitchenLeft?i+a-122:i+14
 item('rug',lx,vl-70,108,88)
 // Sofa at south wall faces NORTH toward coffee table & TV
 item('sofa',lx+4,vl-6,98,31,'N')
 let ld=loungeY-j,kd=kitchenY-j
 if(ld>205)item('coffee',lx+27,vl-51,48,24)
 if(ld>238)item('tv',lx+17,vl-97,70,16,'S')
 item('plant',lx+(kitchenLeft?86:2),vl-45,17,17)
 // Enrich wider living/dining common areas so big houses don't leave huge barren floors
 if(a>=380){
  let ax=kitchenLeft?lx-34:lx+110
  item('armchair',ax,vl-46,28,28,kitchenLeft?'E':'W')
  if(a>=450)item('sidetable',lx+(kitchenLeft?104:-22),vl-2,20,20,'N')
  // Kitchen-side dining set or island tucked outside doorway lane
  let dx=kitchenLeft?u+kitchenWidth+26:u-114
  if(kd>195&&Math.abs(dx+40-porchX)>75){
   item('rug',dx-8,v-76,96,74)
   item('table',dx,v-66,80,54)
  }else if(a>=520){
   item('island',kitchenLeft?u+kitchenWidth+22:u-90,v-28,64,28,'N')
  }
 }
 if(a>=540){
  // Wide mansion lounge centerpiece: parlor piano / pool / fireplace / bookcase
  let mx=kitchenLeft?lx-132:lx+134
  let clearRow=Math.min(ld,kd)>228?j+112:j+18
  if(a>=680&&Math.min(ld,kd)>=200&&Math.abs(mx+42-porchX)>78&&clearRow+92<Math.min(vl,v)-32){
   item('rug',mx-10,clearRow+8,104,68)
   item('pool',mx,clearRow+16,84,46)
  }
  let px=kitchenLeft?i+14:i+a-76
  item('piano',px,clearRow+4,62,28,'S')
  item('bookcase',kitchenLeft?i+a-20:i+12,clearRow+8,18,74,kitchenLeft?'W':'E')
  if(ld>200)item('fireplace',lx+22,vl-96,58,20,'S')
 }
 illuminate(i+a*.5,j+Math.min(ld,kd)*.42)
 }
 if(layout===3){
 // Stepped 3-tier L/courtyard villa: notched rear bedroom wing & staggered front terrace.
 let depth=between(148,Math.min(206,D-203)),hall=between(75,87),frontLine=depth+hall
 let office=Math.round(L*.246),bath=between(111,135),second=between(.33*L,.39*L)
 let topCut=between(24,Math.min(36,depth-112))
 let loungeStep=D-frontLine>=144?between(20,Math.min(36,D-frontLine-108)):0
 let studyStep=loungeStep>16&&D-frontLine>=144?between(8,Math.min(18,loungeStep-6)):0
 let loungeY=D-loungeStep,studyY=D-studyStep
 let start=Math.round(L*.60),foyer=start-91
 porchHalf=Math.floor((start-foyer)/2);porchX=front=Math.round((start+foyer)/2)
 porchDepth=between(20,30);frontDoorY=loungeY-porchDepth
 surface(0,topCut,second,frontLine-topCut,'oak')
 surface(second,0,L-second,frontLine,'oak')
 surface(0,frontLine,office,studyY-frontLine,'oak')
 surface(office,frontLine,foyer-office,loungeY-frontLine,'oak')
 surface(foyer,frontLine,start-foyer,frontDoorY-frontLine,'oak')
 surface(start,frontLine,L-start,D-frontLine,'oak')
 deck(foyer,frontDoorY,start-foyer,loungeY-frontDoorY,'bottom')
 let boundsX=[0,second,second+bath,L]
 if(L>690)boundsX.splice(3,0,Math.round((L+second+bath)/2))
 for(let i=1;i<boundsX.length;i++){
 let u=boundsX[i-1],a=boundsX[i]-u,top=i===1?topCut:0
 partitionRoom(u,depth,u+a,depth,u+between(50,a-50))
 if(u)partitionRoom(u,top,u,depth)
 room(i===2?'bath':'bed',u,top,a,depth-top,'bottom')
 }
 west=depth+Math.round(hall/2)
 item('rug',32,depth+17,L-64,hall-34)
 if(L>560){
  item('halltable',18,depth+hall-26,48,18,'N')
  item('plant',Math.round(L*.22),depth+12,18,18)
  if(L>680)item('bookcase',L-82,depth+hall-26,64,18,'N')
 }
 partitionRoom(0,frontLine,office,frontLine,office-51)
 partitionRoom(office,frontLine,office,Math.min(studyY,loungeY))
 room('study',0,frontLine,office,studyY-frontLine,'top')
 partitionRoom(office,frontLine,foyer,frontLine)
 partitionRoom(start,frontLine,L,frontLine,L-64)
 if(loungeY-frontLine>150){
 partitionRoom(foyer,frontDoorY-62,foyer,frontDoorY)
 partitionRoom(start,loungeY-72,start,frontDoorY)
 }
 let lounge=foyer-office
 item('rug',office+13,frontLine+14,lounge-26,loungeY-frontLine-28)
 item('sofa',office+14,loungeY-72,Math.min(118,lounge-27),32,'N')
 item('tv',office+16,frontLine+13,Math.min(93,lounge-32),19,'S')
 if(loungeY-frontLine>180)item('coffee',office+23,loungeY-121,Math.min(64,lounge-39),31)
 if(lounge>=185){
  item('armchair',office+lounge-42,loungeY-118,28,28,'W')
  item('sidetable',office+lounge-36,loungeY-68,20,20,'N')
 }
 item('plant',office+14,loungeY-37,22,22)
 surface(L-93,frontLine+6,93,D-frontLine-6,'kitchen')
 item('counter',L-42,frontLine+74,28,D-frontLine-88,'W')
 item('pantry',L-90,D-44,42,30,'N')
 item('table',start+18,D-89,Math.min(102,L-start-118),64)
 if(L-start>230)item('drawer',start+14,frontLine+14,74,26,'S')
 if(L-start>245&&D-frontLine>185)item('island',start+20,frontLine+54,60,28,'S')
 illuminate(office+lounge/2,loungeY-79);illuminate(L-103,D-99)
 pts=[[0,topCut],[second,topCut],[second,0],[L,0],[L,D],[start,D],[start,frontDoorY],[foyer,frontDoorY],[foyer,loungeY],[office,loungeY],[office,studyY],[0,studyY]]
 }else if(layout===4){
 // U/H-winged courtyard estate: recessed upper & lower terraces flanked by projecting bedroom & kitchen wings.
 let r=L-between(132,155),bath=between(104,121)
 let a=Math.min(between(.28*L,.32*L),r-bath-116),split=between(.45*D,.54*D)
 let top=between(136,156),topCut=between(30,Math.min(44,top-94))
 let leftCut=between(16,28),leftBot=D-leftCut
 let botCut=between(32,46),frontEdge=D-botCut
 let center=Math.round((a+r)/2)
 porchHalf=Math.min(68,Math.floor((r-a-84)/2))
 porchX=front=center;porchDepth=between(18,26);frontDoorY=frontEdge-porchDepth
 back=Math.round((a+r-bath)/2);backDoorY=topCut
 surface(0,0,a,leftBot,'oak')
 surface(a,topCut,r-a,frontEdge-topCut,'oak')
 surface(r,0,L-r,D,'oak')
 deck(a+6,Math.max(0,topCut-24),r-bath-a-12,Math.min(24,topCut),'top')
 deck(front-porchHalf,frontDoorY,porchHalf*2,frontEdge-frontDoorY,'bottom')
 partitionRoom(a,topCut,a,split,split-56)
 partitionRoom(a,split,a,Math.min(leftBot,frontEdge),split+55)
 partitionRoom(0,split,a,split)
 room('bed',0,0,a,split,'right')
 room('bed',0,split,a,leftBot-split,'right')
 partitionRoom(r-bath,0,r-bath,top)
 partitionRoom(r,0,r,top)
 partitionRoom(r-bath,top,r,top,r-Math.round(bath/2))
 partitionRoom(r,top,L,top,r+60)
 room('bath',r-bath,0,bath,top,'bottom')
 surface(r,0,L-r,top,'stone')
 item('washer',r+15,15,42,40,'S');item('wardrobe',r+60,14,L-r-74,29,'S')
 item('drawer',L-39,53,24,top-69,'W')
 partitionRoom(r,top+82,r,frontEdge-80)
 surface(r+5,top+91,L-r-5,D-top-91,'kitchen')
 item('counter',L-44,top+106,29,D-top-121,'W')
 item('pantry',L-93,D-46,45,32,'N')
 item('table',r+14,top+104,57,78)
 item('rug',a+77,top+80,r-a-94,frontEdge-top-162)
 item('sofa',r-50,top+94,33,Math.min(124,frontEdge-top-184),'W')
 item('tv',a+13,split+80,20,74,'E')
 if(r-a>243)item('coffee',r-118,top+124,40,65)
 if(r-a>205&&frontEdge-top>215){
  item('armchair',r-112,top+88,28,28,'S')
  item('sidetable',r-42,Math.min(frontEdge-38,top+214),20,20,'W')
  item('piano',a+108,top+16,62,28,'S')
  if(a+84<front-porchHalf)item('fireplace',a+16,frontEdge-34,58,20,'N')
 }
 item('plant',r-42,frontEdge-56,23,23)
 // Upper sitting foyer above lounge
 item('rug',a+18,topCut+12,Math.max(66,r-bath-a-34),Math.max(44,top-topCut-48))
 item('desk',a+20,top-53,76,30,'N')
 if(r-bath-a>145)item('armchair',r-bath-46,topCut+14,28,28,'W')
 if(r-bath-a>185)item('bookcase',a+104,top-38,68,18,'N')
 illuminate(r-102,top+107);illuminate(L-77,D-80)
 pts=[[0,0],[a,0],[a,topCut],[r-bath,topCut],[r-bath,0],[L,0],[L,D],[r,D],[r,frontEdge],[front+porchHalf,frontEdge],[front+porchHalf,frontDoorY],[front-porchHalf,frontDoorY],[front-porchHalf,frontEdge],[a,frontEdge],[a,leftBot],[0,leftBot]]
 }else if(layout===0||layout===2){
 // Stepped L-bungalow / staggered front-wing house.
 let depth=between(D*.405,D*.48),count=L>635&&layout===2?4:3
 let bath=layout===0?1:pick([0,count-1]),bathW=between(104,Math.min(144,L*.3))
 let stepBackSide=bath===0?'right':bath===count-1?'left':pick(['left','right'])
 let backCut=D>=305?between(22,Math.min(40,Math.max(22,Math.round(depth-102)))):0
 let stepStart=0,stepEnd=0,u=0,seams=[]
 for(let k=0;k<count;k++){
 let n=count-k,available=L-u-(bath>=k?bathW:0)
 let width=k===bath?bathW:Math.round(available/(n-(bath>=k?1:0)))
 if(k!==bath&&n-(bath>=k?1:0)>1)width+=between(-9,9)
 let deep=depth+(layout===2?between(-14,15):0)
 deep=Math.max(120,Math.min(D-148,deep))
 let cutHere=(backCut>0&&((stepBackSide==='left'&&k===0)||(stepBackSide==='right'&&k===count-1)))
 if(cutHere){
  deep=Math.max(deep,128)
  backCut=Math.min(backCut,deep-102)
  if(stepBackSide==='left')stepEnd=u+width
  else stepStart=u
 }
 let roomTop=cutHere?backCut:0
 let door=u+between(47,width-47)
 if(k)seams.push([u,Math.max(deep,b.prevDepth),cutHere||b.prevCut?backCut:0])
 b.prevDepth=deep;b.prevCut=cutHere
 partitionRoom(u,deep,u+width,deep,door)
 room(k===bath?'bath':k===3&&Math.random()<.45?'study':'bed',u,roomTop,width,deep-roomTop,'bottom')
 u+=width
 }
 for(let [su,sv,st] of seams)partitionRoom(su,st,su,sv)
 let kitchenLeft=Math.random()<.5
 let kitchenW=Math.min(134,Math.round(L*.38))
 let kClear=kitchenLeft?kitchenW+28:136,lClear=kitchenLeft?136:kitchenW+28
 let minPX=Math.max(L*.41,kClear+44),maxPX=Math.min(L*.59,L-lClear-44)
 if(minPX<=maxPX){
  porchX=front=between(minPX,maxPX)
  porchHalf=Math.min(72,Math.floor(Math.min(porchX-kClear,L-lClear-porchX))-4)
  porchHalf=Math.max(42,porchHalf)
 }else{
  porchHalf=Math.min(54,Math.floor(L*.14))
  porchX=front=Math.round((kClear+(L-lClear))/2)
 }
 let frontCut=(D-depth>=184&&L>=410)?between(20,Math.min(34,D-depth-154)):0
 let stepFrontSide=frontCut>0?pick(['left','right']):null
 let leftFrontY=stepFrontSide==='left'?D-frontCut:D,rightFrontY=stepFrontSide==='right'?D-frontCut:D
 porchDepth=between(16,25)
 frontDoorY=Math.min(leftFrontY,rightFrontY)-porchDepth
 let mid=depth+between(51,68)
 if(stepBackSide==='left'&&stepEnd>0){
  surface(0,backCut,stepEnd,depth-backCut,'oak');surface(stepEnd,0,L-stepEnd,depth,'oak')
 }else if(stepBackSide==='right'&&stepStart>0){
  surface(0,0,stepStart,depth,'oak');surface(stepStart,backCut,L-stepStart,depth-backCut,'oak')
 }else{
  surface(0,0,L,depth,'oak')
 }
 surface(0,depth,porchX-porchHalf,leftFrontY-depth,'oak')
 surface(porchX-porchHalf,depth,porchHalf*2,frontDoorY-depth,'oak')
 surface(porchX+porchHalf,depth,L-porchX-porchHalf,rightFrontY-depth,'oak')
 deck(porchX-porchHalf,frontDoorY,porchHalf*2,Math.min(leftFrontY,rightFrontY)-frontDoorY,'bottom')
 if(Math.min(leftFrontY,rightFrontY)-depth>228){
 let hall=depth+94,entry=porchX
 partitionRoom(0,hall,entry-52,hall)
 partitionRoom(entry+52,hall,L,hall)
 item('rug',28,depth+30,L-56,43)
 item('bookcase',entry+64,hall+11,Math.min(105,L-entry-86),19,'S')
 if(L>520){
  item('halltable',44,hall-26,48,18,'N')
  item('plant',entry-88,hall-26,18,18)
  if(L>680)item('vase',L-42,depth+24,18,18)
 }
 }
 if(Math.random()<.5)west=mid
 else east=mid
 common(0,depth,L,D-depth,kitchenLeft,kitchenLeft?leftFrontY:rightFrontY,kitchenLeft?rightFrontY:leftFrontY)
 let topPts=stepBackSide==='left'&&stepEnd>0?[[0,backCut],[stepEnd,backCut],[stepEnd,0],[L,0]]:stepBackSide==='right'&&stepStart>0?[[0,0],[stepStart,0],[stepStart,backCut],[L,backCut]]:[[0,0],[L,0]]
 pts=[...topPts,[L,rightFrontY],[porchX+porchHalf,rightFrontY],[porchX+porchHalf,frontDoorY],[porchX-porchHalf,frontDoorY],[porchX-porchHalf,leftFrontY],[0,leftFrontY]]
 }else{
 // Symmetrical double-wing H/courtyard house: two projecting wings framing recessed rear & front patios.
 let left=between(.29*L,.33*L),right=L-between(.27*L,.32*L)
 let backCut=D>=340?between(24,38):between(18,26)
 let frontCut=D>=340?between(26,42):between(20,28)
 let a=between(Math.max(D*.46,backCut+96),D*.55),d=between(Math.max(D*.42,backCut+96),D*.54)
 let center=Math.round((left+right)/2)
 porchHalf=Math.floor((right-left)/2);porchX=front=center;frontDoorY=D-frontCut
 back=center;backDoorY=backCut
 surface(0,0,left,D,'oak')
 surface(left,backCut,right-left,frontDoorY-backCut,'oak')
 surface(right,0,L-right,D,'oak')
 deck(left+6,D-frontCut,right-left-12,Math.min(26,frontCut),'bottom')
 partitionRoom(left,backCut,left,a,between(backCut+40,a-44))
 partitionRoom(0,a,left,a)
 partitionRoom(left,a,left,frontDoorY,between(a+44,frontDoorY-44))
 partitionRoom(right,backCut,right,d,between(backCut+40,d-44))
 partitionRoom(right,d,L,d)
 let upperBath=Math.random()<.5
 room(upperBath?'bath':'bed',0,0,left,a,'right')
 room(upperBath?'bed':'bath',0,a,left,D-a,'right')
 room('bed',right,0,L-right,d,'left')
 surface(right,d,L-right,D-d,'kitchen')
 item('counter',L-43,d+16,28,Math.min(112,D-d-31),'W')
 item('counter',right+10,d+15,L-right-53,27,'S')
 item('table',right+6,D-79,Math.min(79,L-right-58),52)
 if(D-d>194)item('pantry',L-53,D-56,38,37,'W')
 if(a-backCut>120&&Math.abs(left+27-back)>48)item('bookcase',left+16,backCut+32,22,Math.min(76,a-backCut-56),'E')
 item('rug',left+15,Math.max(backCut+44,Math.round(D*.38)),right-left-30,Math.min(108,frontDoorY-backCut-92))
 item('sofa',left+14,Math.round(D*.46),31,Math.min(86,Math.floor((frontDoorY-backCut)*.32)),'E')
 if(right-left>192)item('coffee',left+62,Math.round(D*.50),36,52)
 if(right-left>240)item('tv',right-39,Math.round(D*.42),21,76,'W')
 // Upper and lower parlors in tall through-halls
 if(D>=440&&right-left>=170){
  let upW=right-left
  item('rug',left+24,backCut+26,upW-48,Math.max(58,Math.round(D*.22)))
  if(upW>=195&&D>=490)item('pool',left+Math.round((upW-84)/2),Math.max(backCut+44,Math.round(D*.17)),84,46)
  else item('table',left+Math.round((upW-68)/2),Math.max(backCut+42,Math.round(D*.16)),68,50)
  item('fireplace',right-36,Math.max(backCut+42,Math.round(D*.17)),20,54,'W')
  item('armchair',left+54,Math.round(D*.38)+72,28,28,'N')
  item('halltable',left+16,frontDoorY-88,18,44,'E')
  item('plant',right-38,frontDoorY-68,20,20)
 }
 illuminate(center,D*.54)
 pts=[[0,0],[left,0],[left,backCut],[right,backCut],[right,0],[L,0],[L,D],[right,D],[right,frontDoorY],[left,frontDoorY],[left,D],[0,D]]
 }
 let doorPts=[]
 for(let [i,j] of [[back,backDoorY],[front,frontDoorY],[eastDoorX,east],[westDoorX,west]]){
  if(i!=null&&j!=null)doorPts.push(pt(i,j))
 }
 shell(pts.map(q=>pt(...q)),doorPts)
 for(let args of pending)if(args[0]==='rug')drawProp(...args)
// Keep painted walls visually above rugs so no room wall is hidden underneath a rug.
for(let mw of walls.slice(firstWall))if(mw.painted)wallBody(mw.x,mw.y,mw.w,mw.h,mw.home,true,mw.seed)
 let core=['bed','toilet','shower','counter','sofa','sink']
 if(reserve){
 for(let args of pending)if(core.includes(args[0]))drawProp(...args)
 b.reserved=fitWindows(b,firstWall,1)
 }
 for(let args of pending)if(args[0]!=='rug'&&(!reserve||!core.includes(args[0])))drawProp(...args)
}

function onPlan(b,x,y){
 if(!b.shape)return true
 let inRoom=false
 for(let i=0,j=b.shape.length-1;i<b.shape.length;j=i++){
 let [u,v]=b.shape[i],[a,d]=b.shape[j]
 if((v>y-b.y)!==(d>y-b.y)&&x-b.x<u+(a-u)*(y-b.y-v)/(d-v))inRoom=!inRoom
 }
 return inRoom
}
const wallOffers=[]
function collectBuildingCaseSpots(b,skipRects=[]){
 b.caseSpots=[]
 let bWalls=walls.filter(r=>!r.low&&!r.prop&&!r.wallCase&&r.x>=b.x-10&&r.x+r.w<=b.x+b.w+10&&r.y>=b.y-10&&r.y+r.h<=b.y+b.h+10)
 for(let r of bWalls){
  let hz=r.w>=r.h,len=hz?r.w:r.h,thick=hz?r.h:r.w
  if(len<56||thick<10||thick>19)continue
  let sides=hz?[['S',r.y+r.h+11],['N',r.y-11]]:[['E',r.x+r.w+11],['W',r.x-11]]
  for(let [face,pos] of sides){
   let step=40
   for(let off=28;off<=len-28;off+=step){
    let cx=hz?r.x+off:pos,cy=hz?pos:r.y+off
    let cw=hz?46:20,ch=hz?20:46
    if(!onPlan(b,cx,cy))continue
    if(b.zones?.some(z=>z.kind==='bath'&&cx>=z.x&&cx<=z.x+z.w&&cy>=z.y&&cy<=z.y+z.h))continue
    if(skipRects.some(s=>cx>=b.x+s[0]&&cx<=b.x+s[0]+s[2]&&cy>=b.y+s[1]&&cy<=b.y+s[1]+s[3]))continue
    let l=cx-cw/2,t=cy-ch/2
    if(walls.some(q=>q!==r&&l-2<q.x+q.w&&l+cw+2>q.x&&t-2<q.y+q.h&&t+ch+2>q.y))continue
    if(walls.some(q=>l<q.x+q.w&&l+cw>q.x&&t<q.y+q.h&&t+ch>q.y))continue
    if(doors.some(g=>Math.abs(g.x-cx)<cw/2+(g.v?38:48)&&Math.abs(g.y-cy)<ch/2+(g.v?48:38)))continue
    let fx=face==='E'?1:face==='W'?-1:0,fy=face==='S'?1:face==='N'?-1:0
    let frontX=cx+fx*(cw/2+18),frontY=cy+fy*(ch/2+18)
    if(!onPlan(b,frontX,frontY)||walls.some(q=>frontX-11<q.x+q.w&&frontX+11>q.x&&frontY-11<q.y+q.h&&frontY+11>q.y))continue
    if(b.caseSpots.some(s=>Math.hypot(s.x-cx,s.y-cy)<60))continue
    b.caseSpots.push({x:Math.round(cx),y:Math.round(cy),w:cw,h:ch,face,house:b})
   }
  }
 }
}
function collectHouseCaseSpots(){
 for(let b of blocks)if(b.housePart)collectBuildingCaseSpots(b)
}
const previousPlans=new Map()
function usablePlan(b,rects,openings){
 let {x,y,w,h}=b
 if(!openings.length||!b.zones.every(q=>q.w>=88&&q.h>=88))return false
 if(rects.filter(r=>r.prop==='bed').length<b.zones.filter(q=>q.kind==='bed').length)return false
 if(!rects.some(r=>r.prop==='counter')||!rects.some(r=>r.prop==='sofa')||!rects.some(r=>r.prop==='toilet'))return false
 // Check a disk slightly larger than the player on a four-pixel interior grid.
 const stride=4,cols=Math.ceil(w/stride)+2,rows=Math.ceil(h/stride)+2
 let map=new Uint8Array(cols*rows),queue=new Int32Array(map.length),tail=0
 const idx=(u,v)=>Math.round((v-y)/stride)*cols+Math.round((u-x)/stride)
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(!onPlan(b,x+i*stride,y+j*stride))map[j*cols+i]=1
 for(let r of rects){
 let l=Math.max(0,Math.floor((r.x-x-12)/4)),u=Math.min(cols,Math.ceil((r.x+r.w-x+12)/4)+1)
 for(let j=Math.max(0,Math.floor((r.y-y-12)/4));j<=Math.min(rows-1,Math.ceil((r.y+r.h-y+12)/4));j++)map.fill(1,j*cols+l,j*cols+u)
 }
 let goals=[]
 for(let g of openings){
 if(g.outer&&wallOffers.some(([x,y])=>dist(g,{x,y})<74))return false
 let sp=(g.span||48)-4
 if(rects.some(r=>!r.low&&r.x<g.x+(g.v?10:sp)&&r.x+r.w>g.x-(g.v?10:sp)&&r.y<g.y+(g.v?sp:10)&&r.y+r.h>g.y-(g.v?sp:10)))return false
 for(let j of [-26,26]){
 let u=g.x+(g.v?j:0),v=g.y+(g.v?0:j)
 if(onPlan(b,u,v))goals.push(idx(u,v))
 else if(!g.outer)return false
 }
 }
 if(!goals.length||goals.some(k=>map[k]!==0))return false
 queue[tail++]=goals[0];map[goals[0]]=2
 for(let j=0;j<tail;j++){
 let k=queue[j]
 for(let a of [k-1,k+1,k-cols,k+cols])if(map[a]===0){map[a]=2;queue[tail++]=a}
 }
 if(!goals.every(i=>map[i]===2))return false
 // Require a useable floor in every private room and a reachable face on each storage unit.
 for(let q of b.zones){
 let open=0
 for(let j=20;j<q.h-16;j+=12)for(let i=20;i<q.w-16;i+=12)if(map[idx(q.x+i,q.y+j)]===2)open++
 if(open<3)return false
 }
 for(let r of rects)if(['wardrobe','drawer','desk','counter','box','vase'].includes(r.prop)){
 let reached=false
 for(let i=-28;i<=r.w+28&&!reached;i+=8)for(let j=-28;j<=r.h+28;j+=8){
 let u=r.x+i,v=r.y+j
 if(u>=x&&u<x+w&&v>=y&&v<y+h&&map[idx(u,v)]===2){reached=true;break}
 }
 if(!reached)return false
 }
 return true
}
// Cut glazed openings after validating the house as a walkable plan without shortcuts.
