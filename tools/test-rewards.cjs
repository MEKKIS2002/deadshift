const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:810}})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  const shot=async name=>{
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(()=>{enterBase();deploy('city')})
  await page.waitForFunction(()=>mapName==='city'&&wave===1&&time>.2)
  await page.evaluate(()=>{
   lab.speed=0;lab.f0=lab.f5=true;z=[]
   p.x=3020;p.y=517;p.zoom=.38;p.a=0;mouse.x=730;mouse.y=270
   for(const [i,x,y] of [[20,58,0],[3,26,-30],[15,75,27]])putOnFloor({...treasure(i),x:p.x+x,y:p.y+y})
   time+=.48;draw(time)
  })
  await page.waitForTimeout(300);await shot('find')
  await page.evaluate(()=>{
   for(const kind of ['cash','ammo','scrap','hp']){
    time+=.06;grab({x:p.x+30,y:p.y,kind,n:1,slot:0});draw(time)
   }
   if(p.pocketFX.length!==4)throw Error('pickup feedback')
   time+=.4;draw(time)
   if(p.pocketFX.length)throw Error('pickup animations retained')
   p.valuables=[treasure(20),treasure(3),treasure(15),treasure(1),treasure(17)]
   inventory()
  })
  const slot=page.locator('.baggrid [data-place]').filter({hasText:'Pink diamond'}).first()
  const dest=page.locator('.baggrid .vacant[data-place]').first()
  const pos=await dest.getAttribute('data-place')
  await slot.dragTo(dest)
  assert.equal(await slot.getAttribute('data-place'),pos)
  await page.mouse.move(10,10)
  await page.waitForTimeout(400);await shot('inventory')
  await page.locator('.tidyBag').click()
  assert.equal(await slot.getAttribute('data-place'),'4')
  await page.evaluate(()=>{inventory()})
  assert.equal(await slot.getAttribute('data-place'),'4')
  await page.evaluate(()=>{
   play();wave=15;kills=367;time=1194;p.coins=42750
   extracted(extractSites.find(s=>s.mult===1.15)||extractSites[0])
  })
  await page.waitForSelector('#toBase.show')
  await page.waitForTimeout(450)
  assert.equal(await page.locator('.haul article').count(),5)
  await shot('extracted')
  await page.evaluate(()=>{enterBase();openMarket()})
  await page.locator('[data-action=bulk]').click()
  const before=await page.evaluate(()=>profile.coins)
  await page.locator('[data-action=sell]').click()
  await page.waitForTimeout(820)
  const after=await page.evaluate(()=>profile.coins)
  assert.equal(Number((await page.locator('.saleSlip strong').innerText()).replace(/\D/g,'')),after-before)
  await shot('sale')
  await page.locator('[data-action=done]').click()
  assert(await page.locator('[data-action=sell]').isDisabled())
  assert.deepEqual(errors,[])
  console.log('Rewards passed')
 }finally{await browser.close()}
})()
