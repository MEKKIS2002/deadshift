function resetFeedback(){
 stompAt=-1;stompForce=0
 splinters.length=motes.length=traces.length=scuffs.length=0
 cameraX=cameraY=confirmTime=rumbleTime=0;critical=lethal=false
}
function vibration(strength,duration){
 if(!prefs.rumble||time<rumbleTime||!document.hasFocus())return
 rumbleTime=time+.045
 try{
 let pad=Array.from(navigator.getGamepads?.()||[]).find(q=>q?.vibrationActuator)
 if(pad)pad.vibrationActuator.playEffect('dual-rumble',{duration,strongMagnitude:strength*.56,weakMagnitude:strength,startDelay:0})?.catch(()=>{})
 else if(navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(Math.round(duration*.4))
 }catch{}
}
function impulse(a,force){
 cameraX=clamp(cameraX+Math.cos(a)*force,-6,6)
 cameraY=clamp(cameraY+Math.sin(a)*force,-6,6)
}
const clouds=['#ad9d8a','#b1c2d2','#981b29'].map(col=>{
 let tile=document.createElement('canvas');tile.width=tile.height=64
 let g=tile.getContext('2d')
 for(let j=0;j<22;j++){
 let a=j*2.4,d=Math.sqrt(j)*4,x=32+Math.cos(a)*d,y=32+Math.sin(a)*d,r=14-j*.23
 let grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,col+'a0');grad.addColorStop(1,col+'00')
 g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 return tile
})
function mote(x,y,a,speed,size,life,kind){
 motes.push({x,y,v:Math.cos(a)*speed,u:Math.sin(a)*speed,size,life,kind,start:time})
 if(motes.length>340)motes.splice(0,24)
}
// Bake a unique chip once per strike, with a broken bevel and a recessed core.
function chipArt(wood,metal,angle,weight){
 let tile=document.createElement('canvas');tile.width=tile.height=40
 let t=tile.getContext('2d')
 t.translate(20,20);t.scale(2,2)
 let size=(.82+weight*.46)*(.86+rnd(.29)),face=metal?'#9eaebe':wood?'#ad7748':'#807d74'
 function shape(points,color){
 t.beginPath();for(let [x,y] of points)t.lineTo(x,y)
 t.closePath();t.fillStyle=color;t.fill()
 }
 let vertices=[],pit=[]
 for(let i=0;i<12;i++){
 let a=angle+(i+rnd(.55))*pi/6,r=size*(1.12+rnd(metal?.45:1.02))
 let x=Math.cos(a),y=Math.sin(a)
 vertices.push([r*x,r*y])
 pit.push([size*x*(.6+rnd(.38)),size*y*(.61+rnd(.3))])
 }
 let soot=t.createRadialGradient(0,0,0,0,0,4*size)
 soot.addColorStop(0,'#050608b8');soot.addColorStop(1,'#08090900')
 t.fillStyle=soot;t.fillRect(-10,-10,20,20)
 for(let i=0;i<(wood?7:metal?2:4);i++){
 let a=wood?(i%2)*pi+rnd(.26)-.13:metal?angle+rnd(.4)-.2:rnd(pi*2)
 t.save();t.rotate(a)
 let reach=size*(2+rnd(wood?4:2.6)),k=rnd(2)-1
 shape([[1,k-.64],[reach*.61,k+.12],[reach,k-.46],[reach*.61,k+.54],[1,k+.36]],metal?'#a4bbcca6':'#080909c4')
 if(!metal)shape([[1,k+.31],[reach*.85,k+.18],[2.3,k+.91]],wood?'#bf915eaa':'#9a988955')
 t.restore()
 }
 shape(vertices,wood?'#452820':metal?'#252f37':'#383937')
 for(let i=0;i<12;i++){
 let j=(i+1)%12
 t.globalAlpha=.32+rnd(.64)
 shape([vertices[i],vertices[j],pit[j],pit[i]],vertices[i][1]>.2?face:'#121516')
 }
 t.globalAlpha=1
 shape(pit,'#040609')
 if(metal)shape([[.4,1],[1.55,.62],[.68,1.59]],'#dde8ef')
 return tile
}
function drawChips(){
 c.save()
 for(let f of scuffs){
 if(f.g&&(!f.g.h||f.wasDoor!==f.g.wood||f.g.changed!==f.changed||openSlit(f.g,(f.g.v?f.v-f.g.y:f.u-f.g.x)*48/(f.g.span||48))))continue
 let dx=f.car?f.car.x-f.cx:0,dy=f.car?f.car.y-f.cy:0;if(f.car){let at=worldPoint(frameOf(f.car,f.car.x,f.car.y,f.car.turn-f.turn),f.u-f.cx,f.v-f.cy);dx=at.x-f.u;dy=at.y-f.v}
 let q={x:f.x+dx,y:f.y+dy}
 if(Math.abs(q.x-p.x)>505*view()||Math.abs(q.y-p.y)>292*view()||!lit(q)||!clearSight(q))continue
 c.globalAlpha=.89*clamp((f.life-time+f.start)/6,0,1)
 c.save();c.translate(f.u+dx,f.v+dy);if(f.car)c.rotate(f.car.turn-f.turn)
 if(f.g?.v)c.rotate(pi/2)
 c.drawImage(f.art,-10,-10,20,20);c.restore()
 }
 c.restore()
}

// Intersect the swept projectile with the same plane used for sight, even at grazing angles.
function damagePane(g,amount){
 g.paneHP=Math.max(0,g.paneHP-amount)
 if(!g.paneHP)shatter(g)
 else if(dist(g,p)<480)playFX('pane',.22,g,.62+rnd(.21))
}
function shootPane(g,b){
 damagePane(g,power(b.i))
 return true // Even the shot that breaks a pane stops here.
}
function busGlass(){
 for(let bus of buses){
 if(Math.abs(bus.x-p.x)>1050||Math.abs(bus.y-p.y)>660)continue
 for(let g of bus.panes)if(g.paneHP<120)rot(g.x,g.y,g.v?pi/2:0,()=>{
 let w=g.span-1
 if(!g.glass){
 box(-w,-3,2*w,6,'#101821')
 for(let side of [-1,1])poly([[side*w,-3],[side*(w-4),-3],[side*w,2]],'#b1d2d7')
 }else for(let i=0;i<Math.ceil((120-g.paneHP)/30);i++){
 let x=(i%2?1:-1)*w*(.2+.16*i)
 stroke(x,-3,x+2,0,1,'#e1faff');stroke(x+2,0,x-2,3,1,'#253744')
 }
 })
 }
}
function hitTimber(b,x,y){
 for(let g of doors){
 if(!(g.h||g.glass)||Math.abs(x-g.x)>52||Math.abs(y-g.y)>52)continue
 let a=g.v?b.x-g.x:b.y-g.y,end=g.v?x-g.x:y-g.y
 if(a*end>0||a===end||!a)continue
 let t=a/(a-end),u=b.x+(x-b.x)*t,v=b.y+(y-b.y)*t
 let offset=(g.v?v-g.y:u-g.x)*48/(g.span||48)
 if(Math.abs(offset)>48)continue
 if(!g.h||openSlit(g,offset)){if(g.glass)return shootPane(g,b);continue}
 if(g.cell){playFX('clang',.32,g);return true}contactFX(b,u,v,g)
 return true
 }
 for(let bus of buses){
 if(Math.abs(x-bus.x)>(bus.v?44:120)||Math.abs(y-bus.y)>(bus.v?120:44))continue
 for(let g of bus.panes){
 if(!g.glass)continue
 let a=g.v?b.x-g.x:b.y-g.y,end=g.v?x-g.x:y-g.y
 if(a*end>0||a===end||!a)continue
 let t=a/(a-end),offset=g.v?b.y+(y-b.y)*t-g.y:b.x+(x-b.x)*t-g.x
 if(Math.abs(offset)<=g.span)return shootPane(g,b)
 }
 }
 return false
}
function contactFX(b,x,y,gate=null){
 let g=gate
 let car=cars.find(q=>containsBody(frameOf(q),x,y,1))
 let metal=car||
 buses.some(q=>Math.abs(x-q.x)<(q.v?45:122)&&Math.abs(y-q.y)<(q.v?122:45))||
 stations.some(q=>machineLocations[q.type]&&Math.abs(x-q.x)<27&&Math.abs(y-q.y)<37)
 let a=Math.atan2(-b.u,-b.v),weight=clamp(Math.sqrt(guns[b.i][3]/35),.65,1.7)
 if(lastClank<=0){
 playFX(g?'wood'+Math.floor(rnd(3)):metal?'clang':'masonry',.42*weight,b,1.09-weight*.12);lastClank=.043
 }
 if(!lit(b)||!clearSight(b))return
 let count=Math.round((metal?3:6)*weight)
 for(let j=0;j<count;j++)mote(b.x,b.y,a+rnd(2.5)-1.25,20+rnd(90),weight*(17+rnd(19)),.26+rnd(.35),metal?1:0)
 for(let j=0;j<6*weight;j++)mote(b.x,b.y,a+rnd(2.95)-1.475,80+rnd(235),.8+rnd(1.3),.1+rnd(.19),metal&&j<4?3:g?7:4)
 // Keep the visibility probe outside the surface and the chip just inside it.
 let u=x,v=y
 if(g){if(g.v)u=g.x;else v=g.y}
 else{
 let l=0,r=1
 for(let j=0;j<5;j++){
 let mid=(l+r)*.5
 if(highBlocked(b.x+(x-b.x)*mid,b.y+(y-b.y)*mid))r=mid
 else l=mid
 }
 u=b.x+(x-b.x)*r;v=b.y+(y-b.y)*r
 let nx=Number(!!highBlocked(u+1,v))-Number(!!highBlocked(u-1,v))
 let ny=Number(!!highBlocked(u,v+1))-Number(!!highBlocked(u,v-1))
 u+=nx*1.86;v+=ny*1.86
 }
 scuffs.push({x:b.x,y:b.y,u,v,g,wasDoor:g?.wood,changed:g?.changed,car,turn:car?.turn,cx:car?.x,cy:car?.y,art:chipArt(g,metal,a,weight),start:time,life:48})
 if(scuffs.length>96)scuffs.shift()
}
function feedbackTick(dt){
 cameraX*=Math.exp(-dt*27);cameraY*=Math.exp(-dt*27)
 for(let list of [motes,traces,scuffs,splinters]){
 let write=0
 for(let f of list)if(time-f.start<(f.life||16))list[write++]=f
 list.length=write
 }
}
function drawFeedback(){
 c.save();clipView()

 for(let f of motes){
 let t=time-f.start,k=t/f.life,d=(1-Math.exp(-t*6))/6
 let x=f.x+f.v*d,y=f.y+f.u*d
 if(f.kind===6){
 c.globalAlpha=(1-k)*.69
 let lift=8*Math.sin(pi*k)
 stroke(x,y-lift,x-f.v*.017,y-lift-f.u*.017,1,'#bedce5')
 }else if(f.kind===5){c.globalAlpha=1-k*k;stroke(x,y+t*t*80,x-f.v*.027,y+t*t*80-f.u*.027,f.size,'#a60e22');dot(x,y+t*t*80,f.size*.55,'#ef4841')}else if(f.kind<=2){
 let size=f.size*(.46+1.7*k)
 c.globalAlpha=(1-k)**2*(f.kind===2?.84:f.kind===0?.83:.49)
 c.drawImage(clouds[f.kind],x-size,y-size-t*21,size*2,size*2)
 }else{
 c.globalAlpha=1-k*k;y+=t*t*180
 if(f.kind===3){
 stroke(x,y,x-f.v*.035*(1-k),y-f.u*.035*(1-k),f.size,'#ffb248')
 dot(x,y,f.size*.79,'#fff9cc')
 }else rot(x,y,t*19+f.u,()=>{
 let w=f.size*(f.kind===7?2.6:1.24)
 poly([[-w,0],[w,-f.size*.42],[w*.42,f.size*.56]],f.kind===7?'#b78b5b':f.v>0?'#aaa699':'#716e67')
 })
 }
 }
 for(let q of traces){
 let fade=1-(time-q.start)/q.life
 c.globalAlpha=fade*.14;stroke(q.x,q.y,q.u,q.v,2.6,'#ff8c2a')
 c.globalAlpha=fade*.54;stroke(q.x,q.y,q.u,q.v,1,q.col)
 let tx=q.x+(q.u-q.x)*.62,ty=q.y+(q.v-q.y)*.62
 c.globalAlpha=fade*.86;stroke(tx,ty,q.u,q.v,1.1,'#fff2c2')
 }
 c.restore()
}
function shotEffect(i){
 let heavy=[2,4,8,11,17,20,22].includes(i),a=Math.atan2(mouse.y-270,mouse.x-480)
 let strength=clamp(Math.sqrt(guns[i][3]*guns[i][5]/32),.7,1.9)
 recordVolley(i);strength*=kickScale(i)*(1.46+.84*p.volleyHeat);p.kick=Math.min(13,3.9*strength+p.kick*.43);let quiet=has('silencer',i)
 p.flareDur=quiet?0:(.046+rnd(.026));p.flare=p.flareDur;p.flareSeed=rnd(100);p.flareScale=(heavy?1.28:sidearm(i)?.82:1)*(.82+rnd(.38));p.barrel=a
 p.twist=(rnd(2)-1)*.034
 impulse(a,2.55*strength);vibration(.29*strength,heavy?79:46)
 shake=Math.max(shake,heavy?1.65:.88)
 let muz=muzzleOrigin(i,a)
 // Warm gunpowder smoke wisps, kicked-up dust and hot orange muzzle sparks from the barrel tip.
 for(let j=0;j<(quiet?2:heavy?5:3);j++)mote(muz.x,muz.y,a+rnd(1.1)-.55,(quiet?28:48)+rnd(75),6+rnd(6),.22+rnd(.22),0)
 if(!quiet){
  for(let j=0;j<(heavy?4:2);j++)mote(muz.x,muz.y,a+(rnd(2)-1)*1.35,18+rnd(42),8+rnd(7),.32+rnd(.28),0)
  for(let j=0;j<(heavy?4:2);j++)mote(muz.x,muz.y,a+rnd(.65)-.325,135+rnd(145),.7+rnd(.65),.06+rnd(.07),3)
  if([17,20,22].includes(i)){
   let gx=muz.x-Math.cos(a)*12,gy=muz.y-Math.sin(a)*12
   for(let s of [-1,1])mote(gx,gy,a+s*1.55+rnd(.3)-.15,35+rnd(30),4+rnd(3),.16+rnd(.1),0)
  }
 }
 if(quiet){playFX('fire'+i,.14,null,.78+rnd(.04));playFX('snap',.15,null,1.36,.03)}else playFX('fire'+i,heavy?.9:.74,null,.972+rnd(.056))
 if(!quiet&&shelter(p))playFX('fire'+i,.135,null,.74,.054)
 if(!p.ammo[i])playFX('snap',.29,null,1.35,.08)
 piece(p.x+9*Math.cos(a),p.y+9*Math.sin(a),a+1.4+rnd(.65),85+rnd(45),'shell','#fcd482',3)
}
function impact(m,dead,shot){
 let a=shot?Math.atan2(shot.u,shot.v):Math.atan2(m.y-p.y,m.x-p.x)
 if(clearSight(m)){
 let head=shot?.zone==='head'
 if(marker<.09||dead||head){marker=dead?.21:.128;lethal=dead;critical=head}
 if((dead||head)&&time>=confirmTime){
 playFX(head?'crunch':'finish',head?.53:.42,null,(head?1.12:.94)+rnd(.12))
 if(dead&&head)playFX('finish',.42,null,1.2,.024)
 vibration(head?.77:.54,head?96:62);confirmTime=time+.078
 }
 if(shot?.zone)impulse(a,dead?1.7:.7)
 if(hitAudio<=0||dead&&hitAudio<.029){playFX('flesh',dead?.74:.48,m,dead?.8:1.1);if(dead&&rnd(1)<.36)playFX('voice'+m.k+'1',.25,m,1.55);hitAudio=.05}
 if(dead){
 shake=Math.max(shake,head?2.2:1.55)
 }
 }
 m.stagger=shot?.zone==="head"?.18:.135;m.impact=a
 scatterHit(m,dead,a,shot)
}
function motion(dt,x,y){
 let d=Math.hypot(p.x-x,p.y-y)
 let lowered=keys.shift&&time-(p.shotAt??-9)>.8?1:0
 p.lampDown=(p.lampDown||0)+(lowered-(p.lampDown||0))*Math.min(1,dt*6)
 p.crouch=(p.crouch||0)+((keys.shift?1:0)-(p.crouch||0))*Math.min(1,dt*9)
 feedbackTick(dt);p.kick*=Math.exp(-dt*(has("comp")?20:15));p.flare-=dt;marker-=dt;hitAudio-=dt
 p.walking=d>0
 heroPosture(dt)
 if(d){
 trackBlood(p,x,y,d)
 p.heading=Math.atan2(p.y-y,p.x-x);let prev=p.stride;p.stride+=Math.min(d/28,dt*7.4)
 if(Math.floor(prev/pi)!==Math.floor(p.stride/pi)){
 let side=Math.floor(p.stride/pi)%2?1:-1
 tracks.push({x:p.x-Math.sin(p.heading)*side*5,y:p.y+Math.cos(p.heading)*side*5,a:p.heading,life:.84,wet:inDrain(p)?flooded(p):!shelter(p)})
 if(!keys.shift){
 let pile=underfoot(p.x,p.y)
 if(pile){
 let pick=((p.lastSquish??0)+1+Math.floor(rnd(3)))%4
 p.lastSquish=pick;playFX('remnant'+pick,.091+Math.min(pile,4)*.007,null,.94+rnd(.12)-.025*Math.min(4,pile))
 }else playFX('foot'+Math.floor(rnd(4)),.074,null,.94+rnd(.12))
 if(!shelter(p)&&(!pile||flooded(p)))playFX('splash',flooded(p)?.145:inDrain(p)?.004:.023,null,.84+rnd(.16))
 }
 }
 }
 tracks=tracks.filter(q=>(q.life-=dt)>0)
 fragments=fragments.filter(f=>{
 f.life-=dt;if(f.life<=0)return false
 if(f.h>0||f.dz>0){
 let x=f.x+f.v*dt,y=f.y+f.u*dt
 if(!blocked(x,y,0)&&clearRoute(f,{x,y})){f.x=x;f.y=y}else{f.v*=-.3;f.u*=-.3}
 if(f.type!=="blood")f.a+=f.spin*dt;f.h+=f.dz*dt;f.dz-=420*dt
 if(f.h<=0){
 f.h=0
 if(f.type==='blood'){stain(f.x,f.y,f.a,1.25+f.size*rnd(2.9),f.form);return false}
 if(f.type==='shell'&&!f.landed){f.landed=true;playFX('brass',.092,f,.8+rnd(.36))}
 if(f.type!=='shell'&&!f.landed){
 f.landed=true;stain(f.x,f.y,f.a,f.type==='body'?13+rnd(4):3+rnd(4),f.form)
 if(f.type==='body'&&dist(f,p)<430)playFX('flesh',.24,f,.62)
 }
 f.dz=f.dz< -55?-f.dz*.27:0;f.v*=.47;f.u*=.47;f.spin*=.3
 }
 }
 return true
 })
}
function debris(){
 for(let q of tracks)if(revealed(q))rot(q.x,q.y,q.a,()=>{
 c.globalAlpha=q.life*.7;oval(0,0,5,2.5,'#081524')
 if(q.wet){c.strokeStyle='#9cbed1';c.lineWidth=.8;c.beginPath();c.ellipse(0,0,12-9*q.life,8-6*q.life,0,0,2*pi);c.stroke()}
 })
 c.save();clipView();
 for(let f of fragments)if(Math.abs(f.x-p.x)<520*view()&&Math.abs(f.y-p.y)<320*view()){
 if(f.type!=='blood'&&f.type!=='shell')oval(f.x+2,f.y+2,9+f.h*.09,5,'rgba(5,6,10,'+(.52/(1+f.h*.07))+')',f.a)
 rot(f.x,f.y-f.h,f.a,()=>{
 c.globalAlpha=f.type==='shell'||f.type==='blood'?Math.min(1,f.life*2):1
 if(f.type==='shell')box(-2,-1,4,2,f.col)
 else if(f.type==='blood')oval(0,0,1.7+Math.hypot(f.v,f.u)*.021,1.06*f.size,f.col)
 else remains(f)
 })
 }
 c.restore()
}
function hitCross(){
 if(marker<=0)return
 let u=marker/(lethal?.21:.128),tone=critical?'#ffce59':lethal?'#ff674a':'#fffbe3'
 for(let j=0;j<4;j++)rot(mouse.x,mouse.y,pi/4+j*pi/2,()=>{
 let x=4+7*u*u,w=lethal?9:6
 c.globalAlpha=Math.min(1,u*3);box(x-1,-2,w+2,4,'#0a0c16bb');box(x,-1,w,2,tone)
 if(critical)box(x+w+2,-1,3,2,'#fff6bc')
 })
}
// Character equipment is drawn in the same local coordinates as the animated limbs.
const kitFabric=['#747b79','#62795c','#496883','#736080','#99734a','#705f4d']
// Real-world gear models per slot and rarity tier. Stats still come from the tier;
// the model sets the name and how it looks on you, on the floor and in the inventory.
const gearModels={
 helmet:[['Bike helmet','Hard hat'],['Motorcycle helmet','Riot helmet'],['Police helmet','Ballistic helmet'],['Military helmet'],['Tactical helmet']],
 boots:[['Rain boots','Sneakers'],['Hiking boots','Winter boots'],['Work boots'],['Combat boots'],['Tactical boots']],
 gloves:[['Garden gloves','Bike gloves'],['Work gloves','Winter gloves'],['Leather gloves'],['Tactical gloves'],['Armored gloves']],
 vest:[['Hi-vis vest','Fishing vest'],['Hunting vest'],['Police vest'],['Plate carrier'],['Heavy armor']]
}
