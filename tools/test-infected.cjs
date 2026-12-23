const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:810}})
  const errors=[]
  page.on('pageerror',e=>{if(errors.length<3)console.error(e);errors.push(e.message)})
  const shot=async name=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(600)
   await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  for(const map of ['city','westbridge']){
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(()=>{enterBase();noticeBoard()})
   if(map==='city'){
    await page.getByText('Infected field notes',{exact:true}).click()
    await shot('infected-guide')
   }
   await page.evaluate(map=>deploy(map),map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.2,map,{timeout:25000})
   console.log(map,await page.evaluate(()=>{
    const sleeping=z.filter(m=>m.sleeping).length
    if(!sleeping)throw Error('No natural sleepers')
    lab.f0=lab.f4=lab.f5=true
    const base=mapName==='city'?[3020,517]:[18200,-2350]
    const poses=[[106,-34],[166,1],[115,51]]
    let found=false
    for(let radius=0;radius<1600&&!found;radius+=40)for(let i=0;i<20;i++){
     const x=base[0]+Math.round(radius*Math.cos(i*pi/10)),y=base[1]+Math.round(radius*Math.sin(i*pi/10))
     if(mapName==="westbridge"&&!inside(x,y)||playerBlocked(x,y)||poses.some(([u,v])=>playerBlocked(x+u,y+v)||!crewClear({x,y},{x:x+u,y:y+v})))continue
     p.x=x;p.y=y;found=true;break
    }
    if(!found)throw Error('Missing scene')
    p.zoom=p.manualZoom=.48;mouse.x=800;mouse.y=270;p.torchOff=false;ttl=0
    const before=activeWaveCount()
    window.cast=poses.map(([u,v],i)=>spawnOne(false,false,13+i,{x:p.x+u,y:p.y+v,street:true}))
    if(activeWaveCount()!==before+2)throw Error('Sleeper counts against wave')
    cast[0].a=-2.7
    return {sleeping,site:[p.x,p.y]}
   }))
   await shot('infected-'+map)
   await page.evaluate(()=>{
    const [s,c,b]=cast
    if(infectedSight(b)||infectedSight(s))throw Error('Detected by sight')
    if(blindTarget(b,130,.016))throw Error('Acquired stationary target')
    p.walking=true;keys.shift=true
    if(blindTarget(b,130,.016))throw Error('Sneaking detected')
    keys.shift=false
    if(!blindTarget(b,130,.016))throw Error('Footstep missed')
    p.walking=false
    const x=b.soundGoal.x;p.x-=5
    if(b.soundGoal.x!==x)throw Error('Followed silent movement')
    p.x=x
    b.soundGoal=null;reportNoise(p,90,true,true)
    if(!b.soundGoal)throw Error('Enhanced hearing failed')
    hurt(s,1)
    if(s.sleeping)throw Error('No wake on hit')
    const n=floorGuns.length
    hurt(c,1000);hurt(c,1000)
    if(!c.emptied||floorGuns.length<n+3||p.carriers!==1)throw Error('Missing carrier loot')
    const walker=spawnOne(false,false,0,{x:p.x+90,y:p.y,street:true})
    walker.security=walker.bomber=walker.officer=false
    walker.a=Math.PI;walker.h=80
    const poseNow=pose(walker,time),a=poseNow.angle
    const u=(-12+poseNow.bob)*poseNow.scale,v=5*poseNow.scale
    const bullet={i:0,x:poseNow.x+u*Math.cos(a)-v*Math.sin(a),y:poseNow.y+u*Math.sin(a)+v*Math.cos(a),v:100,u:0,ox:p.x,oy:p.y}
    const zone=hitZone(walker,bullet)
    if(zone!=='legs')throw Error('Leg hitbox')
    directHit(walker,bullet,zone)
    if(!walker.limpSide||walker.k===2)throw Error('First light hit should limp')
    directHit(walker,bullet,zone);directHit(walker,bullet,zone)
    if(walker.k!==2||!(walker.lost&12)||walker.h<=0)throw Error('Leg injury')
    const feeder=spawnOne(false,false,14,{x:p.x+90,y:p.y,street:true})
    p.torchOff=true
    const corpse={meal:{x:feeder.x+10,y:feeder.y},start:time}
    bodies.push(corpse)
    if(!idleInterest(feeder,90,.016)||feeder.feast!==corpse||!feeder.biting)throw Error('No feeding')
    bodies.pop()
    p.torchOff=false;infectedSight(feeder)
    if(!feeder.investigate||feeder.feast)throw Error('Beam missed')
    const patch=feeder.investigate
    mouse.y=90
    if(!idleInterest(feeder,90,.016)||feeder.investigate!==patch)throw Error('No light memory')
    hurt(feeder,1)
    if(feeder.investigate)throw Error('Hit failed to interrupt')
    const door=doors.find(g=>!g.window&&!g.h&&[-35,35].every(x=>{const q=gateStep(g,x,0);return !blocked(q.x,q.y,10)}))
    if(!door)throw Error('No door')
    const from=gateStep(door,-35,0),to=gateStep(door,45,0)
    if(doorwayLane({...from,slot:2},to)===to)throw Error('No lane')
    const group={leader:to}
    const queue=Array.from({length:4},(_,slot)=>{
     const m=spawnOne(false,false,14,{...from,street:true})
     Object.assign(m,{group,slot:slot+1})
     return m
    })
    for(let j=0;j<160;j++)for(const m of queue)steer(m,doorwayLane(m,to),.025,dist(m,p))
    if(queue.some(m=>gateLocal(door,m.x,m.y)[0]<=0))throw Error('Jammed door')
    z=z.filter(m=>!queue.includes(m))
    // Four pushers on one side, one on the opposite side.
    const saved=z,gate={...door,h:50}
    z=[-14,-17,-24,-31,14].map(d=>({...gateStep(gate,d,0),h:50,k:0,bashing:gate}))
    zGridAt=-1
    if(braceGate(z[0],gate,-14)!==3||z[4].pushUntil||!gate.flexUntil)throw Error('Barricade pressure')
    z=saved;zGridAt=-1
    const runner={...from,h:50,k:1,climb:{g:door,x:to.x,y:to.y,tx:from.x,ty:from.y,t:0,duration:.5,tumble:true}}
    if(dist(from,p)>60){
     climbFrame(runner,.51)
     if(runner.trip?.cause!=='window')throw Error('Window landing')
    }
    window.injured=walker
   })
   await page.waitForFunction(()=>!!bodies.at(-1)?.meal,null,{timeout:8000})
   await page.evaluate(()=>{
    const meal=bodies.at(-1)?.meal
    if(!meal)throw Error('Missing landed corpse')
    const eater=spawnOne(false,false,0,{x:meal.x-13,y:meal.y,street:true})
    Object.assign(eater,{a:0,security:false,bomber:false,officer:false,helmeted:false,glanceAt:time+2})
    if(!idleInterest(eater,dist(eater,p),.02)||!eater.feast)throw Error('Ignored real corpse')
    eater.biting=time+1.4
    z=z.filter(m=>m===eater||m===injured)
    mouse.y=270;ttl=0
   })
   await shot('feeding-'+map)
   await page.evaluate(()=>{lab.f4=false})
   await page.waitForTimeout(800)
   assert.deepEqual(errors,[])
  }
 }finally{await browser.close()}
}
test()
