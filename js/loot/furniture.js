function openness(q){return 1-(1-clamp((time-(q.openedAt??time))/.36,0,1))**3}
function unseal(q,kind){
 shells.push({x:q.x,y:q.y,openedAt:time,kind})
}
// Shared pixel-art beveled panel for live opened overlays (crisp outline + highlight + shadow).
function openPanel(x,y,w,h,tone,ink,hi,lo){
 x=Math.round(x);y=Math.round(y);w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h))
 box(x,y,w,h,ink);box(x+1,y+1,Math.max(1,w-2),Math.max(1,h-2),tone)
 if(w>2&&h>2){box(x+1,y+1,w-2,1,hi);box(x+1,y+h-2,w-2,1,lo)}
}
// Hinged wooden/cardboard crate opening smoothly from its rear (-h/2) hinge edge.
function openChest(t,w,h,tone,ink,hi,lo){
 let a=Math.floor(w/2),b=Math.floor(h/2),pad=3
 // Interior cavity cut cleanly into crate top
 openPanel(-a+1,-b+1,w-2,h-2,shadeHex(tone,-.35),ink,lo,ink)
 box(-a+pad,-b+pad,w-pad*2,h-pad*2,'#0c0e12')
 box(-a+pad+1,-b+pad+1,w-pad*2-2,h-pad*2-2,'#191b20')
 for(let i=-a+pad+4;i<a-pad-2;i+=6)box(i,-b+pad+1,1,h-pad*2-2,'#101216')
 // Lid remains bolted to back hinge edge (-b) as it folds backward neatly onto rear rim
 let fold=Math.round((h-2)*t*.7),lh=Math.max(4,h-2-fold),ly=-b+1-Math.round(fold*.28)
 box(-a+1,ly+lh,w-2,2,'#05080d66')
 openPanel(-a+1,ly,w-2,lh,tone,ink,hi,lo)
 // Front clasp strap along opening edge & brass hinges anchored on the back wall
 box(-3,ly+lh-2,6,2,'#181512');box(-2,ly+lh-2,4,1,'#d4b472')
 for(let k of [-1,1]){box(k*(a-5)-1,-b,3,3,'#1a1714');box(k*(a-5),-b+1,2,1,'#cfb074')}
}
// Cleared bank vault stacks (cash pallet, gold bars, coin sacks) with torn straps & stray scraps.
function openVaultStack(q,t,w,h,tone,ink,hi,lo){
 let a=Math.floor(w/2),b=Math.floor(h/2)
 openPanel(-a,-b,w,h,'#594633','#1b1510','#785e46','#382a1e')
 for(let x=-a+6;x<a-4;x+=10)box(x,-b+2,2,h-4,'#2b2117')
 if(t<.95){c.save();c.globalAlpha=1-t*.75;for(let rx=-1;rx<=1;rx+=2)box(rx*10-4,-6,8,12,'#3c4a38');c.restore()}
 // Torn packing strap, loose paper slip & single stray coin glint left behind
 box(-14,-4,10,2,'#cfc29a');box(4,6,8,2,'#cfc29a')
 if(q.name==='Gold bars'){box(-8,2,7,4,'#8c6b26');box(-7,2,5,1,'#efd26b')}
 else if(q.name==='Coin sacks'){box(5,-8,6,5,'#756343');box(7,-6,2,2,'#e5c662')}
 else{box(-10,4,8,5,'#4b6946');box(-8,5,4,1,'#cfc08c')}
}
// Shattered ceramic floor vase around its broken ring.
function openVase(t,w,raw){
 let R=seeded(w*17+3),base='#8c5842',rim='#c9aa84'
 box(-5,-5,10,10,'#161210');box(-4,-4,8,8,'#261c17')
 for(let k=0;k<3;k++)box(-3+k*2,-2+(k%2),2,2,'#3b4f32')
 for(let i=0;i<7;i++){
  let ang=i*2.39+.3,distR=(4+R()*6)*t,sx=Math.round(Math.cos(ang)*distR),sy=Math.round(Math.sin(ang)*distR)
  box(sx-2,sy-2,4,4,'#181311');box(sx-1,sy-1,3,3,i%2?rim:base);box(sx-1,sy-1,1,1,'#f2dfc4')
 }
}
// Washer circular drum & left-hinged octagonal/round porthole swinging cleanly from its hinge knuckle.
const washerDoorSprites=new Map()
function washerDoorSprite(r){
 let key='wd|'+r,hit=washerDoorSprites.get(key)
 if(hit)return hit
 let d=2*r+2,S=pixSheet(d,d)
 let ring=[]
 for(let j=-r;j<=r;j++){let hw=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));ring.push([r+1+j,r+1-hw,r+1+hw])}
 S.part(ring,'#c7cdca',{light:.3,dark:-.32,line:-.78})
 let ir=Math.max(3,r-3),glass=[]
 for(let j=-ir;j<=ir;j++){let hw=Math.round(Math.sqrt(Math.max(0,ir*ir-j*j)));glass.push([r+1+j,r+1-hw,r+1+hw])}
 S.part(glass,'#294657',{light:.35,dark:-.3,line:-.7})
 S.rect(Math.max(3,r-2),Math.max(3,r-2),Math.max(2,Math.floor(r*.45)),2,'#cceef8')
 let out=S.canvas(false,0)
 washerDoorSprites.set(key,out)
 return out
}
function openWasher(q,t,L,D,ink){
 let cy=(q.w===28&&q.h===32)?3:Math.round(D*.08)
 let r=Math.min(11,Math.floor(Math.min(L,D)*.33))
 // Open dark recessed steel washing drum concentrically matching closed art
 dot(0,cy,r+1,ink);dot(0,cy,r,'#26313a');dot(0,cy,r-2,'#0c1218');dot(0,cy,Math.max(3,r-4),'#18242e')
 // Left hinge knuckle permanently attached to bezel
 let hx=-r,hy=cy
 box(hx-2,hy-2,4,4,'#181e24');box(hx-1,hy-1,2,2,'#cfd6da')
 // Round porthole door pivoted smoothly open around (hx, hy)
 rot(hx,hy,-t*1.92,()=>{
  let spr=washerDoorSprite(r),sm=c.imageSmoothingEnabled
  c.imageSmoothingEnabled=false
  c.drawImage(spr,-1,-Math.floor(spr.height/2))
  c.imageSmoothingEnabled=sm
 })
}
// Individual crate/box sitting inside a warehouse storage shelf, keeping its frame & hinged lid open in place.
function drawOpenedShelfBox(b,t){
 let v=!!b.v,w=v?b.h:b.w,h=v?b.w:b.h,a=Math.floor(w/2),hb=Math.floor(h/2)
 let tone=b.tone||'#8a5e3b',ink=shadeHex(tone,-.74),hi=shadeHex(tone,.24),lo=shadeHex(tone,-.3)
 let R=seeded((b.seed||17)+9)
 rot(b.x+b.w/2,b.y+b.h/2,v?pi/2:0,()=>{
  openPanel(-a,-hb,w,h,shadeHex(tone,-.26),ink,hi,lo)
  box(-a+3,-hb+3,w-6,h-6,'#0c0f14')
  box(-a+4,-hb+4,w-8,h-8,'#181b21')
  for(let lx=-a+6;lx<a-6;lx+=7){
   let c2=['#c9b98f','#566d5e','#8d523d','#6a7a88'][Math.floor(R()*4)]
   box(lx,-hb+6,5,Math.min(7,h-12),c2)
   box(lx+1,-hb+7,3,2,'#d9cfb5')
  }
  box(-a+5,hb-10,Math.max(4,w-14),4,'#9e8458')
  // Twin hinged timber slats / short rear-hinged lid folding cleanly without poking into aisle gaps
  let fold=Math.round((h-4)*t*.76),lh=Math.max(4,h-4-fold),ly=-hb+2-Math.round(fold*.16)
  box(-a+1,ly+lh,w-2,2,'#05080d66')
  openPanel(-a+1,ly,w-2,lh,tone,ink,hi,lo)
  for(const sx of [-a+6,a-8])box(sx,ly,2,lh,'#2c333a')
  box(-4,ly+lh-2,8,2,'#191612');box(-3,ly+lh-2,6,1,'#d4b472')
 })
}
function openBoxRack(q,t){
 if(!q.boxes)return
 for(const b of q.boxes)drawOpenedShelfBox(b,t)
}
// Heavy aluminum-edged ATA flight case: keeps body, corners & stripe, opens hard lid smoothly from rear hinges.
function openFlightCase(q,t){
 let w=q.w,h=q.h,a=Math.floor(w/2),b=Math.floor(h/2),stripe=q.stripe||'#c97e2c'
 rot(q.x,q.y,0,()=>{
  openPanel(-a,-b,w,h,'#2a323a','#11161a','#55626d','#181e24')
  box(-a+3,-b+3,w-6,h-6,'#111519')
  box(-a+4,-b+4,w-8,h-8,'#1b2128')
  for(let fx=-a+6;fx<a-7;fx+=9)box(fx,-b+6,6,h-12,'#262e36')
  box(-a+7,-b+7,Math.min(14,w-16),Math.max(4,h-18),'#6c7b88');box(-a+9,-b+8,6,2,'#cfd8dc')
  box(a-Math.min(16,w-12),b-Math.min(12,h-10),8,4,stripe)
  let fold=Math.round((h-2)*t*.72),lh=Math.max(6,h-2-fold),ly=-b+1-Math.round(fold*.28)
  box(-a+1,ly+lh,w-2,2,'#05080d66')
  openPanel(-a+1,ly,w-2,lh,'#2a323a','#11161a','#55626d','#181e24')
  if(w>=h)box(-a+3,ly+Math.floor(lh/2)-1,w-6,Math.min(4,Math.max(2,lh-2)),stripe)
  else box(-2,ly+2,4,Math.max(2,lh-4),stripe)
  for(const [cx,cy] of [[-a+1,-b+1],[a-5,-b+1],[-a+1,ly+lh-4],[a-5,ly+lh-4]]){
   box(cx,cy,4,4,'#8f9ba4');box(cx+1,cy+1,2,2,'#343d44')
  }
  for(const lx of [Math.floor(-w*.18),Math.floor(w*.16)])box(lx-2,ly+lh-3,4,3,'#c8a44e')
 })
}
// Pallet of 3 angled cardboard parcels: pallet & all 3 parcels stay intact while tape rips & flaps peel open.
function openBoxTower(q,t){
 let R0=seeded(q.rSeed||q.seed||13)
 let a0=(R0()-.5)*.08,a1=(R0()-.5)*.22,a2=(R0()-.5)*.24,a3=(R0()-.5)*.28
 let topX=q.x-q.w/2,topY=q.y-q.h/2
 let flap=(pw,ph,tone)=>{
  let hw=Math.floor(pw/2),hh=Math.floor(ph/2),ink=shadeHex(tone,-.74),hi=shadeHex(tone,.22),lo=shadeHex(tone,-.3)
  openPanel(-hw,-hh,pw,ph,shadeHex(tone,-.24),ink,hi,lo)
  box(-hw+2,-hh+2,pw-4,ph-4,'#141210');box(-hw+3,-hh+3,pw-6,ph-6,'#221d17')
  box(-hw+4,-hh+4,Math.max(3,pw-10),3,'#cfc3a6')
  let open=Math.max(2,Math.round(hh*(1-t*.75)))
  openPanel(-hw+1,-hh-Math.round(t*3),pw-2,open,tone,ink,hi,lo)
  openPanel(-hw+1,hh-open+Math.round(t*3),pw-2,open,tone,ink,hi,lo)
  if(t<.8){c.save();c.globalAlpha=1-t;box(-hw+2,-1,pw-4,2,'#bfa472');c.restore()}
 }
 rot(topX+14,topY+14,a1,()=>flap(22,20,'#9e7a4e'))
 rot(topX+37,topY+16,a2,()=>flap(20,18,'#88663f'))
 rot(topX+25,topY+33,a3,()=>flap(26,16,'#aa8354'))
}
// Pallet of 3 snap-lid plastic storage totes: pallet & totes stay put while each lid flips back on its rear hinge.
function openTotePallet(q,t){
 let topX=q.x-q.w/2,topY=q.y-q.h/2
 rot(0,0,0,()=>{}) // keep world transform
 for(const [dx,dy,col] of [[3,3,'#325d82'],[25,3,'#465864'],[10,19,'#2e5476']]){
  let tx=topX+dx,ty=topY+dy,tw=20,th=16,ink=shadeHex(col,-.74),hi=shadeHex(col,.26),lo=shadeHex(col,-.32)
  openPanel(tx,ty,tw,th,shadeHex(col,-.28),ink,hi,lo)
  box(tx+2,ty+2,tw-4,th-4,'#0d151c');box(tx+4,ty+4,5,6,'#b7c7d2');box(tx+11,ty+5,4,5,'#9e7442')
  let fold=Math.round((th-2)*t*.72),lh=Math.max(4,th-2-fold),ly=ty+1-Math.round(fold*.28)
  openPanel(tx+1,ly,tw-2,lh,col,ink,hi,lo)
  box(tx+6,ly+lh-2,8,2,'#1a2630');box(tx+8,ly+lh-2,4,1,'#d4c262')
 }
}
// Pallet of steel drums: drums remain in place while circular clamp lids pop open with oily sheen & prybar.
function openDrumPallet(q,t){
 let topX=q.x-q.w/2,topY=q.y-q.h/2,seed=q.seed||0
 const cols=['#943a2e','#49623b','#345875','#b68c2e']
 const offs=[[13,13],[36,13],[13,35],[36,35]]
 offs.forEach(([dx,dy],i)=>{
  if(seed%2&&i===1)return
  let cx=topX+dx,cy=topY+dy,col=cols[(seed+i)%cols.length]
  dot(cx,cy,7,'#11161b');dot(cx,cy,5.5,'#1e2329')
  let swing=Math.round(t*7)
  dot(cx-swing,cy-swing,5.5,shadeHex(col,-.2));dot(cx-swing,cy-swing,4,col)
  dot(cx-swing-1,cy-swing-1,1.2,'#cfd6dc')
 })
}
// Angled push-dolly: steel cart deck, handle & tire stay put while the strapped wooden crate on it hinges open.
function openDollyCart(q,t){
 rot(q.x,q.y,q.ang||0,()=>{
  box(-15,-10,20,18,'#060b1066')
  rot(-5,-1,0,()=>openChest(t,18,16,'#7a5436',shadeHex('#7a5436',-.74),shadeHex('#7a5436',.24),shadeHex('#7a5436',-.32)))
 })
}
// Ransacked/looted open shelf rack (emptied bays, central spine & 1-2 knocked-aside goods).
function openShelf(q,t,w,h,tone,ink,hi,lo){
 let a=Math.floor(w/2),b=Math.floor(h/2),R=seeded(Math.round(q.x)*13+Math.round(q.y)*7)
 c.save();c.globalAlpha*=clamp(t*1.6,0,1)
 openPanel(-a,-b,w,h,shadeHex(tone,-.22),ink,hi,lo)
 if(q.name==='Shelf'&&h>w){
  let mid=0
  box(mid,-b+4,2,h-8,'#1b2128');box(mid,-b+4,1,h-8,'#5b646d')
  for(let sideX of [-a+2,mid+2]){
   let bw=sideX<0?mid-(-a+2):a-2-sideX
   box(sideX,-b+4,bw,h-8,'#14191f')
   for(let sy=-b+4;sy<b-6;sy+=11){
    box(sideX,sy+10,bw,1,'#565e64')
    if(R()<.45){
     let px=sideX+1+Math.floor(R()*Math.max(1,bw-5))
     box(px,sy+3,4,4,'#12161b');box(px+1,sy+4,2,2,R()<.5?'#8f4c3c':'#788276')
    }
   }
  }
 }else{
  box(-a+3,-b+3,w-6,h-6,'#13181a')
  let div=w>=h?Math.max(12,Math.floor(w/4)):Math.max(12,Math.floor(h/4))
  if(w>=h)for(let x=-a+div;x<a-4;x+=div)box(x,-b+3,1,h-6,'#2a3236')
  else for(let y=-b+div;y<b-4;y+=div)box(-a+3,y,w-6,1,'#2a3236')
  for(let k=0;k<3;k++){
   let rx=-a+5+Math.floor(R()*Math.max(1,w-14)),ry=-b+5+Math.floor(R()*Math.max(1,h-12))
   box(rx,ry,4,3,'#1a2024');box(rx+1,ry+1,2,1,'#7d8a8e')
  }
 }
 c.restore()
}
// Draw a hinged cabinet door connected to corner (hx, hy), swinging outward by angle ang.
function swingDoor(hx,hy,ang,w,thick,tone,ink,hi,lo,style){
 rot(hx,hy,ang,()=>{
  let dir=w>=0?1:-1,aw=Math.abs(w),sx=dir>0?0:-aw
  box(sx,0,aw,thick+2,'#05080d66')
  openPanel(sx,-1,aw,thick,tone,ink,hi,lo)
  if(style==='glass'){
   box(sx+3,0,Math.max(2,aw-6),Math.max(1,thick-2),'#4f95a6');box(sx+4,0,2,1,'#cdeef5')
  }else if(style==='safe'){
   // Steel locking bolts protruding off the free end
   let fx=dir>0?aw-1:-aw-2
   for(let by of [0,thick-3])box(fx,by,3,2,'#cfd8dc')
   box(sx+Math.floor(aw/2)-2,-1,4,2,'#aeb6bc')
  }else if(style==='fridge'){
   box(sx+1,thick-2,aw-2,1,'#566066')
  }else{
   let handleX=dir>0?aw-5:-aw+2
   box(handleX,0,3,2,'#181e24');box(handleX+1,0,1,1,'#d4dad6')
  }
  // Metallic hinge bracket anchored right at (0, 0)
  box(-2,-2,4,4,ink);box(-1,-1,2,2,'#cfd6d2')
 })
}
function openBin(q,t,w,h,tone,ink,hi,lo){
 let a=Math.floor(w/2),b=Math.floor(h/2),iw=Math.max(10,w-8),ih=Math.max(10,h-8)
 openPanel(-a,-b,w,h,tone,ink,hi,lo)
 box(-Math.floor(iw/2),-Math.floor(ih/2),iw,ih,'#0e1316')
 box(-Math.floor(iw/2)+1,-Math.floor(ih/2)+1,iw-2,ih-2,'#192024')
 box(-Math.floor(iw/2)+3,-Math.floor(ih/2)+3,4,4,'#d2c6a8');box(1,-Math.floor(ih/2)+5,4,3,'#9e734c')
 let flapH=Math.max(3,Math.round(ih*(1-t*.68)))
 openPanel(-Math.floor(iw/2),-Math.floor(ih/2),iw,flapH,shadeHex(tone,.12),ink,hi,lo)
 box(-Math.floor(iw/2)+3,-Math.floor(ih/2)+flapH-2,iw-6,1,'#c6d0d4')
}
// Sloped baker's glass pastry display with sliding rear glass doors & golden croissants/muffins.
function openPastryCase(q,t,w,h,tone,ink,hi,lo){
 let b=Math.floor(h/2),frontY=b-3,depth=Math.min(18,Math.max(12,Math.round(h*.38))),iy=frontY-depth,iw=Math.min(w-8,68),ix=-Math.floor(iw/2)
 openPanel(ix,iy,iw,depth,'#1b2328',ink,'#6c8692',ink)
 for(let sy=iy+4;sy<frontY-3;sy+=5){
  box(ix+2,sy,iw-4,1,'#7d9aa6')
  for(let px=ix+4;px<ix+iw-6;px+=8)box(px,sy-3,5,3,(px+sy)%16?'#dba34d':'#945638')
 }
 box(ix,frontY-3,iw,3,'#27323a');box(ix+1,frontY-2,iw-2,1,'#8da3b0')
 let pw=Math.floor(iw/2),slide=Math.round(t*(pw-3))
 for(const [gx,col] of [[ix+slide,'#4d8e9f88'],[ix+iw-pw-slide,'#66abc088']]){
  box(gx,frontY-4,pw,4,'#202a32');box(gx+1,frontY-3,pw-2,2,col);box(gx+2,frontY-3,3,1,'#dff6ffaa')
 }
}
// Recessed interior + hinged single/double doors for all cabinets, lockers, safes, fridges & coolers.
function openCabinet(q,t,w,h,tone,ink,hi,lo){
 let a=Math.floor(w/2),b=Math.floor(h/2),name=q.name
 if(name==='Bin')return openBin(q,t,w,h,tone,ink,hi,lo)
 if(name==='Pastry case')return openPastryCase(q,t,w,h,tone,ink,hi,lo)
 let isFridge=/fridge/i.test(name),isMed=name==='Medicine cabinet',isSafe=name==='Office safe',isGun=name==='Gun locker'
 let isVend=name==='Vending machine',isGlass=name==='Cooler'||name==='Prize case',isDep=name==='Deposit boxes',isCafe=name==='Espresso bar'||name==='Serving counter'||name==='Pantry cupboard'||name==='Sink counter'
 let frontY=b-2,depth=Math.min(isCafe?18:h-4,Math.max(10,Math.round(h*(isCafe?.42:.56)))),iy=frontY-depth
 let isLocker=/locker(s)?$/i.test(name)&&name!=='Military footlocker'
 let bayN=isLocker?Math.max(1,Math.round(w/(w%22===0?22:17))):1
 let iw=isLocker?Math.min(w-4,Math.round(w/bayN)):isCafe?Math.min(w-8,46):isFridge?Math.min(w-8,38):Math.max(8,w-4)
 let ix=isLocker&&bayN%2===0?0:-Math.floor(iw/2)
 let cavCol=isFridge?'#152832':isMed?'#17292b':isGun?'#141b14':isSafe?'#11151a':name==='Sink counter'?'#161e24':isCafe?'#241913':'#11151b'
 openPanel(ix,iy,iw,depth,cavCol,ink,lo,ink)
 // Type-specific interior shelves, dividers & leftover details
 if(isFridge){
  box(ix+2,iy+2,iw-4,depth-4,'#1e3642')
  for(let sy=iy+5;sy<frontY-2;sy+=5)box(ix+2,sy,iw-4,1,'#88b5bf66')
  for(let bx=ix+4;bx<ix+iw-6;bx+=6)box(bx,iy+3,3,4,bx%12?'#76c4a8':'#c85c48')
 }else if(name==='Sink counter'){
  box(ix+Math.floor(iw*.3),iy+3,Math.floor(iw*.4),3,'#5c6c74');box(ix+Math.floor(iw/2)-2,iy+4,4,depth-6,'#7a8488')
  box(ix+4,iy+4,4,depth-6,'#528aa0');box(ix+iw-9,iy+4,4,depth-6,'#c48844')
 }else if(isCafe){
  for(let sy=iy+4;sy<frontY-2;sy+=6)box(ix+2,sy,iw-4,1,'#543c2b')
  box(ix+4,iy+3,5,4,'#d9cfb8');box(ix+11,iy+3,5,4,'#5a8262');box(ix+iw-9,iy+3,5,4,'#8f5438')
 }else if(isMed){
  for(let sx=ix+8;sx<ix+iw-4;sx+=8)box(sx,iy+2,1,depth-4,'#385454')
  box(ix+4,iy+4,3,3,'#9fd4d0');box(ix+10,iy+4,3,3,'#c96b59')
 }else if(isGun){
  for(let sx=ix+5;sx<ix+iw-5;sx+=6){box(sx,iy+2,2,depth-4,'#3a4636');box(sx,iy+3,2,3,'#5c665c')}
 }else if(isLocker){
  box(ix+2,iy+2,iw-4,2,'#536471')
  box(ix+4,iy+3,2,3,'#bfa981')
  box(ix+3,iy+6,iw-6,depth-7,'#273648')
  box(ix+5,iy+6,2,depth-7,'#566471')
  box(ix+iw-7,iy+4,4,4,'#b6ad96')
  box(ix+iw-6,iy+5,2,2,'#805445')
 }else if(isSafe){
  box(ix+2,iy+Math.floor(depth/2),iw-4,2,'#343c44')
  for(let ry of [iy+3,frontY-5])box(ix+iw-3,ry,2,3,'#2a3238')
 }else if(isVend){
  box(ix+2,iy+2,iw-4,depth-4,'#0d141a')
  for(let sx=ix+4;sx<ix+iw-5;sx+=6)box(sx,iy+3,3,depth-6,'#4d5c66')
 }else if(isGlass){
  box(ix+2,iy+2,iw-4,depth-4,'#172830')
  for(let sy=iy+4;sy<frontY-2;sy+=5)box(ix+3,sy,iw-6,1,'#628088')
 }else if(isDep){
  for(let sx=ix+4;sx<ix+iw-4;sx+=8){box(sx,iy+2,6,depth-4,'#363e44');box(sx+2,iy+4,2,2,'#b89e52')}
 }else{
  let divStep=Math.max(10,Math.floor(iw/Math.max(2,Math.round(iw/18))))
  for(let sx=ix+divStep;sx<ix+iw-4;sx+=divStep)box(sx,iy+2,1,depth-4,'#2b3238')
  if(name==='Wardrobe'){box(ix+2,iy+Math.floor(depth/2),iw-4,2,'#889096');for(let hx=ix+5;hx<ix+iw-5;hx+=7)box(hx,iy+Math.floor(depth/2)-1,3,4,'#7a5c3c')}
  if(name==='Sink counter'){box(ix+Math.floor(iw*.3),iy+3,Math.floor(iw*.4),3,'#5c6c74');box(ix+Math.floor(iw/2)-2,iy+4,4,depth-6,'#7a8488')}
 }
 // Compact realistic hinged door(s) anchored inside bay corners
 let doubleDoor=iw>=32&&!isLocker&&!isSafe&&!isVend&&!isFridge&&!isMed
 let doorThick=isSafe?6:isFridge?4:4
 let doorStyle=isSafe?'safe':isGlass||name==='Cafe fridge'?'glass':isFridge?'fridge':'solid'
 if(doubleDoor){
  let lw=Math.floor((iw-1)/2)
  swingDoor(ix,frontY,t*1.75,lw,doorThick,tone,ink,hi,lo,doorStyle)
  swingDoor(ix+iw,frontY,-t*1.75,-lw,doorThick,tone,ink,hi,lo,doorStyle)
 }else{
  let maxW=Math.min(iw,isSafe?w-6:30)
  swingDoor(ix,frontY,t*1.85,maxW,doorThick,tone,ink,hi,lo,doorStyle)
 }
}
// Open diesel/gas generator side inspection bay with copper coils & engine block.
function openGenerator(t,w,h,tone,ink,hi,lo){
 let a=Math.floor(w/2),b=Math.floor(h/2),iw=Math.min(34,w-8),ix=-Math.floor(iw/2),by=b-14
 openPanel(ix,by,iw,12,'#141812',ink,'#2d3326',ink)
 // Cast block, cooling fins, copper windings & brass fuel cap
 box(ix+3,by+2,10,8,'#4e565c');box(ix+4,by+3,8,1,'#7d868e')
 box(ix+15,by+2,9,8,'#9e6036');box(ix+16,by+3,7,2,'#d49258')
 box(ix+iw-6,by+3,4,4,'#bfa04c')
 swingDoor(ix,b-2,t*1.75,iw,4,tone,ink,hi,lo,'solid')
}
// Pull-out drawer units with type-accurate tracks and contents (desks, files, tools, server, ATM).
function openDrawer(q,t,w,h,tone,ink,hi,lo){
 let name=q.name,a=name==='Filing cabinet'&&w>=50?20:name==='Cash register'?Math.min(24,w-8):Math.min(32,w-6),l=-Math.floor(a/2),y=Math.floor(h/2)-4
 if(q.travel==null){
  let dx=-Math.round(Math.sin(q.side*pi/2)),dy=Math.round(Math.cos(q.side*pi/2))
  q.travel=0
  for(let s=2;s<=13;s++){
   if([l,0,-l].some(u=>blocked(q.x+dx*(h/2+s)+dy*u,q.y+dy*(h/2+s)-dx*u,0)))break
   q.travel=s
  }
 }
 let depth=Math.max(4,Math.round((q.travel+5)*t)),front=y+depth
 // Recessed cutout inside cabinet face + telescoping side rails
 box(l,y-2,a,3,'#0a0d12')
 box(l-1,y,a+2,depth+4,'#05080d7a')
 box(l,y,a,depth+2,ink);box(l+1,y,a-2,depth+1,shadeHex(tone,-.22))
 box(l+2,y,a-4,depth,'#0d1117')
 for(let sx of [l+1,l+a-2])box(sx,y,1,depth,'#707a82')
 if(depth>6){
  if(name==='Toolbox'){
   box(l+3,y+1,a-6,depth-3,'#1e2328')
   box(l+5,y+2,Math.max(4,Math.floor(a*.35)),2,'#b8c2c8');box(l+5,y+2,2,2,'#626c74')
   box(l+Math.floor(a*.58),y+2,4,Math.max(2,depth-5),'#b84038')
   box(l+Math.floor(a*.58)+1,y+1,2,2,'#d4dad8')
  }else if(name==='Filing cabinet'){
   for(let fy=y+2;fy<front-4;fy+=3){
    box(l+3,fy,a-6,2,(fy%6)?'#cfc29a':'#7f949e');box(l+5,fy,6,1,'#b88b3a')
   }
  }else if(name==='Server rack'){
   box(l+3,y+1,a-6,depth-3,'#244a3a')
   box(l+5,y+2,6,Math.max(2,depth-5),'#5688a8');box(l+a-8,y+2,3,2,'#192026')
   box(l+a-7,y+2,1,1,'#68f59a')
  }else if(name==='ATM'){
   for(let sx of [l+4,l+Math.floor(a/2)+1])box(sx,y+1,Math.floor((a-10)/2),depth-3,'#26343c')
   box(l+5,y+2,5,Math.max(2,depth-5),'#568568')
  }else if(name==='Teller drawer'||name==='Cash register'){
   for(let cx=l+3;cx<l+a-5;cx+=6){
    box(cx,y+1,5,depth-3,'#1a1714')
    box(cx+1,y+2,3,Math.max(2,depth-5),cx%12?'#67996e':'#cfc7ae')
    box(cx+1,y+2,3,1,'#cfb464')
   }
   dot(l+a-5,y+Math.floor(depth/2),1.4,'#aeb8be')
  }else{
   box(l+4,y+2,Math.round(a*.36),depth-4,'#cfc3a6');box(l+5,y+3,Math.round(a*.24),1,'#665d4f')
   box(l+4,y+1,5,1,'#cf9c4a')
   box(4,y+2,5,Math.max(2,depth-4),'#4f575e');box(4,y+2,5,1,'#9aa4ac')
  }
 }
 // Flush outer drawer faceplate + handle
 openPanel(l,front-2,a,5,tone,ink,hi,lo)
 box(-4,front,8,2,ink);box(-3,front,6,1,name==='Server rack'||name==='Filing cabinet'||name==='ATM'?'#b8c2c6':'#d6ba78')
}

