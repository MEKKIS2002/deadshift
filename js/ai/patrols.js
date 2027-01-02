// Scratch space belongs to the current graph. Epochs keep short party paths
// proportional to visited nodes. Returned routes never alias the scratch arrays.
let raidScratch
function raidPath(start,end,pass=line,limit=900){
 const net=flowGraph()
 if(raidScratch?.net!==net){
  const n=net.n,capacity=n+net.to.length+1
  raidScratch={net,epoch:0,seen:new Uint32Array(n),cost:new Float64Array(n),
   parent:new Int32Array(n),heap:new Int32Array(capacity),
   score:new Float64Array(capacity),distance:new Float64Array(capacity)}
 }
 const s=raidScratch,{seen,cost,parent,heap,score,distance}=s
 if(s.epoch===0xffffffff){seen.fill(0);s.epoch=0}
 const epoch=++s.epoch
 let size=0
 function copy(i,j){heap[i]=heap[j];score[i]=score[j];distance[i]=distance[j]}
 function offer(q,d,prev){
  const id=q.fi
  if(seen[id]===epoch&&d>=cost[id])return
  seen[id]=epoch;cost[id]=d;parent[id]=prev
  const value=d+dist(q,end)
  let i=size++
  while(i){const k=(i-1)>>1;if(score[k]<=value)break;copy(i,k);i=k}
  heap[i]=id;score[i]=value;distance[i]=d
 }
 const x=start.x,y=start.y
 for(let i=Math.floor((x-325)/512);i<=Math.floor((x+325)/512);i++){
  for(let j=Math.floor((y-325)/512);j<=Math.floor((y+325)/512);j++){
   const list=net.grid.get((i+64)*1024+j+64)
   if(list)for(const q of list)if(!q.cellBlocked&&Math.abs(q.x-x)<325&&Math.abs(q.y-y)<325&&pass(start,q)&&cellClear(start,q))offer(q,dist(start,q),-1)
  }
 }
 for(let n=0;size&&n<limit;n++){
  const id=heap[0],d=distance[0],q=nodes[id]
  if(--size){
   let i=0
   while(i*2+1<size){
    let j=i*2+1
    if(j+1<size&&score[j+1]<score[j])j++
    if(score[j]>=score[size])break
    copy(i,j);i=j
   }
   copy(i,size)
  }
  if(cost[id]<d)continue
  if((q.x-end.x)**2+(q.y-end.y)**2<250000&&pass(q,end)&&cellClear(q,end)){
   const path=[end]
   for(let k=id;k!==-1;k=parent[k])path.push(nodes[k])
   return path.reverse()
  }
  for(let k=net.off[id];k<net.off[id+1];k++){
   const edge=net.edge[k],to=net.to[k],next=d+net.len[k]
   if(edge.closed||edge.cellClosed||seen[to]===epoch&&next>=cost[to])continue
   if(pass===line||pass(q,nodes[to]))offer(nodes[to],next,id)
  }
 }
}
// ---- Road patrols ---------------------------------------------------------
// Infected that have lost the survivor (no sighting, sound or scream for 14 s)
// join at most five patrols. Each patrol keeps walking forward along the roads,
// preferring stretches nobody has walked lately and staying far from the other
// patrols, so together they sweep the whole city. Members march in a thick,
// three-wide column behind the leader. Now and then a patrol rings a house while
// a few break in and check one or two rooms, then the column moves on.
let roadGraph=null,patrols=[],patrolScan=0
function buildRoadGraph(){
 let pts=[]
 for(let a of streets){
  let n=Math.max(1,Math.round(a.len/110)),prev=null
  for(let k=0;k<=n;k++){
   let q={x:a.x+(a.u-a.x)*k/n,y:a.y+(a.v-a.y)*k/n,links:[],seen:-999}
   if(blocked(q.x,q.y,10)||inside(q.x,q.y)){prev=null;continue}
   pts.push(q)
   if(prev&&line(prev,q,10)){prev.links.push(q);q.links.push(prev)}
   prev=q
  }
 }
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
  let a=pts[i],b=pts[j]
  if(Math.abs(a.x-b.x)>100||Math.abs(a.y-b.y)>100||a.links.includes(b)||dist(a,b)>100||!line(a,b,10))continue
  a.links.push(b);b.links.push(a)
 }
 roadGraph=pts.filter(q=>q.links.length)
}
function patrolMode(m){
 let a=m.party
 return m.h>0&&!m.sleeping&&!m.blind&&!m.roamer&&!m.stalker&&!m.screamer&&!m.bankHome&&!m.precinctHome&&!m.tracking&&!!a&&!(a.contact&&time-(a.heardPlayer??-99)<14)&&!a.sighting&&!m.heardCry&&!(m.alertUntil>time)&&
  time-(m.infoAt??-99)>6&&!m.breachPlan&&!m.bashing&&!m.climb&&!m.rise&&!m.raiding
}
function organisePatrols(){
 if(time<patrolScan)return
 patrolScan=time+.25
 if(!roadGraph)buildRoadGraph()
 // Anything that told this infected where the survivor is restarts its 14 s clock.
 // Only real news about the survivor counts: their own sighting, a scream, a shot.
 // Doors and windows broken by other infected do not keep them circling one block.
 for(let m of z)if(m.tracking||m.heardCry||m.party?.sighting||m.alertUntil>time||time-(m.party?.heardPlayer??-99)<1)m.infoAt=Math.max(m.infoAt??-99,time)
 for(let t of patrols)t.members=t.members.filter(m=>m.patrol===t&&patrolMode(m))
 patrols=patrols.filter(t=>t.members.length)
 let total=z.filter(patrolMode).length,cap=Math.max(4,Math.ceil(total/5)+1)
 // A spawn horde whose leader has lost the trail breaks up into the patrol columns.
 for(let m of z)if(m.group&&m.group.leader!==m&&patrolMode(m.group.leader)&&m.group.leader.patrol){m.group=null;m.slot=0}
 for(let m of z){
  if(m.group&&m.group.leader!==m)continue
  if(!patrolMode(m)){if(m.patrol&&!m.raiding)m.patrol=null;continue}
  // About 3 % are strays: they search the roads alone, outside the five patrols.
  if(m.stray){m.patrol=m.solo??={lead:m,members:[m],trail:[{x:m.x,y:m.y}],wp:null,prev:null,house:null,houseCool:time+300+rnd(240),solo:true};continue}
  if(m.patrol&&patrols.includes(m.patrol)&&m.patrol.members.includes(m))continue
  let best=null,bd=Infinity
  for(let t of patrols){let d=dist(m,t.lead)+(t.members.length>=cap?2000:0);if(d<bd){bd=d;best=t}}
  if(!best||bd>650&&patrols.length<5){
   best={lead:m,members:[],trail:[{x:m.x,y:m.y}],wp:null,prev:null,house:null,houseCool:time+300+rnd(240)}
   patrols.push(best)
  }
  best.members.push(m);m.patrol=best
 }
 // The column is always led by an ordinary walker: no runners, leapers, Wreckers,
 // officers or inmates up front.
 let plain=m=>m.k===0&&!m.heavy&&!m.stalker&&!m.screamer&&!m.officer&&!m.inmate
 for(let t of patrols){
  if(t.members.includes(t.lead)&&plain(t.lead))continue
  let old=t.lead,pick=t.members.filter(plain).sort((a,b)=>dist(a,old)-dist(b,old))[0]
  t.lead=pick||(t.members.includes(old)?old:t.members[0])
  // Keep the new leader at the front of the column order.
  t.members.splice(t.members.indexOf(t.lead),1);t.members.unshift(t.lead)
 }
}
// Walk toward a point, using the raid planner when something is in the way.
function routeTo(m,t){
 if(line(m,t)&&clearRoute(m,t))return t
 let path=m.routePath
 if(!path||dist(m.routeEnd||{x:1e9,y:1e9},t)>90||time>m.routeAge){
  if(routeBudget<=0)return pick(path)||t
  routeBudget--;m.routePath=path=raidPath(m,t)||[];m.routeEnd={x:t.x,y:t.y};m.routeAge=time+(path.length?2.5:.55)
 }
 return pick(path)||hop()||t
 function pick(p){for(let i=(p?.length||0)-1;i>=0;i--){let q=p[i];const d2=(m.x-q.x)**2+(m.y-q.y)**2
 if(d2>9&&d2<640000&&line(m,q)&&cellClear(m,q))return q}}
 // No route found: never walk into the wall; take the visible node that gets closest.
 function hop(){
  let best=null,bs=dist(m,t)
  for(let q of nodesIn(m.x-400,m.y-400,m.x+400,m.y+400)){if(Math.abs(q.x-m.x)>400||Math.abs(q.y-m.y)>400)continue;let d=dist(m,q);if(d<20)continue;let sc=dist(q,t)+d*.3;if(sc<bs&&line(m,q)&&clearRoute(m,q)){bs=sc;best=q}}
  return best
 }
}
// Everything searches within a 250 x 250 m box centred on the survivor (±125 m). Once the
// infected have hunted for you for 3 minutes without anyone seeing you, the box closes in over
// 30 s to 175 x 175 m (±87.5 m).
const searchZoneWide=2875,searchZoneTight=2012
function searchZone(){
 let k=clamp((time-(p.huntSince??time)-180)/30,0,1)
 return searchZoneWide+(searchZoneTight-searchZoneWide)*k
}
function zoneIn(q){let r=searchZone();return Math.abs(q.x-p.x)<r&&Math.abs(q.y-p.y)<r}
function nextWaypoint(t){
 let lead=t.lead,cur=t.wp
 // Outside the box: head straight back in, toward the edge nearest the survivor.
 if(!zoneIn(lead)&&(!cur||!zoneIn(cur))){
  let best=null,bs=Infinity
  for(let q of roadGraph){if(!zoneIn(q))continue;let sc=dist(q,lead)+dist(q,p)*.35+rnd(120);if(sc<bs){bs=sc;best=q}}
  if(best){t.prev=null;t.wp=best;t.longHaul=true;return}
 }
 if(!cur){
  // A new patrol heads straight out in the direction no other patrol has taken.
  let used=patrols.filter(o=>o!==t&&o.wp).map(o=>Math.atan2(o.wp.y-lead.y,o.wp.x-lead.x)),best=null,bs=-Infinity
  for(let q of roadGraph){
   let d=dist(q,lead);if(d<600||d>2400||!zoneIn(q))continue
   let a=Math.atan2(q.y-lead.y,q.x-lead.x),sep=pi
   for(let u of used){let k=Math.abs(((a-u)%(2*pi)+3*pi)%(2*pi)-pi);sep=Math.min(sep,k)}
   let s=sep*600+Math.min(400,time-q.seen)*.3+rnd(60)
   if(s>bs){bs=s;best=q}
  }
  if(best){t.wp=best;t.longHaul=true;t.prev=null;return}
  let bd=Infinity
  for(let q of roadGraph){let d=dist(q,lead);if(d<bd&&d<900){bd=d;best=q}}
  t.wp=best;return
 }
 // Never double back: only straight on, or a left/right turn onto an open road.
 let hx=cur.x-(t.prev?.x??lead.x),hy=cur.y-(t.prev?.y??lead.y),hl=Math.hypot(hx,hy)||1
 let ahead=q=>{let dx=q.x-cur.x,dy=q.y-cur.y;return (dx*hx+dy*hy)/((Math.hypot(dx,dy)||1)*hl)}
 let opts=cur.links.filter(q=>q!==t.prev&&ahead(q)>-.25)
 // Dead end or a stranded stretch of road: head for a distant, long-unvisited road
 // far from the other patrols and walk there through the streets.
 if(!opts.length||cur.links.length<2){
  let best=null,bs=-Infinity
  for(let q of roadGraph){
   let d=dist(q,cur);if(d<900||d>3000||!zoneIn(q))continue
   let far=1500;for(let o of patrols)if(o!==t)far=Math.min(far,dist(q,o.lead))
   let s=Math.min(500,time-q.seen)+far*.6-d*.05+ahead(q)*500+rnd(80)
   if(s>bs){bs=s;best=q}
  }
  if(best){t.prev=null;t.wp=best;t.longHaul=true;return}
  opts=cur.links
 }
 let best=null,bs=-Infinity
 for(let q of opts){
  let age=Math.min(400,time-q.seen),far=1500
  for(let o of patrols)if(o!==t)far=Math.min(far,dist(q,o.lead))
  let dx=q.x-cur.x,dy=q.y-cur.y,turn=(dx*hx+dy*hy)/((Math.hypot(dx,dy)||1)*hl)
  let s=age+far*.5+(far<350?-300:0)+turn*60+rnd(40)-(zoneIn(q)?0:2000)
  if(s>bs){bs=s;best=q}
 }
 t.prev=cur;t.wp=best
}
function markRoad(q){q.seen=time;for(let n of q.links)n.seen=Math.max(n.seen,time-60)}
function startHouseRaid(t){
 let lead=t.lead,best=null,bd=280
 for(let b of blocks){
  if(!b.residential)continue
  let d=dist(lead,{x:clamp(lead.x,b.x,b.x+b.w),y:clamp(lead.y,b.y,b.y+b.h)})
  if(d<bd){bd=d;best=b}
 }
 if(!best)return
 let entry=doors.filter(g=>g.outer&&!g.window&&!g.cell&&occupiedDoor(g,best)).sort((a,b)=>dist(a,lead)-dist(b,lead))[0]
 if(!entry)return
 // Walk a tour through the house from the door inward, nearest room next each time,
 // so the raid reaches the back rooms instead of stopping in the hall.
 let left=roomSweep(best),tour=[],at=entry
 while(left.length&&tour.length<4){left.sort((u,v)=>dist(u,at)-dist(v,at));at=left.shift();tour.push(at)}
 let rooms=tour.reverse()
 t.house={b:best,until:time+55,start:time}
 // A few break in and check one or two rooms; the rest ring the house.
 let raiders=t.members.slice(0,Math.min(3,t.members.length))
 for(let m of raiders){
  if(!m.party)continue
  m.raiding=time+45
  let a=m.party
  rememberHunt(a,{x:entry.x,y:entry.y,house:best,at:time})
  a.rooms=rooms.slice();a.deadline=time+45
  m.goal=null;m.rethink=0
 }
}
function patrolStep(m){
 let t=m.patrol
 if(!t||!(t.solo||patrols.includes(t))||!patrolMode(m))return false
 if(!roadGraph)buildRoadGraph()
 let lead=t.lead
 if(t.house&&time>t.house.until)t.house=null
 if(m===lead){
  if(!t.wp)nextWaypoint(t)
  if(!t.wp)return false
  let dw=dist(m,t.wp)
  if(t.wpRef!==t.wp){t.wpRef=t.wp;t.wpBest=dw;t.wpAt=time}
  else if(dw<t.wpBest-8){t.wpBest=dw;t.wpAt=time}
  // Something parked on the road (a car, a stall) or no progress for 3 s: move on.
  let stuck=time-t.wpAt>3||blocked(t.wp.x,t.wp.y,10)
  if(stuck&&!t.longHaul){t.wpRef=null;markRoad(t.wp);nextWaypoint(t);return true}
  if(stuck&&t.longHaul&&time-t.wpAt>8){t.wpRef=null;t.longHaul=false;nextWaypoint(t);return true}
  if(dw<(t.longHaul?60:30)){
   t.longHaul=false
   markRoad(t.wp)
   if(!t.house&&time>t.houseCool&&rnd(1)<.008){t.houseCool=time+420+rnd(300);startHouseRaid(t)}
   nextWaypoint(t)
  }
  let last=t.trail.at(-1)
  if(dist(last,m)>10){t.trail.push({x:m.x,y:m.y});if(t.trail.length>500)t.trail.shift()}
  if(t.house){
   // Hold the column while the raiders are inside.
   let b=t.house.b;m.goal=routeTo(m,{x:clamp(m.x,b.x-40,b.x+b.w+40),y:clamp(m.y,b.y-40,b.y+b.h+40)})
  }else m.goal=routeTo(m,t.wp)
  m.rethink=.2;return true
 }
 let k=t.members.indexOf(m)-1
 if(k<0)k=0
 if(t.house){
  // Ring the house while the raid is on.
  let b=t.house.b,per=2*(b.w+b.h)+320,u=((k*67+37)%Math.round(per))
  let pts=[[b.x-40,b.y-40],[b.x+b.w+40,b.y-40],[b.x+b.w+40,b.y+b.h+40],[b.x-40,b.y+b.h+40]]
  let q=null
  for(let i=0;i<4;i++){let [x0,y0]=pts[i],[x1,y1]=pts[(i+1)%4],l=Math.hypot(x1-x0,y1-y0);if(u<=l){q={x:x0+(x1-x0)*u/l,y:y0+(y1-y0)*u/l};break}u-=l}
  if(q&&!blocked(q.x,q.y,10)){m.goal=routeTo(m,q);m.rethink=.3;return true}
 }
 // Thick column: three abreast, rows 20 apart along the leader's trail.
 let row=Math.floor(k/3)+1,lane=(k%3)-1,want=row*20,acc=0,tr=t.trail
 let pt=tr.at(-1),dir={x:1,y:0}
 for(let i=tr.length-1;i>0;i--){
  let a=tr[i],b=tr[i-1],l=dist(a,b)
  if(acc+l>=want){let f=(want-acc)/l;pt={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};dir={x:(a.x-b.x)/(l||1),y:(a.y-b.y)/(l||1)};acc=want;break}
  acc+=l;pt=b;dir={x:(a.x-b.x)/(l||1),y:(a.y-b.y)/(l||1)}
 }
 let q={x:pt.x-dir.y*lane*13,y:pt.y+dir.x*lane*13}
 if(blocked(q.x,q.y,10))q=pt
 let dq=dist(m,q)
 if(dq<(m.slotBest??1e9)-6){m.slotBest=dq;m.slotAt=time}
 // Hopelessly far behind the column and not getting closer: go it alone.
 if(dq>700&&time-(m.slotAt??time)>6){m.patrol=null;m.stray=true;m.solo=null;m.goal=null;m.rethink=0;m.slotBest=1e9;return false}
 if(time-(m.slotAt??time)>4&&dq>40){
  // Wedged against a car or prop: step to a free spot around it and try again.
  for(let k=0;k<8;k++){let a=k*pi/4+rnd(.4),r=26+rnd(20),o={x:m.x+Math.cos(a)*r,y:m.y+Math.sin(a)*r};if(!blocked(o.x,o.y,10)&&line(m,o)){m.goal=o;m.rethink=.6;m.slotAt=time;m.slotBest=1e9;return true}}
 }
 m.goal=dq<6?{x:m.x,y:m.y}:routeTo(m,q);m.rethink=.2
 return true
}

