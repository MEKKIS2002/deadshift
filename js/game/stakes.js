// Only optional, single-entry rooms: never gate the regular airport or bank objectives.
const strongrooms=[
 {map:'city',code:'UT-7',name:'Union Terminal · bonded freight',x:3858,y:1220,side:-1,gun:2},
 {map:'city',code:'SA-3',name:'St. Alder · night office',x:4994,y:263,side:-1,gun:3},
 {map:'westbridge',code:'WB-9',name:'Arrivals · lost property',x:19610,y:-2238,side:1,gun:3},
 {map:'westbridge',code:'A3-1',name:'A3 · security locker',x:18990,y:365,side:-1,gun:4}
]
const keyCabinet=()=>outpost().roomKeys??={}
function stakeRoom(code){return p?.strongrooms?.find(r=>r.code===code)}
function stockStrongrooms(){
 p.strongrooms=[]
 p.signatureRolls=new Set()
 for(const spec of strongrooms){
  if(spec.map!==mapName)continue
  const g=doors.find(d=>d.x===spec.x&&d.y===spec.y&&!d.window)
  if(!g)continue
  // Find reachable case space on the interior side, even after a furniture reroll.
  const start=gateStep(g,22*spec.side,0)
  if(playerBlocked(start.x,start.y))continue
  const sites=[start],seen=new Set()
  let best,score=0
  for(let j=0;j<sites.length&&j<1200;j++){
   const q=sites[j]
   if(dist(q,g)>78&&dist(q,g)<190&&dist(p,q)>55&&clearBoxSpot(q)&&
       !stations.some(a=>dist(q,a)<52)&&!furnitureLoot.some(a=>dist(q,a)<30)){
    const value=dist(q,g)-Math.abs(gateLocal(g,q.x,q.y)[1])*.6
    if(value>score){best=q;score=value}
   }
   for(const [dx,dy] of [[8,0],[-8,0],[0,8],[0,-8]]){
    const x=q.x+dx,y=q.y+dy,k=x*100000+y
    if(seen.has(k))continue
    seen.add(k)
    if(gateLocal(g,x,y)[0]*spec.side<16||Math.hypot(x-g.x,y-g.y)>220||playerBlocked(x,y))continue
    sites.push({x,y})
   }
  }
  if(!best||sites.some(a=>dist(a,p)<13))continue
  const room={...spec,gate:g,box:best,uses:keyCabinet()[spec.code]||0}
  p.strongrooms.push(room)
  if(room.uses)p.cellKeys.add(room.code)
  Object.assign(g,{cell:true,wood:true,code:room.code,stake:true,changed:-10})
  g.h=g.leaf=gateMax(g)
  Object.assign(best,{type:'sealed',usePrompt:()=>room.name+' · Open case',onUse:()=>openStrongroom(room)})
 }
 cellRevision++;lampRevision++;guide=streetGrid=null
}
function rollRoomKey(f,roll=rnd(1)){
 const favored=f.police||/locker|desk|drawer|cabinet|luggage|suitcase|safe/i.test(f.name)
 if(!p.strongrooms||roll>=(favored ? .055 : .015)*qualityFactor())return
 const pool=p.strongrooms.filter(r=>r.gate.cell&&!r.uses&&!r.dropped)
 if(!pool.length)return
 const r=pool[Math.floor(rnd(pool.length))]
 r.dropped=true
 putOnFloor({...dropSpot(),type:'key',code:r.code,angle:-.38,usePrompt:()=>r.code+' · '+r.name+' key · 2 uses'})
}
function takeRoomKey(r){
 r.uses=2
 say(r.code+' · '+r.name+' marked on map')
 playFX('coin',.55)
}
function bankRoomKeys(){
 for(const r of p.strongrooms||[])if(r.uses)keyCabinet()[r.code]=r.uses
}
function unlockRoom(r){
 if(!r.uses)return say('Locked · Find '+r.code+' in desks, lockers or luggage')
 r.uses--
 if(!r.uses)p.cellKeys.delete(r.code)
 if(keyCabinet()[r.code]){keyCabinet()[r.code]=r.uses;saveProfile()}
 Object.assign(r.gate,{cell:false,h:0,changed:time})
 guide=streetGrid=null;lastShadow='';lampRevision++;cellRevision++
 playFX('iron',.55,r.gate);say(r.name+' · '+r.uses+' uses left')
}
function signatureDrop(index,chance,roll=rnd(1)){
 if(!p.signatureRolls||p.signatureRolls.has(index))return false
 p.signatureRolls.add(index)
 if(roll>=chance*qualityFactor())return false
 const i=signatureStart+index
 putOnFloor({...dropSpot(),type:'dropped',i,loaded:cap(i),reserve:Math.ceil(packs[i]*.4),angle:-.28})
 return true
}
function openStrongroom(r){
 if(r.gate.cell||r.open||dist(p,r.box)>76||!clearRoute(p,r.box))return
 r.open=true
 playFX('rack',.65)
 const prize=signatureDrop(r.gun,.05)
 if(!prize)putOnFloor({...dropSpot(),...wearable(rnd(1)<.5?'vest':'helmet',3),angle:.23})
 putOnFloor({...dropSpot(),...treasure(5),angle:-.21})
 say(prize?'SPECIAL · '+signatures[r.gun].name:'Secured equipment · loot on the floor')
}
function drawStrongrooms(){
 for(const r of p.strongrooms||[]){
  const q=r.box
  if(dist(p,q)>760||!inSight(q))continue
  rot(q.x,q.y,0,()=>{
   const gold='#d9a856'
   oval(2,5,24,13,'#02060aa0')
   box(-21,-12,42,26,'#080e13');box(-20,-11,40,22,'#55626a');box(-19,-9,38,19,'#243442')
   for(const x of [-17,11]){box(x,-11,6,24,'#101922');box(x+1,-10,2,20,'#6d797c');box(x,6,6,5,gold)}
   if(r.open){box(-18,-8,36,16,'#090f16');box(-20,-17,40,9,'#384652');box(-16,-15,32,4,'#17232a')}
   else{box(-9,-5,18,9,'#11191f');box(-7,-3,14,2,gold);box(-7,1,7,1,gold);dot(7,1,1,'#96fadb')}
  })
 }
}

