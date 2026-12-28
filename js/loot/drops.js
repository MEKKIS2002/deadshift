function scatter(m,kind,n,slot){
 const force=Math.random()**1.7
 let a=rnd(2*pi),speed=14+force*96
 let q={x:m.x,y:m.y,kind,n,slot,angle:rnd(1.05)-.525,life:180,height:0,vz:24+force*116,spin:(rnd(2)-1)*(1+force*5)}
 for(let j=0;j<12;j++){
 let d=4+rnd(8),x=m.x+d*Math.cos(a),y=m.y+d*Math.sin(a)
 if(!blocked(x,y,10)&&line(m,{x,y})&&clearRoute(m,{x,y})&&!drops.some(b=>Math.hypot(b.x-x,b.y-y)<12)){q.x=x;q.y=y;break}
 a+=2.4
 }
 q.vx=speed*Math.cos(a);q.vy=speed*Math.sin(a)
 q.since=wave;drops.push(q)
}
function bounceDrop(q,dt){
 for(let axis of ['x','y']){
 let v='v'+axis,next={x:q.x,y:q.y}
 next[axis]+=q[v]*dt
 if(blocked(next.x,next.y,10)||!clearRoute(q,next))q[v]*=-.45
 else q[axis]=next[axis]
 }
 q.angle+=q.spin*dt
 q.height+=dt*(q.vz-340*dt);q.vz-=680*dt
 if(q.height<=0){
 q.height=0;q.vz*=-.4;q.vx*=.55;q.vy*=.55;q.spin*=.5
 if(q.vz<19)q.vz=0
 }
}
// Convert whole rounds only. Keep remainders across small pickups.
function converting(q){return !q.repacked&&p.convert===(q.slot?-1:1)}
function otherSpace(q){
 const i=q.slot?p.side:p.main
 return i==null?Infinity:Math.max(0,reserveMax(i)-p.reserve[i])
}
function pickupAmmo(q){
 let n=q.n
 const i=q.slot?p.main:p.side
 if(converting(q)){
  const total=n+(p.convertCarry||0),other=q.slot?p.side:p.main
  const moved=Math.min(Math.floor(total/5),otherSpace(q))
  p.convertCarry=total%5
  n-=moved
  const bonus=(p.convertBonus||0)+moved
  const amount=moved+Math.floor(bonus/5)*Math.max(0,(p.ranks[q.slot?'Reserve swap':'Reclaim']||1)-1)
  p.convertBonus=bonus%5
  if(other==null)p[q.slot?'sideBank':'bank']+=amount
  else addReserve(other,amount)
 }
 if(i==null)p[q.slot?'bank':'sideBank']+=n
 else addReserve(i,q.repacked?n:Math.round(n*(p.ammoSkill||1)))
}
function grab(q){
 if(q.kind==='utility'){
 if((q.slot>=firstMedicine?suppliesFull():utilityFull()))return
 p.bag[q.slot]++;revealLoot(q);playFX('cloth',.13);return
 }
 if(q.kind==='cash'||q.kind==='scrap'){
 let last=p.receipts[q.kind]
 p.receipts[q.kind]={t:time,n:q.n+(last&&time-last.t<.36?last.n:0)}
 }
 if(q.kind==='hp'){q.n=Math.min(Math.round(q.n*(p.medic||1)),p.max-p.h);p.h+=q.n}
 else if(q.kind==='cash'){if(q.vaultCash)p.vaultCash=true;q.n=Math.round(q.n*(p.cashSkill||1));p.cash+=q.n;p.looted=(p.looted||0)+q.n}
 else if(q.kind==='scrap'){q.n=Math.round(q.n*(p.scrapSkill||1));p.scrap+=q.n;p.looted=(p.looted||0)+q.n*4}
 else pickupAmmo(q)
 if(q.fromContainer)revealLoot({...q,n:Math.round(q.n*10)/10})
 playFX(q.kind==='cash'?'coin':'snap',.095)
}
function itemSprite(q){
 if(q.kind==='utility')return utilityIcon(q.slot,0,0,1.08)
 if(q.kind==="hp"){box(-9,-7,18,14,"#c4c4b7");box(-6,-2,12,4,"#ac3831");box(-2,-6,4,12,"#ac3831");return}
 if(q.kind==='cash'){
 for(let j=2;j>=0;j--)rot(-j*.6,j*1.4,j===1?.14:0,()=>{
 box(-10,-5,20,11,'#1b2923');box(-10,-5,20,10,j?'#8b9e79':'#9aa584')
 box(-9,-4,18,8,'#507354');box(-8,-3,16,6,'#778a67')
 oval(-1,0,3.2,3.6,'#375840');oval(-1,-.6,1.6,2.4,'#758b60')
 for(let s of [-1,1]){dot(s*6,0,1.35,'#42644b');box(s*7-1,-3,2,1,'#aaa885')}
 })
 box(1,-5,4,13,'#97724b');box(1,-5,4,10,'#ae925e');box(1,-5,1,10,'#bca87e')
 }else if(q.kind==='scrap'){
 rot(1,2,-.32,()=>{box(-10,-3,21,8,'#392624');box(-10,-4,21,6,'#875538');box(-9,-4,18,1,'#af8058');for(let i of [-6,0,6])dot(i,-1,1.4,'#3a2824')})
 rot(-3,-2,.42,()=>{
 for(let j=0;j<8;j++)rot(0,0,j*pi/4,()=>{box(4,-1,4,3,'#474641');box(4,-2,4,3,'#868681')})
 dot(0,0,6.3,'#43464c');dot(-.5,-.8,5.8,'#959487');dot(0,0,4.6,'#706a5e');dot(0,0,3,'#152028')
 stroke(-4,-3,-1,-5,1,'#b0ad9f')
 })
 rot(6,-2,.32,()=>{box(-2,-5,5,11,'#512e22');for(let j=-5;j<=4;j+=2){box(-2,j,5,1,'#9c643f');box(-1,j,2,1,'#b39b76')}})
 }else{
 let long=q.slot===1
 box(-9,-5,17,13,'#1b1b19');box(-8,-5,15,12,long?'#5a4831':'#4b606a')
 for(let j=0;j<4;j++){
 let x=j*4-8,y=long?-8:-5
 box(x,y,3,12,'#523426');box(x,y+3,3,9,'#be873b');box(x+1,y+3,1,8,'#c5a76a')
 box(x+1,y-1,1,4,'#d47640');box(x,y+1,3,2,'#96522d')
 }
 box(-9,0,17,6,long?'#814333':'#37576d');box(-9,0,17,1,'#a09170')
 box(-7,2,9,3,'#afaa92');box(-6,3,6,1,'#575147')
 rot(9,2,.5,()=>{box(-1,-5,3,10,'#98682f');box(0,-4,1,8,'#af9464')})
 }
}
function revealLoot(...items){
 let cards=p.finds=p.finds.filter(q=>time-q.t<2.2)
 for(let {kind,n,slot} of items){
 if(!n)continue
 let type=kind==='utility'?['Grenade','Smoke','Energy','Pipe bomb'][slot]:kind==='ammo'?(slot?'Main':'Sidearm'):kind==='cash'?'Cash':kind==='hp'?'Health':'Scrap'
 let prior=cards.find(q=>q.type===type)
 if(prior){prior.n+=n;prior.t=time}
 else cards.push({kind,slot,type,n,t:time})
 }
}
function showFinds(){
 let cards=p.finds.filter(q=>time-q.t<2.2).slice(-7)
 if(!cards.length)return
 c.save();c.shadowBlur=0;c.shadowOffsetY=0
 let x=480-60*cards.length
 for(let q of cards){
 let age=time-q.t,rise=Math.max(0,1-age*6)**2
 let color=q.kind==='utility'?items[q.slot][3]:{Cash:TONE.cash,Scrap:TONE.scrap,Health:'#ff887b',Main:'#ffb172',Sidearm:'#84d7f4'}[q.type]
 rot(x,441+rise*10,0,()=>{
 c.globalAlpha*=clamp((2.2-age)*3,0,1)
 rot(22,20,0,()=>{
 let s=1.32+rise*.42;c.scale(s,s)

 itemSprite(q)
 })
 label(q.type.toUpperCase(),47,14,11,color)
 label((q.kind==='cash'?'$':'')+q.n,46,33,18,'#fff8df')
 })
 x+=120
 }
 c.restore()
}

