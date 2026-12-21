const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  const map=process.argv[2]||'city'
  await page.evaluate(map=>{enterBase();deploy(map)},map)
  await page.waitForFunction(map=>mapName===map&&time>.15&&wave===1,map,{timeout:60000})
  await page.evaluate(()=>{
   lab.f0=true;p.nextEvent=Infinity
   const w=p.weather
   if(!w||w.type!==0)throw Error('Missing drizzle')
   changeFront(w,1);weatherTick(.01)
   if(w.next-time<84||w.type!==1)throw Error('No storm')
   w.strike=time;weatherTick(.01)
   if(!(w.thunder.at>time&&w.thunder.at<time+3.3))throw Error('Invalid thunder delay')
   w.thunder.at=time;weatherTick(.01)
   if(w.thunder)throw Error('Thunder played more than once')
   if(w.strike-time>10)throw Error('No repeat lightning');w.trip=time;weatherTick(.01)
   if(!gridDown(p.x)||current({x:p.x,y:p.y}))throw Error('Grid still online')
   if(mapName==='city'&&gridDown(p.x+2000))throw Error('Nonlocal outage')
   const saved=bank.power
   if(mapName==='westbridge'){
    const before=westMotor
    westBaggageTick(.1)
    if(westMotor!==before)throw Error('Belt still running')
   }
   w.out.until=time;weatherTick(.01)
   if(w.out||saved!==bank.power)throw Error('Power state changed')
   if(mapName==='westbridge'&&saved){
    const before=westMotor;westBaggageTick(.1)
    if(westMotor===before)throw Error('Belt did not restart')
   }
   tripGrid(w);rummage({target:mapName==='westbridge'?bank.gen:precinct.gens[0]})
   if(w.out||bank.power!==saved)throw Error('Generator reset failed')
   bank.power=false
   tripGrid(w);restoreGrid()
   if(bank.power)throw Error('Manual shutdown overridden')
   bank.power=saved
   changeFront(w,2);weatherTick(.01)
   if(w.type!==2)throw Error('Missing fog')
   changeFront(w,3);weatherTick(.01)
   if(w.type!==3)throw Error('Missing clearing')
   w.rain=.13
   for(let i=0;i<180;i++)weatherTick(1/60)
   if(rainPower(time)!==0)throw Error('Still raining')
   changeFront(w,0);weatherTick(.01)
   if(rainPower(time)<=0)throw Error('Rain did not return')
  })
  if(process.env.SHOTS){
   for(const kind of ['storm','fog','clear','lit','outage']){
    await page.evaluate(kind=>{
     const airport=mapName==='westbridge',indoor=kind==='lit'||kind==='outage'
     const [x,y]=airport?(indoor?[18200,-2350]:[19020,-3170]):(indoor?[9820,-1100]:[3020,517])
     outer:for(let r=0;r<300;r+=10)for(let i=0;i<16;i++){
      const a=x+r*Math.cos(i*pi/8),b=y+r*Math.sin(i*pi/8)
      if(!blocked(a,b,14)&&!!inside(a,b)===indoor){p.x=a;p.y=b;break outer}
     }
     mouse.x=740;mouse.y=204
     const w=p.weather
     w.type=kind==='clear'?3:kind==='fog'?2:1;w.next=w.trip=w.strike=Infinity
     w.rain=frontsByType[w.type].rain;w.fog=frontsByType[w.type].fog
     stormTime=-100;ttl=0
     if(kind==='outage')tripGrid(w)
    },kind)
    await page.waitForTimeout(550)
    if(kind==='outage')await page.waitForTimeout(2200)
    if(kind==='storm')await page.evaluate(()=>stormTime=time-.09)
    await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+kind+'.png')})
   }
  }
  assert.deepEqual(errors,[])
  console.log(map,'weather passed')
 }finally{await browser.close()}
}
test()
