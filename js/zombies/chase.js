function waveTick(dt){
 if(alarmQueue&&(alarmDelay-=dt)<=0){respondToAlarm();alarmDelay=.29}
 if(!left||(spawn-=dt)>0)return
 // Hold excess arrivals in the queue until there is room. Never discard a scheduled horde.
 let pack=hordeQueue.length&&wavePlan.regular-left>=hordeQueue[0].after
 if(activeWaveCount()+(pack?wavePlan.size:1)>wavePlan.limit){spawn=.12;return}
 if(pack){
 let event=hordeQueue.shift()
 // Respect single-front overrides from the test panel.
 let side=fronts.includes(event.side)?event.side:fronts[0]
 spawnHorde(wavePlan.size,ingress(true,false,side))
 spawn=wave>=30?.16:.45
 return
 }
let progress=1-left/wavePlan.regular;left-=1+stalkerCompanions(spawnOne());spawn=(.9+rnd(.2))*Math.pow(Math.max(.045,wavePlan.interval*.68),progress)



}
function compass(){
 if(rest||time-waveStart>5.5)return
 c.save();c.globalAlpha=clamp(5.5-time+waveStart,0,1)
 for(let i of fronts){
 let x=480+ax[i]*428,y=270+ay[i]*176
 rot(x,y,i*pi/2,()=>{poly([[0,-17],[10,-8],[0,-11],[-10,-8]],'#ff8055','#231b1a',2)})
 label(directions[i],x,y+6,15,'#ffd8ac','center')
 }
 c.restore()
}

