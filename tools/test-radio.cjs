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
  await page.evaluate(()=>{enterBase();radioPage()})
  await shot('radio-story')
  for(const name of ['Daily','Weekly','Contracts']){
   await page.getByRole('button',{name,exact:true}).click()
   await shot('radio-'+name.toLowerCase())
  }
  await page.evaluate(()=>{
   const s=stores()
   radioAction(10)
   if(s.active!=null)throw Error('Story lock')
   radioAction(9)
   deploy('city')
  })
  await page.waitForFunction(()=>mapName==='city'&&wave===1&&time>.1,null,{timeout:60000})
  await page.evaluate(()=>{
   const s=stores()
   if(p.contract!==9||!contracts[9][5]())throw Error('Story objective')
   p.components=[];p.components[6]=2
   extracted(extractSites[0]);enterBase()
   if(!s.ready)throw Error('Missing payout')
   radioPage()
  })
  await page.locator('.payout button').click()
  await page.evaluate(()=>{
   const s=stores()
   if(!s.patterns[0]||s.done[9]!==1||radioLocked(s,10,radioCycle()))throw Error('Story reward')
   s.materials[3]=1;s.materials[4]=1
   const wire=s.materials[6],parts=s.parts
   printPart(0);printPart(0)
   if(s.materials[6]!==wire+3||s.parts!==parts-2)throw Error('Craft transaction')
  })
  await shot('radio-plans')
  await page.evaluate(()=>{
   const s=stores(),c=radioCycle(),id=c.daily[0]
   radioAction(id)
   s.ready=true;s.accepted=c.day-1
   syncRadio(s,c)
   if(!s.ready||s.active!==id)throw Error('Expired payout')
   radioAction(id)
   if(s.paid[id]!==c.day-1||radioPaid(s,id,c))throw Error('Wrong day')
   radioAction(id);s.ready=true;radioAction(id);radioAction(id)
   if(s.active!=null||!radioPaid(s,id,c))throw Error('Daily replay')
   radioAction(c.daily[1]);syncRadio(s,{...c,day:c.day+1})
   if(s.active!=null)throw Error('Expired daily')
   radioAction(c.weekly);saveProfile()
  })
  for(const map of ['city','city','westbridge']){
   await page.reload()
   await page.waitForFunction(()=>typeof radioPage==='function')
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.1,map,{timeout:60000})
   await page.evaluate(map=>{
    const s=stores()
    kills=45;wave=10;p.components=[5]
    if(p.relay){
     const r=p.relay
     if(contracts[21][5]()===null)throw Error('Wave skip')
     p.x=r.x;p.y=r.y+15
     for(let i=0;i<1600&&!r.done;i++)relayTick(.05)
     if(!r.done)throw Error('Repair timer')
    }
    extracted(extractSites[0]);enterBase()
    if(s.ready!==(map==='westbridge'))throw Error('Weekly routes')
    radioPage()
   },map)
   if(map==='city')await shot('radio-progress')
  }
  await page.locator('.payout button').click()
  assert.equal(await page.evaluate(()=>radioPaid(stores(),radioCycle().weekly,radioCycle())),true)
  assert.deepEqual(errors,[])
  console.log('Story, blueprint crafting, daily rotation and weekly deployments passed')
 }finally{await browser.close()}
}
test()
