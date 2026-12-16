const pools=Array.from({length:6},(_,i)=>{
 const shape=new Path2D()
 for(let j=0;j<52;j++){
 let a=j*pi/26,r=.64+.12*Math.sin((3+i)*a)+.14*Math.cos(5*a+i)+rnd(.24)
 shape.lineTo(Math.cos(a)*r*(1+i*.11),Math.sin(a)*r*(.96-i*.084))
 }
 shape.closePath()
 for(let j=0;j<10+i;j++){
 let a=rnd(2*pi),r=.7+rnd(.65)
 shape.moveTo(Math.cos(a)*r,Math.sin(a)*r)
 shape.arc(Math.cos(a)*r,Math.sin(a)*r,.02+rnd(.09),0,2*pi)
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
 let key=j*4096+i,n=(stainGrid.get(key)||0)+delta
 if(n>0)stainGrid.set(key,n);else stainGrid.delete(key)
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
 let wet=underfoot(q.x,q.y)||underfoot(x,y)||stainGrid.has(Math.floor(y/4)*4096+Math.floor(x/4))||stainGrid.has(Math.floor(q.y/4)*4096+Math.floor(q.x/4))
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
function drawBloodySteps(){
 let expired=0
 while(expired<bootMarks.length&&time-bootMarks[expired].start>=28)expired++
 if(expired)bootMarks.splice(0,expired)
 let w=480*view()+12,h=270*view()+12
 for(let f of bootMarks){
 if(Math.abs(p.x-f.x)>w||Math.abs(p.y-f.y)>h)continue
 let fade=1-(time-f.start)/28
 c.save();c.globalAlpha=.65*f.strength*fade*(1.65-.65*fade)
 c.translate(f.x,f.y);c.rotate(f.a);c.scale(1,f.side)
 c.drawImage(f.art,-10,-6,20,12);c.restore()
 }
}

function stain(x,y,a,w,form){
 if(blocked(x,y,0))return
 let mark={x:Math.round(x),y:Math.round(y),a,w,form,t:time}
 blood.push(mark);indexStain(mark,1);registerGround(mark,x,y,2*w+2,'stains')
 if(blood.length>2600)for(let old of blood.splice(0,90)){indexStain(old,-1);removeGround(old,'stains')}
}
// One 96px pose per body, packed into lazily allocated 12x12 sheets.
// Only the visible ground cells are composited. Their backing stores are recycled.
const BODY_LIMIT=1728,POSE=96,CELL=256,SHEET=12
const groundCells=new Map(),recentGround=new Map(),poseSheets=[],falling=[]
let poseCursor=0
// Four-pixel footprints follow the final pose. Query cost is independent of pile size.
const footing=new Map()
function indexBody(b,x,y,a,roll){
 let cs=Math.cos(a),sn=Math.sin(a),cx=x-3*cs,cy=y-3*sn
 let rx=1/(b.scale*(b.lost&12?19:24)+4)**2,ry=1/(b.scale*10*roll+5)**2
 let keys=b.print=[]
 let i0=Math.floor(cx/4),j0=Math.floor(cy/4)
 for(let j=j0-8;j<=j0+8;j++)for(let i=i0-8;i<=i0+8;i++){
 let dx=i*4+2-cx,dy=j*4+2-cy
 if((cs*dx+sn*dy)**2*rx+(cs*dy-sn*dx)**2*ry>1)continue
 if(b.wallHit&&!line({x,y},{x:i*4+2,y:j*4+2},0,eyeLevel))continue
 let key=j*4096+i
 keys.push(key);footing.set(key,(footing.get(key)||0)+1)
 }
}
function unindexBody(b){
 if(!b.print)return
 for(let k of b.print){
 let n=footing.get(k)
 if(n>1)footing.set(k,n-1)
 else footing.delete(k)
 }
}
function underfoot(x,y){return footing.get(Math.floor(y/4)*4096+Math.floor(x/4))||0}
const stepFactors=[1,.82,.72,.63,.56]
function footingSpeed(){
 let f=stepFactors[Math.min(4,underfoot(p.x,p.y))];return p.kit.boots?.tread?1:p.kit.boots?.grip?(1+f)*.5:f
}

function clearGround(){
 rebuild=null;footing.clear();stainGrid.clear();bootMarks.length=0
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
function weatherPose(b){
 let target=Math.floor(decayLevel(time-b.start)*32)*.68/32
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
function refreshCell(){
 let job=rebuild
 if(!job)return
 let {cell}=job,old=recentGround.get(cell.key)
 if(!old||groundCells.get(cell.key)!==cell){rebuild=null;return}
 let ink=spareInk,stop=performance.now()+1.2
 do{
 let batch=[]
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
 }while(performance.now()<stop)
}
function scheduleRefresh(cell){
 if(rebuild)return
 spareInk??=groundInk()
 spareInk.clearRect(0,0,CELL,CELL)
 rebuild={cell,cursor:cell.stains.values(),next:Infinity,posePass:false,extra:[],changed:false}
}

function paintGround(cell,ink,full,batch=cell.pending,owner=cell){
 let x=cell.x,y=cell.y,next=full?Infinity:owner.next
 let stains=full?cell.stains:batch,poses=full?cell.bodies:batch
 for(let b of poses)if(b.sheet&&!b.expired&&b.tint<.68)weatherPose(b)
 if(full)ink.clearRect(0,0,CELL,CELL)
 for(let b of stains){
 if(b.sheet||b.expired)continue
 let age=time-b.t,w=b.w*(b.w<6?1:.68+.32*Math.min(1,age*.7))
 let cs=Math.cos(b.a)*w,sn=Math.sin(b.a)*w
 ink.setTransform(cs,sn,-sn,cs,b.x-x,b.y-y)
 ink.globalAlpha=clamp(.74-age*.006,.4,.74)
 ink.fillStyle=age<4?'#8a1322':'#571320';ink.fill(pools[b.form])
 if(w>5){
 ink.scale(.78,.78);ink.fillStyle='#430b19';ink.fill(pools[(b.form+2)%6])
 ink.fillStyle='#d6666777';ink.fillRect(-.38,-.32,.27,.065)
 }
 if(age<57)next=Math.min(next,time+(age<1.5&&b.w>=6?.39:age<4?4.01-age:5))
 }
 ink.setTransform(1,0,0,1,0,0);ink.globalAlpha=1
 for(let b of poses){
 if(!b.sheet||b.expired)continue
 let age=time-b.start
 if(b.tint<.68){
 next=Math.min(next,age<6?b.start+7:time+1.45)
 }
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
 for(let b of falling)if(!b.removed)drawBody(b,false)
}

