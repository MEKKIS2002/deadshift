const propSprites=new Map()
function propSprite(key,w,h,paint){
 let s=propSprites.get(key)
 if(s)return s
 s=document.createElement('canvas');s.width=Math.ceil(w)+12;s.height=Math.ceil(h)+14
 let g=s.getContext('2d');g.translate(4,4)
 let b=(x,y,a,d,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(d)))}
 let d=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,Math.max(.5,r),0,pi*2);g.fill()}
 let poly2=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 let line2=(x,y,u,v,wd,col)=>{g.strokeStyle=col;g.lineWidth=wd;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 paint({g,b,d,poly2,line2})
 propSprites.set(key,s)
 return s
}
// Irregular lumpy blob with a dark rim, body and a highlight towards the light (top-left).
function lump(P,x,y,r,col,dark,hi,R){
 P.d(x+.8,y+1.2,r+.6,dark)
 for(let k=0;k<4;k++)P.d(x+(R()-.5)*r*.7,y+(R()-.5)*r*.7,r*(.55+R()*.35),col)
 P.d(x-r*.3,y-r*.35,r*.35,hi)
}
function paintSkip(P,w,h,R,looted){
 let {b,d,poly2,line2}=P
 poly2([[2,0],[w-2,0],[w,h],[0,h]],'#0c0f12')
 poly2([[3,1],[w-3,1],[w-1,h-1],[1,h-1]],'#3b4044')
 b(3,1,w-6,2,'#6b7275');b(1,h-2,w-2,1,'#1c2023')
 for(let x of [0,w-10]){for(let y=2;y<h-2;y+=6){b(x+2,y,7,3,'#7d6a32');b(x+2,y+3,7,3,'#1d1b17')}}
 b(10,4,w-20,h-8,'#14171a')
 for(let i=0;i<w*h/22;i++){
  let x=12+R()*(w-24),y=6+R()*(h-12),r=1.5+R()*3.2,t=R()
  let col=t<.6?['#4b4c4a','#5a5a55','#3f403e'][i%3]:t<.8?'#6a3e30':'#3a3029'
  lump(P,x,y,r,col,'#0d0e0f',t<.6?'#86847a':'#8a5a48',R)
 }
 for(let i=0;i<4;i++){let x=14+R()*(w-30),y=6+R()*(h-12);line2(x,y,x+6+R()*10,y+(R()-.5)*8,1,'#6a3a22')}
 for(let i=0;i<5;i++){let x=4+R()*(w-8);b(x,1,1,h-2,'#5a3a2266')}
 b(w*.4,1,w*.2,1,'#2a1d16')
}
function paintCrates(P,w,h,R,kind){
 let {b,d,poly2}=P
 b(0,0,w,h,'#0d0c0b');b(1,1,w-2,h-2,'#3a2e24')
 for(let y=2;y<h-2;y+=5)b(1,y,w-2,1,'#241c16')
 let n=4,cw=(w-6)/n
 for(let k=0;k<n;k++){
  let x=3+k*cw
  b(x,3,cw-2,h-6,'#1c1612');b(x+1,4,cw-4,h-8,'#6a543c');b(x+1,4,cw-4,1,'#8c7356')
  b(x+3,6,cw-8,h-12,'#120e0b')
  let pal=kind==='hedge'?[['#2f3d2a','#46583a','#6a7a4e']]:kind==='flowers'?[['#4a3a28','#6e5232','#8a7048'],['#3e2a33','#5c3a44','#7a5560'],['#2e2c40','#46425e','#62608a'],['#4e4a3e','#6e685a','#8a846e']]:[['#3e4220','#5c6030','#7c8044'],['#4a1e16','#6e2e22','#8e4634'],['#4a3418','#6e5024','#8e6c3a'],['#2e2030','#463048','#62485e']]
  let [dk,mid,hi]=pal[k%pal.length]
  for(let i=0;i<(cw-8)*(h-12)/9;i++){
   let px=x+4+R()*(cw-9),py=7+R()*(h-15),rot=R()<.28&&kind!=='hedge'
   lump(P,px,py,1.6+R()*1.2,rot?'#3a2e1c':mid,dk,rot?'#4e4026':hi,R)
   if(rot&&R()<.5)b(px,py,1,1,'#8a9070')
  }
  if(kind!=='hedge')for(let i=0;i<3;i++)b(x+4+R()*(cw-9),5+R()*(h-10),1,1,'#050505')
 }
}
function paintNets(P,w,h,R){
 let {b,d,line2}=P
 b(0,0,w,h,'#0e0d0c');b(1,1,w-2,h-2,'#2e2a26')
 for(let y=3;y<h-2;y+=4)b(2,y,w-4,1,'#211e1b')
 for(let x of [h/2+2,w-h/2-2]){
  let r0=h/2-3
  for(let r=r0;r>2;r-=1.5){
   for(let a=0;a<pi*2;a+=.35){
    let u=x+Math.cos(a)*r,v=h/2+Math.sin(a)*r
    b(u,v,1.6,1.6,((a*3+r)|0)%2?'#7a6648':'#4e4130')
   }
  }
  d(x,h/2,2.5,'#151210')
 }
 let m0=h+4,m1=w-h-4
 for(let i=m0;i<m1;i+=3)line2(i,3,i+6,h-3,.6,'#5d6a63aa')
 for(let i=m0;i<m1;i+=3)line2(i+6,3,i,h-3,.6,'#3d4842aa')
 for(let k=0;k<3;k++){let x=m0+4+k*(m1-m0-8)/2;d(x,6+k*5,2.6,'#1a1210');d(x,6+k*5,2,k%2?'#8a4f2c':'#7f7865');d(x-.6,5.2+k*5,.7,'#c9b79a55')}
}
function paintFreight(P,w,h,R,tint,aid){
 let {b,d}=P
 b(0,0,w,h,'#0b0e11')
 if(aid){
  b(1,1,w-2,h-2,'#7c7f74');b(2,2,w-4,h-4,'#8f9285');b(2,2,w-4,1,'#b4b6a8')
  for(let x=10;x<w-6;x+=20){b(x,2,2,h-4,'#5c5f56');b(x+2,2,1,h-4,'#a6a89a')}
  b(w/2-10,h/2-3,20,6,'#6e2a26');b(w/2-3,h/2-10,6,20,'#6e2a26')
  for(let i=0;i<w*h/30;i++)b(2+R()*(w-4),2+R()*(h-4),1+R()*3,1,'#3a3a2e40')
  for(let x of [3,w-6])for(let y of [3,h-5])b(x,y,3,2,'#2a2c2c')
  b(w*.2,h-3,w*.3,1,'#4a1a16')
 }else{
  b(1,1,w-2,h-2,tint)
  for(let x=4;x<w-3;x+=4){b(x,2,2,h-4,'#00000030');b(x+2,2,1,h-4,'#ffffff1a')}
  for(let i=0;i<w/6;i++){let x=2+R()*(w-4);b(x,2,1,h-4,'#4a2a1655');b(x,h-6,2,4,'#5a3418aa')}
  for(let x of [1,w-7])for(let y of [1,h-6])b(x,y,6,5,'#2a2622')
  b(10,h/2-5,14,10,'#cfc8a8');b(11,h/2-4,12,4,tint);b(12,h/2+1,9,2,'#3a3a36')
  b(w-14,3,3,h-6,'#23272a');b(w-9,3,3,h-6,'#23272a')
 }
}
function paintDrum(P,R,tint){
 let {b,d,line2}=P
 d(11,12,11,'#0a0c0e');d(10,10,10,'#1d1a17');d(10,10,9.2,tint);d(10,10,7.8,'#00000040');d(10,10,7,tint)
 for(let a=0;a<pi*2;a+=.5){let u=10+Math.cos(a)*9.6,v=10+Math.sin(a)*9.6;b(u,v,1,1,'#ffffff22')}
 d(6.5,7,1.8,'#2a2622');d(6.5,7,1,'#7a7468');d(13,12.5,1.3,'#2a2622')
 for(let i=0;i<6;i++){let a=R()*pi*2,r=R()*8;b(10+Math.cos(a)*r,10+Math.sin(a)*r,1+R()*3,1,'#4a2a16aa')}
 line2(3,12,8,15,1,'#00000055');d(14,6,1.6,'#0000004a')
}
function paintBin(P,R,looted){
 let {b,d}=P
 b(0,0,26,20,'#0a0e10');b(1,1,24,18,'#23332c')
 if(looted){b(2,2,22,16,'#0d1210');for(let i=0;i<5;i++){d(6+R()*14,5+R()*10,2.5+R()*2,'#121615');d(6+R()*14,5+R()*10,2,'#2a2e2c')};b(0,-4,26,5,'#2f4239');b(1,-4,24,1,'#4e6458')}
 else{
  b(2,2,22,16,'#30453b');b(2,2,22,1,'#4e6458');b(2,17,22,1,'#18221d')
  for(let x of [7,13,19])b(x,3,1,14,'#1e2c26')
  b(22,1,3,18,'#1a2520');b(23,3,1,14,'#3e5248')
  b(3,15,10,3,'#14191a');d(8,9,3,'#1a1d1e');d(8,9,2,'#2c3030')
  b(4,4,6,2,'#55606a55')
 }
 for(let i=0;i<4;i++)b(2+R()*22,2+R()*16,1,1,'#0f1412')
}
function paintCase(P,R,looted,tint){
 let {b,d}=P
 b(0,0,26,20,'#0c0b0a');b(1,1,24,18,'#2a2220')
 if(looted){
  b(1,1,24,9,tint);b(1,1,24,1,'#ffffff22')
  for(let i=0;i<9;i++){let x=3+R()*20,y=11+R()*6;b(x,y,3+R()*4,2,['#6a5a52','#4a5260','#7a6a4a','#5a3a3a'][i%4])}
 }else{
  b(2,2,22,16,tint);b(2,2,22,1,'#ffffff30');b(2,17,22,1,'#00000050')
  for(let y of [6,10,14])b(3,y,20,1,'#00000030')
  b(9,0,8,3,'#1a1614');b(10,0,6,1,'#5a504a')
  for(let x of [2,21])for(let y of [2,15])b(x,y,3,3,'#1a1614')
  for(let i=0;i<4;i++)b(3+R()*18,3+R()*13,2+R()*4,1,'#00000035')
 }
}
function paintCart(P,R,looted){
 let {b,d}=P
 b(0,0,26,20,'#0a0d10')
 for(let x of [1,20])for(let y of [0,16])b(x,y,4,4,'#151515')
 b(2,1,22,17,'#6a7378');b(3,2,20,15,'#2a2f33')
 for(let x=4;x<23;x+=3)b(x,2,1,15,'#8a9498aa')
 for(let y=4;y<17;y+=3)b(3,y,20,1,'#6a747a99')
 b(0,1,2,17,'#3a1c18');b(0,1,1,17,'#8a3a2e')
 if(!looted){b(8,5,9,8,'#6e5a3e');b(9,6,7,2,'#a89a7a');d(17,12,3,'#2e3a32');b(12,13,6,3,'#4a2a2a')}
 for(let i=0;i<5;i++)b(3+R()*19,2+R()*15,1,1,'#5a3418')
}

