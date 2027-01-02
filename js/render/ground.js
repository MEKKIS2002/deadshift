const pools=Array.from({length:18},(_,i)=>{
 const shape=new Path2D()
 let R=seeded(9001+i*313)
 if(i<6){
  // 0..5: High-velocity directional spray cones & comet bursts oriented along +x
  for(let j=0;j<44;j++){
   let a=j*pi/22,fwd=Math.max(0,Math.cos(a))
   let spike=1+Math.pow(fwd,3)*(1.15+i*.16)+.28*Math.sin((5+i)*a)*fwd+R()*.22
   let rx=(.55+fwd*.65)*spike,ry=(.48-fwd*.14)*(.75+R()*.32)
   let px=Math.cos(a)*rx+(fwd*.45),py=Math.sin(a)*ry
   if(!j)shape.moveTo(px,py);else shape.lineTo(px,py)
  }
  shape.closePath()
  // Forward-flung arterial streaks & satellite teardrops
  for(let j=0;j<12+i*2;j++){
   let spread=(R()-.5)*(.85+i*.08),d=.85+R()*2.1,r=.04+R()*.11
   let px=Math.cos(spread)*d,py=Math.sin(spread)*d
   shape.moveTo(px+r*1.8,py)
   shape.ellipse(px,py,r*(1.4+d*.45),r*.65,spread,0,2*pi)
  }
 }else if(i<12){
  // 6..11: Irregular organic coagulating blood pools with scalloped edges & droplets
  let k=i-6
  for(let j=0;j<56;j++){
   let a=j*pi/28
   let r=.62+.14*Math.sin((3+k)*a)+.13*Math.cos((5+k%3)*a+k)+.08*Math.sin(9*a+k*2)+R()*.18
   let px=Math.cos(a)*r*(1.05+k*.06),py=Math.sin(a)*r*(.94-k*.05)
   if(!j)shape.moveTo(px,py);else shape.lineTo(px,py)
  }
  shape.closePath()
  for(let j=0;j<10+k*2;j++){
   let a=R()*2*pi,d=.72+R()*.85,r=.025+R()*.09
   shape.moveTo(Math.cos(a)*d+r,Math.sin(a)*d)
   shape.arc(Math.cos(a)*d,Math.sin(a)*d,r,0,2*pi)
  }
 }else if(i<15){
  // 12..14: Fine mist & micro-spatter clusters (shotgun spray / arterial mist)
  let n=18+(i-12)*5
  for(let j=0;j<n;j++){
   let a=R()*2*pi,d=Math.pow(R(),.72)*1.55,r=.04+R()*.13
   let px=Math.cos(a)*d*1.35,py=Math.sin(a)*d*.82
   shape.moveTo(px+r*1.3,py)
   shape.ellipse(px,py,r*(1+R()*.9),r*(.6+R()*.4),a,0,2*pi)
  }
 }else{
  // 15..17: Drag / skid / rolling head blood smears along +x
  for(let s=0;s<4;s++){
   let sy=(s-1.5)*.22+(R()-.5)*.08,len=.8+R()*1.2,th=.07+R()*.08
   let ox=(R()-.5)*.4
   shape.moveTo(ox-len,sy-th);shape.lineTo(ox+len,sy-th*.6);shape.lineTo(ox+len*1.1,sy+th*.5);shape.lineTo(ox-len*.9,sy+th);shape.closePath()
  }
  for(let j=0;j<8;j++){
   let px=(R()*2-1)*1.4,py=(R()-.5)*.7,r=.03+R()*.07
   shape.moveTo(px+r,py);shape.arc(px,py,r,0,2*pi)
  }
 }
 return shape
})
// Blood contact uses the same four-pixel grid as corpse footing. Prints never
// seed new stains, so a trail can't keep re-inking itself.
const stainGrid=new Map(),bootMarks=[],soleArt=[]
function indexStain(b,delta){
 let r=Math.min(30,Math.max(4,b.w+2))
 for(let j=Math.floor((b.y-r)/4);j<=Math.floor((b.y+r)/4);j++)
 for(let i=Math.floor((b.x-r)/4);i<=Math.floor((b.x+r)/4);i++){
 if((4*i+2-b.x)**2+(4*j+2-b.y)**2>r*r)continue
 changeContact(stainGrid,i,j,delta)
 }
}
function solePrint(kind){
 if(soleArt[kind])return soleArt[kind]
 let tile=document.createElement('canvas');tile.width=40;tile.height=24
 let ink=tile.getContext('2d');ink.translate(20,12);ink.scale(2,2)
 function dab(x,y,w,h,col){
 ink.fillStyle=col;ink.beginPath();ink.ellipse(x,y,w,h,0,0,pi*2);ink.fill()
 }
 const dark='#340914',red='#631220'
 if(kind===2){
 dab(-1,0,3.8,3.1,dark);dab(-.7,-.3,3.4,2.4,red)
 for(let i=0;i<4;i++){let x=4+Math.sin(i)*1.9;dab(x,i*1.8-2.6,1.6,.65,red)}
 dab(1,3.6,2,.8,dark)
 }else{
 dab(-4.1,.35,2.6,2.65,dark);dab(2.8,-.3,4.3,3.1,dark)
 dab(-4.25,0,2.1,2.3,red);dab(3,-.55,3.8,2.7,red)
 dab(-1,-1.4,2.4,1.1,'#740e1c')
 ink.rotate(.15);ink.fillStyle='#3b0a14'
 for(let i=-5;i<=5;i+=2)ink.fillRect(i,-2,.58,4)
 if(kind===1){ink.clearRect(3,0,4,1);dab(-6.4,1.4,3,.7,'#7b1224be')}
 }
 for(let i=0;i<14;i++)ink.clearRect(Math.sin(21*i)*6,Math.cos(7*i)*3,.75,.68)
 dab(-6,-3,.7,.57,red);dab(2,4,.52,.56,red)
 return soleArt[kind]=tile
}
function trackBlood(q,oldX,oldY,d){
 if(!d||d>24||q.rise>0||q.flight>0||q.climb||q.shove>0)return
 let hero=q===p,crawl=!hero&&q.k===2
 let stride=hero?21:crawl?17:q.k===1?24:19
 let dx=(q.x-oldX)/d,dy=(q.y-oldY)/d
 let side=q.printSide??1,width=crawl?8:5
 let x=q.x-dy*side*width,y=q.y+dx*side*width
 let wet=underfoot(q.x,q.y)||underfoot(x,y)||contactCount(stainGrid,x,y)||contactCount(stainGrid,q.x,q.y)
 if(wet){q.inkLeft=1;q.inkTime=time}
 if(!q.inkLeft)return
 if(time-q.inkTime>20){q.inkLeft=0;return}
 q.printDist=(q.printDist||0)+d
 if(q.printDist<stride)return
 q.printDist-=stride;q.printSide=-side
 let strength=q.inkLeft
 q.inkLeft=Math.max(0,strength-(flooded(q)?.34:.115))
 if(highBlocked(x,y)||strength<.06)return
 bootMarks.push({x,y,side,a:Math.atan2(dy,dx)+side*.09+Math.sin(q.x+q.y)*.06,
  art:solePrint(hero?0:crawl?2:1),start:time,strength})
 if(bootMarks.length>1100)bootMarks.splice(0,40)
}
// Dense trails are composited in world space. Add new steps immediately and
// refresh the slowly fading layer at most four times a second while stationary.
let printLayer=null
function drawBloodySteps(){
 let expired=0
 while(expired<bootMarks.length&&time-bootMarks[expired].start>=28)expired++
 if(expired)bootMarks.splice(0,expired)
 if(!bootMarks.length)return
 const w=480*view()+12,h=270*view()+12
 let g=c,first=0
 if(bootMarks.length>=64){
  let layer=printLayer
  if(!layer||layer.w<w||layer.h<h){
   const canvas=document.createElement('canvas')
   canvas.width=Math.ceil(w*2+256);canvas.height=Math.ceil(h*2+256)
   layer=printLayer={g:canvas.getContext('2d'),w:canvas.width/2,h:canvas.height/2,until:0}
  }
  g=layer.g
  if(time>=layer.until||layer.head!==bootMarks[0]||Math.abs(p.x-layer.x)+w>layer.w||Math.abs(p.y-layer.y)+h>layer.h){
   layer.x=Math.round(p.x);layer.y=Math.round(p.y);layer.until=time+.25;layer.head=bootMarks[0]
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height)
   g.translate(layer.w-layer.x,layer.h-layer.y)
  }else first=layer.count
  layer.count=bootMarks.length
 }
 const layer=g===c?null:printLayer
 for(let i=first;i<bootMarks.length;i++){
  const f=bootMarks[i]
  if(layer?Math.abs(layer.x-f.x)>layer.w+12||Math.abs(layer.y-f.y)>layer.h+12:
    Math.abs(p.x-f.x)>w||Math.abs(p.y-f.y)>h)continue
  const fade=1-(time-f.start)/28
  g.save();g.globalAlpha=.65*f.strength*fade*(1.65-.65*fade)
  g.translate(f.x,f.y);g.rotate(f.a);g.scale(1,f.side)
  g.drawImage(f.art,-10,-6,20,12);g.restore()
 }
 if(layer)c.drawImage(g.canvas,layer.x-layer.w,layer.y-layer.h)
}

