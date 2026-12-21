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
   Object.assign(stores(),{parts:20,ranks:{1:2},grid:1,stock:[5,1,2],materials:[3,2,1,0,0,0,0,0,0,0,2,2]})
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
   installFitting(1,2)
   check(stores().parts===16,'Unequipped gun fitted')
   storeGun(0)
   check(!fixedFitting(5)&&compatible(partById.get('comp'),5),'Identical gun inherited lock')
   installFitting(5,2)
   storeGun(0)
   check(fixedFitting(5).id==='frost'&&stores().stockFits[0].id==='return','Duplicate swap')
   installFitting(0,0)
   storeGun(2);installFitting(2,3);storeGun(2)
   check(stores().parts===4,'Cost')
  })
  await page.evaluate(()=>stashPage())
  await shot('fitted-guns')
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
   const follow=fireRound(0,1,1,true)
   check(follow&&p.fits.side.pulls===0,'Burst advanced pulse counter')
   const victim={x:p.x,y:p.y}
   const targets=z
   const near={x:p.x+4,y:p.y,h:10,slow:0},far={x:p.x+201,y:p.y,h:10,slow:0}
   z=[near,far]
   fittingKill(5,victim,()=>.01);check(!near.slow,'Slow chance too high')
   fittingKill(5,victim,()=>.00999)
   check(near.chill===.7&&near.slow===2&&!far.slow,'Slow strength, duration or radius')
   z=targets
   leaveWeapon('main')
   const dropped=floorGuns.find(q=>q.fitting?.id==='frost')
   installWeapon(5,10,15)
   check(!fixedFitting(5)&&compatible(partById.get('comp'),5),'Replacement inherited fitting')
   recoverWeapon(dropped)
   check(fixedFitting(5).id==='frost'&&!compatible(partById.get('comp'),5),'Pickup lost lock')
   recoverRaidGear({kept:[]})
   check(profile.kit.fits.main.id==='frost'&&profile.kit.fits.side.id==='pulse','Extraction')
   installWeapon(2,0,20,{id:'leech'})
   p.h=80;fittingKill(2,victim,()=>.01);check(p.h===80,'Heal chance too high')
   fittingKill(2,victim,()=>.00999);check(p.h===84,'Heal above half health')
   p.h=p.max-1;fittingKill(2,victim,()=>0);check(p.h===p.max,'Overheal')
   installWeapon(1,0,20,{id:"return"});const reserve=p.reserve[1]
   fittingKill(1,{});check(!p.ammo[1],'Normal kill gave ammo')
   for(const kind of ['stalker','heavy','bomber']){
    p.ammo[1]=0;p.reserve[1]=reserve;fittingKill(1,{[kind]:true})
    check(p.ammo[1]===5&&p.reserve[1]===reserve-5,kind)
   }
   p.ammo[1]=cap(1)-1;p.reserve[1]=3;fittingKill(1,{heavy:true})
   check(p.ammo[1]===cap(1)&&p.reserve[1]===2,'Magazine cap')
   p.ammo[1]=0;fittingKill(1,{bomber:true})
   check(p.ammo[1]===2&&!p.reserve[1],'Reserve limit')
  })
  await page.evaluate(()=>{enterBase();deploy('city')})
  await page.waitForFunction(()=>wave===1&&time>.2,null,{timeout:60000})
  await page.evaluate(()=>{
   if(fixedFitting(5)?.id!=='frost')throw Error('Fitting lost after extraction')
   runLost();enterBase()
   if(fixedFitting(5)||fixedFitting(0))throw Error('Death retained lost attachments')
   storeGun(0)
   if(fixedFitting(5)?.id!=='return')throw Error('Death changed reserved gun')
  })
  assert.deepEqual(errors,[])
  console.log('Four effects, confirmation, persistence, bench and armory locks passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
