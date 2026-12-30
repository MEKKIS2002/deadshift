function wallPrice(i){let t=rarities.indexOf(rarity(i));return Math.round(.6*([1200,1900,3000,4400][t]+guns[i][1]*.5)/25)*25}
function stockWalls(){
 for(let q of wallStations){let k=stations.indexOf(q);if(k>=0)stations.splice(k,1)}
 for(let k=walls.length-1;k>=0;k--)if(walls[k].wallCase)walls.splice(k,1)
 wallStations.length=0
 const clearSpot=s=>!walls.some(r=>s.x-s.w/2<r.x+r.w&&s.x+s.w/2>r.x&&s.y-s.h/2<r.y+r.h&&s.y+s.h/2>r.y)
 const placeCase=(s,pool)=>{
  let i=pool[Math.floor(rnd(pool.length))]
  if(typeof gunCaseSprite==='function')gunCaseSprite(i)
  let q={...s,type:'wall',i,price:wallPrice(i),used:false}
  stations.push(q);wallStations.push(q)
  furnitureRect(q.x-q.w/2,q.y-q.h/2,q.w,q.h)
  walls.at(-1).wallCase=q
 }
 let houses=blocks.filter(b=>b.housePart&&b.caseSpots?.length).sort(()=>rnd(1)-.5)
 let commonUncommon=[...rarities[0].ids,...rarities[1].ids],spots=[]
 for(let b of houses){
  let valid=b.caseSpots.filter(clearSpot)
  if(!valid.length)continue
  let first=valid[Math.floor(rnd(valid.length))]
  spots.push(first)
  if(spots.length<24&&rnd(1)<.55){
   let more=valid.filter(s=>Math.hypot(s.x-first.x,s.y-first.y)>=150)
   if(more.length)spots.push(more[Math.floor(rnd(more.length))])
  }
  if(spots.length>=24)break
 }
 for(let s of spots)placeCase(s,commonUncommon)
 // One randomized Epic wall weapon inside Police HQ and one inside Blackwater Savings.
 for(let b of [precinct,bank]){
  if(!b?.caseSpots?.length)continue
  let valid=b.caseSpots.filter(clearSpot)
  if(valid.length)placeCase(valid[Math.floor(rnd(valid.length))],rarities[3].ids)
 }
}
citySteps.push(()=>{for(let [x,y] of [[330,235],[988,170],[1440,664],[2450,322],[3056,510],[155,794],[1160,856],[1900,828],[2440,1030],[3030,828],[120,1370],[1292,1500],[1838,1660],[2490,1374],[3080,1470],[166,2150],[840,2302],[1520,2120],[2140,2310],[2650,2140]])loot.push({x,y})})
const prefs={volume:78,rain:100,shake:80,hitPause:true,rumble:true,auto:false,reticle:'Ivory'}
try{
 let saved=JSON.parse(localStorage.shiftOptions||'{}')
 for(let key of Object.keys(prefs))if(typeof saved[key]===typeof prefs[key])prefs[key]=saved[key]
}catch{}
const sights={Ivory:'#fffdd3',Lime:'#c2f347',Cyan:'#62ecff',Pink:'#ff93c6'}
let returnTo='home'
function setOption(key,value){
 prefs[key]=value
 if(key==='volume')muted=false
 roomVolume()
 if(master)master.gain.setTargetAtTime(muted?0:prefs.volume/100,ac.currentTime,.02)
 try{localStorage.shiftOptions=JSON.stringify(prefs)}catch{}
}
function settings(){
 returnTo=mode
 screen('settings',`<section class="console">
 <div class=k>BLACKWATER &nbsp; / &nbsp; PREFERENCES</div><h2>Settings</h2>
 ${[['volume','Master volume'],['rain','Rain volume'],['shake','Camera shake']].map(([key,title])=>`<label class=setting>${title}<input type=range min=0 max=100 value="${prefs[key]}" oninput="setOption('${key}',+this.value);this.nextElementSibling.textContent=this.value+'%'"><b>${prefs[key]}%</b></label>`).join('')}
 <label class=setting>Crosshair<select onchange="setOption('reticle',this.value)">${Object.keys(sights).map(k=>'<option '+(k===prefs.reticle?'selected':'')+'>'+k+'</option>').join('')}</select></label>
 ${[['hitPause','Brief pause on heavy finishes'],['rumble','Vibration on supported devices'],['auto','Swap when completely out of ammo']].map(([k,title])=>`<label class=setting>${title}<input type=checkbox ${prefs[k]?'checked':''} onchange="setOption('${k}',this.checked)"></label>`).join('')}
 <div class=cmd><button onclick="resetCareer()" style="color:#ff9582">Reset game</button><button class=go onclick="backOptions()">Back &nbsp; [Esc]</button></div></section>`)
}
function backOptions(){returnTo==='home'?home():pause()}
function pause(){
 screen('pause',`<section class="console">
 <div class=k>WAVE ${wave} &nbsp; / &nbsp; ${kills} KILLS &nbsp; / &nbsp; ${clock()}</div><h2>Raid paused</h2>
 <div class=slots>${[p.main,p.side].map((i,k)=>`<div class=slot style="--tint:${i==null?'#647276':rarity(i).color}"><small>0${k+1} &nbsp; ${k?'SIDEARM':'MAIN'} ${i===p.gun?' · EQUIPPED':''}</small>${i==null?'<h3>Empty</h3>':'<img '+gunImg(i)+'><h3>'+guns[i][0]+'</h3>'+p.ammo[i]+' / '+p.reserve[i]}</div>`).join('')}</div>
 <div class=guideKeys>${[['WASD','Move'],['Shift','Sneak'],['Ctrl','Slide'],['Space','Vault'],['Mouse','Aim & fire'],['R','Reload'],['Q','Swap'],['Wheel','Zoom'],['X','Drop equipped'],['E','Interact'],['F','Loot / pick up'],['T','Repair door'],['Hold V','Dismantle'],['Tab','Inventory / map'],['N','Skip break'],['G','Cycle utility'],['V','Melee'],['Shift + V','Heavy strike'],['M','Mute']].map(([k,v])=>'<div><kbd>'+k+'</kbd> '+v+'</div>').join('')}</div>
 <div class=cmd><button class=go onclick="play()">Resume &nbsp; [Esc]</button><button onclick="loadout()">Raid upgrades</button><button onclick="settings()">Settings</button><button onclick="fieldGuide()">Field guide</button><button onclick="labPanel()">Admin [F2]</button><button onclick="quitCheck()">End raid</button></div></section>`)
}
function quitCheck(){
 screen('quit',head('End this raid?')+'<p>This run will be lost.</p><button class=go onclick="pause()">Keep playing</button> <button onclick="home()">End raid</button></section>')
}
function fieldGuide(){
 screen('help',`<section class="console"><div class=k>BLACKWATER &nbsp; / &nbsp; SURVIVAL</div><h2>Field guide</h2>
 <p><b>Aim</b> farther from your character for tighter shots. Head hits deal double damage. Wreckers smash doors and boards. Dodge their charge near a solid wall to stun them. Shoulder hits deal half and can sever arms, slowing infected permanently. Red eyes in your beam reveal a Stalker. Listen for scraping claws or a sharp breath. Turn toward it before it lunges. It rushes after a minute without a strike, much sooner with ten or fewer infected left.</p>
 <p><b>Scavenge</b> automatically as you walk near cash, scrap and ammo. Aim and press F to search storage, trunks and crates or pick up dropped weapons. Replaced weapons stay on the ground for the whole raid. Blinking cars can trigger alarms.</p>
 <p><b>Tab</b> shows a local GPS beside your kit. Green machines upgrade loot and pouch capacity. Approach from below. Blue benches fit weapon parts. Red machines sell supplies and healing.</p>
 <p><b>E</b> toggles doors. Repair with T. Aim at a broken window and press Space to vault. Lose 10 HP, down to a minimum of 1. Board up openings with E. Hold V to dismantle. Your boards refund 20% above half health. Press V to swing. Found melee gear wears once per hit swing. Containers refill after 5–10 waves.</p>
 <p><b>G</b> cycles utility. Left-click to use it, or right-click with a launcher to fire the selected throwable. Press 1 or 2 to return to a weapon. X drops your equipped weapon.</p>
 <p><b>Compass arrows</b> show incoming waves. Press N during the 35-second break for up to $25. Remaining infected stay alive. Gunfire alerts the map. Silencers limit sound to nearby groups. Hold Shift to sneak. Tap Ctrl to slide along WASD or toward your aim. Stamina recovers even while moving. Base recovery is 1 per second after 8 seconds without spending stamina. Stay out of reach and outside their forward view. Push a corner to turn a cart or car.</p>
 <div class=cmd><button class=go onclick="pause()">Back &nbsp; [Esc]</button></div></section>`)
}

// Guns remain in the city for the whole raid. Ammo belongs to each copy,
// while the upgrade machine tracks mods by model for this raid.
const meleeGear=[
 ['Kitchen knife',50,21,15,'knife'],['Loose plank',55,16,12,'plank'],['Claw hammer',52,19,18,'hammer'],
 ['Hunting knife',57,27,23,'knife'],['Oak bat',62,23,20,'bat'],['Tire iron',60,25,25,'bar'],
 ['Crowbar',66,32,34,'bar'],['Aluminum bat',70,29,31,'bat'],['Machete',64,35,28,'blade'],
 ['Fire axe',74,44,43,'axe'],['Steel maul',72,47,39,'hammer'],['Hockey stick',78,38,37,'stick'],
 ['Nightfall saber',84,56,56,'blade'],['Breaker bat',81,52,65,'bat'],['Harbor axe',86,54,60,'axe']
].map(([name,reach,damage,life,shape],i)=>({name,reach,damage:Math.round(damage*1.15),life:life*2,shape,tier:Math.floor(i/3)}))
