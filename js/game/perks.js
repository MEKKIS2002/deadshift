function active(name){return p.deal===name}
// Melee hits knock infected down 30% of the time; the Haymaker skill and the Knockout upgrade add to it.
function knockChance(){return Math.min(.9,.3+skill.knock()+(p.ranks?.['Cold steel']?(p.ranks.Knockout?.2:.15):0)+.1*(p.ranks?.Knockout||0))}
function rank(a){
 if(a[0]==='Utility pouch')return p.pouch
 if(a[0]==='Magnet')return p.magnet
 if(a[0]==='Loot drop')return p.luck+p.yieldBonus
 return p.ranks[a[0]]||0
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
 p.risk=active('Redline')?1.1:active('Glass cannon')?1.16:active('Blood money')?1.12:active('Iron hide')?.84:1
 setStrength(p.fort)
}
function repairWave(){
 for(let g of doors)if(!g.wood&&g.h>0&&g.h<gateMax(g)){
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
 ['Bandages','Recover up to 25 HP now.',()=>p.h=Math.min(p.max,p.h+25)],
 ['Supply run','Drop 40 sidearm rounds at your feet.',()=>scatter(p,'ammo',40,0)],
 ['Spare parts','Drop 4 scrap at your feet.',()=>scatter(p,'scrap',4)],
 ['Main reserve','Drop 32 main rounds at your feet.',()=>scatter(p,'ammo',32,1)]]
const emblems={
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
 let type=({'Fortify':'defense','Razor wire':'defense','Field crew':'defense','Siege tax':'defense','Iron hide':'defense',Recovery:'health',Relay:'ammo',Reclaim:'ammo','Reserve swap':'ammo',Kickback:'ammo',Knockout:'hit','Last stand':'health','Parasite':'health','Bandages':'health','Overload':'shock','Phase shift':'shock','Overclock':'shock','Salvage':'salvage','Spare parts':'salvage','Bounty':'cash','Blood money':'cash','Ice rounds':'frost','Quick draw':'speed','Vault':'speed','Fast hands':'speed','Catch breath':'speed','Courier':'speed','Utility pouch':'loot','Magnet':'loot','Loot drop':'loot','Main reserve':'ammo','Supply run':'ammo'})[a[0]]||'hit'
 let pixels=''
 const tone=rarities[traitTier(a)].color
 const symbol=dealMarks[a[0]]||emblems[({'Second wind':'speed','Scrap medic':'health','Deep pockets':'ammo','Cold steel':'frost'})[a[0]]||type]
 symbol.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='0')pixels+='<rect x="'+x+'" y="'+y+'" width="1" height="1" opacity="'+(v==='1'?.62:1)+'"/>'}))
 return '<svg aria-hidden="true" class="emblem" viewBox="-1 -1 10 10" fill="'+tone+'" shape-rendering="crispEdges">'+pixels+'</svg>'
}

function perkText(a){
 let name=a[0]
 if(name==='Field crew'){
 let pct=p.crew+9
 return 'Repair '+pct+'% after each wave. Currently '+Math.round(p.wall*pct/100)+' HP for standing barriers or '+Math.round(p.wall*2*pct/100)+' reinforced.'
 }
if(['Bounty','Blood money','Salvage'].includes(name))return a[1]+' Rates taper after wave 6.'

 if(name==='Fortify'||name==='Siege tax'){
 let hp=Math.round(640*(1+(p.fort+(name==='Fortify'?12:30))/100))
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
 ['Fast hands','Quick draw','Catch breath','Fortify','Courier','Knockout','Loot drop','Kickback','Reclaim','Reserve swap','Blood money','Salvager'],
 ['Recovery','Heavy hitter','Razor wire','Field crew','Phase shift','Last stand','Iron hide','Siege tax','Second wind','Scrap medic','Overclock'],
 ['Ice rounds','Relay','Overload','Glass cannon','Parasite','Deep pockets','Hot barrel'],
 ['Echo shot','Vault','Cold steel','Redline']
]
function traitTier(a){return Math.max(0,traitGrades.findIndex(names=>names.includes(a[0])))}
const traitPairs=[
 ['Second wind','Catch breath','+5 stamina per wave'],
 ['Scrap medic','Salvage','+3 HP per wave'],
 ['Deep pockets','Fast hands','+4 reserve per wave'],
 ['Cold steel','Knockout','+5% knockdown'],
 ['Overclock','Quick draw','+5% base fire rate'],
 ['Salvager','Bounty','+3% cash chance'],
 ['Redline','Courier','+0.5 stamina/s'],
 ['Hot barrel','Heavy hitter','+5% base damage']
]
function traitLink(a){
 for(const [one,two,effect] of traitPairs){
  const other=one===a[0]?two:two===a[0]?one:null
  if(other&&(p.ranks[other]||active(other)))return other+' · '+effect
 }
 return ''
}
function startWaveTraits(){
 const r=p.ranks
 if(r['Second wind'])p.stamina=Math.min(100,(p.stamina??100)+10+(r['Catch breath']?5:0))
 if(r['Scrap medic']&&!p.infected)p.h=Math.min(p.max,p.h+4+(r.Salvage?3:0))
 if(r['Deep pockets']&&p.main!=null)addReserve(p.main,6+(r['Fast hands']?4:0))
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
