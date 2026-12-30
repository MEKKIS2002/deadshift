function resetRooms(){
 lampRevision++
 shells.length=0
 for(let b of buses)for(let g of b.panes){g.swingsLeft=null;g.glass=true;g.paneHP=120}
 for(let f of furnitureLoot)f.looted=false
 for(let g of doors){
 let building=blocks.find(b=>g.x>=b.x-2&&g.x<=b.x+b.w+2&&g.y>=b.y-2&&g.y<=b.y+b.h+2)
 if(g.window){g.swingsLeft=null;g.glass=true;g.paneHP=120}
 g.wood=!g.window&&!g.noBarricade&&!g.auto&&g.code!=='STAFF'&&!!building&&!g.h;g.leaf=g.wood?gateMax(g):0
 if(g.wood&&rnd(1)<(g.outer?.14:.44))g.h=g.leaf
 g.changed=-1
 }
}
function searches(){
 let choices=[]
 for(let group=0;group<2;group++){
 const list=group?movers:furnitureLoot
 for(let i=0;i<list.length;i++){
 const q=list[i],dx=Math.abs(q.x-p.x)
 if(q.looted||dx>46+(q.rx?q.rx+q.ry:q.w/2))continue
 if(group&&!canSearch(q))continue
 const frame=q.rx?frameOf(q):null
 if(frame&&dx>frame.w+46||Math.abs(q.y-p.y)>(frame?frame.h:q.h/2)+46||q.cache&&!clearSight(q))continue
 let x=clamp(p.x,q.x-q.w/2-2,q.x+q.w/2+2),y=clamp(p.y,q.y-q.h/2-2,q.y+q.h/2+2);if(q.rx)({x,y}=bodyFace(q))
 if(Math.hypot(x-p.x,y-p.y)<41)choices.push({x,y,type:'search',name:q.name,target:q})
 }
 }
 for(let q of cars)if(!q.looted&&!q.wreck&&(q.x-p.x)**2+(q.y-p.y)**2<10000){
 let a=carFace(q,true)
 if(dist(a,p)<42)choices.push({...a,type:'search',name:q.ambulance?'Ambulance':q.police?'Patrol trunk':'Trunk',target:q})
 }
 return choices
}
function rummage(q){
 let f=q.target
 if(f.onSearch)return f.onSearch(q)
 if(f.kind==='lantern'){f.on=!f.on;playFX('snap',.45,f);return}
 if(f.kind==='beacon')return westBeacon()
 if(f.kind==='generator'){if(p.weather?.out)return restoreGrid();if(f.side)setPrecinctPower(f.side,!precinct.power[f.side]);else setBankPower(!bank.power);return}
 if(f.kind==='radio'){
 if(!f.playing){f.playing=true;deployed.push({x:f.x,y:f.y,live:true,i:3,age:0,pulse:0,radio:f})}
 return
 }
 if(f.looted)return
 if(f.armed&&cars.includes(f))alarm(f,true)
 if(f.cache)return openCellCache(q)
 const firstGear=floorGuns.length,firstDrop=drops.length
 f.travel=null;f.looted=true;f.openedAt=time;f.side=Math.round(Math.atan2(f.x-p.x,p.y-f.y)*2/pi);searchAudio(f)
 if(f.hasNote&&!bank.noteDropped){bank.noteDropped=true;let s=dropSpot();placePersistentLoot({type:'note',x:s.x,y:s.y,angle:rnd(1)-.5,w:16,h:16})}
 if(f.key){let s=dropSpot();placePersistentLoot({type:'key',code:f.key,x:s.x,y:s.y,angle:-.4,w:30,h:19});f.key=null;playFX('coin',.3)}
 if(f.vaultLoot)return vaultLoot(q)
 if(f.empty&&!f.ambulance&&cars.includes(f)){say('Empty');return}
 findComponent(f)
 rollFurniture()
 let n=rnd(1)
 if(f.police){spill(q,'ammo',15+Math.floor(rnd(11)),0);spill(q,'ammo',19+Math.floor(rnd(13)),1)
  if(rnd(1)<(cars.includes(f)?.04:.02)*qualityFactor())putOnFloor({...dropSpot(),...nightVisionHelmet(),angle:rnd(.6)-.3})}
 if(mapName==='sunburn'&&/medicine cabinet/i.test(f.name)){} // Medical roll in containerGear
 else if(mapName==='sunburn'&&/cash register|reception desk/i.test(f.name))spill(q,'cash',3+Math.floor(rnd(5)))
 else if(n<.21&&p.h<p.max){
 let hp=Math.min(p.max-p.h,4+Math.floor(rnd(6)))
 spill(q,'hp',hp)
 }else if(n<.59&&!f.police)spill(q,'ammo',7+Math.floor(rnd(8)),p.main!=null&&rnd(1)<.57?1:0)
 // Cash turns up as often as before but in smaller amounts; scrap is 60% as likely.
 else if(n<.8)spill(q,'cash',2+Math.floor(rnd(5)))
 else if(n<.92)spill(q,'scrap',1)
 containerGear(q);queueRefill(f);utilityDrop(q,.005);if(mapName==='westbridge'&&typeof westStaffLoot==='function')westStaffLoot(f)
 // Keep pickup and collision coordinates at the validated landing spot.
 let order=0,hasRewardFX=false
 for(let i=firstDrop;i<drops.length;i++){
  if(drops[i].kind!=='scrap')hasRewardFX=true
  const toss=drops[i].toss
  if(toss)toss.delay=.07+.055*Math.min(order++,5)
 }
 for(let i=firstGear;i<floorGuns.length;i++){
  const item=floorGuns[i],flight=item.flight
  if(!flight||dist(item,p)>90)continue
  if(item.type!=='component')hasRewardFX=true
  const from=line(q,item,0)&&clearRoute(q,item)?q:p
  flight.dx=from.x-item.x;flight.dy=from.y-item.y
  flight.start+=.07+.055*Math.min(order++,5)
 }
 if(order){
  if(hasRewardFX)p.searchBurst={x:q.x,y:q.y,at:time}
  const gear=floorGuns[firstGear]
  const heavy=gear&&['wear','dropped','backpack','melee'].includes(gear.type)
  playFX(heavy?'metal_thud1':'cloth',heavy?.12:.1,q,heavy?.88:1.06,.33)
  if(order>1)playFX('cloth',.075,q,.77,.44)
 }

}
