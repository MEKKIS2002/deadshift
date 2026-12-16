function meleeRoll(){
 let n=rnd(1)
 return 3*(n<.55?0:n<.82?1:n<.94?2:n<.99?3:4)+Math.floor(rnd(3))
}

const refills=new Map()
function queueRefill(q,box=false){
 refills.set(q,{due:wave+5+Math.floor(rnd(6)),box})
}
function refreshLoot(){
 for(let [q,r] of refills){
 if(wave<r.due)continue
 if(r.box){
 if(loot.length>=20||!clearBoxSpot(q)||loot.some(o=>dist(o,q)<48))continue
 loot.push(q)
 }else{q.looted=false;q.openedAt=-100}
 refills.delete(q)
 }
}
function containerGear(q,supply=false){
 let f=q.target,home=f&&furnitureLoot.includes(f)&&inside(f.x,f.y)?.residential
 let crate=supply||['case','cargo','aid'].includes(f?.kind)||/box|crate/i.test(f?.name||'')
 let police=f?.police
if(rnd(1)<(police||supply?.086:.036))putOnFloor({...dropSpot(),...treasure()})
 if(rnd(1)<(police?.18:supply?.16:crate?.12:home?.075:.055))wearDrop(police)
 if(!home&&!crate&&!police)return
 let chance=rnd(1),at
 if(police?chance<.115:home&&chance<.02){
 let roll=rnd(1),tier=rarities[police?roll<.025?3:roll<.30?2:roll<.8?1:0:roll<.12?1:0],pool=tier.ids.filter(i=>i!==p.side&&i!==p.main)
 if(!pool.length)pool=rarities[0].ids.filter(i=>i!==p.main)
 let i=pool[Math.floor(rnd(pool.length))]
 at={type:'dropped',i,loaded:Math.ceil(cap(i)*.55),reserve:Math.ceil(packs[i]*.08)}
 }else if(chance<(police?.17:supply?.18:.10)){
 let index=meleeRoll()
 at={type:'melee',index,uses:meleeGear[index].life,w:43,h:14}
 }
 if(at)putOnFloor({...dropSpot(),...at,angle:rnd(1.5)-.75})
}
function takeMelee(q){
 let n=floorGuns.indexOf(q)
 if(n<0)return
 floorGuns.splice(n,1)
 if(p.melee)putOnFloor({...p.melee,x:q.x,y:q.y,angle:q.angle+.4})
 p.melee=q;playFX('rack',.42)
}
function meleeArt(index,x,y,scale,angle=0){
 rot(x,y,angle,()=>{
 c.scale(scale,scale)
 let {shape,tier}=meleeGear[index],accent=rarities[tier].color,metal=index===7||index===13
 let wood=shape!=='bar'&&!metal
 box(-20,-2,39,5,'#161a1c');box(-19,-1,37,3,wood?'#a97142':'#984637');box(-18,-1,35,1,wood?'#e0b57a':'#df8170')
 box(-19,-2,11,4,'#353837')
 for(let j=-18;j< -8;j+=3)box(j,-2,1,4,'#888780')
 if(shape==='hammer'){
 let h=tier===3?10:7
 box(9,-h,11,h*2,'#32373b');box(10,1-h,9,h*2-2,'#78868c');box(10,-h,9,2,'#ccd1ce')
 if(!tier)stroke(12,4,18,8,3,'#68757c');else box(10,-2,9,4,'#424f56')
 }
 if(shape==='bat'){
 poly([[-8,-2],[16,-5],[20,-3],[20,3],[16,5],[-8,2]],metal?'#83929c':'#ad7744','#302f2b')
 box(5,-3,13,1,metal?'#dee2e6':'#eed295');box(8,-4,2,8,accent)
 if(index===13)for(let k=0;k<3;k++){box(11+k*3,-4,2,8,'#26313c');box(11+k*3,-3,1,6,'#a1825b')}
 }
 if(shape==='bar'){
 stroke(15,0,20,-4,4,index===6?'#974438':'#818c91')
 if(index===6)stroke(20,-4,17,-9,3,'#b0b5b3')
 box(-22,-1,4,3,'#9fabad')
 }
 if(shape==='axe'){
 poly([[8,-8],[21,-6],[18,2],[21,8],[11,7],[12,1]],tier===4?'#465666':'#ac4535','#302827')
 poly([[11,5],[20,5],[21,9],[10,8]],'#cbd3cb');box(10,-7,9,2,tier===4?accent:'#e88861')
 }
 if(shape==='knife'||shape==='blade'){
 let h=shape==='knife'?3:5
 poly([[-6,-h],[16,-h],[22,-h-1],[17,1],[9,h],[-6,h]],tier===4?'#687b90':'#969da1','#1f272d')
 poly([[-6,h-2],[9,h-2],[20,-h],[15,2],[9,h],[-6,h]],'#e5e6d7')
 box(-8,-h-2,3,h*2+4,tier===4?accent:'#544635');box(-17,-1,9,2,index===3?'#9b5737':'#353736')
 }
 if(shape==='plank'){
 poly([[-21,-4],[21,-4],[18,-1],[21,1],[16,2],[19,5],[-21,4]],'#916345','#352b21')
 box(-20,-3,37,1,'#c19166');box(-8,1,20,1,'#654029');box(12,-2,2,2,'#312225')
 }
 if(shape==='stick'){box(13,-8,7,9,'#b99e78');box(14,-12,6,6,'#e2dbca');box(14,-9,6,2,'#485568')}
 box(-11,-2,2,5,accent)
 })
}

