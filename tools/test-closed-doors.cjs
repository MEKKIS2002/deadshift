const {chromium}=require('playwright')
const path=require('node:path')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const map of ['city','westbridge']){
 const page=await browser.newPage()
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined')
 await page.evaluate(()=>{enterBase();ejectCases(0,1,0)})
 await page.waitForTimeout(900)
 await page.evaluate(()=>clearRoute(p,{x:p.x+4,y:p.y}))
 await page.evaluate(map=>deploy(map),map)
 await page.waitForFunction(map=>mapName===map&&wave===1&&time>.2,map,{timeout:60000})
 const result=await page.evaluate(()=>{
 const stats={total:doors.length,miss:0,cross:0,unstuck:0,opened:0,pushed:0,walked:0,checked:0}
 for(const g of doors){
  if(!doorsNear(g.x,g.y,g.x,g.y).includes(g))stats.miss++
  if(g.window)continue
  const saved=g.h;g.h=500
  if(clearRoute(gateStep(g,15,0),gateStep(g,-15,0)))stats.cross++
  const start=gateStep(g,-15,0),end=gateStep(g,15,0)
  if(!blocked(start.x,start.y,10)&&!blocked(end.x,end.y,10)){
   stats.checked++
   const walker={...start,k:0,h:100,s:80,slot:0,a:0,group:{},stepTime:0}
   if(pushBody(walker,end.x-start.x,end.y-start.y))stats.pushed++
   for(let i=0;i<30;i++)steer(walker,end,.016,30)
   if(gateLocal(g,walker.x,walker.y)[0]>0)stats.walked++
   g.h=0
   if(clearRoute(start,end))stats.opened++
   g.h=500
  }
  for(const s of [-1,1]){
   const m={...gateStep(g,s*5,0),k:0,goal:gateStep(g,-s*40,0)}
   if(blocked(m.x,m.y,10))continue
   unwedge(m)
   if(gateLocal(g,m.x,m.y)[0]*s<0)stats.unstuck++
  }
  g.h=saved
 }
 return stats
 })
 console.log(map,result)
 for(const key of ['miss','cross','unstuck','pushed','walked'])assert.equal(result[key],0,key)
 assert(result.checked>10&&result.opened>0)
 await page.evaluate(()=>{
  const g=doors.find(g=>!g.auto&&!g.window&&!g.cell&&!g.steel&&g.v&&[-65,-18,18,45].every(n=>{
   const q=gateStep(g,n,0);return !playerBlocked(q.x,q.y)
  }))
  if(!g)throw Error('no door for bash test')
  lab.speed=0;lab.f0=lab.f4=lab.f5=true
  Object.assign(p,gateStep(g,-65,0));p.zoom=p.manualZoom=.34
  mouse.x=820;mouse.y=270;ttl=0
  const m=spawnOne(false,false,0,{...gateStep(g,18,0),street:true})
  Object.assign(m,{a:Math.PI,tracking:true,rise:0,goal:p,breaker:false,bashing:g,group:null,party:null})
  for(const wood of [true,false]){
   g.wood=wood;g.h=g.leaf=gateMax(g);g.protectedUntil=0
   const initial=g.h
   m.bashing=g;m.recovery=0
   for(let j=0;j<20;j++){
    time+=.016;chase(m,.016)
    if(gateLocal(g,m.x,m.y)[0]<=0)throw Error('crossed during bash')
   }
   if(g.h>=initial||g.h<=0)throw Error('expected damage to intact door '+[wood,g.h,initial])
  }
  draw(time)
 })
 if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'closed-door-'+map+'.png')})
 await page.close()
 }
 }finally{await browser.close()}
})()
