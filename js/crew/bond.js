// Stored separately from purchased perks so existing hires start at rank one.
const bondSteps=[0,10,30,60],crewTalents=[
 ['Alert bark','Guard knocks down a nearby attacker','Field harness · 20 HP rescue once per raid','Saddlebags · search 40% farther'],
 ['Cover fire','Targeting · 5 extra damage','Tracking · 40 extra range','Burst drive · 20% faster fire'],
 ['Field repairs','Tools · 25% stronger repairs','Servo · 20% faster repairs','Overdrive · double repair strength']]
const scarves=[['#741d26','#d63732','#ff6750'],['#124743','#208779','#7fead1'],['#895022','#da902d','#ffda79']]
function crewXP(i){return profile.crew.bond?.[i]||0}
function crewRank(i){return bondSteps.filter(x=>crewXP(i)>=x).length}
function bondGain(i,n){
 const points=profile.crew.bond??={}
 points[i]=Math.min(60,crewXP(i)+n)
}
function crewReturn(success){
 const i=p?.crewBots?.find(Boolean)?.i
 if(i==null||!profile.crew.owned.includes(i))return
 if(success)bondGain(i,10)
 else (profile.crew.rest??={})[i]=Date.now()+(i===0&&installed(18)?60000:120000)
}
function resting(i){return (profile.crew.rest?.[i]||0)>Date.now()}
function petScout(visit=false){
 if(time<(p.petUntil||0))return
 if(visit&&!resting(0)&&!p.homeScout){
  p.homeScout={x:BX+1321,y:BY+330,a:2.82,stride:0,speed:0,onBed:true,planAt:time+1.8}
 }
 p.petUntil=time+2
 if(profile.crew.petRun!==profile.runs){bondGain(0,2);profile.crew.petRun=profile.runs;saveProfile()}
 playFX('scoutHappy',.19)
}
function crewCare(i){
 if(!profile.crew.owned.includes(i))return
 if(resting(i)){delete profile.crew.rest[i];saveProfile()}
 if(!i)petScout()
 else playFX('snap',.32)
 crewDesk(i)
}
function wearScarf(j){
 if(!scarves[j]||j>=crewRank(0))return
 profile.crew.scarf=j;teamImages[0]=null;saveProfile();playFX('snap',.3);crewDesk(0)
}
function crewDesk(i=0){
 if(roomLocked(6))return
 const rank=crewRank(i),xp=crewXP(i),owned=profile.crew.owned.includes(i),rest=resting(i)
 const names=['Scout','Kite','Axle'],color=['#ffc378','#74dfd5','#adc7ff'][i]
 const tabs=names.map((n,k)=>tabBtn(k===i,n,'crewDesk('+k+')')).join('')+tabBtn(false,'Shop',"quartermaster('crew')")
 hubFrame('Companions','Kennel bay',`
 <div class="bondRoom" style="--tone:${color}">
 <section><small>0${i+1} &nbsp; / &nbsp; ${['LOYAL RETRIEVER','VIGILANT AIR SUPPORT','METHODICAL ENGINEER'][i]}</small>
 <h2>${names[i]}</h2><img src="${crewPortrait(i)}">
 ${!i&&owned?'<div>SCARF &nbsp; '+scarves.map((s,j)=>'<button style="background:'+s[1]+';border-color:'+((profile.crew.scarf||0)===j?'white':'transparent')+'" onclick="wearScarf('+j+')" '+(j>=rank?'disabled':'')+'>'+(j>=rank?'LV '+(j+1):'')+'</button>').join(' ')+'</div>':''}
 </section><section><small>${rest?'RECOVERING · WAIT OR TREAT NOW':owned?profile.crew.equipped===i?'ON DUTY':'AT BASE':'AVAILABLE AT QUARTERMASTER'}</small>
 <h2>Bond &nbsp; ${owned?rank:0} <small style="float:right">${xp} / 60</small></h2>
 <div style="height:8px;background:#344148"><div style="height:100%;background:var(--tone);width:${xp/60*100}%"></div></div>
 ${crewTalents[i].map((a,j)=>`<p style="color:${owned&&j<rank?'#f6f2db':'#91a1aa'}"><b>${owned&&j<rank?'✓':bondSteps[j]}</b> ${a}</p>`).join('')}
 <small>+10 per extraction${i?'':' · +2 for petting once between raids'}</small>
 <div style="margin-top:1em">${owned&&(!i||rest)?`<button onclick="crewCare(${i})">${rest?i?'Service':'Treat & pet':profile.crew.petRun===profile.runs?'Pet Scout':'Pet Scout +2'}</button>`:''}
 <button onclick="quartermaster('crew');qmPick(${i})">Equipment →</button></div></section></div>`,tabs)
}
function scoutDuty(b){
 if(time<(b.senseAt||0))return
 b.senseAt=time+.4
 const guard=b.order==='guard',rank=b.rank
 if(rank>=3&&!b.rescued&&p.h>0&&p.h<=p.max*.25&&dist(b,p)<48&&clearRoute(b,p)){
  b.rescued=true;p.h=Math.min(p.max,p.h+20);b.aidUntil=time+1.4;playFX('scoutHappy',.2,b)
 }
 if(time<(b.warnAt||0)&&(!guard||rank<2||time<b.pounceAt))return
 let danger=null,range=128
 for(const m of zombiesNear(b.x,b.y)){
  if(m.h<=0)continue
  const d=dist(b,m)
  if(d<range){range=d;danger=m}
 }
 if(!danger)return
 if(time>=(b.warnAt||0)&&(danger.hidden||!clearSight(danger)||guard)){
  b.warnAt=time+10;b.alertUntil=time+1.3;b.look=Math.atan2(danger.y-b.y,danger.x-b.x)
  playFX('scoutAlert',.38,b,.91)
 }
 if(guard&&rank>=2&&range<47&&time>=(b.pounceAt||0)&&clearRoute(b,danger)&&line(b,danger)){
  if(knockDown(danger,Math.atan2(danger.y-b.y,danger.x-b.x)))b.pounceAt=time+6
 }
}

// Follow the player's recent footsteps after a visit to the bed. Keep the
// safehouse dog separate from raid actors and never run a loot or threat scan.
function homeScoutTick(dt){
 const dog=p.homeScout
 if(!dog)return
 crewTrail()
 if(dog.onBed){
  if(time<dog.planAt)return
  // Only the short step down from the raised kennel bed bypasses its footprint.
  dog.a=pi/2;dog.speed=100;dog.stride+=dt*16
  dog.y=Math.min(BY+369,dog.y+dt*100)
  dog.onBed=dog.y<BY+369
  return
 }
 if(time>=dog.planAt){
  dog.planAt=time+.15
  dog.goal=dist(dog,p)>54?p.crewTrail.find(q=>dist(dog,q)>9&&crewClear(dog,q)):null
 }
 const q=dog.goal
 dog.speed=0
 if(!q||dist(dog,q)<5)return
 const a=Math.atan2(q.y-dog.y,q.x-dog.x),step=Math.min(165*dt,dist(dog,q))
 const next={x:dog.x+Math.cos(a)*step,y:dog.y+Math.sin(a)*step}
 if(blocked(next.x,next.y,10)||!clearRoute(dog,next))return
 turnToward(dog,a,dt,10)
 dog.x=next.x;dog.y=next.y;dog.speed=165;dog.stride+=step*.16
}
