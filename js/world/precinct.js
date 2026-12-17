const treeSprites=new Map(),treeCanopies=[],fallingLeaves=[]
let lastLeafTick=0
function treeSprite(species,variant){
 let key=species+'|'+variant
 let hit=treeSprites.get(key)
 if(hit)return hit
 let W=104,H=104,cx=52,cy=52,S=pixSheet(W,H),R=seeded(variant*997+species.charCodeAt(0)*37)
 function paintBarkBranch(x0,y0,ang,len,w0,depth,tips){
  let x=x0,y=y0,a=ang,bend=(R()-.5)*.42
  let steps=Math.max(2,Math.round(len))
  for(let s=0;s<=steps;s++){
   let t=s/steps,w=Math.max(.55,w0*(1-t*.56))
   a+=bend/steps+(R()-.5)*.16
   x+=Math.cos(a);y+=Math.sin(a)
   let rw=Math.ceil(w)
   for(let oy=-rw;oy<=rw;oy++)for(let ox=-rw;ox<=rw;ox++){
    let d=Math.hypot(ox,oy)
    if(d<=w+.45){
     let col=d>w-.3?'#1b120c':(ox+oy<-.3?'#694e38':(ox+oy>.5?'#362519':'#4d3726'))
     S.set(Math.round(x+ox),Math.round(y+oy),col)
    }
   }
   if(depth===1&&t>.5&&R()<.18)tips.push({x,y,a})
  }
  if(depth>0&&len>5){
   let forks=depth===2?2+(R()<.45?1:0):2
   for(let f=0;f<forks;f++){
    let spread=(f-(forks-1)/2)*(.62+R()*.32)+(R()-.5)*.22
    paintBarkBranch(x,y,a+spread,len*(.58+R()*.18),Math.max(.6,w0*.56),depth-1,tips)
   }
  }else tips.push({x,y,a})
 }
 // Gnarled root collar + thick textured trunk
 for(let r=0;r<5;r++){
  let ra=r*(pi*2/5)+(R()-.5)*.45
  for(let s=2;s<=9;s++){
   let rx=Math.round(cx+Math.cos(ra)*s),ry=Math.round(cy+Math.sin(ra)*s)
   S.set(rx,ry,s<6?'#523a29':'#2c1f16');if(s<6)S.set(rx,ry+1,'#1e140e')
  }
 }
 for(let oy=-5;oy<=5;oy++)for(let ox=-5;ox<=5;ox++){
  let d=Math.hypot(ox,oy)
  if(d<=5)S.set(cx+ox,cy+oy,d>4.1?'#1a110b':ox+oy<-1.5?'#6a4f3a':ox+oy>2?'#332318':'#4e3928')
 }
 let tips=[],limbs=species==='pine'?5:(5+(variant%2))
 for(let k=0;k<limbs;k++){
  let a=k*(pi*2/limbs)+(R()-.5)*.38
  paintBarkBranch(cx+Math.cos(a)*2.5,cy+Math.sin(a)*2.5,a,species==='bare'?19+R()*7:15+R()*5,2.4,species==='bare'?2:1,tips)
 }
 if(species==='pine'){
  // Individual radiating conifer boughs built from layered serrated needle-frond sprays
  let clusters=[]
  let whorls=[
   {n:8,rMin:16,rMax:30,rx:11,ry:7,tier:.36},
   {n:7,rMin:10,rMax:21,rx:9.5,ry:6.5,tier:.78},
   {n:6,rMin:5,rMax:13,rx:7.5,ry:5.5,tier:1.22}
  ]
  whorls.forEach((w,wi)=>{
   for(let b=0;b<w.n;b++){
    let a=b*(pi*2/w.n)+wi*.42+variant*.35+(R()-.5)*.22
    let r=(w.rMin+w.rMax)*.5+(R()-.5)*4
    clusters.push({
     x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,
     rx:w.rx+R()*2,ry:w.rx+R()*2,
     tier:w.tier+R()*.15,phase:a,lobes:7,spike:.72
    })
   }
  })
  clusters.push({x:cx-1,y:cy-1,rx:8.5,ry:8,tier:1.65,phase:variant,lobes:6,spike:.6})
  renderFoliage(S,clusters,FOL_PALS.pine,R,{sprigs:16})
 }else if(species==='bare'){
  // Storm-stripped deciduous tree: visible crooked winter branches + sparse dry leaf tufts
  let clusters=[]
  for(let j=0;j<Math.min(5,tips.length);j++){
   if(R()>.58)continue
   let tp=tips[(j*3+variant)%tips.length]
   clusters.push({x:tp.x,y:tp.y,rx:4.5+R()*2.5,ry:4+R()*2,tier:.8+R()*.4,phase:R()*pi*2,lobes:4})
  }
  if(clusters.length)renderFoliage(S,clusters,FOL_PALS.dry,R,{sprigs:5})
 }else{
  // Full rounded deciduous broadleaf canopy: overlapping sub-domes + slight bough clefts
  let pal=species==='autumn'?FOL_PALS.autumn:(variant%3===0?FOL_PALS.moss:FOL_PALS.oak)
  let clusters=[]
  // Outer & mid-ring leafy boughs forming a rich rounded (not star-clawed) crown silhouette
  let ringN=8+(variant%3)
  for(let j=0;j<ringN;j++){
   let a=j*(pi*2/ringN)+variant*.4+(R()-.5)*.26,r=14+R()*11
   if(R()<.08)continue // occasional organic gap
   clusters.push({
    x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,
    rx:11.5+R()*4.5,ry:10.5+R()*4,
    tier:.42+(1-r/28)*.45+R()*.18,phase:R()*pi*2,lobes:5+Math.floor(R()*3)
   })
  }
  tips.forEach(tp=>{
   if(R()<.18)return
   clusters.push({
    x:tp.x+(R()-.5)*4,y:tp.y+(R()-.5)*4,
    rx:10+R()*4,ry:9+R()*3.5,
    tier:.78+R()*.32,phase:R()*pi*2,lobes:5+Math.floor(R()*2)
   })
  })
  // Central & sunward upper crown domes (tightly layered bough billows)
  for(let u=0;u<5;u++){
   let a=u*(pi*2/5)+variant*.7+(R()-.5)*.35,r=u===0?2:6+R()*6
   clusters.push({
    x:cx-2+Math.cos(a)*r,y:cy-2+Math.sin(a)*r,
    rx:10+R()*3.5,ry:9+R()*3,
    tier:1.25+R()*.35,phase:R()*pi*2,lobes:5+Math.floor(R()*2)
   })
  }
  renderFoliage(S,clusters,pal,R,{sprigs:14})
 }
 let spr=S.canvas(false,species==='bare'?.32:.5)
 let shad=document.createElement('canvas');shad.width=W;shad.height=H
 let sg=shad.getContext('2d');sg.fillStyle='#04080d'
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(S.px[y*W+x])sg.fillRect(x,y,1,1)
 let out={spr,shad}
 treeSprites.set(key,out)
 return out
}
function pointInPoly(x,y,pts){
 let inside=false
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  let [xi,yi]=pts[i],[xj,yj]=pts[j]
  if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside
 }
 return inside
}
function nearRoofOrBlock(x,y,pad=16){
 for(let b of blocks)if(x>=b.x-pad&&x<=b.x+b.w+pad&&y>=b.y-pad&&y<=b.y+b.h+pad)return true
 for(let pts of roofs){
  if(pointInPoly(x,y,pts))return true
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   let [ax,ay]=pts[j],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,len2=dx*dx+dy*dy||1
   let t=clamp(((x-ax)*dx+(y-ay)*dy)/len2,0,1)
   if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<pad)return true
  }
 }
 return false
}
function planeTree(x,y,isPark=false){
 if(nearRoofOrBlock(x,y,isPark?12:16)||blocked(x,y,isPark?8:12))return
 if(!isPark&&streets.some(r=>{let u=r.u-r.x,v=r.v-r.y,t=clamp(((x-r.x)*u+(y-r.y)*v)/(u*u+v*v||1),0,1);return Math.hypot(x-r.x-t*u,y-r.y-t*v)<r.r+4}))return
 furnitureRect(x-(isPark?9:13),y-(isPark?9:13),isPark?18:26,isPark?18:26)
 let R=seeded(x*31+y*17)
 let roll=R(),species=isPark?(roll<.28?'pine':roll<.46?'autumn':roll<.54?'bare':'oak'):(roll<.14?'bare':roll<.35?'autumn':'oak')
 let variant=Math.floor(R()*8)
 if(!isPark){
  pixPanel(x-16,y-16,32,32,'#4d483f',{shadow:false,mat:'stone',seed:x+y})
  box(x-13,y-13,26,26,'#1a1511');box(x-12,y-12,24,24,'#241d17')
  // Wrought-iron sidewalk tree grate bars
  for(let g=-10;g<=10;g+=5){box(x+g,y-12,1,24,'#11151888');box(x-12,y+g,24,1,'#11151888')}
 }else{
  // Natural soil/mulch ring & crooked roots on park grass (no concrete sidewalk box!)
  for(let k=0;k<14;k++){let a=R()*pi*2,d=5+R()*11;dot(x+Math.cos(a)*d,y+Math.sin(a)*d,3+R()*3,k%2?'#1d1812aa':'#262e1caa')}
  for(let k=0;k<5;k++){
   let a=k*(pi*2/5)+R()*.5
   for(let s=3;s<14;s++)box(Math.round(x+Math.cos(a)*s),Math.round(y+Math.sin(a)*s),2,2,s<8?'#453223':'#2a1e15')
  }
 }
 // Trunk collar baked at ground level + scattered fallen leaves/needles
 for(let oy=-4;oy<=4;oy++)for(let ox=-4;ox<=4;ox++)if(ox*ox+oy*oy<=20)box(x+ox,y+oy,1,1,ox+oy<-2?'#634a35':'#3b2a1d')
 let leafCol=species==='autumn'?['#8f642799','#69461a99']:species==='bare'?['#694a2499','#4a351b99']:['#48663588','#293b2288']
 for(let k=0;k<18;k++){
  let lx=x+Math.round((R()-.5)*56),ly=y+Math.round((R()-.5)*52)
  box(lx,ly,2,1,leafCol[k%2])
 }
 let {spr,shad}=treeSprite(species,variant),sm=ctx.imageSmoothingEnabled
 ctx.imageSmoothingEnabled=false
 ctx.save();ctx.globalAlpha=species==='bare'?.32:.40
 ctx.drawImage(shad,Math.round(x-shad.width/2)+7,Math.round(y-shad.height/2)+9)
 ctx.restore()
 ctx.imageSmoothingEnabled=sm
 treeCanopies.push({x,y,spr,species})
}
function drawTreeCanopies(){
 if(!treeCanopies.length||inBase())return
 let vw=540*view()+90,vh=340*view()+90,sm=c.imageSmoothingEnabled
 let ldt=worldRunning()?clamp(time-lastLeafTick,0,.05):0
 lastLeafTick=time
 c.imageSmoothingEnabled=false
 for(let t of treeCanopies){
  if(Math.abs(t.x-p.x)>vw||Math.abs(t.y-p.y)>vh)continue
  let near=Math.hypot(t.x-p.x,t.y-p.y)<44
  if(near){c.save();c.globalAlpha=.56}
  c.drawImage(t.spr,Math.round(t.x-t.spr.width/2),Math.round(t.y-t.spr.height/2))
  if(near)c.restore()
  // Occasional falling leaf drifting down from canopy branches
  if(ldt>0&&fallingLeaves.length<28&&rnd(1)<ldt*(t.species==='autumn'?.78:t.species==='bare'?.25:t.species==='pine'?.16:.42)){
   let cols=t.species==='autumn'?['#6e5638','#59452c','#483824']:t.species==='bare'?['#54432d','#3e301f']:t.species==='pine'?['#233329','#1b2820']:['#3a4834','#2d3a29','#4a5238']
   let ang=rnd(pi*2),rad=6+rnd(26)
   fallingLeaves.push({
    x:t.x+Math.cos(ang)*rad,y:t.y+Math.sin(ang)*rad,
    z:24+rnd(10),vz:6.5+rnd(4.5),vx:6+rnd(9),vy:3+rnd(6),
    ph:rnd(pi*2),freq:3.2+rnd(2.2),fade:.45,
    col:cols[Math.floor(rnd(cols.length))],pine:t.species==='pine'
   })
  }
 }
 if(fallingLeaves.length){
  c.save()
  for(let i=fallingLeaves.length-1;i>=0;i--){
   let lf=fallingLeaves[i]
   if(ldt>0){
    if(lf.z>0){
     let sway=Math.sin(time*lf.freq+lf.ph)
     lf.x+=(lf.vx+sway*7)*ldt
     lf.y+=(lf.vy+Math.cos(time*lf.freq*.8+lf.ph)*4)*ldt
     lf.z=Math.max(0,lf.z-lf.vz*ldt)
    }else lf.fade-=ldt
   }
   if(lf.fade<=0){fallingLeaves.splice(i,1);continue}
   let groundAlpha=lf.z>0?1:clamp(lf.fade/.45,0,1)
   if(Math.abs(lf.x-p.x)<vw&&Math.abs(lf.y-p.y)<vh){
    // Faint leaf shadow on street/grass + crisp fluttering leaf pixel
    c.globalAlpha=groundAlpha*(lf.z>0?.28:.18)
    box(lf.x+lf.z*.25,lf.y+lf.z*.28,2,1,'#04080d')
    c.globalAlpha=groundAlpha*.92
    let flutter=Math.sin(time*5+lf.ph)
    box(lf.x,lf.y-lf.z*.45,lf.pine?1:(flutter>0?2:1),lf.pine?2:(flutter>0?1:2),lf.col)
   }
  }
  c.restore()
 }
 c.imageSmoothingEnabled=sm
}
function parkBush(x,y,r=15,variant=0){
 let w=r*2+8,h=r*2+8
 let pal=[FOL_PALS.oak,FOL_PALS.box,FOL_PALS.moss,FOL_PALS.autumn][variant%4]
 let spr=propSprite('parkbush|'+r+'|'+(variant%6),w,h,(S,sw,sh)=>{
  let R=seeded(variant*173+r*19),cx=sw/2,cy=sh/2
  // Inner branching woody twigs
  for(let k=0;k<6;k++){
   let a=k*(pi/3)+(R()-.5)*.45
   for(let s=1;s<r*.75;s++)S.set(cx+Math.cos(a)*s,cy+Math.sin(a)*s,s<r*.4?'#2a1e15':'#3e2d1f')
  }
  // Radial irregular organic lobes (never rectangular grid!)
  let clusters=[{x:cx-1,y:cy-1,rx:r*.56,ry:r*.52,tier:1.3,phase:R()*pi*2,lobes:5}]
  let nBoughs=5+(variant%3)
  for(let b=0;b<nBoughs;b++){
   let a=b*(pi*2/nBoughs)+(R()-.5)*.4,distB=r*(.32+R()*.22)
   clusters.push({
    x:cx+Math.cos(a)*distB,y:cy+Math.sin(a)*distB,
    rx:r*(.38+R()*.18),ry:r*(.35+R()*.18),
    tier:.48+R()*.45,phase:R()*pi*2,lobes:4+Math.floor(R()*3)
   })
  }
  renderFoliage(S,clusters,pal,R,{sprigs:10})
  if(variant%5===2){
   for(let b=0;b<5;b++){
    let ba=R()*pi*2,br=R()*(r*.65)
    let bx=Math.round(cx+Math.cos(ba)*br),by=Math.round(cy+Math.sin(ba)*br)
    if(S.get(bx,by)){S.set(bx,by,'#9c3b36');S.set(bx+1,by,'#d96c5b')}
   }
  }
 },true)
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,Math.round(x-spr.width/2),Math.round(y-spr.height/2))
 ctx.imageSmoothingEnabled=sm
}

