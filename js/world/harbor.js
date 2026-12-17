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

function hull(points,tone){
 decks.push(points)
 poly(points.map(([x,y])=>[x+4,y+9]),'#040f19bb','#060e18a6',10)
 poly(points,'#53443c','#141a24',10);poly(points,null,tone,7)
 ctx.save();ctx.clip()
 let xs=points.map(q=>q[0]),ys=points.map(q=>q[1])
 for(let y=Math.min(...ys)+5;y<Math.max(...ys);y+=6){
 box(Math.min(...xs),y,Math.max(...xs)-Math.min(...xs),4,y%4?'#997656':'#a68361')
 box(Math.min(...xs),y,Math.max(...xs)-Math.min(...xs),1,'#cfad87aa')
 }
 ctx.restore()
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
 let outline=[[7040,2720],[7060,2706],[7344,2706],[7430,2723],[7480,2748],[7520,2788],[7480,2828],[7430,2853],[7344,2870],[7060,2870],[7040,2856]]
 hull(outline,'#d6dcd6')
 for(let s of [-1,1]){
 let y=2788+s*74
 for(let u=7070;u<=7340;u+=15)dot(u,y,2,'#e3e8df')
 for(let x of [7090,7240,7376]){box(x,y-4,24,8,'#202c39');box(x+2,y-3,20,5,'#7d8e93')}
 for(let u=0;u<4;u++)dot(7420+u*20,2788+s*(57-u*10),3,'#e5d8b9')
 }
 // Raised wheelhouse and side passages
 wall(7160,2756,142,64)
 box(7155,2752,153,72,'#252d38')
 poly([[7157,2753],[7289,2753],[7314,2768],[7314,2808],[7289,2823],[7157,2823]],'#bdc6c6','#e8eadc',3)
 poly([[7276,2759],[7292,2759],[7308,2772],[7308,2804],[7292,2817],[7276,2817],[7284,2788]],'#183241','#6a8995',2)
 for(let i=0;i<3;i++)box(7284,2772+i*15,23,2,'#84989f')
 for(let s of [-1,1])for(let u=7166;u<7260;u+=25)box(u,2784+s*25,22,7,'#2a3d50')
 box(7172,2771,48,34,'#879293');box(7175,2773,42,28,'#263e4f')
 for(let i=0;i<5;i++)box(7178,2775+5*i,36,2,'#486473')
 dot(7245,2788,17,'#6e8089');dot(7243,2786,14,'#e0e5df')
 rot(7243,2786,.34,()=>{box(-4,-26,9,53,'#657680');box(-5,-27,8,52,'#f1ecda')})
 for(let y of [2749,2804]){
 furnitureRect(7052,y,20,25);box(7052,y,20,25,'#203244');box(7053,y+1,17,22,'#f2e4c9');box(7055,y+2,4,20,'#b7a887')
 }
 for(let i=0;i<3;i++){
 let y=2761+i*19
 box(7396,y,35,18,'#162833');box(7397,y+1,33,16,'#e0d8c4');box(7401,y+2,7,14,'#a6abb0')
 }
 furnitureRect(7396,2761,35,56)
 dot(7481,2788,12,'#242d37');dot(7480,2787,8,'#8a9395');dot(7479,2786,5,'#d9ded4')
 for(let x of [7110,7360])for(let y of [2730,2788,2846])dockNodes.push([x,y])
 dockNodes.push([7228,2730],[7228,2846],[7468,2788],[7445,2830],[7445,2745],[7380,2830],[7380,2745])
 lightBuoy(7070,2711,'#ff5e46');lightBuoy(7070,2865,'#54fcca');lightBuoy(7508,2788,'#ffdd91')
 lamp(7242,2786,'#ffe1ab',209)
}
function paintCoast(){
 let g=ctx.createLinearGradient(0,2400,0,3220)
 g.addColorStop(0,'#214552');g.addColorStop(.5,'#103344');g.addColorStop(1,'#081c2c')
 poly(sea,g,'#141e28',15)
 ctx.save();ctx.clip()
 for(let j=0;j<31000;j++){
 let x=rnd(X)-OX,y=2400+rnd(860)
 box(x,y,4+rnd(32),1+rnd(2),j%2?'#79c9cb20':'#0008164a')
 }
 ctx.restore()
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
function exchangeYacht(){
 for(let [x,y] of [[4560,2590],[5330,2588]]){
 pier(x-48,y,96,2854-y);lightBuoy(x-42,y+25,'#6ae7dd');lightBuoy(x+42,2781,'#ffd785')
 }
 hull([[4120,2840],[4180,2780],[5100,2780],[5370,2816],[5550,2890],[5650,2990],[5540,3080],[5350,3150],[5100,3190],[4180,3190],[4120,3130]],'#e2dbc5')
 for(let y of [2794,3172])for(let x=4200;x<5150;x+=36){box(x,y,19,5,'#324559');box(x,y,19,1,'#c0f6ee')}
 for(let x of [4180,5380])for(let y of [2870,3070]){
 lifering(x,y);lightBuoy(x,y+28,'#ffb368')
 }
 const b={x:4270,y:2840,w:962,h:284,name:'Night Exchange',kind:7}
 blocks.push(b);area(b.x,b.y,b.w,b.h,'#54413a',24)
 for(let y=2844;y<3122;y+=6)box(4270,y,962,1,'#231b2044')
 area(4650,2860,300,186,'#263e48',18)
 for(let y of [2864,3038])box(4655,y,290,2,'#bf925c')
 wall(4270,3116,962,18)
 partition(4270,2840,962,false,290,true)
 for(let x of [4270,5232,4480,5040])partition(x,2840,284,true,132,x===4270||x===5232)
 function fit(x,y,w,h,color){furnitureRect(x,y,w,h);counter(x,y,w,h,color)}
 for(let x of [4300,5070]){
 for(let n=0;n<4;n++){fit(x+n*36,2858,34,39,'#233a4c');box(x+n*36+3,2861,28,8,'#496475')}
 fit(x+16,3036,106,52,'#764635');box(x+25,3042,88,39,'#a07952')
 for(let s of [-1,1]){dot(x+68+s*26,3062,10,'#cec5ab');dot(x+68+s*26,3062,7,'#776551')}
 lamp(x+74,2910,'#ffbe86',154)
 }
 for(let x of [4510,4948]){fit(x,3052,62,42,'#514944');cargoCrate(x,3052,62,42);searchable(x,3052,62,42,'Box')}
 for(let x of [4690,4900]){
 wall(x,3035,14,86);fit(x,2864,16,47,'#543632')
 }
 fit(4704,3044,196,24,'#293e4d')
 for(let x=4708;x<4900;x+=16){box(x,3048,9,10,'#11212f');dot(x+4,3052,1,'#ede5bc')}
 for(let u of [4704,4830]){box(u,3040,70,14,'#192734');box(u,3041,70,8,'#75a1aa');box(u,3043,70,2,'#b1d6db');for(let j=0;j<70;j+=16)box(u+j,3039,4,16,'#283646')}
 box(4715,3044,169,3,'#e0aa53')
 for(let x of [4730,4860]){counter(x,3079,29,22,'#483931');box(x+6,3082,17,6,'#abbc9f')}
 oval(4800,3085,20,13,'#0b1520',0,ctx);box(4787,3070,26,28,'#77452c')
 for(let s of [-1,1]){box(4795+s*14,3064,10,21,'#49332f');dot(4800+s*14,3066,5,'#be8660')}
 dot(4800,3080,10,'#cc956a');box(4791,3078,18,10,'#29232a');box(4790,3075,20,6,'#3c484a');box(4793,3074,14,1,'#ffdc99')
 label('NIGHT EXCHANGE',4800,3027,15,'#efc57e','center');{let w=textSprite('NIGHT EXCHANGE',15,'#efc57e').w;pixIcon(ctx,'coin',4800-w/2-20,3016,'#efc57e',2);pixIcon(ctx,'coin',4800+w/2+6,3016,'#efc57e',2)}
 lamp(4732,3050,'#f3aa60',138);lamp(4868,3050,'#ffbd68',144);lamp(4560,2830,'#76d5d1',140)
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
