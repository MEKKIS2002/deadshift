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
  await page.evaluate(()=>{
   enterBase()
   for(const y of [539,746]){
    for(let v=Math.min(y,640);v<=Math.max(y,640);v++)for(let x=585;x<=606;x++)if(playerBlocked(BX+x,BY+v))throw Error('Van aisle '+x+','+v)
    for(let x=343;x<=606;x++)if(playerBlocked(BX+x,BY+y))throw Error('Rack approach '+x+','+y)
   }
  })
  await page.keyboard.press('F2')
  await page.getByRole('button',{name:'Safehouse',exact:true}).click()
  async function give(id,value){
   const sel=page.locator('#lab-'+id)
   await sel.selectOption(String(value))
   await sel.locator('..').locator('button').click()
  }
  await give('Weapon',5)
  await give('Armor',await page.evaluate(()=>labCatalog().findIndex(a=>a.nv)))
  await page.locator('#lab-Stack').fill('5')
  await give('Supply',0);await give('Material',2);await give('Crew',1);await give('Parts',5)
  await page.keyboard.press('F2')
  await page.evaluate(()=>{
   if(stores().materials[2]!==5||!stores().owned[5].length||!profile.crew.owned.includes(1))throw Error('Missing grant')
   profile.kit.main=2;stashPage()
  })
  const drag=(key,slot)=>page.locator('[data-key="'+key+'"]').dragTo(page.locator('[data-slot="'+slot+'"]').first())
  await drag('w0','helmet')
  assert.equal(await page.evaluate(()=>profile.kit.main),2)
  await drag('w0','main')
  assert.deepEqual(await page.evaluate(()=>[profile.kit.main,stores().stock[0]]),[5,2])
  await drag('ahelmet','helmet')
  assert.equal(await page.evaluate(()=>profile.kit.gear.helmet.nv),true)
  for(let n=0;n<4;n++)await drag('s0','bag')
  assert.deepEqual(await page.evaluate(()=>[packedCount(),stores().supplies[0]]),[3,2])
  await drag('ps0','reserve');await drag('pmain','reserve')
  assert.deepEqual(await page.evaluate(()=>[profile.kit.main,packedCount(),stores().supplies[0],stores().stock]),[null,2,3,[2,5]])
  assert.deepEqual(errors,[])
  console.log('Van routes, admin grants, swaps, invalid drops and pouch limits passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
