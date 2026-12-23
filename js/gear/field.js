// Permanent quartermaster unlocks. Armor itself remains at risk on deployment.
const fieldCatalog=[
 ['Day pack',0,0,.6,'Light canvas. Three utility slots before skills.'],
 ['Patrol pack',145,2,1.7,'Two extra utility slots. A compact pack for longer patrols.'],
 ['Expedition ruck',325,4,3.2,'Four extra utility slots. Extra capacity adds weight.'],
 ['Filter mask',160,0,.65,'Sealed optics cut smoke obscuration by 65% and reduce fog haze by 40%.'],
 ['Padded liner',210,0,1.15,'Reinforced clothing reduces damage to worn gear by 20%.'],
 ['Pathfinder',0,5,3.6,'Radio harness and reinforced side pockets. Extract wearing it to unlock.'],
 ['Blacksite',0,6,4.1,'Heavy frame with six additional utility slots. Extract wearing it to unlock.'],
 ['Courier pack',55,1,1.1,'Waxed canvas with one extra utility slot.']
]
// Stable catalog ID → columns, rows, gun rarity index.
const packSpecs={0:[5,4,0],7:[5,5,0],1:[6,5,1],2:[6,6,2],5:[7,6,3],6:[8,6,4]}
function currentPack(){return (!inBase() && p?.foundPack) || rig().pack}
function packCapacity(id=currentPack()){const [w,h]=packSpecs[id];return w*h}
function componentCount(){return (p.components||[]).reduce((a,b)=>a+b,0)}
function packUsed(){return supplyCount()+componentCount()+(p.valuables?.length||0)+(p.decorLoot?.length||0)}
function packFull(){return packUsed()>=packCapacity()}
function utilityFull(){return carried()>=bagSize()||packFull()}
function raidOnly(i){return packSpecs[i]?.[2]>=3}
function takeBackpack(q){
 const k=floorGuns.indexOf(q),id=q.index
 if(k<0||!raidOnly(id))return
 if(currentPack()===id)return say('Already wearing this pack')
 if(packUsed()>packCapacity(id)||carried()>3+p.pouch+fieldCatalog[id][2])return say('Unload items first')
 floorGuns.splice(k,1)
 if(p.foundPack!=null)putOnFloor({...q,index:p.foundPack},false)
 p.foundPack=id
 playFX('cloth',.5);say(fieldCatalog[id][0]+' equipped · Extract to keep')
}
function rig(){
 return outpost().rig??={pack:0,owned:[true],active:[]}
}
function fieldActive(i){return packSpecs[i]?currentPack()===i:!!rig().active[i]}
const fieldLevel=[1,2,4,3,4,0,0,1]
function fieldLocked(i){return !rig().owned[i]&&(raidOnly(i)||facilityRank(6)+1<fieldLevel[i])}
function selectField(i){
 const r=rig(),g=fieldCatalog[i]
 if(!inBase()||!g||fieldLocked(i)||packSpecs[i]&&(packedTotal()>packCapacity(i)||packedCount()>packLimit()+g[2]-fieldCatalog[r.pack][2]))return
 if(!r.owned[i]){
  if(!spend(g[1]))return
  r.owned[i]=true
 }
 if(packSpecs[i])r.pack=i
 else r.active[i]=!r.active[i]
 saveProfile();quartermaster()
}
function fieldSprite(i){
 return zSpr('field'+i,44,36,S=>{
  const line='#0a1015',metal='#a4adb0',strap='#242d30',trim='#d5ad65'
  if(i===3){
   S.box(10,3,24,25,'#414b50',5);S.box(12,6,20,12,line,3)
   for(const x of [13,23]){
    S.box(x,7,8,9,'#49748a',2);S.rect(x+1,8,5,1,'#bfdad9');S.rect(x+1,9,2,3,'#81b2b7')
   }
   for(const x of [5,27]){
    S.box(x,19,12,12,strap,3);S.box(x+2,21,8,8,'#687474',2)
    for(let j=0;j<3;j++)S.rect(x+3,22+2*j,6,1,line)
    S.rect(x+2,28,8,1,trim)
   }
   S.box(17,17,10,15,'#303839',3);S.box(19,21,6,6,metal,2);S.rect(20,23,4,2,line)
   return
  }
  if(i===4){
   for(let x of [5,27])S.box(x,5,12,23,'#5a696d',3)
   S.box(12,4,20,29,'#424f56',2);S.box(17,2,10,7,line,3)
   for(let y=10;y<31;y+=4)S.box(13,y,18,4,'#687578',1)
   S.rect(21,8,2,24,strap);S.rect(21,10,2,4,trim);return
  }
  const base=['#797455','#496150','#566476',,, '#536354','#343e49','#895d40'][i],edge=['#a79a71','#72876d','#85919d',,, '#909678','#697584','#bd9160'][i]
  S.box(17,1,10,6,strap,2);S.rect(19,3,6,3,line)
  S.box(10,4,24,30,base,4)
  if(i)for(const x of [4,32]){
   S.box(x,14,8,17,base,2);S.box(x,14,8,6,edge,1);S.rect(x+3,17,2,11,strap);S.rect(x+3,21,2,2,metal)
  }
  S.box(12,14,20,17,base,2)
  for(let y=17;y<30;y+=4)for(let x=13;x<31;x+=5)S.rect(x,y,4,2,strap)
  S.box(10,6,24,9,edge,2)
  if(i===2)S.box(6,3,32,8,'#88816c',3)
  for(const x of [14,27]){
   S.rect(x,4,3,26,strap);S.box(x-1,13,5,5,metal,1);S.rect(x,14,3,2,line)
  }
  if(i===7)for(let j=0;j<20;j++)S.rect(30-j,9+j,3,2,'#d2b68c')
  if(i===5){
   S.rect(6,1,2,16,line);S.box(3,10,8,14,strap,2);S.rect(5,12,4,3,'#91bcb0')
   for(let y=17;y<23;y+=2)S.rect(5,y,4,1,line)
   S.box(18,20,8,6,'#443752',1);S.rect(19,22,6,2,'#b399ca')
  }
  if(i===6){
   S.box(4,2,36,9,metal,3);S.box(5,3,34,7,'#515c60',2)
   for(const x of [9,30]){S.rect(x,2,4,9,line);S.rect(x,6,4,2,trim)}
   S.box(12,19,20,12,line,2);S.box(13,20,18,9,base,2)
   for(const x of [15,21,27])S.rect(x,21,2,7,edge)
   S.rect(19,23,6,3,trim)
  }
  S.rect(19,9,6,3,strap);S.rect(20,10,4,1,trim)
 })
}
function fieldMarket(i){
 const r=rig(),g=fieldCatalog[i],owned=r.owned[i],on=fieldActive(i)
 const blocked=packSpecs[i]&&(packedTotal()>packCapacity(i)||packedCount()>packLimit()+g[2]-fieldCatalog[r.pack][2])
 const image=j=>`<img class="spr" src="${fieldSprite(j).toDataURL()}">`
 const tiles=[0,7,1,2,5,6,3,4].map(j=>{const [name,cost]=fieldCatalog[j];return tile(`qmPick(${j})`,i===j,rarities[packSpecs[j]?.[2]]?.color||'#9bc8b5',image(j),name,fieldActive(j)?'EQUIPPED':fieldLocked(j)?raidOnly(j)?'RAID ONLY':'LV '+fieldLevel[j]:r.owned[j]?'OWNED':'◈ '+cost,fieldActive(j))})
 const detail=`<div class="dHead" style="--tone:#9bc8b5"><small>FIELD GEAR · ${packSpecs[i]?rarities[packSpecs[i][2]].name+' BACKPACK':'PROTECTION'}</small><b>${g[0]}</b></div>
 <div class="dArt" style="--tone:#9bc8b5">${image(i)}</div>
 <div class="dStats">${bar('Weight',g[3]/4,g[3]+' kg')}${packSpecs[i]?bar('Grid',packCapacity(i)/48,packSpecs[i].slice(0,2).join(' × '))+bar('Utility slots',(3+g[2])/9,3+g[2]):''}</div>
 <p class="dNote">${g[4]}<br><br>${blocked?'Unpack supplies before switching.':'Permanent unlock. Heavy equipment slows movement. Moving costs no stamina.'}</p>
 <div class="dBuy"><span class="price">${owned?'OWNED':raidOnly(i)?'RAID ONLY':'◈ '+g[1]}</span><button class="go" onclick="selectField(${i})" ${fieldLocked(i)||blocked||on&&packSpecs[i]||!owned&&profile.coins<g[1]?'disabled':''}>${fieldLocked(i)?raidOnly(i)?'Find in raid':'Requires LV '+fieldLevel[i]:on?packSpecs[i]?'Equipped':'Remove':owned?'Equip':'Buy & equip'}</button></div>`
 return {tiles,detail}
}
function gearKg(g){
 return ({vest:2.6,helmet:.85,boots:.7,gloves:.2}[g.slot]||0)*(1+.16*g.tier)
}
function loadKg(){
 let kg=fieldCatalog[currentPack()][3]+supplyCount()*.35+(fieldActive(3)?.65:0)+(fieldActive(4)?1.15:0)
 kg+=componentCount()*.25+(p.components?.[0]||0)*.7+(p.valuables?.length||0)*.45+(p.decorLoot?.length||0)*1.5
 for(const slot of wearSlots)if(p.kit[slot])kg+=gearKg(p.kit[slot])
 return kg
}
function loadPace(){
 if(inBase())return 1
 return 1-Math.min(.22,Math.max(0,loadKg()-4)*.012)
}
const staminaCosts={melee:12,heavy:24,build:15,vault:18,slide:22}
function exert(action){
 const cost=staminaCosts[action]
 if((p.stamina??100)<cost){say('Need '+cost+' stamina');return false}
 p.stamina=(p.stamina??100)-cost
 p.lastExertion=time
 return true
}
function staminaRate(){return 1+.25*skillLevel('m_endurance')}
function staminaDelay(){return 8-(p.ranks?.['Catch breath']||0)}
function recoverStamina(dt){
 if(!(p.stamina<100))return
 // Only credit the part of this frame after the cooldown expires.
 const elapsed=Math.min(dt,time-p.lastExertion-staminaDelay())
 if(elapsed>0)p.stamina=Math.min(100,p.stamina+staminaRate()*elapsed)
}
function startSlide(){
 if(p.h<=0||p.slide||p.vaulting||tearing||spectating()||time<p.nextSlide)return
 const angle=vaultDirection(),x=Math.cos(angle),y=Math.sin(angle)
 const blockedAhead=playerBlocked(p.x+x*3,p.y+y*3)
 if(blockedAhead&&((Math.abs(x)<.01||playerBlocked(p.x+x*3,p.y))&&(Math.abs(y)<.01||playerBlocked(p.x,p.y+y*3))))return
 if(!exert('slide'))return
 p.slide={x,y,t:0}
 p.nextSlide=time+.65
 playFX('slideCloth',.48,p,.94)
}
function advanceSlide(dt){
 const s=p.slide,t=Math.min(1,s.t+dt/.18)
 // Allow a shallow correction without reversing momentum.
 if(keys.w||keys.a||keys.s||keys.d){
  const a=Math.atan2(s.y,s.x),delta=vaultDirection()-a
  const angle=a+clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*3,dt*3)
  s.x=Math.cos(angle);s.y=Math.sin(angle)
 }
 // Ease out across 64 world units. Short collision steps prevent tunneling.
 let distance=64*((1-s.t)**2-(1-t)**2)
 s.t=t
 while(distance>0){
  const d=Math.min(3,distance),x=p.x,y=p.y
  move(s.x*d,s.y*d,true)
  const u=p.x-x,v=p.y-y,actual=Math.hypot(u,v)
  if(actual<.08*d){p.slide=null;return}
  // Follow the wall tangent after a glancing hit.
  if(actual<d*.99){s.x=u/actual;s.y=v/actual;distance*=.82}
  distance-=d
 }
 if(t>=1)p.slide=null
}
function plateSet(g){
 return g.plates??=Array.from({length:Math.min(3,1+Math.floor((g.tier+1)/2))},()=>24+6*g.tier)
}
function armorInfo(g){
 return gearKg(g).toFixed(1)+' kg'+(g.slot==='vest'?' · Plates '+plateSet(g).map(Math.ceil).join(' / ')+' HP':'')
}