function drawSmall(q,t){
 let kind=q.kind
 box(-14,-9,29,21,'#03091176')
 let R=seeded((q.ox||q.x)*7+(q.oy||q.y)*13)
 let tints=['#6a3a2e','#3e4e5a','#4e5236','#5a4a3a','#3a3c40']
 if(['cart','case','bin','drum'].includes(kind)){
  let tint=tints[Math.floor(R()*5)],key=kind+'|'+!!q.looted+'|'+tint+'|'+((q.ox||q.x)%7|0)
  let spr=propSprite(key,kind==='drum'?22:26,kind==='drum'?22:20,P=>{
   if(kind==='drum')paintDrum(P,R,tint)
   else if(kind==='bin')paintBin(P,R,q.looted)
   else if(kind==='case')paintCase(P,R,q.looted,tint)
   else paintCart(P,R,q.looted)
  })
  c.drawImage(spr,kind==='drum'?-14:-17,kind==='drum'?-14:-14)
  return
 }
 if(kind==='cart'){
 for(let i of [-9,7])for(let j of [-10,7])box(i,j,5,4,'#161a20')
 box(-12,-10,26,20,'#1a2229');box(-10,-9,23,17,'#78868b');box(-9,-8,21,15,'#343c43')
 for(let i=-8;i<12;i+=4)box(i,-8,1,15,'#9eaaab')
 for(let i=-7;i<8;i+=4)box(-9,i,21,1,'#667781')
 box(-14,-10,3,20,'#81372e');box(-13,-10,1,19,'#d2704d')
 if(!q.looted){rot(5,-2,.23,()=>{box(-5,-5,9,11,'#99815e');box(-4,-3,7,2,'#d6cfab')});dot(-4,3,4,'#384d42')}
 }else if(kind==='case'||kind==='bin'){
 let bin=kind==='bin'
 box(-14,-10,28,21,'#11151a');box(-13,-9,26,18,bin?'#27493e':'#674234')
 box(-12,-8,24,16,bin?'#476455':'#956648')
 for(let x of [-9,7])box(x,-9,2,18,bin?'#2f4b42':'#422f2b')
 if(q.looted){box(-11,-7,22,15,'#13171c');box(-13,-11,26,5,bin?'#547464':'#744b3c')}
 else if(bin){box(9,-9,3,18,'#20362d');box(-8,-6,14,2,'#82937a')}
 else {box(-3,-5,6,6,'#beb18c');box(-2,-4,4,1,'#675742');box(-4,8,9,3,'#362727')}
 for(let x of [-10,8])box(x,7,3,3,bin?'#10171d':'#b6a17a')
 }else if(kind==='drum'){
 dot(1,1,11,'#10191e');dot(0,0,10,'#8a7251');dot(0,0,9,'#413b37');dot(0,0,8,'#774033')
 dot(-4,-3,2,'#303233');dot(-4,-3,1,'#95917e');stroke(-6,3,4,6,1,'#b67846')
 }else if(kind==='lantern'){
 box(-13,-9,26,18,'#101822');box(-10,-7,20,14,'#976022')
 for(let j=-5;j<=6;j+=3)box(-9,j,18,2,'#473c2c')
 box(-12,-6,4,12,'#596269');box(6,-9,7,18,'#2e3541');box(9,-8,3,16,q.on?'#ffeaac':'#8d999a')
 if(q.on)glow(10,0,18,'#ffd08796')
 }else{
 box(-13,-9,26,19,'#161d22');box(-12,-8,24,16,'#59594c')
 box(-9,-6,12,12,'#21262a');for(let j=-5;j<6;j+=2)box(-9,j,12,1,'#414748')
 box(5,-6,6,5,q.playing?(Math.sin(t*13)>.2?'#ffcb79':'#ca5831'):'#b56238')
 dot(8,4,2,'#23272c');stroke(-10,-8,9,-11,1,'#a9afae')
 }
}
function radioTick(item,dt){
 let q=item.radio
 item.age+=dt;item.x=q.x;item.y=q.y
 if(item.age>7){q.playing=false;q.looted=true;playFX('snap',.28,q);return false}
 if((item.pulse-=dt)<=0){
 item.pulse=.8+rnd(.55)
 playFX('staticBurst',.44,q,.87+rnd(.35))
 if(rnd(1)<.55)playFX('rasp',.25,q,.73,.15)
 }
 return true
}

