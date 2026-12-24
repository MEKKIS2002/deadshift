const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:810}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.setDefaultTimeout(6000)
  const shot=async name=>{await page.waitForTimeout(450);if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForSelector('.mm h1')
  assert.equal(await page.title(),'Nightwatch')
  await shot('nightwatch-menu')
  await page.evaluate(()=>{
   enterBase()
   const s=stores()
   s.parts=0;s.materials.fill(10);s.materials[4]=0;s.ranks={1:1,2:2}
   facilityPage(2)
  })
  for(let i=0;i<7;i++)await page.locator('[onclick="prepareCare(0,false)"]').click()
  await shot('nightwatch-crafting')
  await page.evaluate(()=>{
   const s=stores()
   if(s.supplies[firstMedicine]!==7||s.parts||s.materials[2]!==3)throw Error('repeat craft')
   for(let i=0;i<5;i++)prepareCare(0,false)
   if(s.supplies[firstMedicine]!==10||s.materials[2])throw Error('ingredient check')
   moveSupply(firstMedicine,true,6)
   if(profile.kit.bag[firstMedicine]!==6)throw Error('packing')
   s.materials.fill(5);craftBasic(0);craftSpecial(0)
   if(s.supplies[0]!==1||s.supplies[4]!==1||s.parts!==0)throw Error('workshop')
   for(const i of [1,2,3,4,8,10,12])rig().owned[i]=true
   for(const slot of armorSlots)s.armor[slot]=2
   s.stock=[5,2];s.materials.fill(0)
   stashPage()
  })
  const drag=async(key,to='[data-wear]')=>page.locator('.stockBoard [data-key="'+key+'"]').dragTo(page.locator(to))
  await drag('f2');await drag('f10');await drag('f3');await drag('f4')
  await drag('ahelmet');await drag('avest')
  await shot('nightwatch-loadout')
  await page.evaluate(()=>{
   if(currentPack()!==2||currentVest()!==10||!fieldActive(3)||!fieldActive(4)||!profile.kit.armor.helmet||!profile.kit.armor.vest)throw Error('gear')
   profile.kit.bag[firstMedicine]=40;stashPage()
  })
  await drag('f0')
  assert.equal(await page.evaluate(()=>currentPack()),2)
  await page.evaluate(()=>{profile.kit.bag[firstMedicine]=1;stashPage()})
  await drag('f1','[data-slot=pack]')
  await page.reload()
  await page.waitForSelector('.mm h1')
  assert.deepEqual(await page.evaluate(()=>[rig().pack,rig().vest,profile.kit.bag[firstMedicine]]),[1,10,1])
  assert.deepEqual(errors,[])
  console.log('Crafting, gear drag, capacity and persistence passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
