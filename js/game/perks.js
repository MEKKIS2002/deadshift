function active(name){return p.deal===name}
function knockChance(){
 const r=p.ranks||{}
 return Math.min(1,(r['Cold steel']?.5:.3)+skill.knock()+.1*(r.Knockout||0)+(r['Cold steel']&&r.Knockout?.05:0))
}
function rank(a){return p.ranks[a[0]]||0}
function rankLabel(a,next=0){return (rank(a)+next)+(a[3]?' / '+a[3]:'')}
function canRank(a){
 return (!a[3]||rank(a)<a[3])&&!(a[0]==='Reclaim'&&p.convert===-1||a[0]==='Reserve swap'&&p.convert===1)
}
function grantTrait(a){
 if(!canRank(a))return
 a[2]();p.ranks[a[0]]=rank(a)+1
}
function landingShock(radius,damage){
 for(const m of radius<=128?zombiesNear(p.x,p.y):z){
  if(m.h<=0||m.dummy||m.hidden||m.rise>0||dist(p,m)>radius||!line(p,m,0)||!clearRoute(p,m))continue
  if(damage)hurt(m,damage,true)
  knockDown(m,Math.atan2(m.y-p.y,m.x-p.x))
 }
}
function setStrength(fort){
 let old=p.wall
 p.fort=fort;p.wall=Math.round(640*(1+(fort+(active('Siege tax')?30:0))/100))
 for(let g of doors){
 if(g.wood){g.leaf=Math.min(gateMax(g),g.leaf*p.wall/old);if(g.h)g.h=g.leaf}
 else if(g.h>0)g.h=Math.min(gateMax(g),g.h*p.wall/old)
 }
}
function setDeal(name){
 p.deal=name;p.dealEnd=name?wave+5:0
 p.cost=active('Siege tax')?1.25:1
 p.baseRisk??=p.risk
 p.risk=p.baseRisk*(active('Redline')?1.1:active('Glass cannon')?1.16:active('Blood money')?1.12:active('Iron hide')?.84:1)
 setStrength(p.fort)
}
function repairWave(){
 for(let g of doors)if(!(g.repairAfter>time)&&!g.wood&&g.h>0&&g.h<gateMax(g)){
 let max=gateMax(g)
 g.h=Math.min(max,g.h+Math.round(max*p.crew/100))
 }
}
function thinning(n){return Math.round(10*n/(1+Math.max(0,wave-6)*.045))/10} // Cash drops as often as it always did but each drop is about half the size; scrap is 60% as likely.
function cashChance(){return thinning(20+p.bounty+(active('Blood money')?10:active('Salvager')?(p.ranks.Bounty?-2:-5):0))}
function scrapChance(){return thinning((5+p.salvage)*.6+(active('Salvager')?6:0))}
function rewards(m){
 // Police station and bank infected only ever drop ammo.
 if(m.precinctSpawn||m.bankSpawn)return
 if(rnd(100)<cashChance())scatter(m,'cash',Math.max(2,Math.round((10+m.k*5)*.5*(.7+rnd(.6)))))
 if(rnd(100)<scrapChance())scatter(m,'scrap',1)

}
const reserves=[
 ['Bandages','Recover up to 75 HP now.',()=>p.h=Math.min(p.max,p.h+75)],
 ['Supply run','Drop 120 sidearm rounds at your feet.',()=>scatter(p,'ammo',120,0)],
 ['Spare parts','Drop 16 scrap at your feet.',()=>scatter(p,'scrap',16)],
 ['Main reserve','Drop 96 main rounds at your feet.',()=>scatter(p,'ammo',96,1)]]
