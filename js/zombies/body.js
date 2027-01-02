// Additional jobs stay outside the global random wardrobe. Resolve once per spawn.
const localUniforms=[
 ['#b4c3b6','#728f92',0], // patient
 ['#354055','#242e42',3], // bank staff
 ['#b4bf46','#344153',14], // ramp crew
 ['#243959','#283447',15], // flight crew
 ['#a36839','#39383b',6], // dock worker
 ['#456076','#27313c',8] , // checkpoint security
 ['#bc5547','#57433c',0],['#506471','#344353',6],['#a35334','#364453',3],
 ['#39958c','#ba9961',0],['#806379','#423343',0],['#b29663','#474735',8]
]
function districtJob(m){
 if(mapName==='sunburn'){
  const x=m.x-sunX,y=m.y-sunY
  return y>1220?(x>1250?25:22):x>1450?21:x<620?(y<390?24:23):y<800?20:22
 }
 const room=inside(m.x,m.y)?.name||''
 if(/clinic|alder/i.test(room))return 14
 if(/savings|exchange|office|records/i.test(room))return 15
 if(/police|screening|customs|armory|lockup/i.test(room))return 19
 if(mapName==='westbridge')return /777|departure|arrival|bridge|rotunda|ATC/i.test(room)?17:16
 if(/pier|garage|depot|dock|hardware|ferry|body shop/i.test(room)||m.y>2240)return 18
 return -1
}
function design(m){
 if(m.look)return m.look
 let pick=a=>a[Math.floor(rnd(a.length))]
 let district=m.y>2240?[0,3,7,10]:m.x>4240&&m.x<5310&&m.y<740?[1,1,5,2]:
 m.x>6400&&m.x<8050?[5,6,8,11]:m.x<2200?[1,3,4,6]:[2,4,7,8,9]
 let job=rnd(1)<.55?pick(district):rnd(1)<.52?Math.floor(rnd(uniforms.length)):-1
 const local=rnd(1)<.58?districtJob(m):-1
 if(local>=0)job=local
 let uniform=localUniforms[job-14]||uniforms[job],gait=m.k===1?pick([0,2,4,6]):Math.floor(rnd(gaits.length))
 let build=.78+rnd(.46)
 m.pitch=.84+rnd(.3);m.lane=rnd(2)-1
 m.recognition=.2+rnd(.6)
 return m.look={decay:Math.floor(rnd(3)),cut:Math.floor(rnd(3)),job,build,gait,lead:rnd(1)<.5?-1:1,accent:pick(['#d6ae52','#7797a4','#ccd3bd','#ae5d43','#527866']),
 shirt:uniform?.[0]||pick(outfits),pants:uniform?.[1]||pick(['#454b54','#544e48','#393c48','#5b5a4d','#334459','#393837']),
 skin:pick(skins),hair:pick(['#312d29','#4a423b','#6e6651','#1f2427','#934c37','#9a998c','#b68c57','#534138']),
 style:Math.floor(rnd(7)),hat:uniform&&rnd(1)<.82?uniform[2]:Math.floor(rnd(12)),wound:rnd(6.28),
 size:.88+rnd(.24),pace:.84+rnd(.34),phase:rnd(pi*2)}
}
// Freeze the gait clock only on entry. Steering advances it again on wake.
function plantGuardFeet(m){
 if(m.stepTime!=null)return
 const r=design(m)
 m.stepTime=(r.lead*.24-r.phase)/((m.k===1?14:7.3)*r.pace)
}
function restingGuard(m){
 return (m.bankIdle||m.precinctIdle)&&!m.wander&&!m.searching&&!m.tracking&&!m.charging&&!m.trip&&!m.climb&&!m.stagger
}
const stepSpeeds=[7.3,14,8,9]
function stepPhase(m,t,r){
 return (m.stepTime??t)*stepSpeeds[m.k]*r.pace+r.phase
}

