function active(name){return p.deal===name}
// Melee hits knock infected down 30% of the time; the Haymaker skill and the Knockout upgrade add to it.
function knockChance(){return Math.min(.9,.3+skill.knock()+.1*(p.ranks?.Knockout||0))}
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
 p.risk=active('Glass cannon')?1.16:active('Blood money')?1.12:active('Iron hide')?.84:1
 setStrength(p.fort)
}
function repairWave(){
 for(let g of doors)if(!g.wood&&g.h>0&&g.h<gateMax(g)){
 let max=gateMax(g)
 g.h=Math.min(max,g.h+Math.round(max*p.crew/100))
 }
}
function thinning(n){return Math.round(10*n/(1+Math.max(0,wave-6)*.045))/10} // Cash drops as often as it always did but each drop is about half the size; scrap is 60% as likely.
function cashChance(){return thinning(20+p.bounty+(active('Blood money')?10:0))}
function scrapChance(){return thinning((5+p.salvage)*.6)}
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
 let type=({'Fortify':'defense','Razor wire':'defense','Field crew':'defense','Siege tax':'defense','Iron hide':'defense',Recovery:'health',Relay:'ammo',Reclaim:'ammo','Reserve swap':'ammo',Kickback:'ammo',Knockout:'hit','Last stand':'health','Parasite':'health','Bandages':'health','Overload':'shock','Phase shift':'shock','Overclock':'shock','Salvage':'salvage','Spare parts':'salvage','Bounty':'cash','Blood money':'cash','Ice rounds':'frost','Quick draw':'speed','Vault':'speed','Fast hands':'speed','Courier':'speed','Utility pouch':'loot','Magnet':'loot','Loot drop':'loot','Main reserve':'ammo','Supply run':'ammo'})[a[0]]||'hit'
 let tone=({health:'#ff816b',cash:'#badd72',defense:'#75baff',shock:'#ffc861',salvage:'#ffb770',frost:'#78f5ff',hit:'#fff2af',loot:'#c997f0'})[type]||lime
 let pixels=''
 emblems[type].forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='0')pixels+='<rect x="'+x+'" y="'+y+'" width="1" height="1" opacity="'+(v==='1'?.62:1)+'"/>'}))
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
// Weapon cabinets: only eight of the wall spots are stocked each run, never above rare,
// and they are priced well above the crate.
const wallStations=stations.filter(q=>q.type==='wall')
