function hordeSize(n){return Math.min(50,15+Math.max(0,n-6))}
function planWave(n){
 let late=Math.max(0,n-5),ramp=Math.min(1,late/45),mult=typeof p!=='undefined'&&p?.beacon?2:1
 // Ease Blackwater into the full cadence over ten waves. Keep the live AI cap.
 const city=mapName==='city',airport=mapName==='westbridge'
 const intro=city||mapName==='sunburn'?Math.max(0,10-n)/9:0
 const count=mapName==='sunburn'?.76-.25*intro:city?.90-.25*intro:airport?1.18:1
 const pace=mapName==='sunburn'?1.28:city?1+.22*intro:airport?.88:1
 const base=12+n*5+late*3+Math.floor(late*Math.min(4,late*.08))
 let regular=Math.min(Number.MAX_SAFE_INTEGER-2000,Math.round(base*count)*mult)
 let packs=(n<=5?0:n<10?Number(rnd(1)<(n-5)*.18):Math.min(36,1+Math.floor((n-10)/8)))*mult
 if(mapName==='sunburn'&&n<=8)packs=0
 let size=hordeSize(n)
 return {regular,packs,size,total:regular+packs*size,
  interval:pace*(n<=5?1.03-n*.024:Math.max(.115,.91/(1+.125*late)-.025))/(mult>1?1.5:1),
  jitter:n<=5?.36:.36/(1+.12*late),
  pause:2.5/(1+.075*late),pauseJitter:2.3/(1+.12*late),
  batch:3+Math.min(32,Math.floor(late*.48)),runners:(.012+.011*(Math.min(n,5)-1)+.295*ramp)*(mapName==='sunburn'?.4:city?1-.8*intro:airport?1.18:1),
  limit:Math.min(320,Math.round((54+3*late)*(mult>1?1.8:1)))}
}
function scheduleHordes(){
 hordeQueue=[]
 // Late waves send coordinated flanks, with enough time between pairs to regroup.
 let width=wave>=30?2:1,sets=Math.ceil(wavePlan.packs/width)
 for(let j=0;j<sets;j++){
 let fraction=(j+.28+rnd(.22))/sets
 let after=Math.floor(wavePlan.regular*fraction)
 let first=Math.floor(rnd(fronts.length))
 for(let k=0;k<width&&hordeQueue.length<wavePlan.packs;k++){
 hordeQueue.push({after:after+8*k,side:fronts[(first+k)%fronts.length]})
 }
 }
}
function waveBreakSeconds(){return 35+wave}
function earlyStartBonus(){return Math.ceil(25*clamp(rest/waveBreakSeconds(),0,1))}
function belowWaveThreshold(number,total,alive){
 // Integer comparisons keep the exact 10% and 5% boundaries exclusive.
 return number>20?alive*20<total:alive<10||alive*10<total
}
function waveCleared(){
 // Let all scheduled groups arrive. Leftovers remain dangerous during the break.
 return !!wavePlan&&!queuedInfected()&&!alarmQueue&&belowWaveThreshold(wave,wavePlan.total,activeWaveCount())
}
function queuedInfected(){return left+hordeQueue.length*(wavePlan?.size||0)}


