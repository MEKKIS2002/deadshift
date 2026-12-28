function fitWindows(b,start,limit=5){
 let candidates=[]
 for(let r of walls.slice(start)){
 if(!r.facade)continue
 let v=r.w===14,len=v?r.h:r.w
 if(len<87)continue
 for(let mid=Math.floor(len/2),i=0;i<len;i+=8){
 let u=mid+(i%16?-1:1)*Math.ceil(i/16)*8
 if(u<43||len-u<43)continue
 let x=r.x+(v?7:u),y=r.y+(v?u:7)
 let q={x,y,v,a:v?pi/2:0,span:27,outer:true,window:true,glass:true,h:0}
 if(doors.some(g=>dist(g,q)<80)||wallOffers.some(([x,y])=>dist(q,{x,y})<80))continue
 if(walls.some(w=>w!==r&&x+(v?49:23)>w.x&&x-(v?49:23)<w.x+w.w&&y+(v?23:49)>w.y&&y-(v?23:49)<w.y+w.h))continue
 if(cars.some(a=>Math.abs(x-a.x)<a.rx+50&&Math.abs(y-a.y)<a.ry+50))continue
 candidates.push({r,u,q,len,rank:Math.random()+len/450})
 break
 }
 }
 let count=0
 for(let {r,u,q,len} of candidates.sort((a,b)=>b.rank-a.rank)){
 if(doors.some(g=>dist(g,q)<(g.window?116:80)))continue
 let axis=q.v?'y':'x',size=q.v?'h':'w'
 walls.push({...r,[axis]:r[axis]+u+q.span,[size]:len-u-q.span})
 r[size]=u-q.span;doors.push(q)
 rot(q.x,q.y,q.a,()=>{
 box(-27,-7,54,15,'#242932')
 for(let j of [-7,5]){box(-29,j,58,3,'#778188');box(-28,j,56,1,'#a4a999')}
 for(let j of [-30,26])box(j,-10,5,20,'#363739')
 })
 if(++count>=Math.min(limit,Math.floor((b.w+b.h)/228)+1))break
 }
 return count
}
// Windows: grimy frame, dark glass that only catches a little light, cracks, and
// on some panes old handprints. Broken panes keep jagged teeth in the frame.
function sashArt(g){
 let h=Math.abs(Math.sin(g.x*7.13+g.y*3.31)*4375.85)%1
 // Fixed chips along the sill survive shattering.
 function sillWear(){
  const u=Math.floor(h*62)-34
  box(u,5,8,1,'#110f1099');box(u+2,6,4,1,'#c3b79373')
  box(-u,-7,5,1,'#171414a8')
  if(g.glass){
   box(u,1,7,2,'#64553a55');box(u+2,-2,1,5,'#a1b7ac4a')
  }else{
   box(-42,-3,4,1,'#bfdee0');box(37,3,5,1,'#aeceda')
  }
 }
 let modern=g.modern||mapName==='westbridge'
 if(modern){
  // Modern brushed-anodized aluminum architectural curtain-wall window (no wooden frame).
  box(-49,-8,98,16,'#090e13')
  box(-48,-7,96,14,'#2c3842');box(-48,-7,96,1.5,'#647886');box(-48,5.5,96,1.5,'#141c22')
  for(let i of [-48,44])box(i,-8,4,16,'#3f4f5c')
  if(g.glass){
   box(-44,-4,88,8,'#152a34')
   box(-44,-4,88,1,'#497c91');box(-44,3,88,1,'#09141a')
   poly([[-35,4],[-24,-4],[-16,-4],[-27,4]],'#9ee0f230');poly([[12,4],[22,-4],[27,-4],[17,4]],'#9ee0f224')
   box(-42,-1,84,1,'#7bbad02a')
   for(let j=0;j<(120-g.paneHP)/15;j++){
    let x=(j*23)%76-38
    stroke(x,-4,x+6,0,.9,'#b0d6e0',c);stroke(x+6,0,x+2,4,.8,'#071016',c);stroke(x+6,0,x+11,2,.7,'#8cb9c7',c)
   }
   for(let mx of [-17,15]){box(mx,-7,3,14,'#2d3b46');box(mx,-7,1,14,'#697e8c')}
  }else{
   box(-44,-4,88,8,'#05090d')
   for(let [x,w,t] of [[-44,6,-1],[-36,4,1],[-28,5,-1],[17,6,1],[26,5,-1],[36,7,1]])
    poly([[x,t*4],[x+w*.45,0],[x+w,t*4]],'#7ab0c0')
   poly([[-44,-4],[-32,-4],[-41,1]],'#5e8999');poly([[44,4],[34,4],[41,-1]],'#4a707e')
   for(let mx of [-17,15]){box(mx,-7,3,2,'#2d3b46');box(mx,5,3,2,'#2d3b46')}
  }
  sillWear()
  return
 }
 box(-49,-8,98,16,'#050709')
 box(-48,-7,96,14,'#2a2724');box(-48,-7,96,1,'#4f4943');box(-48,6,96,1,'#141210')
 for(let i of [-48,45])box(i,-9,4,18,'#1b1917')
 if(g.glass){
  box(-44,-4,88,8,'#17242c')
  box(-44,-4,88,1,'#33505d');box(-44,3,88,1,'#0b1217')
  for(let i=0;i<6;i++){let x=-42+((i*29+Math.round(g.x+g.y))%78);box(x,-3,5+i%3*4,6,'#2a352d50')}
  poly([[-34,4],[-26,-4],[-19,-4],[-27,4]],'#9cc3cf26');poly([[8,4],[15,-4],[18,-4],[11,4]],'#9cc3cf1c')
  if(h>.62){
   let x=Math.round(-36+(h-.62)*150)
   for(let j=0;j<4;j++)box(x+j*3,-3+(j%2),2,4-j%2,'#4c121288')
   box(x-1,0,12,1,'#3a0c0c70');box(x+4,1,1,3,'#3a0c0c88')
  }
  for(let j=0;j<(120-g.paneHP)/15;j++){
   let x=(j*23)%76-38
   stroke(x,-4,x+6,0,.9,'#a9c0c6');stroke(x+6,0,x+2,4,.8,'#070d11');stroke(x+6,0,x+11,2,.7,'#8fa9b0')
  }
  box(-2,-7,4,14,'#2a2724');box(-1,-7,1,14,'#4f4943')
 }else{
  box(-44,-4,88,8,'#040608')
  for(let [x,w,t] of [[-44,7,-1],[-37,4,1],[-30,5,-1],[18,6,1],[27,5,-1],[37,7,1]])
   poly([[x,t*4],[x+w*.45,0],[x+w,t*4]],'#6d858c')
  poly([[-44,-4],[-30,-4],[-41,1]],'#55696f');poly([[44,4],[33,4],[41,-1]],'#4b5d62')
  if(h>.5){box(-41,-1,4,1,'#5a1212');box(36,1,3,1,'#5a1212')}
 }
 sillWear()
}
function shatter(g){
 if(!g.glass)return
 g.glass=false
 shardPiles.push(g)
reportNoise(g,440)
 if(dist(g,p)>720*view())return
 playFX('pane',.82,g,.91+rnd(.16))
 for(let i=0;i<28;i++){
 let t=(rnd(2)-1)*(g.span-2),pt=gateStep(g,0,t)
 splinters.push({glass:true,x:pt.x,y:pt.y,vx:rnd(235)-118,vy:rnd(235)-118,a:rnd(pi),spin:rnd(40)-20,z:42+rnd(94),len:1+rnd(5),w:.6+rnd(2),tint:'#a0d3e0bb',start:time,life:1.3+rnd(2)})
 }
}
function openSill(g){return g?.window&&!g.glass&&!g.h}
function vaultClear(v){
 return openSill(v.g)&&!playerBlocked(v.x,v.y)&&line(v.from,v,10,15)&&clearRoute(v.from,v,v.g)
}
function clearSillCrowd(v){
 let g=v.g
 for(let m of z){
 if(m.h<=0)continue
 let climbing=m.climb?.g===g,r=(m.heavy?32:contactSize[m.k])+2
 if(!climbing&&(dist(m,v)>=r||!line(v,m,0)||!clearRoute(v,m)))continue
 // A climber yields the sill to the player. Keep it on its original side.
 let from=climbing?m.climb:m
 let angle=Math.atan2(from.y-v.y,from.x-v.x)
 if(dist(from,v)<1)angle=Math.atan2(v.y-g.y,v.x-g.x)
 let best=null
 for(let delta of [0,.38,-.38,.8,-.8,1.25,-1.25,1.7,-1.7,2.2,-2.2,Math.PI]){
 let x=v.x+Math.cos(angle+delta)*r,y=v.y+Math.sin(angle+delta)*r
 if(blocked(x,y,10)||overlapsGate(g,x,y)||!line(from,{x,y},10,15)||!clearRoute(from,{x,y}))continue
 best={x,y};break
 }
 if(!best&&climbing)best=from
 if(best){m.x=best.x;m.y=best.y}
 m.climb=m.pounce=m.charging=null;m.lift=m.wind=m.flight=m.charge=0;m.goal=null;m.rethink=0
 m.pushed=time+.18
 }
}
function vaultWindow(g){
 if(!openSill(g)||tearing||p.vaulting||p.h<=0)return
 let side=Math.sign(-gateLocal(g,p.x,p.y)[0])
 if(!side||dist(g,p)>(g.span||48)+20)return say('Move closer to the window')
 let to=gateStep(g,side*22,0),v={g,from:{x:p.x,y:p.y},x:to.x,y:to.y,t:0}
 if(!vaultClear(v))return say('Window blocked')
 if(p.slide||!exert('vault'))return
 p.vaulting=v;p.hit=Math.max(p.hit,.31);fire=false;playFX('step',.42,p,.87)
}
// Vault perk: clear anything below eye level (furniture, luggage, bins, wrecks)
// and standing barricades in doorways. Walls, cars, machines, doors and windows still stop you.
function vaultDirection(){
 let mx=(keys.d?1:0)-(keys.a?1:0),my=(keys.s?1:0)-(keys.w?1:0)
 return mx||my?Math.atan2(my,mx):aimAngle()
}
function vaultSpot(a=vaultDirection()){
 if(!p.vault||p.vaulting||tearing||p.h<=0)return null
 let ux=Math.cos(a),uy=Math.sin(a),hit=0
 for(let r=3;r<=24;r+=1.5)if(playerBlocked(p.x+ux*r,p.y+uy*r)){hit=r;break}
 if(!hit)return null
 for(let r=hit+2;r<=hit+106;r+=2){
  let x=p.x+ux*r,y=p.y+uy*r
  if(playerBlocked(x,y)||playerBlocked(x+ux*3,y+uy*3))continue
  let q={x,y},gate=null
  if(!line(p,q,0,1|2|8|16))return null
  for(let g of doors){
   if(!g.h&&!g.window)continue
   let [u]=gateLocal(g,p.x,p.y),[w]=gateLocal(g,x,y)
   if(u*w>0||u===w)continue
   let tt=u/(u-w),cross=gateLocal(g,p.x+tt*(x-p.x),p.y+tt*(y-p.y))[1]
   if(Math.abs(cross)>=(g.span||48)+2)continue
   if(g.window||g.wood||g.cell)return null
   gate=g
  }
  if(!gate&&!(solidsBetween(p,q)&4))return null
  if(!gate&&(+p.vault||0)<2)return null
  if(z.some(m=>m.h>0&&!m.hidden&&dist(m,q)<(m.heavy?30:contactSize[m.k]-4)))return null
  return {from:{x:p.x,y:p.y},x,y,t:0,over:true,gate,time:gate?.36:.26+r/360}
 }
 return null
}
function solidsBetween(a,b){
 let dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2),bits=0
 for(let j=1;j<n;j++)bits|=solids[(Math.floor(a.y+dy*j/n)+OY)*X+Math.floor(a.x+dx*j/n)+OX]
 return bits
}
function vaultOver(){
 let v=vaultSpot()
 if(!v)return
 if(p.slide||!exert('vault'))return
 p.vaulting=v;fire=false;playFX('step',.38,p,.95)
 if(v.gate)playFX('drag',.2,p,1.3)
}
function advanceVault(dt){
 let v=p.vaulting,t=v.t=Math.min(1,v.t+dt/(v.time||.3)),k=t*t*t*(10+t*(-15+6*t))
 p.x=v.from.x+(v.x-v.from.x)*k;p.y=v.from.y+(v.y-v.from.y)*k;p.lift=13*16*t*t*(1-t)*(1-t)
 if(t<1)return
 p.vaulting=null;p.lift=0
 if(v.over){
  if(playerBlocked(v.x,v.y)||z.some(m=>m.h>0&&!m.hidden&&dist(m,v)<(m.heavy?30:contactSize[m.k]-4))){
   Object.assign(p,v.from);return
  }
  if(p.ranks.Vault)landingShock(60+12*(p.ranks.Vault-1),0)
  p.landed=time
  playFX('step',.5,p,.82);shake=Math.max(shake,.8);return
 }
 if(!vaultClear(v)){Object.assign(p,v.from);return}
 p.landed=time;clearSillCrowd(v);if(!lab.f0&&p.h>0){p.peace=0;p.h=Math.max(1,p.h-(+p.vault>=3?5:10));p.hit=Math.max(p.hit,.16)}
 playFX('step',.62,p,.75);playFX('flesh',.25,p,1.12);shake=Math.max(shake,1.6)
}
function climbFrame(m,dt){
 let q=m.climb
 if(!q)return false;if(p.vaulting?.g===q.g)return true
 let f=Math.min(1,q.t+dt/q.duration),k=f*f*(3-2*f)
 let x=q.x+(q.tx-q.x)*k,y=q.y+(q.ty-q.y)*k
 if(!q.g.h&&touchesPlayer(m,x,y)&&line(m,p,0)){strikePlayer(m,dt);return true}
 if(q.g.h||blocked(x,y,10)||touchesPlayer(m,x,y)){
 m.climb=null;m.lift=0;m.rethink=0
 return false
 }
 m.x=x;m.y=y;m.lift=(q.tumble?16:10)*Math.sin(pi*f);q.t=f
 if(f===1){(m.usedSills??=new Map()).set(q.g,time);m.climbLog=(m.climbLog||[]).filter(t=>time-t<60);m.climbLog.push(time);m.breachPlan=null;m.windowCooldown=time+(m.climbLog.length>=2?120:20);m.lift=0;m.climb=null;m.goal=null;m.rethink=0;if(q.tumble&&knockDown(m,Math.atan2(q.ty-q.y,q.tx-q.x))){
   const f=m.trip;f.cause='window';f.pace=72;f.t=f.run;f.riseAt=f.land+.42
  }else if(dist(m,p)<340)playFX('step',.32,m,.82)}
 return true
}
function paneCrowd(m,g){
 let [side]=gateLocal(g,m.x,m.y),count=0
 for(let n of z)if(n.h>0&&!n.rise&&gateLocal(g,n.x,n.y)[0]*side>0&&dist(n,g)<105&&line(n,g,10,15)&&++count>=5)return true
 return false
}
// Count every arrival, including horde members. Special enemies keep their own AI.
function assignWindowRole(m){
 let stats=p.windowRoles??={total:0,assigned:0}
 stats.total++
 m.breaker=false
 let due=stats.assigned*20<stats.total
 if(m.stalker||m.heavy){
 if(!due)return
 m=z.find(n=>n.h>0&&!n.breaker&&!n.stalker&&!n.heavy)
 if(!m)return
 }else if(!due&&rnd(1)>=.05)return
 m.breaker=true;stats.assigned++
}
// A zombie breach gives listeners an exact entry point in addition to the area noise.
function rallyBreach(g,source){
 let side=Math.sign(gateLocal(g,source.x,source.y)[0])
 let approach=gateStep(g,side*27,0)
 let origin=inside(approach.x,approach.y),exit=g.window?null:gateStep(g,-side*26,0)
 for(let m of z){
  if((m===source&&g.window&&!g.glass)||m.h<=0||m.heavy||m.stalker||m.climb||m.windowCooldown>time||dist(m,g)>440||time-(m.usedSills?.get(g)??-99)<90)continue
  if(side*gateLocal(g,m.x,m.y)[0]<=0||g.window&&inside(m.x,m.y)!==origin)continue
  if(m.breachPlan?.approach&&dist(m,m.breachPlan.g)<dist(m,g))continue
  // Infected with fresh news of you only follow a breach that leads to where you are.
  let a=m.party,fresh=m.tracking||m.mustReach||time-(a?.heardPlayer??-99)<30||time-(a?.lastSeen?.seenAt??-99)<30
  if(fresh&&!(g.window?occupiedDoor(g,inside(p.x,p.y)):inside(exit.x,exit.y)&&inside(exit.x,exit.y)===inside(p.x,p.y)))continue
  m.breachPlan={g,approach,exit,path:null,check:time,until:time+18}
  if(m.bashing===g||crewClear(m,approach))m.bashing=null
  m.rethink=0
 }
}
function seekBreach(m,last){
 if(m.flight>0||m.wind>0||time<(m.windowCooldown||0))return
 let plan=m.breachPlan
 if(plan){
 let {g,path}=plan
 if(time>plan.until||g.protectedUntil>time||plan.approach&&g.h||plan.exit&&dist(m,plan.exit)<8||
    plan.home&&(g.window&&g.glass||time>=plan.check&&inside(p.x,p.y)!==plan.home)||
    m.tracking&&time>=plan.check&&line(m,p)&&clearRoute(m,p)){
 m.breachPlan=null;m.goal=null;m.rethink=0
 }else{
 // Share the hunt pathfinding budget when a crowd hears the same break.
 if(!path){
  if(dist(m,g)<32&&line(m,g,10,15)&&(!plan.exit||crewClear(m,plan.exit)))path=[]
  else if(crewClear(m,plan.approach))path=[plan.approach]
  else{
   if(routeBudget<=0)return
   routeBudget--
   path=raidPath(m,plan.approach,crewClear)
   if(!path){m.breachPlan=null;m.rethink=0;return}
  }
  plan.path=path
 }
 while(path.length&&dist(m,path[0])<(plan.home?.5:7))path.shift()
 let q=path[0]||plan.exit||g
 if(time>=plan.check){
 plan.check=time+.3
 if(plan.home?(!line(m,q,10,15)||!clearRoute(m,q,g)):(path.length||plan.exit)?!crewClear(m,q):!line(m,g,10,15)){
 m.breachPlan=null;m.goal=null;m.rethink=0
 return
 }
 }
 return q
 }
 }
 if(!m.breaker||time<(m.scanSill||0))return
 m.scanSill=time+.65+rnd(.55)
 let lead=m.group?.leader||m,tracing=m.tracking||last||lead.tracking
 let t=tracing?p:lead.party?.target
 if(!t)return
 let home=inside(t.x,t.y),here=inside(m.x,m.y)
 let sweep=!tracing&&!here&&!home
 // A house is swept through its windows once per search target, not over and over.
 if(!tracing&&m.sweptTarget===t)return
 if(here&&here===home||!sweep&&line(m,t)&&clearRoute(m,t))return
 let candidates=[]
 for(let g of doors){
 if(!g.window||g.protectedUntil>time||dist(m,g)>520||dist(t,g)>(sweep?200:650))continue
 // Never go straight back through a window just used: that was the in-and-out loop.
 if(time-(m.usedSills?.get(g)??-99)<90)continue
 let side=Math.sign(gateLocal(g,m.x,m.y)[0])
 if(!side||!sweep&&side*gateLocal(g,t.x,t.y)[0]>=0)continue
 let near=gateStep(g,side*27,0),far=gateStep(g,-side*27,0)
 if(blocked(near.x,near.y,10)||blocked(far.x,far.y,10)||!line(near,far,10,15))continue
 let destination=inside(far.x,far.y)
 if(inside(near.x,near.y)!==here||(sweep?!destination:destination!==home))continue
 let direct=crewClear(m,near)
 if(!direct&&m.group&&m.group.leader!==m)continue
 let cost=dist(m,near)+.45*dist(t,far)+(direct?0:125)+(g.h?240:g.glass?30:0)
 candidates.push({g,near,direct,cost})
 }
 candidates.sort((a,b)=>a.cost-b.cost)
 for(let {g,near,direct} of candidates){
 if(!direct&&routeBudget<=0)continue
 let path
 if(direct)path=[near]
 else{routeBudget--;path=raidPath(m,near,crewClear)}
 if(!path)continue
 if(dist(m,g)<32&&line(m,g,10,15))path=[]
 m.breachPlan={g,path,check:time+.3,until:time+20}
 if(!tracing)m.sweptTarget=t
 return path[0]||g
 }
}


