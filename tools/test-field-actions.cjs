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
 for(const map of ['city','westbridge']){
  await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>typeof mapName!=='undefined'&&mapName===map&&time>.2&&wave===1,map,{timeout:60000})
  await page.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   check(gradeFor(14500,5)==='C+'&&gradeFor(99999,5)==='C+'&&gradeFor(20500,12)==='B+'&&gradeFor(39000,22)==='A+','grades')
   const id=firstMedicine+8
   p.bag[id]=1;p.bleeding=25;p.h=70
   startTreatment(id);treatmentTick(.6);absorbHit(1)
   check(!p.treatment&&p.bag[id]===1&&p.bleeding,'interruption')
   startTreatment(id);treatmentTick(2.2)
   check(!p.treatment&&!p.bag[id]&&!p.bleeding&&p.h===70,'bandage')
   const spot=dropSpot(),cursor=aimScreen()
   mouse.x=cursor[0]+(spot.x-p.x)/view();mouse.y=cursor[1]+(spot.y-p.y)/view()
   putOnFloor({type:'component',index:1,x:p.x+(spot.x-p.x)*.55,y:p.y+(spot.y-p.y)*.55,angle:0})
   putOnFloor({...spot,type:'component',index:2,angle:0})
   check(interactable(true)===floorGuns.at(-1),'target')
   const car=cars.find(q=>q.ambulance&&((q.x>=westX)===(mapName==='westbridge')))
   check(car,'ambulance')
   const n=floorGuns.length
   lab.f0=true;p.x=car.x-80;p.y=car.y+38;p.manualZoom=p.zoom=.39
   mouse.x=660;mouse.y=180
   rummage({target:car,...carFace(car,true)})
   check(floorGuns.slice(n).some(q=>q.type==='packed'&&q.slot>=firstMedicine),'ambulance treatment')

   p.fracture=true;p.bag[firstMedicine+9]=1;startTreatment(firstMedicine+9)

  })
  await page.waitForTimeout(420)
  await shot('field-'+map)
  await page.evaluate(()=>{enterBase()})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
