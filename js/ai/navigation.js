// graphRevision changes whenever the navigation graph is rebuilt or relinked
let flowNet=null,graphRevision=0,cellRevision=0,lastCellRevision=-1
function baseGraph(){
 indexCover()
 nodes.length=0;graphRevision++
 // Keep solo pathfinding on the doors. Nearby groups can deliberately target a sill.
 for(let g of doors)if(g.window)for(let j=-g.span;j<=g.span;j++)for(let k=-2;k<=2;k++){
 let pt=gateStep(g,k,j)
 pads[(Math.floor(pt.y)+OY)*X+Math.floor(pt.x)+OX]|=16
 }
 for(let q of cars){
 carMask(q,true)
 for(let s of [-1,1])for(let t of [-1,1])point(q.x+s*(q.rx+16),q.y+t*(q.ry+16))
}
for(let b of walls)if(!b.shelfBox)for(let x of [b.x-16,b.x+b.w+16])for(let y of [b.y-16,b.y+b.h+16])point(x,y)
for(let pts of roofs)if(!pts.outskirts)for(let [x,y] of pts)for(let j=0;j<8;j++){
 let cx=Math.cos(j*pi/4),sy=Math.sin(j*pi/4)
 if(!blocked(x+25*cx,y+25*sy,10))point(x+25*cx,y+25*sy)
 else point(x+17*cx,y+17*sy)
}
for(let [x,y] of dockNodes)point(x,y)
for(let x=-320;x<11500;x+=158)for(let y of [2440,2504,2560,2640])point(x,y)
for(let g of doors)if(g.span&&!g.window)point(g.x,g.y)
}
citySteps.push(()=>baseGraph())
// Each street set reserves its own clear footprint and bypass space before building the nav graph.
function wallSlots(){
 let out=[]
 function add(x,y){
 let q={x,y}
 if(x<0||x>11200||y< -160||y>1870||inside(x,y)||inside(x,y+68)||inDrain(q))return
 if([...doors,...vents,...stations.filter(s=>s.type==='wall'),...out].some(g=>dist(q,g)<100))return
 if(buses.some(b=>Math.abs(x-b.x)<(b.v?106:172)&&Math.abs(y-b.y)<(b.v?220:152)))return
 if(nodes.some(n=>Math.abs(n.x-x)<36&&Math.abs(n.y-y)<46))return
 for(let j=-33;j<75;j+=3)for(let i=-43;i<=43;i+=3)if(blocked(x+i,y+j,0))return
 if(![-19,0,19].every(i=>blocked(x+i,y-36,0)))return
 if(!nodes.some(n=>dist(q,n)<450&&line({x,y:y+56},n)))return
 out.push(q)
 }
 function span(u,v,y){
 let a=Math.min(u,v),b=Math.max(u,v)
 for(let i=a+58;i<=b-58;i+=106)add(Math.round(i),Math.round(y)+34)
 }
 for(let r of walls)if(!r.low&&r.w>=116&&r.h<=18)span(r.x,r.x+r.w,r.y+r.h)
 for(let path of roofs)for(let j=0;j<path.length;j++){
 let [x,y]=path[j],[u,v]=path[(j+1)%path.length]
 if(y===v)span(x,u,y)
 }
 return out
}

