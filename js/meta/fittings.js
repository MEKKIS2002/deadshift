// Permanent model upgrades live outside the removable raid attachment list.
const shopFittings=[
 {id:'pulse',name:'Fourth pulse',slot:'Trigger',color:'#ffc162',effect:'Every fourth shot deals 60% more direct damage, including every pellet.'},
 {id:'frost',name:'Cold front',slot:'Muzzle',color:'#82dbfa',effect:'Direct kills slow nearby infected by 50% for 2 seconds within 120 units.'},
 {id:'return',name:'Backfeed',slot:'Magazine',color:'#a3e090',effect:'Each direct kill feeds up to 2 rounds from reserve into this weapon.'},
 {id:'leech',name:'Lifeline',slot:'Rail',color:'#ff9286',effect:'Direct kills restore 4 HP while wounded, up to half your maximum health.'}
]
function fixedFitting(i){
 const id=profile.outpost?.fittings?.[i]
 return id&&shopFittings.find(f=>f.id===id)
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
function fittingModels(){
 const kit=profile.kit
 return [...new Set([kit.main,kit.side??0,...outpost().stock].filter(n=>n!=null))]
}
function fittingPanel(s,pending){
 const models=fittingModels()
 if(!models.includes(fittingGun))fittingGun=models[0]
 const n=fittingGun,locked=fixedFitting(n)
 const selector='<div class="fitModel"><select aria-label="Weapon model" onchange="fittingGun=Number(this.value);facilityPage(1)">'+models.map(i=>`<option value="${i}" ${i===n?'selected':''}>${guns[i][0]}</option>`).join('')+'</select><span>'+(locked?locked.name+' · '+locked.slot+' locked':'One permanent fitting per weapon model')+'</span></div>'
 if(pending!=null&&!locked){
  const f=shopFittings[pending],old=s.mods[n]?.map(id=>partById.get(id)).find(a=>a?.[3]===f.slot)
  return selector+`<div class="fitConfirm" style="--ink:${f.color}"><img src="${fittingIcon(pending)}"><small>Permanent installation · ${f.slot}</small><b>${f.name} / ${guns[n][0]}</b><p>${f.effect}</p><p>This locks the ${f.slot.toLowerCase()} slot on every ${guns[n][0]}, including future copies. ${old?'Replaces '+old[1]+'. ':''}You cannot remove it or choose another workshop fitting.</p><button onclick="facilityPage(1)">Cancel</button> <button onclick="installFitting(${n},${pending})">Install permanently · 4 salvage</button></div>`
 }
 return selector+'<div class="plans fittings">'+shopFittings.map((f,j)=>{
  const own=f===locked
  return `<div style="--ink:${f.color}" class="${locked&&!own?'unavailable':''}"><img src="${fittingIcon(j)}"><b>${f.name}</b><small>${f.slot} · ${own?'Installed':'Exclusive'}</small><p>${f.effect}</p><div class="planCost"><span>${locked?own?'Slot locked':'Unavailable':s.grid?'4 salvage':'Requires grid 1'}</span><button onclick="facilityPage(1,${j})" ${locked||!s.grid||s.parts<4?'disabled':''}>${locked?own?'Permanent':'Locked':'Review'}</button></div></div>`
 }).join('')+'</div>'
}
function installFitting(n,j){
 const s=outpost(),f=shopFittings[j]
 if(!f||!s.grid||s.parts<4||fixedFitting(n)||!fittingModels().includes(n))return
 s.fittings??={};s.fittings[n]=f.id;s.parts-=4
 const keep=id=>partById.get(id)?.[3]!==f.slot
 s.mods[n]=(s.mods[n]||[]).filter(keep)
 p.mods[n]=p.mods[n].filter(keep)
 saveProfile();playFX('rack',.55);facilityPage(1)
}
function fittingKill(i,m){
 const f=fixedFitting(i)
 if(!f||inBase())return
 if(f.id==='return'&&p[slotOf(i)]===i){
  const count=Math.max(0,Math.min(2,p.reserve[i],cap(i)-p.ammo[i]))
  p.ammo[i]+=count;p.reserve[i]-=count
 }else if(f.id==='leech'&&p.h>0&&p.h<p.max/2)p.h=Math.min(p.max/2,p.h+4)
 else if(f.id==='frost'){
  for(const other of z)if(other.h>0&&dist(m,other)<=120&&line(m,other,0)&&clearRoute(m,other)){
   other.chill=other.slow>0?Math.min(other.chill,.5):.5;other.slow=Math.max(other.slow||0,2)
   burst(other.x,other.y,f.color,5)
  }
 }
}
