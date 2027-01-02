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
     S.set(Math.round(x+ox),Math.round(y+oy),d<w-.5&&(s+ox*7+oy*3)%9===0?'#291f18':col)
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
 // Roots emerge from the grate and follow the broken paving.
 for(let k=0;k<4;k++){
  const a=k*1.57+R(),len=18+R()*16
  for(let j=9;j<len;j++){
   const u=x+j*Math.cos(a)+Math.sin(j*.45),v=y+j*Math.sin(a)
   box(u,v,2,2,'#171910bb')
   if(j<len*.82)box(u,v,1,1,'#635039')
  }
  const u=x+Math.cos(a)*len,v=y+Math.sin(a)*len
  groundTuft(u,v,k)
  for(let j=0;j<12;j++){
   const ax=u+(R()-.5)*30,ay=v+(R()-.5)*19
   box(ax,ay+1,3,1,'#111a1799');box(ax,ay,2,1,j%3?'#785931aa':'#ad853dbb')
  }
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
 const wind=p.weather?.rain||0,gust=Math.sin(time*.85)*.55+.85
 c.imageSmoothingEnabled=false
 for(let t of treeCanopies){
  if(Math.abs(t.x-p.x)>vw||Math.abs(t.y-p.y)>vh)continue
  let near=Math.hypot(t.x-p.x,t.y-p.y)<44
  if(near){c.save();c.globalAlpha=.56}
  c.drawImage(t.spr,Math.round(t.x-t.spr.width/2+(.8+wind*2)*gust*Math.sin(time*1.8+t.x*.013+t.y*.019)),Math.round(t.y-t.spr.height/2))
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
     lf.x+=(lf.vx+sway*7+wind*gust*26)*ldt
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
function parkFern(x,y,r=11,variant=0){
 let w=r*2+8,h=r*2+8
 let pal=[FOL_PALS.oak,FOL_PALS.moss,FOL_PALS.box][variant%3]
 let spr=propSprite('parkfern|'+r+'|'+(variant%5),w,h,(S,sw,sh)=>{
  let R=seeded(variant*241+r*13),cx=sw/2,cy=sh/2,fronds=7+(variant%3)
  let clusters=[]
  for(let f=0;f<fronds;f++){
   let a=f*(pi*2/fronds)+(R()-.5)*.28,distF=r*(.44+R()*.14)
   clusters.push({x:cx+Math.cos(a)*distF,y:cy+Math.sin(a)*distF,rx:r*.46,ry:r*.36,tier:.5+R()*.4,phase:a,lobes:5,spike:.52})
  }
  clusters.push({x:cx,y:cy,rx:r*.34,ry:r*.34,tier:1.2,phase:R()*pi,lobes:5})
  renderFoliage(S,clusters,pal,R,{sprigs:8})
 },false)
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,Math.round(x-spr.width/2),Math.round(y-spr.height/2))
 ctx.imageSmoothingEnabled=sm
}
function parkFlowers(x,y,variant=0){
 for(let j=-1;j<=1;j+=2){
  box(x+j*10-5,y-3,10,9,'#322a1c88')
  groundTuft(x+j*10,y+4,(variant+j+8)%7,'flower')
 }
 let w=24,h=24,spr=propSprite('parkflw|'+(variant%6),w,h,(S,sw,sh)=>{
  let R=seeded(variant*313+7),cx=sw/2,cy=sh/2
  let pal=variant%2?FOL_PALS.moss:FOL_PALS.oak
  let clusters=[
   {x:cx-2,y:cy+1,rx:6,ry:5,tier:.7,phase:R()*pi,lobes:5},
   {x:cx+3,y:cy-1,rx:5.5,ry:4.5,tier:.9,phase:R()*pi,lobes:4},
   {x:cx,y:cy-2,rx:5,ry:5,tier:1.15,phase:R()*pi,lobes:5}
  ]
  renderFoliage(S,clusters,pal,R,{sprigs:6})
  let blooms=[['#b3a054','#ebd688'],['#9b8db8','#d7cef0'],['#a85258','#df8a8d'],['#b8b9a2','#ececdb']][variant%4]
  for(let k=0;k<7;k++){
   let a=R()*pi*2,d=1.5+R()*6.5,fx=Math.round(cx+Math.cos(a)*d),fy=Math.round(cy+Math.sin(a)*d)
   if(S.get(fx,fy)){S.set(fx,fy,blooms[0]);if(fx+1<sw)S.set(fx+1,fy,blooms[1]);if(fy+1<sh&&R()<.5)S.set(fx,fy+1,blooms[1])}
  }
 },false)
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,Math.round(x-spr.width/2),Math.round(y-spr.height/2))
 ctx.imageSmoothingEnabled=sm
}
function parkRock(x,y,r=11,variant=0){
 let w=r*2+6,h=r*2+6,spr=propSprite('parkrock|'+r+'|'+(variant%4),w,h,(S,sw,sh)=>{
  let R=seeded(variant*197+r*11),cx=sw/2,cy=sh/2
  let rows=[]
  for(let j=-r;j<=r;j++){
   let t=j/r,hw=Math.round(r*Math.sqrt(Math.max(0,1-t*t))*(.88+.14*Math.sin(j*.7+variant)))
   if(hw>=1)rows.push([Math.round(cy+j),Math.round(cx-hw),Math.round(cx+hw)])
  }
  S.part(rows,'#585c58',{light:.28,dark:-.38,line:-.76})
  for(let k=0;k<Math.round(r*1.8);k++){
   let px=Math.round(cx+(R()-.5)*r*1.3),py=Math.round(cy+(R()-.5)*r*1.3)
   if(S.get(px,py))S.set(px,py,px+py<cx+cy?'#7b7f76':'#353937')
  }
  // Creeping moss cap on shaded side
  for(let k=0;k<8;k++){
   let mx=Math.round(cx-2+R()*r*.8),my=Math.round(cy-r*.55+R()*r*.6)
   if(S.get(mx,my)){S.set(mx,my,'#2a4227');if(S.get(mx+1,my))S.set(mx+1,my,'#3d5a34')}
  }
 },true)
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,Math.round(x-spr.width/2),Math.round(y-spr.height/2))
 ctx.imageSmoothingEnabled=sm
}
function parkBenchSprite(variant=0){
 // Local axes: +x along path tangent, +y pointing FORWARD toward the path, -y = rear backrest!
 return propSprite('parkbench|'+(variant%3),64,28,(S,W,H)=>{
  let tone=['#735238','#654b38','#7a5b40'][variant%3]
  let dk=shadeHex(tone,-.42),hi=shadeHex(tone,.26),ink='#18120e'
  // Subtle flagstone paver pad underneath the bench feet
  S.box(2,2,60,24,'#474b47',0,{light:.14,dark:-.22,line:-.58})
  for(let x=14;x<56;x+=14)S.rect(x,3,1,22,'#222824')
  // Heavy rear cast-iron spine & scrolled leg supports
  for(let lx of [8,31,52]){S.box(lx,4,4,19,'#23292e',0,{light:.22,dark:-.34,line:-.78})}
  // Backrest planks at top edge (-y, facing away from path)
  S.box(4,4,56,6,dk,0,{light:.18,dark:-.38,line:-.82})
  S.rect(5,5,54,2,tone);S.rect(5,5,54,1,hi)
  // Three contoured forward-facing seat slats (+y toward path)
  for(let [sy,cCol] of [[11,tone],[15,shadeHex(tone,.06)],[19,shadeHex(tone,-.08)]]){
   S.box(4,sy,56,4,cCol,0,{light:.24,dark:-.34,line:-.8})
   S.rect(5,sy+1,54,1,hi)
  }
  // Wood plank joint wear & brass rivets
  for(let rx of [9,32,53])for(let ry of [6,12,16,20])S.set(rx,ry,'#b6ad8e')
  // Ornate cast-iron side armrests framing the front seat
  for(let ax of [3,56]){
   S.box(ax,7,5,16,'#283036',0,{light:.28,dark:-.36,line:-.85})
   S.rect(ax+1,8,3,13,'#48525a');S.rect(ax+1,20,3,2,'#7c868e')
  }
 },true)
}
function parkLampSprite(){
 return propSprite('parklamp',22,22,(S,W,H)=>{
  // Stone mounting collar & octagonal cast-iron Victorian pedestal
  S.box(4,4,14,14,'#474d4c',1,{light:.22,dark:-.3,line:-.76})
  S.box(6,6,10,10,'#21282e',1,{light:.24,dark:-.36,line:-.85})
  // Fluted iron cap & warm hexagonal glass lantern dome
  S.box(7,7,8,8,'#3a434a',0,{light:.3,dark:-.32,line:-.8})
  S.rect(8,8,6,6,'#d49b46');S.rect(9,9,4,4,'#ffe7a8');S.set(10,10,'#fff9df')
  // Dark iron finial spire point in center
  S.rect(10,7,2,2,'#171d22');S.rect(7,10,2,2,'#171d22');S.rect(13,10,2,2,'#171d22');S.rect(10,13,2,2,'#171d22')
 },true)
}
function parkFountainSprite(){
 let S=pixSheet(212,212),cx=106,cy=106,R=seeded(6143)
 const put=(x,y,col)=>{if(x>=0&&x<212&&y>=0&&y<212)S.set(Math.round(x),Math.round(y),col)}
 // Radial pass filling circular rings cleanly with stone joints, moss & depth shading
 for(let y=0;y<212;y++)for(let x=0;x<212;x++){
  let dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)+pi
  if(r>102)continue
  let sun=(-dx*.7-dy*.7)/Math.max(1,r)
  let grit=((x*89^y*173)&7)/7-.5
  // Soft drop shadow edge at bottom-right perimeter
  if(r>98){if(dx+dy>8)put(x,y,'#090e12aa');continue}
  // Outer carved stone coping wall (r = 84..98)
  if(r>=84){
   let edge=r>96.6||r<85.2
   let seg=Math.floor(ang/(pi/12)),inSeg=(ang%(pi/12))/(pi/12)
   if(edge){put(x,y,'#161b1d');continue}
   if(inSeg<.055||inSeg>.945){put(x,y,'#212725');continue}
   let mid=(r>89&&r<93)?1:(r<=89?-.4:.5)
   let v=sun*.22+mid*.18+grit*.14+(seg%3===0?-.06:.04)
   let mossy=(seg*7+3)%11===0&&r<91
   if(mossy&&R()<.65)put(x,y,v>0?'#3c5234':'#283a24')
   else put(x,y,v>.28?'#8f9184':v>.08?'#71736a':v>-.12?'#5b5e58':'#424643')
   continue
  }
  // Inner submerged wet rim shadow & pool floor (r = 44..84)
  if(r>=44){
   if(r>81.5){put(x,y,dx+dy<0?'#15211e':'#2f3c37');continue}
   let tileRing=Math.floor((r-44)/10),tileAng=Math.floor(ang/(pi/(6+tileRing*2)))
   let seam=((r-44)%10<1.1)||((ang%(pi/(6+tileRing*2)))<.045)
   let depth=clamp((r-44)/38,0,1)
   let scum=Math.sin(dx*.18+dy*.11)+Math.cos(dy*.21-dx*.14)>1.05
   if(seam)put(x,y,'#111c19')
   else if(scum)put(x,y,grit>0?'#2e4633':'#223628')
   else put(x,y,depth>.72?'#1b2e29':depth>.35?'#1f3630':'#244038')
   continue
  }
  // Middle fluted stone overflow bowl (r = 25..44)
  if(r>=25){
   if(r>42.5||r<26.2){put(x,y,'#14191b');continue}
   if(r>=37){
    let flute=Math.sin(ang*16)
    let v=sun*.24+flute*.16+grit*.1
    put(x,y,v>.24?'#8b8d80':v>.04?'#6a6d65':v>-.14?'#525651':'#3a3e3c')
   }else{
    put(x,y,grit>.15?'#2c4a42':'#213832')
   }
   continue
  }
  // Central octagonal limestone pedestal & oxidized bronze spout finial (r = 0..25)
  if(r>=11){
   if(r>23.5){put(x,y,'#13181a');continue}
   let oct=Math.cos((ang%(pi/4))-pi/8)
   let spout=Math.abs(Math.sin(ang*4))<.14&&r>14&&r<23
   if(spout){put(x,y,r>20?'#658b7c':'#37544c');continue}
   let v=sun*.28+(r/24)*.12+oct*.1+grit*.1
   put(x,y,v>.26?'#8d8f83':v>.06?'#6b6e65':'#4b4e49')
   continue
  }
  // Top bronze urn finial (r < 11)
  if(r>9.6){put(x,y,'#121718');continue}
  let v=sun*.35+(1-r/10)*.25+grit*.08
  put(x,y,r<3.5?'#99b3a3':v>.25?'#648477':v>0?'#425e55':'#283d37')
 }
 // Floating autumn/oak leaves & tiny dark blood smudge on NW stone coping
 for(let k=0;k<18;k++){
  let a=R()*pi*2,d=49+R()*30,lx=Math.round(cx+Math.cos(a)*d),ly=Math.round(cy+Math.sin(a)*d)
  put(lx,ly,k%3?'#6e5028':'#455c30');put(lx+1,ly,'#352616')
 }
 for(let k=0;k<9;k++){let a=2.1+k*.08,d=88+R()*6;put(cx+Math.cos(a)*d,cy+Math.sin(a)*d,k%2?'#4a1414':'#2f0b0b')}
 return S.canvas(false,0)
}

