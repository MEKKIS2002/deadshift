const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}}),errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined')
 for(const id of process.argv[2]?[process.argv[2]]:['sunburn','westbridge']){
 await page.evaluate(id=>{profile.extractions=6;saveProfile();enterBase();deploy(id)},id)
 await page.waitForFunction(id=>mapName===id&&mode==='play',id,{timeout:50000})
 await page.evaluate(()=>{lab.speed=0})
 const counts=await page.evaluate(()=>{
  const stats=[]
  // Independent player-radius flood test. Wood and automatic doors can open.
  function checkRoutes(staffPass=false){
   const step=8,w=Math.ceil(X/step),h=Math.ceil(Y/step)
   const seen=new Uint8Array(w*h),queue=new Int32Array(w*h)
   for(let i=0;i<seen.length;i++)if(pads[Math.floor(i/w)*step*X+i%w*step]&15)seen[i]=1
   for(const g of doors)if(g.window||g.h&&!g.wood&&!g.auto&&!(staffPass&&g.staffDoor)){
    const x0=Math.floor((g.x+OX)/step),y0=Math.floor((g.y+OY)/step)
    for(let y=y0-12;y<=y0+12;y++)for(let x=x0-12;x<=x0+12;x++)
     if(overlapsGate(g,x*step-OX,y*step-OY))seen[y*w+x]=1
   }
   let end=0
   const add=k=>{if(!seen[k]&&k>=0&&k<seen.length){seen[k]=2;queue[end++]=k}}
   add(Math.round((p.y+OY)/step)*w+Math.round((p.x+OX)/step))
   for(let i=0;i<end;i++){
    const k=queue[i]
    if(k%w)add(k-1)
    if(k%w<w-1)add(k+1)
    add(k-w);add(k+w)
   }
   for(const site of extractSites){
    if(!!site.beacon!==staffPass)continue
    const x0=Math.round((site.x+OX)/step),y0=Math.round((site.y+OY)/step)
    let reached=false
    for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)
     if(seen[(y0+y)*w+x0+x]===2)reached=true
    if(!reached)throw Error('Unreachable '+site.name+' from '+p.x+' reachable cells '+end)
   }
  }
  for(let i=0;i<8;i++){
   if(i){reset();lab.speed=0}
   if(playerBlocked(p.x,p.y))throw Error('blocked start')
   if(!roadIncidents.length)throw Error('no scenes')
   for(const scene of roadIncidents)for(const o of scene.parts){
    if(!blocked(o.x,o.y,10)||scene.parts.some(q=>q!==o&&bodyContact(frameOf(o),q)))throw Error('bad '+scene.kind)
   }
   checkRoutes();if(mapName==="westbridge")checkRoutes(true)
   stats.push([p.x,roadIncidents.length,cars.length,movers.length,doors.filter(g=>g.wasDoor).length])
  }
  return stats
 })
 console.log(counts)
 assert.ok(new Set(counts.map(row=>row[0])).size>1)
 if(process.env.SHOTS){
  await page.evaluate(()=>{
   next()
   const q=roadIncidents[0]
   Object.assign(p,{x:q.x-24,y:q.y+85,zoom:.65,manualZoom:.65})
   lookX=lookY=0;mouse.x=510;mouse.y=100;draw(time)
  })
  await page.waitForTimeout(400)
  await page.screenshot({path:process.env.SHOTS+'/'+id+'.png'})
 }
 await page.evaluate(()=>{
  const old=roadIncidents.flatMap(scene=>scene.parts)
  enterBase()
  if(roadIncidents.length||old.some(q=>cars.includes(q)||movers.includes(q)||streetSites.includes(q)))throw Error('Temporary scene survived exit')
 })
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
