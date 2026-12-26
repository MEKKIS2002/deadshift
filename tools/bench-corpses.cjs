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
  console.log(JSON.stringify(await page.evaluate(async ([scene,stress])=>{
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
   // Optional stress case combines the roaming pack with a regular wave.
   if(stress)spawnHorde(30,{...originSite,street:true},0)
   for(const m of z)m.rise=0
   const live=z,results=[]
   Object.assign(p,{x:originSite.x+160,y:originSite.y})
   const full=p.events
   z=[];p.events=[null,null,null]
   async function measure(phase){
    const frames=[],sim=[],render=[]
    let last
    for(let i=-12;i<48;i++){
     await new Promise(requestAnimationFrame)
     const start=performance.now()
     tick(1/120);tick(1/120)
     const mid=performance.now()
     draw(time)
     if(i>=0){render.push(performance.now()-mid);sim.push(mid-start);frames.push(start-last)}
     last=start
    }
    const avg=a=>a.reduce((x,y)=>x+y)/a.length
    results.push({phase,z:z.length,bodies:bodies.length,fragments:fragments.length,fps:+(1000/avg(frames)).toFixed(1),sim:+avg(sim).toFixed(2),draw:+avg(render).toFixed(2),p95:frames.sort((a,b)=>a-b)[45]})
   }
   await measure('empty')
   z=live;p.events=full;gunReport()
   await measure('live')
   z=[];p.events=[null,null,null]
   for(let i=0;i<(stress?300:240);i++){
    const m=live[i%live.length]
    dropBody({...m,x:m.x+rnd(240)-120,y:m.y+rnd(160)-80},rnd(2*pi),{i:1,force:35},design(m))
   }
   time+=1
   draw(time)
   for(let i=0;i<300;i++)tick(1/120)
   await measure('corpses')
   z=live;p.events=full
   await measure('mixed')
   return {scene,results}
  },[scene,!!process.env.STRESS])))
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,"corpses-"+scene+".png")})
  if(process.env.CHECK)await page.evaluate(()=>{
   const original=c
   function render(batch){
    c.save();c.resetTransform();c.clearRect(0,0,cv.width,cv.height)
    c.translate(480,270);c.scale(1/view(),1/view());c.translate(-p.x,-p.y)
    clipObservers()
    const paint=()=>drawInfected(time,false,false)
    if(batch)drawClippedBatch(paint)
    else paint()
    c.restore()
    if(c!==original||ctx!==original||screenInk!==original)throw Error('Render context leaked')
    return c.getImageData(0,0,cv.width,cv.height).data
   }
   const direct=render(false),batched=render(true)
   let visible=0,changed=0
   for(let i=3;i<direct.length;i+=4){
    if(direct[i])visible++
    if(Math.abs(direct[i]-batched[i])>16)changed++
    if(!direct[i]&&batched[i]>16)throw Error('Unexpected pixels outside the crowd')
   }
   if(visible<1000||changed>visible*.02)throw Error('Crowd coverage mismatch '+changed+'/'+visible)
  })
  await page.close()
 }
 }finally{await browser.close()}
})()
