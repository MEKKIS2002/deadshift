function pierBox(x,y,w,h){decks.push([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])}
function pier(x,y,w,h){
 pierBox(x,y,w,h)
 box(x-3,y,w+7,h+7,'#06101caa');box(x,y,w,h,'#332b2c')
 for(let i=0;i<h;i+=8){
 let l=Math.min(7,h-i)
 box(x+2,y+i,w-4,l,['#756052','#8a7058','#70594a','#927660'][i/8%4])
 box(x+4,y+i,w-8,1,'#ceaf8177')
 for(let j=0;j<4;j++)box(x+6+rnd(w-29),y+i+rnd(l),15,1,'#20182048')
 }
 surfaceFinish(x,y,w,h,'pier',8)
 for(let u of [x+3,x+w-6]){
 box(u,y,3,h,'#baa68b')
 for(let v=y+11;v<y+h;v+=32){dot(u+1,v,4,'#222834');dot(u,v-1,2,'#b3ae96')}
 }
 dockNodes.push([x+w/2,y-24],[x+w/2,y+24],[x+w/2,y+h-18])
}
function lightBuoy(x,y,col){
 beacons.push([x,y,col]);dot(x,y,7,'#161d25');dot(x,y,5,'#777570');dot(x,y,3,col);lamp(x,y,col,114)
}
function marineMask(r){
 poly(sea,'black',r?'black':null,r*2)
 ctx.globalCompositeOperation='destination-out'
 for(let outline of decks){
 let mx=outline.reduce((s,a)=>s+a[0],0)/outline.length,my=outline.reduce((s,a)=>s+a[1],0)/outline.length
 let pier=outline.length===4
 poly(!r?outline:outline.map(([x,y])=>[x+Math.sign(mx-x)*r,y+(pier&&y<my?-r:Math.sign(my-y)*r)]),'black')
 }
 ctx.globalCompositeOperation='source-over'
 
}

