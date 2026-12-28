const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const map of ['city','westbridge']){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  await page.evaluate(map=>{enterBase();deploy(map)},map)
  await page.waitForFunction(map=>mapName===map&&wave===1&&time>.2,map,{timeout:60000})
  await page.evaluate(()=>{
   lab.speed=0;lab.f5=true;muted=true;ttl=0;z=[]
   Math.random=seeded(921)
   const [x,y]=mapName==='city'?[3020,517]:[18200,-2350]
   Object.assign(p,{x,y,zoom:.34,manualZoom:.34,torchOff:false})
   lookX=lookY=0;mouse.x=895;mouse.y=245
   window.walker=(dx,dy)=>{
    const m=spawnOne(true,false,0,{x:x+dx,y:y+dy,street:true})
    Object.assign(m,{x:x+dx,y:y+dy,k:0,rise:0,h:60,a:pi,tracking:true,security:false,recovery:0})
    Object.assign(m.look,{decay:3,art:null})
    return m
   }
   const m=walker(61,0)
   for(let i=0;i<100&&!m.rushAttack;i++){m.rushCheck=0;rushTick(m,61,.01)}
   if(!m.rushAttack)throw Error('lunge start')
   time+=.38; rushTick(m,61,.01)
   walker(91,-29);walker(117,24)
   draw(time)
  })
  const shot=async name=>{
   await page.waitForTimeout(200)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+name+'.png')})
  }
  await shot('rush')
  await page.evaluate(()=>{
   const m=z[0],hp=p.h
   p.y+=40
   for(let j=0;j<30&&m.rushAttack;j++){time+=.01;rushTick(m,dist(m,p),.01)}
   if(m.rushAttack||p.h!==hp||!m.recovery)throw Error('sidestep')
   p.y-=40;z=[]
   const g=walker(23,0)
   for(let j=0;j<100&&!p.grabber;j++)tryGrab(g)
   if(grapplePace()>=1)throw Error('grab')
   p.nextMelee=0;p.stamina=100;swingWeapon();time+=.32;meleeTick(.01)
   if(grapplePace()!==1)throw Error('shove')
   z=[];time+=1
   for(const [x,y] of [[64,-21],[100,1],[66,22]])walker(x,y)
   time+=.01;fallenCivilian({x:p.x+76,y:p.y,a:1.8})
   for(const n of z)for(let i=0;i<26;i++)chase(n,.01)
   if(z.filter(n=>n.biting>time).length<2)throw Error('feeding')
   draw(time)
  })
  await shot('feeding')
  await page.evaluate(()=>{
   const n=z[0]
   explode({x:n.x-32,y:n.y},42,1)
   if(!n.dazedUntil||n.feast)throw Error('blast')
   z=[];const m=walker(60,0),before=kills
   const random=Math.random
   Math.random=()=>.01
   hurt(m,61,false,{i:0,v:1,u:0,hitPart:'torso'})
   Math.random=random
   if(!m.playedDead||m.h!==1||before!==kills)throw Error('false death')
   p.casualty=null;blasts.length=0;shake=0
   for(let j=0;j<100;j++){time+=.01;tripTick(m,.01)}
   draw(time)
  })
  await shot('fallen')
  await page.evaluate(()=>{
   const m=z[0]
   for(let j=0;j<1000&&m.trip;j++)tripTick(m,.01)
   if(m.trip)throw Error('rise')
   const gate=doors.find(g=>g.h&&!g.auto&&!g.window&&!blocked(...Object.values(gateStep(g,15,0)),10))
   if(!gate)throw Error('no door')
   Object.assign(m,gateStep(gate,15,0))
   Object.assign(p,gateStep(gate,-15,0))
   const [,,nx,ny]=gateAxis(gate)
   m.rushAttack={at:time-.4,dx:-nx,dy:-ny}
   rushTick(m,30,.08)
   if(gateLocal(gate,m.x,m.y)[0]<0)throw Error('door bypass')
  })
  if(errors.length)throw Error(errors[0])
  console.log(map,'passed')
  await page.close()
 }
 }finally{await browser.close()}
})()
