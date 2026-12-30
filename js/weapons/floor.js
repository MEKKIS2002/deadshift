function dropSpot(){
 const occupied=[...floorGuns,...drops,...stations,...doors,...loot,...caches].filter(item=>!item.used&&Math.abs(item.x-p.x)<78&&Math.abs(item.y-p.y)<78)
 let aim=aimAngle(),best={x:p.x,y:p.y},score=-1
 for(let radius of [36,26,16])for(let j=0;j<16;j++){
 let angle=aim+(j+3)*pi/8,q={x:p.x+Math.cos(angle)*radius,y:p.y+Math.sin(angle)*radius}
 if(blocked(q.x,q.y,10)||!line(p,q)||!clearRoute(p,q)||!clearSight(q))continue
 let room=40
 for(let item of occupied)room=Math.min(room,dist(q,item))
 let value=room+radius*.25+(lit(q)?8:0)
 if(value>score){best=q;score=value}
 if(value>=57)return best
 }
 return best
}
function leaveWeapon(slot,spot){
 let i=p[slot]
 if(i==null)return
 putOnFloor({...(spot||dropSpot()),type:'dropped',i,purchased:p.purchased?.[slot],fitting:p.fits?.[slot],fav:!!p.favSlots?.[slot],loaded:p.ammo[i],reserve:p.reserve[i],angle:rnd(1.7)-.85},false)
 delete p.purchased?.[slot];delete p.fits?.[slot];delete p.favSlots?.[slot];delete p.ammo[i];delete p.reserve[i];p[slot]=null
}
function dropEquipped(){
 let other=sidearm(p.gun)?p.main:p.side
 if(other==null)return say('Keep one weapon equipped')
 leaveWeapon(slotOf(p.gun));equip(other)
}
function installWeapon(i,loaded,reserve,fitting=null,purchased=false,fav=false){
 p.purchased??={};p.purchased[slotOf(i)]=!!purchased
 p.fits??={}
 p.fits[slotOf(i)]=fitting
 p.favSlots??={};p.favSlots[slotOf(i)]=!!fav
 const lock=fittingSpec(fitting)
 if(lock)p.mods[i]=p.mods[i].filter(id=>slotOfPart(id)!==lock.slot)
 reserve+=Math.max(0,loaded-cap(i));loaded=Math.min(loaded,cap(i));let slot=slotOf(i),bank=slot==='main'?'bank':'sideBank'
 if(p.magOut)delete p.magOut[i]
 p[slot]=i;p.ammo[i]=loaded;p.reserve[i]=Math.min(reserveMax(i),reserve+p[bank]);let overflow=reserve+p[bank]-p.reserve[i];p[bank]=0;if(overflow>0)spill(p,"ammo",overflow,sidearm(i)?0:1);p.re=0
 equip(i)
}
function removeHeldGun(id){
 const slot=slotOf(id)
 if(p.gun===id){cancelReload();p.burst=null;p.altQueued=null}
 p[slot]=null;delete p.ammo[id];delete p.reserve[id];delete p.fits?.[slot];delete p.purchased?.[slot];delete p.favSlots?.[slot]
 if(p.gun===id){
  const next=p.main??p.side
  if(next!=null)equip(next)
  else p.gun=0
 }
}
function cargoFits(q,packId=currentPack()){
 return packUsed()+cargoCells(q)<=packCapacity(packId)&&!!cargoLayout([...(p.packGear||[]),q],packId)
}
function placeInPack(bag,item){
 const placed=cargoLayout([...bag,item])
 const coord=placed?.coords?.get(item)
 if(coord){item.cell=[coord[0],coord[1]];item.rot=coord[2]}
 bag.push(item)
}
function packFloorGear(q){
 const index=floorGuns.indexOf(q)
 if(index<0)return
 const bag=p.packGear??=[]
 if(!cargoFits(q))return say('Not enough backpack space')
 const {i,loaded,reserve,fitting,purchased,fav}=q
 const item=q.type==='dropped'?{type:'dropped',i,loaded,reserve,fitting,purchased,fav:!!fav}:
  q.type==='wear'?{...savedArmor(q),life:q.life,bought:q.bought,fav:!!fav}:
  {type:q.type,index:q.index,uses:q.uses,w:q.w,h:q.h,fav:!!fav}
 placeInPack(bag,item)
 floorGuns.splice(index,1)
 handleItem(q)
}
function equipCargo(q){
 const bag=p.packGear,index=bag.indexOf(q)
 if(index<0)return
 if(q.type!=='dropped'){
  bag.splice(index,1)
  if(q.type==='backpack'){
   const hadFound=p.foundPack
   Object.assign(q,dropSpot());floorGuns.push(q);takeBackpack(q)
   const k=floorGuns.indexOf(q)
   if(k>=0){floorGuns.splice(k,1);placeInPack(bag,q);return}
   if(hadFound!=null&&hadFound!==q.index){
    const dropped=floorGuns.findLast?.(g=>g.type==='backpack'&&g.index===hadFound)||floorGuns.filter(g=>g.type==='backpack'&&g.index===hadFound).at(-1)
    if(dropped&&cargoFits(dropped)){floorGuns.splice(floorGuns.indexOf(dropped),1);placeInPack(bag,{type:'backpack',index:hadFound,fav:!!dropped.fav})}
   }
  }else{
   const target=q.type==='wear'?p.kit:p,key=q.slot||'melee'
   if(target[key]){
    const old=target[key]
    delete old.cell;delete old.rot
    if(cargoSize(old,q.rot)[0]===cargoSize(q)[0]&&cargoSize(old,q.rot)[1]===cargoSize(q)[1]){old.cell=q.cell;old.rot=q.rot}
    placeInPack(bag,old)
   }
   delete q.cell;delete q.rot
   target[key]=q;checkReserve()
  }
  handleItem(q);return
 }
 const slot=slotOf(q.i),i=p[slot]
 if(i==null)bag.splice(index,1)
 else{
  const swapped={type:'dropped',i,loaded:p.ammo[i],reserve:p.reserve[i],fitting:p.fits?.[slot],purchased:p.purchased?.[slot],fav:!!p.favSlots?.[slot]}
  if(sidearm(i)===sidearm(q.i)){swapped.cell=q.cell;swapped.rot=q.rot}
  bag[index]=swapped
 }
 if(i!=null){if(p.gun===i)cancelReload();delete p.ammo[i];delete p.reserve[i]}
 installWeapon(q.i,q.loaded,q.reserve,q.fitting,q.purchased,!!q.fav)
 handleItem(q)
}
function recoverWeapon(q){
 let index=floorGuns.indexOf(q)
 if(index<0)return
 floorGuns.splice(index,1)
 leaveWeapon(slotOf(q.i),{x:q.x,y:q.y})
 installWeapon(q.i,q.loaded,q.reserve,q.fitting,q.purchased,!!q.fav)
}
// A brief reflection on the actual item. Same visibility and flight transform as the sprite.
function valuableGlint(q){
 if(!(q.tier>=2))return
 const age=time-(q.firstSeen??=time)-.32
 if(age<0||age>2)return
 const pulse=age%.68
 if(pulse>.44||age>.68*(q.tier-1))return
 const u=pulse/.44,r=Math.round((q.tier+1)*Math.sin(pi*u))
 if(!r)return
 const x=Math.round(q.x-6+12*u),y=Math.round(q.y-4)
 box(x-r,y,2*r+1,1,q.color);box(x,y-r,1,2*r+1,q.color)
 box(x-1,y-1,3,3,'#fff6d8')
}
const floorHalos=[]
const haloArt=[]
function floorHalo(tier){
 if(haloArt[tier])return haloArt[tier]
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const g=canvas.getContext('2d'),col=rarities[tier].color
 const gradient=g.createRadialGradient(32,32,0,32,32,32)
 for(const [offset,alpha] of [[0,'00'],[.21,'12'],[.46,'bb'],[.55,'64'],[1,'00']])gradient.addColorStop(offset,col+alpha)
 g.fillStyle=gradient;g.fillRect(0,0,64,64)
 return haloArt[tier]=canvas
}
function drawFloorHalos(){
 if(!floorHalos.length)return
 c.save();clipView();c.globalCompositeOperation='screen'
 for(const q of floorHalos){
  const tier=q.type==='evidenceCash'?1:q.tier??tradeGoods.find(g=>g.name===q.name)?.tier??0
  c.globalAlpha=q._fa*(.21+.012*Math.sin(time*2+q.x))
  c.drawImage(floorHalo(tier),q.x-19,q.y-15,38,32)
 }
 c.restore()
}
function drawFloorGuns(){
 floorHalos.length=0
 for(let q of floorGuns){let fa=seenAlpha(q,12);if(!fa)continue;c.globalAlpha=fa
 const flight=q.flight
 if(q.type!=='component'&&q.discoveryTier>=2){
  if(flight)q.shineAt=flight.start+.26
  if(time-q.shineAt>.62)q.discoveryTier=0
  else findPulse(q,time-q.shineAt,q.discoveryTier)
 }
 if(flight){
  const elapsed=time-flight.start
  if(elapsed<0){c.globalAlpha=1;continue}
  if(elapsed>=.48)delete q.flight
  else{
   const hop=elapsed<.26?0:elapsed<.40?1:2
   const u=hop===0?elapsed/.26:hop===1?(elapsed-.26)/.14:(elapsed-.40)/.08
   const lift=4*u*(1-u)*flight.height*[1,.28,.075][hop]
   const travel=Math.max(0,1-elapsed/.29)**2
   c.save();c.translate((flight.dx||0)*travel,(flight.dy||0)*travel)
   oval(q.x,q.y+4,9+lift*.21,3,'#03090f65')
   if(flight.dx!=null&&q.type!=='component'&&q.type!=='treasure')glow(q.x,q.y-lift,22,'#ffda8840')
   c.translate(q.x+flight.spin*4*(1-elapsed/.48),q.y-lift)
   c.rotate(flight.spin*(1-elapsed/.48)**2);c.translate(-q.x,-q.y)
  }
 }
 try{
 if((q.type==='treasure'||q.type==='evidenceCash')&&(!flight||time-flight.start>=.26))floorHalos.push(q)
 if(q.coke){cokeArt(q);continue}
 if(q.type==='backpack'){
  c.drawImage(fieldSprite(q.index),q.x-19,q.y-16,38,32)
  box(q.x-10,q.y+16,20,2,rarities[fieldTier(q.index)].color);continue
 }
 if(q.type==='decor'){
  c.drawImage(decorSprite(q.index),q.x-16,q.y-16,32,32);box(q.x-9,q.y+16,18,2,'#ffc568');continue
 }
 if(q.type==='component'){
  rot(q.x,q.y,q.angle,()=>{
   c.imageSmoothingEnabled=false
   oval(0,5,11,5,'#060a0f99')
   c.drawImage(componentSprite(q.index),-12,-10,24,20)
  })
  continue
 }
 if(q.type==='evidenceCash'){evidenceArt(q);continue}
if(q.type==='treasure'||q.type==='packed'){rot(q.x,q.y,q.angle,()=>{if(q.type==='packed')c.drawImage(utilitySprite(q.slot),-12,-11,24,22);else{oval(0,3,10,5,'#080c1499');let spr=valuableSprite(q),sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(spr,-10,-8,20,16);c.imageSmoothingEnabled=sm}});if(q.type==='treasure')valuableGlint(q);continue}
 if(q.type==='wear'){rot(q.x,q.y,q.angle,()=>{c.imageSmoothingEnabled=false;let g=gearGround(q);c.drawImage(g,-g.width/2,-g.height/2);box(-5,Math.round(g.height/2)-1,10,2,rarities[q.tier].color)});continue}
 if(q.type==='key'){keyArt(q);continue}
 if(q.type==='note'){noteArt(q);continue}
 if(q.type==='thumb'){thumbArt(q);continue}
 if(q.type==='melee'){oval(q.x+1,q.y+2,17,4,'#05090bab',q.angle);meleeArt(q.index,q.x,q.y,.92,q.angle);rot(q.x,q.y,q.angle,()=>box(-5,8,10,2,rarities[meleeGear[q.index].tier].color));continue}
 rot(q.x,q.y,q.angle,()=>{
 oval(1,3,sidearm(q.i)?14:20,5,'#06091399')
 // Lying on the floor: the same gun model you would hold, slightly larger.
 let l=gunLength(q.i);c.save();c.scale(1.25,1.25);c.translate(-(l-16)/2,0);heldGunArt(q.i,l,gunTrim(q.i),fittingSpec(q.fitting));c.restore()
 if(signature(q.i))box(-10,10,20,2,specialRarity.color)
 else if(q.prize)box(-8,10,16,2,rarities[3].color)
 })
 }finally{if(q.flight)c.restore()}
 }
 c.globalAlpha=1
}

