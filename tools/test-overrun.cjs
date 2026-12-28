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
   const result=await page.evaluate(map=>{
    muted=true;lab.speed=0;lab.f5=true;z=[];loot.length=0
    const [x,y]=map==='city'?[3020,517]:[18200,-2350]
    p.x=x;p.y=y;mouse.x=860;mouse.y=270;p.zoom=p.manualZoom=.33;ttl=0
    const spawn=(dx,dy)=>{
     const m=spawnOne(false,false,0,{x:x+dx,y:y+dy,street:true})
     Object.assign(m,{x:x+dx,y:y+dy,a:Math.PI,h:100,rise:0,k:0,s:55})
     return m
    }
    for(let j=0;j<100;j++)spawn(82,0)
    for(let j=0;j<120;j++){time+=.025;separateInfected()}
    const unique=new Set(z.map(m=>Math.round(m.x)+','+Math.round(m.y))).size
    if(unique!==100)throw Error('stacking '+unique)
    z=[];const killer=spawn(22,0);spawn(85,-32);spawn(65,45);spawn(130,0)
    p.ranks['Dead Man’s Switch']=1;p.h=0;end(killer)
    if(!p.lastChance||p.fallen)throw Error('last chance')
    p.lastChance=null;p.h=0;const runs=profile.runs
    end(killer);end(killer)
    if(mode!=='dying'||profile.runs!==runs+1)throw Error('death count')
    return {unique,runs}
   },map)
   const snap=async name=>{
    if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,map+'-'+name+'.png')})
   }
   await page.waitForTimeout(770);await snap('fall')
   await page.waitForTimeout(1450);await snap('feed')
   const eating=await page.evaluate(()=>z.filter(m=>m.feast&&m.biting>time).length)
   console.log(map,result,eating)
   assert.ok(eating>0)
   await page.waitForFunction(()=>mode==='end',null,{timeout:5000})
   await page.waitForTimeout(1200);await snap('end')
   await page.getByRole('button',{name:'Back to safehouse'}).click({timeout:2000})
   assert.ok(await page.evaluate(()=>inBase()&&!p.fallen))
   assert.deepEqual(errors,[])
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