function clothes(m,r){
 let tone=['#bdccc2','#aeba92','#87684b','#b1b973','#808a98','#8b4543','#57546b'][r.style]
 for(let s of [-1,1]){
 if(r.style===0||r.style===3)stroke(-8,s*6,2,s*8,2,tone)
 if(r.style===1)for(let i=-8;i<5;i+=4)box(i,s*9-2,1,5,'#29222b')
 if(r.style===2)box(-4,s*9-2,7,3,'#422d26')
 if(r.style===4){box(-4,s*9-2,6,4,'#c4c9bb');box(-3,s*9-1,3,2,'#672127')}
 if(r.style===5)stroke(-6,s*6,4,s*12,2.4,'#3d2e32')
 }
 rot(-4,0,r.wound,()=>{oval(-4,2,5,2,'#531724');dot(-6,0,1.7,'#a4443e')})
 if(m.k===3){for(let s of [-1,1])stroke(-10,s*6,-3,s*11,2.4,'#e4a558')}
 if(m.k===1)stroke(-10,0,-6,-8,2,'#af473e')
}
function armCount(m){return (m.lost&1?1:0)+(m.lost&2?1:0)}
function housePace(m){return inside(m.x,m.y)?.residential ? .85 : 1}
// Global pace: every infected moves 15 % slower.
// Infected get faster as the waves go on. Runners: +30% at wave 20, +100% at wave 50.
// Everyone else (wreckers included): +10% by wave 20.
function wavePace(m){
 let w=Math.max(1,wave||1)
 if(m.k===1&&!m.heavy&&!m.stalker)return w<=20?1+.3*(w-1)/19:w<=50?1.3+.7*(w-20)/30:2
 return 1+.1*Math.min(1,(w-1)/19)
}
function crawlPace(m){
 const age=time-m.collapseAt
 if(age<.38)return .12+.5*age
 // The remaining hand pulls once per cycle. Two hands alternate.
 const phase=stepPhase(m,time,design(m))
 return 1+(m.lost&3?.28*Math.sin(phase)*(m.lost&1?1:-1):.23*Math.cos(phase*2))
}
function mobility(m){return (m.clippedLeg?crawlPace(m):1)* (m.trailUntil>time?.75:1)* (m.limpSide&&m.k!==2?.66:1)*wavePace(m)*.85*[1,.7,.5][armCount(m)]*housePace(m)*(m.stalker&&m.rush>time?1.45:m.alertRun>time&&!m.tracking?1.3:1)*(m.huntBuff?1.45:1)}
function speedFor(k){return [72,111,49,81][k]*(.97+rnd(.06))}
// Neighbour lookup for steering, rebuilt once per simulation step.
const nearbyCells=new Map()
let zGrid=new Map(),zGridAt=-1
// Neighbour lists are consumed synchronously. Recycle them at the next
// simulation step, clearing references so dead actors are collectible.
const neighbourPool=[]
function borrowNeighbours(){return neighbourPool.pop()||[]}
function recycleNeighbours(grid){
 for(const list of grid.values()){
  list.length=0
  if(neighbourPool.length<1024)neighbourPool.push(list)
 }
 grid.clear()
}
function zombiesNear(x,y){
 if(zGridAt!==time){
  recycleNeighbours(nearbyCells);recycleNeighbours(zGrid);zGridAt=time
  for(const n of z){
   const key=Math.floor(n.x/128)*4096+Math.floor(n.y/128)
   let list=zGrid.get(key)
   if(!list)zGrid.set(key,list=borrowNeighbours())
   list.push(n)
  }
 }
 const i0=Math.floor(x/128),j0=Math.floor(y/128),key=i0*4096+j0
 const cached=nearbyCells.get(key)
 if(cached)return cached
 const out=borrowNeighbours()
 nearbyCells.set(key,out)
 for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){let l=zGrid.get(i*4096+j);if(l)for(let n of l)out.push(n)}
 return out
}
function steer(m,target,dt,d){
 // Already standing on the goal: stay put and keep facing the same way.
 let x=target.x-m.x,y=target.y-m.y,d2=x*x+y*y
 if(target!==p&&d2<.25)return
 let len=Math.sqrt(d2)||1
 let ux=x/len,uy=y/len,rx=-uy,ry=ux
 let free=target===p,look=design(m),room=free?clamp((d-23)/54,0,1):clamp((len-10)/66,0,.38)
 let side=room*(m.lane*.43+.16*Math.sin(time*1.37+look.phase)),brake=0
 const passing=m.passage&&(target===m.passage||target===m.passage.entry)
 // In a crowd, stagger neighbour scans across simulation ticks. Only reuse
 // lateral pressure and braking while heading and movement mode agree.
 if(!m.group&&!passing){
 const reuse=z.length>=48&&time<m.pressureUntil&&time>=m.pressureAt&&
  m.pressureSearch===m.searching&&ux*m.pressureX+uy*m.pressureY>.985
 if(reuse){
  side+=m.pressureSide;brake=m.pressureBrake
 }else{
 const baseSide=side
 for(let n of zombiesNear(m.x,m.y)){
 if(n===m||n.sleeping||n.h<=0||n.flight>0)continue
 let a=m.x-n.x,b=m.y-n.y,r2=a*a+b*b
 if(r2>(m.searching?122*122:82*82))continue
 let r=Math.sqrt(r2),cross=a*rx+b*ry,front=-a*ux-b*uy
 if(front< -25)continue
 let dir=Math.abs(cross)<1.1?(m.lane>0?1:-1):Math.sign(cross)
 let influence=Math.max(0,1-r/(m.searching?115:70))
 side+=dir*(influence*1.65+(front>0&&Math.abs(cross)<24?.62*(1-front/85):0))
 if(front>0&&Math.abs(cross)<25&&r<38)brake+=.56*(1-r/38)
 }
 if(z.length>=48){
  m.pressureAt=time;m.pressureUntil=time+.027+look.phase*.002
  m.pressureX=ux;m.pressureY=uy;m.pressureSearch=m.searching
  m.pressureSide=side-baseSide;m.pressureBrake=brake
 }
 }
 }else m.pressureUntil=0
 side=m.group||m.breachPlan?.home?0:clamp(side,-1.55,1.55)*(free?clamp((d-18)/20,.18,1):room)
 if(passing){
  side=0
  // Yield only to a moving body ahead, never to the queue behind.
  for(const n of zombiesNear(m.x,m.y)){
   if(n===m||n.h<=0||n.sleeping||n.rise>0)continue
   const ax=n.x-m.x,ay=n.y-m.y,along=ax*ux+ay*uy
   if(along>2&&along<20&&Math.abs(ax*rx+ay*ry)<12){brake=.5;break}
  }
 }
 let rhythm=1+(m.group?.leader&&m.group.leader!==m?0:gaits[look.gait][1])*Math.sin(stepPhase(m,time,look))
 let speed=rhythm*m.s*mobility(m)*(p.washUntil>time&&m.k===1&&inWash(m)?.72:1)*(m.slow>0?m.chill:1)*(m.k===2?1+.32*Math.sin(time*8+look.phase):1)
 if(m.alarmGoal)speed*=1.32
 if(m.searching)speed*=.55+.1*Math.sin(time*1.55+look.phase)
 let wantFar=!m.roamer&&!m.precinctSpawn&&p.waveRemaining<=5&&(Math.abs(m.x-p.x)>480*view()+20||Math.abs(m.y-p.y)>270*view()+20)?.65:0
 m.farBoost=(m.farBoost||0)+(wantFar-(m.farBoost||0))*Math.min(1,dt*.22)
 speed*=(1+m.farBoost)
 speed*=1+Math.min(.85,(m.finalAge||0)*.028)
 let step=Math.min(len,speed*dt*(1-Math.min(brake,.53)),free?Math.max(0,d-(m.heavy?32:contactSize[m.k])):Infinity)
 let vx=ux+side*rx,vy=uy+side*ry
 // A straight course needs only the actual movement check. Probe ahead
 // when avoiding another body so a sidestep never drives into a door jamb.
 if(side){
  const ahead=Math.min(19,len),probe={x:m.x+vx*ahead,y:m.y+vy*ahead}
  if(!line(m,probe)||!clearRoute(m,probe)){vx=ux;vy=uy}
 }
 const norm=Math.hypot(vx,vy)||1
 let pos={x:m.x+vx*step/norm,y:m.y+vy*step/norm}
 if(blocked(pos.x,pos.y,10)||!clearRoute(m,pos)){
  if(side){pos.x=m.x+ux*step;pos.y=m.y+uy*step}
  if(!side||blocked(pos.x,pos.y,10)||!clearRoute(m,pos)){
  if(!m.slide||time>(m.slideAt||0)){m.slide=rnd(1)<.5?1:-1;m.slideAt=time+.55}
  let base=Math.atan2(uy,ux),look=Math.max(step,10),picked=null,fallback=null
  angles: for(let ang of [.38,.72,1.08,1.46,1.58,1.86])for(let sgn of [m.slide,-m.slide]){
   let a=base+ang*sgn,q={x:m.x+Math.cos(a)*step,y:m.y+Math.sin(a)*step}
   if(blocked(q.x,q.y,10)||!clearRoute(m,q))continue
   fallback??={q,sgn}
   let far={x:m.x+Math.cos(a)*look,y:m.y+Math.sin(a)*look}
   if(!blocked(far.x,far.y,10)&&clearRoute(m,far)){picked={q,sgn};break angles}
  }
  let win=picked||fallback
  if(win){pos=win.q;m.slide=win.sgn;m.slideAt=time+.55}
  if(!clearRoute(m,pos)){m.goal=null;m.rethink=0;return}
  }
 }
 if(touchesPlayer(m,pos.x,pos.y))return

 if(!blocked(pos.x,pos.y,10)){m.x=pos.x;m.y=pos.y}
 else{if(!blocked(pos.x,m.y,10)&&clearRoute(m,{x:pos.x,y:m.y})&&!touchesPlayer(m,pos.x,m.y))m.x=pos.x;if(!blocked(m.x,pos.y,10)&&clearRoute(m,{x:m.x,y:pos.y})&&!touchesPlayer(m,m.x,pos.y))m.y=pos.y;m.rethink=0}
 m.stepTime=(m.stepTime??time)+Math.min(dt*1.35,step/Math.max(15,m.s))
 if(m.clippedLeg&&dist(m,p)<320){
  const dx=m.x-(m.dragX??m.x),dy=m.y-(m.dragY??m.y)
  if(m.dragX==null||dx*dx+dy*dy>196){
   m.dragX=m.x;m.dragY=m.y
   if(clearSight(m))stain(m.x,m.y,m.a,3.2,13)
  }
 }
 // Living infected with severed limbs or heavy wounds drip & spurt blood as they move
 if((m.lost&3)||(m.hMax&&m.h<m.hMax*.45)){
  m.bleedT=(m.bleedT||0)-dt
  if(m.bleedT<=0){
   m.bleedT=(m.lost&3)?.18+rnd(.22):.42+rnd(.35)
   stain(m.x+(rnd(2)-1)*6,m.y+(rnd(2)-1)*6,m.a||0,1.6+rnd(2.2),12+Math.floor(rnd(3)))
   if((m.lost&3)&&clearSight(m)&&rnd(1)<.45)piece(m.x,m.y,(m.a||0)+(m.lost&1?-1.4:1.4)+(rnd(2)-1)*.5,42+rnd(65),'blood','#b81424',.85,design(m),8)
  }
 }
 // Turn quickly but smoothly; jostling in a crowd can no longer flip the body around.
 if(step>.05)turnToward(m,Math.atan2(vy,vx),dt,16)

}
// The same four-pixel footprint grid is used by the player and the infected.
// Use distance travelled so running, slow motion and low frame rates stay consistent.
function tripFooting(m,x,y,travel){
 if(m.trip||m.k===2||m.steadyUntil>time||m.rise>0||m.climb||m.flight>0||m.lift>0||travel>6)return
 m.walkAt=time;m.walkDX=(m.x-x)/travel;m.walkDY=(m.y-y)/travel
 let pile=Math.min(4,underfoot(m.x,m.y))
 // A runner has less time to step over a body. Cap the effect on deep piles.
 const risk=pile?(.006+.004*(pile-1))*(m.k===1?1.55:1)*(m.heavy?.18:1):.0001
 if(rnd(1)<travel*risk)startTrip(m,false,pile?'corpse':'step')
}
function tripFollowers(m,f){
 if(f.down<.64||f.rising||time<f.scan)return
 f.scan=time+.055
 let c=Math.cos(f.heading),s=Math.sin(f.heading)
 for(let n of zombiesNear(m.x,m.y)){
  if(n===m||n.h<=0||n.trip||n.k===2||n.steadyUntil>time||!(n.walkAt>time-.09)||f.checked.has(n))continue
  let x=m.x-n.x,y=m.y-n.y,behind=x*c+y*s
  if(behind<3||behind>32||Math.abs(y*c-x*s)>14||n.walkDX*x+n.walkDY*y<behind*.52)continue
  if(!line(n,m,10)||!clearRoute(n,m))continue
  f.checked.add(n)
  if(rnd(1)<.25*Math.pow(.65,f.depth))startTrip(n,false,'tangle',f.depth+1)
 }
}
// Forward dive, knee buckle, shoulder roll, dragging foot, windmill,
// elbows first, sideways skid and a one-handed brace. Mirrored per fall.
const tripStyles=[
 // twist, knee tuck, arm spread, reach, skid, fall time
 [.06,2,2,19,42,.22],[.22,11,6,10,8,.33],[1.08,7,4,6,29,.32],
 [-.38,5,8,15,24,.27],[.51,3,13,8,34,.26],[-.14,6,3,12,12,.19],
 [-.94,8,9,4,52,.31],[.65,5,1,17,21,.25]
]
function tripRig(f){
 let p=f.style
 f.limbs=[]
 for(let j=0;j<4;j++){
  let arm=j>=2,s=j%2?1:-1,lead=s===f.side
  let x=arm?12:-6,y=s*(arm?10:5)
  f.limbs.push({x,y,vx:0,vy:0,mx:arm?4:-4,my:s*(arm?12:5),ux:0,uy:0,
   endX:arm?p[3]-(lead?0:rnd(14))+rnd(4)-2:-24+(lead?rnd(3):p[1]),
   endY:s*((arm?p[2]+4:4)+rnd(7)),lag:.7+rnd(.55),bend:rnd(5)+2})
 }
}
// Damped joint motion with independent end-point inertia and projected bone limits.
function moveTripRig(f,dt){
 let u=f.down,w=f.lean-u,style=f.style
 for(let j=0;j<4;j++){
  let arm=j>=2,s=j%2?1:-1,b=f.limbs[j],ax=-2,ay=s*(arm?9:3)
  let beat=Math.cos(f.beat+b.lag*.4)*s
  let x=(arm?12:-6)*(1-f.lean)+(arm?9-beat*10:-5+beat*10)*w+b.endX*u
  let y=s*(arm?10:5)+s*w*(arm?style[2]+4:2)
  y+=(b.endY-y)*u
  let bend=b.bend+style[1]*w
  let mx=(ax+x)*.5+(arm?-2:2)*w,my=(ay+y)*.5+s*bend*f.lean
  let k=(f.landed&&!f.rising?118:350)*b.lag,drag=Math.exp(-dt*(f.landed?19:14)*b.lag)
  b.ux=(b.ux+(mx-b.mx)*k*dt)*drag;b.uy=(b.uy+(my-b.my)*k*dt)*drag
  b.vx=(b.vx+(x-b.x)*k*dt)*drag;b.vy=(b.vy+(y-b.y)*k*dt)*drag
  b.mx+=dt*b.ux;b.my+=dt*b.uy;b.x+=dt*b.vx;b.y+=dt*b.vy
  let r=Math.max(1,Math.hypot(b.mx-ax,b.my-ay)/(arm?10:12))
  b.mx=ax+(b.mx-ax)/r;b.my=ay+(b.my-ay)/r
  r=Math.max(1,Math.hypot(b.x-b.mx,b.y-b.my)/(arm?11:13))
  b.x=b.mx+(b.x-b.mx)/r;b.y=b.my+(b.y-b.my)/r
 }
}

