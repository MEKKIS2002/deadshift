// Static surface overlays. Local seeds leave the raid and placement RNG untouched.
// The patterns are world-aligned for concrete and lane-aligned for asphalt.
const pavingPatterns=new Map()
function pavingPattern(kind){
 let pattern=pavingPatterns.get(kind)
 if(!pattern){
  const slab=kind==='apron'?96:kind==='walk'?28:0
  const n=slab===96?768:slab?448:512,R=seeded(17003+n)
  const tile=document.createElement('canvas');tile.width=tile.height=n
  const g=tile.getContext('2d'),image=g.createImageData(n,n)
  // Multi-scale aggregate with a seamless falloff around the tile boundary.
  const noise=new Float32Array(n*n)
  for(const [size,amount] of [[64,5],[16,4],[4,3],[1,5]]){
   const m=n/size,grid=Float32Array.from({length:m*m},()=>amount*(2*R()-1))
   for(let j=0;j<n;j++){
    const a=Math.floor(j/size)*m,b=(a+m)%grid.length,v=j%size/size
    for(let i=0;i<n;i++){
     const l=Math.floor(i/size),r=(l+1)%m,u=i%size/size
     noise[j*n+i]+=(grid[a+l]*(1-u)+grid[a+r]*u)*(1-v)+(grid[b+l]*(1-u)+grid[b+r]*u)*v
    }
   }
  }
  for(let i=0;i<noise.length;i++){
   const val=noise[i],k=i*4
   image.data[k]=val>0?174:4;image.data[k+1]=val>0?173:9;image.data[k+2]=val>0?165:16
   image.data[k+3]=Math.abs(val)*(val>0?1.95:5)
  }
  g.putImageData(image,0,0)
  const pixel=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
  function fissure(x,y,a,len,fork){
   const heading=a
   for(let j=0;j<len;j++){
    if(j%4===0)a=heading+(R()-.5)*1.9
    x+=Math.cos(a);y+=Math.sin(a)
    if(x<1||y<1||x>n-2||y>n-2)return
    if(j<len*.6)pixel(x+1,y+1,1,1,'#c9c9ad27')
    pixel(x,y,j<len*.3&&R()<.38?2:1,1,j>len*.8?'#09121a44':'#09121a9a')
    if(fork&&j===Math.floor(len*.47))fissure(x,y,a+1.1,len*.42,false)
   }
  }
  if(slab)for(let y=0;y<n;y+=slab)for(let x=0;x<n;x+=slab){
   const s=slab
   pixel(x+1,y+1,s-2,s-2,R()<.55?'#c4af8f0a':'#07142313')
   pixel(x,y,s,1,'#080e185e');pixel(x,y,1,s,'#09121d52')
   pixel(x+1,y+1,s-2,1,'#ced5c429');pixel(x+1,y+1,1,s-2,'#d9dac61c')
   if(s===96){
    pixel(x+s-2,y,1,s,'#060d154e');pixel(x,y+s-2,s,1,'#060d1544')
    for(let j=0;j<32;j++)pixel(x+R()*65,y+2+R()*90,5+Math.floor(R()*23),1,'#a6bdb908')
   }
   for(let i=0;i<s/10;i++){
    const u=R()*s
    pixel(x+u,y+R()*2,1+Math.floor(R()*4),2,'#121a2366')
    pixel(x+R()*2,y+u,2,2,'#0b11194e')
   }
   if(R()<.19)fissure(x+R()*s,y,R()*2+.55,s*(.38+R()*.65),true)
   if(R()<.16)for(let i=0;i<9;i++)pixel(x+R()*6,y+R()*5,2,1,R()<.7?'#131a2288':'#9c907951')
  }
  // Recessed expansion-joint covers with a pair of bolted lifting eyes.
  if(slab===96)for(const [x,y] of [[98,288],[488,49],[584,590]]){
   pixel(x,y,31,23,'#131a21');pixel(x+1,y+1,29,21,'#475056')
   pixel(x+2,y+2,27,19,'#242c32')
   for(let j=3;j<20;j+=3)for(let i=4;i<26;i+=4)pixel(x+i+(j%2),y+j,2,1,'#515953')
   for(const u of [3,23]){
    pixel(x+u,y+9,5,4,'#131a21');pixel(x+u+1,y+10,3,1,'#767369')
   }
  }
  if(!slab)for(let j=0;j<22;j++)fissure(R()*n,R()*n,R()*6.28,14+R()*63,true)
  for(let j=0;j<n*n/29;j++)pixel(R()*n,R()*n,R()<.23?2:1,1,R()<.63?'#070f1938':'#cec4a722')
  pattern=ctx.createPattern(tile,'repeat');pavingPatterns.set(kind,pattern)
 }
 return pattern
}
function pavingSkin(kind,x,y,w,h){
 ctx.fillStyle=pavingPattern(kind);ctx.fillRect(x,y,w,h)
}
function sidewalk(x,y,w,h,col){
 box(x,y,w,h,col);pavingSkin('walk',x,y,w,h)
}
function wornStripe(x,y,w,h,col){
 box(x,y,w,h,col)
 const R=seeded(19*x+137*y+w)
 for(let i=0;i<w*h/19;i++){
  const u=Math.floor(R()*w),v=R()<.55?(R()<.5?0:h-1):Math.floor(R()*h)
  box(x+u,y+v,Math.min(w-u,1+Math.floor(R()*4)),1,'#202b36a1')
 }
}
function laneSurface(len,w,seed,taxi=false,city=false){
 const R=seeded(seed)
 ctx.save();ctx.beginPath();ctx.rect(0,0,len,w);ctx.clip()
 if(!city)pavingSkin('road',0,0,len,w)
 // Saw-cut repairs, bitumen edges, scattered loose chips and oil drips.
 for(let x=45+R()*170;x<len-65;x+=230+R()*330){
  const y=Math.round(w*(R()<.5?.25:.75)),a=Math.floor(26+R()*57),b=Math.floor(12+R()*18)
  if(R()<.65){
   box(x-2,y-2,a+4,b+4,'#10192183');box(x,y,a,b,R()<.6?'#18232dc4':'#414b54a1')
   box(x,y+b,a,1,'#8490984a')
   for(let i=0;i<a;i++){
    box(x+R()*a,y+R()*b,2,1,R()<.5?'#86959730':'#09101b45')
    box(x+R()*a,y+(R()<.5?0:b)-2+R()*3,3,1,'#121b24a0')
   }
  }else{
   for(let j=0;j<48;j++){
    const u=(R()+R()-1)*22,v=(R()+R()-1)*12
    box(x+u,y+v,2+Math.floor(R()*7),2+Math.floor(R()*3),j%5?'#100f1659':'#53463533')
   }
  }
 }
 for(const side of [-1,1]){
  const edge=side<0?0:w-1
  if(!city)for(let i=0;i<9;i++)box(0,edge-side*i,len,1,i<3?'#070e164a':'#0813201c')
  for(const offset of [-1,1]){
   const wheel=w*(.5+side*(taxi?.12:.25))+offset*(taxi?5:16)
   for(let x=0;x<len;x+=12){
    const y=wheel+Math.sin(x*.014+seed)*1.7
    box(x,y-4,12,9,'#080f181f')
    box(x,y-2,12,4,'#090f1821')
    if(R()<.37)box(x,y+R()*5-3,9,1,'#070e1840')
   }
  }
 }
 ctx.restore()
}
function poly(points,col,stroke,width=1){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
 if(col){ctx.fillStyle=col;ctx.fill()}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
const roofGlows=[]
function roof(pts){
 roofs.push(pts)
 let col=['#222935','#29333a','#242e3d','#312e35'][Math.floor(rnd(4))]
 poly(pts.map(([x,y])=>[x+8,y+12]),'#050a1499','#070d18aa',10)
 poly(pts,col,'#0c151f',10);poly(pts,null,'#53606b',4)
 ctx.save();ctx.clip()
 let x=pts.reduce((a,b)=>a+b[0],0)/pts.length,y=pts.reduce((a,b)=>a+b[1],0)/pts.length
 for(let i=-420;i<=420;i+=22)box(x+i,y-390,2,780,'#070f1840')
 for(let j=-250;j<250;j+=85){box(x-250,y+j,500,3,'#141b2580');box(x-250,y+j,500,1,'#69757755')}
 if(Math.floor(x)%3===1){
 for(let j=0;j<6;j++){let u=x-85+j*30;box(u,y-64,28,46,'#151c27');box(u+2,y-62,24,41,'#364651');box(u+2,y-61,24,2,'#5b6874');box(u,y-44,28,3,'#222b35')}
 }
 for(let i=0;i<2;i++){
 let a=x-38+i*49,b=y+18
 box(a-20,b-20,48,49,'#101a25');box(a-20,b-20,40,40,'#48515b');box(a-19,b-19,37,2,'#687482');dot(a,b,15,'#202b36')
 for(let j=0;j<6;j++)rot(a,b,j*pi/3,()=>box(1,-3,12,5,'#384448'))
 }
 ctx.restore()
 for(let i=0;i<pts.length;i++){
 let [x,y]=pts[i],[u,v]=pts[(i+1)%pts.length],l=Math.hypot(u-x,v-y),ang=Math.atan2(v-y,u-x),dx=(u-x)/l,dy=(v-y)/l
 rot(x,y,ang,()=>{for(let a=16;a<l-20;a+=32){let on=rnd(1)<.23,wx=x+dx*a,wy=y+dy*a
  if(on&&wx>=EAST_GRID_X){box(a,-4,18,6,'#15202d');roofGlows.push({x:wx,y:wy,ang})}
  else{box(a,-4,18,6,on?'#f7bd7c':'#15202d');if(on)glow(a+8,0,38,'#f7b16d42')}
 }})}
}
function row(x,y,w,h){
 let gap=Math.min(Math.floor(rnd(24)),Math.max(0,Math.floor((w-48)*.35)));x+=gap;w-=gap
 let cut=Math.min(24+Math.floor(rnd(33)),Math.floor(Math.min(w,h)*.34))
 if(rnd(1)<.5)roof([[x,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h],[x+cut,y+h],[x,y+h-cut]])
 else roof([[x,y],[x+w,y],[x+w,y+h-cut],[x+w-cut,y+h-cut],[x+w-cut,y+h],[x,y+h]])
}
citySteps.push(()=>{
sidewalk(-OX,-OY,X,Y,'#404a54')
// Define whole routes first. Curbs and pavement are unioned before painting any markings.
function route(r,...points){
 for(let j=1;j<points.length;j++){
 let [x,y]=points[j-1],[u,v]=points[j],len=Math.hypot(u-x,v-y)
 streets.push({x,y,u,v,r,len,dx:(u-x)/len,dy:(v-y)/len})
 }
}
route(70,[-305,999],[1540,-94])
route(55,[-310,1332],[769,1332])
route(60,[619,1770],[769,1332],[1114,859])
route(81,[1540,-335],[1540,1020],[1618,1770])
route(82,[-325,1770],[5510,1770])
route(72,[1540,410],[2680,410],[3302,786])
route(78,[1810,1180],[2350,1180],[2778,956],[3302,786])
route(66,[2620,-310],[2680,410],[2778,956],[2778,1770])
route(103,[510,507],[1540,1020],[1810,1180])
route(72,[3302,-314],[3302,1930])
route(85,[3302,786],[5500,786])
route(72,[4220,-305],[4220,786])
route(72,[5130,786],[4900,1770])
route(52,[-106,-150],[-106,2464])
route(54,[5338,340],[5338,1770])
// A service road behind the old storm channel.
route(48,[-106,2464],[4900,2464])
route(74,[5338,786],[5890,786],[6660,595],[7250,595],[8110,950],[8950,950],[9540,480],[10250,480],[11290,890])
route(67,[5338,1770],[6350,1770],[7000,1470],[7620,1470],[8110,1940],[8810,1940],[9730,1590],[10340,1590],[11290,2020])
route(45,[5338,1770],[5338,2360],[5750,2360],[6220,2430],[7030,2160],[7620,2410],[8840,2410],[9490,2150],[10240,2260],[11300,2420])
route(43,[5338,340],[5492,340],[5544,112],[5700,4],[6510,4])
route(49,[6510,-215],[6510,632])
route(40,[6240,699],[6240,1150],[6370,1760])
route(49,[7000,595],[7000,1470],[7030,2160])
route(42,[7570,727],[7570,1470])
route(46,[7890,-190],[7890,859])
route(52,[7890,-32],[9400,-32],[9540,480])
route(44,[8010,909],[8010,1844])
route(42,[8780,-32],[8780,950])
route(56,[8950,950],[9730,1590],[10240,2260])
route(39,[9540,480],[9690,1025],[10310,1030])
route(56,[10340,-100],[10310,504],[10310,1030],[10340,1590])
route(43,[11300,-376],[11300,-90],[11290,890],[11185,1390],[11290,2020],[11300,2420])
route(40,[10325,1280],[11185,1390])
route(38,[8810,1940],[8840,2410])
route(66,[2620,-310],[2620,-2036],[7550,-2036],[7550,-452])
route(72,[4220,-305],[4220,-452])
route(53,[5400,-452],[5400,-2036])
route(49,[6510,-215],[6510,-452])
route(66,[738,-452],[1540,-452],[2620,-452],[4220,-452],[5400,-452],[6510,-452],[7550,-452],[8050,-452],[8780,-452])
route(72,[3302,-452],[3302,-314])
route(45,[5400,-452],[5550,-258],[5700,4])
route(81,[1540,-335],[1540,-452],[1540,-849],[1560,-1375])
route(63,[730,-1375],[2620,-1375])
route(47,[1550,-2036],[2620,-2036])
route(46,[7550,-2036],[9120,-2036],[9400,-2036])
route(53,[8910,-1525],[11550,-1525])
route(57,[7550,-1120],[8910,-1120])
route(42,[8910,-2036],[8910,-1120],[8780,-494],[8780,-32])
route(46,[7890,-190],[7890,-452])
})
function route(r,...points){
 for(let j=1;j<points.length;j++){
 let [x,y]=points[j-1],[u,v]=points[j],len=Math.hypot(u-x,v-y)
 streets.push({x,y,u,v,r,len,dx:(u-x)/len,dy:(v-y)/len})
 }
}

function paintRoads(){
 // Lay the deck beneath the continuous street so only the shoulders show.
 for(const y of bridges)sidewalk(2010,y-96,320,192,'#51565a')
 ctx.save();ctx.lineCap='round'
 for(let [extra,color] of [[16,'#51565a'],[9,'#808383'],[6,'#141f2c'],[0,'#293542']]){
 for(let a of streets){
 ctx.strokeStyle=color;ctx.lineWidth=2*(a.r+extra)
 ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.u,a.v);ctx.stroke()
 if(!extra){ctx.strokeStyle=pavingPattern('road');ctx.stroke()}
 }
 }
 for(const a of streets)rot(a.x,a.y,Math.atan2(a.dy,a.dx),()=>{
  ctx.translate(0,-a.r)
  laneSurface(a.len,2*a.r,101*a.x+31*a.y+a.r,false,true)
 })
 // Inset tram rails follow the old river line through the centre.
 for(let offset of [-16,16]){
 ctx.beginPath()
 let pts=[[5340,786],[5890,786],[6660,595],[7250,595],[8110,950],[8950,950],[9540,480],[10250,480],[11290,890]]
 pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y+offset):ctx.moveTo(x,y+offset))
 ctx.lineJoin='round';ctx.strokeStyle='#111d29';ctx.lineWidth=5;ctx.stroke()
 ctx.strokeStyle='#929a96';ctx.lineWidth=1.5;ctx.stroke()
 }
 function nearJoin(a,d,side,pad){
 let x=a.x+a.dx*d-a.dy*side,y=a.y+a.dy*d+a.dx*side
 for(let b of streets)if(b!==a){
 let along=clamp((x-b.x)*b.dx+(y-b.y)*b.dy,0,b.len)
 if((x-b.x-b.dx*along)**2+(y-b.y-b.dy*along)**2<(b.r+pad)**2)return true
 }
 return false
 }
 for(let a of streets)rot(a.x,a.y,Math.atan2(a.dy,a.dx),()=>{
 let r=a.r
// Baked road wear follows the local curb and stops before crossings.
for(let side of [-1,1]){
 let curb=side*(r-3)
 for(let j=35;j<a.len-40;j+=45){
 if(nearJoin(a,j,curb,28))continue
 box(j-21,curb-2,44,4,'#10182475')
 box(j-21,curb-side*4,44,1,'#98a8aa30')
 if(wallHash(a.x+j,a.y+side)<.14)groundTuft(j+20,curb+side*9,j%7,j%3?"grass":"dry")
 box(j-21,curb+side*11,43,1,'#242c33aa')
 box(j-21,curb+side*12,2,1,'#c7c9b665')
 box(j-21,curb+side*10,43,1,'#b6c1bf65')
 box(j+22,curb+side*10-4,2,8,'#151f286b')
 if(rnd(1)<.14){
 box(j-15,curb-6,30,12,'#10161d')
 for(let n=-13;n<14;n+=4){box(j+n,curb-5,2,10,'#596268');box(j+n,curb-5,1,10,'#889291')}
 }
 if(rnd(1)<.25)for(let n=0;n<14;n++){
 let x=j-23+rnd(46),y=curb-side*rnd(14)
 rot(x,y,rnd(3),()=>{box(-2,-1,6,3,'#10151d75');box(-2,-2,5,2,['#a3774c','#746245','#4b5141','#929480'][n%4])})
 }
 }
 for(let j=36;j<a.len-80;j+=79){
 if(nearJoin(a,j+22,side*r*.5,33))continue
 for(let offset of [-14,14])box(j,side*r*.5+offset,78,5,'#0a152020')
 if(rnd(1)<.18){
 let v=side*(r*.25+rnd(r*.5))
 for(let n=0;n<21;n++){box(j+2*n,v,3,1,'#11151db0');v+=rnd(5)-2.5}
 }
 }
}
for(let i=0;i<a.len/65;i++){
 let j=rnd(a.len),k=rnd(2*r)-r
 for(let n=0;n<30;n++)box(j+rnd(40)-20,k+rnd(16)-8,rnd(6)+1,1,n%3?'#101b2860':'#9eaab136')
}

 for(let s of [-1,1]){
 let edge=s*(r-7)
 for(let j=0;j<a.len-3;j+=4)if(!nearJoin(a,j+2,edge,4))box(j,edge,4,1.5,'#dadac473')
 for(let j=12;j<a.len-27;j+=49){
 if(nearJoin(a,j+12,0,31))continue
 wornStripe(j,s*2-1,24,2,'#eac36a99')
 if(r>=80&&!nearJoin(a,j+10,s*r*.5,22))box(j,s*r*.5,18,2,'#d0d2ce65')
 }
 for(let k=0;k<a.len/6;k++){
 let d=rnd(a.len-25),offset=s*r*(.31+rnd(.4))
 if(!nearJoin(a,d,offset,12))box(d,offset,rnd(26),1+rnd(2),'#0e16221e')
 }
 }
 })
 function crossing(x,y,a,r){
 rot(x,y,a,()=>{
 // Break lane paint before the crossing and show the worn substrate.
 box(-23,-4,46,8,'#283541')
 pavingSkin('road',-23,-4,46,8)
 for(let s=-r+10;s<r-8;s+=14)wornStripe(-12,s,24,7,'#ccd0bf83')
 // Truncated dome warning strips at the ends of pedestrian crossings.
 for(const sign of [-1,1]){
  const y=sign*(r+14)-5
  box(-16,y-1,32,12,'#1f2831')
  box(-15,y,30,10,'#938058')
  for(let i=-13;i<15;i+=4)for(let j=1;j<9;j+=4){
   box(i,y+j+1,2,2,'#594b36');box(i,y+j,2,2,'#b29d6a')
  }
 }
 box(-20,-r+6,2,r*2-12,'#c7cfbf70');box(18,-r+6,2,r*2-12,'#c7cfbf70')
 })
 }
 for(let [x,y,r] of [[5540,786,74],[7110,595,74],[8630,950,74],[9730,480,74],[10090,1590,67],[6130,1770,67],[3442,786,85],[4086,786,85],[4350,786,85],[4800,1770,82],[1442,1770,82],[3445,1770,82],[2546,410,72],[45,1332,55],[637,1332,55]])crossing(x,y,0,r)
 for(let [x,y,r] of [[7000,750,49],[7570,1352,42],[8010,1070,44],[10310,1180,56],[3302,602,72],[3302,961,72],[4220,626,72],[1540,598,81],[1540,813,81],[2778,1594,66],[-106,1170,52],[5338,946,54]])crossing(x,y,pi/2,r)
 crossing(1326,913,.462,103);crossing(775,639,.462,103)
 for(let x of [1410,2752,3178,3430,4070,4350,5268,5758,6394,6642,7090,7681,8010,8630])crossing(x,-452,0,66)
 for(let [x,y,r] of [[2620,-1258,66],[2620,-1492,66],[5400,-1329,53],[5400,-870,53],[7550,-850,66],[7550,-1640,66],[4220,-322,72],[6510,-308,49],[7890,-315,46]])crossing(x,y,pi/2,r)
 for(let x of [5760,6250,6850])crossing(x,-2036,0,66)
 crossing(9340,-2036,0,46)
 crossing(11300,-120,pi/2,43)
 ctx.restore()
}
citySteps.push(()=>paintRoads())

