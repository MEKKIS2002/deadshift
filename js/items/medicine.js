// Append after workshop gear so legacy pouch and reserve IDs stay stable.
const firstMedicine=items.length
const fieldMedicine=[
 ['Quick wrap','Restore 25 HP immediately. Save it for a scrape or a short break in combat.','#f59c91',1],
 ['Regen gel','Recover 5 HP each second for 10 seconds, even while fighting.','#7adeb2',3],
 ['Pulse shot','Restore 15 HP and gain 30% movement speed for 8 seconds.','#f7bf6d',3],
 ['Rescue kit','Restore 65 HP in one use. Only works at 40% health or lower.','#9acdf5',4]
]
const raidCare=[
 ['Trauma dressing','Automatically restore 35 HP once when health falls below 40%.','#ffab9e',2,'patch'],
 ['Vital reserve','Start with 20 extra HP and keep the higher health cap all raid.','#86dbbb',5,'vital'],
 ['Recovery drip','Recover 4 HP for every 10 seconds you spend out of combat.','#97cefa',4,'drip'],
 ['Field triage','Get 50% more healing from health pickups dropped by infected.','#e6bc79',3,'triage']
]
for(const [name,desc,color] of fieldMedicine)items.push([name,0,desc,color])
let clinicTab=0
function prepareCare(j,raid){
 const s=stores(),plan=(raid?raidCare:fieldMedicine)[j]
 if(!plan||s.parts<plan[3]||(raid?s[plan[4]]:!s.materials[2]))return
 if(raid)s[plan[4]]=true
 else{s.materials[2]--;s.supplies[firstMedicine+j]++}
 s.parts-=plan[3];saveProfile();playFX('rack',.4);facilityPage(2)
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
 if(p.h>=p.max){say('Already at full health');return false}
 const j=i-firstMedicine
 if(j===1&&p.gelTicks){say('Regen gel already active');return false}
 if(j===2&&p.energy>0){say('Speed boost already active');return false}
 if(j===3&&p.h>p.max*.4){say('Rescue kit · Use at 40% HP or lower');return false}
 const amount=Math.min([25,0,15,65][j],p.max-p.h)
 p.h+=amount
 if(j===1){p.gelTicks=10;p.gelTimer=1}
 if(j===2)p.energy=8
 say(items[i][0]+(j===1?' · +5 HP per second':' · +'+Math.round(amount)+' HP'))
 playFX('snap',.45)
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
 const tone=(id<4?fieldMedicine[id]:raidCare[id-4])[2]
 function panel(x,y,w,h,c){
  r(x-1,y-1,w+2,h+3,ink);r(x,y,w,h,c);r(x,y,w,1,'#ffffff77')
  r(x+1,y+1,2,h-2,'#ffffff38');r(x+w-4,y,4,h,'#08131f44');r(x,y+h-2,w,2,'#141b2844')
 }
 function cross(x,y,n,c){r(x-3*n,y-n,6*n,2*n,c);r(x-n,y-3*n,2*n,6*n,c)}
 function disk(x,y,n,c){
  for(let j=-n;j<=n;j++){const u=Math.round(Math.sqrt(n*n-j*j));r(x-u,y+j,2*u+1,1,c)}
 }
 if(id===0){
  panel(8,29,34,9,'#afa891');r(10,31,23,3,white)
  for(let x=21;x<=39;x++){disk(x,22,13,ink);disk(x,22,12,x%4?'#bbb69f':'#cec8af')}
  r(20,12,20,4,white);r(20,29,20,4,'#898778')
  for(let j=0;j<4;j++)r(26+j,10,5,6,red)
  disk(39,22,13,ink);disk(39,22,12,white);disk(39,22,9,grey);disk(39,22,7,'#d2cbb3');disk(39,22,5,'#4a4a42');disk(40,23,3,ink)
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
 return '<div class="plans care">'+(raid?raidCare:fieldMedicine).map(([name,desc,color,cost,key],j)=>{
  const ready=raid&&s[key],disabled=ready||s.parts<cost||(!raid&&!s.materials[2])
  const state=raid?(ready?'Prepared':'Next raid'):s.supplies[firstMedicine+j]+' stored'
  return `<div style="--ink:${color}"><img src="${careSprite(j+(raid?4:0)).toDataURL()}"><b>${name}</b><small>${state}</small><p>${desc}</p><div class="planCost"><span>${ready?'Applies on deployment':cost+' salvage'+(raid?'':' + 1 gauze')}</span><button onclick="prepareCare(${j},${raid})" ${disabled?'disabled':''}>${ready?'Ready':raid?'Prepare':'Craft'}</button></div></div>`
 }).join('')+'</div>'
}
