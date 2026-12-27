const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  page.setDefaultTimeout(12000)
  const load=async()=>{
   await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(()=>{enterBase();p.x=BX+1213;p.y=BY+980;baseTick(0)
    if(playerBlocked(p.x,p.y)||!basePrompt?.label.includes('mirror'))throw Error('Sink access')
   })
  }
  const shot=async name=>{
   await page.waitForTimeout(400)
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})
  }
  await load()
  await page.evaluate(()=>baseUse())
  const chosen={gender:1,skin:2,hair:3,jacket:4,pants:1}
  for(const [key,i] of Object.entries(chosen))await page.click('[data-option='+key+'] [data-choice="'+i+'"]')
  await shot('mirror')
  await page.click('[data-save]')
  await load()
  assert.deepEqual(await page.evaluate(()=>profile.appearance),chosen)
  await shot('bathroom')
  await page.evaluate(()=>baseUse())
  await page.click('[data-reset]')
  await shot('default')
  await page.click('[data-cancel]')
  assert.deepEqual(await page.evaluate(()=>profile.appearance),chosen)
  await page.evaluate(()=>deploy('city'))
  await page.waitForFunction(()=>mapName==='city'&&wave===1&&time>.2,null,{timeout:60000})
  assert.equal(await page.evaluate(()=>heroSprites.has('torso'+playerOutfit().jacket)),true)
  await page.evaluate(()=>{
   for(const slot of armorSlots)p.kit[slot]=wearable(slot,2)
   inventory()
  })
  await shot('inventory')
  assert.deepEqual(errors,[])
  console.log('Mirror passed')
 }finally{await browser.close()}
})()
