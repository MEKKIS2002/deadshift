function pitchedRoof(b,pts){
 if(b.roofArt)return b.roofArt
 let art=document.createElement('canvas');art.width=b.w;art.height=b.h
 let old=ctx;ctx=art.getContext('2d')
 ctx.save();poly(pts,'#19222b');ctx.clip()
 let W=Math.max(b.w,b.h),H=Math.min(b.w,b.h)
 if(b.h>b.w){ctx.translate(b.w,0);ctx.rotate(pi/2)}
 let seed=(b.x*173+b.y*97)>>>0
 for(let ch of b.name)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let tile=['#885044','#515f6d','#674b47','#526265','#794337'][(seed+Math.floor(rnd(5)))%5]
 let mid=Math.round(H*.5),hip=rand()<.28?0:Math.floor(H*(.23+rand()*.22))
 function plane(x,y,angle,w,h,top,base,shade){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 poly([[0,0],[w,0],[w-top,h],[top,h]],tile);ctx.clip()
 for(let j=0;j<h;j+=9){
 box(0,j,w,2,'#110f1777');box(0,j+2,w,1,'#e7d4b94d')
 for(let i=j%2?-8:0;i<w;i+=16){
 box(i,j+1,1,8,'#170e175e')
 box(i+1,j+2,14,7,rand()<.45?'#130d1d22':'#fff4c00e')
 if(rand()<.2)box(i+3,j+3,7,1,'#ffeac41f')
 }
 }
 let light=ctx.createLinearGradient(0,0,0,h)
 light.addColorStop(0,base);light.addColorStop(1,shade);box(0,0,w,h,light)
 box(0,0,w,5,'#111b28');box(0,4,w,2,'#81909a');box(0,7,w,3,'#11172277')
 ctx.restore()
 }
 plane(0,0,0,W,mid+1,hip,'#11172655','#f5cba733')
 plane(W,H,pi,W,H-mid+1,hip,'#091221bd','#10152954')
 plane(0,H,-pi/2,H,hip,H/2,'#17202f69','#8194a805')
 plane(W,0,pi/2,H,hip,H/2,'#0a18269a','#09142463')
 function ridge(x,y,u,v){
 let len=Math.hypot(u-x,v-y)
 rot(x,y,Math.atan2(v-y,u-x),()=>{
 box(0,-4,len,11,'#0d1622a8');box(0,-4,len,8,tile)
 box(0,-4,len,2,'#eac8a68c');box(0,2,len,2,'#19121b77')
 for(let j=0;j<len;j+=14)box(j,-4,1,8,'#1a131a9c')
 })
 }
 for(let y of [0,H]){ridge(0,y,hip,mid);ridge(W,y,W-hip,mid)}
 ridge(hip,mid,W-hip,mid)
 // Inset roof windows, flashing and a masonry chimney with twin flues.
 let pair=W>510&&rand()<.68, dormer=rand()<.55
 for(let i=0;i<(pair?2:1);i++){
 let x=W*(.33+rand()*.11)+i*W*.22,y=i?mid*.54:H*.75
 rot(x,y,0,()=>{
 box(-21,-17,46,40,'#0d1825ae');box(-21,-18,42,36,'#8c8982');box(-19,-16,38,32,'#101a27')
 for(let a of [-17,1])for(let k of [-14,1]){
 box(a,k,16,13,'#334e66');box(a,k,16,2,'#8495a0')
 poly([[a,k+2],[a+13,k+2],[a,k+11]],'#aac3cf29')
 }
 })
 }
 if(dormer){
 let x=W*.65,y=H-44
 poly([[x-45,y],[x,y-68],[x+45,y],[x+62,y+22],[x-29,y+22]],'#11192882')
 box(x-40,y-12,80,27,'#493b35')
 for(let dx of [-25,-8,9]){box(x+dx,y-4,15,15,'#101926');box(x+dx+2,y-2,11,11,'#4b6574')}
 for(let s of [1,-1]){
 ctx.save()
 poly([[x,y-83],[x+s*46,y-37],[x+s*46,y+3],[x,y-14]],tile);ctx.clip()
 for(let j=-82;j<27;j+=7)box(x-48,y+j,96,2,'#221c2466')
 box(x-46,y-84,93,90,s===1?'#06132688':'#ffe4bf26')
 ctx.restore()
 ridge(x,y-14,x+46*s,y+3)
 }
 ridge(x,y-83,x,y-14)
 }
 rot(W*(.37+rand()*.06),mid*(.42+rand()*.18),0,()=>{
 poly([[-22,12],[19,-17],[56,18],[56,43],[13,43]],'#080f1d82')
 box(-23,-17,46,40,'#2a272a');box(-20,-15,40,34,'#784739')
 for(let i=0;i<4;i++)box(-19,5+i*4,38,1,'#332628')
 box(-22,-17,44,26,'#9a9082')
 for(let i of [-10,10]){dot(i,-4,9,'#583633');dot(i,-5,8,'#c08561');dot(i,-5,6,'#170f16')}
 })
 ctx.restore();poly(pts,null,'#0f1721',5)
 ctx=old;return b.roofArt=art
}

