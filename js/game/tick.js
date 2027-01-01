// Reject distant bodies once per projectile step, preserving hit order for
// piercing rounds. Narrow-phase hit zones still run on every substep.
const shotCandidates=[],shotProps=[]
function sweptTargets(b,dt){
 const dx=b.v*dt,dy=b.u*dt
 const x=b.x+dx*.5,y=b.y+dy*.5,rx=Math.abs(dx)*.5+41,ry=Math.abs(dy)*.5+41
 shotCandidates.length=0
 for(const m of z)if(m.h>0&&Math.abs(m.x-x)<rx&&Math.abs(m.y-(m.lift||0)-y)<ry)shotCandidates.push(m)
 return shotCandidates
}
function tick(dt){
 if(hurtLevel()>0)heartPhase+=dt*2*pi*(.95+.85*hurtLevel())
 else heartPhase=0
 p.zoom+=(Math.min(p.manualZoom??2,targetZoom())-p.zoom)*(1-Math.exp(-dt*9));if(Math.abs(p.zoom-Math.min(p.manualZoom??2,targetZoom()))<.002)p.zoom=Math.min(p.manualZoom??2,targetZoom());time+=dt;ttl-=dt;utilityTick(dt);if(!worldRunning())return
 if(p.lastChance&&time>=p.lastChance.until){p.lastChance=null;p.h=0;end();return}
 if(p.trails)updateTrails()
 woundTick(dt)
 recoverStamina(dt)
 weatherTick(dt)
 maps[mapName]?.update?.(dt)
 // Edge-of-screen cursor look-ahead: very lowkey subtle pan toward crosshair near outer edges.
 let lx=0,ly=0
 if(!spectating()){
  let nx=(mouse.x-480)/480,ny=(mouse.y-270)/270,r=Math.hypot(nx,ny),edge=clamp((r-.48)/.52,0,1),s=edge*edge*(3-2*edge)
  if(s>0&&r>0){
   lx=nx/r*20*s;ly=ny/r*13*s
   if(ny>0)ly+=(maps[mapName]?.lookDown?.()||0)*s*ny/r
  }
 }
 let lrate=1-Math.exp(-dt*6.5)
 lookX+=(lx-lookX)*lrate;lookY+=(ly-lookY)*lrate
 if(!lx&&Math.abs(lookX)<.05)lookX=0
 if(!ly&&Math.abs(lookY)<.05)lookY=0
 meleeTick(dt);shake=Math.max(0,shake-dt*27);p.hit-=dt;p.cd=p.cd>0?p.cd-dt:0
 let dx=(keys.d?1:0)-(keys.a?1:0),dy=(keys.s?1:0)-(keys.w?1:0),step=grapplePace()*siegePace()*(p.treatment?.splint?.15:p.treatment?.55:1)*woundPace()*loadPace()*dt*.85*p.speed*(1+(p.kit.boots?.speed||0)/100)*(1-(1-mobilityFactor(p.gun))*(p.loadSkill||1))*(keys.shift?.48*(p.sneakSkill||1):1)*footingSpeed()*(p.energy>0?1.3:1)*(active("Iron hide")?.93:1)*(lab.f0?1:hurtPace())/(Math.hypot(dx,dy)||1)
 if(spectating()){let f=dt*700*spectate.zoom*(keys.shift?3:1)/(Math.hypot(dx,dy)||1);spectate.x+=dx*f;spectate.y+=dy*f;dx=dy=0;fire=false}
 let oldX=p.x,oldY=p.y;if(p.vaulting)advanceVault(dt);else if(p.slide)advanceSlide(dt);else move(dx*step,dy*step);p.velX=(p.x-oldX)/Math.max(dt,1e-3);p.velY=(p.y-oldY)/Math.max(dt,1e-3);motion(dt,oldX,oldY);recoilStep(dt);dismantleTick(dt);if(!inBase()){vehicleTick(dt);for(let g of doors){g.hot-=dt;g.thud-=dt}}
let i=p.gun,w=guns[i]
 if(p.re>0){p.re=Math.max(0,p.re-dt);advanceReloadAudio(i);if(!p.re){let n=Math.min(cap(i)-p.ammo[i],p.reserve[i]);if(retainsCases(i))ejectCases(i,n,aimAngle());p.ammo[i]+=n;p.reserve[i]-=n;if(p.magOut)delete p.magOut[i]}}
 if(!p.treatment&&!p.aimItem&&!p.ammo[i]&&swapProgress()>=1){
 if(p.reserve[i])reload()
 else if(prefs.auto&&fire&&p.cd<=0){
 let other=sidearm(i)?p.main:p.side
 if(other!=null&&(p.ammo[other]||p.reserve[other]))equip(other)
 }
 }
 let ready=(p.side!=null||p.main!=null)&&!p.treatment&&!p.vaulting&&!keys.tab&&!p.aimItem&&p.cd<=0&&!p.re&&p.ammo[i]>0&&swapProgress()>=1
 // A running burst keeps firing its remaining rounds a few hundredths apart.
 if(p.burst&&(p.burst.i!==i||p.re||!p.ammo[i]||p.burst.left<=0))p.burst=null
 if(p.burst&&time>=p.burst.next){p.burst.left--;p.burst.next+=.065;fireRound(i,1,1,p.burst.pulse)}
 else if(!p.burst&&ready&&p.altQueued!=null&&time-p.altQueued<.35){
 p.altQueued=null
 if(altFire[i]==='burst'){p.burst={i,left:Math.min(3,p.ammo[i])-1,next:time+.065};p.burst.pulse=fireRound(i,1,1);p.cd=.065*3+delay(i)*2.2}
 else{let n=Math.min(2,p.ammo[i]);fireRound(i,w[5]*n,n);p.cd=delay(i)*1.5;p.kick=Math.min(13,p.kick*1.35)}
 }
 else if(!p.burst&&ready&&fire){fireRound(i,w[5],1);p.cd=delay(i)+Math.max(-dt,p.cd)}
 if(inBase())baseTick(dt);else{if(p.relay)relayTick(dt);facilityTick();bankTick(dt);extractTick(dt);if(p.departure)return}
 if(!lab.f5){precinctAlarm();waveTick(dt)}
 p.waveRemaining=queuedInfected()+alarmQueue+activeWaveCount()
// Any combat event resets p.peace. After 30 calm seconds, slowly recover up to 25 HP.
if(p.peace<(p.peaceSeen??0))p.calm=0
p.calm=(p.calm||0)+dt
p.peace+=dt;if(p.peace>=10){p.peace-=10;p.h=Math.min(p.max,p.h+(p.infected?0:p.heal+(active('Parasite')?2:0)))}
if(!p.bleeding&&!p.infected&&p.calm>=30&&p.h>0&&p.h<(p.regenCap||25))p.h=Math.min(p.regenCap||25,p.h+dt/6*(p.regenSkill||1))
p.peaceSeen=p.peace
 if(!inBase()){companionTick(dt)
flow();supplyTick(dt);raidEvents(dt);if(!lab.f4){packFrame(dt);senseHunts()}}lodFrame=(lodFrame+1)%3
const crowdedRoom=z.length>=48&&!inBase()&&!spectating()&&inside(p.x,p.y)
for(let m of z){if(m.dummy)continue;if(!lab.f4){let ox=m.x,oy=m.y,mdt=dt
 // Reuse the previous visibility bounds only for scheduling distant AI.
 // Keep close combat, gate interactions and rapid movement on every step.
 const dx=Math.abs(m.x-p.x),dy=Math.abs(m.y-p.y)
 const hidden=crowdedRoom&&(dx>150||dy>150)&&!m.bashing&&!m.charging&&!m.passage&&
  !m.stalker&&!m.heavy&&!m.alarmGoal&&!m.shove&&m.h>0&&
  (m.x<sightBounds.left-36||m.x>sightBounds.right+36||
   m.y<sightBounds.top-36||m.y>sightBounds.bottom+36)
 const distant=m.roamer?dist(m,p)>58:!m.tracking&&(m.precinctSpawn&&dist(m,p)>350||dx>1100||dy>800)
 if(!m.trip&&!m.climb&&!m.flight&&(hidden||distant)){
  m.lodT=mdt=Math.min(.1,(m.lodT||0)+dt)
  if(((m.lodSeed??=Math.floor(design(m).phase*3/(2*pi)))+lodFrame)%3&&m.lodT<.025)continue
 }else mdt=Math.min(.1,dt+(m.lodT||0))
 m.lodT=0
 chase(m,mdt);if(m.heavy)wreckerStride(m,m.x-ox,m.y-oy);if(m.h>0&&(ox!==m.x||oy!==m.y)){let travel=Math.hypot(m.x-ox,m.y-oy);trackBlood(m,ox,oy,travel);if(p.ranks["Blood Trail"])leaveTrail(m);tripFooting(m,ox,oy,travel)}}if(!worldRunning())return}
if(!lab.f4&&!inBase())separateInfected()
for(let b of shots){
 let sx=b.x,sy=b.y,spd=b.i===4?960:3900,segments=Math.ceil(dt*spd/3)
 const ex=sx+b.v*dt,ey=sy+b.u*dt
 const gates=doorsNear(Math.min(sx,ex)-1,Math.min(sy,ey)-1,Math.max(sx,ex)+1,Math.max(sy,ey)+1,true)
 shotProps.length=0
 for(const q of movers)if(q.breakable&&!q.broken){
  const reach=q.rx+q.ry+4
  if(Math.abs(q.x-sx)<=reach+Math.abs(ex-sx)&&Math.abs(q.y-sy)<=reach+Math.abs(ey-sy))shotProps.push(q)
 }
 const candidates=z.length>24&&segments>2?sweptTargets(b,dt):z
 for(let j=0;j<segments&&!b.dead;j++){
 let x=b.x+b.v*dt/segments,y=b.y+b.u*dt/segments
 if(mapName==='sunburn')sunShot(x,y,b)
 if(hitTimber(b,x,y,gates)){if(b.i===4)explode(b,122,power(b.i));b.dead=true;break}
 const furnishingHit=!inBase()&&(solids[(Math.floor(y)+OY)*X+Math.floor(x)+OX]&4)&&propAt(x,y)
 if(furnishingHit){
  damageProp(furnishingHit,power(b.i),x,y)
  if(b.i===4)explode(b,122,power(b.i))
  b.dead=true;break
 }
 let bh=shotProps.find(q=>!q.broken&&containsBody(frameOf(q),x,y,2))
 if(bh){damageBox(bh,power(b.i),x,y);if(b.i===4)explode(b,122,power(b.i));b.dead=true;break}
 if(highBlocked(x,y)){for(let car of cars)if(containsBody(frameOf(car),x,y,1))motorHit(car,power(b.i));if(typeof transformerHit==='function')transformerHit(x,y,power(b.i));contactFX(b,x,y);if(b.i===4)explode(b,122,power(b.i));b.dead=true;break}
 b.x=x;b.y=y
 for(let m of candidates)if(m.h>0&&!b.hit.includes(m)&&Math.abs(m.x-b.x)<(m.heavy?40:32)&&Math.abs(m.y-(m.lift||0)-b.y)<(m.heavy?40:32)){
 let zone=hitZone(m,b);if(!zone)continue
 b.hit.push(m)
 if([9,18,22].includes(b.i)){m.slow=1.5;m.chill=.43}
 if(p.ranks['Ice rounds']){
  const duration=2*p.ranks['Ice rounds']
  m.iceUntil=time+duration
  if(m.slow<=0||m.chill>=.78){m.slow=duration;m.chill=.78}
 }
 if(m.iceUntil>time||[9,18,22].includes(b.i)){
  m.frostUntil=Math.max(m.frostUntil||0,m.iceUntil||0,time+([9,18,22].includes(b.i)?1.5:0))
  if(!(m.sparkAt>time)){traitFX('frost',m);m.sparkAt=time+.25}
 }
 if(b.vol?.last&&!b.vol.flared){traitFX('round',m);b.vol.flared=true}
 directHit(m,b,zone)
 if(zone==='shield'){if(b.i===4)explode(b,122,power(b.i));break}
 if(b.i===12||b.i===21){let targets=z.filter(n=>n!==m&&n.h>0&&dist(n,m)<115&&(b.i===12||line(m,n,0))).slice(0,b.i===12?2:1);for(let n of targets){traitFX("arc",m,n);hurt(n,power(b.i)*.65,false,{i:b.i,vol:b.vol,v:b.v,u:b.u,force:power(b.i)*.65});burst(n.x,n.y,cyan,7)}}
 if(b.i===4){explode(b,122,power(b.i));b.dead=true;break}
 if(b.i===11)explode(b,94,power(b.i)*.22,false,false)
let base=b.i===3||b.i===8?4:b.i===20?3:b.i===17||b.i===22?2:1
 if(b.vol?.last)base+=2
 if(b.hit.length>base||b.hit.length===base&&rnd(100)>=(has("pierceRound",b.i)?18:0)){b.dead=true;break}
 }}
 if(!b.dead&&b.i===4&&Math.hypot(b.x-b.ox,b.y-b.oy)>=720){explode(b,122,power(b.i));b.dead=true}
 if(b.i===4&&!b.dead&&rnd(1)<.65&&lit(b))mote(b.x,b.y,Math.atan2(-b.u,-b.v)+rnd(.4)-.2,14+rnd(24),4.5+rnd(3),.16+rnd(.14),0)
 if(b.i!==4&&(inBase()||lit(b)&&clearSight(b))&&Math.hypot(sx-b.x,sy-b.y)>5){
  let col=b.vol?.last?'#ff9040':b.i===11?'#ff8b33':['#ffd978','#ffbe52','#ffa23e','#ffe596'][Math.floor(rnd(4))]
  traces.push({x:sx,y:sy,u:b.x,v:b.y,col,start:time,life:.042+rnd(.016)})
  if(traces.length>96)traces.shift()
 }
 }
 if(shots.length)shots=shots.filter(b=>!b.dead&&b.x>-OX-100&&b.x<X-OX+100&&b.y>-OY-100&&b.y<Y-OY+100)
 // Most steps have no casualties. Keep the same list then.
 if(z.some(m=>!(m.h>0)))z=z.filter(m=>m.h>0)
 fx=fx.filter(f=>{f.x+=f.v*dt;f.y+=f.u*dt;return(f.t-=dt)>0})
 if(!worldRunning())return
 treatmentTick(dt)
 if(!lab.f5&&wave&&!inBase()){
  if(rest>0){
   // Once queued, a new alarm or a waking sleeper cannot cancel the break.
   if((rest-=dt)<=0)next()
  }else if(waveCleared()){
   rest=waveBreakSeconds();repairWave();refillSupply();if(wave%5===0)setDeal(null)
   p.cash+=45;completeWave()
   if(wave%2===0)queue.push(false)
   if(wave%5===0)queue.push(true)
   if(queue.length)upgrade()
  }
 }
}

