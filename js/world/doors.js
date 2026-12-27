function doorPrice(g){return Math.ceil(115*p.cost*(1-g.leaf/gateMax(g)))}
function repairDoor(){
 let g=interactable()
 if(!g?.wood||g.leaf<=0||g.leaf>=gateMax(g))return
 let cost=doorPrice(g)
 if(p.cash<cost)return say('Need $ '+(cost-p.cash)+' more')
 p.cash-=cost;g.leaf=gateMax(g);if(g.h)g.h=g.leaf
 playFX('wood1',.5,g);playFX('snap',.42,g,1,.13)
 burst(g.x,g.y,'#deb985',9)
}
function toggleDoor(g){
 if(g.cell)return unlockCell(g)
 if(!g.wood||!g.leaf)return
 if(!g.h&&([p,...z].some(n=>overlapsGate(g,n.x,n.y))))return say('Doorway blocked')
 g.h=g.h?0:g.leaf;g.changed=time;lastShadow=''
 playFX(g.metal||mapName==='westbridge'?'iron':'wood1',.46,g,g.h?.82:1.15);playFX('latch',.32,g,g.h?.8:1.09,.12);lampRevision++
}
// Doors: narrow openings get one ordinary leaf, wide entrances keep double doors.
// Drawn in the 48-unit frame the caller scales to the real opening.
function doorLook(g){
 if(g.doorLook)return g.doorLook
 let h=Math.abs(Math.sin(g.x*12.9898+g.y*78.233)*43758.5453)%1,k=Math.abs(Math.sin(g.x*3.71+g.y*91.13)*9137.13)%1
 let tones=g.metal||(!g.cell&&mapName==='westbridge')
  ?(g.outer?[['#39454e','#5b6c77','#182026'],['#2e3a42','#4c5b66','#13191e'],['#404952','#64707c','#1b2126']]:[['#4d5962','#71808b','#232b32'],['#58636b','#7b8992','#293138'],['#414e57','#62727c','#1d252b']])
  :g.outer?[['#4f3a2a','#735743','#24190f'],['#37453d','#55695c','#18201b'],['#5a2a21','#7e3d31','#2a120e'],['#383b42','#585d68','#17191d']]
          :[['#6f5a49','#917a65','#33281f'],['#827e71','#a7a292','#3e3c35'],['#5d4b3a','#7b6752','#2a211a'],['#61665e','#848a80','#2c2f2b']]
 let [base,hi,deep]=tones[Math.floor(h*tones.length)]
 let L={single:!g.cell&&(g.span||48)<=37,hinge:k<.5?-1:1,swing:1,base,hi,deep,blood:k>.7?(h*997)%1:-1}
 doorSwing(g,L)
 return g.doorLook=L
}
// Pick hinge side and swing direction so the leaf sweeps through open floor, never
// into a wall, car or machine. Exterior doors prefer to open into the building.
function doorSwing(g,L){
 let kk=(g.span||48)/48,ca=Math.cos(g.a),sa=Math.sin(g.a),best=null
 let hit=(x,y)=>{let v=solids[(Math.floor(y)+OY)*X+Math.floor(x)+OX];return v&11?3:v&4?1:0}
 for(let hinge of L.single?[L.hinge,-L.hinge]:[0])for(let w of [1,-1]){
  let cost=0,leaves=L.single?[[hinge,94]]:[[-1,47],[1,47]]
  for(let [s,len] of leaves)for(let f of [.35,.7,1])for(let t=6;t<=len*kk;t+=4){
   let th=w*s*f*1.4,lx=s*47*kk-s*t*Math.cos(th),ly=-s*t*Math.sin(th)
   cost+=hit(g.x+lx*ca-ly*sa,g.y+lx*sa+ly*ca)
  }
  // Probe which side is indoors: the swing side is local -w.
  let px=g.x+12*w*sa,py=g.y-12*w*ca,indoors=!!inside(px,py)&&!inside(g.x-12*w*sa,g.y+12*w*ca)
  if(g.outer&&!indoors)cost+=2
  if(!best||cost<best.cost)best={cost,hinge,w}
 }
 if(L.single)L.hinge=best.hinge
 L.swing=best.w
}
function doorLeaf(g,L,len){
 if(g.cell&&g.code==='STAFF'){
  box(0,-4,len,10,'#04070b99')
  box(0,-4,len,8,'#13191e');box(1,-3,len-2,6,'#3f4d57')
  box(1,-3,len-2,1,'#7a8c98');box(1,2,len-2,1,'#222c34')
  box(6,-2,Math.max(8,len-14),4,'#2b363e')
  if(len>26){
   box(9,-1,Math.min(14,len-20),2,'#10202a')
   box(10,-1,Math.min(10,len-22),1,'#537a8c88')
  }
  box(len-11,-3,9,6,'#1f2830');box(len-9,-2,5,4,'#8d9aa2')
  return
 }
 if(g.cell){
  box(0,-5,len,11,'#05080c88');box(1,-4,len-2,8,'#2b343a')
  for(let j=3;j<len-3;j+=7){box(j,-5,3,10,'#11171c');box(j,-5,1,9,'#7d8a88')}
  box(len-7,-3,5,6,'#8f7a4c');box(len-6,-2,2,2,'#2a2214');return
 }
 if(g.glassDoor){
  box(0,-4,len,8,'#1b262f');box(1,-3,len-2,6,'#526470')
  // Translucent storefront tempered glass pane + crisp diagonal glare + aluminum pull handle
  const pw=Math.max(4,len-10)
  box(5,-3,pw,6,'#09141d22')
  box(5,-2,pw,4,'#4d90ad66')
  box(6,-2,pw-2,1,'#cceef977')
  box(len-11,-3,7,6,'#6f808c');box(len-15,-4,4,8,'#26333d');box(len-14,-4,2,8,'#a3b2bc')
  box(1,-3,4,6,'#6d7e8a')
  return
 }
 if(g.metal||mapName==='westbridge'){
  box(0,-4,len,10,'#03050899')
  box(0,-4,len,8,'#12181e')
  box(1,-3,len-2,6,L.base)
  box(1,-3,len-2,1,L.hi);box(1,2,len-2,1,L.deep)
  box(5,-2,Math.max(8,len-11),4,L.deep+'88')
  if(len>28){
   box(9,-1,Math.min(11,len-22),2,'#15232d')
   box(10,-1,Math.min(8,len-24),1,'#5e819288')
  }
  box(len-16,-2,10,4,'#8f9da6');box(len-15,-1,8,2,'#343f47')
  box(len-6,-2,4,4,'#9daab2')
  box(1,-3,3,6,'#7c8a92')
  box(2,-2,1,4,'#222b31');box(len-5,-1,2,1,'#d8ded6')
  return
 }
 box(0,-4,len,10,'#03050799')
 box(0,-4,len,8,'#0d0a09')
 box(1,-3,len-2,6,L.base)
 box(1,-3,len-2,1,L.hi);box(1,2,len-2,1,L.deep)
 // Grain, worn paint and dirt.
 for(let i=2;i<len-5;i+=5){let q=(i*37+Math.round(g.x+g.y))%13;box(i,-2+q%4,3+q%5,1,'#00000026')}
 for(let i=0;i<5;i++){let x=3+((i*53+Math.round(g.x*7+g.y))%Math.max(6,len-12));box(x,-3,2+i%3,6,'#120c0835')}
 box(len-2,-3,1,6,'#080605')
 // Hinges and lever handles on both faces.
 for(let y of [-4,2]){box(1,y,3,2,'#141515');box(1,y,2,1,'#6d6f69')}
 let hx=len-(len>60?9:7)
 box(4,-2,len-17,1,'#0c111646');box(5,1,len-19,1,'#e2c29233')
 box(hx-2,-3,4,6,'#191817');box(hx-1,-3,2,5,'#9e8763');box(hx-1,-1,1,2,'#27211d')
 box(hx-1,-5,3,1,'#2b2925');box(hx-5,-6,6,2,'#151412');box(hx-5,-6,5,1,'#c2b795')
 box(hx-1,4,3,1,'#2b2925');box(hx-5,4,6,2,'#151412');box(hx-5,5,5,1,'#968c71')
 // Old blood dragged along the edge of some doors.
 if(L.blood>=0){
  let x=Math.round(len*(.25+.45*L.blood))
  box(x,-3,Math.round(len*.22),1,'#5a0f10b0');box(x+2,-2,Math.round(len*.12),1,'#3e0a0b90')
  box(x+3,-5,1,2,'#4a0c0c');box(x+7,-5,1,1,'#4a0c0c');box(x+1,3,1,2,'#3b0909')
 }
}
function drawDoor(g){
 let f=clamp((time-g.changed)/.22,0,1)
 f=f*f*(3-2*f)
 let open=g.h?1-f:f,L=doorLook(g)
 let leaves=L.single?[[L.hinge,94]]:[[-1,47],[1,47]],k=(g.span||48)/48
 // The caller squeezes the frame horizontally. Undo it so an open leaf keeps the
 // width of its opening instead of the full 48-unit template.
 c.save();c.scale(1/k,1)
 for(let [s,len] of leaves)rot(s*47*k,0,L.swing*s*open*(L.single?1.4:1.48),()=>{
  c.scale(-s*k,1)
  if(g.cell)doorLeaf(g,L,len);else wornWood(g,s,()=>doorLeaf(g,L,len),len)
 })
 c.restore()
 if(g.cell&&g.h){
  if(g.code==='STAFF'){
   box(-9,-8,18,16,'#111820');box(-7,-6,14,12,'#26323a')
   box(-5,-4,10,5,p.cellKeys.has(g.code)?'#52e69a':'#e39a42')
   box(-4,2,8,3,'#798a96');box(-2,3,4,1,'#0e151a')
  }else{
   box(-8,-8,16,16,'#111820');box(-5,-3,10,8,p.cellKeys.has(g.code)?'#8defb2':'#e3b450');box(-4,-7,8,5,'#c3cccd');box(-2,-5,4,2,'#1c2025');box(-1,-1,2,4,'#141716')
  }
 }
 if(g.h&&!g.cell&&(g.hot>0||g.h<gateMax(g)&&dist(g,p)<80)){
 box(-23,-15,46,4,'#151515');box(-22,-14,44*g.h/gateMax(g),2,'#ffab65')
 }
}

