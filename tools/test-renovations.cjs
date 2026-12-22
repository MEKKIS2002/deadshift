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
 await page.evaluate(()=>{enterBase();p.zoom=p.manualZoom=.62})
 await shot('home-derelict')
 await page.evaluate(()=>{
  const s=stores();s.parts=102;s.supplies[0]=8;s.supplies[1]=5;s.stock=[4,2]
  stashPage('Supplies','s0')
 })
 await shot('home-inventory')
 await page.locator('.splitQty input').press('ArrowRight')
 await page.locator('.stkInfo .go').click()
 assert.deepEqual(await page.evaluate(()=>[stores().supplies[0],profile.kit.bag[0]]),[6,2])
 await page.locator('[data-key="ps0"]').click({modifiers:['Shift']})
 assert.deepEqual(await page.evaluate(()=>[stores().supplies[0],profile.kit.bag[0]]),[8,0])
 await page.locator('.sortStock').click()
 await page.evaluate(()=>{
  const s=stores();s.decor=furnishings.map((_,id)=>({id}))
  homeEditor()
 })
 await shot("home-layout")
 const place=async(i,x,y)=>{
  await page.locator('.homePlan aside button:not(.restore)').nth(i).click()
  const canvas=page.locator('.floorPlan canvas'),b=await canvas.boundingBox()
  await canvas.click({position:{x:(x-244)*b.width/1560,y:(y-168)*b.height/944}})
  const placed=await page.evaluate(i=>stores().decor[i],i)
  if(!placed.x)throw Error('placement '+i+' '+await page.locator('.floorPlan span').textContent())
 }
 await place(0,936,920)
 await place(1,864,1004)
 await place(2,944,864)
 await place(3,960,968)
 await page.mouse.move(15,20)
 await shot('home-planner')
 await page.evaluate(()=>{
  if(!placementIssue({id:0,x:760,y:700},0)||!placementIssue({id:1,x:705,y:860},1))throw Error('overlap')
  for(let i=0;i<3;i++)renovateHome(i)
  if(stores().parts||stores().renovation!==3)throw Error('renovation')
  play()
 })
 await shot('home-refitted')
 await page.evaluate(()=>{
  for(const [x,y] of [[752,866],[820,804],[826,732],[1040,450],[1190,818]])if(blocked(BX+x,BY+y,10))throw Error('Old collision '+x)
  stores().decor=furnishings.map((_,id)=>({id}))
  homeEditor()
 })
 for(const [i,x,y] of [[4,832,736],[5,776,876],[6,960,916],[7,908,856],[8,840,1016],[9,900,948]])await place(i,x,y)
 await page.evaluate(()=>{play();p.zoom=p.manualZoom=.78})
 await shot('home-collectibles')
 await page.evaluate(()=>{
  const s=stores()
  if(s.decor.slice(4).some(q=>!blocked(BX+q.x,BY+q.y,10)))throw Error('Missing collision')
  s.decor=s.decor.map(({id})=>({id}));rebuildHomeGrid();homeEditor()
 })
 await place(0,936,920)
 await page.reload()
 await page.waitForFunction(()=>typeof enterBase==="function"&&typeof lab!=="undefined")
 await page.evaluate(()=>{
  enterBase()
  const q=stores().decor[0]
  if(!blocked(BX+q.x,BY+q.y,10)||stores().renovation!==3)throw Error('save')
  homeEditor(0)
 })
 await page.locator('#storeDecor').click()
 assert.equal(await page.evaluate(()=>!!blocked(BX+936,BY+920,10)),false)
 for(const map of ['city','westbridge']){
  console.log(map);await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>mapName===map&&wave===1&&time>.1,map,{timeout:60000})
  console.log('Raid inventory');await page.evaluate(()=>{p.components=[];p.components[4]=3;inventory()})
  await page.locator('.slot').filter({hasText:'Steel spring'}).first().click()
  await page.locator('.splitQty input').press('ArrowRight')
  await page.locator('#dropStack').click()
  await page.evaluate(()=>{
   if(p.components[4]!==1||floorGuns.filter(q=>q.type==='component'&&q.index===4).length<2)throw Error('Split drop')
   play()
   const size=floorGuns.length
   rollFurniture(.0005);if(floorGuns.length!==size)throw Error('rarity')
   rollFurniture(.00049);const q=floorGuns.at(-1)
   if(q.type!=='decor')throw Error('drop')
   takeDecor(q);takeDecor(q)
   if(p.decorLoot.length!==1)throw Error('pickup')
   const n=stores().decor.length
   extracted(extractSites[0]);enterBase()
   if(stores().decor.length!==n+1)throw Error('extraction')
  })
 }
 assert.deepEqual(errors,[])
 console.log('Transfers, renovations, layout, collision, persistence and both map drops passed')
 }finally{await browser.close()}
})()
