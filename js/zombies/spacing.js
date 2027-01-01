// Twelve-unit centres leave room for shoulders to overlap in a doorway.
// Test each pair once, only in adjacent cells. No transient arrays per infected.
const crowdCells=new Map()
let crowdNext=new Int32Array(256),crowdAt=-1
const nudgeTo={x:0,y:0}
function nudgeInfected(m,dx,dy){
 const x=nudgeTo.x=m.x+dx,y=nudgeTo.y=m.y+dy
 if(blocked(x,y,10)||(!p.fallen&&touchesPlayer(m,x,y))||!clearRoute(m,nudgeTo))return
 m.x=x;m.y=y
}
function separateInfected(){
 if(z.length<2||time>=crowdAt&&time-crowdAt<.022)return
 crowdAt=time
 if(z.length>crowdNext.length)crowdNext=new Int32Array(z.length*2)
 crowdCells.clear()
 for(let i=0;i<z.length;i++){
  const m=z[i]
  if(m.h<=0||m.dummy||m.sleeping||m.rise>0||m.climb||m.held||m.flight>0||m.hidden||m.lift>2)continue
  const x=Math.floor(m.x/12),y=Math.floor(m.y/12),key=x*65536+y
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   for(let j=crowdCells.get(key+u*65536+v);j!=null&&j>=0;j=crowdNext[j]){
    const n=z[j]
    let dx=m.x-n.x,dy=m.y-n.y,d2=dx*dx+dy*dy
    if(d2>=144)continue
    const d=Math.sqrt(d2)
    if(d<.01){
     const a=(i*37+j)*2.4
     dx=Math.cos(a);dy=Math.sin(a)
    }else{dx/=d;dy/=d}
    const shift=Math.min(2.5,(12-d)*.48)
    // Bias existing contact resolution toward the front of a pursuing pack.
    const pressure=m.tracking&&n.tracking&&!m.trip&&!n.trip&&!m.climb&&!n.climb
      ?clamp((dx*(p.x-m.x)+dy*(p.y-m.y))*.006,-.38,.38):0
    nudgeInfected(m,dx*shift*(1+pressure),dy*shift*(1+pressure))
    nudgeInfected(n,-dx*shift*(1-pressure),-dy*shift*(1-pressure))
   }
  }
  const cell=Math.floor(m.x/12)*65536+Math.floor(m.y/12)
  crowdNext[i]=crowdCells.get(cell)??-1
  crowdCells.set(cell,i)
 }
}