let fragments=[],tracks=[],marker=0,lethal=false,noiseBuffer,hitAudio=0

// One trigger pull: spends `spend` rounds and sends `count` projectiles.
function fireRound(i,count,spend,burstPulse){
 const echo=p.ranks['Echo shot']
 const last=spend>0&&p.ammo[i]===spend?p.ranks['Last Chamber']||0:0
 if(echo){
  p.echoCount=(p.echoCount||0)+1
  if(p.echoCount>=11-echo){count*=2;p.echoCount=0}
  else if(last)count*=2
 }
 if(!lab.f1)p.ammo[i]=Math.max(0,p.ammo[i]-spend);p.count++;shotEffect(i,spend);p.shotAt=time;gunReport(has('silencer',i))
 // Follow-up rounds inherit the first round’s bonus without advancing the counter.
 let vol={last,emptied:spend>0&&p.ammo[i]===0,hits:new Map(),pulse:burstPulse??false,fitting:fittingRecord(i)}
 if(signature(i)?.base===20){
  p.collectorShots=((p.collectorShots||0)+1)%6
  vol.collector=p.collectorShots===0
 }
 if(burstPulse===undefined&&vol.fitting?.id==='pulse'){
  vol.fitting.pulls=((vol.fitting.pulls||0)+1)%4
  vol.pulse=vol.fitting.pulls===0
 }
 for(let j=0;j<count;j++){let a=shotAngle(i,j,count),muz=muzzleOrigin(i,a),spd=i===4?960:3900
 shots.push({x:muz.x,y:muz.y,ox:muz.x,oy:muz.y,vol,v:Math.cos(a)*spd,u:Math.sin(a)*spd,i,hit:[]})}
 return vol.pulse
}
