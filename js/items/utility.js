function bagSize(){return 3+p.pouch+fieldCatalog[currentPack()][2]+vestCapacity()}
function utilityCount(bag){return bag.reduce((n,v,i)=>i<firstMedicine?n+v:n,0)}
function carried(){return utilityCount(p.bag)}
function supplyCount(){return p.bag.reduce((a,b)=>a+b,0)}












function equipUtility(){
 fire=false
 if(!carried())return say('No utility')
 // G brings back the utility you had last; only a second press while holding one cycles on.
 if(!p.aimItem&&p.item>=0&&p.item<firstMedicine&&p.bag[p.item]){p.aimItem=true;p.re=0;playFX('snap',.32);return}
 for(let j=1;j<=firstMedicine;j++){
 let i=(p.item+j)%firstMedicine
 if(p.bag[i]){p.item=i;p.aimItem=true;p.re=0;playFX('snap',.32);return}
 }
}
function sendItem(launch){
 let i=p.item
 if(launch&&!has('tube')){p.aimItem=false;return}
 if(launch&&(i>=firstMedicine||i===6||i===2||!p.bag[i])){
 if(p.aimItem)return say('Select a throwable with G')
 i=[0,1,3].find(j=>p.bag[j])
 if(i==null)return say('No throwable')
 }
 if(i!=null&&i>=0&&p.bag[i])useItem(i,launch)
}
function throwSpot(launched){
 let [vx,vy]=aimVector(),dx=vx*view(),dy=vy*view(),distance=Math.hypot(dx,dy)||1
 let q={x:p.x,y:p.y}
 for(let j=3;j<=Math.min(launched?730:330,distance);j+=4){
 let x=p.x+dx*j/distance,y=p.y+dy*j/distance
 if(blocked(x,y,10)||!clearRoute(q,{x,y}))break
 q={x,y}
 }
 return q
}
function previewItem(){
 if(!p.aimItem||p.item===2||p.item>=firstMedicine)return
 if(p.item===6){utilityIcon(6,p.x,p.y-28);return}
 let q=throwSpot(false),steps=Math.max(1,dist(q,p)/15)
 for(let i=1;i<steps;i++){
 let u=i/steps
 dot(p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u-40*Math.sin(pi*u),1.35,'#f0f4e3b0')
 }
 oval(q.x,q.y,10,6,'#090d1588')
 utilityIcon(p.item,q.x,q.y,.77)
}
function pushBody(m,dx,dy){
 let q={x:m.x+dx,y:m.y+dy}
 if(!blocked(q.x,q.y,10)&&clearRoute(m,q)){m.x=q.x;m.y=q.y;return true}
 return false
}
// Windup, recovery, sweep (radians), forward reach, shove duration, contact sample.
const swingProfiles={
 fist:[.09,.21,.24,10,.21,'boxingpunch1'],
 knife:[.075,.19,.13,13,.15,'pierce'],
 blade:[.12,.25,1.22,7,.24,'slash'],
 axe:[.19,.33,-1.04,9,.31,'slash'],
 hammer:[.15,.29,-.68,8,.32,'genhit3'],
 bat:[.14,.27,1.39,6,.33,'boxingpunch2'],
 plank:[.17,.31,1.12,6,.29,'boxingpunch3'],
 stick:[.16,.28,1.48,5,.3,'boxingpunch2'],
 bar:[.13,.28,-.94,7,.28,'genhit3']
}
function swingWeapon(heavy=false){
 if(p.h<=0||p.vaulting||p.slide||time<p.nextMelee||!exert(heavy?'heavy':'melee'))return
 const gear=p.melee&&meleeGear[p.melee.index],profile=swingProfiles[gear?.shape||'fist']
 const weight=gear?.name==='Steel maul'?1.32:1
 const impact=profile[0]*weight+(heavy?.23:0)
 const duration=impact+profile[1]*weight+(heavy?.15:0)
 stopTreatment()
 p.attack={heavy,profile,impact,duration}
 p.struck=false;p.swingTool=p.melee;p.nextMelee=time+duration+(heavy?.58:.42)
 p.swing=time;p.re=0;p.aimItem=false;p.cd=Math.max(duration,p.cd)
 p.arc=aimAngle()
 playFX('cloth',heavy?.48:.3,null,1.7/weight,Math.max(0,impact-.11));fire=false
}
function strikeSound(attack){
 const [,,,,,sample]=attack.profile
 const pitch=attack.heavy?.79:1
 playFX(sample,attack.heavy?.53:.39,null,pitch)
 if(sample!=='boxingpunch1')playFX('boxingpunch1',attack.heavy?.36:.18,null,pitch*.91)
}
function meleeTick(dt){
 if(p.swing!=null&&time-p.swing>=p.attack.impact&&!p.struck){
 p.struck=true
 let hits=0,tool=p.swingTool,gear=tool&&meleeGear[tool.index],force=(gear?.damage||14)*(p.meleeSkill||1)*(p.attack.heavy?1.75:1)
p.peace=0
 for(let g of [...doors,...buses.flatMap(b=>b.panes)])if(g.glass&&!g.h&&dist(p,g)<(gear?.reach||47)+10&&Math.cos(Math.atan2(g.y-p.y,g.x-p.x)-p.arc)>.38&&line(p,g,0,eyeLevel)){g.swingsLeft??=1+Math.floor(rnd(3));damagePane(g,Math.ceil(g.paneHP/g.swingsLeft--));hits++;break}
 for(let q of movers){let face=bodyFace(q,p);if(q.breakable&&!q.broken&&dist(p,face)<(gear?.reach||47)+4&&Math.cos(Math.atan2(face.y-p.y,face.x-p.x)-p.arc)>.25&&line(p,face,0,1)){damageBox(q,force*1.45,face.x,face.y);hits++;break}}
 if(!hits&&!inBase()&&strikeProp(gear?.reach||47,force))hits++
 for(let m of z){
 let d=dist(m,p)||1,x=(m.x-p.x)/d,y=(m.y-p.y)/d
 if(d>(gear?.reach||47)||m.h<=0||m.rise>.4||m!==p.grabber&&x*Math.cos(p.arc)+y*Math.sin(p.arc)<.27||!line(p,m,0,m.dummy?1:15)||!clearRoute(p,m))continue
 if(m.dummy){hurt(m,force);hits++;continue}
 if(m.riot&&m.shield&&!m.trip&&riotFront(m,{v:x,u:y})){
  shieldHit(m,{x:m.x-x*16,y:m.y-y*16},force);hits++;continue
 }
 m.pounce=null;m.climb=null;m.charging=null;m.wind=m.flight=m.lift=0;m.shove=p.attack.profile[4]*(p.attack.heavy?1.36:1)*(m.heavy?.28:1);m.px=x;m.py=y
 const finish=p.ranks["Chain Reaction"]&&p.ranks["Cold steel"]&&m.frostUntil>time&&m.h<m.hMax*.3
 hurt(m,finish?m.h:force*(m.trip?1+.5*(p.ranks['Cold steel']||0):1)*backHit(m,p.x,p.y),false,{v:x,u:y,force,melee:true,shape:gear?.shape||'fist'});hits++
 if(m.h>0&&rnd(1)<knockChance())knockDown(m,Math.atan2(y,x))
 }
 if(hits&&tool){
 if((!p.kit.gloves?.save||rnd(100)>=p.kit.gloves.save)&&--tool.uses<=0){if(p.melee===tool)p.melee=null;else{let j=floorGuns.indexOf(tool);if(j>=0)floorGuns.splice(j,1)}
 playFX('break',.55);say(gear.name+' broke')}
 }
 if(hits){impulse(p.arc,p.attack.heavy?7:4);strikeSound(p.attack);vibration(.5,70)}
 }
 for(let m of z)if(m.shove>0){
 const next=Math.max(0,m.shove-dt)
 let remaining=670*(m.shove*m.shove-next*next)
 m.shove=next
 while(remaining>0){
  const step=Math.min(3,remaining)
  if(!pushBody(m,m.px*step,m.py*step)){m.shove=0;break}
  remaining-=step
 }
 }
}
// Explosions hurt only close to the blast but throw infected around much further out.
// knock:false (the XM-29 Frag shells) keeps the full damage radius and pushes nobody.
function explode(q,radius,damage,vehicle=false,knock=true){
 if(mapName==='sunburn')for(const tank of sunFuel)if(!tank.spent&&dist(tank,q)<radius&&line(q,tank,0,1))tank.due??=time+.42
 let budget=q.blastBudget
 precinctNoise(.25,q)
 let a={x:q.x,y:q.y},d=dist(p,a)
 function visible(t){
 let start=a
 if(vehicle){
 let x=t.x-q.x,y=t.y-q.y,f=edgeDistance(q,x,y,1)
 start={x:q.x+x*f,y:q.y+y*f}
 }
 // The blast goes through doorways and windows; only masonry stops it.
 return line(start,t,0,t.dummy?1:15)
 }
 // Doors, barricades and glass close to the blast are blown in first.
 for(let g of doors){
  if(g.steel||g.cell||dist(a,g)>radius*.85||!line(a,g,0))continue
  if(g.window&&g.glass&&typeof damagePane==='function')damagePane(g,9999)
  if(g.h>0){
   // A destroyed leaf leaves a buildable opening, just like a zombie breach.
   if(g.wood){g.wasDoor=true;g.wood=false}
   else{g.h=0;blastWall(g)}
   g.h=g.leaf=g.paid=g.thud=0;g.hot=1;g.changed=time;delayRepair(g);g.protectedUntil=0;g.reinforced=false;burst(g.x,g.y,'#8a6a48',16);playFX('break',.7,g,.8)}
 }
 lampRevision++;lastShadow=''
 let hurtR=knock?radius*.55:radius,pushR=knock?radius*1.6:0,reach=Math.max(hurtR,pushR)
 let targets=budget?z.filter(m=>m.h>0&&dist(a,m)<reach).sort((u,v)=>dist(u,a)-dist(v,a)):z
 for(let m of targets){
 let r=dist(a,m)
 if(r>=reach||m.h<=0||!visible(m))continue
 if(ordinaryInfected(m)&&!m.rise&&!m.climb){
  interruptInfected(m);stopBashing(m);m.bashing=m.feast=null
  m.dazedUntil=time+(.55+.85*(1-r/reach))*(m.disciplined?.5:1)
  m.startled=Math.max(m.startled||0,m.dazedUntil)
 }
 if(r<hurtR){
  let hit=damage*(1-.65*r/hurtR)
  hurt(m,hit,false,{i:q.i!=null&&q.hit?q.i:null,vol:q.vol,blast:true,v:m.x-a.x,u:m.y-a.y,force:hit,blastBudget:budget})
 }
 if(!m.dummy&&r<pushR&&m.h>0){
  let s=1-r/pushR,len=r||1,ux=(m.x-a.x)/len,uy=(m.y-a.y)/len
  if(!m.heavy&&s>.4)knockDown(m,Math.atan2(uy,ux))
  m.shove=m.heavy?.05*s:.1+.32*s;m.px=ux;m.py=uy
 }
 }
 if(!lab.f0&&!p.lastChance&&vehicle&&d<radius&&visible(p)){p.h=Math.max(0,p.h-absorbHit(Math.ceil((q.playerDmg??42)*(1-d/radius))));p.hit=.66;if(!p.h&&worldRunning())end(q)}
 let f=clamp(1-d/740,0,1)
 if(f){shake=Math.max(shake,10*f);impulse(Math.atan2(q.y-p.y,q.x-p.x),9*f);vibration(.88*f,220)}
 blasts.push({...a,age:0,radius,seed:rnd(7)})
 for(let j=0;j<45;j++)mote(a.x,a.y,rnd(2*pi),80+rnd(4*radius),1+rnd(2.5),.25+rnd(.42),j%3?3:4)
 playFX('boom',1,a,.84+rnd(.26));playFX('break',.64,a,.74,.06)
 if(d<600)playFX('subway',.34,null,1.45,.09)
 if(!inBase())for(const b of fragileList)if(b.fragile.hp>0){
  const x=clamp(a.x,b.x,b.x+b.w),y=clamp(a.y,b.y,b.y+b.h),d=Math.hypot(x-a.x,y-a.y)
  if(d<radius&&line(a,{x,y},0,3))damageProp(b,damage*(1-d/radius),x,y)
 }
 for(let car of cars)if(car!==q&&!car.wreck&&dist(car,a)<radius+22)motorHit(car,damage*.55)
 if(typeof transformers!=='undefined')for(let tr of transformers)if(!tr.dead&&Math.hypot(tr.x+tr.w/2-a.x,tr.y+tr.h/2-a.y)<radius+42)transformerHit(tr.x+tr.w/2,tr.y+tr.h/2,damage*.9,true)
 for(let t of [...cars,...movers])if(t!==q){let d=dist(a,t)||1;if(d<radius){damageBox(t,damage*(1-d/radius),a.x,a.y);let kick=(1-d/radius)*245/d,face=bodyFace(t,a);applyPush(t,face.x,face.y,(t.x-a.x)*kick,(t.y-a.y)*kick)}}
}
function fireball(b){
 let u=b.age/1.38,r=b.radius,t=Math.min(1,u*3),wave=Math.sqrt(t)
 c.save()
 for(let j=0;j<14;j++){
 let a=j*2.4+b.seed,x=b.x+Math.cos(a)*r*wave*(.22+j%5*.09),y=b.y+Math.sin(a)*r*wave*.52-45*u
 c.globalAlpha=.73*(1-u)
 glow(x,y,r*(.16+.43*u),'#211c20f5')
 }
 if(t<1){
 c.globalCompositeOperation='lighter';c.globalAlpha=1-t
 glow(b.x,b.y,r*1.3,'#ff6b18dc');glow(b.x,b.y,r*.56,'#fff4ae')
 for(let j=0;j<11;j++){
 let a=j*2.4+b.seed,x=b.x+Math.cos(a)*r*wave*(.19+j%4*.12),y=b.y+Math.sin(a)*r*wave*.51-38*t
 glow(x,y,r*(.31-.16*t),j%3?'#ff6015f9':'#ffd67b')
 }
 c.beginPath();c.arc(b.x,b.y,r*wave,0,pi*2);c.lineWidth=7*(1-t);c.strokeStyle='#ffcf8b9c';c.stroke()
 }
 c.restore()
}