function bus(x,y,v,col){
 let panes=[];buses.push({x,y,v,col,panes})
 function rail(a,b,w,h,low=true){let add=low?furnitureRect:rect;if(v)add(x-b-h,y+a,h,w);else add(x+a,y+b,w,h)}
 rot(x,y,v?pi/2:0,()=>{
 box(-120,-46,248,101,'#0309137d');box(-120,-43,240,86,col);box(-114,-38,228,76,'#243338')
 for(let i=-108;i<111;i+=9)box(i,-35,2,70,'#344448')
 for(let s of [-1,1]){
 rail(s<0?-120:114,-43,6,86,false)
 box(s<0?-120:114,-43,6,86,'#273341')
 let spans=s<0?[[-114,114]]:[[-114,-98],[-52,52],[98,114]]
 for(let [l,r] of spans){
 rail(l,s*40-3,r-l,6)
 for(let j=l;j<r;j+=22){let w=Math.min(20,r-j),span=Math.min(22,r-j)/2
 panes.push({x:x+(v?-s*40:j+span),y:y+(v?j+span:s*40),v,span,glass:true,paneHP:120})
 box(j,s*40-3,w,6,'#263b4b');box(j+1,s*40-2,w-2,3,'#76acbf');box(j+3,s*40-2,5,1,'#d0f1ec')}
 }
 if(s>0)for(let u of [-75,75]){
 box(u-23,16,46,27,'#242d32')
 for(let i=0;i<3;i++){box(u-22,22+i*8,44,5,'#49545c');box(u-22,26+i*8,44,1,'#d4ad5e')}
 }
 for(let j=-82;j<95;j+=26)if(s<0||j>=-52&&j<=35){box(j,s*27-9,17,18,'#101c2b');box(j+1,s*27-8,15,13,'#587184');box(j+1,s*27-8,3,13,'#92a3a5')}



 for(let i=0;i<3;i++)rot(s*(96-i*6),0,0,()=>box(-1,-4,2,8,'#f8d96a'))
 }
 for(let s of [-1,1]){
 box(-109,s*14,218,1,'#caae5b')
 for(let j=-82;j<95;j+=26)if(s<0||j>=-52&&j<=35){box(j+1,s*27-6,14,2,'#9cb1b5');box(j+1,s*27+4,14,2,'#2d3b4d');dot(j+18,s*16,2,'#d6a452')}
 }
 box(82,-34,22,20,'#202632');dot(96,-24,7,'#101921');dot(96,-24,5,'#475969')
 for(let j=-78;j<=78;j+=8)box(j,-8,1,16,'#0c17214a')
 for(let s of [-1,1]){box(115,s*32-3,5,7,'#ffde89');box(-120,s*32-3,5,7,'#ff513d')}
 });lamp(x,y,'#8dcceb',88)
}
citySteps.push(()=>{
// Keep the river and silt beneath the spans without overwriting road paint.
ctx.save();ctx.beginPath()
let waterStart=-OY
for(const y of [...bridges,2116]){
 ctx.rect(2020,waterStart,300,y-96-waterStart)
 waterStart=y+96
}
ctx.clip()
box(2020,-OY,300,2020+OY,'#0b1c29')
// Subtle dark submerged silt & riverbed stone mottling (live surface flow renders in riverCurrent).
for(let i=0;i<3600;i++)box(2024+rnd(276),rnd(2020+OY)-OY,rnd(14)+2,rnd(4),i%2?'#14303d2e':'#040c1555')
ctx.restore()
let lastBank=-OY
for(let y of [...bridges,2116]){
 let h=y-96-lastBank
 // Water stops you but not your eyes: low obstacle, not structure.
 furnitureRect(2020,lastBank,300,h)
 for(let x of [2020,2306])area(x,lastBank,14,h,'#66645e',14)
 const bankR=seeded(962+y)
 for(let side of [-1,1])for(let v=lastBank+19;v<lastBank+h-14;v+=24+bankR()*85){
  const u=side===1?2034:2306
  for(let j=0;j<23;j++){
   const dy=(bankR()-.5)*28
   box(u+side*(bankR()*10-4),v+dy,4,3,j%3?'#414e32aa':'#212e22ac')
   if(j%5===0)groundTuft(u+side*6,v+dy,j%7,'reed')
  }
 }
 if(y<2000){
 for(let s of [-1,1]){
 wall(2000,y+s*95-7,340,14);walls.at(-1).low=true
 for(let x=2010;x<=2330;x+=80){box(x-6,y+s*95-8,12,16,'#9f845d')}
 }
 }
 lastBank=y+96
}
})
const arcScreens=[]
function trimBar(x,y,w,h,col){
 box(x-2,y-2,w+4,h+4,'#101322');box(x,y,w,h,col);box(x+1,y+1,w-2,1,'#fff9e48c')
}
function stencils(x,y,w,col){
 for(let i=0;i<w-6;i+=10)rot(x+i,y,.46,()=>box(0,0,5,10,col))
}
let lab
const marketSpawn={x:7290,y:1210}
const furnitureLoot=[]