function drawDrops(){
 const burst=p.searchBurst
 if(burst&&time-burst.at<.48&&clearSight(burst)){
  const u=(time-burst.at)/.48
  c.save();clipView();c.globalAlpha=(1-u)**2
  glow(burst.x,burst.y,34,'#ffc78368')
  for(let j=0;j<11;j++){
   const a=j*2.4,r=(8+j*2)*u
   box(burst.x+Math.cos(a)*r,burst.y+Math.sin(a)*r-13*Math.sin(pi*u),j%3+1,1,j%2?'#c1b7a1':'#ffe2ac')
  }
  c.restore()
 }
 for(let q of drops){if(q.toss?.delay>0)continue
 let fa=seenAlpha(q,10);if(!fa)continue
 c.save();c.globalAlpha*=fa
 if(q.toss){
 let t=q.toss,f=t.travel??1
 c.translate(t.dx*f,t.dy*f)
 }
 c.globalAlpha*=Math.min(1,q.life/2)
 oval(q.x+1,q.y+3,10,5,'rgba(3,7,10,'+(.48-q.height*.018)+')',q.angle)
 rot(q.x,q.y-q.height,q.angle+(q.toss?q.toss.roll*(q.toss.travel??1)*2.4:0),()=>{
 c.scale(.88,.88)
 c.globalAlpha*=.85
 itemSprite(q)
 })
 c.restore()
 }
}
// Spectator mode (admin): a free camera over the whole city with lighting, fog and roofs off.
let spectate={x:0,y:0,zoom:2.4}
