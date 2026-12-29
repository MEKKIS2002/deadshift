const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 for(const map of ['city','westbridge']){
  const page=await b.newPage({viewport:{width:1280,height:720}}),errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(map=>{enterBase();deploy(map)},map)
  await page.waitForFunction(()=>wave===1&&time>.2,null,{timeout:60000})
  await page.evaluate(()=>{lab.speed=0;lab.f5=true;z=[];ttl=0;Math.random=seeded(19);raidEvents(.01);window.originPos={x:p.x,y:p.y}})
  for(const kind of [0,1,2]){
   console.log(map,kind,await page.evaluate(kind=>{
    Object.assign(p,window.originPos)
    let count=0
    const d=p.dispatch
    if(!kind)d.order=[0,1,2]
    lab.f5=false;p.nextEvent=Infinity
    while(!d.sites.some(s=>s.kind===kind)){
     if(++count>30)throw Error('Placement failed '+[p.x,p.y])
     d.next=time;incidentTick()
    }
    lab.f5=true
    const q=p.dispatch.sites.at(-1)
    if(startIncident(kind))throw Error('Duplicate')
    for(const b of q.bodies)if(!blocked(b.x,b.y,10))throw Error('Blocker')
    const u=[0,20,-20,40,-40].map(x=>({x:q.x+x,y:q.y+40})).find(a=>crewClear(q,a))
    if(!u)throw Error('Approach')
    Object.assign(p,{...u,zoom:kind===2?.51:.73,manualZoom:kind===2?.51:.73,torchOff:false})
    lookX=lookY=0;mouse.x=480+(q.x-p.x)/view();mouse.y=270+(q.y-p.y-34)/view()
    incidentTick();draw(time)
    return [q.x,q.y,count]
   },kind))
   async function shot(name){
    await page.waitForTimeout(250)
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+name+'.png')})
   }
   await shot(['crash','convoy','radio'][kind])
   await page.evaluate(kind=>{
    const q=p.dispatch.sites.at(-1)
    mouse.x=480+(q.x-p.x)/view();mouse.y=270+(q.y-p.y)/view()
    draw(time)
    if(interactable(true)!==q)throw Error('Target '+interactable(true)?.type)
    const before=floorGuns.length
    interact(true)
    const n=floorGuns.length;useIncident(q)
    if(kind<2&&(!q.done||n!==before+2||floorGuns.length!==n))throw Error('Loot')
    if(kind===2){
     if(!p.emergency||rideType(q)!=='heli')throw Error('Radio')
     for(let j=0;j<120;j++)extractTick(.1)
     if(p.extract.site!==q)throw Error('Exit')
     draw(time)
    }
   },kind)
   if(kind===2)await shot('lift')
  }
  await page.evaluate(()=>{
   const q=p.emergency
   time=q.until+.1;incidentTick();extractTick(.01)
   if(p.emergency||p.extract.site)throw Error('Expired')
   // Also finish a live pickup, including the cinematic and report.
   q.done=false;q.until=time+60;p.emergency=q
   for(let i=0;i<151&&!p.departure;i++)extractTick(.1)
   if(p.departure?.site!==q)throw Error('No flight')
   advanceDeparture(5)
   if(mode!=='results')throw Error('No results')
   clearIncidents()
   for(const site of p.dispatch.sites)for(const b of site.bodies)if(blocked(b.x,b.y,10))throw Error('Stale mask')
  })
  assert.deepEqual(errors,[])
  await page.close()
 }
 }finally{await b.close()}
})()
