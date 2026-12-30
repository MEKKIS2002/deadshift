// Roll high-value incidents once per raid. Keep these independent of the rare drop roll.
const dispatchTypes=[
 {name:'Downed helicopter',code:'H',color:'#ff9956',call:'Aircraft down · Recover the flight case'},
 {name:'Stranded convoy',code:'C',color:'#ffd171',call:'Convoy abandoned · Search the cargo'},
 {name:'Emergency relay',code:'R',color:'#78e6db',call:'Open channel · Answer the field radio'}
]
const sceneArt=[]
function dispatchAudio(type,location){
 if(!master||muted)return
 library['dispatch'+type]??=rideBuffers[type]??=decodePCM(evacPCM[type])
 playFX('dispatch'+type,.34,location,.83)
}
function transmit(q,message){
 p.transmission={message,until:time+5,color:q.color}
 playFX('staticBurst',.19)
}
function incidentTick(){
 if(!p.dispatch){
  const order=[2]
  if(rnd(1)<.1)order.push(0)
  if(rnd(1)<.1)order.push(1)
  for(let j=order.length-1;j>0;j--){const k=Math.floor(rnd(j+1));[order[j],order[k]]=[order[k],order[j]]}
  p.dispatch={order,sites:[],next:time+72+rnd(20)}
 }
 const d=p.dispatch
 if(d.order.length&&!lab.f5&&time>=d.next){
  if(Math.abs(time-p.nextEvent)<12)d.next=time+18
  else if(startIncident(d.order[0])){d.order.shift();d.next=time+115+rnd(35)}
  else d.next=time+8
 }
 for(const q of d.sites){
  if(q.done)continue
  if(q.kind===2&&time>=q.until){
   q.done=true
   if(q===p.emergency)p.emergency=null
   continue
  }
  if(!q.heard&&dist(q,p)<245){
   q.heard=true
   if(q.kind===2)playFX('staticBurst',.32,q)
   else dispatchAudio(q.kind?'truck':'heli',q)
  }
  if(q.kind===2&&q.active&&time>=q.pulse){
   q.pulse=time+8;reportNoise(q,550)
  }
 }
}
// Place the action point in open space, with the vehicle bodies offset behind it.
// Reserve a walkable margin for detours. Store only the occupied raster spans.
function incidentBodies(kind,x,y){
 if(kind===2)return []
 return (kind===0?[[0,-48,50,21],[-93,-48,44,8]]:[[-84,-51,73,29],[81,-51,54,25]])
  .map(([dx,dy,w,h])=>({x:x+dx,y:y+dy,w,h}))
}
function fitsIncident(q){
 if(!crewClear(q,{x:q.x,y:q.y+40})||inside(q.x,q.y)||!clearBoxSpot(q)||extractSites.some(e=>dist(e,q)<e.r+240)||
  p.dispatch.sites.some(e=>dist(e,q)<(q.kind===2||e.kind===2?245:350))||caches.some(e=>dist(e,q)<200)||loot.some(e=>dist(e,q)<180))return false
 if(mapName==='westbridge'&&!westRooms.some(b=>b.outside&&q.x>b.x+40&&q.x<b.x+b.w-40&&q.y>b.y+95&&q.y<b.y+b.h-40))return false
 if(q.kind===2){
  for(const u of [-44,0,44])for(const v of [-65,-25,15])
   if(blocked(q.x+u,q.y+v,10)||inside(q.x+u,q.y+v))return false
  return true
 }
 for(const b of q.bodies){
  for(let i=-b.w-30;i<=b.w+30;i+=12)for(let j=-b.h-28;j<=b.h+28;j+=12)
   if(blocked(b.x+i,b.y+j,10))return false
  const frame=frameOf({x:b.x,y:b.y,rx:b.w,ry:b.h})
  if(!bodyPixels(frame,10,pads,0)||!bodyPixels(frame,0,solids,0))return false
  if(floorGuns.some(m=>Math.abs(m.x-b.x)<b.w+20&&Math.abs(m.y-b.y)<b.h+20))return false
  if(z.some(m=>Math.abs(m.x-b.x)<b.w+25&&Math.abs(m.y-b.y)<b.h+25))return false
  if(doorsNear(b.x-b.w-40,b.y-72,b.x+b.w+40,b.y+72).some(g=>dist(g,b)<b.w+65))return false
 }
 return true
}
function markIncident(q){
 for(const b of q.bodies)for(const [map,r] of [[pads,10],[solids,0]]){
  const w=b.w+r,h=b.h+r,start=(b.y+OY-h)*X+b.x+OX-w
  p.dispatch.spans??=[]
  p.dispatch.spans.push({map,start,stride:X,w,h})
  for(let y=start;y<start+2*h*X;y+=X)for(let i=y;i<y+2*w;i++)map[i]|=4
 }
}
function clearIncidents(first=0){
 if(typeof p==='undefined'||!p?.dispatch?.spans)return
 for(const {map,start,stride,w,h} of p.dispatch.spans.splice(first))
  for(let y=start;y<start+2*h*stride;y+=stride)for(let i=y;i<y+2*w;i++)map[i]&=~4
}
function startIncident(kind){
 const d=p.dispatch
 if(d.sites.some(s=>s.kind===kind))return false
 // Bound route work to a single candidate per attempt, never per frame.
 const candidates=[],outside=mapName==='westbridge'?westRooms.filter(b=>b.outside):null
 for(let j=0;j<100;j++){
  const b=outside&&j%2?outside[Math.floor(rnd(outside.length))]:null
  const a=j*2.4,r=260+rnd(850)
  const x=Math.round(b?b.x+rnd(b.w):p.x+r*Math.cos(a)),y=Math.round(b?b.y+rnd(b.h):p.y+r*Math.sin(a))
  const q={x,y,kind,bodies:incidentBodies(kind,x,y)}
  if(dist(q,p)>(mapName==="westbridge"?240:370)&&fitsIncident(q))candidates.push(q)
  if(candidates.length===4)break
 }
 const q=candidates.sort((a,b)=>dist(a,p)-dist(b,p))[0]
 if(!q)return false
 // Trace against the wreck too, so its body cannot cut off the approach.
 const prior=d.spans?.length||0
 markIncident(q)
 if(!line(p,q)&&!raidPath(p,q,line,1600)){
  clearIncidents(prior);return false
 }
 Object.assign(q,dispatchTypes[kind],{at:time,until:time+150,onUse:useIncident,
  usePrompt:()=>['Recover flight case','Search convoy cargo','Answer emergency radio'][kind]})
 d.sites.push(q)
 if(kind===0){reportNoise(q,950);playFX('metal_thud1',.35,null,.66);playFX('glass_break2',.14,null,.8,.16)}
 transmit(q,q.call)
 return true
}
function useIncident(q){
 if(!p.dispatch?.sites.includes(q)||q.done||q.active)return
 if(q.kind===2){
  if(time>=q.until)return
  Object.assign(q,{id:'rescue',active:true,name:'Emergency airlift',color:'#8cf4c6',col:'#8cf4c6',risk:'#ffc366',
   wave:1,r:58,time:14,loud:.65,mult:.75,until:time+60,pulse:time})
  p.emergency=q;p.answered=1
  transmit(q,'Airlift confirmed · Hold 14s / −25% XP, coins & valuables')
  return
 }
 q.done=true
 reportNoise(q,620)
 playFX('metal_scrape1',.38,q);playFX('metal_thud1',.34,q,.93,.26)
 const goods=[]
 if(q.kind===0){
  p.wreckRecovered=1
  goods.push(treasure(variedFind('valuable2',valuablePools[2])),{type:'component',index:10})
 }else{
  p.convoyRecovered=1
  const ids=rarities[2].ids,i=ids[Math.floor(rnd(ids.length))]
  goods.push({type:'dropped',i,loaded:cap(i),reserve:packs[i]},{type:'component',index:11})
  scatter(p,'ammo',12,sidearm(i)?0:1)
 }
 for(const item of goods)putOnFloor({...item,...dropSpot(),angle:rnd(.7)-.35})
}
function incidentHud(y){
 const d=p.dispatch
 if(!d)return
 const message=p.transmission
 if(message&&time<message.until){
  const [title,detail]=message.message.split(' · ')
  for(let i=0;i<5;i++){
   const h=3+Math.round(7*Math.abs(Math.sin(time*10+i*2)))
   box(22+i*3,96-h/2,2,h,message.color)
  }
  label(title.toUpperCase(),43,100,12,message.color)
  label(detail.toUpperCase(),22,115,10,'#e7e4d6')
 }
 for(const q of d.sites)if(!q.done){
  const col=q.color
  label(q.active?'EX':q.code,29,y+11,12,col,'center')
  label(Math.ceil(dist(p,q)/23)+'m',43,y+11,11,col)
  rot(92,y+6,Math.atan2(q.y-p.y,q.x-p.x),()=>poly([[7,0],[-5,-5],[-2,0],[-5,5]],col))
  if(q.kind===2)label(Math.ceil(q.until-time)+'s',108,y+11,11,col)
  y+=24
 }
}
function incidentPins(s){
 if(!p.dispatch)return
 for(const q of p.dispatch.sites)if(!q.done){
  const x=q.x*s,y=q.y*s
  dot(x,y,10,'#09131c');dot(x,y,8,q.color)
  label(q.active?'EX':q.code,x,y+4,11,'#10161a','center')
  label(q.name.toUpperCase(),x,y-14,11,q.color,'center')
 }
}

