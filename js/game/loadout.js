function utilityDrop(q,chance,enemy=false){
 if(rnd(1)>=chance)return
 let roll=rnd(1),slot=roll<.4?2:roll<.72?1:roll<.97?0:3
 if(enemy)scatter(q,'utility',1,slot)
 else spill(q,'utility',1,slot)
}

function equip(i){
 p.aimItem=false; if(i==null||p.ammo[i]==null||i===p.gun)return
 stopTreatment()
 if(p.bursts?.[p.gun])p.bursts[p.gun].push=0;p.manualZoom=null;p.swapFrom=p.gun;p.flare=p.kick=0;p.gun=i;p.burst=null;p.altQueued=null;cancelReload();p.swapDuration=raiseTime(i);p.switched=time;swapAudio(p.swapFrom,i,p.swapDuration)
}
let wheelTime=-1
cv.addEventListener('wheel',e=>{
 if(mode!=='play'||keys.tab||!e.deltaY)return
 e.preventDefault()
if(spectating()){spectate.zoom=clamp(spectate.zoom*(1+Math.sign(e.deltaY)*.12),.6,6);return}
p.manualZoom=clamp((p.manualZoom??view())+Math.sign(e.deltaY)*.09,.74,targetZoom())

},{passive:false})
cv.oncontextmenu=e=>e.preventDefault()
cv.onpointercancel=()=>fire=false
cv.onpointerleave=()=>fire=false
document.addEventListener('visibilitychange',()=>{if(document.hidden&&worldRunning())pause()})

let queue=[],choiceReadyAt=0
function lockChoices(){
 const panel=layer.firstElementChild
 choiceReadyAt=performance.now()+1000
 panel.inert=true;panel.classList.add('drawing')
 const unlock=()=>{
  if(!panel.isConnected)return
  if(performance.now()<choiceReadyAt)return requestAnimationFrame(unlock)
  panel.inert=false;panel.classList.remove('drawing')
  playFX('terminalKey',.18)
 }
 setTimeout(unlock,1000)
}
function choose(j){
 if(mode!=='perk'||performance.now()<choiceReadyAt||!choices[j])return
 playFX('snap',.48)
 let a=choices[j]
 if(deals.includes(a))setDeal(a[0])
 else if(perks.includes(a))grantTrait(a)
 else a[2]()
 upgrade()
}
function upgrade(){
 if(!queue.length)return play()
 const draft=queue.shift(),grade=draft?.grade
 let risk=draft===true,pool=risk?deals.slice():perks.filter(a=>canRank(a)&&wave>=(a[4]||0))
 if(grade){
  const eligible=pool.filter(a=>traitTier(a)>=grade)
  pool=eligible.concat(pool.filter(a=>traitTier(a)<grade).sort((a,b)=>traitTier(b)-traitTier(a)).slice(0,Math.max(0,3-eligible.length)))
 }
 if(pool.length<3)pool.push(...reserves.filter(a=>a[0]!=='Bandages'||p.h<p.max))
 choices=Array.from({length:3},()=>{
  const weights=pool.map(a=>[1,.88,.68,.44,.23][traitTier(a)]*(traitLink(a)?1.45:1))
  let roll=rnd(weights.reduce((sum,n)=>sum+n,0))
  return pool.splice(weights.findIndex(n=>(roll-=n)<0),1)[0]
 })
 if(!risk&&wave===vaultPerk[4]&&(+p.vault||0)<2&&!choices.includes(vaultPerk))choices[2]=vaultPerk
 const cards=choices.map((a,i)=>{
  const tier=traitTier(a),link=traitLink(a)
  const rankText=risk?'5 WAVES':perks.includes(a)?'RANK '+rankLabel(a,1):'ONE USE'
  return `<article style="--ink:${rarities[tier].color};--n:${i}">
    <div class="traitGrade">${rarities[tier].name}<span>${rankText}</span></div>
    <div class="crest">${perkSymbol(a)}</div><h3>${a[0]}</h3>
    <p>${a[1]}</p>${risk?'<p class="cost">'+a[2]+'</p>':''}
    <div class="link">${link?'◆ '+link:''}</div>
    <button onclick="choose(${i})"><kbd>${i+1}</kbd> Select</button></article>`
 }).join('')
 screen('perk',`<section class="draft">${p.waveClear?.n===wave&&waveAwards[wave]?`<div class="waveSeal" style="--medal:${rarities[waveAwards[wave][2]].color}"><img src="${waveMedal(wave).toDataURL()}"><div>WAVE ${wave} &nbsp; / &nbsp; ${waveAwards[wave][0]}<strong>${p.waveClear.reward}</strong></div></div>`:`<div class=k>WAVE ${wave} CLEARED</div>`}<h2>${grade?'Bonus field trait':risk?'Trade-off':'Field trait'}</h2><div class=row>${cards}</div><div class="fuse"></div></section>`)
 lockChoices()
 playFX('rack',.26)

}
function loadout(){
 let owned=perks.filter(a=>rank(a)>0),r=deals.find(a=>active(a[0]))
 screen('stats',head('Raid upgrades')+`<p>${r?'<b>'+r[0]+'</b> through wave '+p.dealEnd+' · '+r[1]+' · '+r[2]:'No active trade-off'} · Stamina +${staminaRate()}/s after ${staminaDelay()}s</p>
 <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.45cqw;width:76cqw;text-align:left">${owned.map(a=>'<div style="padding:.65cqw;background:#172427"><b>'+a[0]+'</b> &nbsp; '+rankLabel(a)+'</div>').join('')}</div>
 <div style="font-size:1.1cqw">${Object.values(p.kit).map(g=>wearLabel(g)).join("<br>")}</div><p>Cash drop &nbsp; ${cashChance()}% &nbsp; · &nbsp; Scrap drop &nbsp; ${scrapChance()}% &nbsp; · &nbsp; Pickup range &nbsp; ${24+p.magnet*16} px<br>Ammo &nbsp; ${dropChance()}% per type &nbsp; · &nbsp; ${1+Math.floor(1.5*p.yieldBonus)}–${4+Math.ceil(1.5*p.yieldBonus)} rounds per drop<br>Barricades &nbsp; ${p.wall} / ${2*p.wall} HP &nbsp; · &nbsp; Wave repair &nbsp; ${p.crew}%</p><button onclick="pause()">Back &nbsp; [Esc]</button></section>`)
}
function reload(){if(!p.re&&p.reserve[p.gun]>0&&p.ammo[p.gun]<cap(p.gun)){const i=p.gun,empty=!p.ammo[i],feed=feedType(i)
 p.re=reloadTime(i)*(empty&&(feed==='mag'||feed==='tube')?1.16:1)
 beginReloadAudio(i)}}