function stain(x,y,a,w,form,grow=false){
 if(blocked(x,y,0))return
 let f=((form??Math.floor(rnd(18)))%pools.length+pools.length)%pools.length
 let mark={x:Math.round(x),y:Math.round(y),a,w,form:f,t:time,grow:grow||w>=9}
 blood.push(mark);indexStain(mark,1);registerGround(mark,x,y,Math.ceil(w*2.6+4),'stains')
 if(blood.length>4800)for(let old of blood.splice(0,120)){indexStain(old,-1);removeGround(old,'stains')}
}
// One 96px pose per body, packed into lazily allocated 12x12 sheets.
// Only the visible ground cells are composited. Their backing stores are recycled.
const BODY_LIMIT=1728,POSE=96,CELL=256,SHEET=12
const groundCells=new Map(),recentGround=new Map(),poseSheets=[],falling=[]
let poseCursor=0
// Four-pixel footprints follow the final pose. Query cost is independent of pile size.
// Sparse 128-unit tiles keep overlapping bodies in contiguous 16-bit counters.
// Each body retains only its local footprint, including across negative coordinates.
const footing=new Map(),footprintScratch=new Uint16Array(17*17)
function changeContact(grid,i,j,delta){
 const key=(j>>5)*4096+(i>>5)
 let tile=grid.get(key)
 if(!tile){
  if(delta<0)return
  tile={counts:new Uint16Array(1024),total:0}
  grid.set(key,tile)
 }
 tile.counts[(j&31)*32+(i&31)]+=delta
 tile.total+=delta
 if(!tile.total)grid.delete(key)
}
function indexBody(b,x,y,a,roll){
 b.meal={x,y}
 const cs=Math.cos(a),sn=Math.sin(a),cx=x-3*cs,cy=y-3*sn
 const rx=1/(b.scale*(b.lost&12?19:24)+4)**2,ry=1/(b.scale*10*roll+5)**2
 let count=0
 const i0=b.printX=Math.floor(cx/4)-8,j0=b.printY=Math.floor(cy/4)-8
 const end={x:0,y:0}
 for(let row=0;row<17;row++){
  const j=j0+row,dy=j*4+2-cy
  for(let col=0;col<17;col++){
   const i=i0+col,dx=i*4+2-cx
   if((cs*dx+sn*dy)**2*rx+(cs*dy-sn*dx)**2*ry>1)continue
   if(b.wallHit){
    end.x=i*4+2;end.y=j*4+2
    if(!line(b.meal,end,0,eyeLevel))continue
   }
   footprintScratch[count++]=(row<<5)|col
   changeContact(footing,i,j,1)
  }
 }
 b.print=footprintScratch.slice(0,count)
}
function unindexBody(b){
 if(!b.print)return
 for(const k of b.print)changeContact(footing,b.printX+(k&31),b.printY+(k>>5),-1)
 b.print=null
}
function underfoot(x,y){return contactCount(footing,x,y)}
function contactCount(grid,x,y){
 if(!grid.size)return 0
 const i=Math.floor(x/4),j=Math.floor(y/4)
 return grid.get((j>>5)*4096+(i>>5))?.counts[(j&31)*32+(i&31)]||0
}
const stepFactors=[1,.82,.72,.63,.56]
function footingSpeed(){
 let f=stepFactors[Math.min(4,underfoot(p.x,p.y))];return p.kit.boots?.tread?1:p.kit.boots?.grip?(1+f)*.5:f
}

