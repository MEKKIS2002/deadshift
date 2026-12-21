const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await page.waitForFunction(()=>typeof lab!=='undefined')
  const result=await page.evaluate(async()=>{
   const rate=32000
   // Render the real mixer without routing the preview to the player's speakers.
   const offline=ac=new OfflineAudioContext(2,rate*170,rate)
   audioInit();ambient.stop();master.gain.value=.82;muted=false
   const oldP=p
   p={gun:0,x:0,y:0}
   const random=Math.random
   Math.random=seeded(612)
   const cases=[0,5,2,20,7,...guns.map((_,i)=>i).filter(i=>![0,5,2,20,7].includes(i))]
   cases.forEach((i,j)=>{
    const at=j*5+.12
    fireAudio(i,signature(i)?.base===27,at)
    for(const q of reloadCues(i,0,guns[i][2]))playFX(q.key,q.v,null,q.pitch,at+1.55+q.at*guns[i][6])
   })
   Math.random=random
   p=oldP
   const render=offline.startRendering()
   master=null;ac=null;roomReturns.length=0;library={}
   const out=await render
   const channel=[out.getChannelData(0),out.getChannelData(1)]
   function rms(t,len,ch=0){
    const a=channel[ch].subarray(Math.round(t*rate),Math.round((t+len)*rate))
    return Math.sqrt(a.reduce((n,v)=>n+v*v,0)/a.length)
   }
   function loudest(start,end){
    let max=0
    for(let t=start;t<end-.099;t+=.01)max=Math.max(max,rms(t,.1))
    return 20*Math.log10(max)
   }
   const levels=cases.map((i,j)=>{
    const shot=loudest(j*5,j*5+1.65),reload=loudest(j*5+1.65,j*5+5)
    return [guns[i][0],+(shot-reload).toFixed(1),+shot.toFixed(1),+reload.toFixed(1)]
   }).sort((a,b)=>a[1]-b[1])
   let peak=0,str=''
   const bytes=new Uint8Array(rate*25*4),data=new DataView(bytes.buffer)
   for(let j=0;j<out.length;j++)for(let ch=0;ch<2;ch++){
    const v=channel[ch][j];peak=Math.max(peak,Math.abs(v))
    if(j<rate*25)data.setInt16(j*4+ch*2,Math.round(32767*clamp(v,-1,1)),true)
   }
   for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192))
   return {pcm:btoa(str),peak,levels}
  })
  const {pcm,levels,peak}=result
  console.log(peak,levels.slice(0,6),levels[17],levels.at(-1))
  assert(peak<1&&levels.every(([name,gap])=>Number.isFinite(gap)&&gap>=(name==="Undertow"?5:9)))
  assert.deepEqual(errors,[])
  if(process.env.SHOTS){
   for(const name of ['fire-reload']){
    const samples=Buffer.from(pcm,'base64')
    const h=Buffer.alloc(44)
    h.write('RIFF');h.writeUInt32LE(samples.length+36,4);h.write('WAVEfmt ',8)
    h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22)
    h.writeUInt32LE(32000,24);h.writeUInt32LE(128000,28);h.writeUInt16LE(4,32)
    h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(samples.length,40)
    fs.writeFileSync(path.join(process.env.SHOTS,name+'.wav'),Buffer.concat([h,samples]))
   }
  }
 }finally{await browser.close()}
})()
