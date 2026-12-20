// Visual armory: every gun with its picture, and every attachment with its icon.
// Used by the admin panel (Armory tab) and the safehouse range locker.
let armoryFilter='all'
function armoryHTML(){
 let i=p.gun,ids=byName(guns.map((_,k)=>k),k=>guns[k][0])
 if(armoryFilter!=='all')ids=ids.filter(k=>armoryFilter==='side'?sidearm(k):!sidearm(k))
 let gunCards=ids.map(k=>{let r=rarity(k);return `<button class="aGun ${k===i?'on':''}" style="--tone:${r.color}" onclick="armoryGive(${k})" title="${guns[k][0]}"><img ${gunImg(k)}><b>${guns[k][0]}</b><small>${r.name} · ${sidearm(k)?'Sidearm':'Primary'}</small></button>`}).join('')
 let list=byName(parts.map((a,j)=>j),j=>parts[j][1]),fits=list.filter(j=>compatible(parts[j],i)),rest=list.filter(j=>!compatible(parts[j],i))
 let part=j=>{let a=parts[j],on=has(a[0]),ok=compatible(a,i)
  return `<button class="aPart ${on?'on':''}" ${ok?'':'disabled'} onclick="armoryMod(${j})" title="${a[4]}">${typeof slotIcon==='function'&&benchIcons[a[3]]?slotIcon(a[3]):'<i></i>'}<span><b>${a[1]}</b><small>${a[3]} · ${a[4]}</small></span><em>${on?'FITTED':ok?'+':'—'}</em></button>`}
 let r=rarity(i)
 return `<div class="armory">
 <div class="aLeft"><nav class="hubTabs">${[['all','All weapons'],['main','Primaries'],['side','Sidearms']].map(([id,t])=>`<button class="${armoryFilter===id?'on':''}" onclick="armoryFilter='${id}';armoryRefresh()">${t}</button>`).join('')}</nav><div class="aGuns">${gunCards}</div></div>
 <div class="aRight"><div class="aHero" style="--tone:${r.color}"><img ${gunImg(i)}><div><b>${guns[i][0]}</b><small>${r.name} · ${gunFamilies[i]||''}</small>
 <span>${gunDesc(i)?gunDesc(i)+' · ':''}${power(i).toFixed(1)} dmg × ${guns[i][5]} · ${Math.round(60/delay(i))} RPM · ${cap(i)} mag · ${reloadTime(i).toFixed(2)} s reload</span></div></div>
 <div class="row"><button onclick="armoryKit(true)">Fit full kit</button><button onclick="armoryKit(false)">Remove all</button><button onclick="armoryAmmo()">Refill ammo</button></div>
 <h4>${fixedFitting(i)?fixedFitting(i).name+' · '+fixedFitting(i).slot+' locked · ':''}Attachments · ${fits.length} fit this gun</h4><div class="aParts">${fits.map(part).join('')}</div>
 <h4 class="dim">Not compatible</h4><div class="aParts dim">${rest.map(part).join('')}</div></div></div>`
}
function armoryRefresh(){if(mode==='admin')labPanel();else rangeLocker()}
function armoryUsed(){if(mode==='admin')lab.used=true}
function armoryGive(k){
 armoryUsed()
 let slot=slotOf(k)
 if(p[slot]!==k){if(p[slot]!=null){if(inBase()){delete p.ammo[p[slot]];delete p.reserve[p[slot]];p[slot]=null}else leaveWeapon(slot)}installWeapon(k,cap(k),packs[k])}
 else equip(k)
 p.aimItem=false;p.cd=0;armoryRefresh()
}
function armoryFit(a,remove){
 let i=p.gun;if(!compatible(a,i))return
 if(!p.built[i].includes(a[0]))p.built[i].push(a[0])
 p.mods[i]=p.mods[i].filter(k=>partById.get(k)[3]!==a[3])
 if(!remove)p.mods[i].push(a[0])
}
function armoryMod(j){armoryUsed();armoryFit(parts[j],has(parts[j][0]));armoryAmmo(true);armoryRefresh()}
function armoryKit(full){armoryUsed();let i=p.gun;p.mods[i]=[];if(full)for(let a of parts)if(compatible(a,i))armoryFit(a,false);armoryAmmo(true);armoryRefresh()}
function armoryAmmo(quiet){let i=p.gun;addReserve(i,0);p.ammo[i]=cap(i);p.reserve[i]=reserveMax(i);p.re=0;if(!quiet)armoryRefresh()}
