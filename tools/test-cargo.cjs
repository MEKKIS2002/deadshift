const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}}),errors=[]
 page.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href)
 await page.waitForFunction(()=>typeof lab!=='undefined')
 const results=await page.evaluate(async()=>{
 enterBase()
 const test=()=>stationDoors.map(([i,x,y])=>!!blocked(BX+x,BY+y,10))
 const out=[test()]
 profile.introRaids=3;enterBase();out.push(test())
 const s=stores();s.materials.fill(20);s.supplies[1]=0;craftSpecial(0);out.push(s.supplies[4]);s.supplies[1]=1;craftSpecial(0);out.push(s.supplies[4],s.supplies[1])
 s.ranks=[0,1]
 s.supplies[0]=0;craftSpecial(1);out.push(s.supplies[5])
 s.supplies[0]=1;craftSpecial(1);out.push(s.supplies[5],s.supplies[0])
 profile.extractions=6;deploy('sunburn');lab.speed=0
 for(const g of doors.filter(g=>g.window&&(g.x<sunX||g.x===sunX+862))){
   g.glass=false;const a=gateStep(g,-22,0),b=gateStep(g,22,0)
   out.push([g.x-sunX,g.y-sunY,!!playerBlocked(a.x,a.y),!!playerBlocked(b.x,b.y),!!vaultClear({from:a,g,...b})])
 }
 return out
 })
 assert.deepEqual(results.slice(0,8),[Array(4).fill(true),Array(4).fill(false),0,1,0,0,1,0])
 assert.equal(results.length,19)
 for(const row of results.slice(8))assert.deepEqual(row.slice(2),[false,false,true])
 await page.evaluate(()=>{
 const q={type:'dropped',i:5,loaded:30,reserve:99,x:p.x,y:p.y}
 floorGuns.push(q);packFloorGear(q);inventory()})
 await page.locator('.caseGrid [data-id]').first().click({timeout:2000})
 const before=await page.evaluate(()=>p.scrap)
 await page.getByText('Scrap +4',{exact:true}).click()
 await page.getByText('Destroy gun & fittings?',{exact:true}).click()
 assert.deepEqual(await page.evaluate(()=>[p.scrap,p.packGear.length]),[before+4,0])
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
