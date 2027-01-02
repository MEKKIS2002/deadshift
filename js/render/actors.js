const zSprCache={}
function zSpr(key,w,h,fn){
 if(zSprCache[key])return zSprCache[key]
 let p=pixSheet(w,h)
 fn(p)
 return zSprCache[key]=p.canvas()
}
function drawZSpr(cv,x,y,a){
 c.save()
 c.translate(x,y)
 if(a)c.rotate(a)
 c.imageSmoothingEnabled=false
 c.drawImage(cv,-cv.width/2,-cv.height/2)
 c.restore()
}
// Reuse the exact layered pose for a few frames in dense crowds. Facing,
// world movement and shadows stay at display rate. Hits and attacks bypass it.
const crowdFrames=new WeakMap()
// Three roamer skins share a bounded set of gait frames. Injuries and
// special actions continue through the individual actor renderer.
const roamerFrames=new Map()
function crowdPose(m,t,cycle){
 const shared=m.roamer&&!m.wounds&&!m.climb&&!m.trip
 const cache=shared?roamerFrames:crowdFrames
 const frame=t-m.strike<.15?'hit'+Math.floor((t-m.strike)*32):
  m.charging?'reach'+Math.floor(5*(m.charge||0)/(m.windup||attackWindup)):(Math.floor(cycle*8/pi)&15)
 const key=shared?design(m).artKey+':'+frame:m
 let tile=cache.get(key)
 if(!tile){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  // Westbridge's large roof and lighting textures compete with hundreds of
  // tiny render targets. Request CPU-backed pose composition so only the
  // completed 96px sprite needs to be sampled by the scene renderer.
  tile={g:canvas.getContext('2d',{willReadFrequently:mapName==='westbridge'}),until:0}
  cache.set(key,tile)
 }
 if(!tile.at||!shared&&(tile.trip!==m.trip||t>=tile.until||t<tile.at)){
  const g=tile.g,previous=ctx
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,96,96)
  g.translate(48,48);g.scale(1.5,1.5);g.rotate(-m.a);g.translate(-Math.round(m.x),-Math.round(m.y))
  try{ctx=g;actor(m,false,t,g)}finally{ctx=previous}
  tile.trip=m.trip;tile.at=t
  // Distant crowd limbs need fewer redraws. Keep nearby attacks, world
  // movement and individual sentries at display rate.
  const distant=z.length>=160&&!m.trip&&dist(m,p)>135*view()
  tile.until=t+(distant?.097:m.trip?.landed&&!m.trip.rising?.09:.052)+.013*Math.sin(design(m).phase)
 }
 rot(m.x,m.y,m.a,()=>c.drawImage(tile.g.canvas,-32,-32,64,64))
}
function actor(m,hero,t,c=screenInk){
 if(hero){
  // In cover the survivor sits in shadow: leaning on a wall, or crouched right up against
  // a wall, car or crate, he is drawn darker.
  let tight=(p.crouch||0)>.5&&[0,1,2,3,4,5,6,7].some(j=>blocked(m.x+Math.cos(j*pi/4)*24,m.y+Math.sin(j*pi/4)*24,0))
  m.shade=(m.shade||0)+((Math.max(p.lean>.4?1:0,tight?1:0))-(m.shade||0))*.12
  if(m.shade>.03&&'filter' in c){c.save();c.filter='brightness('+(1-.38*m.shade).toFixed(3)+')';drawHero(m,t);c.restore();return}
  return drawHero(m,t)
 }
 if(m.sleeping||m.woke!=null&&time-m.woke<standSeconds)return proneInfected(m)
 let a=hero?aimAngle():m.a
 let k=m.k||0,r=hero?null:design(m),q=hero?null:pose(m,t),scale=hero?1:q.scale
 let cycle=hero?m.stride:q.cycle
 let swing=hero&&!m.walking?0:Math.sin(cycle)
 let trip=!hero&&m.trip,down=trip?.down||0
 let chest=hero?'#9e632d':['#354950','#603630','#544136','#503736'][k],cloth=hero?'#d59843':r.shirt,skin=hero?'#c78a61':r.skin
 const offset=m.stagger||0
 let x=q.x,y=q.y+(m.lift||0)
 const brace=m.pushUntil>t&&!trip&&!m.climb&&!offset?Math.sin(t*8)*.28+.72:0
 const vault=m.climb&&!m.climb.tumble?Math.sin(pi*clamp(m.climb.t,0,1)):0
 const tumble=m.climb?.tumble?Math.sin(pi*m.climb.t):0
 if(c===screenInk){
  oval(x+3,y+5,(16+10*down)*scale,(14-3*down)*scale,'#01091389',down?a:0)
  if(z.length>=32&&!trip&&!m.rushAttack&&!(m.dazedUntil>t)&&(m.group||!restingGuard(m)&&(m.x-p.x)**2+(m.y-p.y)**2>3025&&!m.pounce&&!m.sleeping)&&(k<=1||k===3&&!m.wind&&!(m.flight>0))&&!m.lost&&!m.lift&&!m.climb&&
     !m.heavy&&!m.screamer&&!m.stalker&&!m.official&&!m.officer&&!m.security&&!m.helmeted&&!m.bomber&&!m.bankGuard&&!m.strain&&
     !(m.flash>0||offset||m.biting>time)&&(m.roamer&&!m.wounds||!m.charging&&!(t-m.strike<.15)))return crowdPose(m,t,cycle)
 }
 if(m.wind>0){c.strokeStyle='#ffaa55';c.lineWidth=1.5;c.beginPath();c.arc(x,y,18,0,pi*2*(1-m.wind/.46));c.stroke()}
 y-=m.lift||0
 // Plant the feet during a hit and let the upper body move with the impact.
 rot(offset?m.x:x,offset?m.y-(m.lift||0):y,hero?m.heading:trip?q.angle:a,()=>{
 if(k===2){
  for(let side of [-1,1]){
   if(m.clippedLeg&&!(m.lost&(side<0?4:8))){
    const art=infectedArt(r)
    joint(art.thigh,-5,side*4,-16,side*6);joint(art.calf,-16,side*6,-25,side*8)
    stamp(art.boot,-25,side*8,pi);continue
   }
   const end=m.clippedLeg?-12:-20,fy=side*6+swing*2
   stroke(-6,side*4,end,fy,6.4,'#141820');stroke(-6,side*4,end,fy,5,'#30313c')
   dot(end,fy,3.1,'#851a24');dot(end-.5,fy,1.1,'#d2c6b0')
  }
  return
 }
 c.scale(scale,scale)
 for(let s of [-1,1]){
 if(!hero){
 let art=infectedArt(r),g=gaits[r.gait],drag=s===r.lead?1-g[1]*1.85:1
 let stride=s*swing*9*(1-.4*(m.shamble||0))*g[0]*drag,foot=-6+stride,fy=s*(5+g[2]*8)
 if(brace){foot=-9+s*4;fy+=s*2}
 if(tumble)foot-=tumble*(10+s*4)
 if(m.limpSide===s){foot=-9+stride*.24;fy+=s*1.9}
 let knee=(foot-4)*.42+4*Math.max(0,s*Math.cos(cycle))
 let kneeY=fy,boot=.23*s
 if(vault){foot-=vault*(s===r.lead?5:10);knee+=vault*5;kneeY+=s*vault*4;boot+=s*vault*.6}
 else if(!trip&&m.k===0){boot+=s*.28*Math.max(0,-s*swing);kneeY+=s*Math.max(0,s*swing)*1.4}
 if(trip){
  let b=trip.limbs[s<0?0:1],w=trip.lean
  foot+=(b.x-foot)*w;fy+=(b.y-fy)*w
  knee+=(b.mx-knee)*w;kneeY+=(b.my-kneeY)*w
  boot+=w*Math.atan2(kneeY-fy,knee-foot)
 }





 joint(art.thigh,-2,3*s,knee,kneeY);joint(art.calf,knee,kneeY,foot,fy)
 stamp(art.boot,foot,fy,boot,.95)
 const leg=s<0?16:32
 if(m.wounds&leg)injury(c,m,leg,knee,kneeY)
 continue
 }
 let k=p.crouch||0,L=limp(),bad=s>0,stride=s*swing*9*(1-.45*k)*(bad?1-.55*L:1)-(bad?3*L:0)
 stroke(-4-2*k,s*4,stride-3-2*k,s*(6+2*k),7,'#1a232d')
 if(m.kit?.boots)bootArt(m.kit.boots,stride*1.3+2,s);else{ oval(stride,s*6,6,3.7,'#0d151e');oval(stride+1,s*6,4,2.6,'#38414a')}
 }
 })
 let strike=hero&&p.swing!=null?clamp((time-p.swing)/.30,0,1):1
 rot(x,y,hero?(strike<1?p.arc+Math.sin((strike-.33)*pi*1.8)*1.12*(1-strike):a+swing*.018):q.angle,()=>{
 if(strike<1)c.translate(11*Math.sin(pi*strike),0)
 c.scale(scale,scale*(m.stalker?.76:k===2?.79:1))
if(hero&&limp()>0){let L=limp();c.rotate(Math.sin(p.stride||0)*.09*L*(p.walking?1:.3));c.translate(0,Math.max(0,Math.sin(p.stride||0))*1.6*L)}
if(hero&&p.crouch>.01){let k=p.crouch;c.scale(1-.2*k,1-.13*k);c.translate(-3.5*k,0);c.rotate(.04*k+Math.sin(p.stride*.5)*.03*k*(p.walking?1:0))}
 let feeding=m.feast&&m.biting>time
 let bob=hero?Math.sin(cycle*2)*.8:feeding?3+Math.sin(t*9)*1.6:q.bob
 if(!hero&&m.flash>0)c.filter='brightness(1.9)'
 c.translate(bob+brace*3+tumble*5,0)
 if(tumble)c.rotate(tumble*.48*r.lead)
 if(!hero){
 let art=infectedArt(r)
 let pull=m.charging?(m.charge||0)/(m.windup||attackWindup):0,snap=Math.max(0,1-(t-(m.strike??-5))/.115)
 if(m.rushAttack){
  const wind=t-m.rushAttack.at
  pull=wind<.32?wind/.32:0;snap=wind>=.32?1:0
  c.translate(-4*pull+3*snap,0)
 }
 if(m.dazedUntil>t&&!trip)c.rotate(.25*Math.sin(t*15+r.phase))
 let loose=(trip?0:m.shamble||0)*(m.charging?0:1),scan=Math.sin(t*1.75+r.phase)+.32*Math.sin(t*3.5+r.phase)
 const idle=!m.group&&restingGuard(m)
 // Only stationary sentries get these small, independent movements.
 const sway=idle?Math.sin(t*(1.23+r.pace*.35)+r.phase):0
 const twitch=idle?Math.max(0,Math.sin(t*.94+r.phase)*8-7)*Math.sin(t*13+r.phase):0
 if(idle){
  c.translate(sway*.8,sway*r.lead)
  c.rotate(.085*sway+.055*twitch)
 }
 // Transfer weight onto the planted foot and dip over the windowsill.
 if(vault){c.translate(vault*4,0);c.rotate(r.lead*vault*.35)}
 else if(!trip&&!idle&&!feeding&&!brace&&k===0&&!m.heavy){
  const shift=m.limpSide?m.limpSide*Math.max(0,-swing*m.limpSide)*2:swing
  c.translate(-Math.abs(shift)*.75,shift*1.1);c.rotate(shift*.078)
 }
 c.rotate(loose*(.14*scan+.08*Math.sin(cycle)))
 c.translate(-2.3*pull+2.7*snap,0);c.rotate((pull*.19-snap*.14)*r.lead)
 if(m.heavy){c.translate(-3*m.braced+(m.stunned>time?2:0),0);c.rotate(m.stunned>time?.12*Math.sin(time*6):.18*m.braced)}
 if(m.screamer){if(m.inhaleUntil){c.translate(-4,0);c.rotate(.06*Math.sin(t*29))}else if(m.screaming>time){c.translate(-3,0);c.rotate(.04*Math.sin(t*37))}else if(!m.screamed){c.translate(2,0);c.rotate(.06*Math.sin(t*11)*Math.max(0,Math.sin(t*1.7)))}}
 c.save();c.scale(.84+.28*down,1.22*r.build);stamp(art.torso,-3,0,0);c.restore()

 if(m.roamer){
  oval(-5,0,7,9,skin,0,c);box(-9,-6,6,11,'#56443e')
  for(let y=-5;y<=4;y+=3){box(-9,y,5,1,'#cbc4a4');box(-5,y+1,2,1,'#908977')}
  box(-7,6,3,2,'#5d3935')
 }
 if(m.official){box(-3,-2,11,4,'#e9e6dc');box(-2,-1,10,2,'#a01c27');box(7,-1.5,2,3,'#a01c27');box(-7,3,5,4,'#e8dfb8');box(-6,4,3,1,'#4a6a9a');for(let s of [-1,1])box(-6,s*6-1,8,2,'#0f1520')}
 if(m.bankGuard){box(-8,-7,12,14,'#1c2028');box(-2,3,3,3,'#d9b44a')}
if(m.officer){box(-12,-10,15,20,'#0b1521');box(-11,-8,12,16,'#354454');for(let i=-7;i<8;i+=5){box(-10,i,5,4,'#101e29');box(-10,i,5,1,'#667783')}box(-4,-8,3,16,'#151e29');box(-4,4,3,3,'#f6cc65')}
if(m.security){box(-12,-10,14,20,'#17293c');box(-10,-9,10,18,'#c8d638');for(let i of [-7,-1,5])box(-10,i,10,2,'#eef6a4');box(-3,-8,3,16,'#152536');box(-3,4,3,3,'#b6c8d6')}
 if(m.bomber){
  // Tactical suicide-vest harness with C4 pack & strapped dynamite bundles front & back + blinking red LEDs
  box(-11,-9,16,18,'#2c3328');box(-7,-9,3,18,'#13171d');box(1,-9,2,18,'#13171d')
  for(let s of [-1,1])box(-11,s*6-1,16,2,'#15191f')
  // Front chest C4 brick (left) + 3 bundled crimson dynamite sticks (right)
  box(2,-7,5,6,'#5b6642');box(3,-6,3,1,'#181c14');box(3,-3,3,1,'#181c14')
  for(let dy of [1,3,5]){box(2,dy,5,1.6,'#b32e26');box(6,dy,1.5,1.6,'#d8ab4c')}
  box(3,1,1.5,6,'#161a1e')
  // Back spine C4 pack + 3 strapped red dynamite sticks
  box(-12,-6,4,6,'#4d5739');box(-11,-5,2,4,'#181c14')
  for(let dy of [0,2.5,5]){box(-12,dy,4.5,1.6,'#a32820');box(-8.5,dy,1.3,1.6,'#d8ab4c')}
  box(-10,0,1.4,6.6,'#161a1e')
  // Blinking red LED detonators (slow beacon pulse normally, frantic rapid strobe when priming)
  let blink=Math.sin(t*(m.priming>0?34:8)+r.phase)>0
  dot(4.5,-.5,1.6,blink?'#ff261e':'#420d0c')
  dot(-9.5,-.5,1.6,blink?'#ff261e':'#420d0c')
  if(blink){
   dot(4.5,-.5,.9,'#ffd4ce');dot(-9.5,-.5,.9,'#ffd4ce')
   glow(0,0,m.priming>0?44:24,m.priming>0?'#ff241872':'#ff241838')
  }
 }
 for(let s of [-1,1]){
 if(m.lost&(s<0?1:2)){
  oval(0,s*9,3.5,3,'#40101b');injury(c,m,s<0?1:2,0,s*9)
  box(-1,s*10,2,1,'#d1b89c');continue
 }
 let g=gaits[r.gait],drag=s===r.lead?g[3]:0,swat=clamp(1-(dist(p,m)-22)/28,0,1)
 let elbow=6+s*swing*2-drag*.64,reach=13+Math.sin(cycle+s*1.6)*4+(k===2?6+swing*s*5:k===3&&m.flight>0?9:0)-drag+swat*(5+drag)
 if(m.pounce){
 let q=m.pounce,u=clamp(q.t/q.delay,0,1)
 if(q.kind==='hook'&&s===q.side){reach+=q.t<q.delay?-10*u:11;elbow-=5}
 if(q.kind==='rush'){elbow-=9;reach-=7}
 if(q.kind==='leap')reach+=q.t<q.delay?-7*u:8
 }
 let hy=s*(g[5]+Math.sin(cycle*.5)*2+drag*.58-swat*2)
 if(m.heavy){reach=11+3*s*swing+6*m.braced;elbow=3+4*m.braced;hy=s*(10-4*m.braced);if(m.stunned>time)reach=-2}
 if(k===1&&!swat){elbow=1+s*swing*6;reach=elbow+7;hy+=s*2}
  if(loose&&k!==2){
   elbow+=loose*(-5+2*s*swing);reach+=loose*(3+s*swing*4-reach);hy+=loose*(s*(13+Math.cos(cycle)*2)-hy)
  }
 let elbowY=s*12,hand=-s*.42
 if(idle){
  const hang=Math.sin(t*1.7+r.phase+s*1.3)
  elbow=1+hang*1.8;elbowY=s*(12+hang)
  reach=(s===r.lead?9:4)+hang*3+twitch*2;hy=s*(14-hang*2)
  hand+=s*(.36*hang+twitch*.5)
 }
 if(m.rushAttack||p.grabber===m){
  const extend=m.rushAttack&&t-m.rushAttack.at<.32?0:1
  elbow=extend?9:-4;elbowY=s*(extend?8:14)
  reach=extend?19:5;hy=s*(extend?5:15)
 }
 if(m.dazedUntil>t&&!trip){elbow=-2;reach=6;hy=s*4}
 if(feeding){
  const tug=Math.max(0,Math.sin(t*9+r.phase+s))
  elbow=4-tug*3;elbowY=s*(12+tug);reach=13-tug*5;hy=s*(6-tug*2);hand=-s*(.8+tug*.3)
 }
 if(vault){
  reach+=(11-21*m.climb.t-reach)*vault;hy+=(s*11-hy)*vault
  elbow-=vault*5;elbowY+=s*vault*3;hand+=s*vault*.6
 }
 if(m.blind&&!trip&&k!==2){reach=15+s*3*swing;hy=s*(12+3*Math.sin(t*4));elbowY=s*14}
 if(m.screamer&&!trip){
  if(m.inhaleUntil){elbow=-5;elbowY=s*16;reach=3;hy=s*6}
  else if(m.screaming>time){elbow=1;elbowY=s*15;reach=-4;hy=s*18+Math.sin(t*40)*1.2}
  else if(!m.screamed){elbow=7;elbowY=s*11;reach=5+.5*Math.sin(t*9+s);hy=s*3.4}
 }
 if(m.clippedLeg&&!swat){
  const pull=s*Math.sin(cycle),plant=s*Math.cos(cycle)
  elbow=1+5*pull;elbowY=s*(13+3*plant)
  reach=10+8*pull;hy=s*(9+3*plant);hand=s*(plant*.55-.3)
 }
 if(brace){reach=13+brace*3;elbow=4+brace*3;hy=s*8;elbowY=s*13}
 if(tumble){reach+=tumble*6;hy+=s*tumble*7}
 if(offset&&m.hitSide*s>0){reach-=offset*40;hy+=s*offset*24}
 if(trip){
  let b=trip.limbs[s<0?2:3],w=trip.lean
  elbow+=(b.mx-elbow)*w;elbowY+=(b.my-elbowY)*w
  reach+=(b.x-reach)*w;hy+=(b.y-hy)*w
  hand+=w*Math.atan2(hy-elbowY,reach-elbow)
 }





 const injured=m.wounded|m.lost,arm=s<0?1:2
 const weak=(injured&arm)&&!(injured&(3-arm))
 if(weak&&!trip){elbow-=5;reach=reach*.3-4;hy=s*13;hand+=s*.55}
 let swingSide=!weak&&(s===r.lead||(injured&(3-arm)))
 if(swingSide&&!m.rushAttack){elbow+=snap*5-9*pull;reach+=snap*7-pull*14;hy+=s*(pull*7-snap*4)}
 if(!m.rushAttack&&!trip&&!feeding&&!m.heavy&&(snap||pull||t-m.strike<.29)){
  const follow=Math.max(0,1-Math.abs(t-m.strike-.122)/.16)||0
  if(swingSide){hy-=s*follow*8;hand-=s*follow*.82;reach-=follow*4}
  else{reach-=snap*7;hy+=s*(snap*4-pull*3)}
 }
 joint(art.sleeve,-2,s*9,elbow,elbowY);joint(art.forearm,elbow,elbowY,reach,hy)
 stamp(art.hand,reach,hy,hand)
 if(m.wounds&arm)injury(c,m,arm,elbow,elbowY)
if(m.helmeted){oval(-1,s*10,6,4,'#111922');stroke(-4,s*12,2,s*12,2,'#6e8393');stroke(elbow,elbowY,reach,hy,5,'#17202e')}
 if(m.heavy){
 oval(elbow,s*12,4.1,3.6,'#302f31');oval(elbow,s*12-.6,3.5,2.8,'#856d54')
 stroke(elbow,s*12,reach,hy,5,'#332923');stroke(elbow,s*12-1,reach,hy-1,2,'#967c5c')
 oval(reach,hy,3.8,3.1,'#554138');stroke(reach-2,hy-1,reach+2,hy-1,1,'#bfb084')
 }
 if(k===3)stroke(-5,s*8,1,s*10,1.6,'#bf8748')
 }
 if(m.heavy){
 for(let s of [-1,1]){
 poly([[-10,s*3],[-6,s*12],[0,s*14],[5,s*8],[2,s*4]],'#292630','#151820',1)
 poly([[-9,s*4],[-6,s*11],[0,s*12],[3,s*7]],'#b35325')
 stroke(-6,s*6,1,s*10,2,'#e7c772')
 for(let j=0;j<3;j++)stroke(-5+j*2,s*10,-4+j*2,s*12,1,'#442d22')
 oval(-1,s*12,3,2,'#393d46');dot(-2,s*12,.8,'#ada695')
 }
 oval(-8,0,4,6,'#4b2528')
 for(let j=0;j<3;j++)stroke(-10,-3+j*3,-6,-2+j*3,1.1,'#cc8c77')
 }
 if(art.gear)stamp(art.gear,0,0)
 if(m.wounds&4)injury(c,m,4,-7,(m.chestSide||1)*5)
 if(down)c.translate(8*down,0)
 stamp(art.live,1,idle?sway*.7:0,(idle?.47*scan+.31*twitch:0)+.13*Math.sin(cycle*.61)+.08*r.lead+loose*.56*scan+(trip?trip.side*(down*.46+trip.rebound*.35):0))
if(m.helmeted){oval(0,0,8,8,'#101824');oval(-1,0,6.2,7,'#3d4c5f');box(2,-7,5,14,'#0a121b');box(4,-6,3,12,'#669ab1');box(6,-5,1,7,'#cbf0f5')}
 if(m.wounds&8)injury(c,m,8,2,-3)
 if(m.riot)riotArt(m)
 if(m.official){oval(-2,0,5.5,5,'#8d8a82');stroke(3,-3.4,3,3.4,1,'#0c0f12');dot(3.6,-2.6,1.5,'#a9c9d6');dot(3.6,2.6,1.5,'#a9c9d6')}
 if(m.screamer){
  let open=m.screaming>time
  // Long, wet, stringy hair hanging forward over the face.
  for(let j=-4;j<=4;j++)stroke(-5,j*1.1,(open?-2:4)+Math.abs(j)*.5,j*1.7+Math.sin(t*2.6+j)*.6,1.2,j%2?'#0b090d':'#1a1519')
  for(const side of [-1,1]){
   stroke(-6,side*5,-11,side*(7+Math.sin(7*t)),2,'#302027')
   stroke(-4,side*6,-9,side*8,1,'#967371')
   box(1,side*4-1,2,2,open?'#ffcca0':'#cf9d89')
  }
  if(open||m.inhaleUntil){
   const jaw=open?5+.6*Math.sin(32*t):2
   oval(5,0,jaw+1,4.6,'#762935')
   oval(5,0,jaw,3.5,'#190e18')
   if(open){
    box(7,-2,2,4,'#ad4145')
    for(let i=-2;i<=2;i+=2)box(1,i,2,1,'#e6ceac')
    for(let j=0;j<8;j++){
     const u=(t*2.4+j*.37)%1
     box(9+u*19,(j-3.5)*u*3,2,1,'#c27368')
    }
   }
  }
  else if(!m.screamed)for(let s of [-1,1]){stamp(art.hand,5,s*3.2+.4*Math.sin(t*9+s),-s*.5);stroke(2,s*4,6,s*2,1,'#e4e2d8')}
 }
 if(down)c.translate(-8*down,0)
 if(m.heavy){
 oval(-1,-.5,5,5.1,'#332c22');oval(-1,-1,4.7,4.2,'#c4712d')
 stroke(-4,-2,1,-2,1.3,'#f0b34f');stroke(2,-5,3,3,1.5,'#593b26')
 stroke(-3,2,1,-1,1,'#552f22')
 if(m.braced>0)for(let s of [-1,1])dot(5,2*s,1,'#ffe386')
 }

 if(m.stalker){
  let sr=zSpr('stalkerRibs',12,16,p=>{
   for(let j=0;j<4;j++){
    p.rect(2+j*2,1,2,4,'#b4aca6')
    p.rect(2+j*2,11,2,4,'#b4aca6')
   }
  })
  let sc=zSpr('stalkerClaw',9,6,p=>{
   for(let j=0;j<3;j++)p.rect(1,j*2,6-j,1,'#bcb4a3')
  })
  let sh=zSpr('stalkerHead',14,14,p=>{
   p.box(1,1,12,12,'#999f99','#6d746e','#1e2024')
   p.rect(7,2,5,10,'#251925')
   p.rect(2,3,4,2,'#70202c')
   p.set(9,4,'#d84852');p.set(9,9,'#d84852')
  })
  drawZSpr(sr,-4,0,0)
  for(let s of [-1,1]){
   if(!(m.lost&(s<0?1:2))){
    let rx=12+Math.sin(cycle+s*1.6)*4
    drawZSpr(sc,rx+2,s*9.5,s*-.2)
   }
  }
  drawZSpr(sh,1,0,0)
 }
 return
 }
 oval(-2,0,10.5,14,'#0c141d')
 oval(-2,-.6,9.6,13,chest)
 oval(-4,0,6.5,10,cloth)
 for(let s of [-1,1]){
 if(!hero&&(m.lost&(s<0?1:2))){oval(-1,s*10,5,3.5,'#531421');oval(1,s*10,2.5,1.7,'#b3463b');continue}
 let reach=hero?(s===1?9:16)-m.kick:13+Math.sin(cycle+s*1.6)*4+(dist(p,m)<36?4:0)
 if(k===2)reach+=6+swing*s*5;if(k===3&&m.flight>0)reach+=9;
 let elbow=hero?6:8+s*swing*2,handY=hero?s*1.8:s*(8+Math.sin(cycle*.5)*2)
 stroke(-1,s*10,elbow,s*12,8,'#111c21')
 stroke(elbow,s*12,reach,handY,6,'#171c1c')
 stroke(-1,s*10,elbow,s*12,6,cloth)
 stroke(elbow,s*12,reach,handY,4.3,hero?'#525249':skin)
 oval(-1,s*10,5,4,cloth)
 oval(-1,s*10-1,3.6,2,hero?'#edb868':'#a39b7944')
 if(hero){dot(reach,handY,3.6,'#1a2427');box(-3,s*10-2,4,3,'#554333')}
 else{
 dot(reach,handY,3,'#916451')
 for(let n=-1;n<2;n++)stroke(reach,handY+n,reach+3+Math.cos(n),handY+n*1.6,1.2,'#b28667')
 oval(1,s*9,2,1.6,'#591723')
 }
 }
 if(hero){
 box(-13,-8,8,17,'#151e21');box(-12,-7,6,15,'#515340')
 box(-11,-6,4,2,'#939060');box(-11,2,4,3,'#737455')
 for(let s of [-1,1])stroke(-8,s*7,2,s*7,2.4,'#303431')
 if(m.kit?.vest)vestArt(m.kit.vest)
 carriedArt(strike,swing)
 if(strike<1&&p.swingTool){let gear=meleeGear[p.swingTool.index];meleeArt(p.swingTool.index,10+(gear.reach-32)/2,0,(gear.reach-32)/40)}
 else if(p.aimItem)utilityIcon(p.item,14,0,1.15);else{
 // 200 ms weapon swap: the old gun drops away, then the new one comes up.
 let sw=time-(p.switched??-9),gun=p.gun,drop=0
 if(sw<.2){if(sw<.1&&p.swapFrom!=null&&p.ammo[p.swapFrom]!=null){gun=p.swapFrom;drop=sw/.1}else drop=1-(sw-.1)/.1}
 let l=gun===p.gun?heldLength():gunLength(gun),r=p.kick,long=!sidearm(gun),trim=['#ada794','#a4afa5','#ccaf85','#9db6c6'][gun%4]
 rot(6-r-6*drop,2*drop,(p.re?-.68:r*(p.twist||0))+1.25*drop,()=>heldGunArt(gun,l,trim))















 }
 if(m.kit?.gloves)for(let s of [-1,1])gloveArt(m.kit.gloves,(s===1?10:16)-m.kick,s*4.4,s)
 }else{
 clothes(m,r);oval(-6,3,4,5,'#471d26')
 stroke(-7,-7,-4,-3,2,'#9f3032')
 box(-8,-2,3,2,'#774345')
 }
 oval(1,1,8.4,7.4,'#10191f')
 oval(2,-.6,7.3,6.3,skin)
 dot(8,0,1.9,skin)
 if(hero){
 if(m.kit?.helmet)helmetArt(m.kit.helmet);else{
 oval(-1,-.5,7.6,6.8,'#56432b');oval(-1,-1,6.8,6.2,'#ad742e')
 oval(-2,-2,5.8,4.8,'#e1a349')
 stroke(-6,1,3,1,1.5,'#f1c36d');stroke(5,-5,5,5,2.5,'#28323a')
 stroke(6,-4,6,3,1.1,'#85c6d1')
 dot(1,6,2.3,'#303437')
 }
 }else{
 oval(-1,0,5.6,6,r.hat===0?skin:r.hair)
 if(r.hat===1)oval(-6,0,5,6,r.hair)
 if(r.hat===2){oval(-1,0,6,7,cloth);box(1,-5,4,10,chest)}
 if(r.hat===3)stroke(-4,-5,2,-5,2,'#a5a29a')
 if(r.hat===4)oval(-4,0,3,6,'#4a1621')
 oval(1,-2,4.6,4.5,skin);oval(-2,-1,3,4,'#682a29')
 oval(5,0,1.6,5,'#3b322d')
 for(let s of [-1,1]){glow(6,s*2.8,7,'#ff381f9a');dot(6,s*2.8,1.25,'#ff8262')}
 box(8,-1,2,3,'#731e25')
 }
 })
 if(hero)drawMuzzleFlash(x,y)
}