function gateMax(g){return g.wood?8*p.wall:p.wall*(g.reinforced?2:1)}
let tearing=null,tearTime=0
function nearbyBarricade(){
 let target=null,best=68
 for(let g of doors)if(!g.wood&&!g.steel&&!g.cell&&g.h>0&&Math.abs(p.x-g.x)<best&&Math.abs(p.y-g.y)<best){
 let d=dist(p,g)
 if(aimed(g)&&d<best&&line(p,g,0)&&clearSight(g)){target=g;best=d}
 }
 return target
}
function refund(g){
 return g.h>gateMax(g)/2?Math.floor((g.paid||0)/5):0
}
function dismantleTick(dt){
 if(!tearing)return
 let g=tearing
 if(!keys.v||nearbyBarricade()!==g){tearing=null;return}
 tearTime+=dt
 if(tearTime<1)return
 let credit=refund(g)
 p.cash+=credit;lampRevision++
 g.paid=g.h=g.hot=g.thud=0;g.reinforced=false
 g.protectedUntil=0
 tearing=null
 burst(g.x,g.y,'#ad835a',15);playFX('break',.65,g)
reportNoise(g,440)
}
function price(g){
 let hp=gateMax(g)
 return Math.ceil((!g.h?155:g.h<hp?35+Math.ceil((1-g.h/hp)*(g.reinforced?195:105)):225)*p.cost)
}
function plank(x,y,a,w,col,steel=false){
 rot(x,y,a,()=>{
 let l=-w/2
 box(l-1,-3,w+2,9,'#05080bbb');box(l,-3,w,6,col);box(l,-3,w,1,steel?'#7f8b8c':'#8a6d52');box(l,2,w,1,'#120c0a66')
 box(l+1,1,w*.6,1,'#17151666');box(l+w*.42,-1,w*.52,1,'#23171677')
 box(l,-1,4,1,'#2c231b');box(-l-4,1,4,2,'#332117')
 for(let s of [-1,1]){dot((w*.5-6)*s,0,1.6,'#25282b');box((w*.5-6)*s,-1,1,1,'#ccbea1')}
 })
}
function drawAutoDoor(g){
 let s=Math.max(0,Math.min(1,g.slide??0))
 // Floor brushed steel guide track
 box(-48,-4,96,8,'#1b232a');box(-47,-3,94,6,'#3e4c56');box(-46,-1,92,2,'#141b21')
 // Bi-parting tempered glass sliding leaves
 for(let d of [-1,1]){
  let x0=d<0?-46-42*s:42*s
  box(x0,-3,46,6,'#202c36')
  box(x0+2,-2,42,4,'#4b90ad5c')
  box(x0+3,-2,40,1,'#bfeef96e')
  box(x0+(d<0?43:0),-3,3,6,'#6c7e8b');box(x0+(d<0?0:43),-3,3,6,'#34424d')
  box(x0+12,0,22,1,'#e2f4fa55')
 }
 // Overhead sensor header housing across piers
 box(-50,-9,100,4,'#141c23');box(-49,-8,98,2,'#627582')
 box(-7,-9,14,3,'#0e151c');box(-4,-8,8,1,s>.05?'#58ee9e':'#8fa6b4')
}
function barricade(g,showHealth=true){
 if(g.auto)return drawAutoDoor(g)
 if(g.steel)return steelArt(g)
 if(g.window){sashArt(g);curtainEdges(g);if(!g.h)return}
 if(g.wood||g.cell)return drawDoor(g)
 let ratio=g.h/gateMax(g),sign=Math.sin(g.x*37+g.y)>0?1:-1
 if(!g.h){
 for(let s of [-1,1])plank(42*s,2*s,.25*s,13,'#47362a')
 return}
 c.save()
 if(g.flexUntil>time)c.translate(0,g.flexSide*3*Math.sin((g.flexUntil-time)*pi/.27))
 if(g.hot>.76)c.translate(0,Math.sin(time*62)*1.3)
 wornWood(g,0,()=>{
 for(let s of [-1,1]){
 box(s*43-4,-8,8,17,'#2a2824')
 for(let j=-6;j<7;j+=5)box(s*43-4,j,8,2,'#4e4335')
 }
 if(ratio>.45)plank(1,-4,.036*sign,94,'#55402f')
 plank(-1,3,-.057*sign,95,'#5f4836')
 plank(-17,-1,.22*sign,59,'#68503b')
 if(ratio>.22)plank(22,0,-.19*sign,48,'#4a372a')
 if(g.reinforced){plank(2,0,.015,90,'#56646a',true);plank(-24,0,-.21*sign,40,'#5c7376',true)}
 for(let x of [-34,29])rot(x,0,-.1,()=>{for(let i=0;i<3;i++)box(i*2,-6,1,13,'#242b2d')})
 })
 if(showHealth&&(g.hot>0||dist(p,g)<87)){
 box(-23,-16,46,4,'#0a131c');box(-22,-15,44*ratio,2,g.hot>0?'#ff8060':g.reinforced?cyan:'#dac19c')
 }
 c.restore()
}
