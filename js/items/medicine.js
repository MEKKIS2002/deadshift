// Append after workshop gear so legacy pouch and reserve IDs stay stable.
const firstMedicine=items.length
const fieldMedicine=[
 ['Quick wrap','Stop bleeding and restore 25 HP.','#f59c91',1],
 ['Regen gel','Recover 5 HP each second for 10 seconds, even while fighting.','#7adeb2',3],
 ['Pulse shot','Restore 15 HP and gain 30% movement speed for 8 seconds.','#f7bf6d',3],
 ['Rescue kit','Restore 65 HP in one use. Only works at 40% health or lower.','#9acdf5',4],
 ['Compression pad','Stop bleeding and restore 10 HP.','#f39986',1],
 ['Field splint','Stabilize a fracture and restore full movement for this raid.','#dfbd82',2],
 ['Antibiotics','Clear infection and restore normal healing.','#8bc7bc',3],
 ['Painkillers','Suppress fracture slowdown for 60 seconds. The fracture remains.','#a8c5ea',2],
 ['Bandage','Stops bleeding without restoring HP.','#e4dac1',1],
 ['Trauma splint','Stabilizes a fracture and restores up to 10 HP. Requires a fracture.','#9cd9cf',3]
]
const raidCare=[
 ['Trauma dressing','Automatically restore 35 HP once when health falls below 40%.','#ffab9e',2,'patch'],
 ['Vital reserve','Start with 20 extra HP and keep the higher health cap all raid.','#86dbbb',5,'vital'],
 ['Recovery drip','Recover 4 HP for every 10 seconds you spend out of combat.','#97cefa',4,'drip'],
 ['Field triage','Get 50% more healing from health pickups dropped by infected.','#e6bc79',3,'triage']
]
for(const [name,desc,color] of fieldMedicine)items.push([name,0,desc,color])
let clinicTab=0
function careLevel(j,raid){return (raid?[1,1,2,3]:[1,2,2,3,1,1,1,1,1,2])[j]}
function medicineArt(j){return careSprite(j<4?j:j+4)}
function prepareCare(j,raid){
 const s=stores(),plan=(raid?raidCare:fieldMedicine)[j]
 if(!plan||careLevel(j,raid)>facilityRank(2,s)+1||(raid?s.parts<plan[3]||s[plan[4]]:!hasMaterials(s,medicineNeeds[j])))return
 if(raid)s[plan[4]]=true
 else{spendMaterials(s,medicineNeeds[j]);s.supplies[firstMedicine+j]++}
 const scroll=document.querySelector('.stationMain>section')?.scrollTop||0
 if(raid)s.parts-=plan[3]
 saveProfile();playFX('rack',.4);facilityPage(2)
 document.querySelector('.stationMain>section').scrollTop=scroll
}
function applyCare(s){
 if(s.vital){p.max+=20;p.h=p.max}
 if(s.drip)p.heal+=4
 if(s.triage)p.medic*=1.5
 p.patch=!!s.patch
 for(const plan of raidCare)s[plan[4]]=false
}
function useMedicine(i){
 if(p.h<=0)return false
 const j=i-firstMedicine
 if(j>=4)return treatWound(j)
 if(p.h>=p.max&&!(j===0&&p.bleeding)){say('Already at full health');return false}
 if(j===0){p.bleeding=0;p.wrapped=true}
 if(j===1&&p.gelTicks){say('Regen gel already active');return false}
 if(j===2&&p.energy>0){say('Speed boost already active');return false}
 if(j===3&&p.h>p.max*.4){say('Rescue kit · Use at 40% HP or lower');return false}
 const amount=Math.min([25,0,15,65][j],p.max-p.h)
 p.h+=amount
 if(j===1){p.gelTicks=10;p.gelTimer=1}
 if(j===2)p.energy=8
 say(items[i][0]+(j===1?' · +5 HP per second':' · +'+Math.round(amount)+' HP'))
 playFX('wrap',.47,null,j===2?1.32:.94)
 return true
}
function gelTick(dt){
 if(!p.gelTicks||p.h<=0)return
 p.gelTimer-=dt
 while(p.gelTimer<=0&&p.gelTicks){
  p.gelTimer++;p.gelTicks--;p.h=Math.min(p.max,p.h+5)
 }
}
const careIcons=[]
function careSprite(id){
 if(careIcons[id])return careIcons[id]
 const k=document.createElement('canvas');k.width=60;k.height=48
 const g=k.getContext('2d'),ink='#0b141c',white='#e2dac1',grey='#8e9993',red='#a0463c',steel='#546774'
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const tone=(id<4?fieldMedicine[id]:id<8?raidCare[id-4]:fieldMedicine[id-4])[2]
 function panel(x,y,w,h,c){
  r(x-1,y-1,w+2,h+3,ink);r(x,y,w,h,c);r(x,y,w,1,'#ffffff77')
  r(x+1,y+1,2,h-2,'#ffffff38');r(x+w-4,y,4,h,'#08131f44');r(x,y+h-2,w,2,'#141b2844')
 }
 function cross(x,y,n,c){r(x-3*n,y-n,6*n,2*n,c);r(x-n,y-3*n,2*n,6*n,c)}
 function disk(x,y,n,c){
  for(let j=-n;j<=n;j++){const u=Math.round(Math.sqrt(n*n-j*j));r(x-u,y+j,2*u+1,1,c)}
 }
 if(id===12){
  // Folded, frayed end of the gauze behind the roll.
  for(let x=14;x<57;x++){
   const y=30+Math.round(2*Math.sin((x-18)/5)),h=11-(x%3===0?1:0)
   r(x,y-2,1,h+5,ink);r(x,y,1,h,x<40?'#948c7b':'#dfd9c2')
   r(x,y,1,2,'#fff6db');r(x,y+h-2,1,2,'#ada58e')
   for(let j=3;j<9;j+=3)if((x+j)%3===0)r(x,y+j,1,1,'#afa990')
  }
  for(let j=0;j<4;j++)r(55,31+j*3,2+j%2,1,white)
  // Foreshortened gauze cylinder with a printed first-aid sleeve.
  for(let x=3;x<=49;x++)for(let y=3;y<=40;y++){
   const u=Math.max(0,Math.min(22,Math.round(x-15+(y-26)*.19)))
   const v=y-26+Math.round(u*.38),d=Math.hypot((x-15-u)*1.18,v)
   if(d>14.6)continue
   let col=v<-10?'#d7ceba':v<-6?'#fff9df':v<2?'#ede7d1':v<7?'#c8bfa7':'#948d7e'
   if(u<7||u>21){
    if((x+2*y)%5===0)col=v<0?'#d8d1b9':'#a69f8c'
   }else if(u===7||u===21)col='#897e6e'
   else if(Math.abs(u-14)<=2&&Math.abs(v+3)<=5||Math.abs(u-14)<=5&&Math.abs(v+3)<=2)col=v<-4?'#d76b52':'#aa4035'
   r(x,y,1,1,d>12.8?ink:col)
  }
  // Layered cut edge and the shadow inside the cardboard core.
  for(let x=4;x<=26;x++)for(let y=13;y<=39;y++){
   const d=Math.hypot((x-15)*1.18,y-26)
   if(d>13)continue
   const col=d>12?'#736e64':d<4?ink:d<5.6?'#857967':d<7?'#f0e5ca':
    d<8||d>9.5&&d<10.6?'#afa791':y<26?'#fff4d7':'#d8cfb5'
   r(x,y,1,1,col)
  }
 }else if(id===13){
  panel(14,3,32,41,'#365554')
  for(const x of [16,39])panel(x,4,5,38,'#93a3a1')
  for(const y of [8,31]){panel(9,y,42,7,steel);panel(14,y,9,7,grey);r(16,y+2,5,3,ink)}
  panel(22,16,16,14,white);cross(30,23,2,red)
 }else if(id===8){
  panel(6,10,47,29,'#76837c');panel(10,12,39,24,white)
  for(let x=7;x<53;x+=3){r(x,10,1,3,steel);r(x,36,1,3,steel)}
  r(11,14,7,20,red);cross(32,23,2,red);r(41,17,5,2,grey);r(41,21,4,1,grey)
 }else if(id===9){
  for(const x of [14,31]){
   panel(x,4,13,39,'#b0743c');r(x+3,6,2,34,'#edc68b');r(x+9,8,1,29,'#835127')
  }
  for(const y of [9,29]){panel(10,y,38,8,'#63716c');panel(24,y,10,8,grey);r(26,y+2,6,4,ink);r(29,y+2,2,4,white)}
 }else if(id===10){
  panel(12,4,34,39,'#98a8ab')
  for(let x of [16,31])for(let y of [8,19,30]){
   panel(x,y,11,7,white);r(x,y,6,7,'#287970');r(x+1,y+1,4,1,tone)
  }
 }else if(id===11){
  panel(14,10,26,32,'#a25d22');panel(13,5,28,8,white)
  for(let x=15;x<40;x+=3)r(x,6,1,6,grey)
  r(15,19,24,16,white);r(15,20,24,3,'#527ea2');cross(26,29,1,red)
  for(let x of [41,49]){disk(x,38,5,ink);disk(x,37,4,white);r(x-3,37,7,1,grey)}
 }else if(id===0){
  // Loose, folded gauze end under the roll.
  for(let x=4;x<=39;x++){
   const y=32+Math.round(2*Math.sin((x-7)/5)),h=8+(x%5===0?1:0)
   r(x,y-2,1,h+4,ink);r(x,y,1,h,x<15?'#e3dac1':'#928b7d')
   r(x,y,1,2,'#fff5d8');r(x,y+h-2,1,2,'#756f65')
   if(x%3===1)r(x,y+3,1,2,'#b5aa90')
  }
  // Sloped cotton cylinder with a paper sleeve and a woven selvedge.
  for(let j=0;j<=25;j++){
   const x=16+j,y=18+Math.floor(j/4)
   disk(x,y,14,ink)
  }
  for(let j=0;j<=25;j++){
   const x=16+j,y=18+Math.floor(j/4)
   disk(x,y,12,'#b9b29e')
  }
  for(let j=-7;j<=24;j++){
   const x=16+j,y=18+Math.floor(Math.max(j,0)/4)
   const t=j<0?Math.floor(Math.sqrt(144-j*j)):12
   for(let v=-t;v<=t;v++){
    const sleeve=j>=0&&j<=16
    let col=v<-10?'#d1c9b3':v<-5?'#fff5da':v<3?'#e6dec5':v<7?'#c5bca5':v<10?'#9e9888':'#726f68'
    if(!sleeve&&(v+j*3)%5===0)col='#aba692'
    if(j===0||j===16)col='#948e7e'
    if(j>=2&&j<=14&&Math.abs(v+1)<=6&&(Math.abs(j-8)<=2||Math.abs(v+1)<=2))col=v<0?'#d35142':'#aa342e'
    r(x,y+v,1,1,col)
   }
  }
  // Compressed oval end exposes concentric layers without a dark hollow core.
  for(const [w,h,col] of [[11,14,ink],[9,12,'#fff3d3'],[8,10,'#a19b89'],[7,9,'#dcd5bc'],[5,7,'#999281'],[4,6,'#e5dcc3'],[2,3,'#746e63']]){
   for(let v=-h;v<=h;v++){
    const a=Math.round(w*Math.sqrt(1-v*v/(h*h)))
    r(43-a,24+v,2*a+1,1,col)
   }
  }
 }else if(id===1){
  panel(18,5,24,4,grey);panel(20,10,20,24,'#307b6c');panel(23,35,14,7,steel)
  r(23,12,5,20,'#79bca8');r(20,15,20,14,white);cross(30,22,2,'#317360')
  for(let x=25;x<36;x+=3)r(x,36,1,5,grey)
  for(let x=20;x<41;x+=3)r(x,5,1,3,steel)
 }else if(id===2){
  g.translate(30,24);g.rotate(.73);g.translate(-30,-24)
  panel(27,0,6,7,grey);panel(21,6,18,3,steel);panel(24,10,12,25,white)
  r(26,15,8,15,'#c77432');r(27,16,2,13,tone)
  for(let y=13;y<30;y+=4)r(31,y,4,1,ink)
  panel(26,35,8,4,steel);r(29,40,2,10,grey);r(30,40,1,10,white)
 }else if(id===3||id===7){
  panel(21,7,18,7,steel);r(24,10,12,4,ink)
  panel(8,14,44,26,id===3?'#416880':'#7a6042')
  r(8,23,44,3,ink);panel(20,17,20,19,id===3?'#d6ded4':'#433c31')
  cross(30,26,2,id===3?red:tone)
  for(const x of [12,43]){panel(x,14,5,25,steel);panel(x-1,22,7,6,grey);r(x,24,5,2,ink)}
  if(id===7)for(let x=10;x<50;x+=6)r(x,35,3,1,tone)
 }else if(id===4){
  panel(10,10,34,27,'#807961');panel(15,14,34,26,'#b6aa8c')
  for(let y=17;y<39;y+=3)r(17,y,29,1,'#665e5055')
  panel(24,14,15,26,white);cross(31,26,2,red);r(18,35,5,2,steel)
 }else if(id===5){
  for(const x of [13,31]){
   const y=x===13?11:5
   panel(x+3,y,10,6,steel);panel(x,y+7,16,24,'#326c66')
   r(x+2,y+10,4,17,'#80c4ad');r(x,y+13,16,12,white);cross(x+8,y+19,1,red)
   r(x+4,y+1,7,2,tone)
  }
 }else{
  panel(22,3,13,5,grey);r(26,4,5,3,ink);panel(16,8,25,26,'#aec4c6')
  r(18,16,21,15,'#507fa1');r(20,17,4,12,tone);r(24,12,10,11,white);cross(29,17,1,red)
  for(let y=12;y<29;y+=4)r(36,y,3,1,steel)
  panel(21,34,5,5,grey);panel(31,34,5,5,steel);r(33,39,2,5,white);r(34,43,14,2,white);r(47,31,2,13,white);panel(46,25,4,7,'#498eb3')
 }
 return careIcons[id]=k
}
function clinicPlans(s){
 const raid=clinicTab===1
 const plans=raid?raidCare:fieldMedicine
 const order=plans.map((_,j)=>j)
 if(!raid)order.sort((a,b)=>medicineNeeds[a].length-medicineNeeds[b].length||plans[a][3]-plans[b][3]||careLevel(a)-careLevel(b))
 return '<div class="plans care">'+order.map(j=>{
  const [name,desc,color,cost,key]=plans[j]
  const ready=raid&&s[key],locked=careLevel(j,raid)>facilityRank(2,s)+1,disabled=locked||ready||(raid?s.parts<cost:!hasMaterials(s,medicineNeeds[j]))
  const state=raid?(ready?'Prepared':'Next raid'):s.supplies[firstMedicine+j]+' stored'
  return `<div style="--ink:${color}"><img src="${staticIcon(raid?careSprite(j+4):medicineArt(j))}"><b>${name}</b><small>${state}</small><p>${desc}</p><div class="planCost">${locked?'Infirmary LV '+careLevel(j,raid):ready?'<span>Applies on deployment</span>':recipeCost(s,raid?cost:0,raid?[]:medicineNeeds[j])}<button onclick="prepareCare(${j},${raid})" ${disabled?'disabled':''}>${ready?'Ready':raid?'Prepare':'Craft'}</button></div></div>`
 }).join('')+'</div>'
}

