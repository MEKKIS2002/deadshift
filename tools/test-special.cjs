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
  await page.evaluate(()=>{
   enterBase()
   Object.assign(stores(),{parts:10,ranks:{1:1},materials:[1,2,1,1,1,1,1]})
   facilityPage(1)
  })
  for(let j=0;j<4;j++)await page.locator('[onclick^="craftSpecial("]').nth(j).click()
  assert.deepEqual(await page.evaluate(()=>{
   craftSpecial(1)
   const s=stores()
   return [s.parts,s.materials.slice(0,7),s.supplies.slice(4,8)]
  }),[10,[0,0,0,1,0,0,0],[1,1,1,1]])
  await page.evaluate(()=>{for(const i of [4,5,6])moveSupply(i,true);deploy('city')})
  await page.waitForFunction(()=>mapName==='city'&&wave===1&&time>.2,null,{timeout:60000})
  assert.deepEqual(await page.evaluate(()=>p.bag.slice(4,8)),[1,1,1,0])
  for(const id of [4,5,6]){
   await page.keyboard.press('g')
   assert.equal(await page.evaluate(()=>p.item),id)
  }
  await page.mouse.click(720,360)
  await page.waitForFunction(()=>deployed.find(q=>q.i===6)?.shadowPath)
  if(process.env.SHOT){
   await page.evaluate(()=>{
    const q=deployed.find(item=>item.i===6)
    for(let i=0;i<32;i++){
     const b={x:q.x+134*Math.cos(i*pi/16),y:q.y+134*Math.sin(i*pi/16)}
     if(!playerBlocked(b.x,b.y)&&line(q,b,0)&&clearRoute(q,b)&&!inside(b.x,b.y)){Object.assign(p,b,{torchOff:true});break}
    }
   })
   await page.waitForTimeout(450)
   await page.screenshot({path:process.env.SHOT})
   await page.evaluate(()=>{Object.assign(p,{x:deployed[0].x,y:deployed[0].y,torchOff:false})})
  }
  await page.evaluate(()=>{
   const spot=Array.from({length:32},(_,i)=>({x:p.x+145*Math.cos(i*pi/16),y:p.y+145*Math.sin(i*pi/16),street:true})).find(q=>!playerBlocked(q.x,q.y)&&line(p,q,0)&&clearRoute(p,q))
   if(!spot)throw Error('Need an open street for the test')
   const target=spawnOne(false,false,0,spot)
   const q={x:p.x,y:p.y,i:0},hp=target.h
   detonateUtility(q)
   if(target.h!==hp)throw Error('Ordinary frag reached too far')
   detonateUtility({...q,i:5})
   if(target.h>=hp)throw Error('Shards missed an exposed infected at 145 units')
  })
  await page.waitForTimeout(350)
  await page.keyboard.press('c')
  assert.equal(await page.evaluate(()=>!!p.feed),false)
  assert.equal(await page.evaluate(()=>typeof cameraHud),'undefined')
  assert.deepEqual(await page.evaluate(()=>{
   p.bag[7]=1
   for(const i of [4,7])releaseThrow(i)
   for(let j=0;j<180;j++)utilityTick(1/60)
   const result=deployed.filter(q=>q.live).map(q=>[q.i,q.duration,utilityReach(q)])
   for(let j=0;j<1200;j++)utilityTick(1/60)
   result.push(deployed.map(q=>q.i))
   releaseThrow(5)
   for(let j=0;j<130;j++)utilityTick(1/60)
   result.push(!!p.shards)
   return result
  }),[[6,Infinity,0],[4,35,195],[7,18,480],[6,4],true])
  await page.waitForTimeout(400)
  await page.evaluate(()=>{
   const room=unlit.find(r=>r.w>160&&r.h>120&&!playerBlocked(r.x+r.w/2,r.y+r.h/2))
   if(!room)throw Error('Missing test room')
   Object.assign(p,{x:room.x+room.w/2,y:room.y+room.h/2,torchOff:true})
   deployed=[];p.bag[6]=1;releaseThrow(6)
   const q=deployed.find(item=>item.i===6)
   if(!tripodSees({x:q.x+3,y:q.y}))throw Error('Tripod failed indoors')
   const probe=document.createElement('canvas').getContext('2d')
   probe.fillRect(0,0,100,100);probe.translate(50-q.x,50-q.y);tripodLight(probe)
   if(probe.getImageData(50,50,1,1).data[3]>10)throw Error('Indoor darkness remained')
   for(let d=80;d>=20;d-=10)if(!playerBlocked(q.x+d,q.y)&&clearRoute(q,{x:q.x+d,y:q.y})&&line(q,{x:q.x+d,y:q.y},0)){p.x+=d;break}
  })
  await page.waitForTimeout(1000)
  if(process.env.ROOM)await page.screenshot({path:process.env.ROOM})
  await page.evaluate(()=>{
   const q=deployed.find(item=>item.i===6)
   const wall=Array.from({length:48},(_,i)=>({x:q.x+220*Math.cos(i*pi/24),y:q.y+220*Math.sin(i*pi/24)})).find(t=>!line(q,t,0,eyeLevel))
   if(!wall||tripodSees(wall)||sc.isPointInPath(tripodMask(q),wall.x,wall.y))throw Error('Room wall failed to mask light')
   q.age=36000;utilityTick(.05)
   if(!deployed.includes(q)||!tripodSees(q))throw Error('Tripod expired mid-raid')
  })
  await page.mouse.move(640,360)
  await page.evaluate(()=>{
   const q=deployed.find(t=>t.i===6)
   Object.assign(p,{x:q.x,y:q.y,itemCD:0})
   p.bag.fill(0);p.bag[0]=bagSize()
  })
  await page.waitForFunction(()=>interactable(true)?.onUse===recoverTripod)
  await page.keyboard.press('f')
  assert.equal(await page.evaluate(()=>deployed.some(q=>q.i===6)&&!p.bag[6]),true)
  await page.evaluate(()=>{p.bag[0]=0})
  if(process.env.PICKUP){
   await page.evaluate(()=>{
    const q=deployed.find(t=>t.i===6)
    for(const dx of [39,-39,28,-28]){
     const point={x:q.x+dx,y:q.y}
     if(!playerBlocked(point.x,point.y)&&line(q,point,0)&&clearRoute(q,point)){p.x=point.x;break}
    }
   })
   await page.waitForTimeout(400)
   await page.screenshot({path:process.env.PICKUP})
  }
  await page.keyboard.press('f')
  assert.deepEqual(await page.evaluate(()=>[p.bag[6],deployed.some(q=>q.i===6),tripodSees(p)]),[1,false,false])
  await page.keyboard.press('g')
  await page.mouse.click(720,360)
  await page.waitForFunction(()=>deployed.some(q=>q.i===6))
  assert.deepEqual(await page.evaluate(()=>[p.bag[6],deployed.filter(q=>q.i===6).length,tripodSees(p)]),[0,1,true])
  console.log('Full pouch, pickup, light removal and redeployment passed')
  assert.deepEqual(errors,[])
  console.log('Workshop, packing, deployment, raid-long lighting, smoke, beacon and fragments passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
