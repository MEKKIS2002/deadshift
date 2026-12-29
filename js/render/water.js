function rainPower(t){
 if(lab?.rain>=0)return lab.rain
 if(p?.weather)return p.weather.rain
 let phase=t*.083+.26*Math.sin(t*.19+weatherSeed)+.2*Math.cos(t*.33+weatherSeed)
 return clamp(.55+.61*Math.sin(phase)+.105*Math.sin(t*.52+weatherSeed),.012,1.24)
}
const puddles=[]
function nearWater(q,pad=32){
 return puddles.some(b=>Math.abs(b.x-q.x)<b.w+pad&&Math.abs(b.y-q.y)<b.h+pad)
}
function waterTile(w,h,l,x,y){
 const tile=document.createElement('canvas')
 tile.width=w*2;tile.height=h*2
 const g=tile.getContext('2d'),paint=(u,v,a,b,col)=>{g.fillStyle=col;g.fillRect(Math.round(u),Math.round(v),a,b)}
 let sky=g.createLinearGradient(0,0,0,h*2)
 sky.addColorStop(0,'#101923');sky.addColorStop(.6,'#304665');sky.addColorStop(1,'#46587a')
 paint(0,0,w*2,h*2,sky)
 // Broken reflections of the upper storeys and lit windows.
 for(let u=-5;u<2*w;){
 let width=12+Math.floor(rnd(23)),height=Math.floor(h*(.35+rnd(1.05))),tone=rnd(1)<.5?'#111a27':'#182439'
 paint(u,0,width,height,tone);paint(u+1,0,2,height,'#ffffff09')
 paint(u+5,height,3,1+Math.floor(rnd(5)),tone)
 for(let i=3;i<width-3;i+=5)for(let j=2;j<height-3;j+=6){
 let lit=rnd(1)
 paint(u+i,j,2,3,lit<.07?'#d38442':lit<.17?'#537799':'#0e1726')
 }
 u+=width
 }
 let lx=w+l.x-x,dy=y-l.y
 paint(lx-1,0,2,Math.round(h*1.24),'#101927')
 let light=g.createRadialGradient(lx,h*.95,0,lx,h*.95,h*1.5)
 light.addColorStop(0,l.col+'ae');light.addColorStop(.55,l.col+'42');light.addColorStop(1,l.col+'00')
 paint(0,0,w*2,h*2,light)
 for(let j=0;j<2*h;j++){
 let d=Math.abs(j-h)*.065
 g.globalAlpha=(.26+rnd(.66))*clamp(1.25-dy/260,.38,1)
 paint(lx-2+rnd(4)-d,j,1+Math.floor(rnd(5)+d*2),1,l.col)
 if(rnd(1)<.42)paint(lx-6+rnd(12),j,2+Math.floor(rnd(4)),1,'#fff1c8')
 }
 return tile
}
function placeWater(x,y,l,style,angle,minGap=345,scale=1){
 if(y>1950||shelter({x,y})||blocked(x,y,scale<1?4:10))return
 if(puddles.some(q=>Math.hypot(q.x-x,q.y-y)<minGap))return
 let phase=rnd(2*pi),flip=rnd(1)<.5?-1:1
 let major=(36+rnd(34))*scale,minor=(17+rnd(16))*scale
 if(style===2||style===6){major=(26+rnd(17))*scale;minor=major*(.68+rnd(.28))}
 if(style===4||style===7){major=(60+rnd(21))*scale;minor=(10+rnd(8))*scale}
 let cs=Math.cos(angle),sn=Math.sin(angle)
 let w=Math.ceil(major*Math.abs(cs)+minor*Math.abs(sn))+3,h=Math.ceil(major*Math.abs(sn)+minor*Math.abs(cs))+3
 if(x<w-OX||x>X-OX-w||y<h-OY||y+h>2010)return
 if([...loot,...stations,...doors,...vents,...fixtures].some(q=>Math.abs(q.x-x)<w+42&&Math.abs(q.y-y)<h+46))return
 let edge=new Path2D(),points=[],count=0
 function ellipse(u,v,a,b){return u*u/(a*a)+v*v/(b*b)}
 // Each footprint has its own axes. Ripples and reflections stay in world space.
 function depth(u,v){
 switch(style){
 case 0:return ellipse(u,v-.48*Math.sin(3.6*u),.92,.46+.11*Math.cos(6*u+phase))
 case 1:return ellipse(u,v-.82*u*u+.29,.93,.54)
 case 2:return ellipse(u,v,.84,.78)+.19*Math.sin(5*u+phase)*Math.cos(7*v)-.17*Math.cos(4*v+phase)
 case 3:return Math.min(ellipse(u+.4,v-.15,.53,.61),ellipse(u-.39,v+.26,.49,.65),ellipse(u,v,.55,.34))
 case 4:return Math.max((Math.abs(u)/.93)**5,(Math.abs(v+.17*Math.sin(6*u))/.67)**2)+.36*Math.sin(8*u+phase)
 case 5:return Math.min(ellipse(u+.17,v-.26*u,.77,.46),ellipse(u-.35,v+1.02*u-.04,.49,.34))
 case 6:return Math.max(ellipse(u,v,.88,.84),1.64-ellipse(u-.61,v+.4,.8,.68))
 case 7:return Math.min(ellipse(u,v+.33,.92,.39),ellipse(u+.16,v-.53,.55,.22),ellipse(u+.64,v,.2,.76))
 case 8:return ellipse(u,v+.23*Math.sin(5*u),.92,.49-.34*u)
 default:return Math.min(ellipse(u+.46,v-.35,.44,.44),ellipse(u-.42,v-.14,.47,.52),ellipse(u,v+.36,.47,.57))
 }
 }
 for(let j=-h;j<h;j++){
 let start=null
 for(let i=-w;i<=w;i++){
 let u=(cs*i+sn*j)/major,v=(-sn*i+cs*j)/minor*flip
 let noise=.105*Math.sin(i*.33+j*.14+phase)+.07*Math.cos(j*.58-i*.18)+.045*Math.sin(i*1.9+j*.83)
 let wet=i<w&&Math.abs(u)<1&&Math.abs(v)<1&&depth(u,v)+noise<1
 if(wet){
 if(blocked(x+i,y+j,scale<1?3:10))return
 if(start===null)start=i
 count++
 if(rnd(1)<.042)points.push([i,j])
 }else if(start!==null){edge.rect(start,j,i-start,1);start=null}
 }
 }
 if(count<Math.round(470*scale*scale)||!points.length)return
 puddles.push({x,y,w,h,phase,edge,points,count,style,angle,tile:waterTile(w,h,l,x,y),l})
}
function placeStreetLamps(){
 // Candidate bases follow the curb. Reject intersections and obstructed sidewalks.
 function crowded(x,y){
 for(let road of streets){
 let u=road.u-road.x,v=road.v-road.y
 let t=clamp(((x-road.x)*u+(y-road.y)*v)/(u*u+v*v),0,1)
 if(Math.hypot(x-road.x-t*u,y-road.y-t*v)<road.r+8)return true
 }
 return false
 }
 const obstacles=[...vents,...doors,...loot,...stations,...fixtures,...cars]
 function pole(x,y,dx,dy,col,bridge=false){
 let a=Math.atan2(dy,dx),lx=x+dx*25,ly=y+dy*25
 let point={x:lx,y:ly}
 if(!bridge){
 if(y<35-OY||y>Y-OY-35||inDrain({x,y})||inDrain(point)||x<35-OX||x>X-OX-35||x>1960&&x<2380&&y>-370&&y<2000||crowded(x,y))return
 if(blocked(x,y,10)||blocked(lx,ly,10)||!line({x,y},point))return
 if(shelter({x,y})||shelter(point)||obstacles.some(b=>Math.abs(b.x-x)<85&&Math.abs(b.y-y)<85&&(dist(b,point)<54||Math.hypot(b.x-x,b.y-y)<54)))return
 if(lights.some(b=>b.post&&Math.abs(b.x-lx)<205&&dist(b,point)<205))return
 if(backLanes.some(q=>x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h))return
 }
 lights.push({x:lx,y:ly,baseX:x,baseY:y,post:true,col,radius:bridge?152:180,bridge,a})
 }
 for(let y of bridges){
 pole(blocked(2090,y-70,10)?2250:2090,y-95,0,1,'#ffc079',true)
 if(y!==1180)pole(2250,y+95,0,-1,'#ffc079',true)
 }
 for(let road of streets){
 let {x,y,u,v,r}=road,len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len
 for(let i=54;i<len-36;i+=72){
 const first=(Math.floor(i/72)+streets.indexOf(road))%2?1:-1
 for(const s of [first,-first])pole(x+dx*i-s*dy*(r+16),y+dy*i+s*dx*(r+16),s*dy,-s*dx,s>0?'#9dcdea':'#ffbf73')
 }
 }
}
function streetFixture(l){
 rot(l.baseX,l.baseY,l.a,()=>{
 oval(-7,3,15,5,'#06091378')
 dot(0,0,7,'#0a1119');dot(0,0,5.6,'#47505a');dot(0,0,4,'#202936')
 for(let i of [-1,1])for(let j of [-1,1])dot(i*3.4,j*3.4,.7,'#b5b6a5')
 box(0,-3,21,6,'#0d151f');box(0,-2,20,3,'#56636d');box(1,-2,18,1,'#9aa5a7')
 box(3,-3,4,6,'#262e37');box(4,-3,2,6,'#af874a')
 box(16,-5,18,10,'#0c1420');box(17,-6,15,12,'#202736');box(17,-5,15,1,'#7b8291')
 c.globalAlpha=current(l);box(18,-3,13,6,l.col);box(20,-2,10,4,'#fff5d7')
 for(let i of [19,29])box(i,-3,1,6,'#3d3b3755')
 })
}
let streetLightSprite
function streetLight(){
 if(streetLightSprite)return streetLightSprite
 let k=streetLightSprite=document.createElement('canvas');k.width=k.height=256
 let g=k.getContext('2d'),gr=g.createRadialGradient(128,128,0,128,128,128)
 gr.addColorStop(0,'#fff');gr.addColorStop(.28,'#fffffff0');gr.addColorStop(.72,'#ffffff48');gr.addColorStop(1,'#ffffff00')
 g.fillStyle=gr;g.fillRect(0,0,256,256);return k
}
function nightStreets(t){
 // Darken the street and everyone standing on it with the same mask.
 let v=view(),w=900,h=520
 let r=screenPatch(2*w,2*h)
 dc.setTransform(1,0,0,1,0,0);dc.save();dc.beginPath();dc.rect(r.x,r.y,r.w,r.h);dc.clip()
 dc.setTransform(1,0,0,1,w-p.x,h-p.y)
 dc.clearRect(p.x-w-1,p.y-h-1,2*w+2,2*h+2)
 {
  let x0=p.x-w-1,y0=p.y-h-1,ww=2*w+2,hh=2*h+2,f0=EAST_GRID_X-EAST_GRID_FADE,f1=EAST_GRID_X+EAST_GRID_FADE
  if(typeof eastGridOut!=='undefined'&&eastGridOut&&x0+ww>f0){
   let g=dc.createLinearGradient(f0,0,f1,0)
   g.addColorStop(0,'rgba(1,5,15,.74)');g.addColorStop(1,'rgba(0,3,10,.9)')
   dc.fillStyle=g
  }else dc.fillStyle='rgba(1,5,15,.74)'
  dc.fillRect(x0,y0,ww,hh)
 }
 dc.save();dc.globalCompositeOperation='destination-out'
 function light(x,y,r,alpha){dc.globalAlpha=alpha;dc.drawImage(streetLight(),x-r,y-r,r*2,r*2)}
 for(let b of blocks){
 if(b.x>p.x+w||b.y>p.y+h||b.x+b.w<p.x-w||b.y+b.h<p.y-h)continue
 if(typeof eastGridOut!=='undefined'&&eastGridOut&&eastPowered(b))continue
 if(b.shape){dc.beginPath();b.shape.forEach(([u,v],j)=>j?dc.lineTo(b.x+u,b.y+v):dc.moveTo(b.x+u,b.y+v));dc.closePath();dc.fillStyle='#fff';dc.fill();continue}
 let n=b.notch||0
 dc.fillStyle='#fff';dc.fillRect(b.x,b.y,b.w-n,b.h)
 if(n)dc.fillRect(b.x+b.w-n,b.y+60,n,b.h-60)
 }
 for(let b of buses)dc.fillRect(b.x-(b.v?43:120),b.y-(b.v?120:43),b.v?86:240,b.v?240:86)
 // Apply the same feeder boundaries to rooms and streets before portable lights.
 const out=p.weather?.out
 if(out){
  const a=Math.max(p.x-w,out.left),b=Math.min(p.x+w,out.right)
  if(b>a){
   dc.save();dc.globalCompositeOperation='source-over';dc.fillStyle='#010512de'
   if(Number.isFinite(out.left)){
    const fade=dc.createLinearGradient(out.left,0,out.right,0)
    for(const t of [0,.16,.84,1])fade.addColorStop(t,t===0||t===1?'#01051200':'#010512de')
    dc.fillStyle=fade
   }
   dc.fillRect(a,p.y-h,b-a,h*2);dc.restore()
  }
 }
 for(let l of lights)if((l.post||l.kind==='pole'||(mapName!=='westbridge'&&(l.y>2000||l.y< -400)))&&Math.abs(l.x-p.x)<480*v+230&&Math.abs(l.y-p.y)<270*v+230){
 if(l.post||l.kind==='pole'){
  dc.globalAlpha=current(l)
  lampStamp(dc,l,'mask')
 }else light(l.x,l.y,l.radius*1.25,current(l))
 }
 for(let f of movers)if(f.on&&dist(f,p)<800){
 dc.save();dc.clip(lightShape(f,165));light(f.x,f.y,165,.95);dc.restore()
 }
 if(p.dispatch)for(const q of p.dispatch.sites){
  if(Math.abs(q.x-p.x)>480*v+310||Math.abs(q.y-p.y)>270*v+220)continue
  if(q.kind===0)light(q.x-34,q.y-51,184,.84+.08*Math.sin(t*17))
  if(q.kind===1)for(const u of [-100,86])light(q.x+u,q.y-45,133,.46+.13*Math.sin(t*6))
  if(q.kind===2&&!q.done)light(q.x,q.y,q.active?168:78,.68)
 }
 for(let q of extractSites)if(siteOpen(q)&&Math.abs(q.x-p.x)<1100&&Math.abs(q.y-p.y)<800)light(q.id==='boat'?q.bx:q.x,q.id==='boat'?q.by:q.y,q.id==='boat'?110:190,q.id==='west'?.62+.12*Math.sin(t*23+Math.sin(t*7)):.5)
 for(let q of stations)if(['bench','shop','field','crate'].includes(q.type)&&Math.abs(q.x-p.x)<560*v&&Math.abs(q.y-p.y)<360*v&&inSight(q))light(q.x,q.y,68,.61);for(let q of stations)if((q.type==='field'||q.type==='shop')&&Math.abs(q.x-p.x)<560*v&&Math.abs(q.y-p.y)<360*v&&inSight(q))light(q.x,q.y-16,48,.93)
 for(let car of cars)if(car.beacon&&!car.wreck&&dist(car,p)<1000){
  dc.save();dc.clip(beaconPath(car))
  light(car.x,car.y,218,.1+.76*beaconPulse(car,t).power)
  dc.restore()
 }
 for(let car of cars)if((car.on||car.timer>0&&Math.sin(t*14)>0)&&dist(car,p)<1020){
 carLightPools(dc,car,car.timer>0&&Math.sin(t*14)>0,(x,y,r,alpha)=>light(x,y,r,alpha))
 }
 tripodLight(dc)
 dc.save();dc.translate(viewX,viewY);dc.clip(viewPath);dc.translate(p.x-viewX,p.y-viewY)
 if(nvVision()){
  // Night vision lifts darkness only within your line-of-sight POV; torch stays off.
  let nvR=540*v,nvG=dc.createRadialGradient(0,0,nvR*.2,0,0,nvR)
  nvG.addColorStop(0,'rgba(255,255,255,.9)');nvG.addColorStop(.72,'rgba(255,255,255,.78)');nvG.addColorStop(1,'rgba(255,255,255,.18)')
  dc.globalAlpha=1;dc.fillStyle=nvG;dc.fillRect(-nvR,-nvR,nvR*2,nvR*2)
  if(p.flare>0){dc.rotate(aimAngle());dc.scale(v,v);light(40,0,170,.9)}
 }else{
  light(0,0,p?.torchOff?46:100,p?.torchOff?.68:.84)
  dc.rotate(aimAngle());dc.scale(v,v);if(has("lamp"))dc.scale(1.3,1.9)
  if(p.flare>0)light(40,0,170,.9)
  if(!p?.torchOff){lampScale(dc);dc.globalAlpha=1-.2*lampDown();dc.drawImage(beamMask.canvas,0,-157)}
 }
 dc.restore();dc.restore();dc.restore()
 c.drawImage(blackout,r.x,r.y,r.w,r.h,p.x-w+r.x,p.y-h+r.y,r.w,r.h)
}

