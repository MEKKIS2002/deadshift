function streetDrains(){
 const sites=[]
 for(let road of streets){
 let {x,y,u,v,r}=road,len=Math.hypot(u-x,v-y),cs=(u-x)/len,sn=(v-y)/len
 for(let d=78;d<len-50;d+=66)for(let sign of [-1,1]){
 let lateral=sign*(r*.49)
 let q={x:Math.round(x+cs*d-sn*lateral),y:Math.round(y+sn*d+cs*lateral),angle:Math.atan2(sn,cs)}
 if(q.x<44-OX||q.x>X-OX-44||q.y<44-OY||q.y>1975||q.x>1990&&q.x<2350||shelter(q))continue
 if(fixtures.some(s=>dist(s,q)<86)||blocked(q.x,q.y,10)||doors.some(g=>dist(g,q)<102)||dist(q,marketSpawn)<95)continue
 if(!nodes.some(n=>dist(n,q)<720&&line(n,q)))continue
 if([0,1,2,3,4,5,6,7].some(i=>blocked(q.x+22*Math.cos(i*pi/4),q.y+22*Math.sin(i*pi/4),10)))continue
 sites.push(q)
 }
 }
 while(vents.length<70&&sites.length){
 let best=-1,index=0
 for(let j=0;j<sites.length;j++){
 let score=vents.length?Math.min(...vents.map(b=>dist(b,sites[j]))):-dist(sites[j],{x:1720,y:980})
 if(score>best||j===0){index=j;best=score}
 }
 let q=sites.splice(index,1)[0];q.open=-10;vents.push(q)
 }
}
function drainLid(){
 dot(1,2,16,'#060911bc');dot(0,0,15,'#7b7970');dot(0,.7,14.6,'#262d34');dot(0,0,13.2,'#46494a')
 for(let i=0;i<16;i++)rot(0,0,pi*i/8,()=>{box(11,-1,2,2,'#1a2026');box(11,-1,1,1,'#8a8376')})
 dot(0,0,10.6,'#191f27');dot(0,0,9.7,'#383e42')
 rot(0,0,.69,()=>{
 for(let j=-8;j<9;j+=4)for(let i=-8;i<9;i+=4)if(i*i+j*j<84){
 box(i-1,j-1,3,3,'#21252a');box(i-1,j-1,2,2,'#555957');box(i-1,j-1,2,1,'#75736a')
 }
 })
 for(let s of [-1,1]){box(-2,s*11-1,5,3,'#090f19');box(-2,s*11+2,5,1,'#73736c')}
}
const manholeSprites=[]
// 0: the open shaft and frame, 1: the lid. Both are painted once.
function manholeArt(k){
 if(manholeSprites[k])return manholeSprites[k]
 let art=document.createElement('canvas');art.width=art.height=42
 let old=ctx;ctx=art.getContext('2d');ctx.translate(21,21)
 if(k)drainLid()
 else{dot(0,0,19,'#0d141a');dot(0,0,18,'#706960');dot(0,.6,17.3,'#303031');dot(0,0,15.8,'#030710')
 for(let j=0;j<8;j++)rot(0,0,j*pi/4,()=>{box(16,-1,2,2,'#171c23');box(14,-1,2,1,'#817669')})}
 ctx=old;return manholeSprites[k]=art
}
function manholes(){
 for(let q of vents)if(dist(q,p)<630*view())rot(q.x,q.y,q.angle,()=>{
 let t=time-q.open,slide=clamp(Math.min(t/.32,(1.48+(q.hold||0)-t)/.4),0,1)
 slide=slide*slide*(3-2*slide)
 c.drawImage(manholeArt(0),-21,-21)
 rot(-28*slide,-6*slide,slide*.43,()=>{c.scale(1,1-.17*Math.sin(slide*pi));c.drawImage(manholeArt(1),-21,-21)})
 })
}
function emerging(m,t){
 if(!m.rise)return actor(m,false,t);if(m.source?.street)return
 let f=clamp((1-m.rise-.15)/.85,0,1),q=m.source
 if(!f)return
 let r=design(m),a=infectedArt(r)
 rot(q.x,q.y,m.a,()=>{
 let lift=clamp((f-.18)/.82,0,1),s=lift*lift*(3-2*lift)
 c.save();c.beginPath();c.arc(0,0,15+14*s,0,pi*2);c.clip()
 if(s>.04){stamp(a.torso,-4,0,0,.22+.78*s)}
 for(let sign of [-1,1]){
 if(m.lost&(sign<0?1:2))continue
 let reach=clamp(f*4-(sign===1?.55:0),0,1)
 if(!reach)continue
 let hx=reach*12,hy=sign*(9+Math.sin(f*pi)*3)
 joint(a.sleeve,-1,sign*5,4,hy)
 joint(a.forearm,4,hy,hx,hy)
 stamp(a.hand,hx,hy,-sign*.4,reach)
 }
 if(s>.01)stamp(a.live,-3+4*s,0,0,.35+.65*s)
 c.restore()
 })
}

