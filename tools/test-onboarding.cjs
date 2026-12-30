const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}}),errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined')
 const run=fn=>page.evaluate(fn)
 async function shot(name){
  if(!process.env.SHOTS)return
  await page.waitForTimeout(350)
  await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
 }
 assert.deepEqual(await run(()=>{enterBase();return [layer.innerText.includes('01'),...stores().stock.map(i=>guns[i][0]),...stores().supplies.slice(0,2)]}),[true,'P1911','P1911','P1911','AK-47',2,2])
 await shot('tutorial')
 assert.deepEqual(await run(()=>{truckPage();return [...layer.querySelectorAll('.mapRow')].map(e=>e.disabled)}),[false,true,true,false,false])
 await shot('dispatch')
 assert.equal(await run(()=>{stashPage('Weapons');return layer.querySelectorAll('.stockBoard .stkItem').length}),4)
 await shot('armory')
 await run(()=>{storeGun(3);storeGun(0)})
 for(const slot of ['main','side'])await page.locator('.stkArms [data-slot="'+slot+'"]').click({modifiers:['Shift'],timeout:2000})
 assert.deepEqual(await run(()=>[profile.kit.main,profile.kit.side,stores().stock.length]),[null,null,4])
 await run(()=>deploy('city'))
 await page.waitForFunction(()=>mode==='play'&&profile.activeRun)
 assert.deepEqual(await run(()=>[p.main,p.side,p.ammo[0]??null]),[null,null,null])
 for(let i=1;i<=3;i++){
  assert.deepEqual(await run(()=>{runLost();enterBase();return [1,2,6].map(roomLocked)}),[i<1,i<2,i<3])
  if(i===1)await shot('unlock')
  if(i<3)await run(()=>{storeGun(stores().stock.indexOf(0));deploy('city')})
 }
 assert.deepEqual(await run(()=>{profile.coins=gunPrice(0);quartermaster('side');buyKitGun(0);return [profile.coins,stores().stock.length,rarity(signatureStart).name]}),[0,3,'Special'])
 await shot('shop')
 for(let i=1;i<=6;i++){
  assert.deepEqual(await run(()=>{deploy('city');extracted();enterBase();return [mapLocked('sunburn'),mapLocked('westbridge')]}),[i<3,i<6])
 }
 await page.reload()
 await page.waitForFunction(()=>typeof lab!=='undefined')
 assert.deepEqual(await run(()=>{enterBase();return [stores().stock.length,profile.extractions,mode]}),[3,6,'play'])
 page.once('dialog',d=>d.accept())
 await Promise.all([page.waitForEvent('load'),run(()=>resetCareer())])
 await page.waitForFunction(()=>typeof lab!=='undefined')
 assert.deepEqual(await run(()=>[profile.introRaids,profile.extractions,stores().stock.length]),[0,0,4])
 assert.deepEqual(errors,[])
 console.log('Onboarding passed')
 }finally{await b.close()}
})()
