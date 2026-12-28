// Five independently targeted staves. Aggregate HP stays authoritative for
// explosions, maintenance perks, companions and dismantling.
function siegeTier(g){return g.reinforced?(g.plated?3:2):1}
function siegeReady(g){return g.h>=gateMax(g)&&siegeTier(g)===3}
function siegeLabel(g){
 if(!g.h)return 'Timber'
 if(g.h<gateMax(g))return g.underAttack>time?'Patch':'Repair'
 return g.reinforced?'Steel':'Scrap'
}
function siegeAction(g){
 if(needsSpace(g)||siegeReady(g))return
 const cost=price(g),max=gateMax(g),upgrade=g.h>=max
 if(p.cash<cost)return say('Need $ '+cost)
 if((!g.h||upgrade)&&!exert('build'))return
 if(!g.h){
  g.grabDue=0
  g.paid=cost;g.plated=g.reinforced=false;g.reach=null;g.underAttack=0
 }else if(upgrade){
  g.plated=!!g.reinforced;g.reinforced=true
 }
 p.cash-=cost
 g.h=g.underAttack>time&&!upgrade?Math.min(max,g.h+max*.25):gateMax(g)
 if(g.h===gateMax(g)){g.boards=null;g.reach=null}
 lampRevision++
 burst(g.x,g.y,g.reinforced?'#a9bdc2':'#cca77a',9)
 playFX(g.reinforced?'metal_thud1':'wood_destroy2',.32,g,1.32)
 if(upgrade)playFX('metal_scrape1',.16,g,1.17,.08)
}
function siegeBoards(g){
 const ratio=clamp(g.h/gateMax(g),0,1)
 let b=g.boards
 if(!b)b=g.boards={hp:[1,1,1,1,1],ratio:1,mask:0}
 if(Math.abs(b.ratio-ratio)<1e-8)return b
 let delta=(ratio-b.ratio)*5
 // Synchronize repairs and indirect damage.
 for(const i of [2,1,3,0,4]){
  if(delta>0&&b.hp[i]>=1)continue
  const change=clamp(delta,-b.hp[i],1-b.hp[i])
  b.hp[i]+=change;delta-=change
 }
 b.ratio=ratio;b.mask=0
 for(let i=0;i<5;i++)if(b.hp[i]<1e-7)b.mask|=1<<i
 return b
}
function siegeTimber(g,stage){
 const b=siegeBoards(g),key=gateState(g)
 if(g.timber?.key===key)return g.timber
 const solid=[],edges=[],gap=[0,2.6,1.8,1][siegeTier(g)]
 for(let i=0;i<5;i++){
  if(b.mask&(1<<i))continue
  const x=(i-2)*19.2,w=9.6-gap
  solid.push([x-w,x+w]);edges.push([x-w,1],[x+w,-1])
 }
 return g.timber={key,solid,edges,d:stage/20}
}
function siegeHit(g,m,side,along,damage){
 const b=siegeBoards(g),span=g.span||48,u=along*48/span
 const old=b.mask,max=gateMax(g)
 // Only check furniture at the struck face on an actual blow.
 const back=gateStep(g,-Math.sign(side)*22,along)
 let braced=false
 for(const q of movers){
  if(!q.breakable||q.small||q.broken||Math.abs(q.x-back.x)>95||Math.abs(q.y-back.y)>95)continue
  if(gateLocal(g,q.x,q.y)[0]*side>=0||!containsBody(frameOf(q),back.x,back.y,6))continue
  damageBox(q,damage*.28,back.x,back.y)
  damage*=.45;braced=true;break
 }
 let remaining=damage*5/max
 while(remaining>1e-7){
  let best=-1,d=Infinity
  for(let i=0;i<5;i++){
   const r=Math.abs(u-(i-2)*19.2)
   if(b.hp[i]>0&&r<d){best=i;d=r}
  }
  if(best<0)break
  const hit=Math.min(remaining,b.hp[best])
  b.hp[best]-=hit;remaining-=hit
  if(b.hp[best]<1e-7)b.mask|=1<<best
 }
 g.h=Math.max(0,g.h-damage);b.ratio=g.h/max
 g.underAttack=time+1.25
 if(old!==b.mask)playFX(g.reinforced?'metal_scrape1':'wood_destroy2',.49,g,.89+rnd(.19))
 if(!g.h||braced||g.grabDue>time||!b.mask||dist(g,p)>span+32)return
 const [depth,lateral]=gateLocal(g,p.x,p.y)
 if(depth*side>=0||Math.abs(depth)>26)return
 for(let i=0;i<5;i++){
  const at=(i-2)*19.2*span/48
  if(!(b.mask&(1<<i))||Math.abs(at-along)>16||Math.abs(at-lateral)>13)continue
  if(!line(gateStep(g,-Math.sign(side)*3,at),p,0))continue
  g.reach={m,i,side:Math.sign(side),start:time}
  g.grabDue=time+1.6
  p.siegeGrip=g
  playFX('cloth',.44,g,.8)
  break
 }
}
function siegePace(){
 const grip=p.siegeGrip?.h&&p.siegeGrip.reach
 return grip&&grip.m.h>0&&time-grip.start<.52?.35:1
}
function siegeArt(g){
 const b=siegeBoards(g),tier=siegeTier(g)
 const colors=['#896044','#a27a53','#78543b','#986945','#855a3c']
 for(const y of [-7,6]){
  box(-48,y,96,3,'#171516')
  box(-47,y,94,1,tier>1?'#87959a':'#997453')
 }
 for(let i=0;i<5;i++){
  const x=Math.round((i-2)*19.2),hp=b.hp[i]
  if(hp<1e-7){
   for(let j=0;j<5;j++){
    const h=2+(i*7+j*3)%5
    box(x-7+j*3,-8,3,h,'#64422e');box(x-7+j*3,-9+h,2,1,'#dca973')
   }
   continue
  }
  const w=[0,14,16,17][tier],l=x-(w>>1)
  const bend=g.flexUntil>time?Math.sin((g.flexUntil-time)*pi/.27)*g.flexSide:0
  c.save();c.translate(0,Math.round((i%3)-1+bend*(3-Math.abs(i))))
  box(l-1,-9,w+2,20,'#171519')
  box(l,-8,w,17,colors[i])
  box(l,-8,w,1,'#d2a476');box(l,6,w,3,'#493023')
  for(let j=0;j<6;j++)box(l+1+(i*3+j*7)%(w-3),-7+j*2,1+j%3,3,j%2?'#50342499':'#f1ba7350')
  if(tier===3){
   box(l,-8,w,16,'#424e54');box(l,-7,w-2,12,'#667880')
   box(l,-8,w,1,'#b9ccca');box(l+2,-6,2,11,'#85939a')
   box(l+5,-4,7,1,'#4c5c64');box(l+8,-3,3,1,'#94a3a3')
  }
  if(tier>1)for(const y of [-6,3]){
   box(l,y,w,4,'#283139');box(l,y,w,1,'#a6b1ae')
   box(l,y+1,w,1,'#586567');box(l+2,y+2,3,1,'#915f3f')
  }
  if(tier===1){
   for(let j=0;j<4;j++)box(l+1+j*3,-9-(i+j)%2,3,2,colors[i])
   box(l+3,-3,3,2,'#563624');box(l+4,-2,1,3,'#67442a')
  }
  for(const y of [-5,4]){
   box(x-1,y,2,2,'#25242a');box(x-1,y,1,1,'#b9b5a3')
  }
  for(let j=0;j<Math.floor((1-hp)*12);j++){
   const a=l+3+((j>>1)%2)*2
   box(a,j-6,4,2,'#201d20');box(a+4,j-6,1,1,tier===3?'#abbaaf':'#e4b580')
  }
  c.restore()
 }
 // Continuous tension straps tie the surviving planks to both jambs.
 for(const sign of [-1,1]){
  const metal=tier>1
  rot(sign*22,0,-sign*.19,()=>{
   box(-25,-2,50,5,'#171719')
   box(-24,-2,48,3,metal?'#69787c':'#735037')
   box(-24,-2,48,1,metal?'#a7b8b8':'#b38a60')
   for(let j=-21;j<24;j+=10){
    box(j,-1,2,2,'#272224');box(j,-1,1,1,'#c5b99b')
   }
  })
 }
 const r=g.reach
 if(!r||r.m.h<=0||time-r.start>.52||!(b.mask&(1<<r.i)))return
 const y=Math.round(25*Math.sin((time-r.start)*pi/.52))
 c.save();c.translate((r.i-2)*19.2,0);c.scale(1,g.v&&!g.angled?r.side:-r.side)
 box(-5,-6,10,y+8,'#191b1c');box(-4,-5,8,y+6,'#656858')
 box(-3,y-8,6,9,'#97947a');box(-4,y-5,3,4,'#703d33')
 for(let j=0;j<4;j++)box(-4+j*2,y,1,3+j%3,'#b1aa8b')
 c.restore()
}

