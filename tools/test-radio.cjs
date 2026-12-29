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
  await page.evaluate(()=>{enterBase();facilityPage(1)})
  await page.getByRole('button',{name:'Blueprints',exact:true}).click()
  await shot('workshop-empty')
  await page.evaluate(()=>{
   if(!document.querySelector('.bpEmpty')||document.querySelector('.bpRow'))throw Error('Unearned recipes')
   printPart(0)
   radioPage()
   if(document.querySelector('.sysbar').innerText.includes('BLUEPRINTS'))throw Error('Old library')
   const s=stores(),c=radioCycle(),ids=fieldCalls(s,c)
   if(ids.length>4||!ids.includes(9)||ids.includes(10)||ids.join()===fieldCalls(s,{...c,day:c.day+1}).join())throw Error('Contract rotation')
   if(document.querySelector('.sysbar').innerText.includes('STORY'))throw Error('Old tab')
   for(let j=0;j<4;j++){
    const state={done:Object.fromEntries(storyIds.slice(0,j).map(i=>[i,1]))}
    if(fieldCalls(state,c).filter(i=>storyIds.includes(i)).join()!==String(9+j))throw Error('Convoy order')
   }
   kills=349;if(!contracts[19][5]())throw Error('Early weekly')
   kills=350;if(contracts[19][5]())throw Error('Weekly count')
  })
  for(const name of ['Daily','Weekly','Contracts']){
   await page.getByRole('button',{name,exact:true}).click()
   await shot('radio-'+name.toLowerCase())
  }
  await page.evaluate(()=>{
   const s=stores()
   radioAction(10)
   if(s.active!=null)throw Error('Convoy lock')
   radioAction(9)
   deploy('city')
  })
  await page.waitForFunction(()=>mapName==='city'&&wave===1&&time>.1,null,{timeout:60000})
  await page.evaluate(()=>{
   const s=stores()
   if(p.contract!==9||!contracts[9][5]())throw Error('Convoy objective')
   p.components=[];p.components[6]=2
   extracted(extractSites[0]);enterBase()
   if(!s.ready)throw Error('Missing payout')
   radioPage()
  })
  await page.locator('.payout button').click()
  await page.evaluate(()=>{
   const s=stores()
   if(!s.patterns[0]||s.done[9]!==1||radioLocked(s,10,radioCycle()))throw Error('Convoy reward')
   s.materials[3]=1;s.materials[4]=1
   const wire=s.materials[6],parts=s.parts
   printPart(0);printPart(0)
   if(s.materials[6]!==wire+3||s.parts!==parts-2)throw Error('Craft transaction')
  })
  await shot('workshop-crafted')
  await page.evaluate(()=>{
   if(document.querySelectorAll('.bpList button').length!==1||!document.querySelector('.bpSheet button:disabled'))throw Error('Recipe gating')
   const s=stores()
   for(const i of [10,11,12,13])payRadio(s,i,radioCycle().day)
   s.materials[1]=3;s.materials[5]=2;s.materials[6]=4;s.parts=12
   openBlueprint(3)
  })
  await shot('workshop-blueprints')
  await page.locator('.bpSheet button').click()
  assert.equal(await page.locator('.bpSheet [role=status]').textContent().then(t=>t.includes('Control chip')),true)
  await page.evaluate(()=>{
   const s=stores();delete s.paid?.[13]
   if(new Set(radioPlans.map((_,j)=>blueprintIcon(j))).size!==10)throw Error('Duplicate blueprint art')
   const saved=s.patterns
   s.patterns=radioPlans.map(()=>true)
   for(let j=0;j<10;j++){
    openBlueprint(j)
    const button=document.querySelector('.bpSheet button'),rect=button.getBoundingClientRect()
    if(rect.bottom>innerHeight||rect.right>innerWidth)throw Error('Clipped recipe '+j)
   }
   s.patterns=saved
  })
  await page.evaluate(()=>{
   const s=stores(),c=radioCycle(),id=c.daily[0]
   radioAction(id)
   if(s.active!=null)throw Error('Daily required acceptance')
   const r={kept:[]}
   const previous=mapName
   mapName=contracts[id][1];kills=25;p.components=components.map(()=>4)
   recordDailies(s,r,c)
   if(radioPaid(s,id,c)||!dailyReady(s,id))throw Error('Daily not pending')
   mapName=previous
   radioAction(id)
   if(!radioPaid(s,id,c)||dailyReady(s,id))throw Error('Manual daily')
   mapName=contracts[id][1]
   const coins=profile.coins
   recordDailies(s,r,c)
   if(profile.coins!==coins||radioPaid(s,id,{...c,day:c.day+1}))throw Error('Daily replay')
   mapName=previous
   radioAction(c.weekly);saveProfile()
  })
  for(const map of ['city','city','westbridge']){
   await page.reload()
   await page.waitForFunction(()=>typeof radioPage==='function')
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.1,map,{timeout:60000})
   await page.evaluate(map=>{
    const s=stores()
    kills=350;wave=10;p.components=[15]
    if(p.relay){
     const r=p.relay
     if(contracts[21][5]()===null)throw Error('Wave skip')
     p.x=r.x;p.y=r.y+15
     for(let i=0;i<3500&&!r.done;i++)relayTick(.05)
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
  console.log('Convoy, blueprint crafting, daily rotation and weekly deployments passed')
 }finally{await browser.close()}
}
test()
