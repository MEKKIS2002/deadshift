const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 page.setDefaultTimeout(7000)
 const shot=async name=>{console.log(name);await page.waitForTimeout(300);if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await page.waitForFunction(()=>typeof enterBase==='function'&&typeof lab!=='undefined')
 await page.evaluate(()=>{enterBase()})
 await page.evaluate(()=>{
  profile.coins=3000000
  const s=stores()
  s.ranks={6:3};s.materials=components.map(()=>8);s.parts=40
  quartermaster('field');selectField(10);qmPick(10)
  if(vestCapacity()!==8||rig().pack!==0)throw Error('vest')
  if(layer.querySelector('.qmRail button[onclick^="quartermaster"]').textContent.indexOf('Companions')<0||layer.querySelectorAll('.qmRail button[onclick^="quartermaster"]').length!==4)throw Error('categories')
  for(let i of [5,6,11,12])if(layer.textContent.includes(fieldCatalog[i][0]))throw Error('raid only')
 })
 await shot('utility-vest-shop')
 await page.evaluate(()=>{
  for(const cat of ['main','side']){
   quartermaster(cat)
   const tiers=[...layer.querySelectorAll('.grid .tile')].map(b=>gunTier(+b.getAttribute('onclick').match(/\d+/)[0]))
   if(!tiers.length||tiers.some((t,i)=>i&&t<tiers[i-1]))throw Error('rarity sort')
  }
  for(let j=0;j<4;j++)craftBasic(j)
  if(stores().supplies.slice(0,4).some(n=>n<1))throw Error('craft')
 })
 await shot('utility-workshop')
 await page.evaluate(()=>{
  const s=stores(),id=radioCycle().daily[0]
  s.dailyPending={[id]:[radioCycle().day]};s.active=1;s.ready=true
  radioPage(id)
 })
 await shot('daily-claim')
 await page.evaluate(()=>{
  const id=radioCycle().daily[0],cash=profile.coins
  layer.querySelector('.payout button').click()
  const paid=profile.coins
  radioAction(id)
  if(paid===cash||profile.coins!==paid||!stores().ready)throw Error('duplicate or blocked daily')
  truckPage();layer.querySelector('.mapRow').click()
 })
 for(const id of ['city','westbridge']){
  await page.evaluate(id=>{mapSel=id;truckPage()},id)
  assert.equal(await page.locator('.mapCap').innerText().then(t=>t.toLowerCase()),id==='city'?'blackwater':'westbridge international airport')
  await shot('dispatch-'+id)
 }
 await page.evaluate(()=>{
  stashPage()
 })
 await shot('utility-loadout')
 for(const map of ['city','westbridge']){
  await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>typeof mapName!=='undefined'&&mapName===map&&time>.2&&wave===1,map,{timeout:60000})
  await page.evaluate(()=>{
   lab.speed=0;lab.f0=lab.f4=lab.f5=true
   p.components=components.map(()=>0);p.components[0]=packCapacity()
   p.bag.fill(0);p.bag[0]=2;p.bag[1]=1;p.bag[firstMedicine+8]=3;p.bag[firstMedicine+5]=1
   if(!packFull()||suppliesFull()||utilityFull())throw Error('vest availability')
   p.bag[2]=1
   if(!suppliesFull()||!utilityFull())throw Error('vest overflow')
   p.components=components.map(()=>1)
   p.bleeding=0;p.h=p.max-20
   if(treatmentBlock(4)||!treatWound(4)||p.h!==p.max-10||treatmentBlock(8)||!treatWound(8))throw Error('medicine')
   for(const slot of armorSlots)p.kit[slot]=wearable(slot,2)
   const gun=guns.findIndex((g,i)=>i>0&&slotOf(i)==='main')
   installWeapon(gun,cap(gun),90)
   p.valuables=[treasure(7),treasure(10),treasure(18)]
   for(const id of [8,9,10,11,12]){
    p.foundVest=id;inventory()
    if(layer.querySelectorAll('.vestPocket').length!==vestSpecs[id])throw Error('pockets')
   }
   p.foundVest=10;inventory()
  })
  await page.locator('[data-pocket="0"]').dragTo(page.locator('[data-pocket="3"]'))
  await page.evaluate(()=>{
   if(p.pocketLayout['0-1']!==3)throw Error('vest drag')
   inventory()
   if(layer.querySelector('[data-pocket="3"]').dataset.pocketKey!=='0-1')throw Error('pocket persistence')
  })
  await shot('utility-'+map)
  await page.evaluate(()=>{
   play()
   const v={type:'backpack',index:12}
   floorGuns.push(v);takeBackpack(v)
   if(vestCapacity()!==14||currentPack()!==0)throw Error('raid vest')
   for(const q of extractSites){
    wave=q.wave;p.beacon=true;p.x=q.x;p.y=q.y;p.extract=null
    extractTick(.01);const e=p.extract;e.t=q.time-1
    p.y+=q.r+1
    for(let j=0;j<50;j++)extractTick(.01)
    if(Math.abs(e.t-(q.time-2.5))>.01||!e.lift||e.site)throw Error('decay')
    const lift=e.lift
    p.y=q.y;extractTick(.01)
    if(e.site!==q||Math.abs(e.lift-lift)>.01||e.t<q.time-2.5)throw Error('resume')
    for(let j=0;j<160;j++)extractTick(.01)
    if(e.lift!==0)throw Error('return')
    p.y+=q.r+1
    for(let j=0;j<1600;j++)extractTick(.01)
    if(e.t||e.returning)throw Error('full timeout')
   }
   const q=extractSites[1]
   p.x=q.x;p.y=q.y;p.extract=null;wave=q.wave
   extractTick(.01);p.extract.t=q.time-1
   p.y=q.y-q.r-6;p.zoom=p.manualZoom=1
   for(let j=0;j<62;j++)extractTick(.01)
  })
  await page.evaluate(()=>{
   const original=label,seen=[]
   try{
    label=(txt,...args)=>{seen.push(String(txt));original(txt,...args)}
    say('POPUP TEST');draw(time)
   }finally{label=original}
   if(seen.some(t=>/POPUP TEST|RETURN TO RESUME|LEFT ZONE|INBOUND|WAVED OFF/.test(t)))throw Error('HUD popup')
  })
  await shot('flyoff-'+map)
  await page.evaluate(()=>{
   lab.speed=1
  })
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
