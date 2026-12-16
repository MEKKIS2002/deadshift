// Runtime side of the extraction points (built in world/extraction.js).
// Stand in the zone for 30 seconds. Leaving resets the timer. While you hold it,
// every infected on the map knows where you are and extra hordes pour in.
const EXTRACT_TIME=30,EXTRACT_RADIUS=74
let heli=null
function heliAudio(){
 if(heli||!ac||!master)return heli
 // Rotor: low saw drone and filtered noise, both chopped by a 12 Hz blade pulse.
 let out=ac.createGain();out.gain.value=0;out.connect(master)
 let chop=ac.createGain();chop.gain.value=.45;chop.connect(out)
 let lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=12.4;depth.gain.value=.42;lfo.connect(depth).connect(chop.gain);lfo.start()
 let len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0),last=0
 for(let i=0;i<len;i++){last=(last+.03*(Math.random()*2-1))/1.03;d[i]=last*3.2}
 let noise=ac.createBufferSource();noise.buffer=buf;noise.loop=true
 let lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;noise.connect(lp).connect(chop);noise.start()
 let saw=ac.createOscillator();saw.type='sawtooth';saw.frequency.value=48
 let lp2=ac.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=180;let sg=ac.createGain();sg.gain.value=.35
 saw.connect(lp2).connect(sg).connect(chop);saw.start()
 // A thin turbine whine that rises as the helicopter closes in.
 let whine=ac.createOscillator();whine.type='triangle';whine.frequency.value=1400;let wg=ac.createGain();wg.gain.value=.018
 whine.connect(wg).connect(out);whine.start()
 return heli={out,lfo,whine,level:0}
}
function heliLevel(v,fade=.7){
 let h=heliAudio();if(!h)return
 if(Math.abs(h.level-v)<.004)return
 h.out.gain.setTargetAtTime(muted?0:v,ac.currentTime,v>h.level?fade:.45)
 h.lfo.frequency.setTargetAtTime(11+3*v,ac.currentTime,.8);h.whine.frequency.setTargetAtTime(1200+700*v,ac.currentTime,.8)
 h.level=v
}
function extractSpawnPoint(q){
 let best=null
 for(let tries=0;tries<40&&!best;tries++){
  let n=nodes[Math.floor(rnd(nodes.length))]
  let d=dist(n,q)
  if(d<380||d>900||blocked(n.x,n.y,12)||inside(n.x,n.y)||line(n,p))continue
  best={x:n.x,y:n.y,street:true}
 }
 return best
}
function extractTick(dt){
 if(!inRun()||p.h<=0){heliLevel(0);return}
 let e=p.extract??={t:0,site:null,horde:0,call:0,runner:0}
 let q=extractSites.find(s=>dist(s,p)<EXTRACT_RADIUS)
 if(!q){
  if(e.site){e.site=null;e.t=0;say('EXTRACTION ABORTED');playFX('staticBurst',.35)}
  heliLevel(0);return
 }
 if(e.site!==q){
  e.site=q;e.t=0;e.horde=time+3;e.call=0;e.runner=time+1.5
  say('HOLD THE ZONE · 30 s');playFX('staticBurst',.4)
 }
 e.t+=dt
 heliLevel(.08+.62*Math.min(1,e.t/EXTRACT_TIME))
 // Every infected on the map is told exactly where you are, again and again.
 if(time>=e.call){e.call=time+3.5;reportNoise(p,Infinity,true)}
 if(!lab.f5&&time>=e.horde){
  e.horde=time+Math.max(5,9-wave*.15)
  let at=extractSpawnPoint(q)
  if(at&&z.length<220)spawnHorde(Math.min(40,8+Math.floor(wave*1.2)+Math.floor(rnd(6))),at)
 }
 if(!lab.f5&&time>=e.runner){e.runner=time+2.6;if(z.length<240)try{let at=extractSpawnPoint(q);if(at)spawnOne(false,true,1,at)}catch{}}
 if(e.t>=EXTRACT_TIME)extracted()
}
function drawExtraction(t){
 for(let q of extractSites){
  if(Math.abs(q.x-p.x)>1100||Math.abs(q.y-p.y)>800)continue
  let held=p.extract?.site===q,k=held?p.extract.t/EXTRACT_TIME:0
  // Zone ring and progress.
  c.save()
  c.strokeStyle=held?'#ff5a3a':'#ff3b2a88';c.lineWidth=3;c.setLineDash([12,9]);c.lineDashOffset=-t*30
  c.beginPath();c.arc(q.x,q.y,EXTRACT_RADIUS,0,pi*2);c.stroke();c.setLineDash([])
  if(held){c.strokeStyle='#ffe08a';c.lineWidth=6;c.beginPath();c.arc(q.x,q.y,EXTRACT_RADIUS+6,-pi/2,-pi/2+pi*2*k);c.stroke()}
  c.restore()
  // The flare: a burning stick with sparks, a hot red glow and a column of smoke.
  let fx=q.x+18,fy=q.y-22,flick=.75+.25*Math.sin(t*31+Math.sin(t*9)*3)
  c.save();c.globalCompositeOperation='lighter'
  glow(fx,fy,150*flick,'#ff22104a');glow(fx,fy,48,'#ff5a2a8a');glow(fx,fy,12,'#fff1c0dd')
  c.restore()
  rot(fx,fy,.6,()=>{box(-2,-1,13,3,'#3a1714');box(9,-1,3,3,'#ffcf8a')})
  for(let j=0;j<10;j++){
   let a=(t*1.7+j*.37)%1,ang=j*2.4+t*3,r=a*22
   dot(fx+Math.cos(ang)*r,fy+Math.sin(ang)*r-a*14,1.4*(1-a)+.3,j%2?'#ffd27a':'#ff6a3a')
  }
  let wind=Math.sin(t*.3)*.4+.8
  for(let j=0;j<26;j++){
   let a=(t*.16+j/26)%1,sx=fx+a*170*wind+Math.sin(j*3.1+t*.8)*12*a,sy=fy-a*120+Math.cos(j*1.7)*10*a
   c.save();c.globalAlpha=(1-a)*(a<.08?a/.08:1)*.55
   oval(sx,sy,8+a*46,6+a*34,j%3?'#b53a30':'#d8644e',j,c);c.restore()
  }
 }
}
// Edge markers and the hold timer.
function extractHud(t){
 if(!inRun()||mode!=='play'&&mode!=='atlas')return
 let e=p.extract,v=view()
 for(let q of extractSites){
  let dx=(q.x-p.x)/v,dy=(q.y-p.y)/v
  if(Math.abs(dx)<430&&Math.abs(dy)<230)continue
  let a=Math.atan2(dy,dx),s=Math.min(430/Math.abs(Math.cos(a)||1e-6),220/Math.abs(Math.sin(a)||1e-6)),x=480+Math.cos(a)*s,y=270+Math.sin(a)*s
  c.save();c.globalAlpha=.75
  rot(x,y,a,()=>poly([[10,0],[-6,-7],[-3,0],[-6,7]],'#ff4a32','#1a0a08',2))
  label('EVAC '+Math.round(dist(q,p)/23)+'m',x-Math.cos(a)*30,y-Math.sin(a)*16+4,10,'#ffc7b8','center')
  c.restore()
 }
 if(!e?.site)return
 let k=Math.min(1,e.t/EXTRACT_TIME),left=Math.ceil(EXTRACT_TIME-e.t)
 box(330,70,300,42,'#0c0a0ccc');box(332,72,296,38,'#1b1214');box(336,98,288,8,'#3a2224');box(336,98,288*k,8,'#ff5a3a')
 label('EXTRACTING · '+left+' s',480,92,17,Math.sin(t*6)>0?'#ffe7c8':'#ff9a7a','center')
 label('STAY IN THE ZONE',480,124,10,'#ffb3a3','center')
}
