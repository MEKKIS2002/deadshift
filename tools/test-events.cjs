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
  for(const map of ['city','westbridge']){
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.2,map,{timeout:60000})
   for(const kind of [0,2,1]){
    console.log(map,kind,await page.evaluate(kind=>{
     function focus(q,d){
      const spots=Array.from({length:32},(_,i)=>({x:q.x+Math.cos(i*pi/16)*d,y:q.y+Math.sin(i*pi/16)*d}))
      const pos=spots.find(a=>crewClear(q,a))
      if(!pos&&d>80)return focus(q,d-30)
      if(!pos)throw Error('No approach')
      p.x=pos.x;p.y=pos.y
      mouse.x=480+(q.x-p.x)/view();mouse.y=270+(q.y-p.y)/view()
     }
     p.nextEvent=Infinity
     for(let i=0;i<12&&!p.events[kind];i++)beginRaidEvent(kind)
     const q=p.events[kind]
     if(!q)throw Error('No event '+[kind,rest,lab.f5,activeWaveCount(),wavePlan.limit,JSON.stringify(eventLocation(kind))])
     if(kind===1){
      if(q.members.length!==120||q.members.some(m=>!m.roamer))throw Error('Wrong pack')
      if(roamingPace!==.7||q.members.some(m=>m.s!==m.group.pace))throw Error('Pace')
      gunReport()
      if(q.packs.some(g=>!g.march||g.leader.heardNow===time))throw Error('Distant shots')
      focus({x:(q.x+q.destination.x)/2,y:(q.y+q.destination.y)/2},185)
     }else{focus(q,112);if(kind===0)descend(q,6)}
     return [q.x,q.y]
    },kind))
    if(kind===1)await page.waitForTimeout(2000)
    await shot(['airdrop','horde','rescue'][kind]+'-'+map)
    if(kind===0){
     await page.evaluate(()=>descend(p.events[0],13))
     await shot('landed-'+map)
    }
    await page.evaluate(kind=>{
     const q=p.events[kind]
     const d=dist(p,q),range=kind===1?140:32
     p.x=q.x+(p.x-q.x)*range/d;p.y=q.y+(p.y-q.y)*range/d
     const [x,y]=aimScreen()
     mouse.x=x+(q.x-p.x)/view();mouse.y=y+(q.y-p.y)/view()
     if(kind===1){
      gunReport()
      if(q.packs.every(g=>g.march))throw Error('Nearby shots ignored')
      for(const m of q.members)m.h=0
      raidEvents(.01)
      if(p.events[1])throw Error('Horde not cleared')
      return
     }
     const n=floorGuns.length
     interact(true)
     if(kind===0){
      const end=floorGuns.length
      if(p.events[0]||end<n+3||end>n+4)throw Error('Crate contents')
      openMilitaryDrop(q)
      if(floorGuns.length!==end)throw Error('Duplicate crate')
     }else{
      if(!q.following)throw Error('No recruit')
      const r={coins:0,exp:0,kept:[]}
      evacSurvivor(r)
      if(r.coins!==coinsFromLegacy(40)||r.exp!==20)throw Error('No rescue bonus')
      evacSurvivor(r);if(r.coins!==coinsFromLegacy(40)||p.events[2])throw Error('Duplicate rescue')
      p.events[2]=q
      p.x+=300;evacSurvivor(r);p.x-=300
      if(r.coins!==coinsFromLegacy(40))throw Error('Distant rescue')
      const start={x:q.x,y:q.y}
      const spot=Array.from({length:16},(_,i)=>({x:q.x+Math.cos(i*pi/8)*90,y:q.y+Math.sin(i*pi/8)*90})).find(a=>crewClear(q,a))
      if(!spot)throw Error('No walking route')
      p.x=spot.x;p.y=spot.y
      for(let j=0;j<30;j++)raidEvents(.04)
      if(dist(q,start)<30||!rescueClose(q))throw Error('Follower movement')
      for(const exit of extractSites){
       const start=Array.from({length:32},(_,i)=>({x:exit.x+230*Math.cos(i*pi/16),y:exit.y+230*Math.sin(i*pi/16)})).find(a=>!blocked(a.x,a.y,10)&&crewClear(a,exit))
       if(!start)throw Error('Missing approach '+exit.name)
       const coins=profile.coins
       Object.assign(q,start,{exit:null,route:null,arrived:false,exitRetry:0})
       p.events[2]=q
       for(let j=0;j<180&&p.events[2];j++)raidEvents(.03)
       if(p.events[2]||profile.coins!==coins+coinsFromLegacy(40))throw Error('Evacuation '+exit.name)
      }
     }
    },kind)
   }
   await page.reload()
   await page.waitForFunction(()=>typeof beginRaidEvent==='function')
  }
  assert.deepEqual(errors,[])
  console.log('Raid events passed on both maps')
 }finally{await browser.close()}
}
test()