function startTrip(m,hit,cause=hit?'shot':'step',depth=0){
 if(m.h<=0||m.trip||m.steadyUntil>time||m.k===2||m.rise>0||m.climb||m.flight>0||m.wind>0||
    m.ram||m.stunned>time||m.shove>0||m.pounce||m.hidden||m.scatter)return
 if(hit){
  if(m.tripCheck>time)return
  m.tripCheck=time+.18
  const leg=m.limpSide&&m.k!==2
  if(rnd(1)>(m.heavy?.05:leg?.42:m.recoilScale>=35?.24:.13))return
 }
 let fall=!m.heavy&&rnd(1)<(cause==='tangle'?.68:cause==='corpse'?.52:hit?.47:.34),side=rnd(1)<.5?-1:1
 let style=tripStyles[Math.floor(rnd(tripStyles.length))]
 let steps=(fall?2:1)+Math.floor(rnd(2)),run=steps*(.14+rnd(.055))
 let pitch=style[5]*(.89+rnd(.22)),land=run+pitch
 m.trip={t:0,fall,side,style,cause,depth,pitch,scan:0,checked:fall?new WeakSet():null,turn:style[0]+rnd(.24)-.12,skid:0,steps,run,land,down:0,lean:0,sway:0,beat:0,
  heading:hit?(m.impact??m.a):Math.atan2(m.walkDY||0,m.walkDX||0),pace:Math.min(122,m.s*mobility(m))*(.8+rnd(.32)),
  riseAt:land+.38+rnd(.46),step:0}
 tripRig(m.trip)
 m.charge=0;m.charging=null
}
// A melee blow can knock an infected flat: it is thrown back away from the player, lies there a
// moment longer than a stumble and then gets up. Heavy infected and ones mid-leap are not affected.
function knockDown(m,a){
 if(m.h<=0||m.heavy||m.trip||m.k===2||m.rise>0||m.climb||m.flight>0||m.hidden)return false
 let style=tripStyles[Math.floor(rnd(tripStyles.length))],pitch=style[5]*(.8+rnd(.2)),run=.08,land=run+pitch
 m.trip={t:0,fall:true,side:rnd(1)<.5?-1:1,style,cause:'melee',depth:0,pitch,scan:0,checked:new WeakSet(),turn:style[0]*.5,skid:0,steps:1,run,land,down:0,lean:0,sway:0,beat:0,
  heading:a,pace:150,riseAt:land+1.1+rnd(.6),step:0,hit:true}
 tripRig(m.trip)
 m.charge=0;m.charging=null;m.pounce=null;m.shove=0
 return true
}
function tripTick(m,dt){
 let f=m.trip
 f.t+=dt
 let smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
 let run=Math.min(1,f.t/f.run),drop=smooth((f.t-f.run)/f.pitch),up=smooth((f.t-f.riseAt)/standSeconds)
 f.beat=(.76*run+.24*run*run)*f.steps*pi
 f.down=f.fall?drop*(1-up):0
 f.lean=smooth(f.t/.12)*(1-(f.fall?up:drop))
 f.sway=f.side*Math.sin(f.beat)*f.lean
 let impact=Math.max(0,f.t-f.land)
 f.rebound=f.landed?Math.sin(impact*26)*Math.exp(-impact*10):0
 m.a=f.heading+f.sway*.21+f.side*(f.down*f.turn+.14*f.rebound)
 moveTripRig(f,dt)
 let dx=Math.cos(f.heading+f.sway*.21),dy=Math.sin(f.heading+f.sway*.21)
 if(f.t<f.land){
  let pace=f.pace*(1-drop*.65)*(.85+.3*Math.abs(Math.sin(f.beat)))
  let q={x:m.x+dx*pace*dt,y:m.y+dy*pace*dt}
  if(!blocked(q.x,q.y,10)&&clearRoute(m,q)&&!touchesPlayer(m,q.x,q.y)){m.x=q.x;m.y=q.y}
  if(run*f.steps>=f.step+.45){f.step++;playFX('step',.22,m,1.08+rnd(.3))}
 }
 if(f.fall&&!f.landed){
  // Only the forward sweep can connect, once, before the body lands.
  let x=p.x-m.x,y=p.y-m.y
  if(!f.hit&&drop>.25&&x*dx+y*dy>0&&Math.abs(x*dy-y*dx)<16&&
     dist(m,p)<22+drop*13&&line(m,p)&&clearRoute(m,p)){
   f.hit=true;damageFromZombie(m,.65)
  }
  if(f.t>=f.land){
   f.skid=f.style[4]*(.7+rnd(.6))
   for(let b of f.limbs){
    b.vx+=(rnd(120)-32);b.vy+=f.side*(rnd(180)-90)
    b.ux-=rnd(48);b.uy+=rnd(120)-60
   }
   f.landed=true;playFX('tumble',.62,m,.86+rnd(.25))
   if(dist(m,p)<480)burst(m.x,m.y,'#948779',5)
  }
 }
 if(f.fall){
  if(f.skid>1){
   let q={x:m.x+dx*f.skid*dt,y:m.y+dy*f.skid*dt}
   if(blocked(q.x,q.y,10)||!clearRoute(m,q)||touchesPlayer(m,q.x,q.y))f.skid=0
   else{m.x=q.x;m.y=q.y;f.skid*=Math.exp(-dt*8)}
  }
  tripFollowers(m,f)
 }
 if(f.fall?up>=1:drop>=1){
  if(f.fall){m.standingUntil=time+.3;m.startled=Math.max(m.startled||0,m.standingUntil)}
  m.trip=null;m.steadyUntil=time+4+rnd(2.5);m.rethink=0;m.goal=null
  m.recovery=Math.max(m.recovery,.22)
 }else if(f.fall&&f.landed&&up>0&&!f.rising){
  f.rising=true;playFX('drag',.19,m,1.35)
 }
}

