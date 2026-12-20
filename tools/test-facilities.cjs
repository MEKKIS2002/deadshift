// Isolated profiles. Drive real deployments, simulate the late-raid milestones.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const id of ['city','westbridge']){
   const page=await browser.newPage({viewport:{width:1280,height:720}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined'&&typeof radioPage==='function')
   await page.evaluate(id=>{
    enterBase()
    const s=outpost()
    s.parts=40;stores().materials[10]=1
    craftBase('grid');craftBase('clinic');craftBase('bunk');craftBase('patch')
    profile.kit.main=guns.findIndex((_,i)=>i>0&&!sidearm(i))
    profile.kit.armor={vest:2}
    swapArmor('vest')
    storeGun('main')
    if(profile.kit.main!=null||s.stock.length!==1)throw Error('Gun not stored')
    installFitting(0,0)
    radioPage(id==='city'?3:0)
   },id)
   await page.locator('.payout button').click()
   await page.evaluate(id=>deploy(id),id)
   await page.waitForFunction(id=>mapName===id&&wave===1&&time>.3,id,{timeout:60000})
   await page.evaluate(id=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)}
    const s=outpost()
    check(p.max===105&&p.speed>188&&fixedFitting(0)?.id==='pulse'&&p.patch,'Upgrades')
    p.h=20;facilityTick();check(p.h===55&&!p.patch,'Dressing')
    if(id==='city'){
     check(p.contract===3&&contracts[3][5]()===null,'Missing contract')
     fireRound(0,1,1);check(contracts[3][5]()!==null,'Shot ignored')
     wave=15;rest=0;check(contracts[5][5]()!==null,'Wave awarded early')
     rest=10;check(contracts[5][5]()===null,'Wave completion')
     p.contract=4
     for(let j=0;j<3;j++){
      const m=spawnOne(false,false,0,{x:p.x+5,y:p.y,street:true})
      m.rise=0;dressOfficer(m,true,false);hurt(m,1e5);facilityTick()
     }
     check(p.tags===3,'Officer tags')
     p.contract=s.active=2;bank.vaultOpen=true
     vaultLoot({x:p.x,y:p.y,target:{name:'Cash pallet'}})
     check(contracts[2][5]()!==null,'Uncollected vault cash')
     grab(drops.find(q=>q.vaultCash));check(contracts[2][5]()===null,'Vault cash')
    }else{
     check(p.contract===0&&!bank.power,'Dead Air outage')
     setBankPower(true);wave=10;westBeacon()
     check(contracts[0][5]()===null,'Tower')
     westTakeCharge({target:westCharge});westBreach(westHatch);westCountdown(4)
     check(contracts[1][5]()!==null,'Fuse awarded early')
     westCountdown(1);check(contracts[1][5]()===null,'Breach')
    }
    extracted(extractSites[0])
    check(s.ready&&s.stock.length===1,'Extraction')
    enterBase()
    const i=s.active,coins=profile.coins,xp=profile.exp
    radioAction(i);radioAction(i)
    check(profile.coins===coins+contracts[i][3]&&profile.exp===xp+contracts[i][4]&&s.active===null,'Payout')
    check(s.armor.vest===2&&!profile.kit.armor.vest,'Reserved armor')
    radioAction(6)
    profile.activeRun=true;runLost()
    check(!s.ready&&s.active===6&&s.stock.length===1&&s.armor.vest===2,'Failure lost stored items')
    check(dispatchCall('city').includes('ACTIVE'),'Either map contract')
    s.active=1
    check(dispatchCall('city').includes('PAUSED')&&!dispatchCall('westbridge').includes('PAUSED'),'Wrong map')
    const saved=JSON.parse(localStorage[PROFILE_KEY]).outpost
    check(saved.done[i]===1&&saved.stock.length===1,'Persistence')
   },id)
   assert.deepEqual(errors,[])
   console.log(id,'facilities passed')
   await page.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
