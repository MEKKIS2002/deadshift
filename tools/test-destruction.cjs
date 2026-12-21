const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const map of ['city','westbridge']){
   const page=await browser.newPage({viewport:{width:1440,height:810}})
   const errors=[]
   page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mode==='play'&&time>.18&&mapName===map,map,{timeout:60000})
   console.log(map,await page.evaluate(()=>{
    lab.f0=lab.f4=lab.f5=true;lab.speed=0
    const list=walls.filter(b=>b.fragile)
    const options=[]
    for(const b of list){
     const x=b.x+b.w/2,y=b.y+b.h/2
     for(const s of [-1,1]){
      const from={x,y:y+s*(b.h/2+65)}
      if(playerBlocked(from.x,from.y)||!line(from,{x,y},0,3)||!clearRoute(from,{x,y}))continue
      const g=doors.find(g=>g.glass&&!g.h&&dist(g,from)<160&&line(from,g,0,3))
      options.push({b,x,y,from,g,score:(g?20:0)+(b.fragile.material==='wood'?5:0)+lights.filter(l=>dist(l,from)<155&&current(l)).length})
     }
    }
    const best=options.sort((a,b)=>b.score-a.score)[0]
    if(!best)throw Error('No reachable prop among '+list.length)
    const {b,x,y,from,g}=best
    Object.assign(p,from);p.zoom=p.manualZoom=.68;p.torchOff=false;ttl=0
    mouse.x=480;mouse.y=y>p.y?500:40
    window.scenario=best
    draw(time)
    return [list.length,b.fragile.material,x,y,!!g,options.length]
   }))
   const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+id+'.png')})}
   await shot('intact')
   await page.evaluate(()=>{
    const {g}=window.scenario
    if(g){
     const a=Math.atan2(g.y-p.y,g.x-p.x)
     mouse.x=480+220*Math.cos(a);mouse.y=270+220*Math.sin(a)
     draw(time)
    }
   })
   await shot('reflection')
   await page.evaluate(()=>{
    const {b,x,y,g}=window.scenario
    mouse.x=480;mouse.y=y>p.y?500:40
    if(!playerBlocked(x,y)||propAt(x,y)!==b)throw Error('initial collision')
    for(let i=0;i<15&&b.fragile.hp>0;i++){
     shots.push({i:0,x:p.x,y:p.y,v:0,u:Math.sign(y-p.y)*3900,hit:[],ox:p.x,oy:p.y})
     tick(.025)
    }
    if(b.fragile.hp>0||playerBlocked(x,y)||propAt(x,y))throw Error('blocked after destruction '+b.fragile.hp)
    if(g){damagePane(g,999);if(g.glass||!shardPiles.includes(g))throw Error('glass')}
    for(let i=0;i<6;i++)tick(.02)
    draw(time)
   })
   await shot('broken')
   await page.evaluate(()=>{
    const {b,x,y}=window.scenario
    for(let i=0;i<40;i++){
     const a=i*Math.PI/20
     shots.push({i:0,x:p.x,y:p.y,v:3900*Math.cos(a),u:3900*Math.sin(a),hit:[],ox:p.x,oy:p.y})
    }
    for(let j=0;j<12;j++)tick(.01)
    const count=scuffs.length;time+=65;feedbackTick(.01);draw(time)
    if(!count||scuffs.length!==count)throw Error('bullet marks '+count)
   })
   await shot('settled')
   await page.evaluate(()=>{
    const {b,x,y}=window.scenario
    reset(false)
    if(!playerBlocked(x,y)||b.fragile.hp!==b.fragile.max||scuffs.length||shardPiles.length||ruins.length)throw Error('reset')
    p.x=x;p.y=y+Math.sign(window.scenario.from.y-y)*(b.h/2+15);p.arc=y>p.y?Math.PI/2:-Math.PI/2
    if(!strikeProp(86,200)||playerBlocked(x,y))throw Error('melee '+JSON.stringify([b.fragile.hp,ruins.map(q=>[q.x,q.y]),p.x,p.y,playerBlocked(x,y)]))
    reset(false)
    explode({x,y},100,300)
    if(playerBlocked(x,y))throw Error('blast')
   })
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
