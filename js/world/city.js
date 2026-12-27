function building(x,y,w,h,name,kind,split=false){
 blocks.push({x,y,w,h,name,kind})
 if(name==='Market')sidewalk(x-18,y-18,w+36,h+36,'#414b53')
 else sidewalk(x-28,y-28,w+56,h+56,'#414b53')
 area(x,y,w,h,['#37333a','#3b484b','#3d4144','#383d47'][kind],kind===0?16:32)
 if(kind===0)for(let i=0;i<w-15;i+=16)for(let j=0;j<h-15;j+=16)if((i+j)%32===0)box(x+i,y+j,16,16,'#bda69a34')
 if(kind===2)for(let j=0;j<h;j+=9)box(x,y+j,w,2,'#161e2955')
 surfaceFinish(x,y,w,h,kind===2?'concrete':'tile',kind===0?16:32)
 civicShell(blocks.at(-1))
 if(split)partition(x+w/2,y,h,true,h*.55)
 let col=['#ff7762','#69e0da','#ffba63','#b89dff'][kind]

 let a=x+w*.22,b=y+h
 trimBar(a-37,b-4,74,4,col)

}
citySteps.push(()=>{
building(50,48,386,280,'Clinic',1,true)
row(44,392,190,196)
roof([[300,391],[415,391],[415,442],[300,557]])

roof([[714,480],[1030,310],[1030,592],[714,480]])
row(1100,260,243,164)
roof([[1100,496],[1382,496],[1382,764],[1100,642]])
roof([[1250,169],[1398,84],[1398,204],[1250,204]])
building(1710,58,248,217,'Pier 9',2)
building(1660,548,294,354,'Arcade',3)
roof([[134,866],[432,688],[597,751],[600,890],[134,890]])
building(54,960,639,270,'Night diner',0)
roof([[748,873],[941,955],[789,1158],[748,1158]])
row(40,1480,238,169)
roof([[341,1480],[628,1480],[564,1651],[341,1651]])
roof([[1190,1042],[1440,1140],[1458,1281],[1042,1281]])
building(864,1368,609,277,'Market',0)
roof([[1742,1264],[1950,1350],[1950,1595],[1810,1595],[1780,1520]])
row(2374,43,150,232)

roof([[2370,568],[2560,620],[2586,933],[2370,1014]])
roof([[2888,1136],[3152,1038],[3152,1288],[2898,1288]])
building(2942,1356,214,265,'Garage',2)
building(2388,1328,246,291,'Customs',1)
bus(388,1358,false,'#c49a3e')
bus(1542,435,true,'#b95647')
bus(2614,1770,false,'#c68b3c')
bus(2147,1182,false,'#5188a1')
for(let [x,y,v,k] of [[293,630,0,0],[954,684,0,1],[1215,918,0,3],[1544,1448,1,0],[194,1301,0,2],[734,1827,0,2],[1325,1732,0,1],[1850,1730,0,3],[2706,804,1,0],[2970,931,0,2],[668,835,1,3],[1590,150,1,0],[810,325,0,1],[1580,770,1,3],[2822,1410,1,2],[3000,1820,0,0],[1820,448,0,1],[2630,232,1,1],[480,1720,0,3],[2150,363,0,2],[2406,1104,0,0]])car(x,y,v,x===293?'#c9cfc3':['#995053','#bb903f','#576f81','#69807b'][k],x===293)
// North Storm-Drain Utility Strip (y=1918..2020): street gutter catch-basins, utility kiosks & 6 stepped municipal portals.
area(0,1968,2020,52,'#464e53',26);area(2320,1968,2880,52,'#464e53',26)
for(let x of [0,2320])box(x,1968,x===0?2020:2880,3,'#252c31')
// Stormwater pump-house enclosures cleanly spaced between entrances and West River (x=2020..2320)
for(let [px,pw,ph] of [[180,170,48],[840,220,48],[1140,180,48],[2420,180,48],[2960,240,48],[3340,220,48],[3960,240,48],[4360,240,48]]){
 area(px-8,1918,pw+16,54,'#384148',18)
 rect(px,1922,pw,ph);area(px,1922,pw,ph,'#232c34',12)
 box(px+3,1924,pw-6,4,'#5d676f');box(px+3,1928,pw-6,2,'#10161c')
 for(let vx=px+18;vx<px+pw-24;vx+=44){
  box(vx,1934,26,22,'#171e24');box(vx+2,1936,22,18,'#353f46');dot(vx+13,1945,6,'#182026')
 }
 box(px+pw-22,1958,14,10,'#3e464c');box(px+pw-20,1960,10,6,'#d8a13f')
}
// 6 Stepped municipal access portals leading straight to the north sewer doors
for(let [idx,gx] of [632,1476,1644,2696,3712,4852].entries()){
 area(gx-56,1964,112,56,'#525958',18)
 for(let s=0;s<5;s++){box(gx-44,1972+s*9,88,7,s%2?'#4a5150':'#5d6461');box(gx-44,1978+s*9,88,2,'#182024')}
 for(let sx of [gx-49,gx+45]){box(sx,1968,4,52,'#20262b');box(sx+1,1969,2,50,'#c99c42')}
 box(gx-44,1966,88,4,'#c99c42aa');label('SECTOR 0'+(idx+1),gx,1962,9,'#d4c89a','center')
 lamp(gx,1992,'#f2ae5c',110)
}
})
// Surveyed cross sections of the shallow runoff. Upper and lower banks vary independently.
const banks=[[0,100,260],[312,100,260],[470,149,232],[800,149,232],[870,194,320],[1104,194,320],[1210,41,333],[1620,42,333],[1800,121,285],[2010,112,286],[2210,188,285],[2340,134,240],[2530,132,243],[2700,192,339],[2920,192,339],[3060,72,184],[3360,72,184],[3520,120,201],[3830,120,201],[3990,40,335],[4510,40,335],[4700,138,256],[5180,138,256]]
const drainFalls=[],pumps=[],drainBulbs=[]
function banksAt(x){
 let i=1
 while(i<banks.length-1&&banks[i][0]<x)i++
 let [a,b,c]=banks[i-1],[d,e,f]=banks[i],s=clamp((x-a)/(d-a),0,1)
 return [2020+b+(e-b)*s,2020+c+(f-c)*s]
}
function flooded(q){
 if(!inDrain(q))return false
 let [a,b]=banksAt(q.x)
 return q.y>a&&q.y<b&&!drainBridges.some(x=>Math.abs(q.x-x)<36)
}
const drainBridges=[240,790,1410,1890,2670,3440,4260,4920]
