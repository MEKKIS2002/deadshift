const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 page.setDefaultTimeout(7000)
 const shot=async name=>{console.log(name);await page.waitForTimeout(300);if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await page.waitForFunction(()=>typeof enterBase==='function'&&typeof lab!=='undefined')
 await page.evaluate(()=>{enterBase()})
 await page.evaluate(()=>{facilityPage(2)})
 await shot('field-care')
 // Field medicine is now sorted by ingredient count, then salvage cost.
 const costs=await page.evaluate(()=>Array.from(document.querySelectorAll('.care button'),el=>{
  const i=+el.getAttribute('onclick').match(/\d+/)[0]
  return [medicineNeeds[i].length,fieldMedicine[i][3]]
 }))
 assert.equal(costs.length,10)
 assert.deepEqual(costs,[...costs].sort((a,b)=>a[0]-b[0]||a[1]-b[1]))
 await page.evaluate(()=>{const s=document.querySelector('.stationMain>section');s.scrollTop=s.scrollHeight;if(!s.scrollTop)throw Error('scroll')})
 await shot('field-advanced')
 for(const map of ['city','westbridge']){
  await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>typeof mapName!=='undefined'&&mapName===map&&time>.2&&wave===1,map,{timeout:60000})
  for(let i=0;i<3;i++){
   await page.evaluate(i=>{
    lab.speed=0;lab.f0=lab.f4=lab.f5=true
    const q=extractSites[i]
    p.departure=null;p.extract=null;play();wave=q.wave-1;p.beacon=true
    if(siteOpen(q))throw Error('gate')
    wave=q.wave;p.x=q.x;p.y=q.y;p.manualZoom=p.zoom=.82;lookX=lookY=0
    extractTick(.01);p.y+=300;extractTick(.01);if(p.extract.site)throw Error('abort')
    p.y=q.y;extractTick(.01)
    if(q.clearRamp){
     p.extract.t=q.time-1.5
     z.push({x:q.x+30,y:q.y-56,h:100})
     extractTick(.01);z.pop()
     if(!p.extract.blocked||p.extract.t!==q.time-1.5)throw Error('jet clearance')
    }
    if(i===1&&mapName==='city'){
     const flash=drawMuzzleFlash
     try{
      p.flare=.02;p.wallReady=1;p.low=1;p.switched=-5;p.kick=0
      for(const offset of [-21,21]){
       p.peekX=8;p.peekY=offset
       let tip
       drawMuzzleFlash=(x,y)=>{tip=c.getTransform().transformPoint({x,y})}
       c.save();c.resetTransform();drawHero(p,time);c.restore()
       const origin=muzzleOrigin(p.gun,aimAngle())
       if(!tip||dist(tip,origin)>1.6)throw Error('peek '+JSON.stringify([tip,origin]))
      }
     }finally{drawMuzzleFlash=flash;p.peekX=p.peekY=p.flare=p.wallReady=p.low=0}
    }
    if(i===1){
     const escort={x:q.x-68,y:q.y+30,a:0,h:100,technician:true,civilian:true,following:true,exit:q}
     p.events[2]=escort
     const cash=profile.coins
     followSurvivor(escort,.01)
     if(profile.coins!==cash+coinsFromLegacy(40)||p.events[2])throw Error('rescue')
     p.rescueRide.at=time-1.9
    }
    p.extract.t=q.time-.001;extractTick(.01)
    if(mode!=='depart')throw Error('depart')
    p.departure.t=.72
   },i)
   await shot(map+'-evac-'+i)
   await page.evaluate(()=>{p.departure.t=2.7;departureFrame();p.departure.t=.72})
  }
  await page.evaluate(()=>{advanceDeparture(4);lab.speed=1;if(mode!=='results')throw Error(mode)})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
