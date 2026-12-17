const propSprites=new Map()
function propSprite(key,w,h,paint,shadow=true){
 let hit=propSprites.get(key)
 if(hit)return hit
 let W=Math.max(4,Math.ceil(w)+2),H=Math.max(4,Math.ceil(h)+2)
 let S=pixSheet(W,H)
 paint(S,W,H)
 let out=S.canvas(shadow,0)
 propSprites.set(key,out)
 return out
}
function stampSprite(spr,dx,dy){
 let sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false
 c.drawImage(spr,Math.round(dx),Math.round(dy))
 c.imageSmoothingEnabled=sm
}
// Integer pixel-art foliage cluster built from notched organic leaf shapes (no smooth circles).
function pxLeafCluster(S,cx,cy,rx,ry,dk,mid,hi,R){
 let rows=[]
 for(let j=-ry;j<=ry;j++){
  let t=j/Math.max(1,ry),hw=Math.round(rx*Math.sqrt(Math.max(0,1-t*t))-(R()<.45?0:1))
  if(hw>=0)rows.push([Math.round(cy+j),Math.round(cx-hw),Math.round(cx+hw)])
 }
 S.part(rows,mid,{light:.26,dark:-.34,line:-.74})
 S.rect(Math.round(cx-rx*.4),Math.round(cy-ry*.45),Math.max(1,Math.round(rx*.55)),Math.max(1,Math.round(ry*.4)),hi)
 S.rect(Math.round(cx+rx*.1),Math.round(cy+ry*.2),Math.max(1,Math.round(rx*.4)),1,dk)
}
// Industrial steel construction skip / rubble container (clean chevrons, angular debris, beacons).
function paintSkip(S,w,h,R){
 let W=w-2,H=h-2
 S.box(1,1,W,H,'#3b444c',1,{light:.24,dark:-.34,line:-.78})
 // Steel side ribs
 for(let x=10;x<W-10;x+=12){S.rect(x,2,2,H-4,'#252c33');S.rect(x+2,2,1,H-4,'#5d6870')}
 // Painted hazard chevron bumpers on both ends
 for(let x of [2,W-10]){
  S.box(x,2,8,H-4,'#22262b',0,{light:.14,dark:-.3,line:-.75})
  for(let y=3;y<H-3;y+=2){
   let stripe=((y+(x>8?1:0))>>1)%2
   S.rect(x+1,y,6,1,stripe?'#d69028':'#1d2126')
   if(stripe)S.rect(x+1,y,2,1,'#f0be58')
  }
 }
 // Recessed rubble bed
 S.rect(11,4,W-22,H-8,'#13171c');S.rect(12,5,W-24,H-10,'#1b2027')
 // Angular pixel concrete chunks, brick fragments & rusted rebar inside
 let nChunks=Math.max(10,Math.floor((W-24)*(H-10)/34))
 for(let i=0;i<nChunks;i++){
  let cw=4+Math.floor(R()*5),ch=3+Math.floor(R()*4)
  let cx=13+Math.floor(R()*Math.max(1,W-26-cw)),cy=6+Math.floor(R()*Math.max(1,H-12-ch))
  let roll=R(),col=roll<.55?['#565c61','#686e72','#464b50'][i%3]:roll<.82?'#7d4332':'#615242'
  S.box(cx,cy,cw,ch,col,0,{light:.26,dark:-.32,line:-.72})
 }
 // Protruding steel rebar & scrap pipe struts
 for(let i=0;i<3;i++){
  let rx=16+Math.floor(R()*Math.max(1,W-42)),ry=7+Math.floor(R()*Math.max(1,H-16))
  for(let k=0;k<7;k++)S.set(rx+k,ry+(k%3===0?1:0),i%2?'#8c959c':'#8a4c2d')
 }
}
// Street planter compartments: lush hedged boxwood, flower beds & market produce crates.
function paintCrates(S,w,h,R,kind){
 let W=w-2,H=h-2
 S.box(1,1,W,H,'#4a392b',0,{light:.22,dark:-.32,line:-.78})
 for(let y=3;y<H-3;y+=5)S.rect(2,y,W-4,1,'#291f17')
 let n=4,cw=Math.floor((W-6)/n)
 for(let k=0;k<n;k++){
  let x=4+k*cw,bw=k===n-1?W-2-x:cw-2
  S.box(x,3,bw,H-6,'#68513c',0,{light:.26,dark:-.3,line:-.72})
  S.rect(x+2,5,bw-4,H-10,'#17130f')
  if(kind==='hedge'){
   let pals=[['#18291b','#2d4a31','#588248'],['#1c2e20','#335235','#648f4d'],['#21331e','#3c5936','#6d9953']]
   let [dk,mid,hi]=pals[k%pals.length]
   let rows=Math.max(2,Math.round((H-12)/6)),cols=Math.max(2,Math.round((bw-6)/6))
   for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){
    let lx=x+4+q*(bw-8)/Math.max(1,cols-1)+(R()-.5)*2
    let ly=7+r*(H-14)/Math.max(1,rows-1)+(R()-.5)*2
    pxLeafCluster(S,lx,ly,4+Math.floor(R()*2),3+Math.floor(R()*2),dk,mid,hi,R)
   }
   // Leafy pixel shoots peeking over rim
   for(let i=0;i<5;i++){
    let px=x+3+Math.floor(R()*Math.max(1,bw-6)),py=5+Math.floor(R()*Math.max(1,H-10))
    S.set(px,py,hi);S.set(px+1,py+1,dk)
   }
  }else{
   let pal=kind==='flowers'
    ?[['#38262d','#993f4c','#df7882'],['#40341a','#b87a2c','#f2bf58'],['#2b2640','#5e538c','#9c8fd4'],['#303a28','#728554','#c4cca6']]
    :[['#3d1814','#8f2d23','#cf5545'],['#473212','#ad6a20','#e69f42'],['#233818','#446b2f','#7da852'],['#2d1c2e','#5c365c','#966292']]
   let [dk,mid,hi]=pal[k%pal.length]
   for(let py=7;py<H-7;py+=5)for(let px=x+4;px<x+bw-5;px+=5){
    let ox=Math.round((R()-.5)*2),oy=Math.round((R()-.5)*2)
    if(kind==='flowers'){
     S.box(px+ox,py+oy,4,4,'#2f4a2a',0,{light:.18,dark:-.3,line:-.72})
     S.rect(px+ox+1,py+oy+1,2,2,mid);S.set(px+ox+1,py+oy+1,hi)
    }else{
     S.box(px+ox,py+oy,4,4,mid,1,{light:.24,dark:-.32,line:-.72})
     S.set(px+ox+1,py+oy+1,hi)
    }
   }
  }
 }
}
// Dockside harbor gear pallet: clean concentric pixel rope coils, pleated trawl net & orange floats.
function paintNets(S,w,h,R,looted){
 let W=w-2,H=h-2
 S.box(1,1,W,H,'#463729',0,{light:.22,dark:-.34,line:-.78})
 for(let y=3;y<H-2;y+=5)S.rect(2,y,W-4,1,'#291f16')
 S.rect(3,3,W-6,H-6,'#1a1510')
 let r=Math.min(13,Math.floor((H-8)/2))
 // Coiled Manila hemp rope spools on left & right ends
 for(let cx of [r+5,W-r-5]){
  for(let ring=r;ring>=4;ring-=2){
   let col=ring%4===0?'#997c52':'#735a38'
   pxLeafCluster(S,cx,H/2,ring,ring,'#473620',col,'#c4a672',()=>.5)
  }
  S.rect(cx-2,Math.floor(H/2)-2,4,4,'#14100d')
 }
 // Center folded trawl net weave & orange cork buoys
 let nx=2*r+9,nw=W-nx*2
 if(nw>10){
  if(!looted){
   S.box(nx,4,nw,H-8,'#3a524b',1,{light:.22,dark:-.32,line:-.74})
   for(let j=5;j<H-5;j+=3)for(let i=nx+2;i<nx+nw-2;i+=4){
    S.set(i+((j%6)===5?0:1),j,'#688a7d');S.set(i+1,j+1,'#21302c')
   }
   for(let k=0;k<3;k++){
    let fx=nx+4+Math.floor(k*(nw-12)/2),fy=6+((k*7)%Math.max(4,H-18))
    S.box(fx,fy,6,6,'#d15f34',1,{light:.32,dark:-.34,line:-.76});S.rect(fx+1,fy+1,2,1,'#f5aa76')
   }
  }else{
   for(let x=nx;x<nx+nw;x+=6)S.rect(x,4,4,H-8,'#33281e')
   S.box(nx+2,6,Math.min(12,nw-4),8,'#2c403a',1,{light:.16,dark:-.3,line:-.7})
  }
 }
}
// Freight shipping crate & enameled medical field chest.
function paintFreight(S,w,h,R,tint,aid){
 let W=w-2,H=h-2
 if(aid){
  S.box(1,1,W,H,'#888e80',1,{light:.28,dark:-.3,line:-.76})
  for(let x=10;x<W-6;x+=18){S.rect(x,2,2,H-4,'#5a5e54');S.rect(x+2,2,1,H-4,'#b2b6a8')}
  // Crimson medical cross emblem & side clasps
  let mx=Math.floor(W/2),my=Math.floor(H/2)
  S.rect(mx-9,my-4,18,8,'#1c1818');S.rect(mx-4,my-9,8,18,'#1c1818')
  S.rect(mx-8,my-3,16,6,'#9e3630');S.rect(mx-3,my-8,6,16,'#9e3630')
  S.rect(mx-7,my-3,14,1,'#d45b52');S.rect(mx-2,my-7,4,1,'#d45b52')
  for(let bx of [Math.floor(W*.25),Math.floor(W*.75)-3]){S.rect(bx,H-3,4,2,'#2a2e32');S.rect(bx+1,H-2,2,1,'#b8c0c4')}
 }else{
  S.box(1,1,W,H,tint,0,{light:.24,dark:-.32,line:-.78})
  for(let x=5;x<W-4;x+=5){S.rect(x,3,2,H-6,shadeHex(tint,-.28));S.rect(x+2,3,1,H-6,shadeHex(tint,.18))}
  for(let [bx,by] of [[2,2],[W-6,2],[2,H-6],[W-6,H-6]]){S.rect(bx,by,4,4,'#22262a');S.set(bx+1,by+1,'#7d868e')}
  S.box(10,Math.floor(H/2)-5,13,9,'#cfc7a6',0,{light:.18,dark:-.25,line:-.7});S.rect(12,Math.floor(H/2)-2,9,1,'#4c463c')
  for(let bx of [W-12,W-7])S.rect(bx,2,3,H-4,'#262a2e')
 }
}
// Outdoor patio umbrella tables & bistro sideboard.
function paintCafe(S,w,h,col){
 let W=w-2,H=h-2
 // Center cedar sideboard counter
 S.box(Math.floor(W/2)-5,4,10,H-8,'#5c4330',0,{light:.26,dark:-.32,line:-.76})
 S.rect(Math.floor(W/2)-2,8,4,4,'#d9d2be');S.rect(Math.floor(W/2)-1,9,2,2,'#4a3022')
 // Left & right scalloped patio umbrellas
 let r=Math.min(16,Math.floor(H/2)-2),c2=shadeHex(col,.22),cream='#998c74'
 for(let cx of [r+3,W-r-3]){
  let cy=Math.floor(H/2),rows=[]
  for(let j=-r;j<=r;j++){
   let t=j/r,hw=Math.round(r*Math.sqrt(Math.max(0,1-t*t)))
   rows.push([cy+j,cx-hw,cx+hw])
  }
  S.part(rows,col,{light:.24,dark:-.34,line:-.8})
  for(let j=-r+2;j<=r-2;j++)for(let i=-r+2;i<=r-2;i++){
   if(i*i+j*j>=(r-1)*(r-1))continue
   let sect=Math.floor((Math.atan2(j,i)+pi)/(pi/4))&1
   if(sect)S.set(cx+i,cy+j,i+j<-2?shadeHex(cream,.15):cream)
   else if(i+j<-4)S.set(cx+i,cy+j,c2)
  }
  S.box(cx-2,cy-2,5,5,'#473528',1,{light:.28,dark:-.32,line:-.76});S.set(cx-1,cy-1,'#d4c6ab')
 }
}
// Small physics objects: steel drum, wheelie bin, rugged case, shopping trolley, worklight, radio.
function paintDrum(S,R,tint){
 let rows=[[2,7,14],[3,5,16],[4,4,17],[5,3,18],[6,3,18],[7,2,19],[8,2,19],[9,2,19],[10,2,19],[11,2,19],[12,2,19],[13,2,19],[14,2,19],[15,3,18],[16,3,18],[17,4,17],[18,5,16],[19,7,14]]
 S.part(rows,tint,{light:.3,dark:-.34,line:-.8})
 let lid=[[5,8,13],[6,6,15],[7,5,16],[8,5,16],[9,5,16],[10,5,16],[11,5,16],[12,5,16],[13,5,16],[14,5,16],[15,6,15],[16,8,13]]
 S.part(lid,shadeHex(tint,-.18),{light:.18,dark:-.28,line:-.65})
 S.box(12,7,3,3,'#2a3036',0);S.set(13,8,'#aab2b8');S.box(7,12,2,2,'#262b30',0);S.rect(7,7,3,1,shadeHex(tint,.36))
}
function paintBin(S,R,looted){
 S.box(1,3,24,18,'#2a3c34',1,{light:.24,dark:-.34,line:-.78})
 if(looted){
  S.rect(3,5,20,14,'#111714')
  for(let i=0;i<5;i++)S.box(5+Math.floor(R()*11),6+Math.floor(R()*8),4,3,'#262d2a',0,{light:.14,dark:-.25,line:-.65})
  // Flip-top plastic lid folded over rear hinge
  S.box(1,0,24,5,'#3d5549',0,{light:.28,dark:-.3,line:-.76});S.rect(4,1,18,1,'#5c7a6a')
 }else{
  S.box(2,4,22,16,'#364d42',0,{light:.24,dark:-.32,line:-.74})
  for(let x of [7,13,19])S.rect(x,5,1,14,'#1c2922')
  S.rect(22,4,3,16,'#1a241f');S.rect(23,6,1,12,'#4c6356')
  S.rect(8,16,10,3,'#161c1d');S.rect(10,17,6,1,'#8d9896')
 }
}
function paintCase(S,R,looted,tint){
 S.box(1,3,24,18,looted?'#1b1d20':tint,1,{light:.26,dark:-.34,line:-.78})
 if(looted){
  S.rect(3,7,20,12,'#14161a');S.rect(4,8,18,10,'#24272d')
  // Hinged lid folded cleanly behind rear edge
  S.box(1,0,24,7,tint,0,{light:.26,dark:-.3,line:-.76})
  for(let bx of [5,18])S.rect(bx,6,3,2,'#b89c68')
 }else{
  for(let y of [7,11,15])S.rect(3,y,20,1,shadeHex(tint,-.3))
  S.rect(9,1,8,3,'#1e1a16');S.rect(10,1,6,1,'#6b6158')
  for(let [cx,cy] of [[2,4],[21,4],[2,17],[21,17]])S.rect(cx,cy,3,3,'#1d1f22')
  for(let bx of [6,18]){S.rect(bx,18,3,3,'#161a1e');S.rect(bx+1,19,1,1,'#c7ad78')}
 }
}
function paintCart(S,R,looted){
 for(let [wx,wy] of [[2,1],[20,1],[2,17],[20,17]])S.rect(wx,wy,3,3,'#13171c')
 S.box(2,2,21,16,'#667178',0,{light:.26,dark:-.34,line:-.78})
 S.rect(4,4,17,12,'#22282e')
 for(let x=5;x<20;x+=3)S.rect(x,4,1,12,'#88939a')
 for(let y=5;y<15;y+=3)S.rect(4,y,17,1,'#5c666e')
 S.rect(0,2,3,16,'#8c382c');S.rect(1,2,1,16,'#d16e4e')
 if(!looted){S.box(8,5,8,7,'#735e40',0,{light:.2,dark:-.3,line:-.7});S.box(13,10,5,4,'#384f3d',0,{light:.2,dark:-.3,line:-.7})}
}
// Rugged construction LED floodlight / worklight on skid cage.
function paintLantern(S,on){
 // Outer welded steel base rails & bumper feet
 S.box(2,1,20,20,'#2c343d',1,{light:.26,dark:-.34,line:-.8})
 S.rect(4,3,14,16,'#181d24')
 // Carry handle & rear cooling fins
 S.rect(2,7,3,8,'#606c75');S.rect(3,8,1,6,'#9aa6ae')
 // Yellow industrial housing
 S.box(6,3,14,16,'#c98522',1,{light:.3,dark:-.34,line:-.78})
 for(let j=6;j<=15;j+=3)S.rect(7,j,6,1,'#5c3e12')
 // Front twin floodlight glass guard & LED emitter bays
 S.box(16,2,7,18,'#2a313a',0,{light:.24,dark:-.32,line:-.78})
 for(let ry of [4,12]){
  S.rect(18,ry,4,6,on?'#ffd25e':'#26343e')
  S.rect(19,ry+1,2,4,on?'#fff7cc':'#486273')
  if(!on)S.set(19,ry+1,'#9fd0de')
 }
 S.rect(17,10,4,2,'#14181f')
}
// Rugged portable field radio / tactical transceiver.
function paintRadio(S,state){
 let playing=state==='play',dim=state==='loot'
 // Hinged metal top guard handle
 S.box(3,1,19,4,'#39403e',0,{light:.24,dark:-.3,line:-.78})
 S.rect(5,2,15,2,'#15191a')
 // Olive-slate armored casing
 S.box(2,4,22,15,'#4c5442',1,{light:.28,dark:-.34,line:-.78})
 // Perforated speaker grille (left)
 S.rect(4,7,10,10,'#171b18')
 for(let y=8;y<16;y+=2)for(let x=5;x<13;x+=2)S.set(x,y,'#404842')
 // Illuminated frequency screen (top right)
 S.rect(15,6,7,5,'#101818')
 S.rect(16,7,5,3,dim?'#1b2224':playing?'#d97828':'#2c5852')
 if(playing)S.rect(17,8,3,1,'#ffe07d')
 else if(!dim)S.rect(17,8,2,1,'#73d9c8')
 // Dual rotary control knobs + orange transmit LED
 S.rect(16,13,2,3,'#24292c');S.set(16,13,'#9aa2a6')
 S.rect(20,13,2,3,'#24292c');S.set(20,13,'#9aa2a6')
 S.set(15,15,playing?'#ffae42':dim?'#292d2e':'#a84232')
 // Telescoping chrome antenna rising from upper left corner
 for(let k=0;k<6;k++){S.set(4-Math.floor(k*.5),4-Math.floor(k*.7),'#13171c');S.set(5-Math.floor(k*.5),4-Math.floor(k*.7),'#bac2c6')}
}

