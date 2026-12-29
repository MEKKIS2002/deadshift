const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 require('fs').mkdirSync('../outputs/Evo',{recursive:true})
 for(const map of ['city','westbridge']){
 const page=await b.newPage({viewport:{width:1440,height:810}}),errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
 await page.waitForFunction(()=>typeof lab!=="undefined")
 const snap=async name=>{await page.waitForTimeout(400);if(map==='city')await page.screenshot({path:'../outputs/Evo/'+name+'.png'})}
 console.log(await page.evaluate(()=>{
 enterBase()
 const s=stores(),book=marketBook()
 s.parts=49;s.renovation=3;ensureHomeArt();rebuildHomeGrid()
 s.stock=guns.map((_,i)=>i).filter(i=>rarity(i)===rarities[4]).slice(0,5)
 book.rates={5:{50:1}}
 for(const i of [5,4,10,19,18,9,12,3,1,16,15,0])book.stock[i]=1
 homeMove(5,50)
 if(marketLots(5).length)throw Error('Unprotected')
 homeMove(0,0,true)
 if(marketLots(5)[0].rate!==50)throw Error('Rate lost')
 for(const i of [5,4,10,19,18,9])homeMove(i,i===5?50:100)
 return [s.stock,homeCollection().case]
 }))
 await snap('case')
 await page.evaluate(()=>livingDesk(1));await snap('build')
 console.log(await page.evaluate(()=>{
 play();lab.speed=0
 const s=stores(),a=homeCollection()
 a.cleared=30;a.kills=2543;a.carrier=a.horde=a.breach=true
 for(const [id,x,y] of [[11,780,816],[12,916,816],[13,852,976],[4,952,956],[16,972,888],[14,812,752],[15,916,1024],[19,948,888]]){
 const q={id,x,y,turn:0},index=s.decor.findIndex(r=>r.id===id)
 const issue=placementIssue(q,index,true)
 if(issue){
 const fits=[]
 for(let yy=732;yy<=1056;yy+=8)for(let xx=700;xx<=992;xx+=8)if(!placementIssue({...q,x:xx,y:yy},index))fits.push([xx,yy,Math.hypot(xx-x,yy-y)])
 const spot=fits.sort((a,b)=>a[2]-b[2]).find(([x,y])=>!placementIssue({...q,x,y},index,true))
 if(!spot)throw Error('No spot '+id)
 q.x=spot[0];q.y=spot[1]
 }
 if(index<0)s.decor.push(q);else s.decor[index]=q
 }
 saveProfile();rebuildHomeGrid()
 Object.assign(p,{x:BX+840,y:BY+888,zoom:.69,manualZoom:.69})
 lookX=lookY=0;baseTick(.016);drawBase(2)
 return s.decor
 }))
 await snap('home')
 assert.equal(await page.evaluate(()=>{const q=outpost().decor[0];p.x=BX+q.x;p.y=BY+q.y+34;baseTick(.016);return basePrompt?.label}),'Curio cabinet')
 await page.evaluate(()=>{useExhibit({id:14});useExhibit({id:15});useExhibit({id:19})})
 await page.waitForFunction(()=>roomSounds.afterhours.currentTime>0,null,{timeout:5000})
 await page.evaluate(id=>deploy(id),map)
 await page.waitForFunction(()=>wave===1&&time>.1,null,{timeout:60000})
 assert.deepEqual(await page.evaluate(()=>[p.coffee,p.cleaned,homeCollection().coffee]),[true,true,false])
 assert.equal(await page.evaluate(()=>{
 if(!roomSounds.afterhours.paused)throw Error('Record still playing')
 const rate=staminaRate(),kick=kickScale(p.gun)
 p.coffee=p.cleaned=false
 if(Math.abs(kick/kickScale(p.gun)-.9)>.001||staminaRate()!==rate-1)throw Error('Preparation')
 departurePhoto();extracted();enterBase();livingDesk(3)
 return homeCollection().photos?.length
 }),1)
 await snap('records')
 await page.reload()
 await page.waitForFunction(()=>typeof lab!=="undefined")
 assert.deepEqual(await page.evaluate(()=>{enterBase();const a=homeCollection();return [a.photos.length,a.case.length,a.case[0].rate,installed(12)]}),[1,6,50,true])
 await page.evaluate(()=>{
  const s=stores(),amount=s.parts
  homeFinish('wall',1);homeFinish('floor',2)
  buildHomeItem(7)
  if(s.parts!==amount-5||!layer.querySelector('.floorPlan'))throw Error('Build')
  const lamp=s.decor.find(q=>q.id===16)
  useExhibit(lamp);useExhibit(lamp)
  if(lamp.tint!==2)throw Error('Lamp')
  livingDesk(4)
 })
 assert.deepEqual(errors,[])
 console.log(map+' passed')
 await page.close()
 }
 }finally{await b.close()}
})()
