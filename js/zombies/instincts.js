// Ordinary upright infected only. Special encounters keep their own attacks.
function ordinaryInfected(m){
 return m.k<2&&!m.strain&&!m.heavy&&!m.stalker&&!m.riot&&!m.bomber&&!m.screamer&&!m.carrier&&!m.blind&&!m.official&&!m.dummy&&!m.sleeping
}
function rollInstinct(m){
 if(!ordinaryInfected(m))return
 const r=design(m),roll=rnd(1)
 if(roll<.03){m.feral=true;m.s*=1.12}
 else if(roll<.06){m.tough=true;m.h=Math.ceil(m.h*1.4)}
 else if(roll<.09)m.clouded=true
 else if(roll<.12)m.listener=true
 if(r.job===14)m.s*=.88 // hospital gowns
 if(r.job===16||r.job===17)m.listener=true
 if(r.job===9||r.job===19)m.disciplined=true
 if(r.decay===2&&rnd(1)<.55)r.decay=3
}
function playDead(m,shot){
 if(!shot||shot.i==null||shot.blast||shot.melee||shot.hitPart==='head'||m.h< -25||m.lost||m.playedDead||
    m.group||m.held||m.thrown||m.rise||m.officer||m.security||!ordinaryInfected(m)||rnd(1)>=.045)return false
 const lethal=m.h
 m.h=1
 if(!knockDown(m,Number.isFinite(shot.v+shot.u)?Math.atan2(shot.u,shot.v):m.a+pi)){
  m.h=lethal;return false
 }
 m.playedDead=true;m.trip.cause='feign';m.trip.riseAt+=3+rnd(3)
 stopBashing(m);m.bashing=m.rushAttack=null
 playFX('drag',.32,m,.78)
 return true
}
function interruptInfected(m){
 m.rushAttack=null;m.charge=0;m.charging=null
 if(p.grabber===m)p.grabber=null
}
function grapplePace(){
 const m=p.grabber
 if(!m)return 1
 if(m.h<=0||m.trip||m.shove||m.lost||time>=m.releaseAt||dist(m,p)>34||!clearRoute(m,p)){
  p.grabber=null;return 1
 }
 return .23
}
function tryGrab(m){
 if(!ordinaryInfected(m)||m.lost||m.roamer||p.grabber||p.h<=0||p.lastChance||p.vaulting||p.slide||
    p.grabSafe>time||dist(m,p)>28||rnd(1)>(m.feral?.24:.11))return
 p.grabber=m;m.releaseAt=time+1.35;p.grabSafe=time+5
 playFX('cloth',.5,m,.83)
}
function rushTick(m,d,dt){
 const a=m.rushAttack
 if(!a){
  if(d<39||d>64||!m.tracking||m.recovery>0||m.bashing||m.roamer||m.lost||m.rushCheck>time||
     !ordinaryInfected(m))return false
  m.rushCheck=time+2.6+rnd(2)
  if(rnd(1)>(m.feral?.65:m.k===1?.37:.18)||!line(m,p)||!clearRoute(m,p))return false
  m.a=Math.atan2(p.y-m.y,p.x-m.x)
  m.rushAttack={at:time,dx:Math.cos(m.a),dy:Math.sin(m.a)}
  playFX('drag',.29,m,1.28)
  return true
 }
 const age=time-a.at
 if(age<.32)return true
 // Only count the part of this frame inside the 150 ms dash.
 let travel=Math.max(0,Math.min(age,.47)-Math.max(.32,age-dt))*320
 if(!travel&&age<.47)return true
 while(travel>0){
  const n=Math.min(3,travel),x=p.x-m.x,y=p.y-m.y
  if(x*x+y*y<25*25&&x*a.dx+y*a.dy>0&&Math.abs(x*a.dy-y*a.dx)<17&&line(m,p)&&clearRoute(m,p)){
   m.strike=time;damageFromZombie(m,.95);break
  }
  if(touchesPlayer(m,m.x+a.dx*n,m.y+a.dy*n)||!pushBody(m,a.dx*n,a.dy*n))break
  travel-=n
  if(travel<=0)return true
 }
 m.rushAttack=null;m.recovery=.76;m.startled=time+.37;m.rethink=0
 return true
}
// Pick at most six feeders once on death. Never search the crowd per frame.
function fallenCivilian(q){
 const body=p.casualty={x:q.x,y:q.y,a:q.a||0,until:time+40,meal:{x:q.x,y:q.y}}
 let count=0
 for(const m of zombiesNear(q.x,q.y)){
  if(!ordinaryInfected(m)||m.h<=0||m.group||m.rise||m.trip||m.climb||m.bashing||m.rushAttack||
    dist(m,q)>118||!line(m,q)||!clearRoute(m,q))continue
  m.feast=body;m.feedUntil=time+5+rnd(4);m.investigate=null
  if(++count===6)break
 }
}
function drawCasualty(){
 const b=p.casualty
 if(!b||b.until<time||dist(b,p)>700*view()||!clearSight(b))return
 rot(b.x,b.y,b.a,()=>{
  oval(-4,2,22,10,'#0c1117ab');oval(4,2,12,8,'#521c24')
  for(const s of [-1,1]){
   stroke(-6,s*3,-21,s*6,6,'#171b24');stroke(-6,s*3,-20,s*6,4,'#494f59')
   box(-23,s*6-2,5,4,'#231e1d')
   stroke(4,s*6,1,s*13,5,'#6c4835');box(-2,s*13-2,4,4,'#af8466')
  }
  box(-9,-7,18,14,'#241e20');box(-8,-6,16,12,'#896043')
  box(-6,-5,2,10,'#c99a69');box(1,-5,4,9,'#602531')
  oval(11,0,6,5,'#2b2323');box(12,-3,4,6,'#b58d6e')
 })
}
