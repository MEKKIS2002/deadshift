// Temporary clusters share the city's vehicle physics, search, damage and path masks.
const roadIncidents=[]
function clearBlackwaterRoutes(){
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
 const kinds=['checkpoint','spill','works','collision']
 const start=Math.floor(random()*4)
 // Bound setup work and distribute incidents across districts. The empty perimeter
 // around each footprint preserves a continuous walkable detour on every side.
 for(let n=0;n<520&&roadIncidents.length<16;n++){
  const r=routes[Math.floor(random()*routes.length)],along=130+random()*(r.len-260)
  const side=random()<.5?-1:1,offset=side*(r.r-46)
  const x=Math.round(r.x+along*r.dx-offset*r.dy),y=Math.round(r.y+along*r.dy+offset*r.dx)
  const kind=kinds[(start+roadIncidents.length)%4],a=Math.atan2(r.dy,r.dx)+(side<0?pi:0)
  const frame=frameOf({x,y,rx:kind==='collision'?116:97,ry:49,turn:a})
  if(dist(p,frame)<165||nearWater(frame,90)||inside(x,y)||inDrain(frame)||roadIncidents.some(q=>dist(q,frame)<500))continue
  if(extractSites.some(q=>dist(q,frame)<q.r+220)||avoid.some(q=>containsBody(frame,q.x,q.y,54)))continue
  if(posts.some(l=>containsBody(frame,l.baseX,l.baseY,12)))continue
  if(!bodyPixels(frame,30,solids,0)||!bodyPixels(frame,20,pads,0))continue
  const parts=[],scene={x,y,a,kind,parts}
  function add(u,v,angle,type,w,h,color){
   const pt=worldPoint(frame,u,v),x=Math.round(pt.x),y=Math.round(pt.y)
   const obj={x,y,ox:x,oy:y,turn0:a+angle,rx:w/2,ry:h/2,fixedAngle:true,looted:false,dx:0,dy:0,vx:0,vy:0,grind:0}
   if(type==='car'||type==='police'){
    Object.assign(obj,{v:false,model:Math.floor(random()*4),police:type==='police',color,armed:false,on:kind==='checkpoint',timer:0})
    cars.push(obj)
   }else{
    Object.assign(obj,{kind:type,w,h,tint:color,active:true,name:type==='crates'?'Wooden crate':type==='aid'?'Medical case':'Freight'})
    movers.push(obj);streetSites.push(obj)
   }
   bodyInit(obj);carMask(obj,true);changedBodies.add(obj);parts.push(obj)
  }
  if(kind==='checkpoint'){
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
 streetGrid=guide=null
}
function drawRouteMarks(){
 for(const q of roadIncidents)if(Math.abs(q.x-p.x)<530*view()+150&&Math.abs(q.y-p.y)<315*view()+150){
  rot(q.x,q.y,q.a,()=>{
   if(q.kind==='collision'){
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
