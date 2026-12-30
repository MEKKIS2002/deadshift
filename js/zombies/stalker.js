function makeStalker(m){
 Object.assign(m,{stalker:true,lastAttack:time,s:84,sx:0,sy:0,stepTime:0,turnAfter:0,peek:0,restUntil:0,nextPause:time+3+rnd(3),shade:0,damage:24,flank:false,orbit:rnd(1)<.5?-1:1,ring:245,retreat:0,rage:0,study:0,plan:0})
 Object.assign(design(m),{build:.64,shirt:'#393643',skin:'#b9c0b4',pants:'#262937',hat:0,pace:1.12,gait:2})
}
// Anything standing in the visible torch cone, out to where the light fades.
function torchOn(m){
 if(has('nv')||nvVision()||p?.torchOff)return false
 let {u,d}=beamSpace(m),lamp=has('lamp')
 let reach=356*view()*(lamp?1.3:1)*(1-.68*lampDown())
 return d<reach&&u>d*(lamp?.9:.92)&&clearSight(m)
}
function inBeam(m,see=false){
 if((has('nv')||nvVision()||p?.torchOff)&&!see)return false
 let {u,d}=beamSpace(m)
 return d<(has('lamp')?397:305)*view()*(1-.68*lampDown())&&u>d*(has('lamp')?.874:.946)&&clearSight(m)
}
function ambientAt(q){
 for(let f of movers)if(f.on&&dist(q,f)<159&&line(q,f,0,eyeLevel))return 1-dist(q,f)/175
 if(unlit.some(b=>q.x>b.x&&q.x<b.x+b.w&&q.y>b.y&&q.y<b.y+b.h))return 0
 let sh=shelter(q),n=sh&&!(typeof eastGridOut!=='undefined'&&eastGridOut&&eastPowered({x:q.x,bank:sh.name==='Blackwater Savings'}))?.55:0
 for(let l of lights){
 let d=dist(q,l)
 if(d<l.radius&&line(q,l,0,eyeLevel))n+=current(l)*(1-d/l.radius)
 }
 for(let b of cars)if(b.on){
 let t=localPoint(frameOf(b),q.x,q.y),u=b.v?t.y:t.x,v=b.v?t.x:t.y
 if(u>51&&u<224&&Math.abs(v)<11+.25*u&&line(nose(b,53),q,0,eyeLevel))n+=1-u/264
 }
 return n
}
function stalkCover(m){
 if(ambientAt(p)<.48)return true
 for(let j=0;j<16;j++){
 let a=j*pi/8
 for(let r of [62,118,175]){
 let q={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r}
 if(!blocked(q.x,q.y,10)&&line(p,q)&&clearRoute(p,q)&&ambientAt(q)<.26)return true
 }
 }
 return false
}
function flee(m,spotted=false){
 m.retreat=1.7+rnd(.55);m.ring=236+rnd(42);m.pounce=null
 if(!spotted)m.rage=0
 m.lift=m.plan=m.peek=m.restUntil=0;m.furious=false;m.orbit*=-1
 m.hunt=null;m.goal=null;m.nextPause=time+4+rnd(4)
}
function turnToward(m,a,dt,rate){
 let delta=a-m.a
 m.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-rate*dt))
}
// Use a continuous velocity for stalking. Short substeps also keep a rush on its side of a closed door.
function glide(m,target,speed,dt,rate){
 let len=dist(m,target)||.01,f=Math.min(speed,len/dt)*mobility(m)*(m.slow>0?m.chill:1)/len
 let ease=1-Math.exp(-dt*rate)
 m.sx+=((target.x-m.x)*f-m.sx)*ease
 m.sy+=((target.y-m.y)*f-m.sy)*ease
 let n=Math.max(1,Math.ceil(Math.hypot(m.sx,m.sy)*dt/3)),walk=0
 for(let j=0;j<n;j++){
 let x=m.x+m.sx*dt/n,y=m.y+m.sy*dt/n
 function clear(x,y){return !blocked(x,y,10)&&!touchesPlayer(m,x,y)&&clearRoute(m,{x,y})}
 if(!clear(x,y)){
 m.plan=0
 if(clear(x,m.y)){y=m.y;m.sy=0}
 else if(clear(m.x,y)){x=m.x;m.sx=0}
 else {m.sx=m.sy=0;break}
 }
 walk+=Math.hypot(x-m.x,y-m.y);m.x=x;m.y=y
 }
 if(walk>.01)turnToward(m,Math.atan2(m.sy,m.sx),dt,rate)
 m.stepTime+=walk/85
}
function stalkAttack(m,kind){
 m.previous=kind
 m.pounce={kind,t:0,delay:kind==='hook'?.29:kind==='rush'?.48:.23,side:m.orbit}
 m.sx=m.sy=0
 playFX(kind==='hook'?'claws':kind==='rush'?'inhale':'hinge',.43,m,kind==='leap'?1.67:1.16)
}
function ambush(m,d,dt,open,seen){
 let q=m.pounce
 q.t+=dt
 if(!open||seen&&!q.blind&&q.t<q.delay){flee(m,true);return}
 let a=Math.atan2(p.y-m.y,p.x-m.x)
 if(q.t<q.delay){
 turnToward(m,a,dt,12)
 return
 }
 if(!q.goal){
 let lead=q.kind==='rush'&&p.walking?Math.min(d*.33,42):0
 q.goal={x:p.x+lead*Math.cos(p.heading),y:p.y+lead*Math.sin(p.heading)}
 q.start={x:m.x,y:m.y}
 q.length=dist(m,q.goal)
 q.arc=Math.min(52,q.length*.41)*q.side
 q.nx=-Math.sin(a);q.ny=Math.cos(a)
 playFX('drag',.37,m,1.8)
 }
 let age=q.t-q.delay,hook=q.kind!=='leap',jump=q.kind==='leap'
 let speed=hook?335:jump?440:520
 let duration=(q.length+1)/speed*(hook?1.28:1)
 let u=clamp(age/duration,0,1)
 m.lift=jump?16*Math.sin(pi*u):0
 if(d<(hook?36:30)){
 strikePlayer(m,dt)
 if(m.strike===time){flee(m);return}
 }else if(hook){
 let t=Math.min(1,u+.19),arc=4*t*(1-t)*q.arc
 glide(m,{x:q.start.x+(q.goal.x-q.start.x)*t+q.nx*arc,y:q.start.y+(q.goal.y-q.start.y)*t+q.ny*arc},speed,dt,32)
 }else glide(m,q.goal,speed,dt,36)
 if(age>duration+.25)flee(m)
}
function stalk(m,d,dt){
 // Include the rest of the wave so a lull between batches cannot trigger the final rush.
 let remaining=p.waveRemaining
 let pressure=remaining<=2?3:remaining<=5?2:remaining<=10?1:0
 let patience=[60,16,6,1.5][pressure]
 let wantS=84+pressure*23
 m.s+=(wantS-m.s)*Math.min(1,dt*.25)
 if(pressure){
 m.ring=Math.min(m.ring,216-42*pressure)
 m.peek=m.restUntil=0
 m.retreat=Math.min(m.retreat,1.45-.39*pressure)
 }
 let a=Math.atan2(m.y-p.y,m.x-p.x),aim=aimAngle()
 let front=Math.cos(a-aim),onScreen=Math.abs(m.x-p.x)<(480+Math.abs(lookX)+12)*view()&&Math.abs(m.y-p.y)<(270+Math.abs(lookY)+12)*view()
 let seen=onScreen&&front>.79&&clearSight(m),open=line(m,p)&&clearRoute(m,p)
 if((m.study-=dt)<=0){
 m.study=.33;m.cover=stalkCover(m);m.light=clamp(ambientAt(m),0,1)
 }
 m.shade+=(m.light-m.shade)*(1-Math.exp(-dt*5))
 m.rage=m.cover?0:m.rage+dt
 if(!m.furious&&(m.rage>=9-2*pressure||time-m.lastAttack>=patience)){
 m.furious=true;m.peek=m.restUntil=m.retreat=m.lift=0;m.pounce=null
 playFX('voice31',.72,m,.71)
 }
 if(m.furious){
 if(!open)return false
 if(d<29){strikePlayer(m,dt);if(m.strike===time)flee(m)}
else {let r=m.orbit*Math.min(88,d*.39);glide(m,{x:p.x-Math.sin(a)*r,y:p.y+Math.cos(a)*r},255+pressure*12,dt,17)}
 return true
 }
 if(m.pounce){ambush(m,d,dt,open,seen);return true}
 if(seen&&!m.retreat)flee(m,true)
 if(m.retreat>0){
 m.retreat=Math.max(0,m.retreat-dt)
 if(!onScreen||!seen&&d>325){m.retreat=0;m.plan=0;m.sx*=.28;m.sy*=.28}
 if(seen&&!m.retreat)m.retreat=.6
 }else{
 if(Math.max(m.peek,m.restUntil)>time&&d<365&&stalkWall(m)){
 turnToward(m,a+pi,dt,5);m.sx=m.sy=0;return true
 }
 m.ring=Math.max(50,m.ring-dt*(19+pressure*24))
 if(open&&m.recovery<=0&&d<156&&m.ring<124){
 if(!m.intent){
 let choices=['hook','leap','rush'].filter(k=>k!==m.previous)
 m.intent=choices[Math.floor(rnd(choices.length))]
 }
 if(d<({hook:106,leap:114,rush:156})[m.intent]){
 stalkAttack(m,m.intent);m.intent=null;return true
 }
 }
 if(!pressure&&time>m.nextPause&&d<265&&d>110&&m.shade<.4&&stalkWall(m)){
 m.nextPause=time+5+rnd(5);m.restUntil=time+.52+rnd(.86);m.plan=0
 if(rnd(1)<.55)m.orbit*=-1
 playFX('inhale',.25,m,.72);return true
 }
 }
 if(!open&&!m.retreat&&(pressure>=2||d>370||m.navigate>time)){
 m.sx=m.sy=0;m.plan=0;return false
 }
 if(!m.retreat&&front>.03&&Math.sin(a-aim)*m.orbit<0&&time>m.turnAfter){
 m.orbit*=-1;m.plan=0;m.turnAfter=time+.9
 }
 if((m.plan-=dt)<=0||!m.hunt||dist(m,m.hunt)<9){
 m.plan=m.retreat?.24:.36;m.hunt=null
 let best=-Infinity
 // Prefer the tangent of a tightening spiral, sampling nearby alternatives for shadows and cover.
 let inward=clamp((d-m.ring)/70,-.42,1.03)
 let desired=a+m.orbit*(m.retreat?.57:pi/2+inward)
 for(let i=0;i<24;i++){
 let b=desired+Math.ceil(i/2)*(i%2?1:-1)*pi/12,u=Math.cos(b),v=Math.sin(b)
 let len=m.retreat?96:clamp(d*.36,30,64)
 let q={x:m.x+len*u,y:m.y+len*v}
 if(blocked(q.x,q.y,10)||!line(m,q)||!clearRoute(m,q))continue
 let toward=Math.cos(Math.atan2(q.y-p.y,q.x-p.x)-aim)
 if(!m.retreat&&toward>.64&&toward>front)continue
 let continuity=(m.sx*u+m.sy*v)/Math.max(1,Math.hypot(m.sx,m.sy))
 let score=66*Math.cos(b-desired)+continuity*18+(clearSight(q)?0:m.retreat?46:11)
 score-=Math.max(0,toward)*(m.retreat?65:112)+ambientAt(q)*40
 if(score>best){best=score;m.hunt=q}
 }
 if(!pressure&&!m.retreat&&!clearSight(m)&&stalkWall(m)&&d<320&&time>(m.peekAgain||0)){
 for(let side of [-10,10])if(clearSight({x:m.x-side*Math.sin(a),y:m.y+side*Math.cos(a)})){
 m.peek=time+.7+rnd(1.15);m.peekAgain=time+7;m.plan=0;return true
 }
 }
 if(!open&&!m.retreat){
 m.stuck=m.lastD!=null&&d>m.lastD-6?(m.stuck||0)+.36:0;m.lastD=d
 if(m.stuck>1){m.navigate=time+2;m.stuck=0;m.goal=null}
 }
 }
 if(!m.hunt){
 if(!open)return false
 if(!m.retreat)m.ring=65
 turnToward(m,a+pi,dt,6);return true
 }
 let pace=m.retreat?252:clamp(53+(d-105)*.19,48,90)+pressure*35
 glide(m,m.hunt,pace,dt,m.retreat?11:5.7)
 return true
}

