// Run with Playwright and Chrome installed. Uses an isolated profile.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

async function test(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined'&&typeof enterBase==='function')
  await page.evaluate(()=>{profile.crew.owned=[0];enterBase()})
  await page.evaluate(()=>{
   for(let r of baseRects.filter(r=>r.low))for(let b of baseRects){
    if(b!==r&&b.x<r.x+r.w&&b.y<r.y+r.h&&b.x+b.w>r.x&&b.y+b.h>r.y)
     throw Error('Overlapping props '+JSON.stringify([r,b]))
   }
   const start=(p.y-BY)*SW+p.x-BX,seen=new Uint8Array(SW*SH),queue=[start]
   seen[start]=1
   for(let i=0;i<queue.length;i++){
    for(let j of [queue[i]+1,queue[i]-1,queue[i]+SW,queue[i]-SW]){
     if(!pads[j]&&!seen[j]){seen[j]=1;queue.push(j)}
    }
   }
   // Some interaction anchors sit on furniture. Reach a walkable tile
   // where the actual interaction wins over every neighbouring prompt.
   for(const s of baseSpots){
    let reached=false
    for(let dy=-s.r;dy<=s.r&&!reached;dy+=4)for(let dx=-s.r;dx<=s.r;dx+=4){
     if(!seen[(s.y+dy-BY)*SW+s.x+dx-BX])continue
     p.x=s.x+dx;p.y=s.y+dy;baseTick(0)
     if(basePrompt===s){reached=true;break}
    }
    if(!reached)throw Error('Unreachable '+s.label)
   }
   for(let [x,y] of [[660,645],[990,510],[1180,470],[1180,645],[760,590],[1085,590],[760,700],[1100,700],[1020,805],[1248,905],[1320,612],[1098,905],[1085,420]]){
    if(!seen[y*SW+x])throw Error('Blocked door '+x+','+y)
   }
   if(seen[1123*SW+796]||walkers.length!==1)throw Error('Perimeter')
   // Face a garage window and project each cut and solid plank onto the street.
   Object.assign(p,{x:BX+450,y:BY+850})
   mouse.x=480;mouse.y=510
   const windowGate=baseWindows.find(w=>w.x===450&&w.y===910).gate
   const mask=baseView(),boards=timber(windowGate).solid
   const visible=u=>c.isPointInPath(mask,BX+450+2*u,BY+970)
   for(let i=0;i<boards.length;i++){
    let [a,b]=boards[i]
    if(visible((a+b)/2))throw Error('View through solid timber')
    if(i&& !visible((boards[i-1][1]+a)/2))throw Error('Blocked plank gap')
   }
   Object.assign(p,{x:BX+796,y:BY+1056})
   for(let y of [510,30]){
    mouse.x=480;mouse.y=y
    if(c.isPointInPath(baseView(),BX+796,BY+1123)!==(y===510))throw Error('Door sight')
   }
  })
  const place=(x,y)=>page.evaluate(([x,y])=>{p.x=BX+x;p.y=BY+y},[x,y])
  await place(620,640)
  await page.keyboard.press('e')
  assert.equal(await page.evaluate(()=>mode==='play'&&!insideVan()),true)
  await page.keyboard.down('a')
  await page.waitForFunction(()=>insideVan()&&basePrompt?.label.includes('Dispatch'),null,{timeout:4000})
  await page.keyboard.up('a')
  await page.keyboard.press('e')
  await page.locator('.mapRow').nth(1).click()
  assert.equal(await page.evaluate(()=>mapSel),'westbridge')
  await page.locator('.dispatch .dBuy button').click({trial:true})
  await page.locator('.mapRow.closed').first().click()
  assert.equal(await page.locator('.dispatch .dBuy button').isDisabled(),true)
  await page.locator('.mapRow').first().click()
  await page.locator('.dispatch .dBuy button').click({trial:true})
  await page.keyboard.press('Escape')
  await page.keyboard.down('d')
  await page.waitForFunction(()=>!insideVan()&&p.x>BX+596,null,{timeout:4000})
  await page.keyboard.up('d')
  assert.equal(await page.evaluate(()=>basePrompt),null)
  for(const [x,y,selector] of [[800,390,'.qmCatalog .tile'],[936,800,'.skills .node']]){
   await place(x,y)
   await page.waitForFunction(()=>basePrompt&&dist(p,basePrompt)<basePrompt.r)
   await page.keyboard.press('e')
   await page.locator(selector).nth(1).click()
   await page.locator(selector+'.on').waitFor()
   await page.keyboard.press('Escape')
  }
  await place(860,645)
  await page.keyboard.down('Shift')
  await page.keyboard.down('d')
  await page.waitForFunction(()=>p.x>BX+866&&p.crouch>.65)
  await page.keyboard.up('d')
  await page.keyboard.up('Shift')
  await page.mouse.move(800,270)
  for(let i=0;i<3;i++){
   await place(1400,660+125*i)
   await page.mouse.down()
   try{await page.waitForFunction(i=>z[i].total>0,i,{timeout:3000})}finally{await page.mouse.up()}
  }
  await page.evaluate(()=>spawnDummies())
  await place(1648,785)
  await page.keyboard.press('v')
  await page.waitForFunction(()=>p.struck&&z[1].total>0,null,{timeout:3000})
  await page.evaluate(()=>noticeBoard())
  for(let i=1;i<=6;i++){
   assert.equal(await page.locator('.noteNav span').innerText(),i+' / 6')
   await page.locator('.noteNav button').last().click()
  }
  await page.evaluate(()=>truckPage())
  assert.deepEqual(await page.locator('.raidMeter').evaluateAll(a=>a.map(m=>m.querySelectorAll('.filled').length)),[2,3,4,5,2,2])
  assert.deepEqual(errors,[])
  console.log('Safehouse checks passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
