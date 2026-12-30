// Normal pickup fills an empty equipment slot and packs any spare.
// Shift still lets the player reserve an empty slot for a different item.
function shouldPackGear(q){
 switch(q?.type){
  case 'backpack':return keys.shift||!vestSpecs[q.index]||currentVest()!=null
  case 'wear':return keys.shift||!!p.kit[q.slot]
  case 'melee':return keys.shift||!!p.melee
  case 'dropped':return keys.shift||p[slotOf(q.i)]!=null
  default:return false
 }
}
function gearAction(q){return shouldPackGear(q)?'Pack ':'Equip '}
function promptFor(q){
 if(q.type==='backpack')return gearAction(q)+rarities[fieldTier(q.index)].name+' '+fieldCatalog[q.index][0]+' · '+(vestSpecs[q.index]?vestCapacity(q.index)+' pockets':packSpecs[q.index].slice(0,2).join('×'))
 if(q.type==='decor')return 'Take '+furnishings[q.index].name+' · Safehouse furniture'
 if(q.type==='component'){
  const a=components[q.index]
  return 'Take '+a.name+' · '+rarities[a.tier].name
 }
 if(q.usePrompt)return q.usePrompt()
if(q===broker)return 'Night Exchange · Trade';if(q.type==='treasure')return q.name+' ◈';if(q.type==='packed')return items[q.slot][0]
 if(q.type==='wear')return gearAction(q)+wearLabel(q)
 if(q.type==='note')return 'Take sticky note';if(q.type==='thumb')return "Take the official's thumb";if(q.steel)return bankGatePrompt(q)
 if(q.cell)return cellPrompt(q);if(q.type==='key')return q.code==='STAFF'?(q.master?'Take Master Keycard (+'+(q.uses??5)+' uses)':'Take Security Keycard (+'+(q.uses??1)+' use)'):q.code==='ARMORY'?'Take armory key':'Take cell key '+q.code;if(q.type==='evidenceCash')return 'Take evidence cash · $ '+q.n;if(q.target?.cache)return 'Open security cache';if(q.prize)return 'Epic · '+guns[q.i][0]+' · Sidearm'
 if(q.wood)return (q.h?'Open':'Close')+' door · '+Math.ceil(q.leaf)+'/'+gateMax(q)+(q.leaf<gateMax(q)&&!(q.repairAfter>time)?'  [T] Repair $ '+doorPrice(q):'')
 if(q.type==='search'&&q.target.kind==='beacon')return p.beacon?'Beacon active':wave<10?'ATC beacon · Available wave 10':'Activate runway 09R beacon'
 if(q.type==='search'&&q.target.kind==='generator'&&p.weather?.out)return 'Restore storm grid'
 if(q.type==='search'&&q.target.kind==='generator')return (q.target.side?precinct.power[q.target.side]:bank.power)?'Shut down generator':'Restart generator'
 if(q.type==='search')return q.target.kind==='lantern'?(q.target.on?'Switch off work light':'Switch on work light'):q.target.kind==='radio'?'Play radio · lure infected':'Search '+q.name
 if(q.type==='melee'){
 let t=meleeGear[q.index]
 return gearAction(q)+rarities[t.tier].name+' '+t.name+' · '+t.damage+' DMG · '+t.reach+' reach · '+q.uses+'/'+t.life
 }
 if(q.type==='dropped')return gearAction(q)+guns[q.i][0]+(q.fitting?' · '+fittingSpec(q.fitting).name:'')+' · '+q.loaded+' / '+q.reserve
 if(q.type==='ammo')return q.milestone?'Open '+waveAwards[q.milestone][1]:'Open ammo crate';if(q.type)return q.type==='wall'?rarity(q.i).name+' · '+guns[q.i][0]+'  $ '+q.price:info[q.type][0]
 if(q.h==null)return 'Search supplies'
 if(q.window&&!q.h&&z.some(m=>m.climb?.g===q))return 'Window blocked'
 if(q.repairAfter>time)return Math.ceil(q.repairAfter-time)+'s'
 if(needsSpace(q))return 'Step back to build'
 if(q.window&&!q.h)return 'Barricade window  $ '+price(q)
 return siegeReady(q)?'Fully reinforced':siegeLabel(q)+' barricade  $ '+price(q)+' · '+Math.ceil(q.h)+'/'+gateMax(q)
}
function interact(looting=false){
 let q=interactable(looting)
 if(q){stopTreatment();p.actAt=time}
 if(looting&&shouldPackGear(q))return packFloorGear(q)
 if(q?.type==='backpack')return takeBackpack(q)
 if(q?.type==='packed'?suppliesFull():q?.type==='treasure'&&packFull())return say('Backpack full')
 if(q?.type==='decor')return takeDecor(q)
 if(q?.type==='component')return takeComponent(q)
 if(q?.onUse)return q.onUse(q)
 if(!q&&looting)return
 if(!q)return say('Aim at a nearby object')
if(q===broker)return inventory(true);if(q.type==='treasure'||q.type==='packed'){if(q.type==='treasure')p.valuables.push(q);else if(q.slot>=firstMedicine||carried()<bagSize())p.bag[q.slot]++;else return say('Pouch full');floorGuns.splice(floorGuns.indexOf(q),1);pocketLoot(q);return}
 if(q.steel)return bankGateUse(q);if(q.type==='note')return takeNote(q);if(q.type==='thumb')return takeThumb(q)
 if(q.cell||q.wood)return toggleDoor(q)
 if(q.type==='search')return rummage(q)
 if(q.type==='wear')return takeWear(q)
 if(q.type==='key')return keyPickup(q)
 if(q.type==='evidenceCash')return evidencePickup(q)
 if(q.type==='melee')return takeMelee(q);if(q.type==='dropped')return recoverWeapon(q)
 if(q.type==='ammo')return collect(q);if(q.type)return q.type==='shop'?shop(q):q.type==='field'?fieldGear(q):q.type==='bench'?bench(q):q.type==='wall'?(wallOfferStation=q,offer(q.i,false,q.price)):crate(q)
 if(q.h==null)return openBox(q)
 if(q.window&&!q.h&&z.some(m=>m.climb?.g===q))return
 siegeAction(q)
}
const vendArt=[]