function huntStep(m){
 let a=m.party,t=a.target,leader=a.lead
 if(m!==leader&&dist(m,leader)>145&&line(m,leader)&&cellClear(m,leader))return {x:leader.x,y:leader.y}
 if(m!==leader&&!a.contact&&!m.tracking&&dist(m,t)>70){
  let angle=m.look.phase+time*.08,r=58+34*Math.abs(m.lane)
  let q={x:t.x+Math.cos(angle)*r,y:t.y+Math.sin(angle)*r}
  if(crewClear(m,q))return q
 }
 if(line(m,t)&&cellClear(m,t))return t
 function join(path){
 for(let i=(path?.length||0)-1;i>=0;i--){
 let q=path[i]
 const d2=(m.x-q.x)**2+(m.y-q.y)**2
 if(d2>9&&d2<640000&&line(m,q)&&cellClear(m,q))return q
 }
 }
 let next=join(a.path)
 if(next)return next
 if(m.routeTo===t&&(next=join(m.raid)))return next
 if(routeBudget>0&&time>=(m.retryPath||0)){
 routeBudget--;m.retryPath=time+.55
 let path=raidPath(m,t)
 if(m===leader||!a.path)a.path=path
 else{m.routeTo=t;m.raid=path}
 next=join(path)
 }
 return next||{x:m.x,y:m.y}
}