function clearGround(){
 rebuild=null;refreshBatch.length=0;footing.clear();stainGrid.clear();bootMarks.length=0;printLayer=null
 if(p){p.inkLeft=p.printDist=0}
 if(z)for(let q of z)q.inkLeft=q.printDist=0
 groundCells.clear();recentGround.clear();falling.length=0;poseCursor=0
 for(let page of poseSheets)page.canvas.width=1
 poseSheets.length=0
}
function groundCell(x,y){
 let key=y*128+x,cell=groundCells.get(key)
 if(!cell){cell={x:x*CELL,y:y*CELL,key,stains:new Set(),bodies:new Set(),pending:[],next:0};groundCells.set(key,cell)}
 return cell
}
function registerGround(b,x,y,r,kind){
 let list=b.cells=[]
 for(let j=Math.floor((y-r)/CELL);j<=Math.floor((y+r)/CELL);j++)
 for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++){
 let cell=groundCell(i,j)
 cell[kind].add(b);if(rebuild?.cell===cell&&rebuild.posePass&&kind==='stains')rebuild.extra.push(b);if(recentGround.has(cell.key))cell.pending.push(b);list.push(cell)
 }
}
function removeGround(b,kind){
 if(!b.cells)return
 for(let cell of b.cells){
 cell[kind].delete(b);if(rebuild?.cell===cell)rebuild.changed=true;cell.next=0;b.expired=true
 if(!cell.bodies.size&&!cell.stains.size){
 groundCells.delete(cell.key);recentGround.delete(cell.key)
 }
 }
 b.cells=null
}
function poseSlot(b,x,y){
 let page=Math.floor(b.slot/(SHEET*SHEET))
 if(!poseSheets[page]){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=POSE*SHEET
 poseSheets[page]=canvas.getContext('2d')
 }
 let ink=poseSheets[page]
 b.u=b.slot%SHEET*POSE;b.v=Math.floor(b.slot/SHEET)%SHEET*POSE
 b.left=Math.round(x)-POSE/2;b.top=Math.round(y)-POSE/2;b.tint=0
 ink.save();ink.beginPath();ink.rect(b.u,b.v,POSE,POSE);ink.clip()
 ink.clearRect(b.u,b.v,POSE,POSE)
 ink.translate(b.u+POSE/2-x,b.v+POSE/2-y)
 b.sheet=ink
 registerGround(b,b.left+POSE/2,b.top+POSE/2,POSE/2,'bodies')
 return ink
}
// The tint has only 32 transitions. Schedule the first frame that can
// actually change a settled body instead of polling unchanged cells.
let pigmentAge
function tintSchedule(){return Float64Array.from({length:33},(_,stage)=>{
 let lo=6,hi=74
 for(let i=0;i<24;i++){
  const mid=(lo+hi)/2
  if(Math.floor(decayLevel(mid)*32)<stage)lo=mid
  else hi=mid
 }
 return hi
})}
function weatherPose(b){
 pigmentAge??=tintSchedule()
 const stage=Math.floor(decayLevel(time-b.start)*32),target=stage*.68/32
 b.nextTint=stage===32?Infinity:b.start+pigmentAge[stage+1]
 if(target<=b.tint)return
 let ink=b.sheet
 // Accumulate only the change in pigment. Source-atop keeps the original alpha.
 ink.save();ink.beginPath();ink.rect(b.u,b.v,POSE,POSE);ink.clip()
 ink.globalCompositeOperation='source-atop'
 ink.globalAlpha=(target-b.tint)/(1-b.tint)
 ink.fillStyle='#49373e';ink.fillRect(b.u,b.v,POSE,POSE)
 ink.restore();b.tint=target
}
// Rebuild one cell in small slices while the last complete version stays visible.
// Set iterators also see newly landed bodies. Marks added during the body pass
// are replayed before swapping the buffer.
let rebuild=null,spareInk=null
function groundInk(){
 let tile=document.createElement('canvas');tile.width=tile.height=CELL
 return tile.getContext('2d')
}
const refreshBatch=[]
function refreshCell(){
 let job=rebuild
 if(!job)return
 let {cell}=job,old=recentGround.get(cell.key)
 if(!old||groundCells.get(cell.key)!==cell){rebuild=null;return}
 let ink=spareInk,stop=performance.now()+.65
 let remaining=4
 do{
 const batch=refreshBatch
 batch.length=0
 while(batch.length<24){
 let result=job.cursor.next()
 if(result.done)break
 batch.push(result.value)
 }
 if(batch.length)paintGround(cell,ink,false,batch,job)
 if(batch.length<24){
 if(!job.posePass){job.posePass=true;job.cursor=cell.bodies.values();continue}
 if(job.extra.length)paintGround(cell,ink,false,job.extra,job)
 recentGround.set(cell.key,ink);spareInk=old
 cell.next=job.changed?0:job.next
 rebuild=null
 break
 }
 }while(--remaining&&performance.now()<stop)
}
function scheduleRefresh(cell){
 if(rebuild)return
 spareInk??=groundInk()
 spareInk.clearRect(0,0,CELL,CELL)
 rebuild={cell,cursor:cell.stains.values(),next:Infinity,posePass:false,extra:[],changed:false}
}