function layoutWater(){
 let available=lights.filter(l=>l.post&&l.y<1920)
 available.sort((a,b)=>dist(a,{x:1470,y:870})-dist(b,{x:1470,y:870}))
 let variants=[],angles=[.78,-1.23,.14,-.62,1.53,.43,-.16,1.11,-.93,.29]
 for(let l of available){
 if(puddles.length>=40)break
 if(!variants.length)variants=Array.from({length:10},(_,i)=>i)
 let index=Math.floor(rnd(variants.length)),style=variants[index],angle=angles[puddles.length%angles.length]+rnd(.28)-.14
 for(let k=0;k<7;k++){
 let before=puddles.length
 placeWater(Math.round(l.x+rnd(34)-17),Math.round(l.y+42+rnd(99)),l,style,angle)
 if(before!==puddles.length){variants.splice(index,1);break}
 }
 }
 // Real animated rain puddles placed inside the cramped North-of-Bank alleyways & East split alleys.
 for(let [idx,[px,py,ang]] of [[9435,-2050,0],[9705,-2185,pi/2],[9982,-2200,pi/2],[10212,-2195,pi/2],[10492,-2225,pi/2],[10912,-2155,pi/2],[11242,-2205,pi/2],[11544,-2040,pi/2],[9995,-1298,0],[9435,920,0]].entries()){
  let near=lights.find(q=>dist(q,{x:px,y:py})<240)||lights[0]
  placeWater(px,py,near,idx%2?4:7,ang,170,px>=9350&&py<=-1400&&px!==9435?.55:.75)
 }
}

