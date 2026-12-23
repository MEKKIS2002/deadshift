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
 await page.evaluate(()=>{
  enterBase();Object.assign(stores(),{parts:30,materials:components.map(()=>5),clinic:2})
  clinicTab=0;facilityPage(2)
 })
 await shot('trauma-care')
 for(let j=0;j<6;j++)await page.locator('.care button[onclick="prepareCare('+(j+4)+',false)"]').click()
 assert.deepEqual(await page.evaluate(()=>stores().supplies.slice(firstMedicine+4)),[1,4,1,1,4,1])
 for(const map of ['city','westbridge']){
  await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>typeof mapName!=='undefined'&&mapName===map&&wave===1&&time>.1,map,{timeout:60000})
  console.log(map,await page.evaluate(()=>{
   const anchors=[...ambientIndex().values()].flat()
   const counts={}
   for(const a of anchors)counts[a.kind]=(counts[a.kind]||0)+1
   rollWound({},12,.17);rollWound({heavy:true},25,.26);rollWound({carrier:true},8,.2)
   p.h=84;woundTick(5)
   if(p.h!==81||woundPace()!==.8||!p.infected)throw Error('conditions')
   medicalDrop({name:'Medical case'},false,.45)
   if(floorGuns.at(-1).slot<firstMedicine)throw Error('medicine loot')
   if(mapName==='westbridge'){p.x=westX+9200;p.y=westY+1080;p.manualZoom=p.zoom=.44}
   return counts
  }))
  await page.waitForTimeout(450)
  await shot('injury-'+map)
  await page.evaluate(()=>{
   if(!useMedicine(firstMedicine+7)||woundPace()!==1)throw Error('pain')
   woundTick(61)
   if(woundPace()!==.8)throw Error('expiry')
   p.bleeding=10
   for(const j of [4,5,6])if(!useMedicine(firstMedicine+j)||useMedicine(firstMedicine+j))throw Error('treat '+j)
   if(p.fracture||p.bleeding||p.infected)throw Error('cure')
   p.cash=500
   crate(stations.find(q=>q.type==='crate'))
   roll()
   if(mode!=='rolling'||p.cash!==325)throw Error('roll '+mode)
  })
  if(map==='westbridge')await page.keyboard.press('Space')
  await page.waitForFunction(()=>mode==='offer')
  await shot('night-'+map)
  await page.locator('.receipt .spin').click()
  assert.equal(await page.evaluate(()=>mode==='play'&&p.cash===325),true)
  await page.evaluate(()=>enterBase())
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
