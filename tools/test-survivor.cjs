const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>raf(t=>{if(!window.manual||fn!==window.frame)fn(t)})
  })
  await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(()=>{enterBase();profile.appearance={gender:1,skin:2,hair:3,jacket:4,pants:1};deploy('city')})
  await page.waitForFunction(()=>wave===1&&time>.2,null,{timeout:60000})
  const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})}
  await page.evaluate(()=>{
   window.manual=true;z=[];lab.f0=lab.f5=lab.used=true
   const site=precinct.rooms.find(q=>[0,20,40,60,80].every(x=>[0,24,-24].every(y=>!playerBlocked(q.x+x,q.y+y))))||precinct.rooms.find(q=>!playerBlocked(q.x,q.y))
   p.x=site.x;p.y=site.y;p.zoom=.32;mouse.x=765;mouse.y=285
   const m=spawnOne(false,false,0,{x:p.x+52,y:p.y-18,street:true})
   Object.assign(m,{precinctIdle:true,officer:true,wander:false,tracking:false,rise:0,a:pi})
   const b=bankZombie('guard',{x:p.x+63,y:p.y+17,street:true})
   b.wander=false;b.tracking=false
   for(const q of [m,b]){
    plantGuardFeet(q)
    if(!restingGuard(q)||pose(q,1).cycle!==pose(q,2).cycle)throw Error('Unplanted sentry')
    q.tracking=true
    if(restingGuard(q))throw Error('Idle during pursuit')
    q.tracking=false
   }
   p.foundPack=5;p.foundVest=10
   for(const slot of armorSlots)p.kit[slot]=wearable(slot,3)
   p.kit.helmet=wearable("helmet",3)
   p.kit.vest.life=Math.ceil(p.kit.vest.max*.28)
   p.bleeding=30;p.fracture=true
   if(!useMedicine(firstMedicine+8)||!useMedicine(firstMedicine+5)||!p.splinted||!p.wrapped)throw Error('Treatment')
   p.splashed=5;p.grime=5
   loadPace()
   if(!(p.loadPose>0))throw Error('Weight')
   time=4;p.flare=0;p.legA=0;p.walking=true;p.stride=1.45;draw(time)
  })
  await shot('raid')
  await page.evaluate(()=>{time+=1.35;draw(time)})
  await shot('idle')
  await page.evaluate(()=>{inventory();refreshPanel()})
  await shot('inventory')
  await page.evaluate(()=>{
   play();wave=14;kills=128;p.looted=19
   extracted(extractSites[2])
  })
  await page.waitForSelector('#toBase.show')
  await page.waitForTimeout(500)
  await shot('summary')
  await page.evaluate(()=>{
   enterBase()
   if(p.grime||p.splashed||p.wrapped||p.splinted)throw Error('Raid wear carried over')
  })
  assert.deepEqual(errors,[])
  console.log('Survivor checks passed')
 }finally{await browser.close()}
})()
