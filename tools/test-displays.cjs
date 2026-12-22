// Verify the physical shelves using an isolated save and actual sprite pixels.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  const ready=async()=>{
   await page.waitForFunction(()=>typeof lab!=='undefined'&&typeof enterBase==='function')
   await page.evaluate(()=>enterBase())
   await page.waitForFunction(()=>displayLayer&&!displayDirty)
  }
  await ready()
  const rackPixels=()=>page.evaluate(()=>[...displayLayer.getContext('2d').getImageData(36,261,54,24).data])
  const sample=()=>page.evaluate(()=>{
   const g=displayLayer.getContext('2d')
   return [[286,451,54,24],[287,784,57,21],[286,837,40,21],[287,863,29,23],[282,480,220,27],[524,455,96,34],[1039,954,32,67],[685,973,90,44]].map(([x,y,w,h])=>{
    const a=g.getImageData(x-250,y-190,w,h).data
    return a.reduce((v,n)=>Math.imul(v^n,16777619),2166136261)
   })
  })
  const empty=await sample()
  await page.evaluate(()=>{
   const s=stores()
   s.stock=[5];s.supplies[0]=2;s.materials[0]=1;s.armor.helmet=4;s.gear.helmet=nightVisionHelmet()
   s.parts=100;craftBase('grid');craftBase('clinic');craftBase('bunk');play()
  })
  await page.waitForFunction(()=>gunCaseSprites.has(portraitKey(5,[]))&&!displayDirty)
  const stocked=await sample()
  stocked.forEach((v,i)=>assert.notEqual(v,empty[i],'Display unchanged '+i))
  const gun=await rackPixels()
  await page.reload();await ready()
  await page.waitForFunction(()=>gunCaseSprites.has(portraitKey(5,[]))&&!displayDirty)
  const after=await rackPixels()
  // Chromium can round individual SVG edge samples differently on reload.
  assert.equal(await page.evaluate(()=>stores().stock[0]),5)
  assert.ok(gun.filter((value,i)=>value!==after[i]).length<gun.length*.01,'Rack sprite changed')
  assert.deepEqual((await sample()).slice(1),stocked.slice(1))
  await page.evaluate(()=>{
   for(const [x,y,match] of [[302,537,'Storage'],[496,537,'Storage'],[306,753,'Supplies'],[395,753,'Supplies']]){
    p.x=BX+x;p.y=BY+y;baseTick(0)
    if(blocked(p.x,p.y,10)||!basePrompt?.label.startsWith(match))throw Error('Unreachable shelf '+x)
   }
   storeGun(0);moveSupply(0,true);swapArmor('helmet');useComponent(0)
   play()
  })
  await page.waitForFunction(()=>!displayDirty)
  const taken=await sample()
  assert.notEqual(taken[0],stocked[0])
  assert.notEqual(taken[1],stocked[1])
  assert.deepEqual(taken.slice(2,4),empty.slice(2,4))
  assert.deepEqual(taken.slice(4),stocked.slice(4))
  assert.deepEqual(errors,[])
  console.log('Shelf access, upgrade stages, item transfers and reload passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