const attackWindup=.15
function charged(m,target,dt){
 m.charging=target
 if(m.lastTarget!==target)m.charge=0
 if(m.recovery>0)return false
 let rate=m.huntBuff?1.45:1
 if(!m.charge)m.windup=.05+rnd(attackWindup-.05);m.charge=Math.min(m.windup,(m.charge||0)+dt*rate)
 if(m.charge+1e-9<m.windup)return false
 m.charge=0;m.strike=time;m.recovery=(target===p?.4:.35)/rate
 return true
}
function strikePlayer(m,dt){if(!charged(m,p,dt)){if(!m.climb)steer(m,p,dt*(m.charge?1.35:1),dist(m,p));return}const before=p.h;damageFromZombie(m);if(p.h<before)tryGrab(m)}
function damageFromZombie(m,factor=1){if(m.sleeping||m.trip?.fall||m.standingUntil>time)return;p.peace=0;if(m.stalker)m.lastAttack=time;if(!lab.f0&&!p.lastChance&&p.hit<=0){p.hit=.55+p.guard;const injury=absorbHit((m.damage??(12+m.k*4))*p.risk*factor);p.h-=injury;rollWound(m,injury);shake=5;impulse(Math.atan2(m.y-p.y,m.x-p.x),4);vibration(.88,110);sound(96,.3);if(p.h<=0&&p.secondWind){p.secondWind=false;p.h=30;p.hit=1.2;say('SECOND WIND')}if(p.h<=0)end(m)}return}
// Wrecker throw: grab a nearby walker, hold it up for half a second, then hurl it
// at where you are about to be. The thrown infected survives and gets back up.
function tryThrow(m,d,dt){
 if(m.throwing){
  let w=m.throwing,v=w.victim;w.t+=dt
  if(v.h<=0||m.stunned>time){v.held=false;v.lift=0;m.throwing=null;return false}
  m.a=Math.atan2(p.y-m.y,p.x-m.x)
  v.x=m.x-Math.cos(m.a)*7;v.y=m.y-Math.sin(m.a)*7;v.lift=12+6*Math.min(1,w.t/.55);v.heldAt=time;v.a=m.a+pi/2
  if(w.t>=.55){
   let far=dist(v,p),dur=clamp(far/430,.35,.95)
   let tx=p.x+(p.velX||0)*dur,ty=p.y+(p.velY||0)*dur
   if(blocked(tx,ty,10)){tx=p.x;ty=p.y}
   v.thrown={x0:v.x,y0:v.y,x1:tx,y1:ty,t:0,dur,h:26+dur*40,hit:false}
   v.held=false;m.throwing=null;m.nextThrow=time+7+rnd(5)
   playFX('voice21',.8,m,.6);playFX('drag',.5,v,1.3)
  }
  return true
 }
 if(!m.tracking||time<(m.nextThrow||0)||d<110||d>440||m.stunned>time||m.ram)return false
 if(!line(m,p,0,eyeLevel)||!clearRoute(m,p))return false
 let v=z.find(n=>n!==m&&!n.sleeping&&n.h>0&&!n.heavy&&!n.stalker&&!n.thrown&&!n.held&&!n.rise&&!n.climb&&!(n.flight>0)&&!n.pounce&&dist(n,m)<48)
 if(!v){m.nextThrow=time+1;return false}
 m.throwing={victim:v,t:0};v.held=true;v.heldAt=time;v.trip=null;v.goal=null
 playFX('voice31',.6,m,.66)
 return true
}
function thrownTick(m,dt){
 let q=m.thrown;q.t+=dt
 let f=clamp(q.t/q.dur,0,1)
 // A good arm: the landing point tracks you for most of the flight; a late sidestep still works.
 if(f<.7&&!blocked(p.x,p.y,10)){let k=Math.min(1,dt*3.2);q.x1+=(p.x+(p.velX||0)*(q.dur-q.t)*.6-q.x1)*k;q.y1+=(p.y+(p.velY||0)*(q.dur-q.t)*.6-q.y1)*k}
 m.x=q.x0+(q.x1-q.x0)*f;m.y=q.y0+(q.y1-q.y0)*f;m.lift=Math.sin(pi*f)*q.h;m.a+=dt*11
 // Slams into you on the way down.
 if(!q.hit&&f>.6&&dist(m,p)<26&&p.h>0){q.hit=true;damageFromZombie(m,1.4);shake=Math.max(shake,6);impulse(Math.atan2(m.y-p.y,m.x-p.x),180)}
 if(f>=1){
  m.thrown=null;m.lift=0;m.stunned=time+1.1;m.goal=null;m.rethink=0
  if(blocked(m.x,m.y,10))freeZombie(m)
  playFX('tumble',.7,m,.8);if(dist(m,p)<480)burst(m.x,m.y,'#948779',7)
 }
 return true
}
// One nearby lookup per side per pulse, independent of crowd size and frame rate.
function braceGate(m,g,side){
 const key=side>0?'pushA':'pushB'
 if(g[key]?.until>time)return g[key].force
 const rank=[]
 for(const n of zombiesNear(g.x,g.y)){
  if(n.h<=0||n.k===2||n.trip||n.climb||n.rise>0||n.sleeping||n.hidden||n.stunned>time)continue
  const [depth,along]=gateLocal(g,n.x,n.y)
  if(depth*side<=0||Math.abs(depth)>44||Math.abs(along)>(g.span||48)+1)continue
  if(n!==m&&n.bashing!==g&&(dist(n,m)>30||!clearRoute(n,m)))continue
  rank.push(n)
  if(rank.length===5)break
 }
 const force=Math.max(0,rank.length-1)
 if(force){
  for(const n of rank)n.pushUntil=time+.29
  g.flexUntil=time+.27;g.flexSide=-Math.sign(side)
 }
 g[key]={until:time+.24,force}
 return force
}
function stopBashing(m){
 m.bashing=null
 if(!m.bashSounds)return
 for(const src of m.bashSounds)src?.stop()
 m.bashSounds=null
}
function chase(m,dt){
 // Only consecutive ticks in range of the same target count toward the attack.
 m.lastTarget=m.charging;m.charging=null
 m.recovery=Math.max(0,(m.recovery||0)-dt*(m.huntBuff?1.45:1))
 
 m.stagger=Math.max(0,(m.stagger||0)-dt);m.flash-=dt;m.slow-=dt
 if(m.slow<=0&&m.iceUntil>time){m.slow=m.iceUntil-time;m.chill=.78}
 if(m.h<=0||m.shove>0||m.pushed>time)return
 if(m.rise>0){
 m.rise=Math.max(0,m.rise-dt)
 if(!m.rise){let fromDrain=!m.source?.street;m.source=null;if(fromDrain&&(!m.group||m.slot===0)&&dist(m,p)<490)playFX('iron',.31,m,.88,.33)}
 return
 }
 if(m.sleeping){
  if(dist(m,p)<(keys.shift?46:86)&&clearSight(m))wakeSleeper(m)
  return
 }
 if(m.standingUntil>time)return
 if(climbFrame(m,dt))return
 if(m.thrown)return thrownTick(m,dt)
 if(m.held){if(time-(m.heldAt??0)>.3){m.held=false;m.lift=0}else return}
 if(!m.flight&&blocked(m.x,m.y,10))freeZombie(m)
 else if(!m.flight&&!m.climb)unwedge(m)
 if(m.trip){m.rushAttack=null;return tripTick(m,dt)}
 if(m.rushAttack)return rushTick(m,dist(m,p),dt)
 if(p.grabber===m&&grapplePace()<1){m.a=Math.atan2(p.y-m.y,p.x-m.x);return}
 if(m.startled>time)return
 if(m.k===3&&(m.wind>0||m.flight>0)){leap(m,dist(m,p),dt);return}
 let d=dist(m,p)
 if((deployed.length||m.decoy)&&distracted(m,dt))return
 if(m.alarmGoal){
  while(m.alarmRoute?.length&&dist(m,m.alarmGoal)<=12)m.alarmGoal=m.alarmRoute.shift()
  if(time<m.alarmUntil&&dist(m,m.alarmGoal)>12&&d>38){
   m.searching=false
   steer(m,m.alarmGoal,dt,d)
   return
  }
  m.alarmGoal=m.alarmRoute=m.goal=null;m.rethink=0
 }
 if(m.feast&&m.feast===p.casualty){
  const b=m.feast
  if(time<m.feedUntil&&d>45&&clearRoute(m,b)&&line(m,b)){
   turnToward(m,Math.atan2(b.y-m.y,b.x-m.x),dt,7)
   const radius=dist(m,b)
   if(radius>24)steer(m,b,dt*.8,d)
   else{
    if(radius<20&&radius>0){
     const step=Math.min(20-radius,dt*32)/radius
     const dx=(m.x-b.x)*step,dy=(m.y-b.y)*step
     if(!touchesPlayer(m,m.x+dx,m.y+dy))pushBody(m,dx,dy)
    }
    m.biting=time+.15
   }
   return
  }
  m.feast=null
 }
 if(idleInterest(m,d,dt))return
 if(p.relay&&!m.blind&&(!m.roamer||dist(m,p.relay)<42)&&attackRelay(m,dt,d))return
 const civilian=p.events?.[2]
 if(civilian?.following&&!m.blind&&(!m.roamer||dist(m,civilian)<42)&&attackRelay(m,dt,d,civilian.defense))return
 if(m.roamer&&marchHorde(m,dt,d))return
 if(m.screamer&&screamerTick(m,d,dt))return
 if(m.bomber&&typeof westBomberTick==='function'&&westBomberTick(m,d,dt))return
 if(m.precinctHome){precinctLeash(m);if(m.precinctIdle&&!m.tracking&&precinctIdleTick(m,d,dt))return}
 if(m.official&&!m.tracking&&officialIdle(m,d,dt))return
 if(m.bankIdle&&!m.tracking&&bankIdleTick(m,d,dt))return
 // Zombies looking for you >1 minute while >100 m (2300 px) away move and attack faster until closing within 100 m.
 if(rest||m.tracking){m.huntTime=0;m.huntBuff=false}
 else{
  m.huntTime=(m.huntTime||0)+dt
  if(d<=2300){if(m.huntBuff)m.huntTime=0;m.huntBuff=false}
  else m.huntBuff=m.huntTime>=60
 }
 let informed=m.party?.sighting||m.party?.contact||m.alertUntil>time||m.breachPlan||m.bashing
 m.searching=!m.roamer&&!m.tracking&&!informed&&!m.pounce&&!m.ram&&!m.flight&&!m.wind
 m.shamble=(m.shamble||0)+((m.searching?1:0)-(m.shamble||0))*Math.min(1,dt*6)
// With fewer than 15 infected left in the wave, every one of them knows exactly where you are.
let last=!m.roamer&&!m.precinctSpawn&&p.waveRemaining<15&&!rest;if(!m.blind&&catchup(m,last,d,dt))return
 let follower=!last&&m.group&&m.group.leader!==m
 if(!last&&m.group?.waiting&&!follower&&d>24)return
 let gate=m.bashing
 if(gate&&(!gate.h||gate.cell||dist(m,gate)>(gate.span||48)+10||m.tracking&&clearRoute(m,p)&&line(m,p)))m.bashing=gate=null
 let entry=gate||(m.breaker||m.breachPlan)&&time>=(m.noiseFocus||0)&&seekBreach(m,last)
 if(m.blind){
  m.searching=false
  m.goal=blindTarget(m,d,dt)
  if(!m.goal)return
 }else if(entry){m.goal=entry;m.rethink=0}else if(!last&&!m.tracking&&m.holdUntil>time){
 // Waiting for the rest of the wave: stand still and slowly look around.
 m.goal={x:m.x,y:m.y};m.rethink=.3;m.a+=Math.sin(time*.5+(m.lodSeed||0)*9)*dt*.4
 }else if(!last&&!follower&&!m.tracking&&m.patrol&&patrolStep(m)){
 }else if(!last&&m.party&&!m.tracking&&!follower){
 if(m.heavy&&tryThrow(m,d,dt))return
 if(m.heavy&&(m.stunned>time||m.ram&&wreck(m,d,dt)))return
 if(m.heavy&&m.party.target===m.party.memory&&m.party.memory!==patrolOrigin&&!m.party.memory.rumour&&wreck(m,dist(m,m.party.target),dt,m.party.target))return
 if(m.k===3&&leap(m,d,dt))return
 if(!m.heavy&&!m.stalker&&time>=(m.checkBroken||0)){m.checkBroken=time+.4;let t=m.party.target;let g=breachTarget(m,t);if(g){m.goal=g;m.rethink=.55}}
 m.rethink=(m.rethink||0)-dt
 if(!m.goal||m.rethink<=0){
 m.goal=huntStep(m);m.rethink=.16+rnd(.1)
 }
 if(m.heavy&&m.nextRam<=time&&m.recovery<=0){
 let len=dist(m,m.goal)
 if(len>1&&len<=209&&ramTimber(m,m.goal)){
 m.ram={x:(m.goal.x-m.x)/len,y:(m.goal.y-m.y)/len,wind:.92,delay:.92,left:len+170}
 playFX('voice21',.86,m,.63);playFX('drag',.63,m,.68,.18);return
 }
 }
 }else{
 if(m.heavy){
 if(tryThrow(m,d,dt))return
 if(wreck(m,d,dt))return
 }
 if(m.stalker&&stalk(m,d,dt))return
 if(m.k===3&&leap(m,d,dt))return;
 m.rethink=(m.rethink||0)-dt
 if(follower)m.goal=packTarget(m)
 else if(!m.goal||m.rethink<=0||dist(m,m.goal)<(m.goal===p?2:12)||m.goal===p&&(!line(m,p)||!cellClear(m,p))){
 m.goal=breachTarget(m)||(!last&&flankWaypoint(m))||waypoint(m);m.rethink=.18+rnd(.1)
 }}
 if(!m.goal)m.goal={x:m.x,y:m.y}
 if(!entry&&rushTick(m,d,dt))return
 const target=gate||m.breachPlan||m.blind?m.goal:doorwayLane(m,m.goal)
 approachGoal(m,dt,d,target,follower,gate,false)
}
function approachGoal(m,dt,d,target,follower,gate,decoy){
 const dx=target.x-m.x,dy=target.y-m.y
 // Never snap or spin on a goal that is (almost) where it already stands.
 // Turn toward the goal at a limited rate (about half a second for a full about-face).
 if(dx*dx+dy*dy>1){let want=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(want-(m.a||0)),Math.cos(want-(m.a||0)));m.a=(m.a||0)+clamp(diff,-6*dt,6*dt)}
