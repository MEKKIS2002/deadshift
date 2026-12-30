// Coordinates follow the 592px motel plan, two world units per plan pixel.
const westLot=1080
function motelPlan({room,edge,trim,prop,lootAt,shade,grit}){
 const Xp=x=>2*x-1030,Yp=y=>2*y
 const cream='#e5d4ad',brown='#785441',steel='#56676a'
 function block(name,x,y,w,h,tone='#8b8275'){
  shade(Xp(x),Yp(y),w*2,h*2,13)
  room(name,Xp(x),Yp(y),w*2,h*2,true,tone,24)
 }
 function H(x,y,w,...g){edge(Xp(x),Yp(y),2*w,false,...g.map(([a,k,r=17])=>[Xp(a),k,r*2]))}
 function V(x,y,h,...g){edge(Xp(x),Yp(y),2*h,true,...g.map(([a,k,r=17])=>[Yp(a),k,r*2]))}
 function item(k,x,y,w,h,name){prop(k,Xp(x),Yp(y),w*2,h*2,name)}
 function bed(x,y,w,h,i){
  const u=Xp(x),v=Yp(y)
  furnitureRect(u,v,w*2,h*2);trim(u,v,w*2,h*2,brown)
  box(u+4,v+4,w*2-8,h*2-8,['#a58359','#58726f','#984534'][i%3])
  for(let j=5;j<h*2-4;j+=6)box(u+5,v+j,w*2-10,1,'#fffbd237')
  trim(u+w*2-19,v+4,15,h*2-8,cream)
 }
 function bath(x,y,w,h){
  const u=Xp(x),v=Yp(y)
  box(u,v,w*2,h*2,'#727d7c')
  for(let a=0;a<w*2;a+=12)for(let b=0;b<h*2;b+=12)box(u+a,v+b,11,11,'#a4a8a0')
  item('toilet',x+5,y+5,12,15);item('sink',x+w-19,y+h-18,14,13,'Medicine cabinet')
  trim(u+w*2-37,v+h*2-35,26,23,'#d5dbce');box(u+w*2-27,v+h*2-32,6,16,'#ac4434');box(u+w*2-32,v+h*2-27,16,6,'#ac4434')
 }
 box(-1080,0,1080,1580,'#d5ad72');box(-1050,45,1120,1188,'#67645b')
 grit(-1080,0,1120,1580,64000)
 for(let x=59;x<=326;x+=38)box(Xp(x),328,3,95,cream)
 for(const y of [236,268,296,325,358,390,420])box(Xp(308),Yp(y),94,3,cream)
 for(const y of [310,345,376,411,447])box(Xp(165),Yp(y),120,3,cream)
 for(const [x,y,v,col] of [[102,187,1,'#466077'],[161,187,1,'#994437'],[220,187,1,'#ab873e'],[102,276,1,'#a68748'],[327,311,0,'#485768'],[328,372,0,'#813b36'],[201,382,0,'#a89875'],[202,444,0,'#3f6856']])car(Xp(x),Yp(y),!!v,col)
 for(let i=0;i<4;i++){
  const x=44+74*i
  block('Motel 0'+(i+1),x,44,74,106)
  H(x,44,74,[x+34,'window',11]);V(x,44,106,...(i===1?[[75,'door',12]]:[]))
  H(x,150,74,[x+17,'exit',13])
  bed(x+49,51,21,16,i);if(i)bed(x+49,82,21,15,i)
  item('drawer',x+5,51,13,22,'Nightstand')
  bath(x+30,103,40,43);H(x+30,103,44);V(x+30,103,47,[124,'open',15])
 }
 block('Laundry',340,44,59,75,'#777776');block('Motel store',399,44,73,44)
 block('Ice machines',340,119,59,88);block('Repair shop',399,88,73,119)
 V(340,44,163,[180,'exit']);H(340,44,132);V(472,44,163)
 H(340,119,59,[374,'open',14]);V(399,88,119,[148,'open']);H(399,88,73,[422,'door',14])
 H(340,207,132)
 for(let i=0;i<3;i++)item('counter',346,53+i*19,17,17,i===0?'Laundry supplies':null)
 item('island',422,117,22,48,'Tools');item('wardrobe',449,105,17,66)
 for(let y of [136,174])item('counter',361,y,14,19)
 for(let i=0;i<3;i++){
  const y=207+i*74
  block('Motel 0'+(5+i),368,y,104,74)
  V(368,y,74,[y+16,'exit',13]);V(472,y,74,[y+25,'window',13])
  H(368,y+74,104)
  bath(372,y+30,39,40);H(368,y+30,44);V(412,y+30,44,[y+49,'open',14])
  bed(442,y+39,25,29,i);item('drawer',418,y+43,12,21,'Nightstand')
 }
 block('Housekeeping',340,429,59,119);block('Manager suite',399,429,73,119)
 H(340,429,28);V(340,429,119,[491,'exit']);V(399,429,119,[493,'door'])
 V(472,429,119,[495,'window',13]);H(340,548,132)
 bath(403,433,65,38);H(399,473,73,[424,'open'])
 bed(437,513,29,29,2);item('desk',353,440,32,14,'Lost property');item('wardrobe',347,508,18,33)
 block('Reception',44,310,120,119,'#876956');block('Motel lounge',44,429,120,119)
 H(44,310,120,[81,'window']);V(44,310,238,[386,'window']);V(164,310,238,[361,'exit'],[464,'exit'])
 H(44,429,120,[135,'open']);H(44,548,120)
 item('counter',85,383,68,13,'Reception desk');item('counter',85,396,12,24)
 item('sofa',51,329,17,35);item('drawer',78,335,18,24,'Lobby cabinet')
 item('sofa',114,316,40,13)
 for(const x of [59,111])item('island',x,450,30,15)
 bath(74,492,38,52);H(72,489,92,[93,'open',13],[138,'open',13]);V(72,489,59);V(115,489,59)
 item('wardrobe',140,503,16,34,'Cleaning supplies')
 for(const [x,y] of [[193,321],[317,250]]){
  rot(Xp(x),Yp(y),.45,()=>{for(const a of [-21,21])trim(a-7,-5,14,10,'#191d20');trim(-16,-9,32,18,'#7e3629');trim(-9,-6,16,12,'#343134');box(14,-14,3,28,steel)})
 }
}
function sunFreight(x,y,flat,trim){
 const dark='#202327',silver='#adb3a9',rust=flat?'#993e2c':'#416572',hi=flat?'#ce6744':'#69929a'
 rot(x,y,0,()=>{
  box(6,5,79,199,dark)
  for(const a of [0,80]){
   for(const b of [19,144,173]){
    trim(a,b,11,26,dark)
    for(let j=2;j<25;j+=4)box(a+2,b+j,7,1,'#484442')
   }
   trim(a-1,28,12,6,silver);trim(a-3,26,7,13,dark)
  }
  trim(9,1,73,63,rust);trim(13,0,65,6,silver)
  for(const a of [12,68]){box(a,5,11,5,'#ffeab0');box(a,11,11,18,hi)}
  trim(25,4,41,22,hi)
  for(let i=0;i<7;i++)box(30+5*i,7,2,6,dark)
  trim(14,26,63,16,'#273944');box(17,28,57,4,'#789198');box(44,27,3,14,dark)
  for(const a of [22,49])stroke(a,39,a+16,34,2,dark,ctx)
  trim(17,42,57,20,hi);box(20,44,51,3,'#e2dfb879')
  for(let a=24;a<72;a+=9)box(a,55,4,3,'#ffb539')
  trim(4,66,83,133,flat?'#675543':'#c0b79e')
  if(flat){
   for(let a=11;a<=71;a+=15){
    for(let j=0;j<14;j++)box(a+j,71,1,122,'hsl(34 10% '+(24+52*Math.sin(j*.238))+'%)')
    for(const b of [74,184])trim(a-1,b,16,6,'#989387')
   }
   for(const b of [94,157]){trim(4,b,83,7,'#d97926');trim(64,b-1,9,9,silver)}
  }else{
   for(let j=74;j<194;j+=8){box(10,j,71,2,'#938a79');box(10,j+2,71,1,'#ebe1c5')}
   for(const a of [7,79])box(a,68,4,128,'#686b68')
   trim(22,70,47,29,silver);dot(36,84,10,dark)
   for(let j=0;j<6;j++)stroke(36,84,36+8*Math.cos(j),84+8*Math.sin(j),3,'#626969',ctx)
   for(let j=0;j<6;j++)box(50,75+j*3,14,2,dark)
   trim(18,124,55,23,rust);label('NORTHLINE',46,135,11,'#f1e7c7','center')
  }
  trim(6,199,79,7,silver)
  for(const a of [9,70])box(a,200,12,4,'#b43322')
  const r=seeded(x)
  for(let j=0;j<230;j++)box(9+r()*72,r()*199,1+r()*3,1,'#512f2047')
 })
}
function sunDiesel(x,y,trim){
 rot(x,y,0,()=>{
  for(let j=0;j<52;j++){
   const d=Math.round(8*(1-Math.sin(j/52*pi)))
   box(5+d,6+j,139-2*d,1,'hsl(39 14% '+(30+52*Math.sin((j+6)/63*pi))+'%)')
  }
  for(const a of [24,116]){
   trim(a,5,8,54,'#5a5e59');box(a+2,9,2,38,'#bfc5ba')
   for(const b of [9,49])box(a+3,b,3,3,'#ddd8c0')
  }
  for(const a of [45,92]){
   dot(a,19,10,'#303534');dot(a,18,8,'#858883');box(a-6,16,12,3,'#d0cfba')
  }
  trim(47,30,53,19,'#973727');label('DIESEL',74,39,12,'#ffe9b2','center')
  for(let j=0;j<6;j++)box(126,11+j*7,12,3,'#404648')
 })
}

