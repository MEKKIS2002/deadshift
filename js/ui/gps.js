function stationRoutes(){
 if(!streetGrid){
 streetGrid=new Int32Array(cols*rows)
 for(let k=0;k<streetGrid.length;k++)if(blocked(k%cols*stride-OX,Math.floor(k/cols)*stride-OY,10))streetGrid[k]=-1
 }
 let from=streetGrid.slice(),queue=new Int32Array(from.length),tail=0
 for(let g of doors)if(g.window||!p.vault&&g.h>0&&!g.wood&&!g.auto){
 for(let y=Math.floor((g.y-49)/stride);y<=(g.y+49)/stride;y++)
 for(let x=Math.floor((g.x-49)/stride);x<=(g.x+49)/stride;x++)
 if(overlapsGate(g,x*stride,y*stride))from[(y+OY/stride)*cols+x+OX/stride]=-1
 }
 const pointAt=k=>({x:k%cols*stride-OX,y:Math.floor(k/cols)*stride-OY})
 let origin=Math.round((p.y+OY)/stride)*cols+Math.round((p.x+OX)/stride)
 for(let d of [0,1,-1,cols,-cols,cols-1,cols+1,1-cols,-1-cols]){
 let k=origin+d
 if(from[k]===0&&line(p,pointAt(k))){from[k]=k;queue[tail++]=k;break}
 }
 const steps=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-1-cols]
 for(let j=0;j<tail;j++){
 let k=queue[j]
 for(let d of steps){
 let n=k+d
 if(from[n]!==0)continue
 if(Math.abs(d)!==1&&Math.abs(d)!==cols){
 let side=d>0?d-cols:d+cols
 if(from[k+side]===-1||from[n-side]===-1)continue
 }
 from[n]=k;queue[tail++]=n
 }
 }
 let routes=stations.filter(q=>machineLocations[q.type]).map(q=>{
 let k=Math.round((q.y+58+OY)/stride)*cols+Math.round((q.x+OX)/stride),path=[],length=0
 if(from[k]>0){
 while(from[k]!==k){
 let a=pointAt(k);path.push(a);k=from[k];length+=dist(a,pointAt(k))
 }
 path.push(pointAt(k))
 }
 return {q,path,length:path.length?length:Infinity}
 }).sort((a,b)=>a.length-b.length)
 return {x:p.x,y:p.y,routes}
}
let pin=null
function refreshGuide(){
 let stamp=doors.map(g=>+!!g.h).join('')+!!p.vault
 if(!guide||dist(p,guide)>42||guide.stamp!==stamp)guide={...stationRoutes(),stamp}
}
function pinRoute(type){
 if(pin?.type===type){pin=null;return}
 refreshGuide()
 pin=guide.routes.find(r=>r.q.type===type&&r.path.length)?.q||null
 if(pin)playFX('snap',.24);else say("No open route")
}
function routeArrow(){
 if(dist(p,pin)<84&&p.y>=pin.y+34&&Math.abs(p.x-pin.x)<36&&inSight(pin)){pin=null;return}
 refreshGuide()
 let r=guide.routes.find(r=>r.q===pin)
 if(!r?.path.length){pin=null;return say('Route blocked')}
 let target=r.path[0]
 for(let k=Math.max(0,r.path.length-22);k<r.path.length;k++){
 let q=r.path[k]
 if(dist(p,q)>24&&line(p,q)&&clearRoute(p,q)){target=q;break}
 }
 let a=Math.atan2(target.y-p.y,target.x-p.x),color=info[pin.type][1]
 rot(480,270,a,()=>{
 let d=57+Math.sin(time*4)*2
 poly([[d+6,0],[d-5,-6],[d-2,0],[d-5,6]],color,'#040b14',1.6)
 })
}

