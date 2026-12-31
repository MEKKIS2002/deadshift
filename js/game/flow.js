function refreshHomes(){
 for(let q of streetSites)for(let r of [0,10]){
 let map=r?pads:solids,w=q.w/2+r,h=q.h/2+r
 for(let j=-h;j<h;j++){
 let i=(q.y+j+OY)*X+q.x+OX-w
 map.fill(0,i,i+2*w)
 }
 }
 ctx=floor.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,OX,OY)
 buildHomes();doorGrid=null;joinWalls(walls.filter(w=>w.painted&&w.housePart))
 for(let l of lights)if(l.housePart){
 let {x,y,col,radius}=l
 if(eastPowered(l)){box(x-6,y-3,12,6,'#1f242b');continue}
 glow(x,y,radius,col+'44');glow(x,y,33,col+'8c');box(x-6,y-3,12,6,col)
 }
 ctx.restore()
 for(let q of puddles)q.rim=null // floor changed: re-bake puddle patches
 // Repaint only the changed lots into the movement and sight masks.
 mask.width=910;mask.height=680
 ctx=mask.getContext('2d',{willReadFrequently:true})
 for(let [x,y,w,h] of homeLots){
 x-=20;y-=20;w+=40;h+=40
 let local=walls.filter(b=>b.x+b.w>=x-10&&b.y+b.h>=y-10&&b.x<x+w+10&&b.y<y+h+10)
 for(let r of [0,10]){
 ctx.setTransform(1,0,0,1,-x,-y);ctx.clearRect(x,y,w,h)
 if(!r)for(let b of local)if(b.low)box(b.x,b.y,b.w,b.h,'#000')
 for(let b of local)if(!b.fragile&&(r||!b.low))box(b.x-r,b.y-r,b.w+2*r,b.h+2*r,'#fff')
 ctx.lineJoin='round'
 for(let pts of roofs)poly(pts,'#fff',r?'#fff':null,2*r)
 let data=ctx.getImageData(0,0,w,h).data,map=r?pads:solids,k=0
 for(let j=0;j<h;j++){
 let i=(y+OY+j)*X+x+OX
 for(let a=0;a<w;a++,k+=4)map[i+a]=data[k+3]>128?(r||data[k]>127?1:4):0
 }
 }
 }
 for(const b of walls)if(b.fragile)propMask(b,pads,10,true)
 mask.width=1;ctx=c
 baseGraph()
 fixtures.splice(0,fixtures.length,...machineSites())
 for(let q of fixtures)for(let dx of [-43,0,43])point(q.x+dx,q.y+56)
 for(let q of streetSites)for(let i of [-1,1])for(let j of [-1,1])point(q.x+i*(q.w/2+17),q.y+j*(q.h/2+17))
 linkGraph()
 entrySites.length=0;sideEntries();destination.x=-10000
}

