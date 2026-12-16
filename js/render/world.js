function world(t){
 if(p.x<510||p.y<170||p.x>10690||p.y>2220){c.fillStyle=skyline;c.fillRect(p.x-920,p.y-540,1840,1080)}
 c.drawImage(floor,-OX,-OY);tide(t);wetStreet(t);drainMotion(t);manholes()
 for(let l of lights)if(dist(l,p)<630*view()){
 if(mode!=='home'&&(inside(l.x,l.y)||inside(p.x,p.y))&&!clearSight(l))continue
 if(l.post)streetFixture(l)
 else glow(l.x,l.y,76,l.col+(Math.sin(t*3+l.x)>.78?'0a':'25'))
 }
 if(Math.abs(p.x-1807)<960&&Math.abs(p.y-725)<630)for(let q of arcScreens)rot(q.x,q.y,q.a,()=>{
 let tick=Math.floor(t*5+q.i*3)
 box(-9,-7,18,12,'#0b1127')
 for(let j=0;j<6;j++)box(-8+((j*4+tick)%14),-6+(j%2)*3,3,2,j%2?q.col:'#ffd577')
 box(-7+Math.floor((Math.sin(t*2+q.i)+1)*6),2,5,2,'#cffffa')
 glow(0,0,32,q.col+(tick%4?'4f':'25'))
 })
 if(mode!=='home'){c.save();clipView();drawBodies();drawBloodySteps();c.restore();debris()}drawStreetSets(t);openedFurniture();traffic(t);busGlass();cover()
 bankDraw(t);precinctDraw(t);drawExtraction(t)
 for(let q of stations)if(q.type!=='crate'&&mode!=='home'&&dist(p,q)<610*view()&&!q.used)faded(q,seenAlpha(q,20),()=>rot(q.x,q.y,0,()=>{
 let type=q.type||'loot',[title,col,sym]=info[type]
 
 if(type==='wall'){
 // A small steel gun locker standing with its back to the wall (the wall is always
 // above the spot). Only a rarity stripe, the lock light and a price tag show.
 col=rarity(q.i).color
 box(-19,-34,42,28,'#05090d88');box(-20,-35,40,26,'#14191c');box(-19,-34,38,24,'#4a545b');box(-19,-34,38,3,'#6d7980')
 box(-1,-31,2,20,'#20272c');for(let k=0;k<4;k++){box(-15,-29+k*3,10,1,'#262d32');box(5,-29+k*3,10,1,'#262d32')}
 box(-19,-13,38,3,'#2c3338');box(-17,-12,34,2,col)
 box(2,-22,4,5,'#1a1f23');dot(4,-20,1.1,'#ff4a3a')
 box(-10,-9,20,5,'#d6d0b6');box(-10,-9,20,1,col)
 title=guns[q.i][0]+' · $ '+q.price
 }else{





 if(type==='bench')workTable();else vending(q,t);return

 }

 }))
 for(let g of doors)if(dist(p,g)<600*view())faded(g,mode==='home'?1:fadeSeen(g,doorSeen(g)),()=>rot(g.x,g.y,g.a,()=>{c.scale((g.span||48)/48,1);barricade(g)}))
 if(mode!=='home'){c.save();clipView();drawWallBlood();c.restore()}
}
// Bodies, limbs and footprints are composited before the case layer.
// Each crate keeps its timber, bracing and wear pattern when opened.
const woodenLids=[]
function woodenCrate(q,open=0){
 let variant=Math.abs(Math.floor(q.x*17+q.y*37))%5
 let tile=woodenLids[variant]
 if(!tile){
 tile=woodenLids[variant]=document.createElement('canvas')
 tile.width=144;tile.height=116
 let g=tile.getContext('2d'),seed=9217+variant*71
 function rand(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 function rect(x,y,w,h,t){g.fillStyle=t;g.fillRect(x,y,w,h)}
 let tone=['#906445','#806c55','#9c845c','#695140','#916045'][variant]
 function plank(x,y,w,h,angle=0){
 g.save();g.translate(x,y);g.rotate(angle)
 rect(0,0,w,h,'#2b211a');rect(0,1,w,h-3,tone);rect(0,1,w,2,'#ffdeb064')
 for(let j=0;j<w*.6;j++)rect(rand()*w,2+rand()*(h-5),rand()*w*.28,.5+rand()*1.6,rand()<.5?'#371d1144':'#e9c99c36')
 rect(0,2,w,h-4,'rgba(21,17,19,'+rand()*.23+')')
 let knot=w*(.21+rand()*.49)
 g.beginPath();g.ellipse(knot,h*.52,5,2,0,0,2*pi);g.fillStyle='#391b1399';g.fill()
 rect(knot-7,h*.52,19,1,'#44281d8a')
 g.restore()
 }
 g.beginPath();g.rect(0,0,144,116);g.clip()
 rect(0,0,144,116,'#251912')
 for(let j=0;j<5;j++)plank(0,6+20*j,144,20)
 if(variant===1||variant===4){
 rect(48,28,48,40,'#c7ba8b');rect(53,33,38,4,'#483c32')
 for(let j=0;j<14;j++)rect(53+j*2.6,43,rand()*2.5,17,'#312d28')
 }
 if(variant===0||variant===3)plank(9,96,142,17,-.68)
 if(variant===2||variant===3)plank(20,5,143,17,.68)
 plank(0,0,144,14);plank(0,102,144,14)
 for(let x of [15,143])plank(x,0,116,14,pi/2)
 for(let x of variant===4?[12,118]:[21,110]){
 rect(x-2,0,17,116,'#1114139c');rect(x,0,12,116,'#343e40')
 rect(x+1,0,9,116,variant===1?'#777868':'#5e6361');rect(x+1,0,2,116,'#a7a89b')
 for(let j=0;j<29;j++)rect(x+rand()*9,rand()*116,2+rand()*3,rand()*8,'#61311c80')
 for(let y of [7,27,89,108]){rect(x+3,y-2,6,6,'#212325');rect(x+3,y-2,5,3,'#b7b09e')}
 }
 for(let x of [0,128])for(let y of [0,101]){
 rect(x,y,16,15,'#232726');rect(x,y,15,13,'#636464');rect(x,y,15,2,'#babab0')
 rect(x+5,y+5,5,5,'#292d2e');rect(x+5,y+5,4,2,'#a8a492')
 }
 for(let i=0;i<220;i++)rect(rand()*144,rand()*116,1+rand()*5,1+rand()*2,rand()<.5?'#f8ddb442':'#1a110f59')
 }
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 box(-15,-12,33,30,'#070b14a9');box(-16,-13,32,29,'#271e19');box(-15,-12,30,27,'#5c412d')
 if(open){box(-13,-10,26,23,'#1a1413');box(-12,-9,24,19,'#35281f')}
 c.drawImage(tile,-16,-14-12*open,32,28-18*open)
 for(let x of [-11,9])box(x,13,3,3,'#46473f')
 box(-3,12,6,4,'#292722');box(-2,12,4,2,'#aca289')
 c.restore()
}

function drawContainers(){
 openedCases();drawAmmo()
 for(let q of stations)if(q.type==='crate')faded(q,seenAlpha(q,16),()=>rot(q.x,q.y,0,()=>fieldCase(true)))
 for(let q of loot)faded(q,seenAlpha(q,16),()=>rot(q.x,q.y,0,()=>woodenCrate(q)))
}

let weatherSeed=0