function mapRoutes(s){
 refreshGuide()
for(let type of ['shop','bench','field']){
 let {q,path}=guide.routes.find(r=>pin?.type===type?r.q===pin:r.q.type===type)
 if(!path.length)continue
 c.save();c.beginPath();c.moveTo(p.x*s,p.y*s)
 for(let j=path.length-1;j>=0;j--)c.lineTo(path[j].x*s,path[j].y*s)
 c.lineTo(q.x*s,q.y*s);c.lineJoin='round'
 c.lineWidth=5;c.strokeStyle='#08121c';c.stroke()
 c.lineWidth=2.5;c.strokeStyle=info[type][1];if(type==='bench')c.setLineDash([5,3]);if(type==='field')c.setLineDash([2,4]);c.stroke();c.restore()
 }
}
function mapPins(s){
 for(const r of p.strongrooms||[])if(!r.open){
  const x=r.x*s,y=r.y*s
  box(x-21,y-9,42,18,'#091418');label(r.code,x,y+4,12,r.uses?'#81eabd':'#efb958','center')
 }
 for(let q of extractSites){let x=q.x*s,y=q.y*s,open=siteOpen(q);dot(x,y,13,'#08121c');dot(x,y,11,open?q.col:'#5a6268');label(open?'EX':q.beacon&&wave>=q.wave?'ATC':'W'+q.wave,x,y+4,10,'#08121c','center')}
 for(let {q,path} of guide.routes){
 let x=q.x*s,y=q.y*s,[name,col,sym]=info[q.type]
 if(!path.length)col='#949ca4'
 if(pin===q)dot(x,y,14,'#f6f7e1')
 dot(x,y,12,'#08121c');dot(x,y,10,col);label(sym,x,y+5,16,'#08121c','center')
 }
}