function breachTarget(m,t=p){
 if(time<(m.windowCooldown||0))return
 for(let g of doorsNear(m.x-104,m.y-104,m.x+104,m.y+104))if(g.window&&!(g.protectedUntil>time)){
 let a=-gateLocal(g,m.x,m.y)[0],b=gateLocal(g,t.x,t.y)[0]
 if(a*b<=0||dist(m,g)>104||!line(m,g,10,15)||!line(g,t,10,15)||time-(m.usedSills?.get(g)??-99)<90)continue
 const u=gateLocal(g,m.x,m.y)[1],v=gateLocal(g,t.x,t.y)[1]
 if(Math.abs((b*u+a*v)/(a+b))<=(g.span||48)||!g.glass||m.breaker||paneCrowd(m,g))return g
 }
}
function enterSash(m,g,a,dt){if(p.vaulting?.g===g)return
 if(g.glass){
 if(charged(m,g,dt)){
 damagePane(g,12)
 if(!g.glass)rallyBreach(g,m)
 }
 return
 }
 if(m.recovery>0)return
 let side=Math.sign(a),{x:tx,y:ty}=gateStep(g,side*19,0)
 if(!line(m,{x:tx,y:ty},10,15)||blocked(tx,ty,10)){m.rethink=0;return}
 const tumble=!m.heavy&&m.k!==2&&(m.k===1||m.stagger>0||rnd(1)<.38)
 m.climb={g,tumble,x:m.x,y:m.y,tx,ty,t:0,duration:(m.k===2?1.06:tumble?.49:.72)+rnd(.16)}
 m.a=Math.atan2(ty-m.y,tx-m.x)
}

