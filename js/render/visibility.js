function fadeSeen(q,now,key='_fa'){
 let t=performance.now(),tk=key+'t',dt=Math.min(.1,(t-(q[tk]??t))/1000);q[tk]=t
 let a=q[key]??(now?1:0);a+=((now?1:0)-a)*Math.min(1,dt*(now?13:3.4));q[key]=a
 return a<.015?0:a
}
// Partly visible counts: test the centre and the corners of a small footprint.
const sightCorner={x:0,y:0}
function seenWide(q,r=13){
 if(inSight(q))return true
 if(Math.abs(q.x-p.x)>(480+Math.abs(lookX))*view()+r||Math.abs(q.y-p.y)>(270+Math.abs(lookY))*view()+r||q.used)return false
 for(let i=0;i<4;i++){
  sightCorner.x=q.x+(i&1?r:-r);sightCorner.y=q.y+(i&2?r:-r)
  if(lit(sightCorner)&&clearSight(sightCorner))return true
 }
 return false
}
function seenAlpha(q,r){return fadeSeen(q,seenWide(q,r))}
function faded(q,a,fn){if(a<=0)return;c.save();c.globalAlpha*=a;fn();c.restore()}
// A door counts as seen if any part of its span is.
function doorSeen(g){
 if(clearSight(g))return true
 let s=(g.span||48)*.8
 for(let k of [-1,-.5,.5,1])if(clearSight(gateStep(g,0,k*s)))return true
 return false
}
function inSight(q){
 let dx=q.x-p.x,dy=q.y-p.y
 if(Math.abs(dx)>(480+Math.abs(lookX))*view()||Math.abs(dy)>(270+Math.abs(lookY))*view()||q.used)return false
 if(machineLocations[q.type]){
 let f={x:q.x+clamp((p.x-q.x)*.5,-22,22),y:q.y+35}
 if(lit(f)&&clearSight(f))return true
 let edge={x:q.x+(p.x<q.x?-25:25),y:q.y+clamp(p.y-q.y,-30,30)}
 return lit(edge)&&clearSight(edge)
 }
 if(q.type!=='wall')return lit(q)&&clearSight(q)
 if(q.house&&inside(p.x,p.y)!==q.house)return false
 let fx=q.face==='E'?1:q.face==='W'?-1:0,fy=q.face==='S'?1:q.face==='N'?-1:0
 if(fx||fy){
  let front={x:q.x+fx*((q.w||46)/2+4),y:q.y+fy*((q.h||20)/2+4)}
  return lit(front)&&clearSight(front)
 }
 return lit(q)&&clearSight(q)
}
function aimDistance(q){
 let t=q.type==='search'&&q.target.w?q.target:q
 let gate=q.span||q.wood!=null,machine=machineLocations[q.type]
 let w=gate?(q.v?8:q.span||48):machine?24:q.type==='crate'?25:q.type==='ammo'?21:q.type==='wall'?(q.w||46)/2:q.type==='dropped'?22:(t.w||20)/2,h=gate?(q.v?q.span||48:8):machine?35:q.type==='wall'?(q.h||20)/2:(t.h||20)/2
 let {x:ax,y:ay}=aimWorld()
 if(gate&&q.angled){
  let [a,b]=gateLocal(q,ax,ay)
  return Math.hypot(Math.max(0,Math.abs(a)-8),Math.max(0,Math.abs(b)-(q.span||48)))
 }
 return Math.hypot(Math.max(0,Math.abs(ax-t.x)-w),Math.max(0,Math.abs(ay-t.y)-h))
}
// Generous aim assist: the cursor only has to be in the general area of the object.
function aimed(q){return aimDistance(q)<=46*view()}
function lootEdges(){
 // Interaction has a little forgiveness, but the outline follows the actual object.
 const point=aimWorld(),{x,y}=point
 let painting=false
 function edge(q,w,h,angle=0){
 let dx=x-q.x,dy=y-q.y
 if(Math.abs(dx)>w+h||Math.abs(dy)>w+h)return
 let u=dx*Math.cos(angle)+dy*Math.sin(angle),v=dy*Math.cos(angle)-dx*Math.sin(angle)
 if(Math.abs(u)>w/2||Math.abs(v)>h/2||!lit(point)||!(clearSight(point)||inSight(q)))return
 if(!painting){
  painting=true;c.save();clipView();c.lineWidth=1.15*view();c.strokeStyle='rgba(255,255,255,.88)'
 }
 rot(q.x,q.y,angle,()=>c.strokeRect(-w/2-1,-h/2-1,w+2,h+2))
 }
 for(let t of movers)if(canSearch(t))edge(t,t.w,t.h,t.turn)
 for(let t of furnitureLoot)if(!t.looted)edge(t,t.w,t.h)
 for(let t of cars)if(!t.wreck&&!t.looted&&Math.abs(t.x-x)<160&&Math.abs(t.y-y)<160)edge(carFace(t,true),t.v?36:10,t.v?10:36,t.turn)
 for(let t of loot)if(!t.used)edge(t,32,28)
 for(let t of caches)if(!t.fall)edge(t,42,25)
 for(let t of stations)if(!t.used){
 if(t.type==='crate')edge(t,50,28)
 else if(t.type==='wall'){if(!t.house||inside(p.x,p.y)===t.house)edge(t,t.w||46,t.h||20)}
 else edge(t,48,68)
 }
 for(const t of deployed)if(t.i===6)edge(t,30,30)
 const target=nearestGroundItem()
 if(target)edge(target,target.w||(target.type==='dropped'?46:24),target.h||22,target.angle)
edge(broker,132,24)
 for(let t of drops)if(!t.toss)edge({x:t.x,y:t.y-(t.height||0)},20,13,t.angle)
 if(painting)c.restore()
}