// From wave 8 a horde can be all runners or all jumpers: 0% up to wave 7,
// rising evenly to 20% at wave 20 and staying there.
function hordeVariant(){
 if(wave<=7)return 0
 return rnd(1)<Math.min(.2,(wave-7)/13*.2)?(rnd(1)<.5?1:3):0
}
function spawnHorde(count=hordeSize(wave),origin,kind=hordeVariant()){
 let first=spawnOne(true,false,kind,origin),q=first.source
 first.h=Math.round(first.h*hordeRules.health);first.damage=hordeRules.damage
 let group={leader:first,trail:[{x:q.x,y:q.y}],ready:time+.65+(count-1)*.03,pace:first.s*hordeRules.speed}
 q.hold=(count-1)*.085
 for(let i=0;i<count;i++){
 let m=i?{...first,look:null,rise:q.street?i*.03:1+i*.085}:first
 if(i){design(m);z.push(m);assignWindowRole(m)}
 m.group=group;m.slot=i?count-i:0;m.s=group.pace
 }
}
function rejoin(m,leader){
 // Search the visibility graph without modifying the normal chase field.
 let queue=[],seen=new Set()
 for(let q of nodesIn(m.x-220,m.y-220,m.x+220,m.y+220))if(dist(q,m)<220&&line(m,q)&&clearRoute(m,q)){
 queue.push([q,q]);seen.add(q)
 }
 for(let [q,first] of queue){
 for(let edge of q.links){
 if(edge.closed||edge.cellClosed)continue
 const n=edge[0]
 if(seen.has(n)||dist(n,leader)>390)continue
 if(line(n,leader)&&clearRoute(n,leader))return first
 seen.add(n);queue.push([n,first])
 }
 }
 return m.party&&!m.tracking?leader:waypoint(m)
}
function packFrame(dt){
 let packs=new Map()
 for(let m of z)if(m.h>0&&m.group){
 let list=packs.get(m.group)
 if(!list)packs.set(m.group,list=[])
 list.push(m)
 }
 for(let [group,alive] of packs){
  // Followers steer every tick. Formation slots only need replanning after
  // the leader has moved a few pixels, or immediately on a casualty.
  if(group.leader.h>0&&group.membersAlive===alive.length&&time<group.planAt)continue
  group.membersAlive=alive.length
  group.planAt=time+(group.roaming?(dist(group.leader,p)>550?.36:.16):.045)
  updateHorde(group,alive)
 }
}
function updateHorde(group,alive){
 let leader
 leader=group.leader
 if(leader.h<=0){
 let old=leader
 leader=group.leader=alive.reduce((best,m)=>dist(m,old)<dist(best,old)?m:best)
 leader.goal=null;leader.rethink=0;group.trail=[{x:leader.x,y:leader.y}];for(let a of alive)a.follow=null
 }
 if(alive.length===1){group.strungOut=false;if(!group.roaming)leader.group=null;leader.s=group.pace;return}
 let path=group.trail
 if(dist(leader,path[0])>6)path.unshift({x:leader.x,y:leader.y})
 if(path.length>50)path.pop()
 // Fill only vacant positions from the outside when the horde loses members.
 leader.slot=0
 let taken=new Set(alive.filter(m=>m.slot<alive.length).map(m=>m.slot)),hole=1
 for(let m of alive)if(m.slot>=alive.length){
 while(taken.has(hole))hole++
 m.slot=hole++;m.follow=null
 }
 let gap=0,occupied=[leader]
 for(let m of alive){
 if(m===leader)continue
 let distance=dist(m,leader)
 gap=Math.max(gap,distance)
 let a=m.slot*2.39996,r=Math.sqrt(m.slot+.75)*hordeRules.spacing
 m.s=group.pace*(distance>r+3?1.11:1.035)
 if(m.rise>0)continue
 
 if(m.follow&&time<m.followUntil&&line(m,m.follow)){occupied.push(m.follow);continue}
 m.followUntil=time+.075+rnd(.042)
 let target=null
 if(line(m,leader)){
 target=leader
 let bestSpace=0
 // Bend around walls before compressing into a doorway.
 for(let turn of group.roaming?[0,.5,-.5,1.65]:[0,.19,-.19,.39,-.39,.7,-.7,1.1,1.65]){
 let angle=a+turn*(m.slot%2?1:-1),size=r*(turn===1.65?.48:turn===1.1?.76:1)
 let point={x:leader.x+Math.cos(angle)*size,y:leader.y+Math.sin(angle)*size}
 if(!blocked(point.x,point.y,10)&&line(leader,point)&&line(m,point)&&clearRoute(leader,point)){
 let space=26;for(let other of occupied){let dx=other.x-point.x,dy=other.y-point.y;if(Math.abs(dx)<space&&Math.abs(dy)<space)space=Math.min(space,Math.hypot(dx,dy))}
 if(space>bestSpace){target=point;bestSpace=space}
 if(space>=26)break
 }
 }
 }
 // Follow the most recent unobstructed part of the group's route through corners.
 if(!target)target=path.find(q=>dist(m,q)>4&&dist(q,leader)<distance-3&&line(m,q))
 if(!target){
 let best=Infinity
 for(let q of nodesIn(m.x-220,m.y-220,m.x+220,m.y+220)){
 let dx=m.x-q.x,dy=m.y-q.y
 if(Math.abs(dx)>220||Math.abs(dy)>220)continue
 let score=Math.hypot(dx,dy)+dist(q,leader)
 if(score<best&&line(m,q)&&line(q,leader)){target=q;best=score}
 }
 if(!target&&(!group.roaming||time>=(m.retryJoin||0))){target=rejoin(m,leader);m.retryJoin=time+.8}
 }
 m.follow=target||leader;occupied.push(m.follow)
 }
 let limit=hordeRules.spacing*Math.sqrt(alive.length)+19
 leader.s=group.pace*clamp((limit-gap)/15,.52,1)*clamp(.35+(time-group.ready)*.55,.35,1)
 if(group.roaming)group.strungOut=gap>155
 group.waiting=time<group.ready

}
function packTarget(m){
 let g=m.group
 if(m.roamer&&m.tracking&&dist(m,p)<(m.slot<4?95:47)&&clearRoute(m,p))return p
 if(dist(g.leader,p)<35&&dist(m,p)<40&&line(m,p)&&clearRoute(m,p))return p
 return m.follow||g.leader
}