function machineSites(){return wallSlots().filter(q=>!(q.x>1980&&q.x<2350||q.x>8160&&q.x<8450)).map(q=>({...q,w:48,h:68,active:false}))}
let fixtures=[]
citySteps.push(()=>{
fixtures=machineSites()
for(let q of fixtures){
 for(let dx of [-43,0,43])point(q.x+dx,q.y+56)
}
})
let priorStart=null
function machineMask(q,on){
 q.active=on
 for(let r of [0,10]){
 let map=r?pads:solids,w=24+r,h=34+r
 for(let y=q.y-h;y<q.y+h;y++){
 let index=(y+OY)*X+q.x+OX-w
 for(let j=index;j<index+2*w;j++)map[j]=on?map[j]|8:map[j]&~8
 }
 }
}
function shuffleMachines(){
 let locations=fixtures.filter(q=>!nearWater(q,48)&&!stations.some(s=>s.type==='wall'&&dist(s,q)<99)&&!lights.some(l=>l.post&&dist(l,q)<76)&&!vents.some(v=>dist(q,v)<82))
 let borders=[0,2350,3600,5450,8100,X]
 let shops=stations.filter(q=>q.type==='shop'),benches=stations.filter(q=>q.type==='bench')
 for(let i=0;i<5;i++){
 let inZone=q=>q.x>=borders[i]&&q.x<borders[i+1]
 let choices=locations.filter(inZone)
 if(choices.length<2)choices=fixtures.filter(q=>inZone(q)&&!stations.some(s=>s.type==='wall'&&dist(s,q)<80))
 let pairs=[]
 for(let a of choices)for(let b of choices){
 if(dist(a,b)<400)continue
 pairs.push([a,b])
 }
 let fresh=pairs.filter(([a,b])=>dist(a,shops[i])>140&&dist(b,benches[i])>140)
 let pool=fresh.length?fresh:pairs
 let [a,b]=pool[Math.floor(rnd(pool.length))]||choices
 Object.assign(shops[i],{x:a.x,y:a.y});Object.assign(benches[i],{x:b.x,y:b.y})
 machineMask(a,true);machineMask(b,true)
 }
 // Three green cabinets, each on a separate stretch of the city.
 let placed=stations.filter(q=>q.type==='bench'||q.type==='shop')
 for(let [j,unit] of stations.filter(q=>q.type==='field').entries()){
 let candidates=locations.filter(q=>!q.active&&Math.floor(q.x/3800)===j)
 if(!candidates.length)candidates=locations.filter(q=>!q.active)
 let best=-Infinity,slot
 for(let q of candidates){
 let score=Math.min(800,...placed.map(b=>dist(b,q)))+rnd(320)
 if(score>best){best=score;slot=q}
 }
 Object.assign(unit,{x:slot.x,y:slot.y});placed.push(unit);machineMask(slot,true)
 }
}
function chooseStart(){
 let pool=entrySites.filter(q=>q.x>70&&q.x<11100&&q.y>0&&q.y<2410&&!inDrain(q)&&!shelter(q)&&
 (!priorStart||dist(q,priorStart)>1350)&&!blocked(q.x,q.y,10)&&
 !doors.some(g=>dist(q,g)<95)&&!stations.some(s=>dist(q,s)<130)&&!vents.some(v=>dist(q,v)<120)&&
 !cars.some(c=>dist(q,c)<145))
 while(pool.length){
 let q=pool.splice(Math.floor(rnd(pool.length)),1)[0],exits=0,open=true
 for(let j=0;j<8;j++){
 let x=Math.cos(j*pi/4),y=Math.sin(j*pi/4)
 if(!line(q,{x:q.x+x*54,y:q.y+y*54})){open=false;break}
 if(line(q,{x:q.x+x*140,y:q.y+y*140}))exits++
 }
 if(!open||exits<3)continue
 p.x=q.x;p.y=q.y
 let paths=stationRoutes().routes
 if(paths.every(r=>r.path.length)){
 priorStart={x:q.x,y:q.y}
 return paths
 }
 }
 Object.assign(p,marketSpawn)
 return stationRoutes().routes
}

