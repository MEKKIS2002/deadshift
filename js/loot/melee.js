// Scale the probability mass above common. Keep the mix within that pool.
function qualityFactor(){return mapName==='westbridge'?1.32:mapName==='sunburn'?.36:mapName==='city'?.50:1}
function qualityRoll(){return 1-(1-rnd(1))/qualityFactor()}
function meleeRoll(){
 let n=qualityRoll()
 return 3*(n<.55?0:n<.82?1:n<.94?2:n<.99?3:4)+Math.floor(rnd(3))
}

const refills=new Map()
function queueRefill(q,box=false){
 refills.set(q,{due:wave+5+Math.floor(rnd(6)),box})
}
function refreshLoot(){
 for(let [q,r] of refills){
 if(wave<r.due)continue
 if(r.box){
 if(loot.length>=20||!clearBoxSpot(q)||loot.some(o=>dist(o,q)<48))continue
 loot.push(q)
 }else{q.looted=false;q.openedAt=-100}
 refills.delete(q)
 }
}
function rollBackpack(roll=rnd(1)){
 // Base rates before destination modifiers.
 roll/=qualityFactor()
 if(roll<.0065)putOnFloor({...dropSpot(),type:'backpack',index:roll<.0005?6:5,w:34,h:32,angle:0})
}
function containerGear(q,supply=false){
 const f=q.target,room=f&&inside(f.x,f.y)
 const home=f&&furnitureLoot.includes(f)&&room?.residential
 const source=[f?.name,f?.kind,f?.police?'police':'',room?.name,home?'residential':''].join(' ')
 const roadside=mapName==='sunburn'
 if(roadside&&/medicine cabinet/i.test(source)){
  medicalDrop(f,false,undefined,source)
  return
 }
 medicalDrop(f,supply,undefined,source)
 let crate=supply||['case','cargo','aid'].includes(f?.kind)||/box|crate/i.test(f?.name||'')
 let police=f?.police
 const garage=f&&(roadside&&/Route 9 Auto|Repair shop/.test(room?.name)||/garage|body shop|workshop|maintenance/i.test(room?.name)||/toolbox|workbench|tool chest/i.test(f.name))
 if(garage&&rnd(1)<.14){
  const index=variedFind('tool',[2,5,6],[2])
  putOnFloor({...dropSpot(),type:'melee',index,uses:meleeGear[index].life,w:43,h:14,angle:rnd(1.4)-.7})
 }
 const office=roadside&&/luggage|suitcase|register/i.test(source)||/office|desk|filing cabinet|teller drawer/i.test(f?.name)||/office|administration/i.test(f&&room?.name)
 if(rnd(1)<(office?.18:police||supply?.086:.036)*qualityFactor())putOnFloor({...dropSpot(),...treasure(rollValuable(source))})
 if(rnd(1)<(police?.18:supply?.16:crate?.12:home?.075:.055))wearDrop(police)
 if(!home&&!crate&&!police)return
 rollBackpack()
 const vestRoll=rnd(1)/qualityFactor()
 if(vestRoll<.0065)putOnFloor({...dropSpot(),type:'backpack',index:vestRoll<.0005?12:11,w:34,h:32,angle:0})
 let chance=rnd(1),at
 if(police?chance<.115:home&&chance<.02){
 let roll=rnd(1)/qualityFactor(),tier=rarities[police?roll<.025?3:roll<.30?2:roll<.8?1:0:roll<.12?1:0],pool=tier.ids.filter(i=>i!==p.side&&i!==p.main)
 if(!pool.length)pool=rarities[0].ids.filter(i=>i!==p.main)
 let i=pool[Math.floor(rnd(pool.length))]
 at={type:'dropped',i,loaded:Math.ceil(cap(i)*.55),reserve:Math.ceil(packs[i]*.08)}
 }else if(chance<(police?.17:supply?.18:.10)){
 let index=meleeRoll()
 at={type:'melee',index,uses:meleeGear[index].life,w:43,h:14}
 }
 if(at)putOnFloor({...dropSpot(),...at,angle:rnd(1.5)-.75})
}
function takeMelee(q){
 let n=floorGuns.indexOf(q)
 if(n<0)return
 floorGuns.splice(n,1)
 if(p.melee)putOnFloor({...p.melee,x:q.x,y:q.y,angle:q.angle+.4},false)
 p.melee=q;playFX('rack',.42)
}
const meleeSprites=new Map()
function paintMeleeGrid(S,index,icon){
 let {name,shape,tier}=meleeGear[index],accent=rarities[tier].color
 let steel='#8b949c',bright='#dbe2e6',darkSteel='#3c434a',wood='#8f5e38',woodDk='#593921',grip='#262a2e'
 let cy=icon?16:12
 if(index===0){
  // Kitchen knife: riveted dark handle + wide gleaming chef blade tapering to point
  S.box(5,cy-2,11,4,'#2b221c',0,{light:.2,dark:-.3,line:-.76});S.set(8,cy,'#b8b0a0');S.set(12,cy,'#b8b0a0')
  let rows=[[cy-3,16,35],[cy-2,16,38],[cy-1,16,40],[cy,16,39],[cy+1,16,35],[cy+2,16,28]]
  S.part(rows,steel,{light:.32,dark:-.28,line:-.76});S.rect(17,cy+1,16,1,bright)
 }else if(index===1){
  // Loose plank: weathered split wood board with grain & two bent rusty nails
  let rows=[[cy-4,3,38],[cy-3,3,40],[cy-2,3,37],[cy-1,3,39],[cy,3,41],[cy+1,3,36],[cy+2,3,39],[cy+3,3,35]]
  S.part(rows,'#8a5d3b',{light:.24,dark:-.32,line:-.76})
  S.rect(6,cy-2,24,1,'#b58458');S.rect(10,cy+1,20,1,'#5c3b22')
  S.rect(31,cy-6,1,4,'#9e523a');S.set(32,cy-6,'#cbd1d4');S.rect(35,cy+2,1,4,'#9e523a');S.set(36,cy+5,'#cbd1d4')
 }else if(index===2){
  // Claw hammer: hickory handle, rubber grip + hammer face & split curved claw
  S.box(3,cy-2,30,4,wood,0,{light:.24,dark:-.3,line:-.76});S.rect(4,cy-2,10,4,grip)
  let head=[[cy-7,29,34],[cy-6,28,36],[cy-5,28,37],[cy-4,28,37],[cy-3,29,36],[cy-2,29,36],[cy-1,29,36],[cy,29,36],[cy+1,29,36],[cy+2,30,35],[cy+3,30,34],[cy+4,28,34],[cy+5,27,32],[cy+6,26,30]]
  S.part(head,steel,{light:.32,dark:-.34,line:-.76});S.rect(34,cy-6,3,4,bright);S.set(27,cy+5,'#14181c')
 }else if(index===3){
  // Hunting knife: stacked leather hilt, brass guard + clip-point Bowie blade with spine serrations
  S.box(4,cy-2,10,4,'#6e4328',0,{light:.22,dark:-.3,line:-.76});S.rect(14,cy-4,2,8,'#c8a052')
  let rows=[[cy-3,16,32],[cy-2,16,37],[cy-1,16,40],[cy,16,40],[cy+1,16,37],[cy+2,16,31]]
  S.part(rows,'#6f7a82',{light:.3,dark:-.32,line:-.78});S.rect(17,cy+1,19,1,bright)
  for(let x=18;x<=26;x+=2)S.set(x,cy-3,'#1a2026')
 }else if(index===4){
  // Oak bat: pommel knob, taped handle + flaring smooth warm oak barrel
  let rows=[]
  for(let x=3;x<=40;x++){let h=x<5?2:x<17?1:x<28?2:x<39?3:2;for(let y=cy-h;y<=cy+h;y++){let r=rows.find(q=>q[0]===y);if(!r)rows.push([y,x,x]);else r[2]=x}}
  S.part(rows,'#a67242',{light:.3,dark:-.3,line:-.76})
  S.rect(6,cy-1,9,3,'#e0d7c3');S.rect(19,cy-2,17,1,'#e0b678')
 }else if(index===5){
  // Tire iron: forged steel shaft, flared hex socket head & angled pry tip
  S.box(3,cy-1,33,3,steel,0,{light:.28,dark:-.3,line:-.76})
  S.box(33,cy-7,5,8,steel,1,{light:.3,dark:-.32,line:-.76});S.rect(35,cy-6,2,2,'#14181c')
  S.rect(2,cy-2,4,2,bright)
 }else if(index===6){
  // Crowbar: crimson forged bar with deep J-hook claw & beveled chisel tail
  S.box(6,cy-2,29,4,'#b03a2e',0,{light:.26,dark:-.32,line:-.76})
  let hook=[[cy-8,31,37],[cy-7,29,39],[cy-6,28,39],[cy-5,28,34],[cy-4,33,38],[cy-3,33,38],[cy-2,33,37]]
  S.part(hook,'#b03a2e',{light:.26,dark:-.34,line:-.78})
  S.rect(2,cy-2,5,3,bright);S.rect(29,cy-7,3,2,bright)
 }else if(index===7){
  // Aluminum bat: slim black grip + brushed silver barrel with cyan/rare stripe
  let rows=[]
  for(let x=3;x<=40;x++){let h=x<5?2:x<17?1:x<28?2:x<39?3:2;for(let y=cy-h;y<=cy+h;y++){let r=rows.find(q=>q[0]===y);if(!r)rows.push([y,x,x]);else r[2]=x}}
  S.part(rows,'#8a99a6',{light:.34,dark:-.3,line:-.76})
  S.rect(6,cy-1,9,3,grip);S.rect(28,cy-3,3,7,accent);S.rect(19,cy-2,17,1,bright)
 }else if(index===8){
  // Machete: riveted dark handle + wide flared bushcraft blade
  S.box(4,cy-2,10,4,grip,0,{light:.2,dark:-.3,line:-.76});S.set(7,cy,'#9aa2a8');S.set(11,cy,'#9aa2a8')
  let rows=[[cy-4,28,39],[cy-3,22,40],[cy-2,14,40],[cy-1,14,39],[cy,14,37],[cy+1,14,33],[cy+2,14,25]]
  S.part(rows,'#7b848c',{light:.3,dark:-.32,line:-.76});S.rect(16,cy+1,16,1,bright)
 }else if(index===9){
  // Fire axe: curved hickory haft + red firefighter axe head with steel bit & rear pick spike
  S.box(3,cy-2,33,4,wood,0,{light:.24,dark:-.3,line:-.76});S.rect(4,cy-2,9,4,'#a83428')
  let head=[[cy-8,28,35],[cy-7,28,36],[cy-6,29,37],[cy-5,29,37],[cy-4,29,37],[cy-3,30,36],[cy-2,30,36],[cy-1,30,36],[cy,30,36],[cy+1,29,36],[cy+2,27,36],[cy+3,26,35],[cy+4,26,32],[cy+5,27,30]]
  S.part(head,'#b53b2e',{light:.28,dark:-.34,line:-.78})
  S.rect(28,cy-8,7,2,bright);S.rect(28,cy-6,5,1,'#cbd3d8');S.set(27,cy+5,bright)
 }else if(index===10){
  // Steel maul: reinforced dark shaft + heavy octagonal beveled sledge head
  S.box(3,cy-2,34,4,'#3c4348',0,{light:.22,dark:-.3,line:-.76});S.rect(4,cy-2,10,4,'#1c2024');S.rect(16,cy-2,4,4,'#b5582e')
  let head=[[cy-8,29,38],[cy-7,28,39],[cy-6,28,39],[cy-5,28,39],[cy-4,29,39],[cy-3,29,38],[cy-2,29,38],[cy-1,29,38],[cy,29,38],[cy+1,29,38],[cy+2,29,38],[cy+3,29,38],[cy+4,29,38],[cy+5,29,37],[cy+6,30,36]]
  S.part(head,'#6a747d',{light:.32,dark:-.34,line:-.78})
  S.rect(29,cy-8,9,2,bright);S.rect(31,cy-2,6,4,darkSteel)
 }else if(index===11){
  // Hockey stick: long taped shaft curving into wide angled taped blade
  S.box(3,cy-1,30,3,wood,0,{light:.26,dark:-.28,line:-.76});S.rect(4,cy-1,8,3,grip)
  let blade=[[cy-8,33,38],[cy-7,33,39],[cy-6,32,39],[cy-5,32,38],[cy-4,31,37],[cy-3,31,37],[cy-2,30,36],[cy-1,30,36],[cy,30,35],[cy+1,30,35]]
  S.part(blade,'#ded7c4',{light:.24,dark:-.28,line:-.76});S.rect(33,cy-6,5,2,'#2c3847')
 }else if(index===12){
  // Nightfall saber: dark wrapped katana hilt, tsuba guard & curved titanium blade with glowing edge
  S.box(3,cy-2,11,4,'#1b2026',0,{light:.18,dark:-.3,line:-.78});S.rect(5,cy-1,2,2,accent);S.rect(9,cy-1,2,2,accent)
  S.rect(14,cy-4,2,8,'#d4a64a')
  let rows=[[cy-3,33,41],[cy-2,24,40],[cy-1,16,38],[cy,16,35],[cy+1,16,28]]
  S.part(rows,'#495866',{light:.34,dark:-.32,line:-.8});S.rect(17,cy-1,18,1,'#d8eef5');S.set(37,cy-2,'#d8eef5')
 }else if(index===13){
  // Breaker bat: heavy dark bat reinforced with steel collars, spikes & barbed wire
  let rows=[]
  for(let x=3;x<=40;x++){let h=x<5?2:x<17?1:x<28?2:x<39?3:2;for(let y=cy-h;y<=cy+h;y++){let r=rows.find(q=>q[0]===y);if(!r)rows.push([y,x,x]);else r[2]=x}}
  S.part(rows,'#4d4642',{light:.26,dark:-.34,line:-.8})
  S.rect(6,cy-1,8,3,grip)
  for(let x of [23,29,35]){S.rect(x,cy-3,2,7,'#9aa4ad');S.rect(x,cy-5,1,2,bright);S.rect(x+1,cy+4,1,2,bright)}
  S.rect(20,cy-2,16,1,accent)
 }else{
  // Harbor axe: heavy bearded boarding axe with massive sweeping steel crescent blade & rear spike
  S.box(3,cy-2,34,4,woodDk,0,{light:.22,dark:-.32,line:-.78});S.rect(4,cy-2,9,4,grip);S.rect(26,cy-2,4,4,'#d4a64a')
  let head=[[cy-9,26,35],[cy-8,26,36],[cy-7,27,37],[cy-6,28,37],[cy-5,29,37],[cy-4,30,36],[cy-3,30,36],[cy-2,30,36],[cy-1,30,36],[cy,29,36],[cy+1,28,35],[cy+2,27,34],[cy+3,26,33],[cy+4,26,32]]
  S.part(head,'#4b5864',{light:.34,dark:-.34,line:-.8})
  S.rect(26,cy-9,9,2,'#e2ecef');S.rect(27,cy-7,4,2,'#a8b6bf');S.rect(31,cy+3,2,3,bright)
 }
 if(!icon){
  // Subtle rarity marker near the hilt in world/ground views
  S.rect(14,cy-1,2,3,accent)
 }
 wearPixSheet(S,{slot:'melee',model:name,tier},.85)
}
function meleeSprite(index,icon=false){
 let key=(icon?'i':'w')+':'+index
 if(meleeSprites.has(key))return meleeSprites.get(key)
 let S=pixSheet(icon?44:45,icon?32:24)
 paintMeleeGrid(S,index,icon)
 let out=S.canvas(icon,0);meleeSprites.set(key,out);return out
}
function meleeIcon(index){return meleeSprite(index,true)}
function meleeArt(index,x,y,scale,angle=0){
 let spr=meleeSprite(index,false)
 rot(x,y,angle,()=>{c.scale(scale,scale);let smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(spr,-22,-12);c.imageSmoothingEnabled=smooth})
}

