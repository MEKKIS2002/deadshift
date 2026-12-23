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
  const shot=async name=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(600)
   await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  for(const map of ['city','westbridge']){
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(()=>enterBase())
   if(map==='city')await shot('minimal-safehouse')
   await page.evaluate(map=>deploy(map),map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.2,map,{timeout:60000})
   await page.mouse.move(840,370)
   await page.evaluate(map=>{
    p.h=64;p.stamina=18;p.lastExertion=time
    p.ammo[p.gun]=map==='city'?2:0
    p.bag=items.map((_,i)=>Number(map==='city'||i<4));p.item=0
    rest=waveBreakSeconds()
    if(map==='westbridge')westFuse=5
    say('Supply stations restocked')
   },map)
   await shot('minimal-'+map)
   assert.equal(await page.evaluate(()=>{rest=waveBreakSeconds();return earlyStartBonus()}),25)
   await page.keyboard.press('n')
   await page.waitForFunction(()=>wave===2)
   assert.deepEqual(errors,[])
   console.log(map,'HUD and early start passed')
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
