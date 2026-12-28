const alarmCalls=[]
function alarm(q,looting=false){
 if(!q.armed||q.wreck||!worldRunning()||(!looting&&!inSight(carFace(q))))return
 q.armed=false;q.timer=6;q.beep=0
 // Freeze each sound source independently, even if the vehicle is pushed.
 const count=5*Math.min(6,1+Math.floor((Math.max(1,wave)-1)/4))
 alarmCalls.push({x:q.x,y:q.y,left:count,jumper:Math.floor(rnd(5))})
 alarmQueue+=count
 reportNoise(q,920)
}
function respondToAlarm(){
 const call=alarmCalls[0]
 if(!call)return
 let origin,goal,alternate,approach
 // Prefer nearby, concealed approaches with an unobstructed run to the car.
 const start=rnd(2*pi)
 for(let i=0;i<40;i++){
  const a=start+i*2.4,u=Math.cos(a),v=Math.sin(a),r=270+rnd(190)
  const q={x:call.x+u*r,y:call.y+v*r,street:true}
  const end={x:call.x+u*76,y:call.y+v*76}
  if(dist(q,p)<180||blocked(q.x,q.y,10)||inside(q.x,q.y))continue
  if(!blocked(end.x,end.y,10))approach=end
  if(!line(q,end)||!clearRoute(q,end)||blocked(end.x,end.y,10)){
   alternate??=q
   continue
  }
  if(z.some(m=>m.h>0&&dist(m,q)<25))continue
  origin=q;goal=end
  if(Math.abs(q.x-p.x)>490*view()||Math.abs(q.y-p.y)>280*view()||!clearSight(q))break
 }
 let route
 if(!origin&&alternate&&approach){
  route=raidPath(alternate,approach,(a,b)=>line(a,b)&&clearRoute(a,b),100)
  if(route){origin=alternate;goal=route.shift()}
 }
 const m=spawnOne(false,true,call.left%5===call.jumper?3:1,origin)
 if(m&&!goal&&approach){
  route=raidPath(m,approach,(a,b)=>line(a,b)&&clearRoute(a,b),160)
  goal=route?.shift()
 }
 if(m&&goal){
  m.alarmGoal=goal;m.alarmRoute=route;m.alarmUntil=time+(route?12:6);m.alertUntil=m.alarmUntil
  m.a=Math.atan2(goal.y-m.y,goal.x-m.x)
 }
 if(!--call.left)alarmCalls.shift()
 alarmQueue--
}
function wreckerHealth(n){
 const late=Math.max(0,n-5)
 return Math.min(Number.MAX_SAFE_INTEGER,416+Math.round(late*(18+.55*Math.min(45,late))))
}
function ramTimber(from,to,smash=false){
 let found=false
 for(let g of doors){
 if(!g.h)continue
 let [a0]=gateLocal(g,from.x,from.y),[b0]=gateLocal(g,to.x,to.y)
 let a=-a0,b=b0-a0
 if(!b||a/b<0||a/b>1)continue
 let t=a/b,offset=gateLocal(g,from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t)[1]
 if(Math.abs(offset)>(g.span||48)+1)continue
 if(g.cell||(!g.wood&&g.protectedUntil>time)||!smash)return true
 let stage=wearStage(g),steel=g.reinforced
 g.h=0;blastWall(g);g.leaf=g.paid=g.thud=0;g.hot=1;g.changed=time
 g.repairAfter=time+4
 g.protectedUntil=0
 woodHit(g,from,stage)
 g.wasDoor=g.wasDoor||g.wood;reportNoise(g,440);rallyBreach(g,from);g.wood=g.reinforced=false
 lastShadow='';guide=streetGrid=null
 if(tearing===g){tearing=null;tearTime=0}
 playFX('break',1,g,.72);playFX(steel?'iron':'wood2',.8,g,.72,.056)
 if(dist(g,p)<330){shake=Math.max(shake,4);vibration(.42,90)}
 found=true
 }
 return found
}
let stompAt=-1,stompForce=0
function stompOffset(){
 let t=time-stompAt
 return t>=0&&t<.2?stompForce*Math.cos(58*t)*Math.exp(-13*t):0
}
function wreckerStride(m,dx,dy){
 let walked=Math.hypot(dx,dy)
 if(!walked||walked>20||m.rise||m.climb||m.shove>0)return
 m.foot-=walked
 if(m.foot>0)return
 let rushing=m.ram&&m.ram.wind<=0
 m.foot+=rushing?53:36
 let d=dist(m,p)
 if(d>1550)return
 m.boot=1-(m.boot||0)
 playFX('stomp'+m.boot,rushing?.95:.81,m,1)
 if(d<440)playFX('iron',.14,m,.57,.065)
 if(d<265){
 let strength=(rushing?2.5:1.95)*Math.sqrt(1-d/265)
 if(strength>=Math.abs(stompOffset())){stompForce=strength;stompAt=time}
 }
}