// The safehouse field guide uses the same pixel portraits as storage and the bench.
function stakeGuide(){
 const s=stores(),kit=profile.kit
 const cards=signatures.map((gun,j)=>{
  const id=signatureStart+j,owned=s.stock.includes(id)||kit.main===id||kit.side===id
  return `<article style="--ink:${specialRarity.color}"><header><small>0${j+1} / ${gun.family}</small><em>${owned?'IN STORAGE':'SPECIAL'}</em></header>
  <div class="stakesArt"><img ${gunImg(id,null)}></div>
  <b>${gun.name}</b><span>${gun.effect}</span><small>${gun.source}</small></article>`
 }).join('')
 const keys=strongrooms.map(r=>`<div><b>${r.code}</b><span>${r.name}</span><em>${keyCabinet()[r.code]||0} / 2</em></div>`).join('')
 hubFrame('High Stakes','FIELD GUIDE',`<div class="stakes"><div class="stakeCards">${cards}</div>
 <aside><strong>Key cabinet</strong><p>Search desks, lockers and luggage. Pick up gold keys with F. Match the code on your map and press E at the door.</p>
 ${keys}<p>Extract to save unused charges. Stored keys work automatically on the matching map. Each unlock spends one charge.</p>
 <strong>Sealed cases</strong><p>Open with F. Each case has a chance to hold a named weapon. Extract with it to keep it.</p></aside></div>`,tabBtn(false,'Storage','stashPage()')+tabBtn(true,'High Stakes','stakeGuide()'))
}
