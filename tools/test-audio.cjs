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
   const offline=ac=new OfflineAudioContext(2,rate*66,rate)
   audioInit();ambient.stop();master.gain.value=.82;muted=false
   const pos=x=>({x:p.x+x,y:p.y})
   const fire=t=>playFX('fire5',.83,null,1,t)
   const oldMap=mapName,oldP=p
   p={x:-500,y:-500,mods:guns.map(()=>[]),fits:{}};mapName='city'
   fire(.2)
   mapName='safehouse';fire(1.9)
   p.y=2100;p.x=100;mapName='city';fire(3.6)
   playFX('sob0',.43,pos(-43),1,6)
   playFX('scream',.81,pos(28),1,7.6)
   mapName='safehouse'
   for(let k=0;k<6;k++)playFX('tile'+k%3,.42,pos(-48+k*19),1,11.1+k*.39)
   // Schedule the actual in-game cues into one offline preview.
   const original=playFX
   let offset=0
   try{
    playFX=(key,v,q,rate,t=0,...args)=>original(key,v,q,rate,offset+t,...args)
    for(let n=0;n<4;n++){offset=13.6+n*.4;bootStep(p,playerStepGain)}
    offset=15.3;searchAudio({...p,name:'Locker'})
    offset=16.1;searchAudio({...p,name:'Luggage'})
    offset=17.1;swapAudio(0,3,raiseTime(3))
    offset=18.1;swapAudio(3,0,raiseTime(0))
   }finally{playFX=original}
   playFX('gust',.24,null,1,19.1)
   playFX('rain',.175,null,1,19.1)
   thunderStrike(155,true,-.72,28+155/343)
   thunderStrike(955,true,.6,37+955/343)
   playFX('ventilation',.21,null,1,46)
   playFX('settle',.16,pos(-38),.96,47)
   thunderStrike(355,false,.63,47+355/343)
   for(const [k,key] of ['boards','tile','street','grass','metal','water'].entries()){
    for(let n=0;n<3;n++)playFX(key+n,playerStepGain,null,1,57.1+k*1.5+n*.41)
   }
   mapName=oldMap;p=oldP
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
   return {pcm:btoa(str),peak,near:rms(28.6,.45),far:rms(40,.45),wind:rms(21,2),quiet:rms(37.1,2),tail:rms(4.52,.3),cry:rms(8,.8),left:rms(11.1,.25)/rms(11.1,.25,1),right:rms(13.05,.25,1)/rms(13.05,.25)}
  })
  const {pcm,...stats}=result
  console.log(stats,errors)
  assert(stats.peak<1&&stats.cry>.01&&stats.tail>.00001&&stats.left>2&&stats.right>2)
  assert(stats.near>stats.far&&stats.far>.002&&stats.wind>.002&&stats.quiet<.001)
  assert.deepEqual(errors,[])
  if(process.env.SHOTS){
   for(const [name,a,b] of [['rooms',0,5.9],['screamer',5.9,11],['actions',13.55,19],['wind-rain',19,28],['near-thunder',28,37],['far-thunder',37,46],['indoor-storm',46,57],['footsteps',57,66]]){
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
