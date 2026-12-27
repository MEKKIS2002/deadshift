// Small, non-interactive remnants. Paint once per raid and keep the floor collision-free.
const raidTraces=[]
function placeRaidTraces(){
 raidTraces.length=0
 const zones=mapName==='westbridge'?
  [/Arrivals|Departures|Rotunda|777/,/Police|Customs|Screening/,/Baggage|Cargo|Staff corridor/]:
  [/Clinic|St. Alder/,/Police HQ|Savings|Records|Exchange/,/Pier 9|Garage|Dock Store|Ferry Post/]
 for(const b of blocks){
  const i=zones.findIndex(pattern=>pattern.test(b.name))
  if(i<0||b.w<86||b.h<60)continue
  const kind=i===0?(mapName==='westbridge'?'flight':'aid'):i===1?'records':'work'
  const rand=seeded(b.x*31+b.y*7)
  for(let n=0;n<42;n++){
   const x=Math.floor(b.x+42+rand()*(b.w-84)),y=Math.floor(b.y+29+rand()*(b.h-58))
   let free=true
   for(let dx=-30;dx<=30&&free;dx+=15)for(let dy=-16;dy<=16;dy+=16)
    if(blocked(x+dx,y+dy,10)){free=false;break}
   if(!free||inside(x,y)!==b||doors.some(d=>Math.abs(x-d.x)<52&&Math.abs(y-d.y)<40))continue
   if(loot.some(q=>Math.abs(x-q.x)<55&&Math.abs(y-q.y)<45))continue
   raidTraces.push({x,y,kind,room:b.name,tile:traceTile(kind,rand)})
   break
  }
 }
}
function traceTile(kind,R){
 const tile=document.createElement('canvas')
 tile.width=160;tile.height=112
 const g=tile.getContext('2d')
 g.scale(2,2);g.translate(40,28)
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const ink='#131921',paper='#cecab4',rust='#71232a',metal='#788894'
 function part(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);fn();g.restore()}
 function slip(x,y,a,pass=false){
  part(x,y,a,()=>{
   const h=pass?5:10
   rect(-4,-h/2+1,9,h,'#080c12aa');rect(-4,-h/2,8,h,paper)
   rect(-4,-h/2,8,1,pass?'#397087':'#696a5e')
   for(let j=0;j<(pass?2:4);j++)rect(-3,1-h/2+j*1.6,2+R()*3,.5,'#52585e')
   if(pass)for(let j=0;j<3;j++)rect(1.5+j*.8,-1,.5,3,ink)
   else rect(1,2,2,1,rust)
  })
 }
 // Smears taper into partial tread prints.
 for(let j=0;j<46;j++){
  let d=R()*55
  rect(-29+d,9-d*.29+R()*7,1+R()*4,.5+R()*1.6,R()<.5?'#50131c99':'#35141a80')
 }
 for(let j=0;j<4;j++)part(-23+15*j,13-j*5+(j%2?4:-3),-.45,()=>{
  g.globalAlpha=.82-j*.14
  for(let k=0;k<4;k++)rect(k*1.4,-1.5,1,3,rust)
  rect(-3,-1,2,2.5,rust)
 })
 if(kind==='aid'){
  // Split canvas roll, torn dressing and cracked ampoules.
  part(-9,-4,-.34,()=>{
   rect(-11,-6,23,14,ink);rect(-10,-5,21,11,'#535849')
   for(let j=-9;j<10;j+=5){
    rect(j,-4,4,8,'#293738');rect(j+1,-5,2,7,paper);rect(j+1,-2,2,2,rust)
    rect(j,0,4,4,'#78765b');rect(j,0,4,1,'#aaa689')
   }
   rect(-10,5,21,1,metal)
  })
  part(9,4,.43,()=>{
   rect(-3,-6,8,13,'#c6bfa8');rect(-2,-4,6,9,'#a49a84')
   for(let j=0;j<20;j++)rect(R()*6-2,R()*7-3,1,2,'#701921a8')
  })
  slip(18,-10,.16)
  for(let j=0;j<3;j++)part(21+j*3,5-j*5,R()*3,()=>{
   rect(-3,-1,6,2,'#8cb2b3');rect(-2,-1,4,.5,'#dceadf');rect(-4,-1,2,2,'#a97745')
  })
 }else if(kind==='flight'){
  // A torn travel wallet, separated boarding passes and a family photo.
  part(-9,-3,.31,()=>{
   rect(-10,-7,21,15,ink);rect(-9,-6,19,12,'#684338')
   rect(-8,-5,8,10,'#aaa58c');rect(1,-5,8,10,paper)
   rect(0,-6,1,12,'#594e40');rect(2,-4,4,5,metal);rect(3,-3,2,2,'#dfa886')
   for(let i=0;i<4;i++)rect(-7,-4+2*i,6,.6,'#555858')
   rect(2,3,6,1,ink);rect(2,1,6,.5,ink)
  })
  slip(7,-8,-.24,true);slip(15,-4,.56,true);slip(25,8,-.48,true)
  part(5,8,-.38,()=>{
   rect(-5,-4,10,9,paper);rect(-4,-3,8,6,'#638697');rect(-4,1,8,2,'#545d42')
   for(let x of [-2,1]){rect(x,-1,2,4,x>0?rust:ink);rect(x,-2,2,2,'#cca078')}
  })
  rect(-27,-8,7,3,'#a49253');rect(-26,-7,5,1,ink)
 }else if(kind==='records'){
  part(-10,-4,-.21,()=>{
   rect(-11,-7,23,16,ink);rect(-10,-7,21,14,'#a17a47');rect(-10,-9,7,2,'#b6935e')
   rect(-9,-5,19,10,'#b49060');rect(-7,-3,8,3,paper);rect(-6,-2,6,1,ink)
  })
  for(let j=0;j<5;j++)slip(-1+j*6,R()*15-9,R()*2-1)
  for(let i=0;i<9;i++)part(R()*40-20,R()*18-9,R()*3,()=>{
   rect(-1,-.5,3,1,ink);rect(-1,-1,2,1,'#dfa555')
  })
 }else{
  // Discarded reflective vest, torn hazard tape and tow manifest.
  part(-9,-3,.45,()=>{
   for(const s of [-1,1]){
    const x=s<0?-9:1
    rect(x,-7,8,16,ink);rect(x+1,-6,6,14,'#bd6329')
    rect(x+2,-6,2,12,paper);rect(x+1,3,6,2,paper);rect(x+2,1,4,1,ink)
   }
   rect(-4,-8,8,2,'#a15b34')
  })
  slip(15,-5,.41)
  part(16,6,-.75,()=>{rect(-13,0,24,2,'#b6a052');for(let i=-12;i<10;i+=4)rect(i,0,2,2,ink)})
 }
 return tile
}
function drawRaidTraces(hw,hh){
 for(const d of raidTraces)if(Math.abs(p.x-d.x)<hw+40&&Math.abs(p.y-d.y)<hh+28)
  c.drawImage(d.tile,d.x-40,d.y-28,80,56)
}
