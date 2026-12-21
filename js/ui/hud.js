function wallet(){
 for(let [i,key] of ['cash','scrap'].entries()){
 let x=938-i*87,a=p.receipts[key],u=a?(time-a.t)/.85:1
 let col=i?TONE.scrap:TONE.cash,pulse=u<1?Math.sin(Math.min(1,u*3.4)*pi):0
 rot(x,29,0,()=>{
 c.scale(1+pulse*.11,1+pulse*.11)
 let amount=String(p[key]),w=amount.length*8.5
 label(amount,0,0,14,pulse>.1?'#ffffde':'#f1f2df','right')
 if(i){
 rot(-w-10,-5,-.45,()=>{
 for(let j=0;j<6;j++)rot(0,0,j*pi/3,()=>box(4,-1.5,3,3,col))
 dot(0,0,5.2,col);dot(0,0,2.3,'#22252a')})
 }else label('$',-w-3,0,15,col,'right')
 })
 if(u<1){c.save();c.globalAlpha=Math.min(1,(1-u)*2);label('+'+a.n,x,50-8*u,13,col,'right');c.restore()}
 }
}

let heartPhase=0
// Wounded screen: fades in below 50 HP. Dark edges, blood and veins creeping inward,
// a heartbeat pulse, and brief blackouts when almost dead.
const bloodEdge=(()=>{
 let t=document.createElement('canvas');t.width=480;t.height=270
 let g=t.getContext('2d'),R=Math.random
 for(let i=0;i<520;i++){
  let side=Math.floor(R()*4),u=R(),d=Math.pow(R(),2.2)*70
  let x=side===0?u*480:side===1?480-d:side===2?u*480:d,y=side===0?d:side===1?u*270:side===2?270-d:u*270
  let r=4+R()*16*(1-d/90),gr=g.createRadialGradient(x,y,0,x,y,r)
  let tone=R()<.6?'110,0,6':'60,0,4'
  gr.addColorStop(0,'rgba('+tone+','+(.35+R()*.45)+')');gr.addColorStop(1,'rgba('+tone+',0)')
  g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)
 }
 g.lineCap='round'
 for(let i=0;i<46;i++){
  let side=Math.floor(R()*4),u=R(),x=side===1?480:side===3?0:u*480,y=side===0?0:side===2?270:u*270
  let a=Math.atan2(135-y,240-x)+(R()-.5)*.9,len=20+R()*70,w=1.6
  g.strokeStyle='rgba(70,0,5,.55)'
  for(let j=0;j<len;j+=3){
   let nx=x+Math.cos(a)*3,ny=y+Math.sin(a)*3
   g.lineWidth=w*(1-j/len)+.3;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke()
   x=nx;y=ny;a+=(R()-.5)*.5
   if(R()<.06){let b=a+(R()<.5?.8:-.8),bx=x,by=y;for(let k=0;k<6;k++){let ux=bx+Math.cos(b)*3,uy=by+Math.sin(b)*3;g.lineWidth=.5;g.beginPath();g.moveTo(bx,by);g.lineTo(ux,uy);g.stroke();bx=ux;by=uy;b+=(R()-.5)*.6}}
  }
 }
 return t
})()
function hurtLevel(){return p.h>0?clamp((50-p.h)/50,0,1):0}
function dangerVignette(){
 let s=hurtLevel()
 if(s<=0)return
 s=s*s*(3-2*s)
 let beat=(.5+.5*Math.cos(heartPhase))**3
 c.save()
 // Tunnel vision: the edges sink into darkness.
 c.translate(480,270);c.scale(480,270)
 let dim=c.createRadialGradient(0,0,.35-.15*s,0,0,1.25)
 dim.addColorStop(0,'#00000000');dim.addColorStop(.55,'rgba(4,0,2,'+(.25*s)+')');dim.addColorStop(1,'rgba(2,0,1,'+(.55+.3*s)+')')
 c.fillStyle=dim;c.fillRect(-1,-1,2,2)
 let rim=c.createRadialGradient(0,0,.55,0,0,1.3)
 rim.addColorStop(0,'#5a000600');rim.addColorStop(.7,'rgba(120,0,10,'+(.18*s+.18*s*beat)+')');rim.addColorStop(1,'rgba(170,4,18,'+(.35*s+.3*s*beat)+')')
 c.fillStyle=rim;c.fillRect(-1,-1,2,2)
 c.restore()
 // Blood and veins creep further in as health drops, swelling with each beat.
 c.save();c.globalAlpha=Math.min(1,s*(.55+.45*beat));c.imageSmoothingEnabled=false
 let grow=1+.1*(1-s)
 c.translate(480,270);c.scale(grow,grow);c.drawImage(bloodEdge,-480,-270,960,540);c.restore()
 // Near death: the world briefly goes black.
 if(p.h<15){
  let k=(15-p.h)/15,flick=Math.max(0,Math.sin(time*1.3)*Math.sin(time*3.7+1))
  if(flick>.55){c.save();c.globalAlpha=Math.min(.85,(flick-.55)*2.6*k);c.fillStyle='#000';c.fillRect(0,0,960,540);c.restore()}
 }
}
// Wounds slow you down and make you limp from 50 HP; strongest below 10 HP.
function limp(){return p.h>0?clamp((50-p.h)/40,0,1):0}
function hurtPace(){
 let h=p.h,slow=h<=10?.3:h<=30?.1+(30-h)*.01:h<40?(40-h)*.01:0
 return (1-slow)*(1-.28*limp()*Math.max(0,Math.sin(p.stride||0)))
}
function hud(){
 if(mode==='atlas'){radar();wallet();return}
 if(lab.used)label('F2 / TEST'+(lab.f0?' · GOD':'')+(lab.f4?' · FROZEN':'')+(lab.f5?' · SPAWNS OFF':''),16,26,11,'#ffca80')
 let i=p.gun,q=interactable(),find=interactable(true),tone=p.h>p.max*.3?'#eceee6':'#ff735c'
 if(p.hit>.25)box(0,0,960,540,'#ff291520')
 c.save();c.shadowColor='#03070b';c.shadowBlur=0;c.shadowOffsetX=1;c.shadowOffsetY=1
 contractHud();eventHud();stormHud()
 const breach=mapName==='westbridge'&&westFuse>0
 if(breach){
  box(349,49,262,33,'#170c0af2');box(349,80,262*westFuse/5,3,'#ff633c')
  label('C4   /   '+Math.ceil(westFuse)+' s    MOVE AWAY',480,72,20,'#ff9a65','center')
 }
 if(mapName==='westbridge'&&p.westC4)label('C4   /   GATE A4',21,(lab.used?47:29)+(p.cellKeys.size?17:0),14,'#ffbd52')
 if(p.cellKeys.size)label('KEY  '+[...p.cellKeys].map(c=>c==='STAFF'?(p.hasMasterKey?'MASTER KEYCARD':'SECURITY PASS')+' ('+(p.staffKeyUses||0)+' '+(p.staffKeyUses===1?'USE':'USES')+')':c).join('  '),21,lab.used?47:29,12,p.cellKeys.has('STAFF')&&p.hasMasterKey?'#f4d062':'#ebc770')
 // Keep urgent warnings clear of the wave timer and transient messages.
 if(rest>0){
  box(382,10,196,30,'#071014de')
  label('NEXT IN '+Math.ceil(rest)+'s',391,29,15,'#f4f6e5')
  label('[N] START +$'+earlyStartBonus(),569,29,12,'#ffd17c','right')
  box(382,38,196*rest/waveBreakSeconds,2,'#edb962')
 }else label('WAVE '+String(wave).padStart(2,'0'),480,30,17,'#f4f6e5','center')
 box(14,491,134,36,'#071014db')
 box(21,501,14,4,tone);box(26,496,4,14,tone)
 label(Math.max(0,Math.ceil(p.h)),43,510,20,tone)
 label('/ '+p.max,141,508,12,'#b4c1bd','right')
 box(21,517,120,4,'#364144');box(21,517,120*clamp(p.h/p.max,0,1),4,tone)
 wearHUD()
 const ammo=p.ammo[i],reserve=p.reserve[i],capacity=cap(i),low=ammo<=Math.ceil(capacity*.2)
 const ink=low?'#ff996f':rarity(i).color
 const hint=p.re?'RELOADING':!ammo?(reserve?'[R] RELOAD':p.side!=null&&p.main!=null?'[Q] SWAP':'EMPTY'):low?'LOW AMMO':''
 box(812,473,134,54,'#071014db')
 label(guns[i][0],939,486,12,rarity(i).color,'right')
 if(hint){
  box(855,453,91,17,'#071014db')
  label(hint,939,465,12,p.re?lime:'#ff996f','right')
 }
 if(pin)routeArrow()
 label(ammo,882,513,26,ink,'right')
 label('/ '+reserve,939,510,15,'#d0d9d4','right')
 box(819,518,120,4,'#374044')
 if(p.re){
  const progress=clamp(1-p.re/reloadTime(i),0,1)
  box(819,518,120*progress,4,lime)
  c.save();c.lineWidth=2;c.strokeStyle=lime;c.beginPath();c.arc(mouse.x,mouse.y,16,-pi/2,progress*pi*2-pi/2);c.stroke();c.restore()
 }else{
  box(819,518,120*clamp(ammo/capacity,0,1),4,ink)
  for(let j=1;j<Math.min(capacity,12);j++)box(819+120*j/Math.min(capacity,12),518,1,4,'#071014')
 }
 wallet();showFinds();bankHUD()
 let gate=nearbyBarricade(),hop=!openSill(q)&&!find&&vaultSpot();bagHud(q||gate||find)
 if(q||gate||find||hop){
 let parts=[]
 if(find&&!tearing)parts.push('[F] '+promptFor(find))
 if(find?.type!=="wear"&&q&&!tearing&&!(q.reinforced&&q.h>=gateMax(q)))parts.push('[E] '+promptFor(q))
 if(find?.type!=="wear"&&openSill(q)&&!tearing&&!p.vaulting)parts.push('[Space] Vault -10 HP')
 else if(hop)parts.push('[Space] Vault '+(hop.gate?'barricade':'over'))
 if(find?.type!=="wear"&&gate)parts.push('Hold [V] Dismantle'+(refund(gate)?' +$ '+refund(gate):''))
 const msg=parts.join('   '),width=textSprite(msg,12,'#fff').w,w=Math.min(634,width+20)
 if(tearing)box(480-w/2,517,w*tearTime,3,lime)
 box(480-w/2,492,w,25,'#061015dd')
 c.save();c.translate(480,509);if(width>w-20)c.scale((w-20)/width,1)
 label(msg,0,0,12,find?.type==='component'?components[find.index].color:find?.type==='wear'?rarities[find.tier].color:find?.type==='melee'?rarities[meleeGear[find.index].tier].color:'#f5f6de','center')
 c.restore();comparison(find||q)
 }
 if(ttl>0)label(notice,480,breach?99:56,12,'#f7f6e8','center')
 c.restore()
 drawReticle(i)
}
function drawReticle(i){
 for(let j=0;j<4;j++)rot(mouse.x,mouse.y,j*pi/2,()=>{let gap=4+Math.min(37,spread(i)*34)+p.kick*.88;box(gap,-2,8,4,'#111');box(gap+1,-1,6,2,p.ammo[i]?sights[prefs.reticle]:'#ff8066')})
}
const guns=[
 ['P1911',0,12,29,.23,1,1,'Reliable single shots'],
 ['UMP45',380,32,15,.10,1,1.35,'Rapid automatic fire'],
 ['S1897',400,7,15,.64,7,1.6,'Seven pellets per shot'],
 ['Mk14 EBR',18,20,59,.17,1,1.4,'Pierces four targets'],
 ['M79',22,2,140,.58,1,1,'Twin-shot 40mm · quick reload · blasts on impact'],
 ['M416',850,30,27,.13,1,1.25,'Assault rifle · +20% view'],
 ['DBS',360,18,17,.26,3,1.45,'Three-way spread'],
 ['M249',1450,70,32,.10,1,2.65,'Heavy assault rifle'],
 ['AWM',1350,6,154,.63,1,1.6,'Sniper · Pierces four · +50% view'],
 ['AUG A3',950,24,22,.105,1,1.3,'Slows targets on hit'],
 ['FAMAS',0,36,30,.11,1,1.45,'Single shots · Alt-fire (RMB): 3-round burst'],
 ['XM-29 Frag',0,18,84,.16,1,1.9,'Full-auto 20mm explosive rounds · blast kills up to 3'],
 ['P90',0,40,38,.09,1,1.35,'Chains to two nearby targets']]
