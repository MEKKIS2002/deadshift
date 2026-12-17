function buildDrains(){
 area(0,2020,5200,380,'#404744',28)
 for(let i=0;i<19000;i++){
 let u=rnd(5200),v=2020+rnd(380)
 box(u,v,1+rnd(10),1+rnd(3),i%2?'#161c2445':'#93866d33')
 }
 let pool=[...banks.map(([x,a])=>[x,2020+a]),...banks.slice().reverse().map(([x,a,b])=>[x,2020+b])]
 poly(pool,'#15353b','#181f22',22);poly(pool,null,'#52605a',11);poly(pool,null,'#172b30',6)
 ctx.save();ctx.clip()
 for(let j=0;j<5200;j+=30)box(j,2020,30,380,j<1104?'#395c464d':j<1712?'#11233277':j<2992?'#30451d57':j<3880?'#0d111999':'#254f5859')
 for(let i=0;i<7600;i++){
 let x=rnd(5200),y=2020+rnd(380)
 box(x,y,rnd(24)+2,1+rnd(2),i%3?'#0b1f2d70':'#79bbb12b')
 if(i%16===0)dot(x,y,rnd(4),'#6c714c69')
 }
 ctx.restore()
 for(let x=12;x<5190;x+=9){
 let pair=banksAt(x)
 for(let i=0;i<2;i++){
 let y=pair[i],dir=i?-1:1
 box(x,y-dir*4,7,2,'#96a39275')
 for(let j=0;j<3;j++)box(x+rnd(5),y+dir*rnd(13),rnd(11),2,j?'#545c2d77':'#a5c5a955')
 }
 }
 for(let x of drainBridges){
 let [a,b]=banksAt(x)
 box(x-37,a-14,78,b-a+36,'#080f19ac')
 for(let y=a-12;y<b+12;y+=7){box(x-34,y,68,5,'#515857');box(x-34,y,68,1,'#959488')}
 for(let k of [-32,-16,0,16,32])box(x+k,a-12,3,b-a+24,'#252d30')
 for(let y of [a-14,b+9]){box(x-36,y,72,6,'#302f2b');stencils(x-32,y,64,'#c59d55')}
 }
 for(let end of [0,5200])wall(end-8,2020,16,380)
 for(let [x,width,pos] of [[0,800,632],[800,800,676],[1600,800,44],[2400,800,296],[3200,1000,512],[4200,1000,652]])partition(x,2020,width,false,pos,true)
 for(let [x,w,d] of [[0,900,243],[900,1150,600],[2050,990,501],[3040,1400,592],[4440,760,447]])partition(x,2396,w,false,d,true)
 // Dividing piers leave two routes between most chambers.
 for(let [x,a,b] of [[480,83,268],[1104,106,284],[1712,151,289],[2352,86,255],[2992,101,291],[3880,91,276],[4640,115,291]]){
 for(let [u,v] of [[0,a-44],[a+44,b-44],[b+44,376]]){
 wall(x-12,2020+u,24,v-u)
 for(let j=u+5;j<v-6;j+=11){box(x-9,2020+j,18,8,'#384141');box(x-8,2020+j,16,1,'#6b7166')}
 }
 }
 // Pump hall, electrical service bays, filtration runs and the customs outfall.
 for(let [x,y,w,h] of [[91,2128,222,20],[180,2279,204,20],[534,2176,254,18],[717,2272,245,18],[865,2097,18,96],[1792,2137,304,18],[1960,2263,290,18],[2127,2092,18,97],[2450,2147,166,20],[2731,2245,221,18],[3117,2134,18,192],[3220,2205,246,18],[3381,2291,298,18],[3528,2099,18,122],[3652,2160,137,18],[4713,2173,282,17],[5035,2253,18,91]]){
 wall(x,y,w,h)
 let vertical=w<h
 rot(x+w/2,y+h/2,vertical?pi/2:0,()=>{
 let l=Math.max(w,h)
 box(-l/2,-6,l,12,'#343632');box(-l/2,-5,l,3,'#72614b')
 for(let j=-l/2+11;j<l/2-4;j+=39){box(j,-8,5,16,'#1d292c');box(j,-7,2,14,'#797665')}
 })
 }
 for(let [x,y,r] of [[153,2208,36],[367,2096,32],[676,2110,33],[940,2221,26],[1882,2324,33],[2243,2124,36],[2589,2240,38],[2870,2122,39],[3760,2310,28],[4811,2271,35],[5080,2118,40]]){
 pumps.push({x,y,r})
 rect(x-r,y-r,r*2,r*2);counter(x-r,y-r,2*r,2*r,'#3b494c')
 for(let s of [-1,1])for(let t of [-1,1])dot(x+s*(r-5),y+t*(r-5),2,'#9b9278')
 dot(x,y,r-2,'#192426');dot(x,y,r-6,'#89573b');dot(x,y,r-9,'#0a1419')
 }
 for(let x of [66,527,1231,1584,1920,2440,3174,4021,4588,5014]){
 let [a,b]=banksAt(x),y=Math.round(a+20)
 drainFalls.push({x,y})
 box(x-15,2030,30,y-2030,'#101c21aa');box(x-10,2030,20,y-2030,'#4d5551')
 box(x-7,2030,4,y-2030,'#858575')
 for(let j=2034;j<y;j+=47){box(x-12,j,24,6,'#242c2e');box(x-12,j,24,2,'#899188')}
 box(x-13,y-7,26,8,'#10171e');box(x-13,y-8,26,2,'#875e42')
 }
 for(let [x,y,col,r] of [[97,2040,'#c49151',160],[465,2209,'#af6432',92],[847,2379,'#9caf7b',136],[1218,2034,'#608e8f',112],[1556,2383,'#ec773e',78],[2072,2141,'#fe6441',119],[2495,2156,'#e8b05a',158],[2956,2032,'#d98949',94],[3441,2210,'#ff5036',91],[3849,2378,'#87ad9b',126],[4284,2035,'#648eac',210],[4898,2178,'#8baba2',143],[5175,2348,'#da9958',86]]){
 lamp(x,y,col,r);drainBulbs.push(lights.at(-1))
 box(x-13,y-6,26,12,'#121c22');for(let i=-9;i<=9;i+=6)box(x+i,y-5,2,10,'#9a876a')
 }
 for(let [x,y] of [[31,2307],[561,2317],[1001,2041],[1810,2050],[2669,2324],[3180,2043],[3798,2053],[5090,2335]]){
 furnitureRect(x,y,38,35);searchable(x,y,38,35,'Toolbox','#665744');cargoCrate(x,y,38,35,'#665744')
 }
 for(let [x,y,a] of [[645,2034,1.26],[1446,2335,3.4],[2753,2092,.91],[3667,2252,3.2],[4480,2214,1.67]]){
 rot(x,y,a,()=>{
 for(let j=0;j<106;j++){
 let u=rnd(108),v=Math.sin(u*.08)*4
 box(u,v+rnd(12),2+rnd(9),rnd(4),'#471b20aa')
 if(j%5===0)dot(u,v+rnd(36)-16,1+rnd(3),'#651c27aa')
 }
 for(let i=0;i<5;i++)box(86+i*3,13,2,6+rnd(7),'#561523')
 dot(93,24,6,'#60202b')
 })
 }
}
const rats=[[674,106,0,1],[2979,189,0,-1],[3975,1893,-1,0],[548,2151,1,0],[1462,2061,-1,0],[3395,2246,1,0],[4597,2213,0,1],[968,467,-1,0],[3077,1224,-1,0],[220,1260,1,0],[5990,882,-1,0],[6955,677,0,1],[9511,1724,1,0]].map(([x,y,u,v])=>({x,y,u,v,start:-100}))
function scurry(){
 for(let r of rats){
 let d=dist(r,p)
 if(d>500)continue
 if(d<183&&time-r.start>22&&clearSight(r)){
 r.start=time;playFX('scuttle',.21,r,.86+rnd(.27))
 }
 for(let i=0;i<3;i++){
 let t=time-r.start-i*.147
 if(t<0||t>1.12)continue
 let s=t*108,v=Math.sin(t*14+i)*4-i*4
 let x=r.x+s*r.u-v*r.v,y=r.y+s*r.v+v*r.u
 if(blocked(x,y,0)||!line(r,{x,y},0)||!lit({x,y}))continue
 rot(x,y,Math.atan2(r.v,r.u),()=>{
 c.globalAlpha=Math.min(1,t*13,(1.12-t)*6)
 oval(1,2,7,3,'#050914aa')
 stroke(-3,0,-9,Math.sin(t*24)*2,1.3,'#614944')
 oval(-1,0,4.5,2.8,'#211f22');oval(3,0,3.1,2,'#392f2c')
 dot(4,-1,.65,'#bf7958');dot(0,-2,1.3,'#584341')
 })
 }
 }
}
function sumpDetail(t){
 if(p.y<1510||p.x>6050)return
 // Diffuse reflections break into short bands around the outflow.
 for(let l of drainBulbs){
 if(Math.abs(l.x-p.x)>870)continue
 let [a,b]=banksAt(l.x),cy=clamp(l.y,a,b)
 for(let j=0;j<60;j++){
 let x=l.x+13*Math.sin(13*j+t),y=cy+Math.sin(j*7.4)*85
 if(y<a||y>b||highBlocked(x,y)||drainBridges.some(u=>Math.abs(u-x)<39))continue
 c.globalAlpha=current(l)*.42*(1-Math.abs(y-cy)/85)
 box(x,y,4+6*Math.abs(Math.sin(t*2+j)),1.4,l.col)
 }
 }
 c.globalAlpha=1
 for(let q of [p,...z]){
 if(Math.abs(q.x-p.x)>770||Math.abs(q.y-p.y)>470||!flooded(q)||q!==p&&(!q.visible||q.h<=0))continue
 if(q===p&&!p.walking)continue
 for(let i=0;i<2;i++){
 let k=(t*1.13+i*.5+q.x*.001)%1
 c.beginPath();c.ellipse(q.x,q.y,11+22*k,7+14*k,0,.14,pi*1.92)
 c.strokeStyle='rgba(163,209,209,'+(.31*(1-k))+')';c.lineWidth=1;c.stroke()
 }
 }
}
function outfallDebris(){
 for(let [x,y,a] of [[1351,2222,.4],[4044,2291,-.3],[4437,2102,.7],[4504,2294,2.34]]){
 rot(x,y,a,()=>{
 for(let j=0;j<22;j++){
 let u=rnd(121)-60,v=rnd(64)-32
 rot(u,v,rnd(1),()=>{box(-5,-3,10,6,'#0a1e28');box(-4,-4,8,5,j%2?'#8c806f':'#55443b');box(-3,-4,5,1,'#bba68f')})
 }
 for(let j=0;j<4;j++){
 let v=j*8-16
 box(-37,v,69-j*5,6,'#554439');box(-37,v,69-j*5,1,'#8a7453')
 }
 for(let j of [-18,16])box(j,-23,5,41,'#3d3630')
 })
 }
 for(let x of [1284,4140,4395]){
 for(let y of [2099,2329]){
 rect(x-15,y-15,30,30)
 dot(x,y,21,'#0c1d24');dot(x,y,18,'#63594c');dot(x,y,14,'#383d3a')
 for(let j=0;j<8;j++)dot(x+Math.sin(j*pi/4)*15,y+Math.cos(j*pi/4)*15,1.6,'#b29975')
 dot(x,y,10,'#252e32');box(x-6,y-6,12,12,'#515b5b')
 }
 }
}

