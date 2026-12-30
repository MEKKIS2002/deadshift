function angDiff(a,b){return ((a-b)%(2*pi)+3*pi)%(2*pi)-pi}
function solidAt(x,y){
 if(x< -OX||y< -OY||x>=X-OX||y>=Y-OY)return true
 return (solids[(Math.floor(y)+OY)*X+Math.floor(x)+OX]&15)!==0
}
function heroPosture(dt){
 // Smooth wall-hug detection when sneaking (Shift) or standing beside corner cover.
 let wn=null,wxSum=0,wySum=0,wallHits=0
 if(!p.vaulting){
  for(let j=0;j<32;j++){
   let ang=j*pi/16,cs=Math.cos(ang),sn=Math.sin(ang)
   for(let r=11;r<=26;r+=2){
    if(highBlocked(p.x+cs*r,p.y+sn*r)){
     let w=28-r
     wxSum-=cs*w;wySum-=sn*w;wallHits++
     break
    }
   }
  }
  if(wallHits)wn=Math.atan2(wySum,wxSum)
 }
 let leanGoal=keys.shift&&wn!=null?1:0
 p.lean=(p.lean||0)+(leanGoal-(p.lean||0))*Math.min(1,dt*9)
 if(wn!=null)p.wallA=p.wallA==null?wn:p.wallA+angDiff(wn,p.wallA)*Math.min(1,dt*12)
 // Legs follow movement; standing still they only turn when the aim swings far round.
 let a=aimAngle()
 if(p.legA==null)p.legA=a
 let want=p.walking?p.heading:p.lean>.4?p.wallA:Math.abs(angDiff(a,p.legA))>1.1?a:p.legA
 p.legA+=angDiff(want,p.legA)*Math.min(1,dt*(p.walking?14:7))
 // Corner peeking: ONLY when sneaking (Shift) near cover; finds the smallest L-step around a corner that opens a blocked sightline (including 90+ degrees down corridors).
 let px=0,py=0
 if(!p.vaulting&&keys.shift&&wn!=null&&p.wallA!=null){
  const rayReach=(sx,sy,ang,maxD)=>{
   let cs=Math.cos(ang),sn=Math.sin(ang)
   for(let d=6;d<=maxD;d+=6)if(highBlocked(sx+cs*d,sy+sn*d))return d-6
   return maxD
  }
  let direct=rayReach(p.x,p.y,a,180),bestGain=18,bestCost=1e9
  let coverA=p.wallA+pi,intoCover=Math.cos(angDiff(a,coverA))
  let csF=-Math.cos(p.wallA),snF=-Math.sin(p.wallA)
  let candidates=[]
  // 1) Wall-tangent corner scan (steps along cover edge, then around corner lip)
  for(let side of [-1,1]){
   let ta=p.wallA+side*pi/2,sideAlign=Math.cos(angDiff(a,ta))
   if(sideAlign<-.35||Math.max(sideAlign,intoCover)<=.05)continue
   let csT=Math.cos(ta),snT=Math.sin(ta)
   for(let d=6;d<=38;d+=2){
    let fx=p.x+csT*d,fy=p.y+snT*d
    if(highBlocked(fx,fy))break
    if(!highBlocked(fx+csF*16,fy+snF*16)&&!highBlocked(fx+csF*26,fy+snF*26)){
     candidates.push({csT,snT,csF,snF,sideR:clamp(d+11,14,28),fwdR:10+6*clamp(intoCover,0,1)})
     break
    }
   }
  }
  // 2) Aim-perpendicular corridor scan (sidestep left/right of aim, then forward down corridor)
  if(direct<130){
   let csA=Math.cos(a),snA=Math.sin(a)
   for(let side of [-1,1]){
    let pa=a+side*pi/2,csP=Math.cos(pa),snP=Math.sin(pa)
    for(let d of [10,16,22,28])candidates.push({csT:csP,snT:snP,csF:csA,snF:snA,sideR:d,fwdR:14})
   }
  }
  for(let cand of candidates){
   let mx=p.x+cand.csT*cand.sideR,my=p.y+cand.snT*cand.sideR
   let tx=mx+cand.csF*cand.fwdR,ty=my+cand.snF*cand.fwdR
   if(highBlocked(mx,my)||blocked(tx,ty,0)||!line(p,{x:mx,y:my},0,eyeLevel)||!line({x:mx,y:my},{x:tx,y:ty},0,eyeLevel))continue
   let gain=rayReach(tx,ty,a,180)-direct,cost=Math.hypot(tx-p.x,ty-p.y)
   if(gain>bestGain||(gain>=bestGain-8&&gain>18&&cost<bestCost)){
    bestGain=gain;bestCost=cost;px=tx-p.x;py=ty-p.y;p.peekSide=cand
   }
  }
 }
 // Ease back cleanly using the 2-segment around-the-corner path if needed.
 if(px||py){
  let ok=0,ps=p.peekSide
  for(let f=1;f>=.25;f-=.15){
   let mx=p.x+ps.csT*ps.sideR*f,my=p.y+ps.snT*ps.sideR*f
   let tx=p.x+px*f,ty=p.y+py*f
   if(!highBlocked(mx,my)&&!blocked(tx,ty,0)&&line(p,{x:mx,y:my},0,eyeLevel)&&line({x:mx,y:my},{x:tx,y:ty},0,eyeLevel)){ok=f;break}
  }
  px*=ok;py*=ok
 }
 let rate=px||py?11:8
 p.peekX=(p.peekX||0)+(px-(p.peekX||0))*Math.min(1,dt*rate);p.peekY=(p.peekY||0)+(py-(p.peekY||0))*Math.min(1,dt*rate)
 // Low ready while moving without shooting: muzzle drops a little to the side.
 // Probe the muzzle path only, so a wall behind the player never lowers the gun.
 let clearance=0
 if(!fire&&!p.re&&!p.aimItem&&!p.vaulting&&!(p.flare>0)){
  const length=heldLength()+muzzleExtra(p.gun)+(sidearm(p.gun)?12:5)
  const u=Math.cos(a),v=Math.sin(a)
  for(let d=8;d<=length+10;d+=3){
   if(highBlocked(p.x+u*d,p.y+v*d)){clearance=clamp((length+11-d)/17,0,1);break}
  }
 }
 p.wallReady=(p.wallReady||0)+(clearance-(p.wallReady||0))*(1-Math.exp(-dt*17))
 let low=p.walking&&!keys.shift&&!fire&&!p.re&&time-(p.shotAt??-9)>1.2?1:0
 p.low=(p.low||0)+(low-(p.low||0))*Math.min(1,dt*6)
}
const heroSprites=new Map()
function heroSheet(key,w,h,paint){
 let hit=heroSprites.get(key)
 if(hit)return hit
 let S=pixSheet(w,h);paint(S)
 let out=S.canvas(false,0);heroSprites.set(key,out);return out
}
function heroPackSprite(){
 return heroSheet('pack',14,22,S=>{
  // Rolled sleeping mat / tarp at rear + rugged olive survival backpack with side pouch & straps
  S.box(1,1,4,20,'#6d5c40',1,{light:.25,dark:-.3,line:-.76})
  for(let y of [4,10,16])S.rect(1,y,4,1,'#3a2f20')
  S.box(4,2,9,18,'#4f523b',1,{light:.28,dark:-.32,line:-.78})
  S.rect(7,5,4,12,'#3c3f2c');S.rect(8,6,2,3,'#9e936e');S.rect(8,13,2,3,'#9e936e')
 })
}
function heroTorsoSprite(a){
 return heroSheet('torso'+a.jacket+a.coat,18,28,S=>{
  // Field jacket: tapered shoulders, dark collar, shoulder seams, front storm flap & chest pockets
  let rows=[]
  for(let y=2;y<=25;y++){
   let d=Math.abs(y-13.5),x0=d>9?3:d>6?2:1,x1=d>10?13:d>7?14:15
   rows.push([y,x0,x1])
  }
  S.part(rows,a.jacket,{light:.28,dark:-.32,line:-.78})
  S.rect(2,8,4,12,'#2c353d');S.rect(4,10,2,8,'#1b2126')
  S.rect(6,3,3,4,a.sleeve);S.rect(6,21,3,4,a.sleeve)
  S.rect(12,6,2,5,a.sleeve);S.rect(12,17,2,5,a.sleeve)
  if(a.coat===1)for(let y=6;y<23;y+=2)S.rect(2,y,3,1,a.roots)
  if(a.coat===2){S.rect(3,7,6,14,a.sleeve);S.rect(4,9,4,10,a.seam)}
  S.rect(14,10,1,8,'#262e35')
 })
}
function heroPelvisSprite(a){
 return heroSheet('pelvis'+a.pants+a.legs,12,18,S=>{
  let rows=[[2,2,9],[3,1,10]]
  for(let y=4;y<=13;y++)rows.push([y,1,10])
  rows.push([14,1,10],[15,2,9])
  S.part(rows,a.pants,{light:.22,dark:-.32,line:-.78})
  S.rect(4,2,3,14,'#3d3224');S.rect(5,7,2,4,'#b0a282')
  if(a.legs===1)S.rect(4,4,1,10,'#b69565')
  if(a.legs===2)for(const y of [2,14])S.rect(3,y,6,2,'#242627')
 })
}
function heroShoeSprite(s){
 return heroSheet('shoe:'+s,14,9,S=>{
  let rows=[[1,2,10],[2,1,12],[3,1,13],[4,1,13],[5,1,13],[6,1,12],[7,2,10]]
  S.part(rows,'#3c3631',{light:.26,dark:-.34,line:-.78})
  S.rect(9,2,3,5,'#574d44');S.rect(4,3,4,3,'#25211e')
 })
}
function heroHeadSprite(a){
 return heroSheet('head'+a.skin+a.hair+a.female+a.cut+a.beard,18,16,S=>{
  // Natural top-down head: cropped textured hair, distinct ears, shaded brow & nose bridge
  let rows=[[2,5,11],[3,3,13],[4,2,14]]
  for(let y=5;y<=10;y++)rows.push([y,2,15])
  rows.push([11,2,14],[12,3,13],[13,5,11])
  S.part(rows,a.cut===1?a.skin:a.hair,{light:.28,dark:-.34,line:-.8})
  // Forehead / face skin on the front (+x) & ears
  S.rect(11,4,4,8,a.skin);S.rect(12,5,3,6,a.light)
  S.rect(14,7,2,2,a.light);S.set(15,7,a.shadow)
  S.rect(7,1,3,2,a.skin);S.rect(7,13,3,2,a.skin)
  // Subtle hair texture & parting
  if(a.cut!==1){
   S.rect(4,5,5,2,a.shine);S.rect(6,9,4,2,a.roots);S.set(9,6,a.shine)
   if(a.cut===3)for(let x=3;x<=10;x+=3)S.rect(x,4+x%3,2,5,a.shine)
   if(a.cut===2)S.rect(9,4,2,8,a.skin)
   if(a.cut===4)S.rect(1,4,3,8,a.roots)
  }
  if(a.beard===3)S.rect(13,5,2,6,a.roots)
 })
}
function heroHandSprite(a){
 return heroSheet('hand'+a.skin,9,9,S=>{
  let rows=[[2,2,6],[3,1,7],[4,1,7],[5,1,7],[6,2,6]]
  S.part(rows,a.skin,{light:.28,dark:-.32,line:-.8})
  S.set(3,3,a.light)
 })
}
function drawHero(m,t){
 const tech=m.technician,a=tech||m.civilian?standardOutfit:playerOutfit()
 let x=m.x,y=m.y,aim=m.boardAngle??(tech?m.a:aimAngle())
 let k=m.crouch||0,lean=m.lean||0,L=tech?0:limp(),walk=m.walking,ph=m.stride||0
 const weight=tech?0:m.loadPose||0
 if(!tech&&m.fracture)L=Math.max(L,m.relief?.25:.9)
 const attack=m.attack,elapsed=time-m.swing
 const strike=attack?clamp(elapsed/attack.duration,0,1):1
 const gear=strike<1&&m.swingTool?meleeGear[m.swingTool.index]:null
 const stab=gear?.shape==='knife',twoHand=gear&&!stab&&gear.shape!=='blade'
 let sa=0,drive=0
 if(strike<1){
  // The weapon crosses the aim line exactly when meleeTick resolves contact.
  const winding=elapsed<attack.impact
  const u=winding?elapsed/attack.impact:(elapsed-attack.impact)/(attack.duration-attack.impact)
  const sweep=winding?-Math.sin(pi*u*u):Math.sin(pi*(1-(1-u)**3))
  sa=attack.profile[2]*sweep*(attack.heavy?1.28:1)
  drive=winding?u**3:(1-u)**3
  aim=m.arc
 }
 let punch=strike<1&&!gear,jab=punch?drive:0,thrust=stab?drive:0
 let armA=aim+sa
 let wallA=m.wallA??aim,legA=m.legA??aim
 const lift=m.vaulting?m.lift||0:0,land=clamp((time-(m.landed??-1))/.21,0,1)
 const bend=Math.sin(pi*land)
 if(m.slide)legA=Math.atan2(m.slide.y,m.slide.x)
 if(m.vaulting)legA=Math.atan2(m.vaulting.y-m.vaulting.from.y,m.vaulting.x-m.vaulting.from.x)
 k=Math.max(k,.75*bend,.55*lift/13)
 // Torso: faces the aim, but leaning on a wall the back stays flat against it.
 let torsoA=aim+angDiff(wallA+clamp(angDiff(aim,wallA),-.95,.95)*.55,aim)*lean
 torsoA+=walk?Math.sin(ph)*(.075+weight*.048)*(1-k):0
 // A punch drives the right shoulder forward.
 // Throwing: the arm winds back, then whips forward at release.
 let th=m.throwing?clamp((time-m.throwing.at)/.3,0,1):0,rel=Math.max(0,1-(time-(m.throwAt??-9))/.2)
 torsoA+=jab*.42+sa*(twoHand?.5:.3)+thrust*.25-.4*th*(rel?0:1)+.3*rel
 jab=Math.max(jab,th>0?1:rel*.8)
 const {jacket,sleeve,pants,crease:pantsHi}=a,ink='#0c1014'
 let bx=x-Math.cos(wallA)*2.5*lean,by=y-Math.sin(wallA)*2.5*lean
 // Plant the feet partway into the lean and put the hands on the firing line.
 let pkX=m.peekX||0,pkY=m.peekY||0,pkD=Math.hypot(pkX,pkY),visS=pkD>.5&&!highBlocked(x+pkX,y+pkY)?1:0
 let vx=pkX*visS,vy=pkY*visS,lx=bx+vx*.42,ly=by+vy*.42
 oval(lx+3,ly+5,15+2*k,13-1*k,'#01091389',legA)
 // The shadow stays on the ground while the knees tuck up.
 ly-=lift;by-=lift
 if(strike<1){
  const reach=drive*attack.profile[3]*(attack.heavy?.65:.36)
  bx+=Math.cos(aim)*reach;by+=Math.sin(aim)*reach
 }
 // Legs.
 rot(lx,ly,legA,()=>{
  for(let s of [-1,1]){
   let bad=s>0,amp=walk?8.5*(1-weight*.23)*(1-.45*k)*(bad?1-.55*L:1):0
   let sw=Math.sin(ph)*s,footLift=Math.max(0,Math.cos(ph)*s)*(walk?1:0)
   // Standing / walking pose.
   let hx=-1,hy=s*4.4,fx=sw*amp-(bad?2.5*L:0),fy=s*(5.2+weight*.95),kx=(hx+fx)/2+1.2+footLift*1.5,ky=s*5.6
   // Crouched pose: a low duck-walk. Knees alternate front and back with short,
   // quick steps and the feet stay planted behind them; standing still it is a kneel.
   let cs=Math.sin(ph*1.35)*s,cx=walk?6.5+4.5*cs:(s>0?10:3),cy=s*7.6,cfx=cx-7.5+(walk?1.5*Math.max(0,cs):0),cfy=s*8.8
   kx+=(cx-kx)*k;ky+=(cy-ky)*k;fx+=(cfx-fx)*k;fy+=(cfy-fy)*k
   if(m.slide||lift){
    const u=m.slide?Math.sin(pi*m.slide.t):lift/13
    fx+=((m.slide?(s>0?17:6):(s>0?9:-10))-fx)*u
    kx+=(9-kx)*u;ky+=s*3*u
   }
   stroke(hx,hy,kx,ky,6.4,ink);stroke(kx,ky,fx,fy,5.4,ink)
   stroke(hx,hy,kx,ky,4.8,pants);stroke(kx,ky,fx,fy,4.0,pants)
   stroke(hx,hy-.4,kx,ky-.4,1.6,pantsHi)
   if(s>0&&m.splinted){
    stroke(kx,ky,fx,fy,3.4,'#a38556')
    for(const u of [.25,.72])box(kx+(fx-kx)*u-1,ky+(fy-ky)*u-2,2,4,'#dfd6b4')
   }
   // Subtle tactical knee pad on leg bend
   box(kx-1.5,ky-2,3,4,'#22282e');box(kx-.8,ky-1.2,1.6,2.2,'#465059')
   if(m.kit?.boots)bootArt(m.kit.boots,fx+1,s)
   else{let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;rot(fx+1.5,fy,s*.1,()=>{c.drawImage(heroShoeSprite(s),-7,-4.5)});c.imageSmoothingEnabled=smooth}
  }
  let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(heroPelvisSprite(a),-6,-9);c.imageSmoothingEnabled=smooth
 })
 // Torso, pack and slung gear. Peeking leans upper body slightly without stretching sprites apart.
 rot(bx+vx*.76,by+vy*.76,torsoA,()=>{
  if(L>0){c.rotate(Math.sin(ph)*.08*L*(walk?1:.3));c.translate(0,Math.max(0,Math.sin(ph))*1.4*L)}
  if(!tech)c.translate(weight*1.3+(walk?0:.4*Math.sin(t*2.2)),walk?weight*Math.sin(ph-.35)*1.1:0)
  c.translate(3.5*k,0);c.scale(1-.16*k,1-.08*k)
  // Weight shifts from foot to foot: a small sway and twist in each crouched step.
  if(k>.05&&walk){let cp=Math.sin(ph*1.35);c.translate(0,cp*1.5*k);c.rotate(cp*.07*k);c.scale(1-.025*k*Math.abs(cp),1)}
  c.translate(walk?Math.sin(ph*2)*.5*(1-k):0,0)
  let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false
  if(!tech){
   const id=currentPack(),size=12+packSpecs[id][2]
   rot(-13,0,-pi/2,()=>c.drawImage(fieldSprite(id),-size,-9,size*2,18))
  }
  else c.drawImage(heroPackSprite(),-19,-11)
  c.imageSmoothingEnabled=smooth
  if(!tech)carriedArt(strike,walk?Math.sin(ph):0)
  smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false
  c.drawImage(heroTorsoSprite(a),-9,a.female?-13:-14,18,a.female?26:28)
  c.imageSmoothingEnabled=smooth
  if(tech){
   const fabric=m.hit>time?'#ef7145':m.civilian?'#398982':'#efcf26'
   box(-10,-11,16,22,'#897421');box(-9,-10,14,20,fabric)
   for(const y of [-9,6]){
    box(-10,y,16,3,'#ecf4c5');box(-10,y+2,16,1,'#acb9a8')
    box(-12,y,3,3,fabric)
   }
   box(-9,-5,2,10,m.civilian?'#8bd7be':'#fff184');box(-12,-4,4,8,ink);box(-11,-3,2,3,'#74d6c8')
  }else if(m.kit?.vest)vestArt(m.kit.vest)
  if(m.grime>=1)for(let i=0;i<Math.floor(m.grime);i++){
   box(-8+i*2,i%2?8:-10,3,2,'#665039bf')
  }
  if(!tech&&m.splashed&&!inBase()){
   for(let j=0;j<m.splashed;j++){
    const u=3-j%3*3,v=(j%2?1:-1)*(5+j)
    box(u,v,3,2,'#50121bcd');box(u+2,v-1,1,2,'#952532');box(u-2,v+2,1,1,'#61131c')
   }
  }
 })
 // Arms, weapon and head lean gently with the torso without separating.
 let pk=!!visS,ax=pk?x+vx:bx,ay=pk?y+vy:by
 rot(ax,ay,armA,()=>{
  let d=torsoA-armA,sh=s=>{let u=-1+2.5*k,v=s*10.6;return [u*Math.cos(d)-v*Math.sin(d),u*Math.sin(d)+v*Math.cos(d)]}
  let tool=strike<1&&m.swingTool
  let sw=tech?1:swapProgress(),gun=tech?0:m.gun,drop=0
  if(sw<1){
   if(sw<.4&&m.swapFrom!=null&&m.ammo[m.swapFrom]!=null){gun=m.swapFrom;drop=easeHandling(sw/.4)}
   else drop=1-easeHandling((sw-.4)/.6)
  }
  let side=sidearm(gun),l=tech?0:gun===m.gun?heldLength():gunLength(gun),r=m.kick||0
  const reloadTilt=!tech&&m.re?Math.min(easeHandling(reloadProgress()/.12),easeHandling((1-reloadProgress())/.1)):0
  let gx=(side?12:5)-r-6*drop+1.5*k-4*jab,gy=2*drop+(m.low||0)*1.5-5*jab,ga=(m.re?-.68*reloadTilt:r*(m.twist||0))+1.25*drop+(m.low||0)*.32-.9*jab
  // Settle the weapon into the shoulder at the end of a draw.
  if(!pk&&!tech&&!m.re&&!tool&&!m.treatment&&sw>.76&&sw<1){
   const settle=Math.sin(pi*(sw-.76)/.24)*raiseTime(gun)
   gx+=settle*3;ga-=settle*.16
  }
  if(pk&&!m.re&&sw===1&&!tool){gy=0;ga=0}
  const wall=pk||tech||m.re||m.flare>0||fire?0:m.wallReady||0
  gx-=wall*7;ga+=wall*1.12;gy+=wall*3
  let action=null
  let onGun=(u,v)=>[gx+u*Math.cos(ga)-v*Math.sin(ga),gy+u*Math.sin(ga)+v*Math.cos(ga)]
  let hands
  if(tech){
   const swing=walk?Math.sin(ph)*6:0
   const reach=m.repairing?Math.sin(t*7+m.index)*3:0
   hands=m.arrived?{'1':[17+reach,5],'-1':[16-reach,-5]}:{'1':[7-swing,11],'-1':[7+swing,-11]}
   if(m.repairing){box(17+reach,4,9,2,'#bdcbd0');box(16+reach,3,5,4,'#d87a39')}
  }else if(m.treatment){
   const a=m.treatment,u=a.elapsed/a.duration,cycle=Math.sin(u*pi*6)
   const reach=a.oral?16-10*Math.sin(pi*u):a.splint?10+cycle*4:15+cycle*2
   hands={'1':[reach,3+cycle*2],'-1':[a.splint?11:15,a.splint?8:-4]}
  }else if(tool){let gx2=stab?8+13*thrust:9;hands=twoHand?{'1':[gx2,1.8],'-1':[gx2-3.5,-.4]}:{'1':[gx2,1.8],'-1':[3,-8]};meleeArt(m.swingTool.index,gx2+1+(gear.reach-32)/2,1.5,(gear.reach-32)/40)}
  else if(m===p&&m.side==null&&m.main==null&&!m.aimItem)hands={'1':[8+17*jab,8-4*jab],'-1':[9,-8]}
  else if(m.aimItem)hands={'1':[13,1.5],'-1':[7,-7]}
  else{
   let grip=onGun(side?2:3.5,side?.9:1),sup=side?onGun(3,-.9):onGun(Math.min(l*.55,17),-.4)
   action=reloadPose(gun,onGun,sup)
   if(action)sup=action.pos
   hands={'1':grip,'-1':sup}
   // Jab: the right fist snaps out and back while the left keeps the gun low.
   if(punch){hands['1']=[7+17*jab,4-3*jab];hands['-1']=onGun(side?2.5:3.5,1)}
   if(th>0){let e=th*th*(3-2*th);hands['1']=[grip[0]+(-8-grip[0])*e,grip[1]+(10-grip[1])*e];hands['-1']=onGun(side?2.5:3.5,1)}
   else if(rel>0){hands['1']=[8+12*rel,3-1*rel];hands['-1']=onGun(side?2.5:3.5,1)}
  }
  // Reaching out to open, take or search something.
  let act=time-(m.actAt??-9)
  if(act<.4){let e=Math.sin(pi*act/.4);hands['-1']=[hands['-1'][0]+(19-hands['-1'][0])*e,hands['-1'][1]+(-5-hands['-1'][1])*e]}
  for(let s of [-1,1]){
   let [sx,sy]=sh(s),[hx,hy]=hands[s],mx=(sx+hx)/2,my=(sy+hy)/2,len=Math.hypot(hx-sx,hy-sy)||1
   // Natural 2-bone elbow curve: arms extend naturally on pistols instead of folding 90 degrees.
   let armReach=9.4,bend=clamp(Math.sqrt(Math.max(0,armReach*armReach-(len*.5)*(len*.5))),1.8,5.0)
   let ex=mx+(-(hy-sy)/len)*bend*s,ey=my+((hx-sx)/len)*bend*s
   if(ey*s<6.5)ey=s*6.5
   if(ex>Math.max(sx,hx)-.5)ex=Math.max(sx,hx)-.5
   stroke(sx,sy,ex,ey,5.6,ink);stroke(ex,ey,hx,hy,4.7,ink)
   stroke(sx,sy,ex,ey,4.2,jacket);stroke(ex,ey,hx,hy,3.6,sleeve)
   stroke(sx,sy-.4*s,ex,ey-.4*s,1.2,a.seam)
   // Sleeves remain visible even under a full helmet and plate carrier.
   if(m.splashed>=(s<0?1:3)){
    box(ex-2,ey-1,3,2,'#57131d');box(ex+1,ey,1,2,'#aa3930')
    if(m.splashed>=4)box((sx+ex)*.5-1,(sy+ey)*.5,2,2,'#6d131a')
   }
   if(s<0&&m.wrapped){
    stroke(ex,ey,ex+(hx-ex)*.54,ey+(hy-ey)*.54,4,'#e3d9b8')
    stroke(ex,ey,ex+(hx-ex)*.28,ey+(hy-ey)*.28,3.6,'#ab9275')
   }
   box(ex-1.2,ey-1.2,2.4,2.4,'#273038')
  }
  if(m.treatment){
   const a=m.treatment,[x,y]=hands['1']
   if(a.splint){
    box(4,5,15,5,'#bf9567');box(4,5,15,1,'#e4c798')
    for(const u of [6,14])box(u,4,2,7,'#434d51')
   }else if(a.oral){
    box(x-2,y-6,5,8,'#b37943');box(x-2,y-7,5,2,'#f3efdb')
   }else if(a.j===2||a.j===1){
    box(x-1,y-10,3,11,'#acd8d1');box(x,y-12,1,3,'#bbb')
   }else{
    stroke(14,-4,x,y,4,'#dcd6bd')
    dot(x,y-3,4,'#fff3d9');dot(x,y-3,1.6,'#544638')
   }
  }
  if((m!==p||m.side!=null||m.main!=null)&&!tech&&!tool&&!m.aimItem&&!m.treatment)rot(gx,gy,ga,()=>{
   heldGunArt(gun,l,['#ada794','#a4afa5','#ccaf85','#9db6c6'][gun%4],fixedFitting(gun),action)
   actionArt(gun,action)
   if(gun===m.gun&&m.flare>0)drawMuzzleFlash(l+muzzleExtra(gun),0,true)
  })
  if(m.aimItem)utilityIcon(m.item,14,0,1.15)
  if(action?.mag||action?.round){
   const [x,y]=action.pos
   rot(x,y,-.4+action.t*.75,()=>{
    if(action.mag)looseMagazine(magazineStyle(gun),action.loaded)
    else if(action.feed==='cylinder'){
     dot(0,-3,4,'#232b32')
     for(let n=0;n<6;n++)dot(Math.cos(n*pi/3)*2,-3+Math.sin(n*pi/3)*2,.9,'#d6ac60')
    }else{box(-2,-6,4,8,'#231817');box(-1,-5,2,6,'#b74633');box(-2,-1,4,2,'#cca866')}
   })
  }
  if(th>0&&m.throwing)nadeArt(m.throwing.i,hands['1'][0],hands['1'][1],0,.85)
  for(let s of [-1,1]){
   let [hx,hy]=hands[s]
   if(m.kit?.gloves)gloveArt(m.kit.gloves,hx,hy,s)
   else{let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(heroHandSprite(a),Math.round(hx-4.5),Math.round(hy-4.5));c.imageSmoothingEnabled=smooth}
  }
 })
 // Head: turns with the aim, ducks forward when crouched.
 let headA=torsoA+clamp(angDiff(aim,torsoA),-1.25,1.25)
 rot(pk?ax:bx,pk?ay:by,headA,()=>{
  c.translate(1+4.5*k,0);c.scale(1-.06*k,1-.06*k)
  if(!tech&&fieldActive(3)){
   box(5,-5,6,10,'#17232a')
   for(const y of [-6,6]){dot(8,y,3,'#151e23');box(7,y-2,2,4,'#74847c')}
  }
  if(m.kit?.helmet){helmetArt(m.kit.helmet);return}
  if(a.cut===5||a.female&&!a.cut){
   box(-12,-3,6,6,ink);box(-11,-2,5,4,a.roots);box(-10,-2,3,2,a.shine)
   box(-8,-3,2,6,'#24292c')
  }
  let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(heroHeadSprite(a),-9,-8);c.imageSmoothingEnabled=smooth
 })

}
