// Run from the project root with Playwright and Chrome installed.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const map of ['city','westbridge']){
   const page=await browser.newPage()
   const errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   await page.goto(pathToFileURL(path.resolve('index.html')).href)
   await page.waitForFunction(()=>typeof lab!=='undefined')
   await page.evaluate(map=>{enterBase();deploy(map)},map)
   await page.waitForFunction(map=>mapName===map&&wave===1&&time>.15,map,{timeout:60000})
   console.log(map,await page.evaluate(()=>{
    lab.f0=lab.f5=true
    const saved={x:p.x,y:p.y,zoom:p.zoom},oldMode=mode
    let checked=0,interior=0
    // Isolate the weather mask from player sight. Check the visible area
    // against the collision engine's independent point-in-building queries.
    mode='home';p.zoom=1
    for(const b of blocks.filter(b=>b.w>=80&&b.h>=80)){
     p.x=Math.round(b.x+b.w/2);p.y=Math.round(b.y+b.h/2)
     c.save();c.resetTransform();c.clearRect(0,0,960,540)
     c.translate(480-p.x,270-p.y);clipOutdoors()
     c.fillStyle='#fff';c.fillRect(p.x-480,p.y-270,960,540);c.restore()
     const data=c.getImageData(240,150,480,240).data
     for(let j=4;j<240;j+=29)for(let i=4;i<480;i+=31){
      const x=p.x-240+i+.5,y=p.y-120+j+.5
      const outside=(x,y)=>!shelter({x,y})&&!inDrain({x,y})
      const open=outside(x,y)
      if([[-2,-2],[2,-2],[-2,2],[2,2]].some(([a,d])=>outside(x+a,y+d)!==open))continue
      if((data[(j*480+i)*4+3]>128)!==open)throw Error('Weather mask at '+x+','+y+' in '+b.name)
      checked++;if(!open)interior++
     }
    }
    if(!interior||interior===checked)throw Error('Missing coverage')
    Object.assign(p,saved);mode=oldMode;lastShadow=''
    // Compare the angular gate optimization to exhaustive intersections.
    for(let j=0;j<120;j++){
     const x=145*Math.sin(j*1.7),y=130*Math.cos(j*2.1),angled=j%3===0
     const u=x+(angled?52:j%2?96:.32),v=y+(angled?-66:j%2?.32:96)
     gateDepth.fill(Infinity);projectGate(x,y,u,v,angled)
     rays.forEach(([rx,ry],i)=>{
      let d=Infinity
      if(angled){
       const den=rx*(v-y)-ry*(u-x),q=(x*ry-y*rx)/den,t=(x*(v-y)-y*(u-x))/den
       if(Math.abs(den)>=1e-6&&q>=0&&q<=1&&t>=0)d=t
      }else{
       const a=1/(rx||1e-9),b=1/(ry||1e-9)
       const t=Math.max(Math.min(x*a,u*a),Math.min(y*b,v*b))
       if(t>=0&&t<=Math.min(Math.max(x*a,u*a),Math.max(y*b,v*b)))d=t
      }
      if(gateDepth[i]!==d)throw Error('Gate mismatch '+j+' / '+i)
     })
    }
    wave=10;queue=[false,true];upgrade()
    choose(0)
    if(mode!=='perk'||queue.length!==1)throw Error('Early selection')
    return {checked,interior}
   }))
   for(const pending of [1,0]){
    await page.keyboard.press('2')
    assert.equal(await page.evaluate(()=>queue.length),pending)
    await page.waitForFunction(()=>mode==='perk'&&!layer.firstElementChild.inert)
    await page.locator('.draft article button').last().click()
   }
   assert.equal(await page.evaluate(()=>mode==='play'&&!!dealMarks[p.deal]&&p.dealEnd===15),true)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
})()