const floorGuns=[],gunTiles=[]
function putOnFloor(q){floorGuns.push({...q,since:wave})}
const valuableNames=['Silver crown','Old compass','Amber brooch','Gold watch','Ruby seal','Star sapphire']
function treasure(i=Math.floor(Math.pow(rnd(1),2)*valuableNames.length)){
 return {type:'treasure',name:valuableNames[i],color:['#bbc6cf','#8ac5b3','#ed8835','#fcdc74','#f0585e','#79afff'][i],angle:rnd(1),price:[10,16,22,30,40,50][i]}
}
function comparison(q){
 if(!q)return
 let rows=[],title,tone
 if(q.type==='wear'){
 let g=p.kit[q.slot];title=q.name;tone=rarities[q.tier]?.color
 rows=[['Guard %',q.guard,g?.guard],['Life',Math.ceil(q.life),Math.ceil(g?.life||0)]]
 }else if(q.type==='melee'){
 let g=meleeGear[q.index],b=meleeGear[p.melee?.index];title=g.name;tone=rarities[g.tier]?.color;rows=[['Damage',g.damage,b?.damage],['Reach',g.reach,b?.reach],['Uses',q.uses,p.melee?.uses]]
 }else if(q.type==='wall'||q.type==='dropped'){
 let i=q.i,j=p[slotOf(i)];title=guns[i][0];tone=rarity(i).color
 rows=[['Volley',k=>Math.round(power(k)*guns[k][5])],['RPM',k=>Math.round(60/delay(k))],['Capacity',cap]].map(([s,f])=>[s,f(i),j==null?null:f(j)])
 }else return
 // Compact card: rarity-coloured title and edge, stat rows with held vs new.
 tone=tone||'#f2f2ea'
 let tw=w=>textSprite(String(w),12,'#fff').w,nameW=Math.max(...rows.map(r=>tw(r[0]))),colW=Math.max(28,...rows.flatMap(r=>[tw(r[2]??'–'),tw(r[1])+8]))
 let W=Math.max(tw(title)+colW*2+30,nameW+colW*2+22),H=19+rows.length*10
 let x=Math.round(clamp(mouse.x+20,6,960-W-6)),y=Math.round(clamp(mouse.y-H-12,40,470-H))
 box(x,y,W,H,'#071015ee');box(x,y,2,H,tone);box(x,y,W,1,tone);box(x+2,y+14,W-2,1,'#ffffff12')
 label(title,x+6,y+10,12,tone)
 label('HELD',x+W-6-colW-6,y+10,12,'#7f8b92','right');label('NEW',x+W-6,y+10,12,'#7f8b92','right')
 rows.forEach(([name,n,b],i)=>{let v=y+24+i*10;label(name,x+6,v,12,'#d6dcd8');label(b??'–',x+W-6-colW-6,v,12,'#9aa6ad','right');label((n>(b||0)?'↑':n<b?'↓':'')+n,x+W-6,v,12,n>(b||0)?'#ffd27a':n<b?'#ff846a':'#f2f2ea','right')})
}