function drawStreetSets(t){
 for(let q of streetSites){
 if(!q.active||Math.abs(p.x-q.x)>530*view()+80||Math.abs(p.y-q.y)>315*view()+80)continue
 rot(q.x,q.y,(q.h>q.w?pi/2:0)+(q.turn||0),()=>{
 if(q.small)return drawSmall(q,t)
 let w=Math.max(q.w,q.h),h=Math.min(q.w,q.h),col=q.tint
 c.translate(-w/2,-h/2)
 box(-3,-2,w+11,h+10,'#030b1694')
 for(let j=0;j<6;j++){
 let u=(q.x*3+j*31)%w
 box(u,h+5+(j*13)%10,3+j,2,'#1b242f88')
 }
 let R=seeded((q.ox||q.x)*7+(q.oy||q.y)*13)
 if(['works','produce','flowers','hedge','nets','cargo','aid'].includes(q.kind)){
  let key=q.kind+'|'+w+'|'+h+'|'+col+'|'+((q.ox||q.x)%11|0)+'|'+(q.kind==='nets'?(q.looted?1:0):0)
  let spr=propSprite(key,w,h,P=>{
   if(q.kind==='works')paintSkip(P,w,h,R)
   else if(q.kind==='nets')paintNets(P,w,h,R)
   else if(q.kind==='cargo'||q.kind==='aid')paintFreight(P,w,h,R,col,q.kind==='aid')
   else paintCrates(P,w,h,R,q.kind)
  })
  c.drawImage(spr,-4,-4)
  if(q.kind==='works')for(let x of [2,w-8]){let bright=Math.sin(5*t+q.x+x)>.32;if(bright)glow(x+3,h/2,16,'#ff7a2633');dot(x+3,h/2,2.5,bright?'#ffb241':'#6a3420')}
 }else
 if(q.kind==='works'){
 for(let y of [-5,h+4])for(let j=0;j<w-7;j+=12)box(j,y,7,2,'#9c8a4a40')
 box(14,3,w-28,h-6,'#151922')
 for(let j=0;j<62;j++)box(15+j*47%(w-35),4+(j*j+q.y)%22,5,3,['#483f3b','#826c59','#353034'][j%3])
 for(let x of [0,w-12]){
 box(x,0,12,h,'#282429')
 for(let y=1;y<h-3;y+=5)box(x+2,y,8,5,y%2?'#8b4c2c':'#8c8775');box(x+2,h/2,8,6,'#1a151366')
 let bright=Math.sin(5*t+q.x)>.32
 if(bright)glow(x+6,6,22,'#ff7a2633')
 dot(x+6,6,4,bright?'#ffb241':'#a24b27');dot(x+5,5,1.8,bright?'#fff6b3':'#c47647')
 }
 for(let y of [1,h-5]){box(12,y,w-24,4,'#5c3a2a');box(12,y,w-24,1,'#8c5d40');box(20+(q.x%30),y,9,4,'#1e181566')}
 }else if(q.kind==='aid'){
 box(0,0,w,h,'#273435');box(2,2,w-4,h-4,'#a8ac97')
 for(let i=0;i<5;i++)box(4+i*20,2,2,h-4,'#7f8277')
 box(0,h/2,w,h/2,'#202b4059');box(3,h/2-1,w-6,2,'#d6ceaf')
 box(w/2-11,h/2-4,22,8,'#9d413d');box(w/2-4,h/2-11,8,22,'#9d413d')
 for(let x of [4,w-6])for(let y of [3,h-5])dot(x,y,2,'#333942')
 }else if(q.kind==='cargo'){
 box(0,0,w,h,'#172029');box(1,1,w-3,h-3,col)
 for(let j=5;j<w-4;j+=6){box(j,4,3,h-8,'#101a273f');box(j,4,1,h-8,'#cfdee542')}
 for(let i of [2,w-8])for(let j of [1,h-6])box(i,j,6,4,'#332d27')
 box(12,9,10,14,'#d4cfb0');box(13,10,8,5,col);box(15,17,5,4,'#414547')
 }else if(q.kind==='cafe'){
 for(let u of [18,w-18]){
 dot(u,h/2,18,'#16161f')
 for(let j=0;j<8;j++)rot(u,h/2,j*pi/4,()=>{poly([[0,0],[15,-6],[17,0],[15,6]],j%2?col:'#7a6f60');if(j%3===1)box(7,-2,4,3,'#2a201a66')})
 dot(u,h/2,3,'#403634');dot(u-1,h/2-1,1,'#ffffff')
 }
 box(w/2-5,4,10,h-8,'#3a2a22');box(w/2-4,6,7,h-12,'#65503e')
 }else if(q.kind==='nets'){
 box(2,1,w-4,h-2,'#343434')
 for(let x of [19,w-19]){
 for(let i=15;i>1;i-=2){dot(x,h/2,i,'#6b5a40');dot(x,h/2,i-1,'#3a322b')}
 dot(x,h/2,5,'#262730')
 }
 for(let j=0;j<(q.looted?2:7);j++)rot(38+j*5,h/2,.27,()=>{box(-1,-15,4,30,'#394e50');box(-1,-15,1,30,'#77918c');dot(0,-11,2,j%2?'#8a4f2c':'#7f7865')})
 }else{
 box(0,1,w,h-2,'#17161a');box(2,2,w-4,h-4,'#4a3a2e')
 for(let j=0;j<4;j++){
 let a=w/4;box(2+j*a,5,a-4,h-10,'#322b28')
 for(let i=0;i<13;i++){
 let u=6+j*a+(i*5)%(a-10),v=9+(i*7)%(h-17)
 let color=q.kind==='hedge'?['#3b4a30','#304636','#4b5535','#3d543f'][j]:q.kind==='flowers'?['#6e5733','#5a3138','#403752','#6d6253'][j]:['#5a5f2e','#6a2c22','#6a4a24','#43303c'][j]
 if(q.looted&&j===1)continue;dot(u,v,3.5,'#0d1412');dot(u,v-1,3,color);dot(u-1,v-2,1,'#d9d0a026');if(q.kind!=='hedge'&&(i*7+j)%9===0){box(u+2,v-3,1,1,'#050505');box(u-3,v+1,1,1,'#050505')}
 }
 }
 }
 if(q.looted){
 if(q.kind==='cargo'||q.kind==='aid'){
 let x=5,depth=Math.round((h-10)*openness(q))
 box(x,5,w*.33,depth,'#10151f');box(x+2,6,w*.33-4,depth-3,'#252936')
 box(x,4,w*.33,4,q.kind==='aid'?'#a8ac97':col)
 }else if(q.kind==='cafe'){
 box(w/2-3,h/2-2,15,11,'#111822');box(w/2+9,h/2-2,4,11,'#9d7556');box(w/2+10,h/2+1,1,5,'#ebd9bb')
 }
 }
 })
 }
}

