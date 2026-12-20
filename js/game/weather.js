// Weather uses raid time, so pausing or starting a fresh deployment is safe.
const frontsByType=[
 {name:'DRIZZLE',rain:.36,fog:.06},
 {name:'THUNDERSTORM',rain:1.23,fog:.14},
 {name:'DENSE FOG',rain:.13,fog:1},
 {name:'CLEAR NIGHT',rain:0,fog:0}
]
function changeFront(w,type){
 w.type=type
 w.next=time+34+rnd(22)
 if(type===1){
  w.strike=time+9+rnd(6)
  nextStorm=w.strike+14+rnd(6)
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
 const w=p.weather??={type:0,next:time+18+rnd(12),rain:.36,fog:.06,repeat:false}
 if(time>=w.next){
  const type=w.type===0?1:w.type===1?2:w.type===2?3:rnd(1)<.5?0:1
  changeFront(w,type)
 }
 const target=frontsByType[w.type]
 w.rain=w.type===3?Math.max(0,w.rain-dt*.08):w.rain+(target.rain-w.rain)*Math.min(1,dt*.36)
 w.fog+=(target.fog-w.fog)*Math.min(1,dt*.21)
 w.exposed=!inDrain(p)&&!shelter(p)
 if(time>=w.strike){
  w.strike=Infinity
  stormTime=time
  playFX('subway',w.exposed?.6:.27,null,.75,.85)
  if(!w.repeat||rnd(1)<.7){w.trip=time+.55;w.repeat=true}
 }
 if(time>=w.trip){w.trip=Infinity;tripGrid(w)}
 if(w.out&&time>=w.out.until)restoreGrid()
}
function stormHud(){
 const w=p.weather
 if(!w)return
 const down=w.out,ink=down?'#ff956d':'#a9ced8',x=818,y=46
 box(x,y,128,down?32:17,'#07151dd9')
 box(x,y,2,down?32:17,ink)
 // Cloud, stepped bolt, rain streaks and fog bands on the HUD pixel grid.
 if(w.type===3){
  for(let i=-4;i<=4;i++){
   const span=Math.round(Math.sqrt(20-i*i))
   box(x+11-span,y+8+i,span+(i>2?2:0),1,'#ffe5a7')
  }
  box(x+15,y+4,1,3,ink);box(x+14,y+5,3,1,ink)
 }else if(w.type===2){
  for(let i=0;i<3;i++)box(x+5+i%2*3,y+5+i*3,11,1,ink)
 }else{
  box(x+6,y+6,12,3,ink);box(x+9,y+4,6,2,ink)
  if(w.type===1){box(x+11,y+8,3,3,'#ffcf70');box(x+9,y+11,4,1,'#ffcf70');box(x+10,y+12,1,3,'#ffcf70')}
  if(w.type===0)for(let i=0;i<3;i++)box(x+7+i*4,y+10,1,3,ink)
 }
 label(frontsByType[w.type].name,x+23,y+12,11,ink)
 if(down)label((gridDown(p.x)?'GRID DOWN ':'REMOTE OUT ')+Math.ceil(down.until-time)+'s',x+6,y+27,11,ink)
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
 if(w.fog<.17)return
 // One seamless, quantized texture. Keep fog off indoor floors and behind walls.
 if(!vaporTile){
  vaporTile=document.createElement('canvas');vaporTile.width=vaporTile.height=128
  const g=vaporTile.getContext('2d')
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const u=i*pi/64,v=j*pi/64
   const a=Math.sin(u+2*v+Math.cos(3*u))+Math.cos(3*v-u)+.55*Math.sin(4*u+7*v+Math.sin(2*u))+.22*Math.cos(12*u-9*v)
   g.fillStyle='rgba(163,192,202,'+(.32+.034*Math.round(a*2))+')'
   g.fillRect(i,j,1,1)
  }
 }
 c.save();clipView()
 const r=640*view()
 c.beginPath();c.rect(p.x-r,p.y-r,2*r,2*r)
 for(const b of blocks){
  if(b.x>p.x+r||b.x+b.w<p.x-r||b.y>p.y+r||b.y+b.h<p.y-r)continue
  if(b.shape){b.shape.forEach(([x,y],i)=>i?c.lineTo(b.x+x,b.y+y):c.moveTo(b.x+x,b.y+y));c.closePath()}
  else {const n=b.notch||0;c.rect(b.x,b.y,b.w-n,b.h);if(n)c.rect(b.x+b.w-n,b.y+60,n,b.h-60)}
 }
 for(const b of buses)c.rect(b.x-(b.v?43:120),b.y-(b.v?120:43),b.v?86:240,b.v?240:86)
 c.clip('evenodd');c.imageSmoothingEnabled=false
 const drift=Math.floor(t*13)
 c.globalAlpha=(w.fog-.17)*.94*(fieldActive(3)?.6:1)
 for(let x=Math.floor((p.x-r-drift)/640)*640+drift;x<p.x+r;x+=640)
  for(let y=Math.floor((p.y-r)/640)*640;y<p.y+r;y+=640)c.drawImage(vaporTile,x,y,640,640)
 c.restore()
}
