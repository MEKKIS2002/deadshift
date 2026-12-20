const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  const shot=async name=>{
   await page.waitForTimeout(380)
   if(process.env.SHOTS)await page.screenshot({path:'../outputs/'+name+'.png'})
  }
  await page.evaluate(()=>{
   enterBase()
   Object.assign(stores(),{parts:20,grid:1,stock:[1,2],materials:[3,2,1]})
   profile.kit.main=5;facilityPage(1)
  })
  await page.getByText('Weapon fittings',{exact:true}).click()
  await shot('fittings')
  const review=()=>page.locator('.fittings button').nth(1).click()
  await review();await shot('confirm-fitting')
  await page.getByText('Cancel',{exact:true}).click()
  assert.equal(await page.evaluate(()=>stores().parts),20)
  await review();await page.locator('.fitConfirm button').last().click()
  await shot('locked-fitting')
  await page.evaluate(()=>{
   installFitting(5,2)
   const check=(v,t)=>{if(!v)throw Error(t)}
   check(stores().parts===16&&fixedFitting(5).id==='frost','Overwrite')
   check(!compatible(partById.get('comp'),5)&&compatible(partById.get('ext'),5),'Wrong locks')
   installFitting(0,0);installFitting(1,2);installFitting(2,3)
   check(stores().parts===4,'Cost')
  })
  await page.reload()
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(()=>{enterBase();deploy('city')})
  await page.waitForFunction(()=>wave===1&&time>.2,null,{timeout:60000})
  await page.evaluate(()=>{
   const check=(v,t)=>{if(!v)throw Error(t)}
   check(fixedFitting(5).id==='frost','Reload')
   equip(5);armoryKit(true)
   check(!p.mods[5].some(id=>slotOfPart(id)==='Muzzle'),'Full kit conflict')
   armoryKit(false);check(fixedFitting(5).id==='frost','Removed')
   play();bench();slotName='Muzzle';previewPart('comp')
   check(!draft.includes('comp'),'Preview lock')
   draft=['comp'];commitBuild();check(!has('comp',5),'Commit lock')
   play();equip(0)
   for(let j=1;j<=4;j++){fireRound(0,1,1);check(shots.at(-1).vol.pulse===(j===4),'Pulse')}
   const m=spawnOne(false,false,0,{x:p.x+3,y:p.y,street:true})
   const victim=spawnOne(false,false,0,{x:p.x+6,y:p.y,street:true})
   victim.h=1
   directHit(victim,{i:5,v:1,u:0,ox:p.x,oy:p.y},'torso')
   check(victim.h<=0,'Direct hit')
   check(m.chill===.5&&m.slow===2,'Slow')
   p.h=12;fittingKill(2,p);check(p.h===16,'Heal')
   installWeapon(1,0,20);const reserve=p.reserve[1]
   fittingKill(1,p);check(p.ammo[1]===2&&p.reserve[1]===reserve-2,'Feed')
  })
  assert.deepEqual(errors,[])
  console.log('Four effects, confirmation, persistence, bench and armory locks passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
