const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:810}})
  const errors=[]
  page.on('pageerror',e=>{if(errors.length<3)console.error(e);errors.push(e.message)})
  for(const map of ['city','westbridge']){
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mode==='play'&&time>.18&&mapName===map,map,{timeout:60000})
   await page.evaluate(()=>{
    muted=true;lab.used=true;wave=200;kills=1137;time=526
    const r=runScore()
    r.rows=Array.from({length:3},()=>r.rows).flat()
    r.recovered=tradeGoods.map(g=>({id:g.id,value:g.price}))
    r.kept=tradeGoods.map(g=>g.name)
    showResults({...r,site:extractSites[0],mult:.5})
   })
   for(const [width,height] of [[1280,720],[1024,580],[1710,968]]){
    await page.setViewportSize({width,height})
    assert.ok(await page.evaluate(()=>{
     const hit=document.querySelector('#toBase'),b=hit.getBoundingClientRect()
     return b.bottom<=innerHeight&&b.right<=innerWidth&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===hit&&document.querySelector('.haul>div').scrollWidth>document.querySelector('.haul>div').clientWidth
    }),map+' '+width)
   }
   if(map==='westbridge'){
    await page.waitForTimeout(8100)
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'summary.png')})
    await page.locator('#toBase').click({timeout:2000})
   }else await page.keyboard.press('Escape')
   assert.ok(await page.evaluate(()=>inBase()))
   assert.deepEqual(errors,[])
   console.log(map,'passed')
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
