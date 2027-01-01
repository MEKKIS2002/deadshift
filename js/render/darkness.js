// Diffuse room light is low frequency. Sample on a four-unit grid and
// interpolate the cached image, keeping the sight and collision rasters intact.
const spillStep=4
let spillRevision=0
function spillSource(room,door){
 let state=gateState(door),cache=door.window?door:room
 if(cache.light?.state===state)return cache.light
 let down=door.v?door.x<room.x:door.y<room.y,sign=down?1:-1,span=door.span||48
 let tile=document.createElement('canvas');tile.width=Math.ceil(room.w/spillStep);tile.height=Math.ceil(room.h/spillStep)
 let brush=tile.getContext('2d'),pixels=brush.createImageData(tile.width,tile.height)
 let warm=!door.window&&room.x<4100&&room.y<900,reach=door.window?118:down?163:146
 let passes=state?[-1.5,0,1.5]:[-23,-16,-9,-3,3,9,16,23]
 for(let j=0;j<tile.height;j++){
 let y=room.y+spillStep*(j+.5)
 for(let i=0;i<tile.width;i++){
 let x=room.x+spillStep*(i+.5),dx=door.v?y-door.y:x-door.x,depth=(door.v?x-door.x:y-door.y)*sign
 if(depth>reach||dx*dx+depth*depth>=reach*reach)continue
 if(Math.abs(dx)>50+depth*.75)continue
 let intensity=0
 for(let shift of passes){
 let projected=(dx*98+shift*depth)/(98+depth)
 if(Math.abs(projected)>span-1)continue
 let edge=clamp((span-Math.abs(projected))/8,0,1)
 if(state){let depth=opening(door,projected*48/span);if(!depth)continue;edge*=Math.min(1,depth/4)**.48}
 let rayStart=door.v?{x:door.x+sign*6,y:door.y+projected}:{x:door.x+projected,y:door.y+sign*6}
 let target={x,y}
 if(!line(rayStart,target,0,eyeLevel)){
 let l=Math.min(1,11/Math.max(1,depth))
 if(!line(rayStart,{x:x+(rayStart.x-x)*l,y:y+(rayStart.y-y)*l},0,eyeLevel))continue
 edge*=.7
 }
 intensity+=edge
 }
 let falloff=Math.max(0,1-Math.hypot(dx*.84,depth)/reach)
 let strength=intensity/passes.length*falloff**1.45*(state?.78:1)*(door.window?.76:1)
 let index=4*(j*tile.width+i)
 pixels.data[index]=warm?238:153;pixels.data[index+1]=warm?184:210;pixels.data[index+2]=warm?122:255;pixels.data[index+3]=Math.round(255*strength)
 }
 }
 brush.putImageData(pixels,0,0)
 spillRevision++
 return cache.light={state,tile,pixels}
}
function spillSample(l,i,j){return l?l.pixels.data[4*(j*l.tile.width+i)+3]/255:0}
function spillAt(room,q){
 let i=Math.floor((q.x-room.x)/spillStep),j=Math.floor((q.y-room.y)/spillStep)
 let alpha=spillSample(entryLight(room),i,j)
 for(let g of glazing(room))alpha=Math.max(alpha,spillSample(spillSource(room,g),i,j))
 return alpha
}
function paintSpill(dc,room,light){
 if(!light)return
 dc.globalCompositeOperation='destination-out';dc.globalAlpha=1
 dc.drawImage(light.tile,room.x,room.y,room.w,room.h)
 dc.globalCompositeOperation='source-over';dc.globalAlpha=.13
 dc.drawImage(light.tile,room.x,room.y,room.w,room.h)
}
function drawSpill(dc,rooms){
 dc.save();dc.imageSmoothingEnabled=true
 for(const room of rooms){
  paintSpill(dc,room,entryLight(room))
  for(const pane of glazing(room))paintSpill(dc,room,spillSource(room,pane))
 }
 dc.restore()
}

const bounceStops=new Map()
// Indoors the torch bounces off nearby walls and faintly lifts the rest of the room.
// The tighter the space, the stronger the spill. Outdoors nothing comes back.
function bounce(g){
 if(spectating()||lampDown()>.6||p?.torchOff)return
 let a=aimAngle(),reach=(has('lamp')?397:305)*view()*aimScale()[0]
 let hit=Math.min(beamDistance(a),reach),k=clamp(1-(hit-40)/(reach*.95),0,1)*(1-lampDown())
 if(k<.04)return
 let x=Math.cos(a)*hit*.78,y=Math.sin(a)*hit*.78,r=110+hit*.95
 // Keep the original thousandth-alpha stops. Native gradient stamps scale
 // with the offscreen transform without interpolating a raster twice.
 const inner=Math.round(200*k),outer=Math.round(90*k),key=100*inner+outer
 let grad=bounceStops.get(key)
 if(!grad){
  grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'rgba(255,255,255,'+inner/1000+')')
  grad.addColorStop(.55,'rgba(255,255,255,'+outer/1000+')')
  grad.addColorStop(1,'rgba(255,255,255,0)')
  bounceStops.set(key,grad)
 }
 g.save();g.translate(x,y);g.scale(r,r);g.globalAlpha=1;g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
