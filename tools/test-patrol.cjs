const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e.message);errors.push(e.message)})
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined'&&typeof enterBase==='function')
 await page.evaluate(()=>enterBase())
 for(const id of ['city','westbridge']){
  await page.evaluate(id=>{play();deploy(id)},id)
  await page.waitForFunction(id=>mapName===id&&time>.2&&wave===1,id,{timeout:60000})
  await page.evaluate(()=>{
   lab.f0=lab.f4=lab.f5=true;lab.speed=0
   const car=cars.find(q=>!q.wreck&&!q.police&&!q.ambulance&&!blocked(nose(q,-84).x,nose(q,-84).y,10)&&!inside(q.x,q.y))
   if(!car)throw Error('no test car')
   window.testVehicle=car
   Object.assign(p,nose(car,-84),{zoom:.7,manualZoom:.7,torchOff:false})
   mouse.x=480+Math.cos(heading(car))*200;mouse.y=270+Math.sin(heading(car))*200
   car.armed=true;car.looted=false;lastShadow='';draw(time)
  })
  const shot=async key=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,id+'-'+key+'.png')})}
  await shot('armed')
  const results=await page.evaluate(()=>{
   const car=window.testVehicle,counts=[]
   const search=searches().find(a=>a.target===car)
   if(!search)throw Error('missing trunk')
   for(const n of [1,9,21]){
    wave=n;car.armed=true;car.looted=false
    rummage(search)
    if(car.armed||!car.timer||!car.looted)throw Error('alarm')
    const start=z.length
    while(alarmQueue)respondToAlarm()
    const team=z.slice(start)
    counts.push([team.length,team.filter(m=>m.k===3).length,team.filter(m=>m.k===1).length])
    for(const m of team){
     if(!m.alarmGoal)throw Error('missing goal')
     const d=dist(m,car)
     if(d>461)throw Error('far spawn')
     chase(m,.03)
     if(dist(m,car)>=d)throw Error('failed approach')
    }
    z.length=start
   }
   return counts
  })
  console.log(id,results)
  assert.deepEqual(results,[[5,1,4],[15,3,12],[30,6,24]])
  await page.evaluate(()=>{
   const car=cars.find(q=>q.police&&q.beacon&&!blocked(nose(q,-107).x,nose(q,-107).y,10))||window.testVehicle
   Object.assign(car,{police:true,beacon:true,armed:false,timer:0,looted:false})
   Object.assign(p,nose(car,-107),{torchOff:true})
   time=2.92-(Math.abs(car.ox||car.x)%37)/37
   lastShadow='';draw(time)
  })
  await shot('blue')
  await page.evaluate(()=>{time+=.48;draw(time)})
  await shot('red')
  await page.evaluate(()=>{p.weather.fog=1;draw(time)})
  await shot('fog')
  await page.evaluate(()=>{lab.speed=1;enterBase()})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