function nearestGroundItem(){
 const cursor=aimWorld()
 let nearest=Infinity,nearby=null
 function pickup(q){
  if(dist(q,p)>=52)return
  const d=dist(q,cursor)
  if(d>=nearest||!aimed(q)||!(q.onUse===recoverTripod?clearSight(q):inSight(q))||!clearRoute(p,q))return
  nearest=d;nearby=q
 }
 for(const q of floorGuns)pickup(q)
 for(const q of deployed)if(q.i===6)pickup(q)
 return nearby
}
function interactable(looting=false){
if(!looting&&dist(p,broker)<83&&p.y<3044&&aimed(broker)&&clearSight(broker))return broker
 const nearby=looting?nearestGroundItem():null
 if(nearby&&(dist(nearby,aimWorld())<=13||nearby.onUse===recoverTripod))return nearby
 // Measure to the cabinet face, so a nearby doorway cannot steal focus.
 let machine=!looting&&stations.find(q=>machineLocations[q.type]&&Math.abs(q.x-p.x)<36&&p.y>=q.y+34&&dist(q,p)<89&&aimed(q)&&inSight(q))
 if(machine)return machine
 let best,score=Infinity,distance=Infinity
 function consider(q,door=false){
  if(q.cell&&!q.h||q.auto)return
  const dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy
  if(d>=(machineLocations[q.type]?89*89:76*76))return
  const a=aimDistance(q)
  if(a>46*view()||a>score||a===score&&d>=distance)return
  if(door?line(p,q,0)&&clearSight(q):inSight(q)){best=q;score=a;distance=d}
 }
 if(looting){
  if(nearby)consider(nearby)
  for(const r of p.strongrooms||[])if(!r.gate.cell&&!r.open&&dist(p,r.box)<76&&clearRoute(p,r.box))consider(r.box)
  for(const q of p.dispatch?.sites||[])if(!q.active&&!q.done&&dist(q,p)<76&&clearRoute(p,q))consider(q)
  const survivor=p.events?.[2]
  if(survivor&&!survivor.following)consider(survivor)
  for(const q of caches)if(!q.fall)consider(q)
  for(const q of stations)if(q.type==='crate')consider(q)
  for(const q of loot)if(!q.used)consider(q)
  for(const q of searches())consider(q)
 }else{
  if(mapName==='sunburn')for(const q of sunSwitches)consider(q)
  for(const q of stations)if(q.type!=='crate')consider(q)
  for(const q of doors)consider(q,true)
 }
 return best
}
const shade=document.createElement('canvas'),sc=shade.getContext('2d'),rays=Array.from({length:900},(_,j)=>[Math.cos(j*pi/450),Math.sin(j*pi/450)])
shade.width=900;shade.height=522
let viewPath,viewX,viewY
// Shared 96-unit doorway coordinates for sight, shadows, light and timber art.
