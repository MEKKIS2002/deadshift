const machineLocations={field:[[0,0],[0,0],[0,0]],shop:[[105,1003],[5075,91],[3054,473],[6620,1419],[10840,1237]],bench:[[1884,615],[3692,1017],[97,91],[5740,615],[8540,1731]]}

const mask=document.createElement('canvas')
function collision(r){
 mask.width=X;mask.height=Y
 ctx=mask.getContext('2d',{willReadFrequently:true});ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,X,Y);ctx.translate(OX,OY)
 // Black furniture and white structures share one collision raster. Structures win overlaps.
 if(mapName==='westbridge')westMask();else if(mapName!=='sunburn')marineMask(r)
 if(!r)for(let b of walls)if(b.low)box(b.x,b.y,b.w,b.h,'#000')
 for(let b of walls)if(!b.fragile&&(r||!b.low))box(b.x-r,b.y-r,b.w+2*r,b.h+2*r,'#fff')
 ctx.lineJoin='round'
 for(let pts of roofs)poly(pts,'#fff',r?'#fff':null,2*r)
 let a=new Uint8Array(X*Y)
 for(let j=0;j<Y;j+=160){let data=ctx.getImageData(0,j,X,Math.min(160,Y-j)).data;for(let i=0;i<data.length/4;i++)a[j*X+i]=data[i*4+3]>128?(r||data[i*4]>127?1:4):0}
 if(r)for(const b of walls)if(b.fragile)propMask(b,a,r,true)
 ctx=c;return a
}
let solids=null,pads=null;const nodes=[]
const slopes=[]
citySteps.push(()=>{
 for(let b of blocks)if(!b.residential&&(b.kind===5||b.civic||b.kind===7))decay(b)
 solids=collision(0);pads=collision(10);mask.width=1
 for(let outline of [...roofs,shore,...decks]){
  for(let i=0;i<outline.length;i++){
  if(outline===shore&&i===outline.length-1)break
  let [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length]
  let len=Math.hypot(u-x,v-y)
  if(u===x||v===y||len<8)continue
  slopes.push({x,y,len,tx:(u-x)/len,ty:(v-y)/len})
  }
 }
})
// Collision bits: structure 1, car 2, furniture 4. Walking checks all three.
const eyeLevel=1|2
function highBlocked(x,y){
 return x< -OX||y< -OY||x>=X-OX||y>=Y-OY||(solids&&solids.length>=X*Y&&(solids[(Math.floor(y)+OY)*X+Math.floor(x)+OX]&eyeLevel))
}
function blocked(x,y,r){let m=r?pads:solids;return x<r-OX||x>=X-OX-r||y<r-OY||y>=Y-OY-r||(r&&typeof bank!=='undefined'&&bank.gen&&bank.gen.kind==='generator'&&Math.abs(x-bank.gen.x)<27+r&&Math.abs(y-bank.gen.y)<20+r)||(m&&m.length>=X*Y?(15&m[(Math.floor(y)+OY)*X+Math.floor(x)+OX]):0)}
function gateAxis(g){
 if(!g.angled)return g.v?[0,1,1,0]:[1,0,0,1]
 let tx=Math.cos(g.a),ty=Math.sin(g.a);return [tx,ty,-ty,tx]
}
function gateLocal(g,x,y){
 let dx=x-g.x,dy=y-g.y
 if(!g.angled)return g.v?[dx,dy]:[dy,dx]
 let tx=Math.cos(g.a),ty=Math.sin(g.a)
 return [dy*tx-dx*ty,dx*tx+dy*ty]
}
function gateStep(g,perp,along){
 if(!g.angled)return g.v?{x:g.x+perp,y:g.y+along}:{x:g.x+along,y:g.y+perp}
 let tx=Math.cos(g.a),ty=Math.sin(g.a)
 return {x:g.x+tx*along-ty*perp,y:g.y+ty*along+tx*perp}
}
function overlapsGate(g,x,y){
 let [a,b]=gateLocal(g,x,y)
 return Math.abs(a)<17&&Math.abs(b)<(g.span||48)+1
}
function playerBlocked(x,y){
 return blocked(x,y,10)||doors.some(g=>(g.window||g.h>0)&&overlapsGate(g,x,y))
}
// Combined player and infected body radii. Only the player is solid to infected.
const contactSize=[22,21,20,24]
// Use the actual edge direction instead of the stair steps of the pixel collision map.
function slideSlope(dx,dy,free){
 let step=Math.hypot(dx,dy)
 if(step<.001||!blocked(p.x+dx,p.y+dy,10))return false
 let best=17,edge,sign
 for(let q of slopes){
 let x=p.x-q.x,y=p.y-q.y,t=x*q.tx+y*q.ty,h=y*q.tx-x*q.ty
 if(t< -2||t>q.len+2||Math.abs(h)>=best||Math.abs(h)<5)continue
 if((dy*q.tx-dx*q.ty)*h>=0)continue
 best=Math.abs(h);edge=q;sign=Math.sign(h)
 }
 if(!edge)return false
 let {tx,ty}=edge,along=(dx*tx+dy*ty)/step
 let direction=Math.abs(along)<.015?(Math.sign(dx*tx)||1):Math.sign(along)
 let speed=step*direction*(.26+.51*Math.abs(along))
 // Ease over a one-pixel stair only if the full player and zombie collision tests pass.
 for(let outward of [0,.25,.5,.8,1.1]){
 let normal=sign*Math.min(outward,.65*step)
 let x=speed*tx-normal*ty,y=speed*ty+normal*tx
 if(!free(x,y)||!free(x*.5,y*.5))continue
 p.x+=x;p.y+=y;return true
 }
 return false
}
function move(dx,dy,recoil=false){
 if(!dx&&!dy)return
 // Keep large frame deltas and recoil from skipping narrow collision faces.
 const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/5)
 if(steps>1){
  for(let i=0;i<steps;i++)move(dx/steps,dy/steps,recoil)
  return
 }
 if(!recoil)for(let list of [movers,cars])for(let q of list){
 if(q.broken||Math.abs(q.x-p.x)>160||Math.abs(q.y-p.y)>160||!containsBody(frameOf(q),p.x+dx,p.y+dy,11))continue
 let face=bodyFace(q),weight=q.small?3.4:q.kind?2:1.65
 if((q.x-p.x)*dx+(q.y-p.y)*dy>0){
  if(q.small)moveMotor(q,dx*1.35,dy*1.35,(rnd(2)-1)*.04)
  applyPush(q,face.x,face.y,dx*weight,dy*weight)
 }

 }
 let near=[]
 for(let m of z){
 if(m.rise>.64||m.h<=0||Math.abs(m.x-p.x)>40||Math.abs(m.y-p.y)>40)continue
 let x=p.x-m.x,y=p.y-m.y,d=Math.hypot(x,y),radius=(m.heavy?32:contactSize[m.k])
 if(d>radius+4||!line(p,m,0))continue
 if(!recoil&&!m.heavy&&d>0&&d<=radius+2&&x*dx+y*dy<0&&pushBody(m,dx*.19,dy*.19)){
 m.pushed=time+.025;x=p.x-m.x;y=p.y-m.y;d=Math.hypot(x,y)
 }
 near.push({x,y,limit:Math.min(d,radius)})
 }
 // Remove inward motion while retaining the tangent for sliding past a single body.
 for(let n of near){
 let dot=n.x*dx+n.y*dy
 if(dot>=0)continue
 let d=Math.hypot(n.x,n.y),allowed=d-n.limit
 if(dot< -allowed*d){
 let f=(dot+allowed*d)/(d*d)
 dx-=f*n.x;dy-=f*n.y
 }
 }
 function free(u,v){
 return !playerBlocked(p.x+u,p.y+v)&&near.every(n=>(n.x+u)**2+(n.y+v)**2+1e-7>=n.limit*n.limit)
 }
 if(free(dx,dy)){p.x+=dx;p.y+=dy}
 else if(slideSlope(dx,dy,free))return
 else if(Math.abs(dy)>Math.abs(dx)&&free(0,dy))p.y+=dy
 else if(dx&&free(dx,0))p.x+=dx
 else if(dy&&free(0,dy))p.y+=dy
}
function touchesPlayer(m,x,y){
 let d=(x-p.x)**2+(y-p.y)**2
 return d<(m.heavy?32:contactSize[m.k])**2&&d<(m.x-p.x)**2+(m.y-p.y)**2&&line(m,p,0)
}
function needsSpace(g){return !g.h&&overlapsGate(g,p.x,p.y)}
function line(a,b,r=10,bits=r?31:15){
 const ax=a.x,ay=a.y,dx=b.x-ax,dy=b.y-ay,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2),map=r?pads:solids
 if(n<=1)return true
 const sx=dx/n,sy=dy/n,ox=OX,oy=OY,w=X
 if(n>16)for(let j=8;j<n;j+=8)if(map[(Math.floor(ay+sy*j)+oy)*w+Math.floor(ax+sx*j)+ox]&bits)return false
 for(let j=1;j<n;j++)if(map[(Math.floor(ay+sy*j)+oy)*w+Math.floor(ax+sx*j)+ox]&bits)return false
 return true
}
const nodePts=new Map()
let nodePtsLen=0
function point(x,y){
 if(blocked(x,y,10))return
 if(nodePtsLen>nodes.length){nodePts.clear();nodePtsLen=0}
 while(nodePtsLen<nodes.length){
  const q=nodes[nodePtsLen++],k=(Math.floor(q.x/32)+256)*4096+(Math.floor(q.y/32)+256)
  let b=nodePts.get(k);if(!b)nodePts.set(k,b=[]);b.push(q)
 }
 const cx=Math.floor(x/32)+256,cy=Math.floor(y/32)+256
 for(let i=cx-1;i<=cx+1;i++)for(let j=cy-1;j<=cy+1;j++){
  const b=nodePts.get(i*4096+j)
  if(b)for(let q of b)if(Math.abs(q.x-x)<3&&Math.abs(q.y-y)<3)return
 }
 const q={x,y,links:[],cost:Infinity},k=cx*4096+cy
 nodes.push(q);nodePtsLen++
 let b=nodePts.get(k);if(!b)nodePts.set(k,b=[]);b.push(q)
}
// Index permanent wall faces by neighborhood. Furniture and vehicles never qualify.
const coverEdges=new Map(),coverSpots=[]
function coverTile(x,y){return Math.floor(x/128)+256*Math.floor(y/128)}
function stalkWall(q){
 let edges=coverEdges.get(coverTile(q.x,q.y)),first
 if(!edges)return 0
 for(let e of edges){
 let x=q.x-e.x,y=q.y-e.y,u=x*e.tx+y*e.ty
 if(u<0||u>e.len||Math.abs(x*e.ty-y*e.tx)>21)continue
 if(first&&Math.abs(first.tx*e.tx+first.ty*e.ty)<.6)return 2
 first=e
 }
 return first?1:0
}
function indexCover(){
 coverEdges.clear();coverSpots.length=0
 let candidates=[],seen=new Set()
 function face(x,y,u,v){
 let len=Math.hypot(u-x,v-y)
 if(len<25)return
 let tx=(u-x)/len,ty=(v-y)/len,e={x,y,tx,ty,len}
 for(let a=Math.min(x,u)-22;a<=Math.max(x,u)+150;a+=128)
 for(let b=Math.min(y,v)-22;b<=Math.max(y,v)+150;b+=128){
 let key=coverTile(a,b)
 if(!coverEdges.has(key))coverEdges.set(key,[])
 coverEdges.get(key).push(e)
 }
 let n=Math.max(1,Math.ceil(len/60))
 for(let j=0;j<=n;j++){
 let d=15+(len-30)*j/n
 for(let s of [-15,15])candidates.push({x:x+tx*d-ty*s,y:y+ty*d+tx*s})
 }
 }
 for(let w of walls)if(!w.low&&!w.shelfBox){
 let {x,y}=w,u=x+w.w,v=y+w.h
 face(x,y,u,y);face(x,v,u,v);face(x,y,x,v);face(u,y,u,v)
 }
 for(let pts of roofs)if(!pts.outskirts)pts.forEach(([x,y],j)=>face(x,y,...pts[(j+1)%pts.length]))
 for(let q of candidates){
 if(blocked(q.x,q.y,10))continue
 let key=Math.round(q.x/8)+Math.round(q.y/8)*2000
 if(seen.has(key))continue
 seen.add(key)
 let cover=stalkWall(q)
 if(cover)coverSpots.push({...q,cover})
 }
}

