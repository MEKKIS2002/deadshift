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
  const check=(b,m)=>{if(!b)throw Error(m)}
  const legacy=restoreProfile({coins:123})
  check(legacy.coins===123000&&restoreProfile(legacy).coins===123000,'one-time migration')
  check(crewPrices[0][0]===1200000&&fieldCatalog[1][1]===145000&&kitPrices.main[0]===110000,'shop')
  check(armorRefund(2)===6000&&rescueCoins===40000&&contracts[21][3]===300000,'earnings')
  check(cokeBrick().price===34000&&treasure(20).price===680000,'valuables')
  const at=Date.UTC(2026,10,23),id=7
  let shocks=0
  for(let i=0;i<10000;i++){
   const move=Math.abs(marketMove(id,at+i*marketPeriod))
   if(move===40)shocks++
   else check(move<=20,'range')
  }
  check(shocks>0&&shocks<100,'shock rate '+shocks)
  const book=marketBook()
  book.stock[id]=20
  const original=marketQuote(id,8,at),batch=original.total
  check(fillOrder({[id]:8},batch,at),'sell')
  check(marketChange(id,at-marketPeriod)===marketMove(id,at-marketPeriod),'no retroactive sales')
  check(marketChange(id,at)===Math.round(100*original.next/tradeGoods[id].price)-100,'combined change')
  check(marketQuote(id,1,at).now===original.next,'next bid')
  check(marketPressure(id,at+marketRecovery/2)===4&&marketPressure(id,at+marketRecovery)===0,'decay')
  check(!fillOrder({[id]:50},batch,at),'oversell')
  book.fills=[]
  let single=0
  for(let i=0;i<8;i++){
   const unit=marketQuote(id,1,at).total
   check(fillOrder({[id]:1},unit,at),'unit')
   single+=unit
  }
  check(single===batch,'split sale')
  check(new Set(tradeGoods.map(marketArt)).size===tradeGoods.length,'icons')
  book.fills=[];book.stock={};profile.coins=2500000;saveProfile()
  quartermaster()
 })
 await shot('quartermaster-shop')
 await page.locator('.dBuy .go').click()
 await page.evaluate(()=>{if(profile.coins!==2500000-gunPrice(qmSel)||stores().stock.at(-1)!==qmSel)throw Error('buy')})
 await page.locator('.qmRail .qmMover').first().click()
 await page.getByRole('button',{name:'Shop',exact:true}).click()
 await page.locator('.qmRail button').first().click()
 await shot('quartermaster-crew')
 await page.getByRole('button',{name:'Market',exact:true}).click()
 await page.evaluate(()=>{
  const book=marketBook()
  for(const [id,n] of [[7,10],[10,7],[12,6],[13,11],[8,4],[18,1],[15,3],[14,5],[17,2],[20,1],[19,1]])book.stock[id]=n
  openMarket()
 })
 await page.locator('[data-view="7"]').click()
 await page.locator('[data-action=bulk]').click()
 await shot('market-order')
 await page.locator('[data-action=sell]').click()
 await shot('market-sold')
 await page.evaluate(()=>{
  const expected=tradeGoods.map(g=>marketChange(g.id,Date.now())).filter(n=>n>0).sort((a,b)=>b-a).slice(0,3)
  const shown=[...layer.querySelectorAll('.qmMover b')].map(b=>parseInt(b.textContent))
  if(expected.join()!==shown.join())throw Error('top movers')
 })
 assert(!/supply|discount|recovers/i.test(await page.locator('.exchange').innerText()))
 await page.evaluate(()=>{
  if(Object.values(marketBook().stock).some(Boolean)||!profile.coins)throw Error('bulk')
  for(const g of tradeGoods)marketBook().stock[g.id]=1
  openMarket()
 })
 await page.locator('[data-sort=price]').click()
 await page.locator('.mxList .mxName').first().click()
 await shot('market-rare')
 await page.evaluate(()=>{marketBook().stock={};marketBook().fills=[];saveProfile()})
 for(const map of ['city','westbridge']){
  await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>typeof mapName!=='undefined'&&mapName===map&&time>.15&&wave===1,map,{timeout:60000})
  await page.evaluate(()=>{
   lab.f0=lab.f4=lab.f5=true;lab.speed=0
   const old=runScore().coins
   p.valuables=tradeGoods.slice(6,21).map(g=>treasure(g.id))
   if(runScore().coins!==old)throw Error('instant sale')
   inventory()
  })
  await shot('market-loot-'+map)
  await page.evaluate(()=>{
   const item=()=>[...layer.querySelectorAll('.baggrid .slot')].find(el=>el.textContent.includes('Field watch'))
   const badge=item().querySelector('em')
   if(/\d/.test(badge.textContent)||!(badge.querySelector('svg')||badge.textContent.includes('◈')))throw Error('raid price')
   inventory(true)
   item().click()
   if(!/^Sell at base price[ ◈]*$/.test(layer.querySelector('#sell').textContent))throw Error('trade price')
   const balance=profile.coins
   layer.querySelector('#sell').click()
   if(p.coins!==18000||p.valuables.length!==14||marketBook().fills.length)throw Error('yacht sale')
   play();lab.speed=1
   const n=marketBook().stock[20]||0
   extracted(extractSites[0])
   if(profile.coins!==balance+18000||marketBook().stock[6])throw Error('yacht payout')
   if(marketBook().stock[20]!==n+1||JSON.parse(localStorage[PROFILE_KEY]).exchange.stock[20]!==n+1)throw Error('storage')
   enterBase()
  })
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
