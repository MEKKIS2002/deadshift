const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  const shot=async name=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(350)
   await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  for(const map of ['city','westbridge']){
   await page.evaluate(map=>{
    enterBase()
    const s=stores()
    s.active=21;s.accepted=radioCycle().week
    deploy(map)
   },map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.2,map,{timeout:60000})
   console.log(await page.evaluate(()=>{
    const r=p.relay
    if(!r||r.crew.length!==3||r.stations.length!==3)throw Error('No site')
    if(r.crew.some(q=>dist(q,p)>95)||r.stations.some(s=>dist(s,p)<dist(r,p)))throw Error('Wrong deployment')
    if(r.started||!contracts[21][5]())throw Error('Early activation')
    mouse.x=480+(r.x-p.x)/view();mouse.y=270+(r.y-p.y)/view()
    return [r.x,r.y,r.stations.length]
   }))
   await shot('escort-'+map)
   await page.waitForFunction(()=>p.relay.crew.every(q=>q.arrived||!q.h),null,{timeout:18000}).catch(async e=>{
    console.log(await page.evaluate(()=>[time,p.x,p.y,p.relay.crew.map(q=>[q.x,q.y,q.h,q.arrived,q.route?.length,q.retry])]))
    throw e
   })
   await page.evaluate(()=>{
    const r=p.relay
    if(r.started||r.elapsed)throw Error('Repaired without player')
    const near=Array.from({length:16},(_,j)=>({x:r.x+88*Math.sin(j*pi/8),y:r.y+88*Math.cos(j*pi/8)})).find(q=>crewClear(r,q)&&r.crew.every(t=>dist(t,q)>33))
    if(!near)throw Error('No approach')
    p.x=near.x;p.y=near.y
    mouse.x=480+(r.x-p.x)/view();mouse.y=270+(r.y-p.y)/view()
    const count=z.length
    relayTick(.1)
    if(!r.started)throw Error('No activation');if(z.length!==count)throw Error('Extra spawns')
   })
   await page.waitForTimeout(650)
   await shot('relay-'+map)
   await page.evaluate(()=>{
    const r=p.relay,q=r.crew[0],m=spawnOne(false,true,0,{x:q.x+(r.x-q.x)*.32,y:q.y+(r.y-q.y)*.32,street:true})
    m.bomber=false
    p.x=r.x-(q.x-r.x);p.y=r.y-(q.y-r.y)
    for(let j=0;j<30;j++)chase(m,.05)
    p.x=r.x;p.y=r.y
    if(q.h>=100)throw Error('Crew did not take damage')
    for(const t of r.crew)t.h=0
    relayTick(.1)
    if(!r.failed||!relayStatus())throw Error('Team loss counted')
    r.failed=false;q.h=100;r.elapsed=relayDuration-.01
    p.x+=300;relayTick(.05)
    if(r.done)throw Error('Repaired while away')
    p.x-=300;relayTick(.05)
    if(!r.done||relayStatus()!==null)throw Error('Repair not complete')
    const s=stores(),coins=profile.coins
    const result={kept:[]}
    bankFacilities(result)
    if(profile.coins!==coins+15||!s.operation.maps.includes(mapName))throw Error('Bonus')
    saveProfile()
   })
   await page.reload()
   await page.waitForFunction(()=>typeof relaySite==='function')
  }
  assert.deepEqual(errors,[])
  console.log('Both relay sites passed')
 }finally{await browser.close()}
}
test()
