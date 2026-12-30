// Keep grid, clinic and bunk at their original 0–2 range for saved games.
const facilityNames=[...rooms,null,'Quartermaster']
const legacyRanks=[null,null,'clinic','grid','bunk',null]
const blueprintCalls=[2,1,4,0,3]
const installations=[
 [['Sorting bins','Recycle batteries for 5 salvage.',6],['Strip bench','Recycle batteries for 6 salvage.',4],['Copper separator','Recycle batteries for 7 salvage.',1],['Recovery press','Recycle batteries for 8 salvage.',11]],
 [['Tool rail','Unlock Shard and Echo. Veil XL no longer needs cloth.',4],['Machinist vise','Unlock Backfeed and Lifeline. Shard no longer needs a spring.',6],['Optics station','Tripod cameras no longer need a lens.',5],['Signal mill','Echo beacons no longer need wire.',11]],
 [['Treatment cot','+5 HP, Regen gel, Pulse shot, Trauma splint and Recovery drip.',2],['Cardiac monitor','+5 HP, Rescue kit and Field triage.',7],['IV stand','Gain another 5 maximum HP.',8],['Trauma unit','Gain another 5 maximum HP.',9]],
 [['Breaker panel','Grid 1 opens two gun slots and weapon fittings.',6],['Cooling bank','Grid 2 opens the final two gun slots.',0],['Load regulator','Recover 1 extra salvage per extraction.',1],['Backup inverter','Recover another 1 salvage per extraction.',10]],
 [['Cot & linen','Furnish the bunk corner.',3],['Insulated bunk','Cosmetic room upgrade.',3],['Reading lamp','Cosmetic room upgrade.',6],['Climate control','Cosmetic room upgrade.',11]],
 [], // Retired radio slot. Preserve Quartermaster save index 6.
 [['Patrol stock','Uncommon weapons, patrol pack and patrol utility vest.',6],['Specialist stock','Rare weapons, rescue utility vest and filter mask.',1],['Expedition stock','Epic weapons, expedition ruck and padded liner.',10]]
]
function refundRadioUpgrades(){
 const s=stores(),level=s.ranks?.[5]
 if(!level)return
 for(let j=0;j<Math.min(level,4);j++){
  profile.coins+=coinsFromLegacy([20,45,75,120][j])
  s.parts+=[3,5,8,12][j]
  s.materials[[6,1,5,10][j]]++
 }
 delete s.ranks[5]
 saveProfile()
}
function facilityRank(i,s=outpost()){
 if(i===5)return 0
 return Math.max(s.ranks?.[i]||0,legacyRanks[i]?s[legacyRanks[i]]:0)
}
function utilityNeeds(j,s){const ids=specialPlans[j][3];return facilityRank(1,s)>j?ids.slice(0,1):ids}
function upgradePlan(i,s){
 const rank=facilityRank(i,s)
 if(rank>=installations[i].length)return null
 const [name,effect,id]=installations[i][rank],legacy=rank<2&&legacyRanks[i]
 const coins=legacy?0:coinsFromLegacy([20,45,75,120][rank]),parts=legacy?(i===4?5:6):[3,5,8,12][rank]
 const ids=legacy?[]:[id],call=blueprintCalls[i]
 const grid=legacy&&i!==3?rank+1:0
 const lock=grid>s.grid?'Requires grid '+grid:rank===3&&!s.done[call]?'Blueprint required':profile.coins<coins||s.parts<parts||!hasMaterials(s,ids)?'Missing resources':''
 return {rank,name,effect,coins,parts,ids,lock,call,legacy}
}
function installRoom(i,rank){
 const s=stores(),a=upgradePlan(i,s)
 if(!inBase()||!a||a.lock||a.rank!==rank)return
 s.parts-=a.parts;profile.coins-=a.coins;spendMaterials(s,a.ids)
 if(a.legacy)s[a.legacy]=rank+1
 else{ s.ranks??={};s.ranks[i]=rank+1 }
 saveProfile();playFX('rack',.6);upgradePage(i)
}
function upgradeTab(i){return tabBtn(false,'Upgrades · LV '+(facilityRank(i)+1),'upgradePage('+i+')')}
function upgradePage(i){
 if(roomLocked(i))return
 if(!facilityNames[i])return
 const s=stores(),rank=facilityRank(i,s),a=upgradePlan(i,s),call=blueprintCalls[i]
 const available=i!==6&&fieldCalls(s,radioCycle()).includes(call)
 const menu=facilityNames.map((name,j)=>!name||roomLocked(j)||j===4&&i!==4?"":`<button class="${j===i?'current':''}" onclick="upgradePage(${j})">${name}<span>${facilityRank(j,s)+1} / ${installations[j].length+1}</span></button>`).join('')
 const steps=installations[i].map(([name,effect],j)=>`<div class="${j<rank?'built':j===rank?'next':''}"><small>LV 0${j+2}</small><div><b>${name}</b><p>${effect}</p></div><em>${j<rank?'INSTALLED':j===rank?'NEXT':'LOCKED'}</em></div>`).join('')
 const cost=(n,total,label)=>`<span class="${n>total?'short':''}">${label} <b>${money(total)} / ${money(n)}</b></span>`
 const price=a?[a.coins?cost(a.coins,profile.coins,'Coins'):'',cost(a.parts,s.parts,'Salvage'),...a.ids.map(j=>cost(1,s.materials[j],components[j].name))].join(''):''
 hubFrame('Facility upgrades','Engineering',`<div class="buildRooms"><nav><small>BASE SYSTEMS</small>${menu}</nav>
 <article><small>NORTHLINE &nbsp; / &nbsp; INSTALLATION 0${i+1}</small><h2>${facilityNames[i]} <span>LV 0${rank+1}</span></h2>
 <div class="buildScene"><img src="${serviceArt(i===6?1:i)}"></div>
 ${i===6?"":`<button class="blueprint" ${available&&insideVan()?'':'disabled'} onclick="radioPage(${call})"><small>LEVEL 5 BLUEPRINT · ${s.done[call]?'FILED':available?'VAN COMPUTER':'OFF AIR · ROTATES DAILY'}</small>${contracts[call][0]}${available&&insideVan()?' →':''}</button>`}</article>
 <section><small>PERMANENT UPGRADES</small>${steps}<footer>${a?`<div>${price}</div>${a.ids.length?`<p>Find ${components[a.ids[0]].name.toLowerCase()} · ${components[a.ids[0]].source}</p>`:''}<button class="go" ${a.lock?'disabled':''} onclick="installRoom(${i},${rank})">${a.lock||'Install '+a.name+' ▶'}</button>`:'All systems installed'}</footer></section></div>`,tabBtn(false,'Back to '+facilityNames[i],i===6?'quartermaster()':'facilityPage('+i+')'))
}
