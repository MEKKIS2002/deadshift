// node tools/bench-waves.cjs [game-directory] > samples.jsonl
// MAP=westbridge UNCAPPED=1 runs a single map without the host refresh cap.
// One fixed simulation frame per presentation opportunity, with live AI and collision.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
 const maps=['sunburn','city','westbridge']
 if(process.env.MAP&&!maps.includes(process.env.MAP))throw Error('Unknown map '+process.env.MAP)
 const args=process.env.UNCAPPED==='1'?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]
 const browser=await chromium.launch({channel:'chrome',args})
 try{
  for(const id of process.env.MAP?[process.env.MAP]:maps){
   const page=await browser.newPage({viewport:{width:1280,height:720}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
    let seed=749
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=fn=>raf(t=>{if(fn!==window.frame)fn(t)})
   })
   await page.goto(pathToFileURL(resolve(process.argv[2]||'.','index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(id=>{profile.extractions=6;enterBase();Math.random=seeded(9817);deploy(id)},id)
   await page.waitForFunction(id=>mapName===id&&mode==='play',id,{timeout:90000})
   for(const indoor of [true,false])for(const level of [1,10,20,30,50]){
    const result=await page.evaluate(async({id,indoor,level})=>{
     lab.f0=lab.f5=true;p.nextEvent=Infinity
     Math.random=seeded(9281+level)
     const anchor=id==='sunburn'?[24975,-1387]:id==='city'?[precinct.x+160,precinct.y+220]:[westX+2200,westY+1350]
     const [cx,cy]=indoor?anchor:id==='sunburn'?[24332,-575]:id==='city'?[3020,517]:[westX+6500,westY+465]
     function spot(x,y,room){
      for(let r=0;r<1800;r+=12)for(let i=0;i<=r;i++){
       const a=i*2.39996,u=Math.round(x+r*Math.cos(a)),v=Math.round(y+r*Math.sin(a))
       if(!playerBlocked(u,v)&&(room===undefined||!!inside(u,v)===room))return {x:u,y:v}
      }
      throw Error('No walkable point')
     }
     const here=spot(cx,cy,indoor)
     Object.assign(p,here);lookX=lookY=shake=0
     wave=level;wavePlan=planWave(level);rest=0;left=1
     z=[];bodies=[];clearGround();flow()
     const count=Math.min(wavePlan.total,wavePlan.limit),dead=[0,90,240,450,900][[1,10,20,30,50].indexOf(level)]
     function point(radius){
      const a=rnd(2*pi),r=55+Math.sqrt(rnd(1))*radius
      return spot(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r)
     }
     for(let i=0;i<dead;i++){
      const m={...point(520),k:0,a:rnd(2*pi)}
      dropBody(m,m.a,null,design(m))
      bodies.at(-1).start=time-3-rnd(100)
     }
     for(let i=0;i<count;i++){
      const m=spawnOne(false,false,rnd(1)<wavePlan.runners?1:0,{...point(i%3?430:900),street:true})
      m.rise=0;m.tracking=true
     }
     const intervals=[],ticks=[],draws=[]
     let last
     for(let i=-24;i<=72;i++){
      await new Promise(requestAnimationFrame)
      const start=performance.now()
      if(i>0)intervals.push(start-last)
      last=start
      if(i===72)break
      mouse.x=480+220*Math.cos(i*.045);mouse.y=270+140*Math.sin(i*.045)
      tick(.012);tick(1/60-.012)
      const mid=performance.now()
      draw(time)
      if(i>=0){ticks.push(mid-start);draws.push(performance.now()-mid)}
     }
     if(mode!=='play'||!!inside(p.x,p.y)!==indoor||wave!==level)throw Error('Scene changed')
     const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
     return {id,indoor,level,...here,count,dead,fps:+(1000/avg(intervals)).toFixed(1),tick:+avg(ticks).toFixed(3),draw:+avg(draws).toFixed(3),p95:+intervals.sort((a,b)=>a-b)[68].toFixed(2)}
    },{id,indoor,level})
    if(errors.length)throw Error(errors.join('\n'))
    console.log(JSON.stringify(result))
   }
   await page.close()
  }
 }finally{await browser.close()}
})()
