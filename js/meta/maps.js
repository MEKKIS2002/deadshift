// Maps. The city is the original world; other maps (the safehouse, and future
// raid maps) bring their own collision rasters and dimensions and live in their
// own coordinate space far away from the city, so city objects never overlap.
const maps={}
let mapName='city'
function useMap(name){
 if(!maps.city)maps.city={OX,OY,X,Y,solids,pads}
 if(name===mapName)return
 let m=maps[name]
 ;({OX,OY,X,Y,solids,pads}=m)
 mapName=name;lastShadow=''
}
function inBase(){return mapName==='safehouse'}
// Builds a collision raster for a small map from rectangles.
// structure (bit 1) also stops bullets and sight; furniture (bit 4) only blocks walking.
function rasterMap(w,h,rects){
 let solid=new Uint8Array(w*h),pad=new Uint8Array(w*h)
 for(let r of rects){
  let bit=r.low?4:1
  for(let y=Math.max(0,r.y|0);y<Math.min(h,Math.ceil(r.y+r.h));y++)solid.fill(bit,y*w+Math.max(0,r.x|0),y*w+Math.min(w,Math.ceil(r.x+r.w)))
  for(let y=Math.max(0,(r.y-10)|0);y<Math.min(h,Math.ceil(r.y+r.h+10));y++)pad.fill(1,y*w+Math.max(0,(r.x-10)|0),y*w+Math.min(w,Math.ceil(r.x+r.w+10)))
 }
 return {solids:solid,pads:pad}
}