function resetRunState(){clearIncidents();crowdAt=-1;resetLab();lookX=lookY=0;if(typeof eastGridOut!=='undefined'){eastGridOut=false;eastGridBlackoutAt=-100;for(let tr of transformers){tr.hp=tr.maxHp;tr.dead=false}}if(typeof fallingLeaves!=='undefined'){fallingLeaves.length=0;lastLeafTick=0}for(let r of rats)r.start=-100;nextPipe=nextDrip=0;alarmCalls.length=alarmQueue=alarmDelay=0;fronts=[];stormTime=-100;nextStorm=11+rnd(8);nextAmbience=4+rnd(4);nextListen=nextFarCall=nextAir=nextDrag=nextPulse=0;brownout=null;wheelTime=-1;pin=null;resetFeedback();floorGuns.length=0;hordeQueue=[];wavePlan=null;heartPhase=0;bodies=[];clearGround();weatherSeed=rnd(100);guide=null;deployed=[];blasts=[];lastCall=lastClank=0;fragments=[];tracks=[];marker=hitAudio=0;lastShadow="";
 caches=[];drops=[];supplyTime=55+rnd(36);queue=[];p={kit:{},coins:0,valuables:[],crewBots:[],peace:0,cellKeys:new Set(),staffKeyUses:0,hasMasterKey:false,...marketSpawn,zoom:1,built:guns.map(()=>[]),mods:guns.map(()=>[]),ranks:{},deal:null,fort:0,salvage:0,guard:0,risk:1,spikes:0,cost:1,crew:0,bounty:0,quick:1,count:0,h:100,max:100,cash:100,scrap:0,receipts:{},finds:[],gun:0,side:0,main:null,ammo:[12],reserve:[packs[0]],bank:0,sideBank:0,item:-1,aimItem:false,nextMelee:0,bag:Array(items.length).fill(0),energy:0,itemCD:0,pouch:0,magnet:0,luck:0,yieldBonus:0,cd:0,re:0,hit:0,speed:188,power:1,rate:1,wall:640,stride:0,heading:0,kick:0,flare:0,barrel:0,heal:0,shotHeat:0,shotHeatAt:-100,fireExposedUntil:-100}
 z=[];shots=[];fx=[];blood=[];wave=kills=time=rest=left=spawn=ttl=shake=0;destination.x=-10000
}
function reset(randomStart=true){clearRaidRoutes();resetRunState();for(let v of vents){v.open=-10;v.hold=0}for(let v of cars){v.armed=!v.police&&rnd(1)<.3;v.on=rnd(1)<.19;v.timer=0}
 doors.forEach(g=>{if(g.stake){delete g.stake;delete g.code;g.cell=false}g.boards=g.reach=g.pushA=g.pushB=null;g.plated=false;g.grabDue=g.flexUntil=0;g.repairAfter=g.protectedUntil=0;g.wasDoor=false;g.wood=false;g.paid=0;g.h=0;g.hot=0;g.reinforced=false;g.thud=0})
 resetDestruction()
 resetMotors()
 for(let q of fixtures)if(q.active)machineMask(q,false)
 if(mapName==='sunburn'){resetSunburn();if(randomStart)rollRaidLayout();return}
 if(mapName==='westbridge'){resetWestbridge();if(randomStart)rollRaidLayout();return}
 if(randomStart&&playedOnce){refreshHomes();resetDestruction()}
 if(randomStart)playedOnce=true
 shuffleMachines();resetSupply();changeSets()
 if(randomStart)rollBlackwaterRoutes()
 const startRoutes=randomStart?chooseStart():stationRoutes().routes
 resetBoxes()
 if(!startingDoors){
 const paths=startRoutes.flatMap(r=>r.path)
 startingDoors=doors.filter(g=>!paths.some(q=>overlapsGate(g,q.x,q.y)))
 }
 let availableDoors=startingDoors.filter(g=>!g.span&&!g.noBarricade)
 for(let j=0;j<Math.round(doors.length*.1)&&availableDoors.length;j++)
 availableDoors.splice(Math.floor(rnd(availableDoors.length)),1)[0].h=640
 resetRooms();stockCells();stockBank();stockWalls();gates.forEach(g=>g.h=100);resetHunts();for(let q of [...cars,...movers])if(!q.fixedAngle&&rnd(1)<(q.kind?.87:.46))moveMotor(q,0,0,(rnd(2)-1)*(q.small?pi:q.kind?.56:.23),true);refreshTrafficLinks();destination.x=-10000
if(randomStart)rollRaidLayout()
if(randomStart)for(let j=0;j<14;j++){
 let q=nodes[Math.floor(rnd(nodes.length))]
 if(q&&!blocked(q.x,q.y,12)&&!doors.some(g=>dist(g,q)<54)&&!floorGuns.some(v=>dist(v,q)<65))putOnFloor({x:q.x,y:q.y,...looseTreasure(q),angle:rnd(pi)})
 }
}
function say(t){notice=t;ttl=1.7}

























// glyphs (the 5x7 bitmap font) now lives in core/canvas.js

































let refreshPanel=null
function worldRunning(m=mode){return m==='play'||m==='inventory'||m==='atlas'}
function screen(m,html=''){layer.ondrop=layer.ondragover=null;tearing=null;refreshPanel=null
 keys=worldRunning()&&worldRunning(m)?{w:keys.w,a:keys.a,s:keys.s,d:keys.d,shift:keys.shift}:{}
 const entering=mode!==m
 mode=m;fire=false;layer.className=m;layer.innerHTML=html
 if(entering&&layer.firstElementChild&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  layer.firstElementChild.animate([{opacity:.65},{opacity:1}],{duration:115,easing:'ease-out'})
 }
 for(const el of layer.querySelectorAll('.matStock button[title]')){
  const title=el.title.split(' · ')
  itemCard(el,()=>({title:title[0],kind:title[1],note:title.slice(2).join(' · '),tone:el.style.getPropertyValue('--tier')}))
 }
 if(m==='perk')layer.querySelectorAll('article').forEach((card,i)=>card.onclick=ev=>{if(!ev.target.closest('button'))choose(i)})}
