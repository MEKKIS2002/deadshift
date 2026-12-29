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
   await page.waitForTimeout(300)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  await page.evaluate(()=>{
   enterBase()
   const s=stores()
   s.grid=2;s.clinic=1;s.bunk=2
   if(facilityRank(3)!==2||facilityRank(2)!==1||rackSize()!==8)throw Error('Old save')
   s.parts=220;profile.coins=2300000;s.materials.fill(8)
   facilityPage(1)
  })
  await page.getByRole('button',{name:/Upgrades/}).click()
  await page.locator('.buildRooms footer button').click()
  await page.locator('.buildRooms footer button').click()
  await shot('room-upgrades')
  await page.evaluate(()=>{
   const s=stores()
   if(s.parts!==212||profile.coins!==2235000||s.materials[4]!==7||s.materials[6]!==7)throw Error('Resource cost')
   p.components=[]
   if(!contracts[7][5]()||!contracts[8][5]())throw Error('Early objective')
   p.components[7]=2;p.components[6]=3
   if(contracts[7][5]()||contracts[8][5]())throw Error('Component objective')
  })
  await page.evaluate(()=>{
   const s=stores()
   installRoom(1,2)
   const before=JSON.stringify(profile)
   installRoom(1,3)
   if(JSON.stringify(profile)!==before)throw Error('Missing blueprint charged')
   radioPage(1)
  })
  await shot('room-blueprint')
  await page.evaluate(()=>{
   const s=stores()
   for(let i=0;i<blueprintCalls.length;i++){
    s.active=blueprintCalls[i];s.ready=true;radioAction(s.active)
    for(let j=facilityRank(i);j<4;j++)installRoom(i,j)
    if(facilityRank(i)!==4)throw Error('Failed room '+i)
   }
   if(utilityNeeds(2).length!==1||rackSize()!==8)throw Error('Perks')
   upgradePage(0)
  })
  await shot('room-storage')
  await page.reload()
  await page.waitForFunction(()=>typeof upgradePage==='function')
  await page.evaluate(()=>{
   enterBase()
   if(!facilityNames.slice(0,blueprintCalls.length).every((_,i)=>facilityRank(i)===4))throw Error('Persistence')
   p.x=BX+550;p.y=BY+544
  })
  await page.waitForTimeout(650)
  await shot('room-garage')
  await page.evaluate(()=>{p.x=BX+1067;p.y=BY+848})
  await page.waitForTimeout(650)
  await shot('room-clinic')
  for(const [id,map] of [[7,'city'],[8,'westbridge']]){
   await page.evaluate(({id,map})=>{enterBase();radioAction(id);deploy(map)},{id,map})
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.15,map,{timeout:60000})
   await page.evaluate(id=>{
    const s=stores(),parts=s.parts
    if(p.max!==120||p.contract!==id)throw Error('Deployment perks')
    p.scrap=0;p.components=[]
    p.components[id===7?7:6]=id===7?2:3
    extracted(extractSites[0]);enterBase()
    if(!s.ready||s.parts!==parts+4)throw Error('Extraction bonus')
    const coins=profile.coins
    radioAction(id)
    if(profile.coins!==coins+contracts[id][3]||!s.done[id])throw Error('Unexpected mission payout')
   },id)
  }
  assert.deepEqual(errors,[])
  console.log('Upgrades, legacy ranks, blueprint gating, costs and reload passed')
 }finally{await browser.close()}
}
test()