let fronts=[],waveStart=0,alarmQueue=0,alarmDelay=0,batch=0,entrySites=[]
const directions=['N','E','S','W'],ax=[0,1,0,-1],ay=[-1,0,1,0]
function sideOf(dx,dy){return Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0}
// Each search party estimates the source independently. Sight confirms an exact position.
let patrolOrigin,scanAt=0,routeBudget=0
function resetHunts(){
 patrols=[];waves=[];for(let q of roadGraph||[])q.seen=-999
 nextHideRoute=0;nextLoudCry=0
 scanAt=0
 let near=entrySites.filter(q=>!blocked(q.x,q.y,10)).sort((a,b)=>dist(a,p)-dist(b,p))
 let q=near[0]||p
 patrolOrigin={x:q.x,y:q.y}
}
function assignHunts(){
 let groups=new Set(),loose=[]
 for(let m of z)if(m.h>0){
 if(m.sleeping||m.blind||m.group&&m.group.leader!==m)continue
 let a=m.party
 if(!a||(m.x-a.lead.x)**2+(m.y-a.lead.y)**2>430**2){loose.push(m);continue}
 if(!groups.has(a)){groups.add(a);a.members.length=0}
 a.members.push(m)
 }
 for(let a of groups)if(!a.members.includes(a.lead))a.lead=a.members[0]
 for(let m of loose){
 let best=null,r=350**2
 if(!m.lastSeen&&!m.group)for(let a of groups)if(!a.lead.group&&!a.lastSeen&&a.members.length<4&&!a.split){
 const d=(m.x-a.lead.x)**2+(m.y-a.lead.y)**2
 if(d<r){best=a;r=d}
 }
 if(!best){
 best={lead:m,members:[]};groups.add(best)
rememberHunt(best,m.lastSeen||m.party?.memory||rumour(best.lead))
 }
 best.members.push(m);m.party=best;m.goal=null
 }
 // Smaller bands can merge when converging on the same report.
 for(let a of groups)if(!a.lastSeen&&!a.split&&!a.lead.group&&a.members.length<=5){
 for(let b of groups)if(!b.lastSeen&&!b.split&&b!==a&&!b.lead.group&&a.members.length+b.members.length<=10&&(a.lead.x-b.lead.x)**2+(a.lead.y-b.lead.y)**2<14400&&(a.target.x-b.target.x)**2+(a.target.y-b.target.y)**2<4225&&line(a.lead,b.lead)){
 for(let m of a.members){m.party=b;m.goal=null;b.members.push(m)}
 groups.delete(a);break
 }
 }
 for(let m of z)if(m.group)m.party=m.group.leader.party
 return groups
}
// New bands only know roughly where the survivor is. Closer bands get a tighter guess.
function rumour(m){
 let d=dist(m,p),spread=clamp(d*.45,220,520)
 for(let i=0;i<14;i++){
  let ang=rnd(2*pi),v=spread*(.45+rnd(.55)),x=p.x+v*Math.cos(ang),y=p.y+v*Math.sin(ang)
  if(!blocked(x,y,10))return {x,y,house:inside(x,y),at:time,rumour:true}
 }
 return patrolOrigin
}
function rememberHunt(a,spot){
 if(!a.target||dist(a.target,spot)>35||a.target.house!==spot.house){
 a.path=null;a.retry=0
 for(let m of a.members)m.rethink=0
 }
 a.target=a.memory=spot;a.rooms=null;a.house=spot.house;a.lostAt=null;a.searched=null;a.deadline=time+14+dist(a.lead,spot)/30;a.memAt=time
}
function reportNoise(q,r,exact=false,gunshot=false){
 infectedNoise(q,r)
 let fromPlayer=q===p||exact,alerted=[]
 for(let m of z)if(m.stalker&&m.h>0&&(m.hidden||m.scatter||m.hidePlan)&&dist(m,q)<Math.min(r,2600)){
  // Break cover and run toward the sound, then hide close by or attack.
  m.hidden=false;m.hidePlan=null;m.scatter=false;m.warning=0;m.lift=0;m.hiddenSince=null
  m.goal=null;m.rethink=0;m.planAt=time+2;m.lastAttack=time;m.rush=time+10;m.heardNow=time
  if(m.party){let a=Math.random()*pi*2,v=Math.min(160,dist(m,q)*.08);rememberHunt(m.party,{x:q.x+Math.cos(a)*v,y:q.y+Math.sin(a)*v,house:inside(q.x,q.y),at:time});m.party.contact=true}
 }
 let station=inPrecinct(q,160)
 for(let a of assignHunts()){
 let d=dist(q,a.lead)
 if(gunshot&&a.lead.roamer&&d>roamingHearing)continue
 // Station officers only care about noise in or right around the station.
 if(!station&&a.members.every(m=>m.precinctHome))continue
 if(d>r&&!(d<r*1.4&&a.members.some(m=>m.listener||m.security))||a.members.some(m=>m.tracking||m.heardNow===time))continue
 // Noise made by other infected (a door or window giving way) never replaces fresher
 // news of the survivor: a sighting or a shot in the last 30 s, or a trip already under way.
 if(!fromPlayer&&(time-(a.heardPlayer??-99)<30||time-(a.lastSeen?.seenAt??-99)<30||a.members.some(m=>m.mustReach||m.alertUntil>time&&m.infoAt>time-30)))continue
 // A survivor's shot: those close by (about 20 m) know the spot; everyone else only
 // learns it was somewhere within about 100 m of you, vaguer the farther they are.
 let noise=exact?0:fromPlayer?(d<450?25:Math.min(2300,Math.max(150,d*.4))):Math.min(780,d*.21)
 for(let i=0;i<14;i++){
 let ang=rnd(2*pi),v=exact?(i?14:0):fromPlayer?noise*Math.sqrt(rnd(1)):noise*(.35+rnd(.65)),x=q.x+v*Math.cos(ang),y=q.y+v*Math.sin(ang)
 if(!blocked(x,y,10)){
  let spot={x,y,house:inside(x,y),at:time}
  rememberHunt(a,spot);a.contact=true
  if(fromPlayer){
   // A shot or sound is fresher news than where they last saw you: any building search is dropped.
   a.lastSeen=null
   a.heardPlayer=time
   // Every zombie that hears player noise breaks off and runs at full speed straight to the heard spot.
   for(let m of a.members){
    if(m.precinctHome&&!station)continue
    // Keep full sprint speed active until they reach the heard spot; clear wave/rally holds.
    let runDur=25+dist(m,spot)/Math.max(40,(m.s||72)*mobility(m))
    m.alertRun=m.alertUntil=Math.max(m.alertUntil||0,time+runDur)
    m.mustReach=m.finalSpot=spot;m.wave=null;m.holdUntil=0;m.heardNow=time
    m.patrol=null;m.goal=null;m.rethink=0;m.bashing=null;m.breachPlan=null;alerted.push(m)
   }
  }
  // A sound elsewhere breaks a door fixation, unless the door leads toward the noise.
  for(let m of a.members){
   let g=m.bashing||m.breachPlan?.g
   if(!g||dist(g,q)<260||spot.house&&occupiedDoor(g,spot.house))continue
   m.bashing=null;m.breachPlan=null;m.goal=null;m.rethink=0;m.noiseFocus=time+7
  }
  break
 }
 }
 }
 if(alerted.length&&!exact&&!fromPlayer)formWaves(alerted)
 scanAt=0
}
// Attack waves: alerted infected far from you gather by direction at a rally point
// on the road, wait for most of the group, then advance together and arrive at once.
let waves=[]
function formWaves(list){
 if(!roadGraph)buildRoadGraph()
 let sectors=[[],[],[],[],[]]
 for(let m of list){
  if(dist(m,p)<900)continue
  let a=Math.atan2(m.y-p.y,m.x-p.x)
  sectors[Math.floor((a+pi)/(2*pi)*5)%5].push(m)
 }
 for(let [k,members] of sectors.entries()){
  if(members.length<3)continue
  let ds=members.map(m=>dist(m,p)).sort((a,b)=>a-b),med=ds[ds.length>>1]
  let R=clamp(med*.55,700,1600),a=(k+.5)/5*2*pi-pi,aim={x:p.x+Math.cos(a)*R,y:p.y+Math.sin(a)*R}
  let rally=null,bd=Infinity
  for(let q of roadGraph){let d=dist(q,aim);if(d<bd&&dist(q,p)>600){bd=d;rally=q}}
  if(!rally)continue
  let w={rally:{x:rally.x,y:rally.y},members,phase:'gather',until:time+Math.min(40,10+ds.at(-1)/60)}
  for(let m of members){m.wave=w;m.mustReach=w.rally;m.alertUntil=time+120}
  waves.push(w)
 }
}
function waveTickAI(){
 for(let w of waves){
  w.members=w.members.filter(m=>m.h>0&&m.wave===w&&!m.tracking)
  if(!w.members.length){w.done=true;continue}
  if(w.phase==='gather'){
   let here=w.members.filter(m=>dist(m,w.rally)<170)
   for(let m of here)m.holdUntil=time+.45
   if(here.length>=w.members.length*.75||time>w.until){
    w.phase='advance';w.until=time+70
    for(let m of w.members){m.mustReach=m.finalSpot;m.alertUntil=time+70;m.alertRun=time+6;m.holdUntil=0
     if(m.party){rememberHunt(m.party,m.finalSpot);m.party.contact=true}}
   }
  }else{
   // Keep a front: anyone well ahead of the pack waits for the rest.
   let ds=w.members.map(m=>dist(m,p)).sort((a,b)=>a-b),med=ds[ds.length>>1]
   for(let m of w.members)if(dist(m,p)<med-140&&dist(m,p)>260)m.holdUntil=time+.45
   if(time>w.until||med<300){w.done=true;for(let m of w.members)m.wave=null}
  }
 }
 waves=waves.filter(w=>!w.done)
}
function gunReport(quiet=false){
 p.peace=0
 let sdt=Math.max(0,time-(p.shotHeatAt??time))
 p.shotHeatAt=time
 let prevShot=Math.max(0,(p.shotHeat||0)-sdt*(quiet?1.8:1.35)),shotHeat=p.shotHeat=prevShot+1
 let radius=Infinity,noise=.07,exact=false
 if(quiet){
  let dt=Math.max(0,time-(p.quietAt??time))
  p.quietAt=time
  let prev=Math.max(0,(p.quietHeat||0)-dt*2.2),heat=p.quietHeat=prev+1
  if(heat>=4.5){
   // Spamming silenced shots rapidly lets heat & bark carry to nearby infected.
   let excess=clamp((heat-4.5)/3.5,0,1)
   radius=460+Math.round(excess*300)
   noise=.035+.025*excess
   if(heat>=5.5){p.fireExposedUntil=Math.max(p.fireExposedUntil||0,time+3);exact=true}
   if(prev<4.5&&time>(p.quietWarn??-9)+4){p.quietWarn=time;say('Suppressed fire too rapid · nearby infected alerted')}
  }else{
   radius=165;noise=.015
  }
 }else if(shotHeat>=3){
  // Continuous loud gunfire pinpoints your exact spot briefly for infected even in the dark.
  p.fireExposedUntil=Math.max(p.fireExposedUntil||0,time+3)
  exact=true
 }
 if(p.weather?.exposed&&rainPower(time)>.86){
  radius=Number.isFinite(radius)?radius*.75:1250
  noise*=.75
 }
 precinctNoise(noise)
 const pack=p.events?.[1]
 if(pack)for(const m of pack.members){
  if(m.h>0&&dist(m,p)<=Math.min(roamingHearing,radius)){alertColumn(pack,p);break}
 }
 reportNoise(p,radius,exact,true)
}
function splitSearch(a){
 a.bearing??=rnd(2*pi);if(a.lead.group||a.members.length<2)return
 let others=a.members.splice(1)
 a.split=true
 for(let m of others){
 let b=m.party={members:[m],lead:m,split:true}
 rememberHunt(b,a.memory)
 b.lastSeen=m.lastSeen||a.lastSeen
 b.bearing=a.bearing+(others.indexOf(m)+1)*2.39996
 if(b.lastSeen&&time-b.lastSeen.seenAt<24)searchSector(b,b.lastSeen)
 else if(dist(m,a.memory)<110)nextSweep(b)
 }
}
function catchup(m,last,d,dt){
 if(m.scatter)last=false
 m.finalAge=last?(m.finalAge||0)+dt:0
 if(time>=(m.checkAt||0)){
 if(m.checkSpot&&dist(m,m.checkSpot)<6&&d>46&&!m.hidden&&!m.lastTarget){
 m.rethink=0;m.goal=null;m.slide=-(m.slide||1)
 if(m.party){m.party.path=null;m.party.retry=0}
 let a=m.a+m.slide*1.36,q={x:m.x+Math.cos(a)*42,y:m.y+Math.sin(a)*42}
 if(line(m,q)&&clearRoute(m,q)){m.goal=q;m.rethink=.55}
 }
 m.checkAt=time+.72;m.checkSpot={x:m.x,y:m.y}
 }
 return m.stalker&&shadowPlay(m,last,d,dt)
}
function occupiedDoor(g,building){
 if(!building)return false
 // Exterior thresholds lie on the boundary, outside the strict floor test.
 for(let offset of [0,-16,16]){
  if(inside(g.x+(g.v?offset:0),g.y+(g.v?0:offset))===building)return true
 }
 return false
}
// Check the occupied building's perimeter before committing to a noisy attack.
function stalkerEntrance(m,door){
 if(m.entryDoor===door&&time<m.entryCheck)return false
 let home=inside(p.x,p.y)
 if(!occupiedDoor(door,home)||inside(m.x,m.y)===home)return false
 m.entryDoor=door;m.entryCheck=time+5+rnd(2)
 let options=[]
 for(let g of doors){
  if(g.h||g.cell||g.window&&g.glass||g.protectedUntil>time||
     g.x<home.x-18||g.x>home.x+home.w+18||g.y<home.y-18||g.y>home.y+home.h+18)continue
  let point=s=>({x:g.x+(g.v?s:0),y:g.y+(g.v?0:s)})
  let approach=point(26),exit=point(-26)
  if(inside(approach.x,approach.y)===home)[approach,exit]=[exit,approach]
  if(inside(approach.x,approach.y)===home||inside(exit.x,exit.y)!==home||
     blocked(approach.x,approach.y,10)||blocked(exit.x,exit.y,10)||
     !line(approach,exit,10,15)||!clearRoute(approach,exit,g))continue
  let direct=crewClear(m,approach)
  options.push({g,approach,exit,direct,cost:dist(m,approach)+(direct?0:160)+(g.window?65:0)})
 }
 options.sort((a,b)=>a.cost-b.cost)
 for(let {g,approach,exit,direct} of options){
  let path=direct?[approach]:raidPath(m,approach,crewClear)
  if(!path)continue
  let length=0,prev=m
  for(let q of path){length+=dist(prev,q);prev=q}
  m.breachPlan={g,approach,exit:g.window?null:exit,path,check:time,until:time+6+length/45,home}
  m.bashing=null;m.goal=null;m.rethink=0;m.charge=0;m.lift=0
  return true
 }
 return false
}
let nextHideRoute=0,nextLoudCry=0
const cryRadius=460,callRadius=15*23
function cryOut(m){
 // A crowded street still gets one clear lead voice above the chorus.
 let loud=time>=nextLoudCry
 if(loud)nextLoudCry=time+.65
 playFX('voice4'+Math.floor(rnd(3)),loud?.86:.12,m,(m.pitch||1)*(m.heavy?.68:m.stalker?1.16:1),loud?0:rnd(.19))
 m.spoke=time;m.nextCry=time+5
 for(let n of z){
  if(n===m||n.h<=0||n.rise>0||n.tracking||n.group&&n.group.leader!==n)continue
  let d=dist(n,m)
  // Anything within 15 m is told where you are and reacts after 0.5-1 s.
  if(d<=callRadius&&!n.stalker&&!(n.callAlert>time-6))n.callAlert=time+.5+rnd(.5)
  if(d>cryRadius||n.heardCry&&n.heardCry.distance<=d)continue
  n.heardCry={x:m.x,y:m.y,distance:d,at:time,house:inside(m.x,m.y)}
 }
}
function updateStalkerSearch(spotters){
 let finish=p.waveRemaining<15&&!rest
 for(let m of z)if(m.stalker&&m.h>0){
  // A stalker never sits in one hiding place for more than two minutes.
  if(m.hidden){m.hiddenSince??=time
   if(time-m.hiddenSince>120){
    m.hidden=false;m.hidePlan=null;m.scatter=false;m.warning=0;m.lift=0;m.hiddenSince=null
    m.planAt=time+25+rnd(20);m.lastAttack=time;m.goal=null;m.rethink=0
    if(m.party){rememberHunt(m.party,rumour(m));m.party.contact=true}
   }
  }else m.hiddenSince=null
  let local=m.tracking||m.heardCry
  if(local)m.inContact=true
  if(m.inContact){
   if(local||spotters.some(q=>dist(q,m)<=cryRadius))m.scatterAfter=time+.85
   else if(time>=m.scatterAfter&&!m.pounce){
    m.inContact=false
    if(!finish){
     m.scatter=true;m.hidePlan=null;m.hidden=false;m.warning=0
     m.bashing=null;m.breachPlan=null;m.furious=false;m.retreat=0;m.lift=0
    }
   }
  }
  if(m.scatter&&(local||finish)){
   m.scatter=false;m.planAt=time+3;m.lastAttack=time
   if(m.hidden&&m.tracking&&dist(m,p)<119){m.hidePlan.until=time+1;continue}
   m.hidePlan=null;m.hidden=false;m.warning=0;m.goal=null;m.rethink=0
  }
 }
}
function distantCover(m){
 // Stagger long searches. Reserve each destination while the Stalker travels.
 if(time<nextHideRoute)return
 nextHideRoute=time+.18
 for(let j=0;j<90;j++){
  let spot=coverSpots[Math.floor(rnd(coverSpots.length))]
  if(!spot||dist(spot,m)<950||dist(spot,p)<650||blocked(spot.x,spot.y,10)||ambientAt(spot)>.36)continue
  if(z.some(n=>n!==m&&n.stalker&&n.hidePlan&&dist(n.hidePlan.spot,spot)<950))continue
  if(doors.some(g=>overlapsGate(g,spot.x,spot.y)))continue
  let route=line(m,spot)?[spot]:raidPath(m,spot,line,nodes.length*3)
  if(route)m.hidePlan={route,spot,until:Infinity,leap:0,progress:time,from:{x:m.x,y:m.y}}
  return
 }
}
function shadowPlay(m,last,d,dt){
 if(m.hidden&&!stalkWall(m)){m.hidden=false;m.hidePlan=null;m.warning=0;m.planAt=time+.3}
 let j=m.passing
 if(j&&dist(j,m)>62){if(!j.h&&j.wood&&![p,...z].some(n=>overlapsGate(j,n.x,n.y)))toggleDoor(j);m.passing=null}
 if(m.bashing?.h||m.breachPlan)return false
 if(m.pounce?.blind){ambush(m,d,dt,line(m,p)&&clearRoute(m,p),false);return true}
 if(m.scatter){
  if(!m.hidePlan)distantCover(m)
  if(!m.hidePlan)return true
  let h=m.hidePlan
  if(!m.hidden&&time-h.progress>1.3){
   if(dist(m,h.from)<18){m.hidePlan=null;return true}
   h.from={x:m.x,y:m.y};h.progress=time
  }
 }else if(last||m.furious||time-m.lastAttack>58){m.hidePlan=null;m.hidden=false;m.warning=0;m.lift=0;m.furious=true;return false}
 if(m.pounce||m.retreat>0&&m.tracking)return false
 let building=inside(p.x,p.y),exposed=m.tracking&&inBeam(m)
 if(!m.hidePlan&&time>=(m.planAt||0)&&d<620){
 m.planAt=time+3+rnd(4)
 if(exposed||building||rnd(1)<.39){
 let flank=rnd(1)<.27,room=rnd(1)<.43,options=[]
 for(let q of coverSpots){
 if(Math.abs(q.x-m.x)>680||Math.abs(q.y-m.y)>680)continue
 let travel=dist(q,m),range=dist(q,p)
 if(range>630||range<65||travel>680||blocked(q.x,q.y,10))continue
 let score=(q.cover===2?235:0)-range*.36-Math.abs(travel-(flank?375:105))*.64+rnd(85)
 options.push({q,score})
 }
 options.sort((a,b)=>b.score-a.score)
 let choices=[]
 for(let {q,score} of options){
 let house=inside(q.x,q.y)
 if(house&&!room||ambientAt(q)>.36||doors.some(g=>overlapsGate(g,q.x,q.y)))continue
 if(z.some(n=>n!==m&&n.stalker&&dist(q,n.hidePlan?.spot||n)<45))continue
 let direct=line(m,q)
 score+=(house?275:0)+(direct?0:flank?220:-90)+(clearSight(q)?0:55)
 choices.push({q,score,direct})
 if(choices.length===12)break
 }
 choices.sort((a,b)=>b.score-a.score)
 let attempts=0
 for(let {q,direct} of choices){
 if(!direct&&attempts++>=2)continue
 let route=direct?[q]:raidPath(m,q)
 if(!route||!room&&route.some(v=>inside(v.x,v.y)))continue
 m.hidePlan={route,spot:q,until:time+9,leap:exposed&&rnd(1)<.48?time+.39:0}
 break
 }













 }
 }
 let h=m.hidePlan
 if(!h){
 if(!building||inside(m.x,m.y)||d<32)return false
 if(time>=(m.patrolAt||0)){
 m.patrolAt=time+1.8
 let a=Math.atan2(m.y-p.y,m.x-p.x)+m.orbit*1.3
 m.watch=null
 for(let j=0;j<8;j++){let q={x:m.x+Math.cos(a)*104,y:m.y+Math.sin(a)*104};if(!inside(q.x,q.y)&&line(m,q)&&clearRoute(m,q)&&!blocked(q.x,q.y,10)){m.watch=q;break}a+=.66}
 }
 if(m.watch)glide(m,m.watch,83,dt,10)
 return true
 }
 if(m.hidden&&m.tracking&&d<119&&line(m,p)&&clearRoute(m,p)){
 if(!m.warning)m.warning=time+.35
 if(time>=m.warning){m.warning=0;m.hidden=false;m.hidePlan=null;stalkAttack(m,'leap');m.pounce.blind=true;m.planAt=time+5}
 return true
 }
 m.warning=0
 if(!m.scatter&&(time>h.until||d>800)){m.hidePlan=null;m.hidden=false;m.lift=0;return false}
 while(h.route.length&&dist(m,h.route[0])<(m.scatter?1.5:h.route.length===1?4:16))h.route.shift()
 if(!h.route.length){if(!m.hidden){if(!stalkWall(m)||ambientAt(m)>.36){m.hidePlan=null;m.lift=0;return false}m.sx=m.sy=0;m.hidden=true;m.peek=0;h.until=time+4+rnd(7)}m.lift=0;return true}
 for(let g of doors)if(g.wood&&!g.cell&&g.h&&dist(g,m)<49&&dist(h.route[0],g)<dist(h.route[0],m)+12){
  if(occupiedDoor(g,building)){
   if(m.scatter){m.hidePlan=null;return true}
   if(clearRoute(m,h.route[0],g)&&!clearRoute(m,h.route[0])&&line(m,g)){
    m.bashing=g;m.lift=0;m.sx=m.sy=0
    return false
   }
   continue
  }
  toggleDoor(g);m.passing=g;break
 }
 m.lift=h.leap>time?13*Math.sin(pi*(h.leap-time)/.39):0
 glide(m,h.route[0],m.scatter?184:m.lift?345:exposed?196:108,dt,m.scatter?34:14)
 return true
}











