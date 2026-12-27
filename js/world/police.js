function policeTrim(q,t){
 if(q.wreck)return
 box(26,-19,20,38,'#c0c8ca')
 for(let s of [-1,1]){
 box(-19,s*18-3,42,6,'#bdcaca');box(-12,s*18-1,26,2,'#40648a')
 }
 rot(36,0,-pi/2,()=>label('POLICE',0,4,10,'#1c3449','center','Impact'))
 box(-8,-17,11,34,'#0d141a')
 for(let s of [-1,1]){
 box(-6,9*s-6,7,12,s<0?'#204c95':'#93342d')
 for(let y of [5,9,13])box(-5,y*s-1,5,2,s<0?'#668abc':'#c25a4a')
 }
}
// Alternating double pulses with a short decay, offset between patrol cars.
function beaconPulse(q,t){
 const phase=(t+(Math.abs(q.ox||q.x)%37)/37)%.96
 const beat=phase%.48
 const pulse=x=>x<0?0:Math.min(1,x*65)*Math.exp(-Math.max(0,x-.058)*19)
 return {side:phase<.48?-1:1,power:Math.max(pulse(beat),pulse(beat-.16))}
}
function beaconPath(q){
 return lightShape(q.lightbar??={},218,q.x,q.y,frameOf(q))
}
function vehicleSignals(t){
 for(const q of cars){
  if(q.wreck||(!q.armed&&!q.beacon)||Math.abs(q.x-p.x)>490*view()+220||Math.abs(q.y-p.y)>275*view()+220)continue
  const face=carFace(q),visible=inSightFan(face.x-viewX,face.y-viewY)
  if(q.armed){
   if(!visible)continue
   rot(q.x,q.y,heading(q),()=>{
    // One dashboard LED under the windshield, without lighting the road.
    const pulse=Math.max(0,Math.cos(t*4.6+q.x*.01))**4
    box(20,-2,5,4,'#15191e')
    glow(22,0,5+5*pulse,'#e52a205e')
    box(21,-1,3,2,pulse>.34?'#ef5142':'#ac3029')
   })
  }
  if(!q.beacon)continue
  const {side,power}=beaconPulse(q,t),col=side<0?'#4386ff':'#ff3931'
  c.save();c.globalCompositeOperation='lighter'
  c.save();c.clip(beaconPath(q));c.globalAlpha=power
  glow(q.x,q.y,218,col+'85')
  rot(q.x,q.y,heading(q),()=>glow(-3,side*58,144,col+'45'))
  c.restore()
  if(visible)rot(q.x,q.y,heading(q),()=>{
   c.globalAlpha=power
   glow(-3,side*10,42,col+'cf')
   for(const y of [5,9,13])box(-5,y*side-1,5,3,'#fff8ed')
  })
  c.restore()
 }
}
// Local reinforcements keep fighting, but never occupy a scheduled wave slot.
function activeWaveCount(){return z.reduce((count,m)=>count+Number(!m.precinctSpawn&&!m.roamer&&!m.sleeping&&m.h>0),0)}

