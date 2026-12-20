const relayDuration=55
function relaySite(){
 // Both maps randomize deployment. Pick a clear patch on the same side of walls.
 let best=null,score=-1
 for(const radius of [240,180,310,120,85])for(let j=0;j<24;j++){
  const a=j*pi/12,x=Math.round(p.x+radius*Math.cos(a)),y=Math.round(p.y+radius*Math.sin(a))
  const site={x,y}
  if(blocked(x,y,12)||!line(p,site)||!clearRoute(p,site))continue
  if(doorsNear(x-74,y-74,x+74,y+74).some(g=>dist(site,g)<70))continue
  const crew=[[-47,0],[0,44],[47,0]].map(([u,v],index)=>({x:x+u,y:y+v,index,h:100,hit:0}))
  if(crew.some(q=>blocked(q.x,q.y,12)||!line(site,q)||!clearRoute(site,q)))continue
  const entries=[]
  for(let k=0;k<24;k++){
   const angle=k*pi/12
   for(const d of [340,260,195]){
    const q={x:x+Math.cos(angle)*d,y:y+Math.sin(angle)*d,street:true}
    if(blocked(q.x,q.y,12)||!line(q,site)||!clearRoute(q,site))continue
    entries.push(q);break
   }
  }
  const value=entries.length+(radius===240?3:0)
  if(entries.length&&value>score){best={x,y,crew,entries,elapsed:0,pulse:0,started:false};score=value}
  if(entries.length>=15)return best
 }
 return best
}
function relayAlive(r){return r.crew.filter(q=>q.h>0).length}
function relayStatus(){
 const r=p.relay
 if(!r)return 'Relay offline · retry'
 if(r.done)return null
 if(r.failed)return 'Crew lost · retry raid'
 if(!r.started)return 'Reach relay · '+Math.round(dist(p,r)/23)+' m'
 if(dist(p,r)>240)return 'Return to relay · paused'
 return 'Defend · '+Math.ceil(relayDuration-r.elapsed)+'s · '+relayAlive(r)+'/3 alive'
}
function relayTick(dt){
 const r=p.relay
 if(!r||r.done||r.failed)return
 const d=dist(p,r)
 if(!r.started){
  if(d>108||!clearSight(r)||!clearRoute(p,r))return
  r.started=true;playFX('staticBurst',.55);say('Relay online · protect the technicians')
 }
 if(!relayAlive(r)){r.failed=true;say('Relay lost · retry next raid');return}
 if(d<=240)r.elapsed+=dt
 if(r.elapsed>=relayDuration){
  r.done=true;playFX('coin',.5);say('Signal restored · extract to secure this route');return
 }
 r.pulse-=dt
 if(r.pulse>0||d>450)return
 r.pulse=7;reportNoise(r,930)
 let count=0
 const start=Math.floor(rnd(r.entries.length))
 for(let j=0;j<r.entries.length&&count<2&&activeWaveCount()<wavePlan.limit;j++){
  const q=r.entries[(start+j)%r.entries.length]
  if(dist(p,q)<150||blocked(q.x,q.y,12)||!line(q,r)||!clearRoute(q,r)||z.some(m=>m.h>0&&dist(m,q)<65))continue
  const m=spawnOne(false,true,0,{...q})
  if(m){m.relayRush=true;count++}
 }
}
// Ordinary infected switch to exposed technicians. Special enemies retain their own attacks.
function attackRelay(m,dt,d){
 const r=p.relay
 if(!r.started||r.done||r.failed||m.heavy||m.stalker||m.screamer||m.bomber||m.k===3||m.precinctHome||m.official||m.group?.lure||d<30||dist(m,r)>410)return false
 let target,range=m.relayRush?440:Math.min(300,d+85)
 for(const q of r.crew){
  if(q.h<=0)continue
  const len=dist(m,q)
  if(len<range&&line(m,q)&&clearRoute(m,q)){target=q;range=len}
 }
 if(!target)return false
 m.a=Math.atan2(target.y-m.y,target.x-m.x)
 m.searching=false
 if(range>24)steer(m,target,dt,range)
 else if(charged(m,target,dt)&&target.hit<=time){
  target.hit=time+.65;target.h=Math.max(0,target.h-8)
  playFX('iron',.25,target,.7)
  if(!target.h){
   say('Technician down · '+relayAlive(r)+' remaining')
   if(!relayAlive(r)){r.failed=true;say('Relay lost · retry next raid')}
  }
 }
 return true
}
function relayHud(){
 const r=p.relay
 if(!r||r.failed||r.done)return
 box(15,108,212,5,'#172529');box(15,108,212*r.elapsed/relayDuration,5,'#75ebca')
 const dx=(r.x-viewX)/view()-lookX,dy=(r.y-viewY)/view()-lookY
 const k=Math.max(1,Math.abs(dx)/410,Math.abs(dy)/177)
 const x=480+dx/k,y=270+dy/k-56
 box(x-51,y-12,102,17,'#071518ed')
 label(r.started?'REPAIR '+Math.floor(100*r.elapsed/relayDuration)+'%':'RELAY · '+Math.ceil(dist(p,r)/23)+' m',x,y,12,'#87f6d2','center')
}
function drawRelay(){
 const r=p.relay
 if(!r||dist(p,r)>800*view())return
 const ink='#09151b',metal='#85969b',led=r.failed?'#f05d45':r.done?'#7cf093':'#67e3e4'
 if(clearSight(r))rot(r.x,r.y,0,()=>{
  glow(0,0,88,'#58dfcf40')
  for(const q of r.crew){
   const dx=q.x-r.x,dy=q.y-r.y
   for(let j=0;j<40;j++)box(dx*j/40+Math.sin(j*.18)*3,dy*j/40,2,2,ink)
  }
  box(-29,-19,58,42,ink);box(-27,-17,54,37,'#58655a');box(-26,-16,52,2,'#a0aa8e')
  for(const x of [-25,18]){
   box(x,-17,7,37,'#354445');box(x+1,-15,2,30,metal)
   for(const y of [-14,12])box(x+1,y,5,4,'#c0a868')
  }
  for(const x of [-21,21]){
   box(x-2,-15,4,3,'#d5bd76');box(x-2,14,4,3,'#d5bd76')
   box(x-1,-14,2,1,ink);box(x-1,15,2,1,ink)
  }
  box(-16,-12,32,17,ink)
  for(let j=0;j<13;j++){
   const h=r.started&&!r.failed?4+Math.round(3*Math.sin(time*8+j*.8)):1
   box(-13+2*j,-4-h/2,1,h,led)
  }
  for(let j=0;j<5;j++){dot(-12+6*j,12,3,ink);dot(-12+6*j,11,2,j?metal:led)}
  box(9,-43,3,28,ink);box(10,-41,1,25,metal)
  for(let j=0;j<3;j++)box(3-j*2,-40+j*7,15+j*4,2,metal)
  if(Math.sin(time*6)>0){dot(10,-44,2,'#ff7153');glow(10,-44,10,'#ff4d35aa')}
 })
 for(const q of r.crew){
  if(!clearSight(q))continue
  const a=Math.atan2(r.y-q.y,r.x-q.x)
  rot(q.x,q.y,q.h?a:a+1,()=>{
   if(!q.h)c.globalAlpha=.55
   oval(-2,3,16,14,'#03070da6')
   for(const side of [-1,1]){
    const y=side*8
    box(-13,y-4,17,8,ink);box(-11,y-3,12,5,'#425668')
    const reach=r.started&&!r.done&&q.h?Math.round(2*Math.sin(time*6+side+q.index)):0
    box(0,y-4,17+reach,8,ink);box(1,y-3,12+reach,6,'#50697a')
    box(8+reach,y-3,3,6,'#d5d7ac');box(14+reach,y-2,3,4,'#99704c')
   }
   box(-10,-12,18,24,ink);box(-8,-11,14,22,q.hit>time?'#f05442':'#de762c')
   for(const y of [-8,5])box(-8,y,13,3,'#e4e5af')
   box(-11,-6,5,12,'#283843');box(-10,-5,2,7,metal)
   box(-6,-11,5,3,'#dde1b4');box(-6,8,5,3,'#dde1b4')
   box(-12,-8,5,4,ink);box(-11,-7,3,2,led)
   dot(3,0,9,ink);dot(4,0,7,'#b89343')
   box(8,-6,4,12,'#dfad4d');box(0,-6,8,12,'#f0c055');box(2,-5,5,3,'#fff0ae')
   box(1,-6,2,12,'#ce8b32');box(3,-6,1,12,'#ffe589')
   for(const y of [-8,6]){box(0,y,6,3,ink);box(1,y+1,4,1,metal)}
  })
  if(q.h&&!r.done){
   box(q.x-15,q.y+17,30,5,ink);box(q.x-14,q.y+18,28*q.h/100,3,q.h>35?'#8dedbe':'#ff785b')
  }
 }
}