const floorGuns=[],gunTiles=[]
// Keys and objective loot must survive the regular three-wave cleanup.
function placePersistentLoot(q){putOnFloor(q,true,Infinity)}
function putOnFloor(q,discovery=true,since=wave){
 const heavy=q.type==='dropped'||q.type==='wear'||q.type==='backpack'
 const tier=q.type==='dropped'?gunTier(q.i)-1:q.type==='backpack'?fieldTier(q.index):
  q.type==='melee'?meleeGear[q.index].tier:q.type==='wear'||q.type==='treasure'?q.tier||0:0
 const spin=Math.sin(q.x*7+q.y*13)
 floorGuns.push({...q,since,discoveryTier:discovery?tier:0,flight:{start:time,spin:spin*(heavy?.65:2.6),height:heavy?10:16}})
 if(discovery&&tier>=2&&dist(q,p)<145&&time>=(p.nextFindSound||0)){
  p.nextFindSound=time+.65
  playFX('metal_thud1',heavy?.125:.061,q,heavy?.94:1.36,.26)
  playFX('brass',.17,q,1.08,.32)
  if(q.type==='treasure'){
   playFX('coin',tier===4?.23:.13,q,tier===4?.86:1.14,.42)
   if(tier>=3)playFX('brass',.12,q,1.38,.56)
  }else if(tier>=3)playFX('ltrifle_magin',.16,q,.92,.43)
 }
}
const valuableSprites=new Map()
function valuableSprite(q){
 let key=q?.coke?'Cocaine brick':q?.name||'Silver crown'
 let hit=valuableSprites.get(key)
 if(hit)return hit
 const id=valuableNames.indexOf(key)
 if(id>=6&&id<21){
  const sprite=tradeSprite(id);valuableSprites.set(key,sprite);return sprite
 }
 let S=pixSheet(20,16)
 if(key==='Silver crown'){
  // Tarnished silver coronet with 5 spires, dark outline, and jewel inlays
  S.box(3,10,14,4,'#8f9ba6',0,{light:.3,dark:-.34,line:-.78})
  S.rect(4,11,12,1,'#d8e2ea');S.rect(4,13,12,1,'#535e68')
  for(let [tx,h] of [[3,5],[6,7],[10,8],[13,7],[16,5]]){
   S.rect(tx-1,10-h,3,h,'#181f26')
   S.rect(tx,11-h,1,h-1,'#c7d2dc')
   S.set(tx,10-h,'#eef5fa')
  }
  S.set(10,12,'#c43840');S.set(6,12,'#467aa6');S.set(14,12,'#467aa6')
 }else if(key==='Old compass'){
  // Antique brass pocket compass with suspension ring & red/steel needle
  S.rect(8,0,4,3,'#241c12');S.rect(9,1,2,1,'#d6b058')
  let rows=[[2,7,12],[3,5,14],[4,4,15],[5,3,16],[6,3,16],[7,3,16],[8,3,16],[9,3,16],[10,3,16],[11,4,15],[12,5,14],[13,7,12]]
  S.part(rows,'#b38638',{light:.28,dark:-.34,line:-.78})
  let dial=[[4,7,12],[5,5,14],[6,5,14],[7,4,15],[8,4,15],[9,5,14],[10,5,14],[11,7,12]]
  S.part(dial,'#d6ceb4',{light:.15,dark:-.18,line:-.48})
  S.set(10,5,'#3c444c');S.set(10,10,'#3c444c');S.set(6,8,'#3c444c');S.set(14,8,'#3c444c')
  // Diagonal needle (N red-tipped, S dark steel) & glass glint
  S.set(12,6,'#c4322e');S.set(11,7,'#e0544e');S.set(10,8,'#262c32');S.set(9,9,'#4b5660');S.set(8,10,'#384048')
  S.set(7,6,'#ffffff');S.set(8,5,'#ffffff')
 }else if(key==='Amber brooch'){
  // Gold filigree bezel setting cradling warm layered honey-amber cabochon
  let bezel=[[3,6,13],[4,4,15],[5,3,16],[6,2,17],[7,2,17],[8,2,17],[9,2,17],[10,3,16],[11,4,15],[12,6,13]]
  S.part(bezel,'#c49638',{light:.3,dark:-.34,line:-.8})
  S.rect(1,7,2,2,'#8f6720');S.rect(17,7,2,2,'#8f6720')
  let gem=[[4,7,12],[5,5,14],[6,4,15],[7,4,15],[8,4,15],[9,4,15],[10,5,14],[11,7,12]]
  S.part(gem,'#d96c1e',{light:.24,dark:-.36,line:-.58})
  S.rect(7,6,6,3,'#f09f34');S.rect(8,6,3,2,'#ffc95c');S.set(8,6,'#fff3cc')
  S.set(11,9,'#6e280d');S.set(12,8,'#6e280d')
 }else if(key==='Gold watch'){
  // Brushed gold wristwatch with leather/gold strap flanks & clean cream dial
  S.box(1,5,18,6,'#5e4124',0,{light:.22,dark:-.32,line:-.78})
  S.rect(2,6,3,4,'#7a542f');S.rect(15,6,3,4,'#7a542f')
  let bezel=[[2,7,12],[3,5,14],[4,4,15],[5,4,15],[6,3,16],[7,3,16],[8,3,16],[9,3,16],[10,4,15],[11,4,15],[12,5,14],[13,7,12]]
  S.part(bezel,'#dfb448',{light:.3,dark:-.34,line:-.8})
  S.set(10,2,'#f6d978');S.set(10,13,'#9e7220');S.rect(10,14,1,1,'#5e4214')
  let face=[[4,7,12],[5,6,13],[6,5,14],[7,5,14],[8,5,14],[9,5,14],[10,6,13],[11,7,12]]
  S.part(face,'#ebe5cf',{light:.14,dark:-.16,line:-.45})
  S.rect(9,6,1,3,'#1e242a');S.rect(9,8,3,1,'#1e242a');S.set(8,6,'#ffffff')
 }else if(key==='Ruby seal'){
  // Heavy gold signet ring tilted in 3/4 view set with a deep crimson faceted ruby
  let band=[[5,6,13],[6,4,15],[7,4,15],[8,4,15],[9,5,14],[10,6,13],[11,7,12],[12,8,11]]
  S.part(band,'#cfa038',{light:.28,dark:-.34,line:-.8})
  S.rect(7,9,6,3,'#1b1f24');S.rect(8,10,4,2,'#342c24')
  let head=[[2,5,14],[3,4,15],[4,3,16],[5,3,16],[6,3,16],[7,4,15],[8,5,14]]
  S.part(head,'#e0b446',{light:.28,dark:-.32,line:-.78})
  S.box(6,3,8,5,'#a81d29',0,{light:.26,dark:-.4,line:-.68})
  S.rect(8,4,4,2,'#e34652');S.set(8,4,'#ffd2d8');S.set(12,6,'#5c0b13')
 }else if(key==='Star sapphire'){
  // Cushion-cut royal blue sapphire in platinum 4-prong cradle with 6-ray star glint
  let rows=[[2,6,13],[3,4,15],[4,3,16],[5,2,17],[6,2,17],[7,2,17],[8,2,17],[9,2,17],[10,3,16],[11,4,15],[12,6,13]]
  S.part(rows,'#285ab8',{light:.3,dark:-.42,line:-.82})
  S.rect(5,4,9,7,'#3c7be0');S.rect(7,5,5,5,'#5da0fa')
  // Platinum prong tips at corners
  for(let [px,py] of [[4,3],[15,3],[4,11],[15,11]]){S.set(px,py,'#dbe4ec');S.set(px,py+(py<7?1:-1),'#8796a4')}
  // Crisp 6-rayed asterism star
  S.rect(6,7,8,1,'#b8e2ff');S.rect(9,4,2,7,'#b8e2ff')
  S.set(7,5,'#9cd4ff');S.set(12,9,'#9cd4ff');S.set(12,5,'#9cd4ff');S.set(7,9,'#9cd4ff')
  S.rect(9,7,2,1,'#ffffff')
 }else{
  // Pressed kilo cocaine brick wrapped in scuffed film & beige packing tape + torn powder corner
  S.box(2,3,16,10,'#dcdad0',0,{light:.22,dark:-.28,line:-.78})
  S.rect(3,4,14,2,'#f2f1eb');S.rect(3,11,14,1,'#aaa79c')
  // Crossed beige parcel tape straps
  S.rect(8,3,4,10,'#b59e66');S.rect(9,3,2,10,'#cbb67e');S.rect(8,11,4,1,'#7d6b42')
  S.rect(2,7,16,2,'#9c8856');S.rect(2,7,16,1,'#bca66e')
  // Subtle film creases & exposed white powder corner + contraband ink stamp
  S.rect(4,5,3,2,'#ffffff');S.set(5,5,'#ffffff')
  S.rect(13,4,2,2,'#282e36');S.set(14,5,'#545c66')
 }
 let out=S.canvas(false,0)
 valuableSprites.set(key,out)
 return out
}
function gearComparison(q,kit=p){
 if(!q)return
 let rows=[],title,tone
 if(q.type==='wear'){
 let g=kit.kit[q.slot];title=q.name;tone=rarities[q.tier]?.color
 rows=[['Guard %',q.guard,g?.guard],['Durability',Math.ceil(q.life),g?Math.ceil(g.life):null],['Max',q.max,g?.max],['Weight kg',+gearKg(q).toFixed(2),g?+gearKg(g).toFixed(2):null,true]]
 }else if(q.type==='melee'){
 let g=meleeGear[q.index],b=meleeGear[p.melee?.index];title=g.name;tone=rarities[g.tier]?.color;rows=[['Damage',g.damage,b?.damage],['Reach',g.reach,b?.reach],['Uses',q.uses,p.melee?.uses]]
 }else if(q.type==='wall'||q.type==='dropped'){
 let i=q.i,j=kit[slotOf(i)];title=guns[i][0];tone=rarity(i).color
 rows=[['Volley',k=>Math.round(power(k)*guns[k][5])],['RPM',k=>Math.round(60/delay(k))],['Capacity',cap],['Reload s',k=>+reloadTime(k).toFixed(2),true]].map(([s,f,lower])=>[s,f(i),j==null?null:f(j),lower])
 }else return
 return {title,tone,rows}
}
function statChange(n,b,lower){
 return b==null?0:Math.sign(n-b)*(lower?-1:1)
}
function comparison(q){
 const data=gearComparison(q)
 if(!data)return
 let {title,tone,rows}=data
 // Compact card: rarity-coloured title and edge, stat rows with held vs new.
 tone=tone||'#f2f2ea'
 let tw=w=>textSprite(String(w),12,'#fff').w,nameW=Math.max(...rows.map(r=>tw(r[0]))),colW=Math.max(28,...rows.flatMap(r=>[tw(r[2]??'–'),tw(r[1])+8]))
 let W=Math.max(tw(title)+colW*2+30,nameW+colW*2+22),H=19+rows.length*10
 let x=Math.round(clamp(mouse.x+20+W>954?mouse.x-W-20:mouse.x+20,6,960-W-6)),y=Math.round(clamp(mouse.y-H<52?mouse.y+22:mouse.y-H-12,40,470-H))
 box(x,y,W,H,'#071015ee');box(x,y,2,H,tone);box(x,y,W,1,tone);box(x+2,y+14,W-2,1,'#ffffff12')
 label(title,x+6,y+10,12,tone)
 label('HELD',x+W-6-colW-6,y+10,12,'#7f8b92','right');label('NEW',x+W-6,y+10,12,'#7f8b92','right')
 rows.forEach(([name,n,b,lower],i)=>{
  const v=y+24+i*10,change=statChange(n,b,lower)
  label(name,x+6,v,12,'#d6dcd8')
  label(b??'–',x+W-6-colW-6,v,12,'#9aa6ad','right')
  label((change>0?'↑':change<0?'↓':'')+n,x+W-6,v,12,change>0?'#86dbac':change<0?'#ff846a':'#f2f2ea','right')
 })
}
