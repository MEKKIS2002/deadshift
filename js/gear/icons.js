// Pixel-art pictures of armour for menus, the HUD and the ground. They are drawn pixel by
// pixel like the guns and supplies: every part is a mask that is filled, outlined and lit
// from the top left. The character keeps its own top-down drawing (gear/art.js).

// ---- small pixel canvas with automatic shading
function shadeHex(hex,f){
 let n=parseInt(hex.slice(1,7),16),r=n>>16,g=n>>8&255,b=n&255
 let k=v=>Math.round(f<0?v*(1+f):v+(255-v)*f)
 return '#'+[k(r),k(g),k(b)].map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('')
}
function pixSheet(w,h){
 const px=new Array(w*h).fill(null)
 const S={w,h,px,
  set(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)px[y*w+x]=c},
  get(x,y){return x>=0&&y>=0&&x<w&&y<h?px[y*w+x]:null},
  rect(x,y,ww,hh,c){for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)S.set(x+i,y+j,c)},
  // A shaded part: rows is a list of [y,x0,x1] spans (inclusive). Edges get a dark outline,
  // the top/left inner edge a highlight and the bottom inner edge a shadow.
  part(rows,base,{light=.3,dark=-.35,line=-.68}={}){
   let m=new Set();rows.forEach(([y,a,b])=>{for(let x=a;x<=b;x++)m.add(x+','+y)})
   let has=(x,y)=>m.has(x+','+y)
   for(let k of m){let [x,y]=k.split(',').map(Number)
    let edge=!has(x-1,y)||!has(x+1,y)||!has(x,y-1)||!has(x,y+1)
    let c=edge?shadeHex(base,line):!has(x,y-2)||!has(x-2,y)?shadeHex(base,light):!has(x,y+2)||!has(x+2,y)?shadeHex(base,dark):base
    S.set(x,y,c)}
  },
  // Same as part() but from a rectangle with optionally clipped corners.
  box(x,y,ww,hh,base,cut=0,o){let rows=[];for(let j=0;j<hh;j++){let c=Math.max(0,cut-Math.min(j,hh-1-j));rows.push([y+j,x+c,x+ww-1-c])}S.part(rows,base,o)},
  mirror(){for(let y=0;y<h;y++)for(let x=0;x<w/2;x++)px[y*w+w-1-x]=px[y*w+x]},
  canvas(shadow,mute=0){let t=document.createElement('canvas');t.width=w;t.height=h;let g=t.getContext('2d')
   if(mute)for(let k=0;k<px.length;k++)if(px[k])px[k]=muteHex(px[k],mute)
   if(shadow)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(px[y*w+x]&&!px[(y+1)*w+x+1]&&y+1<h&&x+1<w){g.fillStyle='#00000066';g.fillRect(x+1,y+1,1,1)}
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(px[y*w+x]){g.fillStyle=px[y*w+x];g.fillRect(x,y,1,1)}
   return t}}
 return S
}
// Pull a colour toward grey and a little darker: worn, realistic gear rather than toy colours.
function muteHex(hex,f){let n=parseInt(hex.slice(1,7),16),r=n>>16,g=n>>8&255,b=n&255,l=.3*r+.59*g+.11*b
 let k=v=>clamp(Math.round((v+(l-v)*f)*(1-f*.18)),0,255).toString(16).padStart(2,'0');return '#'+k(r)+k(g)+k(b)}
const hashOf=q=>Math.abs(Math.sin((q.max||1)*12.9898))*1e4%1

