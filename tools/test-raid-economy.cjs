const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  const map=process.argv[2]||'city'
  const shot=async name=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(650)
   await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  await page.evaluate(()=>{
   enterBase()
   const s=stores()
   profile.coins=2000;s.parts=100;s.materials.fill(10)
   quartermaster('main')
   buyKitGun(5);selectField(2);craftSpecial(1);prepareCare(3,true)
   if(s.stock.length||fieldActive(2)||s.supplies[5]||s.triage)throw Error('Level bypass')
   s.armor.vest=2
   stashPage('Armor','avest')
  })
  await page.locator('.stkInfo .sale').click()
  await page.locator('.stkInfo .go').click()
  await page.evaluate(()=>{
   if(profile.coins!==2006||stores().armor.vest)throw Error('Armor sale')
   upgradePage(6)
  })
  await shot('quartermaster-upgrades')
  await page.evaluate(()=>{
   for(let i=0;i<3;i++)installRoom(6,i)
   if(facilityRank(6)!==3)throw Error('Upgrade')
   quartermaster('main')
   buyKitGun(11);buyKitGun(signatureStart);buyKitGun(5)
   const s=stores()
   if(s.stock.length!==1||!s.stockBought[0])throw Error('Shop')
   storeGun(0)
   profile.kit.fits.main={id:'pulse'}
   if(!profile.kit.purchased.main)throw Error('Lost purchase')
   deploy('city')
  })
  await page.waitForFunction(()=>mapName==='city'&&time>.15&&wave===1,null,{timeout:60000})
  await page.evaluate(()=>{
   lab.f0=true
   if(!p.purchased.main)throw Error('Deployment')
   leaveWeapon('main')
   recoverWeapon(floorGuns.at(-1))
   if(!p.purchased.main||!fixedFitting(5))throw Error('Dropped purchase')
   if(!runScore().rows.every(r=>r[2]>0))throw Error('Empty score')
   const random=Math.random
   try{
    Math.random=()=>.99999
    const prize=crateWeapon()
    Math.random=random
    if(rarity(prize)!==rarities[4])throw Error('Missing legendary crate reward')
    take(prize,0)
    if(p[slotOf(prize)]===prize)throw Error('Legendary wall purchase')
    take(prize,0,'cash',true)
    if(p[slotOf(prize)]!==prize||p.dry!==0)throw Error('Cannot collect legendary')
   }finally{Math.random=random}
   const exit=extractSites[1],q={h:100,crew:[],following:true,stride:0,a:0}
   p.events=[null,null,q]
   let found=false
   for(let j=0;j<32;j++){
    const a=j*Math.PI/16
    q.x=exit.x+230*Math.cos(a);q.y=exit.y+230*Math.sin(a)
    if(!blocked(q.x,q.y,10)&&crewClear(q,exit)){found=true;break}
   }
   if(!found)throw Error('No approach')
   const coins=profile.coins
   for(let j=0;j<150&&p.events[2];j++)raidEvents(.03)
   if(p.events[2]||!p.rescues||profile.coins!==coins+40)throw Error('Auto evacuation')
   const paid={kept:[],coins:0,exp:0}
   evacSurvivor(paid)
   if(paid.coins||paid.exp||profile.coins!==coins+40)throw Error('Duplicate rescue')
   p.mods[5]=['ext']
   installWeapon(14,1,1)
   extracted(extractSites[0])
   if(p.mods[5].length||profile.kit.fits.main?.id!=='pulse'||!profile.kit.purchased.main)throw Error('Extraction')
   const s=stores()
   if(s.stockBought[0]||gunOffer('w0',14)!==Math.floor(gunPrice(14)*.375))throw Error('Loot price')
   if(gunOffer('pmain',5)!==Math.floor(gunPrice(5)*.75))throw Error('Purchased price')
  })
  await page.waitForTimeout(6300)
  await shot('raid-score')
  assert.deepEqual(errors,[])
  console.log('Market, equipment provenance, rescue and score passed')
 }finally{await browser.close()}
}
test()
