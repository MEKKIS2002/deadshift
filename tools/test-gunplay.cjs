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
  for(const map of ['range','city','westbridge']){
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(map=>{enterBase();if(map!=='range')deploy(map)},map)
   await page.waitForFunction(map=>mode==='play'&&time>.18&&(map==='range'?inBase():mapName===map),map,{timeout:60000})
   const info=await page.evaluate(map=>{
    muted=true;lab.f0=lab.f4=lab.f5=true;lab.speed=0
    const check=(q,msg)=>{if(!q)throw Error(msg)}
    const arm=i=>{
     p.gun=i;p[slotOf(i)]=i;p.ammo[i]=cap(i);p.reserve[i]=90;p.re=p.kick=0;p.switched=-10
    }
    const step=n=>{for(let j=0;j<n;j++)tick(.005)}
    if(map==='range'){
     p.x=BX+1550;p.y=BY+785
     guns.forEach((g,i)=>check(fireProfile(i)?.length===5,g[0]))
     check(fireProfile(27)[1]>fireProfile(26)[1],'Vector recovery')
     check(fireProfile(26)[2]>fireProfile(5)[2],'AKM drift')
     markStrike('legs');check(hitKind==='legs','leg marker')
     markStrike('head',true);markStrike('torso')
     check(critical&&lethal,'pellet overwrote lethal headshot')
     marker=0
     arm(24);fireRound(24,16,2)
     check(!fragments.some(f=>f.type==='shell'),'early ejection')
     reload();p.re=.001;step(1)
     check(fragments.filter(f=>f.look==='hull').length===2,'double barrel reload')
     arm(5);p.mods[5].push('silencer');shotEffect(5)
     check(!p.flare,'suppressed flash');p.mods[5].pop()
     fragments=[];shots=[];motes.length=0;traces.length=0
    }else{
     const [x,y]=map==='city'?[3020,517]:[18200,-2350]
     p.x=x;p.y=y
     const m=spawnOne(false,false,0,{x:x+121,y,street:true})
     m.a=Math.PI;m.h=600
     if(map==='westbridge')makeRiot(m)
    }
    arm(map==='range'?2:map==='city'?26:5)
    mouse.x=820;mouse.y=270;p.torchOff=false;ttl=0
    p.zoom=p.manualZoom=.37
    step(20);draw(time)
    const i=p.gun
    if(map==='range'){
     fireRound(i,guns[i][5],1);step(170)
    }
    fireRound(i,guns[i][5],1);step(8)
    check(fragments.some(f=>f.type==='shell'),'no casing')
    if(map==='range')check(p.rangeHits>0,'no target hit')
    if(map==='westbridge')check(hitKind==='shield','riot shield marker')
    return {map,hits:p.rangeHits,hitKind,marker,flash:p.flare,gun:guns[i][0]}
   },map)
   console.log(info)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'gunplay-'+map+'.png')})
   assert.deepEqual(errors,[])
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
