function angDiff(a,b){return ((a-b)%(2*pi)+3*pi)%(2*pi)-pi}
function solidAt(x,y){
 if(x< -OX||y< -OY||x>=X-OX||y>=Y-OY)return true
 return (solids[(Math.floor(y)+OY)*X+Math.floor(x)+OX]&15)!==0
}
function heroPosture(dt){
 // Back to the wall: look for the nearest solid edge around you while sneaking.
 let wn=null
 if(keys.shift&&!p.vaulting){let best=99;for(let j=0;j<16;j++){let a=j*pi/8;for(let r=12;r<=23;r+=2.75){if(solidAt(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r)){if(r<best){best=r;wn=a+pi}break}}}}
 p.lean=(p.lean||0)+((wn!=null?1:0)-(p.lean||0))*Math.min(1,dt*8)
 if(wn!=null)p.wallA=p.wallA==null?wn:p.wallA+angDiff(wn,p.wallA)*Math.min(1,dt*10)
 // Legs follow movement; standing still they only turn when the aim swings far round.
 let a=Math.atan2(mouse.y-270,mouse.x-480)
 if(p.legA==null)p.legA=a
 let want=p.walking?p.heading:p.lean>.4?p.wallA:Math.abs(angDiff(a,p.legA))>1.1?a:p.legA
 p.legA+=angDiff(want,p.legA)*Math.min(1,dt*(p.walking?14:7))
 // Peeking: leaning on a wall close to its end, aim past the corner and the head and
 // gun lean round it. You see from there, but your body stays hidden behind the wall.
 let px=0,py=0
 if(p.lean>.5&&!p.walking&&p.wallA!=null){
  for(let side of [-1,1]){
   let ta=p.wallA+side*pi/2;if(Math.cos(angDiff(a,ta))<.15)continue
   for(let d=10;d<=30;d+=2){
    let fx=p.x+Math.cos(ta)*d,fy=p.y+Math.sin(ta)*d
    if(solidAt(fx,fy))break
    if(!solidAt(fx-Math.cos(p.wallA)*16,fy-Math.sin(p.wallA)*16)){let r=Math.min(30,d+12);px=Math.cos(ta)*r;py=Math.sin(ta)*r;break}
   }
   if(px||py)break
  }
 }
 // Never peek into a solid spot.
 if((px||py)&&solidAt(p.x+px,p.y+py)){px=py=0}
 p.peekX=(p.peekX||0)+(px-(p.peekX||0))*Math.min(1,dt*10);p.peekY=(p.peekY||0)+(py-(p.peekY||0))*Math.min(1,dt*10)
 // Low ready while moving without shooting: muzzle drops a little to the side.
 let low=p.walking&&!keys.shift&&!fire&&!p.re&&time-(p.shotAt??-9)>1.2?1:0
 p.low=(p.low||0)+(low-(p.low||0))*Math.min(1,dt*6)
}
function drawHero(m,t){
 let x=m.x,y=m.y,aim=Math.atan2(mouse.y-270,mouse.x-480)
 let k=p.crouch||0,lean=p.lean||0,L=limp(),walk=p.walking,ph=p.stride||0
 let strike=p.swing!=null?clamp((time-p.swing)/.30,0,1):1
 let punch=strike<1&&!p.swingTool,jab=punch?Math.sin(pi*Math.min(1,strike*1.15)):0
 // Melee: knives stab straight out; everything else winds up, whips through a fast arc
 // and recovers. Long tools take both hands and the whole upper body.
 let gear=strike<1&&p.swingTool?meleeGear[p.swingTool.index]:null,stab=gear?.shape==='knife',ease=v=>v*v*(3-2*clamp(v,0,1))
 let sa=!gear||stab?0:strike<.25?-1.15*ease(strike/.25):strike<.6?-1.15+2.3*ease((strike-.25)/.35):1.15*(1-ease((strike-.6)/.4))
 let thrust=stab?Math.sin(pi*Math.min(1,strike*1.2)):0,twoHand=gear&&!stab&&gear.shape!=='blade'
 let armA=gear?(p.arc??aim)+sa:aim
 let wallA=p.wallA??aim,legA=p.legA??aim
 // Torso: faces the aim, but leaning on a wall the back stays flat against it.
 let torsoA=aim+angDiff(wallA+clamp(angDiff(aim,wallA),-.95,.95)*.55,aim)*lean
 torsoA+=walk?Math.sin(ph)*.075*(1-k):0
 // A punch drives the right shoulder forward.
 // Throwing: the arm winds back, then whips forward at release.
 let th=p.throwing?clamp((time-p.throwing.at)/.3,0,1):0,rel=Math.max(0,1-(time-(p.throwAt??-9))/.2)
 torsoA+=jab*.42+sa*(twoHand?.5:.3)+thrust*.25-.4*th*(rel?0:1)+.3*rel
 jab=Math.max(jab,th>0?1:rel*.8)
 let skin='#c08a66',jacket='#45515a',jacketDk='#2b343b',pants='#3a3f46',ink='#0c1014'
 let bx=x-Math.cos(wallA)*2.5*lean,by=y-Math.sin(wallA)*2.5*lean
 oval(bx+3,by+5,15+2*k,13-1*k,'#01091389',legA)
 // Legs.
 rot(bx,by,legA,()=>{
  for(let s of [-1,1]){
   let bad=s>0,amp=walk?8.5*(1-.45*k)*(bad?1-.55*L:1):0
   let sw=Math.sin(ph)*s,lift=Math.max(0,Math.cos(ph)*s)*(walk?1:0)
   // Standing / walking pose.
   let hx=-1,hy=s*4.4,fx=sw*amp-(bad?2.5*L:0),fy=s*5.2,kx=(hx+fx)/2+1.2+lift*1.5,ky=s*5.6
   // Crouched pose: a low duck-walk. Knees alternate front and back with short,
   // quick steps and the feet stay planted behind them; standing still it is a kneel.
   let cs=Math.sin(ph*1.35)*s,cx=walk?6.5+4.5*cs:(s>0?10:3),cy=s*7.6,cfx=cx-7.5+(walk?1.5*Math.max(0,cs):0),cfy=s*8.8
   kx+=(cx-kx)*k;ky+=(cy-ky)*k;fx+=(cfx-fx)*k;fy+=(cfy-fy)*k
   stroke(hx,hy,kx,ky,6.4,ink);stroke(kx,ky,fx,fy,5.4,ink)
   stroke(hx,hy,kx,ky,5,pants);stroke(kx,ky,fx,fy,4.2,pants)
   if(k>.4)dot(kx,ky,2.6,'#2f343a')
   if(m.kit?.boots)bootArt(m.kit.boots,fx+1,s)
   else{let sz=1+lift*.12;oval(fx+1.8,fy,4.4*sz,2.7*sz,'#0b0d0f');oval(fx+2.2,fy-.3*s,3.4*sz,1.9*sz,'#2c2622');box(fx+3.5,fy-1,1.2,2,'#4a3f34')}
  }
  oval(-1,0,5.4,7.6,ink);oval(-1,0,4.6,6.8,'#30353b');box(-2.5,-7,2.2,14,'#3d3324');box(-2.2,-1.2,1.6,2.4,'#a69a7c')
 })
 // Torso, pack and slung gear. Peeking leans the whole upper body toward the corner.
 rot(bx+(p.peekX||0)*.3,by+(p.peekY||0)*.3,torsoA,()=>{
  if(L>0){c.rotate(Math.sin(ph)*.08*L*(walk?1:.3));c.translate(0,Math.max(0,Math.sin(ph))*1.4*L)}
  c.translate(3.5*k,0);c.scale(1-.16*k,1-.08*k)
  // Weight shifts from foot to foot: a small sway and twist in each crouched step.
  if(k>.05&&walk){let cp=Math.sin(ph*1.35);c.translate(0,cp*1.5*k);c.rotate(cp*.07*k);c.scale(1-.025*k*Math.abs(cp),1)}
  c.translate(walk?Math.sin(ph*2)*.5*(1-k):0,0)
  // Backpack with a rolled sleeping mat on top.
  box(-16,-8,10,16,ink);box(-15,-7,9,14,'#4a4a36');box(-15,-7,9,2,'#5d5c45');box(-13,-4,5,8,'#3d3d2c');box(-12,-3,3,1,'#80795c')
  box(-18,-8.5,4,17,ink);box(-17.5,-8,3,16,'#6b5a3f');for(let j=-6;j<8;j+=4)box(-17.5,j,3,1,'#4e4130')
  carriedArt(strike,walk?Math.sin(ph):0)
  // Jacket shoulders and hood.
  oval(-1,0,7.8,12.6,ink);oval(-1,0,6.9,11.8,jacket);oval(.5,0,4.4,9.6,'#51606b')
  oval(-5.5,0,3.2,6.4,jacketDk);for(let s of [-1,1])stroke(-5,s*3,-1,s*8,1.6,'#2f3940')
  box(-2,-9,1.6,18,'#00000022')
  if(m.kit?.vest)vestArt(m.kit.vest)
 })
 // Arms, weapon and head lean out round a corner when peeking.
 let pk=Math.hypot(p.peekX||0,p.peekY||0)>.5,ax=bx+(p.peekX||0)*.42,ay=by+(p.peekY||0)*.42
 rot(ax,ay,armA,()=>{
  let d=torsoA-armA,sh=s=>{let u=-1+2.5*k,v=s*10.6;return [u*Math.cos(d)-v*Math.sin(d),u*Math.sin(d)+v*Math.cos(d)]}
  let tool=strike<1&&p.swingTool
  let sw=time-(p.switched??-9),gun=p.gun,drop=0
  if(sw<.2){if(sw<.1&&p.swapFrom!=null&&p.ammo[p.swapFrom]!=null){gun=p.swapFrom;drop=sw/.1}else drop=1-(sw-.1)/.1}
  let side=sidearm(gun),l=gun===p.gun?heldLength():gunLength(gun),r=p.kick
  let gx=(side?7:5)-r-6*drop+1.5*k-4*jab,gy=2*drop+(p.low||0)*1.5-5*jab,ga=(p.re?-.68:r*(p.twist||0))+1.25*drop+(p.low||0)*.32-.9*jab
  let onGun=(u,v)=>[gx+u*Math.cos(ga)-v*Math.sin(ga),gy+u*Math.sin(ga)+v*Math.cos(ga)]
  let hands
  if(tool){let gx2=stab?8+13*thrust:9;hands=twoHand?{'1':[gx2,1.8],'-1':[gx2-3.5,-.4]}:{'1':[gx2,1.8],'-1':[3,-8]};meleeArt(p.swingTool.index,gx2+1+(gear.reach-32)/2,1.5,(gear.reach-32)/40)}
  else if(p.aimItem)hands={'1':[13,1.5],'-1':[7,-7]}
  else{
   let grip=onGun(side?2.5:3.5,1),sup=side?onGun(4.5,-.8):onGun(Math.min(l*.55,17),-.4)
   // Reload: the support hand goes to the magazine, down to the belt pouch and back.
   if(p.re>0){let u=clamp(1-p.re/reloadTime(gun),0,1),mag=onGun(side?3:6,3),belt=[1,9]
    let f=u<.3?u/.3:u<.65?1:1-(u-.65)/.35,from=u<.3?sup:mag,to=u<.3?mag:belt
    if(u>=.3&&u<.65){from=mag;to=belt;f=Math.min(1,(u-.3)/.12)}else if(u>=.65){from=sup;to=belt;f=1-(u-.65)/.35}
    sup=[from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f]}
   hands={'1':grip,'-1':sup}
   // Jab: the right fist snaps out and back while the left keeps the gun low.
   if(punch){hands['1']=[7+17*jab,4-3*jab];hands['-1']=onGun(side?2.5:3.5,1)}
   if(th>0){let e=th*th*(3-2*th);hands['1']=[grip[0]+(-8-grip[0])*e,grip[1]+(10-grip[1])*e];hands['-1']=onGun(side?2.5:3.5,1)}
   else if(rel>0){hands['1']=[8+12*rel,3-1*rel];hands['-1']=onGun(side?2.5:3.5,1)}
  }
  // Reaching out to open, take or search something.
  let act=time-(p.actAt??-9)
  if(act<.4){let e=Math.sin(pi*act/.4);hands['-1']=[hands['-1'][0]+(19-hands['-1'][0])*e,hands['-1'][1]+(-5-hands['-1'][1])*e]}
  for(let s of [-1,1]){
   let [sx,sy]=sh(s),[hx,hy]=hands[s],mx=(sx+hx)/2,my=(sy+hy)/2,len=Math.hypot(hx-sx,hy-sy)||1
   let bend=Math.max(0,11-len*.45)+2,ex=mx+(-(hy-sy)/len)*bend*-s,ey=my+((hx-sx)/len)*bend*-s
   if(Math.sign(ey)!==s)ey=Math.abs(ey)*s
   stroke(sx,sy,ex,ey,5.6,ink);stroke(ex,ey,hx,hy,4.7,ink)
   stroke(sx,sy,ex,ey,4.4,jacket);stroke(ex,ey,hx,hy,3.7,'#3f4a52');dot(ex,ey,2.1,'#3a454d')
  }
  if(!tool&&!p.aimItem)rot(gx,gy,ga,()=>heldGunArt(gun,l,['#ada794','#a4afa5','#ccaf85','#9db6c6'][gun%4]))
  if(p.aimItem)utilityIcon(p.item,14,0,1.15)
  if(th>0&&p.throwing)nadeArt(p.throwing.i,hands['1'][0],hands['1'][1],0,.85)
  for(let s of [-1,1]){let [hx,hy]=hands[s];if(m.kit?.gloves)gloveArt(m.kit.gloves,hx,hy,s);else{dot(hx,hy,2.9,ink);dot(hx,hy,2.3,skin);dot(hx-.6,hy-.5,1,'#d8a582')}}
 })
 // Head: turns with the aim, ducks forward when crouched.
 let headA=torsoA+clamp(angDiff(aim,torsoA),-1.25,1.25)
 rot(pk?ax:bx,pk?ay:by,headA,()=>{
  c.translate(1+4.5*k,0);c.scale(1-.06*k,1-.06*k)
  if(m.kit?.helmet){helmetArt(m.kit.helmet);return}
  oval(0,.4,6.8,6.2,ink);oval(-.4,0,6,5.5,'#3a2a20')
  for(let s of [-1,1])dot(.6,s*5.5,1.3,skin)
  oval(3.6,0,2.3,3.7,skin);dot(5.8,0,1,'#a8714f')
  for(let j=-3;j<=3;j+=1.5)stroke(-4,j,1.5,j*1.08,.7,'#2b1f17')
 })
 if(p.flare>0)rot(x+(p.peekX||0),y+(p.peekY||0),p.barrel,()=>{
  let l=heldLength()+6-p.kick,f=p.flare/.064
  let col=[3,9,12].includes(p.gun)?'#79eaff':[6,11].includes(p.gun)?'#d38bff':'#ffbd58'
  c.globalCompositeOperation='lighter'
  glow(l,0,67*f+12,col+'85');glow(l+6,0,24*f+3,col+'ba')
  poly([[l,0],[l+6,-7*f],[l+8,-2],[l+13+12*f,0],[l+7,2],[l+5,7*f]],'#fff4c7')
 })
}