for(let g of doorsNear(m.x-64,m.y-64,m.x+64,m.y+64))if(!g.auto&&!g.cell&&(g.h>0||g.window)&&Math.abs(g.x-m.x)<(g.span||48)+12&&Math.abs(g.y-m.y)<(g.span||48)+12){
 let [ma,b]=gateLocal(g,m.x,m.y),[tx,ty,nx,ny]=gateAxis(g),a=-ma
 if(Math.abs(a)<(g.window?17:21)&&Math.abs(b)<(g.span||48)+1&&(a*(nx*dx+ny*dy)>0||gate===g)){
 if(g.cell||(!g.wood&&g.protectedUntil>time)){m.bashing=null;m.goal=null;m.rethink=0;return}
 // Station officers only break doors once they know you are inside the building.
 if(!decoy&&m.precinctHome&&!g.window&&!precinctAware(m)){m.bashing=null;m.goal=null;m.rethink=0;m.precinctIdle=true;m.wander=true;m.home=null;return}
 if(g.window&&!g.h)return enterSash(m,g,a,dt)
 if(m.stalker&&g.wood&&stalkerEntrance(m,g))return
 if(!decoy&&!m.heavy&&(!m.stalker||g.wood&&occupiedDoor(g,inside(p.x,p.y))))m.bashing=g
 if(!charged(m,g,dt))return
 const pressure=g.wood||g.steel||m.heavy?0:braceGate(m,g,ma)
 let previous=wearStage(g)
 const impact=(m.heavy?68:.5*(19+m.k*5))*(1+.18*pressure)*(m.officer||m.disciplined?1.22:1)
 if(g.wood||g.steel){g.h=Math.max(0,g.h-impact);delayRepair(g)}
 else siegeHit(g,m,ma,b,impact)
 g.hot=1;if(g.wood)g.leaf=g.h
 woodHit(g,m,previous)
 if(!g.wood&&p.spikes)hurt(m,.5*p.spikes,true)
 if(m.h>0&&g.thud<=0&&dist(g,p)<490){
  g.thud=.36+rnd(.18)
  const sounds=m.bashSounds??=new Set()
  const track=src=>{if(src){sounds.add(src);src.onended=()=>sounds.delete(src)}}
  track(playFX(g.wood?'wood'+Math.floor(rnd(3)):g.reinforced?'metal_thud1':'wood_destroy2',g.wood?.8:.26,g,g.wood?1:1.3+rnd(.18)))
  if(g.reinforced)track(playFX('metal_scrape1',.11,g,.87,.02))
 }
 if(!g.h){blastWall(g);m.bashing=null;g.protectedUntil=0;lampRevision++;g.wasDoor=g.wasDoor||g.wood;reportNoise(g,440);rallyBreach(g,m);g.wood=false;g.paid=0;g.reinforced=false;if(dist(p,g)<480)playFX('break',.92,g)}
 return}}
 if(!decoy&&!m.bomber&&(m.tracking||m.blind&&m.goal===p)&&d<Math.max((m.heavy?32:contactSize[m.k])+(m.lastTarget===p&&m.charge?16:9),20+m.k*2)&&line(m,p,0)&&clearRoute(m,p)){return strikePlayer(m,dt)}
 if(follower&&target!==p&&Math.hypot(dx,dy)<.05){m.follow=null;return}
 steer(m,target,dt,d)
}
function revealed(q){
 return clearSight(q)
}
function clearSight(q){
 if(!line(p,q,0,eyeLevel))return false






 for(let g of doorsNear(Math.min(p.x,q.x)-64,Math.min(p.y,q.y)-64,Math.max(p.x,q.x)+64,Math.max(p.y,q.y)+64))if(g.h>0&&!g.seeThrough){
 let [a]=gateLocal(g,p.x,p.y),[b]=gateLocal(g,q.x,q.y)
 if(a*b>=0)continue
 let t=a/(a-b),u=gateLocal(g,p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t)[1]
 if(Math.abs(u)<(g.span||48)&&!openSlit(g,u*48/(g.span||48)))return false
 }
 return true
}
// Bake roof planes locally so tile courses don't have to be painted each frame.
