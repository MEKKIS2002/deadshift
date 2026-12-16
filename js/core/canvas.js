const cv=document.querySelector('canvas'),c=cv.getContext('2d'),layer=document.querySelector('#layer'),pi=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rnd=n=>Math.random()*n,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const screenInk=c
let ctx=c
function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function dot(x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill()}
// Radial glows are pre-rendered once per colour and then scaled, instead of
// building a new gradient on every call (dozens of lights per frame).
const glowSprites=new Map()
function glowSprite(col){
 let k=glowSprites.get(col);if(k)return k
 k=document.createElement('canvas');k.width=k.height=128
 let g=k.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,col);gr.addColorStop(1,'transparent')
 g.fillStyle=gr;g.beginPath();g.arc(64,64,64,0,pi*2);g.fill()
 if(glowSprites.size>600)glowSprites.clear()
 glowSprites.set(col,k);return k
}
function glow(x,y,r,col){
 if(!(r>0))return
 let smooth=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true
 ctx.drawImage(glowSprite(col),x-r,y-r,r*2,r*2);ctx.imageSmoothingEnabled=smooth
}
function rot(x,y,a,fn){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(a);fn();ctx.restore()}
// One icon and one colour per resource, shared by the HUD, the safehouse and every menu.
const ICON={hp:'✚',cash:'$',scrap:'⚙',coin:'◈',xp:'XP'},TONE={hp:'#eceee6',cash:'#e9d9a6',scrap:'#d9a46a',coin:'#f2b33d',xp:'#5aa6d6'}
function amount(k,n){n=(+n||0).toLocaleString('en-US');return k==='xp'?n+' XP':ICON[k]+' '+n}
// One typeface for every word drawn on the canvas: the same Barlow Condensed the menus use.
const FH="'Barlow Condensed','Arial Narrow',sans-serif"
function gameFont(size,w=700){return w+' '+Math.round(size*1.12)+'px '+FH}
function label(t,x,y,size,col='#f8f6e2',align='left',font){ctx.fillStyle=col;ctx.font=gameFont(size,font==='Impact'?800:700);ctx.textAlign=align;ctx.fillText(t,x,y)}
let gates=[]
// Map dimensions are swapped by useMap() when another map (the safehouse) is active.
let OX=400,OY=2560,X=12000,Y=5820
const lime='#f2b33d',cyan='#65e9fa',doors=[],stations=[],loot=[],vents=[],walls=[],cars=[],lights=[],blocks=[],bridges=[-1375,-452,410,1180,1770],avenues=[640,1600,2704]
const floor=document.createElement('canvas');floor.width=X;floor.height=Y;ctx=floor.getContext('2d');ctx.translate(OX,OY)
function rect(x,y,w,h){walls.push({x,y,w,h})}
function furnitureRect(x,y,w,h){walls.push({x,y,w,h,low:true})}
function area(x,y,w,h,col,tile=32){
 box(x,y,w,h,col)
 for(let i=x;i<x+w;i+=tile){box(i,y,1,h,'#0c152444');box(i+1,y,1,h,'#c2d4da0c')}
 for(let i=y;i<y+h;i+=tile){box(x,i,w,1,'#10121c55');box(x,i+1,w,1,'#ffffff10')}
}
function lamp(x,y,col='#ffb551',radius=125){lights.push({x,y,col,radius})}
// Walls: concrete, brick or stucco chosen per stretch. Grime, cracks, water streaks
// and the odd smear of blood are baked once into the floor canvas.
function oval(x,y,w,h,col,a=0,c=screenInk){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fill()
}
function stroke(x,y,u,v,w,col,c=screenInk){
 c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function seeded(n){let s=(Math.floor(Math.abs(n))*2654435761)>>>0||1;return()=>((s=(s^s<<13)>>>0,s=(s^s>>>17)>>>0,s=(s^s<<5)>>>0)%100000)/100000}