// ---- looks per model: base colour, accent and a few flags
const gearLook={
 'Bike helmet':{c:['#d9482f','#2f7fd0','#e0b12f','#3aa36b'],a:'#1b2026'},
 'Hard hat':{c:'#e3ac22',a:'#fff1b0'},
 'Motorcycle helmet':{c:'#22272d',a:'#c0392b'},
 'Riot helmet':{c:'#25344a',a:'#e8e8e8'},
 'Police helmet':{c:'#1e2a3a',a:'#d8c26a'},
 'Ballistic helmet':{c:'#3d4247',a:'#1f2326'},
 'Military helmet':{c:'#5a6340',a:'#3a4128'},
 'Tactical helmet':{c:'#33393c',a:'#5ef08a'},
 'Rain boots':{c:['#c7a92a','#3d6b3a','#a8322c'],a:'#1c1c1c'},
 'Sneakers':{c:'#e6e4dc',a:'#d24a3a'},
 'Hiking boots':{c:'#7a5233',a:'#c8603a'},
 'Winter boots':{c:'#2f2c2b',a:'#e2d9c8'},
 'Work boots':{c:'#a67a40',a:'#3a3530'},
 'Combat boots':{c:'#6b5a40',a:'#2a241c'},
 'Tactical boots':{c:'#2a2e31',a:'#4a5156'},
 'Garden gloves':{c:'#86b25c',a:'#e86a8a'},
 'Bike gloves':{c:'#24292f',a:'#d24a3a'},
 'Work gloves':{c:'#c9a26a',a:'#8a6a3a'},
 'Winter gloves':{c:'#33425e',a:'#e2d9c8'},
 'Leather gloves':{c:'#3a2a20',a:'#5a4232'},
 'Tactical gloves':{c:'#2c3133',a:'#596066'},
 'Armored gloves':{c:'#2b2f33',a:'#868e95'},
 'Hi-vis vest':{c:'#c6e03a',a:'#e6e8e0'},
 'Fishing vest':{c:'#8a8364',a:'#6b6550'},
 'Hunting vest':{c:'#d6602a',a:'#2c2a26'},
 'Police vest':{c:'#1f2b3b',a:'#e8e8e8'},
 'Plate carrier':{c:'#7a6646',a:'#4d4130'},
 'Heavy armor':{c:'#3b4045',a:'#5d656b'}
}
function lookOf(q){
 let L=gearLook[q.model]||{c:kitTone(q),a:'#b69b64'}
 let c=Array.isArray(L.c)?L.c[Math.floor(hashOf(q)*L.c.length)]:L.c
 return {c,a:L.a,m:q.model||''}
}

