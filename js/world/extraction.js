// Extraction points. Each has its own look, opening wave, hold time, how loud it is
// (extra hordes) and a reward multiplier on XP and coins. Built with the city so
// the cover is part of the collision maps; the raidtime lives in meta/extraction.js.
const extractSites=[
 {id:'boat',name:'Fishing Boat',x:2648,y:2650,r:100,bx:2734,by:2644,wave:2,time:15,loud:0,mult:.5,col:'#ffc66a',risk:'#5fcf5a',
  note:'Quiet: no extra infected · −50% XP and coins'},
 {id:'west',name:'West Landing',x:-40,y:745,r:115,wave:7,time:30,loud:.6,mult:.8,col:'#ff4a32',risk:'#f2c14e',
  note:'Some extra infected · −20% XP and coins'},
 {id:'east',name:'Evac Pad',x:11300,y:-690,r:120,wave:13,time:45,loud:2.4,runners:3,mult:1.15,col:'#6ec3ff',risk:'#e0533c',
  note:'Very loud: big hordes · +15% XP and coins'}
]
// Pixel-art staggered stacked burlap sandbag barrier (replaces flat ovals).
function sandbagSprite(w,h,seed=0){
 let key='sb:'+w+':'+h+':'+seed
 if(furnSprites.has(key))return furnSprites.get(key)
 let S=pixSheet(w,h),R=seeded(seed+w*17+h*31)
 let v=h>w,len=v?h:w,thick=v?w:h
 let rows=Math.max(2,Math.floor(thick/8)),bagL=18,step=bagL-2
 for(let r=0;r<rows;r++){
  let tone=['#7c6c4d','#8a7957','#9a8864'][r%3]
  let offset=r%2?Math.floor(step/2):0
  for(let p=-offset;p<len-4;p+=step){
   let bx=v?1+r*Math.floor((thick-3)/rows):Math.max(1,p)
   let by=v?Math.max(1,p):1+r*Math.floor((thick-3)/rows)
   let bw=v?Math.min(thick-2-bx,9):Math.min(len-1-bx,bagL-1)
   let bh=v?Math.min(len-1-by,bagL-1):Math.min(thick-2-by,9)
   if(bw<5||bh<5)continue
   let bTone=shadeHex(tone,(R()-.5)*.12)
   S.box(bx,by,bw,bh,bTone,1,{light:.26,dark:-.34,line:-.76})
   // Center fabric pinch crease + stitched seam line + tied ear folds
   if(v){
    S.rect(bx+2,by+Math.floor(bh/2),bw-4,1,shadeHex(bTone,-.26))
    S.rect(bx+1,by+2,bw-3,1,shadeHex(bTone,.24))
    S.set(bx+Math.floor(bw/2),by+1,'#2c2419');S.set(bx+Math.floor(bw/2),by+bh-2,'#2c2419')
   }else{
    S.rect(bx+Math.floor(bw/2),by+2,1,bh-4,shadeHex(bTone,-.26))
    S.rect(bx+2,by+1,bw-4,1,shadeHex(bTone,.24))
    S.set(bx+1,by+Math.floor(bh/2),'#2c2419');S.set(bx+bw-2,by+Math.floor(bh/2),'#2c2419')
   }
  }
 }
 // Subtle timber stabilizing stakes along outer corners
 for(let sp of [6,len-9]){
  let sx=v?1:sp,sy=v?sp:1
  S.box(sx,sy,3,3,'#4a3726',0,{light:.22,dark:-.32,line:-.76})
 }
 let out=S.canvas(true,0)
 furnSprites.set(key,out)
 return out
}
function sandbags(x,y,w,h){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h)
 furnitureRect(x,y,w,h)
 let spr=sandbagSprite(w,h,(x*7+y*13)&7)
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,x,y)
 ctx.imageSmoothingEnabled=sm
}
// Pixel-art Hesco bastion: galvanized wire-mesh basket stuffed with gravel fill.
function hescoSprite(variant=0){
 let key='hesco:'+variant
 if(furnSprites.has(key))return furnSprites.get(key)
 let S=pixSheet(32,32),R=seeded(variant*131+19)
 // Outer wire-mesh frame & steel frame ribs
 S.box(0,0,32,32,'#464e44',0,{light:.24,dark:-.34,line:-.8})
 // Bulging khaki geotextile sleeve lining inside wire cage
 S.box(2,2,28,28,'#8c7f5b',1,{light:.26,dark:-.30,line:-.72})
 // Textured gravel & crushed stone fill inside basket top
 S.rect(4,4,24,24,'#69604a')
 let stones=['#7d7359','#8f8468','#554e3c','#a29779']
 for(let k=0;k<72;k++){
  let gx=4+Math.floor(R()*23),gy=4+Math.floor(R()*23),sc=stones[Math.floor(R()*4)]
  S.rect(gx,gy,1+Math.floor(R()*2),1,sc)
 }
 // Galvanized welded wire mesh ribs & top frame bars
 for(let i=4;i<30;i+=6){
  S.rect(i,1,1,30,'#2b322c');S.rect(i+1,1,1,30,'#76827855')
  S.rect(1,i,30,1,'#2b322c');S.rect(1,i+1,30,1,'#76827855')
 }
 // Corner steel coil pin rings
 for(let [rx,ry] of [[1,1],[28,1],[1,28],[28,28]]){S.rect(rx,ry,3,3,'#202622');S.set(rx+1,ry+1,'#b4beb6')}
 let out=S.canvas(true,0)
 furnSprites.set(key,out)
 return out
}
function hesco(x,y,n,v){
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 for(let k=0;k<n;k++){
  let bx=Math.round(x+(v?0:k*34)),by=Math.round(y+(v?k*34:0))
  furnitureRect(bx,by,32,32)
  ctx.drawImage(hescoSprite((k+Math.round(x+y))%4),bx,by)
 }
 ctx.imageSmoothingEnabled=sm
}
function drawPadH(cx,cy,radius,col,ringCol){
 // Painted helipad landing ring & weathered H stencil (zero awkward block text)
 ctx.save()
 ctx.strokeStyle=ringCol;ctx.lineWidth=4;ctx.setLineDash([20,10])
 ctx.beginPath();ctx.arc(cx,cy,radius,0,pi*2);ctx.stroke();ctx.setLineDash([])
 ctx.strokeStyle=col;ctx.lineWidth=5
 ctx.beginPath();ctx.arc(cx,cy,radius*.66,0,pi*2);ctx.stroke()
 box(cx-20,cy-26,9,52,col);box(cx+11,cy-26,9,52,col);box(cx-12,cy-4,24,8,col)
 ctx.restore()
}
function buildWest(q){
 let {x,y,r}=q,Rseed=seeded(x*7+y*13)
 // Wet cracked asphalt landing apron with subtle drainage grates and weathered H stencil
 box(x-r-8,y-r-8,2*r+16,2*r+16,'#080c1044')
 oval(x,y,r-2,r-2,'#191f25',0,ctx);oval(x,y,r-6,r-6,'#272e35',0,ctx)
 for(let k=0;k<480;k++){
  let a=Rseed()*pi*2,d=Math.sqrt(Rseed())*(r-10)
  box(x+Math.cos(a)*d,y+Math.sin(a)*d,1+Math.floor(Rseed()*3),1,k%3?'#323b42':'#161b20')
 }
 drawPadH(x,y,r-20,'#ddd2a6aa','#d4a84288')
 // Asphalt weather cracks, oil stains & scorch marks over paint
 for(let j=0;j<8;j++){let a=Rseed()*pi*2,d=20+Rseed()*(r-34);oval(x+Math.cos(a)*d,y+Math.sin(a)*d,8+Rseed()*12,4+Rseed()*8,'#0a0d1055',Rseed()*3,ctx)}
 for(let j=0;j<5;j++){
  let px=x+(Rseed()-.5)*r,py=y+(Rseed()-.5)*r,a=Rseed()*pi*2
  for(let s=0;s<10;s++){box(px,py,2,1,'#101418aa');px+=Math.cos(a)*3;py+=Math.sin(a)*3;a+=(Rseed()-.5)*.8}
 }
 // Four corner pixel-art sandbag bastions leaving open approaches on N/S/E/W
 let R=r+36
 for(let sx of [-1,1])for(let sy of [-1,1]){
  sandbags(x+(sx<0?-R:R-80),y+(sy<0?-R:R-20),80,20)
  sandbags(x+(sx<0?-R:R-20),y+(sy<0?-R+20:R-80),20,60)
 }
 // Pixel-art flare supply crate + waterproof beacon transponder case + tripod light base (no text labels!)
 let cx=x+R+28,cy=y-R+24
 furnitureRect(cx-15,cy-12,30,24)
 cargoCrate(cx-15,cy-12,30,24,'#7a5b3b')
 // Open red signal flares stacked across crate top
 for(let j=0;j<4;j++){box(cx-11+j*6,cy-15,4,8,'#9e2d24');box(cx-10+j*6,cy-16,2,2,'#f2d68a')}
 // Tactical pelican VHF strobe transponder case with whip antenna
 let tx=cx-4,ty=cy+24
 furnitureRect(tx-13,ty-10,26,20)
 pixPanel(tx-13,ty-10,26,20,'#374046',{shadow:true,cut:1,mat:'metal',seed:tx+ty})
 box(tx-9,ty-6,12,11,'#151b20');box(tx-7,ty-4,8,5,'#274a44');box(tx+6,ty-5,3,8,'#8c382c')
 dot(tx+8,ty+6,2,'#111518');box(tx+8,ty-14,1,12,'#8f9aa0')
 // Windsock pole footing at NE corner
 let wx=x+R-8,wy=y-R+8
 dot(wx,wy,5,'#14191e');dot(wx,wy,3,'#78828a')
}
function buildEast(q){
 let {x,y,r}=q,Rseed=seeded(x*3+y*17)
 // Clear parked cars off the pad & approach.
 for(let i=cars.length-1;i>=0;i--)if(Math.abs(cars[i].x-x)<r+75&&Math.abs(cars[i].y-y)<r+75)cars.splice(i,1)
 // Heavy reinforced concrete / perforated steel-matting military LZ pad
 let s=r+10
 box(x-s+5,y-s+7,2*s,2*s,'#04070b88')
 pixPanel(x-s,y-s,2*s,2*s,'#3f4549',{shadow:false,mat:'stone',seed:x+y})
 // Concrete slab grid seams & steel tie-down anchor rings
 for(let gx=x-s+40;gx<x+s-10;gx+=40)box(gx,y-s+6,1,2*s-12,'#23282c88')
 for(let gy=y-s+40;gy<y+s-10;gy+=40)box(x-s+6,gy,2*s-12,1,'#23282c88')
 // Weathered yellow/black hazard border chevrons
 for(let k=0;k<2*s;k+=16){
  let cCol=(k/16)%2?'#1a1e22':'#cfa238'
  box(x-s+k,y-s,16,5,cCol);box(x-s+k,y+s-5,16,5,cCol)
  box(x-s,y-s+k,5,16,cCol);box(x+s-5,y-s+k,5,16,cCol)
 }
 // Crisp weathered military H inside aiming ring (no floating text!)
 drawPadH(x,y,r-24,'#e3dcbfcc','#d9b244aa')
 for(let k=0;k<650;k++)box(x-s+6+Rseed()*(2*s-12),y-s+6+Rseed()*(2*s-12),1+Math.floor(Rseed()*2),1,k%3?'#50565c':'#2e3338')
 for(let j=0;j<6;j++)oval(x-45+Rseed()*90,y-45+Rseed()*90,12+Rseed()*18,6+Rseed()*10,'#0c101477',Rseed()*3,ctx)
 // Hesco bastion walls on N/W/E leaving open South parking access
 let R=s+34
 hesco(x-R,y-R,4,false);hesco(x+R-4*34+2,y-R,4,false)
 hesco(x-R,y-R+34,3,true);hesco(x-R,y+R-3*34+2,2,true)
 hesco(x+R-32,y-R+34,3,true);hesco(x+R-32,y+R-3*34+2,2,true)
 // Pixel-art military ordnance crates (NO "7.62" text), trauma med case, steel cable spool & SATCOM radio pack
 for(let [cx,cy,cw,ch,col] of [[x-R+52,y+R-20,30,20,'#465432'],[x-R+88,y+R-16,28,18,'#3f4c2e']]){
  furnitureRect(cx-cw/2,cy-ch/2,cw,ch)
  pixPanel(cx-cw/2,cy-ch/2,cw,ch,col,{shadow:true,cut:1,mat:'metal',seed:cx+cy})
  box(cx-cw/2+3,cy-2,cw-6,3,'#c9a63c');box(cx-3,cy+ch/2-4,6,3,'#1a2018')
 }
 // Steel orange-cable reel spool
 let rx=x+R-52,ry=y+R-22
 furnitureRect(rx-12,ry-12,24,24)
 dot(rx+1,ry+2,12,'#05080c88');dot(rx,ry,11,'#1c2126');dot(rx,ry,9.5,'#5e666c');dot(rx,ry,7,'#b04832');dot(rx,ry,3.2,'#262b30');dot(rx,ry,1.5,'#b8c2c6')
 // Olive military SATCOM radio pack & antenna mast
 let sx=x+R-92,sy=y+R-30
 furnitureRect(sx-10,sy-12,20,24)
 pixPanel(sx-10,sy-12,20,24,'#3c4734',{shadow:true,cut:1,mat:'metal',seed:sx+sy})
 box(sx-7,sy-9,14,7,'#172219');box(sx-6,sy-8,10,4,'#478a5b');box(sx-5,sy-7,4,1,'#9ef5b2')
 box(sx-6,sy+2,12,6,'#262c22');dot(sx+4,sy-10,1.5,'#e0e6e0')
 // Folded field stretcher & trauma med kit near west Hesco
 let mx=x-R+46,my=y-R+48
 pixPanel(mx,my,36,14,'#525c42',{shadow:true,cut:1,mat:'fabric',seed:mx+my})
 for(let hx of [mx+2,mx+30])box(hx,my+2,4,10,'#2a3034')
 pixPanel(mx+10,my+16,18,13,'#9aa29e',{shadow:true,cut:1,mat:'metal',seed:my});medCross(mx+19,my+22,3.5,'#b83a34')
 // Windsock post footing at NW corner inside Hesco
 dot(x-s+12,y-s+12,5,'#14191e');dot(x-s+12,y-s+12,3,'#78828a')
}
function buildBoatDock(q){
 // Pixel-art fisherman pier gear alongside the Fishing Boat berth (zero text labels).
 let {x,y}=q
 // Cast-iron pier mooring bollards with looped dock lines along east edge (x + 28)
 for(let dy of [-76,0,76]){
  let bx=x+28,by=y+dy
  box(bx-4,by-4,8,8,'#13181e');box(bx-3,by-3,6,6,'#3a424a');dot(bx,by,2.2,'#88929a');box(bx-1,by-4,2,8,'#262c32')
 }
 // Weathered tackle chest & coiled hawser rope north end of pier
 furnitureRect(x-30,y-96,22,15)
 pixPanel(x-30,y-96,22,15,'#364e5c',{shadow:true,cut:1,mat:'metal',seed:x+y})
 box(x-28,y-93,18,2,'#7aa0b2');box(x-22,y-89,6,2,'#d4c288')
 // Coiled hemp mooring line on pier planks
 let rx=x-20,ry=y-62
 for(let rr of [9,7,5,3]){ctx.strokeStyle=rr%2?'#8c744e':'#b29668';ctx.lineWidth=2;ctx.beginPath();ctx.arc(rx,ry,rr,0,pi*2);ctx.stroke()}
 // Stacked wooden iced fish crates & lobster trap south end of berth
 furnitureRect(x-30,y+12,26,34)
 cargoCrate(x-30,y+12,26,18,'#7c5c3a')
 cargoCrate(x-28,y+32,22,16,'#6a4d32')
 // Slatted timber crab/lobster trap with orange marker buoy
 pixPanel(x-29,y+56,24,20,'#5e462e',{shadow:true,mat:'wood',seed:x+56})
 for(let k=3;k<22;k+=4)box(x-29+k,y+58,1,16,'#2b1e14')
 box(x-16,y+62,8,10,'#d44c2a');box(x-15,y+63,6,2,'#ff9668')
 // Lifebuoy ring on pier railing
 dot(x+14,y+68,7,'#161b20');dot(x+14,y+68,6,'#d84c2a');dot(x+14,y+68,3,'#332b2c')
 for(let [lx,ly] of [[14,62],[14,73],[8,68],[19,68]])box(x+lx-1,y+ly-1,2,2,'#e6e0cc')
}
citySteps.push(()=>{
for(let q of extractSites){
 let old=ctx;ctx=floor.getContext('2d')
 if(q.id==='west')buildWest(q);else if(q.id==='east')buildEast(q);else buildBoatDock(q)
 ctx=old
}
})
