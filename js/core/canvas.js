const cv=document.querySelector('canvas'),layer=document.querySelector('#layer'),pi=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rnd=n=>Math.random()*n,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
let c=cv.getContext('2d'),screenInk=c,ctx=c

function denseOnScreen(items,min,w,h){
 if(items.length<min)return false
 const zoom=view()
 for(const item of items){
  if(Math.abs(item.x-p.x)<w*zoom&&Math.abs(item.y-p.y)<h*zoom&&--min===0)return true
 }
 return false
}
// Draw in screen pixels, then apply the destination's sight clip just once.
// Blackwater benefits from keeping dense debris separate from the infected.
// On the other maps reusing one surface gives better frame pacing.
const batchLayers=[]
function drawClippedBatch(paint,slot=0){
 const dest=c,prior=ctx
 if(!batchLayers[slot]){
  const layer=document.createElement('canvas')
  layer.width=cv.width;layer.height=cv.height
  batchLayers[slot]=layer.getContext('2d')
 }
 const g=batchLayers[slot]
 g.clearRect(0,0,cv.width,cv.height)
 g.save()
 g.setTransform(dest.getTransform())
 g.imageSmoothingEnabled=dest.imageSmoothingEnabled
 try{
  c=screenInk=ctx=g
  paint()
 }finally{
  c=screenInk=dest;ctx=prior
  g.restore()
 }
 dest.save();dest.resetTransform();dest.drawImage(g.canvas,0,0);dest.restore()
}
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
// Icons are 7x7 pixel bitmaps ('#' = lit), drawn on the canvas and inlined as crisp SVG in menus.
const PIXICON={
 coin:['...#...','..###..','.#####.','###.###','.#####.','..###..','...#...'],
 hp:['..###..','..###..','#######','#######','#######','..###..','..###..'],
 scrap:['.#.#.#.','.#####.','###.###','##...##','###.###','.#####.','.#.#.#.'],
 cash:['..#.#..','.#####.','##.#...','.#####.','...#.##','.#####.','..#.#..'],
 combat:['##...##','###.###','.#####.','..###..','.#####.','###.###','##...##'],
 move:['##.....','####...','.#####.','..#####','.#####.','####...','##.....'],
 loot:['#######','#.....#','#######','#..#..#','#.###.#','#.....#','#######'],
 play:['#......','###....','#####..','#######','#####..','###....','#......'],
 close:['#.....#','.#...#.','..#.#..','...#...','..#.#..','.#...#.','#.....#'],
 up:['...#...','..###..','.#####.','#######','..###..','..###..','..###..'],
 down:['..###..','..###..','..###..','#######','.#####.','..###..','...#...'],
 tri:['#######','.#####.','..###..','...#...'],
 dot:['.###.','#####','#####','#####','.###.'],
 bolt:['...##','..##.','.####','..##.','.##..','##...'],
 flag:['##.....','#####..','#######','#####..','##.....','#......','#......'],
 sq:['#####','#####','#####','#####','#####'],
 check:['......#','.....##','#...##.','##.##..','.###...','..#....']}
// One legacy coin is now 1,000 coins. Raid cash and XP use separate units.
const coinScale=1000, coinsFromLegacy=n=>Math.round(n*coinScale)
const ICON={hp:'✚',cash:'$',scrap:'⚙',coin:'◈',xp:'XP'},TONE={hp:'#eceee6',cash:'#e9d9a6',scrap:'#d9a46a',coin:'#f2b33d',xp:'#5aa6d6'}
// Text glyphs that menus may contain, mapped to the pixel icon that replaces them.
const GLYPH_ICON={'◈':'coin','✚':'hp','⚙':'scrap','✕':'combat','➤':'move','▣':'loot','▶':'play','►':'play','↑':'up','↓':'down','▼':'tri','▾':'tri','●':'dot','⚡':'bolt','✓':'check','✔':'check','■':'sq'}
function iconSVG(k){let b=PIXICON[k];if(!b)return '';let w=b[0].length,h=b.length,d=''
 b.forEach((row,y)=>{for(let x=0;x<w;x++)if(row[x]==='#')d+='M'+x+' '+y+'h1v1h-1Z'})
 return '<svg class="pxi" viewBox="0 0 '+w+' '+h+'" style="width:'+(w/7)+'em" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>'}
