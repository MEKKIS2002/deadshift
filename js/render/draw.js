let _vignette=null
function drawVignette(){
 if(!_vignette){_vignette=c.createRadialGradient(480,270,186,480,270,538);_vignette.addColorStop(0,'transparent');_vignette.addColorStop(1,'#030912c9')}
 box(0,0,960,540,_vignette)
}
let canisterTile=null
function drawCanister(b){
 if(!canisterTile){
  let s=pixSheet(12,8)
  s.box(1,1,4,6,'#b98a38','#7a581f','#0c1014')
  s.box(5,1,3,6,'#4d5938','#323b23','#0c1014')
  s.box(8,2,3,4,'#e3b84c','#a88024','#0c1014')
  s.set(9,3,'#fff2a8')
  canisterTile=s.canvas()
 }
 rot(b.x,b.y,Math.atan2(b.u,b.v),()=>{
  c.save()
  c.globalCompositeOperation='lighter'
  glow(-6,0,7,'#ff963880')
  c.restore()
  let smooth=c.imageSmoothingEnabled
  c.imageSmoothingEnabled=false
  c.drawImage(canisterTile,-6,-4)
  c.imageSmoothingEnabled=smooth
 })
}
function drawInfected(t,title,spec){
 for(let m of z){
 if(!title&&(Math.abs(m.x-p.x)>525*view()||Math.abs(m.y-p.y)>327*view())){m.visible=false;continue}
 m.visible=spec?!(m.rise>.8):title?clearSight(m):!(m.rise>.8)&&(lit(m)&&glimpse(m)||tripodSees(m))
 if(m.roamer&&!m.visible&&!title&&dist(m,p)>68&&!glimpse(m))continue
 if(!title||m.visible){if(m.stalker&&!m.rise)stalkerArt(m,t);else emerging(m,t)}
 }
}
function draw(t){
 if(inBase())return drawBase(t)
 let spec=spectating(),realX=p.x,realY=p.y,peek=!spec&&Math.hypot(p.peekX||0,p.peekY||0)>.5
 if(peek){p.x+=p.peekX;p.y+=p.peekY}
 if(spec){p.x=spectate.x;p.y=spectate.y}
 c.save();c.translate(Math.round((cameraX+(rnd(2)-1)*shake)*prefs.shake/100),Math.round((cameraY+stompOffset()+(rnd(2)-1)*shake)*prefs.shake/100));let title=mode==='home';box(0,0,960,540,'#081518');c.translate(title?600:480-(spec?0:Math.round(lookX)),270-(title||spec?0:Math.round(lookY)));c.scale(1/view(),1/view());c.translate(-Math.round(p.x),-Math.round(p.y));if(!title)prepareView();const outside=title||outdoorVisible();world(t)
 atmosphere(t,title)
 if(!title&&!spec){shadows()
 if(inside(p.x,p.y)?.name==='Arcade')for(let q of arcScreens)if(line(p,{x:q.x-19*Math.sin(q.a),y:q.y+19*Math.cos(q.a)},0,eyeLevel)){
 rot(q.x,q.y,q.a,()=>{
 glow(0,0,32,q.col+'41');box(-11,-13,22,3,q.col);box(-8,-12,13,1,'#ffedce')
 for(let k=0;k<5;k++)box(-8+(Math.floor(t*5)+3*k)%15,-6+3*(k%3),2,2,k%2?q.col:'#a7eefe')
 dot(-6,9,1.5,'#ff7381')
 })
 }
 drawContainers()}
 c.save()
 if(!title&&!spec)clipObservers()
 if(!title)ambientScene()
 if(!title&&!spec&&denseOnScreen(z,12,525,327))drawClippedBatch(()=>drawInfected(t,title,spec))
 else drawInfected(t,title,spec)
 if(!title){utilityArt();scurry();sumpDetail(t)}
if(!title){drawStrongrooms();if(p.events)drawRaidEvents();if(p.relay)drawRelay();drawCompanions(t);drawTreeCanopies()}
 c.restore()
 drawDrops();if(!title){drawFloorGuns();if(!spec){nightStreets(t);darkness();zombieShadows()
 // Faint close-proximity awareness in pitch-black rooms so you don't back blindly into a zombie.
 if(!nvVision()){
  let nearDark=z.filter(m=>m.h>0&&!m.hidden&&!(m.rise>.8)&&dist(p,m)<68&&!lit(m)&&clearSight(m))
  if(nearDark.length){
   c.save();clipView()
   for(let m of nearDark){
    let f=clamp(1-(dist(p,m)-16)/52,0,1)
    c.globalAlpha=f*f*(m.stalker?.22:.32)
    if(m.stalker&&!m.rise)actor(m,false,t);else emerging(m,t)
   }
   c.restore()
  }
 }
}lootEdges()
if(dist(p,broker)<720&&(spec||clearSight(broker))){
  if(mapName==='westbridge')rot(broker.x-4800,broker.y-3058,0,()=>drawBroker(t))
  else drawBroker(t)
 }
 drawWeather(t)
 let elapsed=time-stormTime
 if(outside&&elapsed>=0&&elapsed<1.1){
 c.save();clipOutdoors()
 c.globalCompositeOperation='screen';c.globalAlpha=.39*Math.min(1,elapsed*12)*Math.pow(1-elapsed/1.1,2)
 box(p.x-760,p.y-430,1520,860,'#a6c8fb');c.restore()
 }
 drawFeedback()
 for(let b of blasts)if(b.age<.28&&dist(b,p)<750&&clearSight(b)){
 let f=1-b.age/.28;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=f*.56;glow(b.x,b.y,b.radius*1.6,'#ff933c');c.restore()
 }
 if(!spec){roomOcclusion();maps[mapName]?.drawExterior?.(t)}drawChips();if(splinters.length){c.save();if(!spec)clipView();drawSplinters();c.restore()}if(!spec)aimBeam()
 }
 if(!title)vehicleSignals(t)
 if(!title&&!spec)drawScreamWaves()
 if(!title&&!spec)drawEvac(t)
 if(!p.departure){
 if(spec||peek){let ex=p.x,ey=p.y;p.x=realX;p.y=realY;actor(p,true,t);p.x=ex;p.y=ey}else actor(p,true,t)
 }
 if(outside){
  c.save();clipOutdoors()
  mist(t)
  if(!title)drawVapor(t)
  c.restore()
 }
 for(let b of shots)if(revealed(b)&&lit(b)){
  if(b.i===4){drawCanister(b);continue}
  rot(b.x,b.y,Math.atan2(b.u,b.v),()=>{let col=['#fff68b','#fff68b','#fff68b','#55eeff','#ff7722','#ffdd87','#d095fa','#ffaa33','#fceecd','#68ecff','#95ef52','#dd8aff','#70edfa'][b.i]||rarity(b.i).color;box(-51,-1,49,2,col+"69");box(-12,-1,14,2,col);glow(0,0,13,col)})
 }
 for(let f of fx)if(lit(f)&&clearSight(f))stroke(f.x,f.y,f.x-f.v*.032,f.y-f.u*.032,2,f.col)
 if(nvTint()&&!title&&!spec){
  // Apply the phosphor-green night vision tint strictly inside your line-of-sight POV.
  c.save();clipView()
  let w=960*view()+80,h=540*view()+80
  c.globalCompositeOperation='multiply';c.globalAlpha=.56;box(p.x-w/2,p.y-h/2,w,h,'#a8ffbe')
  c.globalCompositeOperation='screen';c.globalAlpha=.14;box(p.x-w/2,p.y-h/2,w,h,'#288042')
  c.restore()
 }
 const weatherCamera=outside&&c.getTransform()
 c.restore();c.save();drawVignette()
 if(!title&&!spec)drawScreamShock()
 if(!title&&mapName==='westbridge'&&p?.beacon){
  const bp=Math.max(0,Math.sin(t*6.2))**2
  if(bp>.02){
   c.save();c.globalCompositeOperation='screen';box(0,0,960,540,'rgba(255,24,18,'+(0.19*bp).toFixed(3)+')');c.restore()
  }
 }
 if(outside)rain(t,weatherCamera)
 c.restore()
 if(spec||peek){p.x=realX;p.y=realY}
 if(mode==='depart')return
 if(mode==='home')return
 if(spec){label('SPECTATOR · WASD fly · Shift fast · wheel zoom · F2 to exit',480,520,12,'#ffca80','center');return}
 dangerVignette();hud();extractHud(t);if(mode!=='atlas'){compass();hitCross()}}
let last=0
function frame(now){let dt=Math.min(.09,(now-last)/1000);last=now;acoustics(dt);dt*=lab.speed
 if(mode==='depart')advanceDeparture(dt)
 while(dt>0&&worldRunning()){tick(Math.min(dt,.012));dt-=.012}
 // The paused draft animates in CSS over the last completed frame.
 if(mode==='perk'||mode==='lootperk'){requestAnimationFrame(frame);return}
 if(refreshPanel)refreshPanel();if(mode==='depart')departureFrame();else draw(mode==='home'?now/1000:time);requestAnimationFrame(frame)}
// Session-only test tools. Never serialize overrides or scores from modified runs.
