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
    if(!r||r.crew.length!==3||!r.entries.length)throw Error('No site')
    wave=9
    if(!contracts[21][5]())throw Error('Wave alone completed defense')
    wave=1
    const dx=p.x-r.x,dy=p.y-r.y,d=dist(p,r)
    p.x=r.x+dx*85/d;p.y=r.y+dy*85/d
    mouse.x=480+(r.x-p.x)/view();mouse.y=270+(r.y-p.y)/view()
    relayTick(.1)
    if(!z.some(m=>m.relayRush))throw Error('No response to transmission')
    if(!r.started)throw Error('No start')
    return [r.x,r.y,r.entries.length,z.filter(m=>m.relayRush).length]
   }))
   await page.waitForTimeout(2300)
   await shot('relay-'+map)
   await page.evaluate(()=>{
    const r=p.relay,q=r.crew[0],m=spawnOne(false,true,0,{x:q.x-15,y:q.y,street:true})
    m.bomber=false
    p.x=r.x;p.y=r.y
    for(let j=0;j<30;j++)chase(m,.05)
    if(q.h>=100)throw Error('Crew did not take damage')
    for(const t of r.crew)t.h=0
    relayTick(.1)
    if(!r.failed||!relayStatus())throw Error('Team loss counted')
    r.failed=false;q.h=100;r.elapsed=54.99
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