// A landing pulse travels along the floor. A short break in each corner
// keeps the item's silhouette visible even over very dark tiles.
function findPulse(q,age,tier){
 if(age<0||age>.62||!clearSight(q))return
 const u=age/.62,color=(tier===5?specialRarity:rarities[tier]).color
 c.save();clipView();c.globalAlpha*=1-u*u
 glow(q.x,q.y,30+10*tier,color+'55')
 for(let i=0;i<24;i++){
  if(i%6===0)continue
  const a=i*pi/12,r=10+(1-(1-u)**3)*17
  box(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.61,2,1,color)
 }
 for(let j=0;j<tier+2;j++){
  const a=j*2.4,x=q.x+Math.cos(a)*(14+11*u),y=q.y+Math.sin(a)*10-u*(14+j*3)
  box(x,y,2,2,color)
  if(j%2===0&&u<.65){box(x-1,y,4,1,'#fff6da');box(x,y-1,1,4,'#fff6da')}
 }
 c.restore()
}
function pocketLoot(q){
 const list=p.pocketFX??=[]
 if(list.length>=5)list.shift()
 const sprite=q.kind?null:q.type==='treasure'?valuableSprite(q):q.type==='component'?componentSprite(q.index):utilitySprite(q.slot)
 if(Number.isFinite(q.x)&&Number.isFinite(q.y)&&dist(p,q)<150)list.push({x:q.x,y:q.y,t:time,sprite,kind:q.kind,slot:q.slot})
 if(q.kind){
  if(p.nextPickupSound>time)return
  p.nextPickupSound=time+.055
  if(q.kind==='ammo')playFX('ammoFoley',.13,null,1.08)
  else if(q.kind==='hp')playFX('medFoley',.13,null,1.04)
  else if(q.kind==='scrap')playFX('metal_thud1',.108,null,1.36)
  else if(q.kind==='cash'){playFX('cloth',.095);playFX('coin',.068,null,.93,.04)}
  else handleItem(q)
  return
 }
 handleItem(q)
}
function drawPocketLoot(){
 const list=p.pocketFX
 if(!list?.length)return
 c.save();clipView();c.imageSmoothingEnabled=false
 for(let i=list.length-1;i>=0;i--){
  const q=list[i],u=(time-q.t)/.26
  if(u>=1){list.splice(i,1);continue}
  const k=u*u,w=22*(1-k),x=q.x+(p.x-q.x)*k,y=q.y+(p.y-q.y)*k-14*Math.sin(u*pi)
  c.globalAlpha=1-k
  if(q.kind){rot(x,y,u*.24,()=>{c.scale(1-k,1-k);itemSprite(q)});continue}
  c.drawImage(q.sprite,Math.round(x-w/2),Math.round(y-w*.4),Math.ceil(w),Math.ceil(w*.8))
 }
 c.restore()
}
