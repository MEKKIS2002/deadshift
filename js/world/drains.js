const drainPipes=[120,390,890,1270,1545,1830,2490,2860,3260,4050,4490,5040]
function buildDrains(){
 // Raised dry maintenance walkways along north & south edges
 area(0,2020,5200,380,'#575e5a',26)
 for(let i=0;i<9000;i++){
 let u=rnd(5200),v=2020+rnd(380)
 box(u,v,1+rnd(8),1+rnd(2),i%2?'#222a2e2c':'#93968626')
 }
 let pool=[...banks.map(([x,a])=>[x,2020+a]),...banks.slice().reverse().map(([x,a,b])=>[x,2020+b])]
 // Sunken concrete curb drop shadow + basin lip so dry catwalk vs sunken water is unmistakable.
 poly(pool.map(([x,y])=>[x,y-6]),'#1a2226','#0d1418',12)
 poly(pool,'#0d252c','#253134',8)
 ctx.save();ctx.clip()
 // Smooth horizontal gradient fading between the sewer zones (zero hard vertical stripes).
 let wg=ctx.createLinearGradient(0,2020,5200,2020)
 wg.addColorStop(0,'#2b4c3ba8');wg.addColorStop(.18,'#1a3942a8');wg.addColorStop(.35,'#0e2230ad')
 wg.addColorStop(.55,'#263b22aa');wg.addColorStop(.76,'#0d141bb5');wg.addColorStop(1,'#1c444da8')
 box(0,2020,5200,380,wg)
 // Vertical channel depth shading (darker shadows under curbs, deeper teal center trough).
 let vg=ctx.createLinearGradient(0,2050,0,2370)
 vg.addColorStop(0,'#040d1488');vg.addColorStop(.25,'#081b2200');vg.addColorStop(.5,'#19444c2e')
 vg.addColorStop(.75,'#081b2200');vg.addColorStop(1,'#040d1488')
 box(0,2020,5200,380,vg)
 // Subtle drifting sediment & organic oil sheen clouds inside the channel.
 for(let i=0;i<2400;i++){
 let x=rnd(5200),y=2020+rnd(380)
 box(x,y,6+rnd(24),1+rnd(3),i%3?'#07172055':'#639c9624')
 if(i%18===0)dot(x,y,2+rnd(4),'#4e5b3c33')
 }
 ctx.restore()
 // High-visibility safety curb & dark recessed concrete drop-face along every channel bank
 for(let x=8;x<5192;x+=8){
 let pair=banksAt(x)
 for(let i=0;i<2;i++){
  let y=pair[i],dir=i?-1:1
  // Concrete drop-face inside water edge
  box(x,i?y-5:y,8,5,'#141d22')
  // Dry walkway edge cap + alternating yellow/dark safety curb markers
  box(x,y-dir*5,8,4,'#6d736c')
  box(x,y-dir*4,6,2,(Math.floor(x/16)%2===0)?'#c89a3ecc':'#262e33')
  box(x,y+dir*2,7,2,'#36493560')
  const stain=wallHash(x,i+38)
  if(stain<.62){
   box(x,y+(i?-7:1),8,6,'#4c583c69')
   for(let k=0;k<4;k++){
    const span=2+Math.floor(wallHash(x,k)*9)
    box(x+k*2,y+(i?-span:0),1,span,k%2?'#a69a7559':'#152f2679')
   }
  }
 }
 }
 // Steel truss catwalk bridges with bold yellow handrails & bollards (clearly walkable crossings)
 for(let x of drainBridges){
 let [a,b]=banksAt(x),h=b-a+28
 box(x-40,a-16,84,h+8,'#060d14b8')
 box(x-38,a-14,76,h,'#242c30')
 for(let y=a-12;y<b+12;y+=6){box(x-34,y,68,4,'#535b5c');box(x-34,y,68,1,'#8a928d')}
 for(let k of [-22,0,22])box(x+k-1,a-12,2,h-4,'#2b3438')
 // Heavy steel safety-yellow side guardrails making bridge edges impossible to miss
 for(let sx of [x-38,x+34]){box(sx,a-14,4,h,'#181f24');box(sx+1,a-12,2,h-4,'#cfa13c')}
 for(let y of [a-16,b+10]){box(x-38,y,76,5,'#2f3430');stencils(x-32,y,64,'#cfa13c')}
 for(let bx of [x-36,x+36])for(let by of [a-14,b+14]){dot(bx,by,4,'#161b20');dot(bx,by,2.5,'#e0b145')}
 }
 // Outer concrete perimeter walls & 6 north / 5 south doorways
 for(let end of [0,5200])wall(end-8,2020,16,380)
 for(let [x,width,pos] of [[0,800,632],[800,800,676],[1600,800,44],[2400,800,296],[3200,1000,512],[4200,1000,652]])partition(x,2020,width,false,pos,true)
 for(let [x,w,d] of [[0,900,243],[900,1150,600],[2050,990,501],[3040,1400,592],[4440,760,447]])partition(x,2396,w,false,d,true)
 // Heavy steel-capped dividing piers with illuminated sluice portal jambs so openings pop visually
 for(let [x,a,b] of [[480,83,268],[1104,106,284],[1712,151,289],[2352,86,255],[2992,101,291],[3880,91,276],[4640,115,291]]){
 for(let [u,v] of [[0,a-44],[a+44,b-44],[b+44,376]]){
  box(x-15,2020+u,32,v-u+4,'#050a1088')
  wall(x-12,2020+u,24,v-u)
  box(x-10,2020+u+1,20,v-u-2,'#5e645e')
  for(let j=u+6;j<v-6;j+=14){box(x-9,2020+j,18,10,'#394141');box(x-8,2020+j,16,2,'#7a8076')}
 }
 for(let gy of [2020+a,2020+b]){
  box(x-10,gy-42,20,84,'#515a5628')
  for(let s of [-1,1]){box(x-13,gy+s*44-3,26,6,'#181e24');box(x-12,gy+s*44-2,24,3,'#c8963c')}
 }
 }
 // Engineered chamber weir walls & sluice baffles (set cleanly in channels/pads away from bridges & doors)
 for(let [x,y,w,h] of [
  [115,2192,72,18],[300,2192,110,18],
  [560,2192,165,18],[875,2192,165,18],
  [1160,2175,180,18],[1490,2245,165,18],
  [1760,2220,80,18],[2280,2145,18,110],
  [2425,2210,175,18],[2745,2210,175,18],
  [3085,2260,275,18],[3520,2145,275,18],
  [3955,2185,230,18],[4335,2265,225,18],
  [4710,2185,145,18],[4995,2185,145,18]
 ]){
 box(x-3,y-2,w+8,h+8,'#04091090')
 wall(x,y,w,h)
 let vertical=w<h
 rot(x+w/2,y+h/2,vertical?pi/2:0,()=>{
  let l=Math.max(w,h)
  box(-l/2,-8,l,16,'#232a2d');box(-l/2+1,-7,l-2,14,'#525852');box(-l/2+2,-6,l-4,3,'#888e84')
  for(let j=-l/2+12;j<l/2-6;j+=32){box(j,-9,6,18,'#182024');box(j+1,-8,3,16,'#a38756')}
 })
 }
 // Engineered pump turbines mounted on dedicated concrete pads along recessed channel edges (clear of bridges!)
 for(let [x,y,r] of [[115,2095,28],[365,2095,28],[640,2110,28],[940,2250,26],[1225,2100,28],[1615,2290,28],[1800,2315,26],[2515,2105,30],[2825,2105,30],[3160,2115,28],[3720,2275,28],[4115,2110,30],[4460,2295,28],[4770,2110,28]]){
 pumps.push({x,y,r})
 rect(x-r,y-r,r*2,r*2);counter(x-r-2,y-r-2,2*r+4,2*r+4,'#485252')
 for(let s of [-1,1])for(let t of [-1,1])dot(x+s*(r-4),y+t*(r-4),2,'#b5a785')
 dot(x,y,r-2,'#151e22');dot(x,y,r-6,'#855338');dot(x,y,r-9,'#0a1318')
 }
 // Surface runoff culvert pipes aligned with street gutters above (drainFalls)
 for(let x of drainPipes){
 let [a,b]=banksAt(x),y=Math.round(a+18)
 drainFalls.push({x,y})
 // Concrete trench collar & gutter catch-basin feed from y=1985 -> sewer wall -> channel outlet
 box(x-16,1988,32,32,'#464e4d');box(x-12,1992,24,20,'#141b20')
 for(let gx=x-9;gx<=x+9;gx+=4)box(gx,1994,2,16,'#6f7774')
 // Stepped concrete pipe chase + corrugated steel barrel + dark bore
 box(x-15,2026,30,y-2024,'#0d161b99');box(x-11,2026,22,y-2026,'#4d544f')
 box(x-8,2026,16,y-2026,'#5c6560');box(x-6,2026,4,y-2026,'#8c9284')
 for(let j=2032;j<y-4;j+=14){box(x-10,j,20,3,'#252d2f');box(x-9,j,18,1,'#7d8478')}
 // Corrugated wet iron mouth & damp rust/algae staining on the concrete wall
 box(x-14,y-9,28,11,'#141b20');box(x-12,y-8,24,9,'#3c4546');box(x-11,y-8,22,2,'#9ba196')
 dot(x,y-2,7,'#091117');box(x-7,y-2,14,4,'#14242c');box(x-13,y+1,26,3,'#3c4f3166')
 }
 // Coastal outfall spillways south of Waterfront Service Road (y=2514..shore) tying sewers visibly to the harbor
 for(let x of [243,1500,2551,3632,4887]){
 area(x-50,2396,100,22,'#535a58',18);box(x-44,2398,88,4,'#c99c42aa')
 box(x-22,2514,44,40,'#2b3438');box(x-18,2516,36,36,'#11242b')
 for(let bx=x-14;bx<=x+14;bx+=7)box(bx,2516,3,26,'#626a68')
 for(let k=0;k<8;k++)box(x-14+rnd(24),2534+rnd(26),5+rnd(10),2,'#58989e44')
 }
 for(let [x,y,col,r] of [[120,2034,'#d99a4e',155],[465,2209,'#b86a38',105],[847,2379,'#9caf7b',136],[1218,2034,'#608e8f',120],[1556,2383,'#ec773e',92],[2072,2141,'#fe6441',119],[2495,2156,'#e8b05a',158],[2956,2032,'#d98949',104],[3441,2210,'#e86442',106],[3849,2378,'#87ad9b',126],[4284,2035,'#648eac',210],[4898,2178,'#8baba2',143],[5175,2348,'#da9958',96]]){
 lamp(x,y,col,r);drainBulbs.push(lights.at(-1))
 box(x-13,y-6,26,12,'#121c22');for(let i=-9;i<=9;i+=6)box(x+i,y-5,2,10,'#9a876a')
 }
 for(let [x,y] of [[34,2350],[540,2352],[1000,2042],[1810,2042],[2669,2352],[3180,2042],[3798,2042],[5090,2350]]){
 furnitureRect(x,y,38,35);searchable(x,y,38,35,'Toolbox','#665744');cargoCrate(x,y,38,35,'#665744')
 }
 for(let [x,y,a] of [[645,2034,1.26],[1446,2345,3.4],[2753,2042,.91],[3667,2350,3.2],[4480,2040,1.67]]){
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
 // Natural driftwood & silt booms caught against dividing piers rather than random open floor
 for(let [x,y,a] of [[1088,2236,.35],[2976,2210,-.25],[4624,2218,.45]]){
 rot(x,y,a,()=>{
 for(let j=0;j<14;j++){
 let u=rnd(46)-23,v=rnd(48)-24
 rot(u,v,rnd(1),()=>{box(-4,-2,8,4,'#0a1e28');box(-3,-3,6,4,j%2?'#7c705f':'#4f4036')})
 }
 for(let j=0;j<3;j++){let v=j*7-10;box(-22,v,40-j*5,5,'#544237');box(-22,v,40-j*5,1,'#877051')}
 })
 }
 // Flush maintenance inspection manholes cleanly spaced on dry concrete service walkways
 for(let [x,y] of [[700,2060],[1310,2356],[2620,2360],[3380,2058],[4210,2360]]){
 dot(x,y,14,'#182024');dot(x,y,12,'#555b56');dot(x,y,10,'#32393b')
 for(let j=0;j<6;j++)rot(x,y,j*pi/3,()=>box(2,-1,7,2,'#5b6463'))
 dot(x,y,3,'#1a2226')
 }
}

function drainMotion(t){
 if(p.y<1490||p.y>2930||p.x>6100)return
 c.save();c.lineCap='round'
 // Smooth continuous west-to-east storm runoff filaments & gentle shimmer in the sunken channel
 for(let i=0;i<360;i++){
 let x=20+((i*347+t*14)%5160)
 if(Math.abs(x-p.x)>880||drainBridges.some(a=>Math.abs(a-x)<38))continue
 let [a,b]=banksAt(x),span=b-a-14
 if(span<=10)continue
 let y=a+7+((i*97)%span)+Math.sin(t*1.4+x*.03)*2
 if(highBlocked(x,y))continue
 let len=10+Math.abs(Math.sin(i*1.9))*10
 c.strokeStyle='rgba(128,196,196,.22)';c.lineWidth=1.5
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.5,y+Math.sin(t*1.8+i)*2,x+len,y);c.stroke()
 }
 // Spinning pump turbines + intake swirl eddies in the water beside pump mounts
 for(let {x,y,r} of pumps)if(Math.abs(p.x-x)<940){
 let [a,b]=banksAt(x),wy=clamp(y,a+10,b-10)
 if(Math.abs(y-wy)<r+18){
  for(let k=0;k<2;k++){
   let ph=(t*.7+k*.5)%1,er=r+4+ph*14
   c.beginPath();c.arc(x,wy,er,ph*4,ph*4+2.1);c.strokeStyle=`rgba(148,208,210,${(.25*(1-ph)).toFixed(3)})`;c.lineWidth=1.2;c.stroke()
  }
 }
 rot(x,y,t*.87+x,()=>{
 for(let j=0;j<6;j++)rot(0,0,j*pi/3,()=>poly([[1,2],[r-10,-1],[r-15,-9],[6,-6]],'#47565a'))
 dot(0,0,7,'#794532');dot(0,0,3,'#c78f5b')
 })
 for(let j=-r+13;j<r-12;j+=6){
 let l=Math.sqrt((r-10)**2-j*j);box(x-l,y+j,2*l,2,'#101920cd')
 }
 }
 // Realistic parabolic pouring water plumes, churned foam cloud & downstream ripples below culvert pipes
 for(let {x,y} of drainFalls)if(Math.abs(x-p.x)<920){
 for(let s of [-3,-1.2,1.2,3]){
  let sw=Math.sin(t*5.5+x+s)*.7
  c.strokeStyle=Math.abs(s)<2?'rgba(148,214,220,.58)':'rgba(66,138,148,.46)'
  c.lineWidth=Math.abs(s)<2?2.4:1.6
  c.beginPath();c.moveTo(x+s*.65,y-2);c.quadraticCurveTo(x+s*1.25+sw,y+8,x+s*1.9+sw,y+21);c.stroke()
 }
 for(let i=0;i<10;i++){
  let k=((i*.37+t*2.8)%1),px=x+(Math.sin(i*7.1)*4.5)*(1+k),py=y-1+22*k
  box(px,py,1.4,3.5,'#c7f1f299')
 }
 for(let f=0;f<5;f++){
  let ang=t*3+f*1.25,fr=3+Math.sin(t*4+f)*2.5
  dot(x+Math.cos(ang)*fr,y+21+Math.sin(ang)*fr*.55,3.2+Math.sin(t*6+f),f%2?'#c7ecee66':'#75bfc455')
 }
 for(let i=0;i<3;i++){
  let k=(t*.85+i/3)%1
  c.beginPath();c.ellipse(x+k*5,y+22,12+22*k,5+10*k,0,0,pi*2)
  c.strokeStyle=`rgba(176,226,228,${(.42*(1-k)).toFixed(3)})`;c.lineWidth=1.2;c.stroke()
 }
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
