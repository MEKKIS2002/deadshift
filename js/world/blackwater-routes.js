// Temporary clusters share the city's vehicle physics, search, damage and path masks.
const roadIncidents=[]
function clearRaidRoutes(){
 if(!roadIncidents.length)return
 for(const scene of roadIncidents)for(const obj of scene.parts){
  if(!obj.broken)carMask(obj,false)
  changedBodies.delete(obj)
  for(const list of obj.kind?[movers,streetSites]:[cars]){
   const i=list.indexOf(obj)
   if(i>=0)list.splice(i,1)
  }
 }
 roadIncidents.length=0
 streetGrid=guide=null
}
function rollBlackwaterRoutes(random=Math.random){
 if(mapName!=='city'||roadIncidents.length)return
 const routes=streets.filter(r=>r.len>320&&r.r>=45)
 // Lamp heads overhang the street. Only the narrow pavement base occupies ground.
 const posts=lights.filter(l=>l.post)
 const avoid=[...doors,...vents,...stations,...floorGuns,...caches,...loot]
 const kinds=['checkpoint','spill','works','collision','rollover']
 const start=Math.floor(random()*kinds.length)
 // Bound setup work and distribute incidents across districts. The empty perimeter
 // around each footprint preserves a continuous walkable detour on every side.
 for(let n=0;n<520&&roadIncidents.length<16;n++){
  const r=routes[Math.floor(random()*routes.length)],along=130+random()*(r.len-260)
  const side=random()<.5?-1:1,offset=side*(r.r-46)
  const x=Math.round(r.x+along*r.dx-offset*r.dy),y=Math.round(r.y+along*r.dy+offset*r.dx)
  const kind=kinds[(start+roadIncidents.length)%kinds.length],a=Math.atan2(r.dy,r.dx)+(side<0?pi:0)
  const frame=frameOf({x,y,rx:kind==='collision'?116:97,ry:49,turn:a})
  if(dist(p,frame)<165||nearWater(frame,90)||inside(x,y)||inDrain(frame)||roadIncidents.some(q=>dist(q,frame)<500))continue
  if(extractSites.some(q=>dist(q,frame)<q.r+220)||avoid.some(q=>containsBody(frame,q.x,q.y,54)))continue
  if(posts.some(l=>containsBody(frame,l.baseX,l.baseY,12)))continue
  if(!bodyPixels(frame,30,solids,0)||!bodyPixels(frame,20,pads,0))continue
  placeRouteScene(frame,a,kind,random)
 }
 streetGrid=guide=null
}
function drawRouteMarks(){
 for(const q of roadIncidents)if(Math.abs(q.x-p.x)<530*view()+150&&Math.abs(q.y-p.y)<315*view()+150){
  rot(q.x,q.y,q.a,()=>{
   if(q.kind==='collision'||q.kind==='rollover'){
    for(const s of [-1,1])for(const y of [-16,16])for(let j=0;j<16;j++)
     box(s*(64+j*5),y-j*.9,5,4,'#12161980')
    for(let j=0;j<25;j++)box(Math.sin(j*51)*19,Math.cos(j*13)*32,2+j%4,2,j%3?'#93b7b994':'#201d1a')
   }else if(q.kind==='checkpoint'||q.kind==='works'){
    for(let j=0;j<4;j++){
     const x=-82+j*22,y=-48-j*3
     box(x-6,y-4,13,11,'#16191a');box(x-5,y-4,10,8,'#bc5b2c')
     box(x-3,y-6,6,7,'#e09542');box(x-3,y-4,6,2,'#e2dacf');box(x-1,y-7,3,2,'#743620')
    }
   }
  })
 }
}

function placeRouteScene(frame,a,kind,random){
  const {x,y}=frame,parts=[],scene={x,y,a,kind,parts}
  function add(u,v,angle,type,w,h,color){
   const pt=worldPoint(frame,u,v),x=Math.round(pt.x),y=Math.round(pt.y)
   const obj={x,y,ox:x,oy:y,turn0:a+angle,rx:w/2,ry:h/2,small:type==='case',fixedAngle:true,looted:false,dx:0,dy:0,vx:0,vy:0,grind:0}
   if(type==='car'||type==='police'){
    Object.assign(obj,{v:false,model:Math.floor(random()*4),police:type==='police',color,armed:type==='car'&&random()<.2,on:kind==='checkpoint',timer:0})
    cars.push(obj)
   }else{
    Object.assign(obj,{kind:type,w,h,tint:color,active:true,name:type==='rollover'?'Overturned delivery truck':type==='baggage'?'Baggage trolley':type==='case'?'Lost suitcase':type==='crates'?'Wooden crate':type==='aid'?'Medical case':'Freight'})
    movers.push(obj);streetSites.push(obj)
   }
   bodyInit(obj);carMask(obj,true);changedBodies.add(obj);parts.push(obj)
  }
  if(kind==='rollover'){
   add(0,0,0,'rollover',150,54,random()<.5?'#b2ac95':'#607986')
  }else if(kind==='seating'){
   add(0,0,0,'seating',112,34,random()<.5?'#346072':'#74433c')
  }else if(kind==='baggage'){
   add(-20,0,0,'baggage',76,40,'#727b80')
   add(38,4,.23,'case',26,20,'#895442')
  }else if(kind==='checkpoint'){
   add(-29,0,.48,'police',102,46,'#263647')
   add(57,22,0,'aid',58,34,'#536558')
  }else if(kind==='collision'){
   add(-57,-2,.37,'car',102,46,'#8a4946')
   add(58,1,pi-.39,'car',102,46,'#657789')
  }else if(kind==='spill'){
   add(-48,6,-.12,'cargo',86,54,'#546b75')
   add(24,-16,.19,'crates',42,40,'#94704d')
   add(68,20,-.15,'crates',38,36,'#826148')
  }else{
   add(-25,14,.04,'works',114,54,'#a06434')
   add(68,-14,.15,'crates',46,40,'#95734c')
  }
  roadIncidents.push(scene)
}