// Local GPS: north-up, about 40 m around you. Only what you can currently see is marked.
function drawGps(cv2){
 let W=cv2.width,H=cv2.height,s=.165*W/320,R=W/2/s+60,old=ctx,g=cv2.getContext('2d')
 let near=(x,y,pad=0)=>Math.abs(x-p.x)<R+pad&&Math.abs(y-p.y)<R+pad
 ctx=g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)
 g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
 box(0,0,W,H,'#1d2a33')
 g.save();g.translate(Math.round(W/2-p.x*s),Math.round(H/2-p.y*s))
 for(let a of streets){let len=Math.hypot(a.u-a.x,a.v-a.y);if(near((a.x+a.u)/2,(a.y+a.v)/2,len/2+a.r))rot(a.x*s,a.y*s,Math.atan2(a.v-a.y,a.u-a.x),()=>box(0,-a.r*s,len*s,2*a.r*s,'#485662'))}
 poly(sea.map(([x,y])=>[x*s,y*s]),'#0d2231')
 for(let d of decks)poly(d.map(([x,y])=>[x*s,y*s]),'#c9ae82')
 if(near(park.x+park.w/2,park.y+park.h/2,Math.max(park.w,park.h)))box(park.x*s,park.y*s,park.w*s,park.h*s,'#335747')
 // A street GPS: every building is the same solid footprint. No interiors, no doors,
 // nothing that says which buildings can be entered.
 for(let pts of roofs)if(!pts.outskirts)poly(pts.map(([x,y])=>[x*s,y*s]),'#2a3137','#3a434a')
 for(let r of blocks)if(near(r.x+r.w/2,r.y+r.h/2,Math.max(r.w,r.h))){if(r.shape)poly(r.shape.map(([u,v])=>[(r.x+u)*s,(r.y+v)*s]),'#2a3137','#3a434a');else{box(r.x*s,r.y*s,r.w*s,r.h*s,'#3a434a');box(r.x*s+1,r.y*s+1,r.w*s-2,r.h*s-2,'#2a3137')}}
 for(let r of walls)if(!r.low&&near(r.x+r.w/2,r.y+r.h/2,Math.max(r.w,r.h)/2)&&!inside(r.x+r.w/2,r.y+r.h/2))box(r.x*s,r.y*s,Math.max(1,r.w*s),Math.max(1,r.h*s),'#3a434a')
 for(let q of streetSites)if(q.active&&near(q.x,q.y))box((q.x-q.w/2)*s,(q.y-q.h/2)*s,q.w*s,q.h*s,'#5e5446')
 for(let q of cars)if(near(q.x,q.y))rot(q.x*s,q.y*s,heading(q),()=>box(-51*s,-23*s,102*s,46*s,q.wreck?'#1c242a':'#5b6568'))
 for(let b of buses)if(near(b.x,b.y,120))rot(b.x*s,b.y*s,b.v?pi/2:0,()=>box(-120*s,-42*s,240*s,84*s,'#7d6840'))
 for(let q of [...loot,...stations])if(!machineLocations[q.type]&&!q.used&&near(q.x,q.y)&&!inside(q.x,q.y)&&inSight(q)){let [,col,sym]=info[q.type||'loot'];dot(q.x*s,q.y*s,7,'#09111b');label(sym,q.x*s,q.y*s+4,11,col,'center')}
 for(let q of caches)if(!q.fall&&near(q.x,q.y)&&!inside(q.x,q.y)&&inSight(q)){dot(q.x*s,q.y*s,7,'#82f6b8');label('A',q.x*s,q.y*s+4,10,'#13222b','center')}
 for(let m of z)if(m.h>0&&near(m.x,m.y)&&!inside(m.x,m.y)&&m.visible&&lit(m)&&clearSight(m))dot(m.x*s,m.y*s,3,'#ff513e')
 for(let b of p.crewBots||[])if(b&&near(b.x,b.y)&&!inside(b.x,b.y))dot(b.x*s,b.y*s,3,'#79efdd')
 g.restore()
 // Stations only when they are inside the visible area.
 for(let q of stations)if(machineLocations[q.type]&&(mapName!=="city"||!inside(q.x,q.y))){
  let [,col,sym]=info[q.type],x=W/2+(q.x-p.x)*s,y=H/2+(q.y-p.y)*s
  if(x<10||y<10||x>W-10||y>H-10)continue
  dot(x,y,9.5,'#08121c');dot(x,y,8,col);label(sym,x,y+4,12,'#08121c','center')
 }
 // Extraction points: always shown, with their reward modifier. Inside the map as a
 // pin, otherwise as an arrow on the edge pointing the way.
 for(let q of extractSites){
  // Each exit is a small flag coloured by danger (green quiet, yellow some extra infected,
  // red loud) with its reward change beside it; grey until it opens.
  let open=siteOpen(q),col=open?q.risk:'#6d767c',x=W/2+(q.x-p.x)*s,y=H/2+(q.y-p.y)*s
  let mod=(q.mult<1?'−':'+')+Math.round(Math.abs(q.mult-1)*100)+'%'
  let inside=x>12&&y>12&&x<W-12&&y<H-12,ix,iy
  if(inside){ix=Math.round(x)-4;iy=Math.round(y)-4}
  else{
   let a=Math.atan2(y-H/2,x-W/2),r=Math.min((W/2-9)/Math.abs(Math.cos(a)||1e-6),(H/2-9)/Math.abs(Math.sin(a)||1e-6)),ax=W/2+Math.cos(a)*r,ay=H/2+Math.sin(a)*r
   rot(ax,ay,a,()=>poly([[6,0],[-4,-5],[-2,0],[-4,5]],col,'#08121c',1.5))
   ix=Math.round(ax-Math.cos(a)*14)-4;iy=Math.round(ay-Math.sin(a)*14)-4
  }
  let tw=textSprite(mod,11,'#fff').w,bw=tw+16
  ix=clamp(ix,3,W-bw-3);iy=clamp(iy,3,H-12)
  box(ix-2,iy-2,bw,13,'#08121ccc');pixIcon(ctx,'flag',ix,iy,col)
  label(mod,ix+10,iy+9,11,open?'#eef3f0':'#8a949a')
 }
 // You, facing where you aim.
 rot(W/2,H/2,aimAngle(),()=>{g.beginPath();g.moveTo(10,0);g.lineTo(-6,-6.5);g.lineTo(-3,0);g.lineTo(-6,6.5);g.closePath();g.fillStyle='#09111b';g.lineWidth=4;g.strokeStyle='#09111b';g.stroke();g.fillStyle='#ffffff';g.fill()})
 // North marker and a 10 m scale bar (about 23 units per metre).
 box(W-30,10,20,20,'#08121ccc');label('N',W-20,25,13,lime,'center')
 box(14,H-18,230*s,3,'#e8eddc');box(14,H-22,2,8,'#e8eddc');box(14+230*s-2,H-22,2,8,'#e8eddc');label('10 m',20+230*s,H-12,12,'#e8eddc')
 g.restore()
 g.lineWidth=2;g.strokeStyle='#4c6168';g.strokeRect(1,1,W-2,H-2)
 ctx=old
}
function radar(){
 if(mode!=='atlas')return;let big=true,s=mapName==='sunburn'?.21:mapName==='westbridge' ? .052 : .0525,w=X*s,h=Y*s,x=36,y=110
 if(big)box(0,0,960,540,'#040b13f5')
 rot(x,y,0,()=>{
 box(-4,-4,w+8,h+8,'#08111b');box(0,0,w,h,'#243340')
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.translate(OX*s,OY*s);for(let a of streets)rot(a.x*s,a.y*s,Math.atan2(a.v-a.y,a.u-a.x),()=>box(0,-a.r*s,Math.hypot(a.u-a.x,a.v-a.y)*s,2*a.r*s,'#485662'))
 box(0,2020*s,5200*s,380*s,'#254440')
 poly(sea.map(([x,y])=>[x*s,y*s]),'#0d2231')
 for(let d of decks)poly(d.map(([x,y])=>[x*s,y*s]),'#c9ae82')
 box(park.x*s,park.y*s,park.w*s,park.h*s,'#335747')
 for(let path of park.paths||[])for(let j=1;j<path.length;j++){let [a,b]=path[j-1],[u,v]=path[j];stroke((park.x+a)*s,(park.y+b)*s,(park.x+u)*s,(park.y+v)*s,2,'#718276',ctx)}
 for(let [a,b] of [[-400,740]])box(a*s,-OY*s,(b-a)*s,(OY-375)*s,'#08121c')
 for(let pts of roofs)if(!pts.outskirts)poly(pts.map(([x,y])=>[x*s,y*s]),'#0e1923','#394452')
 for(let r of blocks)if(r.shape)poly(r.shape.map(([u,v])=>[(r.x+u)*s,(r.y+v)*s]),'#29434a');else box(r.x*s,r.y*s,r.w*s,r.h*s,'#29434a')
 for(let r of walls)if(!r.low&&(mapName!=="city"||!inside(r.x+r.w/2,r.y+r.h/2)))box(r.x*s,r.y*s,Math.max(1,r.w*s),Math.max(1,r.h*s),r.w===300?'#0c1d35':'#687981')
 for(let q of streetSites)if(q.active)box((q.x-q.w/2)*s,(q.y-q.h/2)*s,q.w*s,q.h*s,"#9e7959")
 for(let q of cars)rot(q.x*s,q.y*s,heading(q),()=>box(-51*s,-23*s,102*s,46*s,q.wreck?'#1c242a':'#7b898a'))
 for(let b of buses)rot(b.x*s,b.y*s,b.v?pi/2:0,()=>{box(-120*s,-42*s,240*s,84*s,'#bb9246');if(big)box(-12*s,-17*s,24*s,34*s,'#634a2a')})
 if(mapName==='sunburn'){
  box(sunX*s,(sunY+1250)*s,X*s,254*s,'#485662')
  for(const [u,v,name] of [[365,280,'MOTEL'],[932,568,'DINER'],[1780,460,'AUTO'],[788,915,'GAS']]){
   label(name,(sunX+u)*s,(sunY+v)*s,12,'#ffcf75','center')
  }
 }else if(mapName==='westbridge')westAtlas(s)
 else for(let [x,y,text,col] of [[4800,2990,'EXCHANGE','#ffcf75'],[4020,-1370,'POLICE HQ','#bedbff'],[6470,-1260,'PARK','#aeecbb']]){box(x*s-text.length*3.6-4,y*s-9,text.length*7.2+8,17,'#07131dea');label(text,x*s,y*s+4,11,col,'center')}
ctx.restore();ctx.save();ctx.translate(OX*s,OY*s);for(let g of doors)if(g.h&&dist(g,p)<600*view()&&clearSight(g))box(g.x*s-1,g.y*s-1,3,3,g.hot>0?'#fc4b33':'#dbb075')
 mapRoutes(s)
 for(let q of [...loot,...stations])if(!machineLocations[q.type]&&!q.used&&inSight(q)){
 let [name,col,sym]=info[q.type||'loot']
 if(big){dot(q.x*s,q.y*s,8,'#09111b');label(sym,q.x*s,q.y*s+5,14,col,'center')}
 else box(q.x*s-1,q.y*s-1,q.type?3:2,q.type?3:2,col)}
 for(let m of z)if(m.visible&&lit(m)&&clearSight(m))dot(m.x*s,m.y*s,big?3:2,'#ff513e')
 for(let q of caches)if(!q.fall&&inSight(q)){dot(q.x*s,q.y*s,big?8:3,'#82f6b8');if(big)label('A',q.x*s,q.y*s+4,12,'#13222b','center')}

 mapPins(s);eventPins(s)
 dot(p.x*s,p.y*s,7,'#09111b');dot(p.x*s,p.y*s,5,'white');ctx.restore()
 if(big){
 label(mapName==='sunburn'?'SUNBURN':mapName==='westbridge'?'WESTBRIDGE':'BLACKWATER',0,-28,33,lime,'left','Impact')
 label(mapName==='sunburn'?'ROUTE 9   /   TAB · KIT':mapName==='westbridge'?'TERMINAL 2   /   TAB · KIT':'CITY MAP   /   TAB · KIT',w,-29,13,'#b4c5cc','right')
 let a=mapName==='westbridge'?660:w+32
 label('STATIONS',a,-27,26,'#f2f4dd','left','Impact')
 for(let [i,type] of ['bench','shop','field'].entries()){
 let y=i*75,col=info[type][1],r=guide.routes.find(r=>pin?.type===type?r.q===pin:r.q.type===type)
 label('['+(i+1)+'] '+['WORKBENCH','SUPPLIES','FIELD GEAR'][i]+(pin?.type===type?'  ◆':''),a,y+12,17,col)
 label(['Weapon parts','Healing and utility','Gear and upgrades'][i],a,y+34,13,'#d7e1e2')
 label(!r.path.length?'No open route':r.length<36?'Nearby':['Dashed route','Solid route','Dotted route'][i],a,y+54,12,col)
 }
 box(a,220,213,1,'#354753')
 label('IN SIGHT',a,242,14,'#acb8bf')
 for(let [i,type] of ['crate','wall','loot'].entries()){
 let [name,col,sym]=info[type];label(sym+'  '+name,a,265+i*22,13,col)
 }
 label('A  Ammo crate',a,331,13,'#82f6b8')
 label('● You',0,h+33,13,'white');label('● Infected',79,h+33,13,'#ff6654');label('■ Bus',195,h+33,13,'#e4b766')
 label('● No open route',274,h+33,13,'#949ca4')
 label('EX Extraction',410,h+33,13,'#ffc66a')
 label('1 / 2 / 3   Toggle route   ·   Approach from below',0,h+65,14,'#c6d4d8')
 label('Tab · kit / Esc · close',a,391,14,lime)

 }
 })
}
