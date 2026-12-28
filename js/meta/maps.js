// Maps. The city is the original world; other maps (the safehouse, and future
// raid maps) bring their own collision rasters and dimensions and live in their
// own coordinate space far away from the city, so city objects never overlap.
const maps={}
let mapName=null
// Build Blackwater once on demand rather than during startup.
function ensureCity(){
 if(cityLoaded)return
 let prev=mapName
 OX=400;OY=2560;X=12000;Y=5820
 floor.width=X;floor.height=Y
 ctx=floor.getContext('2d');ctx.setTransform(1,0,0,1,OX,OY)
 try{for(let step of citySteps)step()}finally{ctx=c}
 cityLoaded=true
 maps.city={OX,OY,X,Y,solids,pads}
 if(prev&&prev!=='city'&&maps[prev]){({OX,OY,X,Y,solids,pads}=maps[prev]);mapName=prev}
 else mapName='city'
 lastShadow=''
}
function useMap(name){
 if(name==='city'&&!cityLoaded)ensureCity()
 if(mapName==='city'&&cityLoaded&&!maps.city)maps.city={OX,OY,X,Y,solids,pads}
 if(name===mapName)return
 if(mapName==='city')clearBlackwaterRoutes()
 let m=maps[name]
 if(!m)return
 ;({OX,OY,X,Y,solids,pads}=m)
 for(const tile of lampTiles.values())tile.canvas.width=1
 lampTiles.clear();lampRevision++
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
