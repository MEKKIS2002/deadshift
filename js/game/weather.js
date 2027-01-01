// Weather uses raid time, so pausing or starting a fresh deployment is safe.
const frontsByType=[
 {name:'DRIZZLE',rain:.36,fog:.06},
 {name:'THUNDERSTORM',rain:1.23,fog:.14},
 {name:'DENSE FOG',rain:.13,fog:1},
 {name:'CLEAR NIGHT',rain:0,fog:0}
]
function changeFront(w,type){
 w.type=type
 w.next=time+85+rnd(45)
 w.strike=Infinity;w.repeat=false
 if(type===1){
  w.strike=time+9+rnd(6)
 }
}
function tripGrid(w){
 const airport=mapName==='westbridge'
 // Snap city outages to a feeder. Airport machinery shares one terminal bus.
 const center=Math.round(p.x/1800)*1800
 w.out={left:airport?-Infinity:center-900,right:airport?Infinity:center+900,
  until:time+24+rnd(13),name:airport?'TERMINAL':district().toUpperCase()}
 lampRevision++
 playFX('staticBurst',.45)
 say(w.out.name+'  /  GRID DOWN · RESTART A GENERATOR')
}
function restoreGrid(){
 p.weather.out=null
 lampRevision++
 playFX('staticBurst',.24)
 say('GRID RESTORED')
}
function gridDown(x){
 const out=p?.weather?.out
 return !!out&&x>=out.left&&x<out.right
}
function weatherTick(dt){
 if(!wave||inBase())return
 const w=p.weather??={type:0,next:time+55+rnd(20),rain:.36,fog:.06,repeat:false}
 if(time>=w.next){
  const mild=[0,2,3].filter(i=>i!==w.type)
  const type=w.type!==1&&rnd(1)<.16?1:mild[Math.floor(rnd(mild.length))]
  changeFront(w,type)
 }
 const target=frontsByType[w.type]
 w.rain=w.type===3?Math.max(0,w.rain-dt*.08):w.rain+(target.rain-w.rain)*Math.min(1,dt*.36)
 w.fog+=(target.fog-w.fog)*Math.min(1,dt*.21)
 w.exposed=!inDrain(p)&&!shelter(p)
 if(time>=w.strike){
  w.strike=time+5+rnd(5)
  stormTime=time
  const metres=130+rnd(990)
  w.thunder={at:time+metres/343,metres,side:rnd(2)-1}
  if(!w.repeat){w.trip=time+.55;w.repeat=true}
 }
 if(w.thunder&&time>=w.thunder.at){
  thunderStrike(w.thunder.metres,w.exposed,w.thunder.side)
  w.thunder=null
 }
 if(time>=w.trip){w.trip=Infinity;tripGrid(w)}
 if(w.out&&time>=w.out.until)restoreGrid()
}
function stormHud(){
 const down=p.weather?.out
 if(!down)return
 poly([[909,47],[902,58],[908,58],[905,66],[916,54],[910,54],[914,47]],gridDown(p.x)?'#ff956d':'#9da4aa')
}
// Cache nearby outdoor clip paths in world coordinates. Overlapping roofs
// must be in separate clips: two holes in one even-odd path cancel out.
let weatherRegion
function clipOutdoors(){
 if(mode!=='home'&&!spectating()){
  const {left,right,top,bottom}=sightBounds
  c.beginPath();c.rect(left,top,right-left,bottom-top);c.clip()
 }
 const tx=Math.floor(p.x/256),ty=Math.floor(p.y/256),v=Math.ceil(view())
 let cache=weatherRegion
 if(!cache||cache.tx!==tx||cache.ty!==ty||cache.v!==v||cache.map!==mapName||
    cache.tail!==blocks.at(-1)||cache.count!==blocks.length||cache.bus!==buses.at(-1)){
  const groups=[],cx=tx*256+128,cy=ty*256+128
  function exclude(x,y,w,h,b){
   if(x>cx+640*v+128||x+w<cx-640*v-128||y>cy+400*v+128||y+h<cy-400*v-128)return
   let group=groups.find(g=>g.bounds.every(r=>x>r.right||x+w<r.x||y>r.bottom||y+h<r.y))
   if(!group){
    group={path:new Path2D(),bounds:[]}
    group.path.rect(cx-800*v,cy-600*v,1600*v,1200*v);groups.push(group)
   }
   const path=group.path
   group.bounds.push({x,y,right:x+w,bottom:y+h})
   if(b?.shape){
    b.shape.forEach(([u,d],i)=>i?path.lineTo(x+u,y+d):path.moveTo(x+u,y+d));path.closePath()
   }else if(b?.notch){
    path.rect(x,y,w-b.notch,h);path.rect(x+w-b.notch,y+60,b.notch,h-60)
   }else path.rect(x,y,w,h)
  }
  for(const b of blocks)exclude(b.x,b.y,b.w,b.h,b)
  for(const b of buses)exclude(b.x-(b.v?43:120),b.y-(b.v?120:43),b.v?86:240,b.v?240:86)
  exclude(0,2020,5200,380)
  weatherRegion=cache={tx,ty,v,map:mapName,count:blocks.length,tail:blocks.at(-1),bus:buses.at(-1),groups}
 }
 for(const g of cache.groups)c.clip(g.path,'evenodd')
 if(mode!=='home')clipView()
}
// Cache the outdoor falloff with the geometry, never blur the live scene.
function fogFalloff(cache){
 if(cache.fade)return cache.fade
 const scale=4*cache.v,mask=document.createElement('canvas')
 mask.width=400;mask.height=300
 const g=mask.getContext('2d'),x=cache.tx*256+128-800*cache.v,y=cache.ty*256+128-600*cache.v
 g.fillRect(0,0,400,300)
 g.scale(1/scale,1/scale);g.translate(-x,-y)
 g.globalCompositeOperation='destination-out'
 g.lineJoin='round'
 for(const group of cache.groups){
  for(const j of [10,8,6,4,2]){
   g.lineWidth=j*8;g.globalAlpha=Math.min(1,1.7/j);g.stroke(group.path)
  }
 }
 return cache.fade={mask,x,y,w:400*scale,h:300*scale}
}
let mistInk
function drawOutdoorMist(t,title){
 if(title||!weatherRegion?.groups.length){mist(t);if(!title)drawVapor(t);return}
 if(p.y>2310&&!(p.weather?.fog>=.17))return
 if(!mistInk){
  const layer=document.createElement('canvas')
  layer.width=cv.width/2;layer.height=cv.height/2
  mistInk=layer.getContext('2d')
 }
 const dest=c,prior=ctx,g=mistInk,M=c.getTransform()
 const a=fogFalloff(weatherRegion)
 g.clearRect(0,0,g.canvas.width,g.canvas.height);g.save()
 g.setTransform(M.a/2,M.b/2,M.c/2,M.d/2,M.e/2,M.f/2)
 try{
  c=ctx=g
  mist(t);drawVapor(t)
  g.globalCompositeOperation='destination-in'
  g.drawImage(a.mask,a.x,a.y,a.w,a.h)
 }finally{c=dest;ctx=prior;g.restore()}
 c.save();c.resetTransform();c.imageSmoothingEnabled=true
 c.drawImage(g.canvas,0,0,cv.width,cv.height);c.restore()
}
let vaporTile
function drawWeather(t){
 const w=p.weather
 if(!w||mode==='home')return
 if(w.out){
  c.save();clipView()
  for(const l of lights){
   if(Math.abs(l.x-p.x)>540*view()+90||Math.abs(l.y-p.y)>320*view()+90||!gridDown(l.x)||l.kind==='ambient')continue
   if(!l.post&&!l.kind&&Math.floor(l.x/37+l.y/61)%2!==0)continue
   const x=Math.round(l.x),y=Math.round(l.y)
   c.globalAlpha=.83+.12*Math.sin(t*2.6+x)
   glow(x,y,l.post?62:105,'#ff341875');glow(x,y,23,'#ff2818ac')
   box(x-6,y-3,12,6,'#1b1316');box(x-5,y-2,10,4,'#ac261c')
   box(x-4,y-1,8,2,'#ff8960');box(x-2,y-1,4,1,'#ffe6ab')
  }
  c.restore()
 }
}
// Prepare the noise once during script loading, never on the first fog frame.
function buildVapor(){
 // Periodic noise at several scales keeps the drifting banks seamless.
  vaporTile=document.createElement('canvas');vaporTile.width=vaporTile.height=256
  const g=vaporTile.getContext('2d'),im=g.createImageData(256,256)
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const u=i*pi/128,v=j*pi/128,k=(j*256+i)*4
   const warp=Math.sin(3*u+v)+.55*Math.cos(5*v-u)
   const a=Math.sin(u+2*v+warp)+Math.cos(3*v-u)+.55*Math.sin(4*u+7*v+warp)+.25*Math.cos(12*u-9*v+2*warp)+.11*Math.sin(27*u+19*v)
   im.data[k]=163;im.data[k+1]=192;im.data[k+2]=202;im.data[k+3]=74+24*a
  }
  g.putImageData(im,0,0)
}
buildVapor()
function drawVapor(t){
 const w=p.weather
 if(!w||w.fog<.17)return
 c.save()
 const r=640*view()
 const {left,right,top,bottom}=spectating()?{left:p.x-r,right:p.x+r,top:p.y-r,bottom:p.y+r}:sightBounds
 c.imageSmoothingEnabled=true
 const density=(w.fog-.17)*(fieldActive(3)?.6:1)
 for(const [size,dx,dy,strength] of [[694,t*12,t*2,.69],[421,t*19,-t*4,.28]]){
  c.globalAlpha=density*strength
  for(let x=Math.floor((left-dx)/size)*size+dx;x<right;x+=size)
   for(let y=Math.floor((top-dy)/size)*size+dy;y<bottom;y+=size)c.drawImage(vaporTile,x,y,size,size)
 }
 c.restore()
}

// Conservative sight bounds. A sealed room needs no rain, mist, lightning
// or fog passes. Keep drawing them whenever a window exposes the exterior.
function outdoorVisible(){
 if(mode==='home'||spectating())return true
 const b=inside(viewX,viewY)
 if(!b)return true
 const {left,right,top,bottom}=sightBounds
 if(left<=b.x||right>=b.x+b.w||top<=b.y||bottom>=b.y+b.h)return true
 if(b.notch&&right>b.x+b.w-b.notch&&top<b.y+60)return true
 // Even a concave floor plan contains the whole visible rectangle if
 // its boundary never reaches that rectangle and the eye is inside.
 if(b.shape)for(let i=0,j=b.shape.length-1;i<b.shape.length;j=i++){
  const a=b.shape[i],d=b.shape[j]
  if(b.x+Math.max(a[0],d[0])>=left&&b.x+Math.min(a[0],d[0])<=right&&
     b.y+Math.max(a[1],d[1])>=top&&b.y+Math.min(a[1],d[1])<=bottom)return true
 }
 return false
}
