// Weapon gore tier: 0 = light pistol/SMG (minimal), 1 = rifle/light melee (varied),
// 2 = heavy sniper/magnum/heavy melee (brutal), 3 = shotgun/explosion (rips apart).
function goreClass(shot,m){
 if(!shot)return 1
 if(shot.blast||shot.i===4||shot.i===11)return 3
 if(shot.i!=null&&shotguns.includes(shot.i)){
  // Shotguns scale with range: point-blank obliterates, long range is lighter pellet gore.
  let d=shot.ox!=null?Math.hypot(m.x-shot.ox,m.y-shot.oy):90
  return d<175?3:d<270?2:1
 }
 if(shot.melee){
  if(['axe','blade','hammer','bat'].includes(shot.shape))return 2
  return 1
 }
 if(shot.i!=null){
  const id=frameGun(shot.i)
  if([3,8,14,17,20,22].includes(id))return 2
  if(sidearm(id)||[1,12,23,27].includes(id))return 0
 }
 return 1
}
// Only high-energy finishes can remove all four limbs. Each target gets
// one roll on death, regardless of the number of pellets in the pattern.
function fullSeparationChance(m,shot){
 if(!shot)return 0
 if(shot.blast||shot.i===4||shot.i===11)return clamp((shot.force||0)/260,.08,.72)
 if(shot.i==null)return 0
 if(frameGun(shot.i)===8)return .06
 if(!shotguns.includes(shot.i)||shot.ox==null)return 0
 const range=Math.hypot(m.x-shot.ox,m.y-shot.oy)
 return .18*clamp((175-range)/120,0,1)
}
function limbCount(mask){
 return (mask&1)+((mask>>1)&1)+((mask>>2)&1)+((mask>>3)&1)
}
function scatterHit(m,dead,a,shot){
 let look=design(m),lift=m.lift||0
 let x=shot?.x??m.x,y=(shot?.y??m.y)+lift
 let offset=shot?.zone?9:0,ex=x+Math.cos(a)*offset,ey=y+Math.sin(a)*offset
 if(blocked(ex,ey,0)||!line(m,{x:ex,y:ey},0)){ex=m.x;ey=m.y}
 let style=Math.floor(rnd(6)),fan=[.14,.24,.40,.30,.50,.20][style]
 let head=shot?.zone==='head',blast=shot?.blast||shot?.i===4||shot?.i===11
 let tier=goreClass(shot,m),melee=!!shot?.melee
 // Natural per-hit variation so not every death looks identical.
 let mood=rnd(1),messy=tier===3||(tier===2&&mood>.22)||(tier===1&&mood>.55)||(tier===0&&head&&mood>.72)
 let force=clamp(Math.sqrt((shot?.force||26)/36),.68,1.95)
 // Keep pellet damage independent, but avoid stacking a full effects burst
 // for every pellet in one pattern.
 if(!dead&&shot?.vol?.hits?.get(m)>1)return
 if(dead&&dist(p,m)<72&&clearSight(m)&&!inBase()){
  p.splashed=Math.min(5,(p.splashed||0)+(tier>=2?2:1))
 }
 if(lit(m)&&clearSight(m)){
  let streaks=dead?(tier===3?22:tier===2?13:tier===1?(messy?10:6):4):(head?10:tier>=2?7:3)
  for(let j=0;j<streaks;j++)mote(ex,ey-lift,a+(rnd(2)-1)*(.22+fan),force*(72+rnd(230)),1+rnd(1.6),.11+rnd(.13),5)
  let cloudsN=dead?(tier===3?5:tier===2?3:messy?2:(rnd(1)<.45?1:0)):((head||tier===3)&&rnd(1)<.65?2:rnd(1)<.3?1:0)
  for(let k=0;k<cloudsN;k++)mote(ex,ey-lift,a+rnd(1.3)-.65,30+rnd(95),force*(tier===3||head?11:6.5)*(.7+rnd(.55)),.16+rnd(.18),2)
 }
 // Floor spray scaled by weapon class and mood
 if(dead||tier>=2||head||rnd(1)<.45){
  let sz=(dead?(tier===3?5.8:tier===2?4.4:tier===1?3.2:2.2):(tier>=2?2.8:1.8))*force+rnd(2.2)
  stain(ex+Math.cos(a)*6,ey+Math.sin(a)*6,a,sz,Math.floor(rnd(6)))
 }
 if(dead&&messy)stain(ex+Math.cos(a)*14,ey+Math.sin(a)*14,a+(rnd(2)-1)*.3,(tier===3?5.5:3.4)+rnd(3.5),12+Math.floor(rnd(3)))
 // Wall back-spatter: minimal/close-only for pistols, huge for shotguns & blasts!
 if(tier===3){
  let reach=blast?165:140
  castWallSpatter(ex,ey,a,reach,2,0)
  castWallSpatter(ex,ey,a,reach*.92,1.6,.22+rnd(.14))
  castWallSpatter(ex,ey,a,reach*.92,1.6,-.22-rnd(.14))
  if(blast)for(let k=0;k<5;k++)castWallSpatter(ex,ey,k*pi*2/5+rnd(.4),145,2,0)
 }else if(tier===2&&(dead||head||rnd(1)<.55)){
  castWallSpatter(ex,ey,a,115,dead||head?1.6:1,0)
  if(dead&&messy)castWallSpatter(ex,ey,a,95,1,(rnd(1)<.5?1:-1)*(.2+rnd(.14)))
 }else if(tier===1&&(dead&&messy||head)){
  castWallSpatter(ex,ey,a,85,head?1.2:1,0)
 }else if(tier===0&&dead&&rnd(1)<(head?.55:.25)){
  castWallSpatter(ex,ey,a,48,0,0)
 }
 // Flying droplets (dark realistic arterial palette)
 let dropsN=dead
  ?(tier===3?(blast?38:28):tier===2?16:tier===1?(messy?13:7):5)
  :(tier===3?12:tier===2?8:tier===1?5:3)
 if(head)dropsN+=tier===0?3:5
 for(let j=0;j<dropsN;j++){
  let spread=blast?rnd(pi*2)-pi:(rnd(2)-1)*(dead&&j%3===0?2.4:melee?1.1:fan)
  let angle=a+spread,speed=(45+rnd(dead?225:150))*force
  if(style===3||style===5)angle+=j%2?-.2:.2
  piece(ex,ey,angle,speed,'blood',['#700c18','#961422','#480812','#5c0a16'][j%4],1.35,look,lift)
 }
 // Non-lethal chunky bursts only on heavy/shotgun hits
 if(!dead&&tier>=2&&(head||tier===3)){
  let n=tier===3?3:1
  for(let k=0;k<n;k++)piece(ex,ey,a+(rnd(2)-1)*.8,75+rnd(110),k===0&&head?'brain':k%2?'gib':'bone','#7a0f1c',26,look,lift)
 }
 if(!dead)return
 dropBody(m,a,shot,look,tier,mood)
}
let bodies=[]
function dropBody(m,angle,shot,look,tier=1,mood=rnd(1)){
 const blast=shot?.blast||shot?.i===4||shot?.i===11
 const melee=!!shot?.melee,blade=melee&&['blade','knife','axe'].includes(shot?.shape),blunt=melee&&!blade
 const force=shot?.force||30,zone=shot?.zone
 let lost=m.lost||0
 const full=rnd(1)<fullSeparationChance(m,shot)
 const limit=full?4:blast||tier===3?3:tier===2?2:1
 // Bits 1/2 are the left and right arms, 4/8 legs, 16 head.
 function separate(bit,boost=1){
  if((lost&bit)||(bit!==16&&limbCount(lost)>=limit))return
  lost|=bit
  if(bit===16){
   // Severed head flies off energetically along impact vector, bounces, and rolls far away!
   let dir=angle+(rnd(2)-1)*(blast?1.6:.52)
   let spd=(98+Math.min(force,220)*.58+rnd(92))*boost
   piece(m.x,m.y,dir,spd,'head',look.shirt,46,look,(m.lift||0)+5)
   let bN=tier>=2?3:1
   for(let k=0;k<bN;k++)piece(m.x,m.y,dir+(rnd(2)-1)*1.1,65+rnd(110),k<2?'brain':'bone','#7a101d',34,look,(m.lift||0)+4)
   for(let k=0;k<(tier>=2?8:4);k++)piece(m.x,m.y,dir+(rnd(2)-1)*1.2,70+rnd(155),'blood',['#750d1a','#991624','#4a0812'][k%3],1.25,look,(m.lift||0)+4)
  }else{
   let side=bit===1||bit===4?-1:1
   let dir=angle+(blast?rnd(pi*2)-pi:side*(bit<4?1.05:1.9)+rnd(.9)-.45)
   let spd=(72+Math.min(force,220)*.48+rnd(74))*boost
   piece(m.x,m.y,dir,spd,bit<4?'arm':'leg',look.shirt,44,look,(m.lift||0)+3)
   if(tier>=2||rnd(1)<.45)piece(m.x,m.y,dir+(rnd(2)-1)*.9,60+rnd(105),rnd(1)<.5?'bone':'gib','#750e1b',30,look,(m.lift||0)+2)
  }
 }
 function randomLimb(boost=1){
  let available=[1,2,4,8].filter(bit=>!(lost&bit))
  if(available.length)separate(available[Math.floor(rnd(available.length))],boost)
 }
 if(full)for(const bit of [1,2,4,8])separate(bit,1.25)
 // Prefer the struck limb before choosing any secondary injuries.
 const struck=shot?.legBit||(zone===1||zone===2?zone:0)
 if(struck&&rnd(1)<[.04,.16,.49,.74][tier])separate(struck)
 if(blast){
  if(rnd(1)<.88)randomLimb(1.25)
  if(rnd(1)<.57)randomLimb(1.18)
  if(rnd(1)<.31)randomLimb()
  if(rnd(1)<.48)separate(16,1.2)
  for(let k=0;k<(full?7:3);k++)piece(m.x,m.y,rnd(pi*2),85+rnd(190),k%3===0?'bone':'gib','#700d1a',38,look,6)
 }else if(tier===3){
  if(rnd(1)<.58)randomLimb(1.15)
  if(rnd(1)<.23)randomLimb()
  if(rnd(1)<(zone==='head'?.72:.09))separate(16,1.15)
  if(full||zone==='head')for(let k=0;k<3;k++)piece(m.x,m.y,angle+rnd(2)-1,75+rnd(155),k?'gib':'bone','#750e1b',36,look,5)
 }else if(blade){
  // Bladed melee: varied — axes/machete/saber often lop heads or arms, ~35% die cleaner
  let pHead=tier===2?.58:.26,pLimb=tier===2?.52:.30
  if(rnd(1)<pHead)separate(16,1.12)
  else if(rnd(1)<pLimb)randomLimb(1.05)
  if(tier===2&&rnd(1)<.22)randomLimb(1.0)
  if(mood>.55)for(let k=0;k<2;k++)piece(m.x,m.y,angle+(rnd(2)-1)*1.2,60+rnd(115),k?'bone':'gib','#750e1b',30,look,4)
 }else if(blunt){
  // Blunt melee: heavy bats/maul occasionally knock heads off or snap limbs; lighter hits stay cleaner
  let pHead=tier===2?.36:.12,pLimb=tier===2?.44:.18
  if(rnd(1)<pHead)separate(16,1.22)
  if(rnd(1)<pLimb)randomLimb(1.1)
  if(tier===2&&mood>.45)for(let k=0;k<3;k++)piece(m.x,m.y,angle+(rnd(2)-1)*1.0,70+rnd(125),k%2?'bone':'gib','#750e1b',30,look,4)
 }else if(tier===2){
  // Snipers, marksman rifles & heavy magnums: strong punch with natural variation
  if(zone==='head'){
   if(rnd(1)<.76)separate(16,1.18)
   if(rnd(1)<.1)randomLimb(1.0)
  }else{
   if(rnd(1)<.34)randomLimb(1.1)
   if(rnd(1)<.1)randomLimb(1.0)
   if(rnd(1)<.06)separate(16,1.1)
  }
  if(mood>.38)for(let k=0;k<3;k++)piece(m.x,m.y,angle+(rnd(2)-1)*1.0,65+rnd(135),k===0&&zone==='head'?'brain':k%2?'bone':'gib','#750e1b',32,look,4)
 }else if(tier===1){
  if(zone==='head'){if(rnd(1)<.18)separate(16)}
  else if(mood>.89)randomLimb(.9)
 }else if(zone==='head'&&rnd(1)<.035)separate(16,.88)
 let running=m.k===1,air=(m.lift||0)>2
 let momentum=blast?.08:running?.72:m.k===2?.12:.24
 let facing=m.a??angle
 let a=Math.atan2(Math.sin(angle)+momentum*Math.sin(facing),Math.cos(angle)+momentum*Math.cos(facing))+rnd(.72)-.36
 let reach=(m.k===2?5:10)+rnd(9)+Math.min(force*.072,13)+(running?10:0)+(air?9:0)
 reach+=(blast?32:tier===3?29:tier===2?10:0)*(m.heavy||m.k===2?.55:1)
 let dx=Math.cos(a),dy=Math.sin(a),wallHit=false,cover=false
 for(let d=2;d<reach+18;d+=2){
 let q={x:m.x+dx*d,y:m.y+dy*d}
 const hit=blocked(q.x,q.y,0)||blocked(q.x-dy*7,q.y+dx*7,0)||blocked(q.x+dy*7,q.y-dx*7,0)
 if(hit||!clearRoute(m,q)){
  cover=!!(hit&4);reach=Math.max(0,d-18);wallHit=true;break
 }
 }
 let pool=wallHit?[6,10,10,13]:air?[8,14,14,2]:blast?[8,5,14,15]:
 m.k===2?[11,11,7,16]:running?[4,9,9,15,3]:zone==='head'?[0,1,12,13,8]:
 zone===1||zone===2?[2,5,7,15,16]:[0,1,2,3,4,5,6,7,9,12,13,15,16]
 let motion=pool[Math.floor(rnd(pool.length))]
 if(!wallHit&&!air&&!blast&&m.k!==2){
  if(shot?.legBit||m.limpSide)motion=13
  else if(tier===3)motion=8
  else if(zone==='head')motion=12
  else if(zone===1||zone===2)motion=2
 }
 const wounds=m.wounds||0
 
if(motion===4)a+=pi
 if(bodies.length>=BODY_LIMIT){
 let old=bodies.shift();old.removed=true;unindexBody(old);removeGround(old,'bodies')
 }
 bodies.push({slot:poseCursor++%BODY_LIMIT,motion,wounds,x:m.x,y:m.y,dx:dx*reach,dy:dy*reach,a,lost,look,lift:m.lift||0,start:time,wallHit,span:[.32,.59,.43,.4,.36,.52,.44,.48,.46,.52,.46,.33,.58,.63,.54,.57,.52][motion]+rnd(.13),scale:(m.heavy?1.28:look.size)*[1,.94,.89,1.12][m.k],twist:(zone===1?-1:zone===2?1:look.lead||1)*(.09+rnd(.42)),limbs:Array.from({length:6},()=>rnd(1)),face:motion!==4&&rnd(1)<.52,head:zone==='head'})
 const body=bodies.at(-1)
 body.cover=cover;body.deepWounds=m.deepWounds;body.chestSide=m.chestSide
 fitFall(body)
 falling.push(body)
}
// Paint articulated sprites at triple resolution once per look.
// Bound procedural sprite creation. Share clothing and anatomy across similar looks.
const outfitSheets=new Map()

// Check the head, boots and shoulders once on death. Rotate the fall towards
// clear floor, keeping the original knockback vector and the corpse index aligned.
function fitFall(b){
 const x=b.x+b.dx,y=b.y+b.dy,side=Math.sign(b.twist)
 const turn=[0,0,1.35,-.86,0,2.15,0,1.65,0,.41,.68,0,-.4,1.14,2.55,-1.92,.98][b.motion]
 const angle=b.a+b.twist+turn*side
 const samples=[[b.lost&16?10:22,0],[-(b.lost&12?17:30),0],[0,12],[0,-12]]
 let best=0,score=0
 for(const delta of [0,.52,-.52,1.05,-1.05,pi/2,-pi/2,pi]){
  const u=Math.cos(angle+delta)*b.scale,v=Math.sin(angle+delta)*b.scale
  let clear=0
  for(const [dx,dy] of samples){
   const q={x:x+dx*u-dy*v,y:y+dx*v+dy*u}
   if(!blocked(q.x,q.y,0)&&line({x,y},q,0)&&clearRoute({x,y},q))clear++
  }
  if(clear>score){best=delta;score=clear}
  if(clear===samples.length)break
 }
 b.settleTurn=best
}