// Conditions live on the raid player. Only a hit that reaches flesh can wound.
function rollWound(m,damage,roll=rnd(1)){
 if(inBase()||damage<=0||p.h<=0)return
 p.splashed=Math.min(5,(p.splashed||0)+1)
 if(roll<(m.carrier?.35:.025)){
  if(!p.infected)say('Infection · Find antibiotics')
  p.infected=true
 }else if(roll<(.025+(m.heavy?.30:damage>=18?.10:.025))){
  if(!p.fracture)say('Fracture · Splint or painkillers')
  p.fracture=true
 }else if(roll<(m.carrier?.50:m.heavy?.46:.22)){
  if(!p.bleeding)say('Bleeding · Use a bandage or dressing')
  p.bleeding=30
 }
}
function woundPace(){return p.fracture&&!p.relief?.8:1}
function woundTick(dt){
 if(inBase()||p.h<=0)return
 p.relief=Math.max(0,(p.relief||0)-dt)
 if(!p.bleeding||lab.f0)return
 // Blood loss stops at critical health, avoiding unavoidable off-screen deaths.
 const lost=Math.min(dt,p.bleeding)
 p.bleeding=Math.max(0,p.bleeding-lost)
 if(p.h>1)p.h=Math.max(1,p.h-lost*.6)
}
function treatWound(j){
 if(j===8||j===9){
  const bandage=j===8
  if(!bandage&&!p.fracture){say('No fracture');return false}
  if(bandage){p.bleeding=0;p.wrapped=true}
  else{p.splinted=true;p.fracture=false;p.relief=0;p.h=Math.min(p.max,p.h+10)}
  playFX('wrap',.35);say(bandage?'Bandage applied':'Fracture stabilized')
  return true
 }
 const condition=['bleeding','fracture','infected','fracture'][j-4]
 if(j!==4&&!p[condition]){say(['No bleeding','No fracture','No infection','No fracture'][j-4]);return false}
 if(j===7){
  if(p.relief){say('Painkillers already active');return false}
  p.relief=60
 }else{
  p[condition]=0
  if(j===4)p.h=Math.min(p.max,p.h+10)
  if(j===5){p.relief=0;p.splinted=true}
  if(j===4)p.wrapped=true
 }
 playFX('wrap',.46)
 say(['Compression pad applied','Fracture stabilized','Infection cleared','Pain relief · 60s'][j-4])
 return true
}
function woundHUD(){
 if(inBase())return
 let y=426
 if(p.bleeding){label('BLEED '+Math.ceil(p.bleeding)+'s',22,y,11,'#ff9385');y-=15}
 if(p.fracture){label(p.relief?'FRACTURE  /  RELIEF '+Math.ceil(p.relief)+'s':'FRACTURE',22,y,11,'#f4cb85');y-=15}
 if(p.infected)label('INFECTION',22,y,11,'#a9dba7')
}
function medicalDrop(f,supply,roll=rnd(1),source=f?.name||''){
 const medical=f?.ambulance||f?.kind==='aid'||/trauma|first.?aid|medic|pharmacy|med rack|clinic|infirmary|hospital/i.test(source)
 if(roll>=(f?.ambulance?1:medical?.65:supply?.25:.025))return
 const preferred=f?.ambulance?[4,5,9]:/pharmacy|medicine cabinet/i.test(source)?[6,7]:[0,8,5]
 const j=variedFind('medicine',[0,8,4,5,6,7,9],preferred)
 putOnFloor({...dropSpot(),type:'packed',slot:firstMedicine+j,angle:0,w:24,h:22})
}

