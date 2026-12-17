// Extraction points. Each has its own look, opening wave, hold time, how loud it is
// (extra hordes) and a reward multiplier on XP and coins. Built with the city so
// the cover is part of the collision maps; the raidtime lives in meta/extraction.js.
const extractSites=[
 {id:'boat',name:'Fishing Boat',x:2648,y:2650,r:100,bx:2728,by:2652,wave:2,time:15,loud:0,mult:.5,col:'#ffc66a',risk:'#5fcf5a',
  note:'Quiet: no extra infected · −50% XP and coins'},
 {id:'west',name:'West Landing',x:-40,y:745,r:115,wave:7,time:30,loud:.6,mult:.8,col:'#ff4a32',risk:'#f2c14e',
  note:'Some extra infected · −20% XP and coins'},
 {id:'east',name:'Evac Pad',x:11300,y:-690,r:120,wave:13,time:45,loud:2.4,runners:3,mult:1.15,col:'#6ec3ff',risk:'#e0533c',
  note:'Very loud: big hordes · +15% XP and coins'}
]
function sandbags(x,y,w,h){
 furnitureRect(x,y,w,h)
 let v=h>w,n=Math.max(1,Math.round((v?h:w)/22))
 box(x+3,y+4,w,h,'#05080c66')
 for(let row=0;row<2;row++)for(let j=0;j<n;j++){
  let u=v?x+w/2+(row?-3:3):x+(j+.5+(row?.5:0))*(w/n),q=v?y+(j+.5+(row?.5:0))*(h/n):y+h/2+(row?-3:3)
  if(v?q>y+h-4:u>x+w-4)continue
  let bw=v?w/2+3:w/n*.58,bh=v?h/n*.58:h/2+3
  oval(u,q,bw,bh,row?'#5d5440':'#7a6c4e',0,ctx);oval(u-1,q-1,bw*.8,bh*.65,row?'#6e6449':'#91825d',0,ctx)
  box(u-1,q-1,2,1,'#3d3528')
 }
}
// Hesco barrier: a gravel-filled wire basket. Square, tan, with a mesh pattern.
function hesco(x,y,n,v){
 for(let k=0;k<n;k++){
  let bx=x+(v?0:k*34),by=y+(v?k*34:0)
  furnitureRect(bx,by,32,32)
  box(bx+4,by+5,32,32,'#04070a88');box(bx,by,32,32,'#3c4030');box(bx+2,by+2,28,28,'#8a7d5a')
  for(let i=4;i<30;i+=6){box(bx+i,by+2,1,28,'#5f563d');box(bx+2,by+i,28,1,'#5f563d')}
  for(let j=0;j<6;j++)box(bx+4+((j*11+k*7)%24),by+4+((j*17+k*5)%24),2,2,'#a89a72')
  box(bx,by,32,2,'#b8ab84');box(bx+30,by,2,32,'#2a2c22')
 }
}
function buildWest(q){
 let {x,y,r}=q
 oval(x,y,r-8,r-8,'#1d2329bb',0,ctx);oval(x,y,r-12,r-12,'#2b333acc',0,ctx)
 ctx.strokeStyle='#d9c46a99';ctx.lineWidth=4;ctx.setLineDash([22,12]);ctx.beginPath();ctx.arc(x,y,r-22,0,pi*2);ctx.stroke();ctx.setLineDash([])
 box(x-26,y-32,11,64,'#e6dcb0cc');box(x+15,y-32,11,64,'#e6dcb0cc');box(x-15,y-5,30,10,'#e6dcb0cc')
 for(let j=0;j<46;j++){let a=rnd(pi*2),d=rnd(r-14);box(x+Math.cos(a)*d,y+Math.sin(a)*d,1+rnd(6),1+rnd(2),'#0b0e1255')}
 for(let j=0;j<5;j++){let a=rnd(pi*2),d=30+rnd(50);oval(x+Math.cos(a)*d,y+Math.sin(a)*d,10+rnd(14),6+rnd(8),'#0a0c0f44',rnd(3),ctx)}
 // Four corner sandbag walls leave an opening on every side.
 let R=r+36
 for(let sx of [-1,1])for(let sy of [-1,1]){
  sandbags(x+(sx<0?-R:R-80),y+(sy<0?-R:R-20),80,20)
  sandbags(x+(sx<0?-R:R-20),y+(sy<0?-R+20:R-80),20,60)
 }
 // A crate of spent flares and a hand-painted sign.
 let cx=x+R+30,cy=y-R+20
 furnitureRect(cx-14,cy-12,28,24);box(cx-14,cy-12,28,24,'#4b3a28');box(cx-12,cy-10,24,20,'#6b5236');for(let j=0;j<5;j++)box(cx-10+j*4,cy-14,2,6,'#c23b2a')
 box(cx-22,cy+22,44,18,'#c9c0a4');box(cx-21,cy+23,42,16,'#e6ddc0');label('NO SIGNAL',cx,cy+35,8,'#8a2a22','center')
}
function buildEast(q){
 let {x,y,r}=q
 // Clear the parked cars off the pad.
 for(let i=cars.length-1;i>=0;i--)if(Math.abs(cars[i].x-x)<r+70&&Math.abs(cars[i].y-y)<r+70)cars.splice(i,1)
 // Square concrete pad with a black and yellow edge, a painted cross and landing lights.
 let s=r+10
 box(x-s+6,y-s+8,2*s,2*s,'#05080b88');box(x-s,y-s,2*s,2*s,'#3d4246');box(x-s+6,y-s+6,2*s-12,2*s-12,'#4a5054')
 for(let i=0;i<900;i++)box(x-s+rnd(2*s),y-s+rnd(2*s),1+rnd(2),1,rnd(1)<.5?'#53595d':'#3a3f42')
 for(let k=0;k<2*s;k+=16){let c=(k/16)%2?'#1a1a1a':'#d8b43a';box(x-s+k,y-s,16,6,c);box(x-s+k,y+s-6,16,6,c);box(x-s,y-s+k,6,16,c);box(x+s-6,y-s+k,6,16,c)}
 box(x-60,y-9,120,18,'#e6e2d2cc');box(x-9,y-60,18,120,'#e6e2d2cc')
 label('EVAC',x,y+s-16,16,'#e6e2d2aa','center')
 for(let j=0;j<6;j++)oval(x-40+rnd(80),y-40+rnd(80),14+rnd(20),6+rnd(10),'#101315aa',rnd(3),ctx)
 // Hesco walls on three sides with gaps; the open side faces the lot gate.
 let R=s+34
 hesco(x-R,y-R,4,false);hesco(x+R-4*34+2,y-R,4,false)
 hesco(x-R,y-R+34,3,true);hesco(x-R,y+R-3*34+2,2,true)
 hesco(x+R-32,y-R+34,3,true);hesco(x+R-32,y+R-3*34+2,2,true)
 // Military kit: ammo crates, a cable reel, a field radio and a floodlight on a stand.
 for(let [cx,cy] of [[x-R+50,y+R-20],[x-R+84,y+R-12]]){furnitureRect(cx-14,cy-9,28,18);box(cx-14,cy-9,28,18,'#2f3a24');box(cx-12,cy-7,24,14,'#4a5a36');box(cx-12,cy-1,24,2,'#2a3320');label('7.62',cx,cy+4,7,'#c9c7a0','center')}
 oval(x+R-50,y+R-24,14,14,'#2a2a2a',0,ctx);oval(x+R-50,y+R-24,10,10,'#a33a2a',0,ctx);oval(x+R-50,y+R-24,4,4,'#222',0,ctx)
 box(x+R-90,y+R-34,16,22,'#2a3326');box(x+R-87,y+R-31,10,6,'#7fd37a');box(x+R-82,y+R-40,2,8,'#444')
 label('LZ BRAVO',x,y-s-16,11,'#c9d6c0aa','center')
}
function buildBoatDock(q){
 // Gear left on the pier the boat is tied to; the boat itself is drawn live.
 let {x,y}=q
 furnitureRect(x-30,y-96,20,14);box(x-30,y-96,20,14,'#33424a');box(x-28,y-94,16,10,'#4f6874') // tackle box
 for(let j=0;j<3;j++)oval(x-20+j*12,y+70,5,5,'#d84a2a',0,ctx) // buoys
 box(x-28,y+10,26,34,'#4a5a5a66');for(let i=0;i<26;i+=4)box(x-28+i,y+10,1,34,'#1a2020aa') // a heap of net
 for(let j=0;j<3;j++){ctx.strokeStyle='#c9b88a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+34,y-60+j*60);ctx.lineTo(x+50,y-52+j*60);ctx.stroke()} // mooring lines
}
citySteps.push(()=>{
for(let q of extractSites){
 let old=ctx;ctx=floor.getContext('2d')
 if(q.id==='west')buildWest(q);else if(q.id==='east')buildEast(q);else buildBoatDock(q)
 ctx=old
}
})