// Screamer: a lone, weeping figure that drifts around wherever you are. When it sees you
// it shrieks, pinning its own position for the whole city, then sprints at you.
function makeScreamer(m){
 Object.assign(m,{screamer:true,h:52,k:0,s:42,damage:12,flank:false,stray:false,nextSob:time+rnd(2),roam:null,roamAt:0,screamed:false,screaming:0})
 Object.assign(design(m),{screamer:true,job:-1,shirt:'#9d998e',pants:'#5d5a55',skin:'#d4d3c8',hair:'#0f0d11',hat:0,build:.74,pace:.58,gait:3,style:6,size:1})
}
function screamerTick(m,d,dt){
 if(m.inhaleUntil){
  m.a=Math.atan2(p.y-m.y,p.x-m.x)
  if(time<m.inhaleUntil)return true
  m.inhaleUntil=0
  m.screamed=true;m.screaming=time+1.6;m.lastTrack=time;m.s=152;m.goal=null;m.rethink=0
  screamAlert(m);return true
 }
 if(m.screaming>time){m.a=Math.atan2(p.y-m.y,p.x-m.x);return true}
 if(m.screamed){
  if(m.tracking)m.lastTrack=time
  else if(time-(m.lastTrack??time)>30){m.screamed=false;m.s=42;m.roam=null}
  return false
 }
 // It only screams once it is close. Seen from afar it closes in first; among the last
 // 15 infected of a wave it runs straight at you to get its scream off.
 let rush=wave&&!rest&&p.waveRemaining<15
 if(m.tracking||rush){
  if(d<240&&(m.tracking||clearSight(m))){
   m.inhaleUntil=time+.48
   playFX('sob0',.32,m,1.22)
   return true
  }
  m.s=rush?150:70;m.searching=false;m.shamble=0
  let to=routeTo(m,p)||p;m.a=Math.atan2(to.y-m.y,to.x-m.x);steer(m,to,dt,d)
  return true
 }
 m.s=42
 if(time>=m.nextSob){m.nextSob=time+1.6+rnd(1.7);if(d<560)playFX('sob'+Math.floor(rnd(2)),.2,m,.9+rnd(.16))}
 // Always drifts toward you; once within 150 m it wanders slowly around you.
 const R=3450
 if(!m.roam||dist(m,m.roam)<70||time>m.roamAt){
  if(!roadGraph)buildRoadGraph()
  let pt
  if(d>R){let a=Math.atan2(p.y-m.y,p.x-m.x)+rnd(1)-.5,step=Math.min(d-R*.45,1800);pt={x:m.x+Math.cos(a)*step,y:m.y+Math.sin(a)*step}}
  else{let a=rnd(2*pi),r=R*.85*Math.sqrt(rnd(1));pt={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r}}
  let best=null,bd=Infinity
  for(let q of roadGraph){let k=dist(q,pt);if(k<bd&&dist(q,m)>120){bd=k;best=q}}
  m.roam=best?{x:best.x,y:best.y}:{x:p.x,y:p.y};m.roamAt=time+30+rnd(25)
 }
 // Walk the street network: hop node to node, always toward the chosen spot.
 if(!m.road||dist(m,m.road)<45||time>m.roadUntil){
  let from=m.road
  if(!from||!roadGraph.includes(from)){let bd=Infinity;for(let q of roadGraph){let k=dist(q,m);if(k<bd&&line(m,q)){bd=k;from=q}}m.road=from}
  else{
   m.roadSeen??=new Map();m.roadSeen.set(from,time)
   let best=null,bs=Infinity
   for(let q of from.links){let s=dist(q,m.roam)+(time-(m.roadSeen.get(q)??-99)<60?900:0)+rnd(40);if(s<bs){bs=s;best=q}}
   m.road=best||from
  }
  m.roadUntil=time+25
 }
 let to=m.road&&dist(m,m.roam)>dist(m.road,m.roam)-30?routeTo(m,m.road)||m.road:routeTo(m,m.roam)||m.roam
 m.searching=false;m.shamble=Math.min(1,(m.shamble||0)+dt*2)
 m.a=Math.atan2(to.y-m.y,to.x-m.x)
 steer(m,to,dt,d)
 return true
}
function screamAlert(m){
 let d=dist(m,p)
 p.screamShock={at:time,x:m.x,y:m.y,power:clamp(1-d/420,0,1)}
 playFX('scream',.92,m,.92+rnd(.13))
 if(d<900)shake=Math.max(shake,3*(1-d/900))
 // The scream draws a horde out of the nearby streets, out of your sight.
 if(wavePlan){
  if(!roadGraph)buildRoadGraph()
  let spots=roadGraph.filter(q=>{let a=dist(q,m),b=dist(q,p);return a>250&&a<900&&b>520&&!(Math.abs(q.x-p.x)<520*view()&&Math.abs(q.y-p.y)<310*view()&&clearSight(q))&&!blocked(q.x,q.y,10)})
  let o=spots[Math.floor(rnd(spots.length))]
  if(o){let before=z.length;spawnHorde(Math.max(8,Math.round(hordeSize(wave)*.6)),{x:o.x,y:o.y,street:true});for(let k=before;k<z.length;k++)z[k].precinctSpawn=true}
 }
 reportNoise({x:m.x,y:m.y},Infinity,true)
}
// The Wrecker commits to the player's position at the start of its windup.
function makeWrecker(m){
 Object.assign(m,{heavy:true,h:wreckerHealth(wave),s:speedFor(0),damage:26,flank:false,scan:0,nextRam:time,braced:0,stunned:0,stepTime:0,foot:16})
 Object.assign(design(m),{heavy:true,size:1.62,build:1.17,shirt:'#976038',pants:'#393938',skin:'#979681',hat:0,gait:0,pace:.68})
}
function wreckImpact(q,x,y,damage){
 playFX('crunch',.84,q,.63);playFX('iron',.69,q,.65)
 impulse(Math.atan2(-y,-x),8);vibration(.87,165);shake=Math.max(shake,8)
 if(lab.f0||p.lastChance||p.hit>0)return
 p.h=Math.max(0,p.h-absorbHit(damage*p.risk));p.hit=.68+p.guard
 if(!p.h)end()
}
function grindDust(q,x,y){
 for(let j=0;j<7;j++)mote(q.x+x,q.y+y,rnd(2*pi),35+rnd(95),1+rnd(3),.22+rnd(.22),j%3?0:3)
}
function stopSkid(q){
 q.launch=null;q.vx=q.vy=q.dx=q.dy=0
 playFX('clang',.57,q,.65)
}
function skidTick(q,dt){
 let r=q.launch
 r.age+=dt
 let speed=r.speed*Math.max(0,1-r.age/r.duration)
 if(speed<35){stopSkid(q);return}
 q.vx=r.x*speed;q.vy=r.y*speed
 q.dx+=q.vx*dt;q.dy+=q.vy*dt
 let dx=Math.trunc(q.dx),dy=Math.trunc(q.dy)
 q.dx-=dx;q.dy-=dy
 let n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/5)
 for(let i=1;i<=n;i++){
 let u=Math.round(dx*i/n)-Math.round(dx*(i-1)/n),v=Math.round(dy*i/n)-Math.round(dy*(i-1)/n)
 if(!moveMotor(q,u,v)){stopSkid(q);return}
 }
 if(r.age>r.dust){r.dust+=.084;grindDust(q,-r.x*q.rx,-r.y*q.ry)}
}
// A wrecker grabs any car or loose object within reach, whichever side it is on, swings it
// round in front of itself and hurls it at you.
function findRam(m,focus=p){
 let best=Infinity,choice=null
 for(let q of [...cars,...movers]){
  if(q.broken||q.launch||Math.abs(m.x-q.x)>190||Math.abs(m.y-q.y)>190)continue
  let reach=dist(m,q)-Math.max(q.rx,q.ry),d=dist(q,focus)
  if(reach>48||dist(m,focus)>330||d<40)continue
  if(reach<best){best=reach;choice={q,ox:q.x,oy:q.y,lift:true}}
 }
 return choice
}
function restWrecker(m,seconds){
 if(m.ram?.q)m.ram.q.holder=null
 m.ram=m.setup=null;m.braced=0;m.stunned=time+seconds;m.nextRam=time+4.6+rnd(1.8)
 m.goal=null;m.rethink=0;m.sx=m.sy=0
}
function wreck(m,d,dt,focus=p){
 if(m.stunned>time)return true
 if(m.ram){
 let r=m.ram,q=r.q
 if(q?.broken){restWrecker(m,.45);return true}
 m.a=Math.atan2(r.y,r.x)
 if(r.wind>0){
 r.wind-=dt;m.braced=clamp(1-r.wind/r.delay,0,1)
 // Lift: drag the object round to the front of the wrecker and turn it as it comes.
 if(q&&!q.launch){
  // Swing it round the wrecker along an arc rather than dragging it through its body.
  let reach=Math.max(q.rx,q.ry)+18,cur=Math.atan2(q.y-m.y,q.x-m.x),want=Math.atan2(r.y,r.x),diff=Math.atan2(Math.sin(want-cur),Math.cos(want-cur))
  let ang=cur+clamp(diff,-dt*5.5,dt*5.5),fx=m.x+Math.cos(ang)*reach,fy=m.y+Math.sin(ang)*reach,k=1
  let turn=r.turned<.6?Math.min(.6-r.turned,dt*1.4):0;r.turned+=turn
  // Held off the ground, so it only has to clear walls, not the wrecker or other infected.
  let nx=q.x+(fx-q.x)*k,ny=q.y+(fy-q.y)*k
  q.holder=m;carMask(q,false)
  if(!blocked(nx,ny,Math.min(q.rx,q.ry)*.6)&&clearRoute(q,{x:nx,y:ny})){q.x=nx;q.y=ny;q.turn=(q.turn||0)+turn;q.moved=true;lastShadow='';guide=streetGrid=null;lampRevision++;changedBodies.add(q)}
  carMask(q,true)
 }
 if(r.wind>0)return true
 if(q){
 if(!q.launch&&dist(m,q)<Math.hypot(q.rx,q.ry)+70){
 q.dx=q.dy=0
 q.launch={x:r.x,y:r.y,speed:q.kind?475:393,duration:q.kind?.96:.98,age:0,dust:0};let face=bodyFace(q,m);q.spin=clamp(((face.x-q.x)*r.y-(face.y-q.y)*r.x)*q.mass*q.launch.speed/q.inertia,-3,3)
 playFX('iron',.93,q,.57);playFX('drag',.9,q,.7);grindDust(q,-r.x*q.rx,-r.y*q.ry)
 if(d<380)shake=Math.max(4,shake)
 }
 restWrecker(m,1.05);return true
 }
 playFX('voice00',.66,m,.63)
 }
 // Shoulder rush. It can bend the raid slightly toward you, never turn around.
 // Running into masonry stuns it and shakes the ground.
 if(!q&&focus===p){
  let want=Math.atan2(p.y-m.y,p.x-m.x),cur=Math.atan2(r.y,r.x),diff=((want-cur)%(2*pi)+3*pi)%(2*pi)-pi
  if(Math.abs(diff)<1.3){cur+=clamp(diff,-.55*dt,.55*dt);r.x=Math.cos(cur);r.y=Math.sin(cur);m.a=cur}
 }
 let distance=Math.min(r.left,306*dt)
 while(distance>0){
 let step=Math.min(distance,3),to={x:m.x+r.x*step,y:m.y+r.y*step}
 // Check the leading shoulder before resolving contact with a player just behind the door.
 let shoulder={x:to.x+r.x*17,y:to.y+r.y*17}
 if(line(m,shoulder,0,eyeLevel))ramTimber(m,shoulder,true)
 if(touchesPlayer(m,to.x,to.y)&&clearRoute(m,p)){
 wreckImpact(m,r.x,r.y,28);restWrecker(m,1.05);return true
 }
 if(blocked(to.x,to.y,10)||!clearRoute(m,to)){
 grindDust(m,r.x*14,r.y*14);playFX('masonry',.9,m,.56);playFX('crunch',.56,m,.65)
 if(d<1000){shake=Math.max(shake,4+15*(1-d/1000));if(d<520)vibration(.95,260)}
 restWrecker(m,2.25);return true
 }
 // The charge bowls over any infected in its path, throwing them aside.
 for(let n of zombiesNear(to.x,to.y))if(n!==m&&n.h>0&&!n.heavy&&!n.thrown&&dist(n,to)<30){
  let side=Math.sign((n.x-to.x)*-r.y+(n.y-to.y)*r.x)||1,ux=r.x*.6-r.y*side,uy=r.y*.6+r.x*side,l=Math.hypot(ux,uy)
  knockDown(n,Math.atan2(uy,ux));n.shove=.34;n.px=ux/l;n.py=uy/l;playFX('flesh',.3,n,.8)
 }
 m.x=to.x;m.y=to.y;m.stepTime+=step/65;r.left-=step;distance-=step
 }
 if(r.left<.01)restWrecker(m,1.55)
 return true
 }
 if(d>360||m.nextRam>time||m.recovery>0)return false
 let breach=d<=209&&line(m,focus)&&ramTimber(m,focus)
 if(d<44&&!breach)return false
 if(breach)m.setup=null
 if(!breach&&!m.setup&&time>=m.scan){
 m.scan=time+.42
 m.setup=findRam(m,focus)
 if(m.setup)m.setup.until=time+3
 }
 let q=m.setup?.q
 if(q){
 if(q.broken||q.launch||time>m.setup.until||dist(m,q)-Math.max(q.rx,q.ry)>60){m.setup=null;return false}
 }else if(!breach&&(d<92||d>209||!line(m,focus)||!clearRoute(m,focus)))return false
 let origin=m,len=dist(origin,focus)||1,delay=q?1.05:.92
 // A thrown object is aimed with a little scatter.
 let aim=Math.atan2(focus.y-origin.y,focus.x-origin.x)+(q?rnd(.16)-.08:0)
 m.ram={q,x:Math.cos(aim),y:Math.sin(aim),ox:origin.x,oy:origin.y,wind:delay,delay,left:len+170,turned:0}
 m.a=Math.atan2(m.ram.y,m.ram.x)
 playFX('voice21',.86,m,.63);playFX(q?'iron':'drag',.63,origin,.68,.18)
 return true
}

// Body angles are offsets from each asset's original parking orientation.
