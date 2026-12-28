// Resolve the loss once. Only the aftermath advances, never raid rewards or input.
function beginFall(source){
 const a=source?Math.atan2(p.y-source.y,p.x-source.x):aimAngle()+pi
 const angle=aimAngle(),side=Math.sin(a-angle)<0?-1:1
 let x=p.x,y=p.y
 for(let j=2;j<=16;j+=2){
  const q={x:p.x+Math.cos(a)*j,y:p.y+Math.sin(a)*j}
  if(blocked(q.x,q.y,10)||!clearRoute(p,q))break
  x=q.x;y=q.y
 }
 p.fallen={x,y,angle,side,start:time,clock:clock(),zoom:p.zoom,nextBite:time+.85}
 p.h=0;p.peekX=p.peekY=p.lift=p.flare=p.hit=0;p.vaulting=null
 p.burst=null;p.attack=null;p.treatment=null;p.aimItem=false
 shots.length=0;fx.length=0;combatCue.pause=0
 const nearby=[]
 for(const m of z){
  stopBashing(m)
  if(m.h<=0||m.dummy||m.sleeping||m.hidden||m.climb||m.held||m.flight>0||dist(m,p)>380)continue
  m.charging=null;m.trip=null;m.feast=null;m.biting=0
  if(clearRoute(m,p.fallen)&&line(m,p.fallen,0))nearby.push(m)
 }
 // Reserve reachable positions around the victim once, nearest infected first.
 const spots=[]
 for(let j=0;j<6;j++){
  const angle=a+pi+j*pi/3,q={x:x+21*Math.cos(angle),y:y+21*Math.sin(angle)}
  if(!blocked(q.x,q.y,10)&&clearRoute(p.fallen,q)&&line(p.fallen,q,0))spots.push(q)
 }
 nearby.sort((u,v)=>dist(u,p.fallen)-dist(v,p.fallen))
 for(const m of nearby){
  let best=-1,range=Infinity
  for(let j=0;j<spots.length;j++){
   const d=dist(m,spots[j])
   if(d<range&&clearRoute(m,spots[j])&&line(m,spots[j],10)){best=j;range=d}
  }
  m.approachBody=best<0?p.fallen:spots.splice(best,1)[0]
 }
 screen('dying');runLost()
 playFX('cloth',.32,null,.76)
 playFX('metal_thud1',.24,null,.78,.35)
}
function aftermath(dt){
 const b=p.fallen
 time+=dt
 const age=time-b.start
 p.zoom=b.zoom*(1-.22*Math.min(1,age/3))
 lookX*=Math.exp(-dt*4);lookY*=Math.exp(-dt*4)
 shake*=Math.exp(-dt*8);cameraX*=Math.exp(-dt*9);cameraY*=Math.exp(-dt*9)
 feedbackTick(dt);weatherTick(dt)
 for(const f of blasts)f.age+=dt
 if(!b.down&&age>.55){
  b.down=true;stain(b.x,b.y,b.angle,13,7,true)
  playFX('boxingpunch3',.38,null,.7)
 }
 for(const m of z){
  m.flash-=dt;m.stagger=Math.max(0,(m.stagger||0)-dt)
  if(!m.approachBody)continue
  m.rise=Math.max(0,(m.rise||0)-dt)
  const target=m.approachBody,d=dist(m,target),waiting=target===b
  const stop=waiting?40:1,walking=d>stop+1
  const face=walking?target:b,a=Math.atan2(face.y-m.y,face.x-m.x)
  turnToward(m,a,dt,9)
  if(walking){
   const step=Math.min(d-stop,dt*Math.min(88,m.s||60))
   const x=m.x+step*Math.cos(a),y=m.y+step*Math.sin(a)
   if(!blocked(x,y,10)&&clearRoute(m,{x,y})){
    m.x=x;m.y=y;m.stepTime=(m.stepTime??time)+step/70
   }
   m.feast=null
  }else if(!waiting&&b.down){
   m.feast=b;m.biting=time+.15;m.charging=null
   if(time>=b.nextBite){
    b.nextBite=time+.31+rnd(.23)
    playFX('flesh',.24,m,.68+rnd(.23))
    const x=m.x+Math.cos(a)*10,y=m.y+Math.sin(a)*10
    stain(x,y,a,3,13)
    for(let j=0;j<3;j++)mote(x,y,a+rnd(2)-1,35+rnd(55),1.1,.19,5)
   }
  }
 }
 separateInfected()
 if(age>=3.6)showOverrun()
}
function drawFallen(){
 const b=p.fallen,h=playerOutfit(),f=clamp((time-b.start)/.64,0,1)
 const t=f*f*(3-2*f),bend=Math.sin(pi*f),s=b.side
 const x=p.x+(b.x-p.x)*t,y=p.y+(b.y-p.y)*t
 const a=b.angle+s*(.86*t+.23*bend)
 oval(x,y+3,15+12*t,13,'#03070b88',a)
 rot(x,y,a,()=>{
  c.imageSmoothingEnabled=false
  function limb(x,y,u,v,color,w){
   stroke(x,y,u,v,w+2,'#0e1419');stroke(x,y,u,v,w,color)
   stroke(x,y-1,u,v-1,1,'#ffffff22')
  }
  for(const side of [-1,1]){
   const knee=-7-9*t+7*bend,ky=side*(5+4*t)+4*s*bend
   const foot=knee-6-6*t,fy=ky+side*4*t+s*6*t
   limb(-5,side*4,knee,ky,h.pants,6);limb(knee,ky,foot,fy,h.crease,5)
   rot(foot,fy,pi+side*.6*t,()=>c.drawImage(heroShoeSprite(side),-7,-4))
   const ex=5-8*t+side*7*t,ey=side*(10+7*t)
   const hx=16-14*t+side*12*t,hy=side*(5+16*t)+bend*4
   limb(0,side*8,ex,ey,h.jacket,6);limb(ex,ey,hx,hy,h.sleeve,5)
   c.drawImage(heroHandSprite(h),hx-4,hy-4)
  }
  rot(15+8*t,-5-13*t,-s*1.2*t,()=>heldGunArt(p.gun,gunLength(p.gun),gunTrim(p.gun)))
  c.translate(0,-bend*4);c.scale(1+.25*t,1-.2*bend)
  c.drawImage(heroPelvisSprite(h),-12,-9)
  c.drawImage(heroTorsoSprite(h),-9,-14,18,28)
  if(p.kit?.vest)vestArt(p.kit.vest)
  const id=currentPack(),size=12+packSpecs[id][2]
  rot(-7,0,-pi/2,()=>c.drawImage(fieldSprite(id),-size,-8,size*2,16))
  c.translate(1+10*t,s*2*t);c.rotate(s*.72*t)
  if(p.kit?.helmet)helmetArt(p.kit.helmet)
  else c.drawImage(heroHeadSprite(h),-9,-8)
 })
}
