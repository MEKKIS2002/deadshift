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
 'Night vision helmet':{c:'#2f3a30',a:'#5ef08a',as:'Tactical helmet'},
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
 'Hi-vis vest':{c:'#98a64a',a:'#cdd2c8'},
 'Fishing vest':{c:'#8a8364',a:'#6b6550'},
 'Hunting vest':{c:'#d6602a',a:'#2c2a26'},
 'Police vest':{c:'#1f2b3b',a:'#e8e8e8'},
 'Plate carrier':{c:'#7a6646',a:'#4d4130'},
 'Heavy armor':{c:'#3b4045',a:'#5d656b'}
}
function lookOf(q){
 let L=gearLook[q.model]||{c:kitTone(q),a:'#b69b64'}
 let c=Array.isArray(L.c)?L.c[Math.floor(hashOf(q)*L.c.length)]:L.c
 return {c,a:L.a,m:L.as||q.model||''}
}

// ---- menu / HUD icons (40 x 32, 3/4 front-right view)
function helmetIcon(S,q){
 let {c,a,m}=lookOf(q)
 let tone=muteHex(c,.18),ink='#0b0f14',rim='#191f26',pad='#252c34',strap='#1c2229'
 let hi=shadeHex(tone,.34),dk=shadeHex(tone,-.32)
 if(m==='Bike helmet'){
  // 3/4 aerodynamic shell facing down-right with visible foam rim, 4 angled vents and Y-strap.
  let dome=[
   [5,14,25],[6,11,28],[7,9,30],[8,7,32],[9,6,33],[10,5,34],
   [11,5,34],[12,5,35],[13,5,35],[14,6,35],[15,7,34],[16,8,33],[17,11,30]
  ]
  S.part(dome,tone,{light:.36,dark:-.32,line:-.76})
  // Dark EPS foam inner rim underneath front & bottom edge
  S.rect(8,16,24,2,rim);S.rect(10,18,18,2,pad);S.rect(12,19,12,1,ink)
  // Bold angled airflow vents across the top & brow
  for(let [vx,vy,vw,vh] of [[11,8,5,2],[18,7,6,2],[26,9,5,2],[13,12,6,2],[22,12,6,2]])S.rect(vx,vy,vw,vh,'#12161b')
  S.rect(15,10,9,1,hi)
  // White front reflector & rear red safety LED
  S.rect(32,14,3,2,'#eef4f8');S.rect(5,12,2,2,'#ff4d3d')
  // Y-chin strap + grey buckle
  S.rect(12,19,1,5,strap);S.rect(22,19,1,5,strap);S.rect(13,24,9,1,strap);S.rect(15,24,3,2,'#858e96');S.rect(16,26,5,2,strap);S.rect(19,27,5,1,strap)
 }else if(m==='Hard hat'){
  // 3/4 construction hard hat with raised center crest, full wraparound brim & front visor peak.
  let dome=[[5,15,24],[6,12,27],[7,10,29],[8,9,30],[9,8,31],[10,8,31],[11,7,32],[12,7,32],[13,7,32],[14,7,32],[15,7,32],[16,7,32],[17,7,32],[18,7,32]]
  S.part(dome,tone,{light:.36,dark:-.28,line:-.76})
  // Diagonal center ridge running toward the front-right brow
  for(let k=0;k<12;k++){S.rect(18+Math.floor(k*.55),5+k,4,2,dk);S.rect(19+Math.floor(k*.55),5+k,2,2,hi)}
  // Wraparound brim + projecting front-right peak
  S.box(5,18,30,3,tone,1,{light:.28,dark:-.34,line:-.76})
  S.box(22,19,14,3,shadeHex(tone,-.08),1,{light:.28,dark:-.36,line:-.78})
  // Dark interior suspension edge & front safety emblem
  S.rect(9,21,18,2,rim);S.rect(12,23,12,1,ink)
  S.box(25,11,5,5,'#efeae0',1);S.rect(26,13,3,1,'#c83c2c')
 }else if(m==='Motorcycle helmet'){
  // 3/4 full-face helmet with angled chin bar, tinted wraparound visor and racing stripes.
  let shell=[
   [4,13,25],[5,10,28],[6,8,30],[7,7,31],[8,6,32],[9,6,33],[10,5,33],
   [11,5,33],[12,5,33],[13,5,32],[14,6,31],[15,6,31],[16,7,31],[17,7,32],
   [18,8,33],[19,9,34],[20,10,34],[21,12,33],[22,14,32],[23,16,30],[24,18,27],[25,20,25]
  ]
  S.part(shell,tone,{light:.36,dark:-.36,line:-.8})
  // Twin crimson/white racing stripes over the top
  for(let k=0;k<7;k++){S.set(16+k,5+Math.floor(k*.5),'#c94132');S.set(17+k,5+Math.floor(k*.5),'#e6e2d6');S.set(18+k,5+Math.floor(k*.5),'#c94132')}
  // Recessed wraparound dark-teal visor + sky reflection
  S.box(19,10,15,8,'#0d141b',1)
  S.rect(20,11,13,6,'#356273');S.rect(21,11,7,2,'#8fd0e0');S.rect(22,13,3,2,'#588fa3')
  // Chin vent grille & neck opening
  S.rect(26,20,4,2,'#111519');S.rect(10,22,7,3,rim)
 }else if(m==='Riot helmet'){
  // 3/4 navy riot helmet with neck curtain, white band and large curved cyan face shield.
  let shell=[[5,13,25],[6,10,28],[7,8,29],[8,7,30],[9,6,31],[10,6,31],[11,6,31],[12,6,31],[13,6,30],[14,6,29],[15,7,28],[16,7,27],[17,8,25],[18,9,22]]
  S.part(shell,tone,{light:.34,dark:-.34,line:-.78})
  S.box(5,17,8,7,'#161c24',1);S.rect(7,19,4,3,'#232c38')
  for(let k=0;k<9;k++){S.rect(17+k,5+Math.floor(k*.55),2,2,'#e2e6ea')}
  S.rect(12,19,11,2,rim)
  // Wide wraparound translucent cyan polycarbonate shield
  S.box(21,9,14,16,'#6aa8be',2,{light:.38,dark:-.28,line:-.72})
  S.rect(22,10,11,12,'#84bfd4');S.rect(23,11,3,9,'#d4f3fc');S.rect(27,12,2,8,'#a8deef');S.rect(22,23,11,1,'#3a5a6b')
 }else if(m==='Police helmet'){
  // 3/4 patrol helmet with brow peak, inner rim, chin strap and gold shield crest.
  let shell=[[5,14,25],[6,11,28],[7,9,30],[8,8,31],[9,7,32],[10,7,32],[11,7,32],[12,7,32],[13,7,31],[14,8,31],[15,8,30],[16,9,29],[17,10,27]]
  S.part(shell,tone,{light:.36,dark:-.34,line:-.78})
  // Front brow peak & silver band
  S.box(20,15,15,3,shadeHex(tone,-.14),1,{light:.26,dark:-.36,line:-.8})
  S.rect(8,14,22,2,shadeHex(tone,.22))
  // Gold shield badge on the front brow
  S.box(23,9,6,6,'#dfb84e',1,{light:.35,dark:-.3,line:-.7})
  S.rect(25,11,2,2,'#fff2b2')
  // Inner opening & chin strap
  S.rect(10,18,16,2,rim);S.rect(12,20,11,1,ink)
  S.rect(13,20,1,6,strap);S.rect(23,20,1,5,strap);S.rect(14,25,9,1,strap);S.rect(16,26,5,2,strap)
 }else if(m==='Ballistic helmet'){
  // 3/4 high-cut FAST helmet: distinct arched ear cutout, ARC rail, top velcro and front NVG shroud.
  let shell=[[5,14,25],[6,11,28],[7,9,30],[8,8,31],[9,7,32],[10,7,32],[11,7,32],[12,7,32],[13,7,32],[14,7,31],[15,7,29],[16,7,14],[17,7,14],[18,8,13]]
  // Extend front brow on the right side
  for(let y=15;y<=17;y++)shell.push([y,24,31])
  S.part(shell,tone,{light:.34,dark:-.34,line:-.78})
  // Exposed dark inner liner inside the ear arch
  S.rect(13,17,12,2,rim);S.rect(15,19,8,1,ink)
  // Horizontal side ARC rail + top olive velcro patch + front NVG shroud
  S.box(13,13,13,3,'#1e2226',0);S.rect(14,14,11,1,'#677078')
  S.box(14,7,7,3,'#6b6a50',0);S.rect(15,8,5,1,'#848365')
  S.box(27,9,5,6,'#181c20',1);S.rect(29,11,2,2,'#545c64')
  S.rect(12,18,1,6,strap);S.rect(24,18,1,5,strap);S.rect(13,23,11,1,strap)
 }else if(m==='Military helmet'){
  // 3/4 flared combat helmet with dipped brim, 3-tone camo, goggle band and chin strap.
  let shell=[[5,14,25],[6,11,28],[7,9,30],[8,8,31],[9,7,32],[10,7,32],[11,7,32],[12,7,32],[13,6,33],[14,6,33],[15,6,33],[16,5,34],[17,6,33],[18,8,30]]
  S.part(shell,tone,{light:.28,dark:-.32,line:-.78})
  // Crisp woodland camo blotches
  for(let [bx,by,bw,bh,bc] of [[10,8,5,3,'#384227'],[18,6,6,3,'#7d8154'],[24,10,5,3,'#384227'],[12,13,5,3,'#524432'],[20,13,5,3,'#7d8154']])S.rect(bx,by,bw,bh,bc)
  // Dark helmet band & goggle strap clip
  S.rect(7,15,25,2,'#22271b');S.rect(17,14,4,4,'#191d14')
  S.rect(10,19,17,2,rim);S.rect(12,21,1,5,'#2c3020');S.rect(23,20,1,5,'#2c3020');S.rect(13,25,10,1,'#2c3020')
 }else if(m==='Tactical helmet'){
  // 3/4 high-cut graphite spec-ops helmet with ear-pro headset, rear pack and glowing dual NVGs.
  let shell=[[5,14,25],[6,11,27],[7,9,29],[8,8,30],[9,7,31],[10,7,31],[11,7,31],[12,7,31],[13,7,30],[14,7,28],[15,7,14],[16,7,14],[17,8,13]]
  for(let y=14;y<=16;y++)shell.push([y,24,30])
  S.part(shell,tone,{light:.36,dark:-.36,line:-.8})
  // Metallic side ARC rail & rear battery pack with amber strobe
  S.rect(13,13,11,2,'#1a1e22');S.rect(14,13,9,1,'#626b73')
  S.box(5,12,5,6,'#1a1d20',1);S.set(6,14,'#e0a236')
  // Ear-pro tactical headset cup & boom mic
  S.box(14,16,7,7,'#1d2126',1);S.rect(16,18,3,3,'#454d54');S.rect(20,22,7,1,'#181b1f')
  // Front NVG mount + dual projecting NVG tubes with bright green lenses
  S.box(26,7,5,6,'#16191b',1)
  S.box(30,6,7,4,'#222629',1);S.rect(31,7,4,1,'#4d565e');S.rect(35,7,2,2,'#5ef08a');S.set(35,7,'#b8ffd0')
  S.box(30,11,7,4,'#222629',1);S.rect(31,12,4,1,'#4d565e');S.rect(35,12,2,2,'#5ef08a');S.set(35,12,'#b8ffd0')
 }else{
  let dome=[[5,14,25],[6,11,28],[7,9,30],[8,7,32],[9,7,32],[10,7,32],[11,7,32],[12,7,32],[13,7,32],[14,7,32],[15,8,31],[16,9,29]]
  S.part(dome,tone);S.rect(10,17,17,2,rim);S.box(24,10,8,5,'#18222b',1);S.rect(26,11,5,3,'#76a7b5')
 }
 if(q.sight&&m!=='Tactical helmet'){S.box(27,8,6,5,'#171e23',1);S.rect(31,9,2,2,'#a1eee6')}
 if(q.life<q.max*.3){S.set(14,9,'#111');S.set(15,10,'#111');S.set(15,11,'#111');S.set(16,12,'#111')}
}
function bootIcon(S,q){
 let {c,a,m}=lookOf(q),tone=muteHex(c,.18)
 let tall=m==='Rain boots'||m==='Combat boots'||m==='Winter boots'||m==='Tactical boots',low=m==='Sneakers'
 let one=(x,y,base,back)=>{
  let col=back?shadeHex(base,-.24):base
  let top=low?y+9:tall?y:y+4,sole=m==='Sneakers'?'#eceae2':m==='Rain boots'?shadeHex(col,-.42):'#1a1614'
  // Shaft + rounded ankle + sloped toe facing right
  let rows=[]
  for(let j=top;j<=y+12;j++)rows.push([j,x,x+7])
  for(let j=y+13;j<=y+19;j++){
   let toe=j<y+15?3:j<y+17?1:0
   rows.push([j,x,x+16-toe])
  }
  S.part(rows,col,{light:.3,dark:-.32,line:-.76})
  S.box(x-1,y+20,19,2,sole,0,{light:.18,dark:-.28,line:-.76})
  if(m==='Winter boots'){S.box(x-1,top-1,10,4,a,1,{light:.25});S.rect(x,top-1,8,1,'#fff9eb')}
  if(m==='Hiking boots'){S.rect(x,top,8,2,a);S.box(x+11,y+15,6,5,shadeHex(col,-.32),1)}
  if(m==='Work boots'){S.box(x+11,y+14,6,6,a,1,{light:.2})}
  if(m==='Sneakers'){S.rect(x+3,y+16,8,1,a);S.rect(x+5,y+15,4,1,a);S.rect(x+1,top,3,1,'#bdbab0');S.rect(x+13,y+18,4,2,'#f2f0e8')}
  if(m==='Rain boots'){S.rect(x+2,top+2,1,12,shadeHex(col,.36));S.rect(x,top,8,1,shadeHex(col,-.3))}
  if(m==='Tactical boots'){S.rect(x+1,top+2,2,12,a);S.rect(x+4,y+11,4,2,a)}
  if(!low&&m!=='Rain boots')for(let j=top+2;j<y+15;j+=2)S.rect(x+7,j,2,1,m==='Work boots'||m==='Hiking boots'?'#e6d2a0':'#a9a39a')
  if(low)for(let j=y+12;j<y+16;j+=2)S.rect(x+8,j,2,1,'#9a978e')
  if(q.tread)for(let i=x;i<x+17;i+=3)S.set(i,y+22,'#11161b')
 }
 one(4,4,tone,true);one(16,7,tone,false)
}
function gloveIcon(S,q){
 let {c,a,m}=lookOf(q),tone=muteHex(c,.18),fingerless=m==='Bike gloves',mitt=m==='Winter gloves'
 let one=(x,y,flip,back)=>{
  let X=v=>flip?x+12-v:x+v
  let base=back?shadeHex(tone,-.16):tone
  let cuffTone=m==='Garden gloves'?'#e7e2d2':m==='Winter gloves'?a:m==='Bike gloves'?a:shadeHex(base,-.18)
  let rows=[],fl=fingerless?[3,4,4,3]:[6,8,8,6]
  if(mitt){for(let j=y+1;j<=y+9;j++)rows.push([j,Math.min(X(1),X(10)),Math.max(X(1),X(10))])}
  else for(let f=0;f<4;f++){let fx=f*3;for(let j=y+9-fl[f];j<=y+9;j++)rows.push([j,Math.min(X(fx),X(fx+1)),Math.max(X(fx),X(fx+1))])}
  for(let j=y+9;j<=y+17;j++)rows.push([j,Math.min(X(0),X(10)),Math.max(X(0),X(10))])
  for(let j=y+11;j<=y+16;j++){let t=j<y+13?2:j<y+15?1:0;rows.push([j,Math.min(X(11),X(11+t+1)),Math.max(X(11),X(11+t+1))])}
  S.part(rows,base,{light:.3,dark:-.32,line:-.76})
  S.box(Math.min(X(-1),X(11)),y+18,13,5,cuffTone,0,{light:.22,dark:-.28,line:-.76})
  if(m==='Garden gloves'){S.set(X(4),y+12,a);S.set(X(8),y+14,'#f0d24a');S.set(X(6),y+11,a)}
  if(m==='Work gloves'){S.box(Math.min(X(2),X(9)),y+11,8,4,a,1)}
  if(m==='Leather gloves'){for(let j=y+10;j<y+17;j+=2)S.set(X(10),j,a);S.rect(Math.min(X(2),X(8)),y+18,7,1,a)}
  if(m==='Tactical gloves'){S.box(Math.min(X(0),X(10)),y+8,11,3,a,1)}
  if(m==='Armored gloves'){for(let f=0;f<4;f++)S.rect(Math.min(X(f*3),X(f*3+1)),y+4,2,2,a);S.box(Math.min(X(0),X(10)),y+8,11,3,a,1)}
  if(fingerless){for(let f=0;f<4;f++)S.rect(Math.min(X(f*3),X(f*3+1)),y+9-fl[f],2,2,'#d3a07a');S.rect(Math.min(X(2),X(8)),y+13,7,2,'#3aa36b')}
 }
 one(3,4,false,true);one(22,6,true,false)
}
function vestIcon(S,q){
 let {c,a,m}=lookOf(q),tone=muteHex(c,.18)
 // Front view: shoulder straps, shaped neck opening, curved armholes, body
 let rows=[]
 for(let y=4;y<=8;y++){rows.push([y,9,14]);rows.push([y,25,30])}
 for(let y=9;y<=28;y++){let arm=y<15?Math.max(0,3-Math.floor((y-9)/2)):0,neck=y<14?Math.max(0,5-(y-9)):0
  rows.push([y,6+arm,19-neck]);rows.push([y,20+neck,33-arm])}
 // Join lower torso cleanly
 for(let y=14;y<=28;y++)rows.push([y,19,20])
 S.part(rows,tone,{light:.3,dark:-.32,line:-.76})
 S.rect(19,14,2,14,shadeHex(tone,-.48))
 if(m==='Hi-vis vest'){
  for(let y of [18,23]){S.rect(7,y,12,2,'#cfd4ca');S.rect(21,y,12,2,'#cfd4ca')}
  S.rect(10,5,2,13,'#cfd4ca');S.rect(28,5,2,13,'#cfd4ca');S.box(22,13,5,4,'#bfc6ba',0)
 }else if(m==='Fishing vest'){
  for(let r=0;r<2;r++)for(let s of [8,22])for(let k=0;k<2;k++){S.box(s+k*5,16+r*6,5,5,a,0,{light:.2});S.rect(s+k*5+1,17+r*6,3,1,'#474232')}
  S.set(14,13,'#b8bec4')
 }else if(m==='Hunting vest'){
  S.rect(9,4,5,6,'#2e2c28');S.rect(26,4,5,6,'#2e2c28');S.rect(7,10,26,2,'#2e2c28')
  for(let x=9;x<=15;x+=2)S.rect(x,16,1,3,'#d9b34a'),S.rect(x+15,16,1,3,'#d9b34a')
  S.box(8,21,8,6,shadeHex(tone,-.24),1);S.box(24,21,8,6,shadeHex(tone,-.24),1)
 }else if(m==='Police vest'){
  S.rect(10,4,3,5,'#19222e');S.rect(27,4,3,5,'#19222e')
  S.rect(7,16,26,4,'#e4e8ec');for(let i=0;i<6;i++)S.rect(10+i*4,17,2,2,'#1f2b3b')
  S.box(24,11,4,4,'#dfb84e',1);S.box(8,22,6,5,shadeHex(tone,.14),1);S.box(26,22,6,5,shadeHex(tone,.14),1)
 }else if(m==='Plate carrier'){
  // Beveled chest plate, MOLLE rows and triple mag pouches
  S.box(12,11,16,9,shadeHex(tone,-.1),2,{light:.2})
  for(let y of [15,18,21,24])for(let x=7;x<33;x+=3)S.rect(x,y,2,1,a)
  for(let k=0;k<3;k++)S.box(12+k*6,21,5,7,shadeHex(tone,-.2),1)
  S.rect(10,5,3,6,a);S.rect(27,5,3,6,a)
 }else if(m==='Heavy armor'){
  // Raised throat collar, bulky shoulder pauldrons and segmented plates
  S.box(13,6,14,5,shadeHex(tone,-.18),1,{light:.22})
  S.box(3,5,9,7,a,2,{light:.26});S.box(28,5,9,7,a,2,{light:.26})
  S.box(10,12,20,7,shadeHex(tone,.12),1);for(let y of [20,24])S.rect(7,y,26,2,shadeHex(tone,-.38))
 }else{S.box(10,19,6,5,shadeHex(tone,-.2),1);S.box(24,19,6,5,shadeHex(tone,-.2),1)}
 if(q.extra){S.box(6,23,5,5,'#262b2c',1);S.box(29,23,5,5,'#262b2c',1);S.rect(7,24,3,1,'#b69b64');S.rect(30,24,3,1,'#b69b64')}
 if(q.life<q.max*.3){S.set(15,25,'#6b242a');S.set(16,26,'#6b242a');S.set(14,26,'#6b242a')}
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
 wearPixSheet(S,q,1)
 // Trim to the drawing and centre it on a 40 x 32 canvas so every icon sits in the middle.
 let full=S.canvas(true,0),g=full.getContext('2d'),d=g.getImageData(0,0,40,32).data,x0=40,y0=32,x1=-1,y1=-1
 for(let y=0;y<32;y++)for(let x=0;x<40;x++)if(d[(y*40+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 let t=document.createElement('canvas');t.width=40;t.height=32
 if(x1>=0)t.getContext('2d').drawImage(full,x0,y0,x1-x0+1,y1-y0+1,Math.floor((40-(x1-x0+1))/2),Math.floor((32-(y1-y0+1))/2),x1-x0+1,y1-y0+1)
 gearIcons.set(key,t);return t
}

// ---- lying on the ground (top-down): helmets use a 1:1 low-res sprite matching the worn scale
function helmetGround(q){
 let t=document.createElement('canvas');t.width=28;t.height=28
 let g=t.getContext('2d');g.imageSmoothingEnabled=false
 let spr=helmetSprite(q)
 // Ground drop shadow + loose chin strap curling out below the shell.
 g.fillStyle='#0000005c';g.fillRect(4,6,18,16)
 g.fillStyle='#1b2026';g.fillRect(10,21,1,3);g.fillRect(10,23,6,1);g.fillRect(15,21,1,3)
 g.fillStyle='#8c9296';g.fillRect(12,23,2,2)
 g.drawImage(spr,0,2)
 return t
}
function bootGround(q){
 let {c,a,m}=lookOf(q),tone=muteHex(c,.24),S=pixSheet(28,28)
 // Pair of upright/top-down boots lying staggered on the floor (no sole-up underside).
 let drawBoot=(ox,oy,base)=>{
  let rows=[[0,2,8],[1,1,9]]
  for(let y=2;y<=11;y++)rows.push([y,1,9])
  rows.push([12,1,9],[13,2,8],[14,3,7])
  let B=pixSheet(11,15)
  B.part(rows,base,{light:.3,dark:-.32,line:-.76})
  // Dark ankle opening at the top of the cuff
  B.rect(3,1,5,2,'#14181d')
  if(m==='Rain boots'){
   B.rect(2,0,7,1,shadeHex(base,-.3));B.rect(3,4,1,7,shadeHex(base,.34))
  }else if(m==='Sneakers'){
   B.rect(2,11,7,3,'#eceae2');B.rect(3,6,2,4,a);for(let y=5;y<=9;y+=2)B.rect(4,y,3,1,'#9c9a92')
  }else if(m==='Hiking boots'){
   B.rect(2,1,7,2,a);B.rect(2,11,7,3,'#473322');for(let y=5;y<=9;y+=2)B.rect(4,y,3,1,'#e0cfa8')
  }else if(m==='Winter boots'){
   B.rect(1,0,9,4,a);B.rect(2,0,7,1,'#fff7e6');B.rect(2,11,7,3,'#1a1818')
  }else if(m==='Work boots'){
   B.rect(2,10,7,4,a);B.rect(3,11,4,2,'#5c544d');for(let y=4;y<=8;y+=2)B.rect(4,y,3,1,'#e0c68c')
  }else if(m==='Combat boots'){
   B.rect(2,1,7,2,'#4d4130');for(let y=4;y<=10;y+=2)B.rect(4,y,3,1,'#2a241c')
  }else if(m==='Tactical boots'){
   B.rect(2,4,7,2,a);B.rect(2,8,7,2,a)
  }else{
   B.rect(2,10,7,3,'#262e32');for(let y=4;y<=8;y+=2)B.rect(4,y,3,1,'#cbbb96')
  }
  for(let y=0;y<15;y++)for(let x=0;x<11;x++){let col=B.get(x,y);if(col)S.set(ox+x,oy+y,col)}
 }
 drawBoot(3,3,shadeHex(tone,-.1))
 drawBoot(14,9,tone)
 wearPixSheet(S,q,1)
 return S.canvas(true,0)
}
function gloveGround(q){
 let {c,a,m}=lookOf(q),tone=muteHex(c,.24),S=pixSheet(28,26),mitt=m==='Winter gloves',fingerless=m==='Bike gloves'
 let hand=(x,y,base)=>{
  let rows=[],fl=fingerless?[2,3,3,2]:[4,5,5,4]
  if(mitt){for(let j=0;j<5;j++)rows.push([y-5+j,x+1,x+7])}
  else for(let f=0;f<4;f++){let fx=x+f*2;for(let j=1;j<=fl[f];j++)rows.push([y-j,fx,fx+1])}
  for(let j=0;j<6;j++)rows.push([y+j,x,x+7])
  for(let j=1;j<5;j++)rows.push([y+j,x+8,x+9])
  for(let j=6;j<9;j++)rows.push([y+j,x,x+7])
  S.part(rows,base,{light:.28,dark:-.32,line:-.76})
  let cuff=m==='Garden gloves'?'#e7e2d2':m==='Winter gloves'?a:m==='Bike gloves'?a:shadeHex(base,-.28)
  S.rect(x,y+6,8,3,cuff)
  if(fingerless)for(let f=0;f<4;f++)S.rect(x+f*2,y-fl[f],2,1,'#d3a07a')
  if(m==='Garden gloves'){S.set(x+3,y+2,a);S.set(x+5,y+3,'#f0d24a')}
  if(m==='Armored gloves'||m==='Tactical gloves')S.rect(x+1,y,6,2,a)
 }
 hand(3,8,tone);hand(15,13,shadeHex(tone,-.18))
 wearPixSheet(S,q,1)
 return S.canvas(true,0)
}
function gearGround(q){
 let key=gearKey(q,'g')
 if(gearIcons.has(key))return gearIcons.get(key)
 let t=q.slot==='helmet'?helmetGround(q):q.slot==='boots'?bootGround(q):q.slot==='gloves'?gloveGround(q):vestGround(q)
 gearIcons.set(key,t);return t
}
function vestGround(q){
 let {c,a,m}=lookOf(q),tone=muteHex(c,.24),S=pixSheet(30,30),rows=[]
 // Flat open vest lying on the ground (1:1 crisp low-res sprite).
 for(let y=4;y<=25;y++){
  let arm=y>=8&&y<=14?Math.round(3*Math.sin((y-8)/6*pi)):0,neck=y<9?1:0
  if(y<8){rows.push([y,5,9]);rows.push([y,20,24]);continue}
  rows.push([y,2+arm,neck?9:27-arm])
  if(neck)rows.push([y,20,27-arm])
 }
 S.part(rows,tone,{light:.28,dark:-.32,line:-.76})
 S.rect(10,9,10,16,shadeHex(tone,-.38));S.rect(9,9,1,16,shadeHex(tone,-.62));S.rect(20,9,1,16,shadeHex(tone,-.62))
 if(m==='Hi-vis vest'){S.rect(3,16,6,2,'#cfd4ca');S.rect(21,16,6,2,'#cfd4ca');S.rect(10,16,10,2,'#969c92')}
 else if(m==='Fishing vest'){for(let y of [12,18])S.box(4,y,4,4,a,0,{light:.15}),S.box(22,y,4,4,a,0,{light:.15})}
 else if(m==='Hunting vest'){S.rect(5,4,4,4,'#2e2c28');S.rect(21,4,4,4,'#2e2c28');for(let y of [14,17,20])S.set(5,y,'#d9b34a'),S.set(24,y,'#d9b34a')}
 else if(m==='Police vest'){S.rect(11,12,8,3,'#e4e8ec');S.set(23,12,'#dfb84e')}
 else if(m==='Plate carrier'||m==='Heavy armor'){for(let y of [12,16,20])for(let x=4;x<9;x+=2)S.set(x,y,a),S.set(x+18,y,a)}
 if(m==='Heavy armor'){S.box(3,4,6,5,a,1);S.box(21,4,6,5,a,1)}
 wearPixSheet(S,q,1)
 return S.canvas(true,0)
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
