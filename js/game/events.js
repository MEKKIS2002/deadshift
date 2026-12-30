// Raid-local state disappears with the player on deployment, death or return home.
const roamingHearing=230,roamingPace=.7,roamingSize=120
const rescueCoins=coinsFromLegacy(40)
const eventNames=['Military airdrop','Roaming horde','Survivor rescue']
const eventColors=['#ffc365','#fc846c','#78ead1']
function eventLocation(kind){
 const candidates=[],angle=rnd(2*pi)
 function add(x,y){
  const q={x:Math.round(x),y:Math.round(y)},d=dist(p,q)
  if(d<280||blocked(q.x,q.y,12)||doorsNear(x-40,y-40,x+40,y+40).some(g=>dist(g,q)<50))return
  if(kind===0){
   if(inside(q.x,q.y)||!clearBoxSpot(q)||caches.some(a=>dist(a,q)<100))return
   if(mapName==='westbridge'&&!westRooms.some(b=>b.outside&&x>b.x+36&&x<b.x+b.w-36&&y>b.y+36&&y<b.y+b.h-36))return
  }
  if(kind===1&&(d<540||!crewClear(q,{x:x+25,y})))return
  candidates.push({q,score:d+rnd(240)})
 }
 for(let i=0;i<64;i++){
  const a=angle+i*2.4,d=(kind===1?580:310)+rnd(500)
  add(p.x+d*Math.cos(a),p.y+d*Math.sin(a))
 }
 if(kind===0&&mapName==='westbridge')for(const b of westRooms)if(b.outside){
  for(let i=0;i<18;i++)add(b.x+50+rnd(b.w-100),b.y+50+rnd(b.h-100))
 }
 candidates.sort((a,b)=>a.score-b.score)
 for(const {q} of candidates.slice(0,12)){
  if(kind===1){
   const lanes=[]
   for(let i=0;i<16;i++){
    const a=i*pi/8
    for(const d of [610,410,270]){
     const b={x:q.x+Math.cos(a)*d,y:q.y+Math.sin(a)*d}
     if(crewClear(q,b)&&dist(b,p)>340){lanes.push(b);break}
    }
   }
   if(!lanes.length)continue
   q.destination=lanes.sort((a,b)=>dist(q,b)-dist(q,a)||dist(a,p)-dist(b,p))[0]
  }
  if(crewClear(p,q)||raidPath(p,q,crewClear,2200))return q
 }
}
function raidAnnounce(msg){
 playFX('staticBurst',.4);say('NORTHLINE · '+msg)
}
function beginRaidEvent(kind){
 const count=mapName==='sunburn'?18:roamingSize
 if(mapName==='sunburn'&&kind===1&&wave<4)return false
 const events=p.events
 if(events[kind]||kind===1&&(rest||lab.f5||z.length+count>320))return false
 const q=eventLocation(kind)
 if(!q)return false
 if(kind===0){
  Object.assign(q,{type:'ammo',military:true,fall:12,phase:rnd(6),usePrompt:()=> 'Open military supply drop',onUse:openMilitaryDrop})
  caches.push(q)
  raidAnnounce('Military supplies inbound · orange smoke')
 }else if(kind===1){
  // Subgroups keep formation searches small. Leaders follow a shared column.
  q.members=[];q.packs=[];q.count=count
  const dx=q.destination.x-q.x,dy=q.destination.y-q.y,len=Math.hypot(dx,dy)
  for(let j=0;j<6;j++){
   const offset=j*len*.104
   const origin={x:q.x+dx*offset/len,y:q.y+dy*offset/len,street:true}
   const start=z.length
   spawnHorde(count/6,origin,0)
   const group=z[start].group
   group.pace*=roamingPace;group.roaming=true
   group.march={goal:q.destination};group.column=q
   group.planAt=time+j*.015
   q.packs.push(group)
   for(let k=start;k<z.length;k++){
    const m=z[k]
    const skin=['#999e88','#87897b','#a6a192'][k%3]
    Object.assign(design(m),{artKey:"roamer"+k%3,decay:2,job:-1,skin,shirt:skin,hat:0,hair:'#53534c',style:6,pants:'#464944'})
    m.roamer=true;m.s=group.pace;m.lodSeed=k%3
    q.members.push(m)
   }
  }
  raidAnnounce('Moving pack detected · avoid or eliminate')
 }else{
  Object.assign(q,{h:100,a:Math.atan2(p.y-q.y,p.x-q.x),technician:true,civilian:true,crouch:.8,
   hit:0,stride:0,walking:false,crew:[],usePrompt:()=> 'Escort survivor to extraction',onUse:recruitSurvivor})
  raidAnnounce('Civilian requesting evacuation')
 }
 events[kind]=q
 return true
}
function openMilitaryDrop(q){
 if(q!==p.events?.[0]||q.fall||!caches.includes(q))return
 p.airdrops=1;signatureDrop(5,.0225)
 caches.splice(caches.indexOf(q),1);p.events[0]=null
 const ids=rarities[3].ids,i=ids[Math.floor(rnd(ids.length))]
 for(const item of [{type:'dropped',i,loaded:cap(i),reserve:packs[i]},{type:'component',index:rnd(1)<.5?10:11},treasure(variedFind('valuable2',valuablePools[2]))]){
  putOnFloor({...item,...dropSpot(),angle:rnd(.6)-.3})
 }
 playFX('rack',.6);say('Military case · supplies on the ground')
}
function recruitSurvivor(q){
 if(q!==p.events?.[2]||!q.h||q.following)return
 q.following=true;q.crouch=0;q.type='escort'
 q.defense={crew:[q],civilian:true}
 raidAnnounce('Stay together · extract for ' + money(rescueCoins) + ' coins and 20 XP')
}
function followSurvivor(q,dt){
 const exit=q.exit||time>=(q.exitRetry||0)&&extractSites.find(s=>dist(q,s)<=15*23)
 if(exit){
  if(dist(q,exit)<=exit.r){
   p.rescueRide={person:{...q},site:exit,at:time}
   p.events[2]=null;p.rescues=1
   profile.coins+=rescueCoins;profile.exp+=20;saveProfile()
   raidAnnounce('Survivor evacuated · +' + money(rescueCoins) + ' coins / +20 XP')
   return
  }
  if(!q.exit){
   q.exit=exit;q.post=exit;q.route=null;q.arrived=false;q.retry=0
   // Boats and vehicles can occupy the center of an extraction circle.
   const bearing=Math.atan2(q.y-exit.y,q.x-exit.x)
   for(const turn of [0,.5,-.5,1,-1,1.5,-1.5,2,-2,3]){
    const a=bearing+turn
    const target={x:exit.x+Math.cos(a)*(exit.r-12),y:exit.y+Math.sin(a)*(exit.r-12)}
    if(!blocked(target.x,target.y,10)&&crewClear(q,target)){q.post=target;break}
   }
  }
  escortStep(q,q,dt*1.8)
  if(q.route)return
  q.exit=null;q.post=null;q.planAt=0;q.exitRetry=time+.6
 }
 const d=dist(p,q)
 if(d<43&&crewClear(q,p)){q.walking=false;q.route=null;turnToward(q,aimAngle(),dt,4);return}
 if(time>=(q.planAt||0)){
  q.planAt=time+.4
  const visible=crewClear(q,p)
  const target=visible?p:p.crewTrail.find(a=>dist(a,p)<d-10&&crewClear(q,a))
  if(target||!q.route||q.arrived){
   const goal=target||p
   q.post={x:goal.x,y:goal.y};q.arrived=false;q.route=null
  }
 }
 escortStep(q,q,dt)
}
function rescueClose(q){return q?.following&&q.h>0&&dist(p,q)<130&&crewClear(q,p)}
function evacSurvivor(result){
 const q=p.events?.[2]
 if(p.rescues){result.kept.push('Survivor evacuated · reward banked');return}
 if(!q?.following)return
 if(!rescueClose(q)){result.kept.push('Survivor left behind');return}
 p.events[2]=null
 result.coins+=rescueCoins;result.exp+=20
 result.kept.push('Survivor rescued · +' + money(rescueCoins) + ' coins / +20 XP')
}
// A report is a snapshot. Losing contact must not reveal the player's next move.
function alertColumn(pack,source){
 if(!pack)return
 pack.contact={x:source.x,y:source.y,until:time+9}
 for(const g of pack.packs){
  if(g.march){g.march=null;g.leader.goal=null;g.leader.rethink=0}
  g.joinAt=0
 }
}
function patrolLeg(m){
 const heading=m.a+rnd(1.2)-.6
 for(const length of [420,210,95,42])for(let i=0;i<12;i++){
  const a=heading+(i%2?1:-1)*Math.ceil(i/2)*pi/6
  const q={x:m.x+length*Math.cos(a),y:m.y+length*Math.sin(a)}
  if(crewClear(m,q))return q
 }
}
function marchHorde(m,dt,d){
 const g=m.group
 if(!g||m!==g.leader||d<42||m.bashing||m.breachPlan)return false
 const contact=g.column.contact
 if(contact&&m.tracking&&(!crewClear(m,p)||d<90))return false
 if(g.waiting)return true
 // Follow the closest group's trail around corners. Slow for gaps without
 // letting a single trapped member hold the entire column indefinitely.
 const ahead=g.ahead,lead=ahead?.leader
 if(contact||lead){
  const target=contact||lead
  if(dist(m,target)<(contact?18:56))return !contact
  if(time>=(g.joinAt||0)){
   g.joinAt=time+.24
   g.join=crewClear(m,target)?target:ahead?.trail.find(a=>dist(m,a)>12&&crewClear(m,a))
   if(!g.join&&!contact)g.join=rejoin(m,target)
  }
  if(!g.join)return false
  m.a=Math.atan2(g.join.y-m.y,g.join.x-m.x)
  steer(m,g.join,dt,d);return true
 }
 const route=g.march??={}
 if(time>=(route.check||0)){
  route.check=time+.35
  if(!route.goal||dist(m,route.goal)<32||!crewClear(m,route.goal)||route.last&&dist(m,route.last)<2)
   route.goal=patrolLeg(m)
  route.last={x:m.x,y:m.y}
 }
 if(!route.goal)return true
 m.a=Math.atan2(route.goal.y-m.y,route.goal.x-m.x)
 steer(m,route.goal,g.regroup?dt*.45:dt,d);return true
}
function raidEvents(dt){
 if(!wave||p.h<=0)return
 if(!p.events){
  p.events=[null,null,null];p.eventQueue=rnd(1)<.05?[0,1,2]:[1,2];p.nextEvent=time+35+rnd(25)
 }
 incidentTick()
 if(time>=p.nextEvent&&p.eventQueue.length&&!lab.f5){
  const idx=Math.floor(rnd(p.eventQueue.length))
  if(beginRaidEvent(p.eventQueue[idx])){p.eventQueue.splice(idx,1);p.nextEvent=time+90+rnd(45)}
  else p.nextEvent=time+7
 }
 const [drop,pack,civilian]=p.events
 if(drop&&!drop.fall&&!drop.signal){
  drop.signal=true;reportNoise(drop,1200);raidAnnounce('Drop landed · infected responding')
 }
 if(pack){
  let count=0,leader
  for(const m of pack.members)if(m.h>0){
   count++
   if(!leader||m.group?.leader===m&&dist(m,p)<dist(leader,p))leader=m
  }
  if(count){
   const live=pack.packs.filter(g=>g.leader.h>0).reverse()
   if(pack.contact&&time>=pack.contact.until){
    pack.contact=null
    for(const g of live){g.march={};g.joinAt=0}
   }
   for(const [i,g] of live.entries()){
    g.ahead=live[i-1]
    g.regroup=!!live[i+1]&&dist(g.leader,live[i+1].leader)>138
   }
   pack.x=leader.x;pack.y=leader.y;pack.count=count
  }else{
   p.hordeCleared=1;p.events[1]=null;putOnFloor({...treasure(variedFind('valuable2',valuablePools[2])),x:pack.x,y:pack.y})
   raidAnnounce('Pack eliminated · recover the valuables')
  }
 }
 if(civilian?.following&&civilian.h>0){
  crewTrail();followSurvivor(civilian,dt)
 }
}
function eventHud(){
 if(!p.events)return
 let y=127
 p.events.forEach((q,j)=>{
  if(!q)return
  const col=eventColors[j],d=Math.ceil(dist(p,q)/23)
  if(j===1)return
  if(j===0){box(22,y,14,12,col);box(28,y,2,12,'#142127');box(22,y+4,14,2,'#142127')}
  else{dot(29,y+2,3,col);box(24,y+6,10,7,col)}
  label(d+'m',43,y+11,11,col)
  rot(92,y+6,Math.atan2(q.y-p.y,q.x-p.x),()=>poly([[7,0],[-5,-5],[-2,0],[-5,5]],col))
  y+=33
 })
 incidentHud(y)
}
function eventPins(s){
 incidentPins(s)
 p.events?.forEach((q,j)=>{
  if(!q||j===1)return
  const x=q.x*s,y=q.y*s
  dot(x,y,10,'#08121c');dot(x,y,8,eventColors[j]);label(['A','H','S'][j],x,y+4,11,'#08121c','center')
  label(eventNames[j].toUpperCase(),x,y-12,11,eventColors[j],'center')
 })
}