function nearPrecinct(){
 let x=p.x-precinct.x,y=p.y-precinct.y
 if(y>precinct.h+300||x< -300||x>precinct.w+300||y< -300)return false
 // The lobby projects beyond the two parking wings.
 return Math.hypot(x-clamp(x,0,precinct.w),y-clamp(y,0,1110))<=300||Math.hypot(x-clamp(x,840,1640),y-clamp(y,1110,precinct.h))<=300
}
function inPrecinct(q,pad=0){
 let x=q.x-precinct.x,y=q.y-precinct.y
 return x>-pad&&x<precinct.w+pad&&y>-pad&&y<1110+pad||x>840-pad&&x<1640+pad&&y>-pad&&y<precinct.h+pad
}
// Noise near the station raises its heat: loud raids bring far more of them, and awake.
function precinctNoise(amount,q=p){
 if(!inPrecinct(q,220))return
 p.precinctHeat=Math.min(1,(p.precinctHeat||0)+amount)
}
function precinctAlarm(){
 let gap=Math.min(1,time-(p.heatAt??time));p.heatAt=time
 p.precinctHeat=Math.max(0,(p.precinctHeat||0)-gap*.012)
 if(!wave||rest||time<p.nextPatrol||!nearPrecinct()||waveCleared())return
 let first=p.raid!==wave,heat=p.precinctHeat||0
 // Like the bank, the precinct comes in surges with short quiet breaks between them, and it
 // never keeps more than 50 of its own infected alive at once.
 let alive=z.reduce((n,m)=>n+(m.precinctSpawn&&!m.bankSpawn&&m.h>0?1:0),0)
 if(alive>=50){p.nextPatrol=time+1;return}
 let P=p.precinctWave??={surgeEnd:0,lullEnd:0}
 if(!first){
  if(time<P.lullEnd)return
  if(P.surgeEnd&&time>P.surgeEnd){P.surgeEnd=0;P.lullEnd=time+9+rnd(5)+(1-heat)*8;if(heat>.3)say('Police HQ  /  It goes quiet');return}
  if(!P.surgeEnd){P.surgeEnd=time+22+rnd(8);if(heat>.3){playFX('rasp',.55,null,.6);say('Police HQ  /  More of them coming')}}
 }else P.surgeEnd=time+22+rnd(8)
 let loud=heat>.35
 let options=precinct.sites.map(([u,v])=>({x:precinct.x+u,y:precinct.y+v,street:true})).filter(q=>dist(p,q)>225&&(!clearSight(q)||dist(p,q)>590*view())&&!blocked(q.x,q.y,10)&&!z.some(m=>dist(m,q)<36))
 for(let site of options)site.order=dist(p,site)*(loud?1:-.4)+rnd(680)
 // Sneaking in: a few sleepy officers. Going in loud: big batches that know where you are.
 let size=first?Math.min(17,Math.round(4+heat*9+wave/4)):Math.min(11,2+Math.round(heat*8)+Math.floor(wave/8))
 let batch=options.sort((a,b)=>a.order-b.order).slice(0,Math.min(50-alive,size))
 let spawned=[]
 for(let q of batch){
 let m=spawnOne(false,false,rnd(1)<.14?1:0,q)
 m.precinctSpawn=true
 if(wave>=3&&m.k===0&&rnd(1)<.15&&z.filter(n=>n.riot&&n.h>0).length<3)makeRiot(m)
 else dressOfficer(m,true,rnd(1)<.25)
 m.precinctHome=true;m.h0=m.h;m.infoAt=time
 if(!loud)Object.assign(m,{precinctIdle:true,wander:rnd(1)<.55})
 spawned.push(m)
 }
 if(!spawned.length){p.nextPatrol=time+.65;return}
 p.raid=wave;p.nextPatrol=time+Math.max(2.2,6.5-heat*4-wave*.04)+rnd(.9)
 if(loud){
 assignHunts()
 for(let m of spawned)if(m.party)rememberHunt(m.party,{x:p.x,y:p.y,house:inside(p.x,p.y)})
 if(first)playFX('iron',.6,null,.6);playFX('rasp',.5,null,.68,.55)
 if(first)say('Police HQ  /  They heard you')
 }
}
// Officers stay with the station: they shuffle slowly between its rooms until they see you,
// get hurt or hear you inside, and drift back to it when they lose you outside.
function precinctAware(m){
 let a=m.party
 return inPrecinct(p,40)&&(m.tracking||a?.sighting||m.h<(m.h0??m.h)||time-(a?.heardPlayer??-99)<6||time-(m.sawAt??-99)<6)
}
function precinctIdleTick(m,d,dt){
 let a=m.party,woke=m.h<(m.h0??m.h)||m.alertUntil>time&&inPrecinct(p,200)||a?.sighting&&inPrecinct(p,300)||time-(a?.heardPlayer??-99)<4&&d<700
 if(woke){m.precinctIdle=false;m.goal=null;m.rethink=0;m.home=null;if(a)rememberHunt(a,{x:p.x,y:p.y,house:inside(p.x,p.y)});return false}
 if(!m.wander&&inPrecinct(m)){plantGuardFeet(m);m.searching=false;m.a+=Math.sin(time*.4+(m.lodSeed||m.x))*dt*.25;return true}
 let stuck=m.home&&Math.hypot(m.x-(m.lastX??m.x),m.y-(m.lastY??m.y))<.05
 m.lastX=m.x;m.lastY=m.y
 if(!m.home||dist(m,m.home)<40||time>m.homeUntil||stuck&&time>(m.homeSince??0)+1.5){
  let r=precinct.rooms[Math.floor(rnd(precinct.rooms.length))],q={x:r.x+rnd(60)-30,y:r.y+rnd(60)-30}
  if(blocked(q.x,q.y,10))q={x:r.x,y:r.y}
  m.home=q;m.homeUntil=time+14+rnd(14);m.homeSince=time
 }
 let to=routeTo(m,m.home)||m.home
 m.searching=true;m.a=Math.atan2(to.y-m.y,to.x-m.x);steer(m,to,dt,d)
 return true
}
// Awake officers who lose you outside the station walk back in.
function precinctLeash(m){
 if(m.tracking){m.sawAt=time;m.precinctIdle=false;return}
 if(m.precinctIdle||inPrecinct(p,120)||time-(m.sawAt??m.infoAt??0)<5)return
 Object.assign(m,{precinctIdle:true,wander:true,home:null,goal:null,mustReach:null,alertUntil:0,bashing:null,breachPlan:null})
}


