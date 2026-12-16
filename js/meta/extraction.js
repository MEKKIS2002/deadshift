// Runtime side of the extraction points (built in world/extraction.js).
// Hold a zone for its time; leaving resets it. Loud zones tell every infected on
// the map where you are and pull in extra hordes; the boat is quiet.
let heli=null
function heliAudio(){
 if(heli||!ac||!master)return heli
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
 let whine=ac.createOscillator();whine.type='triangle';whine.frequency.value=1400;let wg=ac.createGain();wg.gain.value=.018
 whine.connect(wg).connect(out);whine.start()
 return heli={out,lfo,whine,lp,level:0}
}
// The same engine voice: rotor chop for the helicopter, a slow diesel putter for the boat.
function heliLevel(v,boat=false){
 let h=heliAudio();if(!h)return
 if(Math.abs(h.level-v)<.004&&h.boat===boat)return
 h.out.gain.setTargetAtTime(muted?0:v,ac.currentTime,v>h.level?.7:.45)
 h.lfo.frequency.setTargetAtTime(boat?5.5:11+3*v,ac.currentTime,.6)
 h.lp.frequency.setTargetAtTime(boat?260:520,ac.currentTime,.3)
 h.whine.frequency.setTargetAtTime(boat?90:1200+700*v,ac.currentTime,.6)
 h.level=v;h.boat=boat
}
function siteOpen(q){return wave>=q.wave}
function extractSpawnPoint(q){
 for(let tries=0;tries<40;tries++){
  let n=nodes[Math.floor(rnd(nodes.length))],d=dist(n,q)
  if(d<420||d>950||blocked(n.x,n.y,12)||inside(n.x,n.y)||line(n,p))continue
  return {x:n.x,y:n.y,street:true}
 }
 return null
}
function extractTick(dt){
 if(!inRun()||p.h<=0){heliLevel(0);return}
 let e=p.extract??={t:0,site:null,horde:0,call:0,runner:0}
 let q=extractSites.find(s=>dist(s,p)<s.r&&siteOpen(s))
 if(!q){
  if(e.site){e.site=null;e.t=0;say('EXTRACTION ABORTED')}
  heliLevel(0);return
 }
 if(e.site!==q){
  e.site=q;e.t=0;e.horde=time+3;e.call=0;e.runner=time+1.5
  say(q.short+' · HOLD '+q.time+' s');playFX('staticBurst',.3)
 }
 e.t+=dt
 let k=Math.min(1,e.t/q.time),boat=q.id==='boat'
 heliLevel(boat?.05+.25*k:.08+.62*k,boat)
 if(q.loud>0&&!lab.f5){
  if(time>=e.call){e.call=time+3.5;reportNoise(p,Infinity,true)}
  if(time>=e.horde){
   e.horde=time+Math.max(4,(9-wave*.15)/q.loud)
   let at=extractSpawnPoint(q)
   if(at&&z.length<240)spawnHorde(Math.min(45,Math.round((8+wave*1.2+rnd(6))*Math.min(1.4,q.loud))),at)
  }
  if(time>=e.runner){e.runner=time+2.6/q.loud;if(z.length<260)try{let at=extractSpawnPoint(q);if(at)spawnOne(false,true,1,at)}catch{}}
 }
 if(e.t>=q.time)extracted(q)
}
// ------------------------------------------------------------------ drawing
let fishingBoat=null
function boatArt(){
 if(fishingBoat)return fishingBoat
 let k=document.createElement('canvas');k.width=360;k.height=150
 let g=k.getContext('2d'),old=ctx;ctx=g;g.translate(180,75)
 // A small trawler seen from above, bow to the east.
 poly([[-160,-42],[110,-46],[170,0],[110,46],[-160,42],[-168,0]],'#0b1418aa')
 poly([[-156,-38],[106,-42],[162,0],[106,42],[-156,38],[-162,0]],'#2f4a5a','#0d171d',3)
 poly([[-146,-30],[100,-34],[146,0],[100,34],[-146,30]],'#7a5a3a')
 for(let y=-28;y<30;y+=8)box(-144,y,240,1,'#5a4028')
 box(-150,-40,300,4,'#c9c2a8');box(-150,36,300,4,'#c9c2a8')
 box(-30,-24,62,48,'#0d171d');box(-27,-21,56,42,'#d8d2c0');box(-27,-21,56,6,'#a33a2a');box(-20,-12,18,12,'#2d4656');box(6,-12,18,12,'#2d4656')
 box(50,-16,26,32,'#3a3f42');oval(63,0,9,9,'#22272a',0,g)
 for(let j=0;j<5;j++)box(-130+j*16,-22,14,44,j%2?'#3d4a4a':'#4a5a5a')
 g.strokeStyle='#1a2020';g.lineWidth=1;for(let i=-130;i<-50;i+=5){g.beginPath();g.moveTo(i,-22);g.lineTo(i+5,22);g.stroke()}
 for(let [x,y] of [[-110,30],[-90,32],[80,-30],[96,-28]])oval(x,y,5,5,'#e0502a',0,g)
 box(-150,-8,20,16,'#3a2a1a');label('ANNA-LISE',-40,32,9,'#e6dcc0','center')
 ctx=old;return fishingBoat=k
}
function smoke(fx,fy,t,cols){
 let wind=Math.sin(t*.3)*.4+.8
 for(let j=0;j<24;j++){
  let a=(t*.16+j/24)%1,sx=fx+a*170*wind+Math.sin(j*3.1+t*.8)*12*a,sy=fy-a*120+Math.cos(j*1.7)*10*a
  c.save();c.globalAlpha=(1-a)*(a<.08?a/.08:1)*.5
  oval(sx,sy,8+a*46,6+a*34,cols[j%3?0:1],j,c);c.restore()
 }
}
function drawExtraction(t){
 for(let q of extractSites){
  if(Math.abs(q.x-p.x)>1200||Math.abs(q.y-p.y)>850)continue
  let open=siteOpen(q),held=p.extract?.site===q,k=held?p.extract.t/q.time:0
  if(q.id==='boat'){
   // Tied up along the east side of the pier, bow to the south, bobbing on the swell.
   let bob=Math.sin(t*1.1)*1.8,roll=Math.sin(t*.8)*.012
   rot(q.bx+bob,q.by,pi/2+roll,()=>{c.scale(.66,.66);c.drawImage(boatArt(),-180,-75)})
   c.save();c.globalCompositeOperation='lighter';glow(q.bx+bob,q.by,54,open?'#ffb04a40':'#ffb04a18');c.restore()
   dot(q.bx+bob,q.by-4,2.2,open?'#ffe8b0':'#6a5a40')
  }
  // Zone: a thin dashed ring and a thin progress arc.
  c.save();c.lineWidth=1.5;c.strokeStyle=open?q.col+(held?'dd':'77'):'#9aa4aa44';c.setLineDash(open?[3,7]:[2,10]);c.lineDashOffset=-t*12
  c.beginPath();c.arc(q.x,q.y,q.r,0,pi*2);c.stroke();c.setLineDash([])
  if(held){c.strokeStyle=q.col;c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,q.r+5,-pi/2,-pi/2+pi*2*k);c.stroke()}
  c.restore()
  if(!open){label('OPENS WAVE '+q.wave,q.x,q.y+4,11,'#b8c2c688','center');continue}
  if(q.id==='west'){
   let fx=q.x+22,fy=q.y-26,flick=.75+.25*Math.sin(t*31+Math.sin(t*9)*3)
   c.save();c.globalCompositeOperation='lighter';glow(fx,fy,150*flick,'#ff22104a');glow(fx,fy,46,'#ff5a2a8a');glow(fx,fy,11,'#fff1c0dd');c.restore()
   rot(fx,fy,.6,()=>{box(-2,-1,13,3,'#3a1714');box(9,-1,3,3,'#ffcf8a')})
   for(let j=0;j<10;j++){let a=(t*1.7+j*.37)%1,ang=j*2.4+t*3,r=a*22;dot(fx+Math.cos(ang)*r,fy+Math.sin(ang)*r-a*14,1.4*(1-a)+.3,j%2?'#ffd27a':'#ff6a3a')}
   smoke(fx,fy,t,['#b53a30','#d8644e'])
  }else if(q.id==='east'){
   let s=q.r+10
   for(let [i,[sx,sy]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries()){
    let on=((t*1.6+i*.25)%1)<.12,x=q.x+sx*(s-8),y=q.y+sy*(s-8)
    box(x-3,y-3,6,6,'#1a1f22');if(on){c.save();c.globalCompositeOperation='lighter';glow(x,y,34,'#d8f0ff99');c.restore();dot(x,y,2.5,'#ffffff')}else dot(x,y,1.5,'#3f6a8a')
   }
   rot(q.x+30,q.y+26,0,()=>{box(-4,-6,8,12,'#2e3a2a');box(-4,-6,8,3,'#7dff9a')})
   c.save();c.globalCompositeOperation='lighter';glow(q.x+30,q.y+26,40,'#5aff7a22');c.restore()
   smoke(q.x+30,q.y+22,t,['#4a8a5a','#6abf7a'])
  }
 }
}
// Minimal HUD: small chevrons at the screen edge and a slim hold bar.
function extractHud(t){
 if(!inRun()||mode!=='play'&&mode!=='atlas')return
 let e=p.extract,v=view()
 for(let q of extractSites){
  let dx=(q.x-p.x)/v,dy=(q.y-p.y)/v
  if(Math.abs(dx)<440&&Math.abs(dy)<240)continue
  let a=Math.atan2(dy,dx),s=Math.min(440/Math.abs(Math.cos(a)||1e-6),232/Math.abs(Math.sin(a)||1e-6)),x=480+Math.cos(a)*s,y=270+Math.sin(a)*s
  let open=siteOpen(q)
  c.save();c.globalAlpha=open?.7:.35
  rot(x,y,a,()=>poly([[7,0],[-4,-5],[-2,0],[-4,5]],open?q.col:'#8a949a'))
  label(open?q.short+' '+Math.round(dist(q,p)/23)+'m':q.short+' · W'+q.wave,x-Math.cos(a)*24,y-Math.sin(a)*12+3,8,open?'#e8eef0':'#8a949a','center')
  c.restore()
 }
 if(!e?.site)return
 let q=e.site,k=Math.min(1,e.t/q.time)
 box(410,84,140,3,'#ffffff22');box(410,84,140*k,3,q.col)
 label(q.short+'  '+Math.ceil(q.time-e.t)+'s',480,79,10,'#e8eef0cc','center')
}
