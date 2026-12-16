function stockCells(){
 p.cellKeys=new Set()
 const wings=[
 ['Booking',[[1060,215],[1195,252],[1077,356],[970,245]]],
 ['Dispatch',[[1422,240],[1315,229],[1518,90],[1514,380]]],
 ['Command',[[2234,290],[2120,237],[2292,96],[2230,129]]],
 ['Investigations',[[2188,717],[2230,836],[2291,863],[2070,816]]],
 ['Forensics',[[550,809],[650,749],[651,875],[747,817]]],
 ['Briefing',[[1818,110],[1823,321],[1810,235],[1982,378]]]
 ]
 for(let g of doors)if(g.cell){
 let number=1+Math.floor((g.x-precinct.x)/150)
 g.code='C0'+number;g.changed=-10
 g.wood=true;g.leaf=gateMax(g);g.h=number%2?0:g.leaf
 if(!g.h)continue
 let [name,points]=wings.splice(Math.floor(rnd(wings.length)),1)[0]
 let valid=points.filter(([x,y])=>!blocked(precinct.x+x,precinct.y+y,10))
 let [u,v]=valid[Math.floor(rnd(valid.length))]
 g.hint=name
 floorGuns.push({type:'key',code:g.code,x:precinct.x+u,y:precinct.y+v,angle:-.4,w:30,h:19})
 if(number===2){
 let pool=rarities[3].ids.filter(sidearm),i=pool[Math.floor(rnd(pool.length))]
 floorGuns.push({type:'dropped',x:g.x-4,y:g.y-118,angle:-.36,i,loaded:cap(i),reserve:Math.ceil(packs[i]*.4),prize:true})
 }
 }
}
function cellPrompt(g){
 return p.cellKeys.has(g.code)?'Unlock '+g.code+' permanently':g.code+' locked · Find key in '+g.hint
}
function unlockCell(g){
 if(!g.h)return
 if(!p.cellKeys.delete(g.code)){playFX('iron',.25,g);say(cellPrompt(g));return}
 g.h=0;g.changed=time;lastShadow='';guide=streetGrid=null;lampRevision++
 playFX('snap',.56,g);playFX('iron',.54,g,.8,.09)
 say(g.code+' unlocked')
}
function keyPickup(q){
 let i=floorGuns.indexOf(q)
 if(i<0)return
 floorGuns.splice(i,1);p.cellKeys.add(q.code)
 playFX('coin',.48);say('Cell key  /  '+q.code)
}
function keyArt(q){
 rot(q.x,q.y,q.angle,()=>{
 dot(-7,1,7,'#080d14');dot(-7,0,6,'#ffe28c');dot(-7,0,3,'#372c20')
 box(-2,-2,16,5,'#352717');box(-2,-2,15,3,'#e6b94e');box(-2,-2,15,1,'#fff2a7')
 box(10,1,3,5,'#edd183');box(5,1,2,3,'#d9ae52');box(-15,2,7,8,'#b73e30');box(-14,3,5,2,'#ead5af')
 })
}
function openCellCache(q){
 let f=q.target
 f.looted=true;f.openedAt=time;f.side=0;p.cellsLooted=(p.cellsLooted||0)+1
 playFX('rack',.57,null,.73)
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