// Old drag marks, shoe prints and scattered paper. No collision or glow.
citySteps.push(()=>{
for(let b of blocks){
 let {x,y,w,h}=b
 for(let i=0;i<w*h/(b===precinct?24000:b.residential?56000:9300);i++){
 let u=x+20+rnd(w-40),v=y+20+rnd(h-40)
 if(walls.some(o=>u>o.x-6&&u<o.x+o.w+6&&v>o.y-6&&v<o.y+o.h+6))continue
 rot(u,v,rnd(6),()=>{
 box(-4,-5,10,13,'#12121355');box(-4,-6,9,12,'#b6ac9090')
 for(let j=-4;j<4;j+=2)box(-3,j,4+rnd(3),1,'#293339a0')
 })
 }
}
for(let g of doors)if(!g.window&&g.outer&&rnd(1)<.32)rot(g.x,g.y,g.a,()=>{
 let turn=rnd(24)-12
 for(let j=0;j<68;j++){
 let x=turn+6*Math.sin(j/20),y=4+j
 for(let k=0;k<4;k++)box(x+rnd(15)-7,y,1+rnd(3),2,'#55121e51')
 if(j%13===0)rot(x+(j%2?13:-13),y,j*.06,()=>{
 dot(0,0,3,'#4f101b98');dot(0,6,2,'#471722a0')
 })
 }
 rot(31,18,-.42,()=>{
 dot(0,0,5,'#571420aa')
 for(let j=0;j<4;j++)box(-5+j*3,-10-rnd(4),2,10,'#641726bb')
 box(-7,-4,2,6,'#631525aa')
 })
})

for(let i=0;i<2200;i++){
 let x=rnd(X)-OX,y=rnd(Y)-OY
 if(inside(x,y)||inDrain({x,y})||x>2020&&x<2320)continue
 for(let j=0;j<8;j++)box(x+rnd(56),y+rnd(13),rnd(19)+2,1,'#9cafba18')
}

for(let i=0;i<600000;i++)box(rnd(X)-OX,rnd(Y)-OY,1+rnd(4),1+rnd(2),i%2?'#afc2ca14':'#02081a23')
for(let i=0;i<920;i++){
 let x=rnd(X)-OX,y=rnd(Y)-OY
 for(let j=0;j<10;j++){box(x,y,4,1,'#0a111d80');x+=3;y+=rnd(5)-2}
 if(i%5===0)for(let k=0;k<16;k++)dot(x+rnd(38),y+rnd(23),rnd(7),'#50162455')
}
for(let i=0;i<340;i++){
 let x=rnd(X)-OX,y=rnd(2000+OY)-OY
 if(inside(x,y)||x>2020&&x<2320)continue
 for(let j=0;j<14;j++)box(x+rnd(24),y+rnd(13),rnd(42),2,j%4?'#09192962':'#96b2c53f')
}
for(let l of lights){
 let {x,y,col,radius}=l
 if(eastPowered(l)){if(!l.post)box(x-6,y-3,12,6,'#1f242b');continue}
 glow(x,y,radius,col+'44');glow(x,y,33,col+'8c');box(x-6,y-3,12,6,col)
 if(!inside(x,y)&&y<2000)for(let j=0;j<25;j++)box(x-12+rnd(17),y+10+rnd(83),rnd(19),2,col+'36')
}
})

// The shoreline, walkable decks and gangways share outlines with the navigation mask.
const shore=[[-400,2640],[-110,2640],[160,2554],[480,2554],[570,2680],[885,2680],[885,2530],[1540,2530],[1750,2700],[2020,2700],[2150,2600],[2380,2600],[2500,2520],[3090,2520],[3090,2680],[3600,2680],[3840,2550],[4350,2550],[4470,2610],[4720,2610],[4830,2730],[5200,2730],[5380,2580],[5870,2580],[6050,2720],[6240,2720],[6450,2550],[7720,2550],[7910,2680],[8200,2680],[8200,2494],[8408,2494],[8408,2700],[8670,2700],[8870,2510],[9210,2510],[9320,2400],[9680,2400],[9800,2530],[10270,2530],[10410,2690],[10950,2690],[11100,2550],[11600,2550]]
const sea=[...shore,[11600,3600],[-400,3600]],decks=[],dockNodes=[],beacons=[]
