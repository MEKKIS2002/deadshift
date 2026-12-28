// Accelerated indoor stress scenario. Each synthetic wave adds 72 bodies over
// 24 frames and increases the live population by four. This tests rendering,
// not the normal wave director. Run from the repo root with Playwright/Chrome.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const scene of process.argv.length>2?process.argv.slice(2):['city','westbridge']){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   let seed=749
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>raf(t=>{if(!window.manual||fn!==window.frame)fn(t)})
  })
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  const map=scene
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(map=>{enterBase();deploy(map)},map)
  await page.waitForFunction(map=>mapName===map&&wave===1&&time>.15,map,{timeout:60000})
  await page.evaluate(()=>window.manual=true);const client=await page.context().newCDPSession(page)

  await client.send('Runtime.enable')
  await page.evaluate(scene=>{
   Math.random=seeded(921);z=[];lab.f0=lab.f5=true;p.nextEvent=Infinity
   Object.assign(p,scene==='city'?{x:185,y:103}:{x:14650,y:1325})
   if(scene==='westbridge'){
    const g=doors.find(g=>g.x===14650&&g.y===1270)
    if(g){g.h=g.leaf=0;Object.assign(p,[gateStep(g,55,0),gateStep(g,-55,0)].find(q=>inside(q.x,q.y)&&!playerBlocked(q.x,q.y)))}
   }
   if(!inside(p.x,p.y)||playerBlocked(p.x,p.y))throw Error('Invalid indoor position')
   p.weather.fog=1;p.weather.type=2;p.weather.next=Infinity
  },scene)
  for(let block=0;block<3;block++){
   const stats=await page.evaluate(async block=>{
    const frames=[],work=[],render=[]
    for(let w=block*10+1;w<=block*10+10;w++){
     wave=w;z=[]
     for(let i=0;i<60+w*4;i++){
      const a=i*2.4,r=100+i%7*24
      spawnOne(false,false,0,{x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a),street:true}).rise=0
     }
     let last
     for(let i=0;i<36;i++){
      await new Promise(requestAnimationFrame)
      const start=performance.now()
      if(i<24)for(let j=0;j<3;j++){
       const m=z[j]
       dropBody({...m,x:p.x+rnd(200)-100,y:p.y+rnd(160)-80},rnd(2*pi),{i:1,force:35},design(m))
      }
      tick(1/120);tick(1/120)
      mouse.x=480+200*Math.cos(i*.16);mouse.y=270+200*Math.sin(i*.16)
      const mid=performance.now()
      draw(time)
      render.push(performance.now()-mid);work.push(performance.now()-start)
      if(i)frames.push(start-last)
      last=start
     }
     // Skip quiet time between waves. Keep settled bodies and their caches.
     time+=35;draw(time)
    }
    const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
    return {wave,bodies:bodies.length,fps:1000/avg(frames),p95:frames.sort((a,b)=>a-b)[332],cpu:avg(work),draw:avg(render),tiles:lampTiles.size}
   },block)
   await client.send('HeapProfiler.collectGarbage')
   const heap=await client.send('Runtime.getHeapUsage')
   console.log(scene,JSON.stringify({...stats,heapMB:Math.round(heap.usedSize/1048576)}))
  }
  await page.evaluate(()=>{
   enterBase()
   if(footing.size||poseSheets.length||groundCells.size||recentGround.size||lampTiles.size||falling.length)throw Error('Raid caches retained on return to base')
  })
  if(errors.length)throw Error(errors.join(' / '))
  await page.close()
 }
 }finally{await browser.close()}
})()