// Place a few low cabinets beside entrances, never in the walking lane.
// They live in movers so resetMotors removes both the body and its mask.
function stageCabinets(){
 let count=0
 for(const g of doors){
  if(g.auto||g.cell||g.steel||g.angled||g.noBarricade||g.window)continue
  for(const side of [-1,1]){
   const pos=gateStep(g,side*65,58)
   if(!inside(pos.x,pos.y))continue
   const q={...pos,ox:pos.x,oy:pos.y,w:50,h:22,rx:25,ry:11,turn0:g.v?pi/2:0,
    kind:'crates',cabinet:true,name:'Cabinet',looted:true,dx:0,dy:0,vx:0,vy:0,grind:0}
   bodyInit(q)
   q.hp=q.maxHp=115;q.mass=.85;q.inertia=q.mass*(625+121)/3
   if(!bodyPixels(frameOf(q),30,solids,0)||dist(q,p)<80)continue
   if(doors.some(d=>d!==g&&dist(q,d)<95)||movers.some(t=>dist(q,t)<165)||
      stations.some(t=>dist(q,t)<80)||vents.some(t=>dist(q,t)<72)||floorGuns.some(t=>dist(q,t)<54))continue
   movers.push(q);carMask(q,true);changedBodies.add(q)
   if(++count>=10)return
   break
  }
 }
}
function drawCabinets(){
 for(const q of movers){
  if(!q.cabinet||q.broken||Math.abs(q.x-p.x)>600*view()+40||Math.abs(q.y-p.y)>360*view()+40)continue
  rot(q.x,q.y,q.turn,()=>{
   const sprite=propSprite('siege-desk',50,22,S=>{
    S.box(1,1,50,22,'#624733',1,{light:.32,dark:-.42,line:-.75})
    S.box(2,2,48,13,'#94694a',0,{light:.23,dark:-.28,line:-.6})
    for(let i=0;i<17;i++)S.rect(4+i*17%35,3+i*7%10,3+i%9,1,i%2?'#765338':'#a67952')
    for(const x of [3,26]){
     S.rect(x,16,22,5,'#382d25');S.rect(x+1,16,20,4,'#785439')
     S.rect(x+7,17,8,2,'#272629');S.rect(x+8,17,6,1,'#baa990')
    }
    S.rect(2,2,3,3,'#484646');S.rect(47,2,3,3,'#484646')
    S.rect(9,5,3,2,'#58412e');S.rect(34,10,6,1,'#c3966c')
   })
   stampSprite(sprite,-26,-12)
   if(q.hp<75)for(let i=0;i<(q.hp<36?12:6);i++)box(6+(i>>1),-10+i,2,2,'#32251f')
  })
 }
}
