function dropChance(){return 1+.5*p.luck}
function dropAmmo(m){
 if(m.heavy||m.stalker||m.k===3)utilityDrop(m,m.heavy?.05:.015,true)
 for(let slot of [0,1])if(rnd(100)<dropChance()+(m.officer?10:0)){
 scatter(m,'ammo',1+Math.floor(rnd(4))+p.yieldBonus,slot)
 }
}
let supplySites
function clearBoxSpot(q){{let u=q.x-precinct.x,v=q.y-precinct.y;if(u>=0&&u<300&&v>=0&&v<235||u>=1285&&u<1565&&v>=595&&v<855)return false}
 if(q.y>2480)return false
 return !nearWater(q)&&!vents.some(v=>dist(q,v)<80)&&!stations.some(a=>dist(a,q)<102)&&!doors.some(a=>dist(a,q)<72)&&
 [[0,0],[-24,-16],[-24,16],[24,-16],[24,16]].every(([x,y])=>!blocked(q.x+x,q.y+y,10))
}
function fillBoxes(minimum){
 while(loot.length<minimum){
 let free=supplySites.filter(q=>dist(q,p)>(minimum===5?680:160)&&clearBoxSpot(q)&&!loot.some(b=>dist(q,b)<290)&&!caches.some(b=>dist(q,b)<110))
 if(!free.length)free=supplySites.filter(q=>dist(q,p)>155&&clearBoxSpot(q)&&!loot.some(b=>dist(q,b)<100)&&!caches.some(b=>dist(q,b)<90))
 if(!free.length)break
 let q=free[Math.floor(rnd(free.length))]
 loot.push({x:q.x,y:q.y})
 }
}
function resetBoxes(){
 if(!supplySites){
 supplySites=loot.filter(clearBoxSpot)
 for(let i=0;i<1800;i++){
 let q={x:70-OX+Math.floor(rnd(X-140)),y:70-OY+Math.floor(rnd(Y-150))}
 if(clearBoxSpot(q)&&!supplySites.some(b=>dist(q,b)<245)&&nodes.some(n=>dist(n,q)<490&&line(n,q)))supplySites.push(q)
 }
 }
 refills.clear();loot.length=0;currentCase=null
 for(let q of stations)if(q.type==='crate')moveCase(q,true)
 fillBoxes(20)
}
// Toss container contents toward clear floor within the base magnet's reach.
function spill(source,kind,n,slot){
 if(n<=0)return
 let facing=Math.atan2(source.y-p.y,source.x-p.x),spot=p,best=-Infinity
 for(let j=0;j<16;j++){
 let angle=facing+Math.ceil(j/2)*(j%2?1:-1)*pi/8
 let target={x:p.x+26*Math.cos(angle),y:p.y+26*Math.sin(angle)}
 if(blocked(target.x,target.y,10)||!line(p,target)||!clearRoute(p,target))continue
 let space=26
 for(const item of floorGuns)if(Math.abs(item.x-target.x)<26&&Math.abs(item.y-target.y)<26)space=Math.min(space,dist(item,target))
 for(let other of drops)space=Math.min(space,dist(other,target))
 let score=space-j*.55
 if(score>best){spot=target;best=score}
 }
 let start=line(source,spot,0)&&clearRoute(source,spot)?source:p
 drops.push({since:wave,kind,n,slot,x:spot.x,y:spot.y,life:180,height:5,angle:rnd(.8)-.4,
   toss:{dx:start.x-spot.x,dy:start.y-spot.y,age:0,duration:.29+rnd(.07),
     roll:rnd(2)-1,rest:.08+rnd(.04),hop:.125+rnd(.025)},fromContainer:true})
}
function openBox(q){
 let index=loot.indexOf(q)
 if(index<0)return
 unseal(q,'supply');loot.splice(index,1)
 for(let j=0;j<2;j++){spill(q,'cash',65);spill(q,'scrap',2)}
 spill(q,'ammo',14+Math.floor(rnd(11)),p.main!=null&&rnd(1)<.64?1:0)
 containerGear(q,true);queueRefill(q,true);utilityDrop(q,.02);searchAudio({...q,name:'Locker'});fillBoxes(5)
}
function spawnAmmo(){
 for(let j=0;j<180;j++){
 let angle=rnd(2*pi),distance=155+rnd(245)
 let q={x:Math.round(p.x+Math.cos(angle)*distance),y:Math.round(p.y+Math.sin(angle)*distance*.64+48),type:'ammo',fall:10,phase:rnd(6.28)}
 if(q.y>1975||dist(q,p)<135||(mapName!=='westbridge'&&shelter(q))||!clearBoxSpot(q))continue
 if([...loot,...caches].some(n=>dist(n,q)<96))continue
 if(j<100&&!clearSight(q))continue
 if(!nodes.some(n=>n.cost<900&&dist(n,q)<550&&line(n,q)))continue
 caches.push(q);if(caches.length>10)caches.splice(caches.findIndex(a=>!a.military),1)
 return true
 }
 return false
}
function descend(q,dt){
 if(!q.fall)return
 q.fall=q.fall<=dt+.000001?0:q.fall-dt
 if(!q.fall){
 q.landed=time
 if(inSight(q)){playFX('wood0',.48,q,.83);burst(q.x,q.y,'#a2adb3',9)}
 }
}