const streetSites=[]
function reserveSite(x,y,w,h,kinds,area){
 x=Math.round(x);y=Math.round(y)
 if(homeLots.some(([a,b,u,v])=>Math.abs(x-a-u/2)<(w+u)/2+38&&Math.abs(y-b-v/2)<(h+v)/2+38))return
 let site={x,y,w,h,kinds,area,active:false}
 if(inside(x,y)||inDrain(site)||dist(site,marketSpawn)<110||x<0||x>11390||y<0||y>2460)return
 if(fixtures.some(q=>Math.abs(q.x-x)<w/2+58&&Math.abs(q.y-y)<h/2+80))return
 if(streetSites.some(q=>Math.abs(x-q.x)<(w+q.w)/2+48&&Math.abs(y-q.y)<(h+q.h)/2+48))return
 if([...doors,...buses,...cars].some(q=>Math.abs(x-q.x)<w/2+(buses.includes(q)?155:84)&&Math.abs(y-q.y)<h/2+(buses.includes(q)?155:84)))return
 let margin=32
 for(let v=y-h/2-margin;v<=y+h/2+margin;v+=4)for(let u=x-w/2-margin;u<=x+w/2+margin;u+=4)if(blocked(u,v,10))return
 if(nodes.some(n=>Math.abs(n.x-x)<=w/2+11&&Math.abs(n.y-y)<=h/2+11))return
 streetSites.push(site)
 for(let i of [-1,1])for(let j of [-1,1])point(x+i*(w/2+17),y+j*(h/2+17))
}
function placeTrashBin(x,y,turn=0){
 x=Math.round(x);y=Math.round(y)
 if(x<24||x>11560||y<-2540||y>2450)return false
 if(homeLots.some(([a,b,u,v])=>x>=a-18&&x<=a+u+18&&y>=b-18&&y<=b+v+18))return false
 let site={x,y,w:26,h:20,kinds:['bin'],area:'curb',binPlace:true,baseTurn:turn,fixedAngle:true,active:false}
 if(inside(x,y)||inDrain(site)||nearWater(site,36))return false
 if(blocked(x,y,8))return false
 if([...doors,...cars,...buses].some(q=>Math.hypot(q.x-x,q.y-y)<(buses.includes(q)?130:56)))return false
 if(fixtures.some(q=>Math.hypot(q.x-x,q.y-y)<44))return false
 if(streetSites.some(q=>Math.hypot(q.x-x,q.y-y)<34))return false
 if(nodes.some(n=>Math.abs(n.x-x)<=20&&Math.abs(n.y-y)<=18))return false
 streetSites.push(site)
 for(let i of [-1,1])for(let j of [-1,1])point(x+i*28,y+j*24)
 return true
}
function placeWoodCrate(x,y,w=26,h=24,tint='#705a42',turn=0){
 x=Math.round(x);y=Math.round(y)
 if(x<24||x>11560||y<-2540||y>2450||inside(x,y)||inDrain({x,y}))return false
 streetSites.push({x,y,w,h,kinds:['crates'],area:'alley',fixedCrate:true,crateTint:tint,baseTurn:turn,active:false})
 for(let i of [-1,1])for(let j of [-1,1])point(x+i*(w/2+17),y+j*(h/2+17))
 return true
}
// Shifting stall lanes around the market, loading rows along the quay, roadworks in the west.
const smallKinds=['case','case','case','lantern','radio','cart','drum']
citySteps.push(()=>{
for(let [x,y,v] of [[7207,967,1],[7315,909,0],[7388,1003,1],[7178,1122,1],[7369,1162,0],[7218,1270,0],[7320,1320,0],[7510,1150,1],[7076,1120,1]]){
 reserveSite(x,y,v?36:78,v?78:36,['flowers','cafe','produce'],'square')
}
for(let x of [6440,6588,6835,7060,7320,7550,7760,8550,8780,9300,9600,10000]){
 reserveSite(x,2320,104,42,['cargo','nets','works'],'quay')
}
for(let road of streets){
 if(road.r<42)continue
 for(let d=125;d<road.len-70;d+=263){
 let even=streetSites.length%2===0,offset=(even?1:-1)*road.r*.49
 let x=road.x+road.dx*d-road.dy*offset,y=road.y+road.dy*d+road.dx*offset
 let v=(Math.abs(road.dy)>.68)!==(streetSites.length%3===1)
 let kinds=y>1960?['cargo','nets','works']:x<2250?['works','aid','cargo']:x<5400?['aid','hedge','works']:['hedge','works','produce','cargo']
 reserveSite(x,y,v?36:106,v?106:36,kinds,'street')
 }
}
// Keep room for feet and a route around each small prop, even in a narrow lane.
for(let road of streets){
 for(let d=74;d<road.len-48;d+=169){
 let side=Math.sin(d*.24+road.x+road.y)>0?1:-1
 let offset=side*(road.r+9)
 let x=road.x+road.dx*d-road.dy*offset,y=road.y+road.dy*d+road.dx*offset
 let v=Math.abs(road.dy)>.72
 reserveSite(x,y,v?22:28,v?28:22,smallKinds,'curb')
 if(d%338===74)reserveSite(x+(v?(side*16):28),y+(v?28:(side*16)),24,24,['case'],'curb')
 }
}
// Scatter extra breakable physical crates in yards, alleys, and docks away from doors and rivers.
for(let i=0;i<160;i++){
 let R=seeded(i*913+77)
 let bx=Math.round(80+R()*11100),by=Math.round(-1900+R()*4350)
 if(bx>2000&&bx<2340||bx>8180&&bx<8430)continue
 if(inside(bx,by)||inDrain({x:bx,y:by})||nearWater({x:bx,y:by}))continue
 reserveSite(bx,by,24,24,i%5===0?['cargo']:['crates'],'yard')
}
// Market square edge bins, quay loading bins & sparse building/alley bins.
for(let [x,y,t] of [[7054,932,0],[7420,2248,pi/2],[9450,2248,pi/2]])placeTrashBin(x,y,t)
const placedAlleyBins=[]
for(let b of blocks){
 if(b.kind===7||b.w>1500)continue
 let candidates=[
  [b.x-22,b.y+36,pi/2],[b.x-22,b.y+b.h-36,pi/2],
  [b.x+b.w+22,b.y+36,-pi/2],[b.x+b.w+22,b.y+b.h-36,-pi/2],
  [b.x+32,b.y+b.h+22,0],[b.x+b.w-32,b.y+b.h+22,0]
 ]
 for(let [bx,by,ang] of candidates){
  if(placedAlleyBins.length>=10||seeded(Math.round(bx)*11+Math.round(by)*17)()>.45)continue
  if(placedAlleyBins.some(q=>Math.hypot(q.x-bx,q.y-by)<620))continue
  if(placeTrashBin(bx,by,ang))placedAlleyBins.push({x:bx,y:by})
 }
}
})

