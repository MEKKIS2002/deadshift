const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined')
 page.setDefaultTimeout(3500)
 await page.evaluate(()=>{
  enterBase()
  const s=stores()
  s.blades=[{type:'melee',index:1,uses:12,w:43,h:14}]
  s.armor.helmet=2
  rig().owned[1]=true
  stashPage()
 })
 const slot=id=>page.locator('.stkPack .stkItem[data-slot="'+id+'"]').first()
 const reserve=key=>page.locator('.stockBoard [data-key="'+key+'"]')
 for(const [id,key] of [['melee','blade0'],['helmet','ahelmet'],['pack','f1'],['side','w0'],['bag','s0']]){
  console.log(id)
  await reserve(key).dragTo(slot(id))
  assert.ok(await slot(id).getAttribute('data-key'))
  await slot(id).dblclick()
  assert.equal(await slot(id).getAttribute('data-key'),id==='pack'?'f0':null)
 }
 await reserve('blade0').dragTo(page.locator('.operator'))
 await slot('melee').dragTo(page.locator('.stkGrid'))
 assert.deepEqual(await page.evaluate(()=>[profile.kit.melee,stores().blades.map(b=>b.uses)]),[null,[12]])
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
