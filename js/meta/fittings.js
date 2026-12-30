// Permanent weapon upgrades live outside the removable raid attachment list.
const shopFittings=[
 {id:'pulse',name:'Fourth pulse',slot:'Trigger',color:'#ffc162',effect:'Every fourth trigger pull deals 40% more direct damage.'},
 {id:'frost',name:'Cold front',slot:'Muzzle',color:'#82dbfa',effect:'Kills have a 1% chance to slow infected within 200 units by 30% for 2 seconds.'},
 {id:'return',name:'Backfeed',slot:'Magazine',color:'#a3e090',effect:'Killing a Stalker, Wrecker or Bomber loads up to 5 rounds from reserve.'},
 {id:'leech',name:'Lifeline',slot:'Rail',color:'#ff9286',effect:'Each kill has a 1% chance to restore 4 HP, up to full health.'}
]
// A fitting record travels with one physical weapon, including its pulse counter.
function fittingRecord(i){
 if(i==null)return null
 const holder=inBase()?profile.kit:p,slot=slotOf(i)
 return holder?.[slot]===i?holder.fits?.[slot]??null:null
}
function fittingSpec(record){return record?shopFittings.find(f=>f.id===record.id):null}
function fixedFitting(i){return fittingSpec(fittingRecord(i))}
function initFittingStorage(s,kit){
 s.stockBought??=[];s.stockBought.length=s.stock.length;kit.purchased??={}
 s.stockFits??=[]
 s.stockFits.length=s.stock.length
 s.stockFav??=[];s.stockFav.length=s.stock.length
 kit.fits??={};kit.fav??={}
 // Import each old model unlock onto at most one surviving copy.
 if(s.fittings){
  for(const [key,id] of Object.entries(s.fittings)){
   const n=Number(key),slot=slotOf(n),idx=s.stock.indexOf(n)
   if(kit[slot]===n||n===0&&kit.side==null){kit[slot]=n;kit.fits[slot]??={id}}
   else if(idx>=0)s.stockFits[idx]??={id}
  }
  delete s.fittings
 }
}
const fittingArt=[]
function fittingIcon(j){
 if(fittingArt[j])return fittingArt[j]
 const k=document.createElement('canvas');k.width=60;k.height=48
 const g=k.getContext('2d'),ink='#090e14',steel='#55636c',rim='#abb7b4',dark='#262f37',tone=shopFittings[j].color
 const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 function body(x,y,w,h,col){
  r(x-1,y-1,w+2,h+3,ink);r(x,y,w,h,col);r(x,y,w,1,'#ffffff66');r(x+1,y+1,1,h-2,'#ffffff33')
  r(x+w-3,y,3,h,'#080f1955');r(x,y+h-2,w,2,'#05081066')
 }
 function bolt(x,y){r(x,y,4,4,ink);r(x+1,y,2,3,rim);r(x,y+1,4,1,dark)}
 if(j===0){
  body(12,8,35,14,steel);body(17,5,13,4,dark);body(37,4,6,6,rim)
  body(13,22,5,11,dark);body(40,20,5,14,steel);body(17,33,24,5,steel)
  for(let n=0;n<10;n++)body(27+Math.floor((n-3)**2/8),20+n,5,2,tone)
  body(19,11,21,7,ink);for(let x=21;x<39;x+=5)r(x,12,3,5,tone)
  bolt(13,13);bolt(41,13)
 }else if(j===1){
  body(6,17,48,15,steel);body(13,13,30,22,dark)
  for(let x=15;x<43;x+=6){body(x,12,4,24,steel);r(x,17,2,12,tone);r(x,18,1,5,'#edffff')}
  body(5,14,7,20,rim);r(5,17,4,14,ink);body(45,15,6,18,steel);bolt(46,22)
 }else if(j===2){
  for(let x=18;x<42;x+=6)body(x,5,5,9,'#d7a151')
  for(let y=10;y<39;y++){const x=16+Math.floor((y-10)**2/120);r(x-1,y,28,2,ink);r(x,y,26,1,steel);r(x+3,y,18,1,dark);r(x+6,y,3,1,tone);r(x+15,y,2,1,steel)}
  body(15,10,29,5,steel);body(21,37,30,6,dark);r(24,38,24,2,tone)
  for(let y=18;y<35;y+=5)r(34+Math.floor((y-10)**2/120),y,4,2,'#d2af68')
 }else{
  body(10,28,40,8,steel);body(13,12,32,17,dark);body(8,15,6,12,rim);body(44,16,9,9,steel)
  body(17,14,23,12,ink)
  for(let x=19;x<39;x++)r(x,x===26?16:x===29?21:20,1,x===26?5:x===29?4:2,tone)
  for(let x=17;x<43;x+=6)r(x,30,3,6,ink)
  bolt(11,30);bolt(44,30);r(50,17,2,7,tone)
 }
 return fittingArt[j]=k.toDataURL()
}
let fittingGun=null
function equippedFittingGuns(){
 const kit=profile.kit
 return [...new Set([kit.main,kit.side].filter(n=>n!=null))]
}
function fittingPanel(s,pending){
 if(!equippedFittingGuns().length)return '<p>Equip a weapon in your loadout to install a fitting.</p>'
 const models=equippedFittingGuns()
 if(!models.includes(fittingGun))fittingGun=models[0]
 const n=fittingGun,locked=fixedFitting(n)
 const selector='<div class="fitModel"><select aria-label="Equipped weapon" onchange="fittingGun=Number(this.value);facilityPage(1)">'+models.map(i=>`<option value="${i}" ${i===n?'selected':''}>${guns[i][0]}</option>`).join('')+'</select><span>'+(locked?locked.name+' · '+locked.slot+' locked':'One permanent fitting per gun')+'</span></div>'
 if(pending!=null&&!locked){
  const f=shopFittings[pending],old=s.mods[n]?.map(id=>partById.get(id)).find(a=>a?.[3]===f.slot)
  return selector+`<div class="fitConfirm" style="--ink:${f.color}"><img src="${fittingIcon(pending)}"><small>Permanent installation · ${f.slot}</small><b>${f.name} / ${guns[n][0]}</b><p>${f.effect}</p><p>This locks the ${f.slot.toLowerCase()} slot on this ${guns[n][0]} only. Lose the gun and you lose the fitting. ${old?'Replaces '+old[1]+'. ':''}You cannot remove it or choose another workshop fitting.</p><button onclick="facilityPage(1)">Cancel</button> <button onclick="installFitting(${n},${pending})">Install permanently · 4 salvage + 1 ${components[fittingNeeds[pending][0]].name}</button></div>`
 }
 return selector+'<div class="plans fittings">'+shopFittings.map((f,j)=>{
  const own=f===locked,needsLevel=j>=2&&facilityRank(1,s)<2
  return `<div style="--ink:${f.color}" class="${locked&&!own?'unavailable':''}"><img src="${fittingIcon(j)}"><b>${f.name}</b><small>${f.slot} · ${own?'Installed':'Exclusive'}</small><p>${f.effect}</p><div class="planCost"><span>${locked?own?'Slot locked':'Unavailable':needsLevel?'Workshop LV 3':s.grid?recipeCost(s,4,fittingNeeds[j]):'Requires grid 1'}</span><button onclick="facilityPage(1,${j})" ${locked||needsLevel||!s.grid||s.parts<4||!hasMaterials(s,fittingNeeds[j])?'disabled':''}>${locked?own?'Permanent':'Locked':'Review'}</button></div></div>`
 }).join('')+'</div>'
}
function installFitting(n,j){
 const s=stores(),f=shopFittings[j]
 if(!inBase()||!f||j>=2&&facilityRank(1,s)<2||!s.grid||s.parts<4||!hasMaterials(s,fittingNeeds[j])||fixedFitting(n)||!equippedFittingGuns().includes(n))return
 const slot=slotOf(n)
 profile.kit[slot]=n
 profile.kit.fits[slot]={id:f.id}
 spendMaterials(s,fittingNeeds[j]);s.parts-=4
 p.mods[n]=p.mods[n].filter(id=>slotOfPart(id)!==f.slot)
 saveProfile();playFX('rack',.55);facilityPage(1)
}
function fittingKill(i,m,roll=Math.random,record=fittingRecord(i)){
 const f=fittingSpec(record)
 if(!f||inBase())return
 if(f.id==='return'&&(m.stalker||m.heavy||m.bomber)&&record===fittingRecord(i)){
  const count=Math.max(0,Math.min(5,p.reserve[i],cap(i)-p.ammo[i]))
  p.ammo[i]+=count;p.reserve[i]-=count
 }else if(f.id==='leech'&&p.h>0&&p.h<p.max&&roll()<.01)p.h=Math.min(p.max,p.h+4)
 else if(f.id==='frost'&&roll()<.01){
  for(const other of z)if(other.h>0&&dist(m,other)<=200&&line(m,other,0)&&clearRoute(m,other)){
   other.chill=other.slow>0?Math.min(other.chill,.7):.7;other.slow=Math.max(other.slow||0,2)
   other.frostUntil=Math.max(other.frostUntil||0,time+2)
   traitFX('frost',other)
  }
 }
}