function puddleCanvas(w,h){let k=document.createElement('canvas');k.width=w;k.height=h;return k}
// Puddle masks are baked once; each frame only the ripple strips are redrawn
// into a small offscreen canvas, then the whole puddle is placed with one draw.
function bakePuddle(q){
 let {w,h,edge}=q,rim=puddleCanvas(w*2,h*2+1),r=rim.getContext('2d')
 r.translate(w,h+1);r.fillStyle='#96b6cd57';r.fill(edge)
 let mask=puddleCanvas(w*2,h*2),m=mask.getContext('2d');m.translate(w,h);m.fillStyle='#000';m.fill(edge)
 let patch=puddleCanvas(w*2,h*2);patch.getContext('2d').drawImage(floor,q.x+OX-w,q.y+OY-h,w*2,h*2,0,0,w*2,h*2)
 q.patch=patch;q.rim=rim;q.mask=mask;q.body=puddleCanvas(w*2,h*2);q.bodyCtx=q.body.getContext('2d');q.bodyCtx.imageSmoothingEnabled=false
}
function wetStreet(t){
 let v=view(),power=rainPower(t),smooth=c.imageSmoothingEnabled
 c.imageSmoothingEnabled=false
 for(let q of puddles){
 if(Math.abs(p.x-q.x)>480*v+100||Math.abs(p.y-q.y)>270*v+100)continue
 if(!q.rim){bakePuddle(q);q.drawnAt=undefined}
 let {x,y,w,h,phase,tile,body,bodyCtx:b}=q,ox=Math.round(x)-w,oy=Math.round(y)-h
 c.drawImage(q.rim,ox,oy)
 // ripples are redrawn at about 30 fps; the small shifts read the same
 if(q.drawnAt!==undefined&&Math.abs(t-q.drawnAt)<1/31){c.drawImage(body,ox,oy);continue}
 q.drawnAt=t
 b.globalCompositeOperation='source-over';b.globalAlpha=1;b.fillStyle='#081528';b.fillRect(0,0,w*2,h*2)
 for(let j=0;j<2*h;j+=2){
 let shift=Math.round(Math.sin(j*.85+t*1.4+phase)*(.48+power*.68)+Math.sin(j*3.8+t*2.7)*power*1.35)
 b.globalAlpha=.81+.11*Math.sin(j*18+phase+t)
 b.drawImage(tile,0,j,w*2,2,shift,j,w*2,2)
 }
 b.globalAlpha=.28;b.drawImage(q.patch,0,0)
 b.globalAlpha=1;b.globalCompositeOperation='destination-in';b.drawImage(q.mask,0,0)
 c.drawImage(body,ox,oy)
 }
 c.imageSmoothingEnabled=smooth
}

