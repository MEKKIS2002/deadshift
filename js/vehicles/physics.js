function frameOf(q,x=q.x,y=q.y,a=q.turn||0){
 let c=Math.cos(a),s=Math.sin(a),u=q.rx,v=q.ry
 return {x,y,c,s,u,v,w:Math.abs(c*u)+Math.abs(s*v),h:Math.abs(s*u)+Math.abs(c*v)}
}
function localPoint(f,x,y){
 let dx=x-f.x,dy=y-f.y
 return {x:dx*f.c+dy*f.s,y:dy*f.c-dx*f.s}
}
function worldPoint(f,x,y){
 return {x:f.x+x*f.c-y*f.s,y:f.y+y*f.c+x*f.s}
}
function containsBody(f,x,y,r=0){
 let dx=x-f.x,dy=y-f.y
 return Math.abs(dx*f.c+dy*f.s)<f.u+r&&Math.abs(dy*f.c-dx*f.s)<f.v+r
}
function edgeDistance(q,x,y,pad=0){
 let f=frameOf(q)
 return Math.min((f.u+pad)/(Math.abs(x*f.c+y*f.s)||.00001),(f.v+pad)/(Math.abs(y*f.c-x*f.s)||.00001))
}
function bodyFace(q,point=p){
 let f=frameOf(q),t=localPoint(f,point.x,point.y)
 return worldPoint(f,clamp(t.x,-f.u-2,f.u+2),clamp(t.y,-f.v-2,f.v+2))
}
function carFace(q,trunk=false){
 if(!trunk)return bodyFace(q)
 return worldPoint(frameOf(q),q.v?0:-55,q.v?-55:0)
}
function heading(q){return (q.v?pi/2:0)+(q.turn||0)}
function nose(q,d){let a=heading(q);return {x:q.x+Math.cos(a)*d,y:q.y+Math.sin(a)*d}}
// Rasterize at pixel centers so movement, rays and impact points share the same rotated edges.
function bodyPixels(f,r,map,bit,on,corner=0){
 let {c,s,u,v}=f,ix=Math.round(f.x),iy=Math.round(f.y)
 u+=r;v+=r
 let w=Math.ceil(f.w+r*1.415),h=Math.ceil(f.h+r*1.415)
 for(let j=-h;j<h;j++){
 let row=iy+j+OY
 if(row<0||row>=Y){if(!bit)return false;continue}
 let a=(-w+.5)*c+(j+.5)*s,b=(j+.5)*c-(-w+.5)*s,rowOff=row*X
 for(let i=-w;i<w;i++,a+=c,b-=s)if(Math.abs(a)<u&&Math.abs(b)<v){
 if(corner){
  const dx=Math.max(0,Math.abs(a)-u+corner),dy=Math.max(0,Math.abs(b)-v+corner)
  if(dx*dx+dy*dy>corner*corner)continue
 }
 let col=ix+i+OX
 if(col<0||col>=X){if(!bit)return false;continue}
 let k=rowOff+col
 if(!bit){if(map[k]&15)return false}
 else if(on)map[k]|=bit
 else map[k]&=~bit
 }
 }
 return true
}
function carMask(q,on){
 if(on&&q.broken)return
 let f=frameOf(q)
 // Solid bumpers still stop movement. Only the passenger compartment blocks sight.
 if(!q.kind&&!q.small&&!q.wreck&&q.model!=null){
  bodyPixels(f,0,solids,4,on)
  const rear=q.ambulance?-49:q.model===2?-39:-31
  const a=heading(q),center=(rear+28)/2
  const cabin=frameOf({x:q.x+Math.cos(a)*center,y:q.y+Math.sin(a)*center,rx:(28-rear)/2,ry:q.ambulance?21:18,turn:a})
  bodyPixels(cabin,0,solids,2,on,q.ambulance?6:10)
 }else bodyPixels(f,0,solids,q.small||q.wreck||['works','crates','produce','baggage','seating'].includes(q.kind)?4:2,on)
 bodyPixels(f,10,pads,2,on)
}
function bodyInit(q){
 q.navX=q.x;q.navY=q.y;q.turn=q.turn0||0;q.spin=q.pendingTurn=0
 // Tiny street props & wooden crates slide easily when bumped; cars stay heavy.
 q.mass=q.small?(q.kind==='drum'?.55:.3):q.kind==='crates'?.42:q.kind==='produce'?.95:q.kind?4:q.wreck?7:17
 q.inertia=q.mass*(q.rx*q.rx+q.ry*q.ry)/3
 q.breakable=['case','cargo','crates','produce'].includes(q.kind)
 q.maxHp=q.breakable?(q.kind==='cargo'?40:q.kind==='produce'?32:26):1250
 q.hp=q.maxHp;q.broken=false
}
function damageBox(q,dmg,hx=q.x,hy=q.y){
 if(!q||!q.breakable||q.broken)return false
 q.hp-=dmg
 burst(hx,hy,'#9c7850',q.hp<=0?15:5)
 playFX(q.cabinet?'wood_destroy2':q.hp<=0?'break':'wood'+Math.floor(rnd(3)),q.hp<=0?.55:.32,q,q.hp<=0?.95:1.1)
 if(q.hp<=0){
  q.broken=true;q.active=false;q.launch=null;q.holder=null
  if(!inBase())ruins.push({x:q.x-q.rx,y:q.y-q.ry,w:2*q.rx,h:2*q.ry,fragile:{material:q.kind==='case'?'fabric':'wood'}})
  q.vx=q.vy=q.spin=q.pendingTurn=0
  carMask(q,false)
  // Padded footprints overlap. Restore only the surviving neighbours.
  let radius=Math.hypot(q.rx,q.ry)+30
  for(let b of [...cars,...movers])if(!b.broken&&dist(q,b)<radius+Math.hypot(b.rx,b.ry))carMask(b,true)
  changedBodies.add(q);destination.x=-10000;guide=streetGrid=null
  lastShadow='';lampRevision++
  if(!q.looted){
   q.looted=true;let r=rnd(1)
   if(r<.42)scatter(q,'scrap',1+Math.floor(rnd(2)))
   else if(r<.72)scatter(q,'cash',18+Math.floor(rnd(22)))
   else if(r<.9)scatter(q,'ammo',4+Math.floor(rnd(6)),p.main!=null&&rnd(1)<.5?1:0)
  }
 }
 return true
}
function applyPush(q,x,y,jx,jy){
 if(q.broken)return
 q.vx+=jx/q.mass;q.vy+=jy/q.mass
 q.spin=clamp(q.spin+((x-q.x)*jy-(y-q.y)*jx)/q.inertia,-2.4,2.4)
}
// Minimum translation axis and contact point of two oriented rectangles.
function bodyContact(f,b){
 let g=frameOf(b),x=g.x-f.x,y=g.y-f.y,depth=Infinity,nx,ny
 if(Math.abs(x)>=f.w+g.w||Math.abs(y)>=f.h+g.h)return
 function project(t,i,j){return t.u*Math.abs(t.c*i+t.s*j)+t.v*Math.abs(t.c*j-t.s*i)}
 for(let [i,j] of [[f.c,f.s],[-f.s,f.c],[g.c,g.s],[-g.s,g.c]]){
 let d=x*i+y*j,k=project(f,i,j)+project(g,i,j)-Math.abs(d)
 if(k<=0)return
 if(k<depth){depth=k;nx=d<0?-i:i;ny=d<0?-j:j}
 }
 let t=-x*ny+y*nx,r=project(f,-ny,nx),s=project(g,-ny,nx)
 let mid=(Math.max(-r,t-s)+Math.min(r,t+s))/2,h=project(f,nx,ny)-depth*.5
 return {nx,ny,x:f.x+nx*h-ny*mid,y:f.y+ny*h+nx*mid}
}
function collideBodies(a,b,h){
 let {nx,ny,x,y}=h
 let ra=(x-a.x)*ny-(y-a.y)*nx,rb=(x-b.x)*ny-(y-b.y)*nx
 let v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny+a.spin*ra-b.spin*rb
 if(v<=0)return
 let j=1.14*v/(1/a.mass+1/b.mass+ra*ra/a.inertia+rb*rb/b.inertia)
 applyPush(a,x,y,-nx*j,-ny*j);applyPush(b,x,y,nx*j,ny*j)
 if(v>65&&dist(p,a)<480)playFX('clang',.38,a,.79)
}
let lastBodyFlow=-1
function moveMotor(q,dx,dy,turn=0,placing=false){
 if(q.broken)return false
 if(!dx&&!dy&&!turn)return true
 let x=q.x+dx,y=q.y+dy,a=(q.turn||0)+turn,f=frameOf(q,x,y,a),w=f.w,h=f.h
 if(!placing&&mapName==='city'&&(x-w<-140||y-h<-2140||x+w>11380||y+h>2530||nearWater({x,y},4)))return false
 if(x-w<4-OX||y-h<4-OY||x+w>X-OX-4||y+h>Y-OY-4)return false
 if(p.vaulting&&containsBody(f,p.vaulting.x,p.vaulting.y,11))return false
 if([...doors,...stations,...vents,...loot,...floorGuns,...caches,...(q.launch?[]:drops)].some(t=>containsBody(f,t.x,t.y,18)))return false
 let neighbors=[]
 for(let b of [...cars,...movers]){
 if(q===b||b.broken||Math.abs(x-b.x)>w+Math.hypot(b.rx,b.ry)+40||Math.abs(y-b.y)>h+Math.hypot(b.rx,b.ry)+40)continue
 let hit=bodyContact(f,b)
 if(hit){if(!placing)collideBodies(q,b,hit);return false}
 neighbors.push(b)
 }
 if(buses.some(b=>bodyContact(f,{x:b.x,y:b.y,rx:b.v?44:121,ry:b.v?121:44})))return false
 carMask(q,false)
 let ok=true,steps=placing?1:Math.max(1,Math.ceil(Math.hypot(dx,dy)/4))
 for(let st=1;st<=steps&&ok;st++){
  let t=st/steps,tf=st===steps?f:frameOf(q,q.x+dx*t,q.y+dy*t,(q.turn||0)+turn*t)
  ok=bodyPixels(tf,0,solids,0)
 }
 carMask(q,true)
 if(!ok){if(!placing&&(dx||dy)){let arm=0,n=0;for(let i of [-1,1])for(let j of [-1,1]){let t=worldPoint(f,i*(f.u-.5),j*(f.v-.5));if(blocked(t.x,t.y,0)){arm+=(t.x-x)*q.vy-(t.y-y)*q.vx;n++}}if(n)q.spin=clamp(q.spin-arm*q.mass/(n*q.inertia)*.42,-3,3)}return false}
 let hit=m=>containsBody(f,Math.floor(m.x)+.5,Math.floor(m.y)+.5,10)












 let r=q.launch,fast=r&&Math.hypot(q.vx,q.vy)>58
 for(let m of z)if(m.h>0&&m!==q.holder&&hit(m)){
 if(fast)hurt(m,86,false,{v:q.vx,u:q.vy,force:86,blast:true})
 if(m.h>0)return false
 }
 if(hit(p)){
 if(fast)wreckImpact(q,r.x,r.y,q.small?12:q.kind?19:32)
 return false
 }
 if(r)for(let item of drops)if(hit(item)){
 let to={x:item.x+dx,y:item.y+dy}
 if(blocked(to.x,to.y,0)||!clearRoute(item,to))return false
 item.x=to.x;item.y=to.y
 }
 carMask(q,false)
 if(ok){
 q.x=x;q.y=y;q.turn=a;q.moved=true
if(!q.small){lastShadow='';lampRevision++;changedBodies.add(q);if(time-lastBodyFlow>.24||lastBodyFlow>time){guide=streetGrid=null;destination.x=-10000;lastBodyFlow=time}}
 if(!placing&&time>q.grind){playFX(q.cabinet?'metal_scrape1':q.small?'clang':'hinge',q.small?.16:.24,q,q.small?1.34:.68);q.grind=time+1.7}
 }
 carMask(q,true);for(let b of neighbors)bodyPixels(frameOf(b),10,pads,2,true);return true
}
function resetMotors(){
 for(let edge of checkedLinks)edge.closed=false;checkedLinks.clear();changedBodies.clear()
 for(let q of movers){carMask(q,false);q.x=q.ox;q.y=q.oy;q.moved=false;q.launch=null;q.broken=false;q.hp=q.maxHp}
 movers.length=0
 for(let q of cars)carMask(q,false)
 for(let q of cars){
 Object.assign(q,{x:q.ox,y:q.oy,moved:false,launch:null,hp:1250,wreck:false,looted:false,dx:0,dy:0,vx:0,vy:0,grind:0});bodyInit(q)
 carMask(q,true)
 }
 streetGrid=null;destination.x=-10000
}
function turnStep(q,dt){
 q.pendingTurn+=q.spin*dt
 q.spin*=Math.exp(-(q.small?3.2:2.5)*dt)
 if(Math.abs(q.spin)<.0003)q.spin=0
 if(Math.abs(q.pendingTurn)*Math.hypot(q.rx,q.ry)<.35)return
 let a=q.pendingTurn;q.pendingTurn=0
 if(!moveMotor(q,0,0,a))q.spin*=-.14
}
function vehicleTick(dt){
 for(let q of [...cars,...movers]){
 if(q.broken)continue
 if(q.launch){skidTick(q,dt);turnStep(q,dt);continue}
 // Far from you, a parked body only needs simulating when infected are leaning on it.
 let nearby=zombiesNear(q.x,q.y)
 if(dist(q,p)>1400&&!(q.timer>0)&&!q.spin&&!q.vx&&!q.vy&&!nearby.length)continue
 let f=frameOf(q)
 if(q.armed&&containsBody(f,p.x,p.y,13))alarm(q)
 if(q.timer>0){q.timer-=dt;q.beep-=dt;if(q.beep<=0){q.beep=.45;playFX('alarm',.38,q)}}
 if(!q.kind&&q.hp<355&&dist(q,p)<720&&rnd(1)<dt*(q.wreck?2:6)){
 let exhaust=nose(q,33);mote(exhaust.x,exhaust.y,-1.57,80,22,.9,0)
 }
 let contacts=[]
 for(let m of nearby){
 if(m.h<=0||m.rise||m.trip||m.flight>0||m.ram||m.setup?.q===q||m.stunned>time||!containsBody(f,m.x,m.y,42))continue
 let u=Math.cos(m.a),v=Math.sin(m.a)
 if(q.kind&&!clearRoute(m,q))continue
 if((q.x-m.x)*u+(q.y-m.y)*v>0)contacts.push({at:bodyFace(q,m),u,v,heavy:m.heavy})
 }
 // Two infected are enough to shove a car out of the way; a crowd moves it fast.
 if(contacts.length>=(q.small?1:2)||contacts.some(t=>t.heavy)){
 let force=dt*(q.small?160:q.kind?260:340)*Math.min(1,12/contacts.length)
 for(let t of contacts){
 let j=force*(t.heavy?5:1)
 applyPush(q,t.at.x,t.at.y,t.u*j,t.v*j)
 }
 }
 let friction=Math.exp(-dt*(q.kind?4:2.5))
 q.vx*=friction;q.vy*=friction
 if(Math.abs(q.vx)<.08)q.vx=0
 if(Math.abs(q.vy)<.08)q.vy=0
 q.dx+=q.vx*dt;q.dy+=q.vy*dt
 let dx=Math.trunc(q.dx),dy=Math.trunc(q.dy)
 q.dx-=dx;q.dy-=dy
 if(dx&&!moveMotor(q,dx,0))q.vx*=-.08
 if(dy&&!moveMotor(q,0,dy))q.vy*=-.08
 if(q.spin)turnStep(q,dt)
 }
}





















function motorHit(q,dmg){
 if(q.wreck)return
 alarm(q);q.hp-=dmg
 if(q.hp>0)return
 carMask(q,false); q.burn=time;q.wreck=true;if(!q.small&&!q.kind){q.mass=7;q.inertia=q.mass*(q.rx*q.rx+q.ry*q.ry)/3};q.armed=q.on=false;q.timer=0;carMask(q,true);lastShadow=''
 explode(q,235,240,true)
 for(let sign of [-1,1])blasts.push({...nose(q,sign*36),age:0,radius:95+rnd(42),seed:rnd(6)})
 for(let j=0;j<48;j++)mote(q.x,q.y,rnd(2*pi),140+rnd(480),2+rnd(4),.48+rnd(.55),j%2?4:3)
 if(dist(q,p)<650){playFX('boom',.76,q,.56,.16);shake=Math.max(shake,15*(1-dist(q,p)/650))}
}

const roofs=[],buses=[],streets=[]
