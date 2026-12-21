// Run from the repository root. Keep simulation time and crowd size independent of FPS.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const scene of ['precinct','city','westbridge']){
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
  console.log(JSON.stringify(await page.evaluate(async ([scene,mult])=>{
   window.manual=true;Math.random=seeded(9817)
   z=[];lab.f0=lab.f5=true;p.nextEvent=Infinity;wave=10;time=1
   const police=scene==='precinct'
   const q=police?precinct.rooms.find(a=>!playerBlocked(a.x,a.y)):scene==='city'?{x:3020,y:517}:{x:18200,y:-2350}
   p.x=q.x;p.y=q.y
   if(playerBlocked(p.x,p.y))throw Error('Invalid player site')
   if(police){
    precinctNoise(1)
    for(let i=0;i<96*mult;i++){
     const [u,v]=precinct.sites[i%precinct.sites.length]
     const m=spawnOne(false,false,0,{x:precinct.x+u,y:precinct.y+v,street:true})
     m.precinctSpawn=true
    }
   }else{
    for(let j=0;j<8*mult;j++){
     const a=2*Math.PI*j/(8*mult)
     let r=230
     while(r>20&&playerBlocked(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r))r-=10
     spawnHorde(30,{x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r,street:true},0)
    }
    for(const m of z)m.rise=0
   }
   gunReport()
   const frames=[],cpu=[],sim=[],render=[]
   let prev
   for(let j=-35;j<180;j++){
    await new Promise(requestAnimationFrame)
    const start=performance.now()
    acoustics(1/60);tick(1/120);tick(1/120)
    const mid=performance.now()
    draw(time)
    const end=performance.now()
    if(j>=0){frames.push(start-prev);cpu.push(end-start);sim.push(mid-start);render.push(end-mid)}
    prev=start
   }
   const avg=a=>a.reduce((x,y)=>x+y)/a.length
   const round=n=>+n.toFixed(2)
   return {scene,xy:[q.x,q.y],count:z.length,fps:round(1000/avg(frames)),p95:round(frames.sort((x,y)=>x-y)[170]),cpu:round(avg(cpu)),sim:round(avg(sim)),draw:round(avg(render)),elapsed:time}
  },[scene,process.env.STRESS?2:1])))
  await page.close()
 }
 }finally{await browser.close()}
})()
