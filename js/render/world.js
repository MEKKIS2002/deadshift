function world(t){
 const v=view(),hw=520*v+160,hh=300*v+160
 if(mapName==='sunburn')sunHorizon()
 else if(mapName!=='westbridge'&&(p.x-hw<-OX||p.y-hh<-OY||p.x+hw>X-OX||p.y+hh>Y-OY)){
  let x0=p.x-hw,y0=p.y-hh,w=hw*2,h=hh*2,coastY=p.x<5600?2640:2550
  if(y0<coastY){c.fillStyle=skyline;c.fillRect(x0,y0,w,Math.min(h,coastY-y0))}
  if(y0+h>coastY){
   let sy0=Math.max(y0,coastY),sh=y0+h-sy0
   let wg=c.createLinearGradient(0,2400,0,3220);wg.addColorStop(0,'#214552');wg.addColorStop(.5,'#103344');wg.addColorStop(1,'#081c2c')
   c.fillStyle=wg;c.fillRect(x0,sy0,w,sh)
   for(let j=0;j<2;j++){
    let wx=j?-OX-w:X-OX,ww=w
    if(x0<wx+ww&&x0+w>wx){c.fillStyle='#242c34';c.fillRect(wx,coastY-10,ww,16);c.fillStyle='#939088';c.fillRect(wx,coastY-10,ww,9);c.fillStyle='#111d29';c.fillRect(wx,coastY,ww,3)}
   }
  }
 }
 const _v=v,_hw=540*_v+Math.abs(lookX)+40,_hh=320*_v+Math.abs(lookY)+40
 const _sx=Math.max(0,Math.floor(p.x-_hw+OX)),_sy=Math.max(0,Math.floor(p.y-_hh+OY))
 const _sw=Math.min(X-_sx,Math.ceil(_hw*2)),_sh=Math.min(Y-_sy,Math.ceil(_hh*2))
 if(_sw>0&&_sh>0)c.drawImage(floor,_sx,_sy,_sw,_sh,_sx-OX,_sy-OY,_sw,_sh)
 if(mapName==='sunburn')sunDetails(t)
 else if(mapName==='westbridge')westDetails(t)
 else{tide(t);wetStreet(t);drainMotion(t)}
 drawCabinets()
 manholes()
 if(mode!=='home'){drawRaidTraces(_hw,_hh);drawWreckage(v)}
 const _rx=520*v+80,_ry=300*v+80
 if((typeof eastGridOut==='undefined'||!eastGridOut)&&mode!=='home'&&typeof roofGlows!=='undefined'){
  for(let q of roofGlows){
   if(Math.abs(q.x-p.x)>_rx||Math.abs(q.y-p.y)>_ry)continue
   if(q.dormer)box(q.x,q.y,22,4,'#fbd391')
   else rot(q.x,q.y,q.ang,()=>{box(0,-4,18,6,'#f7bd7c');glow(8,0,38,'#f7b16d42')})
  }
 }
 const inHome=mode!=='home'&&inside(p.x,p.y),_lx=560*_v,_ly=360*_v
 for(let l of lights)if(Math.abs(l.x-p.x)<_lx&&Math.abs(l.y-p.y)<_ly){
 let lv=current(l)
 if(mode!=='home'&&(inHome||inside(l.x,l.y))&&!clearSight(l))continue
 if(l.post)streetFixture(l)
 else if(!l.kind&&lv>0){
  c.save();c.globalAlpha*=lv
  if(eastPowered(l)){glow(l.x,l.y,l.radius,l.col+'44');glow(l.x,l.y,33,l.col+'8c');box(l.x-6,l.y-3,12,6,l.col)}
  glow(l.x,l.y,76,l.col+(Math.sin(t*3+l.x)>.78?'0a':'25'))
  c.restore()
 }
 }
 if(typeof drawTransformers==='function')drawTransformers(t)
 if(Math.abs(p.x-1807)<960&&Math.abs(p.y-725)<630)for(let q of arcScreens)rot(q.x,q.y,q.a,()=>{
 let tick=Math.floor(t*5+q.i*3)
 box(-9,-7,18,12,'#0b1127')
 for(let j=0;j<6;j++)box(-8+((j*4+tick)%14),-6+(j%2)*3,3,2,j%2?q.col:'#ffd577')
 box(-7+Math.floor((Math.sin(t*2+q.i)+1)*6),2,5,2,'#cffffa')
 glow(0,0,32,q.col+(tick%4?'4f':'25'))
 })
 if(mode!=='home'){c.save();clipView();drawBodies();drawBloodySteps();c.restore();debris()}drawRouteMarks();drawStreetSets(t);openedFurniture();drawWallCases();traffic(t);busGlass();cover()
 bankDraw(t);precinctDraw(t);drawExtraction(t)
 const _sr=610*v,_dr=600*v
 for(let q of stations)if(q.type!=='crate'&&q.type!=='wall'&&mode!=='home'&&dist(p,q)<_sr&&!q.used)faded(q,seenAlpha(q,20),()=>rot(q.x,q.y,0,()=>{
 let type=q.type||'loot',[title,col,sym]=info[type]
 if(type==='bench')workTable();else vending(q,t);return
 }))
 for(let g of doors)if(dist(p,g)<_dr)faded(g,mode==='home'?1:fadeSeen(g,doorSeen(g)),()=>rot(g.x,g.y,g.a,()=>{c.scale((g.span||48)/48,1);barricade(g)}))
 if(mode!=='home'){c.save();clipView();drawWallBlood();c.restore()}
}
// Propped open tactical weapon case leaning against an interior house wall.
// Drawn under roofs (before cover) inside clipView so it matches all other room furniture visibility.
function drawWallCases(){
 if(mode==='home')return
 let here=inside(p.x,p.y)
 if(!here)return
 c.save();clipView()
 for(let q of wallStations){
  if(q.house!==here||dist(p,q)>600*view())continue
  let a=q.used?(seenWide(q,14)?1:0):seenAlpha(q,14)
  if(a<=0)continue
  let col=rarity(q.i).color,L=Math.max(q.w||46,q.h||20),D=Math.min(q.w||46,q.h||20)
  let ang=q.face==='S'?0:q.face==='N'?pi:q.face==='W'?pi/2:-pi/2
  faded(q,a,()=>rot(q.x,q.y,ang,()=>{
   c.translate(-L/2,-D/2)
   // Cast drop shadow & propped polymer lid leaning against back wall
   box(2,3,L,D,'#04080e88')
   box(0,0,L,8,'#12161a');box(1,1,L-2,6,'#313b35');box(1,1,L-2,1,'#5e6e62')
   for(let rx=6;rx<L-6;rx+=8)box(rx,2,2,3,'#1f2622')
   box(2,5,L-4,2,'#161b20')
   for(let hx of [8,L-11]){box(hx,5,3,3,'#13171b');box(hx+1,6,1,1,'#8f9ba3')}
   // Open base tray + carved tactical pluck foam interior
   box(0,6,L,D-6,'#111519');box(1,7,L-2,D-8,'#293138');box(2,7,L-4,1,'#4c5862')
   box(3,8,L-6,D-11,'#0d1116');box(4,9,L-8,D-13,'#171d24')
   for(let fx=6;fx<L-7;fx+=5)box(fx,9,1,D-13,'#11151b')
   if(!q.used){
    // Redesigned crisp pixel-art weapon resting inside the carved case foam
    let spr=gunCaseSprite(q.i)
    if(spr){
     let sc=Math.min((L-12)/spr.width,(D-11)/spr.height)
     let dw=Math.round(spr.width*sc),dh=Math.round(spr.height*sc)
     let sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false
     c.drawImage(spr,Math.round((L-dw)/2),Math.round(8+(D-10-dh)/2),dw,dh)
     c.imageSmoothingEnabled=sm
    }else{
     let len=gunLength(q.i);c.save();c.translate(L/2-(len-14)*.42,8+(D-10)/2);c.scale(.86,.86);heldGunArt(q.i,len,gunTrim(q.i));c.restore()
    }
    // Rarity stripe & armed clasp lock LED on front rim
    box(L/2-11,D-3,22,3,'#12161a');box(L/2-10,D-2,20,2,col)
    box(L-8,D-4,3,2,'#14181e');dot(L-6.5,D-3,.9,col)
   }else{
    // Empty weapon cradle outline after purchase
    box(9,11,L-18,D-16,'#10141a')
   }
   for(let lx of [9,L-13]){box(lx,D-3,4,3,'#12161a');box(lx+1,D-2,2,2,'#7b848c')}
  }))
 }
 c.restore()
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
