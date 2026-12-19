// Run with Playwright and Chrome installed: node tools/test-westbridge.cjs
// Chromium's temporary profile never touches a player's stash.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const path = require('node:path')

async function test(){
 const browser = await chromium.launch({channel:'chrome'})
 try{
  const page = await browser.newPage({viewport:{width:1280,height:720}})
  const errors = []
  page.on('pageerror',error=>errors.push(error.message))
  const waitRaid = id=>page.waitForFunction(id=>typeof wave!=='undefined'&&wave===1&&mapName===id&&time>.3,id,{timeout:60000})
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined'&&typeof deploy==='function')
  await page.evaluate(()=>{enterBase();truckPage()})
  await page.locator('.mapRow').filter({hasText:'Westbridge'}).click()
  await page.locator('.dBuy button').click()
  await waitRaid('westbridge')
  await page.evaluate(()=>{
   function check(condition,label){if(!condition)throw Error(label)}
   check(inRun()&&profile.activeRun,'Raid did not consume the loadout')
   check(stationRoutes().routes.every(r=>r.path.length),'Unreachable station')
   check(doors.filter(g=>!g.window).every(g=>!blocked(g.x,g.y,10)),'Blocked door')
   check(stations.filter(q=>q.type==='crate').every(q=>!blocked(q.x,q.y,10)),'Crate outside playable area')
   check(blocks.every(b=>lights.some(l=>inside(l.x,l.y)===b)),'Room without lights')
   const oldVault=p.vault,loc={x:p.x,y:p.y}
   p.vault=2
   for(const {x,y,len,vertical,side} of westFences){
    const a=westX+x+(vertical?0:len/2),b=westY+y+(vertical?len/2:0)
    const dx=vertical?side:0,dy=vertical?0:side
    p.x=a-21*dx;p.y=b-21*dy
    check(playerBlocked(a,b)&&!vaultSpot(Math.atan2(dy,dx)),'Fence traversal')
    check(clearSight({x:a+42*dx,y:b+42*dy}),'Opaque fence')
   }
   Object.assign(p,loc);p.vault=oldVault
   const bag=westBags[0],origin={x:p.x,y:p.y}
   const cursor={x:mouse.x,y:mouse.y}
   Object.assign(p,{x:westX+5880,y:westY+3440})
   mouse.x=480;mouse.y=520
   const canSeeRamp=()=>c.isPointInPath(westWindowView(p.x-westX,p.y-westY,view()),5880,3610)
   check(canSeeRamp(),'No view through departure windows')
   mouse.y=10
   check(!canSeeRamp(),'Apron visible behind the player')
   // Look through arrivals glass at an actual curbside vehicle. Moving it
   // must move the image, while facing back into the hall hides the apron.
   Object.assign(p,{x:westX+5830,y:westY+845})
   const car=cars.find(q=>q.ox===westX+5750)
   check(car&&c.isPointInPath(westWindowView(5830,845,view()),5750,690),'Curbside window blocked')
   const carPixels=()=>{
    c.save()
    westGlassScene(5830,845,1,time)
    c.restore()
    return westGlass.getContext('2d').getImageData(418,150,48,22).data
   }
   const parked=carPixels()
   car.x+=165
   const moved=carPixels()
   car.x-=165
   check(parked.some((n,i)=>n!==moved[i]),'Window ignored vehicle position')
   mouse.y=520
   check(!westWindowView(5830,845,view(),true),'Curbside visible facing away')
   Object.assign(p,{x:westX+9220,y:westY+1110})
   mouse.y=520
   check(!c.isPointInPath(westWindowView(9220,1110,view()),9220,1400),'Apron visible through staff walls')
   Object.assign(mouse,cursor);Object.assign(p,origin)
   check(westPlanes.map(b=>b.gate).join()==='A1,A3,A4,B1','Unexpected occupied stands')
   for(const {x,y,d,offset} of westPlanes){
    const side=doors.find(g=>g.x===westX+x+d*190&&g.y===westY+y+d*235)
    check(side?.v,'Missing aircraft side door')
    check(blocked(westX+x,westY+y+d*1100,10),'Rear boarding possible')
    for(let u=80;u<=offset;u+=5)check(!blocked(westX+x+d*u,westY+y+d*235,10),'Blocked boarding path')
   }
   for(const {x,y,tx,ty,len} of westWalks)for(const d of [-1,1]){
    const a=p.x=westX+x+tx*len/2-ty*d*25,b=p.y=westY+y+ty*len/2+tx*d*25
    westUpdate(.033)
    check(((p.x-a)*tx+(p.y-b)*ty)*d>2,'Walkway failed to carry player')
   }
   Object.assign(p,origin)
   check(westBags.length===1&&westBelts.length===5,'Initial baggage')
   bag.s=240;westBaggageTick(0)
   const before=bag.y
   westBaggageTick(.5)
   check(bag.y!==before,'Stationary bag')
   Object.assign(p,{x:bag.x-38,y:bag.y})
   const hit=searches().find(q=>q.target===bag)
   check(hit&&!blocked(p.x,p.y,10),'Bag out of reach')
   const count=()=>drops.length+floorGuns.length,n=count()
   rummage(hit);rummage(hit)
   check(count()===n+1&&!furnitureLoot.includes(bag),'Bag duplicated or missing loot')
   westBaggageTick(22)
   check(westBags.length===1&&westBags[0]!==bag,'Baggage did not renew')
   Object.assign(p,origin)
   const stopped=westBags[0].s
   const g=doors.find(g=>g.wood&&!g.cell)
   g.h=g.leaf
   check(playerBlocked(g.x,g.y),'Closed door lets player pass')
   toggleDoor(g);check(!playerBlocked(g.x,g.y),'Open door blocks player')
   toggleDoor(g);check(playerBlocked(g.x,g.y),'Door does not close')
   const pane=doors.find(g=>g.window)
   shatter(pane);check(!pane.glass,'Unbreakable pane')
   rummage({target:bank.gen});check(!bank.power&&unlit.length,'Power stayed on')
   westBaggageTick(5);check(westBags[0].s===stopped,'Unpowered belt moved')
   check(westHatch.h,'Blackout bypassed C4 lock')
   const rider={x:5100+westX,y:2885+westY,h:100},cash={x:5200+westX,y:2835+westY},gun={x:5500+westX,y:2885+westY}
   z.push(rider);drops.push(cash);floorGuns.push(gun)
   const xs=()=>[rider.x,cash.x,gun.x,p.x,westMotor]
   Object.assign(p,{x:6000+westX,y:2885+westY})
   const off=xs()
   westUpdate(.033)
   check(xs().every((value,i)=>value===off[i]),'Unpowered walkway moved')
   rummage({target:bank.gen});check(bank.power&&!unlit.length,'Power stayed off')
   westUpdate(.033)
   check(rider.x>off[0]&&cash.x<off[1]&&gun.x>off[2]&&p.x>off[3],'Walkway did not resume for all riders')
   z.pop();drops.pop();floorGuns.pop()
   Object.assign(p,origin)
   screen('atlas');radar();play()
   lab.f0=true
   for(let j=0;j<190;j++)tick(.033)
   check(z.some(m=>!m.bankSpawn),'No wave spawns')
   const ammo=p.ammo[p.gun]
   fire=true;tick(.033);fire=false
   check(p.ammo[p.gun]<ammo,'Weapon did not fire')
   function face(q,dx,dy){
    p.x=q.x+dx;p.y=q.y+dy
    check(!playerBlocked(p.x,p.y),'Blocked interaction '+q.name)
    mouse.x=480-lookX-dx/view();mouse.y=270-lookY-dy/view()
    prepareView()
   }
   face(westHatch,44,0)
   check(interactable()===westHatch&&playerBlocked(westHatch.x,westHatch.y),'A4 hatch missing')
   interact();check(westHatch.h&&!p.westC4,'Unlocked without C4')
   face(westCharge,0,49)
   check(interactable(true)?.target===westCharge,'C4 unreachable')
   interact(true);check(p.westC4&&westCharge.looted,'Failed to take C4')
   face(westHatch,44,0)
   const crowd=z.length
   interact()
   check(westFuse===5&&westHatch.h&&!p.westC4,'C4 did not arm')
   westBreach(westHatch)
   westUpdate(4.9)
   check(westHatch.h&&z.length===crowd&&westFuse>0,'Breach happened early')
   p.x+=190
   westUpdate(.1)
   check(westFuse===0&&!westHatch.h&&!playerBlocked(westHatch.x,westHatch.y)&&!p.westC4,'Breach failed')
   check(z.length===crowd+60&&z.slice(crowd).some(m=>m.alertUntil>time),'Horde missing or unaware')
   westBreach(westHatch);check(z.length===crowd+60,'Duplicate horde')
   const cases=furnitureLoot.filter(q=>q.issue)
   check(cases.length===4,'Airlift cases missing')
   // Walk the zigzag from the forward loading door to the last pair of cases.
   const aisle=[[0,235],[0,282],[85,282],[85,444],[0,444],[0,577],[85,577],[85,740],[0,740],[0,810]]
   for(let i=1;i<aisle.length;i++){
    const at=([u,v])=>({x:westX+westAirlift.x+u,y:westY+westAirlift.y+v})
    check(line(at(aisle[i-1]),at(aisle[i])),'Cargo pallet blocked the aisle')
   }
   for(const q of cases){
    face(q,q.x>westX+8360?-65:65,0)
    const start=floorGuns.length
    interact(true)
    check(q.looted&&floorGuns.length===start+2,'Failed to loot '+q.issue)
    const item=floorGuns[start]
    check((item.type==='wear'?rarities[item.tier]:rarity(item.i)).name==='Epic','Reward below Epic')
   }
   for(let j=0;j<30;j++)tick(.033)
   Object.assign(p,origin);Object.assign(mouse,cursor)
   for(const exit of extractSites){
    check(!blocked(exit.x,exit.y,10),'Blocked extraction')
    wave=exit.wave-1;check(!siteOpen(exit),'Early extraction')
    wave++
    if(exit.beacon){
     check(!siteOpen(exit),'Beacon was bypassed')
     rummage({target:furnitureLoot.find(f=>f.kind==='beacon')})
    }
    check(siteOpen(exit),'Extraction unavailable')
    p.x=exit.x;p.y=exit.y
    extractTick(.25);check(p.extract.site===exit,'Hold did not begin')
    p.x+=exit.r+10;extractTick(.1);check(!p.extract.site,'Hold did not reset')
   }
   const q=extractSites[0]
   p.x=q.x;p.y=q.y;extractTick(q.time)
   check(mode==='results'&&!profile.activeRun&&profile.history[0].site===q.name,'Results missing')
   enterBase();deploy('westbridge')
   check(!westFuse&&!p.westC4&&westHatch.h&&!westCharge.looted&&cases.every(q=>!q.looted),'Military raid did not reset')
   check(!p.beacon&&wave===1&&bank.power&&!bank.vaultOpen,'Stale raid state')
   end();enterBase();deploy('city')
  })
  await waitRaid('city')
  assert.equal(await page.evaluate(()=>extractSites[0].name),'Fishing Boat')
  await page.evaluate(()=>{end();enterBase();deploy('westbridge')})
  await waitRaid('westbridge')
  assert.equal(await page.evaluate(()=>extractSites[0].name),'Checkpoint Truck')
  assert.deepEqual(errors,[])
  console.log('Westbridge raid and round-trip deployment passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