function smoothCurvePts(pts,steps=6){
 let out=[]
 for(let i=0;i<pts.length;i++){
  let p0=pts[(i-1+pts.length)%pts.length],p1=pts[i],p2=pts[(i+1)%pts.length],p3=pts[(i+2)%pts.length]
  for(let k=0;k<steps;k++){
   let t=k/steps,t2=t*t,t3=t2*t
   let x=.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3)
   let y=.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)
   out.push([x,y])
  }
 }
 return out
}
function hull(points,tone,railInset=null){
 decks.push(points)
 // Waterline ripple halo & deep keel shadow in harbor water
 poly(points.map(([x,y])=>[x+4,y+10]),null,'#6eaab31c',15)
 poly(points.map(([x,y])=>[x+5,y+10]),'#030d17bb','#06101ca8',11)
 // Gunwale dark trim, crisp gelcoat hull shell & recessed inner bevel
 poly(points,'#6a513b','#121922',10);poly(points,null,tone,6.5);poly(points,null,'#96a2a866',2.5)
 ctx.save();ctx.clip()
 let xs=points.map(q=>q[0]),ys=points.map(q=>q[1])
 let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
 // Realistic Burmese teak planks with dark caulked seams & plank butt joints
 let tones=['#8c6440','#9a704a','#936944','#a27851']
 for(let y=y0+3,row=0;y<y1;y+=3,row++){
  box(x0,y,x1-x0,2,tones[(row*3+Math.abs(Math.floor(x0)))%tones.length])
  box(x0,y+2,x1-x0,1,'#211712aa')
  box(x0,y,x1-x0,.6,'#d1aa7c33')
  for(let bx=x0+(row%4)*42;bx<x1;bx+=168)box(bx,y,1,2.4,'#21171288')
 }
 // Subtle sheer shading along hull bulwarks
 let g=ctx.createLinearGradient(0,y0,0,y1)
 g.addColorStop(0,'#06101944');g.addColorStop(.12,'#00000000');g.addColorStop(.88,'#00000000');g.addColorStop(1,'#040c1455')
 box(x0,y0,x1-x0,y1-y0,g)
 ctx.restore()
 poly(points,null,'#2c241e88',2)
 if(railInset){
  let cx=points.reduce((s,q)=>s+q[0],0)/points.length,cy=points.reduce((s,q)=>s+q[1],0)/points.length
  let rail=points.map(([x,y])=>{let d=Math.hypot(x-cx,y-cy)||1;return [x-(x-cx)/d*railInset,y-(y-cy)/d*railInset]})
  poly(rail,null,'#9fb0b9aa',1.5)
  for(let i=0;i<rail.length;i+=2){dot(rail[i][0],rail[i][1],1.8,'#424d56');dot(rail[i][0],rail[i][1],1,'#e2ecef')}
 }
}
function yachtFender(x,y){
 box(x-7,y-3,14,7,'#0a0f14cc');box(x-6,y-3,12,5,'#1d242b');box(x-4,y-2,8,1.5,'#4d5963')
}
function cleatLine(x0,y0,x1,y1){
 box(x0-3,y0-1.5,6,3,'#9daab3');box(x0-2,y0-1,4,2,'#eef3f5')
 stroke(x0,y0,x1,y1,2,'#282219',ctx);stroke(x0,y0,x1,y1,1,'#b8a684',ctx)
}
function launch(x,tint,k){
 pier(x-28,2540,56,160)
 let outline=[[-35,0],[35,0],[35,99],[28,128],[14,151],[0,164],[-14,151],[-28,128],[-35,99]].map(([u,v])=>[x+u,2672+v])
 hull(outline,tint)
 rot(x,2672,0,()=>{
 for(let s of [-1,1]){
 box(s*30-2,5,4,93,'#bbbdb1')
 box(s*24-6,31,12,46,'#303840');box(s*24-5,32,10,43,tint)
 for(let i=0;i<3;i++)box(s*24-4,36+i*13,8,10,'#ffffff44')
 dot(s*29,86,3,s===1?'#eb4a3d':'#6bffc4')
 }
 poly([[-27,87],[27,87],[23,104],[0,111],[-23,104]],'#244450','#c0c4b9',3)
 box(-1,88,2,21,'#81979c')
 dot(0,125,8,'#3b4045');dot(0,125,5,'#99836a')
 if(k===1){box(-15,6,30,17,'#223034');box(-12,7,24,13,'#8d6f49')}
 })
 dockNodes.push([x,2700],[x,2770],[x,2803])
}
function paintYacht(){
 for(let x of [7110,7360])pier(x-34,2538,68,197)
 // Teak swim platform at stern (7024..7052) with chrome swim ladder
 box(7022,2724,34,128,'#06101ca8');box(7025,2728,30,120,'#212b36');box(7028,2731,26,114,'#8c6440')
 for(let y=2734;y<2842;y+=4)box(7028,y,26,1,'#1e1612aa')
 for(let s of [-1,1]){box(7020,2788+s*22-3,12,1.5,'#c7d4dc');box(7020,2788+s*22+3,12,1.5,'#c7d4dc');box(7023,2788+s*22-3,1.5,7.5,'#dfe8ee')}
 // Sculpted luxury express cruiser hull
 let hullCtrl=[[7044,2718],[7075,2706],[7250,2705],[7365,2711],[7450,2732],[7504,2762],[7524,2788],[7504,2814],[7450,2844],[7365,2865],[7250,2871],[7075,2870],[7044,2858]]
 hull(smoothCurvePts(hullCtrl,4),'#e4e8e3',4)
 // Port hull fenders & mooring lines tied to twin piers
 for(let fx of [7092,7132,7342,7382])yachtFender(fx,2703)
 cleatLine(7082,2710,7082,2732);cleatLine(7138,2710,7138,2732)
 cleatLine(7332,2710,7332,2732);cleatLine(7388,2710,7388,2732)
 for(let s of [-1,1]){
  let y=2788+s*76
  for(let x of [7088,7225,7366]){box(x,y-3,24,6,'#1a2531');box(x+2,y-2,20,4,'#6d8796')}
  for(let u=0;u<3;u++)dot(7424+u*22,2788+s*(52-u*11),2.5,'#cbd6dc')
 }
 // Aft cockpit curved transom lounges & teak dining table
 for(let y of [2735,2812]){
  furnitureRect(7052,y,24,29);box(7052,y,24,29,'#18222d');box(7054,y+2,20,25,'#dfd6c1')
  box(7056,y+3,6,23,'#c5b798');box(7064,y+5,8,19,'#ebe4d3')
 }
 box(7084,2775,20,26,'#201712');box(7086,2777,16,22,'#825736');box(7088,2779,12,18,'#9d6d47')
 for(let y of [2782,2792])dot(7094,y,2,'#dfe6ea')
 // Raised sculpted flybridge & wheelhouse superstructure
 wall(7160,2756,142,64)
 let house=[[7152,2752],[7282,2750],[7312,2762],[7324,2788],[7312,2814],[7282,2826],[7152,2824]]
 poly(house.map(([x,y])=>[x+4,y+5]),'#060d1488')
 poly(house,'#cfd5d6','#f0f2eb',3);poly(house,null,'#4b5965',1)
 // Curved tinted wraparound windshield + mullions
 poly([[7276,2755],[7296,2759],[7314,2774],[7314,2802],[7296,2817],[7276,2821],[7285,2788]],'#132836','#5a7886',2)
 poly([[7286,2764],[7305,2775],[7305,2801],[7286,2812],[7292,2788]],'#274b5e')
 for(let y of [2773,2788,2803])box(7283,y-1,26,2,'#8ea3ad')
 // Flybridge helm station (compass, glowing chartplotter, mahogany wheel & twin chrome throttles)
 box(7245,2774,24,28,'#202a34');box(7247,2776,20,24,'#495661')
 box(7250,2779,10,9,'#102634');box(7251,2780,8,7,'#47a4bd')
 dot(7255,2795,5,'#1d1510');dot(7255,2795,3.5,'#8d603b')
 box(7262,2791,4,8,'#9ea9b0');dot(7264,2792,1.5,'#d44a3a');dot(7264,2797,1.5,'#d44a3a')
 // Aft flybridge teak U-settee + side glazing strips
 for(let s of [-1,1])for(let u=7164;u<7254;u+=24){box(u,2785+s*27,20,6,'#182d3b');box(u+2,2786+s*27,16,2,'#7aa4b5')}
 box(7168,2768,52,40,'#8d9799');box(7171,2770,46,36,'#dfe5df')
 box(7174,2774,16,28,'#6a7478');box(7194,2776,18,24,'#7b5638')
 // Radar arch, twin satcom domes & rotating open-array scanner
 box(7226,2753,12,70,'#b8c2c6');box(7229,2754,6,68,'#e7ecea')
 for(let y of [2766,2810]){dot(7232,y,8,'#5d6b75');dot(7231,y-1,6.5,'#f1f4f1')}
 dot(7232,2788,7,'#424f59');dot(7232,2788,5,'#d0d8dd')
 rot(7232,2788,.34,()=>{box(-3,-28,6,56,'#5b6c75');box(-2,-27,4,54,'#f4f5ee')})
 // Smoked foredeck skylight hatches + triple bow sunbed loungers
 box(7342,2770,32,36,'#1e2730');box(7345,2773,26,30,'#172d3b');box(7347,2775,8,26,'#3d687b')
 for(let i=0;i<3;i++){
  let y=2761+i*19
  box(7390,y,42,17,'#1a252e');box(7391,y+1,40,15,'#ece4d2');box(7393,y+2,9,13,'#cfc3ab');box(7404,y+2,2,13,'#b6aa92')
 }
 furnitureRect(7390,2761,42,56)
 // Stainless bow anchor windlass, chain & bow roller
 box(7456,2782,16,12,'#1e262e');box(7458,2784,12,8,'#7c8a94');for(let x=7472;x<7506;x+=4)box(x,2787,3,2,'#9ba6ad')
 dot(7486,2788,9,'#232c36');dot(7485,2787,6,'#8d989d');dot(7485,2787,3,'#e2e7e2')
 box(7504,2785,18,6,'#b7c2c8');box(7512,2786,8,4,'#4d5962')
 for(let x of [7110,7360])for(let y of [2730,2788,2846])dockNodes.push([x,y])
 dockNodes.push([7228,2730],[7228,2846],[7468,2788],[7445,2830],[7445,2745],[7380,2830],[7380,2745])
 lightBuoy(7066,2712,'#ff5e46');lightBuoy(7066,2864,'#54fcca');lightBuoy(7514,2788,'#ffdd91')
 lamp(7242,2786,'#ffe1ab',209)
}
function paintCoast(){
 let g=ctx.createLinearGradient(0,2400,0,3220)
 g.addColorStop(0,'#214552');g.addColorStop(.5,'#103344');g.addColorStop(1,'#081c2c')
 poly(sea,g)
 ctx.save();ctx.clip()
 for(let j=0;j<31000;j++){
 let x=rnd(X)-OX,y=2400+rnd(860)
 box(x,y,4+rnd(32),1+rnd(2),j%2?'#79c9cb20':'#0008164a')
 }
 ctx.restore()
 ctx.beginPath();shore.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle='#141e28';ctx.lineWidth=15;ctx.stroke()
 for(let i=1;i<shore.length;i++){
 let [x,y]=shore[i-1],[u,v]=shore[i],l=Math.hypot(u-x,v-y)
 if(x===8200&&u===8408)continue
 rot(x,y,Math.atan2(v-y,u-x),()=>{
 box(0,-10,l,16,'#242c34');box(0,-10,l,9,'#939088');box(0,0,l,3,'#111d29')
 for(let j=0;j<l;j+=28){box(j,-10,1,9,'#403d38');box(j,6,rnd(23),1,'#bde4cf77')}
 for(let j=44;j<l-12;j+=109){
 dot(j,3,9,'#101824');dot(j,4,5,'#39424a');dot(j,3,4,'#0c1922')
 box(j-5,-9,11,6,'#e3b265')
 }
 })
 }
 for(let [x,y,h] of [[312,2554,198],[1200,2530,165],[2650,2520,250],[4170,2550,184],[5550,2580,182],[7670,2550,316],[9560,2400,238],[10140,2530,176],[11222,2550,271]]){
 pier(x-38,y-12,76,h)
 lightBuoy(x-31,y+h-21,'#ffbc76')
 }
 for(let [x,col,i] of [[6640,'#df7650',0],[6790,'#5f9db5',1],[6940,'#dad6c9',2]])launch(x,col,i)
 paintYacht()
 for(let x of [6560,6850,7030,7280,7470,7590]){
 lightBuoy(x,2542,'#ffc377')
 }
 for(let [x,y] of [[6558,2496],[7010,2500],[7548,2495]]){
 
 furnitureRect(x,y,33,32);cargoCrate(x,y,33,32);searchable(x,y,33,32,'Box')
 }
}
citySteps.push(()=>paintCoast())
const broker={x:4800,y:3058,w:130,h:38,type:'broker'}
const brokerSprites=new Map()
function brokerSheet(key,w,h,paint){
 let hit=brokerSprites.get(key)
 if(hit)return hit
 let S=pixSheet(w,h);paint(S)
 let out=S.canvas(false,0);brokerSprites.set(key,out);return out
}
function brokerTorsoSprite(){
 return brokerSheet('torso',18,28,S=>{
  // Tailored charcoal suit jacket over dress shirt, crimson silk tie & brass tie bar
  let rows=[]
  for(let y=2;y<=25;y++){
   let d=Math.abs(y-13.5),x0=d>9?3:d>6?2:1,x1=d>10?13:d>7?14:15
   rows.push([y,x0,x1])
  }
  S.part(rows,'#28303a',{light:.26,dark:-.34,line:-.8})
  S.rect(11,9,5,10,'#d7d3c6');S.rect(10,8,2,12,'#191e24')
  S.rect(12,12,4,4,'#7a2b30');S.rect(13,13,2,2,'#d6ac56')
  S.rect(7,4,3,4,'#1c222a');S.rect(7,20,3,4,'#1c222a')
  S.rect(12,19,2,3,'#d7ceba');S.rect(12,6,2,4,'#1d242c')
 })
}
function brokerHeadSprite(){
 return brokerSheet('head',18,16,S=>{
  // Realistic top-down head matching heroHeadSprite proportions: salt-and-pepper slicked hair, spectacles & ears
  let rows=[[2,5,11],[3,3,13],[4,2,14]]
  for(let y=5;y<=10;y++)rows.push([y,2,15])
  rows.push([11,2,14],[12,3,13],[13,5,11])
  S.part(rows,'#2d2725',{light:.24,dark:-.34,line:-.82})
  S.rect(11,4,4,8,'#c68f68');S.rect(12,5,3,6,'#d8a480')
  S.rect(14,7,2,2,'#d8a480');S.set(15,7,'#b57b56')
  S.rect(7,1,3,2,'#c68f68');S.rect(7,13,3,2,'#c68f68')
  S.rect(13,5,1,2,'#212930');S.rect(13,9,1,2,'#212930');S.set(13,7,'#c49d4c')
  S.rect(4,4,4,1,'#6b655f');S.rect(4,11,4,1,'#6b655f');S.rect(6,7,4,2,'#1e1a18')
 })
}
function brokerHandSprite(){
 return brokerSheet('hand',9,9,S=>{
  let rows=[[2,2,6],[3,1,7],[4,1,7],[5,1,7],[6,2,6]]
  S.part(rows,'#c68f68',{light:.26,dark:-.32,line:-.8})
  S.set(3,3,'#e0b290')
 })
}
function drawBroker(t){
 let x=4800,y=3080,base=-pi/2
 let aim=Math.atan2(p.y-y,p.x-x),look=base+clamp(angDiff(aim,base),-.85,.85)
 let breath=Math.sin(t*1.8)*.35,ink='#0c1014'
 let near=dist(p,broker)<105&&p.y<3044
 let reach=near?Math.min(1,(105-dist(p,broker))/35)*2.6:0
 rot(x,y+breath*.5,base,()=>{
  oval(-2,3,13,12,'#01091388',0)
  for(let s of [-1,1]){
   let sx=0,sy=s*10.4,hx=s>0?13+reach:12.5,hy=s*6.8+(s>0?Math.sin(t*1.6)*.6:0)
   let ex=sx+4.5,ey=sy+s*1.2
   stroke(sx,sy,ex,ey,5.5,ink);stroke(ex,ey,hx,hy,4.6,ink)
   stroke(sx,sy,ex,ey,4.1,'#28303a');stroke(ex,ey,hx,hy,3.4,'#222932')
   box(hx-2,hy-1.8,2,3.6,'#dcd8cc')
   let sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false
   c.drawImage(brokerHandSprite(),Math.round(hx-4.5),Math.round(hy-4.5))
   c.imageSmoothingEnabled=sm
  }
  let sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false
  c.drawImage(brokerTorsoSprite(),-9,-14)
  c.imageSmoothingEnabled=sm
 })
 rot(x,y+breath*.3,look,()=>{
  c.translate(1,0)
  let sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false
  c.drawImage(brokerHeadSprite(),-9,-8)
  c.imageSmoothingEnabled=sm
 })
}
function exchangeYacht(){
 for(let [x,y] of [[4560,2590],[5330,2588]]){
  pier(x-48,y,96,2854-y);lightBuoy(x-42,y+25,'#6ae7dd');lightBuoy(x+42,2781,'#ffd785')
 }
 // Aft swim platform & twin chrome boarding ladders
 box(4080,2850,48,274,'#030d17aa');box(4084,2854,44,266,'#1f2832');box(4088,2858,40,258,'#8c6440')
 for(let y=2862;y<3112;y+=4)box(4088,y,40,1,'#201712aa')
 for(let y of [2895,3075]){box(4074,y-7,16,2,'#cbd6de');box(4074,y+7,16,2,'#cbd6de');box(4076,y-7,2,16,'#e4ecef')}
 // Sleek curved superyacht hull contour with flared bow & transom steps
 let hullCtrl=[[4122,2822],[4185,2780],[5090,2779],[5360,2812],[5530,2878],[5645,2955],[5668,2985],[5645,3015],[5530,3092],[5360,3158],[5090,3191],[4185,3190],[4122,3148]]
 hull(smoothCurvePts(hullCtrl,6),'#e5e4da',7)
 // Dock fenders & mooring hawsers at both piers
 for(let fx of [4495,4535,4585,4625,5265,5305,5355,5395])yachtFender(fx,2776)
 for(let cx of [4515,4605,5285,5375])cleatLine(cx,2785,cx,2808)
 // Recessed teak cockpit transom stairs (port & starboard aft corners)
 for(let sy of [2845,3105])for(let k=0;k<4;k++){box(4120+k*7,sy,6,22,'#211712');box(4121+k*7,sy+1,4,20,k%2?'#9b724b':'#ad835a')}
 // Foredeck bow windlass, anchor locker, chain feed & stainless bow pulpit
 box(5525,2955,24,60,'#172028');box(5527,2957,20,56,'#35424d')
 for(let y of [2968,3002]){dot(5556,y,9,'#1a222b');dot(5555,y-1,6,'#92a0a8');dot(5555,y-1,3,'#e2e8ec')}
 for(let x=5566;x<5648;x+=5){box(x,2967,3,2,'#9ba6ad');box(x,3001,3,2,'#9ba6ad')}
 box(5640,2978,24,14,'#9aa7b0');box(5648,2981,16,8,'#424d57')
 // Foredeck sunken spa jacuzzi & sunpad loungers (well east of x=5330 gangway walk)
 furnitureRect(5396,2932,96,106)
 box(5393,2929,102,112,'#07101999');box(5396,2932,96,106,'#d8d2c3');box(5402,2938,84,94,'#9c724b')
 box(5408,2944,72,82,'#142a35');box(5411,2947,66,76,'#1f6475');box(5415,2951,58,68,'#2c8698')
 for(let [rx,ry] of [[5425,2966],[5460,2996],[5436,3008]])dot(rx,ry,5,'#87dbe633')
 for(let y of [2956,2985,3014])dot(5476,y,5,'#e9e3d5')
 // Twin smoked-glass deck skylights on forward promenade
 for(let sy of [2858,3078]){
  box(5388,sy,68,32,'#162029');box(5391,sy+3,62,26,'#173242');box(5394,sy+6,22,20,'#3b697c55');box(5426,sy+6,22,20,'#3b697c55')
 }
 // Aft cockpit recessed corner settees & varnished cocktail tables (leaving x=4220..4270 door walk clear)
 for(let [ly,th] of [[2842,56],[3068,56]]){
  furnitureRect(4156,ly,54,th);box(4156,ly,54,th,'#1a222b');box(4158,ly+2,50,th-4,'#ded7c4')
  box(4162,ly+6,38,th-12,'#c4b79b');box(4194,ly+14,14,th-28,'#785032')
 }
 // Hull portholes & exterior deck floodlights
 for(let y of [2790,3172])for(let x=4200;x<5160;x+=36){box(x,y,20,6,'#1b2632');box(x+1,y+1,18,4,'#4f7d8f');box(x+2,y+1,14,1.5,'#bdeaf0')}
 for(let x of [4175,5370])for(let y of [2865,3085]){
  lifering(x,y);lightBuoy(x,y+28,'#ffb368')
 }
 // Interior main salon: rich dark walnut cabin planking + tight companionway corridors, stateroom & galley
 const b={x:4270,y:2840,w:962,h:284,name:'Night Exchange',kind:7}
 blocks.push(b);area(b.x,b.y,b.w,b.h,'#42312a',24)
 for(let y=2844;y<3122;y+=5)box(4270,y,962,1,'#1e161455')
 for(let y of [2847,3113])box(4280,y,942,1.5,'#b88c5255')
 // Center Night Exchange concourse carpet + tight wing corridor runner strips along y=2948..2996
 area(4644,2858,312,188,'#213842',18)
 for(let y of [2862,3040])box(4648,y,304,2,'#c5965b')
 for(let [rx,rw] of [[4278,198],[5046,182]]){
  box(rx,2952,rw,40,'#1f333d');box(rx+2,2955,rw-4,1.5,'#b88c52aa');box(rx+2,2988,rw-4,1.5,'#b88c52aa')
 }
 wall(4270,3116,962,18)
 partition(4270,2840,962,false,290,true);doors.at(-1).noBarricade=true
 for(let x of [4270,5232,4480,5040]){partition(x,2840,284,true,132,x===4270||x===5232);doors.at(-1).noBarricade=true}
 // Interior bulkhead helper drawing crisp mahogany/brass ship walls with narrow cabin doorways
 function shipWall(x,y,w,h){wall(x,y,w,h);box(x,y,w,h,'#181210');box(x+1,y+1,w-2,h-2,'#59382a');box(x+2,y+2,w-4,1,'#b88c5255')}
 function fit(x,y,w,h,color){furnitureRect(x,y,w,h);counter(x,y,w,h,color)}

 // === WEST WING (x=4276..4476): Tight central corridor (y=2922..3022), Sleeping Cabin (N) & Study/Crew Berth (S) ===
 shipWall(4276,2914,118,8);shipWall(4444,2914,34,8)
 shipWall(4276,3022,118,8);shipWall(4444,3022,34,8)
 // Door sill thresholds for West cabins (doorways at x=4394..4444)
 box(4394,2916,50,4,'#8f6b43');box(4394,3024,50,4,'#8f6b43')
 // Sleeping Cabin (North-West, y=2848..2913): standard map bed, woven rug, nightstand & wardrobe lockers
 pixPanel(4370,2858,92,48,'#3a2e34',{shadow:false,mat:'fabric',seed:4370})
 furnishing(4282,2850,78,56,'bed','E')
 {let nx=4366,ny=2850;pixPanel(nx,ny,24,24,'#5d4433',{shadow:true,mat:'wood',seed:nx+ny});furnitureRect(nx,ny,24,24);searchable(nx,ny,24,24,'Nightstand','#5d4433');dot(nx+12,ny+12,4,'#211912');dot(nx+12,ny+12,2.5,'#ffcf78')}
 drawLockerRow(4400,2850,3,22,24,'#5d6870','S');furnitureRect(4400,2850,66,24);searchable(4400,2850,66,24,'Wardrobe','#5d6870')
 lamp(4355,2884,'#ffbe7a',135)
 // South-West Study & Crew Single Cot (y=3032..3114)
 {let dx=4282,dy=3032;pixPanel(dx,dy,62,24,'#6a5240',{shadow:true,mat:'wood',seed:dx+dy});stampProp(monitorSprite(true,false),dx+22,dy+8);stampProp(keyboardSprite(18),dx+24,dy+18);furnitureRect(dx,dy,62,24);searchable(dx,dy,62,24,'Desk','#6a5240');stampProp(chairSprite('#343c44','office'),dx+24,dy+32,0)}
 furnishing(4282,3080,74,32,'cot','E')
 drawSafeProp(4386,3076,38,34);furnitureRect(4386,3076,38,34);searchable(4386,3076,38,34,'Cabin safe','#3d4246')
 drawFilingCabinet(4448,3038,'W','#5d6870');furnitureRect(4448,3038,26,58);searchable(4448,3038,26,58,'Filing cabinet','#5d6870')
 lamp(4390,3055,'#f4b572',125)

 // === EAST WING (x=5044..5226): Tight central corridor (y=2922..3022), Yacht Galley (N) & Dinette (S) ===
 shipWall(5044,2914,54,8);shipWall(5152,2914,76,8)
 shipWall(5044,3022,54,8);shipWall(5152,3022,76,8)
 box(5098,2916,54,4,'#8f6b43');box(5098,3024,54,4,'#8f6b43')
 // Yacht Kitchen / Galley (North-East, y=2848..2913): kitchen tile, lootable counter w/ sink & stove, standard fridge
 area(5046,2848,178,66,'#444d4f',15)
 {let kx=5050,ky=2850;pixPanel(kx,ky,98,24,'#7f8786',{shadow:true,mat:'enamel',seed:kx+ky});furnitureRect(kx,ky,98,24);searchable(kx,ky,98,24,'Cupboard','#7f8786')
  box(kx+10,ky+4,32,16,'#262e35');box(kx+12,ky+6,13,12,'#172934');box(kx+27,ky+6,13,12,'#172934');box(kx+24,ky+2,4,5,'#d2dce2')
  box(kx+52,ky+3,38,18,'#181d22');for(let bx of [kx+62,kx+80]){dot(bx,ky+12,5,'#2f363d');dot(bx,ky+12,3.5,'#14181d');dot(bx,ky+12,1.8,'#57b2d6')}}
 {let fx=5162,fy=2850;drawOriented(fx,fy,32,26,'S',(ox,oy)=>drawFridge(ox,oy,32,26,'#c2c8c2'));furnitureRect(fx,fy,32,26);searchable(fx,fy,32,26,'Fridge','#c2c8c2')}
 lamp(5134,2884,'#ffe6ba',140)
 // South-East Galley Dinette & Pantry Nook (y=3032..3114)
 furnishing(5144,3034,64,18,'seat','S')
 {let tx=5146,ty=3058;pixPanel(tx,ty,60,26,'#6a4d3b',{shadow:true,mat:'wood',seed:tx+ty});furnitureRect(tx,ty,60,26)
  for(let mx of [tx+16,tx+42]){dot(mx,ty+13,3,'#e4decb');dot(mx,ty+13,1.5,'#422a1c')}}
 furnishing(5144,3090,64,18,'seat','N')
 {let px=5050,py=3038;pixPanel(px,py,24,42,'#614a37',{shadow:true,mat:'wood',seed:px+py});furnitureRect(px,py,24,42);searchable(px,py,24,42,'Cupboard','#614a37')}
 cargoCrate(5050,3086,28,26,'#6e5840');furnitureRect(5050,3086,28,26);searchable(5050,3086,28,26,'Box','#6e5840')
 lamp(5140,3058,'#ffbd82',130)

 // === CENTRAL EXCHANGE LOBBY (x=4480..5040): Searchable crates, waiting bench & armored steel teller cage ===
 for(let x of [4510,4948]){furnitureRect(x,3052,44,38);cargoCrate(x,3052,44,38,'#6e5840');searchable(x,3052,44,38,'Box','#6e5840')}
 furnishing(4720,2852,160,24,'seat','S')
 for(let sx of [4645,4955]){furnitureRect(sx-9,3009,18,18);plant(sx,3018)}
 // Brass velvet-rope stanchions guiding customers to the Night Exchange window
 for(let sx of [4744,4856])for(let sy of [2958,2992]){dot(sx,sy,4,'#1b2126');dot(sx,sy,2.5,'#cfa550')}
 for(let sx of [4744,4856]){box(sx-1,2958,2,34,'#7a262c')}
 // Fortified Bank-Style Steel Teller Cage (x=4690..4914, y=3034..3118) with tiny bulletproof window (x=4773..4827)
 wall(4690,3035,16,86);wall(4898,3035,16,86)
 wall(4706,3038,54,22);wall(4840,3038,58,22)
 furnitureRect(4760,3038,80,22)
 pixPanel(4690,2864,16,47,'#5c4635',{shadow:true,mat:'wood',seed:4690});furnitureRect(4690,2864,16,47)
 pixPanel(4900,2864,16,47,'#5c4635',{shadow:true,mat:'wood',seed:4900});furnitureRect(4900,2864,16,47)
 // Floor inside armored steel booth + heavy dark steel safe & interior side desks
 box(4706,3056,192,60,'#20262e');for(let x=4706;x<4898;x+=16)box(x,3056,1,60,'#12171d')
 box(4722,3079,32,24,'#181e24');box(4724,3081,28,20,'#463830');box(4729,3084,16,8,'#adbc9f')
 box(4850,3079,32,24,'#181e24');box(4852,3081,28,20,'#37424c');dot(4866,3088,4,'#1e522d');dot(4866,3088,2,'#5bb86d')
 box(4846,3104,44,12,'#192026');box(4849,3106,38,8,'#4f5a64');dot(4880,3110,2,'#d4af52')
 // Executive leather banker's chair behind teller (baked under live drawBroker sprite)
 oval(4800,3086,15,12,'#0b1520',0,ctx);box(4787,3076,26,20,'#1b1414');box(4789,3078,22,16,'#522424');box(4791,3088,18,5,'#351516')
 // Heavy riveted metal box front housing + centered tiny glass teller window + recessed deal tray
 box(4690,3034,224,28,'#13181e');box(4692,3036,220,24,'#2f3943');box(4694,3038,216,3,'#5a6875')
 for(let bx=4700;bx<=4904;bx+=18){dot(bx,3041,1.3,'#798896');dot(bx,3055,1.3,'#1a2128')}
 // Security louver vents & keypad on left/right solid metal wings
 for(let kx of [4714,4858])for(let j=0;j<4;j++)box(kx+j*6,3044,3,10,'#192128')
 box(4840,3044,12,10,'#171e24');dot(4843,3047,1.2,'#4fe688');dot(4848,3047,1.2,'#d99c43')
 // Tiny armored glass teller window centered at x=4773..4827 (54px wide)
 box(4771,3038,58,18,'#11171d');box(4773,3040,54,14,'#234652');box(4775,3042,50,8,'#68a3b0');box(4777,3043,46,2,'#c7eff5')
 // Brass voice-speaker transducer grille & recessed steel cash/item deal tray in front
 dot(4822,3047,3.5,'#262015');dot(4822,3047,2.2,'#cfa650')
 box(4785,3031,30,8,'#1a222a');box(4787,3033,26,5,'#8d9aa4');box(4789,3034,22,3,'#151c22')
 // Brushed brass Night Exchange nameplate over the steel box front
 box(4736,3013,128,18,'#121922cc');label('NIGHT EXCHANGE',4800,3026,14,'#efc57e','center')
 {let w=textSprite('NIGHT EXCHANGE',14,'#efc57e').w;pixIcon(ctx,'coin',4800-w/2-18,3016,'#efc57e',2);pixIcon(ctx,'coin',4800+w/2+4,3016,'#efc57e',2)}
 lamp(4732,3068,'#f3aa60',138);lamp(4868,3068,'#ffbd68',144);lamp(4800,3070,'#ffe3a8',110);lamp(4560,2830,'#76d5d1',140)
 for(let x of [4220,4380,4560,4800,5150,5330])dockNodes.push([x,2972],[x,2811])
 dockNodes.push([4800,3010],[4560,2890],[5330,2860])
}
citySteps.push(()=>exchangeYacht())

