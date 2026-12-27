const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const load=async()=>{
   await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(()=>enterBase())
  }
  await load()
  await page.evaluate(()=>{
   marketBook().stock[6]=1
   for(const site of [...cityExits,...westExits]){
    p.valuables=[treasure(6)]
    storeValuables({mult:site.mult,kept:[]})
   }
   saveProfile()
  })
  await load()
  await page.evaluate(()=>{
   openMarket(6)
   if(layer.querySelectorAll('.mxLots .mxRed').length!==2)throw Error('Missing discounted groups')
  })
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/extraction-market.png'})
  console.log(await page.evaluate(()=>{
   const at=Date.UTC(2026,11,23),id=6,base=tradeGoods[id].price*(1+marketMove(id,at)/100)*skill.appraise()
   const rates=[120,115,100,80,80,50,50]
   const batch=marketOrder({6:7},at).total
   let total=0
   for(const [j,rate] of rates.entries()){
    const q=marketQuote(id,1,at)
    if(q.rate!==rate||q.now!==Math.round(base*(1-.04*j)*rate/100))throw Error('Wrong bid '+rate)
    if(!fillOrder({6:1},q.now,at))throw Error('Sale failed')
    total+=q.now
   }
   if(total!==batch||marketLots(id).length||marketBook().stock[id])throw Error('Mixed batch mismatch')
   openMarket(id)
   if(layer.querySelector('.mxLots'))throw Error('Empty holdings')
   for(const mult of [1,1.2]){
    p.valuables=[treasure(id)]
    storeValuables({mult,kept:[]})
    openMarket(id)
    if(layer.querySelector('.mxLots .mxRed')||mult===1&&layer.querySelector('.mxLots'))throw Error('Unexpected discount')
   }
   return {rates,total,batch}
  }))
 }finally{await browser.close()}
})()
