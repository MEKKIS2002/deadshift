// Weapon slots retain the original numeric IDs. Armor also needs its rolled perks.
function stores(){
 const s=outpost()
 initFittingStorage(s,profile.kit)
 s.armor??={};s.gear??={};s.supplies??=[0,0,0,0];s.materials??=[0,0,0]
 while(s.materials.length<components.length)s.materials.push(0)
 while(s.supplies.length<items.length)s.supplies.push(0)
 if(profile.starterMedicine){
  s.supplies[firstMedicine+8]+=3
  s.supplies[firstMedicine+5]+=3
  delete profile.starterMedicine
 }
 if(profile.starterLoadout){
  s.stock.push(0,0,0,guns.findIndex(g=>g[0]==='AK-47'))
  s.stockFits.push(null,null,null,null)
  s.stockBought.push(false,false,false,false)
  s.stockFav.push(false,false,false,false)
  s.supplies[0]+=2;s.supplies[1]+=2
  delete profile.starterLoadout
  saveProfile()
 }
 while(profile.kit.bag.length<items.length)profile.kit.bag.push(0)
 return s
}
const rackSize=()=>4+outpost().grid*2
const packLimit=()=>3+vestCapacity()+fieldCatalog[rig().pack][2]+(skillLevel('l_pouch')?1:0)
const packedCount=()=>utilityCount(profile.kit.bag)
const packedTotal=()=>profile.kit.bag.reduce((a,b)=>a+b,0)
const utilitySpace=()=>Math.min(packLimit()-packedCount(),packCapacity(rig().pack)+vestCapacity()-packedTotal())
function armorRefund(level){return coinsFromLegacy(level*3)}
function purchasedGun(key){
 return key[0]==='w'?outpost().stockBought?.[+key.slice(1)]:profile.kit.purchased?.[key.slice(1)]
}
function gunOffer(key,n){
 return Math.floor(gunPrice(n)*(purchasedGun(key) ? .75 : .375))
}
function sellArmor(key,tier){
 const slot=key.slice(1),source=key[0]==='p'?profile.kit:stores()
 if(!inBase()||mode!=='hub'||!armorSlots.includes(slot.split(':')[0])||!tier||source.armor?.[slot]!==tier)return
 if(source.gear?.[slot]?.fav)return say('Favorited item cannot be sold')
 delete source.armor[slot];delete source.gear?.[slot]
 profile.coins+=armorRefund(tier);saveProfile();saleFoley();stashPage('Armor')
}
function savedArmor(g){
 // Exclude floor position, toss and rendering state from the save.
 const copy={}
 for(const k of ['type','slot','tier','max','art','guard','basic','extra','tread','speed','grip','save','sight','model','name','perk','nv','repairs','fav'])
  if(g[k]!=null)copy[k]=g[k]
 copy.life=g.max
 return copy
}
function recoverRaidGear(r){
 const s=stores(),kit=profile.kit
 kit.armor??={};kit.gear??={};kit.fav??={};s.stockFav??=[]
 let packed=0,safe=0
 for(const q of p.packGear||[]){
  if(q.type==='wear'){
   const key=freeArmorKey(s,q.slot);s.armor[key]=q.tier+1;s.gear[key]=savedArmor(q);safe++;continue
  }
  if(q.type==='backpack'){rig().owned[q.index]=true;safe++;continue}
  if(q.type==='melee'){(s.blades??=[]).push({type:'melee',index:q.index,uses:q.uses,w:43,h:14,fav:!!q.fav});safe++;continue}
  s.stock.push(q.i);s.stockFits.push(q.fitting??null);s.stockBought.push(!!q.purchased);s.stockFav.push(!!q.fav);safe++
 }
 p.packGear=[]
 if(p.melee?.uses>0){
  kit.melee={type:'melee',index:p.melee.index,uses:p.melee.uses,w:43,h:14,fav:!!p.melee.fav}
  r.kept.push(meleeGear[p.melee.index].name)
 }
 for(const key of ['main','side']){
  const n=p[key]
  const fitting=p.fits?.[key]??null
  const fav=!!p.favSlots?.[key]
  if(n==null)continue
  delete s.mods[n];p.mods[n]=[]
  if(n!==p.bought?.[key]&&s.stock.length<rackSize()){s.stock.push(n);s.stockFits.push(fitting);s.stockBought.push(!!p.purchased?.[key]);s.stockFav.push(fav);safe++}
  else{kit[key]=n;kit.fits[key]=fitting;kit.purchased[key]=!!p.purchased?.[key];kit.fav[key]=fav;packed++}
 }
 for(const slot of armorSlots){
  const g=p.kit[slot]
  if(!g||g.life<=0)continue
  if(g.bought){
   kit.armor[slot]=g.tier+1;kit.gear[slot]=savedArmor(g);packed++
  }else{const key=freeArmorKey(s,slot);s.armor[key]=g.tier+1;s.gear[key]=savedArmor(g);safe++}
 }
 p.bag.forEach((n,j)=>{s.supplies[j]+=n;safe+=n})
 if(safe)r.kept.push(safe+' stored')
 if(packed)r.kept.push(packed+' packed for next raid')
 for(const [j,n] of (p.components||[]).entries())if(n){
  s.materials[j]+=n;r.kept.push(n+' × '+components[j].name)
 }
}
function useComponent(j){
 if(j>=3)return !roomLocked(1)&&craftFromStorage(j)
 const s=stores()
 if(!s.materials[j])return
 if(j===0)s.parts+=4+facilityRank(0,s)
 if(j===1){if(utilitySpace()<=0)return;profile.kit.bag[3]++}
 if(j===2){if(s.patch)return;s.patch=true}
 s.materials[j]--;saveProfile();stashPage('Materials','m'+j)
}
function supplyRoom(j,pack){
 const bag=profile.kit.bag,stock=stores().supplies
 return pack?Math.max(0,Math.min(stock[j],j>=firstMedicine?packCapacity(rig().pack)+vestCapacity()-packedTotal():utilitySpace())):bag[j]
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
function isFavEntry(a){
 if(!a)return false
 const s=stores(),k=profile.kit
 if(a.key?.startsWith('w')&&Number.isInteger(+a.key.slice(1)))return !!s.stockFav?.[+a.key.slice(1)]
 if(a.key==='pmain'||a.key==='pside')return !!k.fav?.[a.key.slice(1)]
 if(a.gear)return !!a.gear.fav
 if(a.blade)return !!(a.index<0?k.melee?.fav:s.blades?.[a.index]?.fav)
 if(a.field!=null)return !!s.fieldFav?.[a.field]
 return false
}
function toggleStockFav(key,filter='All'){
 const s=stores(),k=profile.kit
 s.stockFav??=[];k.fav??={}
 if(/^w\d+$/.test(key)){const i=+key.slice(1);if(i<s.stock.length)s.stockFav[i]=!s.stockFav[i]}
 else if(key==='pmain'||key==='pside')k.fav[key.slice(1)]=!k.fav[key.slice(1)]
 else if(key.startsWith('blade')){
  const idx=Number(key.slice(5)),target=idx<0?k.melee:s.blades?.[idx]
  if(target)target.fav=!target.fav
 }else if(/^f\d+$/.test(key)){
  const id=+key.slice(1);(s.fieldFav??={})[id]=!s.fieldFav[id]
 }else{
  const slot=key.slice(1),src=key[0]==='p'?k:s
  const tier=src.armor?.[slot]
  if(tier){
   const g=(src.gear??={})[slot]??=savedArmor(armorPiece(slot.split(':')[0],tier-1))
   g.fav=!g.fav
  }
 }
 playFX('snap',.18,null,1.35)
 saveProfile();stashPage(filter,key)
}
function sellGun(key,n){
 const s=stores(),kit=profile.kit
 if(!inBase()||mode!=='hub'||!guns[n])return
 s.stockFav??=[];kit.fav??={}
 const payout=gunOffer(key,n)
 if(/^w[0-9]+$/.test(key)){
  const i=Number(key.slice(1))
  if(s.stock[i]!==n||s.stockFav[i])return
  s.stock.splice(i,1);s.stockBought.splice(i,1);s.stockFits.splice(i,1);s.stockFav.splice(i,1)
 }else{
  const slot=slotOf(n)
  if(key!=='p'+slot||kit[slot]!==n||kit.fav[slot])return
  delete kit.purchased[slot];delete kit.fits[slot];delete kit.fav[slot];kit[slot]=null
 }
 profile.coins+=payout
 saveProfile();saleFoley();stashPage('Weapons')
}
// Quantities stay compatible with crafting and old saves. Each copy has its own cell.
const stockCols=12
function stockCopies(list){
 const copies=[],gunsSeen={}
 for(const a of list){
  const id=a.category==='Weapons'&&!a.blade?'gun'+a.n:a.key
  const start=gunsSeen[id]||0
  if(a.category==='Weapons')gunsSeen[id]=start+1
  const [w,h]=a.blade?[3,1]:({helmet:[2,2],vest:[3,2],gloves:[1,2],boots:[2,2],pack:[3,3],rig:[3,2],mask:[2,2],liner:[2,2],main:[4,2],side:[2,1]})[a.slot]||[1,1]
  for(let i=0;i<(a.count??1);i++)copies.push({...a,w,h,uid:id+'-'+(start+i),key:a.key+(i?'-'+i:'')})
 }
 return copies
}
function stockLayout(list,saved){
 const cells=[],layout={}
 const span=(a,rot=a.rot)=>[rot?a.h:a.w,rot?a.w:a.h]
 function fits(a,x,y,rot=a.rot){
  const [w,h]=span(a,rot)
  if(x<0||x+w>stockCols||y<0)return false
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
   const other=cells[j*stockCols+i]
   if(other&&other!==a)return false
  }
  return true
 }
 function place(a,x,y,rot=a.rot){
  const r=rot?1:0
  a.rot=r
  layout[a.uid]=r?[x,y,1]:[x,y]
  const [w,h]=span(a,r)
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)cells[j*stockCols+i]=a
 }
 for(const a of list){
  const pos=saved?.[a.uid]
  if(Array.isArray(pos)&&pos.length>=2&&Number.isInteger(pos[0])&&Number.isInteger(pos[1])){
   const rot=pos[2]?1:0
   if(fits(a,pos[0],pos[1],rot))place(a,pos[0],pos[1],rot)
  }
 }
 let first=0
 for(const a of list)if(!layout[a.uid]){
  while(cells[first])first++
  let k=first
  while(!fits(a,k%stockCols,Math.floor(k/stockCols),0))k++
  place(a,k%stockCols,Math.floor(k/stockCols),0)
 }
 return {layout,fits,span,height:Math.max(8,Math.ceil(cells.length/stockCols)+2)}
}
const filteredBoard={}
function storeBlade(index,filter='All'){
 const stock=stores().blades??=[],k=profile.kit,old=k.melee
 if(index>=0&&!stock[index])return
 k.melee=index<0?null:stock.splice(index,1)[0]
 if(old)stock.push(old)
 saveProfile();stashPage(filter)
}
function stashPage(filter='All',selected='',confirmSale=false,click=null){
 const s=stores(),kit=profile.kit
 let rows=[],packed=[]
 const plain=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const img=src=>`<img src="${src}">`
 const gun=(n,key,action,disabled=false,fit=fixedFitting(n))=>({
  key,n,slot:slotOf(n),category:'Weapons',name:guns[n][0],tone:rarity(n).color,art:`<img ${gunImg(n,fit)}>`,
  tag:fit?.name||(sidearm(n)?'Sidearm':'Primary'),note:(purchasedGun(key)?'Purchased · 75% resale. ':'Recovered · 37.5% resale. ')+(fit?fit.name+' · '+fit.slot+' locked · '+fit.effect:gunDesc(n)||'Available for your next raid.'),
  action,disabled,button:key.startsWith('p')?disabled?'Rack full':'Unequip':kit[slotOf(n)]==null?'Equip weapon':'Swap weapon'
 })
 for(const slot of ['main','side'])if(kit[slot]!=null)packed.push(gun(kit[slot],'p'+slot,`storeGun('${slot}')`,false))
 s.stock.forEach((n,i)=>rows.push(gun(n,'w'+i,`storeGun(${i})`,false,fittingSpec(s.stockFits[i]))))
 for(const [source,list] of [[kit,packed],[s,rows]])for(const [key,tier] of Object.entries(source.armor||{})){
  const slot=key.split(':')[0]
  if(!tier||!armorSlots.includes(slot)||!/^\w+(:\d+)?$/.test(key))continue
  const g=source.gear?.[key]||armorPiece(slot,tier-1)
  list.push({gear:g,slot,tier,key:(source===kit?'p':'a')+key,category:'Armor',tag:slot,name:plain(g.model),tone:rarities[tier-1].color,art:img(gearIcon(g).toDataURL()),
   note:plain(g.guard+'% guard · '+g.max+' durability '+(g.perk||'')),
   button:source===kit?'Unequip':kit.armor?.[slot]?'Swap armor':'Equip armor'})
 }
 items.forEach(([name,,,tone],j)=>{
  for(const [count,list] of [[s.supplies[j],rows],[kit.bag[j],packed]])if(count){
   const load=list===rows,full=load&&!supplyRoom(j,true)
   list.push({slot:'bag',j,load,count,key:(load?'s':'ps')+j,category:'Supplies',name,tone,tag:'× '+count,art:img(utilitySprite(j).toDataURL()),note:items[j][2]+(j>=firstMedicine?' Use from inventory.':''),
    action:`moveSupply(${j},${load})`,button:full?'Bag full':load?'Pack one':'Store one',disabled:full})
  }
 })
 components.forEach(({name,color,source,use,tier},j)=>{
  if(!s.materials[j])return
  const full=j===1&&(utilitySpace()<=0)||j===2&&s.patch
  rows.push({count:s.materials[j],key:'m'+j,category:'Materials',name,tone:color,tag:'×'+s.materials[j]+' '+rarities[tier].name,art:img(componentIcon(j)),note:source+' '+(j>=3?'Used in ':'')+(j===0?'Shard or recycle for '+(4+facilityRank(0,s))+' salvage.':use),
   action:`useComponent(${j})`,button:j>=3?"View recipe":full?j===1?'Bag full':'Already packed':['Recycle','Build pipe bomb','Make dressing'][j],disabled:j<3&&full})
 })
 const categories=['Weapons','Armor','Supplies','Materials']
 for(const [i,[name,,slots,kg,note]] of fieldCatalog.entries()){
  if(!rig().owned[i])continue
  const equipped=fieldActive(i),slot=packSpecs[i]?'pack':vestSpecs[i]?'rig':i===3?'mask':'liner'
  const disabled=equipped&&i===0||!fieldFits(i,equipped)
  const stats=packSpecs[i]?packCapacity(i)+' cells':vestSpecs[i]?vestCapacity(i)+' pockets':kg+' kg'
  const button=equipped&&i===0?'Default pack':disabled?'Unload items':equipped?'Unequip':'Equip'
  ;(equipped?packed:rows).push({slot,key:'f'+i,field:i,category:'Armor',name,tag:stats,art:img(fieldSprite(i).toDataURL()),tone:rarities[fieldTier(i)??0].color,
   note:stats+' · '+note,button,disabled})
 }
 const blade=(q,i)=>{
  const def=meleeGear[q.index]
  return {key:'blade'+i,slot:'melee',index:i,category:'Weapons',blade:true,name:def.name,tone:rarities[def.tier].color,art:img(meleeIcon(q.index).toDataURL()),note:q.uses+' uses left',button:i<0?'Unequip':'Equip',action:'storeBlade('+i+')'}
 }
 ;(s.blades||[]).forEach((q,i)=>rows.push(blade(q,i)))
 if(kit.melee)packed.push(blade(kit.melee,-1))
 const compare=(a,b)=>(stashSort?0:categories.indexOf(a.category)-categories.indexOf(b.category))||a.name.localeCompare(b.name)
 rows=stockCopies(rows).sort(compare);packed=stockCopies(packed)
 const visible=rows.filter(a=>filter==='All'||a.category===filter)
 const viewState=filter==='All'?s:filteredBoard
 if(viewState!==s&&(!selected||viewState.filter!==filter)){
  viewState.filter=filter;viewState.stockLayout=null
 }
 const {layout,fits,span,height}=stockLayout(visible,viewState.stockLayout)
 const pick=[...visible,...packed].find(a=>a.key===selected)||visible[0]||packed[0]
 const stockArea=(a,[x,y,rot=a.rot])=>{const [w,h]=span(a,rot);return (y+1)+' / '+(x+1)+' / span '+h+' / span '+w}
 const armorSale=pick?.category==='Armor'&&pick.field==null,sale=armorSale||pick?.category==='Weapons'&&!pick.blade
 const pickFav=isFavEntry(pick),canFav=pick&&(armorSale||pick.category==='Weapons'||pick.field!=null)
 const offer=armorSale?'Sell · ◈ '+money(armorRefund(pick.tier)):sale&&pick.n!=null?'Sell · ◈ '+money(gunOffer(pick.key,pick.n)):'Discard'
 const tile=(a,slot)=>{
  const attrs=slot?`data-slot="${slot}"`:''
  if(!a)return `<div ${attrs} class="stkItem vacant"><small>${slot==='main'?'Primary':slot==='side'?'Sidearm':slot==='rig'?'Utility vest':slot}</small><span>+</span></div>`
  const fav=isFavEntry(a)
  const rotCls=!slot&&a.rot?'rot90':''
  const [rw,rh]=!slot?span(a,a.rot):[a.w,a.h]
  const rotVars=!slot&&a.rot?`--rw:${rw};--rh:${rh};`:''
  const position=(slot?'':'grid-area:'+stockArea(a,layout[a.uid])+';')+rotVars+(a.category==='Weapons'||a.category==='Armor'?'--gear:'+a.tone:'')
  const label=a.w>1&&a.h>1||slot&&slot!=='bag'
  return `<button ${attrs} draggable="${!slot||!a.disabled}" data-key="${a.key}" class="stkItem ${a===pick?'chosen':''} ${rotCls} ${fav?'isFav':''} ${a.category==='Materials'?'ingredient':''}" style="${position}" onclick="stashPage('${filter}','${a.key}',false,event)" aria-label="${a.name}" title="${a.name}">${a.art}${label?'<b>'+a.name+'</b>':''}${fav?'<span class="favStar" title="Favorited">★</span>':''}</button>`
 }
 const tabs=['All','Weapons','Armor','Supplies','Materials'].map(t=>tabBtn(filter===t,t==='Weapons'?'Armory':t,`stashPage('${t}')`)).join('')
 const nav=upgradeTab(0)+tabBtn(false,'High Stakes','stakeGuide()')+(roomLocked(1)?'':tabBtn(false,'Facilities','facilityPage(1)'))+(roomLocked(6)?'':tabBtn(false,'Shop','quartermaster(0)'))+(insideVan()?tabBtn(false,'Dispatch','truckPage()'):'')
 const worn=slot=>tile(packed.find(a=>a.slot===slot),slot)
 const bag=packed.filter(a=>a.slot==='bag')
 const packScroll=layer.querySelector('.stkPack')?.scrollTop||0
 const old=layer.querySelector('.stkGrid')?.scrollTop||0
 hubFrame('Storage','EQUIPMENT DEPOT',`<div class="stk">
 <div class="stkPack"><h3>Raid loadout <small>Equipped</small></h3>
 <div class="stkArms">${worn('main')}${worn('side')}${worn('melee')}</div>
 <div class="stkWear"><div>${armorSlots.map(worn).join('')}</div><canvas class="operator" width="64" height="116" data-wear></canvas><div>${['pack','rig','mask','liner'].map(worn).join('')}</div></div>
 <h3>Backpack ${vestCapacity()?'+ vest':''} <small>${packedTotal()}/${packCapacity(rig().pack)+vestCapacity()} · ${packedCount()}/${packLimit()} UTILITY</small></h3>
 <div class="stkBag" data-slot="bag">${bag.map(a=>tile(a,'bag')).join('')}${Array.from({length:Math.max(0,utilitySpace())},()=>tile(null,'bag')).join('')}</div>
 <p>Drag gear · Double-click to store</p></div>
 <div class="stkShelf"><h3>Reserve <button class="sortStock" onclick="masteryPage()">Mastery</button> <button class="sortStock">Sort · ${stashSort?'A–Z':'Type'}</button><small> ${s.stock.length} OF ${rackSize()} GUNS</small></h3>
 <nav class="hTabs">${tabs}</nav>
 <div class="stkGrid" data-slot="reserve"><div class="stockBoard" style="grid-template-rows:repeat(${height},8.333333cqw)">${visible.map(a=>tile(a)).join('')}<i class="stockGhost"  hidden></i></div></div></div>
 <div class="stkInfo" >${pick?`<div class="stkHero ${pick.category==='Materials'?'ingredient':''}">${pick.art}</div><div><h3>${pick.name}</h3><p>${confirmSale?armorSale?'Sell this armor permanently?':'Remove this gun and its permanent fitting? This cannot be undone.':pick.note}</p></div>
 ${canFav?`<button class="favBtn ${pickFav?'on':''}" onclick="toggleStockFav('${pick.key}','${filter}')" title="Protect from accidental selling">${pickFav?'★ Favorited':'☆ Favorite'}</button>`:''}
 ${sale?pickFav?`<button class="sale" disabled title="Remove Favorite ★ to sell">Protected ★</button>`:`<button class="sale" onclick="stashPage('${filter}','${pick.key}',${!confirmSale})">${confirmSale?'Cancel':offer}</button>`:''}
 ${confirmSale&&!pickFav?`<button class="go" onclick="${armorSale?'sellArmor':'sellGun'}('${pick.key}',${armorSale?pick.tier:pick.n})">Confirm · ${offer}</button>`:`
 <button class="go" ${pick.disabled?'disabled':''} onclick="${pick.action}">${pick.button} ▶</button>`}`:'<p>Extract with gear to fill your reserve.</p>'}</div></div>`,nav)
 const root=layer.querySelector('.stk')
 const loadout={main:kit.main,side:kit.side,kit:{}}
 for(const a of packed)if(a.gear)loadout.kit[a.slot]=a.gear
 const entries=new Map([...packed,...visible].map(a=>[a.key,a]))
 for(const el of root.querySelectorAll('[data-key]')){
  const a=entries.get(el.dataset.key)
  if(a?.gear||a?.category==='Weapons'&&!a.blade)gearHover(el,a.gear||{type:'dropped',i:a.n},loadout,packed.includes(a))
  else if(a?.field!=null)fieldCard(el,a.field)
  else if(a)itemCard(el,()=>({title:a.name,kind:a.category,tone:a.tone,note:a.note}))
 }
 const operator=root.querySelector('[data-wear]')
 drawOperator(operator,loadout.kit)
 root.querySelector('.stkPack').scrollTop=packScroll
 if(selected)root.querySelector('.stkGrid').scrollTop=old
 const grid=root.querySelector('.stkGrid'),board=root.querySelector('.stockBoard'),ghost=board.querySelector('.stockGhost')
 let source,dx,dy,dragRot=0,lastDrag=null
 const onRotKey=e=>{
  if(!source||e.key.toLowerCase()!=='r')return
  e.preventDefault()
  dragRot=1-dragRot
  if(lastDrag&&grid.contains(lastDrag.target))destination(lastDrag)
  playFX('snap',.12,null,1.35)
 }
 window.addEventListener('keydown',onRotKey)
 function clear(){
  source=null;lastDrag=null;ghost.hidden=true;ghost.classList.remove('rot90')
  window.removeEventListener('keydown',onRotKey)
  if(typeof clearDragComparison==='function')clearDragComparison()
  root.querySelectorAll('.valid,.hovered,.lifting').forEach(el=>el.classList.remove('valid','hovered','lifting'))
 }
 function transfer(a,pos){
  const fromBag=packed.includes(a)
  if(!a.slot||a.disabled)return
  if(a.blade){
   if(fromBag&&pos){
    layout['blade'+(s.blades?.length||0)+'-0']=dragRot?[pos[0],pos[1],1]:pos
    viewState.stockLayout=layout
   }
   storeBlade(a.index,filter)
  }else if(a.field!=null){
   const i=a.field,r=rig()
   if(!r.owned[i]||!fieldFits(i,fromBag))return
   if(packSpecs[i])r.pack=fromBag?0:i
   else if(vestSpecs[i])r.vest=fromBag?null:i
   else r.active[i]=!fromBag
   if(pos){layout[a.uid]=dragRot?[pos[0],pos[1],1]:pos;viewState.stockLayout=layout}
   saveProfile();stashPage(filter,a.key)
  }else if(a.slot==='bag'){
   // Close only the selected copy's gap. Preserve the other copies' positions.
   if(!fromBag){
    const last='s'+a.j+'-'+(s.supplies[a.j]-1)
    if(last!==a.uid)layout[a.uid]=layout[last]
    delete layout[last]
   }else if(pos)layout['s'+a.j+'-'+s.supplies[a.j]]=pos
   viewState.stockLayout=layout
   moveSupply(a.j,a.load,1,filter)
  }else if(a.category==='Armor'){
   const savePos=pos&&dragRot?[pos[0],pos[1],1]:pos
   if(savePos)viewState.stockLayout=layout
   swapArmor(a.slot,fromBag?null:a.key.slice(1),filter,savePos)
  }else{
   if(fromBag&&pos){
    const id='gun'+a.n+'-'+s.stock.filter(n=>n===a.n).length
    layout[id]=dragRot?[pos[0],pos[1],1]:pos;viewState.stockLayout=layout
   }
   storeGun(fromBag?a.slot:Number(a.key.slice(1)))
  }
  handleItem(a)
 }
 root.addEventListener('click',e=>{
  const key=e.target.closest('[data-key]')?.dataset.key
  const a=key&&[...visible,...packed].find(v=>v.key===key)
  if(!a?.slot||a.disabled)return
  // The first click redraws the inspector and replaces the original button.
  const twice=click&&click.detail&&e.detail&&selected===key&&packed.includes(a)&&
   e.timeStamp-click.timeStamp<500&&Math.hypot(e.clientX-click.clientX,e.clientY-click.clientY)<8
  if(!e.shiftKey&&!twice)return
  e.stopPropagation();transfer(a)
 },true)
 if(!confirmSale&&(pick?.slot==='bag'||pick?.category==='Armor'||pick?.blade))root.querySelector('.stkInfo .go').onclick=()=>transfer(pick)
 root.querySelector('.sortStock:last-of-type').onclick=()=>{
  stashSort=1-stashSort
  viewState.stockLayout=stockLayout(visible.slice().sort(compare),{}).layout
  saveProfile();stashPage(filter)
 }
 root.ondragstart=e=>{
  const el=e.target.closest('[data-key]')
  source=el&&[...packed,...visible].find(a=>a.key===el.dataset.key)
  if(!source||packed.includes(source)&&source.disabled){clear();e.preventDefault();return}
  dragRot=source.rot?1:0
  const [rw,rh]=span(source,dragRot)
  const rect=el.getBoundingClientRect()
  dx=rows.includes(source)?clamp(Math.floor((e.clientX-rect.left)*rw/rect.width),0,rw-1):0
  dy=rows.includes(source)?clamp(Math.floor((e.clientY-rect.top)*rh/rect.height),0,rh-1):0
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',source.name)
  handleItem(source,true);el.classList.add('lifting')
  if(rows.includes(source)&&!source.disabled&&source.slot)operator.classList.add('valid')
  if(rows.includes(source)&&source.slot&&!source.disabled)
   root.querySelectorAll('[data-slot="'+source.slot+'"]').forEach(q=>q.classList.add('valid'))
 }
 function destination(e){
  const r=board.getBoundingClientRect(),unit=r.width/stockCols
  const [rw,rh]=span(source,dragRot)
  const ox=Math.min(dx,rw-1),oy=Math.min(dy,rh-1)
  const x=Math.floor((e.clientX-r.left)/unit)-ox,y=Math.floor((e.clientY-r.top)/unit)-oy
  const ok=fits(source,x,y,dragRot)&&(!packed.includes(source)||!source.disabled)
  ghost.hidden=!ok&&packed.includes(source);ghost.classList.toggle('invalid',!ok);ghost.classList.toggle('rot90',!!dragRot)
  ghost.style.gridArea=stockArea(source,[Math.max(0,Math.min(x,stockCols-rw)),Math.max(0,y),dragRot])
  return ok?[x,y]:null
 }
 root.ondragend=clear
 root.ondragover=e=>{
  if(!source)return
  lastDrag=e
  ghost.hidden=true
  const target=e.target.closest('.valid')
  root.querySelectorAll('.hovered').forEach(el=>el.classList.remove('hovered'))
  if(typeof clearDragComparison==='function')clearDragComparison()
  if(grid.contains(e.target)){
   if(!destination(e)&&!packed.includes(source))return
  }else if(target){
   target.classList.add('hovered')
   if(typeof showDragComparison==='function'){
    const compItem=source.gear||(source.category==='Weapons'&&!source.blade?{type:'dropped',i:source.n}:null)
    if(compItem&&target!==operator)showDragComparison(target,compItem,loadout)
    else if(source.field!=null)showDragComparison(target,{type:'fieldGear',index:source.field})
   }
  }else return
  e.preventDefault();e.dataTransfer.dropEffect='move'
 }
 root.ondrop=e=>{
  e.preventDefault()
  if(!source)return
  const a=source,rot=dragRot,pos=grid.contains(e.target)?destination(e):null
  const wear=operator.classList.contains('valid')&&e.target===operator
  clear()
  if(wear||packed.includes(a)&&grid.contains(e.target))return transfer(a,pos)
  if(pos&&rows.includes(a)){
   handleItem(a);a.rot=rot;layout[a.uid]=rot?[pos[0],pos[1],1]:pos;viewState.stockLayout=layout
   saveProfile();stashPage(filter,a.key)
  }else if(pos||e.target.closest('[data-slot]')?.dataset.slot===a.slot&&rows.includes(a))transfer(a,pos)
 }
}
