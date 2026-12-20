function buildHomes(){
 const arrays=[blocks,walls,doors,furnitureLoot,lights,unlit]
 for(let list of arrays)for(let i=list.length-1;i>=0;i--)if(list[i].housePart)list.splice(i,1)
 for(let lot of homeLots){
 let counts=arrays.map(list=>list.length)
 for(let trial=0;trial<120;trial++){
 arrays.forEach((list,i)=>list.length=counts[i])
 residence(...lot.slice(0,6),rnd(1)<.5,trial>=4)
 let b=blocks.at(-1)
 if(!usablePlan(b,walls.slice(counts[1]),doors.slice(counts[2])))continue
 if(!b.reserved&&!fitWindows(b,counts[1]))continue
 if(!usablePlan(b,walls.slice(counts[1]),doors.slice(counts[2])))continue
 arrays.forEach((list,i)=>{for(let k=counts[i];k<list.length;k++)list[k].housePart=true})
 previousPlans.set(b.name,b.layout)
 b.attempts=trial+1
 break
 }
 if(!blocks.at(-1).housePart||blocks.at(-1).name!==lot[4])throw Error('Invalid plan at '+lot[4])
 }
 collectHouseCaseSpots()
}

const homeLots=[
 [3460,50,628,562,'Ash Court',2,0],
 [5640,132,671,440,'Rowan House',0,0],[5680,944,456,611,'The Mews',1,1],
 [6380,880,483,496,'Hearth Lodge',1,0],[6840,-26,849,494,'Court Flats',2,1],
 [5610,1920,771,355,'East Offices',3,0],[7170,1756,580,392,'Gatehouse',0,1],
 [9040,82,326,368,'The Annex',1,0],[9680,-36,510,370,'Mariners Rest',3,1],
 [9805,661,385,299,'Vesper',3,0],[10570,-72,601,426,'Brass House',0,1],
 [10485,902,485,334,'Ivy House',3,1],[8465,1110,448,578,'East Hostel',1,0],
 [10255,1865,470,295,'The Barracks',3,1],
 [900,-1251,529,397,'Granary Court',0,0],[7685,-1714,407,466,'Parkview',1,0],[8928,-993,350,364,'Linden Flats',3,0],
]
citySteps.push(()=>{
buildHomes()
// Quays and stone bridges. Water closes off the in-between sections.
for(let [a,b] of [[-2560,-2098],[-1974,-1188],[-1052,-531],[-373,-101],[36,858],[1042,1855],[2025,2347],[2473,2494]]){
 furnitureRect(8200,a,208,b-a);area(8200,a,208,b-a,'#0b202b',104)
 for(let j=0;j<Math.floor((b-a)*.65);j++)box(8214+rnd(166),a+rnd(b-a),3+rnd(14),2,j%2?'#14313d30':'#05111b52')
 for(let x of [8200,8397]){
 area(x,a,11,b-a,'#706951',13)
 for(let i=a+14;i<b;i+=54){dot(x+5,i,5,'#132433');dot(x+5,i,3,'#827568')}
 }
}
for(let [y,r] of [[-2036,59],[-1120,65],[-452,76],[-32,67],[950,91],[1940,84],[2410,62]])for(let s of [-1,1]){
 wall(8188,y+s*r-4,232,9);walls.at(-1).low=true
 for(let x=8195;x<8420;x+=27){box(x-3,y+s*r-6,7,13,'#9b927f');box(x-1,y+s*r-4,4,8,'#363938')}
}
function eastBlock(x,y,w,h,i){
 if(w<70||h<70)return row(x,y,w,h)
 let s=i%4
 if(s===0&&h>=260&&w>=130){
  let g=56,h1=Math.floor((h-g)*.52),h2=h-g-h1
  row(x,y,w,h1);row(x,y+h1+g,w,h2);return
 }
 if(s===1&&w>=140&&h>=160){
  let cw=Math.round(w*.42),cd=Math.min(44,Math.round(h*.35))
  roof([[x,y],[x+w,y],[x+w,y+h],[x+w-Math.round((w-cw)/2),y+h],[x+w-Math.round((w-cw)/2),y+h-cd],[x+Math.round((w-cw)/2),y+h-cd],[x+Math.round((w-cw)/2),y+h],[x,y+h]]);return
 }
 if(s===2&&w>=130&&h>=150){
  let nx=Math.round(w*.44),ny=Math.round(h*.38)
  if(i%2)roof([[x,y],[x+w-nx,y],[x+w-nx,y+ny],[x+w,y+ny],[x+w,y+h],[x,y+h]])
  else roof([[x+nx,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y+ny],[x+nx,y+ny]])
  return
 }
 row(x,y,w,h)
}
// Realistic East-side non-enterable city buildings with split alleyways, courtyards & gentle chamfers.
for(let [idx,[x,y,w,h]] of [
 // Between Rowan House and Court Flats (split with cross-alleys)
 [6350,120,104,135],[6350,315,104,135],
 [6585,-12,195,162],[6585,208,195,144],[6585,408,195,102],
 // West canal strip (split with 2 cross-alleys & an enterable cut-through shed)
 [7995,72,145,138],[7985,465,150,125],
 // East canal waterfront blocks (split with alleys & enterable Waterworks room)
 [8475,115,215,140],[8475,315,215,145],[8475,720,215,125],
 // West of The Annex & Mariners Rest (3 solid + 1 enterable security booth)
 [8848,68,136,138],[8848,464,136,140],[8848,664,136,155],
 // West of The Mews (1 solid + 1 enterable depot cut-through)
 [5435,990,185,175],
 // South of The Mews (replaced 39px sliver with 2 alley-split low buildings)
 [5430,1500,190,170],[5685,1585,215,90],[5960,1585,185,90],
 // West of Brass House (replaced 39px toothpick with 2 corner shops & cross-alley)
 [10412,72,100,125],[10412,257,100,132],
 // East of Brass House / north of Ivy House
 [10818,460,312,105],
 // Photo 2 mid-square (3 solid + 1 enterable corner Storage cut-through around '+' alley)
 [9765,1125,195,142],[10022,1125,210,142],[10022,1328,210,144],
 // South-east canal & barracks strips (split into multiple buildings with alleys)
 [8030,2120,134,171],[8570,2081,142,171],[9700,1780,88,182],
 [10800,2144,155,135],[11015,2144,140,135],
].entries())eastBlock(x,y,w,h,idx)

// Gently sloped & chamfered blocks matching diagonal avenues (zero sharp spikes or bowties)
for(let pts of [
 // Canal West mid block: split into 3 clean buildings around a T-alleyway
 [[7660,925],[7930,1010],[7930,1115],[7660,1115]],
 [[7660,1173],[7778,1173],[7778,1365],[7660,1365]],
 [[7835,1173],[7935,1173],[7935,1410],[7835,1410]],
 // South-Mid (6728,1695 & 6763,1843 solid + enterable Lockup at 6525,1843)
 [[6728,1695],[6930,1605],[6930,1785],[6728,1785]],
 [[6763,1843],[6935,1843],[6935,2035],[6763,2035]],
 [[7350,1602],[7590,1602],[7685,1715],[7350,1715]],
 // Photo 1 upper triangle (replaced bowtie with 3 clean alley-split buildings)
 [[9435,695],[9545,695],[9545,890],[9325,890],[9325,795]],
 [[9225,952],[9405,952],[9405,1135],[9325,1135],[9225,1035]],
 [[9465,952],[9585,952],[9585,1235],[9515,1235],[9465,1175]],
 // Photo 1 lower block south of diagonal (replaced skinny slash with 3 alley-split buildings)
 [[8985,1180],[9095,1180],[9170,1255],[9170,1335],[8985,1335]],
 [[8985,1395],[9172,1395],[9172,1585],[8985,1585]],
 [[9232,1395],[9320,1395],[9455,1505],[9455,1585],[9232,1585]],
 // Photo 2 upper wedge north of Ivy House (replaced sharp triangle with clean corner shop)
 [[10400,695],[10525,695],[10655,765],[10655,845],[10400,845]],
 // Photo 2 lower-east block (split 2 skewed trapezoids into 4 alley-split buildings)
 [[10410,1405],[10615,1405],[10615,1555],[10490,1555],[10410,1495]],
 [[10675,1430],[10895,1430],[10895,1685],[10755,1685],[10675,1615]],
 [[10955,1445],[11135,1445],[11135,1608],[10955,1608]],
 [[10955,1668],[11135,1668],[11135,1805],[11045,1805],[10955,1740]],
 // South-East blocks (replaced sharp wedges with clean chamfered corner buildings)
 [[8975,1965],[9125,1905],[9125,2110],[8975,2150]],
 [[9185,1885],[9305,1840],[9305,2045],[9185,2085]],
 [[9365,1825],[9575,1745],[9625,1915],[9365,1955]],
])roof(pts)

// Atmospheric alleyway details inside the split East-side city blocks (bins, crates, puddles, rats, lamps)
if(typeof rats!=='undefined')for(let [bx,by] of [[6395,285],[8060,238],[8575,285],[9435,920],[10645,1500],[11045,1638],[6735,1815]])rats.push({x:bx-26,y:by+8,u:1,v:0,start:-100})
for(let [cx,cy,w,h,col] of [
 [9940,1275,24,22,'#6e5840'],[10035,1300,26,22,'#576348'],
 [9420,900,24,20,'#6d5a42'],[9190,1455,24,22,'#5c5d63'],
 [10625,1445,26,22,'#705941'],[10915,1520,24,24,'#4d5946'],
 [8590,485,26,22,'#6b5740'],[7795,1245,24,22,'#5c5e64'],
])placeWoodCrate(cx+w/2,cy+h/2,w,h,col)
// Reserve the crate footprints before testing nearby bin placements.
for(let [bx,by,t] of [[6395,285,0],[8575,285,0],[9435,960,0],[11045,1638,0]])placeTrashBin(bx,by,t)
for(let [lx,ly] of [[9995,1298],[9435,920],[9075,1365],[10645,1500],[10925,1635],[7805,1144],[6735,1814],[8580,490]]){
 lamp(lx,ly,'#e8a85a',96)
}

// Small enterable East-side buildings (single-door lockups/booths & 2-door alley cut-throughs)
tinyBuilding(7990,268,148,136,'CANAL SHED',['W','E'],(x,y)=>{
 counter(x+22,y+14,72,22,'#5d4e3f');furnitureRect(x+22,y+14,72,22);searchable(x+22,y+14,72,22,'Shelf','#5d4e3f')
 cargoCrate(x+106,y+14,26,24,'#6b573e');furnitureRect(x+106,y+14,26,24);searchable(x+106,y+14,26,24,'Crate','#6b573e')
},'#3c4046',true)

tinyBuilding(8475,520,196,132,'WATERWORKS',['N','S'],(x,y)=>{
 counter(x+14,y+24,24,78,'#4f5a60');furnitureRect(x+14,y+24,24,78);searchable(x+14,y+24,24,78,'Locker','#4f5a60')
 cargoCrate(x+154,y+86,28,28,'#6a5640');furnitureRect(x+154,y+86,28,28);searchable(x+154,y+86,28,28,'Supply crate','#6a5640')
},'#363d42',false)

tinyBuilding(8848,266,134,132,'POST 4',['W'],(x,y)=>{
 counter(x+72,y+14,48,24,'#635042');furnitureRect(x+72,y+14,48,24);searchable(x+72,y+14,48,24,'Cabinet','#635042')
 cargoCrate(x+90,y+88,28,28,'#5a6448');furnitureRect(x+90,y+88,28,28);searchable(x+90,y+88,28,28,'Box','#5a6448')
},'#3b3d42',true)

tinyBuilding(5435,1225,176,165,'DEPOT',['W','E'],(x,y)=>{
 counter(x+32,y+14,84,24,'#5b4b3d');furnitureRect(x+32,y+14,84,24);searchable(x+32,y+14,84,24,'Workbench','#5b4b3d')
 cargoCrate(x+128,y+14,32,26,'#735d42');furnitureRect(x+128,y+14,32,26);searchable(x+128,y+14,32,26,'Cargo crate','#735d42')
},'#3a3c40',false)

tinyBuilding(9765,1328,188,138,'STORAGE',['N','E'],(x,y)=>{
 counter(x+14,y+14,24,84,'#594a3d');furnitureRect(x+14,y+14,24,84);searchable(x+14,y+14,24,84,'Shelf','#594a3d')
 cargoCrate(x+14,y+102,28,24,'#6c5840');furnitureRect(x+14,y+102,28,24);searchable(x+14,y+102,28,24,'Crate','#6c5840')
},'#393d44',true)

tinyBuilding(6525,1843,170,150,'LOCKUP',['N'],(x,y)=>{
 counter(x+14,y+108,82,24,'#4d545a');furnitureRect(x+14,y+108,82,24);searchable(x+14,y+108,82,24,'Locker','#4d545a')
 cargoCrate(x+122,y+106,30,28,'#6a5640');furnitureRect(x+122,y+106,30,28);searchable(x+122,y+106,30,28,'Crate','#6a5640')
},'#373b40',false)
// Old market square: fan-paved courtyard, perimeter stalls, stepped fountain.
area(7066,826,448,527,'#575655',14)
for(let i=0;i<2300;i++)box(7068+rnd(440),829+rnd(519),2+rnd(9),2,i%3?'#101c2927':'#d9c0882d')
for(let r=76;r<=188;r+=13){
 ctx.beginPath();ctx.arc(7290,1082,r,0,pi*2);ctx.strokeStyle='#212a335c';ctx.lineWidth=2;ctx.stroke()
 for(let a=0;a<6.28;a+=16/r)rot(7290+Math.cos(a)*r,1082+Math.sin(a)*r,a,()=>box(-11,0,11,1,'#19222955'))
}
for(let r of [71,64,57,50,31,24,16,11])dot(7290,1082,r,({71:'#1a2028',64:'#77725f',57:'#3a3e42',50:'#1b2620',31:'#525c5a',24:'#1c2420',16:'#6e6a58',11:'#363d3c'})[r])
for(let j=-6;j<=6;j++){let dx=Math.floor(Math.sqrt(72**2-(j*10)**2));rect(7290-dx,1077+j*10,2*dx,10)}
for(let j=0;j<65;j++){let a=rnd(2*pi),r=32+rnd(17);dot(7290+Math.sin(a)*r,1082+Math.cos(a)*r,rnd(2),'#5d6f5a55')}
for(let [x,y,color] of [[7092,884,'#934535'],[7092,1005,'#366750'],[7406,1210,'#9f6d36'],[7406,1304,'#8e403a']]){
 rect(x,y,82,43);box(x-3,y-3,92,54,'#0a142355')
 for(let j=0;j<8;j++){let c=j%2?color:'#7f7765';box(x+10*j,y,10,40,c);dot(x+10*j+5,y+40,5,c);box(x+10*j,y+20,10,20,'#1c171970');box(x+10*j+(j*3)%7,y+(j*11)%30,3,4,'#1a120e55')}
 box(x,y+18,80,3,'#8e846c66')
}
lamp(7194,1295,'#f2aa63',170)
})
