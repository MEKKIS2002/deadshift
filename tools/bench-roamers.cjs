// Run from the repository root. Keep simulation time and crowd size independent of FPS.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const scene of ['city','westbridge']){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>console.error(e.message))
  await page.addInitScript(()=>{
   let seed=749
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>raf(t=>{if(!window.manual||fn!==window.frame)fn(t)})
  })
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  const map=scene==='westbridge'?scene:'city'
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(map=>{enterBase();deploy(map)},map)
  await page.waitForFunction(map=>mapName===map&&wave===1&&time>.15,map,{timeout:60000})
  console.log(JSON.stringify(await page.evaluate(async ([scene,check,moving])=>{
   window.manual=true;Math.random=seeded(9817)
   z=[];lab.f0=lab.f5=true;p.nextEvent=Infinity;wave=10;time=1
   const q=scene==='city'?{x:3020,y:517}:{x:18200,y:-2350}
   p.x=q.x;p.y=q.y
   if(playerBlocked(p.x,p.y))throw Error('Invalid player site')
   lab.f5=false;rest=0;p.events=[null,null,null];p.eventQueue=[]
   // Hold the spawn lane and camera fixed even when map generation changes.
   const originSite=scene==='city'?{x:2621,y:1004}:{x:17621,y:-2583}
   const lane=scene==='city'?{x:2999.7906083296275,y:847.099792730313}:{x:18231,y:-2583}
   const choose=eventLocation
   eventLocation=()=>({...originSite,destination:lane})
   try{beginRaidEvent(1)}finally{eventLocation=choose}
   const pack=p.events[1]
   if(!pack)throw Error("no pack")
   lab.f5=true
   for(const m of z)m.rise=0
   const lead=pack.packs[0].leader
   const origin={x:lead.x,y:lead.y}
   const startPos={x:lead.x,y:lead.y}
   for(let i=0;i<240;i++)tick(1/120)
   const moved=dist(lead,startPos)
   const spot=Array.from({length:32},(_,i)=>({x:origin.x+160*Math.cos(i*pi/16),y:origin.y+160*Math.sin(i*pi/16)})).find(v=>crewClear(origin,v))
   if(!spot)throw Error("No viewpoint")
   if(check){
    const advance=n=>{for(let i=0;i<n;i++)tick(1/120)}
    const front=pack.packs.at(-1).leader
    // Use an unambiguously distant observer for the hearing and patrol check.
    p.x=origin.x-1200;p.y=origin.y
    pack.contact=null
    gunReport()
    if(pack.contact)throw Error('Distant shot drew the column')
    const at={x:front.x,y:front.y}
    advance(600)
    if(dist(front,at)<40)throw Error('Patrol stalled')
    p.x=lead.x+16;p.y=lead.y
    advance(16)
    if(!pack.contact)throw Error('Sight failed')
    pack.contact=null
    gunReport()
    if(!pack.contact)throw Error('Shot ignored')
    p.x=origin.x-1200;p.y=origin.y
    advance(1320)
    if(pack.contact||!pack.packs.every(g=>g.march))throw Error('Did not resume patrol')
    return {scene,patrol:true,sight:true,hearing:true,resumed:true}
   }
   Object.assign(p,spot)
   const initial=dist(lead,p)
   gunReport()
   const frames=[],cpu=[],sim=[],render=[]
   let prev
   for(let j=-16;j<90;j++){
    await new Promise(requestAnimationFrame)
    const start=performance.now()
    acoustics(1/60);tick(1/120);tick(1/120)
    if(moving){p.x=spot.x+Math.sin(j*.09)*12;p.y=spot.y+Math.cos(j*.09)*12}
    const mid=performance.now()
    draw(time)
    const end=performance.now()
    if(j>=0){frames.push(start-prev);cpu.push(end-start);sim.push(mid-start);render.push(end-mid)}
    prev=start
   }
   const avg=a=>a.reduce((x,y)=>x+y)/a.length
   const round=n=>+n.toFixed(2)
   return {scene,lane,posts:lights.filter(l=>l.post||l.kind==='pole').length,moved,initial,end:dist(lead,p),xy:[spot.x,spot.y],count:z.length,fps:round(1000/avg(frames)),p95:round(frames.sort((x,y)=>x-y)[85]),cpu:round(avg(cpu)),sim:round(avg(sim)),draw:round(avg(render)),elapsed:time}
  },[scene,!!process.env.CHECK,!!process.env.MOVING])))
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,"roam-"+scene+".png")})
  await page.close()
 }
 }finally{await browser.close()}
})()
