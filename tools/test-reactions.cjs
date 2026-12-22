const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const map of ['city','westbridge']){
   const page=await browser.newPage({viewport:{width:1440,height:810}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mode==='play'&&time>.2&&mapName===map,map,{timeout:60000})
   console.log(map,await page.evaluate(map=>{
    lab.f0=lab.f4=lab.f5=true;lab.speed=0
    const [x,y]=map==='city'?[3020,517]:[18200,-2350]
    p.x=x;p.y=y;p.zoom=p.manualZoom=.43;p.torchOff=false
    mouse.x=790;mouse.y=270;ttl=0
    const check=(q,msg)=>{if(!q)throw Error(msg)}
    for(let i=0;i<guns.length;i++){
     const shot={i,ox:x-45,oy:y,force:guns[i][3]}
     const permitted=shotguns.includes(i)||[4,8,11].includes(i)
     check((fullSeparationChance(p,shot)>0)===permitted,guns[i][0])
     if(shotguns.includes(i))check(!fullSeparationChance(p,{...shot,ox:x-200}),'range')
    }
    const spawn=(dx,dy)=>{
     const m=spawnOne(false,false,0,{x:x+dx,y:y+dy,street:true})
     Object.assign(m,{a:pi,h:300,rise:0,security:false,bomber:false,officer:false,helmeted:false})
     return m
    }
    const hit=(m,i,zone)=>directHit(m,{i,x:m.x,y:m.y+4,v:3900,u:0,ox:x,oy:y,vol:{hits:new Map()}},zone)
    const limp=spawn(94,-47),arm=spawn(124,5),crawl=spawn(78,50)
    const speed=mobility(limp)
    hit(limp,0,'legs');check(limp.limpSide&&mobility(limp)<speed&&limp.k!==2,'limp')
    hit(arm,5,1);check(arm.wounded&1,'arm')
    hit(crawl,2,'legs');check(crawl.k===2&&crawl.shove>0,'shotgun')
    for(const m of [arm,limp,crawl])m.flash=0
    draw(time)
    window.scene={hit,spawn}
    return guns.length+' weapons checked'
   },map))
   const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,id+'-'+map+'.png')})}
   await shot('reactions')
   await page.evaluate(()=>{
    const {hit,spawn}=scene
    const m=spawn(58,-7);m.h=1
    hit(m,2,'torso')
    if(m.h>0||!p.splashed)throw Error('close kill')
    z=z.filter(q=>q.h>0)
    for(let n=0;n<10;n++)tick(.015)
    draw(time)
   })
   await shot('shotgun')
   await page.evaluate(()=>{
    time+=1;draw(time)
    if(!bodies.at(-1).meal)throw Error('no settled pose')
   })
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
