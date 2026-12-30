// Workshop-only gear. Shop and loot tables use the original four utility IDs.
const basicUtility=[[4,6],[3,6],[2],[1,4]]
function craftBasic(j){
 const s=stores(),plan=basicUtility[j]
 if(!inBase()||!plan||!hasMaterials(s,plan))return
 spendMaterials(s,plan);s.supplies[j]++
 saveProfile();playFX('rack',.4);facilityPage(1)
}
const specialPlans=[
 ['Veil XL','A wider smoke screen. Confuses infected within 195 units for 35 seconds.','#9ad9e9',[2,3],2],
 ['Shard','Burst fragments reach exposed infected beyond the blast, up to 225 units.','#fc9a56',[0,4],3],
 ['Tripod camera','Place at your feet to light a room or street for the rest of the raid.','#77e6bc',[1,5],4],
 ['Echo beacon','Broadcast a false alarm for 18 seconds. Draws infected without exploding.','#d3aff0',[1,6],2]
]
for(const [name,desc,tone] of specialPlans)items.push([name,0,desc,tone])
const baseGrenade=[1,0]
function craftSpecial(j){
 const s=stores(),plan=specialPlans[j]
 if(roomLocked(1)||!plan||baseGrenade[j]!=null&&!s.supplies[baseGrenade[j]]||j%2&&facilityRank(1,s)<1||!hasMaterials(s,utilityNeeds(j,s)))return
 if(baseGrenade[j]!=null)s.supplies[baseGrenade[j]]--
 spendMaterials(s,utilityNeeds(j,s));s.supplies[j+4]++
 saveProfile();playFX('rack',.4);facilityPage(1)
}
const specialIcons=[]
function utilitySprite(i){
 if(i<4)return productArt(i)
 if(i>=firstMedicine)return medicineArt(i-firstMedicine)
 if(specialIcons[i])return specialIcons[i]
 const k=document.createElement('canvas');k.width=60;k.height=48
 const g=k.getContext('2d'),ink='#080e13',steel='#64737a',edge='#c4c9bd',shade='#29343c',gold='#d69540'
 const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 function plate(x,y,w,h,color){
  fill(x-1,y-1,w+2,h+2,ink);fill(x,y,w,h,color)
  fill(x,y,w,1,'#ffffff50');fill(x+w-2,y,2,h,'#00000042');fill(x,y+h-2,w,2,'#00000042')
 }
 function bar(x,y,u,v,w,color){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y))
  for(let a=0;a<=n;a++)fill(Math.round(x+(u-x)*a/n),Math.round(y+(v-y)*a/n),w,w,color)
 }
 function disc(x,y,r,color){
  for(let j=-r;j<=r;j++){
   const a=Math.round(Math.sqrt(r*r-j*j));fill(x-a,y+j,2*a+1,1,color)
  }
 }
 if(i===6){
  // Splayed telescopic legs, locking collars, spreader and rubber feet.
  for(const [x,y] of [[32,34],[11,40],[45,43]]){
   bar(27,19,x-2,y-2,5,ink);bar(28,20,x-1,y-1,3,steel);bar(28,20,x-1,y-1,1,edge)
   const a=Math.round((29+x)/2),b=Math.round((21+y)/2)
   bar(29,33,a,b,2,shade);bar(29,33,a,b,1,steel)
   plate(a-2,b-1,5,3,shade);fill(a-1,b,2,1,gold);plate(x-3,y,7,3,shade)
  }
  plate(27,14,5,14,steel);plate(23,18,13,5,shade);fill(25,19,6,2,gold)
  bar(27,17,13,25,3,ink);bar(27,17,13,25,1,edge);bar(16,23,11,26,3,shade)
  // Cast housing, sun hood, recessed lens and twin LED arrays.
  plate(12,6,28,12,'#55625e');plate(14,4,26,5,'#99a69c')
  fill(13,9,17,2,'#bac2af');fill(14,15,16,2,shade)
  for(let x=16;x<25;x+=2)fill(x,12,1,3,ink)
  fill(26,12,3,2,'#74f8ab');plate(31,7,16,13,shade)
  disc(39,14,6,ink);disc(39,14,5,steel);disc(39,14,4,'#0a1822')
  disc(39,14,3,'#245560');disc(40,15,2,'#0e222c');fill(37,12,2,2,'#b2f7fb')
  plate(30,5,19,3,'#aab5ae')
  for(const x of [27,47]){
   plate(x,10,5,9,shade)
   for(let y=11;y<18;y+=3)fill(x+1,y,3,2,'#e6ffff')
  }
 }else if(i===7){
  bar(20,24,15,3,4,ink);bar(21,24,16,3,1,steel);plate(18,12,5,7,shade)
  plate(35,12,6,6,steel);plate(17,17,27,25,'#51495e');plate(20,15,21,4,steel)
  for(let x of [16,41])plate(x,20,4,19,shade)
  plate(22,21,16,6,ink)
  for(let x=23;x<37;x+=2){let h=1+(x*7)%5;fill(x,26-h,1,h,'#de9eff')}
  for(let y=30;y<39;y+=3){fill(22,y,16,2,ink);fill(23,y,14,1,'#8a899a')}
  fill(29,16,5,2,'#fe7641');fill(18,39,5,2,gold)
 }else{
  const smoke=i===4
  disc(18,10,5,ink);disc(18,10,4,edge);disc(18,10,3,ink)
  plate(25,7,10,10,steel);plate(23,5,16,4,edge)
  bar(37,7,43,24,4,ink);bar(38,7,44,24,2,steel)
  if(smoke){
   plate(20,14,20,28,'#516370');fill(23,15,5,25,'#899b9f')
   for(let y of [14,38])plate(19,y,22,3,steel)
   fill(20,21,20,12,'#78b1c0');fill(23,21,4,12,'#a7d9dc');fill(36,21,4,12,'#467788')
   for(let j=0;j<3;j++)bar(24+j*4,29,27+j*4,24,2,shade)
   for(let x=22;x<39;x+=4)fill(x,18,2,2,ink)
  }else{
   disc(30,27,14,ink);plate(22,14,16,27,shade)
   for(let y=0;y<5;y++)for(let x=0;x<5;x++){
    if((x===0||x===4)&&(y===0||y===4))continue
    fill(18+5*x,15+5*y,4,4,['#915334','#c47a40','#955532','#75422f','#503125'][x])
    fill(18+5*x,15+5*y,4,1,y===1?'#ffbe64':'#db905c')
   }
   plate(23,12,15,3,gold)
  }
 }
 return specialIcons[i]=k
}
function tripodPrompt(){
 return utilityFull()?'Tripod camera · Pouch full':'Pick up tripod camera'
}
function recoverTripod(q){
 const index=deployed.indexOf(q)
 if(index<0||q.i!==6)return
 if(utilityFull())return say('Pouch full')
 deployed.splice(index,1)
 p.bag[6]++
 playFX('rack',.35)
 say('Tripod camera recovered')
}
// Deployed view only. Feet sit on the ground around a compact pan head.
let placedTripod
function tripodTop(){
 if(placedTripod)return placedTripod
 const k=document.createElement('canvas');k.width=k.height=32
 const g=k.getContext('2d'),ink='#080e14',steel='#75838a',rim='#c1cec6'
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 for(const [dx,dy] of [[-12,-7],[11,-9],[2,13]]){
  for(let pass=0;pass<3;pass++)for(let j=0;j<=12;j++){
   const x=15+Math.round(dx*j/12),y=15+Math.round(dy*j/12)
   if(!pass)rect(x,y+2,4,4,'#0008')
   else if(pass===1)rect(x-1,y-1,4,4,ink)
   else{
    rect(x,y,2,2,j===8?'#ca8737':steel)
    rect(x,y,1,1,rim)
   }
  }
  rect(13+dx,14+dy,5,4,ink);rect(14+dx,14+dy,3,2,'#485359')
 }
 rect(9,10,14,12,ink);rect(10,11,12,10,'#39464b')
 rect(6,11,18,9,ink);rect(7,12,15,7,'#65736c')
 rect(8,12,12,1,rim);rect(8,13,2,5,'#434e50')
 for(let x=11;x<=15;x+=2)rect(x,13,1,4,'#243139')
 rect(17,14,2,2,'#74f9ab');rect(7,18,13,1,'#313d40')
 rect(20,11,6,9,ink);rect(21,12,3,7,steel);rect(22,13,1,5,'#27323c')
 rect(25,13,2,5,'#366478');rect(26,14,1,2,'#bdeaff')
 for(const y of [8,19]){
  rect(17,y,8,5,ink);rect(18,y+1,6,3,steel);rect(22,y+1,2,3,'#f4ffff')
 }
 return placedTripod=k
}
function fieldUtility(q,x,y){
 const airborne=(q.z||0)*.6,cam=q.i===6,beacon=q.i===7
 const w=beacon?35:30,h=w*.8
 c.save();c.imageSmoothingEnabled=false
 oval(x,y+3,cam?11:8,cam?5:3,'#03080b77')
 if(cam){
  c.save();c.clip(tripodMask(q));glow(x,y,112,'#b6eaff40');c.restore()
  c.drawImage(tripodTop(),x-16,y-16)
  for(const dy of [-6,5])glow(x+7,y+dy,5,'#cdffff80')
 }else{
  c.translate(x,y-airborne-(beacon?9:2))
  if(!beacon||!q.live)c.rotate(q.spin||0)
  c.drawImage(utilitySprite(q.i),-w/2,-h/2,w,h)
  if(beacon&&q.live&&Math.sin(time*13)>0)glow(0,-4,9,'#ff684cb0')
 }
 c.restore()
}
function utilityReach(q){
 if(q.i===4)return 195
 if(q.i===7)return 480
 if(q.i===1)return 115
 return q.i===3?(q.lure?215:485):0
}
function detonateUtility(q){
 explode(q,q.i===3?205:122,q.i===3?550:185)
 if(q.i!==5)return
 const rays=[]
 for(const m of z){
  const d=dist(q,m)
  if(m.h<=0||d<=67||d>225||!line(q,m,0)||!clearRoute(q,m))continue
  const hit=75*(1-d/300)
  hurt(m,hit,false,{blast:true,v:m.x-q.x,u:m.y-q.y,force:hit})
  rays.push({x:m.x,y:m.y})
 }
 for(let j=0;j<30;j++){
  const a=j*2*pi/30+rnd(.08),r=120+rnd(100)
  const t={x:q.x+r*Math.cos(a),y:q.y+r*Math.sin(a)}
  if(line(q,t,0)&&clearRoute(q,t))rays.push(t)
 }
 p.shards={x:q.x,y:q.y,at:time,rays}
}
function drawShards(){
 const q=p.shards
 if(!q)return
 const t=(time-q.at)/.26
 if(t>=1){p.shards=null;return}
 for(const b of q.rays){
  const dx=b.x-q.x,dy=b.y-q.y
  stroke(q.x+dx*t*.74,q.y+dy*t*.74,q.x+dx*t,q.y+dy*t,1,'#ffd38b',c)
 }
}
// Stationary floodlights use the same occlusion polygon for world light and actors. They never grant interaction or shooting access.
const tripodRange=300
function tripodMask(q){
 return lightShape(q,tripodRange)
}
function tripodSees(target){
 return deployed.some(q=>q.i===6&&dist(q,target)<tripodRange&&
  line(q,target,0,eyeLevel)&&clearRoute(q,target)&&sc.isPointInPath(tripodMask(q),target.x,target.y))
}
function tripodLight(g){
 for(const q of deployed)if(q.i===6){
  g.save();g.clip(tripodMask(q));g.globalCompositeOperation='destination-out'
  const r=tripodRange,light=g.createRadialGradient(q.x,q.y,0,q.x,q.y,r)
  light.addColorStop(0,'#fff');light.addColorStop(.55,'#ffffffdc');light.addColorStop(1,'#ffffff00')
  g.fillStyle=light;g.fillRect(q.x-r,q.y-r,2*r,2*r);g.restore()
 }
}
function clipObservers(){
 if(!deployed.some(q=>q.i===6))return clipView()
 const combined=new Path2D()
 combined.addPath(viewPath,new DOMMatrix().translate(viewX,viewY))
 for(const q of deployed)if(q.i===6)combined.addPath(tripodMask(q))
 c.clip(combined)
}
function excludeTripods(){
 for(const q of deployed)if(q.i===6){
  const outside=new Path2D(tripodMask(q))
  outside.rect(p.x-1400,p.y-1100,2800,2200)
  c.clip(outside,'evenodd')
 }
}