const bodyScales=[1,.94,.89,1.12]
function pose(m,t){
 let r=design(m),k=m.k,scale=r.size*bodyScales[k]*(m.wind>0?.81:1)*(m.pounce&&m.pounce.t<m.pounce.delay?1-.19*Math.sin(pi*m.pounce.t/m.pounce.delay):1)
 let cycle=stepPhase(m,t,r),g=gaits[r.gait]
 // Fast displacement followed by a smaller counter-swing, shared with hit testing.
 const phase=m.stagger>0?clamp(m.stagger/(m.hitDuration||.16),0,1):0
 const offset=phase*(m.hitDuration||.16)*(m.recoilScale||37)*Math.cos((1-phase)*3.8)
 const buckle=m.clippedLeg?Math.sin(pi*clamp((t-m.collapseAt)/.38,0,1)):0
 const twist=m.clippedLeg?(m.lost&4?-1:1)*buckle*.48+Math.sin(cycle)*.15:0
 const drag=m.clippedLeg?-4*buckle-1.5*Math.cos(cycle*2):0
 return {x:Math.round(m.x+Math.cos(m.impact||0)*offset),y:Math.round(m.y+Math.sin(m.impact||0)*offset-(m.lift||0)),angle:(m.a||0)+twist+(m.trip?.sway||0)*.19+Math.sin(cycle)*g[2]+g[4]*r.lead+Math.sin(cycle*.43)*.055+offset*.062*(m.hitSide??r.lead),cycle,scale,bob:drag+2*(m.trip?.rebound||0)+3*(m.trip?.lean||0)+2*(m.trip?.down||0)+Math.sin(cycle*2)*.8+Math.cos(cycle)*g[1]*4}
}
function hitZone(m,b){
 if(m.dummy)return Math.hypot(b.x-m.x,b.y-m.y)<=16?'torso':null
 if(m.rise>.64)return null
 let q=pose(m,time),dx=b.x-q.x,dy=b.y-q.y,cs=Math.cos(q.angle),sn=Math.sin(q.angle)
 let x=(dx*cs+dy*sn)/q.scale-q.bob,y=(dy*cs-dx*sn)/(q.scale*(m.k===2?.79:1))
 if(m.riot&&!m.trip){
  if(m.shield&&riotFront(m,b)&&Math.abs(y)<=16&&x>=11-y*y/64&&x<=21-y*y/64)return 'shield'
  if(x< -8&&x>=-17&&Math.abs(Math.abs(y)-6)<3.5)return 'legs'
 }
 if(m.sleeping&&x< -6&&x> -31&&Math.abs(y)<10)return 'torso'
 if((m.k===0||m.k===1)&&!m.group&&!m.riot&&!m.stalker&&!m.heavy&&!m.screamer&&!m.bomber&&!m.trip&&!m.sleeping&&
    x< -9&&x>=-16&&Math.abs(Math.abs(y)-5)<4)return 'legs'
 if((x-1-8*(m.trip?.down||0))**2/28+y*y/20<=1)return 'head'
 if(m.trip?.down>.4&&x<3&&x> -30*m.trip.down&&Math.abs(y)<9)return 'torso'
 y/=m.look.build
 let arm=y<0?1:2
 if(Math.abs(y)>6.45&&Math.abs(y)<14.6&&x>-7&&x<6.5&&!(m.lost&arm))return arm
 if((x+2)**2/104+y*y/75<=1){if(x>=4&&Math.abs(y)<4.5&&b.v*cs+b.u*sn<0)return null;return 'torso'}
 
 if(m.k===2&&x<-6&&x>-22&&Math.abs(y)<11)return 'torso'
 return null
}
function directHit(m,b,zone){
 if(b.i===11)b.blastBudget??={remaining:3}
 if(lab.f3&&!m.dummy)m.h=.001
 let dmg=(1+(b.vol?.last||0))*power(b.i)*(b.vol?.collector?1.3:1)*(b.vol?.pulse?1.4:1)*(b.i===4?.35:1)*(p.h<p.max*.35?1+.25*(p.ranks['Last stand']||0):1)
 if(zone==='head'&&p.deadeyeUntil>time&&!m.dummy){
  dmg*=1+.25*p.ranks['Dead reckoning'];p.deadeyeUntil=0
 }
 // Shotguns: each pellet loses punch with range, but pellets that land together on one
 // target hit far harder. Point blank with the whole pattern is devastating.
 if(shotguns.includes(b.i)&&b.ox!=null){
  let d=Math.hypot(m.x-b.ox,m.y-b.oy),t=clamp((d-90)/290,0,1),fall=.2+.8*(1-t)*(1-t)
  let n=(b.vol?.hits.get(m)||0)+1;b.vol?.hits.set(m,n)
  dmg*=2*fall*(1+Math.min(.9,(n-1)*.15))
 }
 if(m.heavy){
 let back=b.v*Math.cos(m.a)+b.u*Math.sin(m.a)>0
 if(m.stunned>time)dmg*=1.75
 else if(back)dmg*=1.35
 else if(zone!=='head')dmg*=.72
 }
 b.hitPart=zone;b.legBit=0
 if(m.riot){
  if(zone==='shield')return shieldHit(m,b,dmg)
  if(zone==='legs'){m.chill=.5;m.slow=1.6;dmg*=1.25;zone='torso'}
  else if(riotFront(m,b)){dmg*=.65;if(zone!=='head')b.hitPart='armor'}
  else if(b.v*Math.cos(m.a)+b.u*Math.sin(m.a)>0)dmg*=1.35
 }
 if(zone==='legs'){
  const side=(b.y-m.y)*Math.cos(m.a)-(b.x-m.x)*Math.sin(m.a)
  dmg*=.48
  b.legBit=side<0?4:8
  if(m.h>dmg&&!m.dummy){
   const tier=goreClass(b,m)
   m.limpSide=side<0?-1:1
   m.legTrauma=(m.legTrauma||0)+[.38,.56,.82,1][tier]
   if(m.legTrauma>=1)loseLeg(m,b.legBit)
  }
  zone='torso'
 }
 b.zone=zone;b.force=dmg
 if(zone==='head')dmg*=2
 else if(zone!=='torso'){
 dmg*=.5
 let gTier=goreClass(b,m),armTear=[.018,.065,.27,.48][gTier]
 const rolled=b.vol&&(b.vol.armRolls??=new Set())
 const eligible=!rolled?.has(m)&&limbCount(m.lost)<(gTier>=2?2:1)
 rolled?.add(m)
 if(eligible&&rnd(1)<(m.heavy?.12:1)*armTear*((m.wounded&zone)?1.35:1)){
 m.lost|=zone
 let q=pose(m,time),dir=q.angle+(zone===1?-1:1)*pi/2
 let x=q.x+Math.cos(dir)*10,y=q.y+Math.sin(dir)*10
 piece(x,y,dir+(rnd(2)-1)*.35,110+rnd(45),'arm',design(m).shirt,38,design(m),m.lift)
 if(gTier>=2)piece(x,y,dir+(rnd(2)-1)*.7,80+rnd(75),rnd(1)<.5?'bone':'gib','#780f1c',28,design(m),m.lift)
 for(let k=0;k<(gTier>=2?7:4);k++)piece(x,y,dir+(rnd(2)-1)*.9,60+rnd(120),'blood',['#700c18','#961422','#480812'][k%3],1.1,design(m),m.lift)
 if(gTier>=1)castWallSpatter(x,y,dir,gTier>=2?95:55,gTier>=2?1.2:0)
 burst(x,y,'#8c1424',gTier>=2?12:6);playFX('flesh',.52,m,.8);if(gTier>=2)playFX('crunch',.32,m,1.1)
 }
 m.wounded|=zone
 }
 hurt(m,dmg*backHit(m,b.ox??p.x,b.oy??p.y,3),false,b)
 const closeShot=shotguns.includes(b.i)&&goreClass(b,m)===3
 if((signature(b.i)?.base===7||closeShot||frameGun(b.i)===8)&&m.h>0&&!m.heavy&&!m.dummy&&!m.trip&&!m.climb){
  const speed=Math.hypot(b.v,b.u)||1
  m.shove=Math.max(m.shove||0,closeShot?.174:frameGun(b.i)===8?.142:.105);m.px=b.v/speed;m.py=b.u/speed
 }
 if(!m.dummy)startTrip(m,true)
}
// Only bit 2 of the padded collision map represents movable cover.
function coverLeap(m,target){
 if(!target||dist(m,target)<38||dist(m,target)>310)return false
 let base=Math.atan2(target.y-m.y,target.x-m.x),bias=rnd(.18)-.09
 for(let offset of [bias,0,.23,-.23]){
  let angle=base+offset,u=Math.cos(angle),v=Math.sin(angle),crossed=false
  for(let r=2;r<=182;r+=2){
   let q={x:m.x+r*u,y:m.y+r*v},bits=blocked(q.x,q.y,10)
   if(bits&&bits!==2)break
   if(bits===2){crossed=true;continue}
   if(!crossed||r<42||dist(q,p)<28)continue
   let along=clamp((p.x-m.x)*u+(p.y-m.y)*v,0,r)
   if(Math.hypot(p.x-m.x-along*u,p.y-m.y-along*v)<contactSize[3]+2)break
   if(!line(m,q,10,29)||!clearRoute(m,q))break
   if(blocked(q.x-u*5,q.y-v*5,10)||blocked(q.x+u*4,q.y+v*4,10))continue
   m.overCover=true;m.wind=.46;m.lock=m.a=angle;m.range=r
   m.safeJump={x:m.x,y:m.y}
   playFX('voice31',.55,m,1.19);return true
  }
 }
 return false
}
function leap(m,d,dt){
 m.cool=(m.cool||0)-dt
 if(m.wind>0){
 m.wind-=dt
 if(m.wind<=0){m.flight=m.airTime=.39/mobility(m);m.wind=0}
 return true
 }
 if(m.flight>0){
 let s=Math.min(dt,m.flight)*m.range/m.airTime,x=m.x+Math.cos(m.lock)*s,y=m.y+Math.sin(m.lock)*s
 m.flight=Math.max(0,m.flight-dt)
 let obstacle=blocked(x,y,10)
 if((obstacle&&!(m.overCover&&obstacle===2))||touchesPlayer(m,x,y)||!clearRoute(m,{x,y}))m.flight=0
 else{m.x=x;m.y=y;if(m.overCover&&!obstacle)m.safeJump={x,y}}
 m.lift=(m.overCover?36:24)*Math.sin(pi*m.flight/m.airTime)
 if(!obstacle&&dist(p,m)<19){m.flight=0;m.lift=0}
 if(!m.flight){if(m.overCover&&blocked(m.x,m.y,10))Object.assign(m,m.safeJump)
 m.safeJump=null;m.overCover=false;m.cool=3.3;m.rethink=0;playFX('step',.52,m,.74);burst(m.x,m.y,'#837d76',5)}
 return true
 }
 let target=m.tracking?p:m.party?.target
 if(m.cool<=0&&time>=(m.testCover||0)){
  m.testCover=time+.25
  if(target&&!line(m,target)&&coverLeap(m,target))return true
 }
 if(m.tracking&&d>74&&d<191&&m.cool<=0&&line(m,p)&&clearRoute(m,p)){
 m.overCover=false;m.wind=.46;m.lock=m.a=Math.atan2(p.y-m.y,p.x-m.x)+(rnd(2)-1)*.63;m.range=d*(.67+rnd(.66))
 playFX('voice31',.55,m,1.19);return true
 }
 return false
}
// Doors never move: bucket them once so route checks only look at nearby openings.
let doorGrid=null,indexedDoorCount=-1,indexedDoorMap=null,shotDoorPad=60
const doorBuckets=new Map(),doorOrder=new Map()
function doorsNear(x0,y0,x1,y1,projectile=false){
 // Cache only spatial membership. A door's lock, health and open state stay live.
 // A casing or dropped magazine can query routes in the safehouse before
 // deployment builds the raid geometry. Never reuse those empty buckets.
 if(!doorGrid||indexedDoorCount!==doors.length||indexedDoorMap!==mapName){
  indexedDoorCount=doors.length;indexedDoorMap=mapName
  shotDoorPad=60;doorGrid=new Map();doorBuckets.clear();doorOrder.clear()
  for(const g of doors){
   const k=Math.floor(g.x/128)*4096+Math.floor(g.y/128)
   shotDoorPad=Math.max(shotDoorPad,(g.span||48)+12)
   doorOrder.set(g,doorOrder.size)
   if(!doorGrid.has(k))doorGrid.set(k,[])
   doorGrid.get(k).push(g)
  }
 }
 if(x1-x0>900||y1-y0>900)return doors
 const pad=projectile?shotDoorPad:60
 const l=Math.floor((x0-pad)/128),r=Math.floor((x1+pad)/128)
 const t=Math.floor((y0-pad)/128),b=Math.floor((y1+pad)/128)
 if(r-l>=16||b-t>=16)return doors
 const key=((l*4096+t)*16+r-l)*16+b-t
 const cached=doorBuckets.get(key)
 if(cached)return cached
 const out=[]
 for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
  const list=doorGrid.get(i*4096+j)
  if(list)for(const g of list)out.push(g)
 }
 if(out.length>1)out.sort((a,b)=>doorOrder.get(a)-doorOrder.get(b))
 if(doorBuckets.size>=4096)doorBuckets.clear()
 doorBuckets.set(key,out)
 return out
}
// Axis-aligned doors dominate movement checks. Avoid temporary coordinate
// arrays and keep the original interpolation for diagonal gates.
function crossesLeaf(a,b,g,pad){
 const x=g.angled?gateLocal(g,a.x,a.y)[0]:g.v?a.x-g.x:a.y-g.y
 const y=g.angled?gateLocal(g,b.x,b.y)[0]:g.v?b.x-g.x:b.y-g.y
 if(x*y>0||x===y)return false
 const t=x/(x-y),cx=a.x+t*(b.x-a.x),cy=a.y+t*(b.y-a.y)
 const offset=g.angled?gateLocal(g,cx,cy)[1]:g.v?cy-g.y:cx-g.x
 return Math.abs(offset)<(g.span||48)+pad
}
function clearRoute(a,b,ignore=null){
 for(let g of doorsNear(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y)))if(g!==ignore&&(g.h||g.window)){
 if(crossesLeaf(a,b,g,2))return false
 }
 return true
}
function cellClear(a,b){
 for(let g of doorsNear(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y)))if(g.cell&&g.h>0){
 if(crossesLeaf(a,b,g,4))return false
 }
 return true
}
function onLockedCell(q){
 for(let g of doorsNear(q.x-14,q.y-14,q.x+14,q.y+14))if(g.cell&&g.h>0&&overlapsGate(g,q.x,q.y))return true
 return false
}
// Test spawn positions against the final collision map, including vending machines.

// Shots and melee from behind (more than 120° off where the infected is facing) do 6× damage.
// Hits from behind: melee does 6x damage, bullets 3x.
function backHit(m,x,y,mult=6){
 let dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy)||1
 if((Math.cos(m.a||0)*dx+Math.sin(m.a||0)*dy)/d>-.5)return 1
 burst(m.x,m.y,'#ffd36a',6);markStrike('back')
 // Hit from behind: it freezes for a moment before turning around (at most once every 3 s).
 if(time>=(m.nextStartle??-9)){m.startled=time+.6+rnd(.35);m.nextStartle=time+3}
 return mult
}
