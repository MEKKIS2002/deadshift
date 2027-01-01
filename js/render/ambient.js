// Build a sparse, world-space index once per deployment. Everything in this
// pass is cosmetic and uses the same observer clip and darkness as the actors.
function ambientIndex(){
 const cells=new Map(),airport=mapName==='westbridge'
 function add(kind,x,y,w=0){
  const key=Math.floor(x/512)+128*Math.floor(y/512)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key).push({kind,x,y,w,phase:Math.abs(x*.037+y*.17)%17})
 }
 if(airport){
  for(const s of westSigns)add('sign',westX+s.x,westY+s.y,s.w)
  for(const [x,y] of [[8425,1035],[8655,1035],[9210,1035],[9347,1275],[9347,1830],[9347,2265]])add('leak',westX+x,westY+y)
  for(const [x,y] of [[7865,2445],[7005,3240],[5745,1065],[7345,1055]])
   for(let u=-56;u<=56;u+=28)add('palm',westX+x+u,westY+y)
 }else{
  for(const b of blocks){
   if(!b.name||b.residential)continue
   const door=doors.find(g=>!g.window&&!g.v&&g.x>b.x&&g.x<b.x+b.w&&Math.abs(g.y-b.y-b.h)<12)
   if(door)add('exit',door.x,door.y-16)
  }
  for(const x of drainPipes)add('leak',x,2034)
 }
 // Crows roost by parked vehicles. Sample only unobstructed pavement.
 let n=0
 for(const a of cars){
  if((a.x>=12000)!==airport||n++%3)continue
  const x=a.x+72,y=a.y+14
  if(!blocked(x,y,10)&&!inside(x,y))add('crow',x,y)
 }
 return cells
}
const exitSignTiles=[]
function exitSignSprite(dim){
 let tile=exitSignTiles[dim?1:0]
 if(tile)return tile
 tile=exitSignTiles[dim?1:0]=document.createElement('canvas');tile.width=36;tile.height=14
 const original=ctx;ctx=tile.getContext('2d')
 try{
  box(0,0,36,14,'#0c171a');box(2,1,32,12,dim?'#1d322f':'#22564b')
  label('EXIT',18,11,10,dim?'#536960':'#b4f3c7','center')
 }finally{ctx=original}
 return tile
}
function ambientScene(){
 const cells=p.ambientCells??=ambientIndex(),v=view()
 const dx=500*v+125,dy=285*v+125,airport=mapName==='westbridge',westOff=airport&&!terminalPower()
 for(let j=Math.floor((p.y-dy)/512);j<=Math.floor((p.y+dy)/512);j++)
 for(let i=Math.floor((p.x-dx)/512);i<=Math.floor((p.x+dx)/512);i++){
  const list=cells.get(i+128*j)
  if(!list)continue
  for(const q of list){
   const {x,y,kind,w,phase}=q,t=time+phase
   if(kind==='crow'){ambientCrow(q,t);continue}
   if(kind==='leak'){
    oval(x+3,y+19,18,7,'#152c3599');oval(x,y+18,13,4,'#6896a733')
    box(x-4,y-3,9,6,'#1a292d');box(x-3,y-3,7,2,'#8ba4a5')
    const k=t*1.45%1
    if(k<.62)box(x,y+2+Math.floor(40*k*k),2,4,'#a5d8e1')
    else{
     const r=(k-.62)*28
     c.beginPath();c.ellipse(x,y+18,r,r*.4,0,0,2*pi);c.lineWidth=1;c.strokeStyle='#a1d5e27a';c.stroke()
     box(x+4,y+16-r*.4,1,2,'#c3e8e7')
    }
   }else if(kind==='palm'){
    for(let k=-2;k<=2;k++){
     const u=x+k*5+Math.round(2*Math.sin(t*2+k)),v0=y-12+Math.abs(k)*3
     stroke(x,y,u,v0,3,'#273c2e');stroke(x,y,u,v0,1,k%2?'#688256':'#506d46')
    }
   }else{
    const off=gridDown(x)||westOff
    const pulse=t%8.6,dim=off||pulse<.08||pulse>.19&&pulse<.33
    if(kind==='sign'){
     box(x-w/2,y-9,w,18,dim?'#060c10ad':'#ffe3990b')
     if(!dim)glow(x-w/2+5,y,24,'#ffc76e39')
    }else{
     c.drawImage(exitSignSprite(dim),x-18,y-7)
     if(!dim)glow(x,y,31,'#65efa22f')
    }
   }
  }
 }
}
function ambientCrow(q,t){
 const d=dist(q,p)
 if(q.fled!=null&&time-q.fled>3){
  if(d>440&&time-q.fled>45)q.fled=null
  return
 }
 if(q.fled==null&&d<106){q.fled=time;q.dir=p.x>q.x?-1:1}
 const age=q.fled==null?0:time-q.fled
 const x=q.x+Math.round(age*98)*(q.dir||1),y=q.y-Math.round(age*137)
 if(age>2)c.globalAlpha=3-age
 const peck=age?0:Math.sin(t*3)>.82?4:0
 oval(x,y+5,9,3,'#060c1199')
 box(x-9,y,7,3,'#121820');oval(x,y,6,4,'#10151e')
 box(x-4,y-3,8,2,'#394353');box(x+3,y-6+peck,6,6,'#161b23')
 box(x+8,y-4+peck,4,2,'#637079');box(x+6,y-5+peck,1,1,'#b5bac2')
 if(age){
  const flap=Math.round(10*Math.sin(age*22))
  for(const s of [-1,1])stroke(x,y,x+12*s,y+flap,5,'#202834')
 }
 c.globalAlpha=1
}
function curtainEdges(g){
 if(g.h||g.modern||mapName==='westbridge'||Math.abs(g.x+g.y)%5<2)return
 const phase=time*1.7+g.x*.04+g.y*.1
 for(const side of [-1,1]){
  const x=side*43
  for(let j=0;j<6;j++){
   const v=Math.round(Math.sin(phase+j*.6)*(g.glass?1:4))
   box(x-side*j*3-2,-9+v,4,19+Math.abs(j-3),['#383335','#68584f','#847266'][j%3])
   box(x-side*j*3-2,7+v,4,2,'#baa48755')
  }
 }
}