let shiftHeld=false;function play(){screen('play');keys.shift=shiftHeld}
function start(id='city'){useMap(id);ac??=window.AudioContext?new AudioContext():null;ac?.resume();audioInit();reset();placeRaidTraces();applyProfile();stockStrongrooms();play();next()}
function home(){silenceRoom();{let bs=document.getElementById("bootScreen");if(bs)requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>bs.remove())))}
if(profile.activeRun)runLost();heliLevel(0);resetRunState();initBaseScene();mouse={x:690,y:167}
 let last=profile.history[0]
 screen('home',`<div class="mm"><div class="tag">BLACKWATER · EXTRACTION SURVIVAL</div><h1>NIGHT<em>WATCH</em></h1>
 <p class="pitch">Gear up in the safehouse, raid the drowned city, and get out before the night takes you.</p>
 <nav class="mmNav"><button class="go" onclick="enterBase()">Enter safehouse <small>▶</small></button><button onclick="settings()">Settings <small>AUDIO · CONTROLS</small></button><button onclick="openArchive()">Changelog <small>V${gameReleases[0].version}</small></button></nav></div>
 <aside class="mmCard"><div class="k">OPERATOR PROFILE</div><div class="who">Survivor · Day 47</div><dl>
 <dt>COINS</dt><dd class="cn">${amount('coin',profile.coins)}</dd><dt>XP</dt><dd class="xpv">${amount('xp',profile.exp)}</dd>
 <dt>EXTRACTIONS</dt><dd>${profile.extractions} / ${profile.runs}</dd><dt>BEST GRADE</dt><dd style="color:${profile.bestGrade?gradeColor(profile.bestGrade):'var(--t)'}">${profile.bestGrade||'—'}</dd>
 <dt>BEST WAVE</dt><dd>${best}</dd>${last?`<dt>LAST RAID</dt><dd>${last.grade} · ${last.site||'EVAC'}</dd>`:''}</dl></aside>`+controls)}
const controls='<footer>'+['WASD Move','Mouse Aim','LMB Fire','R Reload','E Interact','F Loot','Q Swap','Tab Inventory','Esc Pause'].map(s=>'<span><kbd>'+s.split(' ')[0]+'</kbd> '+s.split(' ')[1]+'</span>').join('')+'</footer>'

