// Point-in-map queries (which building, drain or bus shelter a point is in)
// Keep insertion order at overlapping floor plans. A rebuilt house can
// replace the last block without changing the number of buildings.
const roomCells=new Map()
let roomCount=-1,roomTail
function inside(x,y){
 const tail=blocks[blocks.length-1]
 if(roomCount!==blocks.length||roomTail!==tail){
  roomCells.clear();roomCount=blocks.length;roomTail=tail
  for(const b of blocks){
   for(let i=Math.floor(b.x/256);i<=Math.floor((b.x+b.w)/256);i++)
    for(let j=Math.floor(b.y/256);j<=Math.floor((b.y+b.h)/256);j++){
     const key=i*4096+j
     let cell=roomCells.get(key)
     if(!cell)roomCells.set(key,cell=[])
     cell.push(b)
    }
  }
 }
 const cell=roomCells.get(Math.floor(x/256)*4096+Math.floor(y/256))
 if(cell)for(const b of cell)if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h&&onPlan(b,x,y)&&!(b.notch&&x>b.x+b.w-b.notch&&y<b.y+60))return b
}
function district(){if(mapName==='sunburn')return inside(p.x,p.y)?.name||'Route 9';if(p.x>park.x&&p.x<park.x+park.w&&p.y>park.y&&p.y<park.y+park.h)return "Memorial Park";return inside(p.x,p.y)?.name||(inDrain(p)?'Storm drains':p.x>2020&&p.x<2320?'Blackwater bridge':p.x>3200?'Highgate':p.x>2320?'East docks':p.y<600?'Old town':p.y<1200?'Neon mile':'South bank')}
function inDrain(q){return q.y>2020&&q.y<2400&&q.x>0&&q.x<5200}
function shelter(q){
 return inside(q.x,q.y)||buses.find(b=>Math.abs(q.x-b.x)<(b.v?43:120)&&Math.abs(q.y-b.y)<(b.v?120:43))
}
