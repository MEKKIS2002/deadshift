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
   const offline=ac=new OfflineAudioContext(2,rate*21,rate)
   audioInit();ambient.stop();master.gain.value=.82;muted=false
   const oldP=p
   p={gun:0,x:0,y:0}
   const cases=[[0,1,0],[5,3,0],[5,5,12],[2,7,0],[20,10,0],[24,13,0],[7,16,0]]
   for(const [i,start,ammo] of cases){
    const cues=reloadCues(i,ammo,guns[i][2]-ammo)
    for(const cue of cues){
     if(!library[cue.key])throw Error(cue.key)
     playFX(cue.key,cue.v,null,cue.pitch,start+cue.at*guns[i][6])
    }
   }
   if(reloadCues(5,12,18).some(q=>/cock|bolt/.test(q.key)))throw Error('Partial reload cycled bolt')
   for(let i=0;i<guns.length;i++)for(const ammo of [0,1]){
    for(const cue of reloadCues(i,ammo,2))if(!reloadPCM[cue.key])throw Error('Missing sample '+cue.key)
   }
   p=oldP
   const render=offline.startRendering()
   master=null;ac=null;roomReturns.length=0;library={}
   const out=await render
   const channel=[out.getChannelData(0),out.getChannelData(1)]
   function rms(t,len,ch=0){
    const a=channel[ch].subarray(Math.round(t*rate),Math.round((t+len)*rate))
    return Math.sqrt(a.reduce((n,v)=>n+v*v,0)/a.length)
   }
   let peak=0
   const bytes=new Uint8Array(out.length*4),data=new DataView(bytes.buffer)
   for(let j=0;j<out.length;j++)for(let ch=0;ch<2;ch++){
    const v=channel[ch][j];peak=Math.max(peak,Math.abs(v))
    data.setInt16(j*4+ch*2,Math.round(32767*clamp(v,-1,1)),true)
   }
   let str=''
   for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192))
   return {pcm:btoa(str),peak,levels:cases.map(([,start])=>rms(start,1.6))}
  })
  const {pcm,...stats}=result
  console.log(stats,errors)
  assert(stats.peak<1&&stats.levels.every(v=>v>.003))
  assert.deepEqual(errors,[])
  if(process.env.SHOTS){
   for(const [name,a,b] of [['reload-sampled',.9,21]]){
    const samples=Buffer.from(pcm,'base64').subarray(a*128000,b*128000)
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