function drawSmall(q,t){
 let kind=q.kind
 let R=seeded((q.ox||q.x)*7+(q.oy||q.y)*13)
 let tints=['#6a3a2e','#3e4e5a','#4e5236','#5a4a3a','#3a3c40']
 if(['cart','case','bin','drum'].includes(kind)){
  let tint=tints[Math.floor(R()*5)],key=kind+'|'+!!q.looted+'|'+tint+'|'+((q.ox||q.x)%7|0)
  let w=kind==='drum'?22:26,h=kind==='drum'?22:20
  let spr=propSprite(key,w,h,S=>{
   if(kind==='drum')paintDrum(S,R,tint)
   else if(kind==='bin')paintBin(S,R,q.looted)
   else if(kind==='case')paintCase(S,R,q.looted,tint)
   else paintCart(S,R,q.looted)
  })
  stampSprite(spr,-Math.floor(spr.width/2),-Math.floor(spr.height/2))
 }else if(kind==='lantern'){
  let spr=propSprite('lantern|'+(q.on?1:0),25,22,S=>paintLantern(S,!!q.on))
  stampSprite(spr,-Math.floor(spr.width/2),-Math.floor(spr.height/2))
  if(q.on)glow(10,0,22,'#ffd08796')
 }else{
  let st=q.looted?'loot':q.playing&&Math.sin(t*13)>.2?'play':'idle'
  let spr=propSprite('radio|'+st,26,20,S=>paintRadio(S,st))
  stampSprite(spr,-Math.floor(spr.width/2),-Math.floor(spr.height/2))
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
   let R=seeded((q.ox||q.x)*7+(q.oy||q.y)*13)
   let key=q.kind+'|'+w+'|'+h+'|'+col+'|'+((q.ox||q.x)%11|0)+'|'+(q.kind==='nets'?(q.looted?1:0):0)
   let spr=propSprite(key,w,h,S=>{
    if(q.kind==='works')paintSkip(S,S.w,S.h,R)
    else if(q.kind==='nets')paintNets(S,S.w,S.h,R,q.looted)
    else if(q.kind==='cargo'||q.kind==='aid')paintFreight(S,S.w,S.h,R,col,q.kind==='aid')
    else if(q.kind==='cafe')paintCafe(S,S.w,S.h,col)
    else paintCrates(S,S.w,S.h,R,q.kind)
   })
   stampSprite(spr,-1,-1)
   if(q.kind==='works')for(let [bx,phase] of [[4,0],[w-8,1]]){
    let bright=Math.sin(5*t+q.x+phase*1.7)>.32
    if(bright)glow(bx+2,h/2,16,'#ff7a2633')
    box(bx,h/2-2,4,4,'#14181e');box(bx+1,h/2-1,2,2,bright?'#ffc852':'#6a3420')
   }
   if(q.looted){
    let f=openness(q)
    if(q.kind==='cargo'||q.kind==='aid'){
     // Connected hinged top hatch opening from its rear edge into an inner bay
     let cw=Math.round(w*.44),cx=Math.floor(w*.28),ch=h-8
     let tone=q.kind==='aid'?'#888e80':col,ink=shadeHex(tone,-.78),hi=shadeHex(tone,.26)
     box(cx,4,cw,ch,'#0c1015');box(cx+2,6,cw-4,ch-4,'#1a1e24')
     for(let j=8;j<ch-2;j+=5)box(cx+3,4+j,cw-6,1,'#2d333c')
     let fold=Math.round(ch*f*.85),ly=4-fold
     box(cx,ly,cw,Math.max(4,ch-fold),ink);box(cx+1,ly+1,cw-2,Math.max(2,ch-fold-2),tone)
     box(cx+1,ly+1,cw-2,1,hi)
     for(let hx of [cx+4,cx+cw-7]){box(hx,3,3,2,'#191c20');box(hx+1,3,1,1,'#c4b98d')}
    }else if(q.kind==='cafe'){
     let depth=Math.round(11*f)
     box(w/2-3,h/2-4,12,depth+4,'#12161d');box(w/2-2,h/2-3,10,depth+2,'#362820')
     box(w/2-3,h/2-3+depth,12,3,'#916e4e');box(w/2-2,h/2-2+depth,10,1,'#e2d0b0')
    }
   }
  })
 }
}
