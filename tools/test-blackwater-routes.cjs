const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>{if(!errors.length)console.error(e.message);errors.push(e.message)})
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForFunction(()=>typeof enterBase==='function'&&typeof lab!=='undefined')
  await page.evaluate(()=>{enterBase();deploy('city')})
  await page.waitForFunction(()=>wave===1&&time>.1,null,{timeout:60000})
  console.log(await page.evaluate(()=>{
   lab.speed=0;lab.f0=lab.f4=lab.f5=lab.f6=true
   return roadIncidents.map(q=>[q.kind,q.x,q.y])
  }))
  for(const kind of ['checkpoint','spill','collision','works']){
   await page.evaluate(kind=>{
    const q=roadIncidents.find(q=>q.kind===kind)
    if(!q)throw Error('Missing '+kind)
    Object.assign(spectate,{x:q.x,y:q.y,zoom:.72})
   },kind)
   await page.waitForTimeout(350)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'blackwater-'+kind+'.png')})
  }
  console.log(await page.evaluate(()=>{
   const counts=[],seen=new Set()
   clearBlackwaterRoutes()
   const initial=[cars.length,movers.length,streetSites.length].join()
   const exits=extractSites.map(q=>({x:q.x,y:q.y-58,type:'shop'}))
   stations.push(...exits)
   const baseline=stationRoutes().routes.filter(r=>r.path.length).map(r=>r.q)
   if(!exits.every(q=>baseline.includes(q)))throw Error('baseline exit inaccessible '+exits.map(q=>baseline.includes(q)))
   for(let i=0;i<12;i++){
    rollBlackwaterRoutes(seeded(1234+i))
    counts.push(roadIncidents.length)
    seen.add(roadIncidents.map(q=>q.x+','+q.y).join('|'))
    for(const q of roadIncidents)for(const o of q.parts){
     if(!blocked(o.x,o.y,10)||inside(o.x,o.y))throw Error('bad placement')
     if(q.parts.some(b=>b!==o&&bodyContact(frameOf(o),b)))throw Error('overlap '+q.kind)
    }
    const paths=stationRoutes().routes
    if(paths.some(r=>baseline.includes(r.q)&&!r.path.length))throw Error('lost route '+i)
    clearBlackwaterRoutes()
    if([cars.length,movers.length,streetSites.length].join()!==initial)throw Error('leaked props')
   }
   if(seen.size!==12||!baseline.length)throw Error('missing variation or routes')
   stations.splice(-exits.length)
   return {counts,stations:baseline.length-exits.length,exits:exits.length}
  }))
  if(errors.length)throw Error(errors[0])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
