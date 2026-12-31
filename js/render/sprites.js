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
const FOL_PALS={
 oak:['#09110a','#122014','#1c311c','#294527','#3a5c32','#517641'],
 box:['#08100a','#101d13','#182d1d','#244226','#335731','#4a713f'],
 moss:['#0b120a','#152212','#21331a','#2f4723','#425e2e','#5b793d'],
 pine:['#070f0b','#0d1c15','#152b20','#1f3d2d','#2b523b','#3d694c'],
 autumn:['#140f09','#261b0e','#3e2c15','#5c401c','#7c5826','#9b7334'],
 dry:['#140f0a','#231a10','#362818','#4c3821','#634a2c','#7e613a']
}
// Organic pixel-art foliage field: renders layered, serrated leaf clusters with natural
// outer silhouette, inter-bough ambient occlusion, woody twig hints and dappled leaf texture.
function renderFoliage(S,clusters,pal,R,{sprigs=12}={}){
 let W=S.w,H=S.h,N=W*H
 let ht=new Float32Array(N),grp=new Uint16Array(N)
 clusters.forEach((cl,ci)=>{
  let {x:cx,y:cy,rx,ry,tier=1,phase=0,lobes=5,spike=0}=cl
  let radX=Math.max(2,Math.ceil(rx*1.35)),radY=Math.max(2,Math.ceil(ry*1.35))
  let x0=Math.max(0,Math.floor(cx-radX)),x1=Math.min(W-1,Math.ceil(cx+radX))
  let y0=Math.max(0,Math.floor(cy-radY)),y1=Math.min(H-1,Math.ceil(cy+radY))
  for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
   let dx=(px-cx)/Math.max(1,rx),dy=(py-cy)/Math.max(1,ry)
   let r=Math.hypot(dx,dy);if(r>1.28)continue
   let a=Math.atan2(dy,dx)
   let lobe=.84+.15*Math.sin(a*lobes+phase)+.09*Math.cos(a*(lobes+2)-phase*1.4)
   if(spike>0){
    // Starburst conifer boughs: deeper narrow needle-frond valleys and pointed tips
    let star=Math.abs(Math.cos((a+phase)*lobes*.5))
    lobe=(1-spike)*.88+spike*(.42+.68*Math.pow(star,1.4))
   }
   let jitter=(((px*97^py*193^(ci*53))&7)/7-.5)*.14
   let lim=lobe+jitter
   if(r<=lim){
    let q=r/Math.max(.15,lim)
    let h=tier+(1-q*q)*.78+(-dx-dy)*.12
    let idx=py*W+px
    if(h>ht[idx]){ht[idx]=h;grp[idx]=ci+1}
   }
  }
  // Tiny protruding leaf tips around outer perimeter to break up geometric curves
  for(let s=0;s<sprigs;s++){
   let a=phase+s*(pi*2/Math.max(1,sprigs))+(R()-.5)*.35
   let ex=Math.round(cx+Math.cos(a)*rx*(.88+R()*.22)),ey=Math.round(cy+Math.sin(a)*ry*(.88+R()*.22))
   if(ex<1||ex>=W-1||ey<1||ey>=H-1)continue
   let idx=ey*W+ex
   if(ht[idx]<=tier){ht[idx]=tier+.16;grp[idx]=ci+1}
   if(R()<.55){
    let ex2=Math.round(ex+Math.cos(a)),ey2=Math.round(ey+Math.sin(a))
    if(ex2>=1&&ex2<W-1&&ey2>=1&&ey2<H-1){let i2=ey2*W+ex2;if(ht[i2]<=tier){ht[i2]=tier+.08;grp[i2]=ci+1}}
   }
  }
 })
 let minT=1e9,maxT=-1e9
 for(let i=0;i<N;i++)if(ht[i]>0){if(ht[i]<minT)minT=ht[i];if(ht[i]>maxT)maxT=ht[i]}
 let span=Math.max(.35,maxT-minT)
 for(let py=0;py<H;py++)for(let px=0;px<W;px++){
  let idx=py*W+px,h=ht[idx];if(h<=0)continue
  let g=grp[idx]
  // Only true exterior pixels (or tiny canopy gaps) get the dark botanical outline
  let edge=px===0||px===W-1||py===0||py===H-1||!ht[idx-1]||!ht[idx+1]||!ht[idx-W]||!ht[idx+W]
  if(edge){S.set(px,py,pal[0]);continue}
  // Inter-bough ambient occlusion when tucked under a higher overlapping bough
  let ao=0
  for(let ni of [idx-1,idx+1,idx-W,idx+W,idx-W-1]){
   if(grp[ni]&&grp[ni]!==g&&ht[ni]-h>.12)ao-=.28
  }
  // Micro botanical leaf scales (2x1 / 1x1 alternating leaf flecks) for crisp realistic canopy grain
  let leaf=(Math.floor(px/2)*73+py*151^(g*37))&15
  let hash=leaf/15-.5
  // Broken clusters of light on the outer leaf fans.
  const patch=(Math.imul((px>>2)+g,719)^Math.imul((py>>2)+g,313))&15
  let norm=(h-minT)/span+ao+hash*.32+(patch-7.5)*.016
  let si=norm<.20?1:norm<.44?2:norm<.68?3:norm<.87?4:5
  S.set(px,py,pal[si])
 }
}
// Paint an organic multi-stemmed bush filling area (x0, y0, bw, bh) with optional twig gaps.
function paintBushArea(S,x0,y0,bw,bh,R,pal,density=1){
 // Thin dark woody branches peeking underneath foliage gaps
 let cx=x0+bw/2,cy=y0+bh/2,twigs=Math.max(4,Math.round((bw+bh)/12))
 for(let k=0;k<twigs;k++){
  let a=k*(pi*2/twigs)+(R()-.5)*.45,len=Math.min(bw,bh)*.44*(.6+R()*.4)
  for(let s=1;s<=len;s+=1){
   let tx=Math.round(cx+Math.cos(a)*s),ty=Math.round(cy+Math.sin(a)*s)
   if(tx>=x0&&tx<x0+bw&&ty>=y0&&ty<y0+bh)S.set(tx,ty,s<len*.5?'#2a1e16':'#3d2c1e')
  }
 }
 let clusters=[],cols=Math.max(2,Math.round(bw/9*density)),rows=Math.max(2,Math.round(bh/8*density))
 for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){
  let fx=(cols===1?.5:q/(cols-1)),fy=(rows===1?.5:r/(rows-1))
  let lx=x0+3+fx*Math.max(1,bw-6)+(R()-.5)*4
  let ly=y0+3+fy*Math.max(1,bh-6)+(R()-.5)*4
  let distC=Math.hypot(fx-.5,fy-.5)
  let tier=.55+(1-distC)*.7+R()*.35
  clusters.push({
   x:lx,y:ly,
   rx:4.2+R()*3.2,ry:3.8+R()*2.8,
   tier,phase:R()*pi*2,lobes:4+Math.floor(R()*3)
  })
 }
 // Add 2-3 elevated central crown leaf mounds for organic domed silhouette
 let crowns=Math.max(2,Math.round(bw*bh/280))
 for(let c=0;c<crowns;c++){
  clusters.push({
   x:x0+bw*(.25+R()*.5),y:y0+bh*(.25+R()*.5),
   rx:4.5+R()*3,ry:4+R()*2.5,
   tier:1.25+R()*.35,phase:R()*pi*2,lobes:5
  })
 }
 renderFoliage(S,clusters,pal,R,{sprigs:Math.max(4,Math.round(6*density))})
}
// Integer disc helper for non-foliage round shapes (e.g. rope spools).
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
   let pal=[FOL_PALS.box,FOL_PALS.moss,FOL_PALS.oak][k%3]
   paintBushArea(S,x+1,4,bw-2,H-8,R,pal,1.05)
   // Stray leaf shoots & dark twig tips breaking over planter edge
   for(let i=0;i<6;i++){
    let px=x+2+Math.floor(R()*Math.max(1,bw-4)),py=3+Math.floor(R()*Math.max(1,H-6))
    if(!S.get(px,py))S.set(px,py,i%3?pal[4]:'#2c1f16')
   }
  }else if(kind==='flowers'){
   // Leafy understory bed + wild botanical blossom clusters
   paintBushArea(S,x+2,5,bw-4,H-10,R,FOL_PALS.moss,.92)
   let bloom=[
    ['#541d26','#a83c48','#e67b85'],
    ['#523e14','#b88228','#f2c45a'],
    ['#342a52','#6b589e','#a898dc'],
    ['#52563c','#9ea882','#e4e6cf']
   ][k%4]
   let nFl=Math.max(5,Math.round((bw*H)/45))
   for(let f=0;f<nFl;f++){
    let fx=x+4+Math.floor(R()*Math.max(1,bw-8)),fy=7+Math.floor(R()*Math.max(1,H-14))
    S.set(fx,fy,bloom[0]);S.set(fx+1,fy,bloom[1]);S.set(fx,fy+1,bloom[1])
    if(R()<.65)S.set(fx-1,fy,bloom[1]);if(R()<.55)S.set(fx,fy-1,bloom[2])
    S.set(fx+1,fy+1,bloom[2])
   }
  }else{
   let pal=[['#3d1814','#8f2d23','#cf5545'],['#473212','#ad6a20','#e69f42'],['#233818','#446b2f','#7da852'],['#2d1c2e','#5c365c','#966292']]
   let [dk,mid,hi]=pal[k%pal.length]
   for(let py=7;py<H-7;py+=5)for(let px=x+4;px<x+bw-5;px+=5){
    let ox=Math.round((R()-.5)*2),oy=Math.round((R()-.5)*2)
    S.box(px+ox,py+oy,4,4,mid,1,{light:.24,dark:-.32,line:-.72})
    S.set(px+ox+1,py+oy+1,hi)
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
// Slatted wooden shipping crate for breakable alley & yard boxes.
function paintWoodCrate(S,w,h,R,tint='#705a42'){
 let W=w-2,H=h-2,tone=tint||'#705a42'
 S.box(1,1,W,H,tone,1,{light:.26,dark:-.34,line:-.78})
 if(W>12&&H>12){
  S.box(3,3,W-6,H-6,shadeHex(tone,-.12),0,{light:.18,dark:-.28,line:-.7})
  let hz=W>=H
  if(hz)for(let x=6;x<W-4;x+=5){S.rect(x,4,1,H-8,shadeHex(tone,-.35));S.rect(x+1,4,1,H-8,shadeHex(tone,.18))}
  else for(let y=6;y<H-4;y+=5){S.rect(4,y,W-8,1,shadeHex(tone,-.35));S.rect(4,y+1,W-8,1,shadeHex(tone,.18))}
  for(let [bx,by] of [[2,2],[W-5,2],[2,H-5],[W-5,H-5]]){S.rect(bx,by,3,3,'#242a2e');S.set(bx+1,by+1,'#8c969e')}
  if(W>=20&&H>=18){S.rect(Math.floor(W*.32),Math.floor(H*.34),7,5,'#cfc09e');S.rect(Math.floor(W*.32)+1,Math.floor(H*.34)+2,5,1,'#4d4034')}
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
  if(!q.active||q.broken||Math.abs(p.x-q.x)>530*view()+80||Math.abs(p.y-q.y)>315*view()+80)continue
  rot(q.x,q.y,(q.h>q.w?pi/2:0)+(q.turn||0),()=>{
   if(q.small)return drawSmall(q,t)
   let w=Math.max(q.w,q.h),h=Math.min(q.w,q.h),col=q.tint
   c.translate(-w/2,-h/2)
   let R=seeded((q.ox||q.x)*7+(q.oy||q.y)*13)
   let key=q.kind+'|'+w+'|'+h+'|'+col+'|'+((q.ox||q.x)%11|0)+'|'+(q.kind==='nets'?(q.looted?1:0):0)
   let spr=propSprite(key,w,h,S=>{
    if(q.kind==='rollover')paintOverturned(S,col,R)
    else if(q.kind==='baggage')paintBaggageCart(S,R)
    else if(q.kind==='seating')paintGateSeats(S,col,R)
    else if(q.kind==='works')paintSkip(S,S.w,S.h,R)
    else if(q.kind==='nets')paintNets(S,S.w,S.h,R,q.looted)
    else if(q.kind==='crates')paintWoodCrate(S,S.w,S.h,R,col)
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

// Seeded ground cover stamped into the map once. No live grass particles.
function groundTuft(x,y,variant,kind='grass'){
 variant=Math.abs(Math.floor(variant))%7
 const reed=kind==='reed',dry=kind==='dry',flower=kind==='flower'
 const spr=propSprite('tuft|'+kind+'|'+variant,24,22,S=>{
  const R=seeded(319+variant*711),pal=dry?['#302b21','#5b502e','#847447']:['#17291e','#3c5132','#647345']
  for(let i=0;i<12;i++){
   const u=8+Math.floor(R()*8),dx=R()*14-7,h=2+Math.floor(R()*(reed?15:6)),v=17+Math.floor(R()*4)
   S.set(u+1,v+1,pal[0])
   for(let j=0;j<h;j++){
    const t=j/h,a=u+Math.round(dx*t*t)
    S.set(a+1,v-j,pal[0]);S.set(a,v-j,pal[t>.68?2:1])
    if(j===h-1&&reed&&h>13)for(let k=0;k<4;k++)S.set(a,v-j-k,k===3?'#aa905c':'#66462c')
    if(j===h-1&&flower&&i%4===1){
     S.set(a,v-j-1,variant%2?'#d4bd80':'#c2bdb0');S.set(a+1,v-j,'#ac7d3b')
    }
   }
  }
 },false)
 ctx.drawImage(spr,Math.round(x)-12,Math.round(y)-19)
}

function meadowSkin(x,y,w,h,seed){
 const R=seeded(seed)
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 for(let i=0;i<w*h/2900;i++){
  const a=x+R()*w,b=y+R()*h,dry=R()<.24,spread=12+R()*38
  const shade=dry?'#73523542':i%2?'#69723829':'#0e201968'
  for(let j=0;j<36;j++){
   const u=a+(R()+R()-1)*spread,v=b+(R()+R()-1)*spread*.65
   box(u,v,3+Math.floor(R()*9),1+Math.floor(R()*4),shade)
   if(j%6===0)groundTuft(u,v,j/6,dry?'dry':j===0&&i%5===0?'flower':'grass')
  }
 }
 ctx.restore()
}

// Side panel exposed by a rollover. Generated once per paint variant.
function paintOverturned(S,col,R){
 const ink='#181b20',steel='#707373',rim='#adb1aa',rust='#805336'
 S.box(3,31,144,12,'#454247',2)
 S.box(1,3,100,37,col,2)
 for(let x=7;x<99;x+=7){
  S.rect(x,5,1,29,shadeHex(col,-.14));S.rect(x+1,5,1,29,shadeHex(col,.14))
 }
 S.rect(3,15,96,10,'#84382d');S.rect(3,25,96,2,'#e1ac62')
 for(let x=4;x<100;x+=8){
  S.set(x,6,ink);S.set(x,34,ink);S.rect(x,37,4,2,x%16===4?'#b54b30':'#d2ccb1')
 }
 // Northline freight stencil
 const letters=['111101101101101','111101101101111','110101110101101','111010010010010','101101111101101','100100100100111','111010010010111','111101101101101','111100110100111']
 letters.forEach((bits,i)=>{for(let k=0;k<15;k++)if(bits[k]==='1')S.set(23+i*6+k%3,17+Math.floor(k/3),'#f2e1c0')})
 S.box(103,6,29,34,'#9e4938',3);S.box(128,20,21,21,'#91402e',3)
 S.box(106,9,23,28,'#ad503a',2);S.box(108,11,19,13,'#24343c',2)
 for(let y=12;y<22;y++)S.rect(111+Math.floor((21-y)*.8),y,3,'#4e6367')
 S.rect(109,26,6,2,ink);S.rect(110,26,4,1,rim)
 S.box(126,14,5,9,steel,1);S.rect(129,21,17,2,'#d27a4c')
 S.rect(145,25,3,6,'#ffe3a4');S.box(145,34,6,7,steel,1)
 S.box(94,39,22,9,steel,2);S.rect(97,40,2,7,ink);S.rect(110,40,2,7,ink)
 for(let j=0;j<120;j++)S.rect(4+R()*137,27+R()*10,1+R()*3,1,j%3?rust:shadeHex(col,-.28))
 for(const x of [18,39,132]){
  for(const [r,color] of [[10,ink],[8,'#353537'],[6,ink],[5,rim],[3,'#555457'],[2,ink]]){
   for(let y=-r;y<=r;y++){
    const w=Math.floor(Math.sqrt(r*r-y*y))
    S.rect(x-w,43+y,w*2+1,1,color)
   }
  }
  for(let j=0;j<6;j++)S.set(x+4*Math.cos(j*pi/3),43+4*Math.sin(j*pi/3),ink)
 }
}
function paintBaggageCart(S,R){
 const rim='#aeb6b2',coal='#232932',gold='#da9d3f'
 S.box(1,2,71,38,'#53606a',2);S.box(4,5,65,32,coal,1)
 S.box(71,17,6,7,rim,1)
 for(let x=6;x<68;x+=5)S.rect(x,6,2,29,'#384048')
 for(let i=0;i<6;i++){
  const x=6+i%3*21,y=6+Math.floor(i/3)*15
  const tint=['#ac633c','#566a7c','#516754','#773844','#997c53','#475063'][Math.floor(R()*6)]
  S.box(x,y,19,14,tint,2)
  S.rect(x+6,y,7,2,coal);S.rect(x+8,y+1,4,1,rim)
  for(const v of [3,15])S.rect(x+v,y+2,1,10,shadeHex(tint,-.5))
  S.rect(x+10,y+3,4,3,'#eae1cc');S.rect(x+11,y+4,2,1,coal)
 }
 for(const y of [3,37])for(let x=4;x<66;x+=9)S.rect(x,y,5,2,gold)
 for(const x of [2,25,46,68]){S.box(x,1,4,40,rim,1);S.rect(x+1,4,2,33,'#65707a')}
}

function paintGateSeats(S,col,R){
 const steel='#94a4ac',dark='#252f37'
 S.box(1,13,112,7,steel,1)
 for(const x of [9,97])S.box(x,4,6,29,dark,1)
 for(let i=0;i<4;i++){
  const x=3+i*27
  S.box(x,3,26,30,dark,3)
  S.box(x+1,9,24,22,col,2)
  S.box(x+1,2,24,8,shadeHex(col,.1),2)
  S.rect(x+3,10,20,2,shadeHex(col,-.36))
  for(let j=0;j<10;j++)S.set(x+4+R()*17,13+R()*14,shadeHex(col,.25))
  if(R()<.26){
   S.box(x+6,15,12,8,'#ded4bb')
   S.rect(x+14,16,1,6,'#ae3d2a');S.rect(x+8,17,5,2,'#696961')
  }
 }
 for(let j=0;j<=4;j++){
  S.box(1+j*27,7,4,20,steel,1)
  S.rect(2+j*27,10,2,14,'#38434b')
 }
}
