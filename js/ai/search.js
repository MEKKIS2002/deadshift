function roomSweep(b){
 let rooms=[]
 function add(x,y){
 if(blocked(x,y,10)||inside(x,y)!==b||rooms.some(q=>Math.hypot(q.x-x,q.y-y)<65)||doors.some(g=>dist(g,{x,y})<45))return false
 rooms.push({x,y,house:b});return true
 }
 for(let t of b.zones||[]){
 for(let [u,v] of [[.5,.5],[.3,.3],[.7,.7],[.3,.7],[.7,.3]])if(add(t.x+t.w*u,t.y+t.h*v))break
 }
 if(!rooms.length)for(let t of b.rooms||[])add(t.x,t.y)
 if(!rooms.length)for(let i=0;i<36&&rooms.length<6;i++)add(b.x+rnd(b.w),b.y+rnd(b.h))
 for(let i=rooms.length-1;i>0;i--){
 let j=Math.floor(rnd(i+1)),t=rooms[i];rooms[i]=rooms[j];rooms[j]=t
 }
 return rooms
}
// Sweep outward from a confirmed sighting, keeping each searcher in a different sector.
function searchSector(a,spot){
 a.bearing??=rnd(2*pi)
 let radius=Math.min(235,70+(time-spot.seenAt)*8)
 for(let j=0;j<16;j++){
  let angle=a.bearing+j*2.4,r=radius*(.6+rnd(.6))
  let q={x:spot.x+Math.cos(angle)*r,y:spot.y+Math.sin(angle)*r}
  if(blocked(q.x,q.y,10)||inside(q.x,q.y)!==spot.house||!line(spot,q)||!clearRoute(spot,q))continue
  a.bearing=angle+1.65+rnd(.85)
  a.target=q;a.path=null;a.retry=0;a.deadline=time+6+dist(a.lead,q)/35
  for(let m of a.members){m.rethink=0;m.goal=null}
  return true
 }
 return false
}
// Buildings near the spot where the survivor vanished, nearest first, skipping ones this party
// already went through.
function hidingPlaces(a,spot,range=420){
 a.searched??=new Set()
 return blocks.filter(b=>!a.searched.has(b)&&b.zones?.length!==0&&Math.hypot(spot.x-clamp(spot.x,b.x,b.x+b.w),spot.y-clamp(spot.y,b.y,b.y+b.h))<range)
  .map(b=>[b,Math.hypot(spot.x-clamp(spot.x,b.x,b.x+b.w),spot.y-clamp(spot.y,b.y,b.y+b.h))+rnd(120)]).sort((u,v)=>u[1]-v[1]).map(u=>u[0])
}
function nextSweep(a){
 let seen=a.lastSeen
 // Lost sight of you: most searchers go through the nearby buildings room by room rather
 // than walking the streets. A shot or another infected's cry replaces this search.
 if(seen&&time-seen.seenAt<45){
  a.lostAt??=time
  if(!a.rooms?.length&&rnd(1)<.85){
   let near=hidingPlaces(a,seen).filter(b=>b!==seen.house||!a.searched.has(b))
   if(seen.house&&!a.searched.has(seen.house))near.unshift(seen.house)
   let b=near[Math.min(near.length-1,Math.floor(rnd(1)*rnd(1)*3))]
   if(b){a.house=b;a.searched.add(b);a.rooms=roomSweep(b)}
  }
  let goal=a.rooms?.pop()
  if(goal){a.target=goal;a.deadline=time+10+dist(a.lead,goal)/30;a.retry=0;a.path=null;for(let m of a.members)m.rethink=0;return}
  if(searchSector(a,seen))return
 }
 let center=a.memory
 if(!a.rooms)a.rooms=a.house?roomSweep(a.house).filter(r=>dist(r,a.memory)>35):[]
 if(!a.rooms.length){
 let nearby=blocks.filter(b=>b!==a.house&&Math.hypot(center.x-clamp(center.x,b.x,b.x+b.w),center.y-clamp(center.y,b.y,b.y+b.h))<650)
 if(nearby.length&&(!a.house||rnd(1)<.6)){
 a.house=nearby[Math.floor(rnd(nearby.length))]
 a.rooms=roomSweep(a.house)
 }else a.house=null
 }
 let goal=a.rooms.pop()
 if(!goal){
 let streets=entrySites.filter(q=>Math.abs(q.x-center.x)<850&&Math.abs(q.y-center.y)<850&&!blocked(q.x,q.y,10))
 let s=streets[Math.floor(rnd(streets.length))]||patrolOrigin
if(a.bearing!=null&&streets.length){
 let score=-Infinity
 for(let v of streets){let n=Math.cos(Math.atan2(v.y-center.y,v.x-center.x)-a.bearing)-dist(center,v)/1250;if(n>score){s=v;score=n}}
 a.bearing+=2.4
 }
 goal={x:s.x,y:s.y}
 }
 a.target=goal;a.deadline=time+12+dist(a.lead,goal)/30;a.retry=0;a.path=null
 for(let m of a.members)m.rethink=0
}
// Window haze adds to the individual recognition time.
function windowDelay(g,m,d){
 let [a]=gateLocal(g,p.x,p.y),[b]=gateLocal(g,m.x,m.y)
 if(a*b>=0)return 0
 let t=a/(a-b),u=gateLocal(g,p.x+(m.x-p.x)*t,p.y+(m.y-p.y)*t)[1]
 if(Math.abs(u)>g.span)return 0
 let depth=d*t,close=g.glass?58:74
 if(depth<=close)return 0
 let haze=(depth-close)/(g.glass?108:155)
 if(haze>=1||d>sightRange(m)*(1-(g.glass?.78:.66)*Math.sqrt(haze)))return Infinity
 return (g.glass?.36:.18)+haze*(g.glass?1.65:1)
}
// About 23 units per metre: roughly 10 m while sneaking, 20 m otherwise.
// A zombie already locked on keeps you a little longer so sight does not flicker at the edge.
// Sneaking in an unlit room (a blacked-out building) hides you much better.
function sightRange(m){return (p?.ghost||1)*(keys.shift?(p&&darkAt(p.x,p.y)?125:230)*(p?.lean>.5?.72:1):460)*(m?.tracking?1.15:1)}
// Infected cannot peer through boards, barricades or closed doors at all, and only
// see through a window when both they and you are right next to it.
function throughOpenings(m){
 let x0=Math.min(p.x,m.x)-50,x1=Math.max(p.x,m.x)+50,y0=Math.min(p.y,m.y)-50,y1=Math.max(p.y,m.y)+50
 for(let g of doorsNear(x0,y0,x1,y1)){
  if(!g.window&&!g.h||g.x<x0||g.x>x1||g.y<y0||g.y>y1)continue
  let [a]=gateLocal(g,p.x,p.y),[b]=gateLocal(g,m.x,m.y)
  if(a*b>=0)continue
  let t=a/(a-b),u=gateLocal(g,p.x+(m.x-p.x)*t,p.y+(m.y-p.y)*t)[1]
  if(Math.abs(u)>(g.span||48))continue
  if(g.h>0)return false
  if(dist(p,g)>70||dist(m,g)>115)return false
 }
 return true
}
function infectedSight(m,dark){
 if(m.sleeping||m.blind||m.trip?.cause==="feign"||m.clouded&&dist(m,p)>115)return false
 // Called by a nearby infected that saw you: it knows where you are for 6 s.
 if(m.callAlert&&time>=m.callAlert&&time<m.callAlert+6&&!(m.rise>0)){m.calledNow=true;return true}
 m.calledNow=false
 let d=dist(p,m)
 if(p.weather?.exposed&&p.weather.fog>.25&&d>520-310*p.weather.fog){m.exposure=null;return false}
 // Continuous gunfire briefly reveals your exact position even in darkness.
 if(time<(p.fireExposedUntil||0)&&!(m.rise>0)&&d<(m.roamer?roamingHearing:700)&&clearSight(m)&&throughOpenings(m)){m.exposure??=time;return true}
 // Your raised torch gives you away to anything it lands on, even past normal sight,
 // within 0.5-0.8 s. Sneaking lowers it and only normal sight applies.
 // Sneaking: an infected only sees you if you are in front of it or your torch is on it
 // (lowered while sneaking, so only up close). Light vision never gives you away.
 let beam=torchOn(m,d)
 if(beam&&!m.tracking&&!m.group&&!m.rise&&d>70)investigateBeam(m)
 let front=((p.x-m.x)*Math.cos(m.a)+(p.y-m.y)*Math.sin(m.a))>d*.6
 // In real darkness they spot you up close from any angle, or further ahead—even closer if your flashlight is off.
 let closeDark=keys.shift?44:58
 if(!(m.rise>0)&&d<=closeDark&&clearSight(m)&&throughOpenings(m)){m.exposure??=time;return true}
 if(!beam&&(!(p.flare>0)||m.roamer&&d>roamingHearing)&&dark){
  let ahead=((p.x-m.x)*Math.cos(m.a)+(p.y-m.y)*Math.sin(m.a))>d*.8
  let lim=m.tracking?150:(!p?.torchOff?115:85)
  if(d>lim||!ahead&&d>closeDark){m.exposure=null;return false}
 }
 if(m.rise>0||d>=sightRange(m)&&!beam||keys.shift&&!line(p,m,0,15)||!clearSight(m)||!throughOpenings(m)||keys.shift&&!front&&!beam&&d>closeDark){m.exposure=null;return false}
 let wait=0
 for(let g of doorsNear(Math.min(m.x,p.x)-100,Math.min(m.y,p.y)-100,Math.max(m.x,p.x)+100,Math.max(m.y,p.y)+100))if(g.window)wait=Math.max(wait,windowDelay(g,m,d))
 for(let bus of buses)if(Math.abs(bus.x-p.x)<d+125&&Math.abs(bus.y-p.y)<d+125)
 for(let g of bus.panes)wait=Math.max(wait,windowDelay(g,m,d))
 if(!isFinite(wait)){m.exposure=null;return false}
 m.recognition??=.2+rnd(.6)
 m.exposure??=time
 if(beam)return !!m.tracking||time-m.exposure>=(m.beamRecognition??=.5+rnd(.3))
 return !!m.tracking||time-m.exposure>=m.recognition+wait
}

