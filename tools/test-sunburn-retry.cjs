const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}}),errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
 let missed=0
 await page.route('**/sunburn/yard.js*',route=>missed++?route.continue():route.abort())
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined')
 await page.evaluate(()=>{profile.extractions=3;enterBase();truckPage()})
 await page.locator('.mapRow').nth(2).click()
 await page.locator('.dBuy .go').click()
 await page.waitForFunction(()=>mode==='play'&&mapName==='sunburn')
 assert.equal(missed,2)
 const rates=await page.evaluate(()=>[sunExits,cityExits,westExits].map(sites=>sites.map(site=>{
  const pct=Math.round(site.mult*100)-100
  const label=(pct<0?'−':pct>0?'+':'')+Math.abs(pct)+'%'
  if(!site.note.includes(label))throw Error(site.name+' payout label')
  p.valuables=[{name:tradeGoods[0].name}]
  const result={mult:site.mult,kept:[]}
  storeValuables(result)
  if(result.recovered[0].value!==Math.round(tradeGoods[0].price*(100+pct)/100))throw Error(site.name)
  return pct
 })))
 assert.deepEqual(rates,[[-50,-25],[-40,-25,15],[-20,0,25]])
 const payout=await page.evaluate(()=>{
  const q={kind:2,until:time+60}
  p.dispatch={sites:[q]}
  useIncident(q)
  p.valuables=[{name:tradeGoods[0].name}]
  const r={mult:p.emergency.mult,kept:[]}
  storeValuables(r)
  return [r.mult,r.recovered[0].value===Math.round(tradeGoods[0].price*.75)]
 })
 assert.deepEqual(payout,[.75,true])
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