const rarities=[
 {name:'Common',color:'#bcc3c8',odds:70,ids:[1,2,6]},
 {name:'Uncommon',color:'#82d88d',odds:18,ids:[5,9]},
 {name:'Rare',color:'#69baff',odds:8,ids:[7,8]},
 {name:'Epic',color:'#cb94ff',odds:3,ids:[3,4,10]},
 {name:'Legendary',color:'#ffbd52',odds:1,ids:[11,12]}
]
// Each sidearm adds its own spread, reserve and sound profile to the shared weapon tables.
const pistols=[
 ['P92',320,16,25,.18,1,.86,'Fast reload',0,.019,.345,192,.57],
 ['Desert Eagle',340,8,43,.31,1,1.05,'Heavy single shots',0,.014,.293,160,.94],
 ['Skorpion',620,21,19,.105,1,1.12,'Rapid automatic fire',1,.038,.435,210,.51],
 ['Beretta 93R',640,15,26,.2,1,1.08,'Single shots · Alt-fire (RMB): 3-round burst',1,.04,.395,168,.78],
 ['R45',980,8,75,.32,1,1.2,'Pierces two targets',2,.007,.218,120,1.12],
 ['P18C',990,15,38,.17,1,1.22,'Slows targets on hit',2,.017,.303,180,.69],
 ['Sawed-off',0,2,24,.26,6,1.05,'Two barrels · Alt-fire (RMB): both barrels at once',3,.079,.41,40,.86],
 ['Colt Python',0,10,90,.32,1,1.08,'Pierces three targets',3,.006,.186,120,1.18],
 ['Five-seveN',0,18,49,.135,1,1.13,'Chains to one nearby target',4,.011,.247,198,.74],
 ['Mateba 6',0,8,128,.36,1,1.24,'Slows and pierces two targets',4,.008,.21,112,1.25]
]
const firstSide=guns.length
for(let entry of pistols){
 let id=guns.length
 guns.push(entry.slice(0,8));rarities[entry[8]].ids.push(id)
 patterns.push(entry.slice(9,11));packs.push(entry[11])
}
// Five extra primaries after the sidearms: name, cost, mag, damage, delay, pellets, reload,
// description, rarity tier, spread pattern, reserve, sound mass, family.
const extras=[
 ['Micro UZI',300,25,13,.085,1,1.25,'Very fast fire · short range',0,.042,.46,300,.6,'SMG'],
 ['S686',420,2,13,.22,8,1.7,'Two barrels · Alt-fire (RMB): both barrels at once',0,.15,.66,60,1.22,'Shotgun'],
 ['Mini14',900,20,48,.22,1,1.55,'Light marksman rifle',1,.006,.2,120,.9,'Marksman'],
 ['AKM',880,30,31,.115,1,1.45,'Hard-hitting assault rifle',1,.026,.38,240,1.05,'Assault rifle'],
 ['Vector',800,25,16,.065,1,1.2,'Blistering fire rate',1,.03,.42,300,.7,'SMG']]
const firstExtra=guns.length
for(let entry of extras){
 let id=guns.length
 guns.push(entry.slice(0,8));rarities[entry[8]].ids.push(id)
 patterns.push(entry.slice(9,11));packs.push(entry[11])
}