// Associate affected links once, avoiding a second visibility graph build on restart.
function buildNodeBuckets(){
 const cell=new Map()
 for(let i=0;i<nodes.length;i++){
  const a=nodes[i],k=(Math.floor(a.x/512)+64)*1024+Math.floor(a.y/512)+64
  let bucket=cell.get(k);if(!bucket)cell.set(k,bucket=[]);bucket.push(i)
 }
 return cell
}
function indexSets(cell=buildNodeBuckets()){
 for(let q of [...streetSites,...fixtures]){
 let rx=q.w/2+11,ry=q.h/2+11,reachX=rx+780,reachY=ry+780
 const x0=Math.floor((q.x-reachX)/512)+64,x1=Math.floor((q.x+reachX)/512)+64
 const y0=Math.floor((q.y-reachY)/512)+64,y1=Math.floor((q.y+reachY)/512)+64
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){
  const bucket=cell.get(gx*1024+gy)
  if(!bucket)continue
  for(const i of bucket){
   const a=nodes[i],x=a.x-q.x,y=a.y-q.y
   if(Math.abs(x)>reachX||Math.abs(y)>reachY)continue
   for(let edge of a.links){
    let b=edge[0],u=b.x-q.x,v=b.y-q.y
    if(x>rx&&u>rx||x< -rx&&u< -rx||y>ry&&v>ry||y< -ry&&v< -ry)continue
    if(Math.abs(x*v-y*u)>rx*Math.abs(v-y)+ry*Math.abs(u-x))continue
    ;(edge[2]??=[]).push(q)
   }
  }
 }
 }
}
function changeSets(){
 let skipLoot=Math.random()<.5
 for(let q of streetSites){
 let enabled=q.area==='square'?.72:q.area==='quay'?.64:.45
 q.small=q.area==='curb';if(q.small)enabled=.72
 q.active=q.binPlace||q.fixedCrate||Math.random()<enabled&&!nearWater(q,62)&&![...vents,...lights.filter(l=>l.post),...stations.filter(a=>a.type!=='crate')].some(n=>Math.abs(n.x-q.x)<q.w/2+52&&Math.abs(n.y-q.y)<q.h/2+52)
 q.kind=q.kinds[Math.floor(rnd(q.kinds.length))]
 q.tint=q.crateTint||['#8c4841','#427775','#8c6a46','#546288','#8e614d'][Math.floor(rnd(5))]
 // Thin the rolled street clutter before installing physics or navigation masks.
 if(q.active&&!inside(q.x,q.y)&&['case','cart','bin','cargo','aid','crates','produce'].includes(q.kind)){
  skipLoot=!skipLoot
  if(skipLoot){q.active=false;continue}
 }
 let tall=q.kind==='cargo'||q.kind==='aid'
 q.looted=false
 if(q.small){
 q.on=false;q.playing=false
 q.name={case:'Luggage',cart:'Trolley',bin:'Trash bin',radio:'Radio',lantern:'Work light'}[q.kind]
 }
 if(q.active&&(q.small||['works','cargo','aid','crates','produce'].includes(q.kind))){
 Object.assign(q,{ox:q.x,oy:q.y,rx:q.w/2,ry:q.h/2,dx:0,dy:0,vx:0,vy:0,grind:0,moved:false,name:q.small?q.name:q.kind==='aid'?'Medical case':q.kind==='crates'?'Wooden crate':q.kind==='produce'?'Produce crates':'Freight'});bodyInit(q);if(q.baseTurn!=null)q.turn=q.baseTurn
 movers.push(q);carMask(q,true);continue
 }
 for(let r of [0,10]){
 let map=r?pads:solids,w=q.w/2+r,h=q.h/2+r
 for(let j=-h;j<h;j++){
 let i=(q.y+j+OY)*X+q.x+OX-w
 map.fill(q.active?(r||tall?1:4):0,i,i+2*w)
 }
 }
 }
 stageCabinets()
 // Only rebuild adjacency lists touched by these footprints.
 for(let a of nodes){
 if(!a.baseLinks&&!a.links.some(e=>e[2]))continue
 a.baseLinks??=a.links
 a.links=a.baseLinks.filter(e=>!e[2]?.some(q=>q.active))
 }
 streetGrid=null;guide=null;startingDoors=null;graphRevision++
}


