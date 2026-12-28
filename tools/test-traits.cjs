const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=fn=>raf(t=>{if(!window.manual||fn!==window.frame)fn(t)})
  })
  await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  for(const map of ['city','westbridge']){
   await page.evaluate(m=>{enterBase();deploy(m)},map)
   await page.waitForFunction(m=>mapName===m&&wave===1&&time>.2,map,{timeout:60000})
   const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+map+'-'+id+'.png'})}
   console.log(map,await page.evaluate(()=>{
    window.manual=true;z=[];lab.f0=lab.f5=lab.used=true
    const check=(ok,msg)=>{if(!ok)throw Error(msg)}
    const orig=Math.random
    Math.random=seeded(83)
    try{
     for(const i of [1,3,4,7]){
      const q={i},pop=Array.from({length:5000},()=>({})),yes=pop.filter(m=>respondsTo(m,q))
      check(Math.abs(yes.length/5000-(i===7?.9:.8))<.025&&yes.every(m=>respondsTo(m,q))&&pop.filter(m=>respondsTo(m,q)).length===yes.length,'lure rate '+i)
     }
    }finally{Math.random=orig}
    const card=name=>perks.find(a=>a[0]===name)
    const take=(name,n=1)=>{while(n--)grantTrait(card(name))}
    for(const a of perks)check(traitGrades.flat().includes(a[0])&&perkSymbol(a),a[0])
    let gate
    for(const g of doors){
     if(g.window||g.cell||g.auto)continue
     const a=gateStep(g,55,0),b=gateStep(g,-55,0)
     if(!!inside(a.x,a.y)===!!inside(b.x,b.y)||playerBlocked(a.x,a.y)||playerBlocked(b.x,b.y))continue
     gate=g;const q=inside(a.x,a.y)?a:b
     p.x=q.x;p.y=q.y;g.h=g.leaf=0
     p.zoom=.45;mouse.x=480+4*(g.x-p.x);mouse.y=270+4*(g.y-p.y)
     break
    }
    p.weather.fog=1;draw(time)
    const risk=p.risk
    setDeal('Redline');check(staminaRate()===6,'Redline');setDeal(null);check(p.risk===risk,'risk')
    take('Catch breath',5);check(staminaDelay()===2,'Delay')
    take('Steady pulse');p.stamina=0;p.lastExertion=time;recoverStamina(1);check(p.stamina===1,'passive')
    take('Second wind');take('Scrap medic');p.h=30
    installWeapon(5,0,0)
    take('Deep pockets');startWaveTraits()
    check(p.stamina===100&&p.h===40&&p.reserve[5]===40,'wave')
    take('Deep pockets');startWaveTraits();check(p.reserve[5]===Math.min(100,reserveMax(5)),'deep pockets')
    take('Fortify');check(p.wall===768,'wall')
    const g=doors.find(q=>!q.wood&&!q.cell&&!q.auto)
    g.h=5;take('Field crew');repairWave();check(g.h===5+Math.round(gateMax(g)*.4),'repair')
    take('Ammo finder',6);check(dropChance()===5.5,'uncapped')
    take('Kickback');check(p.kickback===2,'kickback')
    take('Phase shift');check(p.guard===.2,'phase')
    const primary=mapName==='city'
    take(primary?'Reclaim':'Reserve swap')
    const from=primary?p.side:p.main,to=primary?p.main:p.side
    p.reserve[from]=p.reserve[to]=0
    for(let j=0;j<10;j++)grab({kind:'ammo',slot:primary?0:1,n:1})
    check(p.reserve[from]===8&&p.reserve[to]===2,'conversion')
    take('Relay');check(!p.relay,'relay mission collision')
    for(const interval of [10,9,8]){
     take('Echo shot')
     for(let n=1;n<=interval;n++){
      const old=shots.length
      fireRound(p.gun,1,1)
      check(shots.length-old===(n===interval?2:1),'echo '+interval+' '+n)
     }
    }
    take('Echo shot');check(p.ranks['Echo shot']===3,'echo cap')
    const m=spawnOne(false,false,0,{x:p.x+22,y:p.y,street:true})
    m.rise=0;m.group={leader:{}};m.roamer=true
    const noise={i:3,x:m.x+40,y:m.y,live:true,responses:new WeakMap([[m,true]])}
    deployed.push(noise);chase(m,1/60);check(m.decoy===noise,'horde distraction')
    deployed.pop();m.group=null;m.roamer=false
    let stopped=false;m.bashing=g;m.bashSounds=new Set([{stop(){stopped=true}}])
    hurt(m,999,true)
    check(stopped&&!m.bashing,'sound cleanup')
    return [gate?.x,gate?.y,perks.length]
   }))
   await shot('fog')
   await page.evaluate(()=>{
    const take=name=>grantTrait(perks.find(a=>a[0]===name))
    take('Ice rounds');take('Cold steel');setDeal('Parasite')
    const names=mapName==='city'?['Last Chamber','Blood Trail','Controlled Demolition']:['Dead Man’s Switch','Chain Reaction','Controlled Demolition']
    const pool=names.map(name=>perks.find(a=>a[0]===name))
    if(!pool.every(traitLink))throw Error('link')
    const saved=perks.splice(0,perks.length,...pool)
    wave=22;queue=[false];upgrade()
    perks.splice(0,perks.length,...saved)
   })
   await page.waitForTimeout(1300)
   await shot('synergies')
   await page.evaluate(()=>{
    play()
    const check=(ok,msg)=>{if(!ok)throw Error(msg)}
    for(const name of ['Last Chamber','Blood Trail','Controlled Demolition','Dead Man’s Switch','Chain Reaction'])grantTrait(perks.find(a=>a[0]===name))
    p.ammo[p.gun]=1;p.echoCount=0;shots=[]
    fireRound(p.gun,1,1)
    check(shots.length===2&&shots[0].vol.last&&p.ammo[p.gun]===0,'Double Tap')
    shots=[];z=[];time+=.1
    const spawn=(x,y)=>{
     const m=spawnOne(false,false,0,{x:p.x+x,y:p.y+y,street:true})
     Object.assign(m,{x:p.x+x,y:p.y+y,h:200,hMax:250,rise:0,k:0})
     return m
    }
    const a=spawn(12,0),b=spawn(18,0)
    leaveTrail(a);updateTrails()
    check(b.trip&&!a.trip,'Black Ice')
    blastWall({x:a.x,y:a.y,paid:155})
    check(a.h===128,'Blast Wall '+a.h)
    a.frostUntil=time+2;hurt(a,999,true)
    check(b.frostUntil>time,'Chain Reaction')
    p.h=0;end();check(p.lastChance?.until===time+6,'last chance')
    b.trip=null;b.h=70;p.arc=0;p.swing=time-.2;p.struck=false;p.swingTool=null
    p.attack={heavy:false,profile:[0,0,0,0,1],impact:.1,duration:.4}
    meleeTick(.01);p.swing=null
    check(b.h<=0,'Shatterpoint')
    check(Math.abs(p.lastChance.until-time-6.3)<.001,'Borrowed Time')
    for(let j=0;j<9;j++)hurt(spawn(12,0),999,true)
    check(p.h===30&&!p.lastChance&&!startLastChance(),'one revive')
   })
   if(process.env.SHOTS){
    await page.evaluate(()=>{
     z=[];time+=1;p.traitBursts=[];p.trails=[];p.weather.fog=0
     p.h=p.max;p.zoom=.48;mouse.x=750;mouse.y=270;p.a=0
     if(mapName==='city'){p.x=3020;p.y=517}else{p.x=18200;p.y=-2350}
     const points=[[64,0],[104,-42],[122,15],[84,48],[169,-16]]
     const group=points.map(([x,y])=>{
      const m=spawnOne(false,false,0,{x:p.x+x,y:p.y+y,street:true})
      Object.assign(m,{x:p.x+x,y:p.y+y,rise:0,h:140,hMax:190,k:0})
      return m
     })
     const center=group[0]
     if(mapName==='city'){
      grantTrait(perks.find(a=>a[0]==='Overload'))
      kills=19;hurt(center,500,true)
     }else{
      center.frostUntil=time+2;hurt(center,500,true)
     }
     time+=.09;draw(time)
    })
    await shot('combat')
    await page.evaluate(()=>{
     p.switchUsed=false;p.h=0;end();time+=.15;draw(time)
    })
    await shot('countdown')
    await page.evaluate(()=>{
     time=p.lastChance.until;tick(.01)
     if(mode!=='end')throw Error('Countdown expiry')
    })
   }
   await page.evaluate(()=>{window.manual=false;play()})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
