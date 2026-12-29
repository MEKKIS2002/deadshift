const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:810}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   const frame=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>frame(t=>{if(!window.manual||fn!==window.frame)fn(t)})
  })
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  await page.waitForFunction(()=>typeof enterBase==='function')
  await page.evaluate(()=>{
   window.manual=true;enterBase();muted=false
   profile.crew.owned=[0,1,2];outpost().dailyPending={13:[1]}
  })
  for(const [name,x,y] of [['garage',553,791],['armory',995,350],['kennel',1390,415],['bath',1213,982]]){
   const result=await page.evaluate(([x,y])=>{
    p.x=BX+x;p.y=BY+y;p.zoom=x===995?.72:.42;time+=12;p.nextTap=0
    baseTick(.01);acoustics(.01);time+=.19;draw(time)
    return [!!baseMotor,ambGain.targetLevel,p.dripAt>time-.25]
   },[x,y])
   assert.deepEqual(result,[name==='garage',0,name==='bath'])
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  await page.evaluate(()=>{p.x=BX+1105;p.y=BY+281;baseTick(.01)
   if(basePrompt)throw Error('Old radio interaction')
   for(let x=982;x<=1150;x+=4)for(let y=216;y<=425;y+=4){
    if(blocked(BX+x,BY+y,10))throw Error('Armory obstruction '+x+','+y)
   }
   p.x=BX+444;p.y=BY+634;baseTick(.01);baseUse()})
  assert.match(await page.locator('#layer').innerText(),/contracts/i)
  assert.deepEqual(errors,[])
  console.log('Safehouse ambience passed')
 }finally{await browser.close()}
})()
