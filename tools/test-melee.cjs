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
   await page.waitForFunction(map=>mode==='play'&&time>.18&&mapName===map,map,{timeout:60000})
   console.log(map,await page.evaluate(map=>{
    lab.f0=lab.f4=lab.f5=true;lab.speed=0
    const check=(ok,msg)=>{if(!ok)throw Error(msg)}
    const [x,y]=map==='city'?[3020,517]:[18200,-2350]
    p.x=x;p.y=y;p.zoom=p.manualZoom=.37
    mouse.x=820;mouse.y=270;ttl=0
    const m=spawnOne(false,false,0,{x:x+43,y,street:true})
    m.a=Math.PI;m.h=600;m.rise=0
    // Knockdowns replace shove with a fall. Isolate the shove path here.
    knockChance=()=>0
    draw(time)
    const strike=heavy=>{
     p.melee={index:9,uses:30};p.stamina=100
     window.dispatchEvent(new KeyboardEvent('keydown',{key:'v',shiftKey:heavy}))
     window.dispatchEvent(new KeyboardEvent('keyup',{key:'v'}))
     check(p.attack?.heavy===heavy&&p.stamina===(heavy?76:88),'input or cost')
     const hp=m.h
     time+=p.attack.impact-.001;meleeTick(.001)
     check(m.h===hp,'early damage')
     time+=.002;meleeTick(.002)
     check(m.h<hp&&p.melee.uses===29,'no contact')
     meleeTick(.002);check(p.melee.uses===29,'double contact')
     return [hp-m.h,m.shove]
    }
    const light=strike(false)
    time+=2;m.x=x+43;m.y=y;m.shove=0
    const heavy=strike(true)
    check(heavy[0]>light[0]&&heavy[1]>light[1],'heavy damage and knockback')
    draw(time)
    return {light,heavy}
   },map))
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'melee-'+map+'.png')})
   await page.evaluate(()=>{
    for(let index=0;index<meleeGear.length;index++){
     time+=2;p.stamina=100;p.melee={index,uses:5};swingWeapon(true)
     time+=p.attack.impact*.65;draw(time)
     time+=p.attack.impact*.35+.05;draw(time)
    }
   })
   await page.evaluate(()=>{
    time+=2;p.stamina=23;p.nextMelee=0;swingWeapon(true)
    if(p.stamina!==23||p.nextMelee)throw Error('failed heavy cost')
    ttl=0;p.stamina=100;p.vault=3
    for(const g of doors){
     if(!g.window||g.h)continue
     const from=gateStep(g,-22,0),to=gateStep(g,22,0)
     if(playerBlocked(from.x,from.y)||playerBlocked(to.x,to.y))continue
     g.glass=false;p.x=from.x;p.y=from.y
     vaultWindow(g)
     if(!p.vaulting)continue
     advanceVault(.15);draw(time)
     if(p.lift<12)throw Error('vault pose')
     return
    }
    throw Error('no vault found')
   })
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'vault-'+map+'.png')})
   await page.evaluate(()=>{
    advanceVault(.16);time+=.09;draw(time)
    if(p.vaulting||p.lift||!p.landed||playerBlocked(p.x,p.y))throw Error('landing')
    keys.d=true;keys.w=false;p.slide={x:0,y:-1,t:0}
    advanceSlide(.01)
    if(p.slide&&p.slide.x<=0)throw Error('steering')
   })
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