function stalkerArt(m,t){
 let beam=inBeam(m,true)
 let still=(m.peek>time||m.restUntil>time)&&stalkWall(m)
 let alpha=(still?.105:.19)+m.shade*.36
 c.save();c.globalAlpha=beam||m.flash>0?1:m.furious?.86:m.pounce?.62:alpha
if(m.hidden&&stalkWall(m))c.globalAlpha=.032
 actor(m,false,t)
 if(beam||m.hidden||m.warning>time){c.globalAlpha=m.warning>time?1:m.hidden?.19:1
 let q=pose(m,t)
 rot(q.x,q.y,q.angle,()=>{
 c.translate(q.bob,0)
 for(let s of [-1,1]){
 glow(5,s*2.25,8,'#ff0000c9');oval(5,s*2.25,1.1,1.75,'#ff1522');dot(5.2,s*2.25,.66,'#ffe2c7')
 }
 })
 }
 c.restore()
}

function spawnOne(pack=false,alarm=false,kind,origin){
 flow()
 let q=origin||ingress(pack,alarm);if(!q)return null
 const forced=kind>=13&&kind<=15?kind-13:null
 if(forced!=null)kind=0
 let r=rnd(1),runChance=wavePlan.runners
 let k=kind!=null?kind:pack?0:alarm?1:r<runChance?1:wave>=4&&r<runChance+.022?3:r>.8?2:0
 if(mapName==="sunburn"&&kind===5)k=0
 let rare=mapName!=="sunburn"&&kind===5||kind==null&&!alarm&&!pack&&wave>=3&&rnd(1)<.04&&stalkerRoom()>0;if(rare)k=0
 let heavy=kind===6||kind==null&&!rare&&!pack&&!alarm&&q.street&&wave>=5&&rnd(1)<Math.min(.038,.018+(wave-5)*.001)&&z.filter(n=>n.heavy&&n.h>0).length<Math.min(3,1+Math.floor(wave/15))
 if(heavy)k=0
 // Screamers are half as common as Wreckers, and never more than two at once.
 let wail=kind===10||kind==null&&!rare&&!heavy&&!pack&&!alarm&&q.street&&wave>=4&&rnd(1)<Math.min(.019,.009+(wave-5)*.0005)&&z.filter(n=>n.screamer&&n.h>0).length<Math.min(2,1+Math.floor(wave/18))
 const riot=kind===8||kind==null&&!rare&&!heavy&&!wail&&!alarm&&!pack&&wave>=3&&rnd(1)<Math.min(.06,.03+(wave-3)*.002)&&z.filter(n=>n.riot&&n.h>0).length<3
 if(wail||riot)k=0
 let m={x:q.x,y:q.y,h:[52,19,39,63][k],k,s:speedFor(k),flash:0,slow:0}
 q.open=time;q.hold=0;m.rise=q.street?0:1;m.source=q;m.a=Math.atan2(p.y-q.y,p.x-q.x);m.infoAt=time+10;m.stray=rnd(1)<.03
 m.flank=!pack&&rnd(1)<.15;design(m);z.push(m);if(rare)makeStalker(m);if(heavy)makeWrecker(m);if(wail)makeScreamer(m)
 const roll=kind==null&&!pack&&!alarm&&!rare&&!heavy&&!wail&&!riot&&k===0?rnd(1):1
 const strain=forced??(roll<.015?1:roll<.095?2:null)
 if(strain!=null)makeStrain(m,strain)
 else if(riot)makeRiot(m)
 else if(mapName==='westbridge'&&!alarm&&!pack&&!rare&&!heavy&&!wail){
  if(kind!==11&&rnd(1)<.24&&typeof makeAirportSecurity==='function')makeAirportSecurity(m)
  else if((kind===11||(rnd(1)<.085&&z.filter(n=>n.bomber&&n.h>0).length<Math.min(3,1+Math.floor(wave/6))))&&typeof makeAirportBomber==='function')makeAirportBomber(m)
 }
 if(!alarm&&!pack)rollInstinct(m)
 if(!m.sleeping&&!m.blind)assignWindowRole(m)
 if(!q.street&&dist(p,q)<540)playFX('iron',.42,q,.66)
 return m
}
function stalkerRoom(){
 if(mapName==="sunburn")return 0
 let room=wave<12?3:5
 for(let m of z)if(m.stalker&&m.h>0)room--
 return room
}
function stalkerCompanions(leader){
 if(!leader||!leader.stalker||!leader.source.street)return 0
 let roll=rnd(1),extra=roll<.10?2:roll<.35?1:0
 let budget=hordeQueue.length?hordeQueue[0].after-(wavePlan.regular-left):left
 extra=Math.min(extra,budget-1,left-1,wavePlan.limit-activeWaveCount(),stalkerRoom())
 if(extra<=0)return 0
 let side=sideOf(leader.x-p.x,leader.y-p.y),added=0
 for(let i=1;i<=extra;i++){
 let flank=leader.orbit*(i===1?-1:1)
 // Search either side of the entry point, keeping the spawn on the same street.
 for(let j=0;j<16;j++){
 let a=leader.a+flank*pi/2+Math.ceil(j/2)*(j%2?1:-1)*pi/8
 let radius=54+(j%3)*15
 let q={x:Math.round(leader.x+radius*Math.cos(a)),y:Math.round(leader.y+radius*Math.sin(a)),street:true}
 let dx=q.x-p.x,dy=q.y-p.y
 if(sideOf(dx,dy)!==side||dist(p,q)<560||Math.abs(dx)<520*view()&&Math.abs(dy)<310*view()&&clearSight(q))continue
 if(blocked(q.x,q.y,10)||!line(leader,q)||!clearRoute(leader,q)||z.some(n=>dist(n,q)<36))continue
 let m=spawnOne(false,false,5,q)
 m.orbit=flank;m.ring=i===1?210:280
 m.nextPause=time+1.5+i*1.8+rnd(1)
 added++;break
 }
 }
 return added
}
