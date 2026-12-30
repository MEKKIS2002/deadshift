// Sunburn landmarks. Detailed static art lives in the floor texture.
let sunMusic,sunSamples
function sunInstall(trim,lootAt){
 const red='#ae3932',gold='#ffcd69',black='#241f25',ivory='#efdfb9',metal='#838986'
 const add=(kind,x,y)=>sunSwitches.push({kind,x,y})
 add('juke',1066,504);add('horn',273,895);add('key',887,495)
 add('gas',909,353);add('medicine',939,166)
 furnitureRect(1045,458,42,38)
 trim(1045,458,42,38,red)
 for(const d of [0,4]){
  dot(1066,465,20-d,d?black:gold)
  box(1046+d,465,40-2*d,28,d?black:gold)
 }
 dot(1066,464,13,'#59312c');dot(1066,464,11,black);dot(1066,464,5,red);dot(1066,464,2,ivory)
 for(let i=0;i<7;i++)box(1053+i*4,475,3,4,i%2?gold:ivory)
 for(let i=0;i<5;i++)box(1054,481+i*2,24,1,'#be8950')
 trim(880,315,60,31,metal);furnitureRect(880,315,60,31)
 for(const x of [892,910,928])for(const y of [323,337]){
  dot(x,y,7,black);dot(x,y,5,'#545158');dot(x,y,3,black);box(x-6,y,13,1,metal)
 }
 trim(918,126,40,29,'#426762');box(935,130,6,21,ivory);box(927,137,22,6,ivory)
 // Birthday booth, abandoned luggage and drag marks at the cold store.
 for(let i=0;i<32;i++)box(1068+i*3,528+Math.round(Math.sin(i)*6),2,3,[red,gold,'#479e9a'][i%3])
 dot(1110,560,11,'#824138');dot(1110,558,10,ivory)
 for(let i=0;i<3;i++){box(1104+i*5,552,2,7,red);box(1104+i*5,550,2,2,gold)}
 for(let i=0;i<55;i++)for(const u of [0,9])box(919+u+Math.round(5*Math.sin(i/13)),185+i,3+i%3,2,'#65212076')
 trim(-584,172,33,21,'#834c35');furnitureRect(-584,172,33,21)
 lootAt(-584,172,33,21,'Gun-runner crate').onSearch=q=>{
  if(!p.cellKeys.has('03'))return playFX('metal_thud1',.32,q.target)
  if(q.target.looted)return
  q.target.looted=true;searchAudio(q.target)
  const i=[5,7,8][Math.floor(rnd(3))]
  putOnFloor({...dropSpot(),type:'dropped',i,loaded:cap(i),reserve:packs[i],angle:.1})
  spill(q,'ammo',40,1)
 }
 drawSafeProp(-636,250,34,32);furnitureRect(-636,250,34,32)
 lootAt(-636,250,34,32,'Floor safe').onSearch=q=>{
  if(!p.cellKeys.has('03'))return playFX('metal_thud1',.32,q.target)
  if(q.target.looted)return
  q.target.looted=true;searchAudio(q.target)
  putOnFloor({...dropSpot(),...treasure(variedFind('valuable2',valuablePools[2])),angle:.2})
 }
}
function sunReset(){
 if(!sunSamples){
  sunSamples=document.createElement('script');sunSamples.src='sunburn/samples.js?v=25';document.head.append(sunSamples)
 }
 sunMusic?.stop()
 p.cellKeys=new Set();p.gasUntil=0
 const gate=doors.find(g=>g.x===sunX-612&&g.y===sunY+300)
 Object.assign(gate,{wood:false,cell:true,h:100,code:'03',usePrompt:()=>p.cellKeys.has('03')?'Unlock motel 03':'Motel 03 · Master key',onUse:()=>{
  if(!p.cellKeys.has('03'))return playFX('metal_thud1',.32,gate)
  gate.cell=false;gate.wood=true;gate.leaf=gate.h=gateMax(gate)
  delete gate.onUse;delete gate.usePrompt;toggleDoor(gate)
 }})
}
function sunControl(s){
 s.used=false;s.until=s.ready=0
 const juke=s.kind==='juke'
 const titles={scale:'Raise scale arm',phone:'Ring payphone',valve:'Open water main',key:'Take motel master key',medicine:'Open medical cooler',gas:'Release stove gas',horn:'Truck horn',juke:'Play jukebox'}
 if(!titles[s.kind])return false
 s.usePrompt=()=>s.kind==='medicine'&&!p.sunPower?'Cooler · Restore power':titles[s.kind]+(s.ready>time?' · '+Math.ceil(s.ready-time)+'s':'')
 s.onUse=()=>{
  if(s.used||time<s.ready)return
  if(s.kind==='valve'){
   s.used=true;p.washUntil=time+25
   p.fires=p.fires.filter(f=>!inWash(f))
   for(const q of sunFuel)if(inWash(q))q.due=null
   playFX('iron',.38,s,.68)
  }else if(s.kind==='scale'){
   s.ready=s.until=time+10
   playFX('metal_thud1',.36,s)
  }else if(s.kind==='phone'){
   s.until=time+8;s.ready=time+48
   deployed.push({x:s.x,y:s.y,radio:s,i:3,age:0,live:true,sunLure:320,until:s.until})
   s.ring=time
  }else if(s.kind==='medicine'){
   if(!p.sunPower)return playFX('metal_thud1',.25,s)
   s.used=true
   for(const j of [0,4])putOnFloor({...dropSpot(),type:'packed',slot:firstMedicine+j,angle:0,w:24,h:22})
  }else if(s.kind==='key'){
   p.cellKeys.add('03');s.used=true
  }else if(s.kind==='gas'){
   s.used=true;p.gasUntil=time+18;playFX('staticBurst',.2,s,.4)
  }else{
   s.until=time+(juke?30:9);s.ready=s.until+(juke?30:18)
   deployed.push({x:s.x,y:s.y,radio:s,i:3,age:0,live:true,sunLure:juke?490:760,until:s.until})
   if(juke){
    sunMusic=playFX('sunjuke',.34,s)
    if(sunMusic)sunMusic.playbackRate.value=1
   }else playFX('sunhorn',.55,s)
  }
  playFX('latch',.38,s)
 }
 return true
}
function sunSignals(t){
 for(const s of sunSwitches){
  if(Math.abs(p.x-s.x)>900||Math.abs(p.y-s.y)>540)continue
  const {x,y,kind}=s
  if(kind==='key'&&!s.used){
   dot(x,y-19,5,'#efbc4d');dot(x,y-19,2,'#382521');box(x+3,y-20,12,3,'#f1c773');box(x+12,y-17,3,3,'#efbc4d')
  }
  if(kind==='medicine')box(x+11,y-34,5,4,s.used?'#333233':p.sunPower?'#7afda7':'#f75236')
  if(kind==='gas'&&time<p.gasUntil)for(let j=0;j<14;j++)dot(x+Math.sin(j*4+t)*33,y+12+Math.cos(j+t)*19,10,'#d0d89018')
  if(s.until<=time)continue
  if(kind==='juke'){
   const col=Math.floor(t*4)%2?'#ff763f':'#63ffda'
   for(const dx of [-19,16])box(x+dx,y-40,3,26,col)
   glow(x,y-28,63,col+'66')
  }
  if(kind==='horn')for(const u of [180,246])glow(sunX+u,y-32,38,'#ffc45499')
 }
}
