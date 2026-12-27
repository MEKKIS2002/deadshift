// Run in a fresh Chrome profile with Playwright installed.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  const ready=()=>page.waitForFunction(()=>typeof lab!=='undefined'&&typeof stashPage==='function')
  await ready()
  await page.evaluate(()=>{enterBase();deploy('city')})
  await page.waitForFunction(()=>mapName==='city'&&wave===1&&time>.2,null,{timeout:60000})
  await page.evaluate(()=>{
   installWeapon(2,5,10)
   p.kit.helmet=nightVisionHelmet()
   p.bag=[1,1,0,0]
   for(const [i,name] of ['Toolbox','Server rack','Medical cabinet'].entries()){
    findComponent({name},0)
    const q=floorGuns.at(-1),[x,y]=aimScreen()
    if(p.components?.[i]||q.type!=='component'||q.index!==i)throw Error('Expected ground loot')
    mouse.x=x+(q.x-p.x)/view();mouse.y=y+(q.y-p.y)/view()
    interact(true)
    if(floorGuns.includes(q))throw Error('Pickup failed')
    takeComponent(q)
    if(p.components?.[i]!==1)throw Error('No material from '+name)
   }
   inventory()
  })
  assert.equal(await page.locator('.baggrid .slot.material').count(),3)
  const mat=page.locator('.baggrid .slot.material').first()
  const name=await mat.getAttribute('title')
  await mat.dragTo(page.locator('[data-place="16"]'))
  assert.equal(await page.locator('[data-place="16"]').getAttribute('title'),name)
  await page.evaluate(async()=>{
   const icons=[...layer.querySelectorAll('.locker .slot img')]
   await Promise.all(icons.map(img=>img.decode()))
   for(const img of icons){
    const a=img.getBoundingClientRect(),b=img.parentElement.getBoundingClientRect()
    if(Math.abs(a.left+a.right-b.left-b.right)>2||Math.abs(a.top+a.bottom-b.top-b.bottom)>2)throw Error('Off-center icon')
    if(getComputedStyle(img.parentElement).clipPath!=='none')throw Error('Clipped slot')
   }
  })
  if(process.env.SHOTS){
   await page.evaluate(()=>{
    window.testKit=[p.bag,p.components,p.kit]
    p.bag=items.map((_,j)=>Number([0,1,6].includes(j)));p.components=components.map(()=>1)
    p.kit={...p.kit,vest:armorPiece('vest',2),boots:armorPiece('boots',1),gloves:armorPiece('gloves',2)}
    inventory()
   })
   await page.waitForTimeout(350)
   await page.screenshot({path:path.join(process.env.SHOTS,'raid-grid.png')})
   await page.evaluate(()=>{[p.bag,p.components,p.kit]=window.testKit})
  }
  await page.evaluate(()=>{play();extracted(extractSites[0]);enterBase()})
  await page.reload();await ready()
  await page.evaluate(()=>{enterBase();facilityPage(0)})
  const click=name=>page.locator('.stkShelf').getByRole('button',{name,exact:true}).first().click()
  const transfer=()=>page.locator('.stkInfo .go').click()
  await click('Armor');await transfer()
  await click('Supplies');await transfer()
  await click('Materials');await transfer()
  await click('Circuit board');await transfer()
  await click('Medical gauze');await transfer()
  await page.evaluate(()=>{
   const s=stores(),check=(ok,label)=>{if(!ok)throw Error(label)}
   check(s.stock[0]===2&&profile.kit.gear.helmet.nv,'Missing reserve or night vision')
   check(s.materials.every(n=>n===0)&&s.patch&&profile.kit.bag[3]===1,'Missing crafted supplies')
   check(s.supplies[0]===0&&s.supplies[1]===1,'Wrong quantities')
   profile.kit.bag[0]=3 // Old saves could exceed the total pouch capacity.
   resetRunState();applyProfile()
   check(p.kit.helmet.nv&&p.patch&&s.supplies[3]===1,'Failed redeployment or overflow')
   runLost();enterBase()
   check(!profile.kit.armor.helmet&&s.stock[0]===2&&!s.armor.helmet,'Death handling')
   s.stock=[1,2,3,4];p.main=5;p.bought={};p.kit.helmet=nightVisionHelmet();s.armor.helmet=1
   recoverRaidGear({kept:[]})
   check(profile.kit.main===5&&s.gear['helmet:1'].nv&&s.armor.helmet===1,'Full locker')
   storeGun(0);swapArmor('helmet')
   check(profile.kit.main===1&&s.stock[0]===5&&s.gear['helmet:1'].nv&&profile.kit.armor.helmet===1,'Swap')
  })
  assert.deepEqual(errors,[])
  console.log('Stash extraction, persistence, crafting, equipment and death checks passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
