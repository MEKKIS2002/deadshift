function stockCells(){
 p.cellKeys=new Set()
 const P=precinct
 // Two holding cells in the west wing and the armory in the east wing. All three keys are
 // hidden in desk drawers or filing cabinets, each in a different room.
 for(let g of doors)if(g.cell&&!g.steel&&inPrecinct(g,30)){
 let armory=g.x>P.x+1240
 g.code=armory?'ARMORY':'C0'+(1+Math.floor((g.x-P.x)/150));g.changed=-10
 g.wood=true;g.leaf=gateMax(g);g.h=g.leaf;g.hint=null
 }
 for(let f of P.drawers)f.key=null
 let used=new Set(),pool=P.drawers.slice()
 for(let code of ['C01','C02','ARMORY']){
 let options=pool.filter(f=>!used.has(roomOf(f)))
 let f=options[Math.floor(rnd(options.length))]
 if(!f)continue
 f.key=code;used.add(roomOf(f));pool.splice(pool.indexOf(f),1)
 }
 let prize=doors.find(g=>g.cell&&g.code==='C02')
 if(prize){
 let tier=rarities[3].ids.filter(sidearm),i=tier[Math.floor(rnd(tier.length))]
 placePersistentLoot({type:'dropped',x:prize.x-4,y:prize.y-118,angle:-.36,i,loaded:cap(i),reserve:Math.ceil(packs[i]*.4),prize:true})
 }
 // Evidence: 500-1200 in cash stacks and a few bricks of cocaine left on the counters.
 let spots=P.evidence.slice().sort(()=>rnd(1)-.5),cash=500+Math.floor(rnd(701)),stacks=3+Math.floor(rnd(2))
 for(let k=0;k<stacks;k++){
 let s=spots.pop(),n=k<stacks-1?Math.round(cash/stacks/10)*10:cash-Math.round(cash/stacks/10)*10*(stacks-1)
 placePersistentLoot({type:'evidenceCash',n,x:s.x,y:s.y,angle:rnd(.6)-.3})
 }
 for(let k=2+Math.floor(rnd(3));k>0&&spots.length;k--){let s=spots.pop();placePersistentLoot({...cokeBrick(),x:s.x,y:s.y})}
 P.power={w:true,e:true}
 for(let r of [...P.dark.w,...P.dark.e]){let i=unlit.indexOf(r);if(i>=0)unlit.splice(i,1)}
}
function roomOf(f){return precinct.rooms.reduce((a,b)=>dist(a,f)<dist(b,f)?a:b).name}
function cokeBrick(){return {type:'treasure',name:'Cocaine brick',coke:true,color:'#f2f2ec',angle:rnd(1)-.5,price:tradeGoods[21].price}}
function setPrecinctPower(side,on){
 const P=precinct;if(P.power[side]===on)return
 P.power[side]=on
 for(let r of P.dark[side]){let i=unlit.indexOf(r);if(on&&i>=0)unlit.splice(i,1);if(!on&&i<0)unlit.push(r)}
 lastShadow='';guide=streetGrid=null;lampRevision++
 let g=P.gens.find(f=>f.side===side)
 playFX(on?'grid':'staticBurst',.75,g,on?1:.66);playFX('iron',.45,g,.55,.08)
 say((side==='w'?'West':'East')+' wing generator '+(on?'running':'off'))
}
function evidencePickup(q){
 let i=floorGuns.indexOf(q)
 if(i<0)return
 floorGuns.splice(i,1);p.cash+=q.n;p.looted=(p.looted||0)+q.n
 p.receipts.cash={t:time,n:q.n};playFX('coin',.5);say('Evidence cash  /  $ '+q.n)
}
function evidenceArt(q){
 rot(q.x,q.y,q.angle,()=>{
 box(-13,-9,27,20,'#05080e88')
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){let x=-12+j*9,y=-8+k*9;box(x,y,8,8,'#3d6b3a');box(x+1,y+1,6,2,'#8cc07a');box(x+3,y,2,8,'#d7d2b0')}
 })
}
function cokeArt(q){
 rot(q.x,q.y,q.angle,()=>{
  oval(0,3,10,5,'#06091299')
  let spr=valuableSprite(q),sm=c.imageSmoothingEnabled
  c.imageSmoothingEnabled=false;c.drawImage(spr,-10,-8);c.imageSmoothingEnabled=sm
 })
}
function precinctDraw(t){
 if(park.fountain&&dist(park.fountain,p)<360){
  let {x:fx,y:fy}=park.fountain
  c.save()
  for(let r of [0,1,2,3]){
   let age=((t*.55+r*.25)%1),rad=26+age*52
   c.globalAlpha=(1-age)*.24
   c.beginPath();c.arc(fx,fy,rad,0,pi*2);c.strokeStyle='#8bb5a6';c.lineWidth=1.1;c.stroke()
  }
  c.restore()
 }
 const P=precinct
 if(Math.abs(P.x+P.w/2-p.x)>P.w/2+1000||Math.abs(P.y+P.h/2-p.y)>P.h/2+600)return
 for(let g of P.gens){
 let on=P.power[g.side],x=g.x+16,y=g.y-12
 faded(g,seenAlpha(g,24),()=>{box(x-4,y-4,9,9,'#151a1c');dot(x,y,2.4,on?(Math.sin(t*6)>0?'#7dff6a':'#2d6b28'):'#ff3b2f')
 if(on)for(let j=0;j<3;j++)dot(g.x-34-j*5-((t*20)%5),g.y-2+Math.sin(t*3+j)*2,2+j,'#c9c9c522')})
 }
}
function cellPrompt(g){
 if(g.stake)return (p.cellKeys.has(g.code)?'Unlock ':'Locked · ')+g.code+' · '+stakeRoom(g.code).name
 if(g.code==='STAFF'){
  let uses=p.staffKeyUses||0
  return p.cellKeys.has('STAFF')?'Swipe keycard ('+uses+(uses===1?' use left':' uses left')+') · Unlock permanently':'Locked · Airport Security Keycard required'
 }
 let name=g.code==='ARMORY'?'Armory':g.code
 return p.cellKeys.has(g.code)?'Unlock '+name+' permanently':name+' locked · Key hidden in a desk or cabinet'
}
function unlockCell(g){
 if(g.stake&&g.h)return unlockRoom(stakeRoom(g.code))
 if(!g.h)return
 if(!p.cellKeys.has(g.code)){playFX('iron',.25,g);say(cellPrompt(g));return}
 if(g.code==='STAFF'){
  p.staffKeyUses=(p.staffKeyUses||0)-1
  if(p.staffKeyUses<=0){p.cellKeys.delete('STAFF');p.staffKeyUses=0;p.hasMasterKey=false}
  g.cell=false;g.wood=true;g.leaf=gateMax(g);g.h=0
 }else{
  p.cellKeys.delete(g.code)
  g.h=0
 }
 g.changed=time;lastShadow='';guide=streetGrid=null;lampRevision++;cellRevision++
 playFX('snap',.56,g);playFX('iron',.54,g,.8,.09)
 say(g.code==='STAFF'?(p.cellKeys.has('STAFF')?'Keycard accepted · '+p.staffKeyUses+(p.staffKeyUses===1?' use left':' uses left'):'Keycard accepted · Card expired'):g.code+' unlocked')
}
function keyPickup(q){
 let i=floorGuns.indexOf(q)
 if(i<0)return
 floorGuns.splice(i,1);p.cellKeys.add(q.code)
 if(stakeRoom(q.code))return takeRoomKey(stakeRoom(q.code))
 if(q.code==='STAFF'){
  p.staffKeyUses=(p.staffKeyUses||0)+(q.uses??1)
  if(q.master)p.hasMasterKey=true
 }
 playFX('coin',.48);say(q.code==='STAFF'?(q.master?'Master Keycard (+'+(q.uses??5)+' uses)':'Security Keycard (+'+(q.uses??1)+' use)')+' · Total: '+p.staffKeyUses:q.code==='ARMORY'?'Armory key':'Cell key  /  '+q.code)
}
function keyArt(q){
 if(stakeRoom(q.code))return rot(q.x,q.y,q.angle,()=>{
  glow(0,0,25,'#fac03966')
  box(-10,-5,10,10,'#181410');box(-9,-4,8,8,'#c4903e');box(-7,-2,4,4,'#142431')
  box(-1,-2,13,4,'#8f6127');box(-1,-2,13,2,'#ffe096');box(9,1,2,4,'#efbc5b');box(5,1,2,3,'#efbc5b')
  box(-11,-7,5,4,'#6ae1da')
 })
 rot(q.x,q.y,q.angle,()=>{
  if(q.code==='STAFF'){
   const master=!!q.master
   box(-8,-5,17,11,'#050a10cc')
   box(-8,-5,16,10,'#172028')
   box(-7,-4,14,8,master?'#2c333b':'#dde5eb')
   box(-7,-3,14,2,master?'#e6be2e':'#2c86c9') // Yellow line for master, blue line for normal
   box(-7,-3,14,1,master?'#fff18a':'#6cd6ff')
   box(-5,0,3,2,'#d9ad48') // Gold RFID smart chip
   box(0,0,5,1,master?'#9aa6b2':'#465868')
   box(0,2,4,1,master?'#687684':'#788996')
   box(-1,-5,2,1,'#0b1116') // Lanyard punch slot
   return
  }
  dot(-7,1,7,'#080d14');dot(-7,0,6,'#ffe28c');dot(-7,0,3,'#372c20')
  box(-2,-2,16,5,'#352717');box(-2,-2,15,3,'#e6b94e');box(-2,-2,15,1,'#fff2a7')
  box(10,1,3,5,'#edd183');box(5,1,2,3,'#d9ae52');box(-15,2,7,8,'#b73e30');box(-14,3,5,2,'#ead5af')
 })
}
function openCellCache(q){
 let f=q.target
 f.looted=true;f.openedAt=time;f.side=0
 playFX('rack',.57,null,.73)
 if(f.cache>=4)return openArmory(q,f)
 p.cellsLooted=(p.cellsLooted||0)+1
 spill(q,'cash',40+Math.floor(rnd(36)));spill(q,'scrap',3+Math.floor(rnd(3)))
 spill(q,'ammo',18+Math.floor(rnd(13)),p.main==null?0:1)
 if(f.cache===1){
 let tier=rarities[rnd(1)<.15?3:2],pool=tier.ids.filter(i=>i!==p.side&&i!==p.main)
 let i=pool[Math.floor(rnd(pool.length))]
 putOnFloor({...dropSpot(),type:'dropped',angle:.21,i,loaded:cap(i),reserve:Math.ceil(packs[i]*.22)})
 }else if(f.cache===2){
 let slot=wearSlots[Math.floor(rnd(4))]
 putOnFloor({...dropSpot(),...wearable(slot,rnd(1)<.22?3:2),angle:-.28})
 }else{utilityDrop(q,1);spill(q,'hp',20)}
}

// Armory lockers: police armour, a long gun, or grenades and plenty of ammo.
function openArmory(q,f){
 signatureDrop(4,.08)
 p.armoryLooted=(p.armoryLooted||0)+1
 if(f.cache===4){
 for(let k=0;k<2;k++){let slot=wearSlots[Math.floor(rnd(4))];putOnFloor({...dropSpot(),...(k===0&&rnd(1)<.12?nightVisionHelmet():wearable(slot,rnd(1)<.3?3:2)),angle:rnd(.6)-.3})}
 }else if(f.cache===5){
 let tier=rarities[rnd(1)<.3?3:2],pool=tier.ids.filter(i=>!sidearm(i)&&i!==p.main)
 if(!pool.length)pool=tier.ids
 let i=pool[Math.floor(rnd(pool.length))]
 putOnFloor({...dropSpot(),type:'dropped',angle:.21,i,loaded:cap(i),reserve:Math.ceil(packs[i]*.5)})
 spill(q,'ammo',24+Math.floor(rnd(14)),1)
 }else{
 utilityDrop(q,1);utilityDrop(q,1)
 spill(q,'ammo',20+Math.floor(rnd(12)),0);spill(q,'ammo',24+Math.floor(rnd(14)),1)
 }
}