function supplyTick(dt){
 supplyTime-=dt
 if(supplyTime<=0)supplyTime=spawnAmmo()?120+rnd(75):5
 for(let q of caches)descend(q,dt)
 drops=drops.filter(q=>{
 q.life-=dt
 if(q.life<=0)return false
if(q.ignored&&dist(p,q)>q.ignored)q.ignored=0;if(q.ignored)return true
 if(q.toss){
 let t=q.toss
 if(t.delay>0){t.delay-=dt;return true}
 t.age+=dt
 let after=t.age-t.duration
 // Follow the clear path to the landing point in three shrinking arcs.
 let first=after<0,second=after<t.hop
 let f=first?t.age/t.duration:second?after/t.hop:Math.min(1,(after-t.hop)/(.6*t.hop))
 t.travel=first?1-.65*f:second?.35-.25*f:.10*(1-f)
 q.height=(first?5*(1-f):0)+(first?72:second?30:11)*f*(1-f)
 if(!first&&!t.landed){t.landed=true;playFX(q.kind==='scrap'?'clang':'step',.085,q,1.6)}
 if(after<t.hop*1.6+t.rest)return true
 q.toss=null
 }
 if(q.kind==='hp'&&p.h>=p.max)return true
 if(q.vz)bounceDrop(q,dt)
 if(q.kind==='utility'&&(q.slot>=firstMedicine?suppliesFull():utilityFull())){q.pull=0;return true}
 let d=dist(p,q),radius=24+16*p.magnet
let receiver=q.slot?p.main:p.side
 if(d>radius+12||q.kind==='ammo'&&receiver!=null&&p.reserve[receiver]>=reserveMax(receiver)||!clearRoute(p,q)||!line(p,q,0)||!revealed(q)){q.pull=0;return true}
 if(d<=radius)q.pull=(q.pull||0)+dt
 if(d<12||q.pull>=(q.fromContainer?.10:.16)){if(q.kind==='ammo'&&receiver!=null){let excess=q.n+p.reserve[receiver]-reserveMax(receiver);if(excess>0){grab({...q,n:q.n-excess});q.n=excess;q.pull=0;return true}}grab(q);return false}
 let speed=q.fromContainer?205+p.magnet*44:d<=radius?85+p.magnet*44:24
 let f=Math.min(.95,speed*dt/d)
 q.x+=(p.x-q.x)*f;q.y+=(p.y-q.y)*f
 return true
 })
}
function collect(q){
 if(q.fall>0||!caches.includes(q))return
 let a=120,b=p.main==null?75:Math.ceil(2.5*Math.max(18,Math.round(packs[p.main]*.3)))
 if(p.main!=null)b=Math.min(b,reserveMax(p.main)-p.reserve[p.main])
 spill(q,'ammo',b,1);spill(q,'ammo',Math.min(a,roomFor({slot:0})),0)
 unseal(q,'ammo');caches.splice(caches.indexOf(q),1);searchAudio({...q,name:'Locker'})



}





function canopy(q){
 let f=q.fall,air=clamp(f/1.25,0,1),sway=Math.sin(time*1.64+q.phase)*air
 let pack=f?1:clamp(1-(time-(q.landed??-1))*2,0,1)
 oval(q.x,q.y+5,22+f*1.2,12+f*.62,'rgba(4,11,18,'+(.45-f*.03)+')')
 rot(q.x+sway*14,q.y-14*f,sway*.07,()=>{
 if(pack>0){
 c.save();c.translate(-sway*9,-10-40*pack);c.scale(1,pack)
 for(let j=-2;j<=2;j++)stroke(j*17,2,(j>0?15:-15)+sway*9,44,.9,'#dacba5bb')
 oval(0,1,39,7,'#342b2a')
 for(let j=-38;j<38;j+=2){
 let u=j/38,top=Math.round(-26*Math.sqrt(1-u*u)),segment=Math.floor((j+38)/15.2)
 let light=segment%2===1,bump=Math.sin(((j+38)%15.2)*pi/15.2)
 box(j,top,2,4-top,light?'#5d5947':'#414338')
 box(j,top,2,Math.max(1,Math.round((2-top)*(.52+.38*bump))),light?'#a9a388':'#777863')
 if(q.military){
  box(j,top,2,4-top,light?'#ce753c':'#495846')
  box(j,top,2,Math.round((2-top)*(.5+.4*bump)),light?'#edaa61':'#83926f')
 }
 box(j,top,2,2,light?'#d6d2b7':'#a9ad99')
 }
 c.restore()
 }
 if(q.military)militaryCase()
 else fieldCase(false,0,Math.abs(Math.floor(q.phase||0))%3)
 })
}
function drawAmmo(){
 for(let q of caches)faded(q,seenAlpha(q,18),()=>canopy(q))
}

function lootMenu(){
 screen('lootperk',head('Loot drop')+'<div class=row>'+['Drop chance','Drop amount'].map((name,j)=>{
 let l=j?p.yieldBonus:p.luck
 return '<article><div class=k>LEVEL '+l+' / 4</div><h3>'+name+'</h3><p>'+(j?'+1 round per ammo drop':'+0.5 percentage points per ammo type')+'</p><button '+(l>=4?'disabled':'')+' onclick="boostLoot('+j+')">'+(l>=4?'Maxed':'Choose')+'</button></article>'
 }).join('')+'</div></section>')
 lockChoices()
}
function boostLoot(j){if(performance.now()<choiceReadyAt)return;let key=j?'yieldBonus':'luck';if(mode!=='lootperk'||p[key]>=4)return;p[key]++;sound(810);upgrade()}















// Visibility fades instead of popping: quick to appear, a little slower to go.