const emblems={
 'Last Chamber':['000003300000','010032230010','001032230100','000133331000','110132231011','000132231000','011132231110','013032230310','013033330310','013000000310','013333333310','001111111100'],
 'Blood Trail':['000000003300','000000033310','000000031310','000000033310','000000013100','000300000000','003310001100','003130003300','033133000000','133333100310','013331000000','000110000000'],
 'Controlled Demolition':['000003001003','030003013030','013000130300','000311303001','111111111110','131333313310','111111111110','001300001300','111111111110','133313331310','111111111110','001300001300'],
 'Chain Reaction':['003000000000','303030000000','033300000000','333330033300','033301300030','303031003003','003003003003','000030333330','000013033300','000003303030','000000003000','000000000000'],
 'Dead Man’s Switch':['000033330000','000001100030','000333333030','003111111300','031330033130','031330033130','031110011130','031113311130','003010010300','000313313000','000013310000','000001100000'],
 health:['01100110','13311331','13333331','13333331','01333310','00133100','00011000'],
 defense:['00011000','01133110','13322331','13211231','13211231','01322310','00133100','00011000'],
 speed:['11001100','13101310','01310131','00131013','01310131','13101310','11001100'],
 ammo:['00010000','00131000','01131100','01333100','00131000','00131000','00131000','01111100'],
 salvage:['00011000','01033010','01333310','13300331','13300331','01333310','01033010','00011000'],
 shock:['00001110','00013100','00131000','01333310','01113100','00013000','00110000','01000000'],
 loot:['01111110','13333331','13033031','13033031','13300331','01300310','00111100'],
 frost:['01011010','00111100','01011010','11133111','11133111','01011010','00111100','01011010'],
 cash:['00011000','01133110','01311000','00133100','00011310','01133110','00011000'],
 hit:['00011000','01100110','01000010','10033001','10033001','01000010','01100110','00011000']
}
function perkSymbol(a){
 let type=({'Fortify':'defense','Razor wire':'defense','Field crew':'defense','Siege tax':'defense','Iron hide':'defense',Recovery:'health',Relay:'ammo',Reclaim:'ammo','Reserve swap':'ammo',Kickback:'ammo',Knockout:'hit','Last stand':'health','Parasite':'health','Bandages':'health','Overload':'shock','Phase shift':'shock','Overclock':'shock','Salvage':'salvage','Spare parts':'salvage','Bounty':'cash','Blood money':'cash','Ice rounds':'frost','Quick draw':'speed','Vault':'speed','Fast hands':'speed','Catch breath':'speed','Courier':'speed','Utility pouch':'loot','Magnet':'loot','Ammo finder':'ammo','Ammo yield':'ammo','Steady pulse':'speed','Ground zero':'shock','Dead reckoning':'hit','Main reserve':'ammo','Supply run':'ammo'})[a[0]]||'hit'
 let pixels=''
 const tone=rarities[traitTier(a)].color
 const symbol=emblems[a[0]]||dealMarks[a[0]]||emblems[({'Second wind':'speed','Scrap medic':'health','Deep pockets':'ammo','Cold steel':'frost'})[a[0]]||type]
 symbol.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='0')pixels+='<rect x="'+x+'" y="'+y+'" width="1" height="1" opacity="'+(v==='1'?.62:v==='2'?.32:1)+'"/>'}))
 return '<svg aria-hidden="true" class="emblem" viewBox="-1 -1 '+(symbol[0].length+2)+' '+(symbol[0].length+2)+'" fill="'+tone+'" shape-rendering="crispEdges">'+pixels+'</svg>'
}

function perkText(a){
 let name=a[0]
 if(name==='Field crew'){
 let pct=p.crew+40
 return 'Repair '+pct+'% after each wave. Currently '+Math.round(p.wall*pct/100)+' HP for standing barriers or '+Math.round(p.wall*2*pct/100)+' reinforced.'
 }
if(['Bounty','Blood money','Salvage'].includes(name))return a[1]+' Rates taper after wave 6.'

 if(name==='Fortify'||name==='Siege tax'){
 let hp=Math.round(640*(1+(p.fort+(name==='Fortify'?20:30))/100))
 return 'Raise max HP to '+hp+' standard and '+2*hp+' reinforced. Keeps current damage percentage.'
 }
 if(name==='Utility pouch')return 'Increase shared utility capacity from '+bagSize()+' to '+(bagSize()+1)+' items.'
 if(name==='Magnet')return 'Pickup radius increases from '+(24+16*p.magnet)+' to '+(40+16*p.magnet)+' px.'
 return a[1]
}
const info={field:['Field gear','#99e982','+'],shop:['Supply machine','#ff826a','$'],bench:['Workbench',cyan,'↑'],crate:['Night crate · $175','#d299ff','?'],wall:['Wall weapon','#ffd274','W'],loot:['Supplies','#ff985c','+']}
for(let [type,arr] of Object.entries({
 shop:machineLocations.shop,
 bench:machineLocations.bench,
 field:machineLocations.field,
 crate:Array.from({length:6},(_,i)=>[920+1840*i,900,i]),
 wall:wallOffers
}))for(let [x,y,i] of arr)stations.push({x,y,type,i})
// Weapon cabinets: eight stocked indoor house weapon cases are placed by stockWalls() each raid.
const wallStations=[]