// Guard against an accidental Ctrl+R / F5 during a raid. The browser's own leave-page
// prompt covers the toolbar button and closing the tab.
let reloadOK=false,reloadAsk=null
function runActive(){return wave>0&&!['home','end'].includes(mode)}
window.addEventListener('beforeunload',e=>{if(runActive()&&!reloadOK){e.preventDefault();e.returnValue=''}})
// One small "are you sure?" box for browser keys that would throw you out of the game.
function askConfirm(title,text,yes,onYes){
 if(reloadAsk)return
 let was=mode;if(worldRunning())pause()
 reloadAsk=document.createElement('div');reloadAsk.className='askBox'
 reloadAsk.innerHTML='<div><b>'+title+'</b><p>'+text+'</p><nav><button data-k="stay" class="go">Keep playing [Esc]</button><button data-k="go">'+yes+' [Enter]</button></nav></div>'
 document.querySelector('main').appendChild(reloadAsk)
 let close=go=>{reloadAsk.remove();reloadAsk=null;if(go)onYes();else if(worldRunning(was)&&mode==='pause')play()}
 reloadAsk.querySelector('[data-k=stay]').onclick=()=>close(false)
 reloadAsk.querySelector('[data-k=go]').onclick=()=>close(true)
 reloadAsk.close=close
}
function askReload(){askConfirm('Reload the game?','Your current raid on wave '+wave+' will be lost.','Reload',()=>{reloadOK=true;location.reload()})}
// F1 normally opens the browser's help page in a new window.
function askHelp(){askConfirm('Open browser help?','F1 opens your browser\'s help page in a new window.','Open help',()=>window.open('https://support.google.com/chrome','_blank'))}
window.onkeydown=e=>{
 if(mode==='depart'||mode==='dying')return
 let reloadKey=e.key==='F5'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r'
 if(reloadAsk){e.preventDefault();if(e.key==='Escape')reloadAsk.close(false);else if(e.key==='Enter'||reloadKey||e.key==='F1')reloadAsk.close(true);return}
 if(reloadKey&&runActive()){e.preventDefault();askReload();return}
 if(e.key==='F1'){e.preventDefault();askHelp();return}

 if(e.key==="Shift")shiftHeld=true
 if(e.key==='F2'||e.code==='Backquote'){
 e.preventDefault();if(e.repeat)return
 if(mode==='admin')play()
 else if(mode==='play'||mode==='pause')labPanel()
 return
 }
 if(mode==='admin'){if(e.key==='Escape')play();return}
 let k=e.key.toLowerCase();if(k==='tab')e.preventDefault();keys[k]=true;if(e.repeat)return
if(mode==='atlas'&&['1','2','3'].includes(k))return pinRoute(['bench','shop','field'][+k-1])
if((k==='tab'||k==='i')&&['play','hub'].includes(mode)&&inBase()){
 if(mode==='hub'&&layer.querySelector('.stk'))return play()
 return stashPage()
}
if((k==='tab'||k==='i')&&['play','atlas'].includes(mode)&&!p.vaulting&&!inBase())return inventory()
if(['inventory','trade','atlas'].includes(mode)){if(['tab','i','escape'].includes(k))play();return}
 if(k==='m'){muted=!muted;roomVolume();if(master)master.gain.setTargetAtTime(muted?0:prefs.volume/100,ac.currentTime,.013);say(muted?'SOUND OFF':'SOUND ON')}
 if(mode==='home'&&k==='enter')return enterBase()
 if(mode==='hub'&&['e','escape'].includes(k))return play()
 if(mode==='results'&&!e.repeat&&(k==='escape'||k==='enter')){e.preventDefault();return enterBase()}
 if(mode==='settings'&&k==='escape')return backOptions()
 if(['stats','help','quit'].includes(mode)&&k==='escape')return pause()
 if(mode==='perk'&&['1','2','3'].includes(k))return choose(+k-1)

 if(mode==='end'&&k==='enter')return enterBase()
 if(mode==='rolling'&&k===' '){layer.querySelector('.receipt button')?.click();return}
 if(mode==='pause'&&k==='escape'||['shop','bench','field','crate','offer'].includes(mode)&&['e','escape'].includes(k))return play()
 if(mode!=='play')return
 if(k==='escape')return pause()
 if(k==='control'){e.preventDefault();return startSlide()}
 if(inBase()){if(k==='v'&&!e.repeat)return swingWeapon(e.shiftKey);if(k==='e'||k==='f')return baseUse();if(k==='r'){p.aimItem=false;reload()}if(k==='1')equip(p.main);if(k==='2')equip(p.side);if(k==='q')equip(p.gun===p.main?p.side:p.main);return}
 if(p.vaulting)return
 if(k===' '){e.preventDefault();let g=interactable();if(!openSill(g)&&p.vault&&vaultSpot())return vaultOver();return vaultWindow(g)}
 if(k==='n'&&rest>0){let bonus=earlyStartBonus();p.cash+=bonus;next();say('Early start  +$ '+bonus);return}
 if(keys.tab&&['1','2','3'].includes(k))return pinRoute(['bench','shop','field'][+k-1])
 if(k==='r'){p.aimItem=false;reload()}
 if(k==='g')equipUtility()
 if(k==='1')equip(p.main)
 if(k==='2')equip(p.side)
 if(k==='x'&&!tearing){p.aimItem=false;dropEquipped()}
 if(k==='t'&&!tearing){let g=interactable();if(g?.wood&&g.leaf>0&&g.leaf<gateMax(g))repairDoor();else if(nvEquipped()){p.nvOff=!p.nvOff;playFX('snap',.3);say(p.nvOff?'Night vision off':'Night vision on')}else{p.torchOff=!p.torchOff;playFX('snap',.28,null,p.torchOff?.82:1.12);say(p.torchOff?'Flashlight off':'Flashlight on')}}
 if(k==='v'&&!e.repeat){if(e.shiftKey)return swingWeapon(true);tearing=nearbyBarricade();tearTime=0;if(!tearing)swingWeapon()}
 if(k==='q')equip(p.gun===p.main?p.side:p.main)
 if(k==='f'&&!tearing)interact(true)

 if(k==='e'&&!tearing)interact()
}
function end(source){
 if(p.fallen||mode==='end'||p.h<=0&&startLastChance())return
 beginFall(source)
}
function showOverrun(){
 playFX('siren',.24,null,.57);if(!lab.used){best=Math.max(wave,best);try{localStorage.deadshift=best}catch{}}screen('end',`<section><div class=k>${mapName==='sunburn'?'SUNBURN':mapName==='westbridge'?'WESTBRIDGE':'BLACKWATER'} / OVERRUN</div><h2>Raid over</h2><p>WAVE ${wave} &nbsp; · &nbsp; ${kills} KILLS &nbsp; · &nbsp; ${p.fallen.clock} SURVIVED<br>BEST WAVE ${best}</p><p class="lost">You didn't make it to an extraction point.<br>Everything from this raid is lost.</p><button class=go onclick="enterBase()">Back to safehouse</button></section>`)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  layer.animate([{opacity:0},{opacity:1}],{duration:1150,easing:'ease-out'})
}
function clock(){return Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')}

window.onkeyup=e=>{if(e.key==='Shift')shiftHeld=false;let k=e.key.toLowerCase();keys[k]=false;if(k==='v'&&tearing){tearing=null;if(tearTime<.25&&mode==='play')swingWeapon()}}
window.onblur=()=>{shiftHeld=false;if(worldRunning())pause()}
cv.onpointermove=e=>{if(mode!=='play')return;let r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)*960/r.width;mouse.y=(e.clientY-r.top)*540/r.height}
cv.onpointerdown=e=>{
 if(mode!=='play'||keys.tab||p.vaulting)return
 stopTreatment()
 cv.onpointermove(e)
 if(e.button===2){if(!p.aimItem&&altFire[p.gun]!=null){p.altQueued=time;return}return sendItem(true)}
 if(e.button!==0)return
 if(p.aimItem)return sendItem(false)
 fire=true
}
window.onpointerup=()=>fire=false
function burst(x,y,col,n){for(let i=0;i<n;i++)fx.push({x,y,col,v:rnd(200)-100,u:rnd(200)-100,t:.1+rnd(.25)})}
function hurt(m,d,passive=false,shot=null){
 if(m.dummy)return targetDamage(m,d)
 if(m.h<=0||m.rise>1)return
 if(m.roamer&&shot&&!passive)alertColumn(m.group?.column,p)
 // The direct hit, splash and any triggered Overload shocks share a projectile budget.
 let budget=shot?.blastBudget
 if(budget&&d>=m.h){
 if(!budget.remaining)d=Math.max(0,m.h-1)
 else budget.remaining--
 }
 if(d<=0)return
 if(m.sleeping)wakeSleeper(m)
 if(m.blind)listenAt(m,p,5)
 m.feast=m.investigate=null;m.forageAt=time+5
 m.hMax??=m.h;m.h-=d;if(p.execute&&m.h>0&&m.h<m.hMax*p.execute&&!m.dummy)m.h=0;if(m.h>0&&!passive)impact(m,false,shot);if(!passive)m.flash=.09
 if(m.rushAttack||p.grabber===m)interruptInfected(m)
 if(m.h<=0){
 if(!passive&&!p.execute&&playDead(m,shot))return
 stopBashing(m)
 traitKill(m)
 if(m.carrier)carrierLoot(m)
 if(m.riot)riotLoot(m)
 if(p.contract===4&&m.officer&&p.tags<3)p.badges.push({x:m.x,y:m.y})
 if(m.official)bankThumb(m);if(m.security&&typeof westSecurityDrop==='function')westSecurityDrop(m);kills++;impact(m,true,shot);dropAmmo(m);rewards(m)
if(shot?.i!=null){
 if(p.ranks['Dead reckoning']&&shot.hitPart==='head'){
  p.ammo[shot.i]=Math.min(cap(shot.i),(p.ammo[shot.i]||0)+1)
  p.deadeyeUntil=time+4
 }
 recordGunKill(shot.i,m,shot)
 fittingKill(shot.i,m,Math.random,shot.vol?.fitting)
 let i=sidearm(shot.i)?p.main:p.side
 if(i!=null){
 if(i===p.main&&rnd(100)<p.kickback)addReserve(i,1)
 if(p.ranks.Relay&&(m.heavy||m.screamer)){let n=Math.min(p.reserve[i],cap(i)-p.ammo[i],Math.ceil(cap(i)*p.ranks.Relay/4));p.reserve[i]-=n;p.ammo[i]+=n}
 }}

 if(p.ranks.Overload&&kills%10===0){traitFX('surge',m);for(let n of z)if(n!==m&&n.h>0&&dist(n,m)<90&&line(m,n,0)){traitFX('arc',m,n);hurt(n,15.6+15*(p.ranks.Overload-1),false,budget?{blastBudget:budget,v:n.x-m.x,u:n.y-m.y}:null)}}
 }
}
