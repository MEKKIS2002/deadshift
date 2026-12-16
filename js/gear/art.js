function pickModel(slot,tier){let list=gearModels[slot][clamp(tier,0,4)];return list[Math.floor(rnd(list.length))]}
// gearIcon() and gearGround() live in gear/icons.js.
// Gear on the character is drawn in muted, worn colours.
const muteCache=new Map()
function M(hex){let k=muteCache.get(hex);if(k)return k;let a=hex.length>7?hex.slice(7):'';k=muteHex(hex.slice(0,7),.42)+a;muteCache.set(hex,k);return k}
function helmetArt(q){
 let m=q.model||'',edge=M(kitEdge(q))
 if(m==='Bike helmet'){
  let shell=[M('#d9482f'),M('#2f7fd0'),M('#e0b12f'),M('#3aa36b')][Math.floor(Math.abs(Math.sin(q.max||1))*4)]
  oval(-1,0,9.6,8.2,M('#0d1116'));oval(-1,0,8.8,7.4,shell);oval(-2,-2,5,3.6,M('#ffffff30'))
  for(let k=0;k<4;k++)box(-6+k*3.2,-3.5,1.6,7,M('#151a1f'));box(6.5,-4,2,8,M('#1d2228'))
 }else if(m==='Hard hat'){
  oval(-.5,0,10.4,9.2,M('#6b5212'));oval(-1,0,8.6,7.6,M('#e3b02a'));stroke(-7,0,6,0,1.6,M('#c89520'));oval(-3,-2,3.6,2.4,M('#fff1b055'))
 }else if(m==='Motorcycle helmet'){
  oval(-1,0,10,8.8,M('#07090b'));oval(-1,0,9.2,8,M('#1d2228'));stroke(-8,-1.5,6,-1.5,1.6,M('#c0392b'));stroke(-8,1.5,6,1.5,1.6,M('#c0392b'))
  box(3.5,-5.5,4.5,11,M('#0e1820'));box(4,-5,3,10,M('#35505e'));box(4.5,-4.5,1,4,M('#9fd3e044'))
 }else if(m==='Riot helmet'){
  oval(-1,0,10,8.8,M('#0a0f16'));oval(-1,0,9.2,8,M('#273548'));box(-7,-1,10,2,M('#e8e8e8'))
  box(3,-7,6,14,M('#9cc7d833'));box(3,-7,1,14,M('#cfe8f066'))
 }else if(m==='Police helmet'){
  oval(-1,0,10,8.8,M('#0a0f16'));oval(-1,0,9.2,8,M('#1e2a3a'));stroke(-8,0,5,0,2,M('#2f3e52'));box(-4,-1,3,2,M('#d8c26a'))
 }else if(m==='Ballistic helmet'){
  oval(-1,0,10,8.9,M('#0b0d0f'));oval(-1,0,9.2,8.1,M('#3b4045'));oval(-2,-2,5,3,M('#ffffff18'));for(let s of [-1,1])box(-4,s*7-1,7,2,M('#22272b'))
 }else if(m==='Military helmet'){
  oval(-1,0,10.2,9,M('#0d100a'));oval(-1,0,9.4,8.2,M('#5a6340'))
  let R=seeded(7);for(let k=0;k<22;k++)dot(-8+R()*14,-6+R()*12,.9+R(),R()<.5?M('#3f472c'):M('#7a7b52'))
  stroke(-8,0,7,0,1.5,M('#3a3f2a'));for(let s of [-1,1])box(-2,s*8-1,4,2,M('#2c3020'))
 }else if(m==='Tactical helmet'){
  oval(-1,0,10,8.8,M('#070809'));oval(-1,0,9.2,8,M('#2f3436'));for(let s of [-1,1]){box(-6,s*7.5-1.2,9,2.4,M('#1a1d1f'));box(-5,s*7.5-.6,7,1.2,M('#4a5054'))}
  box(5,-2.5,3.5,5,M('#16191b'));box(8,-3.5,3,3,M('#202426'));box(8,.5,3,3,M('#202426'));dot(11,-2,1,M('#5ef08a'));dot(11,2,1,M('#5ef08a'))
 }else{
  let tone=M(kitTone(q));oval(-1,0,10,9,M('#111820'));oval(-1,-.7,8.8,7.8,tone);oval(-2,-2,6.8,5.5,M('#ffffff21'))
  box(4,-6,4,12,M('#131e28'));box(6,-4,2,8,M('#76a7b5'))
 }
 box(-9,-1,2,2,edge)
 if(q.sight&&m!=='Tactical helmet'){box(4,-3,5,6,M('#171e23'));for(let j of [-2,1])box(7,j,2,2,M('#a1eee6'))}
 if(q.life<q.max*.3){stroke(-5,-5,-3,2,1,M('#232b32'));stroke(-4,0,-6,3,1,M('#2d383c'))}
}
function bootArt(q,x,s){
 let m=q.model||''
 rot(x,s*6.5,s*.13,()=>{
  oval(0,0,7.7,4.5,M('#0b1119'))
  if(m==='Rain boots'){let t=Math.sin(q.max||1)>0?M('#c7a92a'):M('#3d6b3a');oval(0,0,7,4,t);oval(-1,-1.4,4,1.2,M('#ffffff40'));box(-6,-3,2,6,M('#00000033'))}
  else if(m==='Sneakers'){oval(.5,0,7.2,4,M('#e9e8e2'));oval(1,0,6,3,M('#d2d1ca'));stroke(-3,-2*s,3,-.5*s,1.2,M('#d24a3a'));for(let i=-1;i<4;i+=2)box(i,-1,1,2,M('#8d8b84'))}
  else if(m==='Hiking boots'){box(-5,-3,10,6,M('#6b4a2f'));oval(4,0,3.4,3,M('#6b4a2f'));box(-5,-3,2,6,M('#c8603a'));for(let i=-3;i<=3;i+=2)box(i,-2,1,4,M('#e0cfa8'))}
  else if(m==='Winter boots'){box(-5,-3.4,10,6.8,M('#2c2a2a'));oval(4,0,3.6,3.2,M('#2c2a2a'));box(-6,-3.8,3,7.6,M('#d8d0c0'));box(-6,-3.8,3,1,M('#fff7e6'))}
  else if(m==='Work boots'){box(-5,-3,10,6,M('#8a6a3a'));oval(4,0,3.4,3,M('#3a3530'));box(3,-3,2,6,M('#26221e'));for(let i=-3;i<=1;i+=2)box(i,-2,1,4,M('#d9c08a'))}
  else if(m==='Combat boots'){box(-5,-3,10,6,M('#6e5d42'));oval(4,0,3.4,3,M('#5e4f38'));box(-6,-3.4,3,6.8,M('#4d4130'));for(let i=-4;i<=2;i+=1.5)box(i,-2.2,.8,4.4,M('#2a241c'))}
  else if(m==='Tactical boots'){box(-5,-3,10,6,M('#25292c'));oval(4,0,3.4,3,M('#1c1f22'));box(-2,-3.2,2,6.4,M('#3c4246'));box(1,-3.2,2,6.4,M('#3c4246'));box(-6,-3,2,6,M(kitEdge(q)))}
  else{let leather=q.tread?M('#44574b'):q.speed?M('#785340'):M(kitTone(q));box(-5,-3,10,6,leather);oval(4,0,3.3,3,leather);box(3,-3,2,6,M('#262e32'));for(let i=-3;i<=1;i+=2)box(i,-2,1,4,M('#cbbb968c'))}
  if(q.tread)for(let i=-5;i<6;i+=3)box(i,s>0?3:-4,2,2,M('#11161b'))
 })
}
function gloveArt(q,x,y,s){
 let m=q.model||''
 rot(x,y,-s*.94,()=>{
  let cuff=M('#131b22'),body=M(kitTone(q)),fingers=body,extra=null
  if(m==='Garden gloves'){body=fingers=M('#7fae5a');cuff=M('#e7e2d2');extra=()=>{dot(-2,0,1.2,M('#e86a8a'));dot(0,1,1,M('#f0d24a'))}}
  else if(m==='Bike gloves'){body=M('#232a30');fingers=M('#c78a61');cuff=M('#d24a3a');extra=()=>box(-4,-1,4,2,M('#3aa36b'))}
  else if(m==='Work gloves'){body=fingers=M('#c9a56a');cuff=M('#8a6a3a')}
  else if(m==='Winter gloves'){body=fingers=M('#2e3a52');cuff=M('#d8d0c0')}
  else if(m==='Leather gloves'){body=fingers=M('#2a1f19');cuff=M('#3d2c22')}
  else if(m==='Tactical gloves'){body=fingers=M('#2a2e30');cuff=M('#1c1f21');extra=()=>{for(let j=-2;j<=2;j+=2)box(1,j,2,1.4,M('#4a5054'))}}
  else if(m==='Armored gloves'){body=fingers=M('#3b4045');cuff=M('#22262a');extra=()=>{for(let j=-2;j<=2;j+=2)box(0,j-.6,3,1.6,M('#7d858b'))}}
  box(-7,-3,10,6,M('#0b1015'));box(-6,-2,8,4,cuff===M('#131b22')?body:cuff);box(-3,-2,5,4,body)
  oval(1,0,4,3.4,M('#0b1015'));oval(1,-.5,3,2.6,fingers)
  if(extra)extra()
  box(-6,-2.5,1,5,M(kitEdge(q)))
 })
}
function vestArt(q){
 // A carrier that sits on the shoulders and chest (x points forward, y across the shoulders).
 let m=q.model||'',cloth=M(kitTone(q)),pouch=null,detail=null
 if(m==='Hi-vis vest'){cloth=M('#b5c73e');detail=()=>{box(-6,-9,1,18,M('#d8dccf'));box(-1,-9,1,18,M('#d8dccf'))}}
 else if(m==='Fishing vest'){cloth=M('#7d7860');pouch=M('#646049')}
 else if(m==='Hunting vest'){cloth=M('#b65a2c');detail=()=>box(-6,-9,11,1,M('#2c2a26'))}
 else if(m==='Police vest'){cloth=M('#1e2a3a');detail=()=>box(3,-6,2,12,M('#d6d6d0'))}
 else if(m==='Plate carrier'){cloth=M('#6f5f45');pouch=M('#57493a');detail=()=>{for(let k=-7;k<=6;k+=2)box(-5,k,8,1,M('#4a3e2f'))}}
 else if(m==='Heavy armor'){cloth=M('#3b4045');pouch=M('#2c3034');detail=()=>{for(let s of [-1,1])box(-6,s*10-(s>0?0:3),8,3,M('#565d63'));box(-8,-4,3,8,M('#2a2e31'))}}
 box(-8,-11,15,22,M('#0b0f13'));box(-7,-10,13,20,cloth)
 box(-7,-10,13,2,M('#ffffff14'));box(-7,8,13,2,M('#00000030'))
 for(let s of [-1,1])box(-9,s*7-(s>0?0:3),3,3,cloth)
 if(pouch)for(let k=-6;k<=3;k+=4.5)box(4,k,3,4,pouch)
 else box(4,-5,2,10,M('#00000028'))
 if(detail)detail()
 if(q.extra){box(-4,-11,4,3,M('#262b2c'));box(-4,8,4,3,M('#262b2c'))}
 if(q.life<q.max*.3)stroke(-5,6,0,2,1.2,M('#54262a'))
}
function kitTone(q){return kitFabric[q.basic?5:q.tier]}
function kitEdge(q){return q.basic?'#ad9877':rarities[q.tier].color}
// Two crossed slings and a small belt holster. Reuse the actual item sprites.
function carriedArt(strike,swing){
 let swinging=strike<1&&p.swingTool,holdingGun=!swinging&&!p.aimItem
 let main=p.main!=null&&(!holdingGun||p.gun!==p.main)
 let side=p.side!=null&&(!holdingGun||p.gun!==p.side)
 let tool=p.melee&&(!swinging||p.swingTool!==p.melee)
 if(!main&&!side&&!tool)return
 c.save();c.imageSmoothingEnabled=false
 if(main){
 // The slung weapon is the same drawing as the one in your hands, parts and all.
 let i=p.main,l=gunLength(i)
 rot(-12,0,-1.24+swing*.036,()=>{
 box(-l/2-6,-1,l+12,4,'#0c131a99')
 c.save();c.translate(-l/2+4,0);heldGunArt(i,l,gunTrim(i));c.restore()
 c.strokeStyle='#3a3226';c.lineWidth=1.2;c.beginPath();c.moveTo(-l/2-2,1);c.lineTo(l/2-2,2.5);c.stroke()
 })
 }
 if(tool){
 let i=p.melee.index,short=meleeGear[i].shape==='knife'
 let x=main?-14:-12
 meleeArt(i,x,short?6:0,short?.65:1.02,1.14+swing*.044)
 rot(x,short?6:0,1.14+swing*.044,()=>{box(-4,-3,5,7,'#262522');box(-4,-2,4,5,'#866d4c');box(-4,-2,1,4,'#d6bc84')})
 }
 if(side){
 let i=p.side
 rot(tool?-17:-14,tool?3:-8,main?-.98:-1.85+swing*.038,()=>{
 c.save();c.translate(-10,0);heldGunArt(i,gunLength(i),gunTrim(i));c.restore()
 box(-6,-3,11,6,'#161b20');box(-5,-2.5,9,5,'#4e3c2a');box(-5,-2.5,9,1,'#6e5640')
 box(1,-3,2,6,'#2a2219')
 })
 }
 c.restore()
}

// The survivor, drawn from above. Legs follow the direction you move, the torso turns
// with the aim, and the hands stay on the gun. Sneaking drops into a crouch; sneaking
// right up against a wall or object puts your back to it.