// A latch releases before the hinge accelerates. Heavy seals take longer.
function lidTravel(age,duration){
 const u=clamp((age-.045)/duration,0,1)
 return u*u*(3-2*u)+.048*Math.sin(pi*u*3)*u
}
function openSuitcase(t,w,h,tone,ink,hi,lo){
 const a=-Math.floor(w/2),b=-Math.floor(h/2)
 openPanel(a,b,w,h,lo,ink,hi,ink)
 box(a+2,b+2,w-4,h-4,'#20232c')
 for(let i=0;i<3;i++){
  const x=a+3+i*Math.floor((w-6)/3),width=Math.floor((w-6)/3)-1
  box(x,b+4,width,h-8,['#777e8d','#965642','#c1af91'][i])
  box(x,b+6,width,1,'#ffeabd63')
 }
 box(a+2,1,w-4,2,'#252c37');box(-2,1,4,2,'#a89571')
 const fold=Math.cos(t*2.34),height=Math.max(2,Math.round(h*Math.abs(fold)))
 const y=b+Math.min(0,Math.round(h*fold))
 openPanel(a,y,w,height,fold>0?tone:lo,ink,hi,lo)
 if(height>5){
  for(const x of [a+5,a+w-7])box(x,y+1,2,height-2,'#202630')
  box(a+8,y+2,6,3,'#e3d3ac');box(a+9,y+3,4,1,ink)
 }
}
function openedFurniture(){
 for(let q of furnitureLoot){
  if(!q.looted||Math.abs(q.x-p.x)>990||Math.abs(q.y-p.y)>600)continue
  const age=time-q.openedAt
  const locker=/locker(s)?$/i.test(q.name),cold=/fridge|cooler/i.test(q.name),bag=/^(lost |checked )?luggage$/i.test(q.name)
  // A brief recoil as the drawer hits its stops.
  let t=age<.25?openness(q):age<.42?1-.028*(.42-age)/.17-.045*Math.sin(pi*(age-.25)/.17):1
  if(age<.68&&(locker||cold||bag||q.name==='Office safe'))t=lidTravel(age,cold?.56:locker?.31:bag?.42:.62)
  if(bag){const raw=q.tone||'#794736'
   rot(q.x,q.y,q.belt?0:q.drawAng??q.side*pi/2,()=>openSuitcase(t,q.w,q.h,raw,shadeHex(raw,-.74),shadeHex(raw,.26),shadeHex(raw,-.32)))
   continue
  }
  if(q.boxes){rot(0,0,0,()=>openBoxRack(q,t));continue}
  if(q.anim==='flightCase'){openFlightCase(q,t);continue}
  if(q.anim==='boxTower'){openBoxTower(q,t);continue}
  if(q.anim==='totePallet'){openTotePallet(q,t);continue}
  if(q.anim==='drumPallet'){openDrumPallet(q,t);continue}
  if(q.anim==='dollyCart'){openDollyCart(q,t);continue}
  if(q.name==='Cash pallet'||q.name==='Gold bars'||q.name==='Coin sacks'){
   rot(q.x,q.y,0,()=>openVaultStack(q,t,q.w,q.h,q.tone||'#594633','#1a1410','#785f46','#3a2c1e'))
   continue
  }
  if(q.name==='Washer'){
   let laundromat=q.w===28&&q.h===32
   rot(q.x,q.y,!laundromat&&q.w<q.h?pi/2:0,()=>openWasher(q,t,laundromat?q.w:Math.max(q.w,q.h),laundromat?q.h:Math.min(q.w,q.h),'#0e1319'))
   continue
  }
  if(['Shelf','Archive shelf','Equipment shelf','Freight shelf'].includes(q.name)){
   let raw=q.tone||'#5a5f55'
   rot(q.x,q.y,0,()=>openShelf(q,t,q.w,q.h,raw,shadeHex(raw,-.74),shadeHex(raw,.26),shadeHex(raw,-.32)))
   continue
  }
  let angled=q.drawAng!=null,side=!angled&&q.side%2!==0,w=side?q.h:q.w,h=side?q.w:q.h
  rot(q.x,q.y,angled?q.drawAng:q.side*pi/2,()=>{
   let raw=q.tone||({Lockers:'#5d6870',Desk:'#7a5c46',Drawers:'#805844',Parcel:'#967a5c','Prize case':'#431c40',Cupboard:'#8a8d89',Toolbox:'#923e3a',Shelf:'#5a5f55','Archive shelf':'#5a5f55','Equipment shelf':'#5a5f55','Cargo crate':'#815633',Box:'#996c40',Cabinet:'#596166','Medicine cabinet':'#92a6a1','Pantry cupboard':'#7a6b58','Espresso bar':'#5e422e','Pastry case':'#6a4932','Cafe fridge':'#8b979c','Kitchen cabinet':'#7a6b58','Kitchen counter':'#7a6b58','Serving counter':'#714b32','Cash register':'#454f56','Teller drawer':'#58636b','Gun locker':'#4a5943',Fridge:'#9aa4a4','Vending machine':'#7a2e2e','Server rack':'#252c33','Office safe':'#3a4147',ATM:'#3a4650','Ticket kiosk':'#32424e','Ammo crate':'#4c5b39','Field trauma kit':'#586d64','Military footlocker':'#3e4a3b','Lost luggage':'#7d4338','Luggage cart':'#745042',Generator:'#5a6634',Wardrobe:'#6a4d3b',Bin:'#364d42',Cooler:'#6d8284','Deposit boxes':'#4a3c2c'})[q.name]||'#7a5e48'
   let tone=raw,ink=shadeHex(tone,-.74),hi=shadeHex(tone,.26),lo=shadeHex(tone,-.32)
   if(['Box','Cargo crate','Parcel','Ammo crate','Field trauma kit','Military footlocker','Lost luggage','Luggage cart'].includes(q.name))return openChest(t,w,h,tone,ink,hi,lo)
   if(q.name==='Vase')return openVase(t,w,raw)
   if(q.name==='Generator')return openGenerator(t,w,h,tone,ink,hi,lo)
   if(['Shelf','Archive shelf','Equipment shelf','Freight shelf'].includes(q.name))return openShelf(q,t,w,h,tone,ink,hi,lo)
   if(locker||cold||['Cooler','Cafe fridge','Pastry case','Espresso bar','Prize case','Wardrobe','Lockers','Bin','Cabinet','Medicine cabinet','Pantry cupboard','Kitchen cabinet','Kitchen counter','Serving counter','Gun locker','Fridge','Vending machine','Office safe','Deposit boxes','Sink counter','Ticket kiosk'].includes(q.name))return openCabinet(q,t,w,h,tone,ink,hi,lo)
   openDrawer(q,t,w,h,tone,ink,hi,lo)
  })
 }
}

function openedCases(){
 for(let i=shells.length-1;i>=0;i--){
  let q=shells[i],life=(q.kind==='night'?1.2:180)-(time-q.openedAt)
  if(life<=0||loot.some(a=>dist(a,q)<30)){shells.splice(i,1);continue}
  faded(q,seenAlpha(q,16),()=>rot(q.x,q.y,0,()=>{
   c.globalAlpha*=Math.min(1,life*2)
   if(q.kind==='supply')woodenCrate(q,openness(q));else fieldCase(q.kind==='night',openness(q))
  }))
 }
}

// ---- Bank at run time ----
