// Safehouse menus: quartermaster (loadout, supplies, companions), skill tree,
// the truck (map select), the range locker and the notice board.
// Also applies the profile (skills, purchased kit, companion) when a run starts.
const kitPrices={main:[45,90,160,260,400],side:[25,55,100,170,260]}
const armorPrices=[60,130,240],armorSlots=['helmet','vest','gloves','boots']
const supplyPrices=[12,8,6,25],supplyMax=3
const crewPrices=[[300,150,110],[420,180,140],[380,160,170]]
const raidMaps=[
 {id:'city',difficulty:2,lootValue:3,name:'Blackwater',sub:'Flooded city · night · storm',text:'Downtown, the harbour, the precinct and the bank. Three ways out: the quiet Fishing Boat (wave 2), West Landing (wave 7) and the Evac Pad in the north-east (wave 13).',open:true},
 {id:'westbridge',difficulty:4,lootValue:5,name:'Westbridge International Airport',sub:'Terminal 2 · Night · Prototype',text:'Find C4 in police evidence to breach the military transport at A4. Expect a horde. Cross the skybridge for duty-free and B1.',open:true},
 {id:'isle',name:'Harbor Isle',sub:'Container port',text:'Cranes, ships and a fog that never lifts.',open:false},
 {id:'mall',name:'Pinewood Mall',sub:'Shopping centre',text:'Three floors, one generator and a lot of dark stores.',open:false}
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
const qmCats=[['main','Primary weapons'],['side','Sidearms'],['armor','Armor'],['supply','Supplies'],['crew','Companions']]
let gunScale=null,armorLook={}
function gunStats(i){
 gunScale??=(()=>{let m={dmg:0,rpm:0,mag:0,rel:0,ctl:0};for(let k=0;k<guns.length;k++){m.dmg=Math.max(m.dmg,power(k)*guns[k][5]);m.rpm=Math.max(m.rpm,60/delay(k));m.mag=Math.max(m.mag,cap(k));m.rel=Math.max(m.rel,1/reloadTime(k));m.ctl=Math.max(m.ctl,1/kickScale(k))}return m})()
 let g=gunScale,dmg=power(i)*guns[i][5],rpm=60/delay(i)
 return bar('Damage',dmg/g.dmg,dmg.toFixed(0))+bar('Fire rate',rpm/g.rpm,Math.round(rpm)+' rpm')+bar('Magazine',cap(i)/g.mag,cap(i))+bar('Reload',(1/reloadTime(i))/g.rel,reloadTime(i).toFixed(2)+' s')+bar('Control',(1/kickScale(i))/g.ctl,Math.round((1/kickScale(i))/g.ctl*100))
}
function armorPiece(s,t){return (armorLook[s+t]??=wearable(s,t))}
function quartermaster(cat){
 if(typeof cat==='number')cat=['main','armor','crew'][cat]
 if(cat&&cat!==qmCat){qmCat=cat;qmSel=null}
 let kit=profile.kit;kit.armor??={}
 let tiles=[],detail=''
 if(qmCat==='main'||qmCat==='side'){
  let ids=byName(guns.map((_,i)=>i).filter(i=>i>0&&(qmCat==='side')===sidearm(i)),i=>guns[i][0])
  qmSel??=kit[qmCat]??ids[0]
  tiles=ids.map(i=>{let r=rarity(i),own=kit[qmCat]===i;return tile(`qmPick(${i})`,i===qmSel,r.color,`<img ${gunImg(i)}>`,guns[i][0],own?'OWNED':'◈ '+gunPrice(i),own)})
  let i=qmSel,r=rarity(i),own=kit[qmCat]===i,old=kit[qmCat],back=old!=null&&old!==i?Math.floor(gunPrice(old)/2):0
  detail=`<div class="dHead" style="--tone:${r.color}"><small>${r.name.toUpperCase()} · ${qmCat==='side'?'SIDEARM':'PRIMARY'}</small><b>${guns[i][0]}</b></div>
  <div class="dArt" style="--tone:${r.color}"><img ${gunImg(i)}></div><div class="dStats">${gunStats(i)}</div>
  <p class="dNote">${gunDesc(i)?`<b>${gunDesc(i)}</b><br><br>`:''}${own?'You own this weapon. It comes with you every raid and stays yours as long as you extract carrying it.':'Owned weapons come with you every raid. Extract carrying it and you keep it; lose it and it is gone. Attachments never come back.'}${old!=null&&!own?`<br><br>Replaces your <b>${guns[old][0]}</b> (sells back for ◈ ${back}).`:''}</p>
  <div class="dBuy">${own?`<button onclick="refundKit('${qmCat}')">Sell back · ◈ ${Math.floor(gunPrice(i)/2)}</button><button class="go" disabled>Owned</button>`:`<span class="price">◈ ${gunPrice(i)}</span><button class="go" ${profile.coins+back<gunPrice(i)?'disabled':''} onclick="buyKitGun(${i})">Purchase</button>`}</div>`
 }else if(qmCat==='armor'){
  qmSel??=armorSlots[0]+':0'
  for(let s of armorSlots)for(let t=0;t<3;t++){let g=armorPiece(s,t),own=kit.armor[s]===t+1;tiles.push(tile(`qmPick('${s}:${t}')`,qmSel===s+':'+t,rarities[t].color,`<img class="spr" src="${gearIcon(g).toDataURL()}">`,g.model,own?'OWNED':'◈ '+armorPrices[t],own))}
  let [s,t]=qmSel.split(':');t=+t;let g=armorPiece(s,t),own=kit.armor[s]===t+1,had=kit.armor[s],back=had&&!own?Math.floor(armorPrices[had-1]/2):0
  detail=`<div class="dHead" style="--tone:${rarities[t].color}"><small>${rarities[t].name.toUpperCase()} · ${s.toUpperCase()}</small><b>${g.model}</b></div>
  <div class="dArt" style="--tone:${rarities[t].color}"><img class="spr" src="${gearIcon(g).toDataURL()}"></div>
  <div class="dStats">${bar('Protection',g.guard/9,g.guard.toFixed(1))}${bar('Durability',g.max/1000,Math.round(g.max))}${bar('Tier',(t+1)/3,'T'+(t+1))}</div>
  <p class="dNote">Worn from the first second of every raid. Extract wearing it and it comes back fully repaired.${had&&!own?`<br><br>Replaces your ${rarities[had-1].name.toLowerCase()} ${s} (◈ ${back} back).`:''}</p>
  <div class="dBuy">${own?'<button class="go" disabled>Owned</button>':`<span class="price">◈ ${armorPrices[t]}</span><button class="go" ${profile.coins+back<armorPrices[t]?'disabled':''} onclick="buyArmor('${s}',${t})">Purchase</button>`}</div>`
 }else if(qmCat==='supply'){
  qmSel??=0
  tiles=items.map((a,j)=>tile(`qmPick(${j})`,qmSel===j,a[3],`<img class="pArt" src="${productArt(j).toDataURL()}">`,a[0],'◈ '+supplyPrices[j],false,kit.bag[j]?'×'+kit.bag[j]:''))
  let j=qmSel,a=items[j]
  detail=`<div class="dHead" style="--tone:${a[3]}"><small>CONSUMABLE · ONE RAID</small><b>${a[0]}</b></div>
  <div class="dArt" style="--tone:${a[3]}"><img class="pArt big" src="${productArt(j).toDataURL()}"></div>
  <div class="dStats">${bar('Packed',kit.bag[j]/supplyMax,kit.bag[j]+' / '+supplyMax)}</div>
  <p class="dNote">${a[2]}<br><br>Goes in your pouch for the next raid and is used up.</p>
  <div class="dBuy"><span class="price">◈ ${supplyPrices[j]}</span><button class="go" ${kit.bag[j]>=supplyMax||profile.coins<supplyPrices[j]?'disabled':''} onclick="buySupply(${j})">Purchase</button></div>`
 }else{
  qmSel??=0
  let crew=profile.crew
  tiles=recruits.map((row,i)=>tile(`qmPick(${i})`,qmSel===i,['#ffc378','#74dfd5','#adc7ff'][i],`<img src="${crewPortrait(i)}">`,row[0][0],crew.owned.includes(i)?(crew.equipped===i?'DEPLOYED':'HIRED'):'◈ '+crewPrices[i][0],crew.owned.includes(i)))
  let i=qmSel,row=recruits[i],owned=crew.owned.includes(i),perks=crew.perks[i]||[false,false],eq=crew.equipped===i,tone=['#ffc378','#74dfd5','#adc7ff'][i]
  detail=`<div class="dHead" style="--tone:${tone}"><small>${['RETRIEVER','AIR SUPPORT','ENGINEER'][i]} · COMPANION</small><b>${row[0][0]}</b></div>
  <div class="dArt" style="--tone:${tone}"><img src="${crewPortrait(i)}"></div>
  <p class="dNote">${row[0][2]}</p>
  <div class="upgs">${[1,2].map(k=>`<div class="upg ${perks[k-1]?'on':''}"><span><b>${row[k][0]}</b><small>${row[k][2]}</small></span>${perks[k-1]?'<em>INSTALLED</em>':`<button ${!owned||profile.coins<crewPrices[i][k]?'disabled':''} onclick="upgradeCompanion(${i},${k})">◈ ${crewPrices[i][k]}</button>`}</div>`).join('')}</div>
  <div class="dBuy">${owned?(eq?`<button onclick="equipCompanion(null)">Leave at safehouse</button><button class="go" disabled>Deployed</button>`:`<button class="go" onclick="equipCompanion(${i})">Bring on next raid</button>`):`<span class="price">◈ ${crewPrices[i][0]}</span><button class="go" ${profile.coins<crewPrices[i][0]?'disabled':''} onclick="hireCompanion(${i})">Hire</button>`}</div>`
 }
 let side=qmCats.map(([id,name])=>`<button class="${qmCat===id?'on':''}" onclick="quartermaster('${id}')">${name}<small>${catNote(id)}</small></button>`).join('')
 hubFrame('Quartermaster','MARKET',`<div class="market"><nav class="cats">${side}</nav><div class="grid">${tiles.join('')}</div><aside class="detail">${detail}</aside></div>`)
}
function catNote(id){
 let k=profile.kit
 if(id==='main'||id==='side')return k[id]!=null?guns[k[id]][0]:'none owned'
 if(id==='armor')return Object.keys(k.armor||{}).length+' / 4 slots'
 if(id==='supply')return k.bag.reduce((a,b)=>a+b,0)+' packed'
 return profile.crew.owned.length+' / 3 hired'
}
function tile(call,on,tone,art,name,price,owned,count=''){
 return `<button class="tile ${on?'on':''} ${owned?'owned':''}" style="--tone:${tone}" onclick="${call}"><span class="tName">${name}</span>${count?`<span class="tCount">${count}</span>`:''}<span class="tArt">${art}</span><span class="tPrice">${price}</span></button>`
}
function qmPick(id){qmSel=id;playFX('snap',.2,null,1.4);quartermaster()}
function spend(n){if(profile.coins<n)return false;profile.coins-=n;playFX('coin',.5);saveProfile();return true}
// Owned weapons and armor live in profile.kit until a run takes them out.
// Selling back or replacing returns half the price.
function gunPrice(i){return kitPrices[sidearm(i)?'side':'main'][rarities.indexOf(rarity(i))]}
function buyKitGun(i){let s=sidearm(i)?'side':'main',old=profile.kit[s],back=old!=null?Math.floor(gunPrice(old)/2):0;if(profile.coins+back<gunPrice(i))return;profile.coins+=back;profile.kit[s]=null;if(spend(gunPrice(i)))profile.kit[s]=i;saveProfile();quartermaster()}
function refundKit(s){let i=profile.kit[s];if(i==null)return;profile.coins+=Math.floor(gunPrice(i)/2);profile.kit[s]=null;playFX('coin',.4);saveProfile();quartermaster()}
function buyArmor(s,t){let a=profile.kit.armor??={},had=a[s],back=had?Math.floor(armorPrices[had-1]/2):0;if(profile.coins+back<armorPrices[t])return;profile.coins+=back;delete a[s];if(spend(armorPrices[t]))a[s]=t+1;saveProfile();quartermaster()}
function buySupply(j){if(profile.kit.bag[j]<supplyMax&&spend(supplyPrices[j]))profile.kit.bag[j]++;saveProfile();quartermaster()}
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
let mapSel='city',mapThumb=null
function cityThumb(){
 if(!cityLoaded)return 'img/blackwater.png'
 if(mapThumb)return mapThumb
 // Drawn at roughly one pixel per screen pixel of the game, then shown with hard pixel edges.
 let c0=maps.city||{OX:400,OY:2560,X:12000,Y:5820},w=640,h=Math.round(w*c0.Y/c0.X),k=document.createElement('canvas');k.width=w;k.height=h
 let g=k.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(floor,0,0,c0.X,c0.Y,0,0,w,h);g.fillStyle='#05080b55';g.fillRect(0,0,w,h)
 for(let q of extractSites){let x=Math.round((q.x+c0.OX)/c0.X*w),y=Math.round((q.y+c0.OY)/c0.Y*h)
  g.fillStyle='#000';g.fillRect(x-5,y-5,10,10);g.fillStyle=q.risk;g.fillRect(x-4,y-4,8,8);g.fillStyle='#000';g.fillRect(x-1,y-1,2,2)
  let t=q.name.toUpperCase(),tw=textSprite(t,9,'#fff').w,tx=x+8+tw>w-4?x-10-tw:x+8,ty=y>h-70?y-14:y;g.fillStyle='#000c';g.fillRect(tx-2,ty-9,tw+5,13);pixText(g,t,tx,ty+2,9,'#fff')}
 return mapThumb=k.toDataURL()
}
function raidMeter(name,value,tone){
 return `<span class="raidMeter" style="--meter:${tone}">${name}<span aria-label="${value} out of 5">${Array.from({length:5},(_,i)=>`<i class="${i<value?'filled':''}"></i>`).join('')}</span></span>`
}
function truckPage(){
 let kit=profile.kit,eq=profile.crew.equipped,m=raidMaps.find(x=>x.id===mapSel)
 let loadout=[kit.main!=null?guns[kit.main][0]:null,kit.side!=null?guns[kit.side][0]:'P1911',...armorSlots.filter(s=>kit.armor?.[s]).map(s=>rarities[kit.armor[s]-1].name+' '+s),...items.map((a,j)=>kit.bag[j]?kit.bag[j]+'× '+a[0]:null),eq!=null?recruits[eq][0][0]:null].filter(Boolean)
 let list=raidMaps.map(x=>`<button class="mapRow ${x.id===mapSel?'on':''} ${x.open?'':'closed'}" onclick="mapSel='${x.id}';truckPage()"><b>${x.name}</b><small>${x.open?x.sub:'Coming soon'}</small>${x.open?raidMeter('Difficulty',x.difficulty,'#ed915e')+raidMeter('Loot value',x.lootValue,'#80d8af'):''}</button>`).join('')
 let exits=m.open?(m.id==='city'?cityExits:westExits).map(q=>`<div class="exit" style="--tone:${q.risk}"><b>${q.name}</b><span>Opens wave ${q.wave} · hold ${q.time} s</span><em class="${q.mult<1?'down':'up'}">${q.mult<1?'−':'+'}${Math.round(Math.abs(q.mult-1)*100)}%</em></div>`).join(''):''
 screen('hub',`<section class="hub dispatch">
 <div class="crt">
 <header class="sysbar"><strong>▣ NORTHLINE / DISPATCH</strong><span>VAN 04 &nbsp; // &nbsp; DAY 47</span><button onclick="play()">ESC · EXIT</button></header>
 <div class="deploy"><nav class="maplist"><div class="termHead">01 &nbsp; DESTINATIONS</div>${list}</nav>
 <div class="mapView">
 <div class="mapCap"><b>${m.name}</b><span>${m.text}</span></div>
 <div class="mapScan">${m.open?`<img alt="${m.name} aerial map" src="${m.id==='westbridge'?'westbridge/preview.png?v=8':cityThumb()}">`:'<div class="locked">NO SIGNAL</div>'}</div>
 <div class="feed">GRID &nbsp; / &nbsp; ${m.open?'SURVEY MAP':'OFFLINE'} <span>${m.open?'N ↑':'—'}</span></div>
 </div>
 <aside class="detail"><div class="termHead">02 &nbsp; EXTRACTION POINTS</div><div class="exits">${exits||'<p class="dNote">No routes available.</p>'}</div>
 <div class="termHead">03 &nbsp; LOADOUT</div><div class="lo">${loadout.map(x=>`<span>${x}</span>`).join('')}</div>
 <p class="dNote">Death means losing everything carried on this raid.</p>
 <div class="dBuy"><button class="go big" ${m.open?'':'disabled'} onclick="deploy('${m.id}')">${m.open?'DEPLOY ▶':'OFFLINE'}</button></div></aside></div>
 <div class="command">A:\\OPS&gt; ${m.open?'ROUTE '+(m.id==='city'?'BLACKWATER':'WESTBRIDGE'):'AWAITING ROUTE'} ▮ <span>${amount('coin',profile.coins)} &nbsp; ${amount('xp',profile.exp)}</span></div>
 </div><div class="bezel"><i></i> NORTHLINE &nbsp; / &nbsp; NT-04 <span></span></div></section>`)
}
function deploy(id){
 if(!['city','westbridge'].includes(id))return
 // Each map builds permanent global collision, lighting and pathfinding tables.
 // A cross-map deployment starts with clean tables. No kit is spent until start().
 if((cityLoaded&&id!=='city')||(maps.westbridge&&id!=='westbridge')){
  sessionStorage.setItem('deadshiftDeploy',id)
  location.reload()
  return
 }
 if(id==='westbridge')return deployWestbridge()
 playFX('rack',.5,null,.7)
 if(!cityLoaded){
  let bs=document.getElementById('bootScreen')
  if(!bs){bs=document.createElement('div');bs.id='bootScreen';bs.innerHTML='<b>DEAD<i>SHIFT</i></b><span>LOADING BLACKWATER<em></em></span>';document.querySelector('main').appendChild(bs)}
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
 <div class="row"><button onclick="saveCodeOut()">Copy save code</button><button onclick="saveCodeIn()">Load save code</button><em id="saveMsg"></em></div></div></div>`)
 showFieldNote(0)
}
function saveCodeOut(){let t=layer.querySelector('#saveCode'),code=exportSave();t.value=code;t.select();try{navigator.clipboard?.writeText(code)}catch{}layer.querySelector('#saveMsg').textContent='Copied'}
function saveCodeIn(){let ok=importSave(layer.querySelector('#saveCode').value);if(ok){noticeBoard();layer.querySelector('#saveMsg').textContent='Save loaded'}else layer.querySelector('#saveMsg').textContent='That code did not work'}
// ------------------------------------------------------------------ run start
function applyProfile(){
 p.power*=skill.power();p.quick*=skill.reload();p.rate*=skill.rate();p.recoilSkill=skill.recoil();p.meleeSkill=skill.melee();p.reserveSkill=skill.reserve();p.execute=skill.execute()
 p.max+=skill.maxHp();p.h=p.max;p.regenSkill=skill.regen();p.medic=skill.medic();p.risk*=skill.armor();p.regenCap=skill.regenCap();p.secondWind=!!skillLevel('h_wind')
 p.speed*=skill.speed();p.sneakSkill=skill.sneak();p.vault=skill.vault();p.loadSkill=skill.load();p.ghost=skill.ghost()
 p.ammoSkill=skill.ammo();p.cashSkill=skill.cash();p.scrapSkill=skill.scrap();p.haggle=skill.haggle();if(skillLevel('l_pouch'))p.pouch++
 p.reserve[0]=Math.min(90,reserveMax(0))
 let kit=profile.kit
 // Owned weapons and armor leave the stash for this raid. They only come back if you extract with them.
 p.bought={main:kit.main,side:kit.side}
 for(let s of ['main','side'])if(kit[s]!=null){let i=kit[s];if(s==='side'&&p.side===0){delete p.ammo[0];delete p.reserve[0];p.side=null}installWeapon(i,cap(i),packs[i])}
 for(let s of armorSlots)if(kit.armor?.[s]){p.kit[s]=wearable(s,kit.armor[s]-1);p.kit[s].bought=true}
 if(Object.keys(p.kit).length)checkReserve()
 kit.bag.forEach((n,j)=>p.bag[j]+=Math.min(n,Math.max(0,bagSize()-carried())))
 let eq=profile.crew.equipped
 if(eq!=null&&profile.crew.owned.includes(eq)){let b=joinCrew(eq),perks=profile.crew.perks[eq]||[];b[1]=!!perks[0];b[2]=!!perks[1]}
 profile.kit={main:null,side:null,armor:{},bag:[0,0,0,0]};profile.activeRun=true;saveProfile()
}