function linkGraph(){
const cell=buildNodeBuckets()
for(let i=0;i<nodes.length;i++){
 const a=nodes[i],cx=Math.floor(a.x/512)+64,cy=Math.floor(a.y/512)+64
 for(let gx=cx-2;gx<=cx+2;gx++)for(let gy=cy-2;gy<=cy+2;gy++){
  const bucket=cell.get(gx*1024+gy)
  if(!bucket)continue
  for(const j of bucket){
   if(j>=i)continue
   const b=nodes[j],dx=a.x-b.x,dy=a.y-b.y
   if(Math.abs(dx)>780||Math.abs(dy)>780)continue
   const lim=a.x>5600&&b.x>5600?450:780,d2=dx*dx+dy*dy
   if(d2<lim*lim&&line(a,b)){
    const l=Math.sqrt(d2),out=[b,l],back=[a,l]
    out.twin=back;back.twin=out
    a.links.push(out);b.links.push(back)
   }
  }
 }
}
// Small pockets between props can hold a node but have no route to the map.
let unseen=new Set(nodes),main=[]
while(unseen.size){
 let group=[unseen.values().next().value]
 unseen.delete(group[0])
 for(let n of group){
  n.onNetwork=false
  for(let [next] of n.links)if(unseen.delete(next))group.push(next)
 }
 if(group.length>main.length)main=group
}
for(let n of main)n.onNetwork=true
indexSets(cell);graphRevision++;cellRevision++
}
function joinsNetwork(q){
 return nodesIn(q.x-780,q.y-780,q.x+780,q.y+780).some(n=>
  n.onNetwork&&dist(q,n)<(q.x>5600&&n.x>5600?450:780)&&line(q,n))
}
function syncCellLinks(){
 lastCellRevision=cellRevision
 for(let a of nodes){
  a.cellBlocked=onLockedCell(a)
  for(let edge of a.links){
   let b=edge[0]
   edge.cellClosed=a.cellBlocked||onLockedCell(b)||!cellClear(a,b)
  }
 }
}
citySteps.push(()=>linkGraph())
let destination={x:-1000,y:-1000},revision=0
// Only invalidate links that can cross a changed body's swept footprint.
const changedBodies=new Set()
let checkedLinks=new Set(),linkPass=0
function refreshTrafficLinks(){
 if(!changedBodies.size)return
 // Reopen links excluded at map creation by a now-destroyed prop.
 if([...changedBodies].some(q=>q.broken)){
  for(let a of nodes)if(a.baseLinks&&a.links.length<a.baseLinks.length){
   a.links=a.baseLinks.filter(e=>!e[2]?.some(q=>q.active))
  }
  graphRevision++
 }
 const pass=++linkPass
 for(let q of changedBodies){
 let r=Math.hypot(q.rx+11,q.ry+11),cx=(q.x+(q.navX??q.x))/2,cy=(q.y+(q.navY??q.y))/2
 let rx=r+Math.abs(q.x-cx),ry=r+Math.abs(q.y-cy)
 q.navX=q.x;q.navY=q.y
 for(let a of nodesIn(cx-rx-780,cy-ry-780,cx+rx+780,cy+ry+780)){
 let x=a.x-cx,y=a.y-cy
 if(Math.abs(x)>rx+780||Math.abs(y)>ry+780)continue
 for(let edge of a.links){
 let b=edge[0],u=b.x-cx,v=b.y-cy
 if(x>rx&&u>rx||x< -rx&&u< -rx||y>ry&&v>ry||y< -ry&&v< -ry)continue
 if(Math.abs(x*v-y*u)>rx*Math.abs(v-y)+ry*Math.abs(u-x))continue
 if(edge.pass===pass)continue
 edge.pass=pass
 // Both directions cover the same ground. Trace it once per refresh.
 edge.closed=edge.twin?.pass===pass?edge.twin.closed:!openWalk(a,b)
 if(edge.closed)checkedLinks.add(edge)
 else checkedLinks.delete(edge)
 }
 }
 }
 changedBodies.clear()
}
let lodFrame=0
// The navigation graph is packed into typed arrays once per rebuild, so the
// pursuit field below runs without allocating. Same algorithm and tie order.
// nodes inside a rectangle, from a 512-unit grid built with the packed graph
function nodesIn(x0,y0,x1,y1){
 let {grid}=flowGraph(),out=[]
 for(let i=Math.floor(x0/512);i<=Math.floor(x1/512);i++)for(let j=Math.floor(y0/512);j<=Math.floor(y1/512);j++){let l=grid.get((i+64)*1024+j+64);if(l)for(let q of l)out.push(q)}
 return out
}
function flowGraph(){
 if(flowNet&&flowNet.rev===graphRevision&&flowNet.n===nodes.length)return flowNet
 let n=nodes.length,off=new Int32Array(n+1),L=0
 for(let i=0;i<n;i++){nodes[i].fi=i;off[i]=L;L+=nodes[i].links.length}
 off[n]=L
 let to=new Int32Array(L),len=new Float64Array(L),edge=new Array(L)
 for(let i=0;i<n;i++){let k=off[i];for(let e of nodes[i].links){to[k]=e[0].fi;len[k]=e[1];edge[k]=e;k++}}
 let grid=new Map()
 for(let q of nodes){let k=(Math.floor(q.x/512)+64)*1024+Math.floor(q.y/512)+64,l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(q)}
 return flowNet={grid,rev:graphRevision,n,off,to,len,edge,cost:new Float64Array(n),next:new Int32Array(n),hq:new Int32Array(L+n+1),hd:new Float64Array(L+n+1)}
}
function flow(){
 if(lastCellRevision===cellRevision&&dist(destination,p)<40&&line(destination,p)&&cellClear(destination,p))return
 destination={x:p.x,y:p.y};revision++
 refreshTrafficLinks()
 if(lastCellRevision!==cellRevision)syncCellLinks()
 let {n,off,to,len,edge,cost,next,hq,hd}=flowGraph(),size=0
 function push(q,d){
 cost[q]=d;let i=size++
 while(i){let k=(i-1)>>1;if(hd[k]<=d)break;hq[i]=hq[k];hd[i]=hd[k];i=k}hq[i]=q;hd[i]=d
 }
 cost.fill(Infinity);next.fill(-1)
 let px=p.x,py=p.y
 for(let i=0;i<n;i++){let q=nodes[i];if(q.cellBlocked||Math.abs(q.x-px)>=790||Math.abs(q.y-py)>=790)continue;let d=dist(q,p);if(d<790&&line(q,p)&&cellClear(q,p))push(i,d)}
 while(size){
 let a=hq[0],d=hd[0],eq=hq[--size],ed=hd[size]
 if(size){let i=0;while(i*2+1<size){let j=i*2+1;if(j+1<size&&hd[j+1]<hd[j])j++
 if(hd[j]>=ed)break;hq[i]=hq[j];hd[i]=hd[j];i=j}hq[i]=eq;hd[i]=ed}
 if(cost[a]<d)continue
 if(d>2600)continue
 for(let k=off[a],e=off[a+1];k<e;k++){let b=to[k],w=len[k];if(d+w<cost[b]&&!edge[k].closed&&!edge[k].cellClosed){next[b]=a;push(b,d+w)}}
 }
 for(let i=0;i<n;i++){let q=nodes[i];q.cost=cost[i];q.next=next[i]<0?null:nodes[next[i]]}
}
// A short, committed detour. Leave the shared pursuit field untouched.
function flankPath(m){
 let home=inside(p.x,p.y),direct=waypoint(m),d=dist(m,p)
 let gates=home?doors.filter(g=>g.outer&&!g.cell&&g.x>=home.x-1&&g.y>=home.y-1&&g.x<=home.x+home.w+1&&g.y<=home.y+home.h+1):[]
 function crosses(a,b,g){
 let [x,along]=gateLocal(g,a.x,a.y),[y,end]=gateLocal(g,b.x,b.y)
 if(x*y>0||x===y)return false
 let u=x/(x-y)
 return Math.abs(along+u*(end-along))<(g.span||48)+1
 }
 if(gates.length>1&&inside(m.x,m.y)!==home){
 let primary,a=m,b=direct
 for(let i=0;i<32&&b&&!primary;i++){
 primary=gates.find(g=>crosses(a,b,g));a=b;b=b.next
 }
 primary??=gates.sort((a,b)=>dist(m,a)-dist(m,b))[0]
 let choices=gates.filter(g=>g!==primary).map(g=>({g,score:dist(m,g)+(g.h?400:0)+rnd(240)})).sort((a,b)=>a.score-b.score)
 for(let {g} of choices.slice(0,2)){
 let offset=s=>gateStep(g,s,0)
 let s=inside(offset(23).x,offset(23).y)===home?23:-23
 let end=offset(-s),enter=offset(s)
 if(!line(end,enter)||blocked(end.x,end.y,10)||blocked(enter.x,enter.y,10))continue
 let open=[],best=new Map(),limit=d*1.6+700
 function offer(n,cost,parent){
 if((best.get(n)??Infinity)<=cost)return
 let f=cost+dist(n,end)
 if(f>limit)return
 best.set(n,cost);open.push({n,cost,f,parent})
 }
 const outside=(a,b)=>!gates.some(q=>crosses(a,b,q))
 offer(m,0,null)
 for(let i=0;open.length&&i<260;i++){
 let k=0
 for(let j=1;j<open.length;j++)if(open[j].f<open[k].f)k=j
 let r=open[k];open[k]=open.at(-1);open.pop()
 let {n,cost}=r
 if(cost>best.get(n))continue
 if(outside(n,end)&&line(n,end)){
 let path=[end,enter]
 while(r.parent){path.unshift(r.n);r=r.parent}
 return path
 }
 if(n===m){
 for(let q of nodesIn(m.x-640,m.y-640,m.x+640,m.y+640))if(!q.cellBlocked&&Math.abs(q.x-m.x)<640&&Math.abs(q.y-m.y)<640&&outside(m,q)&&line(m,q)&&cellClear(m,q))offer(q,dist(m,q),r)
 }else for(let edge of n.links){let [q,w]=edge;if(!edge.closed&&!edge.cellClosed&&cost+w<(best.get(q)??Infinity)&&outside(n,q)&&line(n,q))offer(q,cost+w,r)}
 }
 }
 }
 // Outdoors, prefer a reachable side lane with a different angle of approach.
 let dx=(p.x-m.x)/d,dy=(p.y-m.y)/d,side=m.lane<0?-1:1
 // Split a pursuit across both shoulders. Reserve the less crowded approach,
 // and only commit if both legs are walkable without a closed gate.
 if(m.tracking&&d>105&&d<510&&line(m,p)&&clearRoute(m,p)){
  let pressure=0
  for(const n of zombiesNear(m.x,m.y))if(n!==m&&n.h>0&&n.flank&&n.detour?.length)pressure+=n.flankSide||0
  if(pressure)side=-Math.sign(pressure)
  for(const width of [.39,.24])for(const dir of [side,-side]){
   const off=Math.min(124,d*width)*dir
   const q={x:m.x+dx*d*.66-dy*off,y:m.y+dy*d*.66+dx*off}
   if(blocked(q.x,q.y,10)||!line(m,q)||!line(q,p)||!clearRoute(m,q)||!clearRoute(q,p))continue
   m.flankSide=dir;return [q]
  }
 }
 let best=Infinity,goal=null,base=dist(m,direct)+(direct.cost||0)
 for(let q of nodesIn(m.x-d-360,m.y-d-360,m.x+d+360,m.y+d+360)){
 let x=q.x-m.x,y=q.y-m.y,along=x*dx+y*dy,off=(y*dx-x*dy)*side
 if(along< -40||along>d*.87||Math.abs(off)<Math.min(100,d*.44)||Math.abs(off)>360||!isFinite(q.cost))continue
 let cost=dist(m,q)+q.cost
 if(cost>base*1.45+260||cost<base+36)continue
 let score=Math.abs(off-205)+Math.abs(along-d*.55)*.6+cost*.36
 if(score<best&&line(m,q)&&clearRoute(m,q)&&q.next!==direct){goal=q;best=score}
 }
 return goal?[goal]:null
}
function flankWaypoint(m){
 let d=dist(m,p)
 if(!m.flank||m.group||d>1250)return
 if(d<80&&line(m,p)||m.detour&&(time>m.until||dist(p,m.origin)>235)){
 m.flank=false;return
 }
 if(!m.detour){
 m.detour=flankPath(m);m.origin={x:p.x,y:p.y};m.until=time+Math.min(40,(d+900)/m.s+6)
 }
 while(m.detour?.length&&dist(m,m.detour[0])<6)m.detour.shift()
 let q=m.detour?.[0]
 if(!q||!line(m,q)||!cellClear(m,q)||blocked(q.x,q.y,10)){m.flank=false;return}
 return q
}

