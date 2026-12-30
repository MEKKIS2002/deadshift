// Stable save indices. The first three match the original safehouse inventory.
const components=[
 ['Car battery',1,'Trunks, toolboxes and freight.','Shard or recycle for salvage.'],
 ['Circuit board',1,'Desks, servers and ticket kiosks.','Tripod, Echo beacon or pipe bomb.'],
 ['Medical gauze',0,'Medical cases, cabinets and luggage.','Dressings and field medicine.'],
 ['Cotton cloth',0,'Wardrobes, luggage and crew lockers.','Veil XL'],
 ['Steel spring',1,'Toolboxes, ammunition crates and gun lockers.','Shard'],
 ['Optical lens',2,'Evidence, security gear and passenger luggage.','Tripod camera'],
 ['Copper wire',0,'Trunks, toolboxes, desks and freight.','Echo beacon'],
 ['Antiseptic',1,'Medicine cabinets, nightstands and pharmacy stock.','Regen gel'],
 ['Injector',2,'Medical cases, first aid and pharmacy stock.','Pulse shot'],
 ['Trauma foam',2,'Trauma kits, medical cases and patrol trunks.','Rescue kit'],
 ['Control chip',3,'Server racks, security desks, kiosks and military cases.','Fourth pulse or Lifeline'],
 ['Servo motor',3,'Workbenches, toolboxes, freight and military cases.','Cold front or Backfeed']
].map(([name,tier,source,use])=>({name,tier,source,use,color:rarities[tier].color}))
const medicineNeeds=[[2],[2,7],[8],[2,9],[3],[3,4],[7,8],[7],[3],[2,4,9]]
const fittingNeeds=[[10],[11],[11],[10]]
// Each search rolls once. Specialist caches have better odds than general storage.
function materialPool(f){
 const name=f.name||''
 if(f.ambulance)return [2,7,8,9]
 if(mapName==='sunburn'){
  if(/Route 9 Auto|Repair shop/.test(inside(f.x,f.y)?.name))return [4,6,11,0]
  if(/laundry|cleaning|luggage|suitcase/i.test(name))return [3,2]
 }
 if(/garage|body shop|workshop|maintenance/i.test(inside(f.x,f.y)?.name))return [4,6,11,0]
 if(cars.includes(f))return f.police?[0,6,9,5]:[0,6,4]
 if(/epic military case/i.test(name))return [10,11,5,9]
 if(/trauma|first.?aid|medical case|pharmacy|med rack|medicine cabinet|medical cabinet/i.test(name))return [2,7,8,9]
 if(/server|network bench|security desk|ticket kiosk|ATM|copier|breaker panel|register/i.test(name))return [1,6,10]
 if(/toolbox|motor|trunk|workbench|freight|cargo crate|equipment shelf|armorer bench/i.test(name))return [0,4,6,11]
 if(/evidence|tactical|inspection tray|contraband|seized|equipment crate/i.test(name))return [5,1,10]
 if(/ammo crate|gun locker|gun rack|weapon locker|cleaning bench|ordnance/i.test(name))return [4,5]
 if(/luggage|seat pocket/i.test(name))return [3,2,5]
 if(/wardrobe|crew locker|washer/i.test(name))return [3]
 if(/filing cabinet|teller drawer/i.test(name))return []
 if(/nightstand|cabinet|drawer|bathroom|vanity|sink counter/i.test(name))return [2,7]
 if(/locker/i.test(name)||f.police)return [1,3,5]
 if(/desk|computer|electr/i.test(name))return [1,6]
 return []
}
function findComponent(f,roll=rnd(1)){
 rollRoomKey(f)
 const pool=materialPool(f)
 const factor=.70*(mapName==='westbridge'?1.25:1)*(/epic military case/i.test(f.name)?3:/medical case|pharmacy|first.?aid|trauma|server|network bench|medicine cabinet|med rack|armorer bench/i.test(f.name)?1.8:1)
 for(const j of pool){
  const a=components[j]
  roll-=[.17,.115,.065,.032][a.tier]*factor*(a.tier?qualityFactor():1)
  if(roll>=0)continue
  putOnFloor({...dropSpot(),type:'component',index:j,angle:rnd(.5)-.25})
  return j
 }
}
function takeComponent(q){
 if(packFull())return say('Backpack full')
 const i=floorGuns.indexOf(q),j=q.index,a=components[j]
 if(i<0||!a)return
 floorGuns.splice(i,1)
 p.components??=[]
 p.components[j]=(p.components[j]||0)+1
 pocketLoot(q)
}
function hasMaterials(s,ids){return ids.every(j=>s.materials[j]>0)}
function spendMaterials(s,ids){for(const j of ids)s.materials[j]--}
function recipeCost(s,cost,ids,base=null){
 const line=(name,n,need,hint='')=>`<span class="${n<need?'missing':''}" title="${hint}">${name} · ${n} / ${need}</span>`
 return '<span class="ingredients">'+(cost?line('Salvage',s.parts,cost):'')+ids.map(j=>line(components[j].name,s.materials[j],1,components[j].source)).join('')+(base==null?'':line(items[base][0],s.supplies[base],1))+'</span>'
}
function craftFromStorage(j){
 if(j>=7&&j<=9)clinicTab=0
 else benchMode=j>=10?1:0
 facilityPage(j>=7&&j<=9?2:1)
}
function materialShelf(s){
 return '<section class="matStock">'+components.map((a,j)=>!s.materials[j]?'':`<button style="--tier:${a.color}" onclick="stashPage('Materials','m${j}')" title="${a.name} · ${rarities[a.tier].name} · ${a.source}"><img src="${componentIcon(j)}"><span>${a.name}</span><strong>${s.materials[j]}</strong></button>`).join('')+'</section>'
}