function useItem(i,launch=false){
 if(mode!=='play'||p.itemCD>0)return
 if(!p.bag[i])return say('No '+items[i][0].toLowerCase()+' left')
 if(i>=firstMedicine){
 if(launch||!useMedicine(i))return
 }else if(i===2){
 if(p.energy>0)return say('Energy drink already active')
 p.energy=10;playFX('canOpen',.46);playFX('splash',.5,null,.71,.08)
 }else if(!launch){
 // Hand throws: a short wind-up first; the grenade leaves the hand after 0.3 s.
 if(p.throwing)return
 p.throwing={i,at:time};p.item=i;p.aimItem=false;p.itemCD=.75;fire=false;playFX('snap',.18,null,1.6)
 return
 }else{
 let q={i,...throwSpot(launch),sx:p.x,sy:p.y,age:0,duration:[launch?.1:1,21,0,5,35,.1,Infinity,18][i],wind:rnd(2*pi),pulse:0,launch}
if(i!==2)p.peace=0
 q.travel=launch?.055+dist(p,q)/1750:.12+dist(p,q)/950
 if(!launch)nadeThrow(q)
 if(launch){gunReport();playFX('fire2',.54,null,.71);shake=Math.max(shake,3.5)}
deployed.push(q);playFX('rack',.23,null,1.4)
 }
 if(!lab.f2)p.bag[i]--;p.item=i;p.aimItem=false;p.itemCD=.45;fire=false
}
// Thrown utilities fly in a real arc: they bounce off walls, cars and closed doors,
// skip on the ground and roll to a stop. A grenade's fuse runs from the throw.
function nadeStep(q,dt){
 let n=Math.max(1,Math.ceil(dt*Math.hypot(q.vx,q.vy)/3))
 for(let k=0;k<n;k++){
  let h=dt/n,nx=q.x+q.vx*h,ny=q.y+q.vy*h
  let hit=(x,y)=>blocked(x,y,0)||!clearRoute(q,{x,y})
  if(hit(nx,q.y)){q.vx*=-.55;q.vy*=.85;if(time-(q.clink||0)>.08){q.clink=time;playFX('iron',.16,q,1.6+rnd(.3))}}else q.x=nx
  if(hit(q.x,ny)){q.vy*=-.55;q.vx*=.85;if(time-(q.clink||0)>.08){q.clink=time;playFX('iron',.16,q,1.6+rnd(.3))}}else q.y=ny
  q.vz-=900*h;q.z+=q.vz*h
  if(q.z<=0){
   q.z=0
   if(q.vz< -70){q.vz*=-.32;q.vx*=.7;q.vy*=.7;playFX('step',.22,q,1.7+rnd(.2))}
   else{q.vz=0;let f=Math.exp(-4.5*h);q.vx*=f;q.vy*=f}
  }
 }
 q.spin=(q.spin||0)+dt*Math.hypot(q.vx,q.vy)*.06*(q.z>0?1.6:1)
 if(q.z===0&&q.vz===0&&Math.hypot(q.vx,q.vy)<9)q.settled=true
}
function nadeThrow(q){
 let [vx,vy]=aimVector(),dx=vx*view(),dy=vy*view(),d=Math.min(330,Math.hypot(dx,dy))||1,a=Math.atan2(dy,dx)
 let T=.14+d/820
 Object.assign(q,{x:p.x+Math.cos(a)*10,y:p.y+Math.sin(a)*10,vx:Math.cos(a)*d/T*.86,vy:Math.sin(a)*d/T*.86,z:12,vz:900*T/2-6,phys:true,settled:false,travel:Infinity,fuseAt:T+(q.i===0||q.i===5?1.3:0),wind:rnd(2*pi)})
}
// Smoke: thick at the canister, billowing and drifting downwind, thinning out at the end.
function smokeCloud(q,x,y){
 let live=q.age-q.travel,left=q.duration-live,build=clamp(live/2.2,0,1),fade=clamp(left/5,0,1),R=seeded(q.seed??=Math.floor(rnd(1e6)))
 c.save()
 for(let j=0;j<34;j++){
  let s0=R(),s1=R(),s2=R(),s3=R(),life=5+s0*3,ph=((live/life)+s1)%1
  if(live<ph*life&&live<life)continue
  let drift=ph*(60+s2*50),a=q.wind+(s3-.5)*1.4,sw=Math.sin(time*.6+j)*8*ph
  let px=x+Math.cos(a)*drift+Math.cos(a+pi/2)*sw+(s2-.5)*30*build,py=y+Math.sin(a)*drift+Math.sin(a+pi/2)*sw+(s0-.5)*30*build
  let r=(22+ph*78+s3*20)*(.55+.45*build),al=Math.sin(pi*Math.min(1,ph*1.4))*.33*build*fade
  let tone=Math.round(150+s1*45),g=c.createRadialGradient(px,py,0,px,py,r)
  g.addColorStop(0,`rgba(${tone},${tone+6},${tone+12},${al})`);g.addColorStop(.55,`rgba(${tone-20},${tone-14},${tone-8},${al*.55})`);g.addColorStop(1,`rgba(${tone-30},${tone-24},${tone-18},0)`)
  c.fillStyle=g;c.fillRect(px-r,py-r,2*r,2*r)
 }
 // Dense core right over the canister while it is still hissing.
 let core=c.createRadialGradient(x,y,0,x,y,70*build);core.addColorStop(0,`rgba(205,210,214,${.5*build*fade})`);core.addColorStop(1,'rgba(180,186,192,0)')
 c.fillStyle=core;c.fillRect(x-80,y-80,160,160)
 c.restore()
}
// Realistic top-down hand grenade, smoke canister and pipe bomb.
function nadeArt(i,x,y,a=0,scale=1,lit=false){
 if(i>=4)return utilityIcon(i,x,y,scale*.8)
 rot(x,y,a,()=>{
  c.scale(scale,scale)
  if(i===0){
   dot(0,0,5.6,'#0d120c');dot(0,0,4.8,'#4f5a32');dot(-1.3,-1.3,2.4,'#6c7944');dot(-1.8,-1.8,1,'#a2ab78')
   for(let k=-3;k<=3;k+=2)box(k,-4.5,.6,9,'#3c4526aa')
   box(3.5,-1.5,3.5,3,'#7d8186');box(3.5,-1.5,3.5,1,'#c2c6c8')
   if(!lit){c.strokeStyle='#b9bcbf';c.lineWidth=.8;c.beginPath();c.arc(7.5,1.8,1.8,0,2*pi);c.stroke()}
   box(1,-5.8,6,1.6,'#9a9e9f');box(6,-5.8,1.4,4,'#9a9e9f')
  }else if(i===1){
   box(-3.5,-6.5,7,13,'#0c1012');box(-3,-6,6,12,'#6d7472');box(-3,-6,2,12,'#8d9492');box(-3,-2,6,2.2,'#d9c34a');box(-3.5,5,7,1.6,'#3c4244')
   box(-1,-8,2,2,'#2b3134');if(lit){dot(0,-8.5,1.4,'#e9edf0')}
  }else if(i===3){
   box(-7,-2.8,14,5.6,'#0d1012');box(-6.5,-2.3,13,4.6,'#5b5f63');box(-6.5,-2.3,13,1.4,'#8a8f93')
   box(-8.5,-3.3,2.5,6.6,'#2e3236');box(6,-3.3,2.5,6.6,'#2e3236');box(-2,-2.6,4,5.2,'#2a2a2a')
   c.strokeStyle='#c8302a';c.lineWidth=.7;c.beginPath();c.moveTo(0,-2.6);c.quadraticCurveTo(4,-7,8,-4);c.stroke()
   c.strokeStyle='#2f6dd0';c.beginPath();c.moveTo(-1,-2.6);c.quadraticCurveTo(-5,-7,-8,-4);c.stroke()
   dot(1,0,1.1,lit&&Math.sin(time*16)>0?'#ff3524':'#5a1410')
  }else{box(-6,-8,12,17,'#09151d');box(-4,-7,8,15,items[i][3])}
 })
}
function releaseThrow(i){
 if(!p.bag[i])return
 let q={i,...throwSpot(false),sx:p.x,sy:p.y,age:0,duration:[1,21,0,5,35,1,Infinity,18][i],pulse:0,launch:false}
 p.peace=0
 if(i===6){Object.assign(q,{x:p.x,y:p.y,travel:0,live:true,usePrompt:tripodPrompt,onUse:recoverTripod});say('Tripod active · F to pick up')}
 else{q.travel=.12+dist(p,q)/950;nadeThrow(q)}
 deployed.push(q);playFX('rack',.23,null,1.4);p.throwAt=time
 if(!lab.f2)p.bag[i]--;p.item=i
}
function utilityTick(dt){
 gelTick(dt)
 if(p.throwing&&time-p.throwing.at>=.3){let i=p.throwing.i;p.throwing=null;releaseThrow(i)}
 p.itemCD=Math.max(0,p.itemCD-dt);p.energy=Math.max(0,p.energy-dt)
 blasts=blasts.filter(q=>(q.age+=dt)<1.38)
 deployed=deployed.filter(q=>{
 if(q.sunLure)return time<q.until
 if(q.radio)return radioTick(q,dt)
 if(q.phys&&!q.settled){nadeStep(q,dt);if(q.settled){q.travel=q.age;if(q.i===0||q.i===5)q.duration=Math.max(0,q.fuseAt-q.age)}}
 q.age+=dt
 if(q.phys&&!q.settled){if((q.i===0||q.i===5)&&q.age>=q.fuseAt){detonateUtility(q);return false}return true}
 if(q.age<q.travel)return true
 if(!q.live){
 q.live=true;playFX('iron',.22,q)
 if(q.i===1||q.i===4)playFX('rain',.26,q,1.25)
 }
 if((q.i===3||q.i===7)&&(q.pulse-=dt)<=0){q.pulse=.47;playFX('alarm',.34,q,2.1)}
 if((q.i===1||q.i===4)&&(q.hiss=(q.hiss??0)-dt)<=0&&q.age-q.travel<q.duration-4){q.hiss=2.6;playFX('rain',.2,q,1.35)}
 if(q.age<q.travel+q.duration)return true
 if(!q.lure&&[0,3,5].includes(q.i))detonateUtility(q)
return false
 })
}
// A single decision per infected and deployment. Never reroll on the next frame.
function respondsTo(m,q){
 const rolls=q.responses??=new WeakMap()
 if(!rolls.has(m))rolls.set(m,rnd(1)<(q.i===7?.9:.8))
 return rolls.get(m)
}
function lureGoal(m,q){
 if(m.lureCheck>time&&m.lureGoal&&dist(m,m.lureGoal)>6)return m.lureGoal
 m.lureCheck=time+.13+rnd(.08)
 if(line(m,q)&&cellClear(m,q))return m.lureGoal=q
 // Share short detours between neighbours. Budget failed searches too.
 const paths=q.paths??=new Map(),key=Math.floor(m.x/64)*65536+Math.floor(m.y/64)
 let route=paths.get(key)
 if(!route||time>route.until){
  if(routeBudget<=0){m.lureCheck=time+.04;return m.lureGoal=q}
  routeBudget--
  route={until:time+.85,path:raidPath(m,q,line,130)||[]}
  paths.set(key,route)
 }
 for(let j=route.path.length-1;j>=0;j--){
  const step=route.path[j]
  if(dist(m,step)>5&&line(m,step)&&cellClear(m,step))return m.lureGoal=step
 }
 return m.lureGoal=q
}
function distracted(m,dt){
 if(m.flight>0)return false
 let target=null,best=Infinity
 for(const q of deployed){
  if(!q.live)continue
  const reach=q.sunLure|| (q.radio?335:utilityReach(q))
  if(!reach)continue
  const d=dist(m,q),smoke=q.i===1||q.i===4
  if(d>reach||d>=best||smoke&&(m.blind||!line(m,q)||!clearRoute(m,q))||!respondsTo(m,q))continue
  target=q;best=d
 }
 if(!target){
  if(m.decoy){m.decoy=m.lureGoal=m.goal=null;m.rethink=0}
  return false
 }
 if(m.decoy!==target){
  stopBashing(m);m.decoy=target;m.lureGoal=m.breachPlan=m.goal=null
  m.rethink=m.wind=m.charge=0;m.searching=false
 }
 if(target.i===1||target.i===4){
  m.a=(m.a||0)+dt*(1.4+Math.sin(time*2+design(m).phase))
  const pace=dt*14*housePace(m),x=m.x+Math.cos(m.a)*pace,y=m.y+Math.sin(m.a)*pace
  if(!blocked(x,y,10)&&!touchesPlayer(m,x,y)&&clearRoute(m,{x,y})){m.x=x;m.y=y}
 }else if(best>(target.radio?29:18)){
  const goal=lureGoal(m,target)
  approachGoal(m,dt,best,goal,false,null,true)
 }else m.a=Math.atan2(target.y-m.y,target.x-m.x)
 return true
}
function utilityIcon(i,x,y,scale=1){
 if(i>=4){const w=Math.round(32*scale);c.drawImage(utilitySprite(i),x-w/2,y-w*.4,w,w*.8);return}
 if(i!==2)return nadeArt(i,x,y,i===3?-.6:.12,scale*1.15)
 rot(x,y,i===3?-.6:.12,()=>{
 c.scale(scale,scale)
 let col=items[i][3]
 if(i===0){dot(0,1,6.7,'#0b171b');dot(0,1,5.5,col);box(-2,-7,5,4,'#bfac82');box(-4,0,9,1,'#5e6749');box(-1,-3,1,9,'#5e6749')}
 else{
 box(-6,-8,12,17,'#09151d');box(-4,-7,8,15,col);box(-4,-6,2,12,'#ffffff55');box(-4,-5,8,2,'#334351');box(-4,4,8,2,'#334351')
 if(i===2)poly([[-1,-3],[2,-3],[0,0],[2,0],[-2,4],[0,1],[-2,1]],'#213123')
 if(i===3)dot(0,0,2.5,'#ce2211')
 }
 })
}
function utilityArt(){
 drawShards()
 for(let q of deployed){
 if(q.radio)continue
 let r=q.phys||!q.travel?1:Math.min(1,q.age/q.travel),x=q.phys?q.x:q.sx+(q.x-q.sx)*r,y=q.phys?q.y:q.sy+(q.y-q.sy)*r
 if(q.live&&(q.i===1||q.i===4))rot(x,y,0,()=>{
  if(q.i===4)c.scale(1.7,1.7)
  if(fieldActive(3))c.globalAlpha*=.35
  smokeCloud(q,0,0)
 })
 if(q.i!==6&&!revealed({x,y}))continue
 if(q.live&&(q.i===3||q.i===7)){let r=(time*2.1)%1;c.strokeStyle='rgba(255,143,92,'+(1-r)+')';c.lineWidth=2;c.beginPath();c.arc(x,y,12+55*r,0,2*pi);c.stroke();glow(x,y,39,'#ef4d2688')}
 if(q.i>=4){fieldUtility(q,x,y);continue}
 if(q.phys){let z=q.z||0;oval(x+z*.25,y+2+z*.35,6-Math.min(3,z*.04),3.6-Math.min(2,z*.03),'#000a');nadeArt(q.i,x,y-z*.6,q.spin||0,1+Math.min(.5,z*.006),true);continue}
 oval(x,y+2,7,4,'#000a');if(q.lure){box(x-6,y-6,12,9,'#34495d');box(x-5,y-5,10,2,'#69d9ff');dot(x+3,y,1.5,'#ff604f')}else nadeArt(q.i,x,y-Math.sin(pi*r)*(q.launch?9:40),q.age*12,1,true)
 }
 for(let b of blasts)if(dist(b,p)<1050)fireball(b)
 previewItem()
}