citySteps.push(()=>{
for(let [x,y] of [[7099,1200],[7142,1311],[7474,893],[7484,1036],[8156,274],[8156,423],[8156,597],[8498,2131],[8524,2242],[8442,748],[8160,1262],[8160,1435],[8160,1610],[10766,501],[5533,2029],[5520,2201],[6952,1740],[6954,1940],[9335,1975],[10252,1215]])planeTree(x,y)
for(let [x,y,v] of [[5654,826,0],[6150,678,0],[6540,344,1],[6970,1253,1],[7600,926,1],[7918,640,1],[7979,1197,1],[8700,985,0],[9090,784,0],[9830,449,0],[10291,760,1],[10780,659,0],[11323,427,1],[11204,1256,1],[10991,1929,0],[9960,1540,0],[8772,1977,0],[7260,1441,0],[6460,1764,0],[5600,1730,0],[6055,2450,0],[7840,2387,0],[9060,2353,0],[11048,2415,0]])car(x,y,v,['#984940','#476977','#bec1ad','#927349','#48505d'][cars.length%5])
bus(6810,576,false,'#967448');bus(8010,1510,true,'#546f83');bus(8550,1937,false,'#983e33');bus(11282,643,true,'#cc9639')
sealedBus(11250,2370,true,'#a85d47')
})

