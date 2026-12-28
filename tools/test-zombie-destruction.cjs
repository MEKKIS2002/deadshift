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
  for(const map of ['city','westbridge']){
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mode==='play'&&time>.18&&mapName===map,map,{timeout:60000})
   const result=await page.evaluate(map=>{
    muted=true;lab.speed=0;lab.f0=lab.f4=lab.f5=true;z=[];loot.length=0;caches.length=0
    Math.random=seeded(73)
    const [x,y]=map==='city'?[3020,517]:[18200,-2350]
    p.x=x;p.y=y;mouse.x=920;mouse.y=270;p.zoom=p.manualZoom=.39;p.torchOff=false;ttl=0
    const step=n=>{for(let j=0;j<n;j++)tick(.005)}
    step(25)
    function target(dx,dy){
     let m=spawnOne(false,false,0,{x:x+dx,y:y+dy,street:true})
     Object.assign(m,{x:x+dx,y:y+dy,a:Math.PI,h:900,hMax:900,rise:0,k:0})
     return m
    }
    function strike(m,zone,i=0){
     directHit(m,{x:m.x,y:m.y+2,i,ox:x,oy:y,v:3900,u:0,vol:{hits:new Map()},hit:[]},zone)
    }
    const a=target(102,-23),b=target(62,8),d=target(137,19)
    strike(a,1);strike(a,'torso')
    strike(b,'legs',24)
    strike(d,'head')
    if(b.k!==2||!b.clippedLeg||b.wounds&4||d.wounds!==8||a.wounds!==5)throw Error(JSON.stringify([a.wounds,b.wounds,d.wounds,b.k]))
    step(100)
    const dead=target(103,24)
    dead.h=1;strike(dead,'torso',5)
    step(90)
    strike(a,2,5)
    step(14);draw(time)
    return {map,dead:bodies.length,drag:b.clippedLeg}
   },map)
   console.log(result)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'.png')})
   await page.evaluate(()=>{
    const test=walls.find(w=>w.low&&w.w>24&&w.h>15&&!blocked(w.x-20,w.y+w.h/2,10)&&blocked(w.x+1,w.y+w.h/2,0)===4)
    if(!test)throw Error('No cover')
    const m=z[0];m.x=test.x-20;m.y=test.y+test.h/2
    dropBody(m,0,{force:100,zone:'torso'},design(m),3)
    const body=bodies.at(-1)
    if(!body.cover||!body.wallHit||body.x+body.dx>=test.x)throw Error('Cover contact')
   })
   assert.deepEqual(errors,[])
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
