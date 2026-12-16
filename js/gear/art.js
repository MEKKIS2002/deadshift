function pickModel(slot,tier){let list=gearModels[slot][clamp(tier,0,4)];return list[Math.floor(rnd(list.length))]}
const gearIcons=new Map()
function gearIcon(q){
 let key=q.slot+':'+(q.model||'')+':'+q.tier+':'+(q.basic?1:0)+':'+Math.round(q.max||0)%7
 if(gearIcons.has(key))return gearIcons.get(key)
 let t=document.createElement('canvas');t.width=80;t.height=64
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,80,64);c.translate(40,32);c.scale(2.5,2.5);c.rotate(-pi/2)
 if(q.slot==='helmet')helmetArt(q)
 else if(q.slot==='boots'){bootArt(q,-2,-1.2);bootArt(q,2,1.2)}
 else if(q.slot==='gloves'){gloveArt(q,2,-7,-1);gloveArt(q,2,7,1)}
 else{c.translate(6,0);vestArt(q)}
 c.restore();t.getContext('2d').drawImage(cv,0,0,80,64,0,0,80,64)
 gearIcons.set(key,t);return t
}
function helmetArt(q){
 let m=q.model||'',edge=kitEdge(q)
 if(m==='Bike helmet'){
  let shell=['#d9482f','#2f7fd0','#e0b12f','#3aa36b'][Math.floor(Math.abs(Math.sin(q.max||1))*4)]
  oval(-1,0,9.6,8.2,'#0d1116');oval(-1,0,8.8,7.4,shell);oval(-2,-2,5,3.6,'#ffffff30')
  for(let k=0;k<4;k++)box(-6+k*3.2,-3.5,1.6,7,'#151a1f');box(6.5,-4,2,8,'#1d2228')
 }else if(m==='Hard hat'){
  oval(-.5,0,10.4,9.2,'#6b5212');oval(-1,0,8.6,7.6,'#e3b02a');stroke(-7,0,6,0,1.6,'#c89520');oval(-3,-2,3.6,2.4,'#fff1b055')
 }else if(m==='Motorcycle helmet'){
  oval(-1,0,10,8.8,'#07090b');oval(-1,0,9.2,8,'#1d2228');stroke(-8,-1.5,6,-1.5,1.6,'#c0392b');stroke(-8,1.5,6,1.5,1.6,'#c0392b')
  box(3.5,-5.5,4.5,11,'#0e1820');box(4,-5,3,10,'#35505e');box(4.5,-4.5,1,4,'#9fd3e044')
 }else if(m==='Riot helmet'){
  oval(-1,0,10,8.8,'#0a0f16');oval(-1,0,9.2,8,'#273548');box(-7,-1,10,2,'#e8e8e8')
  box(3,-7,6,14,'#9cc7d833');box(3,-7,1,14,'#cfe8f066')
 }else if(m==='Police helmet'){
  oval(-1,0,10,8.8,'#0a0f16');oval(-1,0,9.2,8,'#1e2a3a');stroke(-8,0,5,0,2,'#2f3e52');box(-4,-1,3,2,'#d8c26a')
 }else if(m==='Ballistic helmet'){
  oval(-1,0,10,8.9,'#0b0d0f');oval(-1,0,9.2,8.1,'#3b4045');oval(-2,-2,5,3,'#ffffff18');for(let s of [-1,1])box(-4,s*7-1,7,2,'#22272b')
 }else if(m==='Military helmet'){
  oval(-1,0,10.2,9,'#0d100a');oval(-1,0,9.4,8.2,'#5a6340')
  let R=seeded(7);for(let k=0;k<22;k++)dot(-8+R()*14,-6+R()*12,.9+R(),R()<.5?'#3f472c':'#7a7b52')
  stroke(-8,0,7,0,1.5,'#3a3f2a');for(let s of [-1,1])box(-2,s*8-1,4,2,'#2c3020')
 }else if(m==='Tactical helmet'){
  oval(-1,0,10,8.8,'#070809');oval(-1,0,9.2,8,'#2f3436');for(let s of [-1,1]){box(-6,s*7.5-1.2,9,2.4,'#1a1d1f');box(-5,s*7.5-.6,7,1.2,'#4a5054')}
  box(5,-2.5,3.5,5,'#16191b');box(8,-3.5,3,3,'#202426');box(8,.5,3,3,'#202426');dot(11,-2,1,'#5ef08a');dot(11,2,1,'#5ef08a')
 }else{
  let tone=kitTone(q);oval(-1,0,10,9,'#111820');oval(-1,-.7,8.8,7.8,tone);oval(-2,-2,6.8,5.5,'#ffffff21')
  box(4,-6,4,12,'#131e28');box(6,-4,2,8,'#76a7b5')
 }
 box(-9,-1,2,2,edge)
 if(q.sight&&m!=='Tactical helmet'){box(4,-3,5,6,'#171e23');for(let j of [-2,1])box(7,j,2,2,'#a1eee6')}
 if(q.life<q.max*.3){stroke(-5,-5,-3,2,1,'#232b32');stroke(-4,0,-6,3,1,'#2d383c')}
}
function bootArt(q,x,s){
 let m=q.model||''
 rot(x,s*6.5,s*.13,()=>{
  oval(0,0,7.7,4.5,'#0b1119')
  if(m==='Rain boots'){let t=Math.sin(q.max||1)>0?'#c7a92a':'#3d6b3a';oval(0,0,7,4,t);oval(-1,-1.4,4,1.2,'#ffffff40');box(-6,-3,2,6,'#00000033')}
  else if(m==='Sneakers'){oval(.5,0,7.2,4,'#e9e8e2');oval(1,0,6,3,'#d2d1ca');stroke(-3,-2*s,3,-.5*s,1.2,'#d24a3a');for(let i=-1;i<4;i+=2)box(i,-1,1,2,'#8d8b84')}
  else if(m==='Hiking boots'){box(-5,-3,10,6,'#6b4a2f');oval(4,0,3.4,3,'#6b4a2f');box(-5,-3,2,6,'#c8603a');for(let i=-3;i<=3;i+=2)box(i,-2,1,4,'#e0cfa8')}
  else if(m==='Winter boots'){box(-5,-3.4,10,6.8,'#2c2a2a');oval(4,0,3.6,3.2,'#2c2a2a');box(-6,-3.8,3,7.6,'#d8d0c0');box(-6,-3.8,3,1,'#fff7e6')}
  else if(m==='Work boots'){box(-5,-3,10,6,'#8a6a3a');oval(4,0,3.4,3,'#3a3530');box(3,-3,2,6,'#26221e');for(let i=-3;i<=1;i+=2)box(i,-2,1,4,'#d9c08a')}
  else if(m==='Combat boots'){box(-5,-3,10,6,'#6e5d42');oval(4,0,3.4,3,'#5e4f38');box(-6,-3.4,3,6.8,'#4d4130');for(let i=-4;i<=2;i+=1.5)box(i,-2.2,.8,4.4,'#2a241c')}
  else if(m==='Tactical boots'){box(-5,-3,10,6,'#25292c');oval(4,0,3.4,3,'#1c1f22');box(-2,-3.2,2,6.4,'#3c4246');box(1,-3.2,2,6.4,'#3c4246');box(-6,-3,2,6,kitEdge(q))}
  else{let leather=q.tread?'#44574b':q.speed?'#785340':kitTone(q);box(-5,-3,10,6,leather);oval(4,0,3.3,3,leather);box(3,-3,2,6,'#262e32');for(let i=-3;i<=1;i+=2)box(i,-2,1,4,'#cbbb968c')}
  if(q.tread)for(let i=-5;i<6;i+=3)box(i,s>0?3:-4,2,2,'#11161b')
 })
}
function gloveArt(q,x,y,s){
 let m=q.model||''
 rot(x,y,-s*.94,()=>{
  let cuff='#131b22',body=kitTone(q),fingers=body,extra=null
  if(m==='Garden gloves'){body=fingers='#7fae5a';cuff='#e7e2d2';extra=()=>{dot(-2,0,1.2,'#e86a8a');dot(0,1,1,'#f0d24a')}}
  else if(m==='Bike gloves'){body='#232a30';fingers='#c78a61';cuff='#d24a3a';extra=()=>box(-4,-1,4,2,'#3aa36b')}
  else if(m==='Work gloves'){body=fingers='#c9a56a';cuff='#8a6a3a'}
  else if(m==='Winter gloves'){body=fingers='#2e3a52';cuff='#d8d0c0'}
  else if(m==='Leather gloves'){body=fingers='#2a1f19';cuff='#3d2c22'}
  else if(m==='Tactical gloves'){body=fingers='#2a2e30';cuff='#1c1f21';extra=()=>{for(let j=-2;j<=2;j+=2)box(1,j,2,1.4,'#4a5054')}}
  else if(m==='Armored gloves'){body=fingers='#3b4045';cuff='#22262a';extra=()=>{for(let j=-2;j<=2;j+=2)box(0,j-.6,3,1.6,'#7d858b')}}
  box(-7,-3,10,6,'#0b1015');box(-6,-2,8,4,cuff==='#131b22'?body:cuff);box(-3,-2,5,4,body)
  oval(1,0,4,3.4,'#0b1015');oval(1,-.5,3,2.6,fingers)
  if(extra)extra()
  box(-6,-2.5,1,5,kitEdge(q))
 })
}
function vestArt(q){
 let m=q.model||'',cloth=kitTone(q),trim=kitEdge(q),pouch='#263038',detail=null
 if(m==='Hi-vis vest'){cloth='#c9e33a';pouch='#b6cc33';detail=()=>{for(let s of [-1,1])box(-12,s*5-1,14,2,'#e8e8d8');box(-12,-1,14,2,'#e8e8d8')}}
 else if(m==='Fishing vest'){cloth='#8a8364';pouch='#6f6a50';detail=()=>{for(let k=0;k<3;k++)for(let s of [-1,1])box(-11+k*4,s*4-1.5,3,3,'#5e5a44')}}
 else if(m==='Hunting vest'){cloth='#d0602a';pouch='#a84c20';detail=()=>box(-12,-1,14,2,'#2c2a26')}
 else if(m==='Police vest'){cloth='#1e2a3a';pouch='#162030';detail=()=>{box(-10,-2,8,4,'#e8e8e8');box(-9,-1,6,2,'#1e2a3a')}}
 else if(m==='Plate carrier'){cloth='#7a6646';pouch='#5e4f38';detail=()=>{for(let k=0;k<3;k++)box(-11+k*4,-3,3,6,'#4d4130');stroke(-12,-6,2,-6,1,'#3a3122')}}
 else if(m==='Heavy armor'){cloth='#3b4045';pouch='#2a2e31';detail=()=>{for(let s of [-1,1])box(-12,s*3-2,13,4,'#5a6166');box(-6,-7,4,14,'#22262a')}}
 box(-14,-9,16,18,'#101820');box(-13,-8,14,16,cloth)
 for(let s of [-1,1]){
  rot(-3,s*10,0,()=>{
   c.scale(1,s)
   poly([[-10,-5],[6,-4],[8,1],[4,5],[-5,5],[-10,2]],cloth,'#131a20',1.4)
   box(-6,0,10,4,pouch);box(-6,0,9,1,trim)
   if(q.extra){box(-10,-2,5,6,'#262b2c');box(-9,-1,3,4,'#b69b64')}
  })
 }
 if(detail)detail()
 if(q.life<q.max*.3)stroke(-8,12,-3,9,1.6,'#54262a')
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
