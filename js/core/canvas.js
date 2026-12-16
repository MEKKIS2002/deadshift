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
// Canvas text is pixel art too: each string is drawn once in the pixel font, every
// antialiased edge is snapped fully on or off, and the sprite is cached and tinted.
const FH="'Jersey 10',monospace"
// Jersey 10 is built on a grid of 75/1400 em, so it is pixel-exact at 18.667 px (capitals 10 px tall)
// and whole multiples of that. Canvas text snaps to 1x, 2x or 3x so every letter stays on the pixel grid.
const FONT_UNIT=1400/75
function fontScale(size){return size<=17?1:size<=30?2:3}
function fontPx(size){return FONT_UNIT*fontScale(size)}
function gameFont(size){return fontPx(size).toFixed(3)+'px '+FH}
const textSprites=new Map()
function textSprite(t,size,col){
 t=String(t);let key=t+'|'+size+'|'+col,sp=textSprites.get(key)
 if(sp)return sp
 if(textSprites.size>900)textSprites.clear()
 let m=document.createElement('canvas'),g=m.getContext('2d'),font=gameFont(size)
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
  let ws=parts.map(q=>GLYPH_ICON[q]?PIXICON[GLYPH_ICON[q]][0].length*k:textSprite(q,size,col).w),tot=ws.reduce((a,b)=>a+b,0)
  let cx=x-(align==='center'?tot/2:align==='right'?tot:0)
  parts.forEach((q,i)=>{if(GLYPH_ICON[q]){let b=PIXICON[GLYPH_ICON[q]];pixIcon(g,GLYPH_ICON[q],cx,y-Math.round((10+b.length)/2)*k,col,k)}else pixText(g,q,cx,y,size,col);cx+=ws[i]})
  return
 }
 let sp=textSprite(t,size,col),ox=align==='center'?sp.w/2:align==='right'?sp.w:0
 g.drawImage(sp.c,Math.round(x-ox-1),Math.round(y-sp.base))
}
function label(t,x,y,size,col='#f8f6e2',align='left'){pixText(ctx,t,x,y,size,col,align)}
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