// Worn loading bays, mooring ropes and white stripes at the gangway thresholds.
function lifering(x,y){
 dot(x+2,y+3,12,'#161c2399')
 for(let j=0;j<16;j++)rot(x,y,j*pi/8,()=>box(6,-2,5,5,j%4?'#c84e32':'#eee4c2'))
}
function freight(x,y,tone){
 rect(x,y,139,50)
 box(x+3,y+4,143,54,'#09111a96');box(x,y,139,50,'#192127');box(x+2,y+2,135,46,tone)
 for(let i=7;i<134;i+=7){
 box(x+i,y+5,4,40,'#0d172444');box(x+i,y+5,1,40,'#ffffff38')
 }
 for(let u of [2,129])for(let v of [2,42])box(x+u,y+v,8,6,'#2b2d2d')
 box(x+12,y+13,11,23,'#dbd7bb');box(x+13,y+14,8,8,'#b2462f');box(x+14,y+24,6,10,'#282c30')
}
citySteps.push(()=>{
for(let [x,y,col] of [[6680,2380,'#8b4938'],[6880,2394,'#486979'],[7140,2430,'#a27e47'],[7395,2454,'#576e65'],[480,2450,'#8b4938'],[1430,2441,'#426976'],[3170,2475,'#794436'],[4520,2498,'#456674'],[5600,2470,'#944632'],[6010,2550,'#4d757e'],[8920,2399,'#714936'],[9910,2390,'#937044'],[10610,2510,'#486977']])freight(x,y,col)
for(let i=0;i<6;i++){
 let x=[6640,6790,6940,7110,7360,7670][i]
 for(let j of [-1,1]){
 box(x+38*j,2498,3,35,'#d9c48888')
 for(let k=0;k<6;k++)rot(x+j*27,2506+k*5,.6,()=>box(-4,0,8,2,'#d5ad65a8'))
 }
 label('0'+(i+1),x,2528,23,'#f0e6c090','center','Impact')
 if(i===1||i===3||i===5)lifering(x+57,2515)
}
for(let [x,y] of [[6640,2672],[6790,2672],[6940,2672],[7110,2706],[7360,2710]]){
 for(let side of [-1,1]){
 let a=x+side*25,b=x+side*(y<2700?34:44)
 ctx.beginPath();ctx.moveTo(a,y-53);ctx.lineTo(b,y+17);ctx.lineWidth=3;ctx.strokeStyle='#2c2820';ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#ddc794';ctx.stroke()
 dot(a,y-53,4,'#948468');dot(b,y+17,3,'#a9997d')
 }
}
lifering(7090,2843)
lifering(6940,2741)
for(let x of [6640,6790,6940]){
 dot(x,2793,4,'#ecce91');lamp(x,2793,'#f7c483',80)
 for(let u of [x-30,x+30]){box(u-3,2677,6,14,'#17272c');box(u-2,2678,4,9,'#768080')}
}
for(let j=0;j<6;j++)box(6766+j*8,2695,6,28,j%2?'#a7b2b2':'#405974')
for(let j=0;j<2;j++){box(6620+j*24,2686,16,16,'#463e31');box(6622+j*24,2688,12,12,'#bc853e')}
joinWalls()
})

ctx=c