function bagHud(raised){
 c.save();if(raised)c.translate(0,-36)
 let x=162
 function nextSlot(){
  if(x>=767){x=162;c.translate(0,-31)}
 }
 p.bag.forEach((n,i)=>{
 if(n&&i<firstMedicine){nextSlot();if(i===p.item)box(x+5,524,42,2,p.aimItem?lime:'#b8d6e6');label('G',x,517,10,'#dbe4e8');utilityIcon(i,x+17,513,.92);label('×'+n,x+27,517,11);x+=55}
 })
 if(p.melee){
 nextSlot()
 let t=meleeGear[p.melee.index],f=p.melee.uses/t.life
 label('V',x,517,10,rarities[t.tier].color);c.save();c.imageSmoothingEnabled=false;c.drawImage(meleeIcon(p.melee.index),x+10,498,35,24);c.restore()
 box(x+11,521,32,3,'#263033');box(x+11,521,32*f,3,f<.25?'#f98b62':rarities[t.tier].color)
 }
 if(p.gelTicks)box(21,522,120*clamp(p.gelTicks/10,0,1),2,'#7adeb2')
 if(p.energy>0)box(21,526,120*clamp(p.energy/10,0,1),2,lime)
}
// Each machine replenishes sold units independently.
const stockRows={shop:[0,1,2,3,4,5],field:[0,1,2,3,4,9,10,11,12]}