// Keep the original starting sector. Only move along a fully clear approach,
// so each insertion remains connected to the authored entry.
function varyInsertion(random){
 const origin={x:p.x,y:p.y}
 const directions=random()<.5?[1,-1]:[-1,1]
 for(const sign of directions){
  const reach=120+Math.floor(random()*260)
  let clear=0
  for(let d=4;d<=reach;d+=4){
   const x=origin.x+sign*d
   if(playerBlocked(x,p.y)||playerBlocked(x,p.y-18)||playerBlocked(x,p.y+18))break
   if(d>=80&&!blocked(x+sign*22,p.y,10)&&!doors.some(g=>dist(g,{x,y:p.y})<75))clear=d
  }
  if(clear){p.x+=sign*(80+4*Math.floor(random()*((clear-80)/4+1)));return}
 }
}
function rollRaidLayout(random=Math.random){
 // Pre-existing damage can open a route but must never bypass a keyed door.
 const airport=mapName==='westbridge',city=mapName==='city'
 for(const g of doors){
  if(g.cell||g.code||g.steel||g.auto||g.noBarricade||g.metal||g.angled||g.stake||
     strongrooms.some(r=>r.x===g.x&&r.y===g.y))continue
  if(g.window&&g.glass&&!g.h&&!airport&&g.outer&&random()<.23){
   const from=gateStep(g,-22,0),to=gateStep(g,22,0)
   if(playerBlocked(from.x,from.y)||playerBlocked(to.x,to.y))continue
   if(random()<.45){g.paneHP=45;continue}
   g.glass=false
   if(vaultClear({from,g,...to})){
    g.paneHP=0;shardPiles.push(g)
    if(random()<.3)g.h=Math.ceil(gateMax(g)*.48)
   }
   else g.glass=true
  }else if(g.wood&&random()<.16){
   if(random()<.5){g.wood=false;g.wasDoor=true;g.h=g.leaf=0}
   else{g.leaf=Math.ceil(g.leaf*.42);if(g.h)g.h=g.leaf}
  }
 }
 if(city)return
 varyInsertion(random)
 const avoid=[...doors,...stations,...loot,...floorGuns,...furnitureLoot,...strongrooms,
  ...(airport?[]:[...sunFuel,...sunSwitches])]
 const pool=airport?entrySites:roadGraph
 // Westbridge uses interior aisle markers. Never place road vehicles on the apron.
 const choices=pool.filter(q=>{
  if(airport)return ['Arrivals','Departures','Rotunda','Screening'].includes(inside(q.x,q.y)?.name)
  return q.y>sunY+1280&&q.y<sunY+1480&&q.x>sunX-785&&q.x<sunX+1580
 })
 // Pick a different mix as well as different positions. The first scene is
 // the map's signature prop, followed by a sample without replacement.
 const deck=airport?['seating','baggage','seating','baggage','seating','baggage','seating','baggage','seating']:
  ['works','checkpoint','spill','collision','rollover']
 const limit=airport?9:3
 for(let tries=0;choices.length&&tries<180&&roadIncidents.length<limit;tries++){
  const {x,y}=choices.splice(Math.floor(random()*choices.length),1)[0]
  const kind=deck.at(-1)
  const angle=(random()-.5)*.46+(airport&&random()<.5?pi/2:0)+(random()<.5?pi:0)
  const f=frameOf({x,y,rx:airport?60:kind==='collision'?120:96,ry:airport?23:49,turn:angle})
  if(dist(p,f)<220||extractSites.some(q=>dist(q,f)<q.r+225)||roadIncidents.some(q=>dist(q,f)<(airport?540:395)))continue
  if(avoid.some(q=>containsBody(f,q.x,q.y,70)))continue
  if(airport&&westBelts.some(b=>x-westX>b.minX-135&&x-westX<b.maxX+135&&y-westY>b.minY-135&&y-westY<b.maxY+135))continue
  if(airport&&westWalks.some(w=>{
   const dx=x-westX-w.x,dy=y-westY-w.y,u=dx*w.tx+dy*w.ty
   return u>-120&&u<w.len+120&&Math.abs(dy*w.tx-dx*w.ty)<155
  }))continue
  // An empty ring of padded collision pixels guarantees a walkable detour.
  if(!bodyPixels(f,36,pads,0)||!bodyPixels(f,36,solids,0))continue
  placeRouteScene(f,angle,kind,random)
  deck.pop()
  if(deck.length>1){
   const index=Math.floor(random()*deck.length)
   ;[deck[index],deck[deck.length-1]]=[deck[deck.length-1],deck[index]]
  }
 }
 streetGrid=guide=null
 refreshTrafficLinks()
}