// North precinct. Coordinates in this plan are relative to the north-west corner.
// Two wings share one cross of corridors: the west wing (cells, changing rooms, dining,
// central office) and the east wing (evidence, server and machine rooms, armory, offices).
// Each wing has its own generator and its own lights.
const precinct={x:2820,y:-1920,w:2400,h:1260,name:'Police HQ',kind:7,shape:[[0,0],[2400,0],[2400,1110],[1640,1110],[1640,1260],[840,1260],[840,1110],[0,1110]]}
const park={x:5530,y:-1920,w:1880,h:1310}
function buildPrecinct(){
 const {x:X,y:Y,w,h}=precinct
 blocks.push(precinct)
 Object.assign(precinct,{gens:[],drawers:[],armory:[],evidence:[],power:{w:true,e:true},dark:{w:[],e:[]}})
 const at=(x,y)=>[X+x,Y+y],tile=(x,y,w,h,c,n=23)=>area(...at(x,y),w,h,c,n)
 const named=[]
 function room(name,x,y,ww,hh,col,n=23){tile(x,y,ww,hh,col,n);named.push([name,x+ww/2,y+hh/2])}
 tile(-46,-38,w+92,1190,'#555a60');tile(794,1110,892,188,'#555a60')
 tile(0,0,w,1110,'#3e4951')
 // Corridors: the main east-west hall, the north-south spine, a service corridor in each
 // northern half and a short side corridor in each southern half.
 for(let [x,y,ww,hh] of [[0,500,w,100],[1190,0,100,1110],[0,220,1190,80],[1290,220,1110,80],[560,600,80,510],[1760,600,80,510]])tile(x,y,ww,hh,'#4c5759',32)
 tile(840,1110,800,150,'#494e50')
 for(let k of [507,589]){box(X+10,Y+k,w-20,3,'#bd9e6099');box(X+10,Y+k+4,w-20,1,'#202933')}
 for(let k of [1197,1279]){box(X+k,Y+10,3,1090,'#bd9e6066')}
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
 function prop(x,y,ww,hh,col,name){
 let [u,v]=at(x,y);counter(u,v,ww,hh,col);furnitureRect(u,v,ww,hh)
 if(name){searchable(u,v,ww,hh,name,col);let f=furnitureLoot.at(-1);f.police=true;return f}
 }
 function chair(x,y,col='#343c44',a=0){stampProp(chairSprite(col,'office'),X+x,Y+y,a)}
 // Desks and filing cabinets have drawers: the cell and armory keys hide in three of them.
 function desk(x,y,face='S',variant=null){
 let [u,v]=at(x,y),hz=face==='N'||face==='S',W=hz?78:34,H=hz?34:78
 let vId=variant??Math.floor(wallHash(u,v)*4)
 let woodCol=['#7a5c46','#684e3c','#5d4a3e','#745940'][vId%4]
 furnitureRect(u,v,W,H);searchable(u,v,W,H,'Desk',woodCol)
 let f=furnitureLoot.at(-1);f.police=true;precinct.drawers.push(f)
 drawOriented(u,v,W,H,face,(ox,oy)=>{
  pixPanel(ox,oy,78,34,woodCol,{shadow:true,mat:'wood',seed:ox*7+oy*13})
  box(ox+5,oy+4,40,26,'#22282e')
  if(vId%3===0){
   stampProp(monitorSprite(true,true),ox+23,oy+10)
   stampProp(keyboardSprite(20),ox+25,oy+25)
  }else if(vId%3===1){
   stampProp(monitorSprite(false,false),ox+16,oy+10)
   stampProp(keyboardSprite(16),ox+17,oy+24)
   pixPanel(ox+32,oy+7,11,14,'#d9cfb4',{shadow:false,mat:'stone',light:.2,dark:-.22,line:-.65})
   box(ox+34,oy+10,7,1,'#7d3832');box(ox+34,oy+13,6,1,'#4d545a')
  }else{
   pixPanel(ox+11,oy+5,20,9,'#262c32',{shadow:false,mat:'metal'});box(ox+13,oy+6,16,6,'#285258');box(ox+14,oy+7,10,1,'#84e6cf')
   pixPanel(ox+11,oy+15,20,10,'#3b4248',{shadow:false,mat:'metal'});box(ox+13,oy+17,16,5,'#1d2228')
   dot(ox+38,oy+9,4,'#181c20');dot(ox+38,oy+9,2.8,'#c89c46')
  }
  pixPanel(ox+51,oy+5,18,22,'#cfc5ad',{shadow:false,mat:'stone',light:.22,dark:-.24,line:-.65})
  box(ox+52,oy+4,8,2,vId%2?'#c99c52':'#4e7a94')
  for(let i=0;i<4;i++)box(ox+54,oy+9+i*4,12,1,'#5e6264')
  dot(ox+72,oy+25,3.5,'#181c20');dot(ox+72,oy+25,2.5,vId%2?'#dad4c2':'#4c6c78');dot(ox+72,oy+25,1.5,'#452c1e')
 })
 let chCol=['#343c44','#3b4652','#463c38','#2e3c42'][vId%4]
 let [cx,cy,ca]=face==='S'?[x+39,y+44,0]:face==='N'?[x+39,y-10,pi]:face==='E'?[x+44,y+39,-pi/2]:[x-10,y+39,pi/2]
 chair(cx,cy,chCol,ca)
 }
 function cabinet(x,y,dirOrV=false,tone='#5d6870'){
 let vertical=typeof dirOrV==='string'?(dirOrV==='E'||dirOrV==='W'):!!dirOrV
 let ww=vertical?26:58,hh=vertical?58:26,[u,v]=at(x,y)
 drawFilingCabinet(u,v,dirOrV,tone);furnitureRect(u,v,ww,hh)
 searchable(u,v,ww,hh,'Filing cabinet',tone);let f=furnitureLoot.at(-1);f.police=true;precinct.drawers.push(f)
 }
 function locker(x,y,n=4,face='S',tone='#536875'){
 let [u,v]=at(x,y),hz=face==='N'||face==='S',W=hz?n*22:29,H=hz?29:n*22
 drawLockerRow(u,v,n,22,29,tone,face);furnitureRect(u,v,W,H)
 searchable(u,v,W,H,'Lockers',tone);furnitureLoot.at(-1).police=true
 }
 function seat(x,y,n=3,face='S',col='#445869'){
 let [u,v]=at(x,y),hz=face==='N'||face==='S',W=hz?27*n:23,H=hz?23:27*n
 furnitureRect(u,v,W,H)
 drawOriented(u,v,W,H,face,(ox,oy)=>{
  pixPanel(ox,oy+8,27*n,6,'#2b3238',{shadow:true,mat:'metal',seed:x+y})
  for(let j=0;j<n;j++){
   let sx=ox+27*j+1
   pixPanel(sx,oy,25,22,col,{shadow:true,cut:1,mat:'fabric',seed:sx+oy})
   box(sx+2,oy+2,21,4,shadeHex(col,.22));box(sx+2,oy+6,21,1,shadeHex(col,-.38))
   box(sx,oy+4,2,14,'#1a2026');box(sx+23,oy+4,2,14,'#1a2026')
  }
 })
 }
 function table(x,y,ww,hh,col='#674b38',clutter=1){
 let [u,v]=at(x,y),chCol=clutter===2?'#444e56':'#343c44'
 if(ww>=hh){
  for(let k=18;k<ww-14;k+=34){chair(x+k,y-9,chCol,pi);chair(x+k,y+hh+9,chCol,0)}
  if(ww>=100){chair(x-10,y+hh/2,chCol,pi/2);chair(x+ww+10,y+hh/2,chCol,-pi/2)}
 }else{
  for(let k=18;k<hh-14;k+=34){chair(x-9,y+k,chCol,pi/2);chair(x+ww+9,y+k,chCol,-pi/2)}
 }
 pixPanel(u,v,ww,hh,col,{shadow:true,cut:1,mat:'wood',seed:x*11+y});furnitureRect(u,v,ww,hh)
 if(clutter===1&&ww>=90){
  for(let k=0;k<Math.floor(ww/52);k++){
   let tx=u+16+k*46,ty=v+8+(k%2)*(hh-26)
   pixPanel(tx,ty,20,14,'#4e5d66',{shadow:false,cut:1,mat:'metal',seed:tx+ty})
   dot(tx+7,ty+7,4,'#d2ccb8');box(tx+13,ty+4,4,6,'#8a523c')
  }
 }else if(clutter===2&&ww>=70){
  for(let k=0;k<Math.floor(ww/68);k++){
   let fx=u+20+k*58,fy=v+Math.floor(hh/2)-6
   pixPanel(fx,fy,16,12,'#cfc5a6',{shadow:false,mat:'stone',light:.2,dark:-.2,line:-.65})
   box(fx+3,fy+3,10,1,'#7d362c');box(fx+3,fy+6,8,1,'#4a5258')
   dot(fx+22,fy+5,3,'#181c20');dot(fx+22,fy+5,2,'#ded8c6');dot(fx+22,fy+5,1,'#452c1e')
  }
 }
 }
 function benchWood(x,y,ww,hh){
 let [u,v]=at(x,y);furnitureRect(u,v,ww,hh)
 pixPanel(u,v,ww,hh,'#7b593c',{shadow:true,cut:1,mat:'wood',seed:u+v})
 if(ww>=hh){for(let k=4;k<hh-3;k+=5)box(u+2,v+k,ww-4,1,'#3a271a');for(let sx of [u+6,u+ww-10])box(sx,v+2,4,hh-4,'#22282d')}
 else{for(let k=4;k<ww-3;k+=5)box(u+k,v+2,1,hh-4,'#3a271a');for(let sy of [v+6,v+hh-10])box(u+2,sy,ww-4,4,'#22282d')}
 }
 function couch(x,y,ww,hh,face='S',col='#465664'){
 let [u,v]=at(x,y),hz=face==='N'||face==='S',W=hz?ww:hh,H=hz?hh:ww
 furnitureRect(u,v,W,H)
 drawOriented(u,v,W,H,face,(ox,oy)=>{
  let arm=shadeHex(col,-.14),back=shadeHex(col,-.08)
  pixPanel(ox,oy,ww,hh,col,{shadow:true,cut:1,mat:'fabric',seed:u+v})
  pixPanel(ox+2,oy+1,ww-4,8,back,{shadow:false,cut:1,mat:'fabric'})
  pixPanel(ox,oy+2,7,hh-3,arm,{shadow:false,cut:1,mat:'fabric'});pixPanel(ox+ww-7,oy+2,7,hh-3,arm,{shadow:false,cut:1,mat:'fabric'})
  let cw=Math.floor((ww-14)/3)
  for(let k=0;k<3;k++)pixPanel(ox+7+k*cw,oy+9,k===2?ww-14-cw*2:cw,hh-10,col,{shadow:false,cut:1,mat:'fabric',seed:u+k*13})
 })
 }
 function printer(x,y){
 let [u,v]=at(x,y);furnitureRect(u,v,32,28);searchable(u,v,32,28,'Copier','#9da4a4');furnitureLoot.at(-1).police=true
 pixPanel(u,v,32,28,'#9ba2a2',{shadow:true,cut:1,mat:'enamel',seed:u+v})
 box(u+4,v+3,24,10,'#22282e');box(u+6,v+5,18,6,'#525d64')
 box(u+20,v+15,9,8,'#1b2126');box(u+21,v+16,7,3,'#6cf0b0')
 box(u+4,v+16,13,9,'#d4ceb8');box(u+6,v+18,9,1,'#566066')
 }
 function evidenceBoard(x,y,ww,hh){
 let [u,v]=at(x,y);furnitureRect(u,v,ww,hh);pixPanel(u,v,ww,hh,'#634832',{shadow:true,mat:'wood',seed:u+v})
 pixPanel(u+3,v+3,ww-6,hh-6,'#8b6f4e',{shadow:false,mat:'stone',seed:u+11})
 for(let k=0;k<4;k++){let px=u+8+k*Math.floor((ww-24)/3),py=v+6+(k%2)*Math.max(4,hh-22);box(px,py,11,11,'#cfc5ad');box(px+2,py+2,7,5,'#3d4e5a');dot(px+5,py+1,1.6,'#d94238')}
 stroke(u+14,v+8,u+ww-18,v+hh-10,.9,'#c83c32');stroke(u+34,v+hh-12,u+ww-26,v+9,.9,'#c83c32')
 }
 function rug(x,y,ww,hh,col='#2c3944'){
 let [u,v]=at(x,y);pixPanel(u,v,ww,hh,col,{shadow:false,cut:1,mat:'fabric',seed:u+v});box(u+4,v+4,ww-8,hh-8,shadeHex(col,.12))
 }
 function shelf(x,y,ww,hh,name='Shelf'){
 let [u,v]=at(x,y);pixPanel(u,v,ww,hh,'#545c54',{shadow:true,mat:'metal',seed:x+y});furnitureRect(u,v,ww,hh)
 searchable(u,v,ww,hh,name,'#5a5f55');let f=furnitureLoot.at(-1);f.police=true
 box(u+3,v+3,ww-6,hh-6,'#181e1c')
 let cols=['#8f7b58','#647a84','#9e9274','#5b6b58','#84594c']
 if(ww>hh){
  for(let k=4;k<ww-10;k+=12){let bc=cols[(k/12|0)%cols.length];pixPanel(u+k,v+4,10,hh-8,bc,{shadow:false,mat:'stone',light:.22,dark:-.28,line:-.65})}
 }else{
  for(let k=4;k<hh-10;k+=12){let bc=cols[(k/12|0)%cols.length];pixPanel(u+4,v+k,ww-8,10,bc,{shadow:false,mat:'stone',light:.22,dark:-.28,line:-.65})}
 }
 return f
 }
 function generator(x,y,side){
 let [u,v]=at(x,y)
 drawGeneratorProp(u,v,54,40)
 furnitureRect(u,v,54,40);searchable(u,v,54,40,'Generator','#6b7a3a')
 let f=furnitureLoot.at(-1);f.kind='generator';f.side=side;precinct.gens.push(f)
 }
 function stencil(x,y,s){label(s,X+x,Y+y,13,'#dde4d57a','center')}
 function potted(x,y,wilted=false){let [u,v]=at(x,y);furnitureRect(u-9,v-9,18,18);plant(u,v,wilted)}
 function board(x,y,ww,face='S'){
 let [u,v]=at(x,y)
 drawOriented(u,v,ww,7,face,(ox,oy)=>{
  pixPanel(ox,oy,ww,7,'#b5bec2',{shadow:true,mat:'metal',seed:x+y})
  box(ox+2,oy+1,ww-4,4,'#e4e8e5')
  for(let k=6;k<ww-10;k+=16)box(ox+k,oy+2,10,2,['#3a5aa8','#a83a3a','#2e2e2e','#467a52'][k%4])
 })
 }
 function cooler(x,y){let [u,v]=at(x,y);furnitureRect(u,v,24,24);stampProp(coolerSprite(),u+12,v+12)}
 function fridge(x,y,face='S',tone='#9aa4a4'){
 let [u,v]=at(x,y),hz=face==='N'||face==='S',W=hz?44:56,H=hz?56:44
 drawOriented(u,v,W,H,face,(ox,oy)=>drawFridge(ox,oy,44,56,tone))
 furnitureRect(u,v,W,H);searchable(u,v,W,H,'Fridge',tone);furnitureLoot.at(-1).police=true
 }
 function vendingMachine(x,y,face='S',col='#7a2e2e'){
 let [u,v]=at(x,y),hz=face==='N'||face==='S',W=hz?44:64,H=hz?64:44
 drawOriented(u,v,W,H,face,(ox,oy)=>drawVendingProp(ox,oy,44,64,col))
 furnitureRect(u,v,W,H);searchable(u,v,W,H,'Vending machine',col);furnitureLoot.at(-1).police=true
 }
 // ---- West wing, north: two holding cells and the staff rooms ----
 for(let j=0;j<2;j++){
 let x=j*150
 room('Cell C0'+(j+1),x,0,150,220,j%2?'#3a4045':'#42474a',15)
 H(x,220,150,[75],false,true)
 // Steel cell bunk with mattress, pillow & folded wool blanket
 pixPanel(X+x+16,Y+20,38,105,'#5a6468',{shadow:true,mat:'metal',seed:x+20});furnitureRect(X+x+16,Y+20,38,105)
 pixPanel(X+x+18,Y+23,34,98,'#808b8d',{shadow:false,cut:1,mat:'fabric',seed:x+23})
 pixPanel(X+x+21,Y+25,28,19,'#bab5a8',{shadow:false,cut:1,mat:'fabric',light:.26,dark:-.26,line:-.65})
 pixPanel(X+x+19,Y+56,32,62,'#46515c',{shadow:false,cut:1,mat:'fabric',seed:x+56})
 for(let i=0;i<4;i++)box(X+x+21,Y+68+11*i,28,1,'#262e38')
 // Stainless prison toilet
 furnitureRect(X+x+103,Y+19,27,28);stampProp(toiletSprite(),X+x+116,Y+33,pi/2)
 for(let [i,[u,v]] of [[17,151],[102,83],[62,18]].entries()){
 let [a,b]=at(x+u,v)
 furnitureRect(a,b,30,30);cargoCrate(a,b,30,30,'#667350');searchable(a,b,30,30,'Box','#667350')
 furnitureLoot.at(-1).cache=i+1
 }
 stencil(x+83,181,'C0'+(j+1))
 }
 room('Monitor room',300,0,180,220,'#2f3c46');room('Visitors',480,0,220,220,'#3d4349')
 room("Women's changing",700,0,160,220,'#41484c',15);room("Men's changing",860,0,170,220,'#41484c',15)
 room('Equipment storage',1030,0,160,220,'#3a3f3a',11)
 for(let x of [150,300,480,700,860,1030])V(x,0,220)
 H(300,220,890,[90,290,480,645,810])
 desk(312,18,'S',0);desk(392,18,'S',2);box(X+312,Y+12,158,4,'#6ea5b5')
 for(let k=0;k<4;k++){box(X+316+k*38,Y+60,32,22,'#111a22');box(X+319+k*38,Y+63,26,15,k%2?'#2c5a66':'#3a6a5a')}
 shelf(314,132,72,24,'Tape shelf');cooler(448,18)
 // Visitors: opposite benches + magazine table + reinforced glass booth counter
 seat(496,18,3,'S','#445869');seat(600,18,3,'S','#3c4e5c');table(552,110,76,30,'#5d4b3c',2);cooler(664,18)
 prop(496,174,80,22,'#625444','Visitors counter');box(X+496,Y+170,80,4,'#5e9bb499');chair(536,162,'#343c44',0)
 // Men's & Women's changing rooms: dual opposing lockers + central slatted changing bench + side vanity
 locker(712,18,6,'S','#536875');benchWood(734,114,96,18);locker(712,174,3,'N','#4d626e');prop(832,68,20,70,'#98a2a2','Vanity counter')
 locker(872,18,7,'S','#495e6b');benchWood(900,114,104,18);locker(934,174,4,'N','#495e6b');prop(868,68,20,70,'#98a2a2','Vanity counter')
 // Equipment storage: generator + tactical racks + gear crates
 generator(1046,24,'w');shelf(1132,20,46,110,'Equipment shelf');shelf(1046,112,26,76,'Tactical gear')
 {let [cu,cv]=at(1148,154);furnitureRect(cu,cv,30,30);cargoCrate(cu,cv,30,30,'#5b684a');searchable(cu,cv,30,30,'Equipment crate','#5b684a');furnitureLoot.at(-1).police=true}
 // West wing, second row: detention, interrogation, toilets and the locker hall.
 room('Detention centre',0,300,480,200,'#3b4350');room('Interrogation',480,300,220,200,'#33373d',11)
 room('Toilets',700,300,200,200,'#5a6266',11);room('Locker hall',900,300,290,200,'#3e4a52')
 H(0,300,1190,[240,590,1045]);H(0,500,1190,[240,800,1045])
 for(let x of [480,700,900])V(x,300,200)
 // Detention intake: desks, north-facing waiting benches & lockers, mugshot wall
 desk(24,318,'S',1);desk(378,318,'S',0);locker(24,454,4,'N');seat(130,458,3,'N','#3d4f5c');stencil(240,470,'DETENTION')
 prop(118,316,90,24,'#5d656a','Intake counter');register(X+163,Y+328)
 table(550,382,76,40,'#4b4038',2);box(X+492,Y+312,8,70,'#0d1418');box(X+493,Y+314,6,66,'#5a7a86');board(552,306,96,'S')
 for(let k=0;k<3;k++){furnitureRect(X+715+k*60,Y+314,30,30);stampProp(toiletSprite(),X+730+k*60,Y+329,pi/2)}
 for(let k=0;k<3;k++)box(X+748+k*60,Y+310,3,52,'#2a3036')
 locker(910,315,4,'S');locker(1092,315,4,'S');seat(992,458,3,'N','#445869');benchWood(988,378,108,18);cooler(1152,456)
 // West wing, south: dining, kitchen, document storage and the central office.
 room('Dining',0,600,560,300,'#4a4a44');room('Kitchen',0,900,300,210,'#5b6062',11)
 room('Document storage',300,900,260,210,'#3e4049');room('Central office',640,600,550,510,'#334552')
 H(0,600,560,[280]);H(640,600,550,[275])
 V(560,600,510,[150,405]);V(640,600,510,[250,420])
 H(0,900,560,[150]);V(300,900,210)
 for(let x of [40,360])for(let y of [680,795])table(x,y,130,46,['#5e4a39','#695240'][(x+y)%2],1)
 prop(16,1060,268,34,'#7a7f80','Kitchen counter')
 for(let k=0;k<3;k++){let bx=X+60+k*40,by=Y+1077;dot(bx,by,8,'#15191d');dot(bx,by,6.5,'#2c3136');dot(bx,by,4,'#14181c');box(bx-7,by,14,1,'#565d64');box(bx,by-7,1,14,'#565d64')}
 prop(120,978,86,32,'#828a8c','Prep island');fridge(16,920,'E')
 cabinet(318,1066,'N');cabinet(388,1066,'N');cabinet(458,1066,'N');cabinet(316,920,'E')
 shelf(378,940,28,96,'Archive rack');shelf(446,940,28,96,'Archive rack');stencil(430,990,'DOCUMENTS')
 // Central office: perimeter oriented desks + central bullpen island + case board + printer
 desk(670,640,'S',0);desk(760,640,'S',1);desk(990,640,'S',2);desk(1090,640,'S',0)
 desk(670,1046,'N',2);desk(760,1046,'N',1);desk(1100,1046,'N',0)
 rug(810,775,210,165,'#2c3b46')
 desk(825,795,'N',0);desk(920,795,'N',1);desk(825,840,'S',2);desk(920,840,'S',0)
 evidenceBoard(860,920,110,44);printer(656,790)
 cabinet(1150,740,'W');cabinet(1150,940,'W');stencil(915,880,'CENTRAL  OFFICE')
 // ---- East wing, north: evidence, server, machine room and the repository ----
 room('Evidence',1290,0,350,220,'#3e4049');room('Server room',1640,0,200,220,'#23303a',11)
 room('Machine room',1840,0,200,220,'#3a3f3a',11);room('Repository',2040,0,360,220,'#3e4049')
 for(let x of [1640,1840,2040])V(x,0,220)
 H(1290,220,1110,[175,450,650,930])
 prop(1302,16,326,34,'#5b5348');prop(1302,58,34,130,'#5b5348')
 shelf(1584,66,40,110,'Evidence rack');{let [cu,cv]=at(1354,158);furnitureRect(cu,cv,34,34);cargoCrate(cu,cv,34,34,'#755f44');searchable(cu,cv,34,34,'Evidence crate','#755f44');furnitureLoot.at(-1).police=true}
 for(let k=0;k<6;k++)box(X+1310+k*52,Y+8,40,6,'#2a2620')
 stencil(1500,150,'EVIDENCE')
 // Cash stacks and bricks lie out on the evidence counters; positions for stockCells.
 precinct.evidence=[[1372,40],[1432,38],[1492,42],[1552,40],[1610,38],[1318,100],[1320,142],[1318,180]].map(([x,y])=>({x:X+x,y:Y+y}))
 for(let k=0;k<4;k++){let [u,v]=at(1655+k*44,16);drawServerRack(u,v,38,66);furnitureRect(u,v,38,66)}
 for(let k=0;k<2;k++){let [u,v]=at(1755+k*38,118);drawServerRack(u,v,32,58);furnitureRect(u,v,32,58)}
 generator(1858,24,'e');prop(1962,22,62,62,'#5d5a52');dot(X+1993,Y+53,22,'#3a3832');dot(X+1993,Y+53,15,'#77705f')
 for(let j=0;j<2;j++){let [du,dv]=at(1866+j*26,158);furnitureRect(du-10,dv-10,20,20);stampProp(drumSprite(['#8a4c32','#4c626d'][j]),du,dv)}
 shelf(2058,16,150,30,'Archive shelf');shelf(2236,16,150,30,'Archive shelf');shelf(2140,86,130,28,'Case archive')
 cabinet(2358,70,'W');cabinet(2358,140,'W')
 // East wing, second row: conference and the east office.
 room('Conference',1290,300,610,200,'#334552');room('East office',1900,300,500,200,'#334552')
 H(1290,300,1110,[300,860]);H(1290,500,1110,[150,860]);V(1900,300,200)
 rug(1490,348,320,104,'#2b3843')
 table(1520,370,260,60,'#634632',2);box(X+1302,Y+312,6,150,'#c9cfd0')
 desk(1340,446,'N',1);prop(1826,356,30,86,'#5b4636','Credenza')
 desk(1920,318,'S',0);desk(2010,318,'S',2);desk(2230,318,'S',1);desk(2310,318,'S',0)
 desk(1920,448,'N',1);desk(2310,448,'N',2);printer(2030,448)
 // East wing, south: the locked armory, records, meeting room, investigations and a break room.
 room('Armory',1290,600,270,250,'#3a3d40',11);room('Records',1560,600,200,250,'#3e4049')
 room('Meeting',1290,850,470,260,'#334552');room('Investigations',1840,600,560,250,'#3e4049');room('Break room',1840,850,560,260,'#4a4a44')
 H(1290,600,270,[135],false,true);H(1560,600,200,[100]);H(1840,600,560,[280])
 V(1560,600,250);V(1760,600,510,[380]);V(1840,600,510,[125,380]);V(1290,600,510,[380])
 H(1290,850,470);H(1840,850,560)
 for(let [i,[x,y,ww,hh]] of [[1302,640,34,150],[1330,808,110,30],[1514,640,34,150]].entries()){
 let [u,v]=at(x,y);furnitureRect(u,v,ww,hh);pixPanel(u,v,ww,hh,'#4a5943',{shadow:true,mat:'metal',seed:u+v});searchable(u,v,ww,hh,'Gun locker','#4d5a44')
 let f=furnitureLoot.at(-1);f.cache=4+i;precinct.armory.push(f)
 // Heavy olive tactical weapon rack bays with rifle slots & brass lock clasps
 box(u+4,v+4,ww-8,hh-8,'#171e18')
 if(ww>hh){
  for(let k=8;k<ww-10;k+=14){box(u+k,v+5,4,hh-10,'#303a2d');box(u+k+5,v+6,5,hh-12,'#262c30');box(u+k+6,v+7,2,hh-14,'#60686e')}
  box(u+Math.floor(ww/2)-4,v+hh-5,8,4,'#c9a246')
 }else{
  for(let k=8;k<hh-10;k+=14){box(u+5,v+k,ww-10,4,'#303a2d');box(u+6,v+k+5,ww-12,5,'#262c30');box(u+7,v+k+6,ww-14,2,'#60686e')}
  box(u+ww-5,v+Math.floor(hh/2)-4,4,8,'#c9a246')
 }
 }
 // Armory gunsmith bench & ammo crate
 prop(1388,700,72,30,'#4f544a','Cleaning bench')
 {let [cu,cv]=at(1466,804);furnitureRect(cu,cv,34,34);cargoCrate(cu,cv,34,34,'#535e40');searchable(cu,cv,34,34,'Ammo crate','#535e40');furnitureLoot.at(-1).police=true}
 stencil(1425,760,'ARMORY')
 cabinet(1568,650,'E');cabinet(1720,650,'W');cabinet(1585,808,'N');cabinet(1675,808,'N');table(1622,718,64,36,'#534c44',2)
 rug(1395,868,250,96,'#2c3944');table(1420,884,200,45,'#644a38',2)
 board(1420,1090,140,'N');prop(1655,1054,84,32,'#634b3b','Credenza')
 desk(1860,620,'S',0);desk(1950,620,'S',2);desk(2230,620,'S',1);desk(2316,620,'S',0)
 evidenceBoard(2020,730,140,48);cabinet(2195,796,'N');box(X+2000,Y+836,160,8,'#a9b3ac')
 // Break room: north-facing couch & coffee table, dining table, kitchenette & dual vending
 seat(1870,1068,4,'N','#465664');couch(1860,866,112,32,'S','#4e3a32');table(1880,916,56,22,'#5d4736',0)
 table(2050,948,110,50,'#5e4a39',1);vendingMachine(2340,874,'W','#7a2e2e');vendingMachine(2340,956,'W','#2e5c78')
  // Extra furnishing, kept against the walls and out of every doorway.
 cabinet(440,126,'W');potted(320,200);potted(462,40)
 potted(498,200);potted(684,200);board(560,10,80,'S')
 seat(300,458,3,'N','#3d4f5c');cabinet(438,420,'W')
 cabinet(662,420,'W')
 for(let k=0;k<2;k++){prop(714+k*24,462,20,26,'#9aa0a0');dot(X+724+k*24,Y+470,5,'#1e262b');dot(X+724+k*24,Y+470,4,'#cad4d6');box(X+723+k*24,Y+464,2,5,'#7a868c')}
 vendingMachine(436,614,'S','#7a2e2e');vendingMachine(488,614,'S','#2e5c78');prop(16,620,30,90,'#7a7f80','Serving counter');cooler(16,840)
 prop(200,914,84,30,'#7a7f80','Kitchen cabinet')
 cabinet(660,740,'E');potted(668,700);potted(1168,1086);cooler(870,616);board(780,604,110,'S');board(1100,1096,70,'N')
 cabinet(2060,150,'N');potted(2380,200,true)
 potted(1310,320);potted(1310,480);potted(1880,320);board(1600,304,140,'S')
 cabinet(2358,330,'W');cooler(2050,470);potted(2380,480)
 cabinet(1302,1050,'N');potted(1740,1090)
 cabinet(2358,700,'W');potted(2380,830,true)
 fridge(2284,874,'S','#9aa4a4');prop(2190,1062,100,32,'#7a7f80','Kitchen counter');potted(1816,1082)
 potted(862,1132);potted(1618,1132)
 // ---- Spine, main hall and the public lobby ----
 V(1190,0,500,[260]);V(1290,0,500,[260]);V(1190,600,510,[250])
 H(840,1110,350,[175]);H(1290,1110,350,[175])
 H(0,0,w,[1240],true);V(0,0,1110,[550],true);V(w,0,1110,[550],true)
 H(0,1110,840,[],true);H(1640,1110,760,[],true);V(840,1110,150,[],true);V(1640,1110,150,[],true);H(840,1260,800,[400],true)
 seat(870,1222,3,'N','#3d4c58');seat(1530,1222,3,'N','#3d4c58')
 seat(860,1136,2,'E','#445869');seat(1594,1136,2,'W','#445869')
 prop(1190,1122,100,26,'#59493b','Reception desk');box(X+1194,Y+1147,92,4,'#5e9bb488');register(X+1240,Y+1134)
 for(let r of [44,38,22]){ctx.beginPath();ctx.arc(X+1240,Y+1180,r,0,pi*2);ctx.lineWidth=3;ctx.strokeStyle='#bba76b77';ctx.stroke()}
 poly(Array.from({length:12},(_,i)=>at(1240+Math.sin(i*pi/6)*(i%2?16:32),1180+Math.cos(i*pi/6)*(i%2?16:32))),'#aa935a99')
 stencil(1240,1240,'BLACKWATER  /  POLICE')
 // Lights. Each wing runs from its own generator; the lobby is on the street supply.
 for(let [x,y,r] of [[75,110,95],[225,110,95],[390,120,120],[590,120,125],[780,120,110],[945,120,110],[1110,150,110],[240,400,150],[590,400,120],[800,400,120],[1045,400,140],[280,750,170],[150,1000,130],[430,1000,130],[915,760,170],[915,990,170],[150,260,120],[600,260,120],[1000,260,120],[150,550,140],[500,550,140],[850,550,140],[600,860,120],[1240,130,120],[1240,550,140],[1240,850,140],[1465,110,140],[1740,120,110],[1940,150,110],[2220,110,150],[1595,400,160],[2150,400,160],[1425,725,130],[1660,725,120],[1525,1010,160],[2120,725,160],[2120,990,160],[1450,260,120],[1900,260,120],[2300,260,120],[1600,550,140],[1950,550,140],[2300,550,140],[1800,860,120]]){
 lamp(X+x,Y+y,x>=1465&&x<1480&&y<200?'#f1d8aa':'#bad7da',r);lights.at(-1).precinctSide=x<1240?'w':x>1240?'e':y<550?'w':'e'
 }
 lamp(X+1240,Y+1180,'#f1d8aa',150)
 // The dark each wing falls into when its generator is off reaches into the walls so no seam shows.
 precinct.dark.w.push({x:X-6,y:Y-6,w:1246,h:1122,precinctRoom:true})
 precinct.dark.e.push({x:X+1240,y:Y-6,w:1166,h:1122,precinctRoom:true})
 precinct.rooms=named.map(([name,x,y])=>({x:X+x,y:Y+y,name}))
 // Corridor and room spots where reinforcements stumble in.
 precinct.sites=[[80,550],[420,550],[820,550],[1100,550],[1380,550],[1700,550],[2000,550],[2320,550],[420,260],[900,260],[1500,260],[1950,260],[2320,260],[1240,120],[1240,380],[1240,800],[1240,1020],[600,700],[600,1050],[1800,700],[1800,1050],[280,830],[915,860],[1045,410],[1595,450],[2150,420],[2120,740],[2120,1000],[1525,1060],[240,420]]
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
 // Lootable trash bins by precinct front entrance and courtyard corners.
 placeTrashBin(X+795,Y+1295,0);placeTrashBin(X+1685,Y+1295,0);placeTrashBin(X-28,Y+520,pi/2);placeTrashBin(X+w+28,Y+520,-pi/2)
 for(let x of [1136,1344]){box(X+x-44,Y+1272,88,23,'#111e36');label('POLICE',X+x,Y+1290,18,'#d1e7f3','center','Impact')}
 collectBuildingCaseSpots(precinct,[[0,0,305,225],[1285,595,280,260],[700,300,200,200]])
}
citySteps.push(()=>buildPrecinct())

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
 box(u-38,v-9,81,25,'#05091172')
 for(let k=-10;k<=10;k+=5){pixPanel(u-40,v+k,80,4,k===-10?'#4b3b2f':'#7d583c',{shadow:false,mat:'wood',seed:u+k})}
 for(let k of [-33,29]){pixPanel(u+k,v-12,5,25,'#2a3238',{shadow:false,mat:'metal'})}
 placeTrashBin(u+(i<900?-58:58),v,i<900?pi/2:-pi/2)
 }
 placeTrashBin(cx-195,cy-35,pi/2);placeTrashBin(cx+195,cy+35,-pi/2)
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
 planeTree(tx,ty,true)
 }
 // Organic park shrubs, brambles & low undergrowth tucked around lawn clearings
 let bushes=[]
 for(let i=0;i<180&&bushes.length<55;i++){
  let u=28+rnd(w-56),v=28+rnd(h-56)
  if(Math.hypot(u-900,v-660)<205||trees.some(([a,b])=>Math.hypot(u-a,v-b)<42)||bushes.some(([a,b])=>Math.hypot(u-a,v-b)<24))continue
  if(paths.some(path=>path.slice(1).some(([c,d],j)=>{
  let [a,b]=path[j],s=clamp(((u-a)*(c-a)+(v-b)*(d-b))/((c-a)**2+(d-b)**2),0,1)
  return Math.hypot(u-a-(c-a)*s,v-b-(d-b)*s)<56
  })))continue
  if(walls.some(q=>x+u>q.x-28&&x+u<q.x+q.w+28&&y+v>q.y-28&&y+v<q.y+q.h+28))continue
  bushes.push([u,v])
  parkBush(x+u,y+v,9+Math.floor(rnd(7)),i)
 }
}
citySteps.push(()=>{
memorialPark()
for(let [i,q] of cars.filter(v=>!v.police&&v.y>150).entries())if(i%9===3)Object.assign(q,{police:true,model:0,color:'#1a2c42',beacon:i%18===3})
})
// The two riverbanks share the same road junctions as the older city.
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
 box(u+3,ridge+31,25,18,'#48515b')
 if(u%3===0&&u>=EAST_GRID_X){box(u+4,ridge+51,22,4,'#38424d');roofGlows.push({x:u+4,y:ridge+51,dormer:true})}
 else box(u+4,ridge+51,22,4,u%3?'#778896':'#fbd391')
 box(u+13,ridge+50,3,6,'#222a35')
 }
 for(let u=x+30;u<x+w-25;u+=119){
 box(u+4,y+49,21,17,'#0b101c66');box(u,y+43,19,18,'#84675c');box(u+2,y+46,15,12,'#252632')
 }
 box(x,ridge-4,w,9,'#151c27');box(x,ridge-3,w,3,'#8d8882')
 ctx.restore();poly(outline,null,'#101521',8);poly(outline,null,'#636571',2)
}
function northBlocks(){
 // Short terraces face the roads. Recessed courtyards and service lanes separate them.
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
 terrace(8996,-1934,268,330,2)
 store(9000,-1425,231,193,'Tailor','#c78288',2)
 terrace(7681,-1010,391,205,3)
 terrace(7680,-765,264,206,1)
 store(7995,-764,160,181,'Kiosk','#96c0ca',1)
 terrace(8463,-1012,263,395,2)
 terrace(8860,-555,400,202,0)
 terrace(922,-330,261,208,0)
 terrace(1240,-332,181,175,1)
 terrace(1664,-337,281,202,2)
 terrace(8010,-319,146,188,0)
 terrace(8465,-321,220,180,1)
 terrace(8890,-284,346,149,3)
 // Narrow rear street above the park and precinct.
 for(let [a,b,heights] of [[835,2020,[180,228,152,244,171]],[2320,3930,[241,189,226,145,203,165]],[4260,5770,[202,258,216,147,177,231]],[6150,8200,[184,231,150,221,169,243,159,235]],[8408,9278,[189,225,247]]]){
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
citySteps.push(()=>{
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
frontage(false,-2492,-1455,739,[812,798,829,768],1)
frontage(false,-1295,-535,739,[776,816,795],1)
sealedBus(866,-452,true,'#977251');blockade(815,-1435,true,4);blockade(1550,-2075,true,3);blockade(9120,-2085,true,3)
})
// Blackwater Savings, laid out after the bank's ground-floor plan. A random generator
// powers it; an electric security door guards the vault hall (the old gym corner). The
// vault needs a 4-digit code from a sticky note hidden in one cabinet, and the thumb
// of the bank official.
const bank={x:9428,y:-1440,w:1400,h:1000,name:'Blackwater Savings',kind:7,power:true,dark:[],gates:[],vault:null,cabs:[],gens:[],loot:[],code:'0000',
 sites:[[150,150],[394,220],[630,100],[100,450],[100,650],[290,470],[433,470],[350,860],[1100,300],[1290,100],[760,450],[593,910]]}
