const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(map){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  const shot=async name=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(300)
   await page.screenshot({path:'../outputs/'+name+'.png'})
  }
  await page.evaluate(()=>{
   enterBase()
   Object.assign(stores(),{parts:30,materials:[2,3,6,0,0,0,0,1,1,1],grid:1,clinic:2})
   facilityPage(2)
  })
  const craft=j=>page.locator('.care button[onclick^="prepareCare('+j+',"]').click()
  for(let j=0;j<4;j++)await craft(j)
  await shot('field-medicine')
  await page.getByText('Raid treatments',{exact:true}).click()
  await craft(0);await craft(1)
  await shot('raid-treatments')
  await craft(2);await craft(3)
  assert.deepEqual(await page.evaluate(()=>{
   prepareCare(0,true)
   const s=stores()
   return [s.parts,s.materials[2],s.supplies.slice(firstMedicine,firstMedicine+4)]
  }),[16,3,[1,1,1,1]])
  await page.getByText('Pack supplies →',{exact:true}).click()
  for(const j of [10,11,9])await page.locator('[data-key="s'+j+'"]').dragTo(page.locator('.stkBag'))
  assert.deepEqual(await page.evaluate(()=>profile.kit.bag.slice(firstMedicine,firstMedicine+4)),[0,1,1,1])
  await shot('medical-pouch')
  await page.evaluate(id=>deploy(id),map)
  await page.waitForFunction(id=>mapName===id&&wave===1&&time>.2,map,{timeout:60000})
  assert.deepEqual(await page.evaluate(()=>[p.max,p.heal,p.medic,p.patch,raidCare.some(a=>stores()[a[4]])]),[130,4,1.5,true,false])
  await page.keyboard.press('g');assert.equal(await page.evaluate(()=>!!p.aimItem),false)
  assert.equal(await page.evaluate(()=>p.bag[9]),1)
  assert.deepEqual(await page.evaluate(()=>{
   p.h=40;facilityTick()
   const results=[p.h,p.patch]
   function use(j){p.itemCD=0;useItem(j)}
   use(11);results.push(p.bag[11])
   use(9);gelTick(2);results.push(p.h)
   use(10);results.push(p.h,p.energy)
   gelTick(8);results.push(p.h)
   p.h=25;use(11);results.push(p.h)
   p.bag[8]=1;use(8);results.push(p.h,carried())
   return results
  }),[75,false,1,85,100,8,130,90,115,0])
  await page.evaluate(id=>{enterBase();deploy(id)},map)
  await page.waitForFunction(id=>mapName===id&&wave===1&&time>.2,map,{timeout:60000})
  assert.deepEqual(await page.evaluate(()=>[p.max,p.heal,p.medic,p.patch]),[110,0,1,false])
  assert.deepEqual(errors,[])
  console.log('Medicine crafting, packing, healing, stacking and next-raid expiry passed')
 }finally{await browser.close()}
}
test('city').then(()=>test('westbridge')).catch(e=>{console.error(e);process.exitCode=1})
