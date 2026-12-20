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
  console.log(map,await page.evaluate(()=>{
   lab.f0=lab.f4=lab.f5=true
   const check=(ok,msg)=>{if(!ok)throw Error(msg+' / '+p.stamina)}
   const origin={x:p.x,y:p.y}
   keys.d=true
   for(let i=0;i<80;i++)tick(.01)
   check((p.stamina??100)===100,'running spent stamina')
   keys.d=false
   Object.assign(p,origin)
   const key=['d','s','a','w'].find((k,j)=>{
    for(let i=1;i<=66;i++)if(playerBlocked(p.x+i*Math.cos(j*pi/2),p.y+i*Math.sin(j*pi/2)))return false
    return true
   })
   check(key,'no lane');keys[key]=true
   const ctrl=()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Control',ctrlKey:true}))
   ctrl();ctrl()
   check(p.slide&&p.stamina===78,'Ctrl')
   advanceSlide(.2)
   check(!p.slide&&Math.abs(dist(p,origin)-64)<.01,'distance')
   ctrl();check(!p.slide&&p.stamina===78,'cooldown')
   const start=time
   for(let i=0;i<130;i++)tick(.01)
   check(p.stamina===78,'early recovery')
   time=start+8;recoverStamina(.01)
   check(p.stamina===78,'delay boundary')
   for(let i=0;i<100;i++)tick(.01)
   check(Math.abs(p.stamina-79)<1e-6,'recovery while running');keys[key]=false
   profile.exp=500
   check(buySkill('m_speed'),'prerequisite')
   for(let j=1;j<=4;j++)check(buySkill('m_endurance')&&staminaRate()===1+.25*j,'skill rank')
   for(let j=1;j<=3;j++){
    choices=[perks.find(a=>a[0]==='Catch breath')];mode='perk';choose(0)
    check(staminaDelay()===8-j,'perk rank')
   }
   exert('melee');time+=5;recoverStamina(.1)
   check(Math.abs(p.stamina-67)<1e-6,'new cooldown')
   time+=1;recoverStamina(1)
   check(Math.abs(p.stamina-69)<1e-6,'stacked recovery')
   p.stamina=100;swingWeapon();swingWeapon()
   check(p.stamina===88,'melee')
   const original=interactable,gate={x:p.x+45,y:p.y,h:0,v:true,window:true}
   interactable=()=>gate
   p.cash=0;interact();check(p.stamina===88,'failed build')
   p.cash=2000;interact();check(gate.h&&p.stamina===73,'build')
   gate.h--;interact();check(p.stamina===73,'repair')
   interact();check(gate.reinforced&&p.stamina===58,'reinforce')
   interactable=original
   const spot=vaultSpot
   vaultSpot=()=>null;vaultOver();check(p.stamina===58,'failed vault')
   vaultSpot=()=>({x:p.x+40,y:p.y,t:0});vaultOver()
   check(p.vaulting&&p.stamina===40,'vault');vaultSpot=spot
   p.vaulting=null;p.stamina=0;p.nextSlide=0;p.nextMelee=0
   ctrl();swingWeapon()
   check(!p.slide&&!p.stamina&&!p.nextMelee,'empty')
   let stopped=false
   for(const g of doors){
    if(!g.h&&!g.window)continue
    const a=gateStep(g,32,0),b=gateStep(g,-32,0)
    if(playerBlocked(a.x,a.y)||playerBlocked(b.x,b.y)||!playerBlocked(g.x,g.y))continue
    p.x=a.x;p.y=a.y;p.slide={x:(b.x-a.x)/64,y:(b.y-a.y)/64,t:0}
    advanceSlide(.2)
    check(dist(p,a)<32&&!playerBlocked(p.x,p.y),'crossed barrier')
    stopped=true;break
   }
   check(stopped,'no gate tested')
   return 'stamina, slide, collision passed'
  }))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test()