const rainSeeds=Array.from({length:750},()=>[rnd(1),rnd(1),rnd(1),rnd(1)])
const rainLayers=Array.from({length:16},()=>[])
function rain(t,camera){
 let power=rainPower(t),v=view(),wind=.125+.09*Math.sin(t*.47)+.07*power
 if(power<=0)return
 c.save();c.lineCap='round'
 c.setTransform(camera);clipOutdoors();c.resetTransform()
 const ox=camera.e,oy=camera.f
 // Drops are grouped into 8 depth layers and each layer is stroked as one path.
 for(const layer of rainLayers)layer.length=0
 const gust=Math.sin(t*1.24)*16
 for(let i=0;i<465*power;i++){
 let [a,b,d,r]=rainSeeds[i],speed=340+300*d
 let y=((b*620+t*speed-p.y/v)%620+620)%620-36
 let x=((a*1040-t*(55+45*d)+Math.sin(t*.46+r)*27+gust*d-p.x/v)%1040+1040)%1040-30
let len=(4+14*d*d)*(.68+power*.34),slant=wind+.045*Math.sin(t*1.3+r)
 let k=Math.min(7,Math.floor(d*8))
 rainLayers[k].push(x,y,x-slant*len,y+len);rainLayers[k+8].push(x-slant*len*.75,y+len*.75,x-slant*len,y+len)
 if(i%5===0){let age=(t*3+r)%1,u=a*960,v=b*540;if(age<.65){c.globalAlpha=(.65-age)*.26;c.beginPath();c.ellipse(u,v,1+age*6,.4+age*2,0,0,pi*2);c.strokeStyle='#adcfe7';c.lineWidth=.7;c.stroke()}}


 }
 for(let k=0;k<8;k++){
 let d=(k+.5)/8;c.globalAlpha=.045+d*d*.17
 for(let [list,w,col] of [[rainLayers[k],.35+d*.61,'#b7d9ff'],[rainLayers[k+8],.55+d*.6,'#cfeaff']]){
 if(!list.length)continue
 c.beginPath();for(let j=0;j<list.length;j+=4){c.moveTo(list[j],list[j+1]);c.lineTo(list[j+2],list[j+3])}
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 }
 c.globalAlpha=1
 if(mode!=='home'){
 for(let q of puddles){
 if(Math.abs(p.x-q.x)>480*v+105||Math.abs(p.y-q.y)>270*v+105)continue
 let rate=1+Math.min(6,q.count/740)
 for(let j=0;j<rate;j++){
 let clock=t*1.76+q.phase+j*.365,age=clock%1,k=(Math.floor(clock)*29+j*97+Math.floor(q.x)+750)%750
 let [u,b,d,r]=rainSeeds[k]
 if(d>power*.81)continue
 let [x,y]=q.points[Math.floor(u*q.points.length)]
 let sx=ox+(q.x+x)/v,sy=oy+(q.y+y)/v
 if(age<.22){
 let dy=(.22-age)*240
 stroke(sx+wind*dy,sy-dy,sx+wind*(dy+9),sy-dy-9,.85,'#d6f1ff65')
 continue
 }
 let f=(age-.22)/.78,rad=(1+f*(6+r*6))/v
 c.save();c.translate(ox+q.x/v,oy+q.y/v);c.scale(1/v,1/v);c.clip(q.edge)
 c.globalAlpha=(1-f)*.36;c.strokeStyle='#b8d6e9';c.lineWidth=.8;c.beginPath();c.ellipse(x,y,rad*v,rad*v*.48,0,0,2*pi);c.stroke()
 if(f<.26){dot(x,y,1,'#d7efff');dot(x-1-f*6,y-2-f*6,.68,'#d1eeff')}
 c.restore()
 }
 }
 }
 c.restore()
}



// Sample the player collision mask for the two routes on the city map.
const stride=8,cols=12000/stride,rows=5820/stride
let streetGrid,guide,startingDoors
