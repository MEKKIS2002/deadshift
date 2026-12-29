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
  const snap=async name=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
  const expected=await page.evaluate(()=>{
   enterBase()
   const s=stores(),c=radioCycle()
   profile.coins=0;s.parts=0;s.materials.fill(0);s.ranks={5:4,6:2}
   enterBase();enterBase()
   if(profile.coins!==coinsFromLegacy(260)||s.parts!==28||![6,1,5,10].every(j=>s.materials[j]===1)||facilityRank(6)!==2||upgradePlan(5,s))throw Error('Radio migration')
   profile.coins=12000;profile.exp=64
   s.active=c.weekly;s.accepted=c.week;s.ready=true
   s.dailyPending=Object.fromEntries(c.daily.map(i=>[i,[c.day]]))
   s.dailyPending[c.daily[0]].unshift(c.day-1)
   p.x=BX+444;p.y=BY+634;baseTick(.016);baseUse()
   return [c.weekly,...c.daily,c.daily[0]].reduce(([coins,xp],i)=>[coins+contracts[i][3],xp+contracts[i][4]],[12000,64])
  })
  await page.waitForTimeout(300);await snap('maps')
  await page.getByRole('button',{name:/Weekly/i}).click()
  await page.waitForTimeout(300);await snap('weekly')
  await page.locator('.payout button').click()
  await page.waitForTimeout(275);await snap('coins')
  await page.waitForTimeout(750);await snap('daily')
  await page.locator('.quickClaim').first().click()
  await page.locator('.collectAll').click()
  await page.waitForTimeout(1100);await snap('claimed')
  assert.deepEqual(await page.evaluate(()=>{
   claimRadio(null)
   if(radioRewards(stores()).length||document.querySelector('.radioCoin'))throw Error('Incomplete claim')
   return [profile.coins,profile.exp]
  }),expected)
  await page.reload()
  await page.waitForFunction(()=>typeof lab!=='undefined')
  assert.deepEqual(await page.evaluate(()=>[profile.coins,profile.exp]),expected)
  await page.evaluate(()=>{enterBase();deploy('city')})
  await page.waitForFunction(()=>wave===1&&time>.1,null,{timeout:60000})
  assert.equal(await page.evaluate(()=>{p.coins=110000;p.yachtCoins=100000;return runScore().coins}),103000)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test()