function drainMotion(t){
 if(p.y<1490||p.y>2930||p.x>6100)return
 c.save()
 for(let i=0;i<870;i++){
 let x=(i*571)%5188
 if(Math.abs(x-p.x)>875||drainBridges.some(a=>Math.abs(a-x)<47))continue
 let [a,b]=banksAt(x),y=a+5+(i*97)%(b-a-10)
 if(highBlocked(x,y))continue
 box(x+6*Math.sin(t*1.6+i),y+2*Math.cos(t*1.9+i),5+4*Math.sin(i+t),1,'#91d8d261')
 }
 for(let {x,y,r} of pumps)if(Math.abs(p.x-x)<940){
 rot(x,y,t*.87+x,()=>{
 for(let j=0;j<6;j++)rot(0,0,j*pi/3,()=>poly([[1,2],[r-10,-1],[r-15,-9],[6,-6]],'#47565a'))
 dot(0,0,7,'#794532');dot(0,0,3,'#c78f5b')
 })
 for(let j=-r+13;j<r-12;j+=6){
 let l=Math.sqrt((r-10)**2-j*j);box(x-l,y+j,2*l,2,'#101920cd')
 }
 }
 for(let {x,y} of drainFalls)if(Math.abs(x-p.x)<920){
 for(let i=0;i<18;i++){let k=(i*.71+t*2.3)%1;box(x-9+i,y+16*k,1,6,'#91bec299')}
 for(let i=0;i<3;i++){
 let k=(t*.81+i/3)%1
 c.globalAlpha=1-k;c.beginPath();c.ellipse(x,y+19,26*k,13*k,0,0,pi*2);c.strokeStyle='#adcacc';c.lineWidth=1.3;c.stroke()
 }
 c.globalAlpha=1
 }
 for(let l of drainBulbs)if(Math.abs(l.x-p.x)<930){
 let k=current(l)
 c.globalAlpha=k;box(l.x-9,l.y-2,18,4,l.col);glow(l.x,l.y,53,l.col+'90');c.globalAlpha=1
 }
 c.restore()
}

citySteps.push(()=>{buildDrains();outfallDebris()})
// Subdivide two formerly sealed city blocks into accessible rear courts.
const backLanes=[]
