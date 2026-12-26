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
  console.log(id,await page.evaluate(()=>{
   lab.f0=lab.f4=lab.f5=true;lab.speed=0
   const options=cars.filter(q=>q.model!=null&&!q.ambulance&&!q.wreck&&!q.police&&Math.abs(q.x-p.x)<13000)
   const car=options.sort((a,b)=>Math.abs(b.turn)-Math.abs(a.turn)).find(q=>{
    const a=heading(q),point={x:q.x+Math.sin(a)*78,y:q.y-Math.cos(a)*78}
    return !blocked(point.x,point.y,10)&&!inside(point.x,point.y)&&!inside(q.x,q.y)&&!nearWater(q,10)
   })
   if(!car)throw Error('no test car')
   for(const x of [-46,0,44]){
    const q=nose(car,x)
    if(!blocked(q.x,q.y,10)||!!highBlocked(q.x,q.y)!==(x===0))throw Error('car mask '+x)
   }
   const a=heading(car)
   Object.assign(p,{x:car.x+Math.sin(a)*78,y:car.y-Math.cos(a)*78,manualZoom:.65,zoom:.65,torchOff:false})
   mouse.x=480-Math.sin(a)*220;mouse.y=270+Math.cos(a)*220
   window.testVehicle=car
   car.timer=4;time=1.01;lastShadow=''
   if(mapName==='city'){
    const posts=lights.filter(l=>l.post)
    let total=0,lit=0
    for(const r of streets)for(let i=0;i<r.len;i+=40){
     const q={x:r.x+i*r.dx,y:r.y+i*r.dy}
     if(inDrain(q)||blocked(q.x,q.y,10))continue
     total++
     if(posts.some(l=>dist(l,q)<=180))lit++
    }
    console.log('Street coverage',posts.length,lit,total)
    return [car.x,car.y,a,posts.length,lit,total]
   }
   return [car.x,car.y,a]
  }))
  await page.waitForTimeout(550)
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'alarm-'+id+'.png')})
  for(const off of [false,true]){
   await page.evaluate(off=>{p.torchOff=off;for(const car of cars){car.timer=0;car.on=false;car.armed=false}draw(time)},off)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'car-'+id+(off?'-dark':'-lit')+'.png')})
  }
  if(process.env.SHOTS){
   await page.evaluate(()=>{
    const car=window.testVehicle,a=heading(car)
    Object.assign(p,{x:car.x+Math.sin(a)*220,y:car.y-Math.cos(a)*220,manualZoom:1,zoom:1,torchOff:false})
    lastShadow='';draw(time)
   })
   await page.screenshot({path:path.join(process.env.SHOTS,'car-'+id+'-far.png')})
  }
  const edge=await page.evaluate(()=>{
   sc.globalCompositeOperation='source-over'
   sc.clearRect(0,0,900,522);sc.fillStyle='black';sc.fillRect(0,261,900,261)
   buildShadowMask()
   const alpha=x=>ssc.getImageData(x,258,1,1).data[3]
   lastShadow=''
   return [alpha(470),alpha(535),alpha(600)]
  })
  console.log('Shadow falloff',edge)
  assert(edge[0]<edge[1]&&edge[1]<edge[2])
  if(id==='city'&&process.env.SHOTS){
   await page.evaluate(()=>{Object.assign(p,{x:2778,y:1410,manualZoom:1,zoom:1,torchOff:true});lastShadow='';draw(time)})
   await page.screenshot({path:path.join(process.env.SHOTS,'blackwater-curbs.png')})
  }
  await page.evaluate(()=>{lab.speed=1;enterBase()})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