function senseHunts(){
 routeBudget=1
 if(!wave||rest||z.some(m=>m.tracking&&m.h>0))p.huntSince=null;else p.huntSince??=time
 if(time<scanAt&&z.every(m=>m.party||m.sleeping||m.blind||m.h<=0||m.group&&m.group.leader!==m))return
 scanAt=time+.065
 let groups=assignHunts(),spot,spotters=[],cries=[]
 // All witnesses sample the same player and lighting during this scan.
 const dark=z.length>0&&playerInDark()
 for(let m of z){
 if(m.h<=0)continue
 // Distant members share the moving pack's heading until close enough to engage.
 let seen
 if(m.roamer){
  const d=dist(m,p),pack=m.group?.column
  seen=d<340&&(!(m.rise>0)&&d<(keys.shift?75:190)&&clearSight(m)&&throughOpenings(m)||infectedSight(m,dark))
  if(seen&&pack&&(!pack.contact||pack.contact.until<time+8.8))alertColumn(pack,p)
 }else seen=infectedSight(m,dark)
 if(!!m.tracking!==seen){
 if(seen&&(!m.roamer||m.group?.leader===m)&&!m.calledNow&&time>=(m.nextCry||0))cries.push(m)
 m.goal=null;m.rethink=0;m.detour=null;m.setup=null
 if(m.stalker&&!seen&&!m.pounce?.blind){m.pounce=null;m.plan=0;if(!m.climb)m.lift=0}
 }
 m.tracking=seen
 if(!seen&&m.stalker){
 let remaining=p.waveRemaining
 let wantS=remaining<=2?153:remaining<=5?130:remaining<=10?107:84
 m.s+=(wantS-m.s)*.018
 }
 if(seen&&m.party){
 spotters.push(m)
 spot??={x:p.x,y:p.y,house:inside(p.x,p.y),seenAt:time}
 m.lastSeen=spot
 }
 }
 for(let m of cries)if(!m.screamer)cryOut(m)
 updateStalkerSearch(spotters)
 // Separate witnesses and listeners so a party cannot relay exact coordinates.
 for(let m of z)if(m.party&&(m.tracking||m.heardCry)){
  let a=m.party
  if(!m.group&&a.members.length>1){
   a.members.splice(a.members.indexOf(m),1)
   if(a.lead===m)a.lead=a.members[0]
   a=m.party={lead:m,members:[m],split:true}
   groups.add(a)
  }
  if(m.tracking)a.sighting=spot
  else if(!a.sighting){
   // Another infected's cry replaces any building search this party was doing.
   a.split=true;a.lastSeen=null;a.contact=false
   rememberHunt(a,m.heardCry)
   m.goal=null;m.rethink=0;m.alertUntil=time+6
  }
  m.heardCry=null
 }
 for(let m of z){
  if(m.raiding&&time>m.raiding)m.raiding=0
  if(m.mustReach){
   if(m.wave?.phase==='gather'&&m.mustReach===m.wave.rally){}
   else if(dist(m,m.mustReach)<90){m.alertUntil=time+12;m.alertRun=0;m.mustReach=null}
   else if(time>m.alertUntil){m.alertRun=0;m.mustReach=null}
   else if(m.party&&m.party.target!==m.mustReach&&!m.party.sighting&&dist(m.party.target,m.mustReach)>250){rememberHunt(m.party,m.mustReach);m.party.contact=true}
  }
 }
 waveTickAI()
 organisePatrols()
 for(let a of groups){
 if(a.sighting){a.contact=true;a.lastSeen=a.chase=a.sighting;rememberHunt(a,a.sighting);a.sighting=null;continue}
 // Lost sight: rush the exact spot where the survivor vanished before fanning out.
 if(a.chase&&time-a.chase.seenAt<12&&!a.members.some(m=>dist(m,a.chase)<34)){a.contact=true;continue}
 a.chase=null
if(a.contact){a.contact=false;splitSearch(a);continue}
 let t=a.target
 if(time>a.deadline||a.members.some(m=>dist(m,t)<27&&line(m,t)&&clearRoute(m,t)))nextSweep(a)
 }
}
// A separate A* route per search party. Never follow the player's live flow field here.
