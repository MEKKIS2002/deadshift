// Safehouse menus: quartermaster (loadout, supplies, companions), skill tree,
// the truck (map select), the range locker and the notice board.
// Also applies the profile (skills, purchased kit, companion) when a run starts.
const kitPrices={main:[45,90,160,260,400],side:[25,55,100,170,260]}
const armorPrices=[60,130,240],armorSlots=['helmet','vest','gloves','boots']
const supplyPrices=[12,8,6,25],supplyMax=3
const crewPrices=[[300,150,110],[420,180,140],[380,160,170]]
const raidMaps=[
 {id:'city',name:'Blackwater',sub:'Flooded city · night · storm',text:'Downtown, the harbour, the precinct and the bank. Three ways out: a quiet fishing boat (wave 2), the west landing zone (wave 7) and the evac pad in the north-east (wave 13).',open:true},
 {id:'isle',name:'Harbor Isle',sub:'Container port',text:'Cranes, ships and a fog that never lifts.',open:false},
 {id:'mall',name:'Pinewood Mall',sub:'Shopping centre',text:'Three floors, one generator and a lot of dark stores.',open:false}
]
const money=n=>Math.round(n).toLocaleString('en-US')
function byName(list,name){return list.slice().sort((a,b)=>name(a).localeCompare(name(b)))}
function hubFrame(title,tag,body,tabs=''){
 screen('hub',`<section class="hub"><header><div><div class="k">NORTHLINE FREIGHT / ${tag}</div><h2>${title}</h2></div>
 <div class="purse"><span class="coin">◈ ${money(profile.coins)}</span><span class="xp">EXP ${money(profile.exp)}</span></div>
 <button onclick="play()">Close [E]</button></header>${tabs}<div class="hubBody">${body}</div></section>`)
}
// ------------------------------------------------------------------ quartermaster
let qmTab=0
function quartermaster(tab=qmTab){
 qmTab=tab
 let kit=profile.kit,tabs='<nav class="hubTabs">'+['Weapons','Armor & supplies','Companions'].map((t,j)=>`<button class="${j===tab?'on':''}" onclick="quartermaster(${j})">${t}</button>`).join('')+'</nav>'
 let body=''
 if(tab===0){
  let card=i=>{
   let side=sidearm(i),r=rarity(i),cost=kitPrices[side?'side':'main'][rarities.indexOf(r)],mine=kit[side?'side':'main']===i
   return `<div class="gunCard ${mine?'mine':''}" style="--tone:${r.color}"><img ${gunImg(i)}><b>${guns[i][0]}</b><small>${r.name} · ${side?'Sidearm':'Primary'}</small>
   <button ${mine||profile.coins<cost?'disabled':''} onclick="buyKitGun(${i})">${mine?'Owned':'◈ '+cost}</button></div>`
  }
  let ids=byName(guns.map((_,i)=>i).filter(i=>i>0),i=>guns[i][0])
  body=`<p class="hint">Weapons you buy come with you every run. Extract with one and you keep it (attachments are lost). Drop it, swap it or die, and it is gone. Buying another replaces the one you own (the old one sells back for half). Your P1911 comes along when you own no sidearm.</p>
  <div class="packed">${['main','side'].map(s=>kit[s]!=null?`<span>${s==='main'?'Primary':'Sidearm'}: <b>${guns[kit[s]][0]}</b> <button onclick="refundKit('${s}')">Sell back · ◈ ${Math.floor(kitPrices[s][rarities.indexOf(rarity(kit[s]))]/2)}</button></span>`:`<span>${s==='main'?'Primary':'Sidearm'}: <i>none owned</i></span>`).join('')}</div>
  <h4>Primary weapons</h4><div class="gunGrid">${ids.filter(i=>!sidearm(i)).map(card).join('')}</div>
  <h4>Sidearms</h4><div class="gunGrid">${ids.filter(i=>sidearm(i)).map(card).join('')}</div>`
 }else if(tab===1){
  kit.armor??={}
  body=`<p class="hint">Armor you buy is worn every run. Extract wearing it and it comes back fully repaired; lose it and it is gone. Supplies are used up each run.</p><h4>Armor</h4><div class="shelf">`+
  armorSlots.map(s=>`<div class="shelfItem"><img src="${gearIcon(wearable(s,Math.max(0,(kit.armor[s]||1)-1))).toDataURL()}"><b>${s[0].toUpperCase()+s.slice(1)}</b><small>${kit.armor[s]?rarities[kit.armor[s]-1].name+' owned':'None owned'}</small><div>`+
   armorPrices.map((c,t)=>`<button class="${kit.armor[s]===t+1?'on':''}" ${kit.armor[s]===t+1||profile.coins+(kit.armor[s]?Math.floor(armorPrices[kit.armor[s]-1]/2):0)<c?'disabled':''} onclick="buyArmor('${s}',${t})" style="--tone:${rarities[t].color}">${rarities[t].name} · ◈ ${c}</button>`).join('')+`</div></div>`).join('')+
  `</div><h4>Supplies</h4><div class="shelf">`+items.map((a,j)=>`<div class="shelfItem"><i class="itemDot" style="--tone:${a[3]}">${["✹","☁","⚡","✷"][j]}</i><b>${a[0]}</b><small>${a[2]}</small><div><span class="count">${kit.bag[j]} / ${supplyMax}</span><button ${kit.bag[j]>=supplyMax||profile.coins<supplyPrices[j]?'disabled':''} onclick="buySupply(${j})">◈ ${supplyPrices[j]}</button></div></div>`).join('')+'</div>'
 }else{
  let crew=profile.crew
  body=`<p class="hint">Hire companions with coins and upgrade them. Only one can come with you on a run.</p><div class="crewGrid">`+recruits.map((row,i)=>{
   let owned=crew.owned.includes(i),perks=crew.perks[i]||[false,false],eq=crew.equipped===i
   return `<div class="crewCard ${eq?'mine':''}" style="--tone:${['#ffc378','#74dfd5','#adc7ff'][i]}"><img src="${crewPortrait(i)}"><b>${row[0][0]}</b><small>${['Retriever','Air support','Engineer'][i]}</small><p>${row[0][2]}</p>`+
   (owned?`<button ${eq?'disabled':''} onclick="equipCompanion(${i})">${eq?'Coming with you':'Bring on next run'}</button>`:`<button ${profile.coins<crewPrices[i][0]?'disabled':''} onclick="hireCompanion(${i})">Hire · ◈ ${crewPrices[i][0]}</button>`)+
   [1,2].map(k=>`<button class="upg ${perks[k-1]?'on':''}" ${!owned||perks[k-1]||profile.coins<crewPrices[i][k]?'disabled':''} onclick="upgradeCompanion(${i},${k})"><span>${row[k][0]}${perks[k-1]?' ✓':' · ◈ '+crewPrices[i][k]}</span><small>${row[k][2]}</small></button>`).join('')+'</div>'
  }).join('')+'</div>'+(crew.equipped!=null?`<p class="hint"><button onclick="equipCompanion(null)">Leave companions at the safehouse</button></p>`:'')
 }
 hubFrame('Quartermaster','QUARTERMASTER',body,tabs)
}
function spend(n){if(profile.coins<n)return false;profile.coins-=n;playFX('coin',.5);saveProfile();return true}
// Owned weapons and armor live in profile.kit until a run takes them out.
// Selling back or replacing returns half the price.
function gunPrice(i){return kitPrices[sidearm(i)?'side':'main'][rarities.indexOf(rarity(i))]}
function buyKitGun(i){let s=sidearm(i)?'side':'main',old=profile.kit[s],back=old!=null?Math.floor(gunPrice(old)/2):0;if(profile.coins+back<gunPrice(i))return;profile.coins+=back;profile.kit[s]=null;if(spend(gunPrice(i)))profile.kit[s]=i;saveProfile();quartermaster(0)}
function refundKit(s){let i=profile.kit[s];if(i==null)return;profile.coins+=Math.floor(gunPrice(i)/2);profile.kit[s]=null;playFX('coin',.4);saveProfile();quartermaster(0)}
function buyArmor(s,t){let a=profile.kit.armor??={},had=a[s],back=had?Math.floor(armorPrices[had-1]/2):0;if(profile.coins+back<armorPrices[t])return;profile.coins+=back;delete a[s];if(spend(armorPrices[t]))a[s]=t+1;saveProfile();quartermaster(1)}
function buySupply(j){if(profile.kit.bag[j]<supplyMax&&spend(supplyPrices[j]))profile.kit.bag[j]++;saveProfile();quartermaster(1)}
function hireCompanion(i){if(spend(crewPrices[i][0])){profile.crew.owned.push(i);profile.crew.perks[i]=[false,false];if(profile.crew.equipped==null)profile.crew.equipped=i;saveProfile()}quartermaster(2)}
function upgradeCompanion(i,k){if(spend(crewPrices[i][k])){(profile.crew.perks[i]??=[false,false])[k-1]=true;saveProfile()}quartermaster(2)}
function equipCompanion(i){profile.crew.equipped=i;saveProfile();playFX('snap',.3);quartermaster(2)}
// ------------------------------------------------------------------ skill tree
function skillPage(note=''){
 let col=t=>`<div class="tree" style="--tone:${t.col}"><h3><i>${t.icon}</i> ${t.name}</h3>`+t.skills.map(s=>{
  let lv=skillLevel(s.id),maxed=lv>=s.max,locked=s.req&&skillLevel(s.req[0])<s.req[1],cost=maxed?0:s.cost[lv]
  let need=locked?'Requires '+skillById.get(s.req[0]).name+' '+s.req[1]:''
  return `<div class="skill ${maxed?'maxed':''} ${locked?'locked':''} ${s.perm?'perm':''}"><div class="sk"><b>${s.name}</b>${s.perm?'<em>PERMANENT</em>':''}</div>
  <div class="pips">${Array.from({length:s.max},(_,k)=>`<i class="${k<lv?'on':''}"></i>`).join('')}</div>
  <small>${maxed?skillText(s,s.max-1):skillText(s,lv)}${!Array.isArray(s.text)&&s.max>1?' · now '+lv+'/'+s.max:''}</small>
  <button ${maxed||locked||profile.exp<cost?'disabled':''} onclick="learnSkill('${s.id}')">${maxed?'Mastered':locked?need:'Learn · '+cost+' EXP'}</button></div>`
 }).join('')+'</div>'
 hubFrame('Skill tree','SURVIVAL NOTES',`<p class="hint">${note||'Exp comes from extractions: every '+EXP_PER_POINT+' points of score is 1 exp. Skills last forever.'}</p><div class="trees">${skillTrees.map(col).join('')}</div>`)
}
function learnSkill(id){if(buySkill(id)){playFX('rack',.4,null,1.2);playFX('coin',.35,null,1.4);skillPage(skillById.get(id).name+' improved.')}}
// ------------------------------------------------------------------ truck / map select
function truckPage(){
 let kit=profile.kit,eq=profile.crew.equipped
 let loadout=[kit.main!=null&&guns[kit.main][0],kit.side!=null&&guns[kit.side][0],...armorSlots.filter(s=>kit.armor?.[s]).map(s=>rarities[kit.armor[s]-1].name+' '+s),...items.map((a,j)=>kit.bag[j]?kit.bag[j]+'× '+a[0]:null),eq!=null&&recruits[eq][0][0]].filter(Boolean)
 hubFrame('Choose a map','NORTHLINE TRUCK',`<div class="maps">${raidMaps.map(m=>`<div class="mapCard ${m.open?'':'closed'}"><div class="mapArt ${m.id}"></div><b>${m.name}</b><small>${m.sub}</small><p>${m.text}</p>
 ${m.open?`<button class="go" onclick="deploy('${m.id}')">Deploy ▶</button>`:'<button disabled>Coming soon</button>'}</div>`).join('')}</div>
 <div class="loadout"><b>Going with you</b><span>P1911 · ${loadout.join(' · ')||'nothing extra packed'}</span></div>
 <p class="hint">Hold an extraction point to leave: boat 15 s (−50% rewards), west zone 30 s (−20%), evac pad from wave 13, 45 s (+15%, very loud). If you die, everything from the run is lost.</p>`)
}
function deploy(id){
 if(id!=='city')return
 playFX('rack',.5,null,.7)
 start()
}
// ------------------------------------------------------------------ range locker
function rangeLocker(){hubFrame('Range locker','WEAPON RANGE',armoryHTML(),'')}
// ------------------------------------------------------------------ notice board
function noticeBoard(){
 let h=profile.history
 hubFrame('Notice board','DAY 47',`<div class="board"><div class="note paper"><b>To whoever finds this place</b><p>The truck still runs. Fuel is in the red cans. Do not start the engine with the roller door open: they hear engines from blocks away.<br><br>Mara and Evie went for the bank vault on day 39. Jonas and Tor did not come back from the precinct.<br><br>If you make it to a landing zone, light a flare and hold. The pilot waits thirty seconds, no more.</p><i>— S.</i></div>
 <div class="note stats"><b>Your record</b><p>Runs: ${profile.runs} · Extractions: ${profile.extractions}<br>Best score: ${money(profile.bestScore)} ${profile.bestGrade?'· grade '+profile.bestGrade:''}</p>
 ${h.length?'<table>'+h.map(r=>`<tr><td style="color:${gradeColor(r.grade)}">${r.grade}</td><td>${money(r.score)}</td><td>wave ${r.wave}</td><td>${r.kills} kills</td></tr>`).join('')+'</table>':'<p>No extractions yet.</p>'}</div></div>
 <div class="saveBox"><b>Save</b><span>Progress is saved in this browser automatically. To move it to another browser or device, copy the save code and load it there.</span>
 <textarea id="saveCode" spellcheck="false" placeholder="Paste a save code here"></textarea>
 <div class="row"><button onclick="saveCodeOut()">Copy save code</button><button onclick="saveCodeIn()">Load save code</button><em id="saveMsg"></em></div></div>`)
}
function saveCodeOut(){let t=layer.querySelector('#saveCode'),code=exportSave();t.value=code;t.select();try{navigator.clipboard?.writeText(code)}catch{}layer.querySelector('#saveMsg').textContent='Copied'}
function saveCodeIn(){let ok=importSave(layer.querySelector('#saveCode').value);if(ok){noticeBoard();layer.querySelector('#saveMsg').textContent='Save loaded'}else layer.querySelector('#saveMsg').textContent='That code did not work'
}
// ------------------------------------------------------------------ run start
function applyProfile(){
 p.power*=skill.power();p.quick*=skill.reload();p.rate*=skill.rate();p.recoilSkill=skill.recoil();p.meleeSkill=skill.melee();p.reserveSkill=skill.reserve();p.execute=skill.execute()
 p.max+=skill.maxHp();p.h=p.max;p.regenSkill=skill.regen();p.medic=skill.medic();p.risk*=skill.armor();p.regenCap=skill.regenCap();p.secondWind=!!skillLevel('h_wind')
 p.speed*=skill.speed();p.sneakSkill=skill.sneak();p.vault=skill.vault();p.loadSkill=skill.load();p.ghost=skill.ghost()
 p.ammoSkill=skill.ammo();p.cashSkill=skill.cash();p.scrapSkill=skill.scrap();p.haggle=skill.haggle();if(skillLevel('l_pouch'))p.pouch++
 p.reserve[0]=reserveMax(0)
 let kit=profile.kit
 // Owned weapons and armor leave the stash for this run. They only come back if you extract with them.
 p.bought={main:kit.main,side:kit.side}
 for(let s of ['main','side'])if(kit[s]!=null){let i=kit[s];if(s==='side'&&p.side===0){delete p.ammo[0];delete p.reserve[0];p.side=null}installWeapon(i,cap(i),packs[i])}
 for(let s of armorSlots)if(kit.armor?.[s]){p.kit[s]=wearable(s,kit.armor[s]-1);p.kit[s].bought=true}
 if(Object.keys(p.kit).length)checkReserve()
 kit.bag.forEach((n,j)=>p.bag[j]+=Math.min(n,Math.max(0,bagSize()-carried())))
 let eq=profile.crew.equipped
 if(eq!=null&&profile.crew.owned.includes(eq)){let b=joinCrew(eq),perks=profile.crew.perks[eq]||[];b[1]=!!perks[0];b[2]=!!perks[1]}
 profile.kit={main:null,side:null,armor:{},bag:[0,0,0,0]};profile.activeRun=true;saveProfile()
}
