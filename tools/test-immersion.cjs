const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>raf(t=>{if(!window.manual||fn!==window.frame)fn(t)})
  })
  await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  for(const map of ['city','westbridge']){
   await page.evaluate(m=>{enterBase();deploy(m)},map)
   await page.waitForFunction(m=>mapName===m&&wave===1&&time>.2,map,{timeout:60000})
   const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+map+'-'+id+'.png'})}
   console.log(map,await page.evaluate(()=>{
    window.manual=true;z=[];lab.f0=lab.f5=lab.used=true
    return [raidTraces.map(d=>d.room),Object.keys(immersionPCM).map(k=>library[k].duration)]
   }))
   await page.evaluate(()=>{
    const d=raidTraces.find(d=>(d.kind==='aid'||d.kind==='flight')&&!playerBlocked(d.x-32,d.y+8))
    if(!d)throw Error('Missing scene')
    p.x=d.x-32;p.y=d.y+8;p.zoom=.30;mouse.x=766;mouse.y=236
    time=4
    for(const [dx,dy] of [[32,-14],[12,25]]){
     const spot={x:d.x+dx,y:d.y+dy,street:true}
     if(playerBlocked(spot.x,spot.y))continue
     const m=spawnOne(false,false,0,spot)
     for(let j=0;j<20&&(m.look.job<14||m.look.job===17&&m.look.hat!==15);j++){m.look=null;design(m)}
     m.a=Math.atan2(p.y-m.y,p.x-m.x);m.stepTime=.45
    }
    for(const kind of ['records','work'])if(!raidTraces.some(q=>q.kind===kind))throw Error('Missing '+kind)
    draw(time)
   })
   await shot('scene')
   await page.evaluate(()=>{
    z=[]
    const d=raidTraces.find(q=>q.kind===(mapName==='city'?'records':'work')&&!playerBlocked(q.x-32,q.y))
    if(!d)throw Error('Missing work scene')
    p.x=d.x-32;p.y=d.y;mouse.y=270
    draw(time)
   })
   await shot('trail')
   console.log(await page.evaluate(()=>{
    z=[]
    const bag=mapName==='westbridge'
    const target=bag?westBags[0]:furnitureLoot.find(f=>f.name==='Lockers'&&!playerBlocked(f.x,f.y+f.h/2+26))
    if(!target)throw Error('Missing container')
    p.x=target.x;p.y=target.y+target.h/2+26;p.zoom=.35;mouse.x=480;mouse.y=50
    rummage({target,x:target.x,y:target.y})
    if(!target.looted)throw Error('Loot failed')
    time+=.65;draw(time)
    return target.name
   }))
   await shot('container')
   await page.evaluate(()=>{
    if(mapName==='westbridge'){
     const q=westBags.find(b=>b.looted)
     time+=1;westBaggageTick(.01)
     if(westBags.includes(q)||furnitureLoot.includes(q))throw Error('Belt cleanup')
    }
    window.manual=false;play()
   })
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
