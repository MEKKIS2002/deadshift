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
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
  await page.goto(pathToFileURL(path.resolve(__dirname,'..','index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  const map=process.argv[2]||'city'
  const shot=async tag=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(450)
   await page.screenshot({path:path.join(process.env.SHOTS,tag+'.png')})
  }
  await page.evaluate(()=>{
   enterBase();stores().ranks={6:3};profile.coins=1400;quartermaster('field');qmPick(2)
  })
  await shot('field-gear')
  await page.evaluate(map=>{
   selectField(2);selectField(3);selectField(4)
   if(packLimit()!==7||profile.coins!==705)throw Error('Field purchase failed')
   profile.kit.armor={vest:3,helmet:3};profile.kit.gear={vest:wearable('vest',2),helmet:wearable('helmet',2)}
   if(!profile.kit.gear.vest)throw Error('Missing armor roll')
   deploy(map)
  },map)
  await page.waitForFunction(map=>mapName===map&&time>.15&&wave===1,map,{timeout:60000})
  console.log(await page.evaluate(()=>{
   if(!fieldActive(3)||bagSize()<7||!p.kit.vest)throw Error('Gear not deployed')
   const g=p.kit.vest,h=g.life
   const damage=absorbHit(20)
   if(damage>=13||plateSet(g)[0]!==29||Math.abs(h-g.life-10.4)>.01)throw Error('Absorption')
   absorbHit(90)
   if(plateSet(g)[0]!==0||plateSet(g)[1]!==36)throw Error('Plate spillover')
   p.scrap=30;repairWear(g)
   if(plateSet(g)[0]!==36)throw Error('Plate repair')
   lab.f4=true;lab.f5=true;ttl=0
   let spot
   for(let a=0;a<6.28;a+=.1){
    const q={x:p.x+105*Math.cos(a),y:p.y+105*Math.sin(a),street:true}
    if(crewClear(p,q)){spot=q;break}
   }
   const m=spawnOne(false,false,8,spot)
   const poseNow=pose(m,time),cs=Math.cos(poseNow.angle),sn=Math.sin(poseNow.angle)
   const bullet=(x,y)=>({x:poseNow.x+((x+poseNow.bob)*cs-y*sn)*poseNow.scale,y:poseNow.y+((x+poseNow.bob)*sn+y*cs)*poseNow.scale,v:-cs,u:-sn,i:0,ox:p.x,oy:p.y})
   const b=bullet(16,0)
   if(hitZone(m,b)!=='shield'||hitZone(m,bullet(-14,6))!=='legs')throw Error('Hitbox')
   directHit(m,b,'shield')
   if(!b.dead||m.shield>=135||m.h!==105)throw Error('Shield failed')
   const rear={...b,v:cs,u:sn,dead:false}
   if(riotFront(m,rear)||hitZone(m,rear)==='shield')throw Error('Rear blocked')
   const other=spawnOne(false,false,8,{...spot})
   directHit(other,rear,'torso')
   if(other.h>=105)throw Error('No damage')
   shieldHit(other,b,200)
   if(other.shield)throw Error('Shield intact')
   z.splice(z.indexOf(other),1)
   mouse.x=480+(m.x-p.x)/view();mouse.y=270+(m.y-p.y)/view()
   ttl=0
   return [mapName,m.shield,m.h,bagSize(),loadKg()]
  }))
  await shot('riot-'+map)
  await page.evaluate(()=>inventory(false,p.kit.vest))
  await shot('armor-'+map)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test()
