// One looping voice per ride. All samples are local, including in the offline build.
const rideBuffers={},airframes={}
function rideType(q){
 if(q.id==='rescue')return 'heli'
 if(q.id==='boat'||q.id==='truck')return q.id
 return mapName==='westbridge'?(q.id==='west'?'jet':'cargo'):'heli'
}
let rideVoice
function heliLevel(v){
 if(!rideVoice||v)return
 const {source,gain}=rideVoice
 gain.gain.setTargetAtTime(0,ac.currentTime,.085)
 source.stop(ac.currentTime+.48);rideVoice=null
}
function evacEngine(q,k,out=0){
 if(!ac||!master||muted)return heliLevel(0)
 const type=rideType(q)
 if(rideVoice?.type!==type){
  heliLevel(0)
  const source=ac.createBufferSource(),gain=ac.createGain()
  source.buffer=rideBuffers[type]??=decodePCM(evacPCM[type])
  source.loop=true;gain.gain.value=0;source.connect(gain).connect(master);source.start()
  rideVoice={source,gain,type}
 }
 const {gain,source}=rideVoice
 const near=clamp((k-.3)/.65,0,1)
 gain.gain.setTargetAtTime((.025+.41*near*near)*(1-out),ac.currentTime,.16)
 source.playbackRate.setTargetAtTime(.92+.12*near+.13*Math.sin(out*pi)-.16*out,ac.currentTime,.18)
}
function beginDeparture(site){
 const escort=p.events?.[2]
 p.departure={site,t:0,escort:rescueClose(escort)?escort:null}
 p.peekX=p.peekY=0
 screen('depart')
}
function advanceDeparture(dt){
 const d=p.departure
 d.t+=dt
 if(d.t>1&&d.t<4)departurePhoto()
 lookX*=Math.exp(-dt*5);lookY*=Math.exp(-dt*5)
 evacEngine(d.site,1,clamp((d.t-2)/2.6,0,1))
 if(d.t>=4.6){
  p.departure=null;p.extract=null;p.rescueRide=null
  extracted(d.site)
  layer.animate([{opacity:0},{opacity:1}],{duration:350})
 }
}
function departureFrame(){
 const {t,site}=p.departure,k=clamp(t/2,0,1),ease=k*k*(3-2*k)
 const zoom=1+.24*ease,boat=site.id==='boat'
 c.save();c.translate(480,270);c.scale(zoom,zoom)
 c.translate(-480-ease*(boat?58:site.id==='truck'?65:Math.min(65,Math.max(0,t-2)*33)),-270+ease*(boat?-32:site.id==='truck'?0:34))
 draw(time+t);c.restore()
 const bar=Math.round(32*ease)
 box(0,0,960,bar,'#020506');box(0,540-bar,960,bar,'#020506')
 c.save();c.globalAlpha=clamp((t-3.85)/.68,0,1);box(0,0,960,540,'#000');c.restore()
}
// Build mirrored wing panels, nacelles and fuselage once in world-pixel resolution.
function airframe(kind,military){
 const key=kind+military
 if(airframes[key])return airframes[key]
 const sheet=document.createElement('canvas'),old=ctx
 sheet.width=400;sheet.height=400
 ctx=sheet.getContext('2d');ctx.translate(200,200)
 try{
  const heli=kind==='heli',cargo=kind==='cargo',ink='#101b21',base=military?'#687362':heli?'#8d9da1':'#c3cacc'
  const hi=shadeHex(base,.33),mid=shadeHex(base,-.23),dark=shadeHex(base,-.55),stripe=military?'#c9b980':heli?'#c55535':'#294764'
  const part=(x,y,w,h,col)=>{box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,col);box(x+2,y+1,w-4,1,hi);box(x+1,y+h-3,w-2,2,dark)}
  const engine=(x,y)=>{
   part(x,y-9,43,18,mid);part(x+7,y-8,34,16,base)
   for(let i=0;i<5;i++)box(x+3+i*2,y-6,1,12,ink)
   box(x+36,y-7,2,14,stripe);box(x+41,y-5,3,10,ink)
  }
  for(const sign of [-1,1]){
   ctx.save();ctx.scale(1,sign)
   if(heli){
    poly([[-140,0],[-147,34],[-133,32],[-118,0]],mid,ink,2)
    box(-145,28,13,3,stripe)
    part(-45,25,92,5,mid)
    for(let x of [-30,28])part(x,14,6,14,mid)
   }else{
    const tip=cargo?174:130,back=cargo?-24:-76
    poly([[-48,12],[back-16,tip],[back,tip],[35,13]],mid,ink,2)
    poly([[-33,14],[back-9,tip-3],[back,tip-3],[34,14]],base)
    poly([[29,15],[back-2,tip-5],[back,tip-5],[35,15]],hi)
    for(let i=1;i<=6;i++){
     const f=i/7,y=15+f*(tip-15),x=back*f
     box(x-45+30*f,y,72-59*f,1,dark)
     box(x-43+30*f,y+1,66-55*f,1,hi)
    }
    box(back-14,tip-8,14,5,stripe)
    poly([[-148,0],[-164,61],[-149,61],[-96,0]],base,ink,2)
    poly([[-160,54],[-162,60],[-150,60],[-145,54]],stripe)
    if(cargo){engine(-3,56);engine(-9,106)}else engine(-99,30)
   }
   ctx.restore()
  }
  const nose=heli?72:146,r=heli?23:cargo?29:19
  for(let x=-154;x<=nose;x++){
   const tail=clamp((x+154)/(heli?112:78),0,1)
   const h=Math.round((4+(r-4)*tail)*Math.sqrt(1-Math.pow(Math.max(0,(x-nose+44)/45),2)))
   box(x,-h-1,1,2*h+3,ink);box(x,-h,1,h*2,dark);box(x,-h+1,1,h*1.72,mid)
   box(x,-h+2,1,h*1.42,base);box(x,-h+2,1,2,hi)
   box(x,-h*.56,1,3,hi);box(x,h*.54,1,3,stripe)
   if(x%19===0)box(x,-h+2,1,h*2-4,'#101b2129')
  }
  for(const s of [-1,1]){
   ctx.save();ctx.scale(1,s)
   poly([[nose-12,2],[nose-18,r*.65],[nose-34,r*.84],[nose-39,r*.8],[nose-29,2]],'#162934',ink,2)
   poly([[nose-14,3],[nose-20,r*.55],[nose-24,r*.56],[nose-18,3]],'#6895a6')
   box(nose-31,3,2,r*.7,mid)
   if(heli)engine(-50,11)
   else for(let x=-70;x<95;x+=cargo?26:12)part(x,r-10,7,6,'#253a43')
   ctx.restore()
  }
  if(heli){
   part(-22,-10,46,20,mid)
   for(let i=0;i<7;i++)box(-19+3*i,-7,2,14,ink)
   for(let i=0;i<3;i++)box(-127+i*6,-5,3,10,stripe)
   part(-154,-4,32,8,dark)
  }else{
   poly([[-159,-4],[-80,-1],[-114,6],[-160,5]],mid,ink)
   box(-154,-3,52,2,hi);box(-144,-3,7,7,stripe)
   for(let x=-63;x<86;x+=30){part(x,-5,15,9,base);box(x+4,-3,3,3,mid)}
  }
  const door=heli?1:84
  part(door-14,r-12,28,15,mid);box(door-10,r-9,20,12,ink)
  box(door-9,r-8,18,2,'#e9b063')

  const random=seeded(701)
  for(let i=0;i<160;i++)box(-70+random()*(nose+34),random()*r*1.5-r*.75,2,1,i%2?'#ffffff25':'#08142336')
 }finally{ctx=old}
 return airframes[key]=sheet
}
function rotorWash(t){
 for(let j=0;j<76;j++){
  const f=(t*(.68+j%4*.09)+j*.618)%1,a=j*2.4+f*.33,r=43+f*145
  const x=Math.cos(a)*r,y=Math.sin(a)*r
  c.globalAlpha=(1-f)*.85
  if(j%4===0)oval(x,y,7+18*f,4+10*f,'#c5b99e35',a)
  else if(j%5===0)rot(x,y,a+f*13,()=>{
   box(-2,0,5,2,'#342719');box(-1,-1,3,2,j%2?'#867440':'#585f36');box(-3,0,2,1,'#977c48')
  })
  else rot(x,y,a+f*9,()=>{box(0,0,j%3?4:7,2,['#b3b6aa','#887443','#756044','#555951'][j%4]);box(1,-1,2,1,'#dbd1a9')})
 }
 c.globalAlpha=1
}
function flightArt(type,q,t,height,closed){
 const heli=type==='heli',mil=q.id==='east',cargo=type==='cargo'
 const art=airframe(type,mil)
 c.save();c.imageSmoothingEnabled=false
 oval(-16,16+height*60,heli?94:154,heli?34:54,'#01070bb0')
 const sx=104+Math.sin(t*1.6)*85,sy=65+Math.cos(t*1.4)*105
 c.save();c.globalCompositeOperation='lighter'
 poly([[45,-4],[sx-44,sy],[sx+44,sy],[45,4]],'#d8edff14')
 glow(sx,sy,108,'#d5eaff82');glow(sx,sy,54,'#fffadf85')
 c.restore()
 if(heli)rotorWash(t)
 c.scale(1+height*.21,1+height*.21);c.drawImage(art,-200,-200)
 const door=heli?1:84,r=heli?23:cargo?29:19
 if(closed){
  box(door-14,r-12,28,15,mil?'#535f51':'#7a898d')
  box(door-9,r-10,18,7,'#1a303a')
 }else{
  for(let i=0;i<6;i++)box(door-10,r+2+i*3,20,2,i%2?'#535e61':'#acb9b8')
  glow(door,r,30,'#ffb45670')
 }
 if(heli){
  for(let j=0;j<4;j++)rot(0,0,t*25+j*pi/2,()=>{
   poly([[5,-3],[126,-4],[124,26]],'#b9c6c91a')
   box(3,-3,124,6,'#13212baa');box(12,-3,113,1,'#a8b3afa8');box(118,-3,7,6,'#e6cc81ad')
  })
  dot(0,0,10,'#162226');dot(0,0,6,'#85918f');dot(0,0,3,'#2a363b')
  rot(-144,0,t*49,()=>{box(-16,-2,32,4,'#bfc6c3');box(-2,-16,4,32,'#485559')})
 }
 for(let s of [-1,1]){
  if(cargo)for(let y of [56,106])oval(y===56?42:36,s*y,3,14+Math.sin(t*53)*6,'#c5d5d898')
  const x=heli?-135:cargo?-31:-83,y=s*(heli?31:cargo?171:128),col=s>0?'#ff4b38':'#5cffad'
  glow(x,y,24,col+'aa');box(x-2,y-2,4,4,col)
 }
 if(t%1<.13)glow(heli?36:105,0,42,'#fff4d9e8')
 c.restore()
}
function boardActor(m,x,y,f,t){
 if(f>=1)return
 const k=clamp(f,0,1),a=Math.atan2(y-m.y,x-m.x)
 c.save();c.globalAlpha=clamp((1-k)*8,0,1)
 drawHero({...m,x:m.x+(x-m.x)*k,y:m.y+(y-m.y)*k,a,boardAngle:a,walking:k>0,stride:t*16,legA:a,lean:0,wallReady:0},t)
 c.restore()
}
function drawEvac(t){
 const d=p.departure,e=p.extract,ride=p.rescueRide
 const q=d?.site||e?.site||e?.returning||(ride&&t-ride.at<5?ride.site:null)
 if(!q||dist(q,p)>1100)return
 const type=rideType(q),boat=type==='boat',truck=type==='truck',heli=type==='heli'
 const rescue=ride?.site===q&&t-ride.at<5,age=rescue?t-ride.at:0
 const left=e?.site===q||e?.returning===q?q.time-e.t:Infinity
 const arrival=Math.min(clamp((left-1.6)/Math.min(q.time*.7,12),0,1),rescue?clamp(1-age/1.7,0,1):1)
 const out=clamp(((d?d.t:!e?.site?age:0)-1.9)/(d?2.7:3.1),0,1)
 const lift=!d&&(e?.site||e?.returning)?e.lift:0
 const shift=arrival*arrival*890*(1-lift),run=out*out*750
 // Bank away from the approach path and climb above the pad.
 const bank=lift*(1-arrival),rise=lift*(heli?780:950)
 const x=boat?q.bx:truck?q.tx:q.x-(heli?0:54),y=boat?q.by:truck?q.ty:q.y-(heli?53:75)
 const vx=x+(boat?0:truck?shift+run+rise:run-shift+bank*bank*380),vy=y+(boat?shift+run+rise:truck?0:-rise-(heli?.36*(shift+run):0))
 if(Math.abs(vx-p.x)>480*view()+220||Math.abs(vy-p.y)>270*view()+220)return
 if(boat||truck){
  if(boat)for(let s of [-1,1])for(let j=0;j<22;j++){
   const f=(t*1.6+j/22)%1
   box(vx+s*(24+f*36),vy+(arrival&&!e?.returning?1:-1)*(93+f*91),10,3,'#accad570')
  }
  groundTransport(q,t,vx,vy,arrival+out+lift===0)
 }else rot(vx,vy,-Math.sin(bank*pi*.7)*.94,()=>flightArt(type,q,t,arrival+out+bank,arrival+out+lift>0))
 const dx=boat?x-27:truck?x-69:heli?x+1:x+84,dy=boat||truck?y:y+(heli?23:type==='cargo'?29:19)
 if(boat&&arrival+out+lift===0){
  box(x-63,y-11,40,22,'#242d31')
  for(let i=0;i<8;i++)box(x-62+i*5,y-9,4,18,'#9b8969')
 }
 if(rescue&&age<3.35){
  const phase=d?Math.max((age-1.7)/1.6,d.t/1.3):(age-1.7)/1.6
  boardActor(ride.person,dx,dy,phase,t)
 }
 if(d){
  if(d.escort)boardActor(d.escort,dx,dy,d.t/1.15,t)
  boardActor(p,dx,dy,(d.t-.14)/1.62,t)
 }
}
