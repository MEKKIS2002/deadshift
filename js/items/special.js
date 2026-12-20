// Workshop-only gear. Shop and loot tables use the original four utility IDs.
const specialPlans=[
 ['Veil XL','A wider smoke screen. Confuses infected within 195 units for 35 seconds.','#9ad9e9',2,2],
 ['Shard','Burst fragments reach exposed infected beyond the blast, up to 225 units.','#fc9a56',0,3],
 ['Tripod camera','Lights nearby rooms or streets for 90 seconds. C switches or hides the feed.','#77e6bc',1,4],
 ['Echo beacon','Broadcast a false alarm for 18 seconds. Draws infected without exploding.','#d3aff0',1,2]
]
for(const [name,desc,tone] of specialPlans)items.push([name,0,desc,tone])
function craftSpecial(j){
 const s=stores(),plan=specialPlans[j]
 if(!plan||s.materials[plan[3]]<1||s.parts<plan[4])return
 s.parts-=plan[4];s.materials[plan[3]]--;s.supplies[j+4]++
 saveProfile();playFX('rack',.4);facilityPage(1)
}
const specialIcons=[]
function utilitySprite(i){
 if(i<4)return productArt(i)
 if(specialIcons[i])return specialIcons[i]
 const k=document.createElement('canvas');k.width=40;k.height=32
 const g=k.getContext('2d'),tone=items[i][3]
 function block(x,y,w,h,col){
  g.fillStyle='#090f15';g.fillRect(x-1,y-1,w+2,h+2)
  g.fillStyle=col;g.fillRect(x,y,w,h);g.fillStyle='#ffffff42';g.fillRect(x,y,w,1)
 }
 if(i===6){
  for(let j=0;j<7;j++)for(let d of [-1,1])block(19+d*j,15+j*2,2,3,'#98aaa7')
  block(19,15,2,13,'#66747a');block(8,7,22,10,'#486260');block(27,8,6,8,'#111b20')
  block(9,6,20,2,'#a3bdbd');block(12,10,5,3,tone);block(31,9,2,5,tone)
 }else if(i===7){
  block(13,3,2,16,'#859498');block(11,10,18,18,'#474056');block(14,12,12,4,tone)
  for(let j=0;j<3;j++)block(15,19+j*3,10,1,'#131926')
 }else{
  block(16,5,9,7,'#606e6d');block(13,10,15,18,i===4?'#637784':'#704939')
  block(15,4,14,3,'#a6afb0');block(28,7,2,9,'#899597')
  if(i===4){block(14,15,13,7,tone);block(17,17,7,2,'#34546a')}
  else for(let x=14;x<27;x+=5)for(let y=11;y<27;y+=6)block(x,y,4,4,y===11?tone:'#ae6338')
 }
 return specialIcons[i]=k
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
function cycleFeed(){
 const cams=deployed.filter(q=>q.i===6)
 p.feed=cams[cams.indexOf(p.feed)+1]||null
 if(!p.feed)say(cams.length?'Camera hidden · C to reconnect':'No camera deployed')
}
function cameraHud(){
 const q=p.feed
 if(!q)return
 if(!deployed.includes(q)){p.feed=null;return}
 // Render a clipped live view without moving the player camera or revealing loot.
 const x=727,y=70,w=212,h=132
 box(x-3,y-20,w+6,h+23,'#081514');label('C / LIVE   '+Math.ceil(q.duration-q.age)+'s',x+6,y-6,11,'#91efbc')
 box(x,y,w,h,'#030b0c')
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 c.translate(x+w/2,y+h/2);c.scale(.42,.42);c.translate(-q.x,-q.y)
 c.clip(tripodMask(q))
 c.drawImage(floor,q.x+OX-260,q.y+OY-165,520,330,q.x-260,q.y-165,520,330)
 box(q.x-260,q.y-165,520,330,'#194b4077')
 for(const m of z)if(m.h>0&&dist(q,m)<310&&line(q,m,0,1)&&clearRoute(q,m)){
  dot(m.x,m.y,10,'#391e18');dot(m.x,m.y,6,'#ff8966')
 }
 dot(q.x,q.y,5,'#fff2a1');dot(p.x,p.y,8,'#a8ffe9')
 c.restore()
 for(let v=0;v<h;v+=4)box(x,y+v,w,1,'#010b0c44')
}

// Stationary floodlights use the same occlusion polygon for the monitor,
// world light and actors. They never grant interaction or shooting access.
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
