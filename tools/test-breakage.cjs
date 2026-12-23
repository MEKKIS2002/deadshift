const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const id of ['city','westbridge']){
   const page=await browser.newPage()
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(id=>{enterBase();deploy(id)},id)
   await page.waitForFunction(id=>wave===1&&mapName===id&&time>.2,id,{timeout:60000})
   const result=await page.evaluate(()=>{
    muted=true;lab.f0=true
    z=[];left=alarmQueue=0;hordeQueue=[];rest=0
    const props=movers.filter(q=>q.breakable&&dist(q,p)>350)
    let debug=[],blockedAfter=0,farLoot=0,checks=0
    for(let q of props){
     const before=drops.length
     q.vx=120;q.spin=1;q.launch={};q.looted=false
     damageBox(q,q.maxHp)
     if(drops.length>before&&dist(drops.at(-1),q)>14)farLoot++
     applyPush(q,q.x,q.y,50,50)
     moveMotor(q,1,0)
     vehicleTick(.012)
     if(blocked(q.x,q.y,10)||blocked(q.x,q.y,0)||q.vx||q.spin||q.launch){blockedAfter++;debug.push([q.kind,q.x,q.y,blocked(q.x,q.y,10),blocked(q.x,q.y,0),[...movers,...cars].filter(b=>!b.broken&&containsBody(frameOf(b),q.x,q.y,11)).map(b=>b.kind)])}
     checks++
    }
    for(let i=0;i<90;i++)supplyTick(.012)
    const distant=drops.filter(q=>dist(q,p)>200).length
    const origin=entrySites.find(q=>!blocked(q.x,q.y,10)&&dist(q,p)>700)
    for(let j=0;j<6;j++)spawnOne(false,false,0,{...origin,street:true})
    const alive=z.slice()
    for(let m of z){m.held=true;m.heldAt=time;m.h=60}
    tick(.012)
    let sixth=alive[0].h
    z.pop()
    for(let j=0;j<1255;j++){
     for(let m of z)m.heldAt=time
     tick(.012)
     if(j===624)var half=alive[0].h
    }
    return {debug,checks,blockedAfter,farLoot,distant,sixth,half,remaining:activeWaveCount(),rest}
   })
   console.log(id,result,errors)
   assert.deepEqual(errors,[])
   assert.equal(result.blockedAfter,0,JSON.stringify(result.debug))
   assert(result.checks>0);assert.equal(result.farLoot,0)
   assert.equal(result.sixth,60)
   assert.equal(result.half,60)
   assert.equal(result.remaining,5)
   assert(Math.abs(result.rest-(36-1255*.012))<.02)
   const waves=await page.evaluate(()=>{
    const boundaries=[[1,17,10],[1,17,9],[20,200,20],[20,200,19],[21,100,5],[21,100,4]].map(args=>belowWaveThreshold(...args))
    rest=0;left=1
    const pending=waveCleared()
    left=0;rest=35
    const cash=p.cash,bonus=earlyStartBonus()
    window.dispatchEvent(new KeyboardEvent('keydown',{key:'n',code:'KeyN'}))
    const paid=p.cash-cash,started=wave
    rest=.005;tick(.01)
    return {boundaries,pending,bonus,paid,started,automatic:wave,alive:activeWaveCount()}
   })
   assert.deepEqual(waves,{boundaries:[false,true,false,true,false,true],pending:false,bonus:25,paid:25,started:2,automatic:3,alive:5})
   await page.close()
  }
 }finally{await browser.close()}
})()