const staticSources=new WeakMap()
function staticIcon(k){
 if(!staticSources.has(k))staticSources.set(k,k.toDataURL())
 return staticSources.get(k)
}
// Integer scanlines keep metal rims and glass highlights sharp at inventory scale.
function materialSprite(j){
 const k=document.createElement('canvas');k.width=60;k.height=48
 const g=k.getContext('2d'),ink='#09121b',steel='#617584',white='#d4e5df',gold='#e69843'
 function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function block(x,y,w,h,c){
  r(x-2,y-2,w+4,h+4,ink);r(x,y,w,h,c)
  r(x,y,w,2,'#ffffff55');r(x,y,2,h,'#ffffff33')
  r(x+w-3,y,3,h,'#08112255');r(x,y+h-3,w,3,'#08112266')
 }
 function disc(x,y,d,c){
  for(let i=-d;i<=d;i++){const a=Math.floor(Math.sqrt(d*d-i*i));r(x-a,y+i,2*a+1,1,c)}
 }
 r(9,39,43,3,'#03070b88')
 if(j===3){
  for(let i=0;i<3;i++){
   const x=8+i*2,y=30-i*10
   block(x,y,40-i*2,10,['#5b727d','#819698','#a3b6af'][i])
   for(let a=4;a<34;a+=5)r(x+a,y+5,3,1,white)
   r(x+2,y+2,3,5,'#44515a')
  }
  block(29,7,9,34,'#9a6138');block(28,18,11,9,gold);r(30,21,7,3,ink)
 }else if(j===4){
  for(let i=0;i<6;i++)for(let t=0;t<20;t++){
   const x=6+i*7+Math.floor(t/3)
   r(x,14+t,7,1,ink);r(x+2,14+t,4,1,t<5?white:t<15?steel:'#354352')
  }
  for(let i=0;i<6;i++)for(let t=0;t<22;t++){
   const x=13+i*7-Math.floor(t/3)
   r(x-2,13+t,7,1,ink);r(x,13+t,4,1,t<3?steel:t<8?white:t<16?'#93a8b1':steel)
  }
 }else if(j===5){
  block(10,13,36,23,steel)
  for(let x=9;x<27;x+=3)r(x,12,2,25,ink)
  ;[ink,steel,white,ink,'#376687','#112d50','#0b1934'].forEach((c,i)=>disc(34,23,[19,17,16,15,12,10,7][i],c))
  disc(29,17,4,'#70ceea');r(27,14,5,3,white);r(39,28,4,2,'#5997cc')
 }else if(j===6){
  block(16,10,27,28,'#813d22')
  for(let y=11;y<37;y+=3){r(16,y,27,2,'#ce682e');r(20,y,8,2,'#ffbf65');r(33,y,4,1,gold)}
  for(const y of [6,36])block(11,y,37,6,steel)
  r(41,26,12,2,gold);r(51,20,2,7,gold);r(51,16,2,4,white)
 }else if(j===10){
  for(let a=0;a<8;a++){r(15+a*4,4,2,40,gold);r(10,9+a*4,40,2,gold)}
  block(14,8,32,32,'#36635b');block(19,13,22,22,'#36324f')
  for(let a=0;a<4;a++){r(22,17+a*4,8+a*2,1,'#9887bc');r(33+a,17,2,3,gold)}
  disc(17,11,1,white)
 }else if(j===11){
  r(4,10,17,3,'#d85935');r(4,13,3,14,'#d85935');r(9,15,12,3,'#5393cf')
  block(12,32,34,8,steel);block(12,12,27,22,'#92724c')
  for(let a=0;a<5;a++)r(16+a*4,17,2,13,ink)
  disc(38,23,15,ink);disc(38,23,13,steel);disc(38,23,9,ink);disc(38,23,7,'#a3b4b3')
  block(38,20,17,7,white);r(49,20,2,7,steel)
 }else{
  const pen=j===8,w=pen?12:24,x=30-w/2
  block(x+3,9,w-6,10,steel)
  block(x,15,w,26,j===7?'#a74e22':pen?'#a2b7c4':'#258980')
  block(x+2,5,w-4,7,pen?gold:white)
  if(j===9){r(27,2,18,4,ink);r(28,2,16,2,steel)}
  if(pen){
   r(26,19,8,16,ink);r(27,20,3,14,'#68cbe3')
   for(let y=21;y<35;y+=4)r(31,y,3,1,white)
   r(26,37,8,4,gold);r(29,42,2,4,steel)
  }else{
   r(x+1,21,w-2,14,white);r(28,23,4,10,'#ae3e30');r(25,26,10,4,'#ae3e30')
   r(x+3,16,3,20,'#ffffff55');r(x+w-5,17,3,21,'#15242d55')
  }
 }
 return k
}
