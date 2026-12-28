const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.setDefaultTimeout(6000)
  await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  async function inspect(target,name){
   await target.scrollIntoViewIfNeeded();await page.waitForTimeout(250)
   await target.hover()
   const card=page.locator('.gearHover')
   await card.waitFor()
   await page.waitForTimeout(200)
   console.log(name,await card.innerText())
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})
   await page.mouse.move(0,0)
   await card.waitFor({state:'detached'})
  }
  await page.evaluate(()=>{enterBase();profile.kit.main=5;quartermaster('main')})
  await inspect(page.locator('.qmCatalog .tile').nth(1),'shop')
  await page.evaluate(()=>{stores().materials.fill(2);stashPage('Materials')})
  await inspect(page.locator('[data-key="m3"]'),'materials')
  for(const map of ['city','westbridge']){
   await page.evaluate(map=>{play();deploy(map)},map)
   await page.waitForFunction(map=>typeof mapName!=='undefined'&&mapName===map&&wave===1&&time>.2,map,{timeout:60000})
   const result=await page.evaluate(()=>{
    lab.f0=lab.f5=true
    const results=[]
    for(const source of ['Bank','Duty Free']){
     const ids=Array.from({length:500},()=>rollValuable(source,.5))
     if(ids.some((id,i)=>id===ids[i-1]))throw Error('repeat')
     results.push(ids.filter(id=>[13,14].includes(id)).length)
    }
    results.push(...[.0001,.01,.07].map(n=>tradeGoods[rollValuable('Office',n)].tier))
    p.valuables=[treasure(20),treasure(15),treasure(7)]
    inventory()
    return results
   })
   console.log(map,result)
   assert(result[0]>result[1])
   assert.deepEqual(result.slice(2),[4,3,2])
   await inspect(page.locator('.baggrid .slot').filter({hasText:'Pink diamond'}),map)
   await page.evaluate(()=>{play();enterBase()})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
