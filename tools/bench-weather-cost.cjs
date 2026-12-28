// Run from the repository root. Keep simulation time and crowd size independent of FPS.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const scene of process.argv.length>2?process.argv.slice(2):["house","road","house-dry","road-dry"]){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>console.error(e.message))
  await page.addInitScript(()=>{
   let seed=749
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>raf(t=>{if(!window.manual||fn!==window.frame)fn(t)})
  })
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  const map='city'
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(map=>{enterBase();deploy(map)},map)
  await page.waitForFunction(map=>mapName===map&&wave===1&&time>.15,map,{timeout:60000})
  await page.evaluate(()=>window.manual=true);const client=await page.context().newCDPSession(page)
  await client.send('Profiler.enable')
  await client.send('Profiler.start')
  console.log(JSON.stringify(await page.evaluate(async ([scene,mult])=>{
   window.manual=true;Math.random=seeded(9817)
   z=[];lab.f0=lab.f5=true;p.nextEvent=Infinity;wave=7;time=480
   p.weather.fog=1;p.weather.type=2;p.weather.next=999
   const q=scene.startsWith("house")?{x:185,y:103}:{x:3020,y:517}
   p.x=q.x;p.y=q.y
   if(playerBlocked(p.x,p.y))throw Error('Invalid player site')
    for(let j=0;j<8*mult;j++){
     const a=2*Math.PI*j/(8*mult)
     let r=230
     while(r>20&&playerBlocked(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r))r-=10
     for(let n=0;n<20;n++)spawnOne(false,false,0,{x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r,street:true})
    }
    for(const m of z)m.rise=0
   if(scene.endsWith("dry")){drawWeather=drawOutdoorMist=rain=()=>{};outdoorVisible=()=>false}
   gunReport()
   const frames=[],cpu=[],sim=[],render=[]
   let prev
   for(let j=-35;j<120;j++){
    await new Promise(requestAnimationFrame)
    const start=performance.now()
    acoustics(1/60);tick(1/120);tick(1/120)
    const mid=performance.now()
    mouse.x=480+240*Math.sin(j*.06);mouse.y=270+215*Math.cos(j*.06);draw(time)
    const end=performance.now()
    if(j>=0){frames.push(start-prev);cpu.push(end-start);sim.push(mid-start);render.push(end-mid)}
    prev=start
   }
   const avg=a=>a.reduce((x,y)=>x+y)/a.length
   const round=n=>+n.toFixed(2)
   return {scene,room:inside(p.x,p.y)?.name,xy:[q.x,q.y],count:z.length,fps:round(1000/avg(frames)),p95:round(frames.sort((x,y)=>x-y)[113]),cpu:round(avg(cpu)),sim:round(avg(sim)),draw:round(avg(render)),elapsed:time}
  },[scene,process.env.STRESS?2:1])))
  const {profile}=await client.send('Profiler.stop')
  console.log(profile.nodes.sort((a,b)=>b.hitCount-a.hitCount).slice(0,15).map(n=>n.callFrame.functionName+' '+n.hitCount).join(', '))
  await page.close()
 }
 }finally{await browser.close()}
})()