// Same samples and answer as line(a,b). Sparse samples go first, because a
// blocked walk nearly always crosses something wider than one stride.
function openWalk(a,b){
 const ax=a.x,ay=a.y,dx=b.x-ax,dy=b.y-ay,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2),map=pads
 if(n>16)for(let j=8;j<n;j+=8)if(map[(Math.floor(ay+dy*j/n)+OY)*X+Math.floor(ax+dx*j/n)+OX]&31)return false
 for(let j=1;j<n;j++)if(map[(Math.floor(ay+dy*j/n)+OY)*X+Math.floor(ax+dx*j/n)+OX]&31)return false
 return true
}
// Candidate nodes as a binary heap, ordered by route length and then by the
// order nodesIn() lists them. Reused by every search.
let wayNodes=[],wayCost=new Float64Array(512),wayHeap=new Int32Array(512)
function wayBefore(a,b){return wayCost[a]<wayCost[b]||wayCost[a]===wayCost[b]&&a<b}
function waySink(i,size){
 const v=wayHeap[i]
 while(i*2+1<size){
  let j=i*2+1
  if(j+1<size&&wayBefore(wayHeap[j+1],wayHeap[j]))j++
  if(!wayBefore(wayHeap[j],v))break
  wayHeap[i]=wayHeap[j];i=j
 }
 wayHeap[i]=v
}
// Shortest reachable node of the pursuit field. Walks are traced from the
// cheapest candidate up, so the first clear one is the answer.
function nearestWay(m){
 const {grid}=flowGraph(),x=m.x,y=m.y
 let size=0
 for(let i=Math.floor((x-850)/512),r=Math.floor((x+850)/512);i<=r;i++)for(let j=Math.floor((y-850)/512),b=Math.floor((y+850)/512);j<=b;j++){
  const list=grid.get((i+64)*1024+j+64)
  if(list)for(const q of list){
   if(q.cellBlocked||q.cost===Infinity||Math.abs(q.x-x)>850||Math.abs(q.y-y)>850)continue
   const d=dist(m,q)
   if(d>=850||d<=4)continue
   if(size===wayCost.length){
    const cost=new Float64Array(size*2);cost.set(wayCost);wayCost=cost
    wayHeap=new Int32Array(size*2)
   }
   wayNodes[size]=q;wayCost[size++]=d+q.cost
  }
 }
 for(let i=0;i<size;i++)wayHeap[i]=i
 for(let i=(size>>1)-1;i>=0;i--)waySink(i,size)
 while(size){
  const q=wayNodes[wayHeap[0]]
  if(openWalk(m,q)&&cellClear(m,q))return q
  wayHeap[0]=wayHeap[--size]
  if(size)waySink(0,size)
 }
 return null
}
function waypoint(m){
 if(openWalk(m,p)&&cellClear(m,p))return p
 // A distant infected with no way through asks again every step. Until it moves
 // or the pursuit field changes, look again ten times a second.
 const miss=m.wayMiss
 if(miss&&time<miss.until&&miss.x===m.x&&miss.y===m.y&&miss.field===revision&&miss.graph===graphRevision&&miss.cells===cellRevision&&dist(m,p)>180)return {x:m.x,y:m.y}
 let target=nearestWay(m)
 if(!target){
  m.wayMiss={x:m.x,y:m.y,field:revision,graph:graphRevision,cells:cellRevision,until:time+.1}
  return {x:m.x,y:m.y}
 }
 for(let step=0;step<3&&target.next&&openWalk(m,target.next)&&cellClear(m,target.next);step++)target=target.next
 return target
}
const outfits=['#6c796d','#9f5744','#536783','#754964','#77674d','#416a62','#a6a398','#9b7441','#383d46','#7c8d93','#4c4d67','#8c4739','#969060','#347187','#b49782','#5b6250']
const skins=['#b6ac84','#a89a79','#91856c','#9baf96','#826953','#697763','#b2a49d','#817567']
// Small pools of local uniforms mixed with civilian clothes. None change enemy class.
const uniforms=[
 ['#bba74c','#36404a',6],['#43817f','#435a61',7],['#4d5b71','#34384a',8],
 ['#bb6239','#494242',6],['#474348','#474b56',3],['#c6b99b','#494c49',9],
 ['#91594c','#383b43',1],['#40546a','#445059',2],['#9d875e','#474443',10],
 ['#51614d','#393f31',8],['#8b703c','#5e524a',11],['#55465a','#343537',4]
]
// Stride, unevenness, torso sway, trailing arm, lean, hand spacing.
const gaits=[
 [1,.04,.07,0,0,8],[.86,.28,.18,6,-.12,10],[1.23,.08,.05,1,.12,6],
 [.67,.24,.24,9,-.2,11],[1.05,.15,.15,3,.23,7],[.78,.17,.12,0,-.05,13],
 [1.1,.2,.1,5,.04,9],[.95,.10,.21,2,.17,10]
]
