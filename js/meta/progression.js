// Keep grid, clinic and bunk at their original 0–2 range for saved games.
const facilityNames=[...rooms,'Radio room']
const legacyRanks=[null,null,'clinic','grid','bunk',null]
const blueprintCalls=[2,1,4,0,3,5]
const installations=[
 [['Sorting bins','Recycle batteries for 5 salvage.',6],['Strip bench','Recycle batteries for 6 salvage.',4],['Copper separator','Recycle batteries for 7 salvage.',1],['Recovery press','Recycle batteries for 8 salvage.',11]],
 [['Tool rail','Veil XL costs 1 less salvage.',4],['Machinist vise','Shard costs 1 less salvage.',6],['Optics station','Tripod cameras cost 1 less salvage.',5],['Signal mill','Echo beacons cost 1 less salvage.',11]],
 [['Treatment cot','Gain 5 maximum HP.',2],['Cardiac monitor','Gain another 5 maximum HP.',7],['IV stand','Gain another 5 maximum HP.',8],['Trauma unit','Gain another 5 maximum HP.',9]],
 [['Breaker panel','Grid 1 opens two gun slots and weapon fittings.',6],['Cooling bank','Grid 2 opens the final two gun slots.',0],['Load regulator','Recover 1 extra salvage per extraction.',1],['Backup inverter','Recover another 1 salvage per extraction.',10]],
 [['Cot & linen','Move 1.5% faster in raids.',3],['Insulated bunk','Gain another 1.5% movement speed.',3],['Reading lamp','Gain another 1.5% movement speed.',6],['Climate control','Gain another 1.5% movement speed.',11]],
 [['Signal filter','Earn 5 extra coins per contract.',6],['Receiver array','Earn another 5 coins per contract.',1],['Relay console','Earn another 5 coins per contract.',5],['Long-range uplink','Earn another 5 coins per contract.',10]]
]
function facilityRank(i,s=outpost()){
 return Math.max(s.ranks?.[i]||0,legacyRanks[i]?s[legacyRanks[i]]:0)
}
function utilityCost(j){return specialPlans[j][4]-Number(facilityRank(1)>j)}
function upgradePlan(i,s){
 const rank=facilityRank(i,s)
 if(rank>=4)return null
 const [name,effect,id]=installations[i][rank],legacy=rank<2&&legacyRanks[i]
 const coins=legacy?0:[20,45,75,120][rank],parts=legacy?(i===4?5:6):[3,5,8,12][rank]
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
 const s=stores(),rank=facilityRank(i,s),a=upgradePlan(i,s),call=blueprintCalls[i]
 const menu=facilityNames.map((name,j)=>`<button class="${j===i?'current':''}" onclick="upgradePage(${j})">${name}<span>${facilityRank(j,s)+1} / 5</span></button>`).join('')
 const steps=installations[i].map(([name,effect],j)=>`<div class="${j<rank?'built':j===rank?'next':''}"><small>LV 0${j+2}</small><div><b>${name}</b><p>${effect}</p></div><em>${j<rank?'INSTALLED':j===rank?'NEXT':'LOCKED'}</em></div>`).join('')
 const cost=(n,total,label)=>`<span class="${n>total?'short':''}">${label} <b>${total} / ${n}</b></span>`
 const price=a?[a.coins?cost(a.coins,profile.coins,'Coins'):'',cost(a.parts,s.parts,'Salvage'),...a.ids.map(j=>cost(1,s.materials[j],components[j].name))].join(''):''
 hubFrame('Facility upgrades','Engineering',`<div class="buildRooms"><nav><small>BASE SYSTEMS</small>${menu}</nav>
 <article><small>NORTHLINE &nbsp; / &nbsp; INSTALLATION 0${i+1}</small><h2>${facilityNames[i]} <span>LV 0${rank+1}</span></h2>
 <div class="buildScene"><img src="${serviceArt(i)}"></div>
 <button class="blueprint" onclick="radioPage(${call})"><small>LEVEL 5 BLUEPRINT · ${s.done[call]?'FILED':'RADIO'}</small>${contracts[call][0]} →</button></article>
 <section><small>PERMANENT UPGRADES</small>${steps}<footer>${a?`<div>${price}</div>${a.ids.length?`<p>Find ${components[a.ids[0]].name.toLowerCase()} · ${components[a.ids[0]].source}</p>`:''}<button class="go" ${a.lock?'disabled':''} onclick="installRoom(${i},${rank})">${a.lock||'Install '+a.name+' ▶'}</button>`:'All systems installed'}</footer></section></div>`,tabBtn(false,'Back to '+facilityNames[i],i===5?'radioPage()':'facilityPage('+i+')'))
}