let desertWind,fireTiles,oilTile,weed,desertCloud
function desertInit(){
 p.sand=0;p.sandAt=105+rnd(90)
 if(fireTiles)return
 const r=seeded(315)
 function sprite(w,h,paint){
  const cv=document.createElement('canvas'),old=ctx
  cv.width=w;cv.height=h;ctx=cv.getContext('2d');paint();ctx=old;return cv
 }
 desertCloud=sprite(256,160,()=>{
  const g=ctx.createRadialGradient(128,80,6,128,80,80)
  g.addColorStop(0,'#29243252');g.addColorStop(1,'#29243200')
  ctx.fillStyle=g;ctx.fillRect(0,0,256,160)
 })
 oilTile=sprite(86,118,()=>{
  for(let i=0;i<340;i++){
   const y=r()*91,x=43+12*Math.sin(y/14)+(r()+r()-1)*24
   dot(x,y+12,2+r()*6,'#241f23bc')
   if(i%4===0)box(x,y+10,4,1,i%8?'#94726278':'#63717e80')
   dot(4+r()*78,8+r()*104,r()*1.7,'#241c1cbd')
  }
  for(let i=0;i<36;i++){
   const y=r()*90,x=43+12*Math.sin(y/14)+r()*20-14
   box(x,y+10,3+r()*9,1,i%2?'#9581688c':'#6484988d')
  }
 })
 fireTiles=Array.from({length:16},(_,k)=>sprite(52,68,()=>{
  const a=k*pi/8
  for(let x=5;x<43;x+=2){
   const h=12+Math.floor((1-Math.abs(x-24)/24)*(24+13*Math.sin(a+x*.52)+8*Math.cos(a*2-x*.33)))
   for(let j=0;j<h;j+=2){
    const f=j/h
    box(x+f*(5+5*Math.sin(a+j*.18)),60-j+Math.floor(3*Math.sin(x*.45+a)),3,3,f>.72?'#f04b18bc':f>.46?'#ff7717':f>.22?'#ffbc30':'#fff4ab')
   }
  }
  for(let i=0;i<7;i++)box(9+r()*40,r()*32,2,2,'#ffe176')
 }))
 weed=sprite(40,40,()=>{for(let i=0;i<74;i++){
  const a=r()*pi*2,d=8+r()*10
  stroke(20+Math.cos(a)*d,20+Math.sin(a)*d,20+Math.cos(a+2)*d,20+Math.sin(a+2)*d,1,i%3?'#805331':'#d7ac65',ctx)
 }})
}
function desertTick(dt){
 if(time>p.sandAt+34)p.sandAt=time+155+rnd(110)
 p.sand=clamp(Math.min(time-p.sandAt,p.sandAt+34-time)/8,0,1)
}
function desertSound(on){
 if(!on){if(desertWind){desertWind.src.stop();desertWind=null}return}
 if(!library.desert)return
 if(!desertWind){
  const src=ac.createBufferSource(),gain=ac.createGain()
  gain.gain.value=0;src.buffer=library.desert;src.loop=true;src.connect(gain).connect(master);src.start()
  desertWind={src,gain}
 }
 const level=(.22+.34*p.sand)*(inside(p.x,p.y)?.19:1)*prefs.rain/100
 if(desertWind.level!==level){
  desertWind.level=level;desertWind.gain.gain.setTargetAtTime(level,ac.currentTime,.35)
 }
}
function desertSky(t){
 const x=p.x-800,y=p.y-480,k=p.sand||0
 c.save();clipOutdoors()
 c.globalAlpha=.1+.06*Math.sin(t*.08)
 box(x,y,1600,960,'#443343')
 c.globalAlpha=.85
 for(let i=0;i<4;i++)c.drawImage(desertCloud,-OX+(t*17+i*1100)%(X+1000)-1200,sunY+120+i*280-420,1680,1020)
 // Faint bands of reflected heat stay within the highway.
 if(p.y>sunY+770&&k<.2){
  c.globalAlpha=.11
  for(let i=0;i<8;i++){
   const v=1270+i*30
   c.drawImage(floor,0,v,X,3,-OX+Math.round(Math.sin(t*4+i)*3),sunY+v+1,X,3)
  }
 }
 for(let j=0;j<3;j++){
  const u=sunX-westLot+((t*51+j*1289)%X),v=sunY+1390+Math.sin(t*1.5+j)*35
  if(Math.abs(u-p.x)>800||Math.abs(v-p.y)>480)continue
  c.globalAlpha=.28;dot(u-6,v+9,13,'#342312');c.globalAlpha=.93
  rot(u,v-7*Math.abs(Math.sin(t*4)),t*3,()=>c.drawImage(weed,-20,-20))
 }
 c.globalAlpha=.36*k;box(x,y,1600,960,'#ecb164')
 for(let j=0;j<36+100*k;j++){
  const u=((t*(55+j%9*9+145*k)+j*537)%1600),v=(j*197+Math.sin(t+j)*9)%960
  c.globalAlpha=.22+.18*Math.sin(j+t)
  box(x+u,y+v,2+12*k,1+j%2,'#ffdd9e')
 }
 for(let i=0;i<3;i++){
  const a=t*.21+i*.43,u=sunX-westLot+((t*28+300)%X)+Math.cos(a)*170,v=sunY+540+Math.sin(a)*120
  c.globalAlpha=.37;rot(u,v,a,()=>poly([[-22,-4],[-10,-5],[0,0],[10,-5],[22,-4],[7,1],[0,6],[-7,1]],'#2e2320'))
 }
 c.restore()
}
function drawDiesel(t){
 for(const q of sunFuel)if(q.leak&&Math.abs(q.x-p.x)<900&&Math.abs(q.y-p.y)<565)c.drawImage(oilTile,q.x-43,q.y-12)
 for(const f of p.fires){
  const age=time-f.start
  if(age<0||age>=11||Math.abs(f.x-p.x)>850||Math.abs(f.y-p.y)>520)continue
  c.save();c.globalAlpha=Math.min(1,11-age)
  const h=(age*36+f.y+3000)%67
  dot(f.x+h*.38,f.y-31-h,10+h*.19,'#32272847')
  glow(f.x,f.y-12,49,'#ff741675')
  c.drawImage(fireTiles[Math.floor(age*14+f.y+4000)%16],f.x-26,f.y-59)
  c.restore()
 }
}
