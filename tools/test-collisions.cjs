// Run with Playwright and Chrome. Each deployment uses a fresh temporary profile.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')

async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const id of ['city','westbridge']){
   const page=await browser.newPage({viewport:{width:960,height:540}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof deploy==='function'&&typeof lab!=='undefined')
   await page.evaluate(id=>{enterBase();deploy(id)},id)
   await page.waitForFunction(id=>wave===1&&mapName===id&&time>.2,id,{timeout:60000})
   const result=await page.evaluate(()=>{
    pause()
    const failures=[],gates=doors.filter(d=>!d.window)
    const report=(msg,q)=>failures.push([msg,q.x+OX,q.y+OY])
    // Ignore locked state while measuring the physical opening. Windows aren't doors.
    for(const d of gates){
     let crossing
     for(let j=0;j<=(d.span||48)-12&&!crossing;j+=3)for(const offset of [j,-j]){
      const a=gateStep(d,-30,offset),b=gateStep(d,30,offset)
      if(!blocked(a.x,a.y,10)&&!blocked(b.x,b.y,10)&&line(a,b)){crossing=[a,b];break}
     }
     if(!crossing||blocked(d.x,d.y,10)){report('blocked opening',d);continue}
     const saved=d.h
     d.h=0
     const [a,b]=crossing,m={...a,k:0,s:65,h:100,group:{},stepTime:time}
     for(let i=0;i<100&&dist(m,b)>1;i++)steer(m,b,1/60,dist(m,p))
     if(!(dist(m,b)<=1))report('failed crossing',d)
     d.h=100
     Object.assign(m,{x:d.x,y:d.y})
     unwedge(m)
     if(blocked(m.x,m.y,10)||Math.abs(gateLocal(d,m.x,m.y)[0])<11)report('stuck in rebuilt door',d)
     d.h=saved
    }
    if(mapName==='city'){
     for(const a of walls){
      if(!a.low||a.x<precinct.x||a.x>=precinct.x+precinct.w||a.y<precinct.y||a.y>=precinct.y+precinct.h)continue
      for(const b of walls)if(a!==b&&a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)
       report('precinct furniture overlap',a)
     }
    }
    // Vehicles can temporarily cover spawn sites. Ingress skips those sites.
    for(const q of entrySites)if(!blocked(q.x,q.y,10)&&!joinsNetwork(q))report('isolated spawn',q)
    if(!entrySites.length)throw Error('No spawn sites')
    if(mapName==='westbridge'){
     for(const {x,y,d} of westPlanes)for(const side of [-1,1]){
      const q={x:westX+x+side*113,y:westY+y+d*141}
      if(blocked(q.x,q.y,10)||!joinsNetwork(q))report('cockpit aisle',q)
     }
     // No street vents exist on this map, even if recovery cannot find a free tile.
     freeZombie({x:westX+10,y:westY+10,k:0})
    }
    return {doors:gates.length,sites:entrySites.length,failures}
   })
   console.log(id,result)
   assert.deepEqual(errors,[])
   assert.deepEqual(result.failures,[])
   await page.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