citySteps.push(()=>{
for(let [x,y] of [[7099,1200],[7142,1311],[7474,893],[7484,1036],[8184,274],[8156,423],[8156,597],[8498,2131],[8524,2242],[8442,748],[8160,1262],[8160,1435],[8160,1610],[10766,501],[5533,2029],[5520,2201],[6952,1740],[6954,1940],[9335,1975],[10252,1215]])planeTree(x,y)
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
 function room(name,x,y,ww,hh,col,n=23){tile(x,y,ww,hh,col,n)
 const mat=/office|Conference|Records|Meeting|Investigations/.test(name)?'carpet':/Cell|Machine|Armory|storage/.test(name)?'concrete':'tile'
 surfaceFinish(X+x,Y+y,ww,hh,mat,n)
 named.push([name,x+ww/2,y+hh/2])}
 tile(-46,-38,w+92,1190,'#555a60');tile(794,1110,892,188,'#555a60')
 tile(0,0,w,1110,'#3e4951')
 // Corridors: the main east-west hall, the north-south spine, a service corridor in each
 // northern half and a short side corridor in each southern half.
 for(let [x,y,ww,hh] of [[0,500,w,100],[1190,0,100,1110],[0,220,1190,80],[1290,220,1110,80],[560,600,80,510],[1760,600,80,510]]){tile(x,y,ww,hh,'#4c5759',32);surfaceFinish(X+x,Y+y,ww,hh,'tile',32)}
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
 function chair(x,y,col='#343c44',a=0){
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.arc(X+x,Y+y,12+j*2,j*2+a,j*2+a+1.5)
  ctx.lineWidth=1;ctx.strokeStyle='#0e101858';ctx.stroke()
 }
 stampProp(chairSprite(col,'office'),X+x,Y+y,a)}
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
 shelf(314,132,72,24,'Tape shelf');cooler(405,130)
 // Visitors: opposite benches + magazine table + reinforced glass booth counter
 seat(496,18,3,'S','#445869');seat(600,18,3,'S','#3c4e5c');table(552,110,76,30,'#5d4b3c',2);cooler(658,67)
 prop(496,174,80,22,'#625444','Visitors counter');box(X+496,Y+170,80,4,'#5e9bb499');chair(536,162,'#343c44',0)
 // Men's & Women's changing rooms: dual opposing lockers + central slatted changing bench + side vanity
 locker(712,18,6,'S','#536875');benchWood(734,114,96,18);locker(712,174,1,'N','#4d626e');prop(832,68,20,70,'#98a2a2','Vanity counter')
 locker(868,18,7,'S','#495e6b');benchWood(900,114,104,18);locker(990,166,1,'N','#495e6b');prop(868,68,20,70,'#98a2a2','Vanity counter')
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
 locker(910,315,4,'S');locker(1092,315,4,'S');seat(918,458,3,'N','#445869');benchWood(988,378,108,18);cooler(1152,456)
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
 desk(670,1046,'N',2);desk(760,1046,'N',1);desk(1078,1046,'N',0)
 rug(810,775,210,165,'#2c3b46')
 desk(825,795,'N',0);desk(920,795,'N',1);desk(825,840,'S',2);desk(920,840,'S',0)
 evidenceBoard(860,920,110,44);printer(656,812)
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
 desk(1860,620,'S',0);desk(1950,620,'S',2);desk(2230,620,'S',1);desk(2310,620,'S',0)
 evidenceBoard(2020,730,140,48);cabinet(2195,796,'N');box(X+2000,Y+836,160,8,'#a9b3ac')
 // Break room: north-facing couch & coffee table, dining table, kitchenette & dual vending
 seat(1870,1068,4,'N','#465664');couch(1860,866,112,32,'S','#4e3a32');table(1880,916,56,22,'#5d4736',0)
 table(2050,948,110,50,'#5e4a39',1);vendingMachine(2318,874,'W','#7a2e2e');vendingMachine(2318,956,'W','#2e5c78')
  // Extra furnishing, kept against the walls and out of every doorway.
 cabinet(440,126,'W');potted(320,200);potted(459,104)
 potted(500,98);potted(684,200);board(560,10,80,'S')
 seat(300,458,3,'N','#3d4f5c');cabinet(438,420,'W')
 cabinet(662,420,'W')
 for(let k=0;k<2;k++){prop(714+k*24,462,20,26,'#9aa0a0');dot(X+724+k*24,Y+470,5,'#1e262b');dot(X+724+k*24,Y+470,4,'#cad4d6');box(X+723+k*24,Y+464,2,5,'#7a868c')}
 vendingMachine(436,614,'S','#7a2e2e');vendingMachine(488,614,'S','#2e5c78');prop(16,620,30,52,'#7a7f80','Serving counter');cooler(16,840)
 prop(200,914,84,30,'#7a7f80','Kitchen cabinet')
 cabinet(660,740,'E');potted(668,700);potted(1168,1086);cooler(870,616);board(780,604,110,'S');board(1100,1096,70,'N')
 cabinet(2060,150,'N');potted(2331,195,true)
 potted(1310,320);potted(1310,480);potted(1880,320);board(1600,304,140,'S')
 cabinet(2358,379,'W');cooler(2002,459);potted(2287,481)
 cabinet(1302,1050,'N');potted(1635,1081)
 cabinet(2358,700,'W');potted(2380,830,true)
 fridge(2264,874,'S','#9aa4a4');prop(2190,1062,100,32,'#7a7f80','Kitchen counter');potted(1816,1082)
 potted(902,1133);potted(1572,1133)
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
 // Lootable trash bins by precinct front entrance and east corner.
 placeTrashBin(X+795,Y+1295,0);placeTrashBin(X+w+28,Y+520,-pi/2)
 for(let x of [1136,1344]){box(X+x-44,Y+1272,88,23,'#111e36');label('POLICE',X+x,Y+1290,18,'#d1e7f3','center','Impact')}
 collectBuildingCaseSpots(precinct,[[0,0,305,225],[1285,595,280,260],[700,300,200,200]])
}
citySteps.push(()=>buildPrecinct())