// Bake the vehicles, rotor fragments and spill once. Only fire, beacons and
// radio meters change while the site is on screen.
function incidentArt(kind){
 if(sceneArt[kind])return sceneArt[kind]
 const sheet=document.createElement('canvas'),old=ctx
 sheet.width=408;sheet.height=230
 const R=seeded(1862+kind)
 try{
  ctx=sheet.getContext('2d');ctx.translate(204,154);ctx.imageSmoothingEnabled=false
  for(let i=0;i<80;i++){
   const x=Math.round(R()*300-150),y=Math.round(R()*80-81)
   box(x,y,2+Math.floor(R()*6),2,i%3?'#0c141ab0':'#87908094')
  }
  if(kind===0){
   for(let j=0;j<45;j++)oval(R()*106-70,R()*51-72,10+R()*22,6+R()*14,'#0e1015a0',R()*pi,ctx)
   ctx.drawImage(airframe('heli',true),-200,-248)
   rot(0,-48,0,()=>{
    for(const [a,len] of [[.3,102],[1.82,37],[3.5,82],[5.11,92]]){
     rot(0,0,a,()=>{
      box(0,-4,len,8,'#11171b');box(6,-3,len-9,5,'#434b4b')
      box(5,-3,len-8,1,'#818675');box(len-9,-3,4,5,'#d5ad57')
     })
    }
    dot(0,0,10,'#10181c');dot(0,0,7,'#727567');dot(0,0,4,'#303531')
    for(let j=0;j<48;j++)box(-54+R()*38,R()*27-13,3+R()*6,3,j%3?'#151716ad':'#8f4229b8')
    for(let j=0;j<4;j++)stroke(44,6,35+R()*19,R()*30-14,1,'#bdd6d990')
    rot(71,-46,-.65,()=>{box(0,0,42,6,'#11191c');box(1,1,40,3,'#646958');box(34,1,4,4,'#ecc763')})
   })
  }else{
   westMilitaryVehicle(-84,-51,0,'truck',false)
   westMilitaryVehicle(81,-51,0,'humvee',false)
   for(const x of [-90,74,104])rot(x,-6,R()*.56-.28,()=>{
    pixPanel(-12,-8,24,17,'#837050',{mat:'wood',cut:2})
    for(const h of [-8,6])box(h,-8,3,17,'#423e30')
    box(-4,-3,8,5,'#d7c69a');box(-3,-2,5,1,'#463e36')
   })
  }
 }finally{ctx=old}
 return sceneArt[kind]=sheet
}
function drawIncidents(){
 if(!p.dispatch)return
 for(const q of p.dispatch.sites){
  const {x,y,kind}=q
  if(Math.abs(x-p.x)>480*view()+205||Math.abs(y-p.y)>270*view()+160)continue
  const blink=Math.sin(time*6)>0
  if(kind<2){
   ctx.drawImage(incidentArt(kind),x-204,y-154)
   if(!kind){
    smoke(x-34,y-51,time,['#383737','#616061'])
    glow(x-34,y-51,54+Math.sin(time*17)*5,'#ff5b196f')
    for(let i=0;i<12;i++){
     const t=(time*1.6+i*.31)%1
     box(x-46+i*2+Math.sin(i+t*6)*3,y-47-t*16,4,5+5*(1-t),t<.35?'#ffe28a':t<.72?'#e97728':'#af4025')
    }
   }else if(blink)for(const u of [-156,132]){
    box(x+u,y-72,4,5,'#ffba54');glow(x+u,y-70,30,'#ff97265c')
   }
  }
  if(kind===2&&q.done)continue
  rot(x,y,0,()=>{
   if(kind===2){
    if(q.active){
     for(let i=0;i<8;i++)rot(0,0,i*pi/4,()=>{box(54,-3,7,6,'#23413b');box(55,-2,5,4,blink?'#c2ffdc':'#51796a')})
     smoke(50,0,time,['#53be94','#95dac6'])
    }
    pixPanel(-18,-12,36,24,'#556458',{mat:'metal',cut:3})
    box(-16,-8,31,16,'#111f24');box(-13,-6,16,9,'#307162')
    for(let i=0;i<7;i++)box(-12+i*2,1,1,-2-Math.sin(time*9+i)*3,'#a2ffd2')
    for(let j=0;j<2;j++){dot(9,j*7-4,3,'#939789');box(9,j*7-6,1,3,'#253034')}
    stroke(-14,-10,-23,-37,2,'#11171a');box(-24,-39,3,4,'#ec6443')
    for(let j=0;j<3;j++)if(time*2%3>j)box(-30+j*5,-43-j*4,3,3,q.color)
   }else{
    pixPanel(-19,-12,38,24,kind?'#666941':'#bc5930',{mat:'metal',cut:3})
    if(q.done){box(-16,-10,32,19,'#12191d');box(-14,-6,28,12,'#303633')}
    else{
     for(const u of [-13,10]){box(u,-12,4,24,'#232929');box(u,-4,4,6,'#aeb39e')}
     box(-6,-4,12,8,'#e0d8b2');box(-5,-3,9,2,'#574a37');box(-5,0,6,1,'#574a37')
    }
   }
   if(!q.done&&!q.active){box(15,-11,3,3,q.color);if(blink)glow(16,-10,17,q.color+'6a')}
  })
 }
}
