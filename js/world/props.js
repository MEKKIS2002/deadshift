function searchable(x,y,w,h,name,tone){
 furnitureLoot.push({x:x+w/2,y:y+h/2,w,h,name,tone})
}
// Pull a colour toward a dirty, desaturated grey so old props sit in the grim palette.
function grim(tone,k=.38){
 let m=/^#([0-9a-f]{6})/i.exec(tone);if(!m)return tone
 let n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255,l=(r+g+b)/3
 let f=v=>Math.round((v+(l-v)*k)*(1-k*.35)+40*k*.35)
 return '#'+[f(r),f(g),f(b)].map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('')+(tone.length>7?tone.slice(7):'')
}
// ---- Pixel-art furniture primitives & cached 1:1 pixSheet micro-props (matching gear/weapons style)
const furnSprites=new Map()
function furnSprite(key,w,h,paint,shadow=false){
 let hit=furnSprites.get(key);if(hit)return hit
 let S=pixSheet(w,h);paint(S)
 let out=S.canvas(shadow,0);furnSprites.set(key,out);return out
}
function stampProp(spr,x,y,a=0){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(a)ctx.rotate(a)
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(spr,-Math.floor(spr.width/2),-Math.floor(spr.height/2))
 ctx.imageSmoothingEnabled=sm;ctx.restore()
}
// Beveled pixel-art surface with tinted dark ink outline, top-left highlight, bottom-right shadow
// and deterministic material grain (wood, metal, fabric, stone, enamel).
function pixPanel(x,y,w,h,base,{shadow=true,cut=0,mat='auto',seed,light=.26,dark=-.30,line=-.74,grimAmt=0}={}){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h)
 if(w<3||h<3)return
 let tone=grimAmt?grim(base,grimAmt):base
 let ink=shadeHex(tone,line),hi=shadeHex(tone,light),lo=shadeHex(tone,dark),midDk=shadeHex(tone,-.14),midHi=shadeHex(tone,.12)
 let R=seeded((seed??(x*131+y*37+w*17+h*11))+7)
 if(shadow)box(x+2,y+3,w+1,h+1,'#05091172')
 // Outer crisp 1px dark silhouette
 if(cut){
  box(x+1,y,w-2,h,ink);box(x,y+1,w,h-2,ink)
  box(x+1,y+1,w-2,h-2,tone)
 }else{
  box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,tone)
 }
 let ix=x+1,iy=y+1,iw=w-2,ih=h-2
 if(iw>2&&ih>2){
  // Material surface grain inside the panel
  let m=mat==='auto'?(w>h&&h<=36?'wood':'stone'):mat
  if(m==='wood'){
   let hz=iw>=ih,step=Math.max(4,Math.min(7,Math.floor((hz?ih:iw)/3)||4))
   if(hz){
    for(let j=step;j<ih-1;j+=step){
     if(j%2===0)box(ix,iy+j-step,iw,step,j%(step*2)?midHi+'22':midDk+'33')
     box(ix+1,iy+j,iw-2,1,ink+'88');box(ix+1,iy+j+1,iw-2,1,hi+'28')
    }
    for(let k=0;k<Math.min(40,iw*ih/48);k++){
     let gx=ix+2+Math.floor(R()*Math.max(1,iw-8)),gy=iy+1+Math.floor(R()*Math.max(1,ih-2))
     box(gx,gy,2+Math.floor(R()*6),1,R()<.65?midDk+'55':hi+'33')
    }
   }else{
    for(let i=step;i<iw-1;i+=step){
     if(i%2===0)box(ix+i-step,iy,step,ih,i%(step*2)?midHi+'22':midDk+'33')
     box(ix+i,iy+1,1,ih-2,ink+'88');box(ix+i+1,iy+1,1,ih-2,hi+'28')
    }
    for(let k=0;k<Math.min(40,iw*ih/48);k++){
     let gx=ix+1+Math.floor(R()*Math.max(1,iw-2)),gy=iy+2+Math.floor(R()*Math.max(1,ih-8))
     box(gx,gy,1,2+Math.floor(R()*6),R()<.65?midDk+'55':hi+'33')
    }
   }
  }else if(m==='metal'){
   // Subtle brushed sheen band + corner rivets + weathered flecks
   box(ix+2,iy+2,iw-4,Math.max(1,Math.floor(ih*.22)),hi+'26')
   if(iw>=14&&ih>=14){
    for(let [rx,ry] of [[ix+2,iy+2],[ix+iw-4,iy+2],[ix+2,iy+ih-4],[ix+iw-4,iy+ih-4]]){
     box(rx,ry,2,2,ink+'aa');box(rx,ry,1,1,hi+'aa')
    }
   }
   for(let k=0;k<Math.min(35,iw*ih/60);k++){
    let gx=ix+2+Math.floor(R()*Math.max(1,iw-5)),gy=iy+2+Math.floor(R()*Math.max(1,ih-5))
    box(gx,gy,1+Math.floor(R()*3),1,R()<.5?midDk+'44':R()<.8?hi+'28':'#5a342044')
   }
  }else if(m==='fabric'){
   for(let k=0;k<Math.min(45,iw*ih/35);k++){
    let gx=ix+2+Math.floor(R()*Math.max(1,iw-4)),gy=iy+2+Math.floor(R()*Math.max(1,ih-4))
    box(gx,gy,1+Math.floor(R()*2),1,R()<.55?midDk+'48':hi+'2a')
   }
  }else if(m==='enamel'){
   box(ix+2,iy+2,iw-4,2,hi+'55')
   if(iw>10&&ih>10)box(ix+3,iy+4,Math.max(2,Math.floor(iw*.35)),1,'#ffffff38')
  }else{
   for(let k=0;k<Math.min(40,iw*ih/45);k++){
    let gx=ix+2+Math.floor(R()*Math.max(1,iw-5)),gy=iy+2+Math.floor(R()*Math.max(1,ih-4))
    box(gx,gy,1+Math.floor(R()*3),1,R()<.55?midDk+'4a':hi+'2c')
   }
  }
  // Directional bevel (top-left light, bottom-right shadow)
  box(ix+(cut?1:0),iy,iw-(cut?2:0),1,hi)
  box(ix,iy+(cut?1:0),1,ih-(cut?2:0),midHi)
  box(ix+(cut?1:0),iy+ih-1,iw-(cut?2:0),1,lo)
  box(ix+iw-1,iy+(cut?1:0),1,ih-(cut?2:0),lo)
  if(ih>8)box(ix+1,iy+ih-2,iw-2,1,midDk+'66')
 }
}
function counter(x,y,w,h,tone,mat='auto'){
 tone=grim(tone,.32)
 pixPanel(x,y,w,h,tone,{shadow:true,mat,seed:x*31+y*17})
 // Subtle chipped edge & occasional weathered blood handprint/smudge.
 if(w>16&&h>14&&wallHash(x,y)<.18){box(x+1,y+1,2,1,'#0b1015');box(x+w-3,y+h-2,2,1,'#0b1015')}
 if(w>22&&h>14&&wallHash(x,y)<.11){let u=x+4+wallHash(y,x)*(w-14);for(let j=0;j<4;j++)box(u+j*2,y+2+(j%2),1,4-(j%2),'#4e0f10aa');box(u-1,y+6,9,2,'#4e0f1099')}
}
function cargoCrate(x,y,w,h,col='#996c40'){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h)
 let tone=grim(col,.26),ink=shadeHex(tone,-.74),hi=shadeHex(tone,.28),lo=shadeHex(tone,-.34),frame=shadeHex(tone,-.18)
 pixPanel(x,y,w,h,tone,{shadow:true,mat:'wood',seed:x*19+y*23})
 // Recessed interior planks framed by outer timber rails
 let pad=Math.min(4,Math.floor(Math.min(w,h)/7))
 if(w>16&&h>16){
  box(x+pad,y+pad,w-pad*2,h-pad*2,ink)
  box(x+pad+1,y+pad+1,w-pad*2-2,h-pad*2-2,tone)
  let hz=w>=h
  if(hz)for(let i=pad+5;i<w-pad-3;i+=6){box(x+i,y+pad+1,1,h-pad*2-2,lo);box(x+i+1,y+pad+1,1,h-pad*2-2,hi+'44')}
  else for(let j=pad+5;j<h-pad-3;j+=6){box(x+pad+1,y+j,w-pad*2-2,1,lo);box(x+pad+1,y+j+1,w-pad*2-2,1,hi+'44')}
  // Outer mitered frame highlight & steel corner brackets with nails
  box(x+pad+1,y+pad+1,w-pad*2-2,1,lo+'88')
  box(x+pad+1,y+h-pad-2,w-pad*2-2,1,hi+'55')
  for(let [bx,by] of [[x+1,y+1],[x+w-5,y+1],[x+1,y+h-5],[x+w-5,y+h-5]]){
   box(bx,by,4,4,'#2d3338');box(bx,by,4,1,'#626c74');box(bx+1,by+1,2,2,'#191e22');box(bx+1,by+1,1,1,'#9aa4ac')
  }
  // Center shipping stencil / manifest tag
  if(w>=24&&h>=22){
   let lx=x+Math.floor(w*.28),ly=y+Math.floor(h*.28),lw=Math.min(13,w-pad*2-6),lh=Math.min(9,h-pad*2-6)
   if(lw>=7&&lh>=5){
    box(lx,ly,lw,lh,'#1e1915');box(lx+1,ly+1,lw-2,lh-2,'#cfc09e')
    box(lx+2,ly+2,lw-5,1,'#564637');if(lh>=7)box(lx+2,ly+4,Math.max(2,lw-7),1,'#7c3a2b')
   }
  }
 }
 // Strapping bands for larger crates
 if(w>=36){for(let sx of [x+8,x+w-10]){box(sx,y+1,2,h-2,'#363a3e');box(sx,y+1,1,h-2,'#82898e66')}}
}
// Cached 1:1 pixSheet cash register / POS terminal
function registerSprite(){
 return furnSprite('register',20,18,S=>{
  // Cash drawer base
  S.box(1,7,18,10,'#3b444b',1,{light:.26,dark:-.34,line:-.78})
  S.rect(3,14,14,2,'#1c2227');S.rect(8,14,4,1,'#b5bec2')
  // Upper sloped screen & keypad housing
  S.box(2,1,16,9,'#546169',1,{light:.30,dark:-.32,line:-.78})
  // Glowing LCD display
  S.rect(4,2,10,4,'#0d1e22');S.rect(5,3,8,2,'#1e4a4c');S.rect(6,3,5,1,'#84f5c8')
  // Paper receipt curling from left slot
  S.rect(14,1,3,5,'#ded8c5');S.set(15,2,'#7c786e');S.set(15,4,'#7c786e')
  // Keypad grid
  for(let r=0;r<2;r++)for(let k=0;k<4;k++)S.set(4+k*3,7+r*2,k===3?'#c9684a':'#cfd6ce')
 },true)
}
function register(x,y){stampProp(registerSprite(),x,y)}
// Cached 1:1 pixSheet potted plant (healthy & wilted variants)
function plantSprite(wilted=false){
 return furnSprite(wilted?'plant_dry':'plant_live',24,24,S=>{
  // Terracotta pot rim & dark potting soil
  let pot=[[6,9,14],[7,7,16],[8,6,17],[9,6,17],[10,5,18],[11,5,18],[12,5,18],[13,5,18],[14,6,17],[15,6,17],[16,7,16],[17,9,14]]
  S.part(pot,'#8c543c',{light:.30,dark:-.34,line:-.76})
  let soil=[[8,9,14],[9,8,15],[10,7,16],[11,7,16],[12,7,16],[13,7,16],[14,8,15],[15,9,14]]
  S.part(soil,'#241913',{light:.14,dark:-.3,line:-.7})
  let pal=wilted?FOL_PALS.dry:FOL_PALS.oak,R=seeded(wilted?71:29)
  // Radiating botanical palm/fern leaves tapering cleanly from central rosette
  let n=wilted?7:9
  for(let k=0;k<n;k++){
   let a=k*(pi*2/n)+(R()-.5)*.35,len=wilted?(4.5+R()*3):(6.5+R()*3.5)
   for(let s=1.5;s<=len;s+=.75){
    let t=s/len,w=t<.35?1.5:t<.75?1.2:.6
    let lx=11.5+Math.cos(a)*s,ly=11.5+Math.sin(a)*s
    for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
     if(Math.hypot(ox,oy)<=w){
      let shade=oy<0||ox<0?(t>.5?pal[4]:pal[3]):pal[2]
      S.set(lx+ox,ly+oy,shade)
     }
    }
    if(t>.2&&t<.85)S.set(lx,ly,pal[5])
   }
  }
  S.set(11,11,pal[1]);S.set(12,11,pal[3]);S.set(11,12,pal[2])
 },true)
}
function plant(x,y,wilted=false){stampProp(plantSprite(wilted),x,y)}
// Cached 1:1 pixSheet chairs, monitors, keyboards, toilets, water cooler, drums, tires
function chairSprite(col='#343c44',style='office'){
 return furnSprite('chair:'+style+':'+col,18,18,S=>{
  let tone=muteHex(col,.22)
  if(style==='stool'){
   let rows=[[3,6,11],[4,4,13],[5,3,14]]
   for(let y=6;y<=11;y++)rows.push([y,2,15])
   rows.push([12,3,14],[13,4,13],[14,6,11])
   S.part(rows,'#8b949a',{light:.34,dark:-.34,line:-.78})
   let pad=[[5,6,11],[6,5,12],[7,4,13],[8,4,13],[9,4,13],[10,4,13],[11,5,12],[12,6,11]]
   S.part(pad,tone,{light:.30,dark:-.32,line:-.76})
   S.rect(6,6,3,1,shadeHex(tone,.42))
  }else if(style==='wood'){
   S.box(2,2,14,13,tone,1,{light:.28,dark:-.32,line:-.78})
   S.box(2,12,14,4,shadeHex(tone,-.14),0,{light:.22,dark:-.34,line:-.78})
   S.rect(4,4,10,7,shadeHex(tone,.08));S.rect(4,13,10,1,shadeHex(tone,.26))
  }else{
   // 5-star caster feet peeking out
   for(let [cx,cy] of [[2,3],[14,3],[2,14],[14,14],[8,1]])S.rect(cx,cy,2,2,'#191e23')
   // Cushioned seat + curved contoured backrest & side armrests
   S.box(3,3,12,11,tone,2,{light:.28,dark:-.32,line:-.78})
   S.box(2,11,14,5,shadeHex(tone,-.16),1,{light:.24,dark:-.34,line:-.8})
   S.box(2,5,2,7,'#22272c',0);S.box(14,5,2,7,'#22272c',0)
   S.rect(5,5,8,2,shadeHex(tone,.22))
  }
 },true)
}
function armchairSprite(col='#a88b3a'){
 return furnSprite('armchair:'+col,28,28,S=>{
  let tone=muteHex(col,.22),dk=shadeHex(tone,-.20),hi=shadeHex(tone,.26)
  // Deep seat cushion
  S.box(4,4,20,19,tone,2,{light:.26,dark:-.32,line:-.78})
  // Side padded armrests
  S.box(1,3,6,22,dk,1,{light:.28,dark:-.34,line:-.78})
  S.box(21,3,6,22,dk,1,{light:.28,dark:-.34,line:-.78})
  // Bolstered backrest across top
  S.box(3,1,22,7,shadeHex(tone,-.12),1,{light:.30,dark:-.34,line:-.78})
  // Cushion seam & subtle tuft dimples
  S.rect(8,10,12,1,hi+'88');S.set(11,14,shadeHex(tone,-.42));S.set(16,14,shadeHex(tone,-.42))
 },true)
}
function monitorSprite(on=true,wide=false){
 let w=wide?28:22
 return furnSprite('mon:'+(on?1:0)+':'+w,w,14,S=>{
  // Rear monitor stand foot
  S.box(Math.floor(w/2)-4,1,8,4,'#1c2228',0,{light:.2,dark:-.3,line:-.78})
  // Beveled monitor frame
  S.box(1,3,w-2,10,'#2a3138',1,{light:.28,dark:-.36,line:-.8})
  // Screen glass recess
  let scr=on?'#244c54':'#10171d'
  S.rect(3,5,w-6,6,scr)
  if(on){
   S.rect(4,6,Math.floor((w-8)*.65),1,'#7cdbc0')
   S.rect(4,8,Math.floor((w-8)*.45),1,'#4fa39a')
   S.rect(w-6,6,2,3,'#9be3e8')
  }else{
   S.rect(4,6,5,1,'#2d3e46');S.set(w-5,9,'#3a4852')
  }
  // Power LED
  S.set(w-4,11,on?'#68f09a':'#9c3a32')
 },true)
}
function keyboardSprite(w=20){
 return furnSprite('kb:'+w,w+6,8,S=>{
  S.box(1,1,w-2,6,'#3a4046',0,{light:.26,dark:-.32,line:-.78})
  for(let k=3;k<w-4;k+=3){S.set(k,3,'#889094');S.set(k,5,'#757d82')}
  S.rect(Math.floor(w/2)-3,5,6,1,'#969ea2')
  // Mouse on pad to the right
  S.box(w,2,5,5,'#1d2228',0,{light:.18,dark:-.3,line:-.78})
  S.rect(w+1,3,3,3,'#687076');S.set(w+2,3,'#aeb6bc')
 },true)
}
function toiletSprite(){
 return furnSprite('toilet',28,20,S=>{
  // Rear porcelain cistern tank
  S.box(1,2,9,16,'#b8bdb8',1,{light:.30,dark:-.28,line:-.76})
  S.rect(4,8,2,4,'#7a858c');S.set(4,9,'#e8eeea')
  // Shaped oval bowl & seat rim
  let bowl=[[3,11,22],[4,10,24],[5,9,25],[6,9,26],[7,9,26],[8,9,26],[9,9,26],[10,9,26],[11,9,26],[12,9,26],[13,9,26],[14,9,25],[15,10,24],[16,11,22]]
  S.part(bowl,'#ced1c9',{light:.32,dark:-.30,line:-.76})
  let inner=[[6,13,21],[7,12,22],[8,12,23],[9,12,23],[10,12,23],[11,12,23],[12,12,22],[13,13,21]]
  S.part(inner,'#5d717a',{light:-.18,dark:-.35,line:-.55})
  S.rect(14,8,4,2,'#8da8b3');S.set(15,8,'#d0e8f0')
 },true)
}
function coolerSprite(){
 return furnSprite('cooler',24,24,S=>{
  S.box(2,2,20,20,'#b8c0c4',2,{light:.30,dark:-.30,line:-.78})
  S.rect(6,17,12,3,'#253038');S.rect(9,18,2,2,'#c84a3c');S.rect(13,18,2,2,'#4a92c8')
  // Translucent blue water jug on top
  let jug=[[4,8,15],[5,6,17],[6,5,18],[7,5,18],[8,5,18],[9,5,18],[10,5,18],[11,5,18],[12,6,17],[13,8,15]]
  S.part(jug,'#5898b8',{light:.36,dark:-.28,line:-.72})
  S.rect(7,6,4,2,'#c4eefc');S.rect(7,8,2,3,'#92d4ec');S.set(14,10,'#3b6e88')
 },true)
}
function drumSprite(col='#8a4c32'){
 return furnSprite('drum:'+col,22,22,S=>{
  let tone=muteHex(col,.22)
  let rows=[[2,7,14],[3,5,16],[4,4,17],[5,3,18],[6,3,18],[7,2,19],[8,2,19],[9,2,19],[10,2,19],[11,2,19],[12,2,19],[13,2,19],[14,2,19],[15,3,18],[16,3,18],[17,4,17],[18,5,16],[19,7,14]]
  S.part(rows,tone,{light:.32,dark:-.34,line:-.8})
  let lid=[[5,8,13],[6,6,15],[7,5,16],[8,5,16],[9,5,16],[10,5,16],[11,5,16],[12,5,16],[13,5,16],[14,5,16],[15,6,15],[16,8,13]]
  S.part(lid,shadeHex(tone,-.18),{light:.18,dark:-.28,line:-.65})
  // Twin bung caps & rust highlight
  S.box(12,7,3,3,'#2a3036',0);S.set(13,8,'#9ea6ac')
  S.box(7,12,2,2,'#262b30',0);S.rect(7,7,3,1,shadeHex(tone,.36))
 },true)
}
function tireSprite(){
 return furnSprite('tire',20,20,S=>{
  let rows=[[2,6,13],[3,4,15],[4,3,16],[5,2,17],[6,2,17],[7,2,17],[8,2,17],[9,2,17],[10,2,17],[11,2,17],[12,2,17],[13,2,17],[14,2,17],[15,3,16],[16,4,15],[17,6,13]]
  S.part(rows,'#282c30',{light:.24,dark:-.34,line:-.84})
  // Tread notches around rim
  for(let [tx,ty] of [[7,2],[12,2],[7,17],[12,17],[2,7],[2,12],[17,7],[17,12]])S.set(tx,ty,'#121518')
  // Steel wheel rim & lug bolts
  let hub=[[6,7,12],[7,6,13],[8,6,13],[9,6,13],[10,6,13],[11,6,13],[12,6,13],[13,7,12]]
  S.part(hub,'#6a7278',{light:.30,dark:-.32,line:-.76})
  S.rect(9,9,2,2,'#262c30');S.set(8,7,'#c4ccd0');S.set(11,12,'#363c42')
 },true)
}
function drawOriented(x,y,w,h,face,paint){
 if(!face||face==='S')return paint(x,y,w,h)
 let cx=x+w/2,cy=y+h/2,ang=face==='N'?pi:face==='W'?pi/2:-pi/2
 let L=face==='N'?w:h,D=face==='N'?h:w
 rot(cx,cy,ang,()=>paint(-L/2,-D/2,L,D))
}
// Shared complex furniture builders used across Precinct, Bank, Interiors, and Homes
function drawLockerRow(x,y,n,wEach,h,tone,face='S'){
 let W=n*wEach,L=face==='E'||face==='W'?h:W,D=face==='E'||face==='W'?W:h
 drawOriented(Math.round(x),Math.round(y),L,D,face,(ox,oy)=>{
  let base=grim(tone,.26),ink=shadeHex(base,-.74),hi=shadeHex(base,.28)
  pixPanel(ox,oy,W,h,base,{shadow:true,mat:'metal',seed:Math.round(x*13+y*7)})
  for(let j=0;j<n;j++){
   let u=ox+j*wEach
   if(j){box(u,oy+1,1,h-2,ink);box(u+1,oy+1,1,h-2,hi+'55')}
   let dw=wEach-4
   if(dw>=6){
    for(let k=0;k<3;k++){box(u+3,oy+4+k*3,dw-2,1,ink);box(u+3,oy+5+k*3,dw-2,1,hi+'40')}
    box(u+wEach-6,oy+Math.floor(h*.55),3,5,ink);box(u+wEach-5,oy+Math.floor(h*.55)+1,1,3,'#c9d0cc')
    box(u+3,oy+h-6,Math.min(7,dw-3),2,'#c7bd9a')
   }
  }
 })
}
function drawFilingCabinet(x,y,dirOrV,tone='#5d6870'){
 if(typeof dirOrV==='string'){
  let w=dirOrV==='E'||dirOrV==='W'?26:58,h=dirOrV==='E'||dirOrV==='W'?58:26
  return drawOriented(x,y,w,h,dirOrV,(ox,oy)=>drawFilingCabinet(ox,oy,false,tone))
 }
 let w=dirOrV?26:58,h=dirOrV?58:26,base=grim(tone,.25),ink=shadeHex(base,-.74),hi=shadeHex(base,.28)
 pixPanel(x,y,w,h,base,{shadow:true,mat:'metal',seed:x*17+y*29})
 for(let k=1;k<3;k++){
  if(dirOrV){box(x+1,y+k*19,w-2,1,ink);box(x+1,y+k*19+1,w-2,1,hi+'55')}
  else{box(x+k*19,y+1,1,h-2,ink);box(x+k*19+1,y+1,1,h-2,hi+'55')}
 }
 for(let k=0;k<3;k++){
  if(dirOrV){
   box(x+7,y+6+k*19,12,4,ink);box(x+8,y+7+k*19,10,2,'#c8cabf')
   box(x+9,y+12+k*19,8,2,'#262d34');box(x+10,y+12+k*19,6,1,'#a8b0b4')
  }else{
   box(x+5+k*19,y+6,8,5,ink);box(x+6+k*19,y+7,6,3,'#c8cabf')
   box(x+6+k*19,y+18,6,3,'#262d34');box(x+7+k*19,y+19,4,1,'#a8b0b4')
  }
 }
}
function drawFridge(x,y,w,h,tone='#9aa4a4'){
 let base=grim(tone,.18),ink=shadeHex(base,-.74),hi=shadeHex(base,.30),lo=shadeHex(base,-.30)
 pixPanel(x,y,w,h,base,{shadow:true,cut:1,mat:'enamel',seed:x*11+y*19})
 // Top vent grille & corner hinge caps
 box(x+4,y+3,w-8,3,lo);for(let k=6;k<w-6;k+=4)box(x+k,y+4,2,1,ink)
 box(x+3,y+h-7,w-6,2,ink);box(x+3,y+h-5,w-6,1,hi)
 // Chrome handle bar along front edge
 box(x+6,y+h-4,Math.min(18,w-12),2,'#2a3036');box(x+7,y+h-4,Math.min(16,w-14),1,'#e2e8e8')
 // Tiny sticky note & magnet
 if(w>=30&&h>=26){box(x+w-12,y+10,6,6,'#d8c258');box(x+w-10,y+10,2,1,'#a83c32')}
}
function drawVendingProp(x,y,w,h,col='#823532'){
 let base=grim(col,.2),ink=shadeHex(base,-.78),hi=shadeHex(base,.28)
 pixPanel(x,y,w,h,base,{shadow:true,cut:1,mat:'metal',seed:x*23+y*13})
 // Illuminated glass display panel
 let gw=Math.max(12,w-16),gh=Math.max(14,h-24)
 box(x+3,y+4,gw,gh,'#0c141c');box(x+4,y+5,gw-2,gh-2,'#213a46')
 let cans=['#d95848','#e8c258','#56b87a','#5a9ad8','#d98a4a']
 for(let r=0;r<3&&5+r*10<gh-4;r++){
  let ry=y+7+r*10
  for(let k=0;k*5+6<gw-2;k++)box(x+6+k*5,ry,3,6,cans[(r*3+k)%cans.length])
  box(x+4,ry+6,gw-2,1,'#8da0a6')
 }
 box(x+5,y+5,2,gh-3,'#d0f4ff44')
 // Side keypad & coin return + bottom pickup chute
 box(x+w-11,y+5,8,16,'#181e24');box(x+w-10,y+7,6,4,'#42685a');box(x+w-9,y+8,4,1,'#7df5b8')
 for(let r=0;r<3;r++)for(let k=0;k<2;k++)box(x+w-9+k*3,y+13+r*2,2,1,'#9ea6ac')
 box(x+4,y+h-14,gw,9,'#10151b');box(x+5,y+h-13,gw-2,2,'#5e6870')
}
function drawServerRack(x,y,w,h){
 pixPanel(x,y,w,h,'#252c33',{shadow:true,mat:'metal',seed:x*7+y*19})
 box(x+3,y+3,w-6,h-6,'#11171d')
 let n=Math.max(3,Math.floor((h-8)/8))
 for(let i=0;i<n;i++){
  let ry=y+5+i*8
  box(x+4,ry,w-8,6,'#1d252d');box(x+4,ry,w-8,1,'#46525c')
  for(let k=10;k<w-10;k+=4)box(x+k,ry+2,2,2,'#0c1014')
  box(x+6,ry+2,2,2,i%3===0?'#5ef08a':i%3===1?'#ffc84a':'#56c8f5')
 }
}
function drawGeneratorProp(x,y,w,h){
 // Steel skid pad with hazard chevrons
 pixPanel(x-6,y-6,w+12,h+12,'#464c4f',{shadow:true,mat:'metal',seed:x+y})
 for(let k=0;k<w+6;k+=10){box(x-3+k,y-4,5,2,'#c9a238');box(x-3+k,y+h+2,5,2,'#c9a238')}
 // Olive industrial cowling
 pixPanel(x,y,w,h,'#5a6634',{shadow:false,cut:1,mat:'metal',seed:x*3+y})
 // Radiator vent louvers
 for(let k=0;k<5;k++){box(x+5+k*6,y+7,4,16,'#1c2214');box(x+5+k*6,y+7,4,1,'#7d8b4e')}
 // Exhaust pipe & control panel with gauges
 box(x+w-14,y+6,10,16,'#20262b');box(x+w-12,y+8,6,5,'#355a52');box(x+w-11,y+9,3,2,'#84f5b0')
 box(x+w-12,y+15,2,2,'#d9523a');box(x+w-8,y+15,2,2,'#d9c452')
 box(x+6,y+h-9,18,5,'#2a301a');box(x+w-12,y+h-8,6,4,'#9e3e2c')
 label('GEN',x+Math.floor(w*.45),y+h-4,7,'#dcd7a8','center')
}
function drawSafeProp(x,y,w,h){
 pixPanel(x,y,w,h,'#3a4147',{shadow:true,cut:1,mat:'metal',seed:x+y*5})
 box(x+4,y+4,w-8,h-8,'#1b2026');box(x+5,y+5,w-10,h-10,'#464e55')
 box(x+5,y+5,w-10,1,'#7c868e')
 // Combination dial & steel spoke handle
 let cx=x+Math.floor(w/2),cy=y+Math.floor(h/2)
 dot(cx,cy,7,'#161b20');dot(cx,cy,5,'#7a848c');dot(cx,cy,2.5,'#22282e');box(cx-1,cy-5,2,3,'#e0e6e8')
 box(cx-8,cy-1,16,2,'#262c32');box(cx-1,cy-8,2,16,'#262c32')
 box(cx-7,cy-1,14,1,'#aeb6bc')
}
function medCross(x,y,s,col){
 box(x-s,y-s*.32,2*s,s*.64,col);box(x-s*.32,y-s,s*.64,s*2,col)
}
function marketShelfSprite(w,h,kind,seed=0){
 return furnSprite('mshelf|'+w+'|'+h+'|'+kind+'|'+seed,w,h,S=>{
  let cols=[
   ['#9e4238','#c9a24b','#486e46','#b56b34'],
   ['#b8b5a2','#44788c','#856444','#9c453e'],
   ['#3e7a64','#4a6c94','#9e5c3e','#bd9642'],
   ['#a63e38','#cc822e','#567d38','#a8a448'],
   ['#8c6642','#46756b','#6d7da6','#b58842']
  ][kind%5]
  let R=seeded(kind*193+seed*37+w*11+h)
  // Heavy steel gondola frame + endcap bumper trim
  S.box(0,0,w,h,'#4a525a',1,{light:.24,dark:-.34,line:-.8})
  let capCol=kind===3?'#3b6142':'#8f4332'
  S.box(2,1,w-4,3,capCol,0,{light:.2,dark:-.3,line:-.72})
  S.box(2,h-4,w-4,3,capCol,0,{light:.2,dark:-.3,line:-.72})
  // Central vertical spine dividing west-facing & east-facing aisle bays
  let mid=Math.floor(w/2)-1
  S.rect(mid,4,2,h-8,'#1b2128');S.rect(mid,4,1,h-8,'#6a747d')
  // Left & Right aisle bay recesses (4 shelves high)
  for(let sideX of [2,mid+2]){
   let bw=sideX<mid?mid-2:w-2-sideX
   S.rect(sideX,4,bw,h-8,'#14191f')
   for(let sy=4;sy<h-6;sy+=11){
    S.rect(sideX,sy,bw,10,'#182028')
    if(kind===3){
     // Slatted wooden produce crates filled with 2-3px crisp pixel fruit & greens
     S.box(sideX+1,sy+1,bw-2,8,'#5c432c',0,{light:.18,dark:-.32,line:-.72})
     for(let py=sy+2;py<sy+8;py+=3)for(let px=sideX+2;px<sideX+bw-3;px+=3){
      if(R()<.15)continue
      let fc=cols[Math.floor(R()*4)]
      S.rect(px,py,2,2,fc);S.set(px,py,shadeHex(fc,.36));S.set(px+1,py+1,shadeHex(fc,-.34))
     }
    }else if(kind===0||kind===2){
     // Canned tins (0) & glass bottles (2) with silver/capped highlights
     for(let px=sideX+1;px<sideX+bw-3;px+=4){
      if(R()<.14)continue
      let cc=cols[Math.floor(R()*4)],tall=kind===2?8:7
      S.box(px,sy+1,3,tall,cc,0,{light:.24,dark:-.32,line:-.72})
      S.set(px+1,sy+2,kind===2?'#e2ecf0':'#cfd6d8')
     }
    }else{
     // Packaged boxes, cereal cartons & foil bags
     for(let px=sideX+1;px<sideX+bw-3;px+=5){
      if(R()<.14)continue
      let pw=px+5<=sideX+bw-1?4:3,cc=cols[Math.floor(R()*4)]
      S.box(px,sy+1,pw,8,cc,0,{light:.26,dark:-.32,line:-.74})
      S.rect(px+1,sy+3,Math.max(1,pw-2),2,shadeHex(cc,.36))
     }
    }
    // Shelf divider rail + subtle yellow price tag tick on aisle edge
    S.rect(sideX,sy+10,bw,1,'#7d858c')
    let tagX=sideX<mid?sideX:sideX+bw-3
    S.rect(tagX,sy+10,3,1,'#e2c46d')
   }
  }
 },true)
}
function products(x,y,w,h,kind){
 let sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false
 ctx.drawImage(marketShelfSprite(w,h,kind,(x*7+y*13)&7),Math.round(x),Math.round(y))
 ctx.imageSmoothingEnabled=sm
}
// Every exterior edge is shared by the roof, lighting mask, walls and doorways.
// Edge numbers refer to the point at the start of each edge, in plan coordinates.
function civicShell(b){
 let {x,y,w,h,name}=b
 let plan={
 'Clinic':[[[0,62],[69,62],[69,0],[308,0],[308,60],[w,60],[w,h],[0,h]],{2:135,5:140,6:261,7:140}],
 'Night diner':[[[0,62],[95,62],[95,0],[w,0],[w,h],[0,h]],{2:224,3:135,4:466,5:135}],
 'Arcade':[[[0,0],[202,0],[202,55],[w,55],[w,h],[0,h]],{0:103,3:177,4:182,5:177}],
 'Pier 9':[[[0,42],[35,42],[35,0],[w,0],[w,h],[0,h]],{2:98,3:108,4:153,5:108}],
 'Garage':[[[0,0],[w,0],[w,198],[191,198],[191,h],[0,h]],{0:74,1:132,4:132,5:132}],
 'Customs':[[[0,57],[33,57],[33,0],[w,0],[w,h-48],[212,h-48],[212,h],[0,h]],{2:86,3:145,6:152,7:145}],
 'Market':[[[0,0],[w,0],[w,76],[583,76],[583,203],[w,203],[w,h],[0,h]],{0:210,3:139,6:362,7:139}],
 'St. Alder':[[[0,0],[w,0],[w,h],[w/2+75,h],[w/2+75,h-46],[w/2-75,h-46],[w/2-75,h],[0,h]],{0:w/2,1:275,4:w/2,7:275}],
 'Union Terminal':[[[0,0],[w,0],[w,h],[748,h],[748,h-43],[512,h-43],[512,h],[0,h]],{0:w/2,1:307,4:w/2,7:307}]
 }[name]
 let [pts,exits]=plan
 b.shape=pts;b.civic=true
 // Recessed entries use pavement and contrasting stone steps.
 ctx.save()
 let pavement=new Path2D();pavement.rect(x,y,w,h)
 pts.forEach(([u,v],i)=>i?pavement.lineTo(x+u,y+v):pavement.moveTo(x+u,y+v))
 pavement.closePath();ctx.clip(pavement,'evenodd');area(x,y,w,h,'#4c5358',19)
 for(let j=4;j<h;j+=19)box(x,y+j,w,1,'#b7c2be25')
 ctx.restore()
 for(let i=0;i<pts.length;i++){
 let [a,d]=pts[i],[u,v]=pts[(i+1)%pts.length],vertical=a===u
 let left=x+Math.min(a,u),top=y+Math.min(d,v),len=Math.abs(a-u)+Math.abs(d-v)
 if(exits[i]!=null){
 let pos=exits[i]-(vertical?top-y:left-x)
 partition(left,top,len,vertical,pos,true)
 let g=doors.at(-1);rot(g.x,g.y,g.a,()=>{for(let k=-9;k<=9;k+=4)box(-45,k,90,2,'#191b2099')})
 }else if(vertical)wall(left-9,top-6,18,len+12)
 else wall(left-6,top-9,len+12,18)
 }
}
function cityDetail(b){
 let {x,y,w,h,name}=b
 function furnishingAt(u,v,a,d,paint,lootName,tone){
 let X=x+u,Y=y+v
 if(walls.some(r=>X<r.x+r.w+1&&X+a>r.x-1&&Y<r.y+r.h+1&&Y+d>r.y-1))return
 if(doors.some(g=>Math.abs(g.x-X-a/2)<a/2+(g.v?48:24)&&Math.abs(g.y-Y-d/2)<d/2+(g.v?24:48)))return
 furnitureRect(X,Y,a,d);if(lootName)searchable(X,Y,a,d,lootName,tone)
 rot(u,v,0,paint)
 }
 function locker(u,v,n,tone){
 furnishingAt(u,v,n*17,24,()=>{
 drawLockerRow(0,0,n,17,24,tone)
 },'Lockers',tone)
 }
 function terminal(u,v){
 furnishingAt(u,v,48,29,()=>{
 pixPanel(0,0,48,29,'#6a5646',{shadow:true,mat:'wood',seed:u+v})
 stampProp(monitorSprite(true,false),15,9)
 stampProp(keyboardSprite(18),17,21)
 // Stacked folder & lined paper + ceramic coffee mug
 pixPanel(32,4,12,15,'#d4c4a2',{shadow:false,mat:'stone',light:.2,dark:-.22,line:-.65})
 box(34,7,8,1,'#6d6558');box(34,10,6,1,'#6d6558');box(34,13,7,1,'#6d6558')
 dot(40,23,4,'#181c20');dot(40,23,3,'#dcd3c0');dot(40,23,2,'#4a2f22');box(43,22,2,2,'#dcd3c0')
 },'Desk')
 }
 function pallets(u,v){
 furnishingAt(u,v,47,39,()=>{
 pixPanel(0,0,47,39,'#523d2a',{shadow:true,mat:'wood',seed:u*5+v})
 for(let k=0;k<6;k++){box(1+8*k,1,6,37,'#856040');box(1+8*k,1,1,37,'#a67c56');box(6+8*k,1,1,37,'#3d2a1c')}
 for(let k=0;k<2;k++){
  let px=3+k*21
  pixPanel(px,4,18,29,'#967a5c',{shadow:true,mat:'stone',seed:u+k*17})
  box(px+7,5,4,27,'#b89a6e');box(px+8,5,1,27,'#d8be90')
  box(px+3,12,8,6,'#1e1a16');box(px+4,13,6,4,'#dad0b6');box(px+5,14,4,1,'#5c4e42')
 }
 },'Parcel')
 }
 rot(x,y,0,()=>{
 if(name==='Clinic'){
 locker(14,75,4,'#779599');locker(211,13,5,'#678689')
 for(let j of [79,188]){
 box(274,j-7,77,3,'#95b4b2')
 for(let k=0;k<13;k++)box(276+k*6,j-8,3,6,'#587373')
 box(352,j+6,13,21,'#19262a');box(354,j+8,9,9,'#5fa394');dot(358,j+23,2,'#ff9160')
 }
 terminal(131,231)
 for(let i=0;i<3;i++){box(66+i*18,125,10,2,'#78c4b3');box(70+i*18,121,2,10,'#78c4b3')}
 }else if(name==='Arcade'){
 furnishingAt(206,76,68,39,()=>{
 counter(0,0,68,39,'#431c40')
 for(let j=0;j<3;j++){box(3+j*22,3,18,24,'#182b43');for(let k=0;k<5;k++)dot(9+j*22+k%3*4,20-k,3,['#ea648a','#7bacbf','#edb044'][k%3]);box(3+j*22,29,18,2,'#ed53d7')}
 },'Prize case')
 for(let i of [85,201]){box(i,135,2,85,'#6286c844');box(i+3,144,1,68,'#f0459b66')}
 locker(65,248,3,'#573957')
 }else if(name==='Market'){
 for(let v of [94,166])for(let i=0;i<3;i++){box(530+10*i,v,8,2,'#d6ac69')}
 locker(510,14,4,'#65877f')
 }else if(name==='Night diner'){
 for(let j=0;j<5;j++){box(282+j*16,185,12,6,'#352a27');dot(287+j*16,187,2,'#e2c695')}
 furnishingAt(284,15,105,31,()=>{
 counter(0,0,105,31,'#713e38')
 for(let i=0;i<4;i++){box(5+i*15,4,12,18,'#20272d');dot(11+i*15,11,4,['#ab4937','#dfac4c','#596972','#88764f'][i])}
 box(70,4,29,21,'#aca494');dot(85,15,8,'#262325');dot(85,15,5,'#57362e')
 },'Cupboard')
 locker(544,148,4,'#7c8983')
 }else if(name==='Pier 9'){
 for(let i=0;i<4;i++)box(20,93+i*8,39,2,'#d2af685e')
 for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(87,53,5+i*1.4,0,pi*2);ctx.strokeStyle='#bd9766';ctx.stroke()}
 box(76,58,26,3,'#b2834b')
 }else if(name==='Garage'){
 furnishingAt(14,54,25,26,()=>{
  pixPanel(0,0,25,26,'#8c3e32',{shadow:true,mat:'metal',seed:1454})
  for(let i=0;i<3;i++){box(3,4+i*7,19,5,'#6b2a22');box(4,5+i*7,17,1,'#b85848');box(7,6+i*7,11,2,'#c8cfd2')}
 },'Toolbox')
 for(let i of [67,146]){box(i,98,5,68,'#3b4347');box(i-1,110,7,19,'#bf7837');box(i-1,142,7,19,'#bf7837')}
 for(let i=0;i<7;i++)dot(165+i*3,176+Math.sin(i)*8,3+i%4,'#0e161b77')
 }else if(name==='Customs'){
 locker(14,189,4,'#517077');terminal(164,60)
 for(let i=0;i<5;i++){box(118,71+i*32,4,17,'#a9945f');dot(120,70+i*32,3,'#bdb5a1')}
 }else if(name==='Union Terminal'){
 for(let i=0;i<5;i++){
 let a=i*252
 locker(a+18,185,4,'#4c6573')
 for(let k=0;k<6;k++)box(a+105+k*8,62,4,130,'#d2ac4819')
 }
 for(let d of [-1,1]){
 let u=w/2+d*201
 terminal(u-20,390)
 for(let j=0;j<4;j++){box(u-35,496+j*7,70,4,'#bb98455d')}
 }
 pallets(179,548);pallets(1070,526)
 }else if(name==='St. Alder'){
 for(let i=0;i<3;i++){
 locker(i*252+20,15,5,'#8ba6a0')
 for(let v of [45,116])for(let k=0;k<14;k++)box(i*252+12+k*6,v-4,4,4,'#acc5be')
 }
 locker(265,362,4,'#568883');terminal(586,474)
 for(let u of [210,510]){box(u,242,28,3,'#98cdc5');medCross(u+13,243,6,'#a45549')}
 }else if(name==='Records'){
 for(let j=0;j<3;j++){let v=38+j*38;dot(28,v,11,'#13141d');dot(28,v,6,'#30303c');dot(28,v,3,'#c85962')}
 locker(50,118,3,'#725063')
 }else if(name==='Wash & Fold'){
 for(let j=0;j<3;j++){box(14,25+j*38,22,3,'#a9bdc3');dot(32,26+j*38,1,'#7adcda')}
 for(let i=0;i<6;i++)box(102,122+5*i,33,3,'#5d878e')
 }else if(name==='Parcel Post'){
 pallets(14,147)
 for(let j=0;j<4;j++){box(108,124+j*10,24,8,'#936b4d');box(115,125+j*10,10,4,'#e9d7a9')}
 }
 })
}

