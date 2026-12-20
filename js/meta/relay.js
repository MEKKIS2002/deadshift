const relayDuration=55
function relaySite(){
 // Scout outward from this raid's spawn. Reject sites with obstructed work positions.
 const sites=[]
 function offer(x,y,reachable=false){
  const site={x:Math.round(x),y:Math.round(y)}
  if(blocked(site.x,site.y,12)||sites.some(s=>dist(s,site)<260))return
  if(doorsNear(x-74,y-74,x+74,y+74).some(g=>dist(site,g)<70))return
  site.posts=[[-47,0],[0,44],[47,0]].map(([u,v])=>({x:site.x+u,y:site.y+v}))
  if(!site.posts.every(q=>crewClear(site,q)))return
  if(!reachable&&!crewClear(p,site))return
  sites.push(site)
 }
 for(const radius of [470,640,820,1050,340,220]){
  for(let j=0;j<24&&sites.length<3;j++){
   const a=j*7*pi/12
   offer(p.x+radius*Math.cos(a),p.y+radius*Math.sin(a))
  }
  if(sites.length===3)break
 }
 // Flood only connected streets when straight sight lines run out at a corner.
 if(sites.length<3){
  const queue=[{x:p.x,y:p.y,u:0,v:0}],seen=new Set([0])
  for(let i=0;i<queue.length&&i<4000&&sites.length<3;i++){
   const node=queue[i]
   if(dist(p,node)>=250)offer(node.x,node.y,true)
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const u=node.u+dx,v=node.v+dy,key=u*10000+v
    if(seen.has(key))continue
    const next={x:p.x+u*32,y:p.y+v*32,u,v}
    if(crewClear(node,next)){queue.push(next);seen.add(key)}
   }
  }
 }
 if(!sites.length)return null
 sites.sort((a,b)=>dist(p,a)-dist(p,b))
 const site=sites[0],a=Math.atan2(site.y-p.y,site.x-p.x)
 // Match the order across the road to the posts across the relay.
 const lateral=q=>(q.y-site.y)*Math.cos(a)-(q.x-site.x)*Math.sin(a)
 const posts=site.posts.slice().sort((u,v)=>lateral(u)-lateral(v))
 const crew=posts.map((post,index)=>{
  const offset=(index-1)*43,back=index===1?54:22
  const q={x:p.x-Math.sin(a)*offset-back*Math.cos(a),y:p.y+Math.cos(a)*offset-back*Math.sin(a)}
  if(!crewClear(p,q)){
   q.x=p.x;q.y=p.y
   for(const u of [32,0,-32]){
    const spot={x:p.x-u*Math.cos(a)-offset*.7*Math.sin(a),y:p.y-u*Math.sin(a)+offset*.7*Math.cos(a)}
    if(crewClear(p,spot)){Object.assign(q,spot);break}
   }
  }
  return {...q,post,index,h:100,hit:0,a,technician:true,stride:0,walking:false}
 })
 return {...site,stations:sites,crew,elapsed:0,pulse:0,started:false}
}
// A parked vehicle or a clipped corner can obstruct the last few steps off the road graph.
function relayClear(a,b){
 if(!crewClear(a,b))return false
 // Leave a pixel of tolerance where substeps round to adjacent collision cells.
 const steps=Math.ceil(dist(a,b))
 for(let i=1;i<steps;i++){
  const x=a.x+(b.x-a.x)*i/steps,y=a.y+(b.y-a.y)*i/steps
  if(blocked(x-1,y,10)||blocked(x+1,y,10)||blocked(x,y-1,10)||blocked(x,y+1,10))return false
 }
 return true
}
function relayDetour(start,post){
 const queue=[{x:start.x,y:start.y,u:0,v:0}],seen=new Set([0])
 for(let i=0;i<queue.length&&i<900;i++){
  const node=queue[i]
  if(i&&relayClear(node,post)){
   const path=[post]
   for(let n=node;n.parent;n=n.parent)path.push({x:n.x,y:n.y})
   return path.reverse()
  }
  for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const u=node.u+du,v=node.v+dv,key=u*256+v
   if(seen.has(key))continue
   const next={x:start.x+u*12,y:start.y+v*12,u,v,parent:node}
   if(!crewClear(node,next)||(node.parent&&!relayClear(node,next)))continue
   queue.push(next);seen.add(key)
  }
 }
}
function escortStep(q,r,dt){
 q.walking=false
 if(!q.h||q.arrived)return
 if(!q.route||!clearRoute(q,q.route[0])){
  if(q.retry>time)return
  q.retry=time+.35
  q.route=q.detour?relayDetour(q,q.post):null
  q.detour=false
  q.route??=relayClear(q,q.post)?[q.post]:raidPath(q,q.post,crewClear)
  if(!q.route&&crewClear(q,r)&&crewClear(r,q.post))q.route=[{x:r.x,y:r.y},q.post]
  q.route??=relayDetour(q,q.post)
  if(!q.route)return
 }
 const goal=q.route[0],d=dist(q,goal)
 if(d<2){
  q.x=goal.x;q.y=goal.y
  q.route.shift()
  if(!q.route.length){q.arrived=true;q.a=Math.atan2(r.y-q.y,r.x-q.x);q.legA=q.a}
  return
 }
 const a=Math.atan2(goal.y-q.y,goal.x-q.x)
 turnToward(q,a,dt,12)
 const step=Math.min(d,dt*.85*p.speed*.9)
 // Queue at narrow bends instead of walking through the technician ahead.
 for(const other of r.crew){
  if(other===q||!other.h||other.arrived||dist(q,other)>=32)continue
  if(other.walking&&dist(other,r)<dist(q,r)&&(other.x-q.x)*Math.cos(a)+(other.y-q.y)*Math.sin(a)>0)return
 }
 const x=q.x+Math.cos(a)*step,y=q.y+Math.sin(a)*step
 if(blocked(x,y,10)||!line(q,{x,y})){q.route=null;q.detour=true;return}
 q.x=x;q.y=y
 q.walking=true;q.legA=a;q.stride+=Math.min(step/28,dt*7.4)
}
function relayAlive(r){return r.crew.filter(q=>q.h>0).length}
function relayStatus(){
 const r=p.relay
 if(!r)return 'Relay offline · retry'
 if(r.done)return null
 if(r.failed)return 'Crew lost · retry raid'
 if(!r.started&&r.crew.some(q=>q.h&&!q.arrived))return 'Escort technicians · '+relayAlive(r)+'/3'
 if(!r.started)return 'Reach relay · '+Math.round(dist(p,r)/23)+' m'
 if(dist(p,r)>240)return 'Return to relay · paused'
 return 'Defend · '+Math.ceil(relayDuration-r.elapsed)+'s · '+relayAlive(r)+'/3 alive'
}
function relayTick(dt){
 const r=p.relay
 if(!r||r.done||r.failed)return
 const d=dist(p,r)
 if(!r.started){
  for(const q of r.crew)escortStep(q,r,dt)
  if(r.crew.some(q=>q.h&&!q.arrived))return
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
}
// Ordinary infected switch to exposed technicians. Special enemies retain their own attacks.
function attackRelay(m,dt,d,r=p.relay){
 if(r.done||r.failed||m.heavy||m.stalker||m.screamer||m.bomber||m.k===3||m.precinctHome||m.official||m.group?.lure||d<30||(r.started&&dist(m,r)>410))return false
 let target,range=Math.min(300,d+85)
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
   if(r.civilian){p.events[2]=null;raidAnnounce('Survivor lost');return true}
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
 const x=480+dx/k,y=Math.max(63,270+dy/k-56)
 box(x-51,y-12,102,17,'#071518ed')
 label(r.started?'REPAIR '+Math.floor(100*r.elapsed/relayDuration)+'%':'RELAY · '+Math.ceil(dist(p,r)/23)+' m',x,y,12,'#87f6d2','center')
}
function drawRelay(){
 const r=p.relay
 if(!r)return
 for(const station of r.stations){
  if(dist(p,station)<800*view()&&clearSight(station))drawRelayStation(station,station===r.stations[0]?r:null)
 }
 for(const q of r.crew){
  if(!clearSight(q))continue
  c.save()
  if(!q.h){c.globalAlpha=.45;q.walking=false}
  q.crouch=q.arrived&&!r.done?.72:0
  q.repairing=q.h&&q.arrived&&!r.done&&r.started
  drawHero(q,time)
  c.restore()
  if(q.h&&!r.done){
   box(q.x-15,q.y+17,30,5,'#09151b');box(q.x-14,q.y+18,28*q.h/100,3,q.h>35?'#8dedbe':'#ff785b')
  }
 }
}
function drawRelayStation(site,r){
 const ink='#09151b',metal='#85969b',led=!r?'#819199':r.failed?'#f05d45':r.done?'#7cf093':'#67e3e4'
 rot(site.x,site.y,0,()=>{
  glow(0,0,88,'#58dfcf40')
  for(const q of r?.crew||[]){
   if(!q.arrived)continue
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
   const h=r?.started&&!r.failed?4+Math.round(3*Math.sin(time*8+j*.8)):1
   box(-13+2*j,-4-h/2,1,h,led)
  }
  for(let j=0;j<5;j++){dot(-12+6*j,12,3,ink);dot(-12+6*j,11,2,j?metal:led)}
  box(9,-43,3,28,ink);box(10,-41,1,25,metal)
  for(let j=0;j<3;j++)box(3-j*2,-40+j*7,15+j*4,2,metal)
  if(Math.sin(time*6)>0){dot(10,-44,2,'#ff7153');glow(10,-44,10,'#ff4d35aa')}
 })
}