// Rasterize each irregular outline once per pigment. Draw the two layers
// separately so they still blend over older stains with independent alpha.
const stainMasks=new Map()
function stampStain(ink,form,color){
 const key=form+color
 let tile=stainMasks.get(key)
 if(!tile){
  tile=document.createElement('canvas')
  tile.width=tile.height=192
  const g=tile.getContext('2d')
  g.setTransform(24,0,0,24,96,96)
  g.fillStyle=color;g.fill(pools[form])
  stainMasks.set(key,tile)
 }
 ink.drawImage(tile,-4,-4,8,8)
}
function paintGround(cell,ink,full,batch=cell.pending,owner=cell){
 let x=cell.x,y=cell.y,next=full?Infinity:owner.next
 // Dense piles retain their baked image between distinct drying stages.
 const dense=cell.stains.size+cell.bodies.size>=80
 let stains=full?cell.stains:batch,poses=full?cell.bodies:batch
 for(let b of poses)if(b.sheet&&!b.expired&&!(b.nextTint>time))weatherPose(b)
 if(full)ink.clearRect(0,0,CELL,CELL)
 for(let b of stains){
 if(b.sheet||b.expired)continue
 let age=time-b.t
 let spread=b.grow?(.48+.72*Math.min(1,Math.sqrt(age*.32))):(b.w<5?1:.76+.24*Math.min(1,age*.8))
 let w=b.w*spread
 let cs=Math.cos(b.a)*w,sn=Math.sin(b.a)*w
 ink.setTransform(cs,sn,-sn,cs,b.x-x,b.y-y)
 ink.globalAlpha=clamp(.82-age*.004,.46,.82)
 // Fresh arterial crimson -> deep rich red -> oxidized dark dried blood
 stampStain(ink,b.form,age<3?'#780d1a':age<14?'#5c0c17':'#400d15')
 if(b.form<12&&w>3.5){
  ink.scale(.72,.72)
  stampStain(ink,b.form<6?b.form:6+(b.form+2)%6,age<3?'#420710':age<14?'#31060d':'#24060c')
  if(age<10&&w>5.5){
   ink.fillStyle=age<3?'#a6383e42':'#8c2e3428'
   ink.fillRect(-.34,-.30,.28,.065)
   ink.fillRect(.12,.14,.16,.05)
  }
 }else if(b.form>=15&&age<6&&w>4){
  ink.fillStyle='#8c2c3228';ink.fillRect(-.4,-.08,.55,.05)
 }
 if(dense){
  if(age<42)next=Math.min(next,b.t+(age<3?3.1:age<14?14.1:42.1))
 }else if(age<42)next=Math.min(next,time+(b.grow&&age<3.5?.35:age<3?3.02-age:age<14?14.02-age:8))
 }
 ink.setTransform(1,0,0,1,0,0);ink.globalAlpha=1
 for(let b of poses){
 if(!b.sheet||b.expired)continue
 if(b.tint<.68)next=Math.min(next,Math.max(b.nextTint,time+(dense?12:1.45)))
 ink.drawImage(b.sheet.canvas,b.u,b.v,POSE,POSE,b.left-x,b.top-y,POSE,POSE)
 }
 owner.next=next;if(owner===cell)cell.pending.length=0
}
function drawGround(){
 refreshCell();let due=null
 let w=480*view()+4,h=270*view()+4
 for(let j=Math.floor((p.y-h)/CELL);j<=Math.floor((p.y+h)/CELL);j++)
 for(let i=Math.floor((p.x-w)/CELL);i<=Math.floor((p.x+w)/CELL);i++){
 let key=j*128+i,cell=groundCells.get(key)
 if(!cell)continue
 if(!spectating()&&(cell.x>sightBounds.right||cell.x+CELL<sightBounds.left||cell.y>sightBounds.bottom||cell.y+CELL<sightBounds.top))continue
 let ink=recentGround.get(key)
 if(!ink){
 if(recentGround.size>=84){
 let oldest=recentGround.keys().next().value
 groundCells.get(oldest).pending.length=0
 ink=recentGround.get(oldest);recentGround.delete(oldest)
 }else{
 ink=groundInk()
 }
 cell.next=-1
 }else recentGround.delete(key)
 recentGround.set(key,ink)
 if(cell.next<0)paintGround(cell,ink,true)
 else if(cell.pending.length)paintGround(cell,ink,false)
 if(cell.next<=time&&(!due||cell.next<due.next))due=cell
 c.drawImage(ink.canvas,cell.x,cell.y)
 }
 if(due&&!rebuild){
 if(due.bodies.size+due.stains.size<80)paintGround(due,recentGround.get(due.key),true)
 else scheduleRefresh(due)
 }
}

function drawBodies(){
 // Finish landing before compositing. Only moving bodies need joint animation.
 let pending=0
 for(let b of falling){
 if(b.removed)continue
 if(time-b.start>=b.span)drawBody(b,true)
 else falling[pending++]=b
 }
 falling.length=pending
 drawGround()
 // A complex window/door clip per joint is expensive on tiled GPUs.
 if(falling.length>=8)drawClippedBatch(paintFalls)
 else paintFalls()
}
function paintFalls(){
 for(const b of falling)if(!b.removed)drawBody(b,false)
}

