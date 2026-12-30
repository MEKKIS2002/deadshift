const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}}),errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined')
 await page.evaluate(()=>{profile.extractions=6;saveProfile();enterBase();truckPage()})
 await page.locator('.mapRow').nth(2).click()
 assert.deepEqual(await page.locator('.mapRow.on .raidMeter').evaluateAll(a=>a.map(m=>m.querySelectorAll('.filled').length)),[2,2])
 await page.waitForTimeout(500)
 await page.screenshot({path:'../outputs/Sunburn/dispatch.png'})
 await page.locator('.dBuy .go').click()
 await page.waitForTimeout(1200)
 console.log(await page.evaluate(()=>[mode,wave,time,p.x,p.y,entrySites.length,nodes.length,z.length,doors.length,blocks.length,loot.length]))
 if(process.env.PREVIEW){
  const data=await page.evaluate(()=>{
   const cv=document.createElement('canvas'),g=cv.getContext('2d')
   cv.width=X*.4;cv.height=632;g.scale(.4,.4);g.drawImage(floor,0,0);g.translate(westLot,0)
   const old=ctx;ctx=g
   for(const q of cars)westCivilianCar(q.x-sunX,q.y-sunY,q.v?pi/2:0,q.color)
   for(const [x,y,w,h] of [[172,215,112,89],[455,119,155,175],[663,105,754,560],[-948,81,605,226],[-357,81,278,340],[-301,414,222,444],[-357,858,278,244],[-949,613,254,489],[1599,333,444,409],[534,810,493,267]]){
    box(x-20,y+22,w,h,'#231e1c88');box(x,y,w,h,'#493837');box(x+6,y+6,w-12,h-12,'#a29988')
    for(let i=12;i<w-10;i+=17)box(x+i,y+6,3,h-12,'#726b61')
    box(x,y+h/2,w,9,'#cdc3af')
    if(y!==810)for(let i=36;i<w-90;i+=198){
     box(x+i-8,y+36,70,50,'#645b50');box(x+i,y+26,70,50,'#cac4b8')
     for(let j=0;j<2;j++)dot(x+i+17+j*34,y+51,14,'#55504a')
    }
   }
   box(-westLot,0,X,Y,'#07181b99')
   for(const q of sunExits){
    const x=q.x-sunX,y=q.y-sunY
    box(x-15,y-15,30,30,'white');box(x-88,y-80,261,52,'#101714')
    label(q.wave===3?'W3 BACK ALLEY':'W6 ROUTE 9',x+42,y-54,32,'white','center')
   }
   ctx=old;return cv.toDataURL()
  })
  fs.writeFileSync('sunburn/preview.png',Buffer.from(data.split(',')[1],'base64'))
 }
 assert.deepEqual(await page.evaluate(()=>{
  const solid=()=>!!blocked(sunLift.x,sunLift.y,9),a=[solid()]
  for(const kind of ['lift','power','lift','power'])sunSwitches.find(q=>q.kind===kind).onUse(),a.push(kind==='lift'?solid():p.sunPower)
  const q=sunFuel[0],b={}
  sunShot(q.x,q.y,b);sunShot(q.x,q.y,b);a.push(!q.leak&&q.hp===70,q.spent);for(let i=0;i<4;i++)sunShot(q.x,q.y,{})
  sunShot(q.x,q.y,{});a.push(q.spent);p.fires=[]
  const tank=sunFuel.find(f=>f.tank)
  for(let i=0;i<11;i++)sunShot(tank.x+90,tank.y,{})
  a.push(!tank.leak&&tank.hp===20)
  sunShot(tank.x+90,tank.y,{})
  a.push(tank.leak&&!tank.spent)
  return a
 }),[true,false,true,true,false,true,false,true,true,true])
 // The beam should reduce the actual darkness mask, including in daylight rooms.
 assert.deepEqual(await page.evaluate(()=>{
  lab.speed=0
  const results=[]
  mouse.x=480;mouse.y=80
  for(const [x,y] of [[975,613],[1820,685],[998,401]]){
   Object.assign(p,{x:sunX+x,y:sunY+y})
   const opacity=off=>{
    p.torchOff=off;draw(time)
    const pixels=dc.getImageData(893,461,14,24).data
    let total=0
    for(let i=3;i<pixels.length;i+=4)total+=pixels[i]
    return total
   }
   results.push(opacity(true)>opacity(false))
  }
  return results
 }),[true,true,true])
 for(const [name,x,y,zoom] of [['diner',975,613,.95],['fuel',812,963,.9],['garage',1790,660,.83],['road',420,1430,1],['motel',439,637,1]]){
  await page.evaluate(([x,y,zoom])=>{lab.speed=0;Object.assign(p,{x:sunX+x,y:sunY+y,zoom,manualZoom:zoom});lookX=lookY=0;draw(time)},[x,y,zoom])
  await page.screenshot({path:'../outputs/Sunburn/'+name+'.png'})
 }
 assert.deepEqual(await page.evaluate(()=>{
  const control=k=>sunSwitches.find(s=>s.kind===k)
  const gate=doors.find(g=>g.code==='03')
  gate.onUse()
  const locked=!!gate.h
  control('key').onUse();gate.onUse()
  const unlocked=!gate.h&&gate.wood
  control('juke').onUse();control('juke').onUse();control('horn').onUse()
  const count=deployed.filter(q=>q.sunLure).length
  const m=spawnOne(false,false,5,{x:sunLift.x,y:sunLift.y,street:true})
  control('lift').onUse();control('lift').onUse()
  control('gas').onUse();sunShot(sunX+899,sunY+365,{})
  return [locked,unlocked,count,!!m.stalker,m.h<=0,p.gasUntil]
 }),[true,true,2,false,true,0])
 assert.deepEqual(await page.evaluate(()=>{
  screen('atlas');draw(time);play()
  return sunExits.map(q=>{
   z.length=0;wave=q.wave;Object.assign(p,{x:q.x,y:q.y})
   for(let i=0;i<400&&!p.departure;i++)extractTick(.05)
   const ok=p.departure?.site===q
   if(ok)advanceDeparture(5)
   profile.extractions=6;saveProfile();enterBase();deploy('sunburn')
   return ok&&wave===1&&doors.some(g=>g.wood&&g.outer&&g.h>0)
  })
 }),[true,true])
 for(const id of ['city','sunburn']){
  await page.evaluate(id=>{profile.extractions=6;saveProfile();enterBase();deploy(id)},id)
  await page.waitForFunction(id=>typeof mapName!=='undefined'&&mapName===id&&mode==='play',id,{timeout:45000})
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
