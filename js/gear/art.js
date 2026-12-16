function pickModel(slot,tier){let list=gearModels[slot][clamp(tier,0,4)];return list[Math.floor(rnd(list.length))]}
// gearIcon() and gearGround() live in gear/icons.js.
// Gear on the character is drawn in muted, worn colours.
const muteCache=new Map()
function M(hex){let k=muteCache.get(hex);if(k)return k;let a=hex.length>7?hex.slice(7):'';k=muteHex(hex.slice(0,7),.42)+a;muteCache.set(hex,k);return k}
function wearPixSheet(S,q,amount=1){
 if((q.tier??0)>=3)return
 let seedStr=(q.slot||'')+':'+(q.model||'')+':'+(q.tier||0),h=2166136261
 for(let i=0;i<seedStr.length;i++)h=Math.imul(h^seedStr.charCodeAt(i),16777619)
 let R=seeded((h>>>0)+17)
 let skip=new Set(['#5ef08a','#b8ffd0','#9affb8','#c8ffda','#6aff94','#205936','#ff4d3d','#a1eee6','#eef4f8','#fff2b2','#fff0a8','#e0a236'])
 let interior=[]
 for(let y=1;y<S.h-1;y++)for(let x=1;x<S.w-1;x++){
  let col=S.get(x,y)
  if(!col||col.length<7||skip.has(col.toLowerCase()))continue
  if(S.get(x-1,y)&&S.get(x+1,y)&&S.get(x,y-1)&&S.get(x,y+1))interior.push([x,y,col])
 }
 if(!interior.length)return
 let n=Math.max(2,Math.round(interior.length*.032*amount))
 for(let i=0;i<n;i++){
  let a=interior[Math.floor(R()*interior.length)],b=interior[Math.floor(R()*interior.length)]
  let [x,y,col]=b[1]>a[1]?b:a
  S.set(x,y,R()<.74?muteHex(shadeHex(col,-.24),.38):shadeHex(col,.15))
 }
}
const helmetSprites=new Map()
function helmetSprite(q){
 let {c,a,m}=lookOf(q),dmg=q.life<q.max*.3?1:0,sight=q.sight&&m!=='Tactical helmet'&&m!=='Night vision helmet'?1:0
 let edge=q.basic?'#ad9877':rarities[q.tier].color
 let key=[m,c,sight,dmg,edge].join('|')
 if(helmetSprites.has(key))return helmetSprites.get(key)
 let S=pixSheet(26,22),tone=muteHex(c,.26),hi=shadeHex(tone,.32),dk=shadeHex(tone,-.3)
 if(m==='Bike helmet'){
  // Aerodynamic slightly elongated shell with bold air vents, front reflector and rear LED.
  let rows=[[4,8,17],[5,6,19],[6,5,20]]
  for(let y=7;y<=14;y++)rows.push([y,4,y>=9&&y<=12?22:21])
  rows.push([15,5,20],[16,6,19],[17,8,17])
  S.part(rows,tone,{light:.34,dark:-.34,line:-.74})
  S.rect(9,6,5,1,'#12161b');S.rect(9,15,5,1,'#12161b')
  S.rect(7,8,6,2,'#12161b');S.rect(7,12,6,2,'#12161b')
  S.rect(15,8,4,1,'#12161b');S.rect(15,13,4,1,'#12161b')
  S.rect(6,10,13,2,hi);S.rect(21,10,1,2,'#eef4f8');S.rect(4,10,1,2,'#ff4d3d')
 }else if(m==='Hard hat'){
  let rows=[[3,8,15],[4,6,17],[5,5,18]]
  for(let y=6;y<=15;y++)rows.push([y,4,19])
  rows.push([16,5,18],[17,6,17],[18,8,15])
  S.box(17,6,5,10,dk,1,{light:.22,dark:-.32,line:-.76})
  S.part(rows,tone,{light:.34,dark:-.3,line:-.76})
  S.rect(6,9,12,4,dk);S.rect(6,10,12,2,hi)
  S.rect(16,10,2,2,'#ece7d4');S.set(17,10,'#c83c2c')
 }else if(m==='Motorcycle helmet'){
  let rows=[[3,8,17],[4,6,19],[5,5,20]]
  for(let y=6;y<=15;y++)rows.push([y,4,21])
  rows.push([16,5,20],[17,6,19],[18,8,17])
  S.part(rows,tone,{light:.35,dark:-.35,line:-.78})
  S.rect(5,9,11,1,'#c94132');S.rect(5,10,11,2,'#dad6ca');S.rect(5,12,11,1,'#c94132')
  S.box(16,6,5,10,'#0e161d',1,{light:.1,dark:-.4,line:-.8})
  S.rect(17,7,3,8,'#3d6c7d');S.rect(18,7,1,4,'#9ed8e8')
 }else if(m==='Riot helmet'){
  let rows=[[3,7,14],[4,5,16],[5,4,17]]
  for(let y=6;y<=15;y++)rows.push([y,3,18])
  rows.push([16,4,17],[17,5,16],[18,7,14])
  S.part(rows,tone,{light:.32,dark:-.34,line:-.76})
  S.rect(5,10,12,2,'#dde2e6')
  S.box(17,4,5,14,'#69a7bd',1,{light:.35,dark:-.25,line:-.7})
  S.rect(19,5,1,6,'#c9eef7');S.rect(20,7,1,8,'#9cd5e6')
 }else if(m==='Police helmet'){
  let rows=[[3,8,15],[4,6,17],[5,5,18]]
  for(let y=6;y<=15;y++)rows.push([y,4,19])
  rows.push([16,5,18],[17,6,17],[18,8,15])
  S.box(17,6,4,10,shadeHex(tone,-.18),1,{light:.22,dark:-.35,line:-.78})
  S.part(rows,tone,{light:.34,dark:-.34,line:-.78})
  S.rect(6,10,8,2,hi);S.rect(15,9,3,4,'#dfb84e');S.set(16,10,'#fff0a8')
 }else if(m==='Ballistic helmet'){
  // High-cut ear arches, side ARC rails, top velcro patch and front NVG shroud.
  let rows=[[3,6,12],[4,5,18],[5,4,19]]
  for(let y=6;y<=15;y++)rows.push([y,4,20])
  rows.push([16,4,19],[17,5,18],[18,6,12])
  S.part(rows,tone,{light:.32,dark:-.34,line:-.78})
  S.rect(8,4,8,2,'#1e2226');S.rect(9,4,6,1,'#6b737a')
  S.rect(8,16,8,2,'#1e2226');S.rect(9,17,6,1,'#6b737a')
  S.rect(9,9,5,4,'#6d6c52');S.rect(10,10,3,2,'#828164')
  S.rect(18,9,3,4,'#181c20');S.set(19,10,'#545c64')
 }else if(m==='Military helmet'){
  let rows=[[2,8,15],[3,5,18],[4,4,19]]
  for(let y=5;y<=16;y++)rows.push([y,3,20])
  rows.push([17,4,19],[18,5,18],[19,8,15])
  S.part(rows,tone,{light:.28,dark:-.32,line:-.76})
  for(let [bx,by,bw,bh,bc] of [[6,6,4,3,'#384227'],[12,5,4,3,'#7d8154'],[15,11,4,3,'#384227'],[7,13,4,3,'#524432'],[10,9,3,4,'#7d8154'],[5,10,3,2,'#384227']])S.rect(bx,by,bw,bh,bc)
  S.rect(10,3,3,2,'#1f2419');S.rect(10,17,3,2,'#1f2419');S.rect(6,10,12,1,'#464d32')
 }else if(m==='Tactical helmet'){
  let rows=[[3,6,12],[4,5,17],[5,4,18]]
  for(let y=6;y<=15;y++)rows.push([y,4,19])
  rows.push([16,4,18],[17,5,17],[18,6,12])
  S.part(rows,tone,{light:.34,dark:-.36,line:-.8})
  S.rect(8,4,8,2,'#1a1e22');S.rect(9,4,6,1,'#636c73')
  S.rect(8,16,8,2,'#1a1e22');S.rect(9,17,6,1,'#636c73')
  S.rect(4,8,3,6,'#1b1f23');S.set(5,10,'#e0a236')
  S.rect(17,9,3,4,'#181b1e')
  S.rect(20,7,4,3,'#1a1e22');S.rect(20,8,3,1,'#4a5259');S.set(23,8,'#9affb8');S.set(24,8,'#5ef08a')
  S.rect(20,12,4,3,'#1a1e22');S.rect(20,13,3,1,'#4a5259');S.set(23,13,'#9affb8');S.set(24,13,'#5ef08a')
 }else if(m==='Night vision helmet'){
  // Lightweight vented bump shell, rear counterweight battery pack with cable & panoramic quad-tube GPNVGs.
  let rows=[[3,6,12],[4,5,17],[5,4,18]]
  for(let y=6;y<=15;y++)rows.push([y,4,18])
  rows.push([16,4,18],[17,5,17],[18,6,12])
  S.part(rows,tone,{light:.34,dark:-.34,line:-.8})
  // Crown bump vents & center ridge
  S.rect(8,7,3,1,'#101513');S.rect(13,7,3,1,'#101513')
  S.rect(8,14,3,1,'#101513');S.rect(13,14,3,1,'#101513')
  S.rect(7,10,9,2,hi)
  // Side ARC rails & rear battery counterweight pack with green LED
  S.rect(7,4,8,2,'#171c1f');S.rect(8,4,6,1,'#5c676e')
  S.rect(7,16,8,2,'#171c1f');S.rect(8,17,6,1,'#5c676e')
  S.box(2,7,4,8,'#1a201d',1,{light:.2,dark:-.32,line:-.8});S.set(3,10,'#5ef08a');S.set(3,11,'#205936')
  // Front Wilcox bridge + 4 fanned panoramic GPNVG tubes with bright phosphor-green lenses
  S.rect(17,6,3,10,'#161b1e');S.rect(18,8,1,6,'#4d575e')
  // Outer top & bottom tubes (fanned wider)
  S.rect(19,4,4,3,'#1b2124');S.rect(20,5,2,1,'#525e66');S.set(22,5,'#5ef08a');S.set(23,5,'#c8ffda')
  S.rect(19,15,4,3,'#1b2124');S.rect(20,16,2,1,'#525e66');S.set(22,16,'#5ef08a');S.set(23,16,'#c8ffda')
  // Inner pair (projecting furthest forward)
  S.rect(20,7,5,3,'#1f262a');S.rect(21,8,3,1,'#627078');S.set(24,8,'#c8ffda');S.set(25,8,'#5ef08a')
  S.rect(20,12,5,3,'#1f262a');S.rect(21,13,3,1,'#627078');S.set(24,13,'#c8ffda');S.set(25,13,'#5ef08a')
 }else{
  let rows=[[3,7,16],[4,5,18],[5,4,19]]
  for(let y=6;y<=15;y++)rows.push([y,4,20])
  rows.push([16,4,19],[17,5,18],[18,7,16])
  S.part(rows,tone,{light:.32,dark:-.34,line:-.76})
  S.box(16,6,4,10,'#18222b',1);S.rect(17,7,2,8,'#76a7b5')
 }
 // Subtle rear rarity tag on the back rim (keep bike helmet's red tail LED & NVG battery LED intact), optional Recon optic and cracks.
 if(m!=='Bike helmet'&&m!=='Night vision helmet')S.rect(4,10,1,2,muteHex(edge,.25))
 if(m==='Night vision helmet')S.rect(2,9,1,4,muteHex(edge,.2))
 if(sight){S.rect(17,12,4,3,'#171e23');S.set(20,13,'#a1eee6');S.set(21,13,'#a1eee6')}
 if(dmg){S.set(8,7,'#111519');S.set(9,8,'#111519');S.set(9,9,'#111519');S.set(10,10,'#222a30')}
 wearPixSheet(S,q,.9)
 let out=S.canvas(false,0);helmetSprites.set(key,out);return out
}
function helmetArt(q){
 let spr=helmetSprite(q),smooth=c.imageSmoothingEnabled
 c.imageSmoothingEnabled=false;c.drawImage(spr,-13,-11);c.imageSmoothingEnabled=smooth
}
const bootSprites=new Map()
function bootSprite(q,s){
 let {c,a,m}=lookOf(q),tread=q.tread?1:0,speed=q.speed?1:0
 let edge=q.basic?'#ad9877':rarities[q.tier].color
 let key=[m,c,tread,speed,s,edge].join('|')
 if(bootSprites.has(key))return bootSprites.get(key)
 let S=pixSheet(16,10),tone=muteHex(c,.24),hi=shadeHex(tone,.3),dk=shadeHex(tone,-.3)
 let rows=[[1,2,11],[2,1,13],[3,1,14],[4,1,14],[5,1,14],[6,1,14],[7,1,13],[8,2,11]]
 S.part(rows,tone,{light:.3,dark:-.32,line:-.76})
 if(m==='Rain boots'){
  S.rect(2,2,2,6,shadeHex(tone,-.32));S.rect(4,2,7,1,hi)
 }else if(m==='Sneakers'){
  S.rect(11,3,3,4,'#f0eee6');S.rect(4,s>0?2:6,6,1,'#d24a3a');S.rect(6,4,4,2,'#9c9a92')
 }else if(m==='Hiking boots'){
  S.rect(1,2,3,6,'#c8603a');S.rect(11,3,3,4,'#473322');for(let x=5;x<=9;x+=2)S.rect(x,3,1,4,'#e0cfa8')
 }else if(m==='Winter boots'){
  S.rect(1,1,4,8,'#e2d9c8');S.rect(1,1,4,2,'#fff7e6');S.rect(11,3,3,4,'#1a1818')
 }else if(m==='Work boots'){
  S.rect(10,2,4,6,'#3a3530');S.rect(11,3,2,3,'#5c544d');for(let x=4;x<=8;x+=2)S.rect(x,3,1,4,'#e0c68c')
 }else if(m==='Combat boots'){
  S.rect(1,2,3,6,'#4d4130');for(let x=4;x<=10;x+=2)S.rect(x,3,1,4,'#2a241c')
 }else if(m==='Tactical boots'){
  S.rect(4,2,2,6,'#4a5156');S.rect(7,2,2,6,'#4a5156');S.rect(1,2,2,6,muteHex(edge,.25))
 }else{
  S.rect(10,2,4,6,'#262e32');for(let x=4;x<=8;x+=2)S.rect(x,3,1,4,'#cbbb96')
 }
 if(tread)for(let x=3;x<=11;x+=3)S.rect(x,s>0?8:1,2,1,'#11161b')
 wearPixSheet(S,q,1)
 let out=S.canvas(false,0);bootSprites.set(key,out);return out
}
function bootArt(q,x,s){
 let spr=bootSprite(q,s)
 rot(x,s*6.5,s*.13,()=>{let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(spr,-8,-5);c.imageSmoothingEnabled=smooth})
}
const gloveSprites=new Map()
function gloveSprite(q,s){
 let {c,a,m}=lookOf(q),edge=q.basic?'#ad9877':rarities[q.tier].color
 let key=[m,c,s,edge].join('|')
 if(gloveSprites.has(key))return gloveSprites.get(key)
 let S=pixSheet(14,10),tone=muteHex(c,.24),cuff=shadeHex(tone,-.22),fingers=tone
 if(m==='Garden gloves')cuff='#e7e2d2'
 else if(m==='Bike gloves'){cuff='#d24a3a';fingers='#c78a61'}
 else if(m==='Work gloves')cuff='#8a6a3a'
 else if(m==='Winter gloves')cuff='#d8d0c0'
 else if(m==='Leather gloves')cuff='#5a4232'
 // Cuff (x=1..4) + palm/knuckles (x=4..9) + fingers/hand front (x=9..12)
 S.box(1,2,5,6,cuff,0,{light:.22,dark:-.3,line:-.76})
 S.box(5,2,6,6,tone,1,{light:.28,dark:-.32,line:-.76})
 S.box(9,2,4,6,fingers,1,{light:.26,dark:-.3,line:-.76})
 if(m==='Garden gloves'){S.set(6,4,'#e86a8a');S.set(8,6,'#f0d24a')}
 else if(m==='Bike gloves'){S.rect(5,4,4,2,'#3aa36b')}
 else if(m==='Tactical gloves'){for(let y=3;y<=6;y+=2)S.rect(8,y,2,1,'#5e666e')}
 else if(m==='Armored gloves'){S.rect(7,3,2,4,'#8a9299');S.rect(10,3,2,4,'#6d757c')}
 S.rect(2,3,1,4,muteHex(edge,.25))
 wearPixSheet(S,q,.85)
 let out=S.canvas(false,0);gloveSprites.set(key,out);return out
}
function gloveArt(q,x,y,s){
 let spr=gloveSprite(q,s)
 rot(x,y,-s*.94,()=>{let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(spr,-8,-5);c.imageSmoothingEnabled=smooth})
}
const vestSprites=new Map()
function vestSprite(q){
 let {c,a,m}=lookOf(q),dmg=q.life<q.max*.3?1:0,extra=q.extra?1:0
 let edge=q.basic?'#ad9877':rarities[q.tier].color
 let key=[m,c,extra,dmg,edge].join('|')
 if(vestSprites.has(key))return vestSprites.get(key)
 let S=pixSheet(18,26),tone=muteHex(c,.24),hi=shadeHex(tone,.3),dk=shadeHex(tone,-.3)
 // Torso carrier: x=1..15 (front chest at x=12..15), y=2..23 (shoulders top & bottom).
 let rows=[]
 for(let y=2;y<=23;y++){
  let x0=(y<5||y>20)?2:1,x1=(y<4||y>21)?13:(y<7||y>18)?14:15
  rows.push([y,x0,x1])
 }
 S.part(rows,tone,{light:.3,dark:-.32,line:-.76})
 // Rear shoulder strap tabs & front zipper/closure line
 S.rect(1,4,2,3,dk);S.rect(1,19,2,3,dk)
 S.rect(13,8,1,10,shadeHex(tone,-.42))
 if(m==='Hi-vis vest'){
  // Weathered reflective shoulder & chest bands
  S.rect(3,4,10,2,'#cdd3c9');S.rect(3,20,10,2,'#cdd3c9')
  S.rect(12,3,2,20,'#cdd3c9');S.rect(6,4,2,18,'#b5bcb0')
 }else if(m==='Fishing vest'){
  S.rect(12,4,3,5,'#68614a');S.rect(12,17,3,5,'#68614a')
  S.rect(14,5,1,3,'#4a4434');S.rect(14,18,1,3,'#4a4434')
  S.rect(4,4,4,3,dk);S.rect(4,19,4,3,dk)
 }else if(m==='Hunting vest'){
  S.rect(2,3,6,20,'#2c2a26')
  for(let y=6;y<=18;y+=3)S.rect(13,y,2,2,'#c84430')
  S.rect(13,5,2,1,hi)
 }else if(m==='Police vest'){
  S.rect(3,5,3,16,hi);S.rect(12,6,3,14,'#dfe4e8');S.rect(13,8,1,10,'#233247')
  S.rect(7,3,4,2,'#19222e');S.rect(7,21,4,2,'#19222e')
 }else if(m==='Plate carrier'){
  for(let y=6;y<=18;y+=3)S.rect(12,y,3,2,'#544734')
  S.rect(4,5,7,16,shadeHex(tone,-.14));S.rect(3,4,2,4,'#4d4130');S.rect(3,18,2,4,'#4d4130')
 }else if(m==='Heavy armor'){
  // Heavy shoulder pauldrons & raised collar armor
  S.box(2,0,9,5,shadeHex(tone,.12),1,{light:.3,dark:-.34,line:-.8})
  S.box(2,21,9,5,shadeHex(tone,.12),1,{light:.3,dark:-.34,line:-.8})
  S.rect(12,5,4,16,'#596269');S.rect(13,7,2,12,'#262b2f')
  S.rect(2,9,3,8,'#262b2f')
 }else{
  S.rect(12,6,2,5,dk);S.rect(12,15,2,5,dk)
 }
 if(extra){S.rect(6,1,4,3,'#252a2c');S.rect(6,22,4,3,'#252a2c');S.set(7,2,'#b69b64');S.set(7,23,'#b69b64')}
 if(dmg){S.set(11,16,'#5c2428');S.set(12,15,'#5c2428');S.set(10,17,'#381619')}
 wearPixSheet(S,q,.9)
 let out=S.canvas(false,0);vestSprites.set(key,out);return out
}
function vestArt(q){
 let spr=vestSprite(q),smooth=c.imageSmoothingEnabled
 c.imageSmoothingEnabled=false;c.drawImage(spr,-9,-13);c.imageSmoothingEnabled=smooth
}
function kitTone(q){return kitFabric[q.basic?5:q.tier]}
function kitEdge(q){return q.basic?'#ad9877':rarities[q.tier].color}
// Two crossed slings and a small belt holster. Reuse the actual item sprites.
function carriedArt(strike,swing){
 let swinging=strike<1&&p.swingTool,holdingGun=!swinging&&!p.aimItem
 let main=p.main!=null&&(!holdingGun||p.gun!==p.main)
 let side=p.side!=null&&(!holdingGun||p.gun!==p.side)
 let tool=p.melee&&(!swinging||p.swingTool!==p.melee)
 if(!main&&!side&&!tool)return
 c.save();c.imageSmoothingEnabled=false
 if(main){
 // The slung weapon is the same drawing as the one in your hands, parts and all.
 let i=p.main,l=gunLength(i)
 rot(-12,0,-1.24+swing*.036,()=>{
 box(-l/2-6,-1,l+12,4,'#0c131a99')
 c.save();c.translate(-l/2+4,0);heldGunArt(i,l,gunTrim(i));c.restore()
 c.strokeStyle='#3a3226';c.lineWidth=1.2;c.beginPath();c.moveTo(-l/2-2,1);c.lineTo(l/2-2,2.5);c.stroke()
 })
 }
 if(tool){
 let i=p.melee.index,short=meleeGear[i].shape==='knife'
 let x=main?-14:-12
 meleeArt(i,x,short?6:0,short?.65:1.02,1.14+swing*.044)
 rot(x,short?6:0,1.14+swing*.044,()=>{box(-4,-3,5,7,'#262522');box(-4,-2,4,5,'#866d4c');box(-4,-2,1,4,'#d6bc84')})
 }
 if(side){
 let i=p.side
 rot(tool?-17:-14,tool?3:-8,main?-.98:-1.85+swing*.038,()=>{
 c.save();c.translate(-10,0);heldGunArt(i,gunLength(i),gunTrim(i));c.restore()
 box(-6,-3,11,6,'#161b20');box(-5,-2.5,9,5,'#4e3c2a');box(-5,-2.5,9,1,'#6e5640')
 box(1,-3,2,6,'#2a2219')
 })
 }
 c.restore()
}

// The survivor, drawn from above. Legs follow the direction you move, the torso turns
// with the aim, and the hands stay on the gun. Sneaking drops into a crouch; sneaking
// right up against a wall or object puts your back to it.
