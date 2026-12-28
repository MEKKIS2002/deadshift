const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const map of ['city','westbridge']){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.error(e)})
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(map=>{enterBase();deploy(map)},map)
  await page.waitForFunction(map=>mode==='play'&&mapName===map&&time>.2,map,{timeout:60000})
  console.log(map,await page.evaluate(()=>{
   lab.speed=0;lab.f5=true;muted=true;z=[];ttl=0
   const g=doors.find(d=>!d.auto&&!d.cell&&!d.steel&&!d.angled&&!d.v&&!d.noBarricade&&!d.window&&
    ![-43,-20,21,46].some(dy=>playerBlocked(d.x,d.y+dy)))
   Object.assign(g,{wood:false,h:0,reinforced:false})
   Object.assign(p,{x:g.x,y:g.y+46,cash:5000,stamina:100,freeActions:8,zoom:.33,manualZoom:.33})
   lookX=lookY=0;mouse.x=480;mouse.y=270-46/view()
   if(interactable()!==g)throw Error('gate focus')
   interact()
   if(!g.h||openSlit(g,0))throw Error('build')
   const m=spawnOne(false,false,0,{x:g.x,y:g.y-16,street:true})
   Object.assign(m,{x:g.x,y:g.y-16,rise:0,a:pi/2,h:100,k:0})
   for(const x of [-31,29,-15,14]){
    const n=spawnOne(false,false,0,{x:g.x+x,y:g.y-28,street:true})
    Object.assign(n,{x:g.x+x,y:g.y-(Math.abs(x)>20?15:35),rise:0,a:pi/2,bashing:g})
   }
   time+=.03; if(!braceGate(m,g,-16))throw Error('pressure')
   p.y=g.y+22
   siegeHit(g,m,-16,0,gateMax(g)*.23)
   if(!openSlit(g,0)||siegePace()===1||openSlit(g,38))throw Error('reach')
   time+=.23
   window.testGate=g
   return [g.x,g.y,movers.filter(q=>q.cabinet).length,movers.filter(q=>q.breakable&&!q.small).length]
  }))
  for(const stage of ['breach','scrap','steel']){
   await page.evaluate(stage=>{
    const g=window.testGate
    if(stage==='scrap'){
     p.y=g.y+46
     const hp=g.h,cash=p.cash
     time=g.repairAfter-.01
     p.crew=40;repairWave();siegeAction(g)
     if(g.h!==hp||p.cash!==cash)throw Error('early repair')
     time=g.repairAfter
     siegeAction(g)
     if(g.h!==gateMax(g)||openSlit(g,0))throw Error('patch')
     siegeAction(g)
     if(g.h!==2*p.wall)throw Error('scrap')
    }
    if(stage==='steel'){
     siegeAction(g)
     if(g.h!==3*p.wall||!siegeReady(g))throw Error('steel')
     siegeHit(g,z[0],-16,0,g.h*.55)
     siegeAction(g)
     if(Math.abs(g.h/gateMax(g)-.45)>.001)throw Error('emergency repair allowed')
     time+=4
     siegeHit(g,z[0],-16,0,10)
     const hp=g.h
     time+=4.99; siegeAction(g)
     if(g.h!==hp)throw Error('timer did not restart')
     time=g.repairAfter; siegeAction(g)
     if(!siegeReady(g))throw Error('repair still blocked')
     g.wood=true;g.leaf=g.h=100;delayRepair(g)
     mouse.y=270-46/view()
     time+=4.99;repairDoor()
     if(g.leaf!==100)throw Error('early door repair')
     time=g.repairAfter;repairDoor()
     if(g.leaf!==gateMax(g))throw Error('door repair still blocked')
     g.wood=false;g.h=gateMax(g)
    }
    draw(time)
   },stage)
   await page.waitForTimeout(220)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+stage+'.png')})
  }
  await page.evaluate(()=>{
   const desk=movers.find(q=>q.cabinet&&moveMotor(q,1,0))
   if(!desk)throw Error('cabinet movement')
   const g=window.testGate
   const sample={...g,x:desk.x,y:desk.y-32,boards:null,reach:null}
   const hp=desk.hp
   siegeHit(sample,z[0],-16,0,20)
   if(desk.hp>=hp||sample.h!==g.h-9)throw Error('bracing')
   const pane=doors.find(q=>q.window&&!q.cell&&!q.auto)
   if(!pane)throw Error('window')
   pane.glass=false;pane.h=0
   siegeAction(pane)
   if(!pane.h)throw Error('window build')
   siegeHit(pane,z[0],-16,0,gateMax(pane)*.22)
   if(!openSlit(pane,0))throw Error('window damage')
   siegeHit(pane,z[0],-16,0,gateMax(pane))
   siegeAction(pane)
   if(pane.h)throw Error('early window rebuild')
   z=[];p.x=desk.x;p.y=desk.y+38;mouse.y=125;mouse.x=480
   draw(time)
  })
  await page.waitForTimeout(180)
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-cabinet.png')})
  if(errors.length)throw Error(errors[0])
  await page.close()
 }
 }finally{await browser.close()}
})()
