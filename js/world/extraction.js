// Extraction points. Each has its own look, opening wave, hold time, how loud it is
// (extra hordes) and a reward multiplier on XP and coins. Built with the city so
// the cover is part of the collision maps; the raidtime lives in meta/extraction.js.
const extractSites=[
 {id:'boat',name:'Fishing Boat',x:2648,y:2650,r:100,bx:2734,by:2644,wave:2,time:15,loud:0,mult:.6,col:'#ffc66a',risk:'#5fcf5a',
  note:'Quiet: no extra infected · −40% XP, coins & valuables'},
 {id:'west',name:'West Landing',x:-40,y:745,r:115,wave:7,time:30,loud:.6,mult:.75,col:'#ff4a32',risk:'#f2c14e',
  note:'Some extra infected · −25% XP, coins & valuables'},
 {id:'east',name:'Evac Pad',x:11300,y:-690,r:120,wave:13,time:45,loud:2.4,runners:3,mult:1.15,col:'#6ec3ff',risk:'#e0533c',
  note:'Very loud: big hordes · +15% XP, coins & valuables'}
]
// Pre-declare Westbridge coordinates and exit metadata so Safehouse Dispatch can
// list all maps before the deferred airport bundle is loaded.
const westX=12000,westY=-3600
const cityExits=extractSites.slice()
const westExits=[
 {...cityExits[0],mult:.8,id:'truck',name:'Checkpoint Truck',x:westX+7530,y:westY+520,tx:westX+7626,ty:westY+520,r:120,note:'Reverse alarm attracts nearby infected · −20% XP, coins & valuables'},
 {...cityExits[1],mult:1,name:'Private Jet',clearRamp:true,note:'Keep infected away from the stairs · Full payout (0%)',x:westX+3090,y:westY+4870},
 {...cityExits[2],name:'Runway 09R · ATC beacon',beacon:true,wave:10,x:westX+9460,y:westY+500,mult:1.25,note:'Very loud · +25% XP, coins & valuables'}
]
// Pixel-art weathered burlap sandbag barrier with mud stains, mossy dampness, tears & varied stacking.
function sandbagSprite(w,h,seed=0){
 let key='sb:'+w+':'+h+':'+seed
 if(furnSprites.has(key))return furnSprites.get(key)
 let S=pixSheet(w,h),R=seeded(seed*97+w*17+h*31)
 let v=h>w,len=v?h:w,thick=v?w:h
 let rows=Math.max(2,Math.floor(thick/8)),bagL=18,step=bagL-2
 for(let r=0;r<rows;r++){
  let pals=[['#6d5e43','#7d6c4d','#5c4f38'],['#78694a','#867554','#65573e'],['#847353','#706246','#8e7c5a']][r%3]
  let offset=r%2?Math.floor(step/2):0
  for(let p=-offset;p<len-4;p+=step){
   if(R()<.08)continue // occasional missing/pulled top sack
   let jitter=Math.floor((R()-.5)*2)
   let bx=v?clamp(1+r*Math.floor((thick-3)/rows)+jitter,1,thick-6):Math.max(1,p)
   let by=v?Math.max(1,p):clamp(1+r*Math.floor((thick-3)/rows)+jitter,1,thick-6)
   let bw=v?Math.min(thick-2-bx,8+Math.floor(R()*2)):Math.min(len-1-bx,bagL-2+Math.floor(R()*3))
   let bh=v?Math.min(len-1-by,bagL-2+Math.floor(R()*3)):Math.min(thick-2-by,8+Math.floor(R()*2))
   if(bw<5||bh<5)continue
   let tone=shadeHex(pals[Math.floor(R()*3)],(R()-.5)*.16)
   S.box(bx,by,bw,bh,tone,1,{light:.24,dark:-.36,line:-.78})
   // Crease, tied ears & occasional dirt smear / damp moss / ripped canvas spill
   if(v){
    S.rect(bx+2,by+Math.floor(bh/2),bw-4,1,shadeHex(tone,-.28))
    S.set(bx+Math.floor(bw/2),by+1,'#241d14');S.set(bx+Math.floor(bw/2),by+bh-2,'#241d14')
   }else{
    S.rect(bx+Math.floor(bw/2),by+2,1,bh-4,shadeHex(tone,-.28))
    S.set(bx+1,by+Math.floor(bh/2),'#241d14');S.set(bx+bw-2,by+Math.floor(bh/2),'#241d14')
   }
   if(R()<.35){
    let mx=bx+2+Math.floor(R()*Math.max(1,bw-5)),my=by+2+Math.floor(R()*Math.max(1,bh-4))
    S.rect(mx,my,2+Math.floor(R()*3),1+Math.floor(R()*2),R()<.5?'#3d3324':'#474b32')
   }
   if(R()<.14){ // ripped seam leaking tan sand/dirt
    let sx=bx+2+Math.floor(R()*Math.max(1,bw-5)),sy=by+2+Math.floor(R()*Math.max(1,bh-4))
    S.rect(sx,sy,3,2,'#1e1811');S.set(sx+1,sy,'#baa678');S.set(sx+2,sy+1,'#9e895e')
   }
  }
 }
 for(let sp of [5,Math.floor(len/2),len-8]){
  if(sp<3||sp>len-5)continue
  let sx=v?1:sp,sy=v?sp:1
  S.box(sx,sy,3,3,'#3e2d1f',0,{light:.22,dark:-.34,line:-.78})
 }
 let out=S.canvas(true,0)
 furnSprites.set(key,out)
 return out
}
function sandbags(x,y,w,h,seed=null){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h)
 furnitureRect(x,y,w,h)
 let spr=sandbagSprite(w,h,seed??((x*7+y*13)&15))
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,x,y)
 ctx.imageSmoothingEnabled=sm
}
// Pixel-art weathered Hesco bastion: wire basket with mud, rust streaks & damaged/bulging variants.
function hescoSprite(variant=0){
 let key='hesco2:'+variant
 if(furnSprites.has(key))return furnSprites.get(key)
 let S=pixSheet(32,32),R=seeded(variant*131+29)
 let damaged=variant%5===4,rusty=variant%3===1
 S.box(0,0,32,32,rusty?'#4d483c':'#444c42',0,{light:.22,dark:-.34,line:-.8})
 // Bulging cloth liner (sagging/torn if damaged)
 S.box(2,2,28,28,damaged?'#7a6f4e':'#8a7d59',1,{light:.24,dark:-.32,line:-.72})
 S.rect(4,4,24,24,damaged?'#564e3b':'#665d47')
 let stones=['#786e54','#8a7f63','#504938','#9a8f71','#423a2c']
 for(let k=0;k<95;k++){
  let gx=4+Math.floor(R()*23),gy=4+Math.floor(R()*23)
  S.rect(gx,gy,1+Math.floor(R()*3),1,stones[Math.floor(R()*5)])
 }
 // Scorch/mud smudges inside basket
 for(let k=0;k<4;k++){
  let mx=6+Math.floor(R()*16),my=6+Math.floor(R()*16)
  S.rect(mx,my,4+Math.floor(R()*4),3+Math.floor(R()*3),'#3a332688')
 }
 if(damaged){
  // Bent wire gap + spilled earth tear on one corner
  S.rect(0,22,8,10,'#3b3324');S.rect(2,24,5,6,'#8c7d57')
 }
 for(let i=4;i<30;i+=6){
  let wire=rusty&&i===16?'#664532':'#282f29'
  S.rect(i,1,1,30,wire);S.rect(i+1,1,1,30,'#76827844')
  S.rect(1,i,30,1,wire);S.rect(1,i+1,30,1,'#76827844')
 }
 for(let [rx,ry] of [[1,1],[28,1],[1,28],[28,28]]){S.rect(rx,ry,3,3,'#1e2420');S.set(rx+1,ry+1,rusty?'#9e6e48':'#aeb8b0')}
 let out=S.canvas(true,0)
 furnSprites.set(key,out)
 return out
}
function hesco(x,y,n,v,skip=-1){
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 for(let k=0;k<n;k++){
  if(k===skip)continue
  let bx=Math.round(x+(v?0:k*35)),by=Math.round(y+(v?k*35:0))
  let jx=Math.round(Math.sin(bx*1.7+k)),jy=Math.round(Math.cos(by*1.3+k))
  furnitureRect(bx,by,32,32)
  ctx.drawImage(hescoSprite((k*3+Math.abs(Math.round(x+y)))%6),bx+jx,by+jy)
 }
 ctx.imageSmoothingEnabled=sm
}
function trafficCone(x,y,tipped=false){
 let spr=propSprite('cone:'+(tipped?1:0),14,14,S=>{
  if(tipped){
   S.box(1,4,4,6,'#22262a',0,{light:.2,dark:-.3,line:-.8})
   S.box(4,5,8,4,'#c95428',0,{light:.26,dark:-.32,line:-.78})
   S.rect(7,5,2,4,'#dcd8c6')
  }else{
   S.box(2,2,10,10,'#22262a',1,{light:.18,dark:-.34,line:-.8})
   S.box(4,4,6,6,'#d0592a',1,{light:.28,dark:-.32,line:-.78})
   S.rect(5,5,4,4,'#e2ded0');S.rect(6,6,2,2,'#c94d22')
  }
 },true)
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,Math.round(x-7),Math.round(y-7))
 ctx.imageSmoothingEnabled=sm
}
function drawPadH(cx,cy,radius,col,ringCol,Rseed){
 // Chipped, oil-stained, unevenly worn helipad H stencil
 ctx.save()
 ctx.strokeStyle=ringCol;ctx.lineWidth=4;ctx.setLineDash([18,12])
 ctx.beginPath();ctx.arc(cx,cy,radius,0,pi*2);ctx.stroke();ctx.setLineDash([])
 ctx.strokeStyle=col;ctx.lineWidth=5
 ctx.beginPath();ctx.arc(cx,cy,radius*.66,0.18,pi*1.88);ctx.stroke()
 box(cx-20,cy-26,9,52,col);box(cx+11,cy-26,9,52,col);box(cx-12,cy-4,24,8,col)
 // Scrape & flake chunks off painted markings so it looks walked/landed on repeatedly
 for(let i=0;i<24;i++){
  let sx=cx+(Rseed()-.5)*radius*1.4,sy=cy+(Rseed()-.5)*radius*1.4
  box(sx,sy,4+Rseed()*10,2+Rseed()*6,'#242a30cc')
 }
 ctx.restore()
}
function drawDebrisClutter(cx,cy,spread,Rseed){
 // Spent shell casings, burnt flare husks, dried mud smudges, boot prints & blood spatters
 for(let k=0;k<22;k++){
  let a=Rseed()*pi*2,d=15+Rseed()*spread,bx=cx+Math.cos(a)*d,by=cy+Math.sin(a)*d
  box(bx,by,2,1,k%3?'#b59244aa':'#4d3b2899')
 }
 for(let k=0;k<4;k++){
  let a=Rseed()*pi*2,d=28+Rseed()*(spread*.8),fx=cx+Math.cos(a)*d,fy=cy+Math.sin(a)*d
  oval(fx+1,fy+1,7,4,'#090b0daa',a,ctx) // scorched ash mark
  rot(fx,fy,a,()=>{box(-4,-1,8,2,'#3c1b18');box(3,-1,2,2,'#191a1c')}) // burnt flare tube
 }
 for(let k=0;k<4;k++){
  let a=Rseed()*pi*2,d=20+Rseed()*(spread*.7),bx=cx+Math.cos(a)*d,by=cy+Math.sin(a)*d
  oval(bx,by,6+Rseed()*8,4+Rseed()*6,'#420d0e99',a,ctx)
 }
}
function buildWest(q){
 let {x,y,r}=q,Rseed=seeded(x*7+y*13)
 // Irregular broken weathered asphalt apron (not a clean geometric circle)
 let pts=[]
 for(let i=0;i<18;i++){
  let a=i*(pi*2/18),rad=r-3+(Rseed()-.5)*14
  pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad])
 }
 poly(pts.map(([u,v])=>[u+3,v+4]),'#070a0d66')
 poly(pts,'#1c2227','#12161b',3)
 poly(pts.map(([u,v])=>[x+(u-x)*.94,y+(v-y)*.94]),'#262d33')
 for(let k=0;k<620;k++){
  let a=Rseed()*pi*2,d=Math.sqrt(Rseed())*(r-8)
  box(x+Math.cos(a)*d,y+Math.sin(a)*d,1+Math.floor(Rseed()*4),1+Math.floor(Rseed()*2),k%4===0?'#343d45':k%3===0?'#15191e':'#2c261f55')
 }
 // Deep rainwater puddles & mud slicks across asphalt
 for(let j=0;j<6;j++){let a=Rseed()*pi*2,d=22+Rseed()*(r-36);oval(x+Math.cos(a)*d,y+Math.sin(a)*d,10+Rseed()*16,6+Rseed()*10,'#0e182077',Rseed()*3,ctx)}
 drawPadH(x,y,r-20,'#cfc39888','#c49a3a66',Rseed)
 // Branching storm cracks & mud tracks
 for(let j=0;j<9;j++){
  let px=x+(Rseed()-.5)*r*1.2,py=y+(Rseed()-.5)*r*1.2,a=Rseed()*pi*2
  for(let s=0;s<14;s++){box(px,py,2,1,'#0d1115bb');px+=Math.cos(a)*3;py+=Math.sin(a)*3;a+=(Rseed()-.5)*.9}
 }
 drawDebrisClutter(x,y,r-16,Rseed)
 // Asymmetrical, uneven & breached sandbag corners + loose spilled sacks around perimeter
 let R=r+36
 sandbags(x-R,y-R,76,20,1);sandbags(x-R,y-R+20,20,62,2) // NW intact corner
 sandbags(x+R-84,y-R,84,22,3);sandbags(x+R-20,y-R+22,20,48,4) // NE thicker upper corner
 sandbags(x-R+12,y+R-20,56,20,5);sandbags(x-R+12,y+R-66,22,46,6) // SW shorter corner clear of west wall
 sandbags(x+R-72,y+R-22,72,22,7);sandbags(x+R-22,y+R-82,22,60,8) // SE corner
 // Loose spilled burlap sacks & muddy wheel rut near South-East breach
 sandbags(x+R-98,y+R-16,18,12,11)
 trafficCone(x-R+14,y-16,true);trafficCone(x+R-12,y+26,false)
 // Rusty oil drum & knocked sawhorse edge beside SW corner (clear of both sandbag arms)
 stampProp(drumSprite('#7d462e'),x-R+38,y+R-36,.4)
 // Weathered wooden flare supply crate + muddy waterproof VHF beacon case (ZERO overlap, ZERO text labels)
 let cx=x+R+26,cy=y-R+24
 furnitureRect(cx-15,cy-12,30,24)
 cargoCrate(cx-15,cy-12,30,24,'#6b4f34')
 for(let j=0;j<4;j++){box(cx-11+j*6,cy-15,4,8,'#912a22');box(cx-10+j*6,cy-16,2,2,'#d9be74')}
 let tx=cx-4,ty=cy+28
 furnitureRect(tx-13,ty-10,26,20)
 pixPanel(tx-13,ty-10,26,20,'#323a40',{shadow:true,cut:1,mat:'metal',seed:tx+ty})
 box(tx-9,ty-6,12,11,'#14191e');box(tx-7,ty-4,8,5,'#23423d');box(tx+6,ty-5,3,8,'#7d3228')
 box(tx+8,ty-14,1,12,'#828d93')
 let wx=x-R+88,wy=y-R+6
 dot(wx,wy,5,'#14191e');dot(wx,wy,3,'#6c767e')
}
function buildEast(q){
 let {x,y,r}=q,Rseed=seeded(x*3+y*17)
 // Clear parked cars comfortably off the pad, Hesco walls, and corner gear
 let s=r+10,R=s+34
 for(let i=cars.length-1;i>=0;i--)if(Math.abs(cars[i].x-x)<R+62&&Math.abs(cars[i].y-y)<R+45)cars.splice(i,1)
 // Weathered reinforced concrete LZ slabs with oil stains, tire arcs, chipped hazards & exhaust scorch
 box(x-s+5,y-s+7,2*s,2*s,'#04070b88')
 pixPanel(x-s,y-s,2*s,2*s,'#393f44',{shadow:false,mat:'stone',seed:x+y})
 for(let gx=x-s+40;gx<x+s-10;gx+=40)box(gx,y-s+6,1,2*s-12,'#1e2327aa')
 for(let gy=y-s+40;gy<y+s-10;gy+=40)box(x-s+6,gy,2*s-12,1,'#1e2327aa')
 for(let k=0;k<2*s;k+=16){
  let skip=(k===96||k===160)&&Rseed()<.8
  let cCol=skip?'#31363b':(k/16)%2?'#191d21':'#b38d32'
  box(x-s+k,y-s,16,5,cCol);box(x-s+k,y+s-5,16,5,cCol)
  box(x-s,y-s+k,5,16,cCol);box(x+s-5,y-s+k,5,16,cCol)
 }
 drawPadH(x,y,r-24,'#cbc4a899','#bfa03c80',Rseed)
 for(let k=0;k<950;k++)box(x-s+6+Rseed()*(2*s-12),y-s+6+Rseed()*(2*s-12),1+Math.floor(Rseed()*3),1,k%3?'#4a5056':k%5?'#282c31':'#3d332455')
 // Rotor exhaust scorch smears, hydraulic oil leaks & skid arcs
 for(let j=0;j<9;j++)oval(x-55+Rseed()*110,y-55+Rseed()*110,14+Rseed()*24,7+Rseed()*12,'#0c101388',Rseed()*3,ctx)
 drawDebrisClutter(x,y,r-12,Rseed)
 // Breached/uneven Hesco perimeter + field sandbag reinforcement in North-West bay gap
 hesco(x-R,y-R,4,false,2);hesco(x+R-138,y-R,4,false)
 sandbags(x-R+70,y-R+6,32,20,19)
 hesco(x-R,y-R+36,3,true);hesco(x-R,y+R-102,2,true)
 hesco(x+R-32,y-R+36,3,true);hesco(x+R-32,y+R-102,2,true,1)
 // South staging gear neatly spaced outside pad curb (y = y+146, zero overlaps)
 furnitureRect(x-127,y+135,22,22);stampProp(drumSprite('#545f3c'),x-116,y+146,.25)
 trafficCone(x+124,y+146,false);trafficCone(x-146,y+44,true)
 for(let [cx,cy,cw,ch,col,ang] of [[x-74,y+146,30,20,'#414e2e',.12],[x-34,y+146,28,18,'#3a462a',-.18]]){
  furnitureRect(cx-cw/2,cy-ch/2,cw,ch)
  rot(cx,cy,ang,()=>{pixPanel(-cw/2,-ch/2,cw,ch,col,{shadow:true,cut:1,mat:'metal',seed:cx+cy});box(-cw/2+3,-2,cw-6,3,'#b59334');box(-3,ch/2-4,6,3,'#1a2018')})
 }
 // Steel orange-cable spool + coiled loose cable tail + SATCOM radio pack
 let rx=x+98,ry=y+146
 furnitureRect(rx-12,ry-12,24,24)
 dot(rx+1,ry+2,12,'#05080c88');dot(rx,ry,11,'#1a1f24');dot(rx,ry,9.5,'#555d62');dot(rx,ry,7,'#9e402c');dot(rx,ry,3.2,'#262b30');dot(rx,ry,1.5,'#a6b0b4')
 stroke(rx-10,ry+4,rx-24,ry+8,1.6,'#181c20')
 let sx=x+56,sy=y+146
 furnitureRect(sx-10,sy-12,20,24)
 pixPanel(sx-10,sy-12,20,24,'#384230',{shadow:true,cut:1,mat:'metal',seed:sx+sy})
 box(sx-7,sy-9,14,7,'#172219');box(sx-6,sy-8,10,4,'#478a5b');box(sx-5,sy-7,4,1,'#9ef5b2')
 box(sx-6,sy+2,12,6,'#262c22');dot(sx+4,sy-10,1.5,'#d4dad4')
 // Blood-stained folded field stretcher & opened trauma kit at NW inside corner; windsock at NE inside corner
 let mx=x-s+14,my=y-s+14
 pixPanel(mx,my,36,14,'#4a533c',{shadow:true,cut:1,mat:'fabric',seed:mx+my})
 oval(mx+16,my+7,7,4,'#4a1213aa',.3,ctx)
 for(let hx of [mx+2,mx+30])box(hx,my+2,4,10,'#262c30')
 pixPanel(mx+10,my+18,18,13,'#8e9692',{shadow:true,cut:1,mat:'metal',seed:my});medCross(mx+19,my+24,3.5,'#a4322c')
 dot(x+s-14,y-s+14,5,'#14191e');dot(x+s-14,y-s+14,3,'#6c767e')
}
function buildBoatDock(q){
 // Dirty working harbor pier next to Fishing Boat: bilge stains, barnacles, oil slick, gear & blood drag marks.
 let {x,y}=q
 // Oil slick sheen & drifting harbor seaweed on the water alongside the hull
 oval(x+52,y-10,22,48,'#1a2b2e66',.15,ctx);oval(x+44,y+12,14,32,'#2d243855',-.1,ctx)
 // Wet grime, muddy tracks, fish slime & dried blood smears on the timber pier
 for(let dy of [-50,-18,22,55])oval(x+(dy%3)*5,y+dy,14,9,'#18141066',dy*.1,ctx)
 oval(x+8,y+44,9,5,'#4a101288',.4,ctx);box(x+10,y+46,14,2,'#3d0d0f77')
 // Rusted cast-iron pier bollards
 for(let dy of [-76,0,76]){
  let bx=x+28,by=y+dy
  box(bx-4,by-4,8,8,'#13181e');box(bx-3,by-3,6,6,'#4b3d35');dot(bx,by,2.2,'#7c868e');box(bx-1,by-4,2,8,'#262c32')
 }
 furnitureRect(x-30,y-96,22,15)
 pixPanel(x-30,y-96,22,15,'#324652',{shadow:true,cut:1,mat:'metal',seed:x+y})
 box(x-28,y-93,18,2,'#6c8e9e');box(x-22,y-89,6,2,'#baa874')
 // Slightly messy damp coiled hawser rope
 let rx=x-20,ry=y-62
 for(let rr of [9,7,5,3]){ctx.strokeStyle=rr%2?'#756040':'#9a8158';ctx.lineWidth=2;ctx.beginPath();ctx.arc(rx,ry,rr,0,pi*2);ctx.stroke()}
 // Battered crates & crooked lobster trap with scuffed float
 furnitureRect(x-30,y+12,26,34)
 rot(x-17,y+21,.08,()=>cargoCrate(-13,-9,26,18,'#6a4e30'))
 rot(x-17,y+40,-.12,()=>cargoCrate(-11,-8,22,16,'#5b422a'))
 rot(x-17,y+66,.14,()=>{
  pixPanel(-12,-10,24,20,'#523d28',{shadow:true,mat:'wood',seed:x+56})
  for(let k=3;k<22;k+=4)box(-12+k,-8,1,16,'#241910')
  box(-3,-4,8,10,'#b54024');box(-2,-3,6,2,'#e3865c')
 })
 dot(x+14,y+68,7,'#161b20');dot(x+14,y+68,6,'#b84226');dot(x+14,y+68,3,'#332b2c')
 for(let [lx,ly] of [[14,62],[14,73],[8,68],[19,68]])box(x+lx-1,y+ly-1,2,2,'#cfc8b0')
}
citySteps.push(()=>{
for(let q of extractSites){
 let old=ctx;ctx=floor.getContext('2d')
 if(q.id==='west')buildWest(q);else if(q.id==='east')buildEast(q);else buildBoatDock(q)
 ctx=old
}
})
