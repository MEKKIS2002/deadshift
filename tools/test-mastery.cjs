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
    await page.waitForTimeout(650)
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+name+'.png')})
   }
   await page.evaluate(map=>{
    muted=true;lab.speed=0
    const [x,y]=map==='city'?[3020,517]:[18200,-2350]
    p.x=x;p.y=y;mouse.x=820;mouse.y=270;p.zoom=p.manualZoom=.41;p.torchOff=false;ttl=0
    for(let j=0;j<25;j++)tick(.005)
    profile.mastery={}
    resetFeedback()
    for(let j=0;j<5;j++){
     const m=spawnOne(false,false,0,{x:x+78+j*10,y:y+j*3,street:true})
     m.h=1
     const b={i:0,v:1,u:0,zone:'head',hitPart:'head',vol:{},ox:x,oy:y}
     hurt(m,100,false,b);hurt(m,100,false,b)
    }
    if(serviceRecord(0).kills!==5||serviceRecord(0).special!==5)throw Error(JSON.stringify(profile.mastery))
    if(combatCue.count!==5)throw Error('chain '+combatCue.count)
    time+=.3;draw(time)
   },map)
   await shot('chain')
   await page.evaluate(()=>{
    for(let n=5;n<25;n++)recordGunKill(0,p,{vol:{},hitPart:'head'})
    if(serviceRank(serviceRecord(0))!==1)throw Error('rank')
    saveService()
    if(JSON.parse(localStorage[PROFILE_KEY]).mastery[0].kills!==25)throw Error('save')
    enterBase()
    recordGunKill(0,p,{vol:{}})
    if(serviceRecord(0).kills!==25)throw Error('safehouse kill')
    const s=stores()
    for(const [i,kills,heads,special,finish] of [[26,538,174,98,4],[8,286,123,65,3],[5,197,47,48,2],[2,72,19,31,1]]){
     profile.mastery[i]={kills,heads,special,best:12,finish}
     s.stock.push(i);s.stockFits.push(null);s.stockBought.push(false)
    }
    stashPage('Weapons')
   })
   await shot('armory')
   await page.getByRole('button',{name:'Mastery',exact:true}).click({timeout:3000})
   await page.locator('.stampGun input').fill('FOX7',{timeout:3000})
   await page.locator('.stampGun button').click({timeout:3000})
   assert.equal(await page.evaluate(()=>engraving(26)),'FOX7')
   await shot('master')
   await page.evaluate(()=>masteryPage(8))
   await shot('progress')
   assert.ok(await page.evaluate(()=>{
    const canvas=layer.querySelector('.serviceWall .pixelGun')
    return canvas.width===320&&canvas.height===180&&getComputedStyle(canvas).imageRendering==='pixelated'&&canvas.getContext('2d').getImageData(0,0,320,180).data.some(v=>v)
   }))
   await page.getByRole('button',{name:'Inspect',exact:true}).click({timeout:3000})
   await page.evaluate(()=>{
    setServiceFinish(8,4)
    if(serviceRecord(8).finish!==3)throw Error('locked finish')
    setServiceFinish(8,2)
    if(serviceRecord(8).finish!==2)throw Error('apply')
   })
   assert.deepEqual(errors,[])
   console.log(map,'passed')
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
