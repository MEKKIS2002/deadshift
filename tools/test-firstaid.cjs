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
 await page.evaluate(()=>{enterBase();saveProfile()})
 await page.reload()
 await page.waitForFunction(()=>typeof enterBase==='function'&&typeof lab!=='undefined')
 assert.deepEqual(await page.evaluate(()=>{
  enterBase()
  const s=stores(),counts=[s.supplies[firstMedicine+8],s.supplies[firstMedicine+5]]
  s.materials=components.map(()=>5);s.clinic=2;s.parts=15;clinicTab=0
  prepareCare(9,false)
  s.supplies[0]=3
  for(const j of [0,firstMedicine+5,firstMedicine+8,firstMedicine+9])moveSupply(j,true,3)
  return [...counts,packedCount(),packedTotal()]
 }),[3,3,3,10])
 await page.evaluate(()=>facilityPage(2))
 await shot('infirmary-splints')
 await page.evaluate(()=>{play();deploy('city')})
 await page.waitForFunction(()=>mapName==='city'&&wave===1&&time>.1,null,{timeout:60000})
 assert.deepEqual(await page.evaluate(()=>{
  const values=[carried(),packUsed(),waveBreakSeconds()]
  wave=10;rest=waveBreakSeconds();values.push(rest,earlyStartBonus())
  wave=1;rest=0;p.bleeding=25;p.fracture=true;p.h=61;lab.f0=true;inventory()
  return values
 }),[3,10,36,45,25])
 const use=async name=>{
  await page.locator('.baggrid [title="'+name+'"]').first().click()
  if(name==='Bandage')await shot('inventory-bandage')
  await page.locator('#useCare').click()
  if(await page.evaluate(()=>!!p.treatment)){
   if(name==="Trauma splint")await shot("splint-action")
   await page.evaluate(()=>{treatmentTick(5);inventory()})
  }
 }
 await use('Bandage')
 assert.deepEqual(await page.evaluate(()=>[p.h,!!p.bleeding,carried(),packUsed()]),[61,false,3,9])
 await use('Bandage')
 await use('Trauma splint')
 assert.deepEqual(await page.evaluate(()=>[p.h,!!p.fracture,carried(),packUsed()]),[71,false,3,8])
 await page.evaluate(()=>{p.fracture=true})
 await use('Field splint')
 assert.deepEqual(await page.evaluate(()=>[p.h,!!p.fracture,packUsed()]),[71,false,7])
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