function next(){
 resetHunts()
 p.windowRoles={total:0,assigned:0}
 wave++;startWaveTraits();p.raid=0;p.nextPatrol=0;refreshLoot();wavePlan=planWave(wave);left=wavePlan.regular;spawn=.8;rest=0;waveStart=time;batch=0
for(let i=floorGuns.length-1;i>=0;i--)if(wave-floorGuns[i].since>3)floorGuns.splice(i,1);drops=drops.filter(q=>wave-q.since<=3)
 let available=[0,1,2,3].filter(i=>entrySites.some(q=>sideOf(q.x-p.x,q.y-p.y)===i&&dist(p,q)>640&&dist(p,q)<1450&&(Math.abs(q.x-p.x)>520*view()||Math.abs(q.y-p.y)>310*view())&&!blocked(q.x,q.y,10)))
 if(!available.length)available=[0,1,2,3].filter(i=>entrySites.some(q=>sideOf(q.x-p.x,q.y-p.y)===i&&dist(p,q)>400&&dist(p,q)<1450))
 fronts=[]
 let count=wave>=15?3:wave>=7?2:1
 while(fronts.length<count&&available.length)fronts.push(available.splice(Math.floor(rnd(available.length)),1)[0])
 if(wave===1||wave%3===0)placeSleepers()
 scheduleHordes()
 sound(340,.5,'triangle')
}
function sideEntries(){
 for(let a of streets)for(let d=42;d<a.len;d+=74){
 let x=Math.round(a.x+d*a.dx),y=Math.round(a.y+d*a.dy)
 if(!blocked(x,y,10)&&!shelter({x,y})&&joinsNetwork({x,y}))entrySites.push({x,y})
 }
 for(let n of nodes)if(n.onNetwork&&n.y<2500&&!shelter(n)&&n.x%2===0)entrySites.push({x:n.x,y:n.y})
}
function ingress(pack,alarm,chosen){
 let nearby=!pack&&!alarm&&rnd(1)<.018?openVents.filter(v=>dist(p,v)>300&&dist(p,v)<560&&time-v.open>2&&!blocked(v.x,v.y,10)):[]
 if(nearby.length)return nearby[Math.floor(rnd(nearby.length))]
 let side=chosen??fronts[Math.floor(rnd(fronts.length))]??0,options=[]
 // Wave spawns prefer a band well off-screen; the old minimum is only a fallback.
 for(let far of [true,false]){
 for(let q of entrySites){
 let dx=q.x-p.x,dy=q.y-p.y
 if(Math.abs(dx)>2200||Math.abs(dy)>2200||blocked(q.x,q.y,10))continue
 let d=Math.hypot(dx,dy)
 if(far?d<(pack?600:660):d<320||!pack&&d<385)continue
 let dir=sideOf(dx,dy)
 let onScreen=Math.abs(dx)<520*view()&&Math.abs(dy)<310*view()
 if(onScreen&&clearSight(q))continue
 if(d>1590&&!fronts.includes(dir))continue
 let score=(dir===side||alarm?0:fronts.includes(dir)?520:4000)+(far?Math.abs(d-820)*.6:d)+rnd(260)
 options.push({q,score})
 }
 options.sort((a,b)=>a.score-b.score)
 for(let {q} of options){
 if(nodes.some(n=>Number.isFinite(n.cost)&&Math.abs(q.x-n.x)<390&&Math.abs(q.y-n.y)<390&&line(q,n)))return {x:q.x,y:q.y,street:true}
 }
 options=[]
 }
 let vent=openVents.filter(q=>!blocked(q.x,q.y,10)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(vent)return vent
 let fallback=options[0]?.q||entrySites.filter(q=>!blocked(q.x,q.y,10)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 return fallback?{x:fallback.x,y:fallback.y,street:true}:null
}
// A Stalker shares walker health and collision, but plans its own routes in the open.
