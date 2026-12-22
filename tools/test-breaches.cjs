const {chromium}=require('playwright')
const path=require('node:path')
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
 lab.speed=0;lab.f0=lab.f4=lab.f5=true;ttl=0
 for(const count of [0,1,3]){
  z.length=0
  const g=doors.find(g=>!!g.window===!!count&&!g.cell&&!g.auto&&!g.steel&&!g.noBarricade&&[-65,-19,14,36].every(n=>{
   const q=gateStep(g,n,0);return !blocked(q.x,q.y,10)
  })&&line(gateStep(g,-65,0),gateStep(g,36,0),10,15))
  if(!g)throw Error('no fixture '+count)
  Object.assign(p,gateStep(g,-65,0),{cash:500,stamina:100})
  Object.assign(g,{h:count?0:1,leaf:count?0:1,wood:!count,glass:!!count,paneHP:120,protectedUntil:0})
  for(let i=0;i<(count||1);i++){
   const m=spawnOne(false,false,0,{...gateStep(g,count?36:18,i*5),street:true})
   Object.assign(m,{tracking:true,breaker:false,rise:0,group:null,party:null,goal:null,flank:false})
  }
  for(let j=0;j<650;j++){
   time+=.02
   for(const m of z)chase(m,.02)
   if(z.some(m=>gateLocal(g,m.x,m.y)[0]<0)&&(g.glass||g.h))throw Error('crossed intact barrier')
   if(count?z.every(m=>m.usedSills?.has(g)):!g.h)break
  }
  if(count){
   if(g.glass||!z.every(m=>m.usedSills?.has(g)))throw Error(JSON.stringify([count,g.paneHP,z.map(m=>gateLocal(g,m.x,m.y))]))
  }else{
   const [x,y]=aimScreen()
   mouse.x=x+(g.x-p.x)/view();mouse.y=y+(g.y-p.y)/view()
   if(interactable()!==g)throw Error('cannot target broken door')
   interact()
   if(!g.h||g.wood||p.cash===500||clearRoute(p,z[0]))throw Error('failed rebuild after bash')
   Object.assign(g,{wood:true,h:100,leaf:100,wasDoor:false})
   explode({x:g.x,y:g.y},30,1,false,false)
   if(g.h||g.wood||!g.wasDoor||!promptFor(g).includes('Build'))throw Error('blast left unusable door')
   p.cash=500
   interact()
   if(!g.h||g.wood||p.cash===500||clearRoute(p,z[0]))throw Error('failed rebuild '+[g.h,g.wood,p.cash])
  }
 }
 return true
 })
 console.log(map,result)
 await page.close()
 }
 }finally{await browser.close()}
})()
