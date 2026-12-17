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
 furnitureRect(8200,a,208,b-a);area(8200,a,208,b-a,'#102c37',104)
 for(let j=0;j<(b-a)*1.1;j++)box(8214+rnd(166),a+rnd(b-a),3+rnd(21),1,'#70b9b742')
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
  let g=22,h1=Math.floor((h-g)*.52),h2=h-g-h1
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
for(let [idx,[x,y,w,h]] of [[6400,109,39,298],[6605,-17,167,372],[7510,535,208,47],[7990,68,146,470],[8500,134,193,375],[8482,576,206,197],[5609,1050,0,0],[5458,1131,114,362],[6250,1901,0,0],[6519,1830,236,182],[8560,1760,192,59],[10457,79,39,217],[10810,460,320,105],[9970,1150,225,298],[10790,2144,356,135],[8030,2120,134,171],[8570,2081,142,171],[9700,1780,88,182]].entries())if(w)eastBlock(x,y,w,h,idx)
for(let pts of [
 [[6570,428],[6770,390],[6765,520],[6599,520]],
 [[7350,1602],[7590,1602],[7690,1719],[7350,1719]],
 [[6520,1800],[6832,1665],[6832,1720],[6590,1820]],
 [[7681,885],[7937,971],[7937,1330],[7847,1444],[7827,1384],[7668,1362]],
 [[5530,1618],[6090,1618],[6110,1657],[5586,1657]],
 [[8901,112],[8970,112],[8970,776],[8901,839]],
 [[9010,1988],[9310,1874],[9310,2080],[9010,2190]],[[10436,1378],[10715,1414],[10715,1630],[10436,1510]],
 [[9420,792],[9532,720],[9577,980],[9642,1018],[9642,1350],[9782,1420],[9279,1001]],
 [[10432,690],[10720,785],[10432,785]],
 [[9319,1857],[9585,1740],[9640,1937],[9444,1966]],
 [[10740,1449],[11069,1510],[11089,1793],[10775,1668]],
 [[9060,1195],[9440,1485],[9375,1555],[9200,1370],[9050,1330]]
])roof(pts)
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
