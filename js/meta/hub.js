// Safehouse menus: quartermaster (weapons, field gear, companions), skill tree,
// the truck (map select), the range locker and the notice board.
// Also applies the profile (skills, purchased kit, companion) when a run starts.
const kitPrices={main:[110,240,460,800,1100].map(coinsFromLegacy),side:[60,135,265,450,650].map(coinsFromLegacy)}
const armorSlots=['helmet','vest','gloves','boots']
const crewPrices=[[1200,450,330],[1750,600,480],[1500,520,550]].map(row=>row.map(coinsFromLegacy))
const raidMaps=[
 {id:'city',difficulty:2,lootValue:3,name:'Blackwater',sub:'Flooded city · night · storm',open:true},
 {id:'westbridge',difficulty:4,lootValue:5,name:'Westbridge International Airport',sub:'Terminal 2 · Night · Prototype',open:true},
 {id:'sunburn',difficulty:2,lootValue:2,name:'Sunburn Gas & Diner',sub:'Route 9 · High noon',open:true},
 {id:'isle',name:'Harbor Isle',sub:'Container port',open:false},
 {id:'mall',name:'Pinewood Mall',sub:'Shopping centre',open:false}
]
const money=n=>Math.round(n).toLocaleString('en-US')
function byName(list,name){return list.slice().sort((a,b)=>name(a).localeCompare(name(b)))}
// ------------------------------------------------------------------ shared frame
// Top bar: title, tabs, wallet and close. Body below.
function hubFrame(title,tag,body,tabs=''){
 screen('hub',`<section class="hub"><header class="hbar"><div class="hTitle"><small>NORTHLINE FREIGHT · ${tag}</small><b>${title}</b></div>
 <nav class="hTabs">${tabs}</nav>
 <div class="hWallet"><span class="wCoin" title="Coins">${amount('coin',profile.coins)}</span><span class="wXp" title="XP">${amount('xp',profile.exp)}</span><button class="esc" onclick="play()">ESC</button></div></header>
 <div class="hubBody">${body}</div></section>`)
}
const tabBtn=(on,label,call)=>`<button class="${on?'on':''}" onclick="${call}">${label}</button>`
const bar=(label,v,text)=>`<div class="sbar"><span>${label}</span><i><u style="width:${Math.round(clamp(v,0,1)*100)}%"></u></i><b>${text}</b></div>`
// ------------------------------------------------------------------ quartermaster
// Left: categories. Middle: item grid. Right: details of the selected item and the buy button.
let qmCat='main',qmSel=null
const qmCats=[['crew','Companions'],['main','Primary weapons'],['side','Sidearms'],['field','Field gear']]
let gunScale=null,armorLook={}
function gunStats(i){
 gunScale??=(()=>{let m={dmg:0,rpm:0,mag:0,rel:0,ctl:0};for(let k=0;k<guns.length;k++){m.dmg=Math.max(m.dmg,power(k)*guns[k][5]);m.rpm=Math.max(m.rpm,60/delay(k));m.mag=Math.max(m.mag,cap(k));m.rel=Math.max(m.rel,1/reloadTime(k));m.ctl=Math.max(m.ctl,1/kickScale(k))}return m})()
 let g=gunScale,dmg=power(i)*guns[i][5],rpm=60/delay(i)
 return bar('Damage',dmg/g.dmg,dmg.toFixed(0))+bar('Fire rate',rpm/g.rpm,Math.round(rpm)+' rpm')+bar('Magazine',cap(i)/g.mag,cap(i))+bar('Reload',(1/reloadTime(i))/g.rel,reloadTime(i).toFixed(2)+' s')+bar('Control',(1/kickScale(i))/g.ctl,Math.round((1/kickScale(i))/g.ctl*100))
}
function armorPiece(s,t){return (armorLook[s+t]??=wearable(s,t))}
function quartermaster(cat){
 if(roomLocked(6))return
 if(typeof cat==='number')cat=['main','field','crew'][cat]
 if(cat==='armor')return stashPage('Armor')
 if(cat&&cat!==qmCat){qmCat=cat;qmSel=null}
 let kit=profile.kit;kit.armor??={}
 let tiles=[],detail='',catalog
 if(qmCat==='main'||qmCat==='side'){
  let ids=byName(guns.map((_,i)=>i).filter(i=>gunTier(i)<5&&(qmCat==='side')===sidearm(i)),i=>guns[i][0]).sort((a,b)=>gunTier(a)-gunTier(b))
  catalog=ids
  if(!ids.includes(qmSel))qmSel=ids.includes(kit[qmCat])?kit[qmCat]:ids[0]
  const s=stores(),full=s.stock.length>=rackSize()
  tiles=ids.map(i=>tile(`qmPick(${i})`,i===qmSel,rarity(i).color,`<img ${gunImg(i,null)}>`,guns[i][0],gunLocked(i)?'LV '+gunTier(i):'◈ '+money(gunPrice(i)),false))
  let i=qmSel,r=rarity(i)
  detail=`<div class="dHead" style="--tone:${r.color}"><small>${r.name.toUpperCase()} · ${qmCat==='side'?'SIDEARM':'PRIMARY'}</small><b>${guns[i][0]}</b></div>
  <div class="dArt" style="--tone:${r.color}"><img ${gunImg(i,null)}></div><div class="dStats">${gunStats(i)}</div>
  <p class="dNote"><b>Armory · ${s.stock.length} / ${rackSize()}</b><br>${full?'Sell or equip a stored gun to make room.':'Purchases go straight to your armory. Equip them in Inventory.'}<br>Resale · ◈ ${money(Math.floor(gunPrice(i)*.75))} (75%)<br><br>${gunDesc(i)||''}</p>
  <div class="dBuy"><span class="price">◈ ${money(gunPrice(i))}</span><button class="go" ${gunLocked(i)||full||profile.coins<gunPrice(i)?'disabled':''} onclick="buyKitGun(${i})">${gunLocked(i)?'Requires LV '+gunTier(i):full?'Armory full':'Purchase'}</button></div>`
 }else if(qmCat==='field'){
  if(qmSel==null||raidOnly(qmSel))qmSel=raidOnly(rig().pack)?0:rig().pack
  const market=fieldMarket(qmSel)
  tiles=market.tiles;detail=market.detail;catalog=market.ids
 }else{
  qmSel??=0
  let crew=profile.crew
  tiles=recruits.map((row,i)=>tile(`qmPick(${i})`,qmSel===i,['#ffc378','#74dfd5','#adc7ff'][i],`<img src="${crewPortrait(i)}">`,row[0][0],crew.owned.includes(i)?(resting(i)?'RECOVERING':crew.equipped===i?'DEPLOYED':'HIRED'):'◈ '+money(crewPrices[i][0]),crew.owned.includes(i),"",row[0][2]))
  let i=qmSel,row=recruits[i],owned=crew.owned.includes(i),perks=crew.perks[i]||[false,false],eq=crew.equipped===i,tone=['#ffc378','#74dfd5','#adc7ff'][i]
  detail=`<div class="dHead" style="--tone:${tone}"><small>${['RETRIEVER','AIR SUPPORT','ENGINEER'][i]} · COMPANION</small><b>${row[0][0]}</b></div>
  <div class="dArt" style="--tone:${tone}"><img src="${crewPortrait(i)}"></div>
  <p class="dNote">${row[0][2]}</p><button onclick="crewDesk(${i})" style="color:var(--tone);padding:.45em;background:#203437;font:inherit">${resting(i)?"Recovering · Treat":owned?"Bond "+crewRank(i)+" · Training":"View training"} →</button>
  <div class="upgs">${[1,2].map(k=>`<div class="upg ${perks[k-1]?'on':''}"><span><b>${row[k][0]}</b><small>${row[k][2]}</small></span>${perks[k-1]?'<em>INSTALLED</em>':`<button ${!owned||profile.coins<crewPrices[i][k]?'disabled':''} onclick="upgradeCompanion(${i},${k})">◈ ${money(crewPrices[i][k])}</button>`}</div>`).join('')}</div>
  <div class="dBuy">${owned?(eq?`<button onclick="equipCompanion(null)">Leave at safehouse</button><button class="go" disabled>${resting(i)?"Recovering":"Deployed"}</button>`:`<button class="go" onclick="equipCompanion(${i})">Bring on next raid</button>`):`<span class="price">◈ ${money(crewPrices[i][0])}</span><button class="go" ${profile.coins<crewPrices[i][0]?'disabled':''} onclick="hireCompanion(${i})">Hire</button>`}</div>`
 }
 const prev=layer.querySelector('.qmCatalog[data-cat="'+qmCat+'"] .grid')?.scrollTop||0
 const title=qmCats.find(([id])=>id===qmCat)[1]
 quarterFrame(false,`<div class="qmCatalog" data-cat="${qmCat}"><div class="qmHeading">${title}<small>${tiles.length} ITEMS</small></div><div class="grid">${tiles.join('')}</div></div><aside class="detail">${detail}</aside>`)
 layer.querySelector('.qmCatalog .grid').scrollTop=prev
 if(catalog)layer.querySelectorAll('.qmCatalog .tile').forEach((el,k)=>{
  const id=catalog[k]
  if(qmCat==='field')fieldCard(el,id)
  else gearHover(el,{type:'dropped',i:id},kit,false)
 })
}
function quarterFrame(selling,body){
 const tabs=tabBtn(!selling,'Shop','quartermaster()')+tabBtn(selling,'Market','openMarket()')+tabBtn(false,'Inventory','stashPage()')+tabBtn(false,'Armory',"stashPage('Weapons')")+upgradeTab(6)
 hubFrame('Quartermaster','Base supply',`<div class="qmDesk"><div class="mxTape"></div><nav class="qmRail"></nav>${body}</div>`,tabs)
 quarterSummary(selling)
}
function quarterSummary(selling,at=Date.now()){
 const stock=marketBook().stock
 const items=tradeGoods.map(g=>({...g,qty:stock[g.id]||0,move:marketChange(g.id,at)}))
 const count=items.reduce((n,g)=>n+g.qty,0)
 const value=items.reduce((n,g)=>n+marketQuote(g.id,g.qty,at).total,0)
 const next=new Date((Math.floor(at/marketPeriod)+1)*marketPeriod).toISOString().slice(11,16)
 layer.querySelector('.qmDesk .mxTape').innerHTML=`<div>ARMORY <b>${stores().stock.length} / ${rackSize()}</b></div><div>VALUABLES <b>${count}</b></div><div>SELL VALUE <b class="mxGold">◈ ${money(value)}</b></div><div>ADVANCING <b class="mxGreen">${items.filter(g=>g.move>0).length}</b></div><div>DECLINING <b class="mxRed">${items.filter(g=>g.move<0).length}</b></div><div>NEXT QUOTE <b>${next} UTC</b></div>`
 const movers=items.filter(g=>g.move>0).sort((a,b)=>b.move-a.move||a.id-b.id).slice(0,3)
 layer.querySelector('.qmRail').innerHTML=`<h5>01 &nbsp; SHOP</h5>${qmCats.map(([id,name])=>`<button class="${!selling&&id===qmCat?'on':''}" onclick="quartermaster('${id}')">${name}<small>${catNote(id)}</small></button>`).join('')}
 <h5>02 &nbsp; MARKET</h5><button class="${selling?'on':''}" onclick="openMarket()">Valuables<small>${count} in storage</small></button>
 ${movers.length?'<h5>TOP MOVERS</h5>':''}${movers.map(g=>`<button class="qmMover" onclick="openMarket(${g.id})"><img src="${marketArt(g)}"><span>${g.name}</span><b class="mxGreen">+${g.move}%</b></button>`).join('')}`
}
function catNote(id){
 let k=profile.kit
 if(id==='main'||id==='side')return stores().stock.filter(n=>slotOf(n)===id).length+' stored'
 if(id==='field')return fieldCatalog[rig().pack][0]

 return profile.crew.owned.length+' / 3 hired'
}
function tile(call,on,tone,art,name,price,owned,count='',role=''){
 return `<button class="tile ${on?'on':''} ${owned?'owned':''}" style="--tone:${tone}" onclick="${call}"><span class="tName">${name}</span>${count?`<span class="tCount">${count}</span>`:''}<span class="tArt">${art}</span>${role?`<span class="crewRole">${role}</span>`:""}<span class="tPrice">${price}</span></button>`
}
function qmPick(id){qmSel=id;playFX('snap',.2,null,1.4);quartermaster()}
function spend(n){if(profile.coins<n)return false;profile.coins-=n;playFX('coin',.5);saveProfile();return true}
// Owned weapons and armor live in profile.kit until a run takes them out.
// Selling back or replacing returns half the price.
function gunPrice(i){return kitPrices[sidearm(i)?'side':'main'][Math.min(4,gunTier(i)-1)]}
function gunTier(i){return signature(i)?6:rarities.indexOf(rarity(i))+1}
function gunLocked(i){return gunTier(i)>facilityRank(6)+1}
function buyKitGun(i){
 if(roomLocked(6))return
 const s=stores()
 if(!guns[i]||gunTier(i)>=5||gunLocked(i)||s.stock.length>=rackSize()||profile.coins<gunPrice(i))return
 profile.coins-=gunPrice(i);s.stock.push(i);s.stockBought.push(true);s.stockFits.push(null);s.stockFav.push(false)
 saveProfile();playFX('coin',.5);quartermaster()
}

