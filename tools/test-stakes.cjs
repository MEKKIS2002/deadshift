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
  const shot=async name=>{
   if(!process.env.SHOTS)return
   await page.waitForTimeout(650)
   await page.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
  }
  await page.evaluate(()=>{enterBase();stakeGuide()})
  await page.waitForFunction(()=>[...document.querySelectorAll('.stakes img')].filter(i=>i.naturalWidth>10).length===6)
  await shot('high-stakes')
  assert.ok(await page.evaluate(()=>document.querySelector('.stakes article:last-child').getBoundingClientRect().right<document.querySelector('.stakes aside').getBoundingClientRect().left))
  await page.evaluate(map=>{play();deploy(map)},map)
  await page.waitForFunction(map=>mapName===map&&time>.15&&wave===1,map,{timeout:60000})
  console.log(map,await page.evaluate(()=>{
   lab.f0=lab.f4=lab.f5=true
   if(p.strongrooms.length!==2)throw Error('Missing locks '+JSON.stringify(p.strongrooms.map(r=>r.code)))
   for(const r of p.strongrooms){
    toggleDoor(r.gate)
    if(!r.gate.h)throw Error('Free entry')
   }
   for(const r of p.strongrooms){
    rollRoomKey({name:'Locker'},0)
    const key=floorGuns.find(q=>q.type==='key'&&stakeRoom(q.code))
    if(!key)throw Error('No key')
    keyPickup(key)
   }
   const r=p.strongrooms[0],g=r.gate,a=gateStep(g,-r.side*44,0)
   p.x=a.x;p.y=a.y;mouse.x=480+(g.x-p.x)/view();mouse.y=270+(g.y-p.y)/view();ttl=0
   return [p.strongrooms.map(r=>r.code),promptFor(g)]
  }))
  await shot(map+'-lock')
  await page.evaluate(()=>{
   for(const r of p.strongrooms){
    toggleDoor(r.gate)
    if(r.gate.h||r.uses!==1)throw Error('Unlock '+r.code)
    const q=r.box
    let spot
    for(let j=0;j<24;j++){
     const a=j*pi/12,b={x:q.x+44*Math.cos(a),y:q.y+44*Math.sin(a)}
     if(!playerBlocked(b.x,b.y)&&clearRoute(b,q)){spot=b;break}
    }
    if(!spot)throw Error('No case approach')
    Object.assign(p,spot)
    mouse.x=480+(q.x-p.x)/view();mouse.y=270+(q.y-p.y)/view()
    if(r!==p.strongrooms.at(-1)){openStrongroom(r);if(!r.open)throw Error('Sealed')}
   }
   ttl=0
  })
  await shot(map+'-case')
  await page.evaluate(()=>{
   const r=p.strongrooms.at(-1)
   if(interactable(true)!==r.box)throw Error('Case interaction')
   interact(true);if(!r.open)throw Error('Case failed')
   bankRoomKeys()
   if(keyCabinet()[r.code]!==1)throw Error('Key not saved')
   for(const [j,s] of signatures.entries()){
    const id=j+signatureStart
    if(rarity(id)!==rarities[4]||rarities.some(a=>a.ids.includes(id)))throw Error('Loot pool')
    p.signatureRolls.clear()
    if(!signatureDrop(j,.2,0)||signatureDrop(j,.2,0))throw Error('Roll')
    recoverWeapon(floorGuns.at(-1))
    if(p.gun!==id||!Number.isFinite(reserveMax(id)))throw Error('Install')
    for(const a of parts)compatible(a,id)
    for(let k=0;k<6;k++)fireRound(id,guns[id][5],1)
    if(!j&&!shots.at(-1).vol.collector)throw Error('Sixth shot')
   }
   recoverRaidGear({kept:[]})
   if(!stores().stock.includes(signatureStart+5))throw Error('Extraction')
  })
  await page.waitForTimeout(400)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test()
