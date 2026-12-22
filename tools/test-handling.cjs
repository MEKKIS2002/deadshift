const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const map of ['range','city','westbridge']){
   const page=await browser.newPage({viewport:{width:1440,height:810}})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(map=>{enterBase();if(map!=='range')deploy(map)},map)
   await page.waitForFunction(map=>mode==='play'&&time>.2&&(map==='range'?inBase():mapName===map),map,{timeout:60000})
   console.log(map,await page.evaluate(map=>{
    muted=true;lab.f0=lab.f4=lab.f5=true;lab.speed=0
    const [x,y]=map==='range'?[BX+1550,BY+785]:map==='city'?[3020,517]:[18200,-2350]
    Object.assign(p,{x,y,zoom:.28,manualZoom:.28,torchOff:false})
    mouse.x=810;mouse.y=270;ttl=0
    const check=(ok,msg)=>{if(!ok)throw Error(msg)}
    const arm=(i,ammo)=>{
     cancelReload();p.gun=i;p[slotOf(i)]=i;p.ammo[i]=ammo;p.reserve[i]=200;p.switched=-5;p.kick=0
    }
    const mags=()=>fragments.filter(f=>f.look?.mag).length
    arm(0,5);arm(5,0);reload()
    const empty=p.re
    p.re*=.68;advanceReloadAudio(5)
    check(mags()===1,'mag did not drop')
    equip(0);check(!p.re&&!p.reloadAudio&&p.ammo[5]===0&&p.reserve[5]===200,'interrupt')
    equip(5);time+=1;reload();p.re=.001;tick(.005)
    check(mags()===1&&p.ammo[5]===cap(5)&&p.reserve[5]===200-cap(5),'duplicate or transfer')
    arm(5,7);reload();check(p.re<empty,'tactical timing')
    p.re=.001;tick(.005);check(mags()===1,'tactical dropped magazine')
    check(raiseTime(7)>raiseTime(5)&&raiseTime(5)>raiseTime(0),'weight')
    for(let i=0;i<guns.length;i++)for(const ammo of [0,1]){
     arm(i,ammo);reload()
     if(!p.re)continue
     const a=p.reloadAudio
     for(const t of [.15,.32,.5,.82,.95]){
      p.re=a.duration*(1-t)
      const pose=reloadPose(i,(x,y)=>[x,y],[14,0])
      check(pose.pos.every(Number.isFinite),'bad hand position '+i)
      if(t===.82&&a.feed==='mag')check(!!pose.rack===!ammo,'chamber '+i)
     }
    }
    arm(5,30)
    const previous=highBlocked
    try{
     p.flare=-1;fire=false
     highBlocked=(u,v)=>u>p.x+19
     heroPosture(.18);check(p.wallReady>.9,'wall pose')
     highBlocked=()=>false
     heroPosture(.18);check(p.wallReady<.1,'wall release')
    }finally{highBlocked=previous}
    for(let j=0;j<6;j++){time+=.1;shotEffect(5)}
    check(motes.some(f=>f.kind===8),'smoke')
    time+=2;motes.length=fragments.length=0;p.flare=0;shake=0
    window.armPreview=arm
    return guns.length+' guns, timing, cancellation and smoke passed'
   },map))
   const [i,t]=map==='range'?[20,.38]:map==='city'?[5,.32]:[2,.5]
   await page.evaluate(([i,t])=>{
    armPreview(i,0);reload()
    const duration=p.re
    for(let j=0;j<30;j++)tick(duration*t/30)
    p.zoom=.28;draw(time)
   },[i,t])
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'handling-'+map+'.png')})
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
