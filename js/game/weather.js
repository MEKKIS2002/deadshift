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
function drawVapor(t){
 const w=p.weather
 if(!w||w.fog<.17)return
 // Periodic noise at several scales keeps the drifting banks seamless.
 if(!vaporTile){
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
 c.save()
 if(shelter(p))clipView()
 const r=640*view()
 c.beginPath();c.rect(p.x-r,p.y-r,2*r,2*r)
 for(const b of blocks){
  if(b.x>p.x+r||b.x+b.w<p.x-r||b.y>p.y+r||b.y+b.h<p.y-r)continue
  if(b.shape){b.shape.forEach(([x,y],i)=>i?c.lineTo(b.x+x,b.y+y):c.moveTo(b.x+x,b.y+y));c.closePath()}
  else {const n=b.notch||0;c.rect(b.x,b.y,b.w-n,b.h);if(n)c.rect(b.x+b.w-n,b.y+60,n,b.h-60)}
 }
 for(const b of buses)c.rect(b.x-(b.v?43:120),b.y-(b.v?120:43),b.v?86:240,b.v?240:86)
 c.clip('evenodd');c.imageSmoothingEnabled=true
 const density=(w.fog-.17)*(fieldActive(3)?.6:1)
 for(const [size,dx,dy,strength] of [[694,t*12,t*2,.69],[421,t*19,-t*4,.28]]){
  c.globalAlpha=density*strength
  for(let x=Math.floor((p.x-r-dx)/size)*size+dx;x<p.x+r;x+=size)
   for(let y=Math.floor((p.y-r-dy)/size)*size+dy;y<p.y+r;y+=size)c.drawImage(vaporTile,x,y,size,size)
 }
 c.restore()
}