// ---- menu / HUD icons (40 x 32, side or front view)
function helmetIcon(S,q){
 let {c,a,m}=lookOf(q),full=m==='Motorcycle helmet'
 // dome in profile, facing right
 let dome=[]
 for(let y=5;y<=22;y++){let t=(22.5-y)/17.5,hw=Math.round(13.5*Math.sqrt(Math.max(0,1-t*t)))+(y>17?1:0);dome.push([y,19-hw,19+hw+(y>12?1:0)])}
 if(full)for(let y=23;y<=27;y++)dome.push([y,6+(y-23),32-(y-23)*2])
 else dome.push([23,4,34])
 S.part(dome,c)
 if(m==='Hard hat'){S.box(1,22,38,3,c,1);S.rect(18,5,4,17,shadeHex(c,.25));S.rect(18,5,1,17,shadeHex(c,.45));S.box(9,13,6,5,'#e9e4d0');S.rect(10,15,4,1,'#c0392b')}
 else if(m==='Bike helmet'){for(let k=0;k<5;k++)S.rect(10+k*4,7+Math.abs(2-k)*2,2,6,'#14181c');S.rect(24,21,10,2,a);S.rect(12,24,1,5,'#1b2026');S.rect(12,28,8,1,'#1b2026')}
 else if(full){S.box(20,12,14,9,'#11161b',1);S.rect(21,13,11,1,'#7fa9bd');S.rect(21,14,6,1,'#4c6f80');S.rect(7,15,13,1,a);S.rect(7,17,13,1,a)}
 else if(m==='Riot helmet'){S.rect(7,16,16,2,a);for(let y=9;y<27;y++)S.rect(27+Math.max(0,4-Math.floor((y-9)/2)),y,7-Math.max(0,4-Math.floor((y-9)/2)),1,'#9cc7d8');for(let y=9;y<27;y++)S.set(27+Math.max(0,4-Math.floor((y-9)/2)),y,'#cfe8f0');S.rect(26,26,9,1,'#3a4b5c')}
 else if(m==='Police helmet'){S.box(29,20,9,3,shadeHex(c,-.2),1);S.box(16,10,5,6,a,1);S.rect(17,12,3,2,shadeHex(a,-.4));S.rect(6,19,26,1,shadeHex(c,.2))}
 else if(m==='Ballistic helmet'){S.box(8,17,20,3,a);for(let k=0;k<6;k++)S.rect(9+k*3,18,1,1,'#555c62');S.box(28,9,6,6,'#1a1d20',1);S.box(13,7,7,5,'#6b6b52',1)}
 else if(m==='Military helmet'){let R=seeded(7);for(let k=0;k<26;k++){let x=7+Math.floor(R()*25),y=6+Math.floor(R()*15);if(S.get(x,y)&&S.get(x,y+1))S.rect(x,y,2,1,R()<.5?a:'#7a7b52')}S.rect(5,19,29,2,shadeHex(c,-.45));S.rect(10,24,1,5,'#2c3020');S.rect(10,28,10,1,'#2c3020')}
 else if(m==='Tactical helmet'){S.box(8,16,24,3,'#1a1d1f');for(let k=0;k<7;k++)S.rect(9+k*3,17,2,1,'#4a5054');S.box(28,7,5,7,'#16191b',1);S.box(32,5,6,4,'#232729',1);S.box(32,10,6,4,'#232729',1);S.set(37,6,a);S.set(37,11,a)}
 else{S.rect(7,19,26,2,shadeHex(c,-.3))}
 if(q.sight&&m!=='Tactical helmet'){S.box(27,9,5,5,'#171e23',1);S.set(31,11,'#a1eee6')}
 if(q.life<q.max*.3){S.set(14,9,'#111');S.set(15,10,'#111');S.set(15,11,'#111');S.set(16,12,'#111')}
}
function bootIcon(S,q){
 let {c,a,m}=lookOf(q)
 let tall=m==='Rain boots'||m==='Combat boots'||m==='Winter boots'||m==='Tactical boots',low=m==='Sneakers'
 let one=(x,y,tone,back)=>{
  let top=low?y+9:tall?y:y+4,sole=m==='Sneakers'?'#f2f0e8':m==='Rain boots'?shadeHex(tone,-.4):'#1b1714'
  // shaft + foot + toe, facing right
  let rows=[];for(let j=top;j<=y+16;j++)rows.push([j,x,x+7])
  for(let j=y+13;j<=y+19;j++){let toe=j<y+15?3:0;rows.push([j,x,x+15-toe+(j>y+15?1:0)])}
  S.part(rows,back?shadeHex(tone,-.25):tone)
  S.box(x-1,y+20,18,2,sole,0,{light:.15,dark:-.2})
  if(m==='Winter boots')S.box(x-1,top-1,10,4,a,1,{light:.2})
  if(m==='Hiking boots'){S.rect(x,top,8,2,a);S.rect(x+9,y+14,6,1,shadeHex(tone,-.3))}
  if(m==='Work boots')S.box(x+10,y+13,6,7,a,1)
  if(m==='Sneakers'){S.rect(x+3,y+16,7,1,a);S.rect(x+5,y+15,4,1,a);S.rect(x,top,3,1,'#bdbab0')}
  if(m==='Rain boots'){S.rect(x+1,top+1,1,12,shadeHex(tone,.35));S.rect(x,top,8,1,shadeHex(tone,-.3))}
  if(m==='Tactical boots')S.rect(x,top+2,1,12,a)
  if(!low&&m!=='Rain boots')for(let j=(tall?top+2:top+2);j<y+15;j+=2)S.rect(x+7,j,2,1,m==='Work boots'||m==='Hiking boots'?'#e6d2a0':'#a9a39a')
  if(low)for(let j=y+12;j<y+16;j+=2)S.rect(x+8,j,2,1,'#9a978e')
  if(q.tread)for(let i=x;i<x+17;i+=3)S.set(i,y+22,'#11161b')
 }
 one(5,4,c,true);one(17,7,c,false)
}
function gloveIcon(S,q){
 let {c,a,m}=lookOf(q),fingerless=m==='Bike gloves',mitt=m==='Winter gloves'
 let one=(x,y,flip)=>{
  let X=v=>flip?x+12-v:x+v
  let cuffTone=m==='Garden gloves'?'#e7e2d2':m==='Winter gloves'?a:m==='Bike gloves'?a:shadeHex(c,-.15)
  // fingers (4), palm, thumb, cuff — drawn as one shaded silhouette, then details
  let rows=[]
  let fl=fingerless?[3,4,4,3]:[6,8,8,6]
  if(mitt){for(let j=y+1;j<=y+9;j++)rows.push([j,Math.min(X(1),X(10)),Math.max(X(1),X(10))])}
  else for(let f=0;f<4;f++){let fx=f*3;for(let j=y+9-fl[f];j<=y+9;j++)rows.push([j,Math.min(X(fx),X(fx+1)),Math.max(X(fx),X(fx+1))])}
  for(let j=y+9;j<=y+17;j++)rows.push([j,Math.min(X(0),X(10)),Math.max(X(0),X(10))])
  for(let j=y+11;j<=y+16;j++){let t=j<y+13?2:j<y+15?1:0;rows.push([j,Math.min(X(11),X(11+t+1)),Math.max(X(11),X(11+t+1))])}
  S.part(rows,c)
  S.box(Math.min(X(-1),X(11)),y+18,13,5,cuffTone,0)
  if(m==='Garden gloves'){S.set(X(4),y+12,a);S.set(X(8),y+14,'#f0d24a');S.set(X(6),y+11,a)}
  if(m==='Work gloves'){S.box(Math.min(X(2),X(9)),y+11,8,4,a,1)}
  if(m==='Leather gloves'){for(let j=y+10;j<y+17;j+=2)S.set(X(10),j,a)}
  if(m==='Tactical gloves'){S.box(Math.min(X(0),X(10)),y+8,11,3,a,1)}
  if(m==='Armored gloves'){for(let f=0;f<4;f++)S.rect(Math.min(X(f*3),X(f*3+1)),y+4,2,2,a);S.box(Math.min(X(0),X(10)),y+8,11,3,a,1)}
  if(fingerless)for(let f=0;f<4;f++)S.rect(Math.min(X(f*3),X(f*3+1)),y+9-fl[f],2,1,'#d3a07a')
 }
 one(3,4,false);one(22,6,true)
}
function vestIcon(S,q){
 let {c,a,m}=lookOf(q)
 // front view: shoulder straps, neck opening, arm holes, body
 let rows=[]
 for(let y=3;y<=8;y++){rows.push([y,8,13]);rows.push([y,26,31])}
 for(let y=9;y<=29;y++){let arm=y<15?Math.max(0,4-Math.floor((y-9)/1.5)):0,neck=y<14?Math.max(0,5-(y-9)):0
  rows.push([y,6+arm,19-neck]);rows.push([y,20+neck,33-arm])}
 S.part(rows,c,{light:.25})
 S.rect(19,13,2,17,shadeHex(c,-.5))
 if(m==='Hi-vis vest'){for(let y of [19,24]){S.rect(7,y,12,2,a);S.rect(21,y,12,2,a)}S.rect(10,3,2,16,a);S.rect(28,3,2,16,a)}
 else if(m==='Fishing vest'){for(let r=0;r<2;r++)for(let s of [8,22])for(let k=0;k<2;k++)S.box(s+k*5,16+r*6,5,5,a,0,{light:.15})}
 else if(m==='Hunting vest'){S.rect(7,22,12,1,a);S.rect(21,22,12,1,a);S.box(9,17,7,4,shadeHex(c,-.2),1);S.box(24,17,7,4,shadeHex(c,-.2),1)}
 else if(m==='Police vest'){S.rect(6,17,28,4,a);for(let i=0;i<6;i++)S.rect(10+i*4,18,2,2,'#1f2b3b');S.rect(19,17,2,4,a);S.box(8,23,6,5,shadeHex(c,.15),1);S.box(26,23,6,5,shadeHex(c,.15),1)}
 else if(m==='Plate carrier'){for(let y of [16,19,22,25])for(let x=7;x<33;x+=3)S.rect(x,y,2,1,a);for(let k=0;k<3;k++)S.box(12+k*6,22,5,7,shadeHex(c,-.15),1)}
 else if(m==='Heavy armor'){S.box(4,6,9,6,a,2);S.box(27,6,9,6,a,2);S.box(13,8,14,4,shadeHex(c,-.25),1);for(let y of [15,21,26])S.rect(7,y,26,1,shadeHex(c,-.45))}
 else S.box(10,20,6,5,shadeHex(c,-.2),1),S.box(24,20,6,5,shadeHex(c,-.2),1)
 if(q.extra){S.box(7,24,5,5,'#262b2c',1);S.box(28,24,5,5,'#262b2c',1);S.rect(8,25,3,1,'#b69b64');S.rect(29,25,3,1,'#b69b64')}
 if(q.life<q.max*.3){S.set(15,26,'#54262a');S.set(16,27,'#54262a');S.set(14,27,'#54262a')}
}
const gearIcons=new Map()
function gearKey(q,k){return k+q.slot+':'+(q.model||'')+':'+q.tier+':'+(q.basic?1:0)+':'+(q.sight?1:0)+(q.extra?1:0)+(q.tread?1:0)+(q.life<q.max*.3?1:0)+':'+Math.floor(hashOf(q)*4)}
function gearIcon(q){
 let key=gearKey(q,'i')
 if(gearIcons.has(key))return gearIcons.get(key)
 let S=pixSheet(40,32)
 if(q.slot==='helmet')helmetIcon(S,q)
 else if(q.slot==='boots')bootIcon(S,q)
 else if(q.slot==='gloves')gloveIcon(S,q)
 else vestIcon(S,q)
 // Trim to the drawing and centre it on a 40 x 32 canvas so every icon sits in the middle.
 let full=S.canvas(true,.42),g=full.getContext('2d'),d=g.getImageData(0,0,40,32).data,x0=40,y0=32,x1=-1,y1=-1
 for(let y=0;y<32;y++)for(let x=0;x<40;x++)if(d[(y*40+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 let t=document.createElement('canvas');t.width=40;t.height=32
 if(x1>=0)t.getContext('2d').drawImage(full,x0,y0,x1-x0+1,y1-y0+1,Math.floor((40-(x1-x0+1))/2),Math.floor((32-(y1-y0+1))/2),x1-x0+1,y1-y0+1)
 gearIcons.set(key,t);return t
}

// ---- lying on the ground (top-down, 40 x 40): a different pose from the icon
function helmetGround(S,q){
 // knocked over on its side: the profile turned so the opening faces the ground at an angle,
 // with the dark padded inside showing along the rim and a loose chin strap
 let T=pixSheet(40,32);helmetIcon(T,q)
 for(let y=0;y<32;y++)for(let x=0;x<40;x++){let c=T.get(x,y);if(c)S.set(4+y,39-x,c)}
 let {m}=lookOf(q)
 for(let x=5;x<28;x++){let top=null;for(let y=0;y<40;y++)if(S.get(x+0,y)){top=y;break}}
 for(let y=6;y<34;y++){let edge=null;for(let x=4;x<40;x++)if(S.get(x,y))edge=x;if(edge!=null&&edge>20){S.set(edge,y,'#0e1012');S.set(edge-1,y,'#1d2023')}}
 S.rect(29,30,1,5,'#1b2026');S.rect(29,34,6,1,'#1b2026');S.box(34,33,3,3,'#8a8a80')
 if(m==='Hard hat')S.rect(28,20,1,1,'#0e1012')
}
function bootGround(S,q){
 // one boot fallen on its side, the other lying sole up with its tread showing
 let {c,a,m}=lookOf(q),T=pixSheet(40,32)
 let soleTone=m==='Sneakers'?'#efede5':m==='Rain boots'?shadeHex(c,-.45):'#26221e'
 let print=[];for(let y=3;y<=26;y++){let t=(y-3)/23,w=t<.35?4+Math.round(Math.sin(t/.35*pi/2)*2):t<.6?5:t<.85?4:3+Math.round((1-t)/.15);print.push([y,9-w,9+w])}
 S.part(print,soleTone,{light:.2,dark:-.25})
 for(let y=6;y<=24;y+=3)S.rect(6,y,7,1,shadeHex(soleTone,m==='Sneakers'?-.18:.18))
 if(q.tread)for(let y=5;y<25;y+=2)S.set(9,y,'#11161b')
 // second boot: the side view from the icon, laid down pointing to the lower right
 bootIcon(T,q)
 for(let y=0;y<32;y++)for(let x=15;x<40;x++){let col=T.get(x,y);if(col)S.set(Math.round(x-1),Math.round(y+8),col)}
}
function gloveGround(S,q){
 // two gloves dropped flat, one palm up and turned
 let {c,a}=lookOf(q)
 let hand=(x,y,tone)=>{
  let rows=[];for(let j=0;j<9;j++)rows.push([y+j,x,x+10])
  for(let f=0;f<4;f++){let fx=x+f*3,l=[5,7,7,5][f];for(let j=1;j<=l;j++)rows.push([y-j,fx,fx+1])}
  for(let j=2;j<6;j++)rows.push([y+j,x+11,x+13])
  for(let j=9;j<13;j++)rows.push([y+j,x,x+10])
  S.part(rows,tone)
 }
 hand(4,10,c);hand(22,18,shadeHex(c,-.18))
 S.rect(4,20,11,3,shadeHex(c,-.3));S.rect(22,28,11,3,shadeHex(c,-.4))
 if(q.model==='Garden gloves'){S.set(8,13,a);S.set(11,15,'#f0d24a')}
}
function vestGround(S,q){
 // lying flat and open: both front panels spread out with the back panel between them
 let {c,a,m}=lookOf(q),rows=[]
 // shoulder straps, neck opening and arm holes cut out of a flat spread vest
 for(let y=4;y<=33;y++){
  let arm=y>=9&&y<=18?Math.round(5*Math.sin((y-9)/9*pi)):0,neck=y<11?1:0
  if(y<9){rows.push([y,5,10]);rows.push([y,29,34]);continue}
  rows.push([y,1+arm,neck?11:37-arm])
  if(neck)rows.push([y,28,38-arm])
 }
 S.part(rows,c,{light:.2})
 S.rect(13,12,14,21,shadeHex(c,-.35))
 for(let x of [12,27])S.rect(x,12,1,21,shadeHex(c,-.6))
 if(m==='Hi-vis vest'){S.rect(3,20,9,2,a);S.rect(28,20,9,2,a);S.rect(13,20,14,2,shadeHex(a,-.3))}
 if(m==='Police vest'){S.rect(14,15,12,3,a)}
 if(m==='Plate carrier'||m==='Heavy armor')for(let y of [14,18,22,26])for(let x=4;x<11;x+=2)S.set(x,y,a),S.set(x+26,y,a)
 if(m==='Fishing vest')for(let y of [14,21])S.box(4,y,6,5,a),S.box(30,y,6,5,a)
}
function gearGround(q){
 let key=gearKey(q,'g')
 if(gearIcons.has(key))return gearIcons.get(key)
 let S=pixSheet(40,40)
 if(q.slot==='helmet')helmetGround(S,q)
 else if(q.slot==='boots')bootGround(S,q)
 else if(q.slot==='gloves')gloveGround(S,q)
 else vestGround(S,q)
 let t=S.canvas(true,.42);gearIcons.set(key,t);return t
}

// ---- companion icons for menus (48 x 32), same shaded pixel style as the armour
const crewIcons=[]
function crewIcon(i){
 if(crewIcons[i])return crewIcons[i]
 let S=pixSheet(48,32)
 if(i===0){
  // Scout: a German shepherd standing in profile: tan body, black saddle, upright ears, teal collar
  let fur='#b8743e',dark='#2a2224',tan='#dca066'
  // tail, hanging in a curve
  S.part([[13,8,10],[14,7,9],[15,6,8],[16,5,7],[17,5,7],[18,5,7],[19,6,7]],shadeHex(fur,-.15))
  // legs (back pair darker), drawn first so the body overlaps them
  for(let [x,t] of [[12,1],[16,0],[27,1],[31,0]]){let rows=[];for(let y=19;y<=24;y++)rows.push([y,x,x+2]);rows.push([25,x,x+3]);S.part(rows,t?shadeHex(fur,-.3):fur)}
  // body: deep chest at the front, tucked belly
  let body=[];for(let y=10;y<=21;y++){let a=y<12?14:10,b=y<19?34:y<21?33:30;if(y>=19)a=y<21?11:12;body.push([y,a,b])}
  S.part(body,fur)
  S.part([[10,14,30],[11,12,31],[12,11,31],[13,11,30],[14,12,27],[15,14,24]],dark,{light:.18})
  // neck and head
  S.part([[5,31,39],[6,30,40],[7,30,42],[8,30,45],[9,31,46],[10,31,46],[11,32,44],[12,33,39],[13,33,36]],fur)
  S.part([[0,33,33],[1,32,34],[2,32,34],[3,31,35],[4,31,35]],dark);S.part([[0,37,37],[1,36,38],[2,36,38],[3,36,39],[4,36,39]],dark)
  S.part([[7,33,37],[8,33,36],[6,34,36]],dark,{light:.15})
  S.rect(45,8,2,2,'#14100e');S.set(38,6,'#f2e6c8');S.set(39,6,'#14100e');S.rect(41,11,4,1,shadeHex(fur,-.45))
  S.rect(34,12,3,2,'#55e0c8')
  S.rect(14,20,17,1,tan)
 }else if(i===1){
  // Kite: a quad drone seen slightly from the side, four rotors on arms and a camera pod
  let body='#c9cfd1',dark='#2a2f33'
  S.box(14,12,20,7,body,2,{light:.25})
  S.rect(17,13,14,1,'#e9eeee');S.rect(18,15,4,2,'#4a5157');S.rect(26,15,4,2,'#4a5157')
  for(let [x,y] of [[3,9],[35,9],[6,13],[32,13]]){S.rect(x+3,y+3,7,1,dark);S.box(x,y,10,2,'#1b1f22',0,{light:.2})}
  S.rect(8,12,7,1,dark);S.rect(33,12,7,1,dark)
  S.box(20,19,8,6,dark,1);S.box(22,20,4,4,'#3b6f80',1);S.set(23,21,'#bfe9f2')
  S.rect(15,19,1,4,dark);S.rect(32,19,1,4,dark);S.rect(13,23,5,1,dark);S.rect(30,23,5,1,dark)
  S.set(16,14,'#5ef08a');S.set(31,14,'#e0533c')
 }else{
  // Axle: a six-wheeled orange rover with a folded arm
  let paint='#e08f2a',dark='#262b2f'
  S.box(8,12,30,9,paint,1,{light:.25})
  S.rect(9,18,28,2,shadeHex(paint,-.35))
  for(let x=10;x<36;x+=6)S.rect(x,15,3,1,'#2b2420')
  S.box(30,6,6,6,dark,1);S.box(31,7,4,3,'#3b6f80',0);S.rect(32,8,1,1,'#bfe9f2')
  S.rect(14,8,12,2,'#3a3f44');S.rect(24,4,2,6,'#3a3f44');S.rect(24,3,8,2,'#3a3f44');S.box(31,2,4,3,paint,0)
  for(let x of [8,18,28]){S.box(x,20,9,9,dark,3,{light:.2});S.box(x+3,23,3,3,'#6b7378',1)}
 }
 return crewIcons[i]=S.canvas(true).toDataURL()
}
