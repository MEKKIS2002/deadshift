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
   const info=await page.evaluate(map=>{
    muted=true;lab.f0=lab.f4=lab.f5=true;lab.speed=0
    const check=(q,msg)=>{if(!q)throw Error(msg)}
    const arm=i=>{
     p.gun=i;p[slotOf(i)]=i;p.ammo[i]=cap(i);p.reserve[i]=90;p.re=p.kick=0;p.switched=-10
    }
    const step=n=>{for(let j=0;j<n;j++)tick(.005)}
     const [x,y]=map==='city'?[3020,517]:[18200,-2350]
     p.x=x;p.y=y
     const m=spawnOne(false,false,0,{x:x+121,y,street:true})
     m.a=Math.PI;m.h=600
     m.h=1
    arm(map==='city'?8:24)
    mouse.x=820;mouse.y=270;p.torchOff=false;ttl=0
    p.zoom=p.manualZoom=.37
    step(20);draw(time)
    const i=p.gun
    for(let j=0;j<4;j++){
     const n=spawnOne(false,false,0,{x:p.x+98+j*12,y:p.y+(j%2?-1:1)*(25+j*5),street:true})
     n.h=1
     hurt(n,90,false,{i,v:1,u:(n.y-p.y)/100,zone:'head',hitPart:'head',ox:p.x,oy:p.y})
     step(12)
    }
    p.ammo[i]=1
    fireRound(i,guns[i][5],1);step(9);draw(time)
    check(combatCue.count>=4,'missing chain '+combatCue.count)
    check(combatCue.pause>0,'missing pause')
    check(motes.length<=340,'particle budget')
    return {map,chain:combatCue.count,gun:guns[i][0],particles:motes.length}
   },map)
   console.log(info)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'gunplay-'+map+'.png')})
   await page.evaluate(()=>{
    floorGuns.length=0
    const realGlow=glow,colors=[]
    glow=(x,y,r,color)=>colors.push(color)
    try{
     putOnFloor({type:'component',index:3,x:p.x+58,y:p.y,angle:0})
     floorGuns[0].flight.dx=5
     drawFloorGuns();drawFloorHalos()
     if(colors.length||floorHalos.length)throw Error('component glow')
     for(const [j,id] of [0,2,3,5,18].entries()){
      putOnFloor({...treasure(id),x:p.x+65,y:p.y+(j-2)*12},false)
     }
     time+=.6
     drawFloorGuns();drawFloorHalos()
     for(let i=0;i<5;i++)if(!floorHalos.some(q=>q.tier===i)||!haloArt[i])throw Error('missing '+i)
    }finally{glow=realGlow}
    resetFeedback()
    prefs.hitPause=false
    finishCue(p,{i:8},true,0)
    if(combatCue.pause||combatCue.count!==1)throw Error('pause setting or reset')
    time+=2.5
    finishCue(p,{i:8},true,0)
    if(combatCue.count!==1)throw Error('chain timeout')
   })
   assert.deepEqual(errors,[])
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
