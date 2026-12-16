function openness(q){return 1-(1-clamp((time-q.openedAt)/.38,0,1))**3}
function unseal(q,kind){
 shells.push({x:q.x,y:q.y,openedAt:time,kind})
}
function openChest(t,w,h,tint){
 let a=w/2,b=h/2,l=Math.round(h*t),tone=grim(tint,.24),ink=shadeHex(tone,-.76),hi=shadeHex(tone,.28),lo=shadeHex(tone,-.32)
 box(-a-1,-b+1,w+5,h+5,'#060a1188')
 box(-a,-b,w,h,ink);box(1-a,1-b,w-2,h-2,tone)
 box(1-a,1-b,w-2,1,hi);box(1-a,b-2,w-2,1,lo)
 // Dark recessed crate interior with plank ribs
 box(3-a,3-b,w-6,h-6,'#0d0f13');box(4-a,4-b,w-8,h-8,'#201e23')
 for(let i=8-a;i<a-6;i+=7)box(i,4-b,1,h-8,'#121116')
 // Hinged lid pulled back
 let ly=Math.round(-b-l*.58),lh=Math.max(4,Math.round(h-l*.54))
 box(-a,ly,w,lh,ink);box(1-a,ly+1,w-2,lh-2,tone)
 box(1-a,ly+1,w-2,1,hi);box(1-a,ly+lh-2,w-2,1,lo)
 for(let k of [-1,1]){box(k*(a-5)-1,b-3,3,4,'#1c1814');box(k*(a-5),b-2,2,2,'#c7a772')}
 box(-3,b-2,6,3,'#1a1714');box(-2,b-1,4,1,'#9c8662')
}
function openedFurniture(){
 for(let q of furnitureLoot){
 if(!q.looted||Math.abs(q.x-p.x)>990||Math.abs(q.y-p.y)>600)continue
 let t=openness(q),side=q.side%2!==0,w=side?q.h:q.w,h=side?q.w:q.h
 rot(q.x,q.y,q.side*pi/2,()=>{
 let raw=q.tone||({Lockers:'#678087',Desk:'#625143',Parcel:'#93785c','Prize case':'#431c40',Cupboard:'#713e38',Toolbox:'#814433',Shelf:'#5f635f',Box:'#996c40'})[q.name]||'#866550'
 let tone=grim(raw,.26),ink=shadeHex(tone,-.76),hi=shadeHex(tone,.28),lo=shadeHex(tone,-.32)
 if(q.name==='Box'||q.name==='Parcel')return openChest(t,w,h,raw)
 if(q.name==='Vase'){
 dot(0,0,w*.46*t,'#181418')
 for(let i=0;i<7;i++)rot(0,0,i*2.4,()=>{box((w*.52+i)*t-1,-1,5,4,'#181418');box((w*.52+i)*t,0,3,2,i%2?'#d6a374':'#854e40');box((w*.52+i)*t,0,2,1,'#f2cfa4')})
 return
 }
 if(q.name==='Washer'){
 dot(0,0,10*t,'#0b151e');dot(0,0,8*t,'#182633')
 dot(-9*t,0,10,'#14191f');dot(-9*t,0,9,'#aeb8b9');dot(-9*t,0,7,'#213140');dot(-9*t,0,5,'#4d6473');box(-9*t-3,-3,2,2,'#d4eef7')
 return
 }
 if(['Shelf','Cooler','Prize case','Wardrobe','Lockers','Bin'].includes(q.name)){
 let a=Math.max(4,Math.floor((w-4)*.44*t)),d=Math.min(h-5,40)
 box(2-a,h/2-d-2,a,d,'#080f16d8')
 for(let j=9;j<d;j+=10){box(2-a,h/2-j-2,a,2,ink);box(2-a,h/2-j-2,a,1,tone)}
 // Swung-open beveled door panel
 box(1,h/2-d-2,a+2,d+2,'#05091070')
 box(2,h/2-d-2,a,d,ink);box(3,h/2-d-1,Math.max(1,a-2),Math.max(1,d-2),tone)
 box(3,h/2-d-1,Math.max(1,a-2),1,hi);box(3,h/2-4,Math.max(1,a-2),1,lo)
 box(4,h/2-d/2-4,2,6,'#14191f');box(4,h/2-d/2-3,1,4,'#cfd4ce')
 if(q.name==='Cooler'||q.name==='Prize case'){box(6,h/2-d+1,Math.max(1,a-6),Math.max(1,d-6),'#223d4acc');box(7,h/2-d+2,2,Math.max(1,d-10),'#b8eeff44')}
 return
 }
 // Slide one drawer past the near edge, leaving the worktop and its contents intact.
 let a=Math.min(33,w-5),l=-a/2,y=h/2-3
 if(q.travel==null){
 let dx=-Math.round(Math.sin(q.side*pi/2)),dy=Math.round(Math.cos(q.side*pi/2))
 q.travel=0
 for(let s=2;s<=13;s++){
 if([l,0,-l].some(u=>blocked(q.x+dx*(h/2+s)+dy*u,q.y+dy*(h/2+s)-dx*u,0)))break
 q.travel=s
 }
 }
 let depth=Math.round((q.travel+3)*t),front=y+depth
 box(l-1,y,a+3,depth+5,'#05091090')
 box(l,y,a,depth+2,ink);box(l+1,y,a-2,depth+1,tone)
 box(l+2,y,a-4,depth,'#0d1218dc')
 if(depth>6){
 box(l+4,y+2,Math.round(a*.35),depth-4,'#c2b79c');box(l+5,y+3,Math.round(a*.24),1,'#5e564a');box(l+4,y+1,6,1,'#d4a259')
 box(2,y,2,depth,lo);box(5,y+2,4,depth-4,'#535b61');box(5,y+2,4,1,'#96a0a6')
 }
 box(l,front-2,a,5,ink);box(l+1,front-1,a-2,3,tone);box(l+1,front-1,a-2,1,hi);box(l+1,front+1,a-2,1,lo)
 box(-5,front,10,2,'#141820');box(-4,front,8,1,'#d4dad2')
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
