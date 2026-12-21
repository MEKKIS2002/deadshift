// Capture the local floor before furniture is painted into the static map.
// Store the patch on the wall so transformed airport modules and regenerated
// homes keep the correct footprint without modifying the shared floor texture.
function fragileProp(b,material){
 const m=ctx.getTransform(),patch=document.createElement('canvas')
 patch.width=b.w+8;patch.height=b.h+8
 const x=m.e+m.a*b.x+Math.min(0,m.a*b.w),y=m.f+m.d*b.y+Math.min(0,m.d*b.h)
 patch.getContext('2d').drawImage(ctx.canvas,Math.round(x)-4,Math.round(y)-4,patch.width,patch.height,0,0,patch.width,patch.height)
 b.fragile={material,patch,max:material==='steel'?105:material==='fabric'?70:48}
}
const fragileList=[],fragileCells=new Map(),ruins=[],shardPiles=[],chipped=[]
function propCell(x,y){return Math.floor(x/128)+512*Math.floor(y/128)}
function propMask(b,map,r,on){
 const x=Math.round(b.x)+OX-r,y=Math.round(b.y)+OY-r
 for(let j=0;j<b.h+r*2;j++){
  const start=(y+j)*X+x
  for(let i=start;i<start+b.w+r*2;i++){
   if(on)map[i]|=4
   else map[i]&=~4
  }
 }
}
function resetDestruction(){
 fragileList.length=0;fragileCells.clear();chipped.length=0;ruins.length=shardPiles.length=0
 if(inBase())return
 for(const b of walls)if(b.fragile){
  fragileList.push(b)
  b.fragile.hp=b.fragile.max;b.fragile.hits=[]
  propMask(b,solids,0,true);propMask(b,pads,10,true)
  for(let x=b.x;x<b.x+b.w+128;x+=128)for(let y=b.y;y<b.y+b.h+128;y+=128){
   const key=propCell(x,y)
   if(!fragileCells.has(key))fragileCells.set(key,[])
   fragileCells.get(key).push(b)
  }
 }
}
function propAt(x,y){
 const list=fragileCells.get(propCell(x,y))
 if(list)for(const b of list)if(b.fragile.hp>0&&x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h)return b
}
function damageProp(b,damage,x,y){
 const f=b.fragile
 if(f.hp<=0)return
 f.hp-=damage
 const steel=f.material==='steel',broken=f.hp<=0
 burst(x,y,steel?'#9aa6ad':'#af8962',broken?15:4)
 playFX(steel?'clang':broken?'break':'wood1',broken?.53:.27,{x,y},broken?.78:1)
 if(!broken){
  if(!f.hits.length)chipped.push(b)
  if(f.hits.length<16)f.hits.push([x,y])
  return
 }
 propMask(b,solids,0,false);propMask(b,pads,10,false)
 // Only overlapping low furniture shares this bit. Walls and vehicles retain theirs.
 for(const q of walls)if(q!==b&&q.low&&(!q.fragile||q.fragile.hp>0)&&q.x<b.x+b.w+20&&q.x+q.w>b.x-20&&q.y<b.y+b.h+20&&q.y+q.h>b.y-20){
  if(q.fragile)propMask(q,pads,10,true)
  propMask(q,solids,0,true)
 }
 for(const q of movers)if(!q.broken&&Math.abs(q.x-x)<300&&Math.abs(q.y-y)<300)carMask(q,true)
 ruins.push(b);destination.x=-10000;guide=streetGrid=null;lastShadow='';lampRevision++
 const R=seeded(Math.floor(x*73+y))
 for(let j=0;j<17;j++)splinters.push({x:b.x+R()*b.w,y:b.y+R()*b.h,vx:R()*134-67,vy:R()*134-67,a:R()*pi,spin:R()*18-9,z:38+R()*75,len:3+R()*9,w:1+R()*3,tint:steel?'#8296a1':'#ac8054',start:time,life:.7+R()})
}
function strikeProp(reach,force){
 let best,distance=reach+5
 for(const b of fragileList){
  if(b.fragile.hp<=0||Math.abs(b.x-p.x)>reach+b.w+5||Math.abs(b.y-p.y)>reach+b.h+5)continue
  const q={x:clamp(p.x,b.x,b.x+b.w),y:clamp(p.y,b.y,b.y+b.h)},d=dist(p,q)
  if(d>=distance||Math.cos(Math.atan2(q.y-p.y,q.x-p.x)-p.arc)<.35||!line(p,q,0,3)||!clearRoute(p,q))continue
  best={b,q};distance=d
 }
 if(!best)return false
 damageProp(best.b,force*1.45,best.q.x,best.q.y);return true
}
function drawWreckage(v){
 if(inBase())return
 for(const b of chipped)if(b.fragile.hp>0&&dist(p,b)<660*v+b.w+b.h){
  for(const [x,y] of b.fragile.hits){
   box(x-3,y-2,6,5,'#b99c72');box(x-2,y-2,4,4,'#15171a');box(x-4,y,3,1,'#312921')
  }
 }
 for(const b of ruins){
  if(Math.abs(b.x-p.x)>540*v+b.w||Math.abs(b.y-p.y)>310*v+b.h)continue
  const f=b.fragile,R=seeded(b.x*37+b.y),steel=f.material==='steel'
  if(f.patch)c.drawImage(f.patch,b.x-4,b.y-4)
  for(let i=0;i<12+b.w*b.h/155;i++){
   const x=b.x+R()*b.w,y=b.y+R()*b.h,w=3+Math.floor(R()*15),h=2+Math.floor(R()*5)
   rot(x,y,R()*pi,()=>{
    box(-w/2,-1,w+2,h+2,'#0c1015a8')
    box(-w/2,-2,w,h,steel?'#465869':f.material==='fabric'&&i%3?'#615653':'#684a34')
    box(-w/2,-2,w-2,1,steel?'#a2b6b9':'#bc9469')
    box(-w/2+2,0,2,2,'#201e1e')
   })
  }
 }
 for(const g of shardPiles){
  if(Math.abs(g.x-p.x)>530*v+80||Math.abs(g.y-p.y)>310*v+80)continue
  const R=seeded(g.x*59+g.y),span=g.span||35
  rot(g.x,g.y,g.angled?g.a:g.v?pi/2:0,()=>{
   for(let i=0;i<29;i++){
    const x=Math.round((R()*2-1)*span),y=(i%2?1:-1)*Math.round(8+R()**2*34),s=1+R()*5
    poly([[x,y],[x+s,y+1],[x+1,y+s*.7]],i%3?'#83b1bd9c':'#416178aa')
    box(x,y,Math.ceil(s*.6),1,'#d0f4ffe0')
   }
  })
 }
}
