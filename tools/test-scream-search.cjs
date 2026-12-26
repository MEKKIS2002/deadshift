const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e.message);errors.push(e.message)})
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined'&&typeof enterBase==='function')
 await page.evaluate(()=>enterBase())
 for(const id of ['city','westbridge']){
  await page.evaluate(id=>{play();deploy(id)},id)
  await page.waitForFunction(id=>mapName===id&&time>.2&&wave===1,id,{timeout:60000})
  const shot=async key=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,id+'-'+key+'.png')})}
  await page.evaluate(()=>{
   lab.f0=lab.f4=lab.f5=true;lab.speed=0;z=[]
   p.manualZoom=p.zoom=.58
   const start=mapName==='city'?{x:3020,y:517}:{x:18200,y:-2350}
   Object.assign(p,start)
   for(let i=0;i<16;i++){
    const a=i*pi/8,q={x:p.x+115*Math.cos(a),y:p.y+115*Math.sin(a),street:true}
    if(blocked(q.x,q.y,10)||!line(p,q)||!clearRoute(p,q))continue
    mouse.x=480+Math.cos(a)*200;mouse.y=270+Math.sin(a)*200
    const m=spawnOne(false,false,10,q)
    m.tracking=true;lastShadow='';prepareView()
    screamerTick(m,115,.01)
    if(!m.inhaleUntil||m.screamed)throw Error('warning')
    time+=.49;screamerTick(m,115,.01)
    if(!m.screamed||!p.screamShock)throw Error('scream')
    time+=.31;draw(time);return
   }
   throw Error('no lane')
  })
  await shot('screamer')
  console.log(id,await page.evaluate(()=>{
   z=[];time+=3
   for(const f of furnitureLoot){
    if(f.looted||f.onSearch||f.cache||f.vaultLoot||!f.w||!f.h)continue
    for(let i=0;i<4;i++){
     const a=i*pi/2,x=f.x+(f.w/2+24)*Math.cos(a),y=f.y+(f.h/2+24)*Math.sin(a)
     if(playerBlocked(x,y))continue
     Object.assign(p,{x,y})
     const q=searches().find(q=>q.target===f)
     if(!q)continue
     mouse.x=480-210*Math.cos(a);mouse.y=270-210*Math.sin(a)
     lastShadow='';prepareView()
     const n=drops.length+floorGuns.length
     rummage(q)
     if(drops.length+floorGuns.length===n)break
     for(let j=0;j<28;j++){lab.speed=1;tick(1/120)}
     lab.speed=0;draw(time)
     if(!f.looted||p.screamShock)throw Error('failed search or shock timeout')
     return f.name
    }
   }
   throw Error('no furniture')
  }))
  await shot('search')
  await page.evaluate(()=>{lab.speed=1;enterBase()})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