// Grades change offer frequency only. Each effect stays consistent across raids.
const traitGrades=[
 ['Utility pouch','Magnet','Salvage','Bounty','Supply run','Bandages','Spare parts','Main reserve'],
 ['Fast hands','Quick draw','Catch breath','Fortify','Courier','Knockout','Ammo finder','Ammo yield','Kickback','Reclaim','Reserve swap','Blood money','Salvager'],
 ['Blood Trail','Last Chamber','Steady pulse','Recovery','Heavy hitter','Razor wire','Field crew','Phase shift','Last stand','Iron hide','Siege tax','Second wind','Scrap medic','Overclock'],
 ['Controlled Demolition','Chain Reaction','Ice rounds','Relay','Overload','Glass cannon','Parasite','Deep pockets','Hot barrel'],
 ["Dead Man’s Switch",'Echo shot','Vault' ,'Cold steel','Redline','Dead reckoning','Ground zero']
]
function traitTier(a){return Math.max(0,traitGrades.findIndex(names=>names.includes(a[0])))}
const traitPairs=[
 ['Last Chamber','Echo shot','Double Tap · Last round fires twice'],
 ['Blood Trail','Ice rounds','Black Ice · Trails trip infected'],
 ['Controlled Demolition','Fortify','Blast Wall · Damage scales with wall HP'],
 ['Chain Reaction','Cold steel','Shatterpoint · Melee finishes frozen foes below 30% HP'],
 ['Dead Man’s Switch','Parasite','Borrowed Time · +0.3 s per kill'],
 ['Second wind','Catch breath','+1 free action per wave'],
 ['Scrap medic','Salvage','+3 HP per wave'],
 ['Deep pockets','Fast hands','+4 reserve per wave'],
 ['Cold steel','Knockout','+5% knockdown'],
 ['Overclock','Quick draw','+5% base fire rate'],
 ['Salvager','Bounty','+3% cash chance'],
 ['Redline','Courier','+0.5 stamina/s'],
 ['Hot barrel','Heavy hitter','+5% base damage']
]
function traitLink(a){
 const links=[]
 for(const [one,two,effect] of traitPairs){
  const other=one===a[0]?two:two===a[0]?one:null
  if(other&&(p.ranks[other]||active(other)))links.push(other+' · '+effect)
 }
 return links.join(' / ')
}
function startWaveTraits(){
 const r=p.ranks
 if(r['Second wind']){
  p.stamina=100
  p.freeActions=r['Second wind']-1+(r['Catch breath']?1:0)
 }
 if(r['Scrap medic']&&!p.infected)p.h=Math.min(p.max,p.h+10*r['Scrap medic']+(r.Salvage?3:0))
 if(r['Deep pockets']){
  const n=20+20*r['Deep pockets']+(r['Fast hands']?4:0)
  if(p.main!=null)addReserve(p.main,n)
  else p.bank+=n
 }
}
const dealMarks={
 'Glass cannon':['00011000','00133100','01333310','13301331','01330110','00133000','00013000','00001000'],
 Overclock:emblems.shock,'Blood money':emblems.cash,'Iron hide':emblems.defense,
 'Siege tax':['11011011','33033033','33333333','11111111','13333331','13300331','13300331','11100111'],
 Parasite:['00011000','00133100','01333310','13311331','13133131','13311331','01333310','00111100'],
 Salvager:emblems.salvage,Redline:emblems.speed,
 'Hot barrel':['00001000','00013000','01013300','01331310','13330331','13300331','01333310','00111100']
}
function tradeMark(){
 const rows=dealMarks[p.deal]
 if(!rows)return
 const color=rarities[traitGrades.findIndex(names=>names.includes(p.deal))].color
 const x=706,y=15
 for(let j=0;j<rows.length;j++)for(let i=0;i<8;i++){
  const k=rows[j][i]
  if(k!=='0')box(x+i*2,y+j*2,2,2,k==='1'?color+'ae':color)
 }
 const remaining=p.dealEnd-wave+(rest>0?0:1)
 for(let i=0;i<5;i++)box(x-1+4*i,y+19,3,2,i<remaining?color:'#5c6465')
}