function hireCompanion(i){if(spend(crewPrices[i][0])){profile.crew.owned.push(i);profile.crew.perks[i]=[false,false];if(profile.crew.equipped==null)profile.crew.equipped=i;saveProfile()}quartermaster()}
function upgradeCompanion(i,k){if(spend(crewPrices[i][k])){(profile.crew.perks[i]??=[false,false])[k-1]=true;saveProfile()}quartermaster()}
function equipCompanion(i){profile.crew.equipped=i;saveProfile();playFX('snap',.3);quartermaster()}
// ------------------------------------------------------------------ skill tree
// Four columns of nodes linked top to bottom; the selected node is explained on the right.
let skSel=null
function skillPage(note=''){
 skSel??=skillTrees[0].skills[0].id
 let col=t=>`<div class="tree" style="--tone:${t.col}"><div class="tHead"><i>${t.icon}</i><b>${t.name}</b><small>${t.skills.reduce((a,s)=>a+skillLevel(s.id),0)} / ${t.skills.reduce((a,s)=>a+s.max,0)}</small></div>`+t.skills.map(s=>{
  let lv=skillLevel(s.id),maxed=lv>=s.max,locked=s.req&&skillLevel(s.req[0])<s.req[1],ready=!maxed&&!locked&&profile.exp>=s.cost[lv]
  return `<button class="node ${skSel===s.id?'on':''} ${maxed?'maxed':''} ${locked?'locked':''} ${s.perm?'perm':''} ${ready?'ready':''}" onclick="skPick('${s.id}')"><b>${s.name}</b><span class="pips">${Array.from({length:s.max},(_,k)=>`<i class="${k<lv?'on':''}"></i>`).join('')}</span>${s.perm?'<em>P</em>':''}</button>`
 }).join('')+'</div>'
 let s=skillById.get(skSel),lv=skillLevel(s.id),maxed=lv>=s.max,locked=s.req&&skillLevel(s.req[0])<s.req[1],cost=maxed?0:s.cost[lv]
 let detail=`<div class="dHead" style="--tone:${s.tree.col}"><small>${s.tree.name.toUpperCase()} · ${s.perm?'PERMANENT UNLOCK':'RANK '+lv+' / '+s.max}</small><b>${s.name}</b></div>
 <div class="dStats">${bar('Rank',lv/s.max,lv+' / '+s.max)}</div>
 <div class="ranks">${Array.from({length:s.max},(_,k)=>`<div class="${k<lv?'done':k===lv?'next':''}"><span>${k+1}</span><p>${skillText(s,k)}</p><b>${k<lv?'✓':s.cost[k]+' XP'}</b></div>`).join('')}</div>
 ${locked?`<p class="dNote">Requires <b>${skillById.get(s.req[0]).name}</b> rank ${s.req[1]}.</p>`:''}
 <div class="dBuy">${maxed?'<button class="go" disabled>Mastered</button>':`<span class="price xp">${cost} XP</span><button class="go" ${locked||profile.exp<cost?'disabled':''} onclick="learnSkill('${s.id}')">Learn</button>`}</div>`
 hubFrame('Skill tree','SURVIVAL NOTES',`<div class="skills"><div class="trees">${skillTrees.map(col).join('')}</div><aside class="detail">${detail}</aside></div><p class="foot">${note||'XP comes from extractions: '+EXP_PER_POINT+' points of score = 1 XP. Skills are permanent.'}</p>`)
}
function skPick(id){skSel=id;playFX('snap',.2,null,1.4);skillPage()}
function learnSkill(id){if(buySkill(id)){playFX('rack',.4,null,1.2);playFX('coin',.35,null,1.4);skillPage(skillById.get(id).name+' improved.')}}
// ------------------------------------------------------------------ truck / map select
let mapSel='city'
function raidMeter(name,value,tone){
 return `<span class="raidMeter" style="--meter:${tone}">${name}<span aria-label="${value} out of 5">${Array.from({length:5},(_,i)=>`<i class="${i<value?'filled':''}"></i>`).join('')}</span></span>`
}
function truckPage(){
 if(mapLocked(mapSel))mapSel='city'
 let kit=profile.kit,eq=profile.crew.equipped,m=raidMaps.find(x=>x.id===mapSel)
 let loadout=[fieldCatalog[rig().pack][0],...([3,4,rig().vest].filter(i=>i!=null&&fieldActive(i)).map(i=>fieldCatalog[i][0])),kit.main!=null?guns[kit.main][0]:null,kit.side!=null?guns[kit.side][0]:null,...armorSlots.filter(s=>kit.armor?.[s]).map(s=>rarities[kit.armor[s]-1].name+' '+s),...items.map((a,j)=>kit.bag[j]?kit.bag[j]+'× '+a[0]:null),eq!=null&&!resting(eq)?recruits[eq][0][0]:null].filter(Boolean)
 for(const [name,,,,key] of raidCare)if(outpost()[key])loadout.push(name)
 let list=raidMaps.map(x=>`<button  ${mapLocked(x.id)?'disabled':''} class="mapRow ${x.id===mapSel?'on':''} ${x.open&&!mapLocked(x.id)?'':'closed'}" onclick="mapSel='${x.id}';truckPage()"><b>${x.name}</b><small>${mapLocked(x.id)?'Locked · '+profile.extractions+' / '+mapGoal(x.id)+' extractions':x.open?x.sub:'Coming soon'}</small>${x.open&&!mapLocked(x.id)?raidMeter('Difficulty',x.difficulty,'#ed915e')+raidMeter('Loot value',x.lootValue,'#80d8af'):''}</button>`).join('')
 let exits=m.open?(m.id==='sunburn'?(typeof sunExits==='undefined'?[]:sunExits):m.id==='city'?cityExits:westExits).map(q=>`<div class="exit" style="--tone:${q.risk}"><b>${q.name}</b><span>Opens wave ${q.wave} · hold ${q.time} s</span><em class="${q.mult<1?'down':'up'}">${q.mult<1?'−':'+'}${Math.round(Math.abs(q.mult-1)*100)}%</em></div>`).join(''):''
 dispatchScreen(` <div class="deploy"><nav class="maplist"><div class="termHead">01 &nbsp; DESTINATIONS</div>${list}</nav>
 <div class="mapView">
 <div class="mapCap"><b>${m.name}</b>${outpost().active!=null||baseSignalReady()?`<button class="routeTask" onclick="radioPage()">${dispatchCall(m.id)} →</button>`: ""}</div>
 <div class="mapScan">${m.open?`<img alt="${m.name} aerial map" src="${m.id==='sunburn'?'sunburn/preview.png?v=yard27':m.id==='westbridge'?'westbridge/preview.png?v=9':'img/blackwater.png?v=2'}">`:'<div class="locked">NO SIGNAL</div>'}</div>
 <div class="feed">GRID &nbsp; / &nbsp; ${m.open?'SURVEY MAP':'OFFLINE'} <span>${m.open?'N ↑':'—'}</span></div>
 </div>
 <aside class="detail"><div class="termHead">02 &nbsp; EXTRACTION POINTS</div><div class="exits">${exits||'<p class="dNote">No routes available.</p>'}</div>
 <div class="termHead">03 &nbsp; LOADOUT</div><div class="lo">${loadout.map(x=>`<span>${x}</span>`).join('')}</div>
 <p class="dNote">Death means losing everything carried on this raid.</p>
 <div class="dBuy"><button class="go big" ${m.open?'':'disabled'} onclick="deploy('${m.id}')">${m.open?'DEPLOY ▶':'OFFLINE'}</button></div></aside></div>
`,m.open?'ROUTE '+(m.id.toUpperCase()==='CITY'?'BLACKWATER':m.id.toUpperCase()):'AWAITING ROUTE')
}
function dispatchScreen(body,command,board=null){
 const s=outpost(),pending=radioRewards(s)
 const tabs=radioTiers.map((name,j)=>{
  if(!name)return ''
  const n=pending.reduce((sum,i)=>sum+(radioBoard(i)===j?radioPending(s,i):0),0)
  return tabBtn(board===j,name+(n?' <b class="radioCount">'+n+'</b>':''),'radioPage(null,'+j+')')
 }).join('')
 screen('hub',`<section class="hub dispatch"><div class="crt">
 <header class="sysbar"><strong>▣ NORTHLINE / DISPATCH</strong>
 ${tabBtn(board==null,'Maps','truckPage()')}${tabs}
 <button onclick="facilityPage(0)">Loadout</button><button onclick="play()">ESC · Exit</button></header>
 ${body}
 <div class="command">A:\\OPS&gt; ${command} ▮ <span class="dispatchFunds"><b class="wCoin">${amount('coin',profile.coins)}</b><b class="wXp">${amount('xp',profile.exp)}</b></span></div>
 </div><div class="bezel"><i></i> NORTHLINE &nbsp; / &nbsp; NT-04 <span></span></div></section>`)
 layer.querySelector(".dispatch").addEventListener("click",e=>{
  const b=e.target.closest("button")
  if(b)playFX("terminalKey",.32,null,(b.classList.contains("go")?.78:1)+rnd(.08))
 },true)
}
let sunLoading=false
async function launchSunburn(){
 if(sunLoading)return
 sunLoading=true
 const panel=document.createElement('div')
 panel.id='bootScreen'
 panel.innerHTML='<b>NIGHT<i>WATCH</i></b><span>LOADING SUNBURN<em></em></span>'
 document.querySelector('main').appendChild(panel)
 try{
  // Recover interrupted script requests before touching the shared map tables.
  for(const [file,missing] of [
   ['yard',typeof sunYard==='undefined'],['rooms',typeof sunFurnish==='undefined'],
   ['desert',typeof motelPlan==='undefined'],['interactive',typeof sunInstall==='undefined'],
   ['diner',typeof deploySunburn==='undefined']
  ]){
   if(!missing)continue
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='sunburn/'+file+'.js?retry='+Date.now()
    script.onload=resolve
    script.onerror=()=>reject(new Error('Could not load '+file))
    document.body.appendChild(script)
   })
  }
  deploySunburn()
  panel.remove()
  sunLoading=false
 }catch(error){
  console.error('Sunburn deployment failed',error)
  panel.innerHTML='<span>SUNBURN COULD NOT LOAD</span><button class="go">RELOAD GAME</button>'
  panel.querySelector('button').onclick=()=>location.reload()
 }
}
function deploy(id){
 if(mapLocked(id))return
 if(!['city','westbridge','sunburn'].includes(id))return
 // Each map builds permanent global collision, lighting and pathfinding tables.
 // A cross-map deployment starts with clean tables. No kit is spent until start().
 if((maps.sunburn&&id!=='sunburn')||(cityLoaded&&id!=='city')||(maps.westbridge&&id!=='westbridge')){
  sessionStorage.setItem('deadshiftDeploy',id)
  location.reload()
  return
 }
 if(id==='sunburn')return launchSunburn()
 if(id==='westbridge')return deployWestbridge()
 playFX('rack',.5,null,.7)
 if(!cityLoaded){
  let bs=document.getElementById('bootScreen')
  if(!bs){bs=document.createElement('div');bs.id='bootScreen';bs.innerHTML='<b>NIGHT<i>WATCH</i></b><span>LOADING BLACKWATER<em></em></span>';document.querySelector('main').appendChild(bs)}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{try{ensureCity();start()}finally{bs.remove()}}))
  return
 }
 start()
}
// ------------------------------------------------------------------ range locker
function rangeLocker(){hubFrame('Range locker','WEAPON RANGE',armoryHTML(),'')}
// ------------------------------------------------------------------ notice board
const fieldNotes=[
 ['Day 47 · To whoever finds this place','The truck still runs. Fuel is in the red cans. Leave a little for the next crew.','Mara and Evie went for the bank vault on day 39. Jonas and Tor never came back from the precinct. I still set out four cups every morning.','S.'],
 ['Day 32 · Night watch','I could hear Jonas crossing the hall from the garage. So could the one outside the front door.','Hold Shift and take it slow. Watch how your light dips. If one gets past you, turn and hit it from behind with V. Save the round.','Tor'],
 ['Day 38 · Blackwater Savings','Evie found a yellow slip in a filing cabinet. Four digits. She went back for a second look and somebody had already moved it. Check every drawer.','The keypad lit up green, then the fingerprint reader came on. Find the bank official before you go down there. You’ll need his thumb.','Mara'],
 ['Day 41 · Lost property','A blue suitcase came round the Westbridge belt while I was tying my boot. The tag was still on it. Oslo, one way.','I took what I needed. Another bag turned up later. If the belt looks empty, check again on the way back. Keep an eye on both ends of the hall.','E.'],
 ['Day 43 · Gate A4','That green transport is still sealed. The police logged a brick of C4 into evidence off the east corridor. The manifest lists weapons and armour.','Five seconds from the moment you arm it. Clear the bridge. Have a way out before you open those crates. The whole terminal will hear you.','Mara'],
 ['Day 46 · Last boat','I watched the fishing boat come in off Blackwater on the second wave. I could have left then. I stayed for one more locker.','By the time I got back, I had a full bag and half a magazine. Check the hold time in the van before you leave. Getting to the pickup is only half the job.','S.']
]
function showFieldNote(index){
 let [title,first,second,author]=fieldNotes[index],n=fieldNotes.length
 layer.querySelector('.paper').innerHTML=`<b>${title}</b><p>${first}</p><p>${second}</p><i>— ${author}</i>
 <nav class="noteNav"><button onclick="showFieldNote(${(index+n-1)%n})">‹ Prev</button><span>${index+1} / ${n}</span><button onclick="showFieldNote(${(index+1)%n})">Next ›</button></nav>`
}
function noticeBoard(){
 let h=profile.history
 hubFrame('Notice board','DAY 47',`<div class="boardWrap"><div class="note paper" aria-live="polite"></div>
 <div class="panel"><div class="dHead"><small>SERVICE RECORD</small><b>Your raids</b></div>
 <div class="recs"><div><small>RAIDS</small><b>${profile.runs}</b></div><div><small>EXTRACTED</small><b>${profile.extractions}</b></div><div><small>BEST SCORE</small><b>${money(profile.bestScore)}</b></div><div><small>BEST GRADE</small><b style="color:${profile.bestGrade?gradeColor(profile.bestGrade):'var(--t)'}">${profile.bestGrade||'—'}</b></div></div>
 ${h.length?'<table><tr><th>GRADE</th><th>SCORE</th><th>WAVE</th><th>KILLS</th><th>EXIT</th></tr>'+h.map(r=>`<tr><td style="color:${gradeColor(r.grade)}">${r.grade}</td><td>${money(r.score)}</td><td>${r.wave}</td><td>${r.kills}</td><td>${r.site||'—'}</td></tr>`).join('')+'</table>':'<p class="dNote">No extractions yet.</p>'}</div>
 <div class="panel saveBox"><div class="dHead"><small>SAVE DATA</small><b>Transfer progress</b></div><p class="dNote">Progress is saved in this browser automatically. To move it to another browser or device, copy the save code and load it there.</p>
 <textarea id="saveCode" spellcheck="false" placeholder="Paste a save code here"></textarea>
 <div class="row"><button onclick="saveCodeOut()">Copy save code</button><button onclick="saveCodeIn()">Load save code</button><em id="saveMsg"></em></div></div></div>`,tabBtn(false,'Infected field notes','infectedGuide()'))
 showFieldNote(0)
}
async function saveCodeOut(){let t=layer.querySelector('#saveCode'),code=await exportSave();t.value=code;t.select();try{navigator.clipboard?.writeText(code)}catch{}layer.querySelector('#saveMsg').textContent='Copied'}
async function saveCodeIn(){let ok=await importSave(layer.querySelector('#saveCode').value);if(ok){enterBase();noticeBoard();layer.querySelector('#saveMsg').textContent='Save loaded'}else layer.querySelector('#saveMsg').textContent='That code did not work'}
// ------------------------------------------------------------------ run start
function applyProfile(){
 p.power*=skill.power();p.quick*=skill.reload();p.rate*=skill.rate();p.recoilSkill=skill.recoil();p.meleeSkill=skill.melee();p.reserveSkill=skill.reserve();p.execute=skill.execute()
 p.max+=skill.maxHp();p.h=p.max;p.regenSkill=skill.regen();p.medic=skill.medic();p.risk*=skill.armor();p.regenCap=skill.regenCap();p.secondWind=!!skillLevel('h_wind')
 p.speed*=skill.speed();p.sneakSkill=skill.sneak();p.vault=skill.vault();p.loadSkill=skill.load();p.ghost=skill.ghost()
 p.ammoSkill=skill.ammo();p.cashSkill=skill.cash();p.scrapSkill=skill.scrap();p.haggle=skill.haggle();if(skillLevel('l_pouch'))p.pouch++
 stores()
 let kit=profile.kit
 // Owned weapons and armor leave the stash for this raid. They only come back if you extract with them.
 // Keep the neutral aim profile until the first weapon is picked up.
 p.side=null;delete p.ammo[0];delete p.reserve[0]
 p.melee=kit.melee||null
 p.bought={main:kit.main,side:kit.side}
 for(let s of ['main','side'])if(kit[s]!=null){let i=kit[s];installWeapon(i,cap(i),packs[i],kit.fits[s],kit.purchased?.[s],!!kit.fav?.[s])}
 for(let s of armorSlots)if(kit.armor?.[s]){p.kit[s]=kit.gear?.[s]||wearable(s,kit.armor[s]-1);p.kit[s].bought=true}
 if(Object.keys(p.kit).length)checkReserve()
 kit.bag.forEach((n,j)=>{
  const load=Math.min(n,Math.max(0,packCapacity()+vestCapacity()-supplyCount()),j>=firstMedicine?n:Math.max(0,bagSize()-carried()))
  p.bag[j]+=load;stores().supplies[j]+=n-load
 })
 let eq=profile.crew.equipped
 if(eq!=null&&!resting(eq)&&profile.crew.owned.includes(eq)){let b=joinCrew(eq),perks=profile.crew.perks[eq]||[];b[1]=!!perks[0];b[2]=!!perks[1]}
 silenceRoom()
 const prep=homeCollection()
 p.coffee=!!prep.coffee;p.cleaned=!!prep.clean
 prep.coffee=prep.clean=false
 contractStart()
 profile.kit={main:null,side:null,armor:{},bag:Array(items.length).fill(0)};profile.activeRun=true;saveProfile()
}