// Reserve the action, never the item. Revalidate before consuming it because
// passive healing or a closing wound can change eligibility during treatment.
const treatmentTimes=[1.8,1.6,1.1,3.4,1.5,3,1.4,1.1,2.1,3.3]
function treatmentBlock(j){
 if(p.treatment||p.slide||p.vaulting||p.throwing||p.burst||p.h<=0)return 'Finish your current action'
 if(j<4&&p.h>=p.max&&!(j===0&&p.bleeding))return 'Already at full health'
 if(j===1&&p.gelTicks)return 'Regen gel already active'
 if(j===2&&p.energy>0)return 'Speed boost already active'
 if(j===3&&p.h>p.max*.4)return 'Use at 40% HP or lower'
 if(j===4&&!p.bleeding&&p.h>=p.max)return 'Already at full health'
 if((j===5||j===7||j===9)&&!p.fracture)return 'No fracture'
 if(j===7&&p.relief)return 'Pain relief already active'
 if(j===6&&!p.infected)return 'No infection'
}
function startTreatment(id){
 const j=id-firstMedicine,reason=treatmentBlock(j)
 if(reason||!p.bag[id]||!treatmentTimes[j])return reason||'Unavailable'
 cancelReload();p.aimItem=false;p.altQueued=null;fire=false
 p.treatment={id,j,elapsed:0,duration:treatmentTimes[j],splint:j===5||j===9,oral:j===6||j===7}
 play();playFX('cloth',.16)
}
function stopTreatment(){
 if(p.treatment){p.treatment=null;say('Treatment interrupted · Item kept')}
}
function treatmentTick(dt){
 const a=p.treatment
 if(!a)return
 if(p.slide||p.vaulting||p.re||p.aimItem||fire||p.throwing||!p.bag[a.id]||p.h<=0)return stopTreatment()
 a.elapsed+=dt
 if(a.elapsed>=a.duration){
  p.treatment=null
  if(useMedicine(a.id)&&!lab.f2)p.bag[a.id]--
 }
}
function treatmentHUD(){
 const a=p.treatment
 if(!a)return
 c.drawImage(medicineArt(a.id-firstMedicine),468,373,24,24)
 box(421,401,118,3,'#142123');box(421,401,118*a.elapsed/a.duration,3,'#98dbbd')
}
