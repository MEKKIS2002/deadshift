// Ambient sleepers occupy floor space, never a slot in the wave quota.
const strains=['Sleeper','Carrier','Blind']
function strainLook(kind){
 const [shirt,pants,skin,build,size,gait]=[
  ['#587a76','#3c484a','#adb39b',.92,1.04,3],
  ['#a45c30','#45473a','#958873',1.12,1.1,1],
  ['#645359','#39363e','#c6beab',.81,1.09,4]
 ][kind]
 return {shirt,pants,skin,build,size,gait,job:-1,hat:0,hair:'#433f39',style:6,accent:'#eec072',
  phase:kind+1,lead:1,pace:1,wound:1,artKey:'strain'+kind,art:null,decay:kind===1?1:2,strain:kind}
}
function makeStrain(m,kind){
 Object.assign(m,{strain:kind,k:0,h:[48,86,61][kind],s:[96,61,101][kind],flank:false,stray:false})
 Object.assign(design(m),strainLook(kind))
 if(kind===0){m.sleeping=true;m.a=rnd(pi*2)}
 if(kind===1)m.carrier=true
 if(kind===2)m.blind=true
 return m
}
function placeSleepers(){
 let slots=3-z.filter(m=>m.sleeping).length
 if(slots<=0||!nodes.length)return
 // Nodes are stored by district. Sample across the whole network, not a contiguous block.
 const nearby=nodes.filter(q=>Math.abs(q.x-p.x)<1850&&Math.abs(q.y-p.y)<1850)
 for(let j=0;j<nearby.length&&slots>0;j++){
  const k=j+Math.floor(rnd(nearby.length-j)),q=nearby[k],d=dist(p,q)
  nearby[k]=nearby[j]
  if(d<240||d>1850||q.cellBlocked||blocked(q.x,q.y,22)||d<690&&clearSight(q))continue
  if(doorsNear(q.x-78,q.y-78,q.x+78,q.y+78).some(g=>dist(q,g)<78)||z.some(m=>dist(q,m)<190))continue
  spawnOne(false,false,13,{x:q.x,y:q.y,street:true});slots--
 }
}
const standSeconds=1.8
function wakeSleeper(m){
 if(!m.sleeping)return
 m.sleeping=false;m.woke=time;m.standingUntil=time+standSeconds+.3;m.startled=m.standingUntil;m.goal=null;m.rethink=0
 m.a=Math.atan2(p.y-m.y,p.x-m.x)
 playFX('drag',.55,m,.85)
}
function carrierLoot(m){
 if(m.emptied)return
 m.emptied=true
 const items=[treasure(2+Math.floor(rnd(4))),{type:'component',index:Math.floor(rnd(10))},{type:'packed',slot:Math.floor(rnd(4))}]
 for(const [i,item] of items.entries()){
  let spot=m
  for(let j=0;j<8;j++){
   const a=m.a+i*2.09+j*.48,q={x:m.x+23*Math.cos(a),y:m.y+23*Math.sin(a)}
   if(!blocked(q.x,q.y,6)&&clearRoute(m,q)){spot=q;break}
  }
  putOnFloor({...item,x:spot.x,y:spot.y,angle:rnd(1)-.5})
 }
 p.carriers=(p.carriers||0)+1
}
// Snapshot the sound. A listener cannot follow a stationary player through walls.
function listenAt(m,q,seconds){
 if(!m.soundGoal||dist(q,m.soundGoal)>75)m.routeAt=0
 m.soundGoal={x:q.x,y:q.y};m.soundUntil=time+seconds
 m.feast=null;m.investigate=null
}
function infectedNoise(q,r){
 for(const m of z){
  if(m.h<=0||!(m.blind||m.sleeping||m.feast||m.investigate))continue
  const d=dist(m,q)
  if(m.blind&&d<Math.min(1750,r*1.85))listenAt(m,q,Math.max(6,d/68))
  if(m.sleeping&&d<Math.min(105,r)&&line(q,m)&&clearRoute(q,m))wakeSleeper(m)
  if(d<Math.min(r,520)){m.feast=null;m.investigate=null;m.forageAt=time+4}
 }
}
function blindTarget(m,d,dt){
 if(p.walking&&d<(keys.shift?60:465)&&time>=(m.earAt||0)){
  m.earAt=time+.25;listenAt(m,p,6)
 }
 if(d<34&&line(m,p)&&clearRoute(m,p))return p
 if(!m.soundGoal||time>m.soundUntil||dist(m,m.soundGoal)<6){
  m.soundGoal=null;m.soundRoute=null;m.routeAt=0;m.a+=dt*.72*Math.sin(time*3+m.look.phase);return null
 }
 const q=m.soundGoal
 if(time>=(m.routeAt||0)){
  m.routeAt=time+.48+rnd(.14)
  m.soundRoute=line(m,q)&&cellClear(m,q)?[q]:raidPath(m,q,line,350)
 }
 const path=m.soundRoute
 while(path?.length&&dist(m,path[0])<9)path.shift()
 return path?.[0]||q
}
// Only walkers close to the player inspect nearby remains, at staggered intervals.
function idleInterest(m,d,dt){
 if(m.k!==0||m.group||m.heavy||m.stalker||m.riot||m.screamer||m.bomber||m.officer||m.official||m.precinctHome||m.security||m.blind||d>690)return false
 if(m.tracking||m.bashing||m.alertUntil>time||d<60){m.feast=m.investigate=null;return false}
 // A sweep past a doorway can catch a walker that never saw the player.
 if(!m.investigate&&d<440&&!p.torchOff&&!has('nv')&&!nvVision()&&time>=(m.glanceAt||0)){
  m.glanceAt=time+.28+rnd(.18)
  const a=aimAngle(),reach=Math.min(d,285*view()*(1-.68*lampDown()))
  const patch={x:p.x+Math.cos(a)*reach,y:p.y+Math.sin(a)*reach}
  if(dist(m,patch)<95&&dist(m,patch)>16&&!blocked(patch.x,patch.y,10)&&
    clearSight(patch)&&clearRoute(p,patch)&&line(m,patch)&&clearRoute(m,patch)){
   m.feast=null;m.investigate=patch;m.lookUntil=time+2.4
  }
 }
 if(m.investigate&&time<m.lookUntil){
  const q=m.investigate
  turnToward(m,Math.atan2(q.y-m.y,q.x-m.x),dt,5)
  if(dist(m,q)>13&&clearRoute(m,q)&&line(m,q))steer(m,q,dt,d)
  return true
 }
 m.investigate=null
 if(!m.feast&&bodies.length&&time>=(m.forageAt||0)){
  m.forageAt=time+1.6+rnd(1)
  for(let j=bodies.length-1;j>=Math.max(0,bodies.length-18);j--){
   const b=bodies[j],q=b.meal
   if(!q||b.removed||b.claim>time||time-b.start>65||dist(m,q)>96||!line(m,q)||!clearRoute(m,q))continue
   m.feast=b;m.feedUntil=time+4+rnd(3);b.claim=time+12;break
  }
 }
 const b=m.feast
 if(!b)return false
 if(b.removed||time>m.feedUntil||!clearRoute(m,b.meal)){m.feast=null;m.forageAt=time+6;return false}
 const q=b.meal
 turnToward(m,Math.atan2(q.y-m.y,q.x-m.x),dt,7)
 if(dist(m,q)>16)steer(m,q,dt*.7,d)
 else m.biting=time+.15
 return true
}
function investigateBeam(m){
 if(m.investigate&&time<m.lookUntil)return
 // Stop short of the source. Only the illuminated patch is remembered.
 const q={x:m.x+(p.x-m.x)*.28,y:m.y+(p.y-m.y)*.28}
 if(!clearRoute(m,q)||!line(m,q))return
 m.feast=null;m.investigate=q;m.lookUntil=time+2.4
}
function loseLeg(m,bit){
 if(m.lost&bit)return
 m.lost|=bit;m.k=2;m.s=speedFor(2);m.trip=null;m.clippedLeg=true;m.collapseAt=time;m.charge=0;m.charging=null
 m.biting=0;m.feast=null;m.investigate=null
 const a=m.a+pi+(bit===4?.38:-.38)
 piece(m.x+8*Math.cos(a),m.y+8*Math.sin(a),a,88,'leg',design(m).shirt,44,design(m),0)
}
// Aim through the opening before returning to formation on the other side.
function doorwayLane(m,target){
 const pass=m.passage
 if(pass){
  const g=pass.door
  if(!g.h&&!g.window){
   const across=gateLocal(g,m.x,m.y)[0]*pass.sign
   if(across<14&&gateLocal(g,target.x,target.y)[0]*pass.sign>0){
    if(pass.entry&&dist(m,pass.entry)>5&&across< -12)return pass.entry
    pass.entry=null
    return pass
   }
  }
  m.passage=null;m.gateScan=0
 }
 if(time<(m.gateScan||0))return target
 m.gateScan=time+.12
 let closest=Infinity
 for(const g of doorsNear(m.x-76,m.y-76,m.x+76,m.y+76)){
  if(g.h||g.window||Math.abs(m.x-g.x)>76||Math.abs(m.y-g.y)>76)continue
  const [a,b]=gateLocal(g,m.x,m.y),[u,v]=gateLocal(g,target.x,target.y),span=g.span||48
  if(a*u>=0||Math.abs(a)>=closest||Math.abs(b)>span+25)continue
  // Ignore adjacent openings when the intended route crosses a different wall.
  if(Math.abs(b+(v-b)*a/(a-u))>span+18)continue
  const sign=Math.sign(u),lane=span>=28?((m.slot??(m.lane>0?1:0))%2?11:-11):0
  for(const offset of lane?[lane,0]:[0]){
   const exit=gateStep(g,sign*23,offset),entry=gateStep(g,-sign*19,offset)
   if(blocked(exit.x,exit.y,10)||!clearRoute(m,exit))continue
   const align=!line(m,exit)
   if(align&&(Math.abs(a)<12||blocked(entry.x,entry.y,10)||!line(m,entry)||!line(entry,exit)||!clearRoute(m,entry)||!clearRoute(entry,exit)))continue
   m.passage={...exit,door:g,sign,entry:align?entry:null};closest=Math.abs(a);break
  }
 }
 return m.passage?.entry||m.passage||target
}

