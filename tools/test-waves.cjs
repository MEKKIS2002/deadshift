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
   const shot=async name=>{
    await page.waitForTimeout(1150)
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+name+'.png')})
   }
   await page.evaluate(map=>{
    muted=true;lab.speed=0;lab.f0=lab.f4=lab.f5=true
    const [x,y]=map==='city'?[3020,517]:[18200,-2350]
    p.x=x;p.y=y;mouse.x=908;mouse.y=270;p.zoom=p.manualZoom=.41;p.torchOff=false;ttl=0
    for(let j=0;j<25;j++)tick(.005)
    floorGuns.length=0
    for(const [j,id] of [1,2,3,5,18].entries())putOnFloor({...treasure(id),x:x+45+j*23,y:y+9*Math.sin(j*1.5),angle:0},false)
    time+=4;wave=map==="city"?10:20;rest=35+wave;completeWave();time+=.54;draw(time)
   },map)
   await shot('loot')
   await page.evaluate(()=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)}
    check(floorHalos.length===5,'halos '+floorHalos.length)
    for(const n of [wave,30-wave]){
     if(n!==wave){wave=n;completeWave()}
     const cache=caches.find(q=>q.milestone===n)
     const before=floorGuns.length
     collect(cache);collect(cache)
     check(floorGuns.length-before===(n===20?3:2),'cache quantity')
    }
    for(const n of [30,40,50]){
     wave=n;completeWave();check(profile.waveAwards[n],'unlock')
    }
    check(outpost().decor.some(q=>q.id===10),'trophy')
    decorSprite(10)
    const s=stores()
    s.parts=15;s.materials.fill(1)
    check(blueprintBench(s,'').includes('Craft AWM'),'blueprint')
    for(const n of [5,15,25]){
     wave=n;queue=[];completeWave();upgrade()
     check(choices.every(a=>traitTier(a)>=waveAwards[n][2]),'grade '+n)
    }
   })
   await shot('draft')
   await page.evaluate(()=>{
    const s=stores(),before=s.stock.length
    benchMode=2;forgeWaveRifle()
    if(s.stock.length!==before+1||s.stock.at(-1)!==8||s.parts!==0)throw Error('craft')
    enterBase();bathroomMirror()
    if(!layer.querySelector('[title="Rescue orange"]'))throw Error('jacket')
   })
   assert.deepEqual(errors,[])
   console.log(map,'passed')
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