function memorialPark(){
 let {x,y,w,h}=park
 const R=seeded(55301920)
 const cx=x+900,cy=y+660
 park.fountain={x:cx,y:cy}

 // 1. Continuous street-to-park perimeter sidewalk apron extending cleanly to all 4 road curbs
 // Curbs around park: W x=5462, E x=7475, N y=-1961, S y=-527
 function parkPattern(w,h,paint){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const g=cv.getContext('2d'),prev=ctx;ctx=g
  try{paint()}finally{ctx=prev}
  return ctx.createPattern(cv,'repeat')
 }
 const px0=5462,py0=-1961,pw=7475-5462,ph=-527-(-1961)
 sidewalk(px0,py0,pw,ph,'#4e5458')
 // Weathered concrete slabs, subtle aggregate flecks, joints & moss crevices along outer walk
 ctx.fillStyle=parkPattern(256,256,()=>{
  for(let i=0;i<58;i++)box(R()*256,R()*256,1+R()*4,1+R()*2,i%3?'#1b212644':'#9096942a')
 })
 ctx.fillRect(px0,py0,pw,ph)
 // Dressed granite park border curbing framing the lawn (broken cleanly at entrance aprons later)
 box(x-7,y-7,w+14,h+14,'#222926')
 box(x-5,y-5,w+10,h+10,'#636863')
 box(x-2,y-2,w+4,h+4,'#383e3a')

 // 2. Lush mottled botanical lawn ground inside park borders
 box(x,y,w,h,'#20362c')
 ctx.fillStyle=parkPattern(512,512,()=>{
  for(let i=0;i<168;i++){
   let lx=R()*512,ly=R()*512,lw=18+R()*42,lh=12+R()*32
   oval(lx,ly,lw,lh,['#192b2226','#29433528','#314d3622','#1d2f2428'][i%4],R()*pi,ctx)
  }
 })
 ctx.fillRect(x,y,w,h)
 // Grass blade tufts, wild clover specks & damp soil pockets
 ctx.fillStyle=parkPattern(256,256,()=>{
  for(let i=0;i<382;i++){
   let u=R()*253,v=R()*253,k=i%7
   if(k<3)box(u,v,1,2+Math.floor(R()*2),'#35533a5c')
   else if(k<5)box(u,v,2+R()*4,1+R()*2,'#13221a6e')
   else if(k===5)box(u,v,2,2,'#5e693938')
   else box(u,v,1,1,'#96a38232')
  }
 })
 ctx.fillRect(x,y,w,h)

 meadowSkin(x,y,w,h,3894)
 // 3. Smooth Catmull-Rom curved path network aligning cleanly with every crosswalk
 const rawPaths=[
  [[0,591],[145,590],[410,595],[655,650],[900,660],[1145,555],[1335,456],[1605,410],[1765,296],[1880,280]],
  [[720,0],[716,135],[705,345],[810,515],[900,660],[985,895],[1035,1095],[1006,1205],[1000,1310]],
  [[0,1050],[145,1038],[380,935],[640,775],[900,660],[1190,790],[1425,926],[1665,1036],[1880,1070]],
  [[230,0],[245,140],[395,440],[410,595],[385,790],[370,940],[268,1165],[228,1310]],
  [[1320,0],[1322,140],[1335,456],[1395,710],[1425,926],[1510,1150],[1560,1310]],
  [[370,940],[530,1075],[740,1140],[1035,1095],[1255,1030],[1425,926]],
  [[410,595],[545,420],[705,345],[920,255],[1145,285],[1335,456]]
 ]
 function sampleSpline(pts,segs=9){
  let out=[]
  for(let i=0;i<pts.length-1;i++){
   let p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)]
   for(let s=0;s<(i===pts.length-2?segs+1:segs);s++){
    let t=s/segs,t2=t*t,t3=t2*t
    let ux=.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3)
    let vy=.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)
    out.push([Math.round(ux*10)/10,Math.round(vy*10)/10])
   }
  }
  return out
 }
 const paths=park.paths=rawPaths.map(rp=>sampleSpline(rp,9))
 park.pathDistance=distToPaths
 function distToPaths(u,v,skipPath=null){
  let best=Infinity
  for(let path of paths){
   if(path===skipPath)continue
   for(let j=1;j<path.length;j++){
    let [a,b]=path[j-1],[c,d]=path[j],dx=c-a,dy=d-b,l2=dx*dx+dy*dy||1
    let s=clamp(((u-a)*dx+(v-b)*dy)/l2,0,1)
    let dd=Math.hypot(u-a-dx*s,v-b-dy*s)
    if(dd<best)best=dd
   }
  }
  return best
 }
 // Collect path intersections (nodes shared by multiple paths) so edging curbs fade cleanly across junctions
 const nodesKey=new Map()
 for(let rp of rawPaths)for(let [pu,pv] of rp){
  if(Math.hypot(pu-900,pv-660)<20)continue
  let k=Math.round(pu/8)+','+Math.round(pv/8)
  nodesKey.set(k,(nodesKey.get(k)||0)+1)
 }
 const junctions=[]
 for(let rp of rawPaths)for(let [pu,pv] of rp){
  if((nodesKey.get(Math.round(pu/8)+','+Math.round(pv/8))||0)>1)junctions.push([pu,pv])
 }
 const entrances=[]
 for(let path of paths){
  for(let [fromEnd,pt] of [[false,path[0]],[true,path.at(-1)]]){
   if(pt[0]<=1||pt[0]>=w-1||pt[1]<=1||pt[1]>=h-1)entrances.push({path,fromEnd,u:pt[0],v:pt[1]})
  }
 }

 // 4. Natural pixel-art winding park gravel & stone-edged footpaths (clipped inside park first)
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 ctx.lineJoin=ctx.lineCap='round'
 for(let [width,color] of [[68,'#1a261d'],[58,'#4f4b40'],[48,'#5d5649'],[32,'#6b6354']]){
  for(let path of paths){
   ctx.beginPath();for(let [u,v] of path)ctx.lineTo(x+u,y+v)
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
 }
 // Textured pebble grit, sunken flagstones, creeping moss & laid border curbstones along curves
 const curbAvoid=(pu,pv)=>Math.hypot(pu-900,pv-660)<196||junctions.some(([ju,jv])=>Math.hypot(pu-ju,pv-jv)<46)||entrances.some(e=>Math.hypot(pu-e.u,pv-e.v)<102)||pu<16||pu>w-16||pv<16||pv>h-16
 for(let path of paths){
  let carry=0
  for(let j=1;j<path.length;j++){
   let [a,b]=path[j-1],[u,v]=path[j],segLen=Math.hypot(u-a,v-b)
   if(segLen<.5)continue
   let tx=(u-a)/segLen,ty=(v-b)/segLen,ang=Math.atan2(ty,tx)
   rot(x+a,y+b,ang,()=>{
    const edgeRoll=seeded(Math.round(a*371+b*83))
    for(let side of [-1,1])for(let k=0;k<segLen;k+=4){
     const v=side*(24+edgeRoll()*10)
     box(k,v,2,2,'#998b6866')
     if(edgeRoll()<.12)groundTuft(k,side*(36+edgeRoll()*5),k%7,k%3?'grass':'dry')
    }
    for(let k=0;k<segLen;k+=6){
     for(let g=0;g<4;g++){
      let ry=(R()-.5)*46
      box(k+R()*4,ry,1+R()*3,1+R()*2,g%2?'#7d756442':'#3a352c4a')
     }
     if(R()<.14)box(k,-10+R()*20,4+R()*3,3+R()*2,'#756e5f55')
    }
   })
   let step=10
   for(let d=carry;d<segLen;d+=step){
    let su=a+tx*d,sv=b+ty*d
    if(curbAvoid(su,sv))continue
    for(let side of [-1,1]){
     let cu=su-ty*side*29.5,cv=sv+tx*side*29.5
     if(distToPaths(cu,cv,path)<30)continue
     rot(x+cu,y+cv,ang+(R()-.5)*.18,()=>{
      box(-4,-2,8,5,'#19211d')
      box(-3.5,-1.5,7,4,['#595e58','#64675e','#4d524d','#6c6d63'][Math.floor(R()*4)])
      box(-3.5,-1.5,7,1,'#7e827755')
      if(R()<.34)box(-2,side*2.2,4,2,'#2c4128aa')
     })
    }
   }
   carry=(carry+Math.ceil((segLen-carry)/step)*step)-segLen
  }
 }
 ctx.restore()

 // 5. Curve-following gradual stone-and-gravel entrance aprons smoothly connecting sidewalk & park paths
 function pathSampleAt(path,fromEnd,s){
  let pts=fromEnd?[...path].reverse():path
  let [u0,v0]=pts[0],[u1,v1]=pts[1],dx0=u1-u0,dy0=v1-v0,l0=Math.hypot(dx0,dy0)||1
  dx0/=l0;dy0/=l0
  if(s<=0)return {u:u0+dx0*s,v:v0+dy0*s,tx:dx0,ty:dy0}
  let acc=0
  for(let j=1;j<pts.length;j++){
   let [a,b]=pts[j-1],[c,d]=pts[j],seg=Math.hypot(c-a,d-b)
   if(acc+seg>=s){
    let f=(s-acc)/Math.max(.01,seg)
    return {u:a+(c-a)*f,v:b+(d-b)*f,tx:(c-a)/seg,ty:(d-b)/seg}
   }
   acc+=seg
  }
  let lst=pts.at(-1),prv=pts.at(-2),dl=Math.hypot(lst[0]-prv[0],lst[1]-prv[1])||1
  return {u:lst[0],v:lst[1],tx:(lst[0]-prv[0])/dl,ty:(lst[1]-prv[1])/dl}
 }
 for(let e of entrances){
  const flareHalf=s=>s<=0?44:44-(44-29.5)*(.5-.5*Math.cos(pi*clamp(s/108,0,1)))
  let leftEdge=[],rightEdge=[]
  for(let s=-22;s<=108;s+=6){
   let pS=pathSampleAt(e.path,e.fromEnd,s),hw=flareHalf(s)
   leftEdge.push([x+pS.u-pS.ty*hw,y+pS.v+pS.tx*hw])
   rightEdge.push([x+pS.u+pS.ty*hw,y+pS.v-pS.tx*hw])
  }
  let apronPoly=[...leftEdge,...rightEdge.reverse()]
  let p0=pathSampleAt(e.path,e.fromEnd,-16),p1=pathSampleAt(e.path,e.fromEnd,102)
  let grad=ctx.createLinearGradient(x+p0.u,y+p0.v,x+p1.u,y+p1.v)
  grad.addColorStop(0,'#4e5458')
  grad.addColorStop(.26,'#575a56')
  grad.addColorStop(.60,'#5d584d')
  grad.addColorStop(1,'#5d5649')
  poly(apronPoly,grad)
  // Soft central foot-tread blend fading from stone apron into path center
  ctx.save();poly(apronPoly);ctx.clip()
  let treadGrad=ctx.createLinearGradient(x+p0.u,y+p0.v,x+p1.u,y+p1.v)
  treadGrad.addColorStop(0,'#4e545800');treadGrad.addColorStop(.55,'#67605166');treadGrad.addColorStop(1,'#6b6354aa')
  ctx.beginPath()
  for(let s=-16;s<=108;s+=8){let ps=pathSampleAt(e.path,e.fromEnd,s);if(s===-16)ctx.moveTo(x+ps.u,y+ps.v);else ctx.lineTo(x+ps.u,y+ps.v)}
  ctx.lineWidth=30;ctx.lineCap='round';ctx.strokeStyle=treadGrad;ctx.stroke()
  // Graded weathered granite pavers & stone chips dissolving naturally into gravel
  for(let s=-10;s<=84;s+=8){
   let ps=pathSampleAt(e.path,e.fromEnd,s),fade=1-clamp((s+10)/94,0,1),hw=flareHalf(s)-5
   let a=Math.atan2(ps.ty,ps.tx)
   rot(x+ps.u,y+ps.v,a,()=>{
    for(let ry=-hw;ry<=hw-5;ry+=7){
     if(R()>fade*1.12)continue
     let wStone=5+R()*2,hStone=4+R()*2
     let col=['#5c615b','#525651','#66685f','#4a4e49'][Math.floor(R()*4)]
     ctx.globalAlpha=clamp(fade*1.25,.25,.92)
     box(-2,ry,wStone,hStone,col);box(-2,ry,wStone,1,'#7d817855')
    }
   })
  }
  ctx.globalAlpha=1
  ctx.restore()
  // Flared granite curb edging seamlessly continuing the park perimeter curb into the curved path curbstones!
  for(let s=2;s<=102;s+=9){
   let ps=pathSampleAt(e.path,e.fromEnd,s),hw=flareHalf(s),a=Math.atan2(ps.ty,ps.tx)
   for(let side of [-1,1]){
    let cu=x+ps.u-ps.ty*side*hw,cv=y+ps.v+ps.tx*side*hw
    rot(cu,cv,a+(R()-.5)*.12,()=>{
     box(-4,-2,8,5,'#19211d')
     box(-3.5,-1.5,7,4,['#5b6059','#66685f','#50544e','#6c6d63'][Math.floor(R()*4)])
     box(-3.5,-1.5,7,1,'#84877c55')
     if(R()<.28)box(-2,side*2.2,4,2,'#2c4128aa')
    })
   }
  }
  // Symmetrical granite bollard lanterns sitting cleanly on both flared entrance corner cheeks (s = -2)
  let pe0=pathSampleAt(e.path,e.fromEnd,-2),hw0=flareHalf(0)+5
  for(let side of [-1,1]){
   let bx=x+pe0.u-pe0.ty*side*hw0,by=y+pe0.v+pe0.tx*side*hw0
   dot(bx+1,by+2,7,'#070b1077');dot(bx,by,6,'#23292d');dot(bx,by,4.5,'#646862');dot(bx,by,2.5,'#d9ad5b')
  }
  lamp(x+pe0.u-pe0.ty*hw0,y+pe0.v+pe0.tx*hw0,'#ffcb7a',86)
 }

 // 6. Reworked Central Flagstone Promenade (r=194) & Tiered Carved Stone Fountain
 // Cut radial stone slabs with concentric mortar courses, perimeter curb & moss accents
 oval(cx,cy,196,196,'#18211d',0,ctx)
 oval(cx,cy,191,191,'#4d524e',0,ctx)
 for(let ring=4;ring>=0;ring--){
  let rOut=102+ring*18,segs=16+ring*6
  for(let s=0;s<segs;s++){
   let a0=s*(pi*2/segs),a1=(s+1)*(pi*2/segs),am=(a0+a1)/2
   let stoneCol=['#575c57','#62655d','#4e534f','#696b62'][(s+ring*3)%4]
   ctx.beginPath();ctx.arc(cx,cy,rOut-.6,a0+.012,a1-.012);ctx.arc(cx,cy,Math.max(88,rOut-17.2),a1-.012,a0+.012,true);ctx.closePath()
   ctx.fillStyle=stoneCol;ctx.fill()
   ctx.strokeStyle='#1d2420';ctx.lineWidth=1.2;ctx.stroke()
   if((s*5+ring)%7===0)dot(cx+Math.cos(am)*(rOut-8),cy+Math.sin(am)*(rOut-8),2+R()*2,'#2d422988')
  }
 }
 // Raised stone plaza rim broken cleanly at incoming path mouths
 for(let s=0;s<48;s++){
  let a=(s+.5)*(pi*2/48),ru=900+Math.cos(a)*191,rv=660+Math.sin(a)*191
  if(distToPaths(ru,rv)<28)continue
  rot(x+ru,y+rv,a+pi/2,()=>{box(-11,-4,22,8,'#1b211f');box(-10,-3,20,6,'#6a6d65');box(-10,-3,20,1.5,'#8d8f84')})
 }
 // Stamp pixel-art tiered stone fountain centered on plaza
 let fSpr=parkFountainSprite(),smF=ctx.imageSmoothingEnabled
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(fSpr,Math.round(cx-fSpr.width/2),Math.round(cy-fSpr.height/2))
 ctx.imageSmoothingEnabled=smF
 for(let j=-90;j<90;j+=10){let a=Math.sqrt(95**2-(Math.abs(j)+1)**2);furnitureRect(cx-a,cy+j,2*a,10)}
 lamp(cx,cy,'#6e8c7a',104)

 // 7. Forward-Facing, Path-Aligned Park Benches (4 plaza benches + 8 pathside benches)
 const benches=[]
 function placeBench(bu,bv,ang,variant=0){
  let bx=x+bu,by=y+bv
  let spr=parkBenchSprite(variant),sm=ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled=false
  rot(bx,by,ang,()=>ctx.drawImage(spr,Math.round(-spr.width/2),Math.round(-spr.height/2)))
  ctx.imageSmoothingEnabled=sm
  // Oriented collision strip along rotated bench footprint
  let cAng=Math.cos(ang),sAng=Math.sin(ang)
  for(let k of [-19,-7,7,19])furnitureRect(bx+cAng*k-9,by+sAng*k-9,18,18)
  benches.push({u:bu,v:bv,ang})
 }
 // 4 radial promenade benches facing directly inward toward the central fountain
 for(let [idx,a] of [pi/4,3*pi/4,5*pi/4,7*pi/4].entries()){
  let bu=900+Math.cos(a)*152,bv=660+Math.sin(a)*152
  if(distToPaths(bu,bv)>22)placeBench(bu,bv,a+pi/2,idx)
 }
 // Pathside benches tucked along clean mid-path stretches, rotated along path tangent facing forward ONTO the path
 const pathBenchSpecs=[
  [0,.22,1],[0,.78,-1],[1,.23,-1],[1,.77,1],[2,.24,1],[2,.78,-1],[5,.48,1],[6,.52,-1]
 ]
 for(let [bi,[piIdx,frac,side]] of pathBenchSpecs.entries()){
  let path=paths[piIdx],idx=clamp(Math.floor(frac*(path.length-1)),2,path.length-3)
  let [u0,v0]=path[idx-1],[u1,v1]=path[idx+1],tx=u1-u0,ty=v1-v0,tl=Math.hypot(tx,ty)||1
  tx/=tl;ty/=tl
  let nx=-ty*side,ny=tx*side // outward normal away from path
  let bu=path[idx][0]+nx*45,bv=path[idx][1]+ny*45
  if(bu<60||bu>w-60||bv<60||bv>h-60||Math.hypot(bu-900,bv-660)<235)continue
  if(distToPaths(bu,bv,path)<48)continue
  if(junctions.some(([ju,jv])=>Math.hypot(bu-ju,bv-jv)<75))continue
  if(benches.some(q=>Math.hypot(q.u-bu,q.v-bv)<85))continue
  // Forward facing (-nx, -ny toward path): +y local axis aligns with (-nx, -ny) => ang = atan2(-ny, -nx) - pi/2
  let ang=Math.atan2(-ny,-nx)-pi/2
  placeBench(bu,bv,ang,bi+1)
  if(bi===0||bi===5)placeTrashBin(x+bu+tx*39,y+bv+ty*39,ang)
 }
 placeTrashBin(cx-182,cy-42,pi/2)

 // 8. Side-Mounted Pixel-Art Cast-Iron Park Lampposts (strictly off paths & intersections)
 const lamps=[]
 function placeParkLamp(lu,lv){
  let lx=Math.round(x+lu),ly=Math.round(y+lv)
  let spr=parkLampSprite(),sm=ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(spr,lx-Math.floor(spr.width/2),ly-Math.floor(spr.height/2))
  ctx.imageSmoothingEnabled=sm
  furnitureRect(lx-5,ly-5,10,10)
  lamp(lx,ly,'#ffbf70',128)
  lamps.push([lu,lv])
 }
 // 4 fountain plaza corner lamps cleanly outside path openings
 for(let a of [pi/4-.35,3*pi/4+.35,5*pi/4-.35,7*pi/4+.35]){
  let lu=900+Math.cos(a)*176,lv=660+Math.sin(a)*176
  if(distToPaths(lu,lv)>=46&&benches.every(q=>Math.hypot(q.u-lu,q.v-lv)>=44))placeParkLamp(lu,lv)
 }
 // Path-verge lamps marching smoothly along outer path margins (offset 43px from path center)
 for(let [piIdx,path] of paths.entries()){
  let acc=0,nextAt=145,stepL=0
  for(let j=1;j<path.length;j++){
   let [a,b]=path[j-1],[u,v]=path[j],seg=Math.hypot(u-a,v-b)
   if(seg<.5)continue
   let tx=(u-a)/seg,ty=(v-b)/seg
   while(acc+seg>=nextAt){
    let t=(nextAt-acc)/seg,pu=a+tx*t*seg,pv=b+ty*t*seg
    for(let side of [((stepL+piIdx)%2?1:-1),-(((stepL+piIdx)%2?1:-1))]){
     let lu=pu-ty*side*43,lv=pv+tx*side*43
     if(lu<28||lu>w-28||lv<28||lv>h-28||Math.hypot(lu-900,lv-660)<222)continue
     if(distToPaths(lu,lv,path)<52)continue
     if(junctions.some(([ju,jv])=>Math.hypot(lu-ju,lv-jv)<68))continue
     if(benches.some(q=>Math.hypot(q.u-lu,q.v-lv)<52))continue
     if(lamps.some(([al,bl])=>Math.hypot(al-lu,bl-lv)<145))continue
     placeParkLamp(lu,lv);break
    }
    stepL++;nextAt+=220
   }
   acc+=seg
  }
 }

 // 9. Lush Layered Vegetation: plaza flowerbeds, path-edge shrubs/ferns, boulders & woodland groves
 const flora=[]
 const clearFlora=(fu,fv,minPath=44,minTree=24)=>{
  if(fu<22||fu>w-22||fv<22||fv>h-22||Math.hypot(fu-900,fv-660)<198)return false
  if(distToPaths(fu,fv)<minPath)return false
  if(benches.some(q=>Math.hypot(q.u-fu,q.v-fv)<40))return false
  if(lamps.some(([lu,lv])=>Math.hypot(lu-fu,lv-fv)<26))return false
  if(walls.some(q=>x+fu>q.x-22&&x+fu<q.x+q.w+22&&y+fv>q.y-22&&y+fv<q.y+q.h+22))return false
  return flora.every(([au,av])=>Math.hypot(au-fu,av-fv)>=minTree)
 }
 // Ornamental border shrubs, ferns & flowerbeds tucked outside plaza perimeter between openings
 for(let s=0;s<36;s++){
  let a=s*(pi*2/36)+.08,fu=900+Math.cos(a)*206,fv=660+Math.sin(a)*206
  if(!clearFlora(fu,fv,42,20))continue
  flora.push([fu,fv])
  if(s%3===0)parkFlowers(x+fu,y+fv,s)
  else if(s%3===1)parkBush(x+fu,y+fv,11+Math.floor(R()*4),s)
  else parkFern(x+fu,y+fv,10,s)
 }
 // Curated path-side planting pockets along bends & straights outside gravel borders
 for(let [piIdx,path] of paths.entries()){
  for(let j=3;j<path.length-3;j+=5){
   let [u0,v0]=path[j-1],[u1,v1]=path[j+1],tx=u1-u0,ty=v1-v0,tl=Math.hypot(tx,ty)||1
   tx/=tl;ty/=tl
   let side=((j+piIdx)%2)?1:-1,distOff=46+R()*14
   let fu=path[j][0]-ty*side*distOff,fv=path[j][1]+tx*side*distOff
   if(!clearFlora(fu,fv,42,20))continue
   flora.push([fu,fv])
   let pick=R()
   if(pick<.42)parkBush(x+fu,y+fv,10+Math.floor(R()*5),j+piIdx)
   else if(pick<.74)parkFern(x+fu,y+fv,9+Math.floor(R()*4),j+piIdx)
   else parkFlowers(x+fu,y+fv,j+piIdx)
  }
 }
 // Dense varied woodland canopy groves (paths remain cleanly walkable beneath branches)
 let trees=[]
 for(let i=0;i<720&&trees.length<115;i++){
  let u=42+R()*(w-84),v=42+R()*(h-84)
  if(Math.hypot(u-900,v-660)<230||trees.some(([a,b])=>Math.hypot(u-a,v-b)<82))continue
  if(distToPaths(u,v)<70)continue
  if(benches.some(q=>Math.hypot(q.u-u,q.v-v)<54))continue
  if(lamps.some(([lu,lv])=>Math.hypot(lu-u,lv-v)<44))continue
  if(walls.some(q=>x+u>q.x-50&&x+u<q.x+q.w+50&&y+v>q.y-50&&y+v<q.y+q.h+50))continue
  trees.push([u,v])
  planeTree(Math.round(x+u),Math.round(y+v),true)
 }
 // Undergrowth shrubs, ferns, wildflowers & mossy boulders across lawn groves
 for(let i=0;i<520&&flora.length<165;i++){
  let u=26+R()*(w-52),v=26+R()*(h-52)
  if(!clearFlora(u,v,45,22))continue
  if(trees.some(([a,b])=>Math.hypot(u-a,v-b)<30))continue
  flora.push([u,v])
  let roll=R()
  if(roll<.48)parkBush(x+u,y+v,9+Math.floor(R()*7),i)
  else if(roll<.72)parkFern(x+u,y+v,8+Math.floor(R()*5),i)
  else if(roll<.92)parkFlowers(x+u,y+v,i)
  else{
   let rr=8+Math.floor(R()*5)
   parkRock(x+u,y+v,rr,i);furnitureRect(x+u-rr+2,y+v-rr+2,(rr-2)*2,(rr-2)*2)
  }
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
 sidewalk(x-16,y-16,w+32,h+32,'#55595c')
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
 for(let [x,w] of [[2740,453],[3420,675],[4340,965],[5670,731],[6620,1160]])sidewalk(x,-351,w,246,'#4a5158')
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
 for(let [x,y] of [[2890,-68],[3748,-139],[4605,-284],[5267,-175],[6020,-110],[6976,-268],[7287,-130],[1390,-650],[1850,-843],[9120,-297],[8118,-893],[8541,-561],[5496,-1090],[7442,-690],[2830,-688],[4890,-674]])planeTree(x,y)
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
// Varied North border frontage matching the left side: continuous setbacks with recessed pockets & waterway breaks only.
frontage(true,740,2020,-OY-8,[-2492,-2544,-2504,-2492,-2544,-2510],1)
frontage(true,2320,4280,-OY-8,[-2492,-2544,-2496,-2542,-2506,-2544,-2498,-2544],1)
frontage(true,4280,6220,-OY-8,[-2492,-2544,-2504,-2542,-2510,-2544,-2496,-2544],1)
frontage(true,6220,8200,-OY-8,[-2492,-2544,-2498,-2542,-2504,-2544,-2516],1)
frontage(true,8408,9435,-OY-8,[-2492,-2544,-2506,-2544],1)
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
