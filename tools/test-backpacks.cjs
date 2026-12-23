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
  enterBase();stores().ranks={6:3};profile.coins=1400000;quartermaster('field')
  for(const i of [7,1,2,5,6])selectField(i)
  qmPick(5)
 })
 await shot('backpack-shop')
 assert.deepEqual(await page.evaluate(()=>[rig().pack,profile.coins,!!rig().owned[5],!!rig().owned[6]]),[2,875000,false,false])
 for(const map of ['city','westbridge']){
  await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>typeof mapName!=='undefined'&&mapName===map&&wave===1&&time>.1,map,{timeout:60000})
  const result=await page.evaluate(()=>{
   lab.f0=true
   const check=(test,msg)=>{if(!test)throw Error(msg)}
   const n=floorGuns.length
   rollBackpack(.00751*qualityFactor());check(n===floorGuns.length,'miss')
   rollBackpack(.00151*qualityFactor());check(floorGuns.at(-1).index===5,'epic')
   takeBackpack(floorGuns.at(-1))
   check(currentPack()===5&&packCapacity()===42,'equip')
   const speed=loadPace()
   p.components=[0];p.components[0]=packCapacity()-packUsed()
   check(packFull()&&utilityFull()&&loadPace()<speed,'weight')
   const item={type:'component',index:1}
   floorGuns.push(item);takeComponent(item);check(floorGuns.pop()===item,'overflow')
   p.components[0]=0
   rollBackpack(.00149*qualityFactor());takeBackpack(floorGuns.at(-1))
   check(floorGuns.at(-1).index===5&&currentPack()===6,'swap')
   p.components=components.map(()=>1);p.bag[0]=2;p.bag[1]=1;inventory()
   return document.querySelectorAll('.baggrid [data-place]').length
  })
  assert.equal(result,48)
  if(map==='city'){
   await shot('backpack-grid')
   await page.evaluate(()=>{play();p.manualZoom=p.zoom=.42})
   await shot('backpack-field')
  }
  await page.evaluate(()=>{
   play()
   if(mapName==='city'&&rig().owned[6])throw Error('early unlock')
   extracted(extractSites[0]);enterBase()
   if(!rig().owned[6]||rig().pack!==6||rig().owned[5])throw Error('banking')
  })
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