function nvEquipped(){return !!(p?.kit?.helmet?.nv&&p.kit.helmet.life>0)}
function nvVision(){return nvEquipped()&&!p.nvOff}
function nvTint(){return nvVision()}
// You stand in real darkness: an unlit room with no light spilling in from a doorway, or outdoors inside a blacked-out power zone.
function eastBlackoutAt(x,y){
 if(typeof eastGridOut==='undefined'||!eastGridOut||x<EAST_GRID_X)return false
 let h=inside(x,y)
 if(h?.name==='Blackwater Savings'&&(typeof bank==='undefined'||bank.power))return false
 let pt={x,y}
 if(lights.some(l=>Math.abs(l.x-x)<210&&Math.abs(l.y-y)<210&&current(l)>.35&&dist(pt,l)<(l.radius||95)&&line(pt,l,0,eyeLevel)))return false
 if(movers.some(f=>f.on&&dist(pt,f)<150&&line(pt,f,0,eyeLevel)))return false
 if(stations.some(q=>['bench','shop','field','crate'].includes(q.type)&&dist(pt,q)<64))return false
 if(cars.some(c=>(c.beacon&&!c.wreck&&dist(pt,c)<125||(c.on||c.timer>0&&Math.sin(time*14)>0)&&dist(pt,nose(c,120))<145)&&line(pt,c,0,eyeLevel)))return false
 return true
}
function playerInDark(){
 let room=unlit.find(r=>p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h)
 if(room)return spillAt(room,p)<=.24
 return gridDown(p.x)||eastBlackoutAt(p.x,p.y)
}
function darkAt(x,y){return gridDown(x)||unlit.some(q=>x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h)||eastBlackoutAt(x,y)}
// Sneaking lowers the torch to a small pool on the ground just ahead, unless you fire.
// Light vision is never lowered: the green light keeps its full reach while sneaking.
function lampDown(){return p&&p.mods&&has('nv')?0:p?.lampDown||0}
function lampScale(g){let d=lampDown();if(d>.01)g.scale(1-.68*d,1-.42*d);if(has('nv'))g.scale(1.08,.86);let [u,v]=aimScale();g.scale(u,v)}
// Aiming far away focuses the torch: a touch longer and narrower. Kept subtle.
function aimFocus(){return spectating()?0:clamp((Math.hypot(...aimVector())-70)/330,0,1)}
function aimScale(){let f=aimFocus();return [1+.22*f,1-.3*f]}
// Share the aim transform across visibility and shadow samples. The public
// query still returns an independent result for callers outside the renderer.
const beamBasis={},beamSample={}
function beamSpace(q,out={}){
 const b=beamBasis,spec=spectating()
 if(b.mx!==mouse.x||b.my!==mouse.y||b.lx!==lookX||b.ly!==lookY||b.spec!==spec){
  b.mx=mouse.x;b.my=mouse.y;b.lx=lookX;b.ly=lookY;b.spec=spec
  const a=aimAngle(),f=aimFocus()
  b.cos=Math.cos(a);b.sin=Math.sin(a);b.su=1+.22*f;b.sv=1-.3*f
 }
 const x=q.x-p.x,y=q.y-p.y
 out.u=(x*b.cos+y*b.sin)/b.su;out.v=(y*b.cos-x*b.sin)/b.sv
 out.d=Math.hypot(out.u,out.v)
 return out
}
function lit(q){
 for(const room of unlit){
  if(q.x<=room.x||q.x>=room.x+room.w||q.y<=room.y||q.y>=room.y+room.h)continue
  if(spillAt(room,q)>.24)return true
  const distance=Math.hypot(q.x-p.x,q.y-p.y)
  if(nvVision())return distance<540*view()&&clearSight(q)
  if(distance<19)return true
  if(p.torchOff)return false
  const {u,d}=beamSpace(q,beamSample),lamp=has('lamp')
  return d<(lamp?397:305)*view()*(1-.68*lampDown())&&u>d*(lamp?.874:.946)
 }
 return true
}
const blackout=document.createElement('canvas');blackout.width=1800;blackout.height=1040
const dc=blackout.getContext('2d')
// nightStreets repaints blackout every frame. Keep the room pass separate.
const roomInk=shadowBuffer(1800,1040),roomPatch={},roomCache={rooms:[]}
function haloStamp(radius){
 const g=roomInk.createRadialGradient(0,0,6,0,0,radius)
 g.addColorStop(0,'white');g.addColorStop(1,'#ffffff00')
 return g
}
const haloOff=haloStamp(22),haloOn=haloStamp(31)
let nightRadius,nightGradient
function nightStamp(r){
 if(nightRadius!==r){
  nightRadius=r
  nightGradient=roomInk.createRadialGradient(0,0,r*.2,0,0,r)
  nightGradient.addColorStop(0,'rgba(255,255,255,.94)')
  nightGradient.addColorStop(.74,'rgba(255,255,255,.84)')
  nightGradient.addColorStop(1,'rgba(255,255,255,.22)')
 }
 return nightGradient
}
function darkness(){
 const noon=mapName==='sunburn',r=screenPatch(1800,1040,1,0,roomPatch)
 const x=p.x-900+r.x,y=p.y-520+r.y,cache=roomCache,rooms=cache.rooms
 let reuse=cache.path===viewPath&&cache.x===x&&cache.y===y&&cache.w===r.w&&cache.h===r.h&&
  cache.px===p.x&&cache.py===p.y&&cache.revision===lampRevision&&cache.noon===noon
 let count=0
 for(const q of noon?sunRooms:unlit){
  if(q.x>=x+r.w||q.x+q.w<=x||q.y>=y+r.h||q.y+q.h<=y)continue
  if(rooms[count]!==q)reuse=false
  rooms[count++]=q
  if(noon)sunInterior(q)
  else if(reuse){
   if(q.door&&q.light?.state!==gateState(q.door))reuse=false
   for(const pane of glazing(q))if(pane.light?.state!==gateState(pane))reuse=false
  }
 }
 if(rooms.length!==count)reuse=false
 rooms.length=count
 if(!count){cache.path=null;return}
 const here=shelter(p),nv=nvVision(),off=!!p.torchOff,angle=nv||off?0:aimAngle()
 const focus=nv||off?0:aimFocus(),down=lampDown(),lamp=has('lamp'),green=has('nv')
 const revision=noon?sunTileRevision:spillRevision,tripod=deployed.some(q=>q.i===6)
 if(!reuse||tripod||cache.sourceRevision!==revision||cache.here!==here||cache.nv!==nv||cache.off!==off||
    cache.angle!==angle||cache.focus!==focus||cache.down!==down||cache.lamp!==lamp||cache.green!==green){
  cache.path=tripod?null:viewPath;cache.x=x;cache.y=y;cache.w=r.w;cache.h=r.h
  cache.px=p.x;cache.py=p.y;cache.revision=lampRevision;cache.noon=noon
  cache.here=here;cache.nv=nv;cache.off=off;cache.angle=angle;cache.focus=focus
  cache.down=down;cache.lamp=lamp;cache.green=green
  paintDarkness(roomInk,r,rooms,here,noon)
  cache.sourceRevision=noon?sunTileRevision:spillRevision
 }
 c.save();if(here?.kind!==5)clipView()
 c.drawImage(roomInk.canvas,r.x,r.y,r.w,r.h,x,y,r.w,r.h);c.restore()
}
function paintDarkness(dc,r,rooms,here,noon){
 dc.setTransform(1,0,0,1,0,0);dc.save();dc.beginPath();dc.rect(r.x,r.y,r.w,r.h);dc.clip()
 dc.setTransform(1,0,0,1,900-p.x,520-p.y)
 dc.clearRect(p.x-900+r.x,p.y-520+r.y,r.w,r.h)
 if(noon)sunDaylight(dc,rooms)
 else{
  dc.fillStyle='#010409'
  for(let q of rooms)dc.fillRect(q.x,q.y,q.w,q.h)
  drawSpill(dc,rooms)
 }
 tripodLight(dc);dc.save();dc.translate(viewX,viewY);dc.clip(viewPath);dc.translate(p.x-viewX,p.y-viewY)
 dc.globalCompositeOperation='destination-out'
 if(nvVision()){
  // Night vision amplifies only dark areas inside your line-of-sight POV (torch stays off).
  const nvR=540*view(),nvG=nightStamp(nvR)
  dc.globalAlpha=1;dc.fillStyle=nvG;dc.fillRect(-nvR,-nvR,nvR*2,nvR*2)
 }else{
  if(!p?.torchOff){
   if(here)bounce(dc);dc.scale(view(),view());dc.rotate(aimAngle());if(has('lamp'))dc.scale(1.3,1.9);lampScale(dc)
   dc.globalAlpha=.94-.2*lampDown();dc.drawImage(noon?maskedTorch(aimAngle()):beamMask.canvas,0,-157)
  }
  dc.globalAlpha=1;dc.fillStyle=p.torchOff?haloOff:haloOn;dc.fillRect(-32,-32,64,64)
 }
 dc.restore();dc.restore()
}
