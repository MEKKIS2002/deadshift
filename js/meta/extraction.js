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
  say(q.name.toUpperCase()+' · HOLD '+q.time+' s');playFX('staticBurst',.3)
 }
 e.t+=dt
 let k=Math.min(1,e.t/q.time),boat=q.id==='boat'
 heliLevel(boat?.05+.25*k:.08+.62*k,boat)
 if(q.loud>0&&!lab.f5){
  if(time>=e.call){e.call=time+3.5;reportNoise(p,Infinity,true)}
  if(time>=e.horde){
   e.horde=time+Math.max(4,(9-wave*.15)/q.loud)
   let at=extractSpawnPoint(q)
   if(at&&z.length<240)spawnHorde(Math.min(50,Math.round((8+wave*1.2+rnd(6))*Math.min(1.6,q.loud))),at)
  }
  if(time>=e.runner){e.runner=time+2.6/q.loud;for(let j=0;j<(q.runners||1)&&z.length<280;j++)try{let at=extractSpawnPoint(q);if(at)spawnOne(false,true,1,at)}catch{}}
 }
 if(e.t>=q.time)extracted(q)
}
// ------------------------------------------------------------------ drawing
let fishingBoat=null
function boatArt(){
 if(fishingBoat)return fishingBoat
 // Commercial harbor fishing trawler baked 1:1 in pixSheet (246x108, bow East, stern West, port +y faces pier).
 let W=246,H=108,cy=54,S=pixSheet(W,H)
 const halfW=x=>x>226?Math.round((240-x)*2.4):x>172?Math.round(32+(226-x)*.2):x<16?Math.round(34+(x-6)*.8):43
 // Hull outline & marine steel hull plating with salt-weathered waterline trim
 for(let x=6;x<=240;x++){
  let hw=halfW(x),y0=cy-hw,y1=cy+hw
  for(let y=y0;y<=y1;y++){
   let edge=Math.abs(y-cy)>=hw-1||x<=7||x>=238
   if(edge)S.set(x,y,'#0c141a')
   else if(Math.abs(y-cy)>=hw-4)S.set(x,y,y<cy?'#6b7a80':'#22303a') // white/grey bulwark rub-rail
   else if(Math.abs(y-cy)>=hw-7)S.set(x,y,(x%19<4)?'#6b3c2c':'#2c4252') // dark navy trawler hull + rust streaks
   else S.set(x,y,(x%17===0&&Math.abs(y-cy)>hw-10)?'#523828':'#6e5036') // salt-bleached plank deck
  }
 }
 // Fore-aft timber deck planks & caulking seams
 for(let y=18;y<H-18;y+=5){
  for(let x=14;x<216;x++){
   if(Math.abs(y-cy)<halfW(x)-8)S.set(x,y,y%10===3?'#4e3723':'#826142')
  }
 }
 // White gunwale rail cap & wooden stern transom
 S.box(14,cy-37,160,3,'#aeb4a6',0,{light:.24,dark:-.3,line:-.76})
 S.box(14,cy+34,160,3,'#aeb4a6',0,{light:.24,dark:-.3,line:-.76})
 S.box(8,cy-32,7,64,'#5b3f29',0,{light:.22,dark:-.34,line:-.78})
 // Port-side old truck-tire fenders hanging against the pier (+y edge)
 for(let tx of [36,88,142,188])S.box(tx,cy+41,10,5,'#1e2328',1,{light:.18,dark:-.36,line:-.8})
 // Mooring cleats fore & aft on both rails
 for(let cx of [32,196])for(let s of [-1,1])S.box(cx,cy+s*37-1,5,3,'#48525a',0,{light:.24,dark:-.3,line:-.78})

 // Forward Foredeck Anchor Windlass & Chain Locker Hatch (x = 186..226)
 S.box(200,cy-10,16,20,'#3b444c',1,{light:.24,dark:-.34,line:-.8})
 S.box(204,cy-6,8,12,'#5d6870',0,{light:.24,dark:-.3,line:-.75})
 S.box(220,cy-5,8,10,'#262c32',0,{light:.18,dark:-.3,line:-.8})
 for(let k=0;k<5;k++)S.set(222+k,cy-2+(k%2),'#9a8e7a') // anchor chain links

 // Forward Trawler Wheelhouse / Pilothouse Cabin (x = 132..182)
 S.box(132,cy-24,50,48,'#9ea498',1,{light:.26,dark:-.32,line:-.8})
 // Overhanging rusty terracotta pilothouse roof
 S.box(134,cy-22,44,44,'#82382c',1,{light:.28,dark:-.34,line:-.78})
 // Wrap-around tinted bridge windows (forward + port + starboard) with warm amber helm glow inside
 S.rect(175,cy-18,6,36,'#111b22');S.rect(176,cy-16,4,15,'#254f62');S.rect(176,cy+1,4,15,'#254f62')
 S.set(177,cy-12,'#6db0c4');S.set(177,cy+5,'#6db0c4')
 S.rect(144,cy-23,28,3,'#1a3340');S.rect(144,cy+20,28,3,'#1a3340')
 // Smoke exhaust funnel stack aft-port of pilothouse + roof hatch + life ring buoy
 S.box(137,cy-16,12,12,'#2a3036',1,{light:.24,dark:-.34,line:-.8})
 S.rect(139,cy-14,8,8,'#9c3c2e');S.rect(141,cy-12,4,4,'#14181c')
 S.box(140,cy+7,12,10,'#6e787e',0,{light:.24,dark:-.3,line:-.78})
 S.box(156,cy-6,12,12,'#343c44',1,{light:.24,dark:-.3,line:-.8}) // radar mast pedestal
 // Orange lifebuoy ring hung on wheelhouse port side wall (+y)
 S.box(152,cy+23,11,5,'#d94b28',1,{light:.26,dark:-.3,line:-.78});S.rect(155,cy+24,5,2,'#ece6d6')

 // Aft Working Trawling Deck: winch drum, insulated fish hold hatch, trawler nets & fish tubs
 S.box(106,cy-14,18,28,'#454f58',1,{light:.26,dark:-.34,line:-.8}) // hydraulic trawl winch
 for(let wy=cy-11;wy<=cy+9;wy+=4)S.rect(109,wy,12,2,'#7c8890') // coiled steel cable drums
 // Central fish hold hatch with timber slats & insulated fish cooler boxes
 S.box(64,cy-16,34,32,'#2f3b40',1,{light:.22,dark:-.32,line:-.8})
 S.box(67,cy-13,28,26,'#624830',0,{light:.22,dark:-.3,line:-.76})
 for(let hx=71;hx<93;hx+=5)S.rect(hx,cy-12,1,24,'#382819')
 // Twin orange fish catch baskets & crushed-ice blue cooler
 S.box(70,cy+19,16,11,'#bf542a',1,{light:.28,dark:-.32,line:-.78});S.rect(72,cy+21,12,7,'#a6b8c0')
 S.box(89,cy+19,14,11,'#2d627d',1,{light:.28,dark:-.32,line:-.78});S.rect(91,cy+20,10,2,'#dce8ec')
 S.box(72,cy-30,15,11,'#c77b32',1,{light:.26,dark:-.32,line:-.78});S.rect(74,cy-28,11,7,'#4a5b58')
 // Heaped green trawler netting & cork floats along stern port side
 S.box(24,cy-26,34,24,'#354d3b',1,{light:.22,dark:-.34,line:-.78})
 for(let ny=cy-24;ny<cy-4;ny+=3)for(let nx=26;nx<56;nx+=4)S.set(nx+(ny%2),ny,((nx+ny)%5===0)?'#c89c54':'#1e2e24')
 S.box(26,cy+4,30,22,'#3c5642',1,{light:.22,dark:-.34,line:-.78})
 for(let ny=cy+6;ny<cy+24;ny+=3)for(let nx=28;nx<54;nx+=4)S.set(nx+(ny%2),ny,((nx+ny)%5===0)?'#d2a85e':'#223328')

 // Heavy Steel A-Frame Stern Gantry Arch & Outrigger Booms
 S.box(14,cy-32,5,64,'#3a434a',0,{light:.26,dark:-.34,line:-.8})
 S.box(12,cy-33,9,9,'#262d33',0,{light:.2,dark:-.3,line:-.8});S.box(12,cy+24,9,9,'#262d33',0,{light:.2,dark:-.3,line:-.8})
 S.box(12,cy-4,8,8,'#6c767e',0,{light:.3,dark:-.3,line:-.8}) // gantry center block pulley

 return fishingBoat=S.canvas(false,0)
}
function smoke(fx,fy,t,cols){
 let wind=Math.sin(t*.3)*.4+.8
 for(let j=0;j<24;j++){
  let a=(t*.16+j/24)%1,sx=fx+a*170*wind+Math.sin(j*3.1+t*.8)*12*a,sy=fy-a*120+Math.cos(j*1.7)*10*a
  c.save();c.globalAlpha=(1-a)*(a<.08?a/.08:1)*.5
  oval(sx,sy,8+a*46,6+a*34,cols[j%3?0:1],j,c);c.restore()
 }
}
function windsockArt(x,y,t){
 let sway=Math.sin(t*3.2+Math.sin(t*1.7))*.18
 rot(x,y,sway,()=>{
  dot(0,0,2.5,'#14191e');dot(0,0,1.5,'#9aa4ac')
  for(let k=0;k<5;k++){
   let w=10-k*1.3
   box(3+k*5,-w/2,5,w,k%2?'#dfd8c2':'#c94b32')
  }
  box(3,-5,20,1,'#14191e');box(3,4,20,1,'#14191e')
 })
}
function drawExtraction(t){
 for(let q of extractSites){
  if(Math.abs(q.x-p.x)>1200||Math.abs(q.y-p.y)>850)continue
  let open=siteOpen(q),held=p.extract?.site===q,k=held?p.extract.t/q.time:0
  if(q.id==='boat'){
   // Tied up along the east side of the pier, bow South, bobbing on harbor swell.
   let bob=Math.sin(t*1.1)*1.6,roll=Math.sin(t*.8)*.011,bx=q.bx+bob,by=q.by,sm=c.imageSmoothingEnabled
   // Mooring ropes connecting pier cleats to trawler bow/stern
   c.save();c.strokeStyle='#b8a478';c.lineWidth=1.5
   for(let [pyOff,byOff] of [[-76,-73],[76,73]]){
    c.beginPath();c.moveTo(q.x+28,q.y+pyOff);c.lineTo(bx-36,by+byOff);c.stroke()
   }
   c.restore()
   rot(bx,by,pi/2+roll,()=>{
    c.imageSmoothingEnabled=false
    c.drawImage(boatArt(),-123,-54)
    c.imageSmoothingEnabled=sm
    // Spinning wheelhouse radar bar & green/red marine navigation lamps
    rot(39,0,t*3.6,()=>{box(-7,-1,14,2,'#d4dee0');box(-1,-1,2,2,'#262c32')})
    if(open){
     let navPulse=.65+.35*Math.sin(t*4)
     c.save();c.globalCompositeOperation='lighter'
     glow(42,-26,18,'rgba(68,255,168,'+(0.35*navPulse)+')')
     glow(42,26,18,'rgba(255,74,56,'+(0.35*navPulse)+')')
     glow(-18,0,48,'#ffb04a38')
     c.restore()
     dot(42,-25,1.8,'#68ffb8');dot(42,25,1.8,'#ff5640')
    }
   })
   c.save();c.globalCompositeOperation='lighter';glow(bx,by-38,52,open?'#ffb04a44':'#ffb04a16');c.restore()
   dot(bx,by-38,2.2,open?'#ffe8b0':'#6a5a40')
  }
  // Extraction zone ring and hold progress arc.
  c.save();c.lineWidth=1.5;c.strokeStyle=open?q.col+(held?'dd':'77'):'#9aa4aa44';c.setLineDash(open?[3,7]:[2,10]);c.lineDashOffset=-t*12
  c.beginPath();c.arc(q.x,q.y,q.r,0,pi*2);c.stroke();c.setLineDash([])
  if(held){c.strokeStyle=q.col;c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,q.r+5,-pi/2,-pi/2+pi*2*k);c.stroke()}
  c.restore()
  if(!open){label('OPENS WAVE '+q.wave,q.x,q.y+4,11,'#b8c2c688','center');continue}
  if(q.id==='west'){
   let R=q.r+36
   windsockArt(q.x+R-8,q.y-R+8,t)
   // Pulsing transponder beacon LED on tactical pelican case
   let tx=q.x+R+24,ty=q.y-R+48,led=Math.sin(t*7)>0
   dot(tx+6,ty-1,1.8,led?'#6dff8a':'#234d2c')
   // Live burning road flare on the landing pad
   let fx=q.x+24,fy=q.y-24,flick=.78+.22*Math.sin(t*31+Math.sin(t*9)*3)
   c.save();c.globalCompositeOperation='lighter';glow(fx,fy,145*flick,'#ff281448');glow(fx,fy,44,'#ff602888');glow(fx,fy,11,'#fff2c2dd');c.restore()
   rot(fx,fy,.55,()=>{box(-6,-1.5,12,3,'#7a221c');box(4,-1.5,3,3,'#ffd48c')})
   for(let j=0;j<10;j++){let a=(t*1.7+j*.37)%1,ang=j*2.4+t*3,r=a*22;dot(fx+Math.cos(ang)*r,fy+Math.sin(ang)*r-a*14,1.4*(1-a)+.3,j%2?'#ffd27a':'#ff6a3a')}
   smoke(fx,fy,t,['#b53a30','#d8644e'])
  }else if(q.id==='east'){
   let s=q.r+10
   windsockArt(q.x-s+12,q.y-s+12,t)
   for(let [i,[sx,sy]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries()){
    let on=((t*1.6+i*.25)%1)<.14,x=q.x+sx*(s-8),y=q.y+sy*(s-8)
    box(x-3,y-3,6,6,'#14191e');box(x-2,y-2,4,4,'#4a545c')
    if(on){c.save();c.globalCompositeOperation='lighter';glow(x,y,36,'#d8f0ffaa');c.restore();dot(x,y,2.2,'#ffffff')}else dot(x,y,1.4,'#3f6a8a')
   }
   // Military green smoke canister + SATCOM green beacon glow
   rot(q.x+30,q.y+26,0,()=>{box(-4,-6,8,12,'#2a3626');box(-4,-6,8,3,'#7dff9a')})
   c.save();c.globalCompositeOperation='lighter';glow(q.x+30,q.y+26,44,'#5aff7a26');c.restore()
   smoke(q.x+30,q.y+22,t,['#4a8a5a','#6abf7a'])
  }
 }
}
// No screen HUD: the ring around the zone shows the hold time, and the points are on the map.
function extractHud(t){
 if(!inRun()||mode!=='play'&&mode!=='atlas')return
// The progress ring around the zone is the only timer.
}