function militaryCase(){
 const ink='#0b1419'
 box(-26,-16,52,34,ink);box(-24,-14,48,30,'#53613f')
 for(let j=0;j<5;j++){
  box(-22,-12+j*5,44,4,j%2?'#65714f':'#727c59')
  box(-22,-12+j*5,44,1,'#949a71')
 }
 for(const u of [-21,15]){
  box(u,-16,6,33,ink);box(u+1,-15,4,30,'#394343')
  for(const y of [-12,6]){box(u-1,y,8,6,'#161f25');box(u,y,6,4,'#b3ac86');box(u+1,y+2,4,2,'#4a514b')}
 }
 box(-12,-10,24,20,'#303d2b');box(-11,-9,22,2,'#ea963f')
 label('MIL',0,4,11,'#eee1b0','center')
 for(const x of [-25,18])for(const y of [-16,12]){box(x,y,7,5,'#202b2e');box(x+1,y,5,2,'#83908a')}
}
function drawRaidEvents(){
 const [drop,,q]=p.events
 if(drop&&clearSight(drop)&&dist(p,drop)<700*view()){
  const {x,y}=drop
  if(drop.fall){
   for(let j=0;j<12;j++){
    const a=j*pi/6+time*.3
    box(x+Math.cos(a)*38,y+Math.sin(a)*26,4,3,'#ffc366')
   }
  }else{
   box(x+30,y-3,6,13,'#202630');box(x+31,y,4,7,'#f06d32')
   glow(x+33,y,48,'#ff722e80')
   for(let j=0;j<25;j++){
    const f=(time*.32+j/25)%1,w=4+Math.floor(f*19)
    c.save();c.globalAlpha=.64*(1-f)
    box(x+32+f*38+Math.sin(f*10+j)*w*.45,y-f*93,w,w,j%2?'#f17438':'#ffad53')
    c.restore()
   }
  }
 }
 if(p.departure?.escort||!q||dist(q,p)>650*view()||!clearSight(q))return
 drawHero(q,time)
 if(!q.following)label('!',q.x,q.y-24,14,'#ffbf73','center')
 box(q.x-20,q.y+18,40,4,'#0d1822');box(q.x-19,q.y+19,38*q.h/100,2,q.h>35?'#79eac6':'#ff7457')
 if(!q.following){
  glow(q.x+17,q.y+9,43,'#ff653866')
  box(q.x+14,q.y+4,5,12,'#8c402e');box(q.x+14,q.y+3,5,4,'#ffbc73')
 }
}