function fallenPose(g,art,u){
 const hip=-12+u*9
 for(const s of [-1,1]){
  const foot=hip-20+u*16,knee=hip-9+u*8,y=s<0?-5:9
  joint(art.thigh,hip,s*3,knee,y,g)
  joint(art.calf,knee,y,foot,s*6,g)
  stamp(art.boot,foot,s*6,pi+s*.65,1,g)
  const hand=s<0?8:-13+u*26
  joint(art.sleeve,-3,s*7,-3,s*13,g)
  joint(art.forearm,-3,s*13,hand,s*(s<0?10:14),g)
  stamp(art.hand,hand,s*(s<0?10:14),s*.6,1,g)
 }
 stamp(art.torso,-6+u*3,0,.12,1,g)
 stamp(art.gear,-3+u*3,0,.12,1,g)
 stamp(art.skull,3,0,.58*(1-u),1,g)
}
function proneInfected(m){
 const art=infectedArt(design(m)),u=m.sleeping?0:clamp((time-m.woke)/standSeconds,0,1)
 rot(m.x,m.y,m.a,()=>{
  oval(-9,2,23,11,'#04091490')
  oval(-4,-4,12,7,'#45182187')
  fallenPose(c,art,u)
 })
}
// Use the raid sprite sheets for the safehouse identification cards.
function strainPortrait(i){
 const tile=document.createElement('canvas');tile.width=320;tile.height=224
 const g=tile.getContext('2d'),art=infectedArt(strainLook(i))
 g.imageSmoothingEnabled=false
 g.fillStyle='#101b20';g.fillRect(0,0,320,224)
 g.fillStyle='#1b2a2e'
 for(let j=0;j<320;j+=16){g.fillRect(j,0,1,224);g.fillRect(0,j,320,1)}
 g.fillStyle='#50615c'
 for(const x of [12,307])for(const y of [12,211]){g.fillRect(x-4,y,9,1);g.fillRect(x,y-4,1,9)}
 g.translate(i===0?210:160,108);g.rotate(-.28);g.scale(5.8,5.8)
 if(i===0)fallenPose(g,art,0)
 else{
  for(const s of [-1,1]){
   joint(art.thigh,-3,4*s,-9,6*s,g);joint(art.calf,-9,6*s,-14+3*s,6*s,g)
   stamp(art.boot,-14+3*s,6*s,.45*s,1,g)
   joint(art.sleeve,-2,8*s,5,13*s,g);joint(art.forearm,5,13*s,14+2*s,9*s,g)
   stamp(art.hand,14+2*s,9*s,-s*.45,1,g)
  }
  stamp(art.torso,-3,0,0,1,g);stamp(art.gear,0,0,0,1,g);stamp(art.live,1,0,0,1,g)
 }
 return tile.toDataURL()
}
function infectedGuide(){
 const notes=[
  ['#8bd4bf','Check the floor','Look for a hospital tag on a torn teal gown. Stay back and move quietly. A close shot or a careless step can wake one.'],
  ['#e6b760','Salvage the pack','Look for a bedroll and a red first-aid pouch. Check the ground for a valuable, supplies and a crafting component.'],
  ['#de9384','Break contact','The cloth across its eyes hides ruined sockets. It follows shots and footsteps. Hold Shift and move away from your last sound.']
 ]
 const cards=notes.map(([ink,title,body],i)=>`<div style="--tone:${ink}"><small>0${i+1} &nbsp; / &nbsp; ${title}</small><img src="${strainPortrait(i)}"><b>${strains[i]}</b><p>${body}</p></div>`).join('')
 hubFrame('Infected field notes','Recon / 03',`<div class="strainGuide">${cards}</div>`,tabBtn(false,'Notice board','noticeBoard()'))
}
