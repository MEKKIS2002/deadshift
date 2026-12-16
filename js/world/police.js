function policeTrim(q,t){
 if(q.wreck)return
 box(26,-19,20,38,'#c0c8ca')
 for(let s of [-1,1]){
 box(-19,s*18-3,42,6,'#bdcaca');box(-12,s*18-1,26,2,'#40648a')
 }
 rot(36,0,-pi/2,()=>label('POLICE',0,4,10,'#1c3449','center','Impact'))
 box(-8,-17,11,34,'#0d141a')
 for(let s of [-1,1]){
 let col=s<0?'#3c87ff':'#ff413a',on=q.beacon&&(Math.floor(t*3)%2===(s<0?0:1))&&t*12%2<1.78
 box(-6,9*s-6,7,12,s<0?'#204c95':'#93342d')
 if(on){glow(-3,s*19,105,col+'79');glow(-3,s*11,35,col);box(-5,s*9-5,5,10,'#fff8ee')}
 }
}
// Local reinforcements keep fighting, but never occupy a scheduled wave slot.
function activeWaveCount(){return z.reduce((count,m)=>count+Number(!m.precinctSpawn&&m.h>0),0)}
function waveCleared(){return !queuedInfected()&&!alarmQueue&&!activeWaveCount()}
function nearPrecinct(){
 let x=p.x-precinct.x,y=p.y-precinct.y
 if(y>precinct.h+300||x< -300||x>precinct.w+300||y< -300)return false
 // The lobby projects beyond the two parking wings.
 return Math.hypot(x-clamp(x,0,precinct.w),y-clamp(y,0,1110))<=300||Math.hypot(x-clamp(x,840,1640),y-clamp(y,1110,precinct.h))<=300
}
function precinctAlarm(){
 if(!wave||rest||time<p.nextPatrol||!nearPrecinct()||waveCleared())return
 let first=p.raid!==wave
 // Like the bank, the precinct comes in surges with short quiet breaks between them, and it
 // never keeps more than 50 of its own infected alive at once.
 let alive=z.reduce((n,m)=>n+Number(m.precinctSpawn&&!m.bankSpawn&&m.h>0),0)
 if(alive>=50){p.nextPatrol=time+1;return}
 let P=p.precinctWave??={surgeEnd:0,lullEnd:0}
 if(!first){
  if(time<P.lullEnd)return
  if(P.surgeEnd&&time>P.surgeEnd){P.surgeEnd=0;P.lullEnd=time+9+rnd(5);say('Police HQ  /  It goes quiet');return}
  if(!P.surgeEnd){P.surgeEnd=time+22+rnd(8);playFX('rasp',.55,null,.6);say('Police HQ  /  More of them coming')}
 }else P.surgeEnd=time+22+rnd(8)
 let sites=[]
 if(rnd(1)<.14&&!(p.x>=precinct.x&&p.x<precinct.x+930&&p.y>=precinct.y&&p.y<precinct.y+490))for(let i of [Math.floor(rnd(3))*2])sites.push([i*150+90,100,true])
 for(let u of [75,465,820,1075,1380,1620,1880,2280])sites.push([u,548,false])
 for(let u of [208,640,985,1425,1830,2210])sites.push([u,816,false],[u,707,false])
 let options=sites.map(([u,v,cell])=>({x:precinct.x+u,y:precinct.y+v,cell,street:true})).filter(q=>dist(p,q)>225&&(!clearSight(q)||dist(p,q)>590*view())&&!blocked(q.x,q.y,10)&&!z.some(m=>dist(m,q)<36))
 for(let site of options)site.order=dist(p,site)+rnd(680)-(site.cell?80:0)
 let batch=options.sort((a,b)=>a.order-b.order).slice(0,Math.min(50-alive,first?Math.min(17,7+Math.floor(wave/3)):Math.min(6,3+Math.floor(wave/10))))
 let spawned=[],firstGuard=true
 for(let q of batch){
 let officer=!q.cell&&(firstGuard||rnd(1)<.93)
 if(officer)firstGuard=false
 let m=spawnOne(false,false,rnd(1)<.14?1:0,q)
 m.precinctSpawn=true;dressOfficer(m,officer,officer&&rnd(1)<.25)

 spawned.push(m)
 }
 if(!spawned.length){p.nextPatrol=time+.65;return}
 p.raid=wave;p.nextPatrol=time+Math.max(2.5,4.2-wave*.06)+rnd(.9)
 {
 assignHunts()
 for(let m of spawned)if(m.party)rememberHunt(m.party,{x:p.x,y:p.y,house:inside(p.x,p.y)})
 if(first)playFX('iron',.6,null,.6);playFX('rasp',.5,null,.68,.55)
 if(first)say('Police HQ  /  Cell block breach')
 }
}


