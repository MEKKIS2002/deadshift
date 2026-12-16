function openness(q){return 1-(1-clamp((time-q.openedAt)/.38,0,1))**3}
function unseal(q,kind){
 shells.push({x:q.x,y:q.y,openedAt:time,kind})
}
function openChest(t,w,h,tint){
 let a=w/2,b=h/2,l=Math.round(h*t)
 box(-a-2,-b,w+5,h+4,'#080b1199')
 box(-a,-b,w,h,'#14161c');box(1-a,1-b,w-2,h-2,tint)
 box(3-a,3-b,w-6,h-6,'#100f13');box(4-a,5-b,w-8,h-9,'#27242a')
 box(-a,-b-l*.58,w,h-l*.54,'#13151a')
 box(1-a,1-b-l*.58,w-2,h-l*.54-2,tint)
 box(2-a,2-b-l*.58,w-4,2,'#e3d3a980')
 for(let k of [-1,1])box(k*(a-5)-1,b-3,3,4,'#b69867')
 box(-3,b-2,6,3,'#514337')
}
function openedFurniture(){
 for(let q of furnitureLoot){
 if(!q.looted||Math.abs(q.x-p.x)>990||Math.abs(q.y-p.y)>600)continue
 let t=openness(q),side=q.side%2!==0,w=side?q.h:q.w,h=side?q.w:q.h
 rot(q.x,q.y,q.side*pi/2,()=>{
 let tone=q.tone||({Lockers:'#678087',Desk:'#625143',Parcel:'#93785c','Prize case':'#431c40',Cupboard:'#713e38',Toolbox:'#814433',Shelf:'#5f635f',Box:'#996c40'})[q.name]||'#866550'
 if(q.name==='Box'||q.name==='Parcel')return openChest(t,w,h,tone)
 if(q.name==='Vase'){
 dot(0,0,w*.46*t,'#211c20')
 for(let i=0;i<7;i++)rot(0,0,i*2.4,()=>box((w*.55+i)*t,0,4,3,i%2?'#dda978':'#885345'))
 return
 }
 if(q.name==='Washer'){
 dot(0,0,10*t,'#0b151e');dot(-9*t,0,10,'#abbab9');dot(-9*t,0,8,'#263645');dot(-9*t,0,6,'#586868')
 return
 }
 if(['Shelf','Cooler','Prize case','Wardrobe','Lockers','Bin'].includes(q.name)){
 let a=Math.floor((w-4)*.44*t),d=Math.min(h-5,40)
 box(2-a,h/2-d-2,a,d,'#081017cc')
 for(let j=9;j<d;j+=10)box(2-a,h/2-j-2,a,2,tone)
 box(2,h/2-d-2,a,d,tone);box(2,h/2-d-2,a,2,'#ffffff55');box(4,h/2-d/2-4,2,6,'#191e23')
 if(q.name==='Cooler'||q.name==='Prize case')box(7,h/2-d,a-6,d-5,'#253e4bbb')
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
 box(l-1,y-1,a+2,depth+5,'#060911aa');box(l,y,a,depth+2,tone)
 box(l+2,y,a-4,depth,'#0b1119ba')
 if(depth>6){
 box(l+4,y+2,a*.33,depth-4,'#aaa08b');box(l+5,y+3,a*.22,1,'#665d53')
 box(2,y,2,depth,tone);box(5,y+2,3,depth-4,'#56585a')
 }
 box(l,front-2,a,5,tone);box(l,front-2,a,1,'#ffffff55')
 box(l,front+2,a,1,'#11141c99');box(-5,front,10,2,'#151820');box(-4,front,8,1,'#cad0c6')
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
