// Both passes use the same soft pools. A rear lamp must never be clipped by the
// headlights' visibility polygon or by an axis-aligned rectangle around the car.
function carLightPools(g,car,flash,paint){
 for(const rear of flash?[false,true]:[false]){
  const source=nose(car,rear?-52:52)
  const cache=rear?(car.tailLight??={}):(car.headLight??={})
  g.save()
  g.clip(lightShape(cache,rear?84:236,source.x,source.y))
  g.translate(car.x,car.y);g.rotate(heading(car))
  for(const side of [-1,1]){
   if(rear){
    paint(-51,side*14,48,.56,'#ff211c96')
    continue
   }
   g.save()
   g.translate(50,side*13);g.rotate(side*.07)
   // Overlapping ellipses broaden and dim with distance from the lens.
   for(const [x,r,h,alpha] of [[112,105,44,.26],[60,62,28,.4],[19,25,16,.65]]){
    g.save();g.translate(x,0);g.scale(1,h/r)
    paint(0,0,r,alpha,flash?'#ff772c72':'#fce7ad56')
    g.restore()
   }
   paint(0,0,31,.65,flash?'#ff882288':'#fff1ae85')
   g.restore()
  }
  g.restore()
 }
}
function traffic(t){
 for(let car of cars)if(dist(car,p)<1020){
  const flash=car.timer>0&&Math.sin(t*14)>0
  rot(car.x,car.y,heading(car),()=>{
   motorArt(car);if(car.police&&!car.wreck)policeTrim(car,t)
   if(car.armed&&Math.sin(t*5)>0){glow(8,0,14,'#ff1414c7');dot(8,0,2.4,'#ff5340')}
   if(car.on||flash)for(const side of [-1,1]){
    box(47,side*13-4,5,8,flash?'#ffbd57':'#fff1aa')
    if(flash)box(-52,side*14-4,5,8,'#ff4d32')
   }
  })
  if(car.on||flash){
   c.save();c.globalCompositeOperation='lighter'
   carLightPools(c,car,flash,(x,y,r,alpha,color)=>glow(x,y,r,color))
   c.restore()
  }
 }
}

// Reveal the visible surface of a nearby cabin without extending the sight fan
// through it. Only paint the vehicle sprite, never the actors behind the roof.
function carRoofLight(t){
 const angle=aimAngle()
 for(const car of cars){
  if(car.wreck||!car.art||car.model==null)continue
  const d=dist(car,p)
  if(d>340||d<1)continue
  const a=heading(car),u=Math.cos(a),v=Math.sin(a)
  const x=(p.x-car.x)*u+(p.y-car.y)*v,y=(p.y-car.y)*u-(p.x-car.x)*v
  const rear=car.ambulance?-49:car.model===2?-39:-31
  const sx=clamp(x,rear-3,31),sy=clamp(y,-22,22)
  if(!inSightFan(car.x+sx*u-sy*v-viewX,car.y+sx*v+sy*u-viewY))continue
  const beam=p.torchOff?0:clamp((Math.cos(angle-Math.atan2(car.y-p.y,car.x-p.x))-.84)*6,0,1)
  const illumination=Math.max(beam,car.timer>0&&Math.sin(t*14)>0?.4:0)
  c.save();c.translate(car.x,car.y);c.rotate(a)
  c.globalAlpha=(.26+.53*illumination)*clamp((340-d)/205,0,1)
  c.drawImage(car.art,rear+68,17,28-rear,38,rear,-19,28-rear,38)
  c.restore()
 }
}