function pixIcon(g,k,x,y,col,s=1){let b=PIXICON[k];if(!b)return;g.fillStyle=col
 b.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')g.fillRect(Math.round(x)+i*s,Math.round(y)+j*s,s,s)})}
// Menus get pixel icons in place of text glyphs and text amounts with the shared icon.
function amount(k,n){n=(+n||0).toLocaleString('en-US');return k==='xp'?n+' XP':ICON[k]+' '+n}
// 5x7 bitmap font for small canvas text (capitals, digits and signs); each row is two hex digits.
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f'}
 Object.assign(glyphs,{
 '0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e',
 '.':'00000000000606','-':'0000001f000000','+':'0004041f040400','/':'01010204081010','%':'19190204081313','[':'0e08080808080e',']':'0e02020202020e','·':'00000004000000','°':'06090600000000','&':'0c12140815120d','→':'0004021f020400','⚙':'04150e1b0e1504'})
 Object.assign(glyphs,{'$':'040f140e051e04',':':'00040000000400',',':'00000000000408','!':'04040404040004','?':'0e110102040004','(':'02040808080402',')':'08040202020408',"'":'04040000000000','"':'0a0a0000000000','=':'00001f001f0000','<':'02040810080402','>':'08040201020408','#':'0a0a1f0a1f0a0a','_':'0000000000001f','*':'0004150e150400','×':'00110a040a1100','.':'00000000000404','-':'0000000e000000','+':'0004040e040400','/':'01010204081010','%':'19190204081313','·':'00000004000000','&':'0c12140815120d','[':'0e08080808080e',']':'0e02020202020e','°':'06090600000000'})
// Canvas text is pixel art too: each string is drawn once in the pixel font, every
// antialiased edge is snapped fully on or off, and the sprite is cached and tinted.
const FH="'Jersey 10',monospace"
// Jersey 10 is built on a grid of 75/1400 em, so it is pixel-exact at 18.667 px (capitals 10 px tall)
// and whole multiples of that. Canvas text snaps to 1x, 2x or 3x so every letter stays on the pixel grid.
const FONT_UNIT=1400/75
function fontScale(size){return size<=24?1:size<=40?2:3}
function fontPx(size){return FONT_UNIT*fontScale(size)}
function gameFont(size){return fontPx(size).toFixed(3)+'px '+FH}
const textSprites=new Map()
function textSprite(t,size,col){
 t=String(t);let key=t+'|'+size+'|'+col,sp=textSprites.get(key)
 if(sp)return sp
 if(textSprites.size>900)textSprites.clear()
 if(size<=13){
  // Small text uses the 5x7 bitmap capitals: 6 px per letter, 7 px tall, sharp at any scale.
  let s=t.toUpperCase().replace(/[−–—]/g,'-'),m=document.createElement('canvas'),g=m.getContext('2d')
  m.width=Math.max(1,s.length*6);m.height=9;g.fillStyle=col
  ;[...s].forEach((ch,n)=>{let code=glyphs[ch];if(!code)return
   for(let y=0;y<7;y++){let bits=parseInt(code.slice(y*2,y*2+2),16);for(let j=0;j<5;j++)if(bits&(16>>j))g.fillRect(n*6+j+1,y+1,1,1)}})
  sp={c:m,w:s.length*6-1,base:8,small:true};textSprites.set(key,sp);return sp
 }
 let m=document.createElement('canvas'),g=m.getContext('2d',{willReadFrequently:true}),font=gameFont(size)
 g.font=font;let w=Math.max(1,Math.ceil(g.measureText(t).width)+2),px=fontPx(size),h=Math.ceil(px*1.3)+2
 m.width=w;m.height=h;g.font=font;g.textBaseline='alphabetic';g.fillStyle='#fff';let base=Math.ceil(px*.95)+1;g.fillText(t,1,base)
 let im=g.getImageData(0,0,w,h),a=im.data
 for(let i=3;i<a.length;i+=4)a[i]=a[i]>96?255:0
 g.putImageData(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,w,h)
 sp={c:m,w:w-2,base};textSprites.set(key,sp);return sp
}
function pixText(g,t,x,y,size,col='#f8f6e2',align='left'){
 t=String(t)
 if(glyphRe.test(t)){
  // Icon glyphs inside a string are drawn as pixel icons between the text runs.
  let k=fontScale(size),parts=t.split(new RegExp('('+glyphRe.source+')')).filter(Boolean)
  let ws=parts.map(q=>GLYPH_ICON[q]?PIXICON[GLYPH_ICON[q]][0].length*k+1:textSprite(q,size,col).w),tot=ws.reduce((a,b)=>a+b,0)
  let cx=x-(align==='center'?tot/2:align==='right'?tot:0)
  parts.forEach((q,i)=>{if(GLYPH_ICON[q]){let b=PIXICON[GLYPH_ICON[q]];pixIcon(g,GLYPH_ICON[q],cx,size<=13?y-b.length:y-Math.round((10+b.length)/2)*k,col,k)}else pixText(g,q,cx,y,size,col);cx+=ws[i]})
  return
 }
 let sp=textSprite(t,size,col),ox=align==='center'?sp.w/2:align==='right'?sp.w:0
 g.drawImage(sp.c,Math.round(x-ox-1),Math.round(y-sp.base))
}
function label(t,x,y,size,col='#f8f6e2',align='left'){pixText(ctx,t,x,y,size,col,align)}
let gates=[]
let lookX=0,lookY=0
function aimScreen(){return typeof spectating==='function'&&spectating()?[480,270]:[480-lookX,270-lookY]}
function aimVector(){let [sx,sy]=aimScreen();return [mouse.x-sx,mouse.y-sy]}
function aimAngle(){let [dx,dy]=aimVector();return Math.atan2(dy,dx)}
function aimWorld(){let [dx,dy]=aimVector();return {x:p.x+dx*view(),y:p.y+dy*view()}}
// Map dimensions are swapped by useMap() when another map (the safehouse) is active.
let OX=400,OY=2560,X=12000,Y=5820
const EAST_GRID_X=7600,EAST_GRID_FADE=640
const lime='#f2b33d',cyan='#65e9fa',doors=[],stations=[],loot=[],vents=[],walls=[],cars=[],lights=[],blocks=[],bridges=[-1375,-452,410,1180,1770],avenues=[640,1600,2704]
// Keep the city floor canvas tiny until Blackwater is selected and deployed.
const floor=document.createElement('canvas');floor.width=1;floor.height=1
let cityLoaded=false
const citySteps=[]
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
// Shared pixel-art shading and offscreen pixel-sheet builder used across gear, melee, hero, and furniture.
function shadeHex(hex,f){
 let n=parseInt(hex.slice(1,7),16),r=n>>16,g=n>>8&255,b=n&255
 let k=v=>Math.round(f<0?v*(1+f):v+(255-v)*f)
 return '#'+[k(r),k(g),k(b)].map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('')
}
function muteHex(hex,f){let n=parseInt(hex.slice(1,7),16),r=n>>16,g=n>>8&255,b=n&255,l=.3*r+.59*g+.11*b
 let k=v=>clamp(Math.round((v+(l-v)*f)*(1-f*.18)),0,255).toString(16).padStart(2,'0');return '#'+k(r)+k(g)+k(b)}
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
// Menus are HTML; any icon glyph that ends up in them is swapped for the same pixel icon the canvas uses.
var glyphRe=new RegExp('['+Object.keys(GLYPH_ICON).join('')+']')
function pixelGlyphs(root){
 if(root.nodeType===3){if(glyphRe.test(root.nodeValue))swapGlyphs(root);return}
 if(root.nodeType!==1||root.closest?.('textarea,svg,script'))return
 let w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),hits=[]
 while(w.nextNode())if(glyphRe.test(w.currentNode.nodeValue)&&!w.currentNode.parentElement.closest('textarea,svg,script'))hits.push(w.currentNode)
 hits.forEach(swapGlyphs)
}
function swapGlyphs(t){
 if(!t.parentNode)return
 let f=document.createDocumentFragment()
 for(let part of t.nodeValue.split(new RegExp('('+glyphRe.source+')'))){
  if(!part)continue
  if(GLYPH_ICON[part]){let s=document.createElement('span');s.className='pxiWrap';s.innerHTML=iconSVG(GLYPH_ICON[part]);f.append(s.firstChild)}
  else f.append(part)
 }
 t.replaceWith(f)
}
{let host=document.getElementById('layer')
 if(host)new MutationObserver(ms=>{for(let m of ms){if(m.type==='characterData')pixelGlyphs(m.target);else m.addedNodes.forEach(pixelGlyphs)}}).observe(host,{childList:true,subtree:true,characterData:true})}
