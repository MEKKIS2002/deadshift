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
  const shot=async name=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(350)
   await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  await page.evaluate(()=>{
   enterBase()
   stashPage('Materials')
   if(layer.querySelector('.stkGrid .stkItem'))throw Error('Empty storage showed materials')
   stores().materials[5]=1
   facilityPage(1)
   if(layer.querySelectorAll('.matStock button').length!==1)throw Error('Empty shelf entry')
   profile.coins=10000
   const s=stores()
   s.materials=[4,3,2]
   if(stores().materials.length!==12)throw Error('legacy save')
   Object.assign(s,{grid:2,ranks:{6:1},parts:27,stock:[5,2,1],stockFits:[{id:shopFittings[0].id},null,null],materials:[4,3,2,6,3,1,5,2,1,2,1,1]})
   profile.kit.main=5
   quartermaster('main');qmPick(5)
  })
  await page.locator('.dBuy .go').click()
  await shot('armory-shop')
  await page.getByRole('button',{name:'Armory',exact:true}).click()
  await page.locator('[data-key="w3"]').click()
  await shot('armory-sale')
  await page.locator('.stkInfo .sale').click()
  await page.locator('.stkInfo .go').click()
  await page.evaluate(()=>{
   const s=stores()
   if(profile.coins!==10000-gunPrice(5)+Math.floor(gunPrice(5)*.75)||profile.kit.main!==5||!s.stockFits[0]||s.stock.length!==3)throw Error('wrong sale')
   for(let i=0;i<5;i++)buyKitGun(1)
   const coins=profile.coins
   buyKitGun(1)
   if(s.stock.length!==8||coins!==profile.coins)throw Error('full rack')
   play()
  })
  await page.keyboard.press('Tab')
  await page.locator('.stk').waitFor()
  await page.keyboard.press('i')
  assert.equal(await page.evaluate(()=>mode),'play')
  await page.evaluate(()=>stashPage('Materials','m10'))
  await shot('materials')
  await page.evaluate(()=>facilityPage(1))
  await shot('materials-workshop')
  await page.evaluate(()=>facilityPage(2))
  await shot('materials-clinic')
  for(const map of ['city','westbridge']){
   await page.evaluate(map=>{play();enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.15,map,{timeout:60000})
   assert.deepEqual(await page.evaluate(()=>{
    const cutoff=.17*.70*(mapName==='westbridge'?1.25:1)
    if(findComponent({name:'Wardrobe'},cutoff+.00001)!=null)throw Error('Drop rate too high')
    if(findComponent({name:'Wardrobe'},cutoff-.00001)!==3)throw Error('Drop rate too low')
    for(const name of ['Toolbox','Medical case','Server rack'])findComponent({name},0)
    const q=floorGuns.at(-1),[x,y]=aimScreen()
    mouse.x=x+(q.x-p.x)/view();mouse.y=y+(q.y-p.y)/view()
    if(p.components?.some(Boolean)||!promptFor(q).includes('Circuit board'))throw Error('Automatic pickup')
    const pool=new Set([...furnitureLoot.filter(q=>!q.cache&&!q.vaultLoot),...cars.filter(q=>!q.empty&&!q.wreck)].flatMap(materialPool))
    return components.filter((a,i)=>!pool.has(i)).map(a=>a.name)
   }),[])
   await shot('ground-'+map)
   await page.evaluate(()=>{
    const q=floorGuns.at(-1),[x,y]=aimScreen()
    mouse.x=x+(q.x-p.x)/view();mouse.y=y+(q.y-p.y)/view()
    interact(true)
    if(!p.components?.some(Boolean))throw Error('Ground pickup failed')
   })
  }
  assert.deepEqual(errors,[])
  console.log('Armory, inventory and both material pools passed')
 }finally{await browser.close()}
}
test()