// Flat roofs never change, so each is painted once into its own canvas.
function flatRoofArt(b,pts){
 if(b.flatArt)return b.flatArt
 let {x,y,w,h,name}=b,art=document.createElement('canvas');art.width=w+8;art.height=h+8
 let old=ctx;ctx=art.getContext('2d');ctx.translate(4,4)
 let finish={'Night diner':'#39333b','Arcade':'#292541','Clinic':'#33434a','Market':'#36423e','Pier 9':'#3b3333','Garage':'#3c3935','Customs':'#2c3a47','St. Alder':'#34474c','Ash Court':'#3d373a','Union Terminal':'#313b47'}
 poly(pts,finish[name]||'#232e39','#121b26',3)
 ctx.save();ctx.clip()
 for(let i=0;i<w;i+=18){box(i,0,2,h,'#17212b');box(i+2,0,1,h,'#38424c')}
 for(let j=0;j<h;j+=64){
 box(0,j,w,2,'#111f2955')
 for(let i=0;i<w;i+=36)box(i+4,j+3,2,2,'#a6adad5a')
 }
 for(let j=0;j<8;j++)box(j*2,j*2,w-j*4,h-j*4,'#08111c07')
 for(let i=0;i<54;i++)box((i*139)%w,(i*73)%h,13+i%29,2,'#101c2855')
 // Oxidised drain runs and riveted flashing on the cached roof.
 for(let u=18;u<w-12;u+=72){
  const v=Math.floor(wallHash(u+x,y)*h)
  for(let j=0;j<8;j++)box(u+j,v,1,6+Math.floor(wallHash(j,u)*32),'#8a573759')
 }
 for(let v=24;v<h-8;v+=44){
  box(w-41,v,10,4,'#141b21');box(w-41,v,10,2,'#849288')
 }
 for(let k=0;k<(w>300?3:2);k++){
 let a=34+46*k,d=39
 box(a-19,d-17,43,42,'#0e1822');box(a-18,d-18,36,36,'#525d66');box(a-16,d-16,32,2,'#859197');dot(a,d,13,'#192532')
 for(let j=0;j<6;j++)rot(a,d,j*pi/3+(k===1?0:0),()=>box(1,-3,10,5,'#3d4b55'))
 dot(a,d,3,'#748185')
 for(let u=-10;u<=10;u+=5)box(a+u,d-11,1,22,'#0c121ba6')
 }
 box(w-40,h-87,8,90,'#0e1925');box(w-38,h-86,4,86,'#525d69')
 box(w-62,h-94,44,30,'#111c23');for(let j=0;j<6;j++)box(w-59,h-92+4*j,38,2,'#4a5864')
 if(name==='Market'||name==='Night diner'){
 for(let i=13;i<258;i+=14){
 box(i,h-35,14,27,(i-13)%28?'#c2ac88':name==='Market'?'#317761':'#983a3b')
 box(i,h-14,14,5,'#11131f66')
 }
 }
 if(name==='St. Alder'||name==='Clinic'){
 medCross(w*.5,h*.48,43,'#a29f9288');medCross(w*.5,h*.48,35,'#a24342')
 }else if(name==='Union Terminal'||name==='Market'||name==='Ash Court'){
 for(let j=0;j<(w>700?4:2);j++){
 let u=70+j*(w-140)/(w>700?4:2)
 box(u,h*.42,126,51,'#131e29')
 for(let i=0;i<5;i++){
 box(u+3+i*24,h*.42+3,22,43,'#364d5e')
 box(u+3+i*24,h*.42+4,22,3,'#63778a')
 box(u+3+i*24,h*.42+20,22,3,'#192639')
 }
 }
 }else if(name==='Arcade'){
 for(let j=0;j<4;j++){
 let col=j%2?'#c05ca5':'#49b5cc'
 box(15+j*5,97,3,74-j*8,col);box(17+j*5,96,46-j*7,3,col)
 }
 }else if(name==='Garage'||name==='Pier 9'||name==='Customs'){
 stencils(22,h-48,78,'#b99550')
 }else if(name==='ATC'){
 let cx=w*.5,cy=h*.5
 poly(pts.map(([u,v])=>[cx+(u-cx)*.82,cy+(v-cy)*.82]),'#1b242c','#c69b42',2)
 for(let k=0;k<8;k++){
  let a=k*pi/4+pi/8
  stroke(cx+Math.cos(a)*48,cy+Math.sin(a)*48,cx+Math.cos(a)*168,cy+Math.sin(a)*168,2,'#364652',ctx)
  dot(cx+Math.cos(a)*182,cy+Math.sin(a)*182,4,'#4a1814')
  dot(cx+Math.cos(a)*182,cy+Math.sin(a)*182,2,'#ff5342')
 }
 dot(cx,cy,76,'#141d25');dot(cx,cy,70,'#394854');dot(cx,cy,56,'#212b34')
 for(let r of [42,26]){ctx.beginPath();ctx.arc(cx,cy,r,0,pi*2);ctx.strokeStyle='#6d7e88';ctx.lineWidth=2;ctx.stroke()}
 dot(cx,cy,18,'#4f5e68')
 }
 let titleColor=name==='Arcade'?'#ff80dc':name==='Market'?'#b9f1a9':name==='Clinic'||name==='St. Alder'?'#85dacf':name==='ATC'?'#82e8f5':'#edbe81'
 let a=name==='ATC'?w*.5:w>400?94:65,ty=name==='ATC'?h-52:h-58
 box(a-54,ty,110,30,'#070e17');box(a-51,ty+3,104,22,'#202633')
 box(a-51,ty+3,104,2,titleColor);label(name.toUpperCase(),a,ty+21,14,titleColor,'center','Impact')
 ctx.restore()
 poly(pts,null,'#596775',3)
 ctx=old;return b.flatArt=art
}
const busRoofs=new Map()
function busRoofArt(col){
 let art=busRoofs.get(col);if(art)return art
 art=document.createElement('canvas');art.width=240;art.height=84
 let old=ctx;ctx=art.getContext('2d');ctx.translate(120,42);transitRoof(col);ctx=old
 busRoofs.set(col,art);return art
}
// A single terminal roof can be several thousand pixels wide. Bound the
// source in device space, keeping a filtering gutter and the live sight clip.
function drawFlatRoof(tile){
 if(mapName!=='westbridge'||tile.width*tile.height<1000000){
  c.drawImage(tile,-4,-4);return
 }
 const m=c.getTransform()
 if(m.b||m.c||m.a<=0||m.d<=0){c.drawImage(tile,-4,-4);return}
 const x=Math.max(0,Math.floor(-m.e/m.a)+2),y=Math.max(0,Math.floor(-m.f/m.d)+2)
 const w=Math.min(tile.width,Math.ceil((cv.width-m.e)/m.a)+6)-x
 const h=Math.min(tile.height,Math.ceil((cv.height-m.f)/m.d)+6)-y
 if(w>0&&h>0)c.drawImage(tile,x,y,w,h,x-4,y-4,w,h)
}
function cover(){
 if(spectating())return
 c.save()
 if(mode!=='home'){
 // Only draw roofs over the part of the city outside the visibility polygon.
 let hidden=new Path2D(viewPath)
 hidden.rect(-900,-520,1800,1040)
 c.translate(viewX,viewY);c.clip(hidden,'evenodd');c.translate(-viewX,-viewY)
 }
 let here=shelter(p)
 for(let b of blocks){
 if(b===here)continue
 let {x,y,w,h,name,notch:n}=b
 if(Math.abs(x+w/2-p.x)>w/2+915||Math.abs(y+h/2-p.y)>h/2+530)continue
 rot(x,y,0,()=>{
 let pts=b.shape?b.shape:n?[[0,0],[w-n,0],[w-n,60],[w,60],[w,h],[0,h]]:[[0,0],[w,0],[w,h],[0,h]]
 if(b.residential){c.drawImage(pitchedRoof(b,pts),0,0);return}
 drawFlatRoof(flatRoofArt(b,pts))
 if(name==='ATC'){
 let rx=w*.5,ry=h*.5
 dot(rx,ry,16,'#111920');dot(rx,ry,12,'#5d6d78')
 rot(rx,ry,time*1.15,()=>{
  box(-76,-8,152,16,'#091118');box(-74,-6,148,12,'#6e7e88');box(-72,-3,144,4,'#b6c6ce')
  for(let u=-64;u<=64;u+=16)box(u,-6,3,12,'#27323b')
  box(-10,-12,20,24,'#3c4a54');dot(0,0,5,'#d4a246')
  for(let d of [-1,1])dot(d*72,0,3,Math.sin(time*8)>0?'#ff4a38':'#8a241c')
 })
 return
 }
 // the one rooftop fan that turns is drawn live over the baked roof
 let fa=80,fd=39
 box(fa-19,fd-17,43,42,'#0e1822');box(fa-18,fd-18,36,36,'#525d66');box(fa-16,fd-16,32,2,'#859197');dot(fa,fd,13,'#192532')
 for(let j=0;j<6;j++)rot(fa,fd,j*pi/3+time*.85,()=>box(1,-3,10,5,'#3d4b55'))
 dot(fa,fd,3,'#748185')
 for(let u=-10;u<=10;u+=5)box(fa+u,fd-11,1,22,'#0c121ba6')
 
 })
 }

 for(let b of buses)if(b!==here&&Math.abs(b.x-p.x)<480*view()+130&&Math.abs(b.y-p.y)<270*view()+130)rot(b.x,b.y,b.v?pi/2:0,()=>c.drawImage(busRoofArt(b.col),-120,-42))
 c.restore()
}
// Use per-weapon recovery so swapping cannot reset a burst.