let openVents=[]
citySteps.push(()=>{
 streetDrains()
 openVents=vents.filter(v=>!blocked(v.x,v.y,10)&&joinsNetwork(v))
})
// A door closed or rebuilt on top of an infected must not trap it in the frame.
function unwedge(m){
 let near=doorsNear(m.x-60,m.y-60,m.x+60,m.y+60)
 for(let g of near){
  if(!g.h||g.window||Math.abs(m.x-g.x)>60||Math.abs(m.y-g.y)>60)continue
  let [a,b]=gateLocal(g,m.x,m.y)
  if(Math.abs(a)>=11||Math.abs(b)>(g.span||48))continue
  let ref=m.goal||m.source||p,side=Math.sign(a)||Math.sign(gateLocal(g,ref.x,ref.y)[0])||1
  // Slide along the same face when the jamb or nearby props block the
  // direct escape. Never teleport across the leaf to resolve an overlap.
  for(const offset of [0,8,-8,16,-16,24,-24]){
   const q=gateStep(g,side*18,clamp(b+offset,-(g.span||48)+4,(g.span||48)-4))
   if(blocked(q.x,q.y,10)||touchesPlayer(m,q.x,q.y)||!line(m,q,0)||!clearRoute(m,q,g))continue
   m.x=q.x;m.y=q.y;m.goal=null;m.rethink=0;return
  }
  m.goal=null;m.rethink=0;return
 }
}
const FREE_COS=Float64Array.from({length:24},(_,i)=>Math.cos(pi/2+i*pi/12))
const FREE_SIN=Float64Array.from({length:24},(_,i)=>Math.sin(pi/2+i*pi/12))
const FREE_RADII=[4,8,12,16,24,32,44,56,72,92,112,128]
function freeZombie(m){
 if(time<(m.freeCool||0)&&m.freeX===m.x&&m.freeY===m.y&&m.freeRev===cellRevision){m.goal=null;m.rethink=0;return}
 let room=shelter(m),spot
 for(let q of stations)if(machineLocations[q.type]&&Math.abs(q.x-m.x)<34&&Math.abs(q.y-m.y)<44){
 let front={x:q.x,y:q.y+54}
 if(!blocked(front.x,front.y,10)&&dist(front,p)>31&&clearRoute(m,front))spot=front
 }
 for(let ri=0;ri<FREE_RADII.length&&!spot;ri++){
  const radius=FREE_RADII[ri],angStep=radius<=16?2:1
  for(let i=0;i<24;i+=angStep){
   const qx=Math.round(m.x+radius*FREE_COS[i]),qy=Math.round(m.y+radius*FREE_SIN[i])
   if(blocked(qx,qy,10)||(qx-p.x)**2+(qy-p.y)**2<1024)continue
   const q={x:qx,y:qy}
   if(shelter(q)!==room||!clearRoute(m,q))continue
   if(joinsNetwork(q)){spot=q;break}
  }
 }
 if(!spot){
  let bestD=Infinity
  for(const v of openVents){
   if((v.x-p.x)**2+(v.y-p.y)**2<=10000||blocked(v.x,v.y,10))continue
   const d=(v.x-m.x)**2+(v.y-m.y)**2
   if(d<bestD){bestD=d;spot=v}
  }
 }
 if(!spot){m.freeCool=time+.25;m.freeX=m.x;m.freeY=m.y;m.freeRev=cellRevision;m.goal=null;m.rethink=0;return}
 m.x=spot.x;m.y=spot.y;m.goal=null;m.rethink=m.wind=m.flight=m.lift=0
}
// Keep the opening five waves familiar. From wave six increase the number of attackers
// and shorten the gaps between pushes without changing the HP of individual infected.
let hordeQueue=[],wavePlan
const hordeRules={spacing:17.5,speed:.85,health:.85,damage:10}
