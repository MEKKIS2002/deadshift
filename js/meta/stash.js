// Weapon slots retain the original numeric IDs. Armor also needs its rolled perks.
function stores(){
 const s=outpost()
 initFittingStorage(s,profile.kit)
 s.armor??={};s.gear??={};s.supplies??=[0,0,0,0];s.materials??=[0,0,0]
 while(s.materials.length<components.length)s.materials.push(0)
 while(s.supplies.length<items.length)s.supplies.push(0)
 while(profile.kit.bag.length<items.length)profile.kit.bag.push(0)
 return s
}
const rackSize=()=>4+outpost().grid*2
const packLimit=()=>3+fieldCatalog[rig().pack][2]+(skillLevel('l_pouch')?1:0)
const packedCount=()=>profile.kit.bag.reduce((a,b)=>a+b,0)
function armorRefund(level){return level*3}
function purchasedGun(key){
 return key[0]==='w'?outpost().stockBought?.[+key.slice(1)]:profile.kit.purchased?.[key.slice(1)]
}
function gunOffer(key,n){
 return Math.floor(gunPrice(n)*(purchasedGun(key) ? .75 : .375))
}
function sellArmor(key,tier){
 const slot=key.slice(1),source=key[0]==='p'?profile.kit:stores()
 if(!inBase()||mode!=='hub'||!armorSlots.includes(slot)||!tier||source.armor?.[slot]!==tier)return
 delete source.armor[slot];delete source.gear?.[slot]
 profile.coins+=armorRefund(tier);saveProfile();playFX('coin',.4);stashPage('Armor')
}
function savedArmor(g){
 // Exclude floor position, toss and rendering state from the save.
 const copy={}
 for(const k of ['type','slot','tier','max','art','guard','basic','extra','tread','speed','grip','save','sight','model','name','perk','nv','repairs'])
  if(g[k]!=null)copy[k]=g[k]
 copy.life=g.max
 return copy
}
function recoverRaidGear(r){
 const s=stores(),kit=profile.kit
 kit.armor??={};kit.gear??={}
 let packed=0,safe=0
 for(const key of ['main','side']){
  const n=p[key]
  const fitting=p.fits?.[key]??null
  if(n==null||n===0&&!fitting)continue
  delete s.mods[n];p.mods[n]=[]
  if(n!==p.bought?.[key]&&s.stock.length<rackSize()){s.stock.push(n);s.stockFits.push(fitting);s.stockBought.push(!!p.purchased?.[key]);safe++}
  else{kit[key]=n;kit.fits[key]=fitting;kit.purchased[key]=!!p.purchased?.[key];packed++}
 }
 for(const slot of armorSlots){
  const g=p.kit[slot]
  if(!g||g.life<=0)continue
  if(g.bought||s.armor[slot]){
   kit.armor[slot]=g.tier+1;kit.gear[slot]=savedArmor(g);packed++
  }else{s.armor[slot]=g.tier+1;s.gear[slot]=savedArmor(g);safe++}
 }
 p.bag.forEach((n,j)=>{s.supplies[j]+=n;safe+=n})
 if(safe)r.kept.push(safe+' stored')
 if(packed)r.kept.push(packed+' packed for next raid')
 for(const [j,n] of (p.components||[]).entries())if(n){
  s.materials[j]+=n;r.kept.push(n+' × '+components[j].name)
 }
}
function useComponent(j){
 if(j>=3)return craftFromStorage(j)
 const s=stores()
 if(!s.materials[j])return
 if(j===0)s.parts+=4+facilityRank(0,s)
 if(j===1){if(profile.kit.bag[3]>=supplyMax||packedCount()>=packLimit())return;profile.kit.bag[3]++}
 if(j===2){if(s.patch)return;s.patch=true}
 s.materials[j]--;saveProfile();stashPage('Materials','m'+j)
}
function supplyRoom(j,pack){
 const bag=profile.kit.bag,stock=stores().supplies
 return pack?Math.max(0,Math.min(stock[j],packLimit()-packedCount(),supplyMax-bag[j])):bag[j]
}
function moveSupply(j,pack,amount=1,filter='Supplies'){
 const n=Math.min(supplyRoom(j,pack),Math.floor(amount))
 if(!(n>0))return
 const delta=pack?n:-n
 profile.kit.bag[j]+=delta;stores().supplies[j]-=delta
 saveProfile();stashPage(filter,(stores().supplies[j]&&(!profile.kit.bag[j]||pack)?'s':'ps')+j)
}
let stashSort=0
const componentArt=[]
function componentIcon(j){return staticIcon(componentSprite(j))}
function componentSprite(j){
 if(componentArt[j])return componentArt[j]
 if(j>=3)return componentArt[j]=materialSprite(j)
 const k=document.createElement('canvas');k.width=40;k.height=32
 const g=k.getContext('2d'),rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const ink='#0b1218',silver='#a8b7b5'
 rect(5,26,31,2,'#05090d99')
 if(!j){
  for(const x of [8,27]){rect(x,4,5,5,ink);rect(x+1,4,3,4,x===8?'#c84f32':silver)}
  rect(4,8,32,18,ink);rect(6,11,28,13,'#4c5759');rect(4,8,32,2,'#96a1a1')
  rect(7,13,26,8,'#d59d42');rect(8,14,10,6,'#302d28')
  rect(10,16,5,1,silver);rect(12,14,1,5,silver)
  for(let x=20;x<32;x+=3)rect(x,15,2,4,'#755335')
 }else if(j===1){
  rect(4,5,32,22,ink);rect(5,6,30,19,'#28775c');rect(6,6,28,1,'#61be8d')
  for(let x=8;x<33;x+=3){rect(x,22,2,5,'#dda94f');rect(x,9,1,11,'#94bb79')}
  for(const x of [8,21]){rect(x,11,10,8,ink);rect(x+1,12,8,2,'#47575e');rect(x,8,4,2,silver)}
 }else{
  rect(6,5,28,22,ink);rect(7,6,26,19,'#a4a391');rect(8,6,24,16,'#ede4ce')
  for(let y=8;y<22;y+=3)rect(9,y,21,1,'#c9c5b7')
  rect(17,8,5,13,'#b95045');rect(13,12,13,5,'#b95045')
 }
 return componentArt[j]=k
}
function sellGun(key,n){
 const s=stores(),kit=profile.kit
 if(!inBase()||mode!=='hub'||!guns[n])return
 const payout=gunOffer(key,n)
 if(/^w[0-9]+$/.test(key)){
  const i=Number(key.slice(1))
  if(s.stock[i]!==n)return
  s.stock.splice(i,1);s.stockBought.splice(i,1);s.stockFits.splice(i,1)
 }else{
  const slot=slotOf(n)
  if(key!=='p'+slot||kit[slot]!==n)return
  delete kit.purchased[slot];delete kit.fits[slot];kit[slot]=null
 }
 profile.coins+=payout
 saveProfile();playFX('coin',.4);stashPage('Weapons')
}
function stashPage(filter='All',selected='',confirmSale=false){
 const s=stores(),kit=profile.kit,rows=[],packed=[]
 const plain=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const img=src=>`<img src="${src}">`
 const gun=(n,key,action,disabled=false,fit=fixedFitting(n))=>({
  key,n,slot:slotOf(n),category:'Weapons',name:guns[n][0],tone:rarity(n).color,art:`<img ${gunImg(n,fit)}>`,
  tag:fit?.name||(sidearm(n)?'Sidearm':'Primary'),note:(purchasedGun(key)?'Purchased · 75% resale. ':'Recovered · 37.5% resale. ')+(fit?fit.name+' · '+fit.slot+' locked · '+fit.effect:gunDesc(n)||'Available for your next raid.'),
  action,disabled,button:key.startsWith('p')?disabled?'Rack full':'Store weapon':kit[slotOf(n)]==null?'Equip weapon':'Swap weapon'
 })
 for(const slot of ['main','side'])if(kit[slot]!=null)packed.push(gun(kit[slot],'p'+slot,`storeGun('${slot}')`,s.stock.length>=rackSize()))
 s.stock.forEach((n,i)=>rows.push(gun(n,'w'+i,`storeGun(${i})`,false,fittingSpec(s.stockFits[i]))))
 for(const slot of armorSlots)for(const [source,list] of [[kit,packed],[s,rows]]){
  const tier=source.armor?.[slot]
  if(!tier)continue
  const g=source.gear?.[slot]||armorPiece(slot,tier-1)
  list.push({slot,tier,key:(source===kit?'p':'a')+slot,category:'Armor',tag:slot,name:plain(g.model),tone:rarities[tier-1].color,art:img(gearIcon(g).toDataURL()),
   note:plain(g.guard+'% guard · '+g.max+' durability '+(g.perk||'')),action:`swapArmor('${slot}')`,
   button:kit.armor?.[slot]&&s.armor[slot]?'Swap armor':source===kit?'Store armor':'Equip armor'})
 }
 items.forEach(([name,,,tone],j)=>{
  for(const [count,list] of [[s.supplies[j],rows],[kit.bag[j],packed]])if(count){
   const load=list===rows,full=load&&(packedCount()>=packLimit()||kit.bag[j]>=supplyMax)
   list.push({slot:'bag',j,load,key:(load?'s':'ps')+j,category:'Supplies',name,tone,tag:'× '+count,art:img(utilitySprite(j).toDataURL()),note:items[j][2],
    action:`moveSupply(${j},${load})`,button:full?'Bag full':load?'Pack one':'Store one',disabled:full})
  }
 })
 components.forEach(({name,color,source,use,tier},j)=>{
  if(!s.materials[j])return
  const full=j===1&&(packedCount()>=packLimit()||kit.bag[3]>=supplyMax)||j===2&&s.patch
  rows.push({key:'m'+j,category:'Materials',name,tone:color,tag:'×'+s.materials[j]+' '+rarities[tier].name,art:img(componentIcon(j)),note:source+' '+(j>=3?'Used in ':'')+(j===0?'Shard or recycle for '+(4+facilityRank(0,s))+' salvage.':use),
   action:`useComponent(${j})`,button:j>=3?"View recipe":full?j===1?'Bag full':'Already packed':['Recycle','Build pipe bomb','Make dressing'][j],disabled:j<3&&full})
 })
 const visible=rows.filter(a=>filter==='All'||a.category===filter)
 // Sort the view only. Stock indices also identify fittings and purchase history.
 const categories=['Weapons','Armor','Supplies','Materials']
 const byName=(a,b)=>a.name.localeCompare(b.name)
 visible.sort((a,b)=>stashSort?byName(a,b):categories.indexOf(a.category)-categories.indexOf(b.category)||byName(a,b))
 const pick=[...visible,...packed].find(a=>a.key===selected)||visible[0]||packed[0]
 const limit=pick?.slot==='bag'?supplyRoom(pick.j,pick.load):0
 const split=limit>1?`<label class="splitQty">Quantity <input type="range" min="1" max="${limit}" value="1" oninput="this.nextElementSibling.value=this.value"><output>1</output></label>`:''
 const armorSale=pick?.category==='Armor',sale=armorSale||pick?.category==='Weapons'
 const offer=armorSale?'Sell · ◈ '+armorRefund(pick.tier):sale&&pick.n?'Sell · ◈ '+gunOffer(pick.key,pick.n):'Discard'
 const tile=(a,slot)=>{
  const attrs=slot?`data-slot="${slot}"`:''
  if(!a)return `<div ${attrs} class="stkItem vacant"><small>${slot==='main'?'Primary':slot==='side'?'Sidearm':slot}</small><span>+</span></div>`
  const drag=!!a.slot&&!a.disabled
  return `<button ${attrs} draggable="${drag}" data-key="${a.key}" class="stkItem ${a===pick?'chosen':''} ${a.slot==='main'?'long':''}" style="--tone:${a.tone}" onclick="stashPage('${filter}','${a.key}')" title="${a.name}"><small>${a.tag}</small>${a.art}<b>${a.name}</b></button>`
 }
 const tabs=['All','Weapons','Armor','Supplies','Materials'].map(t=>tabBtn(filter===t,t==='Weapons'?'Armory':t,`stashPage('${t}')`)).join('')
 const nav=upgradeTab(0)+tabBtn(false,'High Stakes','stakeGuide()')+tabBtn(false,'Facilities','facilityPage(1)')+tabBtn(false,'Shop','quartermaster(0)')+(insideVan()?tabBtn(false,'Dispatch','truckPage()'):'')
 const worn=slot=>tile(packed.find(a=>a.slot===slot),slot)
 const bag=packed.filter(a=>a.slot==='bag')
 const old=layer.querySelector('.stkGrid')?.scrollTop||0
 hubFrame('Storage','EQUIPMENT DEPOT',`<div class="stk">
 <div class="stkPack"><h3>Raid loadout <small>AT RISK</small></h3>
 <div class="stkArms">${worn('main')}${worn('side')}</div>
 <div class="stkArmor">${armorSlots.map(worn).join('')}</div>
 <h3>Field pouch <small>${packedCount()} / ${packLimit()} PACKED</small></h3>
 <div class="stkBag" data-slot="bag">${bag.map(a=>tile(a,'bag')).join('')}${Array.from({length:Math.max(0,packLimit()-packedCount())},()=>tile(null,'bag')).join('')}</div>
 <p>${kit.side==null?'P1911 issued at deployment. ':''}Shift-click to move gear or a full stack. Drag to move one.</p></div>
 <div class="stkShelf"><h3>Reserve <button class="sortStock" onclick="stashSort=1-stashSort;stashPage('${filter}','${selected}')">Sort · ${stashSort?'A–Z':'Type'}</button><small> ${s.stock.length} OF ${rackSize()} GUNS</small></h3>
 <nav class="hTabs">${tabs}</nav>
 <div class="stkGrid" data-slot="reserve">${visible.map(a=>tile(a)).join('')||'<p>Drop packed items here to store them.</p>'}</div></div>
 <div class="stkInfo" style="--tone:${pick?.tone||'#99b2ad'}">${pick?`<div class="stkHero">${pick.art}</div><div><h3>${pick.name}</h3><p>${confirmSale?armorSale?'Sell this armor permanently?':'Remove this gun and its permanent fitting? This cannot be undone.':pick.note}</p></div>
 ${sale?`<button class="sale" onclick="stashPage('${filter}','${pick.key}',${!confirmSale})">${confirmSale?'Cancel':offer}</button>`:''}
 ${confirmSale?`<button class="go" onclick="${armorSale?'sellArmor':'sellGun'}('${pick.key}',${armorSale?pick.tier:pick.n})">Confirm · ${offer}</button>`:`
 ${split}<button class="go" ${pick.disabled?'disabled':''} onclick="${split?`moveSupply(${pick.j},${pick.load},layer.querySelector('.splitQty input').value,'${filter}')`:pick.action}">${split?(pick.load?'Pack':'Store'):pick.button} ▶</button>`}`:'<p>Extract with gear to fill your reserve.</p>'}</div></div>`,nav)
 const root=layer.querySelector('.stk')
 if(selected)root.querySelector('.stkGrid').scrollTop=old
 let source
 function clear(){
  source=null
  root.querySelectorAll('.valid,.hovered,.lifting').forEach(el=>el.classList.remove('valid','hovered','lifting'))
 }
 root.addEventListener('click',e=>{
  const key=e.target.closest('[data-key]')?.dataset.key
  const a=key&&[...visible,...packed].find(v=>v.key===key)
  if(!e.shiftKey||!a?.slot||a.disabled)return
  e.stopPropagation()
  if(a.slot==='bag')moveSupply(a.j,a.load,Infinity,filter)
  else if(a.category==='Armor')swapArmor(a.slot)
  else storeGun(packed.includes(a)?a.slot:Number(key.slice(1)))
  playFX('rack',.26)
 },true)
 root.ondragstart=e=>{
  const el=e.target.closest('[data-key]')
  source=el&&[...packed,...rows].find(a=>a.key===el.dataset.key)
  if(!source?.slot||source.disabled){clear();e.preventDefault();return}
  e.dataTransfer.effectAllowed='move'
  e.dataTransfer.setData('text/plain',source.name)
  el.classList.add('lifting')
  const dest=packed.includes(source)?'reserve':source.slot
  root.querySelectorAll('[data-slot="'+dest+'"]').forEach(q=>q.classList.add('valid'))
 }
 root.ondragend=clear
 root.ondragover=e=>{
  const target=e.target.closest('.valid')
  root.querySelectorAll('.hovered').forEach(q=>q.classList.remove('hovered'))
  if(!source||!target)return
  e.preventDefault();e.dataTransfer.dropEffect='move';target.classList.add('hovered')
 }
 root.ondrop=e=>{
  e.preventDefault()
  if(!source||!e.target.closest('.valid'))return clear()
  const a=source,load=rows.includes(a)
  clear()
  if(a.slot==='bag')moveSupply(Number(a.key.slice(load?1:2)),load)
  else if(a.category==='Armor')swapArmor(a.slot)
  else storeGun(load?Number(a.key.slice(1)):a.slot)
  playFX('rack',.26)
 }
}
