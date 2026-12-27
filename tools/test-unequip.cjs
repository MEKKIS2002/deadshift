const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=="undefined")
  const slots=await page.evaluate(()=>{
   enterBase()
   const s=stores(),k=profile.kit
   k.armor={};k.gear={}
   for(const slot of armorSlots){
    s.armor[slot]=1;s.gear[slot]=savedArmor(wearable(slot,0))
    k.armor[slot]=3;k.gear[slot]=savedArmor(wearable(slot,2))
   }
   stashPage('Armor','phelmet')
   return armorSlots
  })
  for(const slot of slots){
   await page.evaluate(slot=>stashPage('Armor','p'+slot),slot)
   await page.locator('.stkInfo .go').click()
   assert.equal(await page.evaluate(slot=>!!profile.kit.armor[slot],slot),false)
  }
  await page.reload()
  await page.waitForFunction(()=>typeof lab!=="undefined")
  await page.evaluate(()=>{enterBase();stashPage('Armor')})
  for(const slot of slots){
   assert.deepEqual(await page.evaluate(slot=>[!!profile.kit.armor[slot],stores().armor[slot],stores().armor[slot+':1']],slot),[false,1,3])
   await page.locator('[data-key="a'+slot+':1"]').click({modifiers:['Shift']})
   assert.equal(await page.evaluate(slot=>profile.kit.armor[slot],slot),3)
  }
  await page.locator('[data-key="pvest"]').click({modifiers:['Shift']})
  await page.evaluate(()=>stashPage('Armor','avest:1'))
  await page.locator('.stkInfo .sale').click()
  await page.locator('.stkInfo .go').click()
  assert.deepEqual(await page.evaluate(()=>[stores().armor.vest,!!stores().armor['vest:1'],!!profile.kit.armor.vest]),[1,false,false])
  assert.deepEqual(errors,[])
  console.log('Passed',slots)
 }finally{await browser.close()}
})()
