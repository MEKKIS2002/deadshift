// Extraction points: one at the far west edge, one at the far east edge.
// Built with the city so the sandbag cover is part of the collision maps.
const extractSites=[
 {name:'West landing zone',x:-40,y:745,side:-1},
 {name:'East landing zone',x:11060,y:-300,side:1}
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
function jersey(x,y,w,h){
 furnitureRect(x,y,w,h)
 box(x+3,y+4,w,h,'#04070b77');box(x,y,w,h,'#8f9190');box(x+2,y+2,w-4,h-4,'#b2b3ad')
 let v=h>w
 for(let k=0;k<(v?h:w);k+=14)box(v?x+2:x+k,v?y+k:y+2,v?w-4:7,v?7:h-4,(k/14)%2?'#c4462f':'#e8e2cc')
 box(v?x+w/2-1:x,v?y:y+h/2-1,v?2:w,v?h:2,'#6d6f6e88')
}
function buildExtraction(q){
 let {x,y}=q,old=ctx;ctx=floor.getContext('2d')
 // Landing pad: weathered paint, a ring, the H and scorch marks from earlier pickups.
 oval(x,y,86,86,'#1d2329cc',0,ctx);oval(x,y,82,82,'#2b333acc',0,ctx)
 ctx.strokeStyle='#d9c46a';ctx.lineWidth=5;ctx.setLineDash([22,10]);ctx.beginPath();ctx.arc(x,y,72,0,pi*2);ctx.stroke();ctx.setLineDash([])
 ctx.strokeStyle='#d9c46a55';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,60,0,pi*2);ctx.stroke()
 box(x-24,y-30,10,60,'#e6dcb0');box(x+14,y-30,10,60,'#e6dcb0');box(x-14,y-5,28,10,'#e6dcb0')
 for(let j=0;j<46;j++){let a=rnd(pi*2),d=rnd(80);box(x+Math.cos(a)*d,y+Math.sin(a)*d,1+rnd(6),1+rnd(2),'#0b0e1255')}
 for(let j=0;j<5;j++){let a=rnd(pi*2),d=30+rnd(40);oval(x+Math.cos(a)*d,y+Math.sin(a)*d,10+rnd(14),6+rnd(8),'#0a0c0f44',rnd(3),ctx)}
 // Hazard tape on the approach and painted arrows.
 for(let s of [-1,1])for(let k=-3;k<=3;k++)poly([[x+s*96,y+k*14],[x+s*104,y+k*14],[x+s*100,y+k*14+7]],'#d6b54a99')
 label('EVAC',x,y+58,14,'#d9c46a','center')
 // Cover: four corner sandbag walls leave an opening on every side,
 // plus jersey barriers further out to break up rushes.
 let r=118
 for(let sx of [-1,1])for(let sy of [-1,1]){
  sandbags(x+(sx<0?-r:r-74),y+(sy<0?-r:r-20),74,20)
  sandbags(x+(sx<0?-r:r-20),y+(sy<0?-r+20:r-74),20,54)
 }
 jersey(x-30,y-r-70,60,16);jersey(x-30,y+r+54,60,16);jersey(x+q.side*(r+60),y-30,16,60)
 // Story bits: a crate of spent flares, a dropped radio, a hand-painted sign.
 let cx=x-q.side*(r+44),cy=y-r+10
 furnitureRect(cx-14,cy-12,28,24);box(cx-14,cy-12,28,24,'#4b3a28');box(cx-12,cy-10,24,20,'#6b5236');box(cx-12,cy-2,24,2,'#3a2c1e')
 for(let j=0;j<5;j++)box(cx-10+j*4,cy-14,2,6,'#c23b2a')
 box(x+q.side*30,y+r-36,9,14,'#1d2126');box(x+q.side*30+2,y+r-34,5,4,'#7fd37a')
 box(cx-22,cy+22,44,18,'#c9c0a4');box(cx-21,cy+23,42,16,'#e6ddc0');label('NO SIGNAL',cx,cy+35,8,'#8a2a22','center')
 ctx=old
}
for(let q of extractSites)buildExtraction(q)
