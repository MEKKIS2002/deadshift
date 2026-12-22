const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.setDefaultTimeout(5000)
 const ready=()=>page.waitForFunction(()=>typeof lab!=='undefined'&&typeof stashPage==='function')
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 await ready()
 await page.evaluate(()=>{
  enterBase()
  const s=stores()
  s.armor={helmet:1,vest:2,gloves:3,boots:1}
  s.supplies[1]=2;s.materials=[1,1,1,1,0,0,7,2,0,2,1,0]
  s.stock=[5,2];s.stockBought=[true,false];s.stockFits=[null,null]
  saveProfile();stashPage()
 })
 const item=k=>page.locator('[data-key="'+k+'"]')
 const board=page.locator('.stockBoard')
 const positions=()=>page.locator('.stockBoard button').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.dataset.key,e.style.gridArea])))
 const before=await positions()
 if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,"reserve-start.png")})
 assert.equal(Object.keys(before).length,24)
 const rect=await board.boundingBox(),unit=rect.width/12
 for(const [key,w,h] of [['ahelmet',2,2],['avest',3,2],['agloves',1,2],['aboots',2,2],['m6',1,1]]){
  const r=await item(key).boundingBox()
  assert(Math.abs(r.width-w*unit)<4&&Math.abs(r.height-h*unit)<4,key)
 }
 const move=async(k,x,y)=>item(k).dragTo(board,{sourcePosition:{x:6,y:6},targetPosition:{x:(x+.5)*unit,y:(y+.5)*unit}})
 await move('m6-3',10,5)
 const after=await positions()
 assert.match(after['m6-3'],/^6 \/ 11/)
 for(const k in before)if(k!=='m6-3')assert.equal(before[k],after[k])
 await move('ahelmet',10,5)
 assert.deepEqual(await positions(),after)
 await page.reload();await ready()
 await page.evaluate(()=>{enterBase();stashPage()})
 assert.deepEqual(await positions(),after)
 await item('s1-1').click({modifiers:['Shift']})
 await item('ps1').dragTo(board,{targetPosition:{x:9.5*unit,y:5.5*unit}})
 assert.equal(await page.evaluate(()=>stores().supplies[1]),2)
 await item('avest').click()
 await page.locator('.stkGrid').evaluate(el=>el.scrollTop=0)
 await page.waitForTimeout(350)
 if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'reserve-grid.png')})
 await page.locator('.sortStock').click()
 assert.deepEqual(await page.evaluate(()=>stores().stockBought),[true,false])
 assert.deepEqual(errors,[])
 console.log('Inventory footprints, individual moves, overlap protection, persistence and transfers passed')
 }finally{await browser.close()}
})()
