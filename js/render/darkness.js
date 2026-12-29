// Diffuse room light is low frequency. Sample on a four-unit grid and
// interpolate the cached image, keeping the sight and collision rasters intact.
const spillStep=4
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
 return cache.light={state,tile,pixels}
}
function spillAt(room,q){
 let i=Math.floor((q.x-room.x)/spillStep),j=Math.floor((q.y-room.y)/spillStep)
 let sample=l=>l?l.pixels.data[4*(j*l.tile.width+i)+3]/255:0
 let alpha=sample(entryLight(room))
 for(let g of glazing(room))alpha=Math.max(alpha,sample(spillSource(room,g)))
 return alpha
}
function drawSpill(patch){
 const x=p.x-900+patch.x,y=p.y-520+patch.y
 dc.save();dc.imageSmoothingEnabled=true
 for(let room of unlit){
 if(room.x>x+patch.w||room.x+room.w<x||room.y>y+patch.h||room.y+room.h<y)continue
 for(let light of [entryLight(room),...glazing(room).map(g=>spillSource(room,g))]){
 if(!light)continue
 dc.globalCompositeOperation='destination-out';dc.globalAlpha=1
 dc.drawImage(light.tile,room.x,room.y,room.w,room.h)
 dc.globalCompositeOperation='source-over';dc.globalAlpha=.13
 dc.drawImage(light.tile,room.x,room.y,room.w,room.h)
 }
 }
 dc.restore()
}

// Indoors the torch bounces off nearby walls and faintly lifts the rest of the room.
// The tighter the space, the stronger the spill. Outdoors nothing comes back.
function bounce(g){
 if(spectating()||lampDown()>.6||p?.torchOff)return
 let a=aimAngle(),reach=(has('lamp')?397:305)*view()*aimScale()[0]
 let hit=Math.min(beamDistance(a),reach),k=clamp(1-(hit-40)/(reach*.95),0,1)*(1-lampDown())
 if(k<.04)return
 let x=Math.cos(a)*hit*.78,y=Math.sin(a)*hit*.78,r=110+hit*.95
 let grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,'rgba(255,255,255,'+(.2*k).toFixed(3)+')');grad.addColorStop(.55,'rgba(255,255,255,'+(.09*k).toFixed(3)+')');grad.addColorStop(1,'rgba(255,255,255,0)')
 g.save();g.globalAlpha=1;g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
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
function beamSpace(q){
 let x=q.x-p.x,y=q.y-p.y,a=aimAngle(),[su,sv]=aimScale()
 let u=(x*Math.cos(a)+y*Math.sin(a))/su,v=(y*Math.cos(a)-x*Math.sin(a))/sv
 return {u,v,d:Math.hypot(u,v)}
}
function lit(q){
 let room=unlit.find(r=>q.x>r.x&&q.x<r.x+r.w&&q.y>r.y&&q.y<r.y+r.h);if(!room||spillAt(room,q)>.24)return true
 if(nvVision())return Math.hypot(q.x-p.x,q.y-p.y)<540*view()&&clearSight(q)
 let {u,d}=beamSpace(q)
 return Math.hypot(q.x-p.x,q.y-p.y)<19||!p?.torchOff&&d<(has('lamp')?397:305)*view()*(1-.68*lampDown())&&u>d*(has('lamp')?.874:.946)
}
const blackout=document.createElement('canvas');blackout.width=1800;blackout.height=1040
const dc=blackout.getContext('2d')
function darkness(){
 let here=shelter(p)
 const noon=mapName==='sunburn'
 if(!(noon?sunRooms:unlit).some(q=>q.x<p.x+900&&q.x+q.w>p.x-900&&q.y<p.y+520&&q.y+q.h>p.y-520))return
 let r=screenPatch(1800,1040)
 dc.setTransform(1,0,0,1,0,0);dc.save();dc.beginPath();dc.rect(r.x,r.y,r.w,r.h);dc.clip()
 dc.setTransform(1,0,0,1,900-p.x,520-p.y)
 dc.clearRect(p.x-901,p.y-521,1802,1042)
 if(noon)sunDaylight(r)
 else{
  dc.fillStyle='#010409'
  for(let q of unlit)dc.fillRect(q.x,q.y,q.w,q.h)
  drawSpill(r)
 }
 tripodLight(dc);dc.save();dc.translate(viewX,viewY);dc.clip(viewPath);dc.translate(p.x-viewX,p.y-viewY)
 dc.globalCompositeOperation='destination-out'
 if(nvVision()){
  // Night vision amplifies only dark areas inside your line-of-sight POV (torch stays off).
  let nvR=540*view(),nvG=dc.createRadialGradient(0,0,nvR*.2,0,0,nvR)
  nvG.addColorStop(0,'rgba(255,255,255,.94)');nvG.addColorStop(.74,'rgba(255,255,255,.84)');nvG.addColorStop(1,'rgba(255,255,255,.22)')
  dc.globalAlpha=1;dc.fillStyle=nvG;dc.fillRect(-nvR,-nvR,nvR*2,nvR*2)
 }else{
  if(!p?.torchOff){
   if(here)bounce(dc);dc.scale(view(),view());dc.rotate(aimAngle());if(has('lamp'))dc.scale(1.3,1.9);lampScale(dc)
   dc.globalAlpha=.94-.2*lampDown();dc.drawImage(noon?maskedTorch(aimAngle()):beamMask.canvas,0,-157)
  }
  dc.globalAlpha=1;let halo=dc.createRadialGradient(0,0,6,0,0,p?.torchOff?22:31);halo.addColorStop(0,'white');halo.addColorStop(1,'#ffffff00');dc.fillStyle=halo;dc.fillRect(-32,-32,64,64)
 }
 dc.restore();dc.restore();c.save();if(here?.kind!==5)clipView();c.drawImage(blackout,r.x,r.y,r.w,r.h,p.x-900+r.x,p.y-520+r.y,r.w,r.h);c.restore()
}