// Old drag marks, shoe prints and scattered paper. No collision or glow.
for(let b of blocks){
 let {x,y,w,h}=b
 for(let i=0;i<w*h/(b===precinct?24000:b.residential?56000:9300);i++){
 let u=x+20+rnd(w-40),v=y+20+rnd(h-40)
 if(walls.some(o=>u>o.x-6&&u<o.x+o.w+6&&v>o.y-6&&v<o.y+o.h+6))continue
 rot(u,v,rnd(6),()=>{
 box(-4,-5,10,13,'#12121355');box(-4,-6,9,12,'#b6ac9090')
 for(let j=-4;j<4;j+=2)box(-3,j,4+rnd(3),1,'#293339a0')
 })
 }
}
for(let g of doors)if(!g.window&&g.outer&&rnd(1)<.32)rot(g.x,g.y,g.a,()=>{
 let turn=rnd(24)-12
 for(let j=0;j<68;j++){
 let x=turn+6*Math.sin(j/20),y=4+j
 for(let k=0;k<4;k++)box(x+rnd(15)-7,y,1+rnd(3),2,'#55121e51')
 if(j%13===0)rot(x+(j%2?13:-13),y,j*.06,()=>{
 dot(0,0,3,'#4f101b98');dot(0,6,2,'#471722a0')
 })
 }
 rot(31,18,-.42,()=>{
 dot(0,0,5,'#571420aa')
 for(let j=0;j<4;j++)box(-5+j*3,-10-rnd(4),2,10,'#641726bb')
 box(-7,-4,2,6,'#631525aa')
 })
})

for(let i=0;i<2200;i++){
 let x=rnd(X)-OX,y=rnd(Y)-OY
 if(inside(x,y)||inDrain({x,y})||x>2020&&x<2320)continue
 for(let j=0;j<8;j++)box(x+rnd(56),y+rnd(13),rnd(19)+2,1,'#9cafba18')
}

for(let i=0;i<600000;i++)box(rnd(X)-OX,rnd(Y)-OY,1+rnd(4),1+rnd(2),i%2?'#afc2ca14':'#02081a23')
for(let i=0;i<920;i++){
 let x=rnd(X)-OX,y=rnd(Y)-OY
 for(let j=0;j<10;j++){box(x,y,4,1,'#0a111d80');x+=3;y+=rnd(5)-2}
 if(i%5===0)for(let k=0;k<16;k++)dot(x+rnd(38),y+rnd(23),rnd(7),'#50162455')
}
for(let i=0;i<340;i++){
 let x=rnd(X)-OX,y=rnd(2000+OY)-OY
 if(inside(x,y)||x>2020&&x<2320)continue
 for(let j=0;j<14;j++)box(x+rnd(24),y+rnd(13),rnd(42),2,j%4?'#09192962':'#96b2c53f')
}
for(let l of lights){
 let {x,y,col,radius}=l
 glow(x,y,radius,col+'44');glow(x,y,33,col+'8c');box(x-6,y-3,12,6,col)
 if(!inside(x,y)&&y<2000)for(let j=0;j<25;j++)box(x-12+rnd(17),y+10+rnd(83),rnd(19),2,col+'36')
}

// The shoreline, walkable decks and gangways share outlines with the navigation mask.
const shore=[[-400,2640],[-110,2640],[160,2554],[480,2554],[570,2680],[885,2680],[885,2530],[1540,2530],[1750,2700],[2020,2700],[2150,2600],[2380,2600],[2500,2520],[3090,2520],[3090,2680],[3600,2680],[3840,2550],[4350,2550],[4470,2610],[4720,2610],[4830,2730],[5200,2730],[5380,2580],[5870,2580],[6050,2720],[6240,2720],[6450,2550],[7720,2550],[7910,2680],[8200,2680],[8200,2494],[8408,2494],[8408,2700],[8670,2700],[8870,2510],[9210,2510],[9320,2400],[9680,2400],[9800,2530],[10270,2530],[10410,2690],[10950,2690],[11100,2550],[11600,2550]]
const sea=[...shore,[11600,3600],[-400,3600]],decks=[],dockNodes=[],beacons=[]
