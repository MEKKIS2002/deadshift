const wallBlood=[],wallSplatCache=new Map()
const combatCue={}
function resetFeedback(){
 Object.assign(combatCue,{count:0,at:-10,pause:0,next:0,sound:0})
 stompAt=-1;stompForce=0
 splinters.length=motes.length=traces.length=scuffs.length=wallBlood.length=0
 cameraX=cameraY=confirmTime=rumbleTime=0;critical=lethal=false;marker=0;hitKind=""
}
function vibration(strength,duration){
 if(!prefs.rumble||time<rumbleTime||!document.hasFocus())return
 rumbleTime=time+.045
 try{
 let pad=Array.from(navigator.getGamepads?.()||[]).find(q=>q?.vibrationActuator)
 if(pad)pad.vibrationActuator.playEffect('dual-rumble',{duration,strongMagnitude:strength*.56,weakMagnitude:strength,startDelay:0})?.catch(()=>{})
 else if(navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(Math.round(duration*.4))
 }catch{}
}
function impulse(a,force){
 cameraX=clamp(cameraX+Math.cos(a)*force,-6,6)
 cameraY=clamp(cameraY+Math.sin(a)*force,-6,6)
}
const clouds=['#ad9d8a','#b1c2d2','#48080e'].map(col=>{
 let tile=document.createElement('canvas');tile.width=tile.height=64
 let g=tile.getContext('2d')
 for(let j=0;j<22;j++){
 let a=j*2.4,d=Math.sqrt(j)*4,x=32+Math.cos(a)*d,y=32+Math.sin(a)*d,r=14-j*.23
 let grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,col+'a0');grad.addColorStop(1,col+'00')
 g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 return tile
})
// Varied, irregular dark-crimson mist puffs for blood vapor (never solid red circles).
const bloodClouds=['#3b060b','#4c0a11','#2a0407','#570e15'].map((col,idx)=>{
 let tile=document.createElement('canvas');tile.width=tile.height=64
 let g=tile.getContext('2d'),R=seeded(901+idx*37)
 for(let j=0;j<9;j++){
  let a=j*.75+R()*1.4,d=4+R()*14,x=32+Math.cos(a)*d,y=32+Math.sin(a)*d,r=5+R()*8.5
  let grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,col+'44');grad.addColorStop(.55,col+'20');grad.addColorStop(1,col+'00')
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 return tile
})
function mote(x,y,a,speed,size,life,kind){
 motes.push({x,y,v:Math.cos(a)*speed,u:Math.sin(a)*speed,size,life,kind,start:time,rot:rnd(pi*2),var:Math.floor(rnd(4)),tint:rnd(.14)})
 if(motes.length>340)motes.splice(0,24)
}
// Bake a unique chip once per strike, with a broken bevel and a recessed core.
function chipArt(wood,metal,angle,weight){
 let tile=document.createElement('canvas');tile.width=tile.height=40
 let t=tile.getContext('2d')
 t.translate(20,20);t.scale(2,2)
 // Transparent relief keeps the actual surface grain and colour under each dent.
 const size=(.83+weight*.42)*(.9+rnd(.2))
 const rim=[],pit=[]
 function fill(points,color){
  t.beginPath();for(const [x,y] of points)t.lineTo(x,y)
  t.closePath();t.fillStyle=color;t.fill()
 }
 for(let i=0;i<12;i++){
  const a=angle+(i+rnd(.35))*pi/6,x=Math.cos(a),y=Math.sin(a)
  const r=size*(1.32+rnd(metal?.24:.68))
  rim.push([r*x,r*y]);pit.push([size*x*(.68+rnd(.22)),size*y*(.68+rnd(.22))])
 }
 for(let i=0;i<(metal?0:wood?5:3);i++){
  const a=wood?i*pi+rnd(.24)-.12:angle+i*2.1+rnd(.6)
  t.save();t.rotate(a)
  fill([[size,0],[2*size,-.34],[size*(2.4+rnd(wood?3:1.4)),.18],[2*size,.16]],'#00000068')
  t.restore()
 }
 for(let i=0;i<12;i++){
  const j=(i+1)%12,light=(rim[i][1]+rim[j][1])*.5/size
  t.globalAlpha=Math.min(.76,.15+Math.abs(light)*(metal?.36:.23))
  fill([rim[i],rim[j],pit[j],pit[i]],light>0?'#ffffff':'#000000')
 }
 t.globalAlpha=1
 fill(pit,'#000000d9')
 if(metal)fill([[0,size],[size,.5*size],[.6*size,1.4*size]],'#ffffff96')
 return tile
}
function drawChips(){
 c.save()
 for(let f of scuffs){
 if(f.g&&(!f.g.h||f.wasDoor!==f.g.wood||f.g.changed!==f.changed||openSlit(f.g,(f.g.v?f.v-f.g.y:f.u-f.g.x)*48/(f.g.span||48))))continue
 let dx=f.car?f.car.x-f.cx:0,dy=f.car?f.car.y-f.cy:0;if(f.car){let at=worldPoint(frameOf(f.car,f.car.x,f.car.y,f.car.turn-f.turn),f.u-f.cx,f.v-f.cy);dx=at.x-f.u;dy=at.y-f.v}
 let q={x:f.x+dx,y:f.y+dy}
 if(Math.abs(q.x-p.x)>505*view()||Math.abs(q.y-p.y)>292*view()||!lit(q)||!clearSight(q))continue
 c.globalAlpha=.89*clamp((f.life-time+f.start)/6,0,1)
 c.save();c.translate(f.u+dx,f.v+dy);if(f.car)c.rotate(f.car.turn-f.turn)
 if(f.g?.v||f.g?.angled)c.rotate(f.g.angled?f.g.a:pi/2)
 c.drawImage(f.art,-10,-10,20,20);c.restore()
 }
 c.restore()
}
// Cached procedural wall blood splatters: directional bursts, satellite droplets & surface drips.
function wallSplatArt(variant,tier){
 let key=tier*16+variant
 if(wallSplatCache.has(key))return wallSplatCache.get(key)
 let sz=tier===2?56:tier===1?42:28
 let tile=document.createElement('canvas');tile.width=tile.height=sz
 let t=tile.getContext('2d'),R=seeded(7103+key*419),cx=sz/2,cy=sz/2,rad=sz*(tier===2?.24:tier===1?.22:.2)
 t.translate(cx,cy)
 // Central jagged arterial impact burst (deep dark blood that blends naturally under lighting)
 t.beginPath()
 for(let i=0;i<24;i++){
  let a=i*pi/12,r=rad*(.52+R()*.82+(i%3===0?.32:0))
  let px=Math.cos(a)*r,py=Math.sin(a)*r
  if(!i)t.moveTo(px,py);else t.lineTo(px,py)
 }
 t.closePath();t.fillStyle='#520812';t.fill()
 // Thick dark coagulated core
 t.beginPath()
 for(let i=0;i<16;i++){
  let a=i*pi/8,r=rad*(.30+R()*.40)
  let px=Math.cos(a)*r,py=Math.sin(a)*r
  if(!i)t.moveTo(px,py);else t.lineTo(px,py)
 }
 t.closePath();t.fillStyle='#2c040a';t.fill()
 // Radiating streaks & fine satellite droplets
 let nDrops=tier===2?20:tier===1?13:7
 for(let i=0;i<nDrops;i++){
  let a=R()*2*pi,d=rad*(.62+R()*1.35),rx=1+R()*(tier===2?2.6:1.9),ry=.65+R()*1.1
  t.save();t.translate(Math.cos(a)*d,Math.sin(a)*d);t.rotate(a)
  t.fillStyle=i%3===0?'#32050c':i%3===1?'#610a16':'#470710'
  t.beginPath();t.ellipse(0,0,rx,ry,0,0,pi*2);t.fill();t.restore()
 }
 // Dripping streaks running slightly across the wall top/face
 let nDrips=tier===2?4:tier===1?2:1
 for(let i=0;i<nDrips;i++){
  let ox=(R()-.5)*rad*1.3,oy=(R()-.5)*rad*.5,len=rad*(.65+R()*.95),w=1.0+R()*1.1
  t.fillStyle=i%2?'#42060f':'#2a0409'
  t.fillRect(ox-w/2,oy,w,len)
  t.beginPath();t.arc(ox,oy+len,w*.7,0,pi*2);t.fill()
 }
 wallSplatCache.set(key,tile);return tile
}
function wallSplatter(fx,fy,hx,hy,intensity=1,gate=null){
 let g=gate
 if(!g){
  for(let d of doors){
   if(!(d.h||d.glass)||Math.abs(hx-d.x)>(d.span||48)+12||Math.abs(hy-d.y)>(d.span||48)+12)continue
   let [a]=gateLocal(d,fx,fy),[end]=gateLocal(d,hx,hy)
   if(a*end<=0&&a!==end){
    let tt=a/(a-end),ix=fx+(hx-fx)*tt,iy=fy+(hy-fy)*tt,off=gateLocal(d,ix,iy)[1]*48/(d.span||48)
    if(Math.abs(off)<=48&&d.h&&!openSlit(d,off)){g=d;hx=ix;hy=iy;break}
   }
  }
 }
 let car=cars.find(q=>containsBody(frameOf(q),hx,hy,2))
 let u=hx,v=hy,high=!!(g||car)
 if(g){let pt=gateStep(g,0,gateLocal(g,hx,hy)[1]);u=pt.x;v=pt.y}
 else if(!car){
  let l=0,r=1
  for(let j=0;j<5;j++){let mid=(l+r)*.5;if(blocked(fx+(hx-fx)*mid,fy+(hy-fy)*mid,0))r=mid;else l=mid}
  u=fx+(hx-fx)*r;v=fy+(hy-fy)*r
  high=!!highBlocked(u,v)
  let nx=Number(!!blocked(u+2,v,0))-Number(!!blocked(u-2,v,0))
  let ny=Number(!!blocked(u,v+2,0))-Number(!!blocked(u,v-2,0))
  u+=nx*(high?1.8:1.0);v+=ny*(high?1.8:1.0)
 }
 // Keep low furniture splatters smaller/tighter so huge streaks focus on real walls, doors & cars
 let tier=clamp(Math.round(high?intensity:Math.min(1,intensity)),0,2)
 let art=wallSplatArt(Math.floor(rnd(16)),tier)
 let drawSize=tier===2?24:tier===1?17:11
 // Replace overlapping decals on the same surface instead of overdrawing piles.
 for(let i=wallBlood.length-1;i>=0;i--){
  const old=wallBlood[i]
  if(old.g===g&&old.car===car&&(old.u-u)**2+(old.v-v)**2<100){
   wallBlood.splice(i,1);break
  }
 }
 wallBlood.push({x:fx,y:fy,u,v,g,wasDoor:g?.wood,changed:g?.changed,car,turn:car?.turn,cx:car?.x,cy:car?.y,art,size:drawSize,a:rnd(6.28),start:time,life:180})
 if(wallBlood.length>240)wallBlood.shift()
 // Pool a small crimson drip on the floor right at the base of the wall
 if(!blocked(fx,fy,0)&&rnd(1)<.65)stain(fx,fy,Math.atan2(hy-fy,hx-fx),2.2+tier*1.8+rnd(2),12+Math.floor(rnd(3)))
}
// Raycast behind a hit zombie to spray high-velocity exit-wound blood directly onto walls/doors/cars.
function castWallSpatter(ox,oy,angle,maxDist,intensity=1,spread=0){
 let dx=Math.cos(angle+spread),dy=Math.sin(angle+spread),px=ox,py=oy
 for(let d=6;d<=maxDist;d+=4){
  let nx=ox+dx*d,ny=oy+dy*d
  if(blocked(nx,ny,0)||!clearRoute({x:px,y:py},{x:nx,y:ny})){
   let prox=1-d/maxDist,tier=clamp(Math.round(intensity*(.65+prox*.75)),0,2)
   wallSplatter(px,py,nx,ny,tier)
   return true
  }
  px=nx;py=ny
 }
 return false
}
const wallInk=document.createElement('canvas').getContext('2d')
function drawWallBlood(){
 if(!wallBlood.length)return
 const v=view(),w=Math.ceil(510*v),h=Math.ceil(300*v)
 const x=Math.floor(p.x)-w,y=Math.floor(p.y)-h
 // Batch all stamps before applying the 900-ray clip once.
 const ink=wallInk
 if(ink.canvas.width<2*w||ink.canvas.height<2*h){
  ink.canvas.width=2*w;ink.canvas.height=2*h
 }
 ink.setTransform(1,0,0,1,-x,-y);ink.clearRect(x,y,2*w,2*h)
 let any=false
 // clipView already masks occluded pixels. Avoid retracing each decal ray.
 for(let f of wallBlood){
  if(f.g&&(!f.g.h||f.wasDoor!==f.g.wood||f.g.changed!==f.changed||openSlit(f.g,gateLocal(f.g,f.u,f.v)[1]*48/(f.g.span||48))))continue
  let dx=f.car?f.car.x-f.cx:0,dy=f.car?f.car.y-f.cy:0
  if(f.car){let at=worldPoint(frameOf(f.car,f.car.x,f.car.y,f.car.turn-f.turn),f.u-f.cx,f.v-f.cy);dx=at.x-f.u;dy=at.y-f.v}
  let q={x:f.x+dx,y:f.y+dy}
  if(Math.abs(q.x-p.x)>505*view()||Math.abs(q.y-p.y)>292*view()||!inSightFan(q.x-viewX,q.y-viewY)||!lit(q))continue
  let age=time-f.start
  any=true
  ink.globalAlpha=.76*clamp((f.life-age)/12,0,1)
  ink.save();ink.translate(f.u+dx,f.v+dy)
  if(f.car)ink.rotate(f.car.turn-f.turn)
  else if(f.g?.v||f.g?.angled)ink.rotate(f.g.angled?f.g.a:pi/2)
  else ink.rotate(f.a)
  let hs=f.size/2
  ink.drawImage(f.art,-hs,-hs,f.size,f.size)
  if(!f.car&&hs>6&&age<179){
   ink.globalAlpha*=.78*Math.min(1,179-age)
   ink.fillStyle='#530b14'
   for(let j=-1;j<=1;j++){
    const len=Math.floor(hs*(.46+j*.15)*Math.min(1,age/(2+j*.6)))
    ink.fillRect(j*3,0,1,len)
    if(len>2)ink.fillRect(j*3,len-1,2,2)
   }
  }
  ink.restore()
 }
 if(any)c.drawImage(ink.canvas,0,0,2*w,2*h,x,y,2*w,2*h)
}

// Intersect the swept projectile with the same plane used for sight, even at grazing angles.
function damagePane(g,amount){
 g.paneHP=Math.max(0,g.paneHP-amount)
 if(!g.paneHP)shatter(g)
 else if(dist(g,p)<480)playFX('pane',.22,g,.62+rnd(.21))
}
function shootPane(g,b){
 damagePane(g,power(b.i))
 return true // Even the shot that breaks a pane stops here.
}
function busGlass(){
 for(let bus of buses){
 if(Math.abs(bus.x-p.x)>1050||Math.abs(bus.y-p.y)>660)continue
 for(let g of bus.panes)if(g.paneHP<120)rot(g.x,g.y,g.v?pi/2:0,()=>{
 let w=g.span-1
 if(!g.glass){
 box(-w,-3,2*w,6,'#101821')
 for(let side of [-1,1])poly([[side*w,-3],[side*(w-4),-3],[side*w,2]],'#b1d2d7')
 }else for(let i=0;i<Math.ceil((120-g.paneHP)/30);i++){
 let x=(i%2?1:-1)*w*(.2+.16*i)
 stroke(x,-3,x+2,0,1,'#e1faff');stroke(x+2,0,x-2,3,1,'#253744')
 }
 })
 }
}
function hitTimber(b,x,y,gates=doors){
 for(let g of gates){
 if(!(g.h||g.glass)||Math.abs(x-g.x)>(g.span||48)+12||Math.abs(y-g.y)>(g.span||48)+12)continue
 let [a]=gateLocal(g,b.x,b.y),[end]=gateLocal(g,x,y)
 if(a*end>0||a===end||!a)continue
 let t=a/(a-end),u=b.x+(x-b.x)*t,v=b.y+(y-b.y)*t
 let offset=gateLocal(g,u,v)[1]*48/(g.span||48)
 if(Math.abs(offset)>48)continue
 if(!g.h||openSlit(g,offset)){if(g.glass)return shootPane(g,b);continue}
 if(g.cell){playFX('clang',.32,g);return true}
 if(signature(b.i)?.base===2&&!g.wood&&g.h>0){
  g.h=Math.max(0,g.h-32);delayRepair(g);g.hot=1
  if(!g.h){blastWall(g);g.paid=0;g.reinforced=false;lampRevision++;lastShadow='';playFX('break',.6,g)}
 }
 contactFX(b,u,v,g)
 return true
 }
 for(let bus of buses){
 if(Math.abs(x-bus.x)>(bus.v?44:120)||Math.abs(y-bus.y)>(bus.v?120:44))continue
 for(let g of bus.panes){
 if(!g.glass)continue
 let a=g.v?b.x-g.x:b.y-g.y,end=g.v?x-g.x:y-g.y
 if(a*end>0||a===end||!a)continue
 let t=a/(a-end),offset=g.v?b.y+(y-b.y)*t-g.y:b.x+(x-b.x)*t-g.x
 if(Math.abs(offset)<=g.span)return shootPane(g,b)
 }
 }
 return false
}
function strikePixels(x,y,a,kind,weight=1){
 // Use the shared bounded particle pool. Metal fans out in long streaks,
 // concrete throws aggregate, timber throws long splinters.
 for(let j=0;j<Math.ceil(4*weight);j++){
  const angle=a+(j%2?1:-1)*(.38+rnd(1.12))
  mote(x,y,angle,(kind===3?210:80)+rnd(130),1+rnd(1.1),.09+rnd(.13),kind)
 }
}
function contactFX(b,x,y,gate=null){
 let g=gate
 let car=cars.find(q=>containsBody(frameOf(q),x,y,1))
 let metal=car||
 buses.some(q=>Math.abs(x-q.x)<(q.v?45:122)&&Math.abs(y-q.y)<(q.v?122:45))||
 stations.some(q=>machineLocations[q.type]&&Math.abs(x-q.x)<27&&Math.abs(y-q.y)<37)
 let a=Math.atan2(-b.u,-b.v),weight=clamp(Math.sqrt(guns[b.i][3]/35),.65,1.7)
 if(lastClank<=0){
 if(dist(b,p)<94&&clearSight(b)){
  playFX(metal?'genhit3':'boxingpunch1',.21,b,metal?1.38:.83,.018)
  if(motes.length<265)strikePixels(b.x,b.y,a,metal?3:g?7:4,.85)
 }
 playFX(g?'wood'+Math.floor(rnd(3)):metal?'clang':'masonry',.42*weight,b,1.09-weight*.12);lastClank=.043
 }
 if(lit(b)&&clearSight(b)){
 strikePixels(b.x,b.y,a,metal?3:g?7:4,weight)
 let count=Math.round((metal?3:6)*weight)
 for(let j=0;j<count;j++)mote(b.x,b.y,a+rnd(2.5)-1.25,20+rnd(90),weight*(17+rnd(19)),.26+rnd(.35),metal?1:0)
 for(let j=0;j<2*weight;j++)mote(b.x,b.y,a+rnd(2.95)-1.475,80+rnd(235),.8+rnd(1.3),.1+rnd(.19),metal&&j<4?3:g?7:4)
 }
 // Keep the visibility probe outside the surface and the chip just inside it.
 let u=x,v=y
 if(g){if(g.v)u=g.x;else v=g.y}
 else{
 let l=0,r=1
 for(let j=0;j<5;j++){
 let mid=(l+r)*.5
 if(highBlocked(b.x+(x-b.x)*mid,b.y+(y-b.y)*mid))r=mid
 else l=mid
 }
 u=b.x+(x-b.x)*r;v=b.y+(y-b.y)*r
 let nx=Number(!!highBlocked(u+1,v))-Number(!!highBlocked(u-1,v))
 let ny=Number(!!highBlocked(u,v+1))-Number(!!highBlocked(u,v-1))
 u+=nx*1.86;v+=ny*1.86
 }
 scuffs.push({x:b.x,y:b.y,u,v,g,wasDoor:g?.wood,changed:g?.changed,car,turn:car?.turn,cx:car?.x,cy:car?.y,art:chipArt(g,metal,a,weight),start:time,life:Infinity})
 if(scuffs.length>1024)scuffs.shift()
}
function feedbackTick(dt){
 cameraX*=Math.exp(-dt*27);cameraY*=Math.exp(-dt*27)
 for(let list of [motes,traces,splinters,wallBlood]){
 let write=0
 for(let f of list)if(time-f.start<(f.life||16))list[write++]=f
 list.length=write
 }
}
function drawFeedback(){
 c.save();if(!inBase())clipView()

 for(let f of motes){
 let t=time-f.start,k=t/f.life,d=(1-Math.exp(-t*6))/6
 let x=f.x+f.v*d,y=f.y+f.u*d
 if(f.kind===8){
  const size=f.size*(.35+k)
  c.globalAlpha=.23*(1-k)**2
  c.drawImage(clouds[0],x-size+Math.sin(f.rot+t*6)*k*5,y-size-t*20,size*2,size*2)
 }else if(f.kind===6){
 c.globalAlpha=(1-k)*.69
 let lift=8*Math.sin(pi*k)
 stroke(x,y-lift,x-f.v*.017,y-lift-f.u*.017,1,'#bedce5')
 }else if(f.kind===5){c.globalAlpha=1-k*k;stroke(x,y+t*t*80,x-f.v*.027,y+t*t*80-f.u*.027,f.size,'#620914');dot(x,y+t*t*80,f.size*.55,'#85131f')}else if(f.kind===2){
 let size=f.size*(.44+.92*k)
 c.globalAlpha=(1-k)**2*(.42+(f.tint||0))
 rot(x,y-t*13,f.rot||0,()=>c.drawImage(bloodClouds[(f.var||0)%bloodClouds.length],-size,-size,size*2,size*2))
 }else if(f.kind<=1){
 let size=f.size*(.46+1.7*k)
 c.globalAlpha=(1-k)**2*(f.kind===0?.83:.49)
 c.drawImage(clouds[f.kind],x-size,y-size-t*21,size*2,size*2)
 }else{
 c.globalAlpha=1-k*k;y+=t*t*180
 if(f.kind===3){
 stroke(x,y,x-f.v*.035*(1-k),y-f.u*.035*(1-k),f.size,'#ffb248')
 box(x-1,y-1,2,2,'#fff9cc')
 }else rot(x,y,t*19+f.u,()=>{
 let w=f.size*(f.kind===7?2.6:1.24)
 box(-w,-1,2*w,2,f.kind===7?'#976239':'#77736a');box(-w,-1,w+1,1,f.kind===7?'#e7b574':'#d1ccba')
 })
 }
 }
 for(let q of traces){
 let fade=1-(time-q.start)/q.life
 c.globalAlpha=fade*.14;stroke(q.x,q.y,q.u,q.v,2.6,'#ff8c2a')
 c.globalAlpha=fade*.54;stroke(q.x,q.y,q.u,q.v,1,q.col)
 let tx=q.x+(q.u-q.x)*.62,ty=q.y+(q.v-q.y)*.62
 c.globalAlpha=fade*.86;stroke(tx,ty,q.u,q.v,1.1,'#fff2c2')
 }
 c.restore()
}
// Revolvers and break actions retain spent cases until the reload completes.
function retainsCases(i){return [4,17,19,20,22,24].includes(frameGun(i))}
function ejectCases(i,n,a){
 const kind=fireProfile(i)[4],short=sidearm(i),port=short?12:17
 for(let j=0;j<n;j++){
  const dir=a+(frameGun(i)===12?2.7:1.6)+rnd(.62)-.16+j*.19
  piece(p.x+port*Math.cos(a),p.y+port*Math.sin(a),dir,62+rnd(57),'shell','#e6bb63',6,kind)
 }
}
function casingArt(f){
 if(f.look?.mag)return looseMagazine(f.look.mag,false)
 const hull=f.look==='hull',tube=f.look==='tube',w=hull||tube?5:f.look==='rifle'?4:3
 const x=-Math.floor(w/2),h=hull||tube?3:2
 box(x-1,-1,w+1,h+1,'#171818b8')
 box(x,-1,w,h,hull?'#794f47':tube?'#737570':'#8f7956')
 box(x,-1,w-1,1,hull?'#a67567':tube?'#a09f95':'#b4a17b')
 box(x,-1,1,h,'#ae9872')
 box(x+w-1,-1,1,h,'#554b40')
 if(f.h>1)box(x,-1,1,1,'#d3c6a9')
}
function shotEffect(i,spend=1){
 const profile=fireProfile(i),heavy=profile[3]>=1.2,a=aimAngle()
 let strength=clamp(Math.sqrt(guns[i][3]*guns[i][5]/32),.7,1.9)
 recordVolley(i);strength*=profile[0]*kickScale(i)*(1.46+.84*p.volleyHeat);p.kick=Math.min(13,3.9*strength+p.kick*.43);let quiet=has('silencer',i)
 p.flareDur=quiet?0:(.038+profile[3]*.021+rnd(.009));p.flare=p.flareDur;p.flareSeed=rnd(100);p.flareScale=profile[3]*(.91+rnd(.18));p.barrel=a
 p.twist=profile[2]*.46
 impulse(a,2.55*strength);vibration(.29*strength,heavy?79:46)
 shake=Math.max(shake,heavy?1.65:.88)
 let muz=muzzleOrigin(i,a)
 const chain=p.bursts[i].chain
 if(chain>=5&&delay(i)<.21&&chain%2)
  mote(muz.x,muz.y,a+rnd(.5)-.25,30,quiet?8:14,.85+rnd(.32),8)
 // Warm gunpowder smoke wisps, kicked-up dust and hot orange muzzle sparks from the barrel tip.
 for(let j=0;j<(quiet?2:heavy?5:3);j++)mote(muz.x,muz.y,a+rnd(1.1)-.55,(quiet?28:48)+rnd(75),6+rnd(6),.22+rnd(.22),0)
 if(!quiet){
  for(let j=0;j<(heavy?4:2);j++)mote(muz.x,muz.y,a+(rnd(2)-1)*1.35,18+rnd(42),8+rnd(7),.32+rnd(.28),0)
  for(let j=0;j<(heavy?4:2);j++)mote(muz.x,muz.y,a+rnd(.65)-.325,135+rnd(145),.7+rnd(.65),.06+rnd(.07),3)
  if([17,20,22].includes(i)){
   let gx=muz.x-Math.cos(a)*12,gy=muz.y-Math.sin(a)*12
   for(let s of [-1,1])mote(gx,gy,a+s*1.55+rnd(.3)-.15,35+rnd(30),4+rnd(3),.16+rnd(.1),0)
  }
 }
 fireAudio(i,quiet)

 if(!p.ammo[i])playFX('snap',.29,null,1.35,.08)
 if(!retainsCases(i))ejectCases(i,spend,a)
}
// One cue per visible finish. Pellets share a magazine latch and bursts share an audio budget.
function finishCue(m,shot,head,a){
 const q=combatCue,tier=goreClass(shot,m)
 q.count=time-q.at<2.4?q.count+1:1
 q.at=time;q.head=head
 if(shot?.vol?.emptied&&!shot.vol.latched){
  shot.vol.latched=true
  playFX('batrifle_cock',.19,null,1.28,.065)
 }
 if(time>=q.sound){
  q.sound=time+.095
  playFX(head?'pierce':tier>=2?'boxingpunch3':'boxingpunch2',head?.38:.29,m,.86+Math.min(8,q.count)*.035)
  if(q.count===3||q.count===5||q.count%10===0)playFX('genhit3',.22,null,.85,.065)
 }
 if(head||tier>=2){
  if(prefs.hitPause&&time>=q.next&&(tier>=2||q.count===3)){
   q.pause=.036;q.next=time+1.25
  }
  if(motes.length<265)for(let j=0;j<9;j++)
   mote(m.x,m.y-(m.lift||0),a+(j-4)*.105,170+rnd(230),1+rnd(1.6),.18+rnd(.18),5)
 }
}
function drawChain(){
 const {at,count}=combatCue,t=time-at
 if(count<5||t<0||t>=2.4)return
 const x=clamp(mouse.x+22,10,922),y=clamp(mouse.y-16,18,525)
 c.save();c.globalAlpha=.83*Math.min(1,(2.4-t)*3)
 label(count,x+1,y+1,16,'#090c10')
 label(count,x,y,16,'#eee3c9')
 c.restore()
}
function impact(m,dead,shot){
 let a=shot?Math.atan2(shot.u,shot.v):Math.atan2(m.y-p.y,m.x-p.x)
 if(clearSight(m)){
 let head=shot?.zone==='head'||shot?.hitPart==='head'
 if(dead&&!m.dummy&&!inBase())finishCue(m,shot,head,a)
 markStrike(shot?.hitPart||shot?.zone||'torso',dead)
 if((dead||head)&&time>=confirmTime){
 playFX(head?'crunch':'finish',head?.53:.42,null,(head?1.12:.94)+rnd(.12))
 if(dead&&head)playFX('finish',.42,null,1.2,.024)
 vibration(head?.77:.54,head?96:62);confirmTime=time+.078
 }
 if(shot?.zone)impulse(a,dead?1.7:.7)
 if(hitAudio<=0||dead&&hitAudio<.029){playFX('flesh',dead?.74:.48,m,dead?.8:1.1);if(dead&&rnd(1)<.36)playFX('voice'+m.k+'1',.25,m,1.55);hitAudio=.05}
 if(dead){
 shake=Math.max(shake,head?2.2:1.55)
 }
 }
 const tier=goreClass(shot,m)
 const part=shot?.hitPart??shot?.zone
 m.hitDuration=m.stagger=[.13,.16,.19,.21][tier]+(part==='head'?.035:0)
 m.recoilScale=(m.heavy?.38:1)*[21,30,35,40][tier]
 m.hitSide=part===1?-1:part===2?1:Math.sin(a-m.a)
 m.impact=a
 // Separate arm, chest, head and left/right leg marks from the lost-limb mask.
 const bit=part==='head'?8:part==='legs'?(shot.legBit===4?16:32):part===1||part===2?part:4
 m.wounds|=bit
 if(bit===4)m.chestSide=m.hitSide<0?-1:1
 if(tier>=2||m.h<m.hMax*.4)m.deepWounds|=bit
 scatterHit(m,dead,a,shot)
}
function motion(dt,x,y){
 let d=Math.hypot(p.x-x,p.y-y)
 let lowered=keys.shift&&time-(p.shotAt??-9)>.8?1:0
 p.lampDown=(p.lampDown||0)+(lowered-(p.lampDown||0))*Math.min(1,dt*6)
 p.crouch=(p.crouch||0)+((p.slide||keys.shift?1:0)-(p.crouch||0))*Math.min(1,dt*9)
 feedbackTick(dt);p.kick*=Math.exp(-dt*fireProfile(p.gun)[1]*(has("comp")?4/3:1));p.flare-=dt;marker-=dt;hitAudio-=dt
 p.walking=d>0
 heroPosture(dt)
 if(d){
 trackBlood(p,x,y,d)
 if(!inBase()){
  // Accumulate once per distance travelled. Wet streets and slides soil fabric faster.
  p.grime=Math.min(5,(p.grime||0)+d*(p.slide?.004:p.weather?.exposed?.00032:.00012))
 }
 p.heading=Math.atan2(p.y-y,p.x-x);let prev=p.stride;p.stride+=Math.min(d/28,dt*7.4)
 if(Math.floor(prev/pi)!==Math.floor(p.stride/pi)){
 let side=Math.floor(p.stride/pi)%2?1:-1
 tracks.push({x:p.x-Math.sin(p.heading)*side*5,y:p.y+Math.cos(p.heading)*side*5,a:p.heading,life:.84,wet:inDrain(p)?flooded(p):!shelter(p)})
 if(!keys.shift){
 let pile=underfoot(p.x,p.y)
 if(pile){
 let pick=((p.lastSquish??0)+1+Math.floor(rnd(3)))%4
 p.lastSquish=pick;playFX('remnant'+pick,.037+Math.min(pile,4)*.003,null,.94+rnd(.12)-.025*Math.min(4,pile))
 }else bootStep(p,playerStepGain,.97+rnd(.06))
 if(!inBase()&&!shelter(p)&&rainPower(time)>.3&&!pile&&!flooded(p))playFX('splash',.009,null,.84+rnd(.16))
 }
 }
 }
 // Compact in place. Keep the original length during the pass because it
 // controls the density of splashes and stains.
 let kept=0
 for(const q of tracks)if((q.life-=dt)>0)tracks[kept++]=q
 tracks.length=kept
 kept=0
 for(const f of fragments)if(advanceFragment(f,dt))fragments[kept++]=f
 fragments.length=kept
}
function advanceFragment(f,dt){
 f.life-=dt;if(f.life<=0)return false
 if(f.landed&&!f.h&&!f.dz&&(!f.roll||f.v*f.v+f.u*f.u<=25))return true
 let spd=Math.hypot(f.v,f.u)
 if(f.h>0||f.dz>0){
  let x=f.x+f.v*dt,y=f.y+f.u*dt
  if(!blocked(x,y,0)&&clearRoute(f,{x,y})){f.x=x;f.y=y}
  else{
   // Flying blood splatters onto walls/doors/cars on impact (only heavy/fast droplets to avoid clutter)
   if(f.type==='blood'){if(spd>110&&rnd(1)<.45)wallSplatter(f.x,f.y,x,y,f.size>1.1?1:0);return false}
   // Severed heads, limbs and gibs smear gore onto walls and bounce realistically!
   if(f.type!=='shell'){
    wallSplatter(f.x,f.y,x,y,f.type==='head'||f.type==='body'?2:1)
    if(dist(f,p)<460)playFX('flesh',.26,f,.72+rnd(.25))
   }
   let bx=blocked(x,f.y,0)||!clearRoute(f,{x,y:f.y}),by=blocked(f.x,y,0)||!clearRoute(f,{x:f.x,y})
   if(bx)f.v*=-.48;else f.v*=.72
   if(by)f.u*=-.48;else f.u*=.72
   if(!bx&&!by){f.v*=-.45;f.u*=-.45}
  }
  if(f.type!=="blood")f.a+=f.spin*dt
  f.h+=f.dz*dt;f.dz-=420*dt
  // Airborne severed heads/limbs drip droplets mid-arc
  if((f.type==='head'||f.type==='arm'||f.type==='leg'||f.type==='gib')&&rnd(1)<dt*(fragments.length>180?2:11)){
   stain(f.x,f.y,Math.atan2(f.u,f.v),1.1+rnd(1.5),12+Math.floor(rnd(3)))
  }
  if(f.h<=0){
   f.h=0
   if(f.type==='blood'){
    let form=spd>95?Math.floor(rnd(6)):6+Math.floor(rnd(9))
    stain(f.x,f.y,Math.atan2(f.u,f.v),1.5+f.size*(spd>120?1.35:1)*rnd(3.4),form)
    return false
   }
   if(f.type==='shell'&&!f.landed){f.landed=true;if(f.look?.mag)playFX('snap',.15,f,.67);else playFX('brass',f.look==='hull'?.047:.088,f,(f.look==='pistol'?1.22:f.look==='rifle'?1:.7)+rnd(.13))}
   if(f.type!=='shell'){
    let first=!f.landed;f.landed=true
    let sz=f.type==='body'?14+rnd(5):f.type==='head'?4.2+rnd(3.5):f.type==='gib'||f.type==='brain'?2.8+rnd(2.6):3.6+rnd(3.6)
    if(first||fragments.length<180)stain(f.x,f.y,Math.atan2(f.u,f.v),sz,first?6+Math.floor(rnd(6)):15+Math.floor(rnd(3)),first&&(f.type==='body'||f.type==='head'))
    if(first&&dist(f,p)<460)playFX('flesh',f.type==='head'?.34:.24,f,f.type==='head'?.88:.65)
   }
   if(f.type==='head'){
    // Heads bounce energetically and then roll away along the floor!
    f.dz=f.dz< -34?-f.dz*.44:0;f.v*=.74;f.u*=.74;f.spin*=.65;f.roll=true
   }else if(f.type==='gib'||f.type==='bone'||f.type==='brain'){
    f.dz=f.dz< -38?-f.dz*.36:0;f.v*=.62;f.u*=.62;f.spin*=.55;f.roll=true
   }else if(f.type==='arm'||f.type==='leg'){
    f.dz=f.dz< -48?-f.dz*.3:0;f.v*=.58;f.u*=.58;f.spin*=.45;f.roll=true
   }else{
    f.dz=f.dz< -55?-f.dz*.27:0;f.v*=.47;f.u*=.47;f.spin*=.3
   }
  }
 }else if(f.roll&&spd>5){
  // Rolling / skidding phase on the floor after bouncing (heads roll far & leave bloody smear trails!)
  let drag=f.type==='head'?2.15:f.type==='bone'?3.6:4.8
  let x=f.x+f.v*dt,y=f.y+f.u*dt
  if(!blocked(x,y,0)&&clearRoute(f,{x,y})){
   f.x=x;f.y=y
   f.trail=(f.trail||0)+spd*dt
   let step=f.type==='head'?9.5:13
   if(f.trail>=step){
    f.trail=0
    stain(f.x,f.y,Math.atan2(f.u,f.v),(f.type==='head'?2.6:1.8)+rnd(1.8),15+Math.floor(rnd(3)))
   }
  }else{
   wallSplatter(f.x,f.y,x,y,f.type==='head'?1:0)
   let bx=blocked(x,f.y,0)||!clearRoute(f,{x,y:f.y}),by=blocked(f.x,y,0)||!clearRoute(f,{x:f.x,y})
   if(bx)f.v*=-.45;if(by)f.u*=-.45;if(!bx&&!by){f.v*=-.4;f.u*=-.4}
  }
  let dir=f.spin>=0?1:-1
  f.a+=spd*dt*(f.type==='head'?.24:.12)*dir
  let k=Math.exp(-dt*drag);f.v*=k;f.u*=k
  if(spd*k<=5){f.v=f.u=0;f.roll=false;if(f.type==='head')stain(f.x,f.y,f.a,4.5+rnd(2.5),6+Math.floor(rnd(6)),true)}
 }
 return true
}
function debris(){
 for(let q of tracks)if(!inBase()&&revealed(q))rot(q.x,q.y,q.a,()=>{
 c.globalAlpha=q.life*.7;oval(0,0,5,2.5,'#081524')
 if(q.wet){c.strokeStyle='#9cbed1';c.lineWidth=.8;c.beginPath();c.ellipse(0,0,12-9*q.life,8-6*q.life,0,0,2*pi);c.stroke()}
 })
 c.save();if(!inBase())clipView();
 if(!inBase()&&denseOnScreen(fragments,12,520,320))drawClippedBatch(drawFragments,mapName==='city'?1:0)
 else drawFragments()
 c.restore()
}
function drawFragments(){
 let zoom=view()
 for(let f of fragments)if(Math.abs(f.x-p.x)<520*zoom&&Math.abs(f.y-p.y)<320*zoom){
 if(f.type==='shell'&&f.h>1)box(f.x-1,f.y+1,3,1,'#07090a77')
 if(f.type!=='blood'&&f.type!=='shell'){
  let tiny=f.type==='gib'||f.type==='bone'||f.type==='brain'
  let rw=tiny?3.6:f.type==='head'?6.2:f.type==='body'?11:8.2
  let rh=tiny?2.3:f.type==='head'?5.2:f.type==='body'?6.5:4.5
  oval(f.x+1.5,f.y+1.8,rw+f.h*.06,rh,'rgba(5,6,10,'+((tiny?.38:.5)/(1+f.h*.07))+')',f.a)
 }
 rot(f.x,f.y-f.h,f.a,()=>{
 c.globalAlpha=f.type==='shell'||f.type==='blood'?Math.min(1,f.life*2):1
 if(f.type==='shell')casingArt(f)
 else if(f.type==='blood')oval(0,0,1.7+Math.hypot(f.v,f.u)*.021,1.06*f.size,f.col)
 else remains(f)
 })
 }
}
let hitKind=''
function markStrike(kind,dead=false){
 if(marker>.09&&!dead&&(lethal||critical))return
 hitKind=kind;lethal=dead;critical=kind==='head';marker=dead?.21:.128
}
function hitCross(){
 drawChain()
 if(marker<=0)return
 let u=marker/(lethal?.21:.128),tone=critical?'#ffce59':lethal?'#ff674a':'#fffbe3'
 if(hitKind==='shield'||hitKind==='armor')tone='#87dafa'
 if(hitKind==='legs'&&!lethal)tone='#ffb475'
 for(let j=0;j<4;j++)rot(mouse.x,mouse.y,pi/4+j*pi/2,()=>{
 if(hitKind==='shield'){
  c.globalAlpha=Math.min(1,u*3);box(6,-4,2,8,tone);box(8,-2,1,4,'#d9f7ff');return
 }
 if(hitKind==='legs'&&!lethal&&j>=2)return
 let x=4+7*u*u,w=lethal?9:6
 c.globalAlpha=Math.min(1,u*3);box(x-1,-2,w+2,4,'#0a0c16bb');box(x,-1,w,2,tone)
 if(lethal)box(x+w-2,-2,2,4,'#ff674a')
 if(critical)box(x+w+2,-1,3,2,'#fff6bc')
 })
}
// Character equipment is drawn in the same local coordinates as the animated limbs.
const kitFabric=['#747b79','#62795c','#496883','#736080','#99734a','#705f4d']
// Real-world gear models per slot and rarity tier. Stats still come from the tier;
// the model sets the name and how it looks on you, on the floor and in the inventory.
const gearModels={
 helmet:[['Bike helmet','Hard hat'],['Motorcycle helmet','Riot helmet'],['Police helmet','Ballistic helmet'],['Military helmet'],['Tactical helmet']],
 boots:[['Rain boots','Sneakers'],['Hiking boots','Winter boots'],['Work boots'],['Combat boots'],['Tactical boots']],
 gloves:[['Garden gloves','Bike gloves'],['Work gloves','Winter gloves'],['Leather gloves'],['Tactical gloves'],['Armored gloves']],
 vest:[['Hi-vis vest','Fishing vest'],['Hunting vest'],['Police vest'],['Plate carrier'],['Heavy armor']]
}

// Short, broken pressure fronts stay behind the HUD and stop at the sight mask.
function drawScreamWaves(){
 const hit=p.screamShock
 if(!hit||time-hit.at>=1.6||!inSightFan(hit.x-viewX,hit.y-viewY))return
 c.save();clipView();c.translate(hit.x,hit.y)
 for(let i=0;i<3;i++){
  const age=(time-hit.at-i*.23)/1.12
  if(age<=0||age>=1)continue
  const r=14+age*360
  c.globalAlpha=.54*(1-age)**2
  c.strokeStyle=i===1?'#e39c86':'#f9e5ca'
  c.lineWidth=2.5-age*2
  c.beginPath()
  for(let j=0;j<10;j++){
   const a=j*pi/5+i*.35
   c.moveTo(r*Math.cos(a),r*Math.sin(a));c.arc(0,0,r,a,a+.39+.15*Math.sin(j*19))
  }
  c.stroke()
 }
 c.restore()
}
function drawScreamShock(){
 const hit=p.screamShock
 if(!hit)return
 const age=time-hit.at
 if(age>=2||age<0){p.screamShock=null;return}
 const k=hit.power*(1-age*.5)**2
 const a=Math.atan2(hit.y-p.y,hit.x-p.x)
 c.save()
 const edge=c.createRadialGradient(480,270,110,480,270,530)
 edge.addColorStop(0,'#33172300');edge.addColorStop(.64,'#64263980');edge.addColorStop(1,'#200e1afa')
 c.globalAlpha=k;box(0,0,960,540,edge)
 c.globalAlpha=k*.56
 glow(480+410*Math.cos(a),270+245*Math.sin(a),320,'#edab87ae')
 c.translate(480,270)
 c.globalAlpha=k*.38*prefs.shake/100
 for(let i=0;i<48;i++){
  const angle=i*2.4,r=.84+.13*Math.sin(73*i+age*6)
  const x=540*Math.cos(angle),y=310*Math.sin(angle)
  stroke(x*r,y*r,x,y,1,'#e2c4ab')
 }
 c.restore()
}
