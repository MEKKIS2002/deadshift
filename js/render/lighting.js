function clipView(path=viewPath){if(spectating())return;c.translate(viewX,viewY);c.clip(path);c.translate(-viewX,-viewY)}
// The visibility polygon is a fan of 900 ordered rays. Test only the edge
// spanning the sample's bearing instead of walking the entire canvas path.
const sightX=new Float64Array(900),sightY=new Float64Array(900)
function inSightFan(x,y){
 const i=Math.floor((Math.atan2(y,x)+2*pi)*(450/pi))%900,j=(i+1)%900
 return (sightX[j]-sightX[i])*(y-sightY[i])>=(sightY[j]-sightY[i])*(x-sightX[i])
}
function glimpse(m){
 if(Math.abs(m.x-p.x)>480*view()||Math.abs(m.y-p.y)>270*view())return false
 let x=m.x-viewX,y=m.y-viewY-(m.lift||0)
 return inSightFan(x,y)||inSightFan(x-8,y-8)||inSightFan(x+8,y-8)||
  inSightFan(x-8,y+8)||inSightFan(x+8,y+8)
}
const cloud=document.createElement('canvas');cloud.width=480;cloud.height=246
let fog=cloud.getContext('2d')
for(let j=0;j<165;j++){
 let x=rnd(330)+75,y=rnd(126)+60,r=21+rnd(53)
 let a=.064*Math.pow(Math.sin((x-75)*pi/330),.6)*Math.sin((y-60)*pi/126)
 let grad=fog.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,'rgba(153,191,202,'+a+')');grad.addColorStop(1,'rgba(91,134,155,0)')
 fog.fillStyle=grad;fog.fillRect(x-r,y-r,2*r,2*r)
}
// Clip each pool of light to the nearby geometry. Reuse rays while the street is still.
let lampRevision=0
function lightShape(l,r,x=l.x,y=l.y,roof=null){
 let id=lampRevision+':'+x+':'+y+':'+r
 if(l.lightKey===id)return l.shadowPath
 let gates=doors.filter(g=>g.h&&!g.seeThrough&&Math.abs(g.x-x)<r+50&&Math.abs(g.y-y)<r+50)
 let path=new Path2D()
 for(let i=0;i<176;i++){
 let a=i*pi/88,u=Math.cos(a),v=Math.sin(a),limit=r
 for(let g of gates){
  if(g.angled){
   let [tx,ty,nx,ny]=gateAxis(g),den=u*nx+v*ny
   if(Math.abs(den)<1e-6)continue
   let s=((g.x-x)*nx+(g.y-y)*ny)/den
   if(s>0&&s<limit&&Math.abs((x+s*u-g.x)*tx+(y+s*v-g.y)*ty)<(g.span||48))limit=s
   continue
  }
  let s=(g.v?g.x-x:g.y-y)/(g.v?u:v)
  if(s>0&&s<limit&&Math.abs(g.v?y+s*v-g.y:x+s*u-g.x)<(g.span||48))limit=s
 }
 for(let d=3;d<limit;d+=3)if(highBlocked(x+u*d,y+v*d)){
  if(roof&&containsBody(roof,x+u*d,y+v*d))continue
  limit=roof?Math.min(limit,d+5):d;break
 }
 path.lineTo(x+u*limit,y+v*limit)
 }
 path.closePath()
 l.lightKey=id;return l.shadowPath=path
}
// Reuse clipped pools across frames, keeping only the local neighbourhood.
// Door changes invalidate the silhouette, flicker stays live on the destination.
const lampTiles=new Map(),lampKeys=new WeakMap()
function lampStamp(dest,l,style){
 const room=style==='room',mask=style==='mask',r=l.radius*(room?1.48:1.25)
 // Street flicker changes intensity, not the shape or material of the stamp.
 let keys=lampKeys.get(l)
 if(!keys||keys.x!==l.x||keys.y!==l.y||keys.radius!==l.radius||keys.col!==l.col||keys.kind!==l.kind){
  keys={x:l.x,y:l.y,radius:l.radius,col:l.col,kind:l.kind}
  lampKeys.set(l,keys)
 }
 const key=keys[style]??=style+':'+l.x+':'+l.y+':'+r+':'+l.col+':'+l.kind
 let tile=lampTiles.get(key)
 if(!tile||tile.revision!==lampRevision){
  const canvas=tile?.canvas||document.createElement('canvas')
  if(!tile)canvas.width=canvas.height=Math.ceil(r*1.3)
  const g=canvas.getContext('2d'),scale=canvas.width/(2*r)
  if(tile)g.clearRect(0,0,canvas.width,canvas.height)
  g.save()
  g.setTransform(scale,0,0,scale,(r-l.x)*scale,(r-l.y)*scale)
  g.clip(lightShape(l,r))
  g.translate(l.x,l.y)
  if(mask)g.drawImage(streetLight(),-r,-r,2*r,2*r)
  else{
   g.globalCompositeOperation='lighter'
   function layer(size,alpha){g.drawImage(glowSprite(l.col+alpha),-size,-size,size*2,size*2)}
   if(room){
    layer(l.radius*1.46,'2b');layer(l.radius*.72,'27')
    if(l.kind!=='ambient'){layer(42,'43');g.scale(1,.48);layer(22,'92')}
   }else{layer(l.radius,'53');layer(46,'44');layer(16,'8c')}
  }
  g.restore()
  if(!tile&&lampTiles.size>=80){
   const oldest=lampTiles.keys().next().value
   lampTiles.get(oldest).canvas.width=1
   lampTiles.delete(oldest)
  }
  tile={canvas,revision:lampRevision};lampTiles.set(key,tile)
 }
 if(tile.frame!==time){
  lampTiles.delete(key);lampTiles.set(key,tile);tile.frame=time
 }
 dest.drawImage(tile.canvas,l.x-r,l.y-r,2*r,2*r)
}
let torchMap
// Light vision: the same cone, faintly green. Used for the visible glow only.
let greenMap
function greenTorch(){
 if(greenMap)return greenMap
 let t=document.createElement('canvas');t.width=370;t.height=314;let g=t.getContext('2d')
 g.drawImage(torch(),0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(90,255,120,.55)';g.fillRect(0,0,370,314)
 return greenMap=t
}
function torch(){
 if(torchMap)return torchMap
 let canvas=document.createElement('canvas');canvas.width=370;canvas.height=314
 let g=canvas.getContext('2d'),im=g.createImageData(370,314)
 for(let x=1;x<370;x++)for(let j=0;j<314;j++){
 let y=j-157,r=Math.hypot(x,y),u=Math.abs(y)/(x+5)
 let edge=clamp((.45-u)/.22,0,1),end=clamp((356-r)/146,0,1)
 let beam=edge*edge*(3-2*edge)*end*end*(3-2*end)
 let hot=Math.exp(-u*u*28),k=(j*370+x)*4
 im.data[k]=255;im.data[k+1]=248;im.data[k+2]=220
 im.data[k+3]=255*beam*(.62+.37*hot)*(.96+.04*Math.cos(u*47))
 }
 g.putImageData(im,0,0);return torchMap=canvas
}

function atmosphere(t,title){
 c.save()
 let tint='#04102660',f0=EAST_GRID_X-EAST_GRID_FADE,f1=EAST_GRID_X+EAST_GRID_FADE,lhw=540*view()+120,lhh=320*view()+120
 if(typeof eastGridOut!=='undefined'&&eastGridOut&&inside(p.x,p.y)?.name!=='Blackwater Savings'&&p.x+lhw>f0){
  let g=c.createLinearGradient(f0,0,f1,0)
  g.addColorStop(0,'#04102660');g.addColorStop(1,'#02061096');tint=g
 }
 box(p.x-lhw,p.y-lhh,lhw*2,lhh*2,tint)
 if(!title&&mapName==='westbridge'&&p?.beacon){
  const pulse=Math.max(0,Math.sin(t*6.2))**2
  if(pulse>.02)box(p.x-lhw,p.y-lhh,lhw*2,lhh*2,'rgba(220,24,20,'+(0.13*pulse).toFixed(3)+')')
 }
 c.globalCompositeOperation='lighter'
 const indoors=!title&&inside(p.x,p.y)
 let _v=view(),_lx=500*_v,_ly=285*_v
 if(!title&&mapName==='westbridge'&&p?.beacon&&typeof westAlarmBeacons!=='undefined'){
  for(const b of westAlarmBeacons){
   if(Math.abs(b.x-p.x)>_lx+220||Math.abs(b.y-p.y)>_ly+220)continue
   if(!clearSight(b))continue
   const bp=Math.max(0,Math.sin(t*6.2+(b.phase||0)))**2
   if(bp<.05)continue
   c.globalAlpha=bp*.95
   glow(b.x,b.y,260,'#ff1e166e');glow(b.x,b.y,75,'#ff4a38cc')
   dot(b.x,b.y,4.5,'#ff9a88')
  }
  c.globalAlpha=1
 }
 for(let l of lights){
  let r=(l.radius||95)*(l.kind?1.35:1.52)
  if(Math.abs(l.x-p.x)>_lx+r||Math.abs(l.y-p.y)>_ly+r)continue
  if(indoors&&!spectating()&&(l.x+r<sightBounds.left||l.x-r>sightBounds.right||l.y+r<sightBounds.top||l.y-r>sightBounds.bottom))continue
  let {x,y,col,radius}=l,phase=t*1.7+x*.17+y,lv=current(l)
  if(lv<=0)continue
  const room=inside(x,y)
  if(!title&&(room||indoors)&&!clearSight(l))continue
  c.globalAlpha=(.8+.09*Math.sin(phase)+(Math.sin(phase*.8)>.985?.09*Math.sin(t*48):0))*lv
  if(l.post){lampStamp(c,l,'street');continue}
  if(room&&!title){lampStamp(c,l,'room');continue}
  if(l.kind==='ambient'){
   glow(x,y,radius*1.28,col+'32')
   continue
  }
  if(l.kind){
   glow(x,y,radius*1.32,col+'3c')
   continue
  }
  glow(x,y,radius*1.52,col+'37');glow(x,y,58,col+'50');glow(x,y,13,col+'9a')
  rot(x,y,0,()=>{c.scale(1,3.9);glow(0,13,25,col+'23')})
 }
 c.globalAlpha=1
 for(let q of movers)if(q.on&&dist(q,p)<750&&clearSight(q)){
 c.save();c.clip(lightShape(q,165));glow(q.x,q.y,162,'#ffac5363');glow(q.x,q.y,42,'#ffedb35a');c.restore()
 }
 if(!title)clipView()
 let a=aimAngle()
 if(!title)torchReturns(a)
 rot(p.x,p.y,a,()=>{
 c.scale(view(),view())
 if(!nvVision()&&!p?.torchOff){
  if(has('lamp'))c.scale(1.3,1.9);lampScale(c)
  c.globalAlpha=spectating()?0:.34*(1-.35*lampDown());c.drawImage(title?(has('nv')?greenTorch():torch()):maskedTorch(a),0,-157);c.globalAlpha=1
  glow(0,0,87,'#ffe6b52a')
 }
 if(p.flare>0)glow(muzzleTipDist(p.gun),0,150*clamp(p.flare/(p.flareDur||.064),0,1)*(p.flareScale||1),'#ff9b3849')
 })
 c.restore()
}
function mist(t){
 if(p.y>2310)return
 c.save();c.beginPath();c.rect(-OX,-OY,X,2020+OY);c.clip()
 c.imageSmoothingEnabled=true;c.globalCompositeOperation='screen'
 for(let j=0;j<185;j++){
 let x=(j*547+t*(9+(j%7)*2.7))%(X+860)-430-OX,y=(j*263)%(2050+OY)-OY+Math.sin(j+t*.23)*42
 if(Math.abs(x-p.x)>1020||Math.abs(y-p.y)>540)continue
 c.globalAlpha=.14+.065*Math.sin(t*.5+j)
 rot(x,y,.26*Math.cos(j*6.17+t*.11),()=>c.drawImage(cloud,-390,-154,780,308))
 }
 c.restore()
}
// Keep the raster scan independent of door intersections and canvas work.
// Translate once into raster space, preserving the original two-unit samples.
const rayLimits=Float64Array.from(rays,([u,v])=>Math.min(Math.abs(570*(1/(u||1e-9))),Math.abs(335*(1/(v||1e-9)))))
// An empty 32-unit cell plus a 16-unit border proves the next eight
// two-unit samples clear in every direction. Mixed cells use the exact raster.
// Discard proofs on the same geometry invalidations as the visibility polygon.
let sightCells,cellStride,sightRaster,sightWords,sightGeometry
function resetSightCells(){
 if(sightRaster!==solids){
  sightRaster=solids
  cellStride=Math.ceil(X/32)
  sightCells=new Uint8Array(cellStride*Math.ceil(Y/32))
  sightWords=X%4===0&&solids.byteOffset%4===0?new Uint32Array(solids.buffer,solids.byteOffset,solids.length/4):null
 }else sightCells.fill(0)
 sightGeometry=cellRevision
}
function classifySightCell(x,y,w,h){
 const left=(x&~31)-16,top=(y&~31)-16
 if(!sightWords||left<0||top<0||left+64>w||top+64>h)return 1
 const data=sightWords,stride=w/4,end=(top+64)*stride+left/4
 for(let i=top*stride+left/4;i<end;i+=stride){
  const row=data[i]|data[i+1]|data[i+2]|data[i+3]|data[i+4]|data[i+5]|data[i+6]|data[i+7]|
   data[i+8]|data[i+9]|data[i+10]|data[i+11]|data[i+12]|data[i+13]|data[i+14]|data[i+15]
  if(row&0x03030303)return 1
 }
 return 2
}
function sightDepth(map,w,h,x,y,u,v,limit){
 for(let l=1;l<limit;){
  const sx=Math.floor(x+u*l),sy=Math.floor(y+v*l)
  if(sx<0||sx>=w||sy<0||sy>=h)return l
  const index=(sy>>5)*cellStride+(sx>>5)
  const state=sightCells[index]||(sightCells[index]=classifySightCell(sx,sy,w,h))
  if(state===2){l+=16;continue}
  const end=Math.min(limit,l+16)
  for(;l<end;l+=2){
   const px=Math.floor(x+u*l),py=Math.floor(y+v*l)
   if(px<0||px>=w||py<0||py>=h||(map[py*w+px]&eyeLevel))return l
  }
 }
 return limit
}
let lastShadow='',shadowRevision=0,shadowX,shadowY,shadowZoom,shadowRoom,gateCodes=new Uint16Array(0)
// Conservative depth bounds: each bucket covers ten adjacent sight rays.
const sectorDepth=new Float32Array(90)
function behindRoomWall(m){
 const x=m.x-viewX,y=m.y-viewY-(m.lift||0),d2=x*x+y*y
 const radius=m.heavy||m.trip||m.stalker||m.screamer?64:46,lim=radius+24
 if(d2<=lim*lim)return false
 const d=Math.sqrt(d2)
 const mid=Math.floor((Math.atan2(y,x)+2*pi)*45/pi)%90
 const span=Math.ceil(Math.asin(radius/d)*45/pi)+1
 for(let i=mid-span;i<=mid+span;i++)if(sectorDepth[(i+90)%90]>=d-radius)return false
 return true
}
const sightBounds={left:0,right:0,top:0,bottom:0}
const gateDepth=new Float64Array(rays.length)
// Only rays in the angular span of a closed door can intersect it.
function projectGate(x,y,u,v,angled){
 const dx=u-x,dy=v-y,center=Math.atan2(y+v,x+u)
 const radius=Math.hypot(dx,dy),distance=Math.hypot(x+u,y+v)
 const half=radius>=distance?pi:Math.asin(radius/distance)
 const start=Math.floor((center-half)*450/pi),end=Math.ceil((center+half)*450/pi)
 for(let k=start;k<=end;k++){
  const i=(k+900)%900,rx=rays[i][0],ry=rays[i][1]
  let d
  if(angled){
   const den=rx*dy-ry*dx
   if(Math.abs(den)<1e-6)continue
   const q=(x*ry-y*rx)/den
   if(q<0||q>1)continue
   d=(x*dy-y*dx)/den
  }else{
   const a=1/(rx||1e-9),b=1/(ry||1e-9)
   d=Math.max(Math.min(x*a,u*a),Math.min(y*b,v*b))
   if(d>Math.min(Math.max(x*a,u*a),Math.max(y*b,v*b)))continue
  }
  if(d>=0&&d<gateDepth[i])gateDepth[i]=d
 }
}
function prepareView(){
 // Avoid allocating a map-wide state string and copying it into the beam key.
 const x=Math.round(p.x),y=Math.round(p.y),zoomKey=view(),room=shelter(p)
 const reset=!lastShadow||sightRaster!==solids||sightGeometry!==cellRevision
 let dirty=reset||x!==shadowX||y!==shadowY||zoomKey!==shadowZoom||room!==shadowRoom||gateCodes.length!==doors.length
 if(gateCodes.length!==doors.length)gateCodes=new Uint16Array(doors.length)
 for(let i=0;i<doors.length;i++){
  const gate=doors[i]
  if(Math.abs(gate.x-p.x)>910||Math.abs(gate.y-p.y)>530)continue
  const state=gate.seeThrough?0:gateState(gate)
  if(gateCodes[i]!==state){
   // A distant siege cannot change this view. Movement rebuilds it on approach.
   dirty=true
   gateCodes[i]=state
  }
 }
 if(dirty){
 if(reset)resetSightCells()
 shadowX=x;shadowY=y;shadowZoom=zoomKey;shadowRoom=room
 lastShadow=++shadowRevision
 gateDepth.fill(Infinity)
 function obstacle(x,y,w,h){
 if(x>p.x+905||x+w<p.x-905||y>p.y+525||y+h<p.y-525)return
 projectGate(x-p.x,y-p.y,x+w-p.x,y+h-p.y,false)
 }

 for(let g of doors)if(g.h>0&&!g.seeThrough){
 if(Math.abs(g.x-p.x)>910||Math.abs(g.y-p.y)>530)continue
 if(g.angled){
  if(Math.abs(gateLocal(g,p.x,p.y)[0])<2)continue
  for(let [a,b] of slits(g)){
   a*=(g.span||48)/48;b*=(g.span||48)/48
   let p0=gateStep(g,0,a),p1=gateStep(g,0,b)
   projectGate(p0.x-p.x,p0.y-p.y,p1.x-p.x,p1.y-p.y,true)
  }
  continue
 }
 if(g.v&&Math.abs(p.x-g.x)<2||!g.v&&Math.abs(p.y-g.y)<2)continue
 for(let [a,b] of slits(g)){a*=(g.span||48)/48;b*=(g.span||48)/48;
 if(g.v)obstacle(g.x-.16,g.y+a,.32,b-a)
 else obstacle(g.x+a,g.y-.16,b-a,.32)
 }
 }
 sc.globalCompositeOperation='source-over';sc.fillStyle='#020713';sc.fillRect(0,0,900,522)
 viewPath=new Path2D();viewX=p.x;viewY=p.y
 sc.globalCompositeOperation='destination-out';sc.beginPath()
 let left=0,right=0,top=0,bottom=0
 const px=p.x+OX,py=p.y+OY,zoom=view()
 sectorDepth.fill(0)
 for(let rayIndex=0;rayIndex<rays.length;rayIndex++){
 const u=rays[rayIndex][0],v=rays[rayIndex][1]
 const d=sightDepth(solids,X,Y,px,py,u,v,Math.min(zoom*rayLimits[rayIndex],gateDepth[rayIndex]))
 const sector=Math.floor(rayIndex/10)
 if(d>sectorDepth[sector])sectorDepth[sector]=d
 sightX[rayIndex]=u*d;sightY[rayIndex]=v*d
 left=Math.min(left,u*d);right=Math.max(right,u*d)
 top=Math.min(top,v*d);bottom=Math.max(bottom,v*d)
 viewPath.lineTo(u*d,v*d);sc.lineTo(450+u*(d+2)*.5,261+v*(d+2)*.5)
 }
 sightBounds.left=viewX+left-1;sightBounds.right=viewX+right+1
 sightBounds.top=viewY+top-1;sightBounds.bottom=viewY+bottom+1
 viewPath.closePath();sc.closePath();sc.fill()
 buildShadowMask()
 }
}
let hiddenFan,hiddenPath
function roomOcclusion(){
 let home=inside(p.x,p.y)
 if(!home)return
 // Apply after lighting and effects so no outlines, flashes or furniture bleed through.
 c.save()
 excludeTripods()
 c.translate(viewX,viewY)
 if(hiddenFan!==viewPath){
  hiddenFan=viewPath;hiddenPath=new Path2D(viewPath)
  hiddenPath.rect(-1000,-600,2000,1200)
 }
 c.clip(hiddenPath,'evenodd')
 box(-1000,-600,2000,1200,'#050b13')
 c.translate(-viewX,-viewY)
 if(mapName==='sunburn')sunIndirect(home)
 // Keep the lit edge of solid walls legible, without drawing hidden props.
 // Reveal walls piece by piece: only the stretches whose face you can actually see,
 // drawn from the same baked texture as the rest of the city so corners still meet.
 // Seen slices are joined across short gaps and grown a little at the ends, so a wall
 // reads as one continuous run; each slice fades in and out instead of popping.
 let now=performance.now(),fdt=Math.min(.1,(now-(roomOcclusion.t??now))/1000);roomOcclusion.t=now
 let _vw=560*view()+90,_vh=330*view()+90
 for(let r of walls){
 if(r.low||Math.abs(r.x+r.w/2-p.x)>r.w/2+_vw||Math.abs(r.y+r.h/2-p.y)>r.h/2+_vh)continue
 if(!r.seenBox&&!r.fading&&(r.x>sightBounds.right+8||r.x+r.w<sightBounds.left-8||r.y>sightBounds.bottom+8||r.y+r.h<sightBounds.top-8))continue
 if(r.shelfBox){
  let vis=0,faces=[]
  if(p.x<r.x)faces.push([r.x-3,r.y,r.x-3,r.y+r.h])
  if(p.x>r.x+r.w)faces.push([r.x+r.w+3,r.y,r.x+r.w+3,r.y+r.h])
  if(p.y<r.y)faces.push([r.x,r.y-3,r.x+r.w,r.y-3])
  if(p.y>r.y+r.h)faces.push([r.x,r.y+r.h+3,r.x+r.w,r.y+r.h+3])
  for(const [x1,y1,x2,y2] of faces){
   for(const f of [.15,.5,.85])if(clearSight({x:x1+(x2-x1)*f,y:y1+(y2-y1)*f})){vis=1;break}
   if(vis)break
  }
  let s=r.seenBox??0
  s+=(vis-s)*Math.min(1,fdt*(vis?11:2.8));r.seenBox=s<.01?0:s
  if(s){
   c.globalAlpha=s
   if(r.shelfRef&&r.shelfRef.looted&&typeof drawOpenedShelfBox==='function')drawOpenedShelfBox(r,openness(r.shelfRef))
   else c.drawImage(floor,r.x+OX,r.y+OY,r.w,r.h,r.x,r.y,r.w,r.h)
   box(r.x,r.y,r.w,r.h,'#09132248')
   c.globalAlpha=1
  }
  continue
 }
 if(r.w>18&&r.h>18)continue
 let hz=r.w>=r.h,len=hz?r.w:r.h,step=22,n=Math.ceil(len/step)
 if(!r.seen||r.seen.length!==n)r.seen=new Float32Array(n)
 // Reuse face probes between frames, while still interpolating fades every frame.
 let vis=r.faceMask
 if(!vis||vis.length!==n||now>=r.probeDue||Math.abs(p.x-r.probeX)+Math.abs(p.y-r.probeY)>10){
 r.probeX=p.x;r.probeY=p.y;r.probeDue=now+55+Math.abs(r.x+r.y)%27
 if(!vis||vis.length!==n)vis=r.faceMask=new Uint8Array(n)
 else vis.fill(0)
 let first=-1,last=-1
 for(let k=0;k<n;k++){
  let a=k*step,b=Math.min(len,a+step),x0=hz?r.x+a:r.x,y0=hz?r.y:r.y+a,w0=hz?b-a:r.w,h0=hz?r.h:b-a
  if(x0>sightBounds.right+6||x0+w0<sightBounds.left-6||
     y0>sightBounds.bottom+6||y0+h0<sightBounds.top-6)continue
  // Probe just off the face that looks toward you, at both ends and the middle.
  for(let f of [.15,.5,.85]){
   let q=hz?{x:x0+w0*f,y:p.y<r.y?r.y-3:r.y+r.h+3}:{x:p.x<r.x?r.x-3:r.x+r.w+3,y:y0+h0*f}
   if(inSightFan(q.x-viewX,q.y-viewY)&&clearSight(q)){vis[k]=1;break}
  }
  if(vis[k]){if(first<0)first=k;if(last>=0&&k-last>1&&k-last<=6)for(let j=last+1;j<k;j++)vis[j]=1;last=k}
 }
 if(first>=0){for(let j=Math.max(0,first-2);j<first;j++)vis[j]=1;for(let j=last+1;j<=Math.min(n-1,last+2);j++)vis[j]=1}
 }
 let any=false
 for(let k=0;k<n;k++){let s=r.seen[k];s+=(vis[k]-s)*Math.min(1,fdt*(vis[k]?11:2.8));r.seen[k]=s<.01?0:s;if(r.seen[k])any=true}
 r.fading=any
 if(!any)continue
 let ex=hz?1:0,ey=hz?0:1
 for(let k=0;k<n;k++){
  let s=r.seen[k];if(!s)continue
  // Merge runs with the same fade level into one draw so there are no seams.
  let j=k;while(j+1<n&&Math.abs(r.seen[j+1]-s)<.04)j++
  let a=k*step,b=Math.min(len,(j+1)*step),x0=hz?r.x+a:r.x,y0=hz?r.y:r.y+a,w0=hz?b-a:r.w,h0=hz?r.h:b-a
  c.globalAlpha=s
  c.drawImage(floor,x0-ex+OX,y0-ey+OY,w0+2*ex,h0+2*ey,x0-ex,y0-ey,w0+2*ex,h0+2*ey)
  box(x0,y0,w0,h0,'#09132240')
  k=j
 }
 c.globalAlpha=1
 }
 c.restore()
 const reach=600*view()
 for(const g of doorsNear(p.x-reach,p.y-reach,p.x+reach,p.y+reach)){
  if(!g.h||dist(p,g)>=reach)continue
  const margin=(g.span||48)*.8+4
  const near=g.x>=sightBounds.left-margin&&g.x<=sightBounds.right+margin&&
   g.y>=sightBounds.top-margin&&g.y<=sightBounds.bottom+margin
  faded(g,fadeSeen(g,near&&doorSeen(g),'_fo'),()=>rot(g.x,g.y,g.a,()=>{c.scale((g.span||48)/48,1);barricade(g)}))
 }
}
function beamDistance(angle){
 let u=Math.cos(angle),v=Math.sin(angle),limit=Math.min(565*view()/Math.abs(u),330*view()/Math.abs(v))
 // The visibility polygon includes vehicle roofs, doors and individual board gaps.
 const j=Math.floor((Math.atan2(v,u)+2*pi)*(450/pi))%900,k=(j+1)%900
 const x=sightX[j],y=sightY[j],dx=sightX[k]-x,dy=sightY[k]-y
 let lo=0,hi=limit
 for(let i=0;i<13;i++){
 let mid=(lo+hi)/2
 if(dx*(mid*v-y)>=dy*(mid*u-x))lo=mid
 else hi=mid
 }
 return lo
}
// Infected standing in the flashlight cone block a little of it: a soft shadow
// falls behind each body, fading with distance.
// Reuse a small set of tapered silhouettes across the horde.
const infectedMasks=new Map()
function infectedMask(distance){
 const bin=clamp(Math.round(distance/16),2,40)
 if(infectedMasks.has(bin))return infectedMasks.get(bin)
 const g=shadowBuffer(96,112),spread=1.1*(1+170/(bin*16))
 const grad=g.createLinearGradient(4,0,89,0)
 grad.addColorStop(0,'#01050f');grad.addColorStop(1,'#01050f00')
 g.fillStyle=grad
 if(bin>4)g.filter='blur('+Math.min(4,(bin-4)*.22)+'px)'
 g.beginPath();g.moveTo(4,51);g.lineTo(89,56-5*spread)
 g.lineTo(89,56+5*spread);g.lineTo(4,61);g.closePath();g.fill()
 infectedMasks.set(bin,g.canvas)
 return g.canvas
}
function zombieShadows(){
 if(spectating()||nvVision()||p?.torchOff)return
 let lamp=has('lamp'),reach=356*view()*(lamp?1.3:1)*(1-.68*lampDown())
 c.save()
 for(let m of z){
  if(m.h<=0||m.sleeping||m.hidden||m.rise>.8||!m.visible)continue
  let {u,d}=beamSpace(m,beamSample)
  if(d<26||d>reach||u<d*(lamp?.86:.9))continue
  const dx=m.x-p.x,dy=m.y-p.y,dd=Math.hypot(dx,dy)
  const r=(m.heavy?22:10)*(m.k===2?.7:1),L=Math.min(170,reach*1.2-dd+40)
  if(L<=4)continue
  c.save();c.translate(m.x,m.y);c.rotate(Math.atan2(dy,dx))
  c.globalAlpha*=.6*(1-d/reach*.5)
  const scale=(L-4)/85
  c.drawImage(infectedMask(dd),4-4*scale,-11.2*r,96*scale,22.4*r)
  c.restore()
 }
 c.restore()
}
function aimBeam(){
 if((!has('laser')&&!has('blink'))||p.aimItem||p.re>0)return
 let a=aimAngle(),d=beamDistance(a);let blue=has('blink')
 // Sneaking points the laser at the floor just ahead, like the torch.
 d=Math.min(d,d*(1-lampDown())+lampDown()*48)
 // The beam stops on the first infected body in its path.
 let u=Math.cos(a),v=Math.sin(a)
 for(let m of z){
  if(m.h<=0||m.sleeping||m.hidden||m.rise>.8)continue
  let dx=m.x-p.x,dy=m.y-p.y,along=dx*u+dy*v,r=m.heavy?22:11
  if(along<16||along-r>d||Math.abs(dx*v-dy*u)>r)continue
  d=Math.max(16,along-Math.sqrt(Math.max(0,r*r-(dx*v-dy*u)**2)))
 }
 c.save();clipView();c.translate(p.x,p.y);c.rotate(a)
 if(d>16){
 c.globalCompositeOperation='lighter'
 stroke(16,0,d,0,2.4*view(),blue?'#276eff31':'#ff1e1519')
 stroke(16,0,d,0,.8*view(),blue?'#369bffff':'#ff3830bf')
 glow(d-1,0,7*view(),blue?'#1684ffd9':'#ff2c209e')
 dot(d-1,0,1.6*view(),blue?'#a6eaff':'#ff614b')
 }
 c.restore()
}

// Blend a crisp contact mask into a diffuse distant mask. Both use the
// same sight rays. Only lighting uses this blend, never gameplay visibility.
function shadowBuffer(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
const ssc=shadowBuffer(900,522),softShade=ssc.canvas
const distant=shadowBuffer(450,261),contact=shadowBuffer(360,360)
const contactStamp=shadowBuffer(360,360)
const nearWeight=contactStamp.createRadialGradient(180,180,30,180,180,180)
nearWeight.addColorStop(0,'white');nearWeight.addColorStop(1,'#ffffff00')
contactStamp.fillStyle=nearWeight;contactStamp.fillRect(0,0,360,360)
function buildShadowMask(){
 const {x,y,w,h}=screenPatch(1800,1044,.25,9,blurPatch)
 distant.clearRect(x,y,w,h)
 distant.filter='blur(2.4px)'
 distant.drawImage(shade,x*2,y*2,w*2,h*2,x,y,w,h)
 distant.filter='none'
 ssc.globalCompositeOperation='copy'
 ssc.drawImage(distant.canvas,x,y,w,h,x*2,y*2,w*2,h*2)
 contact.globalCompositeOperation='copy'
 contact.drawImage(contactStamp.canvas,0,0)
 ssc.globalCompositeOperation='destination-out'
 ssc.drawImage(contact.canvas,270,81)
 contact.globalCompositeOperation='source-in'
 contact.drawImage(shade,-270,-81)
 ssc.globalCompositeOperation='lighter'
 ssc.drawImage(contact.canvas,270,81)
 ssc.globalCompositeOperation='source-over'
}
// Transform the shared mask into beam coordinates once for all light passes.
// Suppress light just inside the sight boundary without revealing hidden areas.
const beamMask=shadowBuffer(370,314)
function maskedTorch(a){
 const g=beamMask
 const lamp=has('lamp'),green=has('nv'),down=lampDown(),focus=aimFocus()
 if(g.shadowKey===lastShadow&&g.angle===a&&g.lamp===lamp&&g.green===green&&g.down===down&&g.focus===focus)return g.canvas
 g.shadowKey=lastShadow;g.angle=a;g.lamp=lamp;g.green=green;g.down=down;g.focus=focus
 g.save()
 g.globalCompositeOperation='copy'
 g.drawImage(has('nv')?greenTorch():torch(),0,0)
 g.scale(view(),view())
 if(has('lamp'))g.scale(1.3,1.9)
 lampScale(g)
 const scale=g.getTransform()
 g.setTransform(1/scale.a,0,0,1/scale.d,0,157)
 g.rotate(-a)
 g.globalCompositeOperation='destination-out'
 g.drawImage(softShade,-900,-522,1800,1044)
 g.restore()
 return g.canvas
}
// The part of a player-centred layer (w×h world units, scale px per unit) that
// can reach the screen this frame, in whole layer pixels. Off-screen parts of
// the light and shadow layers are skipped; on-screen pixels are unchanged.
const blurPatch={},shadePatch={}
function screenPatch(w,h,scale=1,pad=0,out={}){
 let v=view(),jitter=(Math.abs(cameraX)+Math.abs(cameraY)+Math.abs(stompOffset())+shake)*Math.max(1,prefs.shake/100)+Math.max(Math.abs(lookX),Math.abs(lookY))+36
 let hx=(480+jitter)*v*scale+pad,hy=(270+jitter)*v*scale+pad
 let x0=Math.max(0,Math.floor(w*scale/2-hx)),y0=Math.max(0,Math.floor(h*scale/2-hy))
 let x1=Math.min(w*scale,Math.ceil(w*scale/2+hx)),y1=Math.min(h*scale,Math.ceil(h*scale/2+hy))
 out.x=x0;out.y=y0;out.w=Math.max(0,x1-x0);out.h=Math.max(0,y1-y0)
 return out
}
function shadows(){
 let q=screenPatch(1800,1044,.5,1,shadePatch)
 c.save();excludeTripods();c.globalAlpha=mapName==='sunburn'?.24:.61;c.drawImage(softShade,q.x,q.y,q.w,q.h,p.x-900+q.x*2,p.y-522+q.y*2,q.w*2,q.h*2);c.restore()
}

const shells=[]

// Reuse the sight fan for diffuse wall bounce. Ignore depth jumps at doorways,
// where adjacent samples can belong to opposite sides of the room.
function torchReturns(a){
 if(spectating()||nvVision()||p.torchOff)return
 const focus=aimScale(),down=lampDown(),wide=has('lamp')
 const reach=(wide?397:305)*view()*focus[0]*(1-.68*down)
 const cone=(wide?.45:.3)*focus[1]/focus[0],axis=Math.round(a*450/pi)+900
 const green=has('nv'),soft=green?'#91ffad32':'#ffdda438'
 c.save()
 for(let j=-4;j<=4;j++){
  const i=(axis+Math.round(j*cone*110/pi))%900
  const x=sightX[i],y=sightY[i],d=Math.hypot(x,y)
  if(d>=reach||d<6)continue
  const l=(i+898)%900,r=(i+2)%900
  const dx=sightX[r]-sightX[l],dy=sightY[r]-sightY[l],length=Math.hypot(dx,dy)
  if(length>Math.max(6,d*.07)||length<.01)continue
  const incidence=Math.abs(dy*x-dx*y)/(length*d)
  c.globalAlpha=(1-d/reach)*(1-j*j/22)*incidence*(1-down)
  glow(viewX+x,viewY+y,26+d*.23,soft)
  rot(viewX+x,viewY+y,Math.atan2(dy,dx),()=>{
   c.scale(1,.28);glow(0,0,13+d*.075,green?'#bcffcb67':'#fff4ce72')
  })
 }
 // The reflection sweeps along intact glass as the aim moves.
 const u=Math.cos(a),v=Math.sin(a)
 for(const g of doors){
  if(!g.glass||g.h||Math.abs(g.x-p.x)>reach+55||Math.abs(g.y-p.y)>reach+55)continue
  const [tx,ty,nx,ny]=gateAxis(g),dot=u*nx+v*ny
  if(Math.abs(dot)<.12)continue
  const d=((g.x-p.x)*nx+(g.y-p.y)*ny)/dot
  if(d<0||d>reach)continue
  const offset=(p.x+d*u-g.x)*tx+(p.y+d*v-g.y)*ty,span=g.span||48
  if(Math.abs(offset)>span+12)continue
  const pos=clamp(offset,-span+3,span-3)
  c.globalAlpha=(1-d/reach)*(.35+.65*dot*dot)*clamp((span+12-Math.abs(offset))/15,0,1)
  rot(g.x+tx*pos,g.y+ty*pos,Math.atan2(ty,tx),()=>{
   glow(0,0,27,'#98d9ff82');c.scale(1,.25);glow(0,0,18,'#e4faffda');box(-3,-2,6,4,'#f1ffff')
  })
 }
 c.restore()
}