// A lethal hit starts a single raid-local countdown. Pause with the simulation.
function startLastChance(){
 if(!p.ranks?.['Dead Man’s Switch']||p.switchUsed||inBase())return false
 p.switchUsed=true;p.h=1;p.hit=0
 p.lastChance={until:time+6,kills:0}
 traitFX('pulse',p)
 return true
}
function lastChanceHud(){
 const q=p.lastChance
 label('LAST CHANCE   '+Math.max(0,q.until-time).toFixed(1)+'s',480,87,16,'#ffbd79','center')
 for(let i=0;i<10;i++)box(410+14*i,94,11,5,i<q.kills?'#fff2bc':'#903f39')
}
function traitKill(m){
 const q=p.lastChance
 if(q&&time<q.until){
  if(active('Parasite'))q.until+=.3
  if(++q.kills===10){p.lastChance=null;p.h=30;p.hit=.55;traitFX('revive',p)}
 }
 const rank=p.ranks['Chain Reaction']
 if(!rank||!(m.frostUntil>time))return
 const radius=100+20*(rank-1)
 traitFX('shatter',m)
 for(const n of radius<=128?zombiesNear(m.x,m.y):z){
  if(n.h<=0||n.dummy||n.rise>0||dist(n,m)>radius||!line(m,n,0)||!clearRoute(m,n))continue
  n.frostUntil=n.iceUntil=Math.max(n.iceUntil||0,time+2)
  if(!(n.slow>0)||n.chill>=.78){n.slow=n.iceUntil-time;n.chill=.78}
  if(!(n.sparkAt>time)){traitFX('frost',n);n.sparkAt=time+.25}
 }
}
function blastWall(g){
 const rank=p.ranks['Controlled Demolition']
 if(!rank||g.wood||!g.paid)return
 const damage=60*rank*(p.ranks.Fortify?gateMax(g)/640:1)
 traitFX('wood',g)
 for(const m of zombiesNear(g.x,g.y)){
  if(m.h<=0||m.dummy||m.rise>0||dist(m,g)>105||!line(g,m,0)||!clearRoute(g,m))continue
  hurt(m,damage,true)
  knockDown(m,Math.atan2(m.y-g.y,m.x-g.x))
 }
}
// Sample by distance. A shared 10 Hz pass handles contact instead of scanning every trail per actor.
function leaveTrail(m){
 if(!(m.h<m.hMax)||m.flight||m.climb||m.lastDrop&&dist(m,m.lastDrop)<13)return
 const marks=p.trails??=[]
 if(marks.length>=256)marks.shift()
 marks.push(m.lastDrop={x:m.x,y:m.y,source:m,until:time+4+2*p.ranks['Blood Trail']})
}
function updateTrails(){
 if(p.nextTrail>time)return
 p.nextTrail=time+.1
 const ice=p.ranks['Ice rounds']
 p.trails=p.trails.filter(q=>q.until>time)
 for(const q of p.trails)for(const m of zombiesNear(q.x,q.y)){
  if(m===q.source||m.h<=0||m.dummy||m.flight||m.rise>0||m.trailUntil>time+.12||Math.abs(m.x-q.x)>12||dist(m,q)>12)continue
  m.trailUntil=time+.2
  if(ice&&!(m.slipUntil>time)&&knockDown(m,Math.atan2(m.y-q.y,m.x-q.x))){
   m.slipUntil=time+3;traitFX('frost',m)
  }
 }
}
function drawTrails(){
 if(!p.trails?.length)return
 const ice=p.ranks['Ice rounds']
 c.save()
 for(const q of p.trails){
  if(Math.abs(q.x-p.x)>700||Math.abs(q.y-p.y)>430)continue
  c.globalAlpha=clamp(q.until-time,0,1)
  box(q.x-5,q.y-2,10,5,ice?'#4587a9':'#651827')
  box(q.x-3,q.y-4,5,8,ice?'#75b0bf':'#8d2731')
  box(q.x+4,q.y-5,2,2,ice?'#ceffff':'#af3434')
  box(q.x-2,q.y-3,3,1,ice?'#ddffff':'#d55848')
 }
 c.restore()
}
