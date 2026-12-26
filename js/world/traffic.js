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
// Tint only the raised cabin. The low hood and trunk keep the road lighting.
function shadeCabin(car){
 if(car.wreck||car.model==null)return
 const rear=car.ambulance?-49:car.model===2?-39:-31
 const half=car.ambulance?21:18
 c.beginPath()
 c.roundRect(rear,-half,28-rear,half*2,car.ambulance?7:11)
 c.fillStyle='#03091399'
 c.fill()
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

// Light the painted body in the same pass as the road. Keep the original
// sight fan for actors, loot and all gameplay visibility tests.
let surfacePath
function litCarBodies(x,y,reach,visible,paint){
 for(const car of cars){
  if(car.wreck||car.model==null||Math.abs(car.x-x)>reach||Math.abs(car.y-y)>reach)continue
  const a=heading(car),u=Math.cos(a),v=Math.sin(a)
  const dx=car.x-x,dy=car.y-y
  const rear=car.ambulance?-49:car.model===2?-39:-31
  const sx=clamp(-dx*u-dy*v,rear-4,32),sy=clamp(dx*v-dy*u,-25,25)
  if(!visible(car.x+sx*u-sy*v,car.y+sx*v+sy*u))continue
  paint(car.x,car.y,u,v)
 }
}
const carOutline=new Path2D()
carOutline.roundRect(-53,-22,106,44,11)
function carSurfaces(){
 surfacePath=viewPath
 litCarBodies(viewX,viewY,540*view()+80,(x,y)=>inSightFan(x-viewX,y-viewY),(x,y,u,v)=>{
  if(surfacePath===viewPath)surfacePath=new Path2D(viewPath)
  const shape=new Path2D()
  shape.addPath(carOutline,new DOMMatrix([u,v,-v,u,x-viewX,y-viewY]))
  surfacePath.addPath(shape)
  sc.save();sc.translate(450,261);sc.scale(.5,.5);sc.fill(shape);sc.restore()
 })
}