// Scrap-only, run-local attachment inventory. One fitted item per socket.
const parts=[
// Modifiers: spread, capacity, interval, power, recoil, view, reload time,
 // burst recovery, close spread, distant spread, reserve, burst buildup.
 ['stockpile','Reserve pouch',12,'Storage','+25% reserve · +5% reload time','long',{10:1.25,6:1.05}],
 ['ext','Extended mag',9,'Magazine','+30% capacity · +8% reload time',null,{1:1.3,6:1.08}],
 ['drum','Drum mag',23,'Magazine','+65% capacity · +23% reload time',[1,5,7,9,10,12],{1:1.65,6:1.23}],
 ['grip','Foregrip',9,'Grip','−23% recoil · +5% reload time','long',{4:.77,6:1.05}],
 ['angle','Angled grip',9,'Grip','−12% recoil · −15% close spread','long',{4:.88,8:.85}],
 ['comp','Compensator',10,'Muzzle','−17% recoil · +10% recovery',null,{4:.83,7:1.1}],
 ['laser','Laser',7,'Rail','Red beam · −14% spread',null,{0:.86}],
 ['dot','Red dot',8,'Sight','−10% spread · +6% view',null,{0:.9,5:1.06}],
 ['scope','3× scope',15,'Sight','+15% view · −20% far · +12% near',[3,5,7,8,9,10,17,20,22],{5:1.15,9:.8,8:1.12}],
 ['offset','Angled red dot',9,'Offset','−18% close spread · +5% recoil',[3,5,7,8,9,10,12],{8:.82,4:1.05}],
 ['lamp','Floodlight',7,'Rail','Wider beam · +30% reach'],
 ['nv','Light vision',14,'Rail','Faint green light · infected do not notice the beam','long',{}],
 ['tube','Launcher',22,'Grip','Right-click to launch · +8% recoil',[5,7],{4:1.08}],
 ['silencer','Silencer',15,'Muzzle','Local alert only · −8% damage',[0,1,5,7,8,9,12,13,15,17,18,20,21,22],{3:.92}],
 ['heavyRound','Heavy rounds',12,'Ammo','+10% damage · +16% recoil',null,{3:1.1,4:1.16}],
 ['pierceRound','Piercing rounds',14,'Ammo','18% extra pierce · −6% damage',[0,1,5,7,9,10,12,13,14,15,16,18,21],{3:.94}],
 ['tightRound','Pattern shells',11,'Ammo','−19% spread · +7% recoil',[2,6,10,16,19,24],{0:.81,4:1.07}],
 ['rapid','Sport trigger',12,'Trigger','+7% rate · +10% burst buildup',[3,4,8,11,17,20,22],{2:1/1.07,11:1.1}],
 ['matchRound','Match rounds',10,'Ammo','−12% spread · −5% recoil',null,{0:.88,4:.95}],
 ['quick','Swift mag',8,'Magazine','−15% reload time · −12% capacity',null,{6:.85,1:.88}],
 ['box','Vault pack',17,'Magazine','+45% capacity · +18% reload time',[3,4,8,11,17,20,22],{1:1.45,6:1.18}],
 ['vector','Vector grip',10,'Grip','−9% spread · −6% reload time','long',{0:.91,6:.94}],
 ['brace','Palm brace',7,'Grip','−18% recoil','side',{4:.82}],
 ['wrap','Tack wrap',6,'Grip','−11% reload time','side',{6:.89}],
 ['helix','Helix tip',10,'Muzzle','+16% recovery · +6% recoil',null,{7:1.16,4:1.06}],
 ['iris','Iris shroud',9,'Muzzle','−15% spread · −5% damage',[2,6,10,16,19,24],{0:.85,3:.95}],
 ['veil','Veil shroud',10,'Muzzle','−8% spread · −6% recoil',[0,1,5,7,8,9,13,14,15,17,18,20,21,22],{0:.92,4:.94}],
 ['halo','Halo sight',9,'Sight','−17% spread · +9% recoil',null,{0:.83,4:1.09}],
 ['scout','Scout optic',11,'Sight','+10% view · −8% far spread',null,{5:1.1,9:.92}],
 ['blink','Blink module',9,'Rail','Blue beam · +5% view · −5% reload',null,{5:1.05,6:.95}],
 ['race','Race trigger',14,'Trigger','+9% rate · +16% recoil',null,{2:1/1.09,4:1.16}],
 ['control','Control trigger',11,'Trigger','−11% recoil · −6% spread',null,{4:.89,0:.94}],
 ['rig','Carrier rig',10,'Storage','−12% reload time · −8% reserve','long',{6:.88,10:.92}],
 ['steady','Anchor stock',12,'Stock','−17% recoil · +8% reload time','long',{4:.83,6:1.08}],
 ['hollow','Skeleton stock',9,'Stock','−8% reload time · +9% recoil','long',{6:.92,4:1.09}],
 // Specializations occupy existing slots so they always compete with other choices.
 ['fold','Folding stock',12,'Stock','−23% close spread · +15% far',[1,9,12],{8:.77,9:1.15}],
 ['buffer','Sprint buffer',13,'Grip','−23% burst buildup · +8% recoil',[1,9,12],{11:.77,4:1.08}],
 ['split','Split sight',10,'Sight','−25% close spread · −5% view',[2,6,10,16,19,24],{8:.75,5:.95}],
 ['loop','Shell loops',12,'Storage','−16% reload time · +9% recoil',[2,6,10,19,24],{6:.84,4:1.09}],
 ['ridge','Ridge stock',14,'Stock','−18% far spread · +9% near',[5,7],{9:.82,8:1.09}],
 ['link','Patrol sling',12,'Storage','+15% reserve · −5% reload time',[5,7],{10:1.15,6:.95}],
 ['rest','Support frame',15,'Grip','−28% recoil · +14% reload time',[7,8],{4:.72,6:1.14}],
 ['range','Horizon optic',17,'Sight','+20% view · +20% close spread',[8],{5:1.2,8:1.2}],
 ['focus','Focus pad',10,'Stock','−26% far spread · +18% near',[3,8],{9:.74,8:1.18}],
 ['vent','Cooling fins',13,'Muzzle','+28% recovery · −5% damage',[3,4,11,12],{7:1.28,3:.95}],
 ['bank','Spare cells',15,'Storage','+38% reserve · +14% reload time',[3,4,11,12],{10:1.38,6:1.14}],
 ['slim','Slim grip',7,'Grip','−14% close spread · +5% recoil',[0,13,15,18,21],{8:.86,4:1.05}],
 ['iron','Iron notch',8,'Sight','−12% recoil · +6% near spread',[14,17,20,22],{4:.88,8:1.06}],
 ['pad','Heel pad',9,'Magazine','−10% recoil · +6% reload time',[14,17,20,22],{4:.9,6:1.06}],
 ['fork','Forked guard',9,'Grip','−14% spread · +9% reload time',[16],{0:.86,6:1.09}],
 // Shotgun-only parts.
 ['magnum','Magnum shells',14,'Ammo','+18% damage · +18% recoil',[2,6,19,24],{3:1.18,4:1.18}],
 ['slugRound','Slug rounds',13,'Ammo','+12% damage · −40% spread · +10% recoil',[2,6,19,24],{3:1.12,0:.6,4:1.1}],
 ['pumpGrip','Pump grip',9,'Grip','+8% rate · −8% recoil',[2,6,19,24],{2:1/1.08,4:.92}],
 ['saddle','Shell saddle',10,'Storage','+20% reserve · −8% reload time',[2,6,19,24],{10:1.2,6:.92}],
 ['bead','Bead sight',7,'Sight','−12% close spread',[2,6,19,24],{8:.88}],

['tight','Choke',13,'Muzzle','−28% spread · +8% kick',[2,6,19,24],{0:.72,4:1.08}],['fan','Duckbill',12,'Muzzle','+32% fan width · more even pellet spacing',[2,6,19,24],{0:1.32}],

































 ...['Old guard','Sidewinder','Buckthorn','Ion storm','Solar flare','Cyclone','Spectrum','Anvil','Hawkeye','Sleet','Swarm','Event horizon','Phantom','Swiftwing','Citadel','Hotwire','Encore','Blue shift','Black ice','Neptune','Apparition','First light','Umbra'].map((name,i)=>{
 let [desc,stats]=[
 ['+5% rate · −7% spread',{2:1/1.05,0:.93}],
 ['+6% rate · −7% recoil',{2:1/1.06,4:.93}],
 ['−10% spread · +4% rate',{0:.9,2:1/1.04}],
 ['+4% rate · −10% recoil',{2:1/1.04,4:.9}]



 ][i%4]
 return ['mark'+i,name,15,'Trigger',desc,[i],stats]
 })
]
// Each sidearm has a fixed bench inventory. Long guns keep their class-specific mounts.
const shortKits={
 0:'silencer quick wrap heavyRound',
 13:'silencer ext quick matchRound',
 14:'comp brace heavyRound pierceRound lamp',
 15:'silencer ext quick laser matchRound dot',
 16:'iris wrap tightRound heavyRound ext lamp',
 17:'silencer comp box brace heavyRound matchRound scope dot',
 18:'silencer ext quick wrap laser lamp matchRound pierceRound dot',
 19:'comp iris ext brace wrap tightRound heavyRound dot laser control mark19',
 20:'silencer veil box quick brace matchRound heavyRound scope dot rapid mark20',
 21:'silencer comp ext quick laser lamp wrap brace heavyRound pierceRound dot halo race mark21',
 22:'silencer veil box quick brace laser lamp scope dot halo matchRound heavyRound control rapid mark22'
}
// Shotguns take only shotgun parts.
const shotguns=[2,6,19,24,signatureStart+4]
// Parts that make no sense on a given model (no silencer on a belt-fed machine gun,
// no magazines on launchers, nothing that needs a slide on a revolver).
const revolverBans=['silencer','veil','ext','box','quick']
const gunBans={1:['scope','tube'],4:['silencer','veil','comp','helix','vent','ext','drum','quick','box','tube','grip','angle','vector','race','rapid','control'],
 7:['silencer','veil','tube'],8:['drum','tube','race','rapid','buffer'],11:['silencer','veil','comp','helix','ext','drum','quick','box','tube','grip','angle','vector','race','rapid','control'],
 12:['drum','scope','tube'],14:['silencer'],17:revolverBans,20:revolverBans,22:revolverBans,23:['scope','tube','drum','range'],27:['scope','tube']}
